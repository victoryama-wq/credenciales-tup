#!/usr/bin/env bash
# Ejecutar desde la raíz. Se valida el contenido del índice en una copia desechable.
set -euo pipefail
case "${1:-}" in
  angular) root=. ;;
  functions) root=functions ;;
  *) echo 'Uso: bash scripts/ci/node.sh angular|functions' >&2; exit 2 ;;
esac
command -v bwrap >/dev/null
[[ "$(node --version)" == v24.14.1 && "$(npm --version)" == 11.11.0 ]]
echo "Node $(node --version), npm $(npm --version), $1, SHA $(git rev-parse HEAD)"
cache=$(npm config get cache)
mkdir -p "$cache/_cacache"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir "$tmp/src"
git checkout-index --all --prefix="$tmp/src/"
cd "$tmp/src/$root"
sha256sum package*.json > "$tmp/inputs"
cat "$tmp/inputs"
# No ejecutar hooks de paquetes durante el aprovisionamiento ni leer configuración del usuario.
[[ ! -e .npmrc && ! -e "$tmp/src/.npmrc" ]]
node - <<'JS'
const lock = require('./package-lock.json');
for (const [key, pkg] of Object.entries(lock.packages)) {
  if (key && (!pkg.integrity || new URL(pkg.resolved).origin !== 'https://registry.npmjs.org')) {
    throw Error('Origen o integridad del lock sin validar');
  }
}
JS
echo '::group::Abastecimiento npm sin scripts'
mkdir "$tmp/home"
env -i PATH="$PATH" HOME="$tmp/home" CI=true npm_config_cache="$cache" \
  npm ci --ignore-scripts --no-audit --no-fund --prefer-offline --fetch-retries=2
echo '::endgroup::'

# Ubuntu x64. Montar solo Node, npm, sistema de lectura y entradas temporales.
printf '127.0.0.1 localhost\n::1 localhost\n' > "$tmp/hosts"
printf 'hosts: files\n' > "$tmp/nsswitch.conf"
box=(bwrap --die-with-parent --unshare-all --new-session --clearenv
  --ro-bind /usr /usr --symlink usr/lib /lib --symlink usr/lib64 /lib64
  --symlink usr/bin /bin --dev /dev --proc /proc --tmpfs /tmp --dir /tmp/home
  --ro-bind /etc/ssl/certs /etc/ssl/certs
  --ro-bind "$tmp/hosts" /etc/hosts --ro-bind "$tmp/nsswitch.conf" /etc/nsswitch.conf
  --ro-bind "$(command -v node)" /opt/bin/node
  --ro-bind "$(npm root -g)/npm" /opt/lib/node_modules/npm
  --symlink ../lib/node_modules/npm/bin/npm-cli.js /opt/bin/npm
  --bind "$tmp/src" /work --chdir "/work/$root"
  --setenv HOME /tmp/home --setenv PATH /opt/bin:/usr/bin
  --setenv CI true --setenv NG_CLI_ANALYTICS false
  --setenv npm_config_offline true --setenv npm_config_audit false
  --setenv npm_config_fund false --setenv npm_config_update_notifier false)
isolated() {
  echo "::group::Sin red externa · $*"
  "${box[@]}" -- bash -ec 'python3 /work/scripts/ci/network.py; exec "$@"' bash "$@"
  echo '::endgroup::'
}
# Solo la instalación necesita la caché. No compartirla con las pruebas.
echo '::group::Instalación estricta desde caché'
"${box[@]}" --bind "$cache/_cacache" /tmp/home/.npm/_cacache -- bash -ec '
  python3 /work/scripts/ci/network.py
  npm ci --offline --engine-strict --strict-peer-deps'
echo '::endgroup::'
isolated node /work/scripts/ci/dependencies.mjs
if [[ "$1" == functions ]]; then
  isolated npm run build
  isolated npm run lint
  isolated npm test
else
  isolated npm test -- --watch=false
  # Solo el build web comparte la red, con resolución estática de Arvo.
  echo '::group::Angular producción · Arvo'
  python3 - <<'PY' >> "$tmp/hosts"
import ipaddress, socket
host = "fonts.googleapis.com"
address = ipaddress.ip_address(socket.gethostbyname(host))
if not address.is_global:
    raise SystemExit("Dirección de Google Fonts no pública")
print(address, host)
PY
  "${box[@]}" --share-net -- npm run build -- --configuration production
  echo '::endgroup::'
fi
sha256sum --check "$tmp/inputs"
