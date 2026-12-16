#!/usr/bin/env bash
# Dobles sin daemon. El archivo de socket es real pero nunca recibe conexiones.
set -euo pipefail
digest=sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008
primary=node@$digest
mirror=mirror.gcr.io/library/node@$digest

if [[ ${1:-} == --case ]]; then
  source scripts/ci/docker.sh
  source scripts/ci/image.sh
  dir=$2
  scenario=$3
  socket=$4
  expected=unix://$socket
  unset DOCKER_HOST DOCKER_CONTEXT LAB_IMAGE LAB_USER
  export DOCKER_CONFIG="$dir/original"
  case "$scenario" in
    host) export DOCKER_HOST="$expected" ;;
    context) export DOCKER_CONTEXT=custom ;;
    conflict) export DOCKER_CONTEXT=custom DOCKER_HOST=unix:///other.sock ;;
    missing) export DOCKER_HOST="unix://$dir/missing.sock" ;;
    tcp|ssh) export DOCKER_HOST="$scenario://other.invalid" ;;
    file) export DOCKER_HOST="unix://$dir/trace" ;;
    conventional) export DOCKER_CONTEXT=rootless ;; # El nombre no determina el modo.
  esac

  id() {
    if [[ $1 == -u ]]; then echo 1201; else echo 1302; fi
  }
  docker() {
    if [[ $1 == context ]]; then
      [[ $2 == inspect && $DOCKER_CONFIG == "$dir/original" ]] || exit 10
      [[ $scenario != host ]] || exit 11
      if [[ $scenario == context ]]; then [[ $DOCKER_CONTEXT == custom ]] || exit 12; fi
      if [[ $scenario == remote ]]; then echo ssh://other.invalid; else echo "$expected"; fi
      return
    fi
    [[ $1 == --config && $2 == "$dir/config" && $3 == --host && $4 == "$expected" ]] || exit 13
    [[ $DOCKER_HOST == "$expected" && $DOCKER_CONFIG == "$2" && -z ${DOCKER_CONTEXT:-} ]] || exit 14
    [[ -d $2 && -z $(ls -A "$2") ]] || exit 15
    shift 4
    case "$1" in
      info)
        if [[ $scenario == denied ]]; then return 18; fi
        [[ $3 == *'.SecurityOptions'* && $3 == *'.ID'* ]] || exit 16
        if [[ $scenario == conventional ]]; then echo 'engine name=seccomp'
        elif [[ -f $dir/changed ]]; then echo 'second name=rootless'
        else echo 'engine name=seccomp name=rootless name=cgroupns'; fi ;;
      pull)
        echo "$2" >> "$dir/trace"
        if [[ $scenario == neither ]]; then return 19; fi
        [[ $scenario != mirror || $2 == "$mirror" ]] ;;
      run)
        [[ $2 == --user && $3 == "$LAB_USER" && $4 == "$LAB_IMAGE" ]] || exit 17
        echo "run $3 $4" >> "$dir/trace" ;;
      *) exit 20 ;;
    esac
  }

  select_docker "$dir/config"
  pull_node
  if [[ $scenario == changed ]]; then touch "$dir/changed"; fi
  checked_docker run --user "$LAB_USER" "$LAB_IMAGE"
  exit 0
fi

tmp=$(mktemp -d)
node -e "require('node:net').createServer().listen(process.argv[1])" "$tmp/fixture.sock" &
server=$!
trap 'kill "$server" 2>/dev/null || true; wait "$server" || true; rm -rf -- "$tmp"' EXIT
for i in {1..100}; do
  if [[ -S $tmp/fixture.sock ]]; then break; fi
  sleep 0.05
done
[[ -S $tmp/fixture.sock ]]
for scenario in conventional rootless context host conflict missing denied file tcp ssh remote changed mirror neither; do
  dir="$tmp/$scenario"
  mkdir "$dir"
  : > "$dir/trace"
  status=0
  bash "$0" --case "$dir" "$scenario" "$tmp/fixture.sock" > "$dir/log" 2>&1 || status=$?
  trace=$(<"$dir/trace")
  case "$scenario" in
    conventional) [[ $status == 0 && $trace == "$primary"$'\n'"run 1201:1302 $primary" ]] ;;
    rootless|context|host) [[ $status == 0 && $trace == "$primary"$'\n'"run 0:0 $primary" ]] ;;
    mirror) [[ $status == 0 && $trace == "$primary"$'\n'"$mirror"$'\n'"run 0:0 $mirror" ]] ;;
    neither) [[ $status == 1 && $trace == "$primary"$'\n'"$mirror" ]] ;;
    changed) [[ $status == 1 && $trace == "$primary" ]] ;;
    *) [[ $status == 1 && -z $trace ]] ;;
  esac
  echo "Docker simulado · $scenario correcto"
done
