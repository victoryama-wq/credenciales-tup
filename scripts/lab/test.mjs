import '../ci/network.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { environment, validateDemo } from '../../lab/environments/environment.mjs';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDocFromServer, setDoc, terminate } from 'firebase/firestore';
import { ref, uploadBytes, getMetadata } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';

const backend = createRequire(new URL('../../functions/package.json', import.meta.url));
const { requiredDemo, adminOptions } = backend('./lib/firebase-target.js');
const { projectId, storageBucket } = environment.firebase;
const endpoints = { hub: 4400, ui: 4000, auth: 9099, firestore: 8080, storage: 9199, functions: 5001 };
const config = JSON.parse(readFileSync('firebase.json'));
const local = port => fetch(`http://127.0.0.1:${port}/` + (port === 4400 ? 'emulators' : ''),
  { redirect: 'error', signal: AbortSignal.timeout(4000) });

// El laboratorio exige el destino demo incluso si el selector no ve señales
// y devuelve las opciones ordinarias. No invocar demoOptions antes del selector.
function requireLab(env) {
  const selected = adminOptions(env);
  if (selected.projectId !== projectId || selected.storageBucket !== storageBucket) {
    throw new Error('El laboratorio requiere opciones de demostración');
  }
}

async function start(client, env, probe, initialize) {
  validateDemo(client);
  requireLab(env);
  assert.deepEqual(Object.keys(config).sort(), ['emulators', 'firestore', 'functions', 'storage']);
  for (const [name, port] of Object.entries(endpoints)) {
    assert.equal(config.emulators[name].host, '127.0.0.1');
    assert.equal(config.emulators[name].port, port);
  }
  const hub = await probe(4400);
  assert.ok(hub.ok);
  const services = await hub.json();
  for (const [name, port] of Object.entries(endpoints)) {
    assert.equal(services[name]?.host, '127.0.0.1', name);
    assert.equal(services[name].port, port, name);
  }
  assert.ok((await probe(4000)).ok);
  return initialize();
}

async function negatives() {
  let requests = 0;
  let initialized = 0;
  const deny = async (client, env, probe = () => requests++) =>
    assert.rejects(start(client, env, probe, () => initialized++));
  for (const key of ['projectId', 'storageBucket', 'appId', 'authDomain', 'apiKey']) {
    const client = structuredClone(environment);
    client.firebase[key] = 'other.invalid';
    await deny(client, process.env);
  }
  for (const override of [{ production: true }, { useEmulators: false },
    { firestoreDatabaseId: 'other' }, { functionsRegion: 'other' }]) {
    await deny({ ...environment, ...override }, process.env);
  }
  for (const key of [...Object.keys(requiredDemo), 'FIREBASE_CONFIG']) {
    const env = { ...process.env };
    delete env[key];
    await deny(environment, env);
    await deny(environment, { ...env, [key]: 'other.invalid' });
  }
  for (const key of ['projectId', 'storageBucket', 'databaseURL']) {
    const other = { ...JSON.parse(process.env.FIREBASE_CONFIG), [key]: 'other.invalid' };
    await deny(environment, { ...process.env, FIREBASE_CONFIG: JSON.stringify(other) });
  }
  for (const key of ['GOOGLE_APPLICATION_CREDENTIALS', 'FIREBASE_TOKEN', 'HTTPS_PROXY']) {
    await deny(environment, { ...process.env, [key]: 'ficticio' });
  }
  // Al perder todas las señales, un proceso ordinario sí puede arrancar.
  // El lanzador explícito debe rechazar esas mismas opciones antes del Hub.
  for (const env of [{}, { GCLOUD_PROJECT: 'ordinary-fixture' }]) {
    await assert.rejects(start(environment, env, () => requests++, () => initialized++),
      /requiere opciones de demostración/);
  }
  const missing = structuredClone(config.emulators);
  delete missing.storage;
  await deny(environment, process.env, () => Response.json(missing));
  await deny(environment, process.env, () => { throw new Error('Hub ausente'); });
  assert.equal(requests, 0);
  assert.equal(initialized, 0);
  console.log('Rechazos de configuración y emulador ausente · 0 accesos y 0 inicializaciones');
}

async function exercise() {
  backend('./lib/index.js');
  const app = backend('firebase-admin/app').getApp();
  const admin = backend('firebase-admin/auth').getAuth(app);
  const store = backend('firebase-admin/firestore').getFirestore(app);
  const bucket = backend('firebase-admin/storage').getStorage(app).bucket();
  const { auth, db, storage, functions } = await import('../../lab/app/core/firebase/firebase.client.mjs');
  for (const instance of [app, auth.app, db.app, storage.app, functions.app]) {
    assert.equal(instance.options.projectId, projectId);
    assert.equal(instance.options.storageBucket, storageBucket);
  }
  assert.equal(bucket.name, storageBucket);
  console.log('Cliente y Admin SDK ·', projectId, bucket.name);
  const uid = 'lab-001';
  const email = 'lab-001@example.invalid';
  const password = randomUUID();
  const profile = store.doc('users/' + uid);
  const request = store.doc('credential_requests/' + uid);
  const mail = store.doc('mail/' + uid);
  const files = ['photo-lab.png', 'evidence-lab.png'].map(name =>
    'credential-requests/' + uid + '/lab/' + name);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  async function empty() {
    assert.equal((await admin.listUsers(1)).users.length, 0);
    for (const item of [profile, request, mail]) assert.equal((await item.get()).exists, false);
    for (const file of files) assert.equal((await bucket.file(file).exists())[0], false);
  }
  await empty();
  await admin.createUser({ uid, email, password });
  const session = await signInWithEmailAndPassword(auth, email, password);
  assert.equal(session.user.uid, uid);
  console.log('Auth · identidad ficticia');
  await setDoc(doc(db, profile.path), { role: 'student', name: 'Estudiante de laboratorio' });
  assert.equal((await profile.get()).data().role, 'student');
  await request.set({ uid, enrollment: 'LAB-001', laboratory: true });
  assert.equal((await getDocFromServer(doc(db, request.path))).data().laboratory, true);
  console.log('Firestore · escritura y lectura en ambas direcciones');
  for (const file of files) {
    const object = ref(storage, file);
    await uploadBytes(object, png, { contentType: 'image/png' });
    assert.equal((await getMetadata(object)).bucket, bucket.name);
    assert.deepEqual((await bucket.file(file).download())[0], png);
  }
  console.log('Storage · dos PNG sintéticos contrastados byte a byte');
  const verification = await httpsCallable(functions, 'verifyCredential')({ token: '0'.repeat(32) });
  assert.equal(verification.data.valid, false);
  console.log('Functions · verifyCredential consultó Firestore, QR inexistente');
  await mail.set({ to: [email], message: { subject: 'Laboratorio', text: 'Simulación' } });
  assert.deepEqual((await mail.get()).data().to, [email]);
  console.log('Correo · solo documento sintético sin extensión ni transporte');
  await signOut(auth);
  await terminate(db);
  requireLab(process.env);
  for (const file of files) await bucket.file(file).delete();
  for (const item of [mail, request, profile]) await item.delete();
  await admin.deleteUser(uid);
  await empty();
  await backend('firebase-admin/app').deleteApp(app);
  console.log('Limpieza comprobada');
}

// Antes de emulators:exec solo faltan los cinco destinos que suministra la CLI.
// No reconstruir ni sobrescribir las variables propias del lanzador.
function beforeCli(env) {
  const prepared = { ...env };
  for (const key of ['FIREBASE_EMULATOR_HUB', 'FIRESTORE_EMULATOR_HOST',
    'FIREBASE_AUTH_EMULATOR_HOST', 'FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST']) {
    prepared[key] ??= requiredDemo[key];
  }
  requireLab(prepared);
  assert.equal(env.GOOGLE_CLOUD_PROJECT, projectId);
  assert.equal(env.DATABASE_URL, 'http://127.0.0.1:9000');
  return prepared;
}

if (process.argv[2] === '--stopped') {
  const isolated = beforeCli(process.env);
  assert.throws(() => beforeCli({}));
  assert.throws(() => beforeCli({ FIREBASE_CONFIG: process.env.FIREBASE_CONFIG }));
  for (const key of ['GCLOUD_PROJECT', 'GOOGLE_CLOUD_PROJECT', 'FUNCTIONS_EMULATOR',
    'LAB_FUNCTIONS_HOST', 'DATABASE_URL', 'FIREBASE_CONFIG']) {
    const partial = { ...process.env };
    delete partial[key];
    assert.throws(() => beforeCli(partial), key);
  }
  assert.throws(() => beforeCli({ ...process.env, FIRESTORE_EMULATOR_HOST: 'other.invalid:8080' }));
  console.log('Arranque explícito · pérdida de señales y contradicciones rechazadas');
  await assert.rejects(start(environment, isolated, local, exercise),
    error => error.cause?.code === 'ECONNREFUSED');
  console.log('Hub detenido · conexión local rechazada antes de inicializar');
} else {
  await negatives();
  await start(environment, process.env, local, exercise);
}
