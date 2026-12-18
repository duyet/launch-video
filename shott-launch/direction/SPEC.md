# SPEC: "Before you send"

Two cuts of one film. Shot names (S1–S8) are shared; the vertical cut (V1–V6) is recomposed, not squeezed. File names starting `film-` or `fixture-` are the new captures in CAPTURES.md; names without it are today's files in `raw/ui/`. Each shot says which stand-in works today.

```text
GOAL:    The viewer thinks "it would have blurred that for me" and wants it on their phone before the next screenshot they send.
OUTPUT:  HyperFrames. Master 1920x1080, 30 fps. Vertical 1080x1920, 30 fps.
TIME:    Master 38.4 s = 1152 frames = 16 bars. Vertical 24.0 s = 720 frames = 10 bars.
         100 BPM, 18 frames a beat, 72 frames a bar. Beat n is frame 18n exactly (no drift at this tempo).
LOOK:    Ground #F3E9E4 (Theme.page; the captures' own background, measured, so a capture sits on it with no edge).
         Dark world for S2 only: #141317 ground, #F4F1EE ink (Theme dark values).
         Ink #141416. Secondary text is the ink at 70% opacity. Card surface #FFFFFF, hairline #E6DDD8.
         Pastels (Theme.Pastel, light): blush #EBD9D0, lavender #BFC5F5, mint #CFE3DC, mustard #E8D477, sky #7FA6E0.
         Accent coral #FF6B4A: only where the real UI draws it (box outlines, arrows, crop corners, the Copied check),
         in the icon, and on one thing the film adds: the arrow glyph before the URL on the end card.
         Type: Geist Variable (the site's face). Headline = weight 300 with one phrase at 800, the site's Headline and
         the app's Theme.headline. Master 96 px, tracking -2%, line height 1.04, at most 2 lines, at most 4 words a line.
         Vertical 104 px, at most 3 lines, at most 3 words a line. Quiet line: Geist 500, 40 px master, 48 px vertical.
         Wordmark "Shott": Geist 800, 150 px master, 170 px vertical, tracking -3%.
         Medium: the product's UI as captured, on its own page. Nothing is redrawn. A capture crop is shown at
         0.5x to 1.25x of source pixels, never more (1.6x for the one case marked).
         Capture crops that are a card (the screenshot in the canvas) keep the shadow the app gave them. Film-made
         cards (headline cards, export images): radius 40 px master / 48 px vertical (Theme.Radius.card 32 pt, scaled),
         shadow y 12 px, blur 28 px, black 14% (floatingCard, doubled for 1080p). No grain, no vignette.
OBJECTS: The screenshot: always the real canvas crop or the real export PNG, never a drawing of one.
         The finger: a touch dot, solid #141416 at 85%, 56 px master / 72 px vertical, no ring. It enters from the
         nearest frame edge, presses (scale 1 to 0.82 in 3 frames, back in 5), and what it pressed changes on the
         frame of the press. On a drag it stays down and leads the change by 2 frames.
         The icon: design/icon/icon.svg inline, untouched, clipped to a 22.4% corner radius the way iOS shows it.
         The mark: design/icon/mark.svg, untouched, filled ink.
MOTION:  Arrive: expo.out, 12-16 frames. Camera and re-frame: power2.inOut, 18 frames, 15-20 px blur at the fastest
         frame. Exit: power3.in, 6-8 frames. Colour flood: power2.inOut, 12 frames (20 for the payoff).
         Springs: damping 0.8 on position and scale only (toast, Copied card, icon landing). Nothing else bounces.
         Headline in: per word, blur 6 px to 0 and opacity 0 to 1 in 4 frames, 2 frames apart, no translate.
         Headline out: whole line, blur to 8 px and fade in 5 frames. A landed headline does not move.
         State swap between two real captures of the same screen: a hard cut on the frame of the press.
         A change that appears on the image (blur boxes, an arrow): the later capture revealed through a mask over
         the earlier one, 5 frames per region, so both ends are real pixels.
SHOTS:   below
BANNED:  below
QA:      below
```

## Facts to settle before the render

1. **iPad.** The brief says "also iPad". `project.yml` targets iPhone only and the site says "An iPhone app". The film says neither. Add "iPhone and iPad" to the end card only if the store listing will.
2. **Call to action.** The site's button is "Try the beta" (TestFlight). The end card shows `shott.duyet.net`, which is right in both states. Swap in the App Store badge only from Apple's own file once the listing is live.
3. **Font.** The app's titles are SF Pro Rounded, the site's are Geist. The film uses Geist: it is the brand's public face and SF may only be used for Apple-platform UI mock-ups. Captures keep SF, as they should.
4. **The icon on the end card** animates the SVG's own two shapes into place (card rises, coral corner draws) and ends on the untouched file. If the owner wants no motion inside the icon, land it whole on the same frame.

## Layout constants (source pixels in a 1206x2622 capture, measured on today's captures, ±6 px)

Re-measure on the new captures; the editor layout is the same.

| Thing | Rect (x, y, w x h) or point |
| --- | --- |
| Canvas, bar closed, 1179x2556 image | 216, 452, 852x1844 |
| **C-TOP** (the working crop of that canvas) | 216, 452, 852x1040 |
| Canvas, bar closed, 1533x2910 image (with backdrop) | 156, 454, 970x1842 |
| Canvas, bar closed, square image | about 216, 948, 852x852 (re-measure) |
| Canvas, bar closed, the cropped bug picture (1108x1137) | about 216, 937, 852x874 (re-measure) |
| Tool bar card | 88, 2370, 1108x166 |
| Tool centres, y 2452 | Backdrop 172, Arrow 310, Hide 446, Crop 584, Wand 722 |
| Copy capsule | 904, 2386, 276x132; centre 1042, 2452 |
| Toast "Hid N private details" | 314, 410, 580x120 |
| RedactionBar (below a box near the top) | about 108, 886, 682x550; style centres at y 1124: 200, 366, 532, 698 |
| Backdrop panel: small canvas | 460, 454, 364x690 |
| Backdrop panel: title, tabs and swatches | 40, 1240, 1126x530; swatch centres y 1690, x 166 + 138n |
| Backdrop panel: Shadow slider | y 2208, track x 110–620; thumb x 286 at 30%, 568 at 100% |
| Backdrop panel: Done | centre 1074, 1372 |
| Crop panel: canvas | 238, 452, 732x1588; Done centre 1034, 2228 |
| Copied card | 388, 1160, 428x470 |
| Home: mark | 38, 208, 66x64 |
| Home: top (mark, headline, Paste, Photos, Files) | 0, 170, 1206x960 |
| Home: first Recent tile (8-Back-home) | 40, 920, 216x290 |

## Master, 1920x1080, 1152 frames

Safe areas: action 96–1824 x 54–1026, title 192–1728 x 108–972. Two slots: **A** (left) x 120–916, y 54–1026 and **B** (right) x 1004–1800, y 54–1026, each 796x972. C-TOP fills a slot at scale 0.934. The headline column is the other half, text left-aligned at x 1040 (or 192 when the canvas is in B), first baseline y 400.

### S1 Hook: the receipt hides itself — frames 0–144 (0.0–4.8 s)

- **Captures:** `fixture-receipt.png`, `film-receipt-01`, `film-receipt-02`. Stand-in today: `2-Auto-hidden.png` (C-TOP; it arrives already hidden, so the mask reveal is skipped and only the toast lands).
- **0–30:** frame 0 is the thumbnail. `fixture-receipt.png` cropped to its six rows (47, 741, 1085x652 in fixture pixels) at 1.0x, as a card at x 96–1181, y 214–866. Headline at x 1250: "Before you" / "**send it**" (two lines), already landed on frame 0. Nothing moves for 30 frames except the touch dot entering from the right edge toward the card (it is about to share it).
- **30–60:** carry across, the one hero move. The card pulls back to slot A (power2.inOut, 30 frames, 6 px blur at frame 45) while it becomes `film-receipt-01` C-TOP at 0.934 (crossfade frames 44–56; the rows line up, check them). The headline rides to x 1040.
- **86–98:** on the word "hidden". `film-receipt-02` shows through four masks, one per hidden row, in reading order at frames 86, 90, 94, 98, 5 frames each. The headline swaps at 86 to "**Hidden** on open".
- **108:** the toast (314, 410, 580x120 from `-02`) lands above the card at 1.25x, spring 0.8, 10 frames. It is the only thing that moves.
- **108–132:** hold. **132–144:** the ground floods to #141317 (12 frames), the receipt card and headline leave with it (blur 8 px, 6 frames from 134).
- **Reads:** "Before you send it" 0–84; "Hidden on open" 86–134; the toast's own text 108–134.
- **Sound:** bed nearly bare. Four soft ticks on 86, 90, 94, 98. A pop on 109.

### S2 The terminal — frames 144–252 (4.8–8.4 s), dark

- **Captures:** `film-terminal-01`, `film-terminal-02`. No stand-in: until it exists, a card in slot B labelled "Screenshot: terminal with an API key, auto-hidden (film-terminal-02)".
- **144–160:** C-TOP of `-01` arrives in slot **B** (scale 1.04 to 1, expo.out, 14 frames). Headline at x 192, ink #F4F1EE: "Keys and" / "**passwords**", per word from 150.
- **164–176:** on the word "key". Masks reveal `-02` at 164, 168, 172, 176. **180:** toast lands (beat 10).
- **180–240:** hold. **240–252:** flood back to #F3E9E4; card and headline leave from 242.
- **Sound:** a low bass note enters at 144 (bar 3). Ticks on the four reveals, pop on 181.

### S3 The name — frames 252–324 (8.4–10.8 s)

- **Capture:** `Home-empty-light.png` (works today). Crop 0, 170, 1206x960 at 0.9 = 1085x864, at x 96–1181, y 108–972.
- **252–266:** Home arrives (1.04 to 1). This is the workspace: the mark, "Make your screenshot beautiful", Paste, Photos, Files, all real.
- **276–288:** "Shott" at x 1250, baseline y 590, per letter 3 frames apart, opacity 0.3 to 1 with 4 px blur. Landed on 288, the bar 5 downbeat, as the voice says the name.
- **300–306:** the touch dot crosses to the Photos tile and presses at 306.
- **Handoff:** match cut on the rebound, frame 308, into S4.
- **Sound:** the groove enters on 288. A tap on 307.

### S4 A chat: drag to hide — frames 324–504 (10.8–16.8 s)

- **Captures:** `film-chat-01..08`. Stand-ins today: `1-Editor.png`, then `2-Box-drawn.png`, `3-Box-blurred.png`, `3-Box-pixelated.png`, `3-Box-redacted.png` (they hide "Did the build go out?", not a name; crop 216, 452, 852x1040 at 0.934).
- **324–338:** `-01`, crop 216, 452, 852x778 at 1.25x = 1065x972, at x 120–1185, y 54–1026, comes in at 1.04 and settles. This crop holds the header and all five bubbles. Headline at x 1250: "Drag to" / "**hide**" from 330. The ask is readable in the screenshot from 338 to 408: "Sure, just take my name off it". After the release the bar covers the bubbles, which is fine: the viewer has read it.
- **378–402:** on "Drag". The dot goes down on the name's left edge and travels to its right edge (24 frames, power2.inOut). `-02..05` cut in at 384, 390, 396, 402.
- **408:** finger up, `-06`: the box fits the two words and the bar is there. Hold.
- **432 / 450 / 477:** on "Blur", "pixelate", "black". The dot presses the style buttons: Blur is already on at 432 (press only), `-07` cuts in at 450, `-08` at 477.
- **477–492:** hold on the solid box. **492–504:** blur swap on one stage (out 6 frames, in 4): the page never cuts.
- **Sound:** a short drag slide 378–402, taps on 433, 451, 478.

### S5 A bug: point, then crop — frames 504–684 (16.8–22.8 s)

- **Captures:** `film-bug-arrow-01..07`, `film-bug-crop-01..06`. Stand-ins today: `1-Editor.png` then `2-Arrow-drawn.png` (C-TOP), then `gif-crop-01.png` (crop 228, 444, 750x1040).
- **504–518:** `arrow-01` C-TOP at 0.934 in slot **B**. Headline at x 192: "Point with" / "an **arrow**" from 510.
- **540–558:** on "Point". `arrow-03` shows through a mask that travels the arrow's own path from tail to head (18 frames, power2.out), the dot leading. On 558 the rest of `-03` (handles, ArrowBar) is simply there.
- **562 / 568 / 574:** the dot is on the middle handle; `-04`, `-05`, `-06` cut in. The arrow bends around the chart.
- **582:** tap on empty image, `-07`. The bent arrow alone, pointing at "−$1,204.50".
- **588–600:** on "crop". Headline swaps to "Trim the" / "**edges**" (the panel's own title). `crop-01` crop 238, 452, 732x894 at 1.087 fills slot B (cut on 588, settle 1.03 to 1).
- **600 / 606 / 612 / 618:** `crop-02..05`. The dot rides the bottom-right corner up.
- **630:** Done (beat 35), `crop-06`: the cropped picture, canvas crop about 216, 937, 852x874 at 1.11 = 946x970, centred in slot B, in at 1.04, settles in 12 frames.
- **642–672:** hold. The finished bug report is readable: chart, the wrong total, one arrow.
- **672–684:** whip left, 8 frames, the card leaves as if sent.
- **Sound:** a small lift at 504 (bar 8). Drag slide 540–558, taps on 583, 631, a whoosh on 673.

### S6 A post: share sheet, backdrop, Copy — frames 684–972 (22.8–32.4 s). The payoff.

**6a From the share sheet — 684–744**

- **Captures:** `film-share-01..03`. Stand-ins today: `1-Photos.png`, `3-Edit-in-Shott-listed.png`, `4-Editor-in-the-share-sheet.png`.
- A centred column this time: capture crop 0, 300, 1206x1296 at 0.75 = 904x972 at x 508–1412. Headline in the left margin, x 96, 72 px: "From the" / "**share**" / "**sheet**" from 690.
- **684–716:** `share-01` lands from the right (whip in, sharpens in 4 frames). **718:** on "Share", the dot presses Share, `share-02` cuts in, revealed from the bottom edge in 10 frames (expo.out).
- **722–740:** the crop window tilts down inside the capture (y 300 to 1326, power2.inOut) until the "Edit in Shott" row sits at 80% of the height. **742:** the dot presses the row.
- **Handoff:** match cut on the rebound, frame 744.

**6b Pick a backdrop — 744–852**

- **Captures:** `film-post-01..05` (the panel) and `film-export-post-01..05.png` (the picture). Stand-ins today: `3-Backdrop-panel.png`, `Image-backdrops.png`, `4-Third-gradient.png`, `5-Shadow-raised.png`; for the picture, their small canvas 460, 454, 364x690 at 1.6x (the one place 1.6x is allowed, stand-in only).
- Left: the export image, 900x900, at x 96–996, y 90–990. Right, x 1040–1828: headline "Pick a" / "**backdrop**" (first baseline y 250) from 750, and under it the panel crop 40, 1240, 1126x530 at 0.7 = 788x371 at y 560–931.
- **744–756:** `export-post-01` (bare) and the panel of `post-01` arrive.
- **792:** on "backdrop" (beat 44). The dot presses the first swatch: `post-02` and `export-post-02` (blue) cut in. **810:** `-03` (wallpaper; the panel crop cuts to the Image tab with it). **828:** `-04` (pink to yellow).
- **834–848:** the panel crop tilts to the Shadow slider row (y window to 1900–2430), the dot drags the thumb from 30% to 100% over 12 frames while `export-post-04` crossfades to `-05`. The shadow under the card deepens.
- **852:** Done pressed.

**6c Copy — 852–972**

- **Captures:** `film-post-06`, `film-copy-01..06`, `film-export-post-05.png`. Works today with `6-Ready-to-copy.png`, `7-Copied-frame-1..6.png`, `8-Back-home.png`; the picture is the canvas crop 156, 454, 970x1842 at 0.5.
- **852–862:** the panel crop is replaced by the tool bar crop of `post-06` (88, 2370, 1108x166 at 0.7 = 776x116, at x 1046, y 640). Drums drop out. The export stays.
- **864:** on "Copy", beat 48, the bar 13 downbeat. The dot presses the Copy capsule. `copy-02`, `-03` (spinner) cut into the bar crop at 866 and 872.
- **864–884:** the backdrop becomes the world: the frame's ground floods from #F3E9E4 to the gradient the viewer just picked (#FDA5AB at the top to #FDDD86 at the bottom, sampled from the capture), 20 frames, power2.inOut, growing out from behind the image. The image scales 1 to 1.06 and glides to the centre of the frame (x 483–1437). The headline and the bar crop leave on 866 (5 frames).
- **880:** the Copied card (388, 1160, 428x470 from `copy-05`, at 0.9x) lands on the image, spring 0.8, 10 frames. Its coral check is the brightest thing in the film.
- **884–900:** hold 0.5 s. **900:** the Copied card leaves (blur 8 px, 5 frames). **900–924:** the finished picture alone on its gradient, still.
- **924–944:** on "paste". Carry across: the picture shrinks 1.06 to 0.2 with blur peaking at 6 px on frame 934 and lands on the first Recent tile of `copy-06` (Home, crop 0, 170, 1206x1296 at 0.75, at x 96–1000) while the ground floods back to #F3E9E4. The tile under it is the real one, labelled "now".
- **944–972:** hold on Home with the edit in Recent.
- **Sound:** taps on 719, 743, 793, 811, 829, 853. The riser starts at 846, the impact is on 865. A pop on 881. A soft whoosh on 925.

### S7 The claim — frames 972–1062 (32.4–35.4 s)

- **Capture:** `film-home-recent.png`. Stand-in today: `Home-recent.png`.
- **976:** the Recent grid swaps to the one with all five edits (blur swap of the grid region only, 6 frames; tiles 2 frames apart). Five situations, five tiles.
- **980–992:** headline at x 1080: "Never asks to" / "**read your photos**", per word. It holds to 1058 (2.3 s for 6 words).
- **Sound:** bed full, no effects.

### S8 End card — frames 1062–1152 (35.4–38.4 s)

- **1062–1076:** the camera pushes to the mark at the top of Home (38, 208, 66x64) while Home blurs 15 px and fades in 9 frames; the mark is handed over to `mark.svg` (the same shape, so the swap is invisible) and travels to the centre.
- **1076–1080:** `icon.svg`, 300 px, takes the mark's place at x 810–1110, y 250–550: the white card rises into it, the coral corner draws on (stroke-dashoffset), the mark fades under it. Landed on 1080 (beat 60, the bar 16 downbeat), spring 0.8 on scale 0.92 to 1.
- **1080–1090:** "Shott" wipes in left to right under the icon, centred, baseline y 700.
- **1086–1092:** "Make your screenshot **beautiful**" (Geist 300/800, 56 px, baseline y 790), the whole line, blur 8 px to 0. Under it at 1092, the quiet lines, 36 px: "One paid download. No in-app purchase." (baseline y 870, ink 70%) and "↗ shott.duyet.net" (baseline y 940, ink, the arrow glyph in coral).
- **1092–1152:** everything is still for 2.0 s. The lockup (icon to URL) is 30% of the frame width.
- **Sound:** the last chord lands on 1080 and rings; fade 1128–1152.

## Vertical, 1080x1920, 720 frames

Bands: nothing above y 168. **Headline zone** y 190–410. **Hero zone** y 430–1140. **Caption zone** y 1170–1310 (CAPTIONS.md). Below 1330 only the ground. Nothing to read at x over 940 between y 800 and 1330 (the action rail). Hero width at most 900, centred.

| Shot | Frames | What changes from the master |
| --- | --- | --- |
| **V1 Receipt** | 0–144 | Same beats and frames as S1. Frame 0: the rows crop of `fixture-receipt.png` at 0.83 = 900x541 at x 90, y 520, headline "Before you" / "**send it**" above it. 30–60: carry to the editor crop 216, 780, 852x840 of `film-receipt-01` (amount, six rows, the first clutter) at 0.845 = 720x710, x 180–900, y 430–1140; rows come out at 29 px. Boxes 86–98, toast 108 (over the hero's top edge, 1.1x). No flood; 136–144 a vertical whip up (6 frames). |
| **V2 Chat** | 144–252 | `film-chat-01..08`, crop 216, 452, 852x676 at 1.05 = 895x710 (the header and the first four bubbles; the ask is master only). Headline "Drag to" / "**hide**". Drag 162–186 (`-02..05` at 168, 174, 180, 186), release 192 (`-06`), 216 `-07`, 234 `-08`. Blur swap 246–252. |
| **V3 Bug** | 252–360 | `arrow-01` crop 216, 900, 852x676 (chart bottom to card B) at 1.05. Headline "Point with" / "an **arrow**". Arrow draws 258–276, bend 282 / 288 / 294, unpick 300. 306: "Trim the" / "**edges**", `crop-01` (238, 452, 732x1010 at 0.70), `crop-02..05` at 312, 318, 324, 330. 342 Done (beat 19): `crop-06`, the cropped picture at 0.81 = 690x708. Whip up 354–360. |
| **V4 Post** | 360–576 | No share sheet. Export image 560x560 at x 260, y 430–990; the swatch row crop (40, 1600, 1126x180 at 0.8 = 900x144) under it at y 996–1140. Headline "Pick a" / "**backdrop**". Taps: 378 blue (beat 21), 396 wallpaper, 414 pink. 422 Done: the swatch row is replaced by the tool bar crop (0.8 = 886x133). **432: Copy** (beat 24, the bar 7 downbeat). 432–452 the gradient floods the whole 1080x1920 frame and the image grows to 760x760 at y 400–1160 (it may pass the hero zone's lower edge by 20 px; captions stay clear). 448 Copied card. 486 it leaves. 504–524 carry to the Recent tile of `copy-06` (crop 0, 170, 1206x1180 at 0.6 = 724x708). Hold to 576. |
| **V5 Claim** | 576–630 | `film-home-recent` stays in the hero zone. Headline "Private by" / "**design**" from 582 (the site's own line; the master's six-word line is too long for 54 frames). |
| **V6 End card** | 630–720 | Mark push 630–644. Icon 340 px lands on 648 (beat 36, the bar 10 downbeat) at y 520–860. "Shott" 648–658, baseline y 1010. "Make your screenshot" / "**beautiful**" 64 px by 660, baselines y 1110 and 1180. "↗ shott.duyet.net" 44 px at y 1270. No caption after 660. Still for 2.0 s. |

The vertical cut keeps three situations plus the post. The terminal, the name reveal on Home and the share sheet are master only.

## Thumbnails

All three: ground #F3E9E4, Geist 300/800, ink, the icon from `icon.svg` clipped at 22.4%. No arrows drawn by us, no red circles, no faces. Text is 3–5 words.

| | Size | Capture | Layout | Text |
| --- | --- | --- | --- | --- |
| **YouTube** | 1280x720 | `film-receipt-02`, crop 216, 1010, 852x560 (the six rows, four blurred), at 0.82 = 700x460. Stand-in: `2-Auto-hidden.png` 216, 900, 852x700. | The crop as a card at x 60–760, y 130–590, radius 32, the standard shadow. The real toast "Hid 4 private details" (crop 314, 410, 580x120 at 0.9) overlapping the card's top edge at x 150, y 78. Text at x 820, three lines, 104 px, first baseline y 270. Icon 110 px at x 1110, y 550. Keep the bottom-right 180x60 clear of text (the duration badge). | "Hide it" / "**before you**" / "**send**" |
| **TikTok cover** | 1080x1920 | `film-export-receipt.png` (the finished export, private rows blurred), top 60% of it, at a width of 760. | Everything inside the centre 1080x1440 (y 240–1680), because the profile grid crops to 3:4. Text at x 110, y 420–760, three lines, 120 px. The export as a card at x 160–920, y 820–1560. Icon 120 px at x 800, y 300. | "Hide it" / "**before you**" / "**send**" |
| **X image** | 1600x900 | `film-export-post-05.png` (the stat card on the pink-to-yellow backdrop). Stand-in: `6-Ready-to-copy.png`, canvas crop 156, 454, 970x1842, shown 400x760. | Ground is the gradient itself (#FDA5AB to #FDDD86), full frame. The export 720x720 at x 110–830, y 90–810 with the standard shadow. Text at x 920, 100 px, first baseline y 380. Icon 120 px at x 920, y 620, "shott.duyet.net" 40 px beside it. | "Make your" / "screenshot" / "**beautiful**" |

The X post's video shows master frame 0 as its poster (the receipt rows and "Before you **send it**"), so the still above is for a link card or a reply, and the two do not repeat each other.

## BANNED

From the default list, all of it, and by name for this film:

- a dark void with small UI floating in it (S2 is dark because the terminal and the app's dark mode are; its card still fills 90% of the height);
- glow, bloom, particles, sparkles (the only sparkle is the two coral crosses the app draws on its Copied card);
- Liquid Glass, glass cards, backdrop blur on any film-made card; purple or blue mesh gradients as a ground (the only gradient ground is the one the viewer watched being picked);
- a device frame, a bezel, a notch, a hand holding a phone; any UI tilted in 3D;
- a drawn or rebuilt Shott screen, button, bar, toast or icon; a redrawn mark; the icon as anything but the SVG;
- a tap ring or ripple; a cursor arrow (this is a phone);
- every scene entering the same way: the entrances are carry, flood, match cut on a press, blur swap, whip, and no two neighbours share one;
- headlines that fade and slide up; headlines that move after landing; a slow creeping zoom on a held shot;
- serif type, italic accent words, "01 / 02" labels, monospace caps labels, film-made pill chips;
- three feature cards in a row; a title over a dimmed screenshot; the logo docked in a corner before S8;
- coral on any film-made text or shape except the one glyph on the end card;
- a spoken or written count of taps, seconds or details that no capture shows;
- the words "revolutionary", "seamless", "effortless", "elevate", "unlock", "supercharge", "game-changer", "in seconds".

## QA: frames to check

| Frame (master) | Must show |
| --- | --- |
| 0 | The receipt rows sharp and readable (card number legible), "Before you send it" landed. Never black, no logo. |
| 60 | The editor crop in slot A, rows aligned with where they were, nothing hidden yet. |
| 100 | All four rows blurred, the name and the amount still readable. |
| 110 | Toast landed, text "Hid 4 private details" (or the capture's real count). |
| 200 | Dark ground, terminal card in slot B, four values hidden, command names readable. |
| 288 | Home and "Shott", fully landed, on the downbeat. |
| 370 | The chat before the drag: the name and the last bubble "take my name off it" both readable. |
| 408 | The box fits the name exactly, the bar below it. |
| 477 | The name is a solid box; the bar shows Solid as the filled style. |
| 582 | A bent coral arrow whose head stops just short of "−$1,204.50"; no bar. |
| 650 | The cropped picture: chart and card B only, arrow intact, no order list. |
| 742 | The "Edit in Shott" row under the dot at 80% height, label readable (at least 26 px). |
| 829 | Pink-to-yellow backdrop on the picture, the matching swatch checked in the panel crop. |
| 864 | The dot on Copy, drums out on the frames before. |
| 890 | Full-frame gradient, picture centred, Copied card with the coral check. No headline. |
| 950 | Home with the edit as the first Recent tile, "now" under it, page colour back. |
| 1040 | Five tiles in Recent, "Never asks to read your photos" landed and still. |
| 1100 | Icon, "Shott", tagline, the two quiet lines, all still. Icon identical to the SVG. |

Also: at every cut between two captures of the same screen, snapshot the frame before and after and check that the canvas has not shifted by a pixel. On the vertical cut check frames 0, 100, 192, 300, 345, 432, 460, 560, 600, 700 for the bands: no text above 168 or below 1330, nothing readable under the rail, captions never over the hero's text.

## Which shot switches to which new capture

| Shot | Today's stand-in | New capture | Works today? |
| --- | --- | --- | --- |
| S1 / V1 | `2-Auto-hidden.png` | `fixture-receipt`, `film-receipt-01..03` | Partly: one email, already hidden, no before |
| S2 | none | `film-terminal-01..02` | No, placeholder |
| S3 | `Home-empty-light.png` | none needed | Yes |
| S4 / V2 | `2-Box-drawn`, `3-Box-blurred`, `3-Box-pixelated`, `3-Box-redacted` | `film-chat-01..08` | Partly: hides a sentence, no drag frames |
| S5 / V3 | `1-Editor`, `2-Arrow-drawn`, `gif-crop-01` | `film-bug-arrow-01..07`, `film-bug-crop-01..06` | Partly: no bug, no real crop |
| S6a | `1-Photos`, `3-Edit-in-Shott-listed`, `4-Editor-in-the-share-sheet` | `film-share-01..03` | Yes |
| S6b / V4 | `3-Backdrop-panel`, `Image-backdrops`, `4-Third-gradient`, `5-Shadow-raised` | `film-post-01..05`, `film-export-post-01..05` | Yes, small picture |
| S6c / V4 | `6-Ready-to-copy`, `7-Copied-frame-1..6`, `8-Back-home` | `film-post-06`, `film-copy-01..06` | Yes |
| S7 / V5 | `Home-recent.png` | `film-home-recent` | Yes, test thumbnails |
| Thumbnails | as listed | `film-receipt-02`, `film-export-receipt`, `film-export-post-05` | Partly |
