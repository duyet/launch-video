// Arrow spot voice (direction/SPOTS.md): ElevenLabs Matilda, eleven_multilingual_v2, the settings of vo-elevenlabs.mjs.
// Writes assets/vo/arrow/<id>.mp3 and <id>.words.json (one entry per word, a " " entry between, times in ms).
// The key is read from ~/.config/elevenlabs/key and never printed.
// Usage: node scripts/spot-arrow-vo.mjs [id ...]   (no ids: every line; give ids to retake only those)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VO = join(root, "assets/vo/arrow");
const KEY = readFileSync(join(homedir(), ".config/elevenlabs/key"), "utf8").trim();
const MODEL = "eleven_multilingual_v2";
const SETTINGS = { stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true, speed: 1.0 };

// Spoken text: "Shott" is said "shot", so the voice gets "Shot".
export const TEXT = {
  a1: "Found a bug? Point at it.",
  a2: "Drag the middle to bend it.",
  a3: "Pick a style and a color.",
  a4: "Then crop out everything else.",
  a5: "Now nobody misses it.",
  a6: "Shot.",
};
const ORDER = Object.keys(TEXT);
const STABILITY = { a1: 0.4 }; // the question

const api = async (path, body) => {
  const r = await fetch("https://api.elevenlabs.io" + path, { method: body ? "POST" : "GET", headers: { "xi-api-key": KEY, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json();
};

const voices = (await api("/v1/voices")).voices;
const voice = voices.find((v) => v.name.toLowerCase().startsWith("matilda"));
if (!voice) throw new Error("no voice named Matilda");
console.log(`voice ${voice.name} ${voice.voice_id}, model ${MODEL}`);
mkdirSync(VO, { recursive: true });

const want = process.argv.slice(2).length ? process.argv.slice(2) : ORDER;
let chars = 0;
for (const id of want) {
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
  console.log(id, entries.filter((e) => e.word !== " ").map((e) => `${e.word}@${(e.time_begin / 1000).toFixed(2)}`).join(" "));
}
console.log(`${chars} characters`);
