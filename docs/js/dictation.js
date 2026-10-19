// Dictation checking: pure text functions, no DOM. Case and punctuation are
// forgiven, accents are not - hearing "hablo" vs "habló" is the point of the
// exercise (transcription forces phoneme-to-orthography mapping; the dictation
// literature is the evidence base here, adopted from Clozemaster's transcribe
// mode and Yabla's Scribe).

// Persian typed on an Arabic keyboard gives Arabic yeh and kaf, and the
// half-space (zero-width non-joiner) is often skipped; both sides are folded
// the same way, so neither counts as an error.
export function normalize(text) {
  return text
    .toLowerCase()
    .replace(/\u064A/g, "\u06CC")
    .replace(/\u0643/g, "\u06A9")
    .replace(/\u200C/g, "")
    .replace(/[\u0591-\u05BD\u05BF-\u05C7\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[\u0623\u0625]/g, "\u0627")
    .replace(/\u0451/g, "\u0435")
    .replace(/[\u30A1-\u30F6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[.,;:!?¡¿"'()–—\-؟،؛«»。、！？，；：「」『』（）・…\u1361-\u1368]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Chinese and Japanese are written without spaces, so they are compared one
// character at a time. Thai has no spaces between words either, but its
// letters are not words, so the browser's word segmenter splits it; everything
// else is compared word by word.
const CJK = /[\u3040-\u30ff\u3400-\u9fff]/;
const THAI = /[\u0E00-\u0E7F]/;
// Older browsers without Intl.Segmenter fall back to letter by letter.
const thaiWords = Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;
function tokens(text) {
  return normalize(text).split(" ").filter(Boolean)
    .flatMap(w => {
      if (CJK.test(w)) return Array.from(w);
      if (THAI.test(w)) {
        return thaiWords ? [...thaiWords.segment(w)].filter(x => x.isWordLike).map(x => x.segment) : Array.from(w);
      }
      return [w];
    });
}

// Word-level LCS alignment: expected-only words are "missing", typed-only
// words are "extra", aligned words are "same".
export function diffTokens(expected, typed) {
  const a = tokens(expected);
  const b = tokens(typed);
  const lcs = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j]
        ? lcs[i + 1][j + 1] + 1
        : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const segs = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { segs.push({ type: "same", text: a[i] }); i++; j++; }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) segs.push({ type: "missing", text: a[i++] });
    else segs.push({ type: "extra", text: b[j++] });
  }
  while (i < a.length) segs.push({ type: "missing", text: a[i++] });
  while (j < b.length) segs.push({ type: "extra", text: b[j++] });
  return segs;
}

export function accuracy(expected, typed) {
  const total = tokens(expected).length;
  if (!total) return 0;
  const same = diffTokens(expected, typed).filter(s => s.type === "same").length;
  return Math.round(100 * same / total);
}
