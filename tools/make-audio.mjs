/**
 * Regenerate /assets/audio clips (Indonesian TTS, mp3).
 *
 * Talks to an OpenAI-compatible /v1/audio/speech endpoint:
 *   TTS_URL  default http://localhost:20128/v1/audio/speech
 *   TTS_KEY  bearer token (required, never committed)
 *   TTS_MODEL default google-tts/id
 *
 * Usage: $env:TTS_KEY="..."; node tools/make-audio.mjs [--force]
 * Clips are optional: game.js falls back to Web Speech (id-ID) when a clip is missing.
 */
import { writeFile, mkdir, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const URL_ = process.env.TTS_URL || "http://localhost:20128/v1/audio/speech";
const KEY = process.env.TTS_KEY;
const MODEL = process.env.TTS_MODEL || "google-tts/id";
if (!KEY) throw new Error("TTS_KEY belum diisi (bearer token endpoint TTS)");

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "audio");

const PLANETS = [
  ["matahari", "Matahari", "Bintang pusat tata surya"],
  ["merkurius", "Merkurius", "Planet paling dekat Matahari"],
  ["venus", "Venus", "Terpanas, diselimuti awan tebal"],
  ["bumi", "Bumi", "Rumah kita, biru dan basah"],
  ["mars", "Mars", "Planet merah berdebu"],
  ["jupiter", "Jupiter", "Terbesar, punya bintik raksasa"],
  ["saturnus", "Saturnus", "Cincin indah dari bongkahan es"],
  ["uranus", "Uranus", "Biru muda, berputar miring"],
  ["neptunus", "Neptunus", "Biru tua, angin paling kencang"],
];

const TRAITS = [
  "Planet mana yang punya cincin?",
  "Planet mana yang warnanya merah?",
  "Planet mana yang paling besar?",
  "Planet mana yang paling dekat Matahari?",
  "Planet mana tempat kita tinggal?",
  "Planet mana yang paling panas?",
  "Planet mana yang berputar miring?",
  "Planet mana yang anginnya paling kencang?",
];

const CLIPS = {
  welcome: "Halo! Aku Astro. Ayo kenalan dengan planet!",
  retry: "Belum tepat. Coba lagi ya.",
  good1: "Hebat! Kamu pintar sekali.",
  good2: "Wah, benar! Bintang untukmu.",
  good3: "Keren! Lanjut lagi ya.",
  "q-find": "Dengarkan Astro, lalu pilih planet yang benar.",
  "q-order": "Geser planet ke kotak. Mulai dari yang paling dekat Matahari.",
};
for (const [id, name, fact] of PLANETS) {
  CLIPS[`p-${id}`] = name;
  CLIPS[`f-${id}`] = `${name}. ${fact}.`;
}
TRAITS.forEach((text, i) => { CLIPS[`t-${i + 1}`] = text; });

await mkdir(OUT, { recursive: true });
const force = process.argv.includes("--force");
// --child: naikkan pitch 1.22x tanpa mengubah tempo, supaya terdengar seperti anak.
const child = process.argv.includes("--child");
const { spawnSync } = await import("node:child_process");
const keys = Object.keys(CLIPS);

for (const key of keys) {
  const file = join(OUT, `${key}.mp3`);
  if (!force && existsSync(file)) {
    console.log(`${key}.mp3 sudah ada, dilewati`);
    continue;
  }
  const res = await fetch(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ model: MODEL, input: CLIPS[key], voice: "id-ID-Standard-A" }),
  });
  const body = Buffer.from(await res.arrayBuffer());
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status} ${body.toString().slice(0, 200)}`);
  if (body.length < 2048) throw new Error(`${key}: audio terlalu kecil (${body.length} bytes)`);
  await writeFile(file, body);
  console.log(`${key}.mp3`, body.length, "bytes");
  if (child) {
    const shifted = `${file}.child.mp3`;
    const ff = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-af", "asetrate=24000*1.22,aresample=24000,atempo=0.8197", "-ac", "1", "-b:a", "96k", shifted], { encoding: "utf8" });
    if (ff.status !== 0) throw new Error(`${key}: ffmpeg gagal, ${ff.stderr || ff.error}`);
    await rename(shifted, file);
  }
  await new Promise((r) => setTimeout(r, 250));
}
console.log(`done — ${keys.length} clips dari ${MODEL}`);
