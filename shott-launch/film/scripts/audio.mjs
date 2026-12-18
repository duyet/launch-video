// Places the voice, mixes the bed, and writes each cut's audio block, captions and subtitles.
// Usage: node scripts/audio.mjs   (needs ffmpeg/ffprobe on PATH; run scripts/music.mjs and scripts/captures.py first)
//
// The voice is the clock, the picture is fixed: each line slides until its anchor word sits on its SPEC frame
// (a line with several anchors takes the start that minimises the misses, which are reported). Word times come
// from the TTS word timings (assets/vo/<id>.words.json). Swapping the voice (ElevenLabs) = replace
// assets/vo/<id>.mp3 and its words file, rerun this; nothing else moves.
// A words file is MiniMax's subtitle JSON: [{ timestamped_words: [{ word, time_begin, time_end }] }], times in ms,
// a whitespace entry between words. A new voice's timings (ElevenLabs character alignment, say) are converted to
// that shape first, one entry per word with a " " entry between. Its spelling of the name may be "Shott" or "Shot".
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(dirname(root), "out");
const FPS = 30;
const read = (p) => readFileSync(join(root, p), "utf8");
const CAPTURES = JSON.parse(read("assets/captures/captures.js").replace(/^[\s\S]*?window\.CAPTURES = /, "").replace(/;\s*$/, ""));
const PEAKS = JSON.parse(read("assets/sfx/peaks.json"));
const same = (a, b) => CAPTURES[a] && CAPTURES[b] && !CAPTURES[a].missing && CAPTURES[a].from === CAPTURES[b].from;
const has = (s) => CAPTURES[s] && !CAPTURES[s].missing;

// ---- the script: display text (captions, subtitles) and the anchors (word, occurrence) -> frame ----
const DISPLAY = { m01: "Before you send that screenshot,", m02: "Shott has already hidden the card number.", m03: "The API key in your terminal, too.", m04: "This is Shott.", m05: "A name you'd rather not show? Drag over it.", m06: "Blur, pixelate, or black it out.", m07: "Found a bug? Point at it,", m08: "and crop out everything else.", m09: "Posting it? Share, then Edit in Shott.", m10: "Pick a backdrop.", m11: "Then Copy.", m12: "It's on your clipboard, ready to paste.", m13: "Your images never leave your iPhone.", m14: "Shott.", v03: "Drag over a name to blur it.", v04: "Point at what matters.", v05: "Crop the rest." };
const CUTS = {
  master: {
    length: 38.4, holdBack: [828, 864], open: [864, "m12"], tail: "m14",
    lines: [["m01", [["send", 20]]], ["m02", [["hidden", 86]]], ["m03", [["key", 164]]], ["m04", [["shot", 288]]], ["m05", [["drag", 378]]], ["m06", [["blur", 432], ["pixelate", 450], ["black", 486]]], ["m07", [["point", 540]]], ["m08", [["crop", 588]]], ["m09", [["share", 718], ["shot", 763]]], ["m10", [["backdrop", 792]]], ["m11", [["copy", 864]]], ["m12", [["paste", 944]]], ["m13", [["never", 992]]], ["m14", [["shot", 1085]]]],
    // Effects: [file, peak frame, dB over the bed, condition]. Each has a cause on screen; a stand-in that shows no change gets none.
    sfx: () => [
      ...(same("s1-01", "s1-02") ? [] : [87, 91, 95, 99].map((f, i) => ["key-press", f, 3, -i])),
      ["pop", 109, 4], ...(has("s2-toast") ? [["pop", 181, 4]] : []),
      ...(has("s2-02") ? [165, 169, 173, 177].map((f, i) => ["key-press", f, 3, -i]) : []),
      ["whoosh", 31, 4], ["tap", 307, 3], ["tap", 433, 3], ["tap", 451, 3], ["tap", 487, 3], ["tap", 583, 3], ["tap", 631, 3],
      ["whoosh", 673, 4], ["tap", 719, 3], ["tap", 764, 3], ["tap", 793, 3], ["tap", 805, 3], ["tap", 817, 3], ["tap", 829, 3],
      ["riser", 865, 2], ["tapDeep", 865, 3], ["impact", 865, 6], ["pop", 881, 4], ["whoosh", 925, 3],
    ],
    captions: false,
  },
  vertical: {
    length: 24.0, holdBack: [396, 432], open: [432, "m12"], tail: "m14",
    lines: [["m01", [["send", 18]]], ["m02", [["hidden", 86]]], ["v03", [["drag", 162], ["blur", 198]]], ["v04", [["point", 258]]], ["v05", [["crop", 306]]], ["m10", [["backdrop", 378]]], ["m11", [["copy", 432]]], ["m12", [["paste", 524]]], ["m13", [["never", 594]]], ["m14", [["shot", 654]]]],
    sfx: () => [
      ...(same("v1-01", "v1-02") ? [] : [87, 91, 95, 99].map((f, i) => ["key-press", f, 3, -i])),
      ["pop", 109, 4], ["whoosh", 31, 4], ["whoosh", 137, 4], ["tap", 217, 3], ["tap", 235, 3], ["tap", 301, 3], ["tap", 343, 3],
      ["whoosh", 355, 4], ["tap", 379, 3], ["tap", 397, 3],
      ["riser", 433, 2], ["tapDeep", 433, 3], ["impact", 433, 6], ["pop", 449, 4], ["whoosh", 505, 3],
    ],
    // Caption groups: words per group, line by line (CAPTIONS.md). The last line has none.
    captions: { m01: [3, 2], m02: [4, 3], v03: [4, 3], v04: [4], v05: [3], m10: [3], m11: [2], m12: [4, 3], m13: [4, 2] },
  },
};

const sh = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

// ---- word timings: MiniMax word JSON, the first word snapped to the clip's real onset ----
function words(id) {
  const segs = JSON.parse(read(`assets/vo/${id}.words.json`));
  // MiniMax splits words into pieces ("S", "hot"); a whitespace piece ends a word.
  const list = [];
  let cur = null;
  for (const s of segs) {
    for (const t of s.timestamped_words) {
      if (/^\s*$/.test(t.word) || /^<#[\d.]+#>$/.test(t.word.trim())) { if (cur) list.push(cur); cur = null; continue; }
      if (!cur) cur = { text: "", start: t.time_begin / 1000, end: t.time_end / 1000 };
      cur.text += t.word;
      cur.end = t.time_end / 1000;
    }
    if (cur) list.push(cur);
    cur = null;
  }
  return list.filter((w) => norm(w.text));
}
// MiniMax gives a word the pause before it; move each start (and end) to where the sound really is.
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
function onSound(ws, sil) {
  // Silences split by a blip under 40 ms are one pause. A pause that opens at most 0.12 s after a word's
  // given start and closes inside the word means the word really starts when it closes (m05 "Drag" was 1.07 s early).
  const merged = [];
  for (const s of sil) { const p = merged[merged.length - 1]; if (p && s[0] - p[1] < 0.04) p[1] = s[1]; else merged.push([...s]); }
  for (const w of ws) {
    for (const [a, b] of merged) {
      if (a <= w.start + 0.12 && b > w.start && b < w.end) w.start = b;
    }
    for (const [a, b] of sil) {
      if (w.end > a && w.end <= b + 0.06 && a > w.start) w.end = a;
    }
  }
  return ws;
}
function onset(id) {
  const r = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${join(root, "assets/vo/" + id + ".mp3")}" -af silencedetect=noise=-40dB:d=0.05 -f null - 2>&1 || true`], { encoding: "utf8" });
  const m = r.match(/silence_end: ([\d.]+)/);
  return m && /silence_start: 0(\.0+)?\b|silence_start: -/.test(r) ? parseFloat(m[1]) : 0;
}
const duration = (p) => parseFloat(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]));

// ---- normalise each clip once: -16 LUFS, true peak -3 dBTP ----
mkdirSync(join(root, "assets/vo/norm"), { recursive: true });
const ids = [...new Set(Object.values(CUTS).flatMap((c) => c.lines.map(([id]) => id)))];
for (const id of ids) {
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", join(root, `assets/vo/${id}.mp3`), "-af", "loudnorm=I=-16:TP=-3:LRA=7,aresample=48000", "-ar", "48000", "-ac", "1", join(root, `assets/vo/norm/${id}.wav`)]);
}

// ---- sfx takes: three taps in rotation, a deeper one for Copy, the riser's last 0.65 s ----
const SFX = {
  tap: [["click-soft", 1.0], ["click-soft", 0.94], ["click-soft", 1.06]],
  tapDeep: [["click-soft", 0.8]],
  "key-press": [["key-press", 1.0]],
  pop: [["pop", 1.0]],
  whoosh: [["whoosh", 1.0], ["whoosh", 0.9]],
  riser: [["riser", 1.0]],
  impact: [["impact-bass-1", 1.0]],
};
const rot = {};

const report = [];
for (const [name, cut] of Object.entries(CUTS)) {
  // 1. place each line
  let lastEnd = -1;
  const placed = cut.lines.map(([id, anchors]) => {
    const src = join(root, `assets/vo/norm/${id}.wav`);
    const dur = duration(src);
    const sil = silences(src);
    const ws = onSound(words(id), sil);
    const used = {};
    const hits = anchors.map(([w, frame]) => {
      const same = (t) => t === w || (w === "shot" && t === "shott");
      const idx = ws.findIndex((x, i) => same(norm(x.text)) && !used[i]);
      if (idx < 0) throw new Error(`${id}: anchor "${w}" not in ${ws.map((x) => x.text).join(" ")}`);
      used[idx] = true;
      return { w, frame, idx };
    });
    const fit = Math.max(0, hits.reduce((s, h) => s + (h.frame / FPS - ws[h.idx].start), 0) / hits.length);
    const worst = Math.max(...hits.map((h) => Math.abs((fit + ws[h.idx].start) * FPS - h.frame)));
    // One clip when one start serves every anchor within 2 frames. Otherwise the line splits into phrase files,
    // one per anchor, cut in the pause before it (after the last comma or full stop, else the longest gap).
    let pieces;
    if (worst <= 2) pieces = [{ from: 0, to: ws.length, t0: 0, t1: dur, h: hits[0], shift: fit, map: (t) => t }];
    else {
      const cuts = hits.slice(1).map((h, k) => {
        const cand = [];
        for (let i = hits[k].idx + 1; i <= h.idx; i++) cand.push(i);
        const punct = cand.filter((i) => /[,.?!]$/.test(ws[i - 1].text));
        return punct.length ? punct[punct.length - 1] : cand.reduce((b, i) => (ws[i].start - ws[i - 1].end > ws[b].start - ws[b - 1].end ? i : b), cand[0]);
      });
      const bounds = [0, ...cuts, ws.length];
      pieces = hits.map((h, k) => {
        const from = bounds[k], to = bounds[k + 1];
        const t0 = from === 0 ? 0 : (ws[from - 1].end + ws[from].start) / 2;
        const t1 = to === ws.length ? dur : (ws[to - 1].end + ws[to].start) / 2;
        return { from, to, t0, t1, h, shift: h.frame / FPS - (ws[h.idx].start - t0), map: (t) => t - t0 };
      });
    }
    // A phrase that would talk over the one before it (or over the last line) first loses its inner pauses
    // (each cut to 0.1 s); if it still collides it starts 3 frames after the other ends, and the miss is reported.
    {
      for (let k = 0; k < pieces.length; k++) {
        const p = pieces[k], prev = pieces[k - 1];
        const prevEnd = k === 0 ? lastEnd : prev.shift + prev.map(ws[prev.to - 1].end);
        const startOf = (q) => q.shift + q.map(ws[q.from].start);
        if (startOf(p) >= prevEnd + 3 / FPS) continue;
        const speech = [];
        let cur = p.t0;
        for (const [a, b] of sil) { if (b <= p.t0 || a >= p.t1) continue; if (a > cur) speech.push([cur, Math.min(a, p.t1)]); cur = Math.max(cur, b); }
        if (cur < p.t1) speech.push([cur, p.t1]);
        const segs = [];
        let t = 0;
        speech.forEach(([a, b], i) => { if (i > 0) { const gap = a - speech[i - 1][1]; t += Math.min(gap, 0.1); } segs.push({ a, b, at: t }); t += b - a; });
        p.segs = segs;
        p.map = (x) => { for (const s of segs) if (x <= s.b) return s.at + Math.max(0, x - s.a); return segs[segs.length - 1].at + (segs[segs.length - 1].b - segs[segs.length - 1].a); };
        p.tight = true;
        // with p.map, piece time 0 is p.t0's first sound; shift so the anchor lands
        p.shift = p.h.frame / FPS - p.map(ws[p.h.idx].start);
        if (startOf(p) < prevEnd + 3 / FPS) p.shift += prevEnd + 3 / FPS - startOf(p);
      }
    }
    const clips = pieces.map((p, k) => {
      let file = src;
      const name = pieces.length > 1 ? `${id}-${k + 1}` : id;
      if (pieces.length > 1 || p.segs) {
        file = join(root, `assets/vo/norm/${name}${pieces.length > 1 ? "" : "-tight"}.wav`);
        const af = p.segs
          ? p.segs.map((s, i) => `[0:a]atrim=start=${s.a.toFixed(3)}:end=${s.b.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.005,areverse,afade=t=in:d=0.008,areverse,adelay=${Math.round(s.at * 1000)}:all=1,apad=whole_dur=${(p.segs[p.segs.length - 1].at + p.segs[p.segs.length - 1].b - p.segs[p.segs.length - 1].a + 0.05).toFixed(3)}[s${i}]`).join(";") + `;${p.segs.map((_, i) => `[s${i}]`).join("")}amix=inputs=${p.segs.length}:normalize=0[out]`
          : `[0:a]atrim=start=${p.t0.toFixed(3)}:end=${p.t1.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.005,areverse,afade=t=in:d=0.01,areverse[out]`;
        execFileSync("ffmpeg", ["-y", "-v", "error", "-i", src, "-filter_complex", af, "-map", "[out]", file]);
      }
      const start = p.shift + (p.segs ? 0 : p.map(p.t0));
      return { name, file: file.slice(root.length + 1), start: +Math.max(0, start).toFixed(3), dur: +duration(file).toFixed(3), tight: !!p.tight };
    });
    const at = (i, t) => { const p = pieces.find((q) => i >= q.from && i < q.to); return p.shift + p.map(t); };
    const placedWords = ws.map((x, i) => ({ text: x.text, start: +at(i, x.start).toFixed(3), end: +at(i, x.end).toFixed(3) }));
    const misses = hits.map((h) => { const lands = placedWords[h.idx].start * FPS; return { word: h.w, frame: h.frame, lands: +lands.toFixed(1), missFrames: +(lands - h.frame).toFixed(1) }; });
    lastEnd = placedWords[placedWords.length - 1].end;
    return { id, clips, speechStart: placedWords[0].start, speechEnd: placedWords[placedWords.length - 1].end, words: placedWords, misses };
  });
  for (let i = 0; i + 1 < placed.length; i++) if (placed[i].speechEnd > placed[i + 1].speechStart) report.push(`${name}: ${placed[i].id} overlaps ${placed[i + 1].id} by ${((placed[i].speechEnd - placed[i + 1].speechStart) * FPS).toFixed(1)} frames`);
  placed.forEach((p) => p.misses.forEach((m) => { if (Math.abs(m.missFrames) > 2) report.push(`${name}: ${p.id} "${m.word}" lands on ${m.lands}, ${m.missFrames} frames off ${m.frame}`); }));

  // 2. the bed's volume envelope (SOUND.md "Levels")
  const pts = [[0, 0.14]];
  const add = (t, v) => pts.push([Math.max(0, +t.toFixed(3)), v]);
  for (let i = 0; i < placed.length; i++) {
    const a = placed[i], b = placed[i + 1];
    if (!b) break;
    const gap = b.speechStart - a.speechEnd;
    if (gap > 0.8) { add(a.speechEnd, 0.14); add(a.speechEnd + 6 / FPS, 0.22); add(b.speechStart - 4 / FPS - 6 / FPS, 0.22); add(b.speechStart - 4 / FPS, 0.14); }
  }
  // the hold-back before Copy, the open after it, and the tail
  const [h0, h1] = cut.holdBack.map((f) => f / FPS);
  const l12 = placed.find((p) => p.id === cut.open[1]);
  const tail = placed.find((p) => p.id === cut.tail);
  let env = pts.filter(([t]) => t < h0 - 0.05 || t > l12.speechEnd + 0.05);
  env = env.filter(([t]) => t < tail.speechEnd);
  env.push([h0 - 0.05, valueAt(pts, h0 - 0.05)], [h0, 0.03], [h1 - 0.02, 0.03], [h1, 0.32], [l12.speechEnd, 0.32], [l12.speechEnd + 6 / FPS, 0.14]);
  env.push([tail.speechStart - 0.2, 0.14], [tail.speechEnd, 0.14], [tail.speechEnd + 6 / FPS, 0.30], [cut.length, 0.30]);
  env = env.filter(([t]) => t >= h1 + 0.001 || t <= h1).sort((a, b) => a[0] - b[0]);
  // drop envelope points that fall inside the open stretch except its own
  env = env.filter(([t], i) => !(t > h1 && t < l12.speechEnd && !(t === h1 || t === l12.speechEnd)));
  const expr = env.slice(0, -1).map(([t0, v0], i) => { const [t1, v1] = env[i + 1]; if (t1 <= t0) return null; return `gte(t,${t0})*lt(t,${t1})*(${v0}+(${(v1 - v0).toFixed(4)})*(t-${t0})/${(t1 - t0).toFixed(4)})`; }).filter(Boolean).join("+");

  // 3. effects, each set relative to the bed's level where it lands
  const bedLufs = (t) => -16 + 20 * Math.log10(Math.max(0.01, valueAt(env, t)));
  const events = cut.sfx().map(([kind, frame, over, pitchStep = 0]) => {
    rot[kind] = (rot[kind] ?? -1) + 1;
    const takes = SFX[kind] ?? [[kind, 1.0]];
    const [fileName, rate0] = takes[rot[kind] % takes.length];
    const rate = rate0 * (1 + 0.03 * pitchStep);
    const pk = PEAKS[fileName];
    const peakT = frame / FPS;
    const level = kind === "riser" ? -2 : bedLufs(peakT) + over;
    const gainDb = Math.min(6, level - pk.lufs);
    if (kind === "riser") return { fileName, rate, trimFrom: pk.peak - 0.65, trimTo: pk.peak, start: peakT - 0.65, gainDb: bedLufs(peakT) + over - pk.lufs };
    return { fileName, rate, start: peakT - pk.peak / rate, gainDb };
  });
  const inputs = ["-i", join(root, `assets/audio/music-${name}.wav`)];
  const chains = [`[0:a]volume='${expr}':eval=frame[bed]`];
  events.forEach((e, i) => {
    inputs.push("-i", join(root, `assets/sfx/${e.fileName}.mp3`));
    const trim = e.trimFrom !== undefined ? `atrim=start=${e.trimFrom.toFixed(3)}:end=${e.trimTo.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,` : "";
    const pitch = e.rate !== 1 ? `asetrate=44100*${e.rate.toFixed(3)},aresample=48000,` : "aresample=48000,";
    const delay = Math.max(0, Math.round(e.start * 1000));
    chains.push(`[${i + 1}:a]${trim}${pitch}aformat=channel_layouts=stereo,volume=${e.gainDb.toFixed(2)}dB,adelay=${delay}|${delay}[f${i}]`);
  });
  chains.push(`[bed]${events.map((_, i) => `[f${i}]`).join("")}amix=inputs=${events.length + 1}:normalize=0:duration=first,atrim=end=${cut.length},alimiter=limit=0.89[out]`);
  const bed = join(root, `assets/audio/bed-${name}.wav`);
  execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "-ar", "48000", "-ac", "2", bed]);

  // 4. the audio block in the cut's index.html
  const fmt = (x) => (+x.toFixed(3)).toString();
  const block = [
    `      <audio id="bed" class="clip" src="assets/audio/bed-${name}.wav" data-start="0" data-duration="${cut.length}" data-track-index="20" data-volume="1"></audio>`,
    ...placed.flatMap((p) => p.clips).map((c, i) => `      <audio id="vo-${c.name}" class="clip" src="${c.file}" data-start="${fmt(c.start)}" data-duration="${fmt(Math.min(c.dur, cut.length - c.start))}" data-track-index="${21 + (i % 2)}" data-volume="1"></audio>`),
  ].join("\n");
  const idx = join(root, name, "index.html");
  if (!existsSync(idx)) report.push(`${name}: no ${name}/index.html yet, audio block not written`);
  else writeFileSync(idx, readFileSync(idx, "utf8").replace(/<!-- audio:begin[^>]*-->[\s\S]*?<!-- audio:end -->/, `<!-- audio:begin (written by scripts/audio.mjs) -->\n${block}\n<!-- audio:end -->`));

  // 5. word times for the cut; captions (vertical) and subtitles (master)
  const allWords = placed.flatMap((p) => { const disp = DISPLAY[p.id].split(/\s+/); return p.words.map((w, i) => ({ ...w, text: disp[i] ?? w.text, line: p.id })); });
  writeFileSync(join(root, `assets/vo/words-${name}.json`), JSON.stringify({ lines: placed.map(({ id, clips, misses }) => ({ id, clips, misses })), words: allWords }, null, 1));
  if (cut.captions) writeCaptions(name, placed, cut);
  else writeSrt(name, placed);
}

function valueAt(pts, t) {
  const s = [...pts].sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + 1 < s.length; i++) if (t >= s[i][0] && t < s[i + 1][0]) return s[i][1] + (s[i + 1][1] - s[i][1]) * (t - s[i][0]) / (s[i + 1][0] - s[i][0] || 1);
  return s[s.length - 1][1];
}

function groupsFor(placed, plan) {
  const groups = [];
  for (const p of placed) {
    const sizes = plan[p.id];
    if (!sizes) continue;
    const disp = DISPLAY[p.id].split(/\s+/);
    let i = 0;
    for (const n of sizes) {
      const ws = p.words.slice(i, i + n).map((w, k) => ({ ...w, text: disp[i + k] }));
      i += n;
      groups.push(ws);
    }
  }
  return groups.map((ws, g) => ({ words: ws, open: ws[0].start - 3 / FPS, close: ws[ws.length - 1].end + 4 / FPS }))
    .map((g, i, all) => ({ ...g, open: Math.max(0.2, g.open), close: all[i + 1] ? Math.min(g.close, all[i + 1].words[0].start - 3 / FPS - 1 / FPS) : g.close }));
}

function writeCaptions(name, placed, cut) {
  const groups = groupsFor(placed, cut.captions);
  const f = (x) => (+x.toFixed(3)).toString();
  const html = `<template>
  <style>
    @font-face { font-family: "Geist"; src: url("assets/fonts/Geist-Variable.woff2") format("woff2"); font-weight: 100 900; font-display: block; }
    #root { position: absolute; inset: 0; font-family: "Geist", sans-serif; }
    #root .group { position: absolute; left: 0; width: 1080px; top: 1194px; display: flex; justify-content: center; overflow: visible; }
    #root .pill { display: inline-block; background: #ffffff; border: 2px solid #e6ddd8; border-radius: 28px; padding: 14px 28px; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.14); font-size: 58px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.1; color: #141416; white-space: nowrap; max-width: 820px; }
    #root .pill span { opacity: 0.4; }
  </style>
  <!-- Generated by scripts/audio.mjs from the voice's word times. One group at a time, centred on y 1240. -->
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
${groups.map((g, i) => `    <div class="group clip" id="cap-${i}" data-start="${f(g.open)}" data-duration="${f(g.close - g.open)}" data-track-index="1" data-layout-allow-caption-zone><div class="pill">${g.words.map((w, k) => `<span id="cap-${i}-${k}">${w.text}</span>`).join(" ")}</div></div>`).join("\n")}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const G = ${JSON.stringify(groups.map((g) => ({ open: +g.open.toFixed(3), close: +g.close.toFixed(3), words: g.words.map((w) => +w.start.toFixed(3)) })))};
      G.forEach((g, i) => {
        const el = document.getElementById("cap-" + i);
        // Fit: a group that is too wide at 58 px shrinks to 44 px at most (CAPTIONS.md).
        const pill = el.querySelector(".pill");
        const fit = window.__hyperframes && window.__hyperframes.fitTextFontSize ? window.__hyperframes.fitTextFontSize(pill.textContent, { fontFamily: "Geist", fontWeight: 700, maxWidth: 760, baseFontSize: 58, minFontSize: 44 }) : null;
        if (fit && fit.fontSize) pill.style.fontSize = fit.fontSize + "px";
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
  writeFileSync(join(root, name, "compositions/captions.html"), html);
}

function writeSrt(name, placed) {
  const ts = (t) => { const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
  const srt = placed.map((p, i) => `${i + 1}\n${ts(p.speechStart)} --> ${ts(p.speechEnd + 0.15)}\n${DISPLAY[p.id]}\n`).join("\n");
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "shott-launch-16x9.srt"), srt);
}

console.log(report.length ? report.join("\n") : "every anchor within 2 frames, no overlaps");
