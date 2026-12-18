# REVIEW: arrow spot, "Point at what matters"

Two cuts of one 14.4 s timeline (432 frames, 6 bars at 100 BPM, 18 frames a beat): `spot-arrow-9x16` (burned-in captions) and `spot-arrow-16x9` (no captions; `out/shott-arrow-16x9.srt`). Same frames, one voice placement, one mix; only the layout differs (9:16: headline at y 196, the screenshot as the hero in a 900x960 box at x 40-940, y 450-1410, captions centred on y 1500; 16:9 slot B with the headline at x 192).

## Beats (frames; same in both cuts)

| Frames | Beat | Material |
| --- | --- | --- |
| 0-36 | Hook: the bare bug dashboard, red "-$1,204.50" legible, headline "Show them **where**" landed on frame 0; the finger comes up to the tail and goes down at 30 | film-bug-arrow-01 |
| 36-54 | On "Point" the arrow draws tail to head under the finger (mask over the capture that has the arrow) | film-bug-arrow-01, -03 |
| 54-112 | Picked arrow; finger on the middle handle on "Drag" (72); the real bend burst, 13 frames, one every 2 frames (76-100); tap on empty image unpicks it (112) | film-bug-arrow-03, film-bug-arrow-bend-02..14, film-bug-arrow-07 |
| 120-126 | Whip left | |
| 126-216 | The same tool, other looks: arrow region of the small canvas + the panel's style and colour rows, cut together. Outline pressed on "style" (150), Double pressed (180). Headline "Any style, any **color**". Out by blur swap | raw/ui gif-arrow-02, -03, -04 |
| 216-288 | Back on the bug: on "crop" the Crop panel cuts in, headline "Trim the **edges**"; the bottom-right corner dragged up (real frames at 234, 240, 246, 252); two beats of held-back music; Done on the bar 5 downbeat (288) | film-bug-crop-01..05 |
| 288-348 | Payoff: the exported picture (chart, wrong total, one bent arrow), "Ready to **send**", music opens | film-export-bug |
| 348-354 | Whip up, as if sent | |
| 354-432 | End card: icon lands (card rises, coral corner draws) by 360 (bar 6 downbeat), "Shott" wipes 360-370 on the spoken name, "Point at what **matters**", "On the App Store". Still from 374 (1.9 s) | brand/icon.svg |

## Voice (ElevenLabs Matilda, eleven_multilingual_v2, vo-elevenlabs.mjs settings, mp3_44100_128), 28 words

| Line | Anchor | Lands on |
| --- | --- | --- |
| Found a bug? Point at it. | "Point" | 36 (draw starts) |
| Drag the middle to bend it. | "Drag" | 72 (finger down on the middle handle) |
| Pick a style and a color. | "style" | 150 (Outline pressed) |
| Then crop out everything else. | "crop" | 216 (Crop panel cuts in) |
| Now nobody misses it. | "Now" | 300 (payoff held) |
| Shott. ("Shot." to the TTS) | "Shott" | 366 (name wiping in) |

Every anchor is placed exactly (each line is slid as one clip, no splits); no line overlaps another. Captions: 9 groups from the word times, none for the name.

## What was measured

- `npx hyperframes check --json`: both cuts ok, 0 errors. 16:9: 0 warnings. 9:16 (after the relayout): 6 `outside_safe_zone` (headlines at y 196 and x 90 against TikTok's top and left edges, captions at y 1452-1550 against the bottom edge, "On the App Store") and 1 `timeline_track_too_dense`. Kept: these are the bands the owner's lead set (headline y 180-420, captions y 1450-1550, nothing below 1600 or in the right 140 px from y 700).
- `snapshot --review` on both cuts (beats, three seams, phone sheet) and stills at 0, 1.0, 1.5, 1.8, 2.5, 3.0, 3.4, 3.8, 4.25, 4.6, 5.2, 6.2, 7.0, 7.3, 7.8, 8.4, 9.0, 9.7, 10.5, 11.65, 11.9, 12.1, 12.5, 14.3 s (9:16) and 0-12.5 s (16:9). After the render: frames pulled from the finished 9:16 MP4 at 0, 1.6, 3.2, 4.7, 5.6, 6.5, 8.0, 9.2, 10.3, 12.0, 14.0 s.
- Finished files (after the effects pass below): H.264 High yuv420p, 30 fps, 432 frames, AAC LC 48 kHz stereo, 14.400 s. ebur128: both -14.7 LUFS integrated (finish.sh targets -14), true peak -1.9 dBFS, LRA 2.6 LU. `hyperframes audio --json` on the first render: sound present, onset 0.31 s.
- Sound: the Lyria take 3 bed cut to the grid (bar 1 bare, groove from bar 2, two beats held back 252-288, the open section from Done, the last chord from 360, fade from 13.6 s). Effects on real presses only: taps at 31, 71, 113, 151, 181, 227; a deeper tap and a soft bass impact on the Done press (289). No whooshes or riser: SPOTS.md allows effects on real taps only.
- After the re-render: frames pulled from the finished 16:9 MP4 at 0, 1.6, 3.8, 5.2, 6.2, 9.7, 10.5, 13.5 s (unpick tap on blank image, finger clear of the pressed style, no burned captions, end card still).
- Cover `out/thumb-arrow.jpg`: the real 9:16 frame at 11.25 s (payoff, "Ready to send", no caption), shifted down 80 px onto the page colour so the headline sits inside the TikTok grid's centre 3:4 (y 240-1680); checked by cropping it.
- Not checked: nobody has listened. The voice, the splices of the bed and the effects were measured, not heard.

## Fixed after looking

- 5.2 s / 6.2 s (both cuts): the finger sat on the style button it had just pressed and hid the selected state -> it leaves 3 frames after each press (moves at 153, exits at 183).
- 9.7 s (both cuts): the finger lingered on the payoff picture after Done -> it exits at 289.
- 3.8 s (16:9): the unpick tap landed on the screenshot's "Dec 1-7" header text -> moved onto the empty top-right of the chart card.
- 16:9 styles crop caught the cut-off "Messages" title at its top edge -> crop starts below it (source y 575).
- Mix: the first render had whooshes on the two whips and a riser into Done, which are not taps -> removed, re-rendered and re-finished both cuts.
- Word timing: the onset fix-up moved "it." of line 2 to the clip's end, which would have lit the caption late -> only shifts a word by a pause under 0.25 s.

## Open / not made real

- The Line style has no capture: the spot shows Bold, Outline and Double, and never claims four styles.
- Styles and colours exist only on the Messages fixture (gif-arrow-*), not on the bug, so that beat is the same tool on another screenshot. gif-arrow-02 -> -03 changes style and colour in one capture step: the Outline press shows the arrow turning outlined and blue at once. gif-arrow-04's second, newly added arrow is cropped out.
- The arrow drawing (36-54) is the finished arrow revealed through a mask under the finger; there is no burst of the draw. Everything after it (bend, unpick, crop corner) is real frames.
- 9:16 crop beat (216-288): the Crop panel capture is shown at 0.38x (455x710) to fit the hero zone, so its labels are small; the corner handles and the dimmed rows read.
- "On the App Store" is set in Geist, not a badge: there is no Apple badge file in the project.
- Hazard: the shared `scripts/captures.py` deletes PNGs in `assets/captures/` that are not in `captures.json`. Rerun `python3 -I scripts/spot-arrow-captures.py` before any arrow render or preview (it is in the render command).

## Rebuild

```sh
. scripts/env.sh
node scripts/spot-arrow-vo.mjs            # only to regenerate the voice
node scripts/spot-arrow-audio.mjs         # bed, mix, audio blocks, captions, srt
flock <lock> sh -c 'python3 -I scripts/spot-arrow-captures.py && sh scripts/render.sh spot-arrow-9x16'
sh scripts/finish.sh renders/raw-spot-arrow-9x16.mp4 ../out/shott-arrow-9x16.mp4   # same for 16x9
```

## 9:16 relayout (owner's lead: the content used only the top third)

- Every 9:16 state is recropped from the real capture to fill a 900x960 hero box at x 40-940 (clear of the right-hand rail), y 450-1410, never stretched: bug and bend frames 900x960 (source 852x909 from y 495, 1.06x, stops above the ArrowBar), styles canvas 800x656 (1.6x of the small Messages canvas) over the panel rows 900x208 with a 24 px gap, Crop panel 829x960 (source y 1040-2290: card B with the arrow, the list, the dragged corner and the bar with Done), payoff 900x925. Before: 767, 625, 455 and 691 px wide.
- Captions moved from y 1194 to 1452 (pill centre about 1500, max 800 px wide, so x 140-940). End card unchanged: "On the App Store". Timings, voice and music unchanged; the mix was rebuilt from the same files.
- Looked at (snapshots): 0, 1.0, 1.5, 1.8, 2.5, 3.0, 3.4, 3.8, 4.6, 5.2, 6.2, 7.3, 7.8, 8.4, 9.0, 9.65, 9.7, 10.5, 11.65, 12.5, 14.3 s. After the render, from the finished MP4: 0, 1.6, 3.2, 4.7, 5.6, 6.5, 7.9, 9.2, 10.3, 12.0, 14.0 s and the cover's 3:4 crop.
- Fixed after looking: the first Crop crop (source y 1130) cut card B in half at the top edge, so the bug read as a stray red number -> the window starts at y 1040 and keeps the whole card B row with the arrow head. At 9.65 s the finger still sat on the payoff picture (the first try, an exit at 288, still showed it) -> it lifts off Done from 285 and is hidden on the cut at 288; checked at 9.5, 9.55, 9.6, 9.65, 9.7 s in snapshots and at 9.5, 9.6, 9.7 s in the finished MP4.
- Finished: out/shott-arrow-9x16.mp4 1,018,345 B, 14.400 s, 432 frames, -14.7 LUFS, true peak -1.9 dBFS, LRA 2.6 LU. Cover rebuilt from the new 11.25 s frame (1080x1920). The 16:9 MP4 was not re-rendered; the audio script rewrote its audio block and the SRT from the same inputs.
- Trade-offs: the styles canvas is 1.6x its source pixels (the small Messages canvas is only 500 px wide), the one beat past 1.25x. The Crop beat shows source y 1040-2290, so the chart and the crop's top corners sit above the window: you see the bottom corners rise to just under card B, and the chart comes back on the payoff.
