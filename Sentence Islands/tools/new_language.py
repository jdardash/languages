"""Start a new language: make its Sentence Islands folder with empty CSVs.

    python new_language.py Portuguese
    python new_language.py Farsi --family      # adds topics.csv for the Family page

The language must already be registered in build_site_data.LANGS (label,
BCP 47 tag, voices, Whisper code, FSI hours). Existing files are never
overwritten. Next: write the content to Sentence Islands/AUTHORING.md, then
run build_language.py.
"""
import argparse

from build_site_data import LANGS, ROOT

HEADERS = {
    "sentences.csv": "id,topic,english,target,roman,box,due,misses,notes",
    "vocab.csv": "rank,word,roman,pos,gloss,example,example_roman,example_en",
}
NOTES = """# {label} content notes

Lines to check with a native speaker (a tutor, or family), and why each one is uncertain.
Register used, romanization scheme (if any), and sources consulted.
"""


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", help="language folder name, e.g. Portuguese")
    ap.add_argument("--family", action="store_true", help="also create topics.csv for Family-page visits")
    args = ap.parse_args()
    if args.folder not in LANGS:
        raise SystemExit(f"error: {args.folder} is not registered. Add a course_lang(...) entry to "
                         f"LANGS in build_site_data.py first (registered: {', '.join(sorted(LANGS))}).")
    meta = LANGS[args.folder]
    folder = ROOT / "Sentence Islands" / args.folder
    folder.mkdir(parents=True, exist_ok=True)
    files = dict(HEADERS)
    if args.family:
        files["topics.csv"] = "topic,title,activity"
    files["CONTENT-NOTES.md"] = NOTES.format(label=meta["label"]).rstrip("\n")
    for name, body in files.items():
        path = folder / name
        if path.exists():
            print(f"kept     {path.relative_to(ROOT)}")
            continue
        path.write_text(body + "\n", encoding="utf-8", newline="\n")
        print(f"created  {path.relative_to(ROOT)}")
    print(f"\nNext for {meta['label']} ({meta['bcp47']}, voices {meta['voices']}):\n"
          f"  1. Write the content following Sentence Islands/AUTHORING.md\n"
          f"  2. python \"Sentence Islands/tools/build_language.py\" {args.folder}\n"
          f"  3. On the site's Today page, pick {meta['label']} and press Starting from zero")


if __name__ == "__main__":
    main()
