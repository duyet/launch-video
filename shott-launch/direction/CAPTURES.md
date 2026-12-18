# New captures for the film

All on iPhone 17 Pro, 1206x2622, launched with `-uitest` (animations off), status bar 9:41. Light unless a row says dark. Positions on the image are fractions of the fixture (x from the left, y from the top). Names are `film-<case>-NN.png`.

Ten capture groups and five fixtures. Every one changes a shot; the table at the end of SPEC.md says which.

## Rules for every fixture

- Drawn in code. No real person's data, no third-party logo, no copy of another app's UI. Names and brands here are invented; check them once against real products before shipping and swap any that collide.
- **Everything that matters sits in the top 56% of a tall fixture** (y under 0.56). The film crops the top 1040 source px of the 1844 px canvas, so anything lower is off screen in both cuts.
- Body text at least 44 px on a 1179 px wide fixture, sensitive values at least 48 px. Vision must read them, and the film shows them at close to 1:1.
- Sensitive strings are taken from `Tests/ShottKitTests/SensitiveTextTests.swift`, so they are known to match. The toast count comes from the capture; the film never states a number. If a capture hides more or fewer than listed here, keep the capture and tell me the count.
- Flat, light, friendly: white or near-white cards, one accent per fixture that is **not** coral (coral is Shott's box and arrow color and must stay readable on top).

## Fixtures

### F1 `fixture-receipt.png` (1179x2556, light) — a bank transfer confirmation

A fictional bank app, "Larkspur". Ground #FFFFFF, text #111111, accent green #1F9D6B.

| y | Content |
| --- | --- |
| 0.02 | status bar 9:41 |
| 0.06 | nav: "‹ Transfers" left, 44 px |
| 0.11 | green circle, 130 px, white check |
| 0.17 | "Transfer sent", 64 px bold, centred |
| 0.225 | "€1,240.00", 128 px heavy, centred |
| 0.27 | "Today, 9:38", 40 px grey, centred |
| 0.31–0.52 | six rows, 0.042 apart, label left in grey 44 px at x 0.06, value right-aligned at x 0.94 in 48 px: |
| 0.310 | To — Mara Lindqvist |
| 0.352 | IBAN — **DE89 3704 0044 0532 0130 00** |
| 0.394 | Card — **4242 4242 4242 4242** |
| 0.436 | Reference — Invoice 2048 |
| 0.478 | Receipt to — **mara.lindqvist@example.com** |
| 0.520 | Phone — **+1 415 555 0132** |
| 0.60 | outline button "Share receipt", full width |
| 0.66–0.95 | a "Recent transfers" list, five grey rows with plain amounts (clutter, no sensitive text) |

Auto-hide should find 4: IBAN, card, email, phone. The name and the amount stay readable, which is right: the receipt is still a receipt.

### F2 `fixture-terminal.png` (1179x2556, dark) — a terminal on a phone

Ground #101114, a title strip "deploy — ssh" in #8A8F98 at y 0.06, monospace 42 px, prompt "$" in #6EE7A8, text #E8E8EA. Lines from y 0.10, 0.034 apart, a blank line between commands:

```
$ ssh deploy@192.168.1.20
Welcome back, deploy.

$ cat .env
APP_ENV=production
api_key=3f9a2b7c1d8e4f60a5b2
DB_PASSWORD=hunter2-horse

$ curl -H "Authorization: Bearer
  abc.def-ghi_jkl012345" api.example.com/status
{"status":"ok"}
```

Expected hides: the IP (or the whole `deploy@192.168.1.20` if it reads as an address), the api_key value, the password value, the bearer token. All above y 0.50. Below y 0.56 leave the ground empty with a block cursor.

### F3 `fixture-chat.png` (1179x2556, light) — a chat someone wants to pass on

Our own chat look, not Apple's Messages: ground #FAFAF7, their bubbles #ECEAE4 with ink text, my bubbles #2E6BE6 with white text, radius 36, 46 px text.

| y | Content |
| --- | --- |
| 0.045–0.115 | header: back chevron at x 0.05; avatar circle (sky #7FA6E0, initials "DW") at x 0.13; name **"Dana Whitfield"** 56 px bold from x 0.20 to about 0.62, baseline y 0.085; "online" 36 px grey under it at y 0.105 |
| 0.15 | them: "Are we still on for Saturday?" |
| 0.20 | me: "Yes! Table's booked for 7." |
| 0.25–0.29 | them: "Perfect. Call me if you're late: +1 415 555 0132" (two lines; the number alone on the second line) |
| 0.33–0.36 | me: "Will do. Can I share this thread with the group?" |
| 0.40 | them: "Sure, just take my name off it" (its bottom edge above y 0.415: the master crop ends at 0.42) |
| 0.92 | a message field outline with "Message" in grey |

Auto-hide finds 1 (the phone). The name in the header is the thing the viewer drags over. The last bubble is the ask, and it is on screen while the drag happens; the bar covers it after the release.

### F4 `fixture-bug.png` (1179x2556, light) — a dashboard with a wrong number

A fictional shop app, "Orders". Ground #F6F7F9, white cards radius 40, ink text, accent blue #2E6BE6.

| y | Content |
| --- | --- |
| 0.06 | title "This week", 72 px bold, x 0.06 |
| 0.12–0.36 | card A: a bar chart, seven blue bars Mon–Sun, heights 40, 55, 48, 70, 62, 90, 35% of the card, day labels under them |
| 0.39–0.53 | card B, three columns of label over value: "Orders" **128**, "Refunds" **3**, "Total" **−$1,204.50** (the value in #C62828, 64 px heavy, centred at x 0.76, y 0.475). This is the bug: a week of orders with a negative total. |
| 0.57–0.93 | "Latest orders": eight rows "#2041 · 2 items · $48.00" and so on (clutter to crop away) |
| 0.95 | a tab bar with three plain glyphs |

No sensitive text: this one must open with **no** boxes and no toast (it shows that Shott leaves ordinary numbers alone).

### F5 `fixture-post.png` (1179x1179, square, light) — a number worth posting

A stat card from a fictional analytics app, "Tally". Ground #FFFFFF.

| y | Content |
| --- | --- |
| 0.10 | "Launch day", 48 px, #6B6B70, x 0.08 |
| 0.20–0.42 | "12,480", 260 px heavy, ink, x 0.08 |
| 0.47 | "visitors in 24 hours", 52 px, ink at 70% |
| 0.56–0.86 | a rising line chart, 10 px stroke in #2E6BE6, soft fill under it at 12%, a dot on the last point |
| 0.93 | "tally.example" 36 px grey left; "Day 1" right |

Square, so the finished export is close to square and fills a landscape frame. No sensitive text.

## Captures

### 1. `film-receipt-01..03` — the hook

- 01: editor just opened on F1, bar closed, **no boxes yet**. If the look for private details cannot be held, open, let it finish, then tap Undo and capture (the image must be bare; the undo arrow state does not matter, the film crops inside the canvas).
- 02: the four text boxes on and the toast "Hid 4 private details" showing. Nothing picked, no RedactionBar.
- 03: the same after the toast has gone.

### 2. `film-terminal-01..02` — dark

- `-appearance dark`, F2. 01 bare (as above), 02 boxes on with the toast.

### 3. `film-chat-01..08` — drag to hide a name

- 01: editor on F3 after auto-hide, toast gone, the phone number already blurred, nothing picked.
- 02–05: a one-finger drag on the image from (0.19, 0.068) to (0.63, 0.102), captured at 25, 50, 75 and 100% of the way with the finger still down. If nothing is drawn while the finger is down, send 01 and 06 only and say so.
- 06: finger up. The Text box has fitted the two words, `RedactionBar` shows **below** the box, style Blur, strength as remembered.
- 07: Pixelate tapped. 08: Solid tapped (tint: the dark preset, so it reads on the light header).

### 4. `film-bug-arrow-01..07` — point at the bug

- 01: editor on F4, bar closed, nothing on it.
- 02: Arrow panel open, a Bold coral arrow drawn straight from (0.30, 0.33) to (0.64, 0.468), so the head stops just left of "−$1,204.50". Width about 40%.
- 03: Done tapped, the arrow tapped once: big canvas, the arrow picked with its three handles and `ArrowBar`. Drag `ArrowBar` by its handle to the lower half of the image (below y 0.62) so it covers neither the arrow nor card B.
- 04–06: the middle handle dragged from the straight midpoint to (0.52, 0.36) in three steps (33, 66, 100%), finger down in 04 and 05.
- 07: a tap on empty image: nothing picked, the bent arrow stays.

### 5. `film-bug-crop-01..06` — crop the rest away

- 01: Crop panel open on the same edit (arrow kept), Free, full frame.
- 02–05: the bottom-right corner dragged from (1.0, 1.0) to (0.97, 0.55) in four steps. Then, if the test can, the top-left corner to (0.03, 0.105) in the same four frames (two drags interleaved is fine; what matters is frame 05 shows the final rectangle x 0.03–0.97, y 0.105–0.55).
- 06: Done tapped. Editor, bar closed, the cropped picture (about 1108x1137) large, with the dots under Arrow and Crop on the bar.

### 6. `film-share-01..03` — from another app

- 01: the system Photos app showing F5 full screen (saved to the simulator's library first).
- 02: the share sheet up, scrolled so the "Edit in Shott" row is visible.
- 03: "Edit in Shott" tapped: Shott's editor inside the extension, on F5, no backdrop (reset the remembered backdrop first so it opens bare).

### 7. `film-post-01..06` — pick a backdrop

Continue from capture 6 if the extension can be driven, otherwise the same steps in the app.

- 01: Backdrop panel open, no backdrop yet.
- 02: Colormix, first gradient (blue). 03: Image tab, the first wallpaper (the meadow and sky). 04: Colormix, third gradient (pink to yellow). 05: Shadow raised from 30% to 100%.
- 06: Done tapped. Bar closed, the big canvas, the dot under Backdrop.

### 8. `film-copy-01..06` — Copy

The same six moments as today's `7-Copied-frame-1..6`, on the edit from capture 7: Copy pressed, the spinner (two frames), back to rest, the "Copied" card with the capsule reading "Copied", then Home with this edit first in Recent ("now").

### 9. `film-home-recent.png` — all five kept

Home, light, no Paste card, Recent holding the five film edits, newest first: post, bug, chat, terminal, receipt. Run it last in the same test, or seed Recent with the five exports.

### 10. Exports and fixtures (files, not screens)

- `film-export-receipt.png`, `-terminal.png`, `-chat.png`, `-bug.png`: what Copy produced for each finished edit, full resolution, read from `Renderer.render` or the pasteboard.
- `film-export-post-01.png` … `-05.png`: the render of the post edit at each backdrop state of capture 7 (bare, blue, wallpaper, pink, pink with the raised shadow). The film shows these large while the panel is cropped beside them, because the canvas is small when the panel is open.
- The five fixture PNGs themselves. The hook opens on `fixture-receipt.png`.

## Not asked for, on purpose

- iPad. `project.yml` sets `TARGETED_DEVICE_FAMILY: "1"`, so Shott is an iPhone app that an iPad runs in the iPhone frame. The film does not say iPad. If that changes, one capture of the editor on iPad would earn a line on the end card.
- A paste into another app. It would be a screen of someone else's product, or a drawn one. The film ends the loop where Shott does: the edit lands in Recent.
- The how-to-for-family and receipt-by-drag cases. Arrows are carried by the bug beat and card numbers by the hook; a sixth situation would cut every other one to under 4 s.
