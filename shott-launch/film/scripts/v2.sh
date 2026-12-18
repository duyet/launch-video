#!/bin/sh
# Runs a HyperFrames command on one v2 cut. The cut's assets and compositions are symlinks and the render server
# does not follow them, so the cut is staged as real files first (only the files the v2 cut uses).
# Usage: scripts/v2.sh v2-16x9|v2-9x16|v2-15s <hyperframes args...>
#   scripts/v2.sh v2-16x9 check --json
#   scripts/v2.sh v2-16x9 snapshot --at 1,5,10
#   scripts/v2.sh v2-16x9 render --quality draft -w 2 -o ../raw-v2-16x9.mp4     (then scripts/finish.sh)
set -eu
. "$(dirname "$0")/env.sh"
cut="$1"; shift
here="$(cd "$(dirname "$0")/.." && pwd)"
stage="$here/renders/stage-$cut"
mkdir -p "$stage/assets" "$stage/compositions"
rsync -a --delete --exclude .hyperframes --exclude assets --exclude compositions "$here/$cut/" "$stage/"
rsync -aL --delete "$here/v2/compositions/" "$stage/compositions/"
rsync -aL --delete --include 'v2/***' --include 'lib/***' --include 'fonts/***' --include 'brand/***' --include 'audio/' --include "audio/$cut-*" --include 'vo/' --include 'vo/v2/***' --exclude '*' "$here/assets/" "$stage/assets/"
cd "$stage"
exec npx --yes hyperframes@0.10.15 "$@"
