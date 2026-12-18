# REVIEW

Draft 2 of the Shott launch film: two cuts and three thumbnails, built from `direction/SPEC.md`. Every shot now comes from the real `raw/film/` captures.
Notes follow review.md: `t · where · problem → change · what stays`, ranked P0 / P1 / P2.

## What was measured

- `npx hyperframes check --json --no-cache`, re-run after the last edit:
  - master ok, 0 errors, 0 warnings;
  - vertical ok, 0 errors. Its warnings are listed under "Kept on purpose". One new info finding: `canvas_covered` at 12.0 s (frame 360). That is the one bare frame where the V3 whip-up hands over to V4.
- `snapshot --review` on both cuts (`renders/review-master/`, `renders/review-vertical/`). I looked at the beat sheets and every seam strip. Each blur-swap or whip seam (master 504, vertical 144, 252, 360) has one bare page frame, which is the pattern draft 1 had.
- QA stills at every burst cut and press, before and after, on both cuts (`renders/qa-m`, `qa-m2`, `qa-v`, `qa-v2`). I also pulled frames from the finished MP4s (`renders/qa-master.jpg`, `renders/qa-vertical.jpg`). Frame 950 shows "1 sec. ago" under the carried picture.
- Loudness, measured with ffmpeg ebur128 and `hyperframes audio --json` on the finished files:
  - master: -14.1 LUFS integrated, -1.9 dBTP, LRA 4.6 LU, no clipping;
  - vertical: -14.3 LUFS, -1.9 dBTP, LRA 3.4 LU, no clipping.
- Files: H.264 High yuv420p, AAC LC 48 kHz, moov before mdat (faststart). Master is 1152 frames, vertical 720.
- Voice placement: `scripts/audio.mjs` reports "every anchor within 2 frames, no overlaps".
- Not checked: nobody has listened to the mix, the splices or the voice. The sound was measured only.

## Fixed in this pass

- P0 · all scenes · the stand-ins did not show what the voice says → each shot is mapped to its `film-*` capture in `captures.json` (125 states, one source each), and the crops were recomputed.
  - Motion is the real bursts, stepped frame by frame:
    - the name drag (13 frames);
    - the arrow bend (13);
    - the crop corner (5);
    - the backdrop panel and its exports (5);
    - the Copy capsule (4).
  - The finished pictures are the exported PNGs: the bug chart with its arrow, the launch-day post in each backdrop, and the receipt.
  - `scripts/captures.py` deletes any capture no longer in the manifest. `SH.pt` throws on a missing point, so a bad mapping fails loudly instead of placing the finger at 0,0.
- P0 · S2 · it was a labelled placeholder → the real terminal, its four secrets masked in turn (164-176), then the real "Hid 4 private details" toast at 180.
- P0 · S6 · the share sheet, the panel and Copy were stand-ins → the real sequence, entirely from captures:
  - 684: the Photos screen whips in and tilts down to Share.
  - 718: Share is pressed and the real share sheet rises.
  - 763: "Edit in Shott" is pressed, followed by the match cut to the bare export (765).
  - 792: Backdrop tool, with the first gradient applied.
  - 804: Image tab, with its first wallpaper.
  - 816: Colormix.
  - 828: the third gradient.
  - 836-848: the shadow is dragged from 30% to 100%.
  - 864: Copy, with the real capsule burst.
  - A tab press applies that tab's first fill (`BackdropPanel.kindBinding` in the app), so each press cuts the panel and the export together.
- P1 · S6c → S7 (944-980) · Home was small, with the right of the frame empty → the picture is carried into its own Recent tile on a close-up Home (grid centred, 0.82). S7 then pulls back to the whole Home (972-986), and the headline lands at 984 once the move has cleared its column. The headline also leaves at 1056 instead of popping at the cut to S8.
- P1 · V4-V5 · the vertical Home was 507 px wide in a 900 px zone → the Home window is now framed on the Recent grid in the hero zone. V5 tilts up to the mark, and the window shortens so no tile tops peek in under "Recent".
- P1 · m09 "Shott" · the cue was 21.5 frames late → the row press moved to 763, so the voice and the press land together (763.5).
- P1 · m06 "black" · the cue was 7.7 frames late → the Solid press moved to 486, on the word.
- P1 · v03 "blur" · the cue was 7.2 frames late → the finger lifts at 198, on the word.
- P1 · m05 / m06 · 3 frames between "it." and "Blur," → 34 frames. This was a draft-1 bug in the word timing. MiniMax's word times had "Drag" 1.07 s early, so it sounded at about frame 410, not 378. The onset rule in `audio.mjs` now merges silences split by a blip under 40 ms. "Drag" is at 378 and "it." ends at 398.
- P2 · S6c · the Copy label was half covered by the touch dot → Copy is pressed on the capsule's glyph and the finger lifts at once (864-866).
- P2 · YouTube thumbnail · the card started mid-bubble → rebuilt from the receipt: the original rows behind, the export with four rows hidden in front, and the real toast on the seam.
- P2 · V3 · a white rectangle showed over a bubble in the arrow shot → V3 uses the chart capture, cropped to the chart and totals (source y 620-1406). The arrow's own bar sits below the crop. In the finished vertical, every frame from 248 to 306 is free of white shapes (`renders/qa-v3-arrow.jpg`).
- P1 · touch dot · on a selected style, the Copy capsule or a swatch, the dark dot vanished on dark UI → it has a 3 px white ring and a soft shadow, in every scene of both cuts.
- P1 · S6b 836-848 · the shadow crossfade faded both exports at once, so the page showed through → the 100% export fades in over the 30% one, which stays opaque.
- P2 · thumbnails · the toast crops caught a sliver of the screen above them → cropped inside the pill. TikTok's card stopped on the Share button's top edge → it stops above it. X now sits on the page, like the film, instead of gradient on gradient.

## Open

- P2 · S5 540-558 / V3 258-276 · the arrow drawing is the finished arrow revealed through a moving mask under the finger. There is no burst of the draw itself. Everything after it (the bend, the unpick) is real frames.
- P2 · S6a 718 · the share sheet rises by a clip reveal of the real sheet capture. There is no capture of the sheet in motion.
- P2 · S6b 836-848 · the finger drags the Shadow knob over a still panel. The knob jumps to 100% at 848, when the panel-05 capture cuts in. The picture's shadow crossfades over the same 12 frames, so the result moves and the control does not.
- P2 · S4 432 · Blur is already the style, so its press changes nothing on screen. This is true to the app.
- P2 · S3 · Home with the Paste card is still the older `ui/Home-empty-light` UI test capture. It is real app UI, but not from the `film-*` set.
- P2 · V2 / S4 · the redaction bar runs past the left edge of the crop because the app draws it from the canvas edge. It reads as cut off.
- P2 · the hook (S1 0-60, V1) is the fixture receipt (the input image), not a screen capture.
- P2 · V3 253 · the touch dot enters one frame before the chart card has faded in, and shows alone under it for that frame.

## Creative calls

- No VO line was rewritten and no clip was regenerated. Each line matches its capture:
  - The chat hides a phone, hidden on open, and a name, hidden by the drag. No line calls either an email.
  - The receipt hides the card, IBAN, email and phone.
  - No line speaks a count, and neither do the captions or the SRT. The only count on screen is the app's own toast, "Hid 4 private details".
- The music is the Lyria take 3, stretched from about 104 to 100 BPM and edited by bar onto the SPEC grid. A 60 Hz high-pass and a -6 dB shelf at 150 Hz tame its heavy low end. The bed is pre-ducked.
- Effects are the bundled HyperFrames sounds. An effect plays only where the picture shows a cause. With the real captures, the Done press (631, V 343) and the unpick tap (583, V 301) now get a tap, and the drag and bend get none.
- The voice is MiniMax speech-2.8-hd, `English_CalmWoman`, the VO.md fallback. There was no ElevenLabs key at `~/.config/elevenlabs/key`; I checked again before the final pass. "Shott" is sent to TTS as "Shot". Captions and the SRT write "Shott".
- The thumbnails:
  - YouTube: "Hide it before you send", the receipt before and after.
  - TikTok: the same line over the hidden receipt.
  - X: "Make your screenshot beautiful" with the launch-day export.

## Kept on purpose

- vertical `outside_safe_zone` on the headlines (y 196), the captions (centred on y 1240) and the end-card address (y 1270). The SPEC sets these bands. They clear TikTok's right rail but not its top bar. To move them, change the SPEC bands.
- vertical `contrast_aa_failure` on the coral ↗. It is a glyph, not text. The address beside it is ink.
- vertical `timeline_track_too_dense` in `captions.html`. The file is generated, with one element per caption group.

## Weakest shot

S6b's shadow drag: the knob does not move under the finger until the cut. Next weakest is the arrow draw, which is a mask, not a burst. A capture burst of each would make them real.

## Rebuild

```
. scripts/env.sh                   # ffmpeg with libx264/AAC, and the Chrome path HyperFrames renders with
python3 -I scripts/captures.py     # captures.json -> assets/captures (+ captures.js with crops and points)
node scripts/music.mjs             # music bed per cut
node scripts/audio.mjs             # voice placement, ducked bed + effects, audio blocks, captions, SRT
scripts/render.sh master && scripts/finish.sh renders/raw-master.mp4 ../out/shott-launch-16x9.mp4 16
scripts/render.sh vertical && scripts/finish.sh renders/raw-vertical.mp4 ../out/shott-launch-9x16.mp4 16
scripts/thumbs.sh                  # thumbs/* -> ../out/thumb-{youtube,tiktok,x}.jpg
```
