# Source before running any script here: sh -c '. scripts/env.sh && node scripts/audio.mjs'
# ffmpeg/ffprobe with libx264 and AAC, and the Chrome HyperFrames renders with.
export PATH="/usr/lib/jellyfin-ffmpeg:$HOME/.npm-global/bin:$PATH"
export HYPERFRAMES_BROWSER_PATH="$HOME/.cache/hyperframes/chrome/chrome-headless-shell/linux-152.0.7977.30/chrome-headless-shell-linux64/chrome-headless-shell"
