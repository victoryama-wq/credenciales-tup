#!/usr/bin/env bash
# Ejecutar desde la raíz. Se valida el contenido del índice en una copia desechable.
set -euo pipefail
case "${1:-}" in
  angular) root=. ;;
  functions) root=functions ;;
  *) echo 'Uso: bash scripts/ci/node.sh angular|functions' >&2; exit 2 ;;
esac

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

# CI usa Docker del ejecutor. La reproducción local sin daemon usa Bubblewrap.
if [[ ${GITHUB_ACTIONS:-} == true || ${CI_DOCKER:-} == 1 ]]; then
  # Imagen oficial node:24.14.1-bookworm-slim para linux/amd64.
  image=node@sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008
  docker pull "$image"
  sandbox() {
    local mode=$1
    shift
    local opts=(--network none)
    if [[ "$mode" == install ]]; then
      opts+=(--volume "$cache/_cacache:/tmp/_cacache" --env npm_config_cache=/tmp)
    elif [[ "$mode" == fonts ]]; then
      opts=(--network bridge --dns 127.0.0.1 --add-host "fonts.googleapis.com:$address")
    fi
    docker run --rm --user "$(id -u):$(id -g)" --cap-drop ALL --security-opt no-new-privileges \
      --volume "$tmp/src:/work" --workdir "/work/$root" --env HOME=/tmp/home \
      --env CI=true --env NG_CLI_ANALYTICS=false --env npm_config_offline=true \
      --env npm_config_audit=false --env npm_config_fund=false --env npm_config_update_notifier=false \
      "${opts[@]}" "$image" "$@"
  }
else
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
  sandbox() {
    local mode=$1
    shift
    local opts=()
    if [[ "$mode" == install ]]; then
      opts=(--bind "$cache/_cacache" /tmp/home/.npm/_cacache)
    elif [[ "$mode" == fonts ]]; then
      opts=(--share-net)
      echo "$address fonts.googleapis.com" >> "$tmp/hosts"
    fi
    "${box[@]}" "${opts[@]}" -- "$@"
  }
fi

isolated() {
  echo "::group::Sin red externa · $*"
  local mode=test
  if [[ "$1 $2" == "npm ci" ]]; then mode=install; fi
  sandbox "$mode" sh -ec 'node /work/scripts/ci/network.mjs; exec "$@"' sh "$@"
  echo '::endgroup::'
}
isolated npm ci --offline --engine-strict --strict-peer-deps
isolated node /work/scripts/ci/dependencies.mjs
if [[ "$1" == functions ]]; then
  isolated npm run build
  isolated npm run lint
  isolated npm test
else
  isolated npm test -- --watch=false
  # Solo el build web comparte la red, con resolución estática de Arvo.
  echo '::group::Angular producción · Arvo'
  address=$(python3 - <<'PY'
import ipaddress, socket
host = "fonts.googleapis.com"
address = ipaddress.ip_address(socket.gethostbyname(host))
if not address.is_global:
    raise SystemExit("Dirección de Google Fonts no pública")
print(address)
PY
  )
  sandbox fonts npm run build -- --configuration production
  echo '::endgroup::'
fi
sha256sum --check "$tmp/inputs"
