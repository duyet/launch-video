# Feature spots: Backdrop, Blur text, Arrow

Goal (from the owner): more versions of the Shott launch video, each one promoting one feature: **backdrop**, **blur text** (Hide), **arrow**. They post on TikTok/Reels/Shorts and X, next to the 38 s launch film.

## What each spot is

- One feature, one situation, one promise. About 15 s (12 to 16 s). Two cuts of the same spot: **9:16** (1080x1920, burned-in captions, the main one) and **16:9** (1920x1080, no burned captions, an .srt next to it).
- Same look as the launch film so they read as one campaign: ground #F3E9E4, ink #141416, Geist 300 with one 800 phrase, pastel headline cards, the real app UI as the only material, coral #FF6B4A only where the UI has it and on the end card. Read `direction/STORY.md` (A), `direction/SPEC.md`, `direction/SOUND.md`, `direction/CAPTIONS.md` and the existing cuts in `film/master` and `film/vertical` first, and reuse their scenes, helpers (`film/assets/lib/shott.js`), end card and caption style.
- The first second is the hook: the feature's result or its problem, readable on a muted phone. End on the end card (mark, "Shott", one line, "App Store"), last 2 s.
- Show only real captures from `raw/film` and `raw/ui` (list them; `film/captures.json` says how the existing crops were measured). Never draw fake UI. A touch dot over a real tap is fine. Animating between two real captures (a mask reveal, a crossfade) is fine.

## The three spots

1. **backdrop**, "Post-ready in one tap": a plain screenshot on the page; the Backdrop panel; gradients, wallpapers and "Your photo" swap on the beat; blur and shadow; Copy, and the dressed picture floods the frame. Material: film-post-*, film-export-post-*, raw/ui 3-Backdrop-panel, 4-Third-gradient, Image-backdrops, Backdrop-more, Backdrop-moved, 5-Shadow-raised, Copied*.
2. **blur**, "Hide just the words": a chat and a receipt; auto-hide blurs the card number and email on open; a drag over a name and the box fits the words; blur, pixelate, solid, erase. Material: film-receipt-*, film-chat-*, film-chat-drag-*, raw/ui 2-Auto-hidden, 3-Box-blurred, 3-Box-pixelated, 3-Box-redacted, 2-Line-erased, 2-Box-colors.
3. **arrow**, "Point at what matters": a bug screenshot; draw an arrow, bend it by the middle handle, the four styles and colors, then crop. Material: film-bug-arrow-*, film-bug-arrow-bend-*, film-bug-crop-*, raw/ui 2-Arrow-drawn, Arrow-outline, 1-Arrow-panel, gif-arrow-*, Arrow-drawn-over-the-backdrop.

## Sound and voice

- Voice: ElevenLabs, voice Matilda, model eleven_multilingual_v2, the settings in `film/scripts/vo-elevenlabs.mjs` (read it; the key is read from ~/.config/elevenlabs/key and must never be printed, logged or copied). Short lines, 20 to 35 words a spot. Write "Shot" in the TTS text for "Shott". Starter tier: output_format mp3_44100_128.
- Music: cut the existing Lyria bed (`film/assets/audio/lyria-take*.mp3`, 100 BPM, beats in lyria-take3.beats.json) to the spot; sfx from `film/assets/sfx` on real taps only. Finish with `film/scripts/finish.sh` (-14 LUFS).

## Where things go (three spots are built at the same time by three agents)

- Your cut folders: `film/spot-<name>-9x16` and `film/spot-<name>-16x9` (copy the structure of `film/vertical`, including how it reaches `assets`). Your files in shared folders carry your name: `film/assets/captures/<name>-*.png`, `film/assets/vo/<name>/`, `film/assets/audio/<name>-*`, `film/scripts/spot-<name>-*.{py,mjs}`. Never edit another spot's files or the shared `captures.json`, `audio.mjs`, `vo-elevenlabs.mjs`, master or vertical.
- The host has 15 GB shared. Render one at a time across all agents: `flock /tmp/claude-1000/s/176004137719/scratchpad/render.lock sh film/scripts/render.sh spot-<name>-9x16`, and check MemAvailable is at least 4 GB first. Leave no process running.
- Before rendering: `npx hyperframes check --json` clean, then snapshot review and look at the frames yourself (hook frame, each beat, end card). Write `film/spot-<name>-9x16/REVIEW.md`.
- Output: `out/shott-<name>-9x16.mp4`, `out/shott-<name>-16x9.mp4`, `out/shott-<name>-16x9.srt`, and a cover `out/thumb-<name>.jpg` (1080x1920, from a real frame).
