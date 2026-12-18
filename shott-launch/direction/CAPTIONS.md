# Captions (vertical cut, burned in)

Many watch muted, so the captions carry the voice and the headlines carry the idea. They never show the same words: the headline says "Drag to hide" while the caption says "Drag over a name to blur it."

## Style

- **Where:** one group at a time, centred on y 1240 (680 px from the bottom), inside the caption zone y 1170–1310. Full-width container, text-aligned centre, `overflow: visible`. Maximum width 820 px, so nothing reaches under the action rail at x 940.
- **Face:** Geist Variable 700, 58 px, tracking -1%, one line. Fit each group with `fitTextFontSize` (maxWidth 760, base 58, minimum 44); a group that will not fit at 44 is split, not shrunk.
- **Card:** each group sits on a solid white card (#FFFFFF, Theme.surface): padding 14 px top and bottom, 28 px left and right, radius 28 px, a 2 px hairline #E6DDD8, shadow y 8 px, blur 20 px, black 14%. This is the app's `floatingCard`, the same thing its toast is made of, so a caption looks like it belongs to Shott. No glass, no blur behind it, no black bar. It reads on the warm page, on the pink-to-yellow flood and over the hero's lower edge alike.
- **Words:** ink #141416. Words not yet spoken sit at 40% opacity and go to 100% on their start time, in 2 frames, with no movement and no scale. No coral, no highlight box, no emoji, no bounce.
- **Groups:** 2–4 words, broken at a comma, a sentence end or a pause over 150 ms. A group opens 3 frames before its first word and closes 4 frames after its last. The first one opens at 0.2 s, never at 0.
- **In and out:** the card fades in over 3 frames with its text; out over 3 frames, then a hard `visibility: hidden` on the next frame. Fade the group, not the words (the word opacity change is the only per-word effect).
- **Structure:** one sub-composition with `data-track-kind="captions"` holds every group, each positioned absolutely.

## Groups

Timings are estimates from VO.md. Replace them with the word times from the ElevenLabs timestamps (or `npx hyperframes transcribe` for a fallback voice), matching words by position.

| # | Text | From | To |
| --- | --- | --- | --- |
| 1 | Before you send | 0.20 | 1.05 |
| 2 | that screenshot, | 1.05 | 2.10 |
| 3 | Shott has already hidden | 2.30 | 3.65 |
| 4 | the card number. | 3.65 | 4.75 |
| 5 | Drag over a name | 5.00 | 6.20 |
| 6 | to blur it. | 6.20 | 7.20 |
| 7 | Point at what matters. | 8.60 | 10.00 |
| 8 | Crop the rest. | 10.20 | 11.30 |
| 9 | Pick a backdrop. | 12.10 | 13.20 |
| 10 | Then Copy. | 13.90 | 14.90 |
| 11 | It's on your clipboard, | 15.40 | 16.70 |
| 12 | ready to paste. | 16.70 | 18.00 |
| 13 | Your images never leave | 19.40 | 20.60 |
| 14 | your iPhone. | 20.60 | 21.60 |

No caption for the last line. "Shott." is said as the wordmark wipes in, and a caption under the end card would be a third copy of the name.

## Checks

- Snapshot every group at its midpoint: inside y 1170–1310, not over any hero text, not under the rail.
- Frames 432–470 (the flood and the growing picture): the picture's lower edge may come within 10 px of the card. If they touch, lower the picture's final size to 720, not the caption.
- Muted pass: watch the vertical cut with no sound. Headlines plus captions must tell the whole story.

## Master

The master has no burned-in captions. Ship an `.srt` beside it for YouTube and X made from the same word timings (`npx hyperframes transcribe --to srt`, then correct "Shott" by hand; the model will write "Shot").
