#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
studio_root="$PWD"
export PATH="$studio_root/.runtime/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if command -v node >/dev/null 2>&1 && node -e 'let[a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||a===22&&b>=18?0:1)' 2>/dev/null; then
  exec node "$studio_root/scripts/studio-launcher.mjs" "$@"
fi
studio_arch="$(uname -m)"
case "$studio_arch" in arm64) studio_arch=arm64;; x86_64) studio_arch=x64;; *) echo 'Unsupported Mac CPU.';exit 1;; esac
studio_version=v24.22.3
case "$studio_arch" in
  arm64) studio_hash=ff6e17d4874b76d272212b908cc020d6e815fba5a6c7eaaa06add725840307fd;;
  x64) studio_hash=977614af0504c81045e7fd85596dbca0e5f951b96681516dadafedcca8c447f7;;
esac
studio_archive="node-$studio_version-darwin-$studio_arch.tar.gz"
mkdir -p "$studio_root/.runtime/downloads"
echo 'Preparing official Node.js runtime for this Mac (first run needs Internet)...'
curl --fail --location --show-error --retry 2 --proto '=https' --tlsv1.2 "https://nodejs.org/dist/$studio_version/$studio_archive" -o "$studio_root/.runtime/downloads/$studio_archive.part"
studio_actual="$(shasum -a 256 "$studio_root/.runtime/downloads/$studio_archive.part" | cut -d ' ' -f 1)"
if [ "$studio_actual" != "$studio_hash" ]; then echo 'Download checksum failed. Please retry installation.';exit 1;fi
tar -xzf "$studio_root/.runtime/downloads/$studio_archive.part" -C "$studio_root/.runtime"
mv "$studio_root/.runtime/node-$studio_version-darwin-$studio_arch" "$studio_root/.runtime/node"
export PATH="$studio_root/.runtime/node/bin:$PATH"
exec "$studio_root/.runtime/node/bin/node" "$studio_root/scripts/studio-launcher.mjs" "$@"
