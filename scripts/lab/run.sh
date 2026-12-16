#!/usr/bin/env bash
# Desde la raíz del repositorio, sobre el índice de Git.
set -euo pipefail
mode=${1:-test}
case "$mode" in test|up) ;; *) exit 2 ;; esac
[[ $(uname -sm) == 'Linux x86_64' && $(node -v) == v24.14.1 && $(npm -v) == 11.11.0 ]]
engine=${LAB_ENGINE:-docker}
LAB_DIR=$(mktemp -d)
export LAB_DIR
trap 'rm -rf -- "$LAB_DIR"' EXIT
mkdir "$LAB_DIR"/{src,home}
git checkout-index --all --prefix="$LAB_DIR/src/"
cd "$LAB_DIR"
if [[ $engine == docker ]]; then
  source src/scripts/ci/docker.sh
  source src/scripts/ci/image.sh
  select_docker "$LAB_DIR/docker"
  checked_docker compose version
  pull_node
  check_bind_mount "$LAB_DIR"
else
  [[ $engine == bwrap && ${GITHUB_ACTIONS:-} != true ]]
fi
# Nunca transportar la configuración operativa al espacio de ejecución.
rm src/.firebaserc src/src/environments/environment.prod.ts
cp src/scripts/lab/firebase.json src/firebase.json
[[ -z $(find src -name '.env*' -o -name '.secret*' -o -name '*.pem' -o -name '.runtimeconfig.json') ]]
sha256sum src/{,functions/}package*.json > inputs
env -i PATH="$PATH" LAB_DIR="$PWD" HOME="$PWD/home" bash src/scripts/lab/provision.sh
if [[ $engine == docker ]]; then
  compose=(checked_docker compose -p "tup-$(basename "$LAB_DIR" | tr -cd a-z0-9)" -f src/scripts/lab/compose.yaml)
  "${compose[@]}" run --rm --no-deps lab "$mode"
else
  printf '127.0.0.1 localhost\n::1 localhost\n' > hosts
  printf 'hosts: files\n' > nsswitch.conf
  printf 'lab:x:%s:%s::/tmp/home:/bin/bash\n' "$(id -u)" "$(id -g)" > passwd
  bwrap --die-with-parent --unshare-all --new-session --clearenv \
    --ro-bind /usr /usr --symlink usr/lib /lib --symlink usr/lib64 /lib64 \
    --symlink usr/bin /bin --dev /dev --proc /proc --tmpfs /tmp \
    --ro-bind "$PWD/hosts" /etc/hosts --ro-bind "$PWD/passwd" /etc/passwd \
    --ro-bind "$PWD/nsswitch.conf" /etc/nsswitch.conf \
    --ro-bind "$(command -v node)" /opt/bin/node \
    --ro-bind "$(npm root -g)/npm" /opt/lib/node_modules/npm \
    --symlink ../lib/node_modules/npm/bin/npm-cli.js /opt/bin/npm \
    --ro-bind "$PWD/tools" /tools --bind "$PWD/src" /work --chdir /work \
    --setenv PATH /opt/bin:/usr/bin -- /bin/bash scripts/lab/inside.sh "$mode"
fi
sha256sum --check inputs
