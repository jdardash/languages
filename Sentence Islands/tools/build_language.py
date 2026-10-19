"""Build everything the site needs for one language, in the right order.

    python build_language.py Farsi
    python build_language.py Farsi --no-audio     # data only, e.g. offline

1. Sentence audio with the registry's voices (build_audio.py; cached, so only
   new or changed sentences are synthesized).
2. docs/data/<id>.json, copying the clips (build_site_data.py).
3. docs/data/vocab-<id>.json, if the folder has a vocab.csv (build_vocab_data.py),
   and cloze cards blanked from its examples (build_cloze_data.py).
4. Word and example audio for the deck (build_vocab_audio.py).

Content is checked first (check_content.py); errors stop the build.
A language must be registered in build_site_data.LANGS and have a folder made
by new_language.py with content written to Sentence Islands/AUTHORING.md.
"""
import argparse
import subprocess
import sys
from pathlib import Path

import build_cloze_data
import build_site_data
import build_vocab_data
import check_content
from build_site_data import LANGS, ROOT

TOOLS = Path(__file__).resolve().parent


def run(*args: str) -> None:
    print("+ python", " ".join(args), flush=True)
    subprocess.run([sys.executable, *args], check=True, cwd=TOOLS)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", choices=sorted(LANGS), help="language folder under Sentence Islands")
    ap.add_argument("--no-audio", action="store_true", help="skip speech synthesis")
    args = ap.parse_args()
    meta = LANGS[args.folder]
    src = ROOT / "Sentence Islands" / args.folder
    if not (src / "sentences.csv").exists():
        raise SystemExit(f"error: no {src / 'sentences.csv'}; run new_language.py {args.folder} first")
    errors, warnings = check_content.check(args.folder)
    for w in warnings:
        print(f"warning: {w}")
    if errors:
        for e in errors:
            print(f"error: {e}")
        raise SystemExit(f"content check failed (python check_content.py {args.folder})")

    if not args.no_audio:
        run("build_audio.py", args.folder, "--voice", meta["voices"])
    build_site_data.build(args.folder)
    if (src / "vocab.csv").exists():
        build_vocab_data.build(args.folder)
        build_cloze_data.build(meta["id"])
        if not args.no_audio:
            run("build_vocab_audio.py", meta["id"], "--voice", meta["voices"])
    print(f"done: {meta['label']} is on the site (serve docs/ and pick it on Today)")


if __name__ == "__main__":
    main()
