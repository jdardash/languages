"""Curated Wikimedia Commons images for concrete nouns in the core deck.

    python fetch_images.py spanish --search manzana        # print candidates
    python fetch_images.py spanish --fetch                 # download curated CSV

Curation lives in images-<lang>.csv (id,word,commons_title): run --search per
word, paste the chosen File: title into the CSV, then --fetch downloads 512px
thumbnails, converts to WebP under docs/img/vocab/<lang>/, records attribution
in docs/data/image-credits-<lang>.json, and adds image paths to the deck JSON.
Prefer PD/CC0 over CC BY over CC BY-SA; never NC/ND.
"""
from __future__ import annotations

import argparse
import csv
import html
import io
import json
import re
import sys
import time
from pathlib import Path

import requests


def _get_with_retry(url, **kw):
    N = 40
    for attempt in range(N):
        r = requests.get(url, **kw)
        if r.status_code != 429:
            r.raise_for_status()
            return r
        print(f"  429, waiting 45s (attempt {attempt + 1}/{N})...", file=sys.stderr, flush=True)
        time.sleep(45)
    r.raise_for_status()
    return r

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

REPO = Path(__file__).resolve().parents[2]
DOCS = REPO / "docs"
API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "languages-site-image-curation (personal study project)"}


def die(msg: str) -> None:
    print(f"error: {msg}", file=sys.stderr)
    raise SystemExit(1)


def api_get(params: dict) -> dict:
    r = _get_with_retry(API, params={"format": "json", **params}, headers=HEADERS, timeout=30)
    return r.json()


def meta_field(info: dict, name: str) -> str:
    raw = info.get("extmetadata", {}).get(name, {}).get("value", "") or ""
    return html.unescape(re.sub(r"<[^>]+>", "", raw)).strip()


def search(word: str) -> None:
    data = api_get({
        "action": "query", "generator": "search", "gsrsearch": word,
        "gsrnamespace": "6", "gsrlimit": "8", "prop": "imageinfo",
        "iiprop": "url|extmetadata", "iiurlwidth": "320",
    })
    pages = (data.get("query") or {}).get("pages") or {}
    if not pages:
        print("no results")
        return
    for p in sorted(pages.values(), key=lambda p: p.get("index", 99)):
        info = (p.get("imageinfo") or [{}])[0]
        license_ = meta_field(info, "LicenseShortName") or "?"
        author = meta_field(info, "Artist") or "?"
        print(f"{p['title']}\n    license: {license_:<14} author: {author[:60]}\n    {info.get('thumburl', '')}")


def fetch(lang: str) -> None:
    try:
        from PIL import Image
    except ImportError:
        die("Pillow is not installed:  python -m pip install Pillow")

    csv_path = Path(__file__).parent / f"images-{lang}.csv"
    if not csv_path.exists():
        die(f"missing {csv_path} - curate some rows first (id,word,commons_title)")
    rows = [r for r in csv.DictReader(csv_path.open(encoding="utf-8-sig")) if (r.get("commons_title") or "").strip()]
    if not rows:
        die("no curated rows in the CSV yet")

    deck_path = DOCS / "data" / f"vocab-{lang}.json"
    deck = json.loads(deck_path.read_text(encoding="utf-8"))
    by_id = {w["id"]: w for w in deck["words"]}

    img_dir = DOCS / "img" / "vocab" / lang
    img_dir.mkdir(parents=True, exist_ok=True)
    credits = []

    for row in rows:
        wid, title = row["id"].strip(), row["commons_title"].strip()
        if wid not in by_id:
            die(f"{wid} is not in the deck")
        data = api_get({
            "action": "query", "titles": title, "prop": "imageinfo",
            "iiprop": "url|extmetadata", "iiurlwidth": "512",
        })
        pages = list((data.get("query") or {}).get("pages", {}).values())
        info = (pages[0].get("imageinfo") if pages else None) or None
        if not info:
            die(f"no imageinfo for {title}")
        info = info[0]
        license_ = meta_field(info, "LicenseShortName")
        if any(bad in license_.upper() for bad in ("NC", "ND")):
            die(f"{title} is {license_} - NC/ND is not usable here")

        img_bytes = _get_with_retry(info["thumburl"], headers=HEADERS, timeout=60).content
        out = img_dir / f"{wid}.webp"
        Image.open(io.BytesIO(img_bytes)).convert("RGB").save(out, "WEBP", quality=80)
        time.sleep(0.5)
        by_id[wid]["image"] = f"img/vocab/{lang}/{wid}.webp"
        credits.append({
            "id": wid, "word": by_id[wid]["word"], "file": title,
            "author": meta_field(info, "Artist"), "license": license_ or "public domain",
            "source": info.get("descriptionurl", ""),
        })
        print(f"{wid} <- {title} ({license_ or 'PD'}, {out.stat().st_size // 1024} KB)")

    (DOCS / "data" / f"image-credits-{lang}.json").write_text(
        json.dumps({"language": lang, "images": credits}, ensure_ascii=False, indent=1), encoding="utf-8")
    deck_path.write_text(json.dumps(deck, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(credits)} images, credits and deck rewritten")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("lang")
    ap.add_argument("--search", metavar="WORD")
    ap.add_argument("--fetch", action="store_true")
    args = ap.parse_args()
    if args.search:
        search(args.search)
    elif args.fetch:
        fetch(args.lang)
    else:
        ap.error("give --search WORD or --fetch")


if __name__ == "__main__":
    main()
