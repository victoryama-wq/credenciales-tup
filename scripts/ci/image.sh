# Imagen oficial node:24.14.1-bookworm-slim, linux/amd64.
pull_node() {
  local digest=sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008
  local image="node@$digest"
  check_docker || return 1
  if ! local_docker pull "$image"; then
    echo '::warning::Docker Hub no disponible. Reintento del mismo manifiesto en el espejo público.'
    image="mirror.gcr.io/library/node@$digest"
    checked_docker pull "$image" || return 1
  fi
  check_docker || return 1
  export LAB_IMAGE="$image"
}
