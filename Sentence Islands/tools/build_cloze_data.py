"""Build cloze-production cards from the frequency deck's own examples.

Each vocab entry whose example sentence contains the headword becomes a cloze:
the word is blanked, the learner produces it from sentence context. This is
the production step the recognition-first deck lacks; using the deck's own
examples keeps register matched and needs no external corpus.

Input:  ../../docs/data/vocab-<lang>.json
Output: ../../docs/data/cloze-<lang>.json
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE / ".." / ".." / "docs" / "data"
# Scripts written without spaces between words: Japanese kana, CJK ideographs, Thai.
NO_SPACES = re.compile(r"[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]")


def build(lang="spanish"):
    deck = json.loads((DATA / f"vocab-{lang}.json").read_text(encoding="utf-8"))
    # The page tags the sentence with the language so fonts and direction follow.
    site = DATA / f"{lang}.json"
    bcp47 = json.loads(site.read_text(encoding="utf-8")).get("bcp47") if site.exists() else None
    items = []
    skipped = 0
    for w in deck["words"]:
        example = w.get("example", "")
        word = w["word"]
        # Match the headword as a whole token, case-insensitive, NFC both sides.
        # Chinese, Japanese and Thai have no spaces, so there the headword is
        # found anywhere in the sentence.
        head = re.escape(unicodedata.normalize("NFC", word))
        if NO_SPACES.search(word):
            pattern = re.compile(head)
        else:
            pattern = re.compile(rf"(?<![\wÀ-ſ]){head}(?![\wÀ-ſ])", re.IGNORECASE)
        m = pattern.search(unicodedata.normalize("NFC", example))
        if not m:
            skipped += 1
            continue
        blanked = pattern.sub("____", example, count=1)
        items.append({
            "id": f"z-{w['id']}",
            "rank": w["rank"],
            "text": blanked,
            "answer": m.group(0),
            "en": w.get("exampleEn", ""),
            "gloss": w.get("gloss", ""),
        })
    out = DATA / f"cloze-{lang}.json"
    out.write_text(
        json.dumps({"language": lang, "bcp47": bcp47, "items": items}, ensure_ascii=False, indent=1),
        encoding="utf-8", newline="\n",
    )
    print(f"wrote {out.name}: {len(items)} cloze cards ({skipped} words without a usable example)")


main = build

if __name__ == "__main__":
    build(*sys.argv[1:])
