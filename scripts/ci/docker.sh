# Compartido por CI y el laboratorio. Ejecutar con set -euo pipefail.
# Solo la consulta de contexto puede leer la selección local del operador.
select_docker() {
  local config=$1 host=${DOCKER_HOST:-} context_host
  if [[ -z $host || -n ${DOCKER_CONTEXT:-} ]]; then
    context_host=$(unset DOCKER_HOST; docker context inspect --format '{{.Endpoints.docker.Host}}') || return 1
    if [[ -n $host && $host != "$context_host" ]]; then
      echo 'DOCKER_HOST y DOCKER_CONTEXT no coinciden' >&2
      return 1
    fi
    host=$context_host
  fi
  if [[ $host != unix:///* || ! -S ${host#unix://} ]]; then
    echo 'Se requiere un socket Docker Unix local disponible' >&2
    return 1
  fi

  mkdir -- "$config" || return 1
  local_docker_config=$config
  local_docker_host=$host
  local_docker_identity=$(docker_identity) || return 1
  [[ -n $local_docker_identity && $local_docker_identity != ' '* ]] || return 1
  if [[ " $local_docker_identity " == *' name=rootless '* ]]; then
    LAB_USER=0:0
    echo 'Docker Rootless · identidad interna 0:0'
  else
    if [[ $(id -u) == 0 ]]; then
      echo 'Docker convencional requiere un operador no root' >&2
      return 1
    fi
    LAB_USER="$(id -u):$(id -g)"
    echo 'Docker convencional · UID y GID del operador'
  fi
  export LAB_USER
}

local_docker() (
  unset DOCKER_CONTEXT DOCKER_TLS_VERIFY DOCKER_TLS DOCKER_CERT_PATH DOCKER_AUTH_CONFIG
  export DOCKER_CONFIG="${local_docker_config:?}" DOCKER_HOST="${local_docker_host:?}"
  export HOME="$DOCKER_CONFIG"
  docker --config "$DOCKER_CONFIG" --host "$DOCKER_HOST" "$@"
)

docker_identity() {
  local_docker info --format '{{.ID}}{{range .SecurityOptions}} {{.}}{{end}}'
}

check_docker() {
  local current
  current=$(docker_identity) || return 1
  if [[ $current != "${local_docker_identity:?}" ]]; then
    echo 'Cambió el motor Docker o sus opciones de seguridad' >&2
    return 1
  fi
}

checked_docker() {
  check_docker || return 1
  local_docker "$@"
}

# Verificar escritura y propietario en un montaje privado antes de usar la copia.
check_bind_mount() {
  local probe
  probe=$(mktemp -d "$1/probe.XXXXXXXX")
  checked_docker run --rm --pull=never --network none --read-only --user "$LAB_USER" \
    --cap-drop ALL --security-opt no-new-privileges --volume "$probe:/probe" \
    "$LAB_IMAGE" sh -ec 'echo ok > /probe/check'
  [[ $(stat -c '%u:%g' "$probe/check") == "$(id -u):$(id -g)" ]]
  unlink "$probe/check"
  rmdir "$probe"
  echo 'Montaje temporal · escritura, propietario anfitrión y limpieza correctos'
}
