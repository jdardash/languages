// The day's dashboard: onboarding fork on first visit, then the phase banner,
// today's checklist, the two queues (due reviews vs capped new cards), and the
// tutor card once speaking is due. Phases prescribe, they never lock.

import { newCard, isDue } from "./scheduler.js";
import { store, key, getSettings, saveSettings, loadJSON, storageWarning, markNav } from "./app.js";
import { PHASES, newPlan, todayKey, dayNumber, weekNumber, tutorDue, phaseZeroDone, checklist, parkCheck } from "./plan.js";
import { NEW_PER_DAY } from "./deck.js";
import { SYNC_META_KEY, syncNow } from "./sync.js";
import { RATINGS, checkpointDue, record, statementsFor } from "./checkpoint.js";
import { weekKey, reviewDue, lastReview, saveReview, activeLangs } from "./review.js";

const $ = id => document.getElementById(id);
markNav();
storageWarning($("main"));

let lang, data, plan, manifest;
const REVIEW_KEY = key("all", "review");

const ADVANCE_CHECKS = {
  0: "Self-check: can you reliably hear r vs rr, d vs r, n vs n-tilde, and where the stress falls? Above roughly 85% on every contrast in the pairs trainer means the fortnight has done its job.",
  1: "Self-check: is the grammar book finished and the first 1,000 words mostly mature? That is the milestone - then cards flip to production and tutor sessions become non-negotiable.",
  2: "Self-check: can you hold a real conversation on unprepared topics (roughly B2)? Then park this language high: reviews only, one conversation a month.",
};
const CTA = {
  0: { href: "pairs.html", label: "Start minimal pairs" },
  1: { href: "vocab.html", label: "Start core deck" },
  2: { href: "vocab.html", label: "Start core deck" },
  3: { href: "vocab.html", label: "Do reviews" },
};

async function init() {
  try {
    const settings = getSettings();
    manifest = await loadJSON("data/manifest.json");
    for (const l of manifest.languages) {
      const opt = document.createElement("option");
      opt.value = l.id;
      opt.textContent = l.label;
      if (l.id === settings.language) opt.selected = true;
      $("langSel").append(opt);
    }
    $("limit").value = settings.drillLimit;
    $("showRoman").checked = settings.showRoman;
    const entry = manifest.languages.find(l => l.id === settings.language) ?? manifest.languages[0];
    data = await loadJSON(entry.data);
    lang = data.language;
    plan = store.get(key(lang, "plan"), null);
    plan ? renderDashboard() : renderSetup();
    autoSync();
  } catch (err) {
    $("heading").textContent = `Could not load data: ${err.message}`;
  }
}

// Silent pull-merge-push after render, so phone-then-laptop needs no button.
// Reloading only when the merge pulled changes cannot loop: the second pass
// merges an already-synced state and `changed` comes back false.
async function autoSync() {
  if (!store.get(SYNC_META_KEY, {}).token) return;
  try {
    const result = await syncNow(store, localStorage, Date.now());
    if (result.ok && result.changed) { location.reload(); return; }
    $("syncLine").textContent = "Synced.";
  } catch (err) {
    $("syncLine").textContent = `Sync failed: ${err.message}`;
  }
  $("syncLine").hidden = false;
}

function renderSetup() {
  $("setup").hidden = false;
  $("dash").hidden = true;
}

function startPlan(phase) {
  plan = newPlan(todayKey(Date.now()), phase);
  store.set(key(lang, "plan"), plan);
  renderDashboard();
}
$("setupZero").addEventListener("click", () => startPlan(0));
$("setupSome").addEventListener("click", () => startPlan(1));

async function renderDashboard() {
  const now = Date.now();
  $("setup").hidden = true;
  $("dash").hidden = false;

  const ph = PHASES[plan.phase];
  $("phaseLine").textContent =
    `${data.label}${data.target ? `, goal ${data.target}` : ""} - phase ${plan.phase} of 3 - day ${dayNumber(plan.startDate, now)}, week ${weekNumber(plan.startDate, now)}`;
  $("phaseName").textContent = ph.name;
  $("phaseDesc").textContent = ph.desc;

  // A language with its own sound system brings its own phase-0 self-check,
  // and its target level sets the phase-2 one.
  const check = (plan.phase === 0 && data.soundCheck) || (plan.phase === 2 && parkCheck(data.target)) ||
    ADVANCE_CHECKS[plan.phase];
  $("advanceCard").hidden = !check || (plan.phase === 0 && !phaseZeroDone(plan, now));
  if (check) $("advanceCheck").textContent = check;

  renderWeek(now);
  renderAlsoActive(now);
  renderCheckin(now);
  renderChecklist(now);
  await renderQueues(now);
  renderTutor(now);

  const cta = data.cta?.[plan.phase] ?? CTA[plan.phase];
  $("ctaLink").href = cta.href;
  $("ctaBtn").textContent = cta.label;
  if (new Date(now).getHours() < 17) $("nudge").hidden = false;
}

// The can-do checklist: rendered into either the advance form or the monthly
// check-in card. Ratings default to "Can't yet" so an unconsidered statement
// reads as an honest zero, not a flattering blank.
function checkpointForm(listEl, phase) {
  listEl.textContent = "";
  for (const s of statementsFor(phase, data.statements)) {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = s.text;
    const ratings = document.createElement("span");
    ratings.className = "ratings";
    RATINGS.forEach((label, i) => {
      const lab = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `${listEl.id}-${s.id}`;
      radio.value = String(i);
      radio.checked = i === 0;
      lab.append(radio, ` ${label}`);
      ratings.append(lab);
    });
    li.append(text, ratings);
    listEl.append(li);
  }
}

function readRatings(listEl, phase) {
  const ratings = {};
  for (const s of statementsFor(phase, data.statements)) {
    const picked = listEl.querySelector(`input[name="${listEl.id}-${s.id}"]:checked`);
    ratings[s.id] = picked ? Number(picked.value) : 0;
  }
  return ratings;
}

function saveCheckpoint(kind, phase, ratings) {
  const history = store.get(key(lang, "checkpoints"), []);
  store.set(key(lang, "checkpoints"),
    record(history, { ts: Date.now(), phase, kind, ratings }));
}

function renderCheckin(now) {
  const history = store.get(key(lang, "checkpoints"), []);
  const due = checkpointDue(plan, history, now);
  $("checkinCard").hidden = !due;
  if (due) checkpointForm($("checkinStmts"), plan.phase);
}

$("checkinBtn").addEventListener("click", () => {
  saveCheckpoint("monthly", plan.phase, readRatings($("checkinStmts"), plan.phase));
  $("checkinCard").hidden = true;
});

$("advanceBtn").addEventListener("click", () => {
  checkpointForm($("advanceStmts"), plan.phase);
  $("advanceForm").hidden = false;
  $("advanceBtn").hidden = true;
});

$("advanceCancel").addEventListener("click", () => {
  $("advanceForm").hidden = true;
  $("advanceBtn").hidden = false;
});

$("advanceConfirm").addEventListener("click", () => {
  saveCheckpoint("advance", plan.phase, readRatings($("advanceStmts"), plan.phase));
  plan = { ...plan, phase: Math.min(3, plan.phase + 1), phaseStarted: todayKey(Date.now()) };
  store.set(key(lang, "plan"), plan);
  $("advanceForm").hidden = true;
  $("advanceBtn").hidden = false;
  renderDashboard();
});

function renderChecklist(now) {
  const day = todayKey(now);
  const daylog = store.get(key(lang, "daylog"), {});
  const done = daylog[day] ?? {};
  $("checklist").textContent = "";
  for (const item of checklist(plan, data.checklists)) {
    const label = item.id === "grammar" && data.book
      ? `${item.label} (${data.book.title})` : item.label;
    const li = document.createElement("li");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = Boolean(done[item.id]);
    box.addEventListener("change", () => {
      const log = store.get(key(lang, "daylog"), {});
      log[day] = { ...(log[day] ?? {}), [item.id]: box.checked };
      store.set(key(lang, "daylog"), log);
    });
    const a = document.createElement("a");
    a.href = item.href;
    a.textContent = label;
    li.append(box, a);
    $("checklist").append(li);
  }
}

async function renderQueues(now) {
  const schedule = store.get(key(lang, "schedule"), {});
  const islandsDue = data.sentences.filter(s => isDue(schedule[s.id] ?? newCard(), now)).length;
  let totalDue = islandsDue;
  let vocabLine = "";
  try {
    const deck = await loadJSON(`data/vocab-${lang}.json`);
    const vSchedule = store.get(key(lang, "vocab-schedule"), {});
    const due = deck.words.filter(w => vSchedule[w.id] && isDue(vSchedule[w.id], now)).length;
    totalDue += due;
    const unseen = deck.words.filter(w => !vSchedule[w.id]).length;
    const intro = store.get(key(lang, "vocab-intro"), { day: "", count: 0 });
    const introToday = intro.day === todayKey(now) ? intro.count : 0;
    const newAvail = Math.min(unseen, Math.max(0, NEW_PER_DAY - introToday));
    vocabLine = ` Core deck: ${due} reviews due, ${newAvail} new words available today (cap ${NEW_PER_DAY}).`;
  } catch { /* deck not shipped for this language yet */ }
  $("queueLine").textContent = `Islands: ${islandsDue} due.${vocabLine}`;
  $("dueCount").textContent = String(totalDue);
  $("dueCount").hidden = false;
}

function renderTutor(now) {
  if (!tutorDue(plan, now)) { $("tutorCard").hidden = true; return; }
  $("tutorCard").hidden = false;
  $("tutorWhy").textContent = plan.phase >= 3
    ? "Maintenance: one conversation a month keeps speech-rate fluency, the only thing that decays at this level."
    : "Week 6 or later: start speaking, badly, on purpose. Two sessions a week. The instruction below turns a tutor into the d = 0.83 engine - copy it into your first message.";
  const tutorRes = (data.resources ?? []).find(r => r.kind === "tutor");
  $("tutorLink").href = tutorRes ? tutorRes.url : "https://www.italki.com/";
  const sessions = store.get(key(lang, "tutorlog"), []);
  $("tutorCount").textContent = sessions.length
    ? `${sessions.length} sessions logged - last on ${todayKey(sessions.at(-1).ts)}.`
    : "No sessions logged yet.";
  const log = store.get(key(lang, "log"), []);
  const misses = new Map();
  for (const e of log) if (e.grade === "miss") misses.set(e.id, (misses.get(e.id) ?? 0) + 1);
  const worst = [...misses.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id]) => data.sentences.find(s => s.id === id)).filter(Boolean);
  $("prepWrap").hidden = worst.length === 0;
  $("prepList").textContent = "";
  for (const s of worst) {
    const li = document.createElement("li");
    li.textContent = `${s.en} - ${s.target}`;
    $("prepList").append(li);
  }
}

$("copyInstruction").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("instruction").textContent.trim());
    $("copyInstruction").textContent = "Copied";
  } catch { $("copyInstruction").textContent = "Select and copy manually"; }
});

$("logSession").addEventListener("click", () => {
  const sessions = store.get(key(lang, "tutorlog"), []);
  sessions.push({ ts: Date.now() });
  store.set(key(lang, "tutorlog"), sessions);
  renderTutor(Date.now());
});

// Weekly review across every language with a plan. Due until this ISO week
// has an entry; once saved, this language's goal stays on the phase card.
function renderWeek(now) {
  const reviews = store.get(REVIEW_KEY, {});
  const thisWeek = reviews[weekKey(now)];
  const goal = thisWeek?.goals?.[lang];
  $("weekGoal").hidden = !thisWeek;
  $("weekGoal").textContent = thisWeek?.holiday ? "This week: a declared holiday. Enjoy it."
    : goal ? `This week's goal: ${goal}` : "No goal set for this language this week.";
  $("reviewCard").hidden = !reviewDue(reviews, now);
  if ($("reviewCard").hidden) return;
  const label = id => manifest.languages.find(l => l.id === id)?.label ?? id;
  const lastGoals = Object.entries(lastReview(reviews, now)?.goals ?? {});
  $("lastGoals").hidden = lastGoals.length === 0;
  $("lastGoalList").textContent = "";
  for (const [id, text] of lastGoals) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = `${label(id)}: ${text}`;
    const ratings = document.createElement("span");
    ratings.className = "ratings";
    for (const r of ["done", "partly", "no"]) {
      const lab = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `last-${id}`;
      radio.value = r;
      lab.append(radio, ` ${r}`);
      ratings.append(lab);
    }
    li.append(span, ratings);
    $("lastGoalList").append(li);
  }
  $("goalList").textContent = "";
  for (const id of activeLangs(manifest.languages, l => store.get(key(l, "plan"), null))) {
    const li = document.createElement("li");
    const lab = document.createElement("label");
    lab.className = "stack";
    const input = document.createElement("input");
    input.dataset.lang = id;
    input.placeholder = "e.g. 5 course lessons and 2 voice notes";
    input.style.cssText = "font:inherit; padding:.3rem .5rem";
    lab.append(`${label(id)}, this week`, input);
    li.append(lab);
    $("goalList").append(li);
  }
}

function saveWeek(holiday) {
  const goals = {};
  for (const input of $("goalList").querySelectorAll("input")) goals[input.dataset.lang] = input.value;
  const results = {};
  for (const radio of $("lastGoalList").querySelectorAll("input:checked")) {
    results[radio.name.slice("last-".length)] = radio.value;
  }
  store.set(REVIEW_KEY, saveReview(store.get(REVIEW_KEY, {}), Date.now(),
    { goals, results, worked: $("worked").value, holiday }));
  renderWeek(Date.now());
}
$("saveReview").addEventListener("click", () => saveWeek(false));
$("holidayWeek").addEventListener("click", () => saveWeek(true));

// Other languages with a plan, with what is due there. Switching is a page
// reload between sessions, never a mix inside one.
function renderAlsoActive(now) {
  const others = manifest.languages.filter(l => l.id !== lang && store.get(key(l.id, "plan"), null));
  const line = $("alsoActive");
  line.hidden = others.length === 0;
  line.textContent = others.length ? "Also running: " : "";
  for (const l of others) {
    const due = ["schedule", "vocab-schedule"].reduce((n, kind) =>
      n + Object.values(store.get(key(l.id, kind), {})).filter(c => isDue(c, now)).length, 0);
    const b = document.createElement("button");
    b.className = "small";
    b.textContent = `${l.label}: ${due} due`;
    b.addEventListener("click", () => { saveSettings({ language: l.id }); location.reload(); });
    line.append(b, " ");
  }
}

$("showRoman").addEventListener("change", e => saveSettings({ showRoman: e.target.checked }));

$("langSel").addEventListener("change", e => {
  saveSettings({ language: e.target.value });
  location.reload();
});
$("limit").addEventListener("change", e => {
  const v = Math.max(5, Math.min(100, Number(e.target.value) || 25));
  e.target.value = v;
  saveSettings({ drillLimit: v });
});

init();
