# Sound

## Music: prompt for Google Lyria

> Warm, hand-played instrumental for a small, friendly phone app. 100 BPM, 4/4, D major, straight eighths, no swing. Felt piano playing a simple four-note rising motif, muted nylon-string guitar plucks answering it, soft round upright-style bass, brushed snare and a light shaker, a few soft handclaps later on. Dry, close, a small room, a little tape warmth. Starts almost bare: felt piano and shaker only for four bars. The full groove comes in at bar 5. It holds back for two beats at the end of bar 12, then opens on bar 13: piano an octave up, claps on two and four, the guitar doubling the motif. Ends on a held D major chord at bar 16 that rings out. Optimistic and calm, never epic. No vocals, no synth pads, no risers, no big drums, no EDM build, no ukulele, no whistling, no glockenspiel.

Negative prompt, if the endpoint takes one: vocals, choir, cinematic, epic, trailer, synthwave, dubstep, distorted guitar, ukulele, whistling.

- Ask for at least 45 s, or two 30 s clips with the same seed and prompt, so there is room to cut. Lyria will not put the changes on our bars by itself: run `npx hyperframes beats <file> --json`, confirm 100 BPM (a take at 98–102 is fine, time-stretch it; anything else, generate again), then cut the track so its bars sit on ours. A quiet intro section and a full section are all the edit needs; the two-beat hold-back is made in the mix by muting the bed, not by the model.
- Most of the bed's energy must sit above 150 Hz or it disappears on a phone speaker. If the bass carries the motif, generate again.
- No Lyria access: deliver silent with the voice and effects only, and say so in one line. Do not write music in code.

## Where the music changes

Bars are 72 frames. Master:

| Bar | Frame | Picture | Music |
| --- | --- | --- | --- |
| 1 | 0 | the receipt | felt piano and shaker only, quiet enough that the voice feels close |
| 3 | 144 | the page goes dark | one low bass note comes in and holds; nothing else changes |
| 5 | 288 | "Shott" has landed | the full groove: brushes, bass, guitar |
| 8 | 504 | the bug | a small lift: the guitar joins the motif |
| 12, beats 3–4 | 828–864 | Shadow slider, Done | drums and bass out for two beats; piano alone |
| 13 | 864 | **Copy** | everything back, an octave up, claps. The one big moment. |
| 14 | 936 | landing in Recent | claps out, groove stays |
| 16 | 1080 | the icon lands | the final chord, held; fade 1128–1152 |

Vertical: bars 1–2 bare (0–144), groove from bar 3 (144, the chat), hold-back on 396–432, opens on bar 7 (**432, Copy**), final chord on bar 10 (648, the icon), fade 696–720. Cut the same track; do not generate a second one.

## Effects

Few, each with a cause on screen. Real recorded sounds, no synth tones, chimes or dings. Place each so its peak falls one frame after its picture.

| Sound | On | Master frames | Vertical frames |
| --- | --- | --- | --- |
| Soft finger tap, three takes in rotation | every press of the touch dot | 307, 433, 451, 478, 583, 631, 719, 743, 793, 811, 829, 853 | 217, 235, 301, 343, 379, 397, 415, 423 |
| Deeper tap (the fourth take, used once) | the Copy press | 865 | 433 |
| Soft tick, like a pen cap, pitch falling a little each time | each row blurring | 87, 91, 95, 99; 165, 169, 173, 177 | 87, 91, 95, 99 |
| Small pop | the toast, the Copied card | 109, 181, 881 | 109, 449 |
| Short finger slide on glass | a drag: the name, the arrow, the crop corner | 378–402, 540–558, 600–618 | 162–186, 258–276, 312–330 |
| Soft air whoosh, two takes | a large card moving fast | 31 (carry), 673 (whip), 925 (carry) | 31, 137, 355, 505 |
| Riser into a soft impact, once | into Copy | 846 → 865 | 414 → 433 |

No sound on headline entrances, on the colour floods, or on the end card except the chord. If the mix feels busy over the groove, drop the slides first, then the ticks in S2.

## Levels

- Voice: each clip normalised, true peak at −3 dBTP, sitting at about −16 LUFS on its own.
- Music under the voice: volume 0.14. In gaps longer than 0.8 s it rises to 0.22 over 6 frames and ducks back 4 frames before the next line. From Copy (864) to line 12 it sits at 0.32, and from the end of "Shott." to the fade at 0.30.
- Effects: taps and ticks 3 dB over the bed, pops and whooshes 4 dB, the Copy impact 6 dB. Nothing clips.
- Master mix: −14 LUFS integrated for YouTube and X, true peak at or under −1 dBTP. Vertical the same; it must also make sense muted (CAPTIONS.md).
- Run `npx hyperframes normalize-audio`, then `npx hyperframes audio <video> --json` on each render: sound present, hits on their frames, loudness in range. Say in the delivery note that it was measured, not heard.
