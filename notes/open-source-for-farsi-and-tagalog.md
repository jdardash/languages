# Open-source tools and data for Farsi and Tagalog

Searched 2026-10-18 on GitHub, npm and Hugging Face. Each entry gives the license, the star count
and the last push on that date. "Added" means it is in this repo now; "install" means it is worth
having on your own machine; "later" means it fits a feature that does not exist yet.

## Added to this repo

- **Vazirmatn** (rastikerdar/vazirmatn, OFL-1.1, 3,275 stars). The variable web font, 111 KB, in
  `docs/fonts/` with its license. The site's serif font has no Persian letters, so Persian text
  used to fall back to whatever the device had. It now renders in a typeface designed for Persian,
  offline, and the file only downloads on pages that show Persian.

## Install on your own machine

- **Buzz** (chidiwilliams/buzz, MIT, 22,056 stars). Offline transcription with a GUI, GPU
  accelerated on Windows. This is the easy way to turn a recorded visit into text you can mine for
  phrases. The repo's own `transcribe_media.py` does the same from the command line and now accepts
  `--lang farsi` and `--lang tagalog`.
- **givia/whisper-large-v3-turbo-persian** (Hugging Face, CC-BY-4.0). A Whisper model fine-tuned on
  about 236 hours of Persian that writes colloquial speech as spoken (نمی‌دونم, not the formal
  form). The author reports 14.4% word error on unseen YouTube against 35.8% for stock large-v3.
  The author ran that test on small subsets, so check it yourself: record ten minutes of a visit
  and compare it with stock Whisper. It ships a whisper.cpp file that Buzz can load. For Tagalog,
  stay on stock large-v3; the fine-tunes found had no published scores.
- **Lute v3** (LuteOrg/lute-v3, MIT, 1,590 stars), for later, once you read. A local reader that
  tracks which words you know. Its language definitions include Farsi with right-to-left text and
  a romanization column. There is no Tagalog definition yet; Cebuano exists and is a template.
- **Yomitan** (yomidevs/yomitan, GPL-3.0, 2,893 stars), also for later. A browser popup dictionary
  that explicitly supports Persian and Tagalog, with dictionaries from wiktionary-to-yomitan
  (MIT). Whether ready-made Persian and Tagalog dictionary files exist was not confirmed.

## Later, when the matching feature exists

- **hazm data files** (roshan-research/hazm, MIT, 1,433 stars): `verbs.dat` (692 past and present
  verb stems), `iverbs.dat` (65 colloquial stems) and `iwords.dat` (350 colloquial to formal word
  pairs). This is the backbone for a Persian conjugation drill. Copy the files with the MIT notice
  and port the 20 lines of conjugation logic; importing hazm itself drags in nltk and more.
- **WikiPron** (CUNY-CL/wikipron, Apache-2.0 code, Wiktionary data CC BY-SA): 10,312 Persian and
  28,295 Tagalog words with IPA. The Persian file mixes in Dari and classical vowels, so filter it
  against Kaikki's `Iran` tag before trusting it. The Tagalog file has no stress marks, which is
  the part a learner most needs.
- **Shekasteh** (rasoolims/Shekasteh, MIT): about 2,000 colloquial Persian sentences paired with
  their formal written form. Good for a "show the written form" toggle. The sentences come from
  novels, subtitles and blogs, so ship only a hand-picked handful.
- **GPTInformal-Persian** (Hugging Face, CC0): 6+ hours of informal Persian read aloud with
  transcripts. The text was written by GPT-4o, so it is "written informal". Usable for dictation.
- **tglstemmer** (andrianllmm/tagalog-stemmer, MIT): splits Tagalog verbs into affix and root
  (nagsulat into nag + sulat). Its own test reports 75% accuracy, so spot-check it.
- No Tagalog conjugator or verb-focus generator exists on GitHub. A small rule table (um, mag, -in,
  i-, -an, with aspect by reduplication) would have to be written by hand.

## Considered and declined

- **ts-fsrs** (MIT, 828 stars, a 61 KB zero-dependency FSRS-6 module). The app's scheduler
  deliberately is not FSRS, and its header explains why: FSRS's gain is about 20 to 30% fewer
  reviews on decks of ten thousand cards, which on a personal deck is minutes a day and not worth
  migrating every saved schedule. The decision stands.
- **ipa-dict `fa.txt`**: its own README calls it experimental guesswork, and a sample error was
  found. Cross-check only.
- **persian-tools, Parsivar, DadmaTools, calamanCy, LinguaCafe**: too heavy for a static site, or
  (LinguaCafe) no Persian or Tagalog support.
- Unlicensed Anki decks and dictionary scans: no license, so nothing can be copied.
