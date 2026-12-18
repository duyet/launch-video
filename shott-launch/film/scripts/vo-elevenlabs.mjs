// Generates every voice line with ElevenLabs (VO.md "The voice") and writes assets/vo/<id>.mp3 plus
// <id>.words.json in the word shape scripts/audio.mjs reads. The key is read from ~/.config/elevenlabs/key and never printed.
// Usage: node scripts/vo-elevenlabs.mjs [voiceName=Matilda]   then rerun scripts/audio.mjs.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VO = join(root, "assets/vo");
// 192 kbps needs the Creator tier; this account is Starter, so 128 kbps.
const KEY = readFileSync(join(homedir(), ".config/elevenlabs/key"), "utf8").trim();
const VOICE = process.argv[2] ?? "Matilda";
const MODEL = "eleven_multilingual_v2";
const SETTINGS = { stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true, speed: 1.0 };

// Spoken text. "Shott" is said "shot", so the voice gets "Shot"; audio.mjs takes either spelling for the anchor.
const MASTER = ["m01", "m02", "m03", "m04", "m05", "m06", "m07", "m08", "m09", "m10", "m11", "m12", "m13", "m14"];
const VERTICAL = ["m01", "m02", "v03", "v04", "v05", "m10", "m11", "m12", "m13", "m14"];
const TEXT = { m01: "Before you send that screenshot,", m02: "Shot has already hidden the card number.", m03: "The API key in your terminal, too.", m04: "This is Shot.", m05: "A name you'd rather not show? Drag over it.", m06: "Blur, pixelate, or black it out.", m07: "Found a bug? Point at it,", m08: "and crop out everything else.", m09: "Posting it? Share, then Edit in Shot.", m10: "Pick a backdrop.", m11: "Then… Copy.", m12: "It's on your clipboard, ready to paste.", m13: "Your images never leave your iPhone.", m14: "Shot.", v03: "Drag over a name to blur it.", v04: "Point at what matters.", v05: "Crop the rest." };
const STABILITY = { m05: 0.4, m07: 0.4, m09: 0.4 }; // the three questions

const api = async (path, body) => {
  const r = await fetch("https://api.elevenlabs.io" + path, { method: body ? "POST" : "GET", headers: { "xi-api-key": KEY, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json();
};

const voices = (await api("/v1/voices")).voices;
const voice = voices.find((v) => v.name.toLowerCase().startsWith(VOICE.toLowerCase()));
if (!voice) throw new Error(`no voice named ${VOICE}; have ${voices.map((v) => v.name).join(", ")}`);
console.log(`voice ${voice.name} ${voice.voice_id}, model ${MODEL}`);

// Keep the MiniMax stand-in once, so the old voice can come back.
const keep = join(VO, "minimax");
if (!existsSync(keep)) {
  mkdirSync(keep);
  for (const id of Object.keys(TEXT)) for (const ext of [".mp3", ".words.json"]) if (existsSync(join(VO, id + ext))) renameSync(join(VO, id + ext), join(keep, id + ext));
}

const neighbours = (id) => { const order = MASTER.includes(id) ? MASTER : VERTICAL; const i = order.indexOf(id); return { previous_text: TEXT[order[i - 1]], next_text: TEXT[order[i + 1]] }; };
let chars = 0;
for (const id of Object.keys(TEXT)) {
  const res = await api(`/v1/text-to-speech/${voice.voice_id}/with-timestamps?output_format=mp3_44100_128`, {
    text: TEXT[id], model_id: MODEL, voice_settings: { ...SETTINGS, stability: STABILITY[id] ?? SETTINGS.stability }, ...neighbours(id),
  });
  writeFileSync(join(VO, id + ".mp3"), Buffer.from(res.audio_base64, "base64"));
  // Character alignment -> one entry per word, a " " entry between words, times in ms.
  const a = res.alignment;
  const entries = [];
  let cur = null;
  a.characters.forEach((c, i) => {
    if (/\s/.test(c)) { if (cur) entries.push(cur, { word: " ", time_begin: cur.time_end, time_end: cur.time_end }); cur = null; return; }
    if (!cur) cur = { word: "", time_begin: a.character_start_times_seconds[i] * 1000, time_end: 0 };
    cur.word += c;
    cur.time_end = a.character_end_times_seconds[i] * 1000;
  });
  if (cur) entries.push(cur);
  writeFileSync(join(VO, id + ".words.json"), JSON.stringify([{ timestamped_words: entries }]));
  chars += TEXT[id].length;
  console.log(id, entries.filter((e) => e.word !== " ").map((e) => `${e.word}@${(e.time_begin / 1000).toFixed(2)}`).join(" "));
}
console.log(`${chars} characters`);
