#!/usr/bin/env bash
# The three thumbnails: one still per folder in thumbs/, snapshotted at 0.5 s and written as JPG to ../out.
set -euo pipefail
cd "$(dirname "$0")/.."
. scripts/env.sh
for name in youtube tiktok x; do
  rm -rf "thumbs/$name/shot"
  npx hyperframes snapshot "thumbs/$name" --at 0.5 --no-end -o "thumbs/$name/shot" >/dev/null
  ffmpeg -loglevel error -y -i "thumbs/$name/shot/frame-00-at-0.5s.png" -q:v 2 "../out/thumb-$name.jpg"
done
