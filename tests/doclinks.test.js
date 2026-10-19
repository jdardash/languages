import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveDocLink } from "../docs/js/doclinks.js";

const DOCS = [
  { file: "method/start-here.md", src: "START-HERE.md" },
  { file: "method/heritage-plan.md", src: "heritage-and-lifetime-plan.md" },
];

test("a link to a synced note becomes a link to its Method page entry", () => {
  assert.equal(resolveDocLink("heritage-and-lifetime-plan.md", DOCS), "#method/heritage-plan.md");
  assert.equal(resolveDocLink("./heritage-and-lifetime-plan.md#the-routine", DOCS), "#method/heritage-plan.md");
  assert.equal(resolveDocLink("../notes/START-HERE.md", DOCS), "#method/start-here.md");
});

test("external, anchor and unknown links are left alone", () => {
  assert.equal(resolveDocLink("https://example.com/a.md", DOCS), null);
  assert.equal(resolveDocLink("#the-routine", DOCS), null);
  assert.equal(resolveDocLink("other-note.md", DOCS), null);
  assert.equal(resolveDocLink("mailto:x@example.com", DOCS), null);
});
