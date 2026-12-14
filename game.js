/* Kenalan sama Planet — vanilla JS, no build step. */
"use strict";

const PLANETS = [
  { id: "matahari", name: "Matahari", emoji: "☀️", color: "#FFCE3B", fact: "Bintang pusat tata surya", order: 0, moons: 0 },
  { id: "merkurius", name: "Merkurius", emoji: "🪨", color: "#B9AFA4", fact: "Planet paling dekat Matahari", order: 1, moons: 0 },
  { id: "venus", name: "Venus", emoji: "🌕", color: "#EFC07A", fact: "Terpanas, diselimuti awan tebal", order: 2, moons: 0 },
  { id: "bumi", name: "Bumi", emoji: "🌍", color: "#4FA8FF", fact: "Rumah kita, biru dan basah", order: 3, moons: 1 },
  { id: "mars", name: "Mars", emoji: "🔴", color: "#FF6B4A", fact: "Planet merah berdebu", order: 4, moons: 2 },
  { id: "jupiter", name: "Jupiter", emoji: "🟤", color: "#E8A87C", fact: "Terbesar, punya bintik raksasa", order: 5, moons: 95 },
  { id: "saturnus", name: "Saturnus", emoji: "🪐", color: "#F5D08A", fact: "Cincin indah dari bongkahan es", order: 6, moons: 274 },
  { id: "uranus", name: "Uranus", emoji: "🔵", color: "#8FE3E8", fact: "Biru muda, berputar miring", order: 7, moons: 28 },
  { id: "neptunus", name: "Neptunus", emoji: "🌊", color: "#5A6BFF", fact: "Biru tua, angin paling kencang", order: 8, moons: 16 },
];

const PLANETS_ONLY = PLANETS.filter((p) => p.order > 0);

const TRAITS = [
  { key: "t-1", q: "Planet mana yang punya cincin?", answer: "saturnus" },
  { key: "t-2", q: "Planet mana yang warnanya merah?", answer: "mars" },
  { key: "t-3", q: "Planet mana yang paling besar?", answer: "jupiter" },
  { key: "t-4", q: "Planet mana yang paling dekat Matahari?", answer: "merkurius" },
  { key: "t-5", q: "Planet mana tempat kita tinggal?", answer: "bumi" },
  { key: "t-6", q: "Planet mana yang paling panas?", answer: "venus" },
  { key: "t-7", q: "Planet mana yang berputar miring?", answer: "uranus" },
  { key: "t-8", q: "Planet mana yang anginnya paling kencang?", answer: "neptunus" },
];

const CLIPS = {
  welcome: "assets/audio/welcome.mp3",
  retry: "assets/audio/retry.mp3",
  good1: "assets/audio/good1.mp3",
  good2: "assets/audio/good2.mp3",
  good3: "assets/audio/good3.mp3",
  "q-find": "assets/audio/q-find.mp3",
  "q-order": "assets/audio/q-order.mp3",
};
PLANETS.forEach((p) => {
  CLIPS["p-" + p.id] = `assets/audio/p-${p.id}.mp3`;
  CLIPS["f-" + p.id] = `assets/audio/f-${p.id}.mp3`;
});
TRAITS.forEach((t) => {
  CLIPS[t.key] = `assets/audio/${t.key}.mp3`;
});

const STORE_KEY = "kenalan-planet-v1";
const PRAISES = ["good1", "good2", "good3"];
const PRAISE_TEXT = ["Hebat! Kamu pintar sekali.", "Wah, benar! Bintang untukmu.", "Keren! Lanjut lagi ya."];

const $ = (sel) => document.querySelector(sel);
const el = {
  art: $("#planetArt"),
  name: $("#planetName"),
  fact: $("#planetFact"),
  chipOrder: $("#chipOrder"),
  chipMoons: $("#chipMoons"),
  card: $("#planetCard"),
  bubble: $("#bubble"),
  progress: $("#progress"),
  stars: $("#starCounter"),
  starCount: $("#starCount"),
  mascot: $("#mascot"),
  prev: $("#prevPlanet"),
  next: $("#nextPlanet"),
  sheet: $("#sheet"),
  sheetTitle: $("#sheetTitle"),
  sheetPrompt: $("#sheetPrompt"),
  sheetBody: $("#sheetBody"),
  status: $("#status"),
  sheetHint: $("#sheetHint"),
  again: $("#sheetAgain"),
  close: $("#closeSheet"),
};

/* ---------- state ---------- */
const state = { index: 0, stars: 0, known: [] };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    state.stars = Number.isFinite(saved.stars) ? saved.stars : 0;
    state.known = Array.isArray(saved.known) ? saved.known : [];
  } catch {
    /* private mode: keep defaults */
  }
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ stars: state.stars, known: state.known }));
  } catch {
    /* storage full or disabled: progress is best effort */
  }
}

/* ---------- audio ---------- */
const player = new Audio();
player.preload = "none";
let unlocked = false;
let speakingTimer = 0;

function setTalking(on) {
  el.mascot.classList.toggle("is-talking", on);
  if (on) {
    clearTimeout(speakingTimer);
    speakingTimer = window.setTimeout(() => setTalking(false), 12000);
  } else {
    clearTimeout(speakingTimer);
  }
}

function voiceId() {
  const voices = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  return voices.find((v) => /^id/i.test(v.lang)) || null;
}

function speakText(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "id-ID";
  utter.rate = 0.94;
  utter.pitch = 1.08;
  const voice = voiceId();
  if (voice) utter.voice = voice;
  utter.onstart = () => setTalking(true);
  utter.onend = () => setTalking(false);
  utter.onerror = () => setTalking(false);
  speechSynthesis.speak(utter);
}

/* Clip first (swap the wav clips in /assets/audio), Web Speech as fallback. */
function say(key, text) {
  if (!unlocked) return;
  player.onended = null;
  player.onerror = null;
  player.pause();
  setTalking(true);
  if (key && CLIPS[key]) {
    player.onended = () => setTalking(false);
    player.onerror = () => speakText(text);
    player.src = CLIPS[key];
    player.currentTime = 0;
    player.play().catch(() => speakText(text));
    return;
  }
  speakText(text);
}

function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  say("welcome", "Halo! Aku Astro. Ayo kenalan dengan planet!");
}

document.addEventListener("pointerdown", unlockAudio, { once: true });
document.addEventListener("keydown", unlockAudio, { once: true });

/* ---------- explore ---------- */
function planetAt(i) {
  return PLANETS[(i + PLANETS.length) % PLANETS.length];
}

function moonsLabel(p) {
  if (p.order === 0) return "8 planet";
  if (p.moons === 0) return "Tanpa bulan";
  return `${p.moons} bulan`;
}

function render(index, { speak = false } = {}) {
  const p = planetAt(index);
  state.index = (index + PLANETS.length) % PLANETS.length;
  el.art.dataset.planet = p.id;
  el.name.textContent = p.name;
  el.fact.textContent = p.fact;
  el.chipOrder.textContent = p.order === 0 ? "Pusat tata surya" : `Urutan ${p.order} dari 8`;
  el.chipMoons.textContent = moonsLabel(p);
  el.bubble.textContent = `${p.name}. ${p.fact}.`;
  el.card.classList.add("is-swap");
  window.setTimeout(() => el.card.classList.remove("is-swap"), 220);
  renderProgress();
  if (p.order > 0 && speak && !state.known.includes(p.id)) {
    state.known.push(p.id);
    save();
    renderProgress();
  }
  if (speak) say("f-" + p.id, `${p.name}. ${p.fact}.`);
}

function renderProgress() {
  el.starCount.textContent = String(state.stars);
  el.progress.textContent = `Dikenal ${state.known.length} dari 8 planet`;
}

function step(delta) {
  render(state.index + delta, { speak: true });
}

el.prev.addEventListener("click", () => step(-1));
el.next.addEventListener("click", () => step(1));
el.mascot.addEventListener("click", () => {
  const p = planetAt(state.index);
  say("f-" + p.id, `${p.name}. ${p.fact}.`);
});
el.stars.addEventListener("click", () => {
  el.stars.classList.remove("is-bump");
  void el.stars.offsetWidth;
  el.stars.classList.add("is-bump");
  say(null, `Kamu punya ${state.stars} bintang.`);
});

document.addEventListener("keydown", (event) => {
  if (el.sheet.open) return;
  if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
  if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
});

let swipeX = null;
el.card.addEventListener("pointerdown", (event) => { swipeX = event.clientX; });
el.card.addEventListener("pointerup", (event) => {
  if (swipeX === null) return;
  const dx = event.clientX - swipeX;
  swipeX = null;
  if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
});

/* ---------- stars ---------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function flyStar(fromEl) {
  const to = el.stars.getBoundingClientRect();
  const from = fromEl.getBoundingClientRect();
  if (!reduceMotion.matches) {
    const star = document.createElement("span");
    star.className = "fly";
    star.textContent = "★";
    star.style.left = `${from.left + from.width / 2 - 13}px`;
    star.style.top = `${from.top + from.height / 2 - 13}px`;
    document.body.append(star);
    const anim = star.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(0.6)`, opacity: 0.2 },
      ],
      { duration: 720, easing: "cubic-bezier(.3,-0.2,.5,1)" },
    );
    anim.onfinish = () => star.remove();
  }
  el.stars.classList.remove("is-bump");
  void el.stars.offsetWidth;
  el.stars.classList.add("is-bump");
}

function award(optionEl) {
  state.stars += 1;
  save();
  renderProgress();
  flyStar(optionEl || el.stars);
  el.status.textContent = "Benar! Bintang bertambah.";
  const i = Math.floor(Math.random() * PRAISES.length);
  say(PRAISES[i], PRAISE_TEXT[i]);
}

/* ---------- helpers ---------- */
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function planetArt(p, label) {
  const wrap = document.createElement("div");
  wrap.className = "planet";
  wrap.dataset.planet = p.id;
  if (label) wrap.setAttribute("aria-hidden", "true");
  const ring = document.createElement("span");
  ring.className = "planet__ring";
  wrap.append(ring);
  return wrap;
}

function openSheet(title, prompt, hint) {
  el.sheetTitle.textContent = title;
  el.sheetPrompt.textContent = prompt;
  el.sheetHint.textContent = hint || "";
  el.again.hidden = true;
  el.sheetBody.innerHTML = "";
  if (!el.sheet.open) el.sheet.showModal();
  el.close.focus();
}

el.close.addEventListener("click", () => el.sheet.close());
el.sheet.addEventListener("click", (event) => {
  if (event.target === el.sheet) el.sheet.close();
});

/* ---------- game 1: planet mana? ---------- */
function pickOptions(answer, count = 4) {
  const others = shuffle(PLANETS_ONLY.filter((p) => p.id !== answer.id)).slice(0, count - 1);
  return shuffle([answer, ...others]);
}

function optionButton(p, onPick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "option";
  btn.dataset.id = p.id;
  btn.setAttribute("aria-label", p.name);
  btn.append(planetArt(p, true));
  btn.addEventListener("click", () => onPick(btn, p));
  return btn;
}

function startFind() {
  openSheet("Planet mana?", "Dengarkan Astro, lalu pilih planet yang benar.", "Ketuk satu gambar.");
  say("q-find", "Dengarkan Astro, lalu pilih planet yang benar.");
  window.setTimeout(roundFind, 1900);
}

function roundFind() {
  const answer = PLANETS_ONLY[Math.floor(Math.random() * PLANETS_ONLY.length)];
  el.sheetBody.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "options";
  pickOptions(answer).forEach((p) => {
    grid.append(optionButton(p, (btn, picked) => {
      if (picked.id === answer.id) {
        if (btn.dataset.done) return;
        btn.dataset.done = "1";
        btn.classList.add("is-right");
        btn.append(mark("✓", "var(--mint)"));
        award(btn);
        window.setTimeout(roundFind, 1300);
      } else {
        wrong(btn);
      }
    }));
  });
  el.sheetBody.append(grid);
  say("p-" + answer.id, answer.name);
}

function mark(symbol, color) {
  const span = document.createElement("span");
  span.className = "option__mark";
  span.textContent = symbol;
  span.style.color = color || "";
  return span;
}

function wrong(btn) {
  btn.classList.remove("is-wrong");
  void btn.offsetWidth;
  btn.classList.add("is-wrong");
  const old = btn.querySelector(".option__mark");
  if (old) old.remove();
  btn.append(mark("✕", "#ff6b4a"));
  window.setTimeout(() => btn.classList.remove("is-wrong"), 600);
  el.status.textContent = "Belum tepat. Coba lagi.";
  say("retry", "Belum tepat. Coba lagi ya.");
}

/* ---------- game 2: urutkan dari matahari ---------- */
let orderSize = 4;

function startOrder() {
  openSheet("Urutkan dari Matahari", "Geser planet ke kotak, mulai dari yang paling dekat Matahari.", "Mudah: 3 planet.");
  el.sheetHint.innerHTML = "";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "btn btn--ghost";
  toggle.textContent = orderSize === 4 ? "Versi mudah: 3 planet" : "Versi lengkap: 4 planet";
  toggle.addEventListener("click", () => {
    orderSize = orderSize === 4 ? 3 : 4;
    toggle.textContent = orderSize === 4 ? "Versi mudah: 3 planet" : "Versi lengkap: 4 planet";
    roundOrder();
  });
  el.sheetHint.append(toggle);
  roundOrder();
}

let currentRound = [];

function roundOrder() {
  const answer = shuffle(PLANETS_ONLY).slice(0, orderSize).sort((a, b) => a.order - b.order);
  currentRound = answer;
  el.sheetBody.innerHTML = "";

  const slots = document.createElement("div");
  slots.className = "order-slots";
  answer.forEach((_, i) => {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "slot";
    slot.dataset.pos = String(i);
    slot.setAttribute("aria-label", `Kotak ${i + 1}`);
    const num = document.createElement("span");
    num.className = "slot__num";
    num.textContent = String(i + 1);
    slot.append(num);
    slot.addEventListener("click", () => placeSelected(slot));
    slots.append(slot);
  });

  const tray = document.createElement("div");
  tray.className = "tray";
  shuffle(answer).forEach((p) => tray.append(chipFor(p)));

  el.sheetBody.append(slots, tray);
  say("q-order", "Geser planet ke kotak. Mulai dari yang paling dekat Matahari.");
}

function chipFor(p) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  chip.dataset.id = p.id;
  chip.dataset.order = String(p.order);
  chip.setAttribute("aria-label", p.name);
  chip.append(planetArt(p, true));
  const label = document.createElement("span");
  label.textContent = p.name;
  chip.append(label);
  chip.addEventListener("click", () => {
    if (chip.dataset.locked) return;
    const picked = el.sheetBody.querySelector(".chip.is-picked");
    if (picked && picked !== chip) {
      const slot = chip.closest(".slot");
      if (slot) { picked.classList.remove("is-picked"); placeChip(picked, slot); return; }
    }
    chip.classList.toggle("is-picked");
  });
  chip.addEventListener("pointerdown", (event) => startDrag(event, chip));
  return chip;
}

function placeSelected(slot) {
  const picked = el.sheetBody.querySelector(".chip.is-picked");
  if (!picked) return;
  picked.classList.remove("is-picked");
  placeChip(picked, slot);
}

function placeChip(chip, slot) {
  if (slot.classList.contains("is-right")) return;
  const existing = slot.querySelector(".chip");
  const from = chip.parentElement;
  if (existing && existing !== chip) {
    if (from.classList.contains("slot")) from.append(existing);
    else el.sheetBody.querySelector(".tray").append(existing);
  }
  slot.append(chip);
  checkOrder();
}

let drag = null;

function cleanGhosts() {
  document.querySelectorAll(".ghost").forEach((g) => g.remove());
  document.querySelectorAll(".chip.is-dragging").forEach((c) => c.classList.remove("is-dragging"));
}

function startDrag(event, chip) {
  if (chip.dataset.locked) return;
  if (event.button && event.button !== 0) return;
  cleanGhosts();
  drag = { chip, x: event.clientX, y: event.clientY, moved: false, ghost: null };
  window.addEventListener("pointermove", moveDrag);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
}

function moveDrag(event) {
  if (!drag) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 8) return;
  if (!drag.moved) {
    drag.moved = true;
    const ghost = drag.chip.cloneNode(true);
    ghost.classList.add("ghost");
    ghost.setAttribute("aria-hidden", "true");
    document.body.append(ghost);
    drag.ghost = ghost;
    drag.chip.classList.add("is-dragging");
  }
  drag.ghost.style.left = `${event.clientX}px`;
  drag.ghost.style.top = `${event.clientY}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest(".slot");
  el.sheetBody.querySelectorAll(".slot.is-over").forEach((s) => s.classList.remove("is-over"));
  if (slot) slot.classList.add("is-over");
}

function endDrag(event) {
  window.removeEventListener("pointermove", moveDrag);
  window.removeEventListener("pointerup", endDrag);
  window.removeEventListener("pointercancel", endDrag);
  const chip = drag && drag.chip;
  if (!chip) return;
  const moved = drag.moved;
  const ghost = drag.ghost;
  drag = null;
  chip.classList.remove("is-dragging");
  document.querySelectorAll(".slot.is-over").forEach((s) => s.classList.remove("is-over"));
  if (ghost) {
    ghost.remove();
    const target = document.elementFromPoint(event.clientX || 0, event.clientY || 0);
    const slot = target && target.closest ? target.closest(".slot") : null;
    if (slot) placeChip(chip, slot);
    else chip.classList.remove("is-picked");
  } else if (!moved) {
    return;
  }
}

function checkOrder() {
  const slots = [...el.sheetBody.querySelectorAll(".slot")];
  if (!slots.every((s) => s.querySelector(".chip"))) return;
  const right = slots.every((s, i) => s.querySelector(".chip").dataset.order === String(currentRound[i].order));
  if (!right) {
    slots.forEach((s) => {
      s.classList.remove("is-wrong");
      void s.offsetWidth;
      s.classList.add("is-wrong");
      window.setTimeout(() => s.classList.remove("is-wrong"), 600);
    });
    say("retry", "Belum tepat. Coba lagi ya.");
    el.status.textContent = "Belum tepat. Coba lagi.";
    return;
  }
  slots.forEach((s) => {
    s.classList.add("is-right");
    const chip = s.querySelector(".chip");
    chip.dataset.locked = "1";
    chip.setAttribute("aria-label", `${chip.getAttribute("aria-label")}, benar`);
  });
  award(slots[0]);
  window.setTimeout(roundOrder, 1600);
}

/* ---------- game 3: warna & cincin ---------- */
function startTrait() {
  openSheet("Kenali warna & cincin", "Pilih planet yang sesuai dengan pertanyaannya.", "Ketuk satu gambar.");
  roundTrait();
}

function roundTrait() {
  const item = TRAITS[Math.floor(Math.random() * TRAITS.length)];
  const answer = PLANETS.find((p) => p.id === item.answer);
  el.sheetPrompt.textContent = item.q;
  el.sheetBody.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "options";
  pickOptions(answer).forEach((p) => {
    grid.append(optionButton(p, (btn, picked) => {
      if (picked.id === answer.id) {
        if (btn.dataset.done) return;
        btn.dataset.done = "1";
        btn.classList.add("is-right");
        btn.append(mark("✓", "var(--mint)"));
        award(btn);
        window.setTimeout(roundTrait, 1400);
      } else {
        wrong(btn);
      }
    }));
  });
  el.sheetBody.append(grid);
  say(item.key, item.q);
}

/* ---------- wiring ---------- */
document.querySelectorAll("[data-game]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const game = btn.dataset.game;
    if (game === "find") startFind();
    if (game === "order") startOrder();
    if (game === "trait") startTrait();
  });
});

el.sheet.addEventListener("close", () => {
  el.again.hidden = true;
  cleanGhosts();
  drag = null;
  player.pause();
  if (window.speechSynthesis) speechSynthesis.cancel();
  setTalking(false);
  render(state.index);
});

if ("speechSynthesis" in window) {
  speechSynthesis.addEventListener?.("voiceschanged", () => voiceId());
}

load();
render(3);
