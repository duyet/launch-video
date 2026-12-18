#!/bin/sh
# Renders one cut. The render server does not follow the assets symlink, so the cut is staged as real files first.
# Usage: scripts/render.sh master|vertical   (writes renders/raw-<cut>.mp4; post-process with scripts/finish.sh)
set -eu
. "$(dirname "$0")/env.sh"
cut="$1"
here="$(cd "$(dirname "$0")/.." && pwd)"
stage="$here/renders/stage-$cut"
mkdir -p "$here/renders"
rsync -aL --delete --exclude .hyperframes --exclude renders "$here/$cut/" "$stage/"
cd "$stage"
npx hyperframes render -w 2 --quiet -o "$here/renders/raw-$cut.mp4" .
