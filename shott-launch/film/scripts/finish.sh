#!/bin/sh
# Finishes a raw render for upload: loudness to -14 LUFS integrated, true peak -2 dBTP (two-pass loudnorm),
# H.264 High yuv420p, AAC LC 192 kbps, faststart. Usage: scripts/finish.sh <raw.mp4> <out.mp4> [crf]
set -eu
. "$(dirname "$0")/env.sh"
in="$1"; out="$2"; crf="${3:-20}"
m=$(ffmpeg -hide_banner -nostats -i "$in" -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$m" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
af="loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo"
ffmpeg -y -v error -i "$in" -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf "$crf" -af "$af" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$out"
