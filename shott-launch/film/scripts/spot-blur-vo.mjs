// Generates the blur spot's voice with ElevenLabs (SPOTS.md "Sound and voice"): film/assets/vo/blur/<id>.mp3 and
// <id>.words.json (one entry per word, times in s). Same voice, model and settings as scripts/vo-elevenlabs.mjs.
// The key is read from ~/.config/elevenlabs/key and never printed. Usage: node scripts/spot-blur-vo.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VO = join(root, "assets/vo/blur");
mkdirSync(VO, { recursive: true });
const KEY = readFileSync(join(homedir(), ".config/elevenlabs/key"), "utf8").trim();
const MODEL = "eleven_multilingual_v2";
const SETTINGS = { stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true, speed: 1.0 };
// Spoken text: "Shott" is written "Shot" so the voice says it right. Display text lives in spot-blur-audio.mjs.
const LINES = [
  ["b1", "Shot hides your card number and email the moment it opens."],
  ["b2", "A name to hide? Drag over it. The box fits the words."],
  ["b3", "Blur, pixelate, solid, or erase."],
  ["b4", "Shot."],
];
const STABILITY = { b2: 0.4 }; // the question

const api = async (path, body) => {
  const r = await fetch("https://api.elevenlabs.io" + path, { method: body ? "POST" : "GET", headers: { "xi-api-key": KEY, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json();
};
const voice = (await api("/v1/voices")).voices.find((v) => v.name.toLowerCase().startsWith("matilda"));
if (!voice) throw new Error("no voice named Matilda");
console.log(`voice ${voice.name} ${voice.voice_id}, model ${MODEL}`);

for (const [i, [id, text]] of LINES.entries()) {
  const res = await api(`/v1/text-to-speech/${voice.voice_id}/with-timestamps?output_format=mp3_44100_128`, {
    text, model_id: MODEL, voice_settings: { ...SETTINGS, stability: STABILITY[id] ?? SETTINGS.stability },
    previous_text: LINES[i - 1]?.[1], next_text: LINES[i + 1]?.[1],
  });
  writeFileSync(join(VO, id + ".mp3"), Buffer.from(res.audio_base64, "base64"));
  const a = res.alignment, words = [];
  let cur = null;
  a.characters.forEach((c, k) => {
    if (/\s/.test(c)) { if (cur) words.push(cur); cur = null; return; }
    if (!cur) cur = { text: "", start: a.character_start_times_seconds[k], end: 0 };
    cur.text += c;
    cur.end = a.character_end_times_seconds[k];
  });
  if (cur) words.push(cur);
  writeFileSync(join(VO, id + ".words.json"), JSON.stringify(words, null, 1));
  console.log(id, words.map((w) => `${w.text}@${w.start.toFixed(2)}-${w.end.toFixed(2)}`).join(" "));
}
