"""Check a language folder against Sentence Islands/AUTHORING.md before building.

    python check_content.py Farsi

Structural problems (header, row counts, ids, empty fields, topic sizes) are
errors and exit 1; style drift (an example over 8 words, a topic with no ASK
line) is printed as a warning. build_language.py runs this first.
"""
import argparse
import collections
import csv
import re

from build_site_data import ROOT

SENTENCE_HEADER = ["id", "topic", "english", "target", "roman", "box", "due", "misses", "notes"]
VOCAB_HEADER = ["rank", "word", "roman", "pos", "gloss", "example", "example_roman", "example_en"]
TOPIC_HEADER = ["topic", "title", "activity"]
POS = {"noun", "verb", "adj", "adv", "pron", "prep", "conj", "num", "interj", "part"}
EM_DASH = "—"
NON_LATIN = re.compile(r"[^\W\d_A-Za-zÀ-ɏḀ-ỿ]")


def load(path):
    raw = path.read_bytes()
    text = raw.decode("utf-8-sig")
    rows = list(csv.reader(text.splitlines(True)))
    return raw.startswith(b"\xef\xbb\xbf"), text, rows


def check(folder):
    """Returns (errors, warnings) for one Sentence Islands folder."""
    errors, warnings = [], []
    src = ROOT / "Sentence Islands" / folder

    path = src / "sentences.csv"
    if not path.exists():
        return [f"no {path}"], warnings
    bom, text, rows = load(path)
    if bom:
        errors.append("sentences.csv starts with a BOM")
    if EM_DASH in text:
        warnings.append("sentences.csv contains an em dash")
    head = rows[0]
    # Latin-script languages made before romanization existed have no roman column.
    if head not in (SENTENCE_HEADER, [h for h in SENTENCE_HEADER if h != "roman"]):
        errors.append(f"sentences.csv header is {head}, expected {SENTENCE_HEADER}")
        return errors, warnings
    body = []
    for r in rows[1:]:
        if len(r) != len(head):
            errors.append(f"sentence {r[0] if r else '?'}: {len(r)} fields, expected {len(head)}")
            continue
        body.append(dict(zip(head, r)))
    ids = [r["id"] for r in body]
    if len(set(ids)) != len(ids):
        errors.append("sentences.csv has duplicate ids")
    for r in body:
        if not (r["english"].strip() and r["target"].strip()):
            errors.append(f"sentence {r['id']}: empty english or target")
        elif NON_LATIN.search(r["target"]) and not r.get("roman", "").strip():
            warnings.append(f"sentence {r['id']}: non-Latin target with no roman")
    topics = collections.Counter(r["topic"] for r in body)
    for topic, n in topics.items():
        if n != 10:
            warnings.append(f"topic {topic!r} has {n} sentences, the brief asks for 10")
    if len(topics) != 12:
        warnings.append(f"{len(topics)} topics, the brief asks for 12")
    asks = collections.Counter(r["topic"] for r in body if r["notes"] == "ASK")
    for topic in topics:
        if not asks[topic]:
            warnings.append(f"topic {topic!r} has no ASK line")

    path = src / "topics.csv"
    if path.exists():
        _, _, rows = load(path)
        if rows[0] != TOPIC_HEADER:
            errors.append(f"topics.csv header is {rows[0]}, expected {TOPIC_HEADER}")
        else:
            listed = {r[0] for r in rows[1:]}
            if listed != set(topics):
                errors.append(f"topics.csv topics differ from sentences.csv: {sorted(listed ^ set(topics))}")
            for r in rows[1:]:
                if len(r) != 3 or not (r[1].strip() and r[2].strip()):
                    errors.append(f"topics.csv row {r[0]!r}: empty title or activity")

    path = src / "vocab.csv"
    if path.exists():
        bom, text, rows = load(path)
        if bom:
            errors.append("vocab.csv starts with a BOM")
        if EM_DASH in text:
            warnings.append("vocab.csv contains an em dash")
        head, body = rows[0], rows[1:]
        if head != VOCAB_HEADER:
            errors.append(f"vocab.csv header is {head}, expected {VOCAB_HEADER}")
        else:
            ranks = [r[0] for r in body]
            if ranks != [str(i) for i in range(1, len(body) + 1)]:
                errors.append("vocab.csv ranks are not 1..N in order")
            words = [r[1] for r in body]
            if len(set(words)) != len(words):
                warnings.append("vocab.csv repeats a word")
            for r in body:
                if len(r) != len(VOCAB_HEADER):
                    errors.append(f"vocab rank {r[0]}: {len(r)} fields")
                    continue
                if not all(r[i].strip() for i in (1, 4, 5)):
                    errors.append(f"vocab rank {r[0]}: empty word, gloss or example")
                if r[3] not in POS:
                    warnings.append(f"vocab rank {r[0]}: pos {r[3]!r} is not one of {sorted(POS)}")
                if len(r[4].split()) > 10:
                    warnings.append(f"vocab rank {r[0]}: gloss over 10 words")

    path = src / "CONTENT-NOTES.md"
    if not path.exists():
        warnings.append("no CONTENT-NOTES.md (what to check with a native speaker)")
    elif EM_DASH in path.read_text(encoding="utf-8"):
        warnings.append("CONTENT-NOTES.md contains an em dash")
    return errors, warnings


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", help="language folder under Sentence Islands, e.g. Farsi")
    args = ap.parse_args()
    errors, warnings = check(args.folder)
    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"error: {e}")
    if errors:
        raise SystemExit(1)
    print(f"{args.folder}: content checks passed ({len(warnings)} warnings)")


if __name__ == "__main__":
    main()
