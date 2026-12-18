# Voiceover

The voice is the clock. Line starts are targets for placing each generated clip; the picture frames in SPEC.md are fixed to the music grid, so **move a clip, never the picture**: slide each line until its anchor word sits on its frame, within 2 frames. Read the word times from the ElevenLabs timestamps, not from the estimates here.

The screen never repeats a spoken sentence. The headlines say something next to it.

## Master (38.4 s, 78 words)

| # | Start | Line | Anchor word → frame | What lands on it |
| --- | --- | --- | --- | --- |
| 1 | 0.30 | Before you send that screenshot, | "send" → 20 | nothing moves; the receipt rows are already on screen |
| 2 | 2.30 | Shott has already hidden the card number. | "hidden" → 86 | first of the four rows blurs; headline swaps to "Hidden on open" |
| 3 | 5.00 | The API key in your terminal, too. | "key" → 164 | first terminal value blurs |
| 4 | 8.90 | This is Shott. | "Shott" → 288 | the name has fully landed; the groove comes in |
| 5 | 10.90 | A name you'd rather not show? Drag over it. | "Drag" → 378 | the finger goes down on the name |
| 6 | 14.40 | Blur, pixelate, or black it out. | "Blur" → 432, "pixelate" → 450, "black" → 477 | one style press each |
| 7 | 17.00 | Found a bug? Point at it, | "Point" → 540 | the arrow starts to draw |
| 8 | 19.40 | and crop out everything else. | "crop" → 588 | the Crop panel cuts in |
| 9 | 23.00 | Posting it? Share, then Edit in Shott. | "Share" → 718, "Shott" → 742 | Share pressed; the "Edit in Shott" row pressed |
| 10 | 26.00 | Pick a backdrop. | "backdrop" → 792 | first swatch pressed |
| 11 | 28.40 | Then Copy. | "Copy" → 864 | Copy pressed, the music opens |
| 12 | 29.70 | It's on your clipboard, ready to paste. | "paste" → 944 | the picture lands in Recent |
| 13 | 32.60 | Your images never leave your iPhone. | "never" → 992 | headline "Never asks to read your photos" has landed |
| 14 | 36.10 | Shott. | "Shott" → 1085 | the wordmark is wiping in |

If line 6 runs long, the three anchors keep their frames and the line starts earlier, into the pause after line 5. If line 9 runs past 25.6 s, drop "Posting it?" before touching anything else.

## Vertical (24.0 s, 45 words)

| # | Start | Line | Anchor word → frame | What lands on it |
| --- | --- | --- | --- | --- |
| 1 | 0.20 | Before you send that screenshot, | "send" → 18 | the rows are on screen |
| 2 | 2.30 | Shott has already hidden the card number. | "hidden" → 86 | first row blurs |
| 3 | 5.00 | Drag over a name to blur it. | "Drag" → 162, "blur" → 192 | finger down; finger up, the box fits the name |
| 4 | 8.60 | Point at what matters. | "Point" → 258 | the arrow starts to draw |
| 5 | 10.20 | Crop the rest. | "Crop" → 306 | the Crop panel cuts in |
| 6 | 12.10 | Pick a backdrop. | "backdrop" → 378 | first swatch pressed |
| 7 | 13.90 | Then Copy. | "Copy" → 432 | Copy pressed, the music opens |
| 8 | 15.40 | It's on your clipboard, ready to paste. | "paste" → 524 | the picture lands in Recent |
| 9 | 19.40 | Your images never leave your iPhone. | "never" → 594 | "Private by design" has landed |
| 10 | 21.90 | Shott. | "Shott" → 654 | the wordmark is wiping in |

Lines 1, 2 and 7 to 10 are the same words as the master: generate once, use twice.

## The voice (ElevenLabs)

- **Voice: Matilda**, premade, `voice_id` `XrExE9yKIg1WufnPiNDI`. A warm, plain American voice that sounds like a friend who is good with phones, not an announcer. The id is from memory: confirm it with `GET /v1/voices` (match on the name "Matilda") before generating.
- Second choice if Matilda reads too soft over the bed: **Brian**, `nPczCjzI2devNBz1zQrb` (also from memory, confirm the same way). Deeper and steadier, a little more "advert".
- **Model: `eleven_multilingual_v2`.** It keeps the same pace and tone from line to line, which matters when 14 clips are cut together. `eleven_v3` acts more and drifts more between takes; use it only if v2 sounds flat on lines 5, 7 and 9 (the three questions), and then for the whole film, not for single lines.
- **Settings:** stability 0.50, similarity_boost 0.75, style 0.15, use_speaker_boost true, speed 1.0. If the questions come out too flat, lower stability to 0.40 for those lines. If the total runs long, speed 1.05, never above 1.1.
- **How to generate:** one request per line, with `previous_text` and `next_text` set to the neighbouring lines so the tone carries across. Use the `/with-timestamps` endpoint and keep the character timings: they give the anchor word times and the caption timings. Output `mp3_44100_192` or PCM. Three takes of lines 2, 6 and 11; pick by ear for the anchor word, not for the whole line.

## Read direction

- **Tone:** calm, friendly, a little dry. Talking to one person who is about to press Send. No smile you can hear, no rising "advert" lift at the end of lines. The three questions (lines 5, 7, 9) are real questions, lightly asked.
- **Pace:** about 160 words a minute inside a line, with the pauses in the table between lines. Across the master that is 78 words in 38.4 s, about 122 words a minute overall.
- **Stress:** line 2 on "already". Line 6 is three even beats, one per style, the same weight on each. Line 11: a clear gap before "Copy" (write it as "Then… Copy." if the model rushes it). Line 14: "Shott" said once, flat and warm, falling.
- **Say it as:** "Shott" is "shot". "API" is three letters. "iPhone" as usual.

## Fallback voices

- **MiniMax Speech 2.8 HD** (`speech-2.8-hd`): voice `English_CalmWoman`, speed 1.0, pitch 0, volume 1.0, emotion neutral. The voice id is from memory and MiniMax renames them: list the system voices first and take the calm adult female English one if the name differs. It returns no word timings, so run `npx hyperframes transcribe <file> --model small.en --json` on each clip for the anchors and captions.
- **Gemini TTS** (`gemini-2.5-pro-preview-tts`, or the flash one): voice **Sulafat** (warm). Style prompt: "Read this like a calm friend who is good with phones, to one person about to send a screenshot. Plain, dry, unhurried, about 160 words a minute. No announcer voice." Same transcribe step for timings.

Whichever is used, keep one voice and one model for both cuts.
