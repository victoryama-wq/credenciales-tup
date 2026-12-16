import type {AppOptions} from "firebase-admin/app";

const projectId = "demo-credenciales-tup";
const storageBucket = "demo-credenciales-tup.appspot.com";

export const requiredDemo = {
  GCLOUD_PROJECT: projectId,
  FUNCTIONS_EMULATOR: "true",
  FIREBASE_EMULATOR_HUB: "127.0.0.1:4400",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  FIREBASE_STORAGE_EMULATOR_HOST: "127.0.0.1:9199",
  STORAGE_EMULATOR_HOST: "http://127.0.0.1:9199",
  LAB_FUNCTIONS_HOST: "127.0.0.1:5001",
};

export function demoOptions(env: NodeJS.ProcessEnv): AppOptions {
  for (const [name, expected] of Object.entries(requiredDemo)) {
    if (env[name] !== expected) throw new Error("Destino ausente o inválido: " + name);
  }
  const config = JSON.parse(env.FIREBASE_CONFIG || "{}");
  if ((env.GOOGLE_CLOUD_PROJECT && env.GOOGLE_CLOUD_PROJECT !== projectId) ||
      (env.FIREBASE_FIRESTORE_EMULATOR_ADDRESS &&
        env.FIREBASE_FIRESTORE_EMULATOR_ADDRESS !== requiredDemo.FIRESTORE_EMULATOR_HOST) ||
      env.__FIREBASE_DEFAULTS__ || env.GOOGLE_APPLICATION_CREDENTIALS_JSON ||
      config.projectId !== projectId || config.storageBucket !== storageBucket ||
      config.databaseURL !== "http://127.0.0.1:9000" ||
      env.GOOGLE_APPLICATION_CREDENTIALS || env.FIREBASE_TOKEN ||
      env.GOOGLE_OAUTH_ACCESS_TOKEN || env.CLOUDSDK_AUTH_ACCESS_TOKEN ||
      env.GOOGLE_CLOUD_UNIVERSE_DOMAIN || env.FIREBASE_DATABASE_EMULATOR_HOST ||
      env.HTTP_PROXY || env.HTTPS_PROXY || env.ALL_PROXY) {
    throw new Error("Configuración de laboratorio inválida");
  }
  return {projectId, storageBucket};
}

export function adminOptions(env: NodeJS.ProcessEnv): AppOptions {
  const lab = Object.keys(env).some((key) =>
    key.includes("EMULATOR") || key === "LAB_FUNCTIONS_HOST") ||
    [env.GCLOUD_PROJECT, env.GOOGLE_CLOUD_PROJECT, env.FIREBASE_CONFIG]
      .some((value) => value?.includes("demo-"));
  if (lab) return demoOptions(env);
  return {storageBucket: "credencial-tup.firebasestorage.app"};
}
