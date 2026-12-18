# REVIEW: blur spot ("Hide just the words")

Two cuts of one 14.4 s spot: `film/spot-blur-9x16` (main, burned captions) and `film/spot-blur-16x9` (no captions, `out/shott-blur-16x9.srt`). Both cuts use the same frames and the same mix (`assets/audio/blur-bed.wav` plus the voice clips in `assets/vo/blur/norm`). Notes use review.md's form: `t · where · problem → change · what stays`.

## Beats (frames at 30 fps; 100 BPM, 18 frames a beat)

| Frames | What is on screen | Voice |
| --- | --- | --- |
| 0-16 | Hook. The receipt rows from `film-receipt-01` at 1.2x, sharp: IBAN, card number, email and phone. Headline: "Hide just the **words**". | "Shott hides your…" |
| 17-34 | On "hides", `film-receipt-02` shows through four masks, 4 frames apart: IBAN, Card, Receipt to, Phone. The labels and "Invoice 2048" stay sharp. | "…card number and email" |
| 38-96 | The real "Hid 4 private details" toast lands (spring 0.8): over the receipt's check mark in 9:16, above the card in 16:9. | "…the moment it opens." |
| 96-110 | Whip up into the chat (`film-chat-01`). The ask "Sure, just take my name off it" is visible. Headline: "Just the **name**". | "A name to hide?" |
| 140-189 | The finger comes in. It goes down on the name at 151 (tap), and the real drag burst `film-chat-drag-02..13` plays from 155. | "Drag over it." |
| 210 | Finger up. `film-chat-06`: the box fits "Dana Whitfield" and the bar is open. | "The box **fits** the words." |
| 243 / 259 / 278 | One press each: Blur (already on), Pixelate (`-07`), Solid (`-08`). Headline: "Four ways to **hide**". | "Blur, pixelate, solid," |
| 292-336 | Blur swap to a second chat (`1-Editor`). On "erase", the first bubble's words go: `3-Erased-bubble-read-back` is revealed through a mask, 304-310. | "or erase." |
| 342-432 | End card. The ink mark, then the icon lands on 360, on the chord. "Shott" wipes in as the voice says it (362). Then "Hide just the **words**" and "On the App Store". Still from 376. | "Shott." |

Music: the Lyria take 3 bed, cut to six bars. Bars 1-2 are bare. The groove comes in at 144, just before "Drag". The final chord lands at 360 and fades from 13.6 s. The only effects are four soft taps on the finger's presses (152, 244, 260, 279).

## What was measured

- `npx hyperframes check --json`: both cuts ok, 0 errors. 16:9 has no findings. The 9:16 cut's warnings are listed under "Kept on purpose". One 16:9 run failed because the browser did not shut down while other agents were rendering; it passed when re-run.
- `snapshot --at` on 18 frames per cut, and `snapshot --review` on both cuts (beats, both seams, phone sheet). I looked at each one.
- 18 frames from each finished MP4: 0, 16, 24, 34, 48, 59, 120, 152, 170, 190, 212, 246, 262, 281, 300, 312, 362 and 431.
- Loudness (ffmpeg ebur128 on the finished files): both cuts measure -14.5 LUFS integrated, -1.9 dBTP true peak, LRA 7.5 LU. `hyperframes audio --json` reports sound present and no warnings.
- Files: H.264 High yuv420p, AAC LC 48 kHz, 432 frames, 14.4 s, faststart (`scripts/finish.sh`, crf 16).
- Not checked: nobody has listened to the mix. The voice, the taps and the splices were only measured.

## Pass 2: the 9:16 layout (coordinator's review of the 1.5 s contact sheet)

The content filled only the top third, the cards were 60-70% of the width, and the bottom half was empty page. What changed, all in 9:16 unless noted:
- Hero box: 900x960 px at x 60-960, y 450-1410, between the headline (y 183-407) and the captions. Every screenshot is the editor canvas's full width (852 source px) at 1.056x, cropped taller from the real capture rather than stretched:
  - the receipt from its check mark to the rows' end (source y 556-1465);
  - the chat from the header past the ask into the real empty thread (480-1389);
  - the erase chat (680-1589).
- The captions now sit centred on y 1494 (1446-1542). Nothing sits below y 1600, and nothing important sits in the right 140 px from y 700 down (the card's right edge is at x 960; the receipt's values end at about x 930).
- End card: the block moved down 60 px, and both cuts now read "On the App Store" (ink, no coral arrow).
- Toast (both cuts): the shared crop showed a rim of the screen behind the pill → the spot's own `blur-toast` crop sits 4 px inside it.
- Timings, voice and music are unchanged: `blur-bed.wav` has the same checksum before and after.
- Frames looked at:
  - snapshots at 0, 34, 59, 112, 152, 180, 212, 250, 264, 283, 300, 315, 362 and 431;
  - from the re-finished MP4: 0, 24, 59, 110, 155, 190, 212, 246, 262, 281, 300, 312, 350 and 431, plus 16:9 frames 59 and 431;
  - a 3x zoom on the toast at 1.97 s.

## Fixed after looking (pass 1)

- P1 · 0.0 s · hook card · the bottom of "Today, 9:38" (the comma) poked into the card's top edge → the crop starts at source y 933 · the six rows stay whole.
- P1 · 1.3 s · hook toast · in 9:16 the toast sat on the card's top edge and covered "Mara Lindqvist" → it now sits in the gap above the card (y 412) · the 16:9 cut does the same (y 150).
- P1 · 3.7 s · 9:16 chat · the shared `v2` crop cut off the ask "Sure, just take my name off it", and the status bar showed half a "9:41" → the spot's own crop (source y 480-1170, 1.03x) shows the header down to the ask · the finger points, the drag corners and the style buttons are the shared `v2-01` points, read from `captures.json`, not copied.
- P2 · 12.9 s · 9:16 end card · the line ran 64 px wide into TikTok's right rail → 56 px. It is still flagged; see "Kept on purpose".

## Kept on purpose

- 9:16 `outside_safe_zone` warnings. The checker's TikTok/Reels bands are tighter than the bands the coordinator set (headline at y 180-420, captions at y 1450-1550, nothing below y 1600). The cut follows the coordinator's bands. Flagged:
  - the headlines;
  - the captions;
  - the end-card line at x 293-787;
  - "On the App Store" at y 1208-1265.
- `timeline_track_too_dense` in the generated `captions.html` (one element per caption group).
- One bare page frame at each seam (102 whip, 342 blur-out), the launch film's pattern.

## Not from the real flow

- Erase comes from a second screenshot (`1-Editor` → `3-Erased-bubble-read-back`, the Messages fixture), not from the chat, because no chat capture shows erase. Both ends are real pixels, and the only change between them below the crop is that bubble's words (measured by diff). No press is shown for it.
- The toast is a real crop of `film-receipt-02`, placed above the card instead of where the app draws it, as in the launch film.
- The touch dot is drawn over real presses.
- The end card says "On the App Store" as text (the line all three spots share). There is no Apple badge file, and the app is in TestFlight today.

## Weakest shot

The erase beat (292-336): the scene switches to a different chat for one word. A capture of erase applied to the chat's name would keep the spot on one screen.

## Rebuild

```
. scripts/env.sh
node scripts/spot-blur-vo.mjs              # ElevenLabs Matilda -> assets/vo/blur/b1..b4 (+ word times)
python3 -I scripts/spot-blur-captures.py   # assets/captures/blur-*.png + blur-captures.js (rerun after captures.py)
node scripts/spot-blur-audio.mjs           # bed cut + taps, audio blocks, 9:16 captions, out/shott-blur-16x9.srt
flock <scratchpad>/render.lock sh scripts/render.sh spot-blur-9x16 && sh scripts/finish.sh renders/raw-spot-blur-9x16.mp4 ../out/shott-blur-9x16.mp4 16
flock <scratchpad>/render.lock sh scripts/render.sh spot-blur-16x9 && sh scripts/finish.sh renders/raw-spot-blur-16x9.mp4 ../out/shott-blur-16x9.mp4 16
```
