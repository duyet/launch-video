// The blur spot's sound: cuts the Lyria bed onto 6 bars, places the voice, adds taps on the finger's presses,
// and writes the audio block of both cuts, the 9:16 captions and the 16:9 subtitles.
// Usage: sh -c '. scripts/env.sh && node scripts/spot-blur-audio.mjs'   (after scripts/spot-blur-vo.mjs)
// The voice is the clock: the picture's frames (compositions/*.html) were set from these word times.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(dirname(root), "out");
const FPS = 30, LENGTH = 14.4;
const CUTS = ["spot-blur-9x16", "spot-blur-16x9"];
const read = (p) => readFileSync(join(root, p), "utf8");
const sh = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const duration = (p) => parseFloat(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]));

// Lines: id, start (s), display text. "hides" lands on 17 (first row blurs), "Drag" on 155, "fits" on 210,
// "Blur" 243, "pixelate" 259, "solid" 278, "erase" 298, "Shott" 362 (the name wiping in).
const LINES = [
  ["b1", 0.2, "Shott hides your card number and email the moment it opens."],
  ["b2", 3.4, "A name to hide? Drag over it. The box fits the words."],
  ["b3", 8.1, "Blur, pixelate, solid, or erase."],
  ["b4", 362 / FPS, "Shott."],
];
// Caption groups per line, in words (CAPTIONS.md: 2-4 words, broken at a comma, a sentence end or a pause).
const GROUPS = { b1: [3, 4, 4], b2: [4, 3, 3, 2], b3: [2, 3] };
// Subtitle cues for 16:9: [line, first word, last word].
const CUES = [["b1", 0, 10], ["b2", 0, 6], ["b2", 7, 11], ["b3", 0, 4], ["b4", 0, 0]];
// Taps: the finger's real presses (down on the name, Blur, Pixelate, Solid); peak one frame after the picture.
const TAPS = [152, 244, 260, 279];

// ---- voice: normalise each clip (-16 LUFS, -3 dBTP), word times on the film's clock ----
mkdirSync(join(root, "assets/vo/blur/norm"), { recursive: true });
const placed = LINES.map(([id, start, text]) => {
  const src = join(root, `assets/vo/blur/${id}.mp3`), wav = join(root, `assets/vo/blur/norm/${id}.wav`);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", src, "-af", "loudnorm=I=-16:TP=-3:LRA=7,aresample=48000", "-ar", "48000", "-ac", "1", wav]);
  // The last word's end in the alignment runs into the tail silence: end it where the sound stops.
  const sil = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${src}" -af silencedetect=noise=-40dB:d=0.08 -f null - 2>&1 || true`], { encoding: "utf8" });
  const starts = [...sil.matchAll(/silence_start: ([\d.]+)/g)].map((m) => parseFloat(m[1]));
  const ws = JSON.parse(read(`assets/vo/blur/${id}.words.json`));
  const disp = text.split(/\s+/);
  if (disp.length !== ws.length) throw new Error(`${id}: ${disp.length} display words, ${ws.length} spoken`);
  const last = ws[ws.length - 1], tailSil = starts.filter((t) => t > last.start).pop();
  if (tailSil) last.end = Math.min(last.end, tailSil);
  const words = ws.map((w, i) => ({ text: disp[i], start: +(start + w.start).toFixed(3), end: +(start + w.end).toFixed(3) }));
  return { id, start, dur: duration(wav), file: `assets/vo/blur/norm/${id}.wav`, words, speechStart: words[0].start, speechEnd: words[words.length - 1].end };
});
for (let i = 0; i + 1 < placed.length; i++) if (placed[i].speechEnd > placed[i + 1].speechStart) throw new Error(`${placed[i].id} overlaps ${placed[i + 1].id}`);

// ---- music: the Lyria take cut onto 6 bars (as scripts/music.mjs): bare 2 bars, the groove 3 bars, the chord ----
const BEATS = JSON.parse(read("assets/audio/lyria-take3.beats.json")).beatTimes;
const PERIOD = 0.5774, STRETCH = PERIOD / 0.6;
const beatAt = (i) => (i < BEATS.length ? BEATS[i] : BEATS[BEATS.length - 1] + PERIOD * (i - BEATS.length + 1));
const SEGMENTS = [[2, 8], [30, 12], [94, null]]; // groove from 4.8 s (bar 3), the chord on 12.0 s (frame 360)
const used = SEGMENTS.filter(([, n]) => n !== null).reduce((s, [, n]) => s + n * 0.6, 0);
const music = join(root, "assets/audio/blur-music.wav");
{
  const n = SEGMENTS.length;
  const parts = SEGMENTS.map(([beat, k], i) => {
    const s = beatAt(beat) / STRETCH - 0.01, d = k === null ? LENGTH - used + 0.01 : k * 0.6;
    return `[s${i}]atrim=start=${s.toFixed(4)}:duration=${d.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,areverse,afade=t=in:d=0.008,areverse[p${i}]`;
  });
  const graph = [`[0:a]atempo=${STRETCH.toFixed(6)},aresample=48000,asplit=${n}${SEGMENTS.map((_, i) => `[s${i}]`).join("")}`, ...parts,
    `${SEGMENTS.map((_, i) => `[p${i}]`).join("")}concat=n=${n}:v=0:a=1,highpass=f=60,bass=g=-6:f=150:w=0.8,atrim=end=${LENGTH},afade=t=out:st=13.6:d=0.8,loudnorm=I=-16:TP=-3:LRA=11,aresample=48000[out]`].join(";");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", join(root, "assets/audio/lyria-take3.mp3"), "-filter_complex", graph, "-map", "[out]", "-ac", "2", music]);
}

// ---- the bed's level (SOUND.md "Levels"): 0.14 under the voice, 0.22 in a gap over 0.8 s, 0.30 after the name ----
const env = [[0, 0.14]];
for (let i = 0; i + 1 < placed.length; i++) {
  const a = placed[i].speechEnd, b = placed[i + 1].speechStart;
  if (b - a > 0.8) env.push([a, 0.14], [a + 6 / FPS, 0.22], [b - 10 / FPS, 0.22], [b - 4 / FPS, 0.14]);
}
const tail = placed[placed.length - 1].speechEnd;
env.push([tail, 0.14], [tail + 6 / FPS, 0.3], [LENGTH, 0.3]);
const valueAt = (t) => { for (let i = 0; i + 1 < env.length; i++) if (t >= env[i][0] && t < env[i + 1][0]) return env[i][1] + ((env[i + 1][1] - env[i][1]) * (t - env[i][0])) / (env[i + 1][0] - env[i][0]); return env[env.length - 1][1]; };
const expr = env.slice(0, -1).map(([t0, v0], i) => { const [t1, v1] = env[i + 1]; return t1 > t0 ? `gte(t,${t0.toFixed(3)})*lt(t,${t1.toFixed(3)})*(${v0}+(${(v1 - v0).toFixed(4)})*(t-${t0.toFixed(3)})/${(t1 - t0).toFixed(4)})` : null; }).filter(Boolean).join("+");

// ---- taps: three soft takes in rotation, 3 dB over the bed ----
const PEAKS = JSON.parse(read("assets/sfx/peaks.json"));
const RATES = [1.0, 0.94, 1.06];
const inputs = ["-i", music], chains = [`[0:a]volume='${expr}':eval=frame[bed]`];
TAPS.forEach((frame, i) => {
  const pk = PEAKS["click-soft"], rate = RATES[i % 3], t = frame / FPS;
  const gain = Math.min(6, -16 + 20 * Math.log10(valueAt(t)) + 3 - pk.lufs);
  const delay = Math.max(0, Math.round((t - pk.peak / rate) * 1000));
  inputs.push("-i", join(root, "assets/sfx/click-soft.mp3"));
  chains.push(`[${i + 1}:a]asetrate=44100*${rate.toFixed(3)},aresample=48000,aformat=channel_layouts=stereo,volume=${gain.toFixed(2)}dB,adelay=${delay}|${delay}[f${i}]`);
});
chains.push(`[bed]${TAPS.map((_, i) => `[f${i}]`).join("")}amix=inputs=${TAPS.length + 1}:normalize=0:duration=first,atrim=end=${LENGTH},alimiter=limit=0.89[out]`);
execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "-ar", "48000", "-ac", "2", join(root, "assets/audio/blur-bed.wav")]);

// ---- the audio block in each cut ----
const f3 = (x) => (+x.toFixed(3)).toString();
const block = [
  `      <audio id="bed" class="clip" src="assets/audio/blur-bed.wav" data-start="0" data-duration="${LENGTH}" data-track-index="20" data-volume="1"></audio>`,
  ...placed.map((p, i) => `      <audio id="vo-${p.id}" class="clip" src="${p.file}" data-start="${f3(p.start)}" data-duration="${f3(Math.min(p.dur, LENGTH - p.start))}" data-track-index="${21 + (i % 2)}" data-volume="1"></audio>`),
].join("\n");
for (const cut of CUTS) {
  const idx = join(root, cut, "index.html");
  writeFileSync(idx, readFileSync(idx, "utf8").replace(/<!-- audio:begin[^>]*-->[\s\S]*?<!-- audio:end -->/, `<!-- audio:begin (written by scripts/spot-blur-audio.mjs) -->\n${block}\n<!-- audio:end -->`));
}

// ---- 9:16 captions: the vertical cut's style, one group at a time, centred on y 1494 (under the 960 px hero) ----
const groups = [];
for (const p of placed) {
  let i = 0;
  for (const n of GROUPS[p.id] ?? []) { groups.push(p.words.slice(i, i + n)); i += n; }
}
const G = groups.map((ws) => ({ words: ws, open: ws[0].start - 3 / FPS, close: ws[ws.length - 1].end + 4 / FPS }))
  .map((g, i, all) => ({ ...g, open: Math.max(0.2, g.open), close: all[i + 1] ? Math.min(g.close, all[i + 1].words[0].start - 4 / FPS) : g.close }));
const tpl = read("vertical/compositions/captions.html");
const head = tpl.slice(0, tpl.indexOf("  <!-- Generated")).replace("top: 1194px;", "top: 1446px;");
const html = head + `  <!-- Generated by scripts/spot-blur-audio.mjs from the voice's word times. One group at a time, centred on y 1494. -->
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
${G.map((g, i) => `    <div class="group clip" id="cap-${i}" data-start="${f3(g.open)}" data-duration="${f3(g.close - g.open)}" data-track-index="1" data-layout-allow-caption-zone><div class="pill">${g.words.map((w, k) => `<span id="cap-${i}-${k}">${w.text}</span>`).join(" ")}</div></div>`).join("\n")}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const G = ${JSON.stringify(G.map((g) => ({ open: +g.open.toFixed(3), close: +g.close.toFixed(3), words: g.words.map((w) => +w.start.toFixed(3)) })))};
` + tpl.slice(tpl.indexOf("      G.forEach"));
writeFileSync(join(root, "spot-blur-9x16/compositions/captions.html"), html);

// ---- 16:9 subtitles ----
const ts = (t) => { const ms = Math.round(t * 1000); return [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60].map((v) => String(v).padStart(2, "0")).join(":") + "," + String(ms % 1000).padStart(3, "0"); };
const byId = Object.fromEntries(placed.map((p) => [p.id, p]));
const srt = CUES.map(([id, a, b], i) => { const w = byId[id].words; return `${i + 1}\n${ts(w[a].start)} --> ${ts(w[b].end + 0.15)}\n${w.slice(a, b + 1).map((x) => x.text).join(" ")}\n`; }).join("\n");
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "shott-blur-16x9.srt"), srt);
writeFileSync(join(root, "assets/vo/blur/words.json"), JSON.stringify(placed.map(({ id, start, words }) => ({ id, start, words })), null, 1));
for (const p of placed) console.log(p.id, p.words.map((w) => `${w.text}@${Math.round(w.start * FPS)}`).join(" "), `end ${Math.round(p.speechEnd * FPS)}`);
console.log("taps", TAPS.join(" "), "| groups", G.length);
