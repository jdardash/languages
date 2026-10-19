import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, diffTokens, accuracy } from "../docs/js/dictation.js";

test("normalize strips punctuation and case but keeps accents", () => {
  assert.equal(normalize("¿Cómo estás, amigo?"), "cómo estás amigo");
  assert.equal(normalize("  Me  acabo   de despertar. "), "me acabo de despertar");
});

test("diffTokens marks matched and missed words", () => {
  const segs = diffTokens("me acabo de despertar", "me acabo despertar");
  assert.deepEqual(segs, [
    { type: "same", text: "me" },
    { type: "same", text: "acabo" },
    { type: "missing", text: "de" },
    { type: "same", text: "despertar" },
  ]);
});

test("diffTokens marks extra typed words", () => {
  const segs = diffTokens("no estoy despierto", "no estoy muy despierto");
  assert.deepEqual(segs, [
    { type: "same", text: "no" },
    { type: "same", text: "estoy" },
    { type: "extra", text: "muy" },
    { type: "same", text: "despierto" },
  ]);
});

test("an accent error is a real error", () => {
  const segs = diffTokens("hablo", "habló");
  assert.deepEqual(segs, [
    { type: "missing", text: "hablo" },
    { type: "extra", text: "habló" },
  ]);
});

test("accuracy is matched words over expected words", () => {
  assert.equal(accuracy("me acabo de despertar", "me acabo de despertar"), 100);
  assert.equal(accuracy("me acabo de despertar", "me acabo despertar"), 75);
  assert.equal(accuracy("hola", ""), 0);
});

test("normalize strips Persian and CJK punctuation", () => {
  assert.equal(normalize("خوبی؟ آره، خوبم؛ «مرسی»"), "خوبی آره خوبم مرسی");
  assert.equal(normalize("你好。我很好！「是的」"), "你好 我很好 是的");
});

test("normalize folds Arabic-keyboard yeh and kaf and the zero-width joiner", () => {
  // Typed on an Arabic layout or without the half-space, it is still the same word.
  assert.equal(normalize("مي‌خوام كتاب"), "میخوام کتاب");
});

test("Chinese and Japanese are compared character by character", () => {
  assert.deepEqual(diffTokens("我很好", "我好"), [
    { type: "same", text: "我" },
    { type: "missing", text: "很" },
    { type: "same", text: "好" },
  ]);
  assert.equal(accuracy("わたしは", "わたし"), 75);
});

test("normalize ignores vowel marks that learners rarely type", () => {
  // Hebrew niqqud, Arabic harakat and tatweel, Russian stress-free yo.
  assert.equal(normalize("שָׁלוֹם"), "שלום");
  assert.equal(normalize("مَـرْحَبًا"), "مرحبا");
  assert.equal(normalize("Ещё всё"), "еще все");
});

test("normalize folds Arabic alef forms and katakana to one spelling", () => {
  // Alef with madda stays: in Persian it is part of the spelling (آره).
  assert.equal(normalize("أنا إلى آخر"), "انا الى آخر");
  assert.equal(normalize("コーヒー"), normalize("こーひー"));
});

test("Thai, written without spaces, is compared word by word", () => {
  // sawatdee + khrap: leaving off the polite particle misses one word, not six letters.
  assert.deepEqual(diffTokens("สวัสดีครับ", "สวัสดี").map(s => s.type), ["same", "missing"]);
  assert.equal(accuracy("ขอบคุณมากครับ", "ขอบคุณมากครับ"), 100);
  assert.equal(accuracy("ขอบคุณมากครับ", "ขอบคุณครับ"), 67);
});

test("normalize strips Ethiopic punctuation", () => {
  assert.equal(normalize("ሰላም ነው፣ እንዴት ነህ፧ ደህና ነኝ።"), "ሰላም ነው እንዴት ነህ ደህና ነኝ");
});
