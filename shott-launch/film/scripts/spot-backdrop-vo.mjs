// Generates the backdrop spot's voice lines with ElevenLabs (the settings of scripts/vo-elevenlabs.mjs) and writes
// assets/vo/backdrop/<id>.mp3 plus <id>.words.json (one entry per word, a " " entry between, times in ms).
// The key is read from ~/.config/elevenlabs/key and never printed. Usage: node scripts/spot-backdrop-vo.mjs [ids...]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VO = join(root, "assets/vo/backdrop");
mkdirSync(VO, { recursive: true });
const KEY = readFileSync(join(homedir(), ".config/elevenlabs/key"), "utf8").trim();
const MODEL = "eleven_multilingual_v2";
const SETTINGS = { stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true, speed: 1.0 };

// Spoken text: "Shott" is said "shot", so the voice gets "Shot".
export const ORDER = ["b01", "b02", "b03", "b04", "b05", "b06"];
const TEXT = { b01: "Tap Backdrop.", b02: "Try a wallpaper, your own photo, or a gradient.", b03: "Raise the shadow.", b04: "Then… Copy.", b05: "It's ready to post.", b06: "Shot." };
const STABILITY = {};

const api = async (path, body) => {
  const r = await fetch("https://api.elevenlabs.io" + path, { method: body ? "POST" : "GET", headers: { "xi-api-key": KEY, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json();
};

const voice = (await api("/v1/voices")).voices.find((v) => v.name.toLowerCase().startsWith("matilda"));
if (!voice) throw new Error("no voice named Matilda");
console.log(`voice ${voice.name} ${voice.voice_id}, model ${MODEL}`);

const ids = process.argv.slice(2).length ? process.argv.slice(2) : ORDER;
let chars = 0;
for (const id of ids) {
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
