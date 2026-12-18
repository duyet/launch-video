// Places the voice, mixes the bed (music ducked under the voice, plus the effects) and writes each v2 cut's audio
// block and subtitles. Every frame comes from the cut's cut.js: vo [clip, anchor word or null, frame, [from, to]?, suffix?],
// sfx [sound, picture frame, dB], music {holdBack, open}. Word times are the ElevenLabs timings in assets/vo/v2.
// Usage: node scripts/v2-music.mjs && node scripts/v2-audio.mjs   (needs ffmpeg/ffprobe on PATH)
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CUTS, loadCut } from "./v2-music.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(dirname(root), "out");
const FPS = 30;
const VO = "assets/vo/v2";
const PEAKS = JSON.parse(readFileSync(join(root, "assets/sfx/peaks.json"), "utf8"));
const ff = (args) => execFileSync("ffmpeg", ["-y", "-v", "error", ...args]);
const duration = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

// What the subtitles say for each clip (the voice is given "Shot"; the name is "Shott").
const DISPLAY = {
  w01: "That screenshot you're about to send?", w02: "It has your card number in it.", w03: "Open it in Shott, and the private details are already hidden.",
  w04: "Everything else sits under one thumb.", w05: "Tap the backdrop. Pick a color.", w06a: "Point with an arrow.", w06b: "Add a note.", w07: "Draw right onto the backdrop.",
  w08: "Zoom in close, and crop the rest.", w09: "Put a few screenshots on one canvas.", m01: "Before you send that screenshot,", m02: "Shott has already hidden the card number.",
  m10: "Pick a backdrop.", m11: "Then… Copy.", m12: "It's on your clipboard, ready to paste.", m13: "Your images never leave your iPhone.", m14: "Shott.",
};
// Effects: [file, playback rate, linear gain at 0 dB]. Taps rotate through three takes.
const SFX = {
  tap: [["click-soft", 1.0, 0.55], ["click-soft", 0.94, 0.55], ["click-soft", 1.06, 0.55]],
  tapDeep: [["click-soft", 0.8, 0.8]], tick: [["key-press", 1.0, 1.0], ["key-press", 0.96, 1.0], ["key-press", 0.92, 1.0], ["key-press", 0.88, 1.0]],
  pop: [["pop", 1.0, 0.4]], whoosh: [["whoosh", 1.0, 0.2], ["whoosh", 0.9, 0.2]], riser: [["riser", 1.0, 0.09]], impact: [["impact-bass-1", 1.0, 0.5]],
};
const MUSIC = { under: 0.7, after: 1.5, held: 0.3 }; // gain before ducking, lift from Copy, level in the hold-back

mkdirSync(join(root, VO, "norm"), { recursive: true });
const normed = new Set();
const words = (id) => JSON.parse(readFileSync(join(root, VO, id + ".words.json"), "utf8")).flatMap((s) => s.timestamped_words).filter((w) => norm(w.word)).map((w) => ({ text: w.word, start: w.time_begin / 1000, end: w.time_end / 1000 }));

for (const name of CUTS) {
  const cut = loadCut(name), length = cut.frames / FPS;
  // 1. the voice: normalise each take once (-16 LUFS, -3 dBTP), cut a piece when the line is split, place it on its frame
  const clips = cut.vo.map(([id, word, frame, range, suffix]) => {
    const full = join(root, VO, "norm", id + ".wav");
    if (!normed.has(id)) { ff(["-i", join(root, VO, id + ".mp3"), "-af", "loudnorm=I=-16:TP=-3:LRA=7,aresample=48000", "-ar", "48000", "-ac", "1", full]); normed.add(id); }
    const key = id + (suffix || "");
    let file = full, t0 = 0;
    if (range) {
      t0 = range[0];
      file = join(root, VO, "norm", key + ".wav");
      const t1 = Math.min(range[1], duration(full));
      ff(["-i", full, "-af", `atrim=start=${t0}:end=${t1},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,areverse,afade=t=in:d=0.012,areverse`, file]);
    }
    let lead = 0;
    if (word) {
      const w = words(id).find((x) => norm(x.text) === word && x.start >= t0 - 0.02);
      if (!w) throw new Error(`${name}: ${id} has no word "${word}"`);
      lead = w.start - t0;
    }
    const start = frame / FPS - lead;
    if (start < 0) throw new Error(`${name}: ${key} would start before the film`);
    return { key, file: file.slice(root.length + 1), start: +start.toFixed(3), dur: +duration(file).toFixed(3) };
  });
  const report = [];
  clips.forEach((c, i) => { const n = clips[i + 1]; if (n && c.start + c.dur > n.start + 0.02) report.push(`${c.key} runs ${((c.start + c.dur - n.start) * FPS).toFixed(1)} frames into ${n.key}`); });
  const last = clips[clips.length - 1];
  if (last.start + last.dur > length) report.push(`${last.key} ends after the film`);

  // 2. the bed: music ducked about 6 dB by the voice itself (sidechain), held back before Copy and lifted after it, plus the effects
  const inputs = ["-i", join(root, `assets/audio/${name}-music.wav`)];
  const graph = [];
  clips.forEach((c, i) => { inputs.push("-i", join(root, c.file)); graph.push(`[${i + 1}:a]adelay=${Math.round(c.start * 1000)}:all=1[v${i}]`); });
  graph.push(`${clips.map((_, i) => `[v${i}]`).join("")}amix=inputs=${clips.length}:normalize=0,apad=whole_dur=${length}[key]`);
  const [h0, h1] = cut.music.holdBack.map((f) => f / FPS), open = cut.music.open / FPS;
  const ramp = (t, d) => `clip((t-${t.toFixed(3)})/${d},0,1)`;
  const vol = `${MUSIC.under}*(1-${(1 - MUSIC.held).toFixed(2)}*${ramp(h0, 0.12)}+${(1 - MUSIC.held).toFixed(2)}*${ramp(h1 - 0.02, 0.02)})*(1+${(MUSIC.after - 1).toFixed(2)}*${ramp(open - 0.02, 0.02)})`;
  graph.push(`[0:a]volume=eval=frame:volume='${vol}'[m0]`, `[m0][key]sidechaincompress=threshold=0.05:ratio=2.5:attack=25:release=420:makeup=1[music]`);
  const rot = {};
  const fx = cut.sfx.map(([sound, frame, db], i) => {
    const takes = SFX[sound];
    if (!takes) throw new Error(`${name}: no effect ${sound}`);
    const [fileName, rate, gain] = takes[(rot[sound] = (rot[sound] ?? -1) + 1) % takes.length];
    const pk = PEAKS[fileName];
    const k = inputs.length / 2;
    inputs.push("-i", join(root, `assets/sfx/${fileName}.mp3`));
    const g = (gain * Math.pow(10, db / 20)).toFixed(3);
    // The peak lands one frame after its picture. The riser is its last 0.9 s, ending on the frame.
    const at = (frame + 1) / FPS;
    const chain = sound === "riser"
      ? `atrim=start=${(pk.peak - 0.9).toFixed(3)}:end=${(pk.peak + 0.04).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=0.9:d=0.04,volume=${g},adelay=${Math.round((at - 0.9) * 1000)}:all=1`
      : `asetrate=${Math.round(44100 * rate)},aresample=48000,volume=${g},adelay=${Math.max(0, Math.round((at - pk.peak / rate) * 1000))}:all=1`;
    graph.push(`[${k}:a]aresample=44100,${chain},aresample=48000,aformat=channel_layouts=stereo[f${i}]`);
    return `[f${i}]`;
  });
  graph.push(`[music]${fx.join("")}amix=inputs=${fx.length + 1}:normalize=0,alimiter=limit=0.89,atrim=end=${length},aresample=48000[out]`);
  const bed = `assets/audio/${name}-bed.wav`;
  ff([...inputs, "-filter_complex", graph.join(";"), "-map", "[out]", "-ac", "2", join(root, bed)]);

  // The same sum the audio block below plays (the bed and every voice clip at full level), as one float file (the sum can pass full scale):
  // scripts/v2-finish.sh masters from it, so the delivery audio is encoded once.
  const all = ["-i", join(root, bed)], sum = [];
  clips.forEach((c, i) => { all.push("-i", join(root, c.file)); sum.push(`[${i + 1}:a]adelay=${Math.round(c.start * 1000)}:all=1,aformat=channel_layouts=stereo[c${i}]`); });
  sum.push(`[0:a]${clips.map((_, i) => `[c${i}]`).join("")}amix=inputs=${clips.length + 1}:normalize=0,atrim=end=${length},aresample=48000[out]`);
  ff([...all, "-filter_complex", sum.join(";"), "-map", "[out]", "-ac", "2", "-c:a", "pcm_f32le", join(root, `renders/${name}-mix.wav`)]);

  // 3. the audio block in the cut's index.html
  const tag = (id, src, start, dur, track) => `      <audio id="${id}" class="clip" src="${src}" data-start="${start}" data-duration="${dur}" data-track-index="${track}" data-volume="1"></audio>`;
  const block = [tag("bed", bed, 0, length, 20), ...clips.map((c, i) => tag("vo-" + c.key, c.file, c.start, c.dur, 21 + (i % 2)))].join("\n");
  const index = join(root, name, "index.html");
  const html = readFileSync(index, "utf8");
  if (!/<!-- audio:begin[^>]*-->[\s\S]*<!-- audio:end -->/.test(html)) throw new Error(name + ": index.html has no audio markers");
  writeFileSync(index, html.replace(/(<!-- audio:begin[^>]*-->)[\s\S]*(<!-- audio:end -->)/, (m, a, b) => a + "\n" + block + "\n" + b));

  // 4. subtitles, one cue a clip
  const ts = (t) => { const ms = Math.round(t * 1000); const p = (n, l = 2) => String(n).padStart(l, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, name + ".srt"), clips.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(Math.min(length, c.start + c.dur))}\n${DISPLAY[c.key]}\n`).join("\n"));
  console.log(name, clips.map((c) => `${c.key}@${(c.start * FPS).toFixed(0)}-${((c.start + c.dur) * FPS).toFixed(0)}`).join(" "));
  report.forEach((r) => console.log("  NOTE " + r));
}
