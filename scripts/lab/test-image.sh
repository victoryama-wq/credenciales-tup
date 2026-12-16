#!/usr/bin/env bash
# Probar el mismo helper sin invocar el daemon ni abrir la red.
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
digest=sha256:e484ae3f1e3c378021c967fd42254f343c302a9263e412280eac32bf5bca7008
primary=node@$digest
mirror=mirror.gcr.io/library/node@$digest

for result in primary mirror neither; do
  dir="$tmp/$result"
  mkdir "$dir"
  status=0
  bash -euo pipefail -s -- "$dir" "$result" > "$dir/simulation.log" <<'TEST' || status=$?
source scripts/ci/image.sh
dir=$1
result=$2
docker() {
  [[ $# == 4 && $1 == --config && $2 == "$dir/config" && $3 == pull ]] || exit 10
  [[ -d $2 && -z $(ls -A "$2") ]] || exit 11
  echo "$4" >> "$dir/pulls"
  if [[ $result == neither ]]; then return 12; fi
  [[ $result == primary || $4 == mirror.gcr.io/* ]]
}
pull_node "$dir/config"
echo "$LAB_IMAGE" > "$dir/selected"
TEST
  if [[ $result == primary ]]; then
    [[ $status == 0 && $(<"$dir/pulls") == "$primary" && $(<"$dir/selected") == "$primary" ]]
  else
    [[ $(<"$dir/pulls") == "$primary"$'\n'"$mirror" ]]
    if [[ $result == mirror ]]; then
      [[ $status == 0 && $(<"$dir/selected") == "$mirror" ]]
    else
      [[ $status == 12 && ! -e $dir/selected ]]
    fi
  fi
  echo "Docker simulado · $result correcto"
done
