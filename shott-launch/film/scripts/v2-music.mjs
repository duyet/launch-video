// Cuts the v2 Lyria take onto each v2 cut's bars (100 BPM, 2.4 s a bar, 72 frames).
// The segments come from the cut's own cut.js (music.segments: [first beat of the take, beats, dB]; null runs to the end).
// Usage: node scripts/v2-music.mjs   (needs ffmpeg on PATH)   writes assets/audio/<cut>-music.wav
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// The v2 take: Lyria 3.5 (prompt in direction/V2.md "Music"), 100 BPM as generated, so no stretch. Its first beat is at 0.06 s.
// Bars: 0-7 the hook alone, 8-15 the groove, 16-23 a quiet break, 24-46 full, 47 the last bar and its stop.
const TAKE = join(root, "assets/audio/v2-lyria-take1.mp3");
const beatAt = (i) => 0.06 + 0.6 * i;
const EQ = "highpass=f=60,bass=g=-6:f=150:w=0.8"; // the take is heavy below 150 Hz
const EDGE = 0.008; // s, fade on every splice so it never clicks
export const CUTS = ["v2-16x9", "v2-9x16", "v2-15s"];
export const loadCut = (name) => { const w = {}; new Function("window", readFileSync(join(root, name, "cut.js"), "utf8"))(w); return w.V2CUT; };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // One fixed gain for every cut, so the quiet bars stay quiet: the full section sits at -16 LUFS.
  const meter = spawnSync("ffmpeg", ["-v", "info", "-nostats", "-i", TAKE, "-af", `atrim=start=${beatAt(128)}:end=${beatAt(184)},${EQ},ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const full = parseFloat(meter.slice(meter.lastIndexOf("Integrated loudness")).match(/I:\s*(-?[\d.]+) LUFS/)[1]);
  const gain = -16 - full;
  for (const name of CUTS) {
    const cut = loadCut(name), length = cut.frames / 30, fadeFrom = cut.music.fadeFrom / 30, segments = cut.music.segments;
    const used = segments.filter(([, n]) => n !== null).reduce((s, [, n]) => s + n * 0.6, 0);
    // A segment is [first beat of the take, beats (null runs to the end), dB for a quiet section].
    const parts = segments.map(([beat, n, db = 0], i) => {
      const s = beatAt(beat) - 0.01; // 10 ms early so the attack is whole
      const d = n === null ? length - used + 0.01 : n * 0.6;
      return `[s${i}]atrim=start=${s.toFixed(4)}:duration=${d.toFixed(4)},asetpts=PTS-STARTPTS,volume=${db}dB,afade=t=in:d=${EDGE},areverse,afade=t=in:d=${EDGE},areverse[p${i}]`;
    });
    const n = segments.length;
    const graph = [
      `[0:a]aresample=48000,asplit=${n}${segments.map((_, i) => `[s${i}]`).join("")}`,
      ...parts,
      `${segments.map((_, i) => `[p${i}]`).join("")}concat=n=${n}:v=0:a=1,${EQ},volume=${gain.toFixed(2)}dB,` +
        `atrim=end=${length},afade=t=out:st=${fadeFrom}:d=${(length - fadeFrom).toFixed(2)},aresample=48000[out]`,
    ].join(";");
    const out = join(root, `assets/audio/${name}-music.wav`);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", TAKE, "-filter_complex", graph, "-map", "[out]", "-ac", "2", out]);
    console.log(name, length + " s", "gain " + gain.toFixed(1) + " dB");
  }
}
