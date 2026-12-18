# REVIEW: backdrop spot, "Post-ready in one tap"

Two cuts of one 14.4 s spot: 432 frames, 6 bars at 100 BPM, 18 frames to a beat. The frames are the same in both cuts.
- `film/spot-backdrop-9x16` is the main cut, with burned-in captions.
- `film/spot-backdrop-16x9` has no captions; `out/shott-backdrop-16x9.srt` goes with it.

## Material (real captures only)

| What | Source in `raw/` | Crop |
| --- | --- | --- |
| The picture, bare | `film/film-export-post-01.png` (1179 px) | placed at 177, 177 on a clear 1533 canvas, where the dressed exports hold the shot (measured), so bare and dressed match pixel for pixel |
| The picture, blue, meadow, pink, pink + shadow 100% | `film/film-export-post-02..05.png` | whole, 960 px |
| Backdrop panel | `film/film-post-01..05.png` | 40, 1420, 1126x860 at 0.7, seen through a 210 px window |
| Tool bar (bare, in use, pressed) | `film/film-post-00`, `film-copy-01`, `film-copy-burst-02` | 20, 2280, 1166x342 at 0.7 (the whole shadow) |
| Copied card | `film/film-copy-04.png` | 390, 1118, 428x468 at 0.9 |

The 9:16 cut uses its own, larger crops of the same captures (`backdrop-v-*`): the exports at 1200 px, the panel at 0.8 (901 px wide, seen through a 240 px window), the tool bar at 0.74 (863 px) and the Copied card at 1.1. The 16:9 cut keeps the crops above.

- Crops: `scripts/spot-backdrop-captures.py`, which writes `assets/captures/backdrop-*`. The shared `scripts/captures.py` deletes every PNG that is not in `captures.json`. Rerun the spot script after anyone runs it.
- Each press has a real cause in the app (`EditorModel` line 343, `BackdropPanel.defaultFill`):
  - the Backdrop tool applies the remembered or first gradient (blue);
  - the Image tab applies its first wallpaper (meadow);
  - the Colormix tab applies its first gradient (blue);
  - swatch 3 applies pink;
  - the Shadow thumb is dragged from 30% to 100%.

## Beats (frame, s)

| Frame | What happens |
| --- | --- |
| 0 | Hook: the bare post, the real tool bar under it, and "Post-ready / in **one tap**" already landed |
| 18 (0.6) | Backdrop is pressed. The blue export crossfades on the card (corners round), then grows out from behind it (f22-34). The picture shrinks above the panel, as the canvas does in the app. |
| 60-66 | The headline swaps to "Pick a / **backdrop**" (the panel's own title) |
| 72 (bar 2) | Image tab, which applies the meadow wallpaper |
| ~108 | The finger rests by the Your photo tile (no press) |
| 126 | Colormix tab, which applies blue |
| 144 (bar 3) | Swatch 3, which applies pink to yellow |
| 150-162 | The panel tilts to Shadow |
| 174-190 | The Shadow drag. The 100% capture is revealed behind the finger, and the picture's shadow deepens. |
| 196-206 | Panel out; the tool bar is back with Backdrop marked in use |
| 216 (bar 4) | Copy. The capsule cuts to its pressed state. The backdrop floods the frame: a seamless continuation of the export's own gradient (#fda4af to #fdba74 to #fde68a, sampled). The picture grows. |
| 232-267 | The real Copied card |
| 267-344 | The dressed picture alone on its backdrop |
| 344-354 | Picture and flood leave as one layer, back to the page |
| 352-374 | End card: the icon lands on the bar 6 downbeat (360), "Shott" wipes in (360-370), then "Post-ready in **one tap**" and "↗ On the App Store". It is still from 374 to 432. |

## Voice and sound

- ElevenLabs Matilda, `eleven_multilingual_v2`, with the settings from `vo-elevenlabs.mjs`, at mp3_44100_128. 21 words.
- The lines, with the frame each anchor word lands on:
  - "Tap Backdrop." (18)
  - "Try a wallpaper, your own photo, or a gradient." (72 / 134; split at the comma)
  - "Raise the shadow." (174)
  - "Then Copy." (216)
  - "It's ready to post." (260)
  - "Shott." (362)
- `scripts/spot-backdrop-audio.mjs` reports every anchor within 2 frames (all 0) and no overlaps.
- Music is the Lyria take 3 cut `[2,4] [30,8] [66,8] [94,-]`:
  - bar 1 is bare;
  - the groove comes in at bar 2;
  - the bed is held back over the two beats before Copy;
  - it opens on Copy;
  - the chord lands at 360.
- Effects, each on a real tap or its result: taps at 19, 73, 127 and 145, a riser into a deep tap and an impact at 217 (Copy), and a pop at 233 (Copied). The whoosh that was on the exit (345) is gone: nothing moves fast there.

## What was checked

- `npx hyperframes check --json` on both cuts: ok, 0 errors. The warnings below are kept on purpose:
  - `outside_safe_zone` on the headlines (top-left), the captions (bottom) and the 9:16 end line (right edge). These are the SPEC.md vertical bands, which the launch film uses too.
  - `contrast_aa_failure` on the coral ↗ glyph. It is the one coral glyph SPEC.md asks for.
  - `timeline_track_too_dense` on captions.html.
  - `container_overflow` on the panel stack: it is clipped by its window on purpose, marked `data-layout-allow-overflow`.
- `snapshot --review` on 9:16 (beats, seams, phone sheet).
- 9:16 stills at 0, 10, 20, 22, 24, 26, 30, 36, 40, 56, 60, 66, 70, 72, 74, 108, 110, 128, 146, 165, 175, 182, 186, 192, 205, 218, 222, 226, 240, 300, 346, 350, 354, 362, 380 and 431.
- 16:9 stills at 0, 10, 20, 26, 36, 60, 70, 74, 108, 128, 146, 165, 182, 192, 205, 218, 222, 226, 240, 300, 350, 362, 380 and 431. These were taken before the dot re-entry and exit fixes, so they were checked again on the finished MP4 at 22, 50, 56, 62, 66, 344, 348, 352 and 356: the dot comes in from the right below the headline, and the exit shows no edge.
- Frames 0, 30, 100, 186, 240, 300, 380 and 431 pulled from both finished MP4s.
- Finished files: 432 frames each, 14.4 s, H.264 High, AAC 48 kHz, faststart.
  - Loudness (ebur128 and `hyperframes audio --json`): -14.8 LUFS integrated, -1.6 dBTP, LRA 7.4, no clipping, the same on both cuts.
  - Sound runs the whole length; the only silence is the last 0.4 s of the fade.
- Not checked: nobody has listened to the mix. It was measured only.

## 9:16 relayout (after the lead's review)

The first 9:16 cut used only the top third of the frame. The shot is now the hero, between the headline (y 200-420) and the captions (y 1480-1555); nothing sits below y 1600. Timings, voice and music are unchanged.

| Phase | Frames | Layout |
| --- | --- | --- |
| Hook | 0-18 | bare shot 820 px wide at y 456-1276, the tool bar (863 px) right under it |
| Panel | 19-216 | dressed picture 740 px at y 436-1176, the panel 901 px wide at y 1196-1436; after Done the bar sits at the panel's place |
| Copy and after | 216-344 | the picture box 1092 px, so the shot is 840 px wide (x 120-960), centred on y 945; the Copied card 471x515 on it |
| End card | 352-432 | icon 420 px at y 500-920; "Shott" 180 px, the line 68 px, "↗ On the App Store" 52 px, last baseline 1336 |

- The captions moved from top 1194 to top 1470 (`writeCaptions` in `scripts/spot-backdrop-audio.mjs`, rerun: every anchor within 2 frames, no overlaps).
- Fixed after looking: while the picture grew from the panel size to the flood size (f216-236), its own backdrop showed as a lighter square on the flood, because the flood's gradient stops were tied to the final rect. The flood's gradient is now a band that moves and scales with the picture (transforms only), so there is no square at any frame.
- 9:16 stills after the relayout: 0, 10, 24, 40, 72, 100, 130, 150, 165, 182, 192, 205, 216, 218, 222, 226, 230, 236, 240, 270, 300, 346, 362, 380, 424 and 431, and frames 0, 30, 72, 105, 140, 165, 192, 210, 226, 245, 300 and 380 from the finished MP4.
- Kept: the panel's rightmost swatch or wallpaper reaches x 981, inside the right 140 px band, from y 1300 down. Nothing tapped is there: the Image tab sits at x 820 and Copy at x 778.

## Fixed after looking

- P1 · 0.0 s · the tool bar crop cut off its own shadow, so a hard-edged rectangle showed on the page → crop widened to take in the whole shadow, and the picture drawn above it.
- P1 · 0.87 s · the panel rose while the blue picture was still shrinking over it → the panel now comes in at f30 and the shrink takes f19-33.
- P1 · 0.8-1.5 s · the finger floated in empty space after the bar left → it lifts after the press (f22) and comes back from the edge for the Image tab (f50-64).
- P1 · 7.5-11.5 s · the picture's own backdrop showed as a square on the flood → the flood continues the export's own gradient, so the picture's backdrop becomes the frame.
- P1 · 11.5-11.7 s · fading the picture and the flood separately showed the square again → they leave as one layer.
- P2 · hook · the card sat 10 px from the tool bar → the bar moved down 10 px.
- P2 · 13.6 s · the 9:16 end line ran past the TikTok right edge → 64 px down to 58 px (since enlarged to 68 px in the relayout; it spans x 206-874). A safe-area warning still flags it.
- P2 · lint · initial hidden states were `tl.set` at 0 → `gsap.set`.

- P0 · sound · the first render's bed was silent outside Copy.
  - Cause: the envelope had two points 1e-12 s apart, so one term of the ffmpeg volume expression divided by zero. The resulting NaN muted the music and every effect.
  - Fix: `spot-backdrop-audio.mjs` now skips segments under 1 ms. Remixed, re-rendered, and the level measured in 0.5 s windows.
  - The shared `scripts/audio.mjs` has the same `t1 <= t0` test. It was not touched.

## Not made real (no capture exists)

- A photo of your own applied as the backdrop. The real Image tab, with the Your photo tile, is on screen while the voice says "your own photo", and the finger rests by the tile without pressing it. Pressing it opens the system picker, and nothing captured that.
- Image Blur above 0%. Every capture shows 0%, so the spot shows no blur and the voice does not mention it.
