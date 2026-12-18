// Generates the v2 cut's new voice lines with ElevenLabs (direction/V2.md "Voice") into assets/vo/v2/<id>.mp3 plus
// <id>.words.json (word timings, ms). Lines the v1 film already has (m01, m02, m10 to m14) are copied, not made again.
// The key is read from ~/.config/elevenlabs/key and never printed. A line whose mp3 exists is kept: delete it to redo it.
// Usage: node scripts/v2-vo.mjs [voiceName=Matilda]   then node scripts/v2-audio.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OLD = join(root, "assets/vo");
const VO = join(OLD, "v2");
const KEY = readFileSync(join(homedir(), ".config/elevenlabs/key"), "utf8").trim();
const VOICE = process.argv[2] ?? "Matilda";
const MODEL = "eleven_multilingual_v2";
const SETTINGS = { stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true, speed: 1.0 };

// Spoken text, in film order. "Shott" is said "shot", so the voice gets "Shot".
const ORDER = ["w01", "w02", "w03", "w04", "w05", "w06", "w07", "w08", "w09", "m11", "m12", "m13", "m14"];
const TEXT = {
  w01: "That screenshot you're about to send?",
  w02: "It has your card number in it.",
  w03: "Open it in Shot, and the private details are already hidden.",
  w04: "Everything else sits under one thumb.",
  w05: "Tap the backdrop. Pick a color.",
  w06: "Point with an arrow. Add a note.",
  w07: "Draw right onto the backdrop.",
  w08: "Zoom in close, and crop the rest.",
  w09: "Put a few screenshots on one canvas.",
  m11: "Then… Copy.", m12: "It's on your clipboard, ready to paste.", m13: "Your images never leave your iPhone.", m14: "Shot.",
};
const REUSED = ["m01", "m02", "m10", "m11", "m12", "m13", "m14"]; // the same Matilda takes as v1
const STABILITY = { w01: 0.4 }; // the question

mkdirSync(VO, { recursive: true });
for (const id of REUSED) for (const ext of [".mp3", ".words.json"]) copyFileSync(join(OLD, id + ext), join(VO, id + ext));

const api = async (path, body) => {
  const r = await fetch("https://api.elevenlabs.io" + path, { method: body ? "POST" : "GET", headers: { "xi-api-key": KEY, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json();
};
const todo = ORDER.filter((id) => id.startsWith("w") && !existsSync(join(VO, id + ".mp3")));
if (!todo.length) { console.log("nothing to generate"); process.exit(0); }
const voices = (await api("/v1/voices")).voices;
const voice = voices.find((v) => v.name.toLowerCase().startsWith(VOICE.toLowerCase()));
if (!voice) throw new Error(`no voice named ${VOICE}`);
console.log(`voice ${voice.name}, model ${MODEL}`);

let chars = 0;
for (const id of todo) {
  const i = ORDER.indexOf(id);
  const res = await api(`/v1/text-to-speech/${voice.voice_id}/with-timestamps?output_format=mp3_44100_128`, {
    text: TEXT[id], model_id: MODEL, voice_settings: { ...SETTINGS, stability: STABILITY[id] ?? SETTINGS.stability },
    previous_text: TEXT[ORDER[i - 1]], next_text: TEXT[ORDER[i + 1]],
  });
  writeFileSync(join(VO, id + ".mp3"), Buffer.from(res.audio_base64, "base64"));
  const a = res.alignment;
  const entries = [];
  let cur = null;
  a.characters.forEach((c, k) => {
    if (/\s/.test(c)) { if (cur) entries.push(cur, { word: " ", time_begin: cur.time_end, time_end: cur.time_end }); cur = null; return; }
    if (!cur) cur = { word: "", time_begin: a.character_start_times_seconds[k] * 1000, time_end: 0 };
    cur.word += c;
    cur.time_end = a.character_end_times_seconds[k] * 1000;
  });
  if (cur) entries.push(cur);
  writeFileSync(join(VO, id + ".words.json"), JSON.stringify([{ timestamped_words: entries }]));
  chars += TEXT[id].length;
  console.log(id, entries.filter((e) => e.word !== " ").map((e) => `${e.word}@${(e.time_begin / 1000).toFixed(2)}-${(e.time_end / 1000).toFixed(2)}`).join(" "));
}
console.log(`${chars} characters`);
