// Family page: the next visit's topic with phrases to rehearse and questions to
// ask, the language rule to agree with grandparents, a log of visits, calls and
// voice notes (minutes in the language count toward hours banked), and phrases
// a grandparent said, saved as drill cards. Logic lives in familylib.js.

import { store, key, getSettings, loadJSON, playAudio, storageWarning, markNav, appendRoman } from "./app.js";
import { topicsWithStatus, nextTopic, logContact, familyCard, minutesTotal } from "./familylib.js";
import { todayKey } from "./plan.js";

const $ = id => document.getElementById(id);
markNav();
storageWarning($("main"));

let lang, data, topics = [];
const visitlog = () => store.get(key(lang, "visitlog"), []);
const usercards = () => store.get(key(lang, "usercards"), []);

async function init() {
  try {
    const settings = getSettings();
    const manifest = await loadJSON("data/manifest.json");
    const entry = manifest.languages.find(l => l.id === settings.language) ?? manifest.languages[0];
    data = await loadJSON(entry.data);
    lang = data.language;
    topics = data.topics ?? [];
    $("heading").textContent = `Family - ${data.label}`;
    $("phraseTarget").lang = data.bcp47;
    $("rule").textContent =
      `When it is just us, please talk to me in ${data.label}, and keep going even when I answer in English. ` +
      "Slow down, point at things, say it again. Don't translate for me unless I ask. " +
      "I will make a lot of mistakes for a long time; let them go, and tell me the word I was missing.";
    $("noTopics").hidden = topics.length > 0;
    $("visitCard").hidden = topics.length === 0;
    fillTopicSelects();
    renderTopic();
    renderContacts();
    renderPhrases();
  } catch (err) { $("heading").textContent = `Could not load data: ${err.message}`; }
}

function fillTopicSelects() {
  const next = nextTopic(topics, visitlog());
  $("topicSel").textContent = "";
  $("logTopic").textContent = "";
  $("logTopic").append(new Option("(none)", ""));
  for (const t of topics) {
    $("topicSel").append(new Option(t.title, t.id, false, t.id === next?.id));
    $("logTopic").append(new Option(t.title, t.id, false, t.id === next?.id));
  }
}

function phraseItem(s) {
  const li = document.createElement("li");
  const target = document.createElement("span");
  target.className = "phrase-target";
  target.lang = data.bcp47;
  target.dir = "auto";
  target.textContent = s.target;
  appendRoman(target, s.roman);
  const en = document.createElement("span");
  en.className = "muted small";
  en.textContent = s.en;
  li.append(target, en);
  if (s.audio) {
    li.classList.add("playable");
    li.tabIndex = 0;
    li.addEventListener("click", () => playAudio($("player"), s.audio));
    li.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); playAudio($("player"), s.audio); }
    });
  }
  return li;
}

function renderTopic() {
  if (!topics.length) return;
  const id = $("topicSel").value;
  const status = topicsWithStatus(topics, visitlog()).find(t => t.id === id);
  $("activity").textContent = status.activity;
  $("topicMeta").textContent = status.times
    ? `Logged ${status.times} time${status.times === 1 ? "" : "s"}, last on ${todayKey(status.lastTs)}`
    : "Not used yet";
  const lines = data.sentences.filter(s => s.topic === id);
  $("sayList").textContent = "";
  $("askList").textContent = "";
  for (const s of lines) (s.ask ? $("askList") : $("sayList")).append(phraseItem(s));
}
$("topicSel").addEventListener("change", () => {
  $("logTopic").value = $("topicSel").value;
  renderTopic();
});

$("copyRule").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("rule").textContent);
    $("copyRule").textContent = "Copied";
  } catch { $("copyRule").textContent = "Select and copy manually"; }
});

function renderContacts() {
  const log = visitlog();
  const byKind = { visit: 0, call: 0, voice: 0 };
  for (const e of log) byKind[e.kind] = (byKind[e.kind] ?? 0) + 1;
  $("contactTotals").textContent = log.length
    ? `${(minutesTotal(log) / 60).toFixed(1)} hours in ${data.label} with family - ` +
      `${byKind.visit} visits, ${byKind.call} calls, ${byKind.voice} voice notes. These count toward hours banked on Progress.`
    : "Nothing logged yet. A two-minute voice note counts.";
  $("contactList").textContent = "";
  const title = id => topics.find(t => t.id === id)?.title;
  for (const e of log.slice(-14).reverse()) {
    const li = document.createElement("li");
    const parts = [`${todayKey(e.ts)}: ${e.kind}, ${e.mins} min`];
    if (e.who) parts.push(`with ${e.who}`);
    if (title(e.topic)) parts.push(title(e.topic));
    li.textContent = parts.join(" - ") + (e.note ? ` - ${e.note} ` : " ");
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "small";
    del.addEventListener("click", () => {
      store.set(key(lang, "visitlog"), visitlog().filter(x => x.ts !== e.ts));
      renderContacts();
      renderTopic();
    });
    li.append(del);
    $("contactList").append(li);
  }
}

$("addContact").addEventListener("click", () => {
  store.set(key(lang, "visitlog"), logContact(visitlog(), {
    kind: $("kind").value, mins: $("mins").value, topic: $("logTopic").value,
    who: $("who").value, note: $("note").value,
  }, Date.now()));
  $("note").value = "";
  fillTopicSelects();
  renderTopic();
  renderContacts();
});

function renderPhrases() {
  const mine = usercards().filter(c => c.source === "family");
  $("phraseList").textContent = "";
  for (const c of mine.slice(-30).reverse()) {
    const li = phraseItem(c);
    if (c.who) li.append(` (${c.who}) `);
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "small";
    del.addEventListener("click", () => {
      store.set(key(lang, "usercards"), usercards().filter(x => x.id !== c.id));
      renderPhrases();
    });
    li.append(del);
    $("phraseList").append(li);
  }
}

$("addPhrase").addEventListener("click", () => {
  const card = familyCard({
    target: $("phraseTarget").value, roman: $("phraseRoman").value,
    en: $("phraseEn").value, who: $("phraseWho").value,
  }, Date.now(), 0);
  if (!card) { $("phraseTarget").focus(); return; }
  store.set(key(lang, "usercards"), [...usercards(), card]);
  for (const id of ["phraseTarget", "phraseRoman", "phraseEn"]) $(id).value = "";
  renderPhrases();
});

init();
