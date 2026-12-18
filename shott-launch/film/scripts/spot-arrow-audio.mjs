// Arrow spot (direction/SPOTS.md): cuts the Lyria bed, places the voice, mixes the effects, and writes the audio
// block of both arrow cuts, the 9:16 captions and the 16:9 subtitles. Both cuts share one timeline and one mix.
// Usage: node scripts/spot-arrow-audio.mjs   (source scripts/env.sh first; run scripts/spot-arrow-vo.mjs before)
// Reads assets/vo/arrow/<id>.mp3 + .words.json; writes assets/vo/arrow/norm/, assets/audio/arrow-*.wav,
// spot-arrow-9x16/compositions/captions.html, spot-arrow-*/index.html (audio block only), out/shott-arrow-16x9.srt.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(dirname(root), "out");
const FPS = 30;
const LENGTH = 14.4; // 6 bars at 100 BPM, 432 frames
const VO = join(root, "assets/vo/arrow");
const PEAKS = JSON.parse(readFileSync(join(root, "assets/sfx/peaks.json"), "utf8"));
const sh = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const duration = (p) => parseFloat(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]));
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

// ---- the script: what the screen shows, and the anchor word -> frame each line is slid to ----
const DISPLAY = { a1: "Found a bug? Point at it.", a2: "Drag the middle to bend it.", a3: "Pick a style and a color.", a4: "Then crop out everything else.", a5: "Now nobody misses it.", a6: "Shott." };
const LINES = [["a1", "point", 36], ["a2", "drag", 72], ["a3", "style", 150], ["a4", "crop", 216], ["a5", "now", 300], ["a6", "shot", 366]];
const CAPTIONS = { a1: [3, 3], a2: [3, 3], a3: [3, 3], a4: [3, 2], a5: [4] }; // words per group; the name has none
// Effects: [kind, peak frame, dB over the bed]. On real taps only (SPOTS.md), one frame after the press.
const SFX = [
  ["tap", 31, 3], // finger down on the tail
  ["tap", 71, 3], // finger down on the middle handle
  ["tap", 113, 3], // tap on empty image: unpicked
  ["tap", 151, 3], // Outline pressed
  ["tap", 181, 3], // Double pressed
  ["tap", 227, 3], // finger down on the crop corner
  ["tapDeep", 289, 3], ["impact", 289, 6], // Done pressed: the cropped picture
];
const TAKES = { tap: [["click-soft", 1.0], ["click-soft", 0.94], ["click-soft", 1.06]], tapDeep: [["click-soft", 0.8]], whoosh: [["whoosh", 1.0], ["whoosh", 0.9]], riser: [["riser", 1.0]], impact: [["impact-bass-1", 1.0]] };

// ---- 1. the bed: the Lyria take cut onto the bar grid (same method as music.mjs) ----
// Bar 1 bare (beats 2-5), bars 2-4 the groove (30-41), bar 5 the open after Done (66-69), bar 6 the last chord (94).
const TAKE = join(root, "assets/audio/lyria-take3.mp3");
const BEATS = JSON.parse(readFileSync(join(root, "assets/audio/lyria-take3.beats.json"), "utf8")).beatTimes;
const PERIOD = 0.5774, STRETCH = PERIOD / 0.6, EDGE = 0.008, FADE_FROM = 13.6;
const beatAt = (i) => (i < BEATS.length ? BEATS[i] : BEATS[BEATS.length - 1] + PERIOD * (i - BEATS.length + 1));
const SEGMENTS = [[2, 4], [30, 12], [66, 4], [94, null]];
{
  const used = SEGMENTS.filter(([, n]) => n !== null).reduce((s, [, n]) => s + n * 0.6, 0);
  const parts = SEGMENTS.map(([beat, n], i) => {
    const s = beatAt(beat) / STRETCH - 0.01;
    const d = n === null ? LENGTH - used + 0.01 : n * 0.6;
    return `[s${i}]atrim=start=${s.toFixed(4)}:duration=${d.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=${EDGE},areverse,afade=t=in:d=${EDGE},areverse[p${i}]`;
  });
  const n = SEGMENTS.length;
  const graph = [
    `[0:a]atempo=${STRETCH.toFixed(6)},aresample=48000,asplit=${n}${SEGMENTS.map((_, i) => `[s${i}]`).join("")}`,
    ...parts,
    `${SEGMENTS.map((_, i) => `[p${i}]`).join("")}concat=n=${n}:v=0:a=1,highpass=f=60,bass=g=-6:f=150:w=0.8,` +
      `atrim=end=${LENGTH},afade=t=out:st=${FADE_FROM}:d=${(LENGTH - FADE_FROM).toFixed(2)},loudnorm=I=-16:TP=-3:LRA=11,aresample=48000[out]`,
  ].join(";");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", TAKE, "-filter_complex", graph, "-map", "[out]", "-ac", "2", join(root, "assets/audio/arrow-music.wav")]);
}

// ---- 2. the voice: normalise, real word onsets, slide each line onto its anchor ----
mkdirSync(join(VO, "norm"), { recursive: true });
function silences(file) {
  const r = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${file}" -af silencedetect=noise=-38dB:d=0.04 -f null - 2>&1 || true`], { encoding: "utf8" });
  const out = [];
  let s0 = null;
  for (const m of r.matchAll(/silence_(start|end): ([\d.-]+)/g)) {
    if (m[1] === "start") s0 = Math.max(0, parseFloat(m[2]));
    else if (s0 !== null) { out.push([s0, parseFloat(m[2])]); s0 = null; }
  }
  if (s0 !== null) out.push([s0, duration(file)]);
  return out;
}
function words(id, sil) {
  const list = [];
  for (const t of JSON.parse(readFileSync(join(VO, id + ".words.json"), "utf8"))[0].timestamped_words) {
    if (/^\s*$/.test(t.word)) continue;
    list.push({ text: t.word, start: t.time_begin / 1000, end: t.time_end / 1000 });
  }
  // A pause that opens by a word's given start and closes inside it means the word starts when the pause ends.
  for (const w of list) {
    for (const [a, b] of sil) if (a <= w.start + 0.12 && b > w.start && b < w.end && b - w.start < 0.25) w.start = b;
    for (const [a, b] of sil) if (w.end > a && w.end <= b + 0.06 && a > w.start) w.end = a;
  }
  return list;
}
const report = [];
let lastEnd = -1;
const placed = LINES.map(([id, anchor, frame]) => {
  const file = join(VO, "norm", id + ".wav");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", join(VO, id + ".mp3"), "-af", "loudnorm=I=-16:TP=-3:LRA=7,aresample=48000", "-ar", "48000", "-ac", "1", file]);
  const ws = words(id, silences(file));
  const idx = ws.findIndex((w) => norm(w.text) === anchor);
  if (idx < 0) throw new Error(`${id}: anchor "${anchor}" not in ${ws.map((w) => w.text).join(" ")}`);
  const start = frame / FPS - ws[idx].start;
  const pw = ws.map((w) => ({ text: w.text, start: +(start + w.start).toFixed(3), end: +(start + w.end).toFixed(3) }));
  if (start < 0) report.push(`${id} would start before 0`);
  if (pw[0].start < lastEnd + 3 / FPS) report.push(`${id} starts ${((pw[0].start - lastEnd) * FPS).toFixed(1)} frames after the line before ends`);
  lastEnd = pw[pw.length - 1].end;
  return { id, file: `assets/vo/arrow/norm/${id}.wav`, start: +Math.max(0, start).toFixed(3), dur: +duration(file).toFixed(3), words: pw, speechStart: pw[0].start, speechEnd: lastEnd };
});

// ---- 3. the bed's level (SOUND.md "Levels"): 0.14 under the voice, 0.22 in gaps over 0.8 s, two beats held back
// before Done (252-288), 0.32 from Done, 0.30 after the name ----
const env = [[0, 0.14]];
const add = (t, v) => env.push([+Math.max(0, t).toFixed(3), v]);
for (let i = 0; i + 1 < placed.length; i++) {
  const a = placed[i], b = placed[i + 1];
  if (a.speechEnd > 252 / FPS) break;
  const gap = Math.min(b.speechStart, 252 / FPS) - a.speechEnd;
  if (gap > 0.8) { add(a.speechEnd, 0.14); add(a.speechEnd + 6 / FPS, 0.22); add(Math.min(b.speechStart, 252 / FPS) - 10 / FPS, 0.22); add(Math.min(b.speechStart, 252 / FPS) - 4 / FPS, 0.14); }
}
const H0 = 252 / FPS, H1 = 288 / FPS, a6 = placed.find((p) => p.id === "a6");
add(H0 - 0.05, 0.14); add(H0, 0.03); add(H1 - 0.02, 0.03); add(H1, 0.32);
add(a6.speechStart - 0.2, 0.32); add(a6.speechStart, 0.2); add(a6.speechEnd, 0.2); add(a6.speechEnd + 6 / FPS, 0.30); add(LENGTH, 0.30);
env.sort((a, b) => a[0] - b[0]);
const valueAt = (t) => { for (let i = 0; i + 1 < env.length; i++) if (t >= env[i][0] && t < env[i + 1][0]) return env[i][1] + (env[i + 1][1] - env[i][1]) * (t - env[i][0]) / (env[i + 1][0] - env[i][0] || 1); return env[env.length - 1][1]; };
const expr = env.slice(0, -1).map(([t0, v0], i) => { const [t1, v1] = env[i + 1]; if (t1 <= t0) return null; return `gte(t,${t0})*lt(t,${t1})*(${v0}+(${(v1 - v0).toFixed(4)})*(t-${t0})/${(t1 - t0).toFixed(4)})`; }).filter(Boolean).join("+");

// ---- 4. effects over the bed, then one bed file with the voice left to the composition ----
const bedLufs = (t) => -16 + 20 * Math.log10(Math.max(0.01, valueAt(t)));
const rot = {};
const events = SFX.map(([kind, frame, over]) => {
  rot[kind] = (rot[kind] ?? -1) + 1;
  const [fileName, rate] = TAKES[kind][rot[kind] % TAKES[kind].length];
  const pk = PEAKS[fileName], peakT = frame / FPS;
  if (kind === "riser") return { fileName, rate, trimFrom: pk.peak - 0.65, trimTo: pk.peak, start: peakT - 0.65, gainDb: bedLufs(peakT) + over - pk.lufs };
  return { fileName, rate, start: peakT - pk.peak / rate, gainDb: Math.min(6, bedLufs(peakT) + over - pk.lufs) };
});
const inputs = ["-i", join(root, "assets/audio/arrow-music.wav")];
const chains = [`[0:a]volume='${expr}':eval=frame[bed]`];
events.forEach((e, i) => {
  inputs.push("-i", join(root, `assets/sfx/${e.fileName}.mp3`));
  const trim = e.trimFrom !== undefined ? `atrim=start=${e.trimFrom.toFixed(3)}:end=${e.trimTo.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,` : "";
  const pitch = e.rate !== 1 ? `asetrate=44100*${e.rate.toFixed(3)},aresample=48000,` : "aresample=48000,";
  const delay = Math.max(0, Math.round(e.start * 1000));
  chains.push(`[${i + 1}:a]${trim}${pitch}aformat=channel_layouts=stereo,volume=${e.gainDb.toFixed(2)}dB,adelay=${delay}|${delay}[f${i}]`);
});
chains.push(`[bed]${events.map((_, i) => `[f${i}]`).join("")}amix=inputs=${events.length + 1}:normalize=0:duration=first,atrim=end=${LENGTH},alimiter=limit=0.89[out]`);
execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "-ar", "48000", "-ac", "2", join(root, "assets/audio/arrow-bed.wav")]);

// ---- 5. the audio block in both cuts ----
const fmt = (x) => (+x.toFixed(3)).toString();
const block = [
  `      <audio id="bed" class="clip" src="assets/audio/arrow-bed.wav" data-start="0" data-duration="${LENGTH}" data-track-index="20" data-volume="1"></audio>`,
  ...placed.map((p, i) => `      <audio id="vo-${p.id}" class="clip" src="${p.file}" data-start="${fmt(p.start)}" data-duration="${fmt(Math.min(p.dur, LENGTH - p.start))}" data-track-index="${21 + (i % 2)}" data-volume="1"></audio>`),
].join("\n");
for (const cut of ["spot-arrow-9x16", "spot-arrow-16x9"]) {
  const idx = join(root, cut, "index.html");
  writeFileSync(idx, readFileSync(idx, "utf8").replace(/<!-- audio:begin[^>]*-->[\s\S]*?<!-- audio:end -->/, `<!-- audio:begin (written by scripts/spot-arrow-audio.mjs) -->\n${block}\n<!-- audio:end -->`));
}

// ---- 6. word times, captions (9:16) and subtitles (16:9) ----
const allWords = placed.flatMap((p) => { const disp = DISPLAY[p.id].split(/\s+/); return p.words.map((w, i) => ({ ...w, text: disp[i] ?? w.text, line: p.id })); });
writeFileSync(join(VO, "words.json"), JSON.stringify({ lines: placed.map(({ id, start, dur, speechStart, speechEnd }) => ({ id, start, dur, speechStart, speechEnd })), words: allWords }, null, 1));
const groups = [];
for (const p of placed) {
  const sizes = CAPTIONS[p.id];
  if (!sizes) continue;
  const disp = DISPLAY[p.id].split(/\s+/);
  let i = 0;
  for (const n of sizes) { groups.push(p.words.slice(i, i + n).map((w, k) => ({ ...w, text: disp[i + k] }))); i += n; }
}
const G = groups.map((ws) => ({ words: ws, open: Math.max(0.2, ws[0].start - 3 / FPS), close: ws[ws.length - 1].end + 4 / FPS }))
  .map((g, i, all) => ({ ...g, close: all[i + 1] ? Math.min(g.close, all[i + 1].open - 1 / FPS) : g.close }));
const html = `<template>
  <style>
    @font-face { font-family: "Geist"; src: url("assets/fonts/Geist-Variable.woff2") format("woff2"); font-weight: 100 900; font-display: block; }
    #root { position: absolute; inset: 0; font-family: "Geist", sans-serif; }
    #root .group { position: absolute; left: 0; width: 1080px; top: 1452px; display: flex; justify-content: center; overflow: visible; }
    #root .pill { display: inline-block; background: #ffffff; border: 2px solid #e6ddd8; border-radius: 28px; padding: 14px 28px; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.14); font-size: 58px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.1; color: #141416; white-space: nowrap; max-width: 800px; }
    #root .pill span { opacity: 0.4; }
  </style>
  <!-- Generated by scripts/spot-arrow-audio.mjs from the voice's word times. One group at a time, centred on y 1500, clear of the rail (x 140-940 at most). -->
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
${G.map((g, i) => `    <div class="group clip" id="cap-${i}" data-start="${fmt(g.open)}" data-duration="${fmt(g.close - g.open)}" data-track-index="1" data-layout-allow-caption-zone><div class="pill">${g.words.map((w, k) => `<span id="cap-${i}-${k}">${w.text}</span>`).join(" ")}</div></div>`).join("\n")}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const G = ${JSON.stringify(G.map((g) => ({ open: +g.open.toFixed(3), close: +g.close.toFixed(3), words: g.words.map((w) => +w.start.toFixed(3)) })))};
      G.forEach((g, i) => {
        const el = document.getElementById("cap-" + i);
        tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none" }, g.open);
        g.words.forEach((t, k) => tl.to("#cap-" + i + "-" + k, { opacity: 1, duration: 2 / 30, ease: "none" }, t));
        tl.to(el, { opacity: 0, duration: 0.1, ease: "none" }, g.close - 0.1);
        tl.set(el, { opacity: 0, visibility: "hidden" }, g.close);
      });
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
`;
writeFileSync(join(root, "spot-arrow-9x16/compositions/captions.html"), html);
const ts = (t) => { const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "shott-arrow-16x9.srt"), placed.map((p, i) => `${i + 1}\n${ts(p.speechStart)} --> ${ts(p.speechEnd + 0.15)}\n${DISPLAY[p.id]}\n`).join("\n"));

for (const p of placed) console.log(p.id, "start", p.start, "speech", (p.speechStart * FPS).toFixed(1), "-", (p.speechEnd * FPS).toFixed(1), p.words.map((w) => `${w.text}@${(w.start * FPS).toFixed(1)}`).join(" "));
console.log(report.length ? report.join("\n") : "no overlaps");
