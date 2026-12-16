// Solo desarrollo. Angular sustituye este módulo completo en producción.
export function validateDemo(config: typeof demo) {
  if (config.production !== false || config.useEmulators !== true ||
      config.firebase.projectId !== 'demo-credenciales-tup' ||
      config.firebase.appId !== '1:000000000000:web:0000000000000000000000' ||
      config.firebase.storageBucket !== 'demo-credenciales-tup.appspot.com' ||
      config.firebase.apiKey !== 'demo-only' || config.firebase.authDomain !== 'localhost' ||
      config.firestoreDatabaseId !== '(default)' || config.functionsRegion !== 'us-central1') {
    throw new Error('Destino de desarrollo inválido');
  }
  Object.freeze(config.firebase);
  return Object.freeze(config);
}

const demo = {
  production: false,
  useEmulators: true,
  firebase: {
    apiKey: 'demo-only',
    authDomain: 'localhost',
    projectId: 'demo-credenciales-tup',
    storageBucket: 'demo-credenciales-tup.appspot.com',
    appId: '1:000000000000:web:0000000000000000000000',
  },
  firestoreDatabaseId: '(default)',
  functionsRegion: 'us-central1',
};

export const environment = validateDemo(demo);
