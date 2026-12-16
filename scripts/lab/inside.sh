#!/usr/bin/env bash
set -euo pipefail
export PATH="/tools/java/bin:/tools/node_modules/.bin:$PATH" HOME=/tmp/home CI=true
export NG_CLI_ANALYTICS=false npm_config_offline=true FIREBASE_EMULATORS_PATH=/tools/emulators
export FIREBASE_CLI_DISABLE_USAGE=1 FIREBASE_CLI_DISABLE_MOTD=1
mkdir -p "$HOME"
node scripts/ci/network.mjs
bash scripts/lab/test-image.sh
[[ $(node -v) == v24.14.1 && $(npm -v) == 11.11.0 ]]
java -version
[[ $(firebase --version) == 15.38.1 ]]
npm --prefix functions run build
node_modules/.bin/esbuild src/app/core/firebase/firebase.client.ts src/environments/environment.ts \
  --bundle --packages=external --platform=node --format=esm --out-extension:.js=.mjs --outdir=/work/lab --outbase=src
export GCLOUD_PROJECT=demo-credenciales-tup GOOGLE_CLOUD_PROJECT=demo-credenciales-tup
export LAB_FUNCTIONS_HOST=127.0.0.1:5001 DATABASE_URL=http://127.0.0.1:9000
echo "LAB_FUNCTIONS_HOST=$LAB_FUNCTIONS_HOST" > functions/.env.local
export FIREBASE_CONFIG='{"projectId":"demo-credenciales-tup","storageBucket":"demo-credenciales-tup.appspot.com","databaseURL":"http://127.0.0.1:9000"}'
export FUNCTIONS_EMULATOR=true
args=(--project demo-credenciales-tup --only auth,firestore,storage,functions --ui)
node scripts/lab/test.mjs --stopped
if [[ $1 == up ]]; then
  exec firebase emulators:exec "node scripts/lab/test.mjs && npm start -- --host 127.0.0.1" "${args[@]}"
fi
npm run build -- --configuration development
for cycle in 1 2; do
  echo "Ciclo $cycle"
  timeout 120 firebase emulators:exec "node scripts/lab/test.mjs" "${args[@]}"
  node scripts/lab/test.mjs --stopped
done
