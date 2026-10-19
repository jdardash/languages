// Family page logic: which visit topic is next, the contact log (visits, calls,
// voice notes with minutes spent in the language), and phrases a grandparent
// said, turned into user cards the drill already schedules. Pure (no DOM, no
// clock); js/family.js renders it.

export const CONTACT_KINDS = ["visit", "call", "voice"];

export function topicsWithStatus(topics, log = []) {
  return topics.map(t => {
    const hits = log.filter(e => e.topic === t.id);
    return { ...t, times: hits.length, lastTs: hits.length ? Math.max(...hits.map(e => e.ts)) : null };
  });
}

// First topic never used; once all have been used, the least recently used.
export function nextTopic(topics, log = []) {
  const status = topicsWithStatus(topics, log);
  if (!status.length) return null;
  return status.find(t => t.times === 0)
    ?? status.reduce((a, b) => (b.lastTs < a.lastTs ? b : a));
}

export function logContact(log, { kind, mins, topic, who, note }, now) {
  const m = Math.round(Number(mins));
  const entry = {
    ts: now,
    kind: CONTACT_KINDS.includes(kind) ? kind : "visit",
    mins: Number.isFinite(m) ? Math.max(0, Math.min(600, m)) : 0,
  };
  if (topic) entry.topic = topic;
  if (who?.trim()) entry.who = who.trim();
  if (note?.trim()) entry.note = note.trim();
  return [...log, entry];
}

export function familyCard({ target = "", en = "", roman = "", who = "" }, now, n) {
  if (!target.trim()) return null;
  const card = {
    id: `f-${now}-${n}`,
    target: target.trim(),
    en: en.trim() || "(ask what this means)",
    source: "family",
  };
  if (roman.trim()) card.roman = roman.trim();
  if (who.trim()) card.who = who.trim();
  card.ts = now;
  return card;
}

export function minutesTotal(log = []) {
  return log.reduce((a, e) => a + (e.mins ?? 0), 0);
}

export function hoursBanked(inputlog = [], visitlog = []) {
  return (minutesTotal(inputlog) + minutesTotal(visitlog)) / 60;
}
