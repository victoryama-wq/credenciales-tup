# Imagen oficial node:24.14.1-bookworm-slim, linux/amd64. No leer sesiones del host.
pull_node() {
  local config=$1
  local digest=sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008
  mkdir -p "$config"
  export LAB_IMAGE="node@$digest"
  if ! docker --config "$config" pull "$LAB_IMAGE"; then
    echo '::warning::Docker Hub no disponible. Reintento del mismo manifiesto en el espejo público.'
    LAB_IMAGE="mirror.gcr.io/library/node@$digest"
    docker --config "$config" pull "$LAB_IMAGE"
  fi
}
