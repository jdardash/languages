# Authoring a new language

How the Farsi and Tagalog content was made, written down so any language can get the same in one
sitting. The steps:

1. Register the language in `tools/build_site_data.py` (`LANGS`): label, BCP 47 tag, two edge-tts
   voices, Whisper code, FSI hours. The lifetime list is already registered.
2. `python tools/new_language.py <Folder>` makes the folder with empty CSVs (add `--family` for a
   language spoken by family, which adds `topics.csv` for the Family page).
3. Write the content below. Handing this file to Claude with the language filled in works well; it
   is the brief the Farsi and Tagalog content was written from.
4. `python tools/build_language.py <Folder>` builds the data and the audio.
5. Take `CONTENT-NOTES.md` to a tutor or a native speaker and fix what they flag.

## Decide first

- **Register.** The variety you will actually hear: for example Brazilian Portuguese, Egyptian
  Arabic for speaking (with Modern Standard Arabic for reading), Tehran Persian, Jakarta-informal
  versus formal Indonesian. Write it as people speak, not as textbooks write.
- **Romanization** for a script you cannot read yet: one fixed scheme, applied to every row,
  written as pronounced. Pinyin with tone marks for Mandarin, Hepburn for Japanese, a simple
  learner scheme elsewhere. Leave `roman` empty for Latin-script languages.
- **Speaker gender.** Where the language marks it in the first person, follow the existing decks
  (masculine, as in the Spanish "Estoy cansado") and list those rows in CONTENT-NOTES.md with the
  other form, so the whole deck can be switched in one pass.
- **Frequency source.** The hermitdave FrequencyWords 50k subtitle list
  (`content/2018/<code>/<code>_50k.txt`, CC BY-SA 4.0) when it exists for the language and is big
  enough; otherwise `wordfreq` (`pip install wordfreq`, `top_n_list(code, 2000)`). Normalize script
  variants before merging counts (Persian: Arabic yeh and kaf to the Persian forms).

## sentences.csv

Header exactly: `id,topic,english,target,roman,box,due,misses,notes`

- 120 rows, ids 1 to 120, `box` 0, `due` empty, `misses` 0.
- 12 topics, 10 sentences each, in a fixed order. For a family language: greetings, learning,
  family, about-me, wellbeing, food, childhood, photos, home, calls, love-thanks, celebrations. For
  any other: greetings, learning, about-me, food, directions, shopping, time, plans, feelings, work,
  travel, small-talk.
- `learning` is conversation glue: speak slowly please, say it again, what does X mean, how do you
  say X, I am learning so I can talk with you, correct me if I get it wrong.
- `notes` is `ASK` for an open question that gets the other person talking, `SEED` otherwise. Aim
  for 1 to 4 ASK lines per topic, more in food, childhood and photos.
- Short and natural: most sentences 3 to 9 words, what a speaker of that age and relationship
  would really say, with the right politeness for elders where the language marks it.

## topics.csv (family languages only)

Header exactly: `topic,title,activity`. One row per topic: a short English title and one concrete
thing to do together on a visit, in the Master-Apprentice style (cook one of their dishes and ask
them to name each ingredient and step; go through one photo album and ask who, where and when).

## vocab.csv

Header exactly: `rank,word,roman,pos,gloss,example,example_roman,example_en`

- 500 rows, ranks 1 to 500, in real spoken frequency order from the source above. Skip names,
  foreign-script tokens and subtitle debris. Keep the commonest spoken form as `word`; mention the
  written form in the gloss where they differ.
- `pos` is one of noun, verb, adj, adv, pron, prep, conj, num, interj, part.
- `gloss` is at most about 8 words; for an inflected verb, add the dictionary form.
- `example` is a short everyday sentence (3 to 8 words) using the word, with `example_roman` in the
  same scheme and `example_en`.

## CONTENT-NOTES.md

Under 400 words, no em dashes: how it was made (frequency source and license; sentences and
examples authored, not copied), the romanization scheme as a small table, and 15 to 25 items to
check with a native speaker, each with its row id or rank and why it is uncertain.

## Checks before building

Write the CSVs with Python's `csv` module (UTF-8, no BOM). Then run
`python tools/check_content.py <Folder>`: it checks headers, ids and ranks, empty fields, topic
sizes, ASK lines, romanization for non-Latin script, and em dashes. Errors stop
`build_language.py`; warnings are style drift worth fixing. Re-read every row once for naturalness
and spelling before running the build.

## Sources by language

Per-language frequency lists, dictionaries, romanizers and their licences (and which ones are
non-commercial and must not ship) are in `notes/open-source-for-any-language.md`.
