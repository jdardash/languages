// The ten-minute Sunday review: one goal per active language for the week, a
// done/partly/no on last week's goals, one line on what worked. Pure logic
// (no DOM, no clock); Today renders it. Stored as one object keyed by ISO week
// under languages:all:review:v1, so it syncs like any other key.

const DAY_MS = 86_400_000;
const RESULTS = new Set(["done", "partly", "no"]);
const pad = n => String(n).padStart(2, "0");

// ISO 8601 week in local time: weeks run Monday to Sunday and belong to the
// year that holds their Thursday. "YYYY-Www" sorts in time order as a string.
export function weekKey(now) {
  const d = new Date(now);
  const fromMonday = (d.getDay() + 6) % 7;
  const thursday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - fromMonday + 3);
  const year = thursday.getFullYear();
  const dayOfYear = Math.round((thursday - new Date(year, 0, 1)) / DAY_MS);
  return `${year}-W${pad(Math.floor(dayOfYear / 7) + 1)}`;
}

export function reviewDue(reviews, now) {
  return !reviews?.[weekKey(now)];
}

// The latest review from an earlier week, so its goals can be marked.
export function lastReview(reviews, now) {
  const current = weekKey(now);
  const week = Object.keys(reviews ?? {}).filter(w => w < current).sort().at(-1);
  return week ? { week, goals: reviews[week].goals ?? {} } : null;
}

// A holiday week is declared, not drifted into (Machová: a plan every day, or
// a holiday from learning), so it records no goals.
export function saveReview(reviews, now, { goals = {}, results = {}, worked = "", holiday = false }) {
  const keptGoals = {};
  for (const [lang, g] of Object.entries(holiday ? {} : goals)) {
    if (String(g).trim()) keptGoals[lang] = String(g).trim();
  }
  const keptResults = {};
  for (const [lang, r] of Object.entries(results)) {
    if (RESULTS.has(r)) keptResults[lang] = r;
  }
  const entry = { ts: now, goals: keptGoals, results: keptResults, worked: worked.trim() };
  if (holiday) entry.holiday = true;
  return { ...reviews, [weekKey(now)]: entry };
}

// Languages with a started plan, in the order the site lists them.
export function activeLangs(langs, planFor) {
  return langs.map(l => l.id).filter(id => planFor(id));
}
