# languages

An offline-first language study site: vanilla ES modules, no framework, no bundler, no runtime dependencies. `docs/` is the site. Progress lives in browser localStorage, with JSON export and gist-backed sync. Python scripts under `Sentence Islands/tools/` generate the JSON and audio the site reads. The ten language folders (Arabic, Chinese, and so on) are README-only study guides; only Spanish and French have site data.

## Commands

No install step (`package.json` has no dependencies, `"type": "module"`).

- Test: `npm test` (runs `node --test`, picks up `tests/*.test.js`, about 2 seconds)
- Serve locally: `python -m http.server 8000 --directory docs`
- Regenerate site data: `python "Sentence Islands/tools/build_site_data.py" Spanish` (or `French`). Quote the path; the folder name has a space.
- Other builders in the same folder: `build_cloze_data.py`, `build_conj_data.py`, `build_reader_data.py`, `mine_pairs.py` (these last two read `tools/vendor-data/`, which is gitignored), `build_audio.py`, `build_pairs_audio.py`, `build_vocab_audio.py`, `fetch_images.py`, `transcribe_media.py`, `recall_drill.py`.
- There is no `requirements.txt`. Third-party Python is imported lazily: `edge-tts` (audio builders, needs network; `build_audio.py` also needs `ffmpeg`), `requests` and `Pillow` (`fetch_images.py`), `faster-whisper` (`transcribe_media.py`). `recall_drill.py` is stdlib-only.
- No linter, type checker, CI workflow or build step exists.

## Layout

- `docs/`: `*.html` pages, each with a matching module in `js/` (`today.js` drives `index.html`); `js/vendor/marked.min.js`; `data/`, `audio/`, `method/`, `css/site.css`, `sw.js`, `manifest.webmanifest`
- `docs/js/{scheduler,deck,plan,stats,sync,dictation,readerlib,checkpoint}.js`: logic modules with no DOM access, the ones under test
- `tests/*.test.js`: `node:test` plus `node:assert/strict`, importing straight from `../docs/js/`
- `Sentence Islands/<Language>/sentences.csv` (source of truth for sentences) and `audio/`; `Sentence Islands/tools/`
- `METHOD.md`, `notes/`, `specs/`, `plans/`: prose and design history

## Conventions

- Logic modules take the clock as an argument instead of reading it, so tests stay deterministic. New logic gets a `tests/<name>.test.js`.
- localStorage keys are `languages:<lang>:<kind>:v1`, built by `key()` in `docs/js/app.js`. Everything under the `languages:` prefix is exported and synced, except the settings and sync-meta keys (`EXCLUDED` in `docs/js/sync.js`, which also holds the token).
- Audio builders cache by text, voice and rate hash and only re-synthesize what changed.

## Gotchas

- Generated files, edit the source and re-run the builder: `docs/data/*.json`, `docs/audio/*`, and `docs/method/*.md`. The last group are copies of `README.md`, `METHOD.md`, `notes/how-to-learn-languages.md`, `notes/polyglot-practices-research.md` and `Sentence Islands/README.md` (the `METHOD_DOCS` list in `build_site_data.py`), so a README edit reaches the site only after a rebuild.
- A language appears in the site only if it has an entry in `LANGS` in `build_site_data.py` and a `sentences.csv`. `docs/data/manifest.json` is rewritten on every build.
- `docs/sw.js` serves navigations network-first and everything else stale-while-revalidate under cache name `languages-v1`. A new page or module belongs in its `SHELL` list if it must open cold offline.
- Deploy: GitHub Pages, legacy build from `main`, folder `/docs`, so a push to `main` publishes to https://jdardash.github.io/languages/. `docs/.nojekyll` is present.
- Per-sentence clips under `Sentence Islands/<Language>/audio/` are committed on purpose (Pages cannot serve Git LFS pointers). The stitched `Sentence Islands/*/out/` tracks, `tools/vendor-data/`, `.remember/` and `.superpowers/` are gitignored.
- Data licenses vary (CC BY-NC-SA for the Jehle conjugations, CC BY-SA for WikDict and FrequencyWords). Check the README credits before adding a data source, and prefer PD/CC0/CC BY for images (`fetch_images.py` says never NC/ND).
