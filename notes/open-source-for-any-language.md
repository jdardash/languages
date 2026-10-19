# Open-source data and tools for every language here

Searched 2026-10-18 on GitHub, PyPI, npm and Hugging Face, for the languages beyond Farsi and
Tagalog (those have their own note, `open-source-for-farsi-and-tagalog.md`). Licences come from the
repo LICENSE or README, the API, or the vendor page. Counts and dates are as of that day.

## Already used

- **FrequencyWords** (hermitdave, MIT code, CC BY-SA 4.0 lists from OpenSubtitles 2018),
  `content/2018/<code>/<code>_50k.txt`. The 50k list exists for pt, pt_br, ar, ru, he, zh_cn, bn
  and id. Hindi, Urdu and Japanese have only `_full.txt`; the Hindi and Urdu lists open with
  punctuation, and the Japanese one is unsegmented fragments, so the Japanese deck uses a better
  source (below).
- **edge-tts** voices exist for every registered language: pt-BR, ur-PK, ru-RU, he-IL, zh-CN,
  ja-JP, bn-BD, id-ID and 16 Arabic dialects (ar-EG for Egyptian, ar-SA for Modern Standard).
- **Dictation normalization** (no dependency, in `docs/js/dictation.js`): Hebrew niqqud, Arabic
  harakat, tatweel and hamza-alef forms, Russian ё, and katakana are folded so that a learner who
  types without them is not marked wrong.

## Worth adding next, by language

| Language | Data | Romanizer (build time) |
| --- | --- | --- |
| Mandarin | CC-CEDICT, CC BY-SA 4.0, 125k entries, `mdbg.net/chinese/export/cedict/` | pypinyin, MIT |
| Japanese | jmdict-simplified `jmdict-eng-common`, CC BY-SA 4.0; kanjium `wikipedia_freq.txt` and `accents.txt` (pitch) | cutlet, MIT (pykakasi is GPL) |
| Russian | OpenRussian CSVs with stress, CC BY-SA 4.0 (stale since 2022) | cyrtranslit, MIT (no stress) |
| Arabic | CAMeL MSA frequency lists, CC BY-SA 4.0 | camel-tools, MIT (Buckwalter only) |
| Hebrew | DictaBERT menaked for vowel marks, CC BY 4.0 | none needed with hand romanization |
| Hindi-Urdu, Bengali | Common Voice sentence-collector text, CC0 (monolingual) | indic-transliteration, MIT (aksharamukha is AGPL) |
| All | Tatoeba per-language exports, CC BY 2.0 FR: Russian 1.23M sentences, Portuguese 446k, Japanese 249k, Hebrew 213k, Mandarin 89k, Arabic 69k, Indonesian 28k, Hindi 16.5k, Bengali 15.8k, Urdu 2.9k | |

In the browser: **WanaKana** (MIT, 62 KB ESM) gives romaji-to-kana typing for Japanese dictation,
the one clear front-end add once Japanese study starts. `Intl.Segmenter` (built in) segments
Chinese and Japanese words for a future tap-to-gloss reader. **Hanzi Writer** (MIT, character data
under the Arphic licence) animates stroke order if handwriting ever matters.

## Do not ship (non-commercial or no licence)

PanLex (CC BY-NC-SA), Samanantar (CC BY-NC), the Tatoeba-Challenge training sets (CC BY-NC-SA),
and the unlicensed cfilt Hindi corpus, Wiktionary-Dictionaries and yomitan-dictionaries.

## Speech recognition is uneven

Whisper large-v2 error rates on FLEURS (paper arXiv 2212.04356, table 13; Chinese and Japanese are
character error rates): Spanish 3.0, Portuguese 4.3, Japanese 5.3, Russian 5.6, Indonesian 7.1,
French 8.3, Tagalog 13.8, Chinese 14.7, Arabic 16.0, Hindi 21.5, Urdu 22.6, Hebrew 27.1, Persian
32.9, Bengali 104.1. So `transcribe_media.py` output needs checking by ear for Arabic, Hebrew,
Hindi, Urdu and Persian, and is not usable for Bengali.

## Install on your own machine

- **LLPlayer** (GPL-3.0, Windows): dual subtitles, Whisper subtitles and live translation for any
  video. The single best tool here for the input hours.
- **Anki / AnkiDroid** (GPL-3.0) for decks beyond this site.
- **Zhongwen** (Chinese) and **10ten** (Japanese) popup dictionaries, GPL, once those start.
- **Read Frog** and **Readest** (reading with translation), **VocabSieve** (sentence mining to
  Anki, any language), **yt-dlp** (subtitles and audio for offline listening).
