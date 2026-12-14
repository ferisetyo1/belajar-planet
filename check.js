// Runnable check: 8 planets + Sun have complete data, and every audio clip exists.
const assert = require("node:assert");
const { readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");

const root = __dirname;
const src = readFileSync(join(root, "game.js"), "utf8");
const grab = (name) => {
  const match = src.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\n\\];)`));
  assert(match, `${name} tidak ditemukan di game.js`);
  return new Function(`return ${match[1]}`)();
};

const PLANETS = grab("PLANETS");
const sun = PLANETS.filter((p) => p.order === 0);
const planets = PLANETS.filter((p) => p.order > 0);

assert.equal(PLANETS.length, 9, "harus ada 8 planet + Matahari");
assert.equal(planets.length, 8, "harus ada 8 planet");
assert.equal(sun.length, 1, "harus ada tepat 1 Matahari");

const seen = new Set();
for (const p of planets) {
  assert.ok(p.id && p.name, `planet tanpa id/nama: ${JSON.stringify(p)}`);
  assert.match(p.color, /^#[0-9A-F]{6}$/i, `${p.name}: warna harus hex 6 digit`);
  assert.ok(p.emoji, `${p.name}: emoji kosong`);
  assert.ok(Number.isInteger(p.order) && p.order >= 1 && p.order <= 8, `${p.name}: urutan 1-8`);
  assert.ok(Number.isInteger(p.moons) && p.moons >= 0, `${p.name}: jumlah bulan harus angka`);
  assert.ok(!seen.has(p.order), `urutan ${p.order} dobel`);
  seen.add(p.order);
  const words = p.fact.trim().split(/\s+/);
  assert.ok(words.length >= 1 && words.length <= 8, `${p.name}: fakta harus 1-8 kata (${words.length})`);
  assert.ok(p.fact.length <= 60, `${p.name}: fakta terlalu panjang`);
}
for (let order = 1; order <= 8; order++) assert.ok(seen.has(order), `urutan ${order} hilang`);

// Audio: every planet has a name clip + a fact clip, every trait question has one too.
const audio = join(root, "assets", "audio");
const TRAITS = grab("TRAITS");
const keys = ["welcome", "retry", "good1", "good2", "good3", "q-find", "q-order"];
for (const p of PLANETS) keys.push(`p-${p.id}`, `f-${p.id}`);
for (const t of TRAITS) {
  assert.ok(t.key && t.q && t.answer, `pertanyaan ciri tidak lengkap: ${JSON.stringify(t)}`);
  keys.push(t.key);
}
for (const key of keys) {
  const file = join(audio, `${key}.mp3`);
  assert.ok(existsSync(file), `audio hilang: assets/audio/${key}.mp3`);
  assert.ok(readFileSync(file).length > 1024, `audio kosong: assets/audio/${key}.mp3`);
}

// CLIPS in game.js must use the same paths, otherwise the game silently falls back to speech.
assert.ok(src.includes("assets/audio/p-") && src.includes("assets/audio/f-"), "CLIPS tidak memakai clip planet");
assert.ok(src.includes("assets/audio/${t.key}.mp3"), "CLIPS tidak memakai clip pertanyaan");
for (const key of ["welcome", "retry", "good1", "good2", "good3", "q-find", "q-order"]) {
  assert.ok(src.includes(`assets/audio/${key}.mp3"`), `CLIPS tidak memakai ${key}`);
}

console.log(`ok — ${planets.length} planet + Matahari, ${keys.length} klip audio`);
