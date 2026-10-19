# Farsi and Tagalog for talking with grandparents

Date: 2026-10-18. Status: building on the learner's instruction to "continue until everything is
set up" (2026-10-18), after the research in `notes/heritage-and-lifetime-plan.md` and
`notes/what-top-learners-do.md`. No separate design approval was requested; this file records
the decisions so they can be reviewed afterwards.

## Problem

The app ships Spanish and French. The learner's real goals are Farsi (paternal grandparents) and
Tagalog (maternal grandparents), plus Spanish, with grandparents seen about monthly and able to
fall back on English. The research says the grandparents are the best teacher available, that
anxiety and "should already know it" shame are the main risks for heritage learners, and that the
best-supported trainable habit is a weekly plan-monitor-review loop.

## Decisions

1. **Two new languages, data only where possible.** `LANGS` gains `Farsi` (`farsi`, `fa-IR`,
   right to left) and `Tagalog` (`tagalog`, `fil-PH`). Each gets `sentences.csv` (120 family-visit
   sentences in 12 topics, `notes = ASK` for questions to ask a grandparent), `topics.csv` (one
   visit activity per topic) and `vocab.csv` (500 frequency-ordered core words). Content is
   authored, colloquial Tehrani for Farsi with a fixed romanization, conversational Tagalog with
   po/opo for elders. Every language folder carries a "check with your grandparents" list.
2. **A `roman` field.** Sentences and vocab words may carry a romanization. Drill, vocab and
   shadow show it under the target text when present, behind a `showRoman` setting (default on).
3. **Right to left through `dir="auto"`.** Target-text elements carry `dir="auto"`, so Persian
   lines run right to left and Latin ones left to right with no per-page RTL code. (A CSS
   `:lang(fa)` rule was the first idea; it would also have flipped the romanization line, whose
   language tag starts with `fa` too.) The Vazirmatn font (OFL-1.1) renders Persian, loaded only
   for Arabic-script characters through `unicode-range`.
4. **A vocab builder.** `build_vocab_data.py <Folder>` turns `vocab.csv` into
   `docs/data/vocab-<id>.json` in the Spanish deck's shape, keeping audio paths for clips that
   exist. Audio still comes from `build_vocab_audio.py` and `build_audio.py` (edge-tts
   `fa-IR-DilaraNeural`/`FaridNeural`, `fil-PH-BlessicaNeural`/`AngeloNeural`).
5. **A Family page** (`family.html`, `js/family.js`, pure logic in `js/familylib.js`):
   - pick the next visit's topic, see its activity, phrases to rehearse and questions to ask;
   - the language rule to agree with grandparents, copyable;
   - log a visit, call or voice note with minutes spent in the language (`visitlog`);
   - "phrases they said": saved as `usercards` with `source: "family"`, so the existing drill
     schedules them with no drill changes.
6. **A weekly review on Today** (`js/review.js`, pure): due when no review exists for the current
   ISO week; one goal per language with a plan, last week's goal marked done, partly or no, and
   one line on what worked. Stored under `languages:all:review:v1`.
7. **"Also active" on Today**: every other language with a started plan shows its due count and a
   switch button. Derived from existing keys; no new setting.
8. **Hours banked**: logged visit minutes join the input-hours total on Progress, shown against the
   language's FSI estimate (`fsiHours` in `LANGS`).
9. **Phase 0 self-check text per language** (`soundCheck` in `LANGS`) replaces the Spanish-only
   string.
10. **Docs on the site**: a synthesized `notes/START-HERE.md` becomes the first method document,
   followed by the plan and the top-learners note.

## Sync

New kinds merge as: `visitlog` union by `ts`; `review` per week, local wins on a clash, weeks from
either side kept. `usercards` already unions by id.

## Out of scope

In-app audio recording storage (recordings stay in the phone's own recorder, private), minimal
pairs for Farsi and Tagalog (two TTS voices are too few for high-variability training; the audio
course and the grandparents carry the sound system), cloze, conjugation and reader data for the
new languages.

## Testing

`node --test`: new `familylib.test.js`, `review.test.js`; sync merge cases for the new kinds;
existing 56 tests stay green. Builders checked by running them and validating the JSON.
