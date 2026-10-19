import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONTACT_KINDS, topicsWithStatus, nextTopic, logContact, familyCard, minutesTotal, hoursBanked,
} from "../docs/js/familylib.js";

const NOW = 1_800_000_000_000;
const DAY_MS = 86_400_000;
const TOPICS = [
  { id: "greetings", title: "Greetings" },
  { id: "food", title: "Food" },
  { id: "childhood", title: "Childhood" },
];

test("topicsWithStatus counts contacts per topic and keeps the latest time", () => {
  const log = [
    { ts: NOW - 3 * DAY_MS, topic: "food", mins: 10 },
    { ts: NOW - DAY_MS, topic: "food", mins: 5 },
    { ts: NOW, topic: "nope", mins: 5 },
  ];
  const out = topicsWithStatus(TOPICS, log);
  assert.deepEqual(out.map(t => [t.id, t.times, t.lastTs]), [
    ["greetings", 0, null],
    ["food", 2, NOW - DAY_MS],
    ["childhood", 0, null],
  ]);
  assert.equal(out[1].title, "Food");
});

test("nextTopic is the first topic never used", () => {
  assert.equal(nextTopic(TOPICS, []).id, "greetings");
  assert.equal(nextTopic(TOPICS, [{ ts: NOW, topic: "greetings" }]).id, "food");
});

test("nextTopic falls back to the least recently used once all are used", () => {
  const log = [
    { ts: NOW - 2 * DAY_MS, topic: "food" },
    { ts: NOW - 5 * DAY_MS, topic: "greetings" },
    { ts: NOW - 1 * DAY_MS, topic: "childhood" },
    { ts: NOW, topic: "greetings" },
  ];
  assert.equal(nextTopic(TOPICS, log).id, "food");
  assert.equal(nextTopic([], log), null);
});

test("logContact appends a clean entry and leaves the input alone", () => {
  const before = [{ ts: 1, kind: "call", mins: 5 }];
  const after = logContact(before, {
    kind: "visit", mins: "25", topic: "food", who: " Lola ", note: " she laughed ",
  }, NOW);
  assert.equal(before.length, 1);
  assert.deepEqual(after.at(-1), {
    ts: NOW, kind: "visit", mins: 25, topic: "food", who: "Lola", note: "she laughed",
  });
});

test("logContact clamps minutes to 0..600 and whole numbers", () => {
  const mins = m => logContact([], { kind: "call", mins: m }, NOW)[0].mins;
  assert.equal(mins(-4), 0);
  assert.equal(mins(9000), 600);
  assert.equal(mins("abc"), 0);
  assert.equal(mins(12.6), 13);
});

test("logContact falls back to a visit for an unknown kind", () => {
  assert.equal(logContact([], { kind: "fax", mins: 3 }, NOW)[0].kind, "visit");
  assert.deepEqual(CONTACT_KINDS, ["visit", "call", "voice"]);
});

test("familyCard builds a drillable user card tagged as family", () => {
  const card = familyCard({ target: " Kain na tayo ", en: " Let's eat ", roman: "", who: "Lola" }, NOW, 0);
  assert.deepEqual(card, {
    id: `f-${NOW}-0`, target: "Kain na tayo", en: "Let's eat", source: "family", who: "Lola", ts: NOW,
  });
  const withRoman = familyCard({ target: "خوبی؟", en: "Are you well?", roman: "khubi?" }, NOW, 1);
  assert.equal(withRoman.roman, "khubi?");
  assert.equal(withRoman.id, `f-${NOW}-1`);
});

test("familyCard refuses an empty phrase", () => {
  assert.equal(familyCard({ target: "  ", en: "x" }, NOW, 0), null);
});

test("familyCard keeps an empty meaning as a prompt to ask", () => {
  assert.equal(familyCard({ target: "Ay naku" }, NOW, 0).en, "(ask what this means)");
});

test("minutesTotal and hoursBanked add visits to logged input", () => {
  const visits = [{ mins: 30 }, { mins: 15 }];
  const input = [{ mins: 45 }];
  assert.equal(minutesTotal(visits), 45);
  assert.equal(minutesTotal(undefined), 0);
  assert.equal(hoursBanked(input, visits), 1.5);
});
