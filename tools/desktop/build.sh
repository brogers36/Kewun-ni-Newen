#!/bin/bash
# Build the desktop app (Windows, macOS, Linux) for Steam or direct download.
# usage: bash tools/desktop/build.sh [out_dir]   (run after python3 build.py, which writes www/)
# Needs Node; downloads Electron and @electron/packager into a scratch folder the first time.
set -e
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
OUT=${1:-$ROOT/../kewun_desktop}
WORK=$OUT/work; mkdir -p "$WORK"
if [ ! -d "$WORK/node_modules/@electron/packager" ]; then (cd "$WORK" && npm init -y >/dev/null && npm install --no-audit --no-fund electron@45 @electron/packager >/dev/null); fi
EV=$(node -e "console.log(require('$WORK/node_modules/electron/package.json').version)")
rm -rf "$WORK/src" && mkdir -p "$WORK/src/app"
cp "$ROOT/desktop/package.json" "$ROOT/desktop/main.js" "$ROOT/desktop/preload.js" "$ROOT/desktop/icon.png" "$WORK/src/"
# the game: everything in www/ except the web-only service workers and install files
(cd "$ROOT/www" && cp -r index.html a ending.mp4 icon-512.png "$WORK/src/app/")
for P in win32:x64 darwin:x64 darwin:arm64 linux:x64; do
  PL=${P%%:*}; AR=${P##*:}
  (cd "$WORK" && npx --no-install electron-packager src KewunNewen --platform=$PL --arch=$AR --electron-version=$EV \
     --out="$OUT/build" --overwrite --asar --app-copyright="© 2026 Brandon M. A. Rogers" \
     --app-bundle-id=io.github.brogers36.kewunnewen --executable-name=KewunNewen >/dev/null)
  (cd "$OUT/build" && rm -f "KewunNewen-$PL-$AR.zip" && zip -qry "KewunNewen-$PL-$AR.zip" "KewunNewen-$PL-$AR")
  echo "built $OUT/build/KewunNewen-$PL-$AR.zip"
done
