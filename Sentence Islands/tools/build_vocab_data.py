"""Turn a language folder's vocab.csv into the site's core-deck JSON.

Usage: python "Sentence Islands/tools/build_vocab_data.py" Farsi

Reads Sentence Islands/<Folder>/vocab.csv
(rank,word,roman,pos,gloss,example,example_roman,example_en) and writes
docs/data/vocab-<id>.json in the shape the Spanish deck uses. Audio paths are
kept only for clips that already exist, so it is safe to re-run before or after
build_vocab_audio.py.
"""
import csv
import json
import sys
from pathlib import Path

from build_site_data import DOCS, LANGS, ROOT

BANDS = [100, 250, 500]


def build(folder_name: str) -> None:
    meta = LANGS[folder_name]
    lang = meta["id"]
    src = ROOT / "Sentence Islands" / folder_name / "vocab.csv"
    audio_dir = DOCS / "audio" / lang / "vocab"
    words = []
    with open(src, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            rank = int(row["rank"])
            w = {"id": f"w-{rank}", "rank": rank, "word": row["word"].strip()}
            if row.get("roman", "").strip():
                w["roman"] = row["roman"].strip()
            w["pos"] = row["pos"].strip()
            w["gloss"] = row["gloss"].strip()
            w["example"] = row["example"].strip()
            if row.get("example_roman", "").strip():
                w["exampleRoman"] = row["example_roman"].strip()
            w["exampleEn"] = row["example_en"].strip()
            for field, name in (("audio", f"w-{rank}.mp3"), ("exampleAudio", f"w-{rank}-ex.mp3")):
                if (audio_dir / name).exists():
                    w[field] = f"audio/{lang}/vocab/{name}"
            words.append(w)
    ranks = [w["rank"] for w in words]
    if len(set(ranks)) != len(ranks):
        raise SystemExit(f"error: duplicate ranks in {src}")
    words.sort(key=lambda w: w["rank"])
    out = {"language": lang, "bands": [b for b in BANDS if b <= len(words)] or [len(words)],
           "words": words}
    dst = DOCS / "data" / f"vocab-{lang}.json"
    dst.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{lang}: {len(words)} words -> {dst.relative_to(ROOT)}")


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "Farsi")
