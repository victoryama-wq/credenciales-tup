#!/usr/bin/env bash
# Abastecimiento sin hooks. Solo se ejecuta en la copia temporal.
set -euo pipefail
[[ $PWD == "$LAB_DIR" && ! -e src/.npmrc && ! -e src/functions/.npmrc ]]
mkdir -p tools/{java,emulators} downloads
fetch() {
  [[ $1 == https:* ]]
  local file=downloads/${1##*/}
  if [[ ! -f "$file" ]]; then
    curl -q --proto '=https' --proto-redir '=https' -fsSL --retry 3 "$1" -o "$file"
  fi
  echo "$2  $file" | sha256sum --check
}

fetch 'https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/OpenJDK21U-jre_x64_linux_hotspot_21.0.13.1_2.tar.gz' \
  18f44fab9065217f3ba61d0eef8a7b5f3c3713aa7293001b0d4ac10ede3850f0
tar -xzf downloads/OpenJDK21*.tar.gz -C tools/java --strip-components=1

# SHA-256 de downloadableEmulatorInfo.json de firebase-tools 15.38.1.
base=https://storage.googleapis.com/firebase-preview-drop/emulator
fetch "$base/cloud-firestore-emulator-v1.22.0.jar" 9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c
fetch "$base/cloud-storage-rules-runtime-v1.1.3.jar" 0cd52db6f6271d62078f805220706377c849220b73bd68aa27078d977df9c900
fetch "$base/ui-v1.15.0.zip" 97d8c4c574e3f20c4d690a2ce8373eef76ab024da73279a062dba8517f88cf9a
cp downloads/*.jar tools/emulators/
unzip -qo downloads/ui-v1.15.0.zip -d tools/emulators/ui-v1.15.0
test -f tools/emulators/ui-v1.15.0/server/server.mjs

export npm_config_ignore_scripts=true npm_config_audit=false npm_config_fund=false
npm install --prefix tools firebase-tools@15.38.1
node -e "require('node:assert').strictEqual(require('./tools/package-lock.json').packages['node_modules/firebase-tools'].integrity,
  'sha512-UdP4x/XfVSlAJoeDKy3RdYnJEF1E/XpCbzH2gfAYoT7bcGl4Jh5PLqwibUFmX/QLl8U+kls/eh4XtDXBcc+SzQ==')"
for dir in src src/functions; do
  (cd "$dir" && npm ci --engine-strict --strict-peer-deps)
done
