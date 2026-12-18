// Cuts the Lyria take onto the film's bar grid (100 BPM, 2.4 s a bar) for both cuts.
// Usage: node scripts/music.mjs   (needs ffmpeg on PATH)
// The take runs at about 103.9 BPM with one hiccup at beats 65-66, so each segment starts on its own detected
// downbeat (assets/audio/lyria-take3.beats.json, from `hyperframes beats`) and is trimmed to a whole number of
// 0.6 s beats after the stretch. Downbeats are beats 2, 6, 10, ...; the groove lands on beat 30; the last chord
// is the beat after the last detected one (94).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TAKE = join(root, "assets/audio/lyria-take3.mp3");
const BEATS = JSON.parse(readFileSync(join(root, "assets/audio/lyria-take3.beats.json"), "utf8")).beatTimes;
const PERIOD = 0.5774; // s, median beat interval of the take
const STRETCH = PERIOD / 0.6; // atempo factor: 100 BPM
const beatAt = (i) => (i < BEATS.length ? BEATS[i] : BEATS[BEATS.length - 1] + PERIOD * (i - BEATS.length + 1));

// Each cut: [first beat, beats] segments in film order; beats = null runs to the cut's end.
// Master bars: 1-3 bare, 4 the build with its two-beat break, 5-12 groove, 13-15 the groove after Copy, 16 the chord.
// Vertical bars: 1-2 bare, 3-6 groove, 7-9 after Copy, 10 the chord.
const CUTS = {
  master: { length: 38.4, fadeFrom: 37.6, segments: [[2, 12], [26, 4], [30, 32], [66, 12], [94, null]] },
  vertical: { length: 24.0, fadeFrom: 23.2, segments: [[2, 8], [30, 16], [66, 12], [94, null]] },
};
const EDGE = 0.008; // s, fade on every splice so it never clicks

for (const [name, cut] of Object.entries(CUTS)) {
  const used = cut.segments.filter(([, n]) => n !== null).reduce((s, [, n]) => s + n * 0.6, 0);
  const parts = cut.segments.map(([beat, n], i) => {
    const s = beatAt(beat) / STRETCH - 0.01; // 10 ms early so the attack is whole
    const d = n === null ? cut.length - used + 0.01 : n * 0.6;
    return `[s${i}]atrim=start=${s.toFixed(4)}:duration=${d.toFixed(4)},asetpts=PTS-STARTPTS,` +
      `afade=t=in:d=${EDGE},areverse,afade=t=in:d=${EDGE},areverse[p${i}]`;
  });
  const n = cut.segments.length;
  const graph = [
    `[0:a]atempo=${STRETCH.toFixed(6)},aresample=48000,asplit=${n}${cut.segments.map((_, i) => `[s${i}]`).join("")}`,
    ...parts,
    `${cut.segments.map((_, i) => `[p${i}]`).join("")}concat=n=${n}:v=0:a=1,` +
      // A phone speaker loses everything under 150 Hz: thin the low end so the bed still reads.
      `highpass=f=60,bass=g=-6:f=150:w=0.8,` +
      `atrim=end=${cut.length},afade=t=out:st=${cut.fadeFrom}:d=${(cut.length - cut.fadeFrom).toFixed(2)},` +
      `loudnorm=I=-16:TP=-3:LRA=11,aresample=48000[out]`,
  ].join(";");
  const out = join(root, `assets/audio/music-${name}.wav`);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", TAKE, "-filter_complex", graph, "-map", "[out]", "-ac", "2", out]);
  console.log(name, out);
}
