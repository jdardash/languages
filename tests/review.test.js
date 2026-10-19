import { test } from "node:test";
import assert from "node:assert/strict";
import { weekKey, reviewDue, lastReview, saveReview, activeLangs } from "../docs/js/review.js";

// Local-time construction so results are timezone-independent.
const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();

test("weekKey gives the ISO week, Monday to Sunday", () => {
  assert.equal(weekKey(at(2026, 10, 18)), "2026-W42");   // a Sunday
  assert.equal(weekKey(at(2026, 10, 12)), "2026-W42");   // its Monday
  assert.equal(weekKey(at(2026, 10, 19)), "2026-W43");   // next Monday
});

test("weekKey puts year-edge days in the ISO year they belong to", () => {
  assert.equal(weekKey(at(2027, 1, 1)), "2026-W53");     // Friday, 2026 has 53 weeks
  assert.equal(weekKey(at(2024, 12, 30)), "2025-W01");   // Monday of 2025's first week
  assert.equal(weekKey(at(2026, 1, 5)), "2026-W02");
});

test("reviewDue is true until this week has a review", () => {
  const now = at(2026, 10, 18);
  assert.equal(reviewDue({}, now), true);
  assert.equal(reviewDue({ "2026-W41": { ts: 1 } }, now), true);
  assert.equal(reviewDue({ "2026-W42": { ts: 1 } }, now), false);
  assert.equal(reviewDue(null, now), true);
});

test("lastReview returns the most recent earlier week, never this week", () => {
  const now = at(2026, 10, 18);
  const reviews = {
    "2026-W38": { goals: { spanish: "a" } },
    "2026-W40": { goals: { spanish: "b" } },
    "2026-W42": { goals: { spanish: "c" } },
  };
  assert.deepEqual(lastReview(reviews, now), { week: "2026-W40", goals: { spanish: "b" } });
  assert.equal(lastReview({ "2026-W42": {} }, now), null);
  assert.equal(lastReview({}, now), null);
});

test("lastReview orders weeks across a year boundary", () => {
  const reviews = { "2025-W52": { goals: {} }, "2026-W01": { goals: { farsi: "x" } } };
  assert.equal(lastReview(reviews, at(2026, 1, 14)).week, "2026-W01");
});

test("saveReview stores this week's entry without touching the input", () => {
  const now = at(2026, 10, 18);
  const before = { "2026-W41": { ts: 1 } };
  const after = saveReview(before, now, {
    goals: { farsi: " 3 voice notes ", spanish: "" },
    results: { farsi: "partly" },
    worked: " car audio ",
  });
  assert.deepEqual(before, { "2026-W41": { ts: 1 } });
  assert.deepEqual(after["2026-W42"], {
    ts: now,
    goals: { farsi: "3 voice notes" },
    results: { farsi: "partly" },
    worked: "car audio",
  });
  assert.deepEqual(after["2026-W41"], { ts: 1 });
});

test("saveReview drops result values that are not done, partly or no", () => {
  const after = saveReview({}, at(2026, 10, 18), { goals: {}, results: { a: "done", b: "maybe" } });
  assert.deepEqual(after["2026-W42"].results, { a: "done" });
});

test("activeLangs lists languages with a started plan, in LANGS order", () => {
  const langs = [{ id: "spanish" }, { id: "farsi" }, { id: "tagalog" }];
  const plans = { tagalog: { phase: 0 }, spanish: { phase: 1 } };
  assert.deepEqual(activeLangs(langs, id => plans[id] ?? null), ["spanish", "tagalog"]);
  assert.deepEqual(activeLangs(langs, () => null), []);
});

test("saveReview can declare a holiday week instead of goals", () => {
  const after = saveReview({}, at(2026, 10, 18), { holiday: true, goals: { farsi: "x" } });
  assert.equal(after["2026-W42"].holiday, true);
  assert.deepEqual(after["2026-W42"].goals, {});
  assert.equal(reviewDue(after, at(2026, 10, 18)), false);
  assert.equal(saveReview({}, at(2026, 10, 18), { goals: {} })["2026-W42"].holiday, undefined);
});
