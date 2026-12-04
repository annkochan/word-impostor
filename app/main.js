// main.js - WORD IMPOSTOR game logic.
// One letter in every case is lying. Phase 1: tap the liar.
// Phase 2: tap the remaining tiles in order to spell the word.
// Three strikes in a case and it goes cold; the answer is revealed.

import { CASES } from "./data.js";

const $ = (id) => document.getElementById(id);
const screens = { start: $("screen-start"), game: $("screen-game"), end: $("screen-end") };

function show(name) {
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickDeck() {
  const byLen = (n) => shuffle(CASES.filter((c) => c.word.length === n));
  return [...byLen(4).slice(0, 3), ...byLen(5).slice(0, 4), ...byLen(6).slice(0, 3)];
}

// ---------- state ----------
let deck = [];
let idx = 0;           // current case index
let score = 0;
let streak = 0;
let phase = 1;         // 1 = find the liar, 2 = spell the word
let strikes = 0;
let hintUsed = false;
let tiles = [];        // {id, ch, isLiar, used}
let filled = [];       // tile ids in the answer slots, in order
let results = [];      // {word, clue, solved, points}

const feedback = $("feedback");

function setFeedback(text, kind = "info") {
  feedback.textContent = text;
  feedback.className = `feedback ${kind}`;
}

function renderHud() {
  $("hud-case").textContent = `${Math.min(idx + 1, 10)} / 10`;
  $("hud-score").textContent = String(score);
  $("hud-streak").textContent = String(streak);
  [...$("hud-strikes").children].forEach((dot, i) => dot.classList.toggle("hit", i < strikes));
}

// ---------- case setup ----------
function startCase() {
  const c = deck[idx];
  phase = 1; strikes = 0; hintUsed = false; filled = [];

  const letters = shuffle([...c.word.split(""), c.liar]);
  // Never deal the tiles already spelling (word + liar) in a straight line.
  if (letters.join("") === c.word + c.liar || letters.join("") === c.liar + c.word) {
    [letters[0], letters[1]] = [letters[1], letters[0]];
  }
  tiles = letters.map((ch, i) => ({ id: i, ch, isLiar: ch === c.liar && !c.word.includes(ch), used: false }));
  // The liar letter never appears in the word, so exactly one tile is the liar.
  tiles.forEach((t) => { t.isLiar = t.ch === c.liar; });

  $("clue-text").textContent = c.clue;
  $("phase-line").innerHTML = `<span class="step-no">Step 1</span> — Tap the lying letter.`;
  $("answer-zone").hidden = true;
  $("hint-line").hidden = true;
  $("btn-hint").disabled = false;
  $("btn-hint").hidden = false;
  $("btn-clear").hidden = true;
  $("btn-submit").hidden = true;
  $("btn-next").hidden = true;
  setFeedback("", "info");
  renderTiles();
  renderHud();
}

function renderTiles() {
  const wrap = $("tiles");
  wrap.innerHTML = "";
  tiles.forEach((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tile";
    b.textContent = t.ch;
    b.style.setProperty("--rot", `${((i * 37) % 9) - 4}deg`);
    b.style.setProperty("--i", i);
    b.disabled = t.used || phase === 0;
    if (t.used && !t.isLiar) b.classList.add("used");
    if (t.isLiar && phase !== 1) {
      b.classList.add("liar-caught");
      const s = document.createElement("span");
      s.className = "stamp stamp-mini";
      s.textContent = "LIAR";
      b.appendChild(s);
    }
    b.setAttribute("aria-label", `Letter ${t.ch}`);
    b.addEventListener("click", () => onTile(t, b));
    wrap.appendChild(b);
  });
}

function renderSlots() {
  const c = deck[idx];
  const wrap = $("slots");
  wrap.innerHTML = "";
  for (let i = 0; i < c.word.length; i++) {
    const s = document.createElement("button");
    s.type = "button";
    s.className = "slot" + (filled[i] != null ? " filled" : "");
    s.textContent = filled[i] != null ? tiles[filled[i]].ch : "";
    s.disabled = filled[i] == null;
    s.setAttribute("aria-label", filled[i] != null ? `Remove letter ${s.textContent}` : "Empty slot");
    s.addEventListener("click", () => {
      if (filled[i] == null) return;
      const removed = filled.splice(i, 1)[0];
      // Rebuild: tiles after the removed one stay in order.
      tiles[removed].used = false;
      renderTiles(); renderSlots();
    });
    wrap.appendChild(s);
  }
  $("btn-submit").disabled = filled.length !== c.word.length;
}

// ---------- play ----------
function onTile(t, el) {
  if (phase === 1) {
    if (t.isLiar) {
      phase = 2;
      t.used = true;
      renderTiles();
      $("phase-line").innerHTML = `<span class="step-no">Step 2</span> — Spell the word.`;
      $("answer-zone").hidden = false;
      $("btn-clear").hidden = false;
      $("btn-submit").hidden = false;
      setFeedback(`Caught it — ${t.ch} was lying.`, "good");
      renderSlots();
    } else {
      el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
      addStrike(`${t.ch} is innocent.`);
    }
  } else if (phase === 2) {
    if (t.isLiar || t.used) return;
    if (filled.length >= deck[idx].word.length) return;
    t.used = true;
    filled.push(t.id);
    renderTiles(); renderSlots();
  }
}

function addStrike(msg) {
  strikes++;
  renderHud();
  if (strikes >= 3) {
    failCase();
  } else {
    setFeedback(`${msg} ${3 - strikes} strike${3 - strikes === 1 ? "" : "s"} left.`, "bad");
  }
}

function failCase() {
  const c = deck[idx];
  phase = 0;
  streak = 0;
  results.push({ word: c.word, clue: c.clue, solved: false, points: 0 });
  renderTiles();
  $("answer-zone").hidden = true;
  $("btn-clear").hidden = true;
  $("btn-submit").hidden = true;
  $("btn-hint").hidden = true;
  setFeedback(`Case cold. Liar: ${c.liar} · Word: ${c.word}`, "bad");
  showNext();
  renderHud();
}

function solveCase() {
  const c = deck[idx];
  phase = 0;
  streak++;
  const points = Math.max(10, 100 - strikes * 20) + Math.min(50, (streak - 1) * 10);
  score += points;
  results.push({ word: c.word, clue: c.clue, solved: true, points });
  renderTiles();
  $("btn-clear").hidden = true;
  $("btn-submit").hidden = true;
  $("btn-hint").hidden = true;
  setFeedback(`${c.word} — case solved! +${points} points${streak > 1 ? ` · streak ×${streak}` : ""}.`, "good");
  showNext();
  renderHud();
}

function showNext() {
  const b = $("btn-next");
  b.hidden = false;
  b.textContent = idx === deck.length - 1 ? "See the final report →" : "Next case →";
  b.focus();
}

// ---------- controls ----------
$("btn-start").addEventListener("click", () => {
  deck = pickDeck();
  idx = 0; score = 0; streak = 0; results = [];
  show("game");
  startCase();
});

$("btn-next").addEventListener("click", () => {
  idx++;
  if (idx >= deck.length) endGame();
  else startCase();
});

$("btn-clear").addEventListener("click", () => {
  filled.forEach((id) => { tiles[id].used = false; });
  filled = [];
  renderTiles(); renderSlots();
});

$("btn-submit").addEventListener("click", () => {
  const c = deck[idx];
  const guess = filled.map((id) => tiles[id].ch).join("");
  if (guess === c.word) {
    solveCase();
  } else {
    filled.forEach((id) => { tiles[id].used = false; });
    filled = [];
    renderTiles(); renderSlots();
    addStrike(`“${guess}” — not the word.`);
  }
});

$("btn-hint").addEventListener("click", () => {
  if (hintUsed) return;
  hintUsed = true;
  score = Math.max(0, score - 30);
  $("btn-hint").disabled = true;
  const line = $("hint-line");
  line.hidden = false;
  line.textContent = `From the case notes: the word starts with “${deck[idx].word[0]}” and ends with “${deck[idx].word.at(-1)}”. (−30 points)`;
  renderHud();
});

$("btn-again").addEventListener("click", () => {
  deck = pickDeck();
  idx = 0; score = 0; streak = 0; results = [];
  show("game");
  startCase();
});

document.addEventListener("keydown", (e) => {
  if (screens.game.hidden || phase !== 2) return;
  if (e.key === "Backspace") {
    const last = filled.pop();
    if (last != null) { tiles[last].used = false; renderTiles(); renderSlots(); }
  } else if (e.key === "Enter") {
    if (filled.length === deck[idx].word.length) $("btn-submit").click();
  } else if (/^[a-zA-Z]$/.test(e.key)) {
    const t = tiles.find((x) => !x.used && !x.isLiar && x.ch === e.key.toUpperCase());
    if (t) { t.used = true; filled.push(t.id); renderTiles(); renderSlots(); }
  }
});

// ---------- end ----------
function endGame() {
  show("end");
  const solved = results.filter((r) => r.solved).length;
  const grades = [
    [9, "Chief Inspector", "CASE CLOSED"],
    [7, "Detective First Class", "CASE CLOSED"],
    [5, "Sergeant of Letters", "CASE CLOSED"],
    [3, "Constable", "CASE REOPENED"],
    [0, "Rookie on Day One", "CASE REOPENED"],
  ];
  const [, title, stamp] = grades.find(([min]) => solved >= min);
  $("grade-stamp").textContent = stamp;
  $("grade-stamp").style.color = solved >= 5 ? "var(--teal)" : "var(--red)";
  $("grade-stamp").style.borderColor = solved >= 5 ? "var(--teal)" : "var(--red)";
  $("end-title").textContent = title;
  $("end-score").textContent = String(score);
  $("end-solved").textContent = `${solved} / ${results.length}`;

  const review = $("review");
  review.innerHTML = "";
  results.forEach((r, i) => {
    const row = document.createElement("div");
    row.className = "review-row";
    const w = document.createElement("span"); w.className = "w"; w.textContent = `${i + 1}. ${r.word}`;
    const clue = document.createElement("span"); clue.className = "clue"; clue.textContent = r.clue;
    const tag = document.createElement("span");
    tag.className = `tag ${r.solved ? "ok" : "missed"}`;
    tag.textContent = r.solved ? `SOLVED +${r.points}` : "WENT COLD";
    row.append(w, clue, tag);
    review.appendChild(row);
  });

  if (solved >= 5) {
    const sheet = $("sheet");
    const colors = ["#b3372a", "#e0a526", "#177263", "#20242e"];
    for (let i = 0; i < 26; i++) {
      const bit = document.createElement("span");
      bit.className = "confetti";
      bit.style.left = `${Math.random() * 96}%`;
      bit.style.background = colors[i % colors.length];
      bit.style.animationDuration = `${1.4 + Math.random() * 1.6}s`;
      bit.style.animationDelay = `${Math.random() * 0.5}s`;
      sheet.appendChild(bit);
      setTimeout(() => bit.remove(), 3800);
    }
  }
}

show("start");
