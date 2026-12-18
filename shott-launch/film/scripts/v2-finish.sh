#!/bin/sh
# Finishes a v2 render for delivery: H.264 High yuv420p (bt709) at CRF 14, AAC LC 320 kbps, faststart, loudness
# -14 LUFS integrated with the true peak under -2 dBTP. With a fourth argument it also writes a ProRes master:
# the render's own video stream (give a ProRes render) with the same audio as 24-bit PCM.
# The audio comes from the mix v2-audio.mjs wrote (renders/<cut>-mix.wav), not from the render's own lossy track:
# one fixed gain, then a limiter for the few voice peaks over -2 dB; the gain is corrected once for what the limiter took.
# Usage: scripts/v2-finish.sh <render.mp4|.mov> <mix.wav> <out.mp4> [master.mov]
set -eu
. "$(dirname "$0")/env.sh"
in="$1"; mix="$2"; out="$3"; master="${4:-}"
loud() { ffmpeg -hide_banner -nostats -i "$mix" -af "$1ebur128" -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}'; }
chain() { echo "volume=$1dB,aresample=192000,alimiter=limit=0.76:level=false:attack=5:release=80,aresample=48000"; }
g=$(awk "BEGIN{print -14-($(loud ""))}")
g=$(awk "BEGIN{print $g+(-14-($(loud "$(chain "$g"),")))}")
wav="${out%.mp4}.audio.wav"
ffmpeg -y -v error -i "$mix" -af "$(chain "$g"),aformat=channel_layouts=stereo" -c:a pcm_s24le -ar 48000 "$wav"
ffmpeg -y -v error -i "$in" -i "$wav" -map 0:v:0 -map 1:a:0 -c:v libx264 -profile:v high -preset slow -crf 14 \
  -vf "scale=flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -r 30 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$out"
if [ -n "$master" ]; then
  ffmpeg -y -v error -i "$in" -i "$wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a pcm_s24le -ar 48000 "$master"
fi
rm -f "$wav"
echo "gain $g dB"
