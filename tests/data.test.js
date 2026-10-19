import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { TARGETS } from "../docs/js/plan.js";

// Every language the site offers must load on every page: these checks read
// the generated data the way the pages do, so a broken build fails here
// instead of in the browser.
const docs = new URL("../docs/", import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, docs), "utf8"));
const exists = path => existsSync(new URL(path, docs));
const manifest = read("data/manifest.json");

test("the manifest lists each language once, with a data file", () => {
  const ids = manifest.languages.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const l of manifest.languages) {
    assert.ok(l.label, `${l.id} has a label`);
    assert.ok(exists(l.data), `${l.data} exists`);
  }
});

for (const l of manifest.languages) {
  test(`${l.label}: sentences are complete and their audio is on disk`, () => {
    const data = read(l.data);
    assert.equal(data.language, l.id);
    assert.match(data.bcp47, /^[a-z]{2,3}(-[A-Za-z0-9]+)*$/);
    assert.ok(data.sentences.length > 0);
    assert.ok(TARGETS[data.target], `${l.id} has a target level, not ${data.target}`);
    assert.ok(data.fsiHours > 0, `${l.id} has an FSI estimate`);
    const ids = new Set();
    for (const s of data.sentences) {
      assert.ok(s.target && s.en, `${l.id} ${s.id} has target and English`);
      assert.ok(!ids.has(s.id), `${l.id} ${s.id} is unique`);
      ids.add(s.id);
      for (const clip of [s.audio, s.promptAudio]) {
        if (clip) assert.ok(exists(clip), `${clip} exists`);
      }
    }
  });

  test(`${l.label}: the core deck, if any, is complete and voiced`, () => {
    const path = `data/vocab-${l.id}.json`;
    if (!exists(path)) return;
    const words = read(path).words;
    assert.ok(words.length > 0);
    for (const w of words) {
      assert.ok(w.word && w.gloss, `${l.id} ${w.id} has word and gloss`);
      for (const clip of [w.audio, w.exampleAudio]) {
        if (clip) assert.ok(exists(clip), `${clip} exists`);
      }
    }
  });
}
