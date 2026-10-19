"""Emit docs/data/<lang>.json, copy audio, and sync method docs for the site.

Usage: python "Sentence Islands/tools/build_site_data.py" Spanish

sentences.csv stays the single source of truth for content; this script is the
only bridge between the Python tooling and the static site. Re-run it after
editing any sentence list or method document.
"""
import csv
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
LANGS = {
    "Spanish": {
        "id": "spanish", "label": "Spanish", "bcp47": "es-419",
        "book": {"title": "Complete Spanish Step-by-Step - Bregstein",
                 "free": "Language Transfer Complete Spanish (free audio course)"},
        "resources": [
            {"label": "Dreaming Spanish - graded comprehensible input, 7,000+ videos",
             "url": "https://www.dreamingspanish.com/", "kind": "video"},
            {"label": "Language Transfer Complete Spanish - 90 audio tracks, absolute-beginner spine",
             "url": "https://www.languagetransfer.org/complete-spanish", "kind": "listening"},
            {"label": "FSI / Peace Corps Spanish - public domain, with audio",
             "url": "https://www.livelingua.com/courses/spanish", "kind": "listening"},
            {"label": "italki - book tutor sessions (send the standing instruction first)",
             "url": "https://www.italki.com/", "kind": "tutor"},
        ],
    },
    "French": {
        "id": "french", "label": "French", "bcp47": "fr-FR",
        "book": {"title": "Assimil New French with Ease",
                 "free": "FSI French Basic (livelingua.com)"},
        "resources": [
            {"label": "InnerFrench - intermediate podcast with transcripts",
             "url": "https://innerfrench.com/", "kind": "listening"},
            {"label": "FSI French Basic - public domain, with audio",
             "url": "https://www.livelingua.com/courses/french", "kind": "listening"},
            {"label": "italki - book tutor sessions (send the standing instruction first)",
             "url": "https://www.italki.com/", "kind": "tutor"},
        ],
    },
    "Farsi": {
        "id": "farsi", "label": "Farsi", "bcp47": "fa-IR", "dir": "rtl",
        "book": {"title": "Pimsleur Farsi Persian, or Mango Persian free through a library card",
                 "free": "Easy Persian (easypersian.com, free lessons)"},
        "resources": [
            {"label": "Pimsleur Farsi Persian - 30-minute spoken lessons, 7-day trial",
             "url": "https://www.pimsleur.com/learn-farsi-persian/", "kind": "listening"},
            {"label": "Chai and Conversation - spoken vs written Persian explained, free YouTube channel",
             "url": "https://www.chaiandconversation.com/", "kind": "listening"},
            {"label": "Easy Persian - free lessons in Persian as spoken in Iran",
             "url": "https://www.easypersian.com/", "kind": "reading"},
            {"label": "italki - Persian tutors (send the standing instruction first)",
             "url": "https://www.italki.com/", "kind": "tutor"},
        ],
        "fsiHours": 1760,
        "soundCheck": "Self-check: do kh and gh, and â and a, sound different to you now, and can you "
                      "sound out a short word in Persian script? There is no pairs trainer for Farsi; the "
                      "audio course and your grandparents carry the sounds. Ask one of them to say five "
                      "words from the family list and repeat each one back.",
        "statements": {0: [
            {"id": "p0-fa-kh", "text": "I hear kh and gh apart: khâb (sleep), ghâb (frame)"},
            {"id": "p0-fa-aa", "text": "I hear â and a apart: kâr (work), kar (deaf)"},
            {"id": "p0-fa-script", "text": "I can sound out a short word written in Persian script, slowly"},
            {"id": "p0-echo", "text": "I can repeat a short unfamiliar phrase right after hearing it"},
        ]},
        "checklists": "heritage",
    },
    "Tagalog": {
        "id": "tagalog", "label": "Tagalog", "bcp47": "fil-PH",
        "book": {"title": "Mango Filipino (Tagalog), free through a library card, or Pimsleur Tagalog",
                 "free": "Comprehensible Tagalog Podcast (tagalogpodcast.com)"},
        "resources": [
            {"label": "Mango Filipino (Tagalog) - free with an LA Public Library card",
             "url": "https://www.lapl.org/bn/node/59352", "kind": "listening"},
            {"label": "Pimsleur Tagalog - 60 spoken lessons, 7-day trial",
             "url": "https://www.pimsleur.com/learn-tagalog/", "kind": "listening"},
            {"label": "Comprehensible Tagalog Podcast - 300+ episodes with transcripts",
             "url": "https://www.tagalogpodcast.com/", "kind": "listening"},
            {"label": "Super Easy Filipino - street interviews with subtitles",
             "url": "https://www.youtube.com/playlist?list=PLA5UIoabheFPuDJfl2d7A9Me58MmsKy50", "kind": "video"},
            {"label": "italki - Tagalog tutors (send the standing instruction first)",
             "url": "https://www.italki.com/", "kind": "tutor"},
        ],
        "fsiHours": 1760,
        "soundCheck": "Self-check: do you hear where the stress falls (búkas, tomorrow; bukás, open) and "
                      "the catch at the end of batà (child) and hindî (no)? There is no pairs trainer for "
                      "Tagalog; the audio course and your grandparents carry the sounds. Ask one of them "
                      "to say five words from the family list and repeat each one back.",
        "statements": {0: [
            {"id": "p0-tl-stress", "text": "I hear where the stress falls: búkas (tomorrow), bukás (open)"},
            {"id": "p0-tl-glottal", "text": "I hear the catch at the end of batà (child) and hindî (no)"},
            {"id": "p0-tl-ng", "text": "I can start a word with ng: ngayon, ngiti"},
            {"id": "p0-echo", "text": "I can repeat a short unfamiliar phrase right after hearing it"},
        ]},
        "checklists": "heritage",
    },
}
LANGS["Spanish"]["fsiHours"] = LANGS["French"]["fsiHours"] = 1200

# TTS voices (edge-tts, rotated across items) and Whisper codes for every
# registered language; build_language.py and transcribe_media.py read these.
for _folder, _voices, _whisper in (
        ("Spanish", "es-MX-JorgeNeural,es-MX-DaliaNeural", "es"),
        ("French", "fr-FR-DeniseNeural,fr-FR-HenriNeural", "fr"),
        ("Farsi", "fa-IR-DilaraNeural,fa-IR-FaridNeural", "fa"),
        ("Tagalog", "fil-PH-BlessicaNeural,fil-PH-AngeloNeural", "tl")):
    LANGS[_folder].update(voices=_voices, whisper=_whisper)

ITALKI = {"label": "italki - book tutor sessions (send the standing instruction first)",
          "url": "https://www.italki.com/", "kind": "tutor"}


def course_lang(lang_id, label, bcp47, voices, whisper, fsi_hours, book=None, links=(), rtl=False):
    """A language registered ahead of its content: when its Sentence Islands
    folder exists, build_language.py builds it with no further code."""
    meta = {"id": lang_id, "label": label, "bcp47": bcp47, "voices": voices, "whisper": whisper,
            "fsiHours": fsi_hours,
            "resources": [{"label": t, "url": u, "kind": k} for t, u, k in links] + [ITALKI]}
    if book:
        meta["book"] = {"title": book[0], "free": book[1]}
    if rtl:
        meta["dir"] = "rtl"
    return meta


# The rest of the lifetime list (notes/heritage-and-lifetime-plan.md), in the
# order that saves the most work. FSI hours are class plus self-study to ~C1.
LIVELINGUA = "https://www.livelingua.com"
LANGS.update({
    "Portuguese": course_lang(
        "portuguese", "Portuguese", "pt-BR", "pt-BR-FranciscaNeural,pt-BR-AntonioNeural", "pt", 960,
        ("Colloquial Portuguese of Brazil (Routledge)", "FSI Portuguese Programmatic Course"),
        [("FSI Portuguese Programmatic Course - public domain, Brazilian, with audio", LIVELINGUA, "listening")]),
    # Urdu script first (Hindi-Urdu/README.md): Farsi's script carries over.
    "Hindi-Urdu": course_lang(
        "hindi-urdu", "Hindi-Urdu", "ur-PK", "ur-PK-UzmaNeural,ur-PK-AsadNeural", "ur", 1760,
        ("Colloquial Urdu (2nd ed.) - Bhatia and Koul", "FSI Hindi Active Introduction"),
        [("A Door Into Hindi - free 24-unit course, Hindi and Urdu subtitles", "https://tajhindi.unc.edu", "listening"),
         ("UT Austin open Hindi textbooks (Creative Commons)", "https://hindi.la.utexas.edu/resources/textbooks/", "reading")],
        rtl=True),
    "Arabic": course_lang(
        "arabic", "Arabic", "ar-EG", "ar-EG-SalmaNeural,ar-EG-ShakirNeural", "ar", 3520,
        ("Mastering Arabic 1 - Wightwick and Gaafar", "Language Transfer Introduction to Arabic (Egyptian)"),
        [("Language Transfer - free audio course, Egyptian Arabic", "https://www.languagetransfer.org", "listening"),
         ("FSI Arabic courses - public domain, with audio", LIVELINGUA, "listening")], rtl=True),
    "Russian": course_lang(
        "russian", "Russian", "ru-RU", "ru-RU-SvetlanaNeural,ru-RU-DmitryNeural", "ru", 1760,
        ("The New Penguin Russian Course - Brown", "FSI Russian FAST course"),
        [("Russian with Max - comprehensible-input podcast", "https://russianwithmax.com", "listening"),
         ("FSI Russian FAST - public domain, with audio", LIVELINGUA, "listening")]),
    "Hebrew": course_lang(
        "hebrew", "Hebrew", "he-IL", "he-IL-HilaNeural,he-IL-AvriNeural", "he", 1760,
        ("Hebrew from Scratch, Part 1", "FSI Hebrew Basic Course"),
        [("Streetwise Hebrew - podcast on how Israelis really talk", "https://tlv1.fm/streetwisehebrew", "listening"),
         ("FSI Hebrew Basic - public domain, with audio", LIVELINGUA, "listening")], rtl=True),
    "Chinese": course_lang(
        "chinese", "Mandarin", "zh-CN", "zh-CN-XiaoxiaoNeural,zh-CN-YunxiNeural", "zh", 3520,
        ("Integrated Chinese, Volume 1 (4th ed.)", "FSI Standard Chinese: A Modular Approach"),
        [("FSI Standard Chinese - public domain, superb audio drilling", LIVELINGUA, "listening"),
         ("Pleco - the dictionary every learner uses", "https://www.pleco.com", "reading")]),
    "Japanese": course_lang(
        "japanese", "Japanese", "ja-JP", "ja-JP-NanamiNeural,ja-JP-KeitaNeural", "ja", 3520,
        ("Genki I (3rd ed.)", "Irodori (Japan Foundation, free)"),
        [("Irodori - the Japan Foundation's free course", "https://www.irodori.jpf.go.jp", "listening"),
         ("Tae Kim's Guide to Japanese Grammar - free grammar spine", "https://guidetojapanese.org", "reading")]),
    "Bengali": course_lang(
        "bengali", "Bengali", "bn-BD", "bn-BD-NabanitaNeural,bn-BD-PradeepNeural", "bn", 1760,
        ("Complete Bengali - Radice", "FSI Bengali Short Course"),
        [("FSI Bengali Short Course - public domain, with audio",
          LIVELINGUA + "/course/fsi/Bengali_Short_Course", "listening"),
         ("Peace Corps Bengali lessons (Bangladesh)",
          LIVELINGUA + "/course/peace-corps/Bengali_Language_Lessons", "listening")]),
    # Added for reach at a get-by level (notes/heritage-and-lifetime-plan.md):
    # about 250 million more people for the price of one hard language.
    "Swahili": course_lang(
        "swahili", "Swahili", "sw-TZ", "sw-TZ-RehemaNeural,sw-TZ-DaudiNeural", "sw", 1440,
        ("Complete Swahili - Russell (Teach Yourself)", "FSI Swahili Basic Course"),
        [("FSI Swahili Basic Course - public domain, mp3 per unit",
          LIVELINGUA + "/course/fsi/Swahili_Basic_Course", "listening"),
         ("Language Transfer Swahili - free audio course", "https://www.languagetransfer.org/swahili", "listening")]),
    "Turkish": course_lang(
        "turkish", "Turkish", "tr-TR", "tr-TR-EmelNeural,tr-TR-AhmetNeural", "tr", 1760,
        ("Complete Turkish - Pollard and Pollard (Teach Yourself)", "FSI Turkish Basic Course"),
        [("FSI Turkish Basic Course, Volume 1 - public domain, with audio",
          LIVELINGUA + "/course/fsi/Turkish_Basic_Course_(Volume_1)", "listening"),
         ("BBC Türkçe - news to read once past the basics", "https://www.bbc.com/turkce", "reading")]),
    # Northern (Hanoi) speech, the broadcast standard; the voices are northern too.
    # The FSI Vietnamese course teaches Southern speech, so the free course is DLI's.
    "Vietnamese": course_lang(
        "vietnamese", "Vietnamese", "vi-VN", "vi-VN-HoaiMyNeural,vi-VN-NamMinhNeural", "vi", 1760,
        ("Complete Vietnamese - Healy (Teach Yourself)", "DLI Vietnamese Basic Course (Hanoi)"),
        [("DLI Vietnamese Basic Course - public domain, Hanoi speech, with audio",
          LIVELINGUA + "/course/dli/Vietnamese_Language_Course_-_Basic_Course", "listening")]),
    # Taken to A2 only, to push reach to about 70% of the world: each is FSI
    # Category III, so A2 is about 440 hours, and few of its speakers are
    # reached by any language above (notes/heritage-and-lifetime-plan.md).
    "Amharic": course_lang(
        "amharic", "Amharic", "am-ET", "am-ET-MekdesNeural,am-ET-AmehaNeural", "am", 1760,
        ("Colloquial Amharic - Appleyard (Routledge)", "Peace Corps Ethiopia Amharic manual"),
        [("Peace Corps Amharic Language Training Manual - public domain, script from unit 1",
          LIVELINGUA + "/course/peace-corps/amharic-peace-corps-language-manual", "reading"),
         ("FSI Amharic Basic Course, Volume 1 - public domain, with audio",
          LIVELINGUA + "/course/fsi/amharic-basic-course---volume-1", "listening")]),
    "Thai": course_lang(
        "thai", "Thai", "th-TH", "th-TH-PremwadeeNeural,th-TH-NiwatNeural", "th", 1760,
        ("Complete Thai - Smyth (Teach Yourself)", "FSI Thai Basic Course"),
        [("FSI Thai Basic Course, Volume 1 - public domain, Bangkok Thai, with audio",
          LIVELINGUA + "/course/fsi/thai---basic-course-(volume-1)", "listening"),
         ("Peace Corps Thai language lessons - public domain, 13 audio tracks",
          LIVELINGUA + "/course/peace-corps/thai-language-lessons", "listening")]),
    # Spoken (colloquial) Tamil, which differs a lot from the written standard.
    "Tamil": course_lang(
        "tamil", "Tamil", "ta-IN", "ta-IN-PallaviNeural,ta-IN-ValluvarNeural", "ta", 1760,
        ("Colloquial Tamil - Annamalai and Asher (Routledge)", "Tamil Language in Context (UPenn, free)"),
        [("Tamil Language in Context - film-clip dialogues in spoken and written Tamil",
          "http://learn.tamilnlp.com", "video"),
         ("Open University Beginners' Tamil taster - about 4 hours, Creative Commons",
          "https://www.open.edu/openlearn/languages/beginners-tamil-taster-course/content-section-overview",
          "listening")]),
    "Indonesian": course_lang(
        "indonesian", "Indonesian", "id-ID", "id-ID-GadisNeural,id-ID-ArdiNeural", "id", 1440,
        ("Complete Indonesian - Byrnes and Nyimas", "DLI Indonesian Basic Course"),
        [("DLI Indonesian - six modules with audio", LIVELINGUA + "/project/dli/indonesian/bahasa", "listening"),
         ("Colloquial Jakartan Indonesian - Sneddon, open access",
          "https://openresearch-repository.anu.edu.au/handle/1885/146284", "reading")]),
})

# How far to take each language (notes/heritage-and-lifetime-plan.md, "Target
# levels"): C1 for the three used daily or with family, B2 for the two biggest
# reaches, B1 to get by, A2 to be polite. The site turns a level into hours
# (docs/js/plan.js).
TARGETS = {
    "spanish": "C1", "farsi": "C1", "tagalog": "C1",
    "chinese": "B2", "hindi-urdu": "B2",
    "arabic": "B1", "french": "B1", "portuguese": "B1", "indonesian": "B1", "russian": "B1",
    "bengali": "B1", "swahili": "B1", "turkish": "B1", "vietnamese": "B1",
    "japanese": "A2", "hebrew": "A2", "amharic": "A2", "thai": "A2", "tamil": "A2",
}
for _meta in LANGS.values():
    _meta["target"] = TARGETS[_meta["id"]]

# Family languages have no minimal-pairs trainer and a grandparent to rehearse
# for, so their daily lists swap pairs for the audio course and add the Family
# page. Phase 3 keeps the shared maintenance list.
HERITAGE_CHECKLISTS = {
    0: [
        {"id": "course", "label": "One audio course lesson, out loud - morning", "href": "input.html"},
        {"id": "drill", "label": "Family sentences - say them aloud", "href": "drill.html"},
        {"id": "family", "label": "Rehearse the next visit's phrases", "href": "family.html"},
        {"id": "input", "label": "Audio in dead time", "href": "input.html"},
    ],
    1: [
        {"id": "grammar", "label": "Course lesson out loud - morning", "href": "input.html"},
        {"id": "vocab", "label": "Core deck - reviews plus new words", "href": "vocab.html"},
        {"id": "drill", "label": "Island drill - say it out loud, evening", "href": "drill.html"},
        {"id": "family", "label": "One voice note or call in the language", "href": "family.html"},
        {"id": "input", "label": "Audio in dead time", "href": "input.html"},
    ],
    2: [
        {"id": "vocab", "label": "Core deck - production direction", "href": "vocab.html"},
        {"id": "drill", "label": "Island drill", "href": "drill.html"},
        {"id": "family", "label": "A call in the language, or this week's visit topic", "href": "family.html"},
        {"id": "input", "label": "Native input with captions", "href": "input.html"},
        {"id": "tutor", "label": "Tutor session prep - bring your worst sentences", "href": "index.html#tutor"},
    ],
}
HERITAGE_CTA = {0: {"href": "drill.html", "label": "Say the family sentences"}}

# Any language without a minimal-pairs trainer: the audio course carries the
# sound system, so phase 0 is course plus drill, with a sound check that does
# not assume Spanish contrasts.
COURSE_CHECKLISTS = {
    phase: [item for item in items if item["id"] != "family"]
    for phase, items in HERITAGE_CHECKLISTS.items()
}
COURSE_CHECKLISTS[0][1] = {"id": "drill", "label": "Island drill - say every sentence aloud", "href": "drill.html"}
COURSE_CTA = {0: {"href": "drill.html", "label": "Start island drill"}}
COURSE_SOUND_CHECK = ("Self-check: can you hear and copy the sounds your audio course keeps drilling, "
                      "and read the writing system slowly (or use one romanization consistently)? There "
                      "is no pairs trainer for this language yet; the course carries the sound system.")
COURSE_STATEMENTS = {0: [
    {"id": "p0-course-sounds", "text": "I hear and copy the sounds my course keeps drilling"},
    {"id": "p0-script", "text": "I can sound out a short written word, slowly"},
    {"id": "p0-survival", "text": "I can say ten survival phrases without looking"},
    {"id": "p0-echo", "text": "I can repeat a short unfamiliar phrase right after hearing it"},
]}
PRESETS = {"heritage": (HERITAGE_CHECKLISTS, HERITAGE_CTA), "course": (COURSE_CHECKLISTS, COURSE_CTA)}
OPTIONAL_KEYS = ("book", "dir", "fsiHours", "soundCheck", "statements", "target")
METHOD_DOCS = [
    ("notes/START-HERE.md", "start-here.md", "Start Here"),
    ("notes/heritage-and-lifetime-plan.md", "heritage-plan.md", "Grandparents, Routine and the Lifetime Plan"),
    ("notes/what-top-learners-do.md", "top-learners.md", "What Top Learners Do, and What to Take"),
    ("README.md", "overview.md", "Overview"),
    ("METHOD.md", "method.md", "The Method (Sentence Islands)"),
    ("notes/how-to-learn-languages.md", "how-to-learn-languages.md", "How To Learn Languages (Evidence)"),
    ("notes/polyglot-practices-research.md", "polyglot-practices.md", "What Top Learners Actually Do"),
    ("Sentence Islands/README.md", "sentence-islands.md", "Sentence Islands Pipeline"),
]


def build(folder_name: str) -> None:
    meta = LANGS[folder_name]
    src = ROOT / "Sentence Islands" / folder_name
    audio_src = src / "audio"
    audio_dst = DOCS / "audio" / meta["id"]
    audio_dst.mkdir(parents=True, exist_ok=True)
    sentences = []
    with open(src / "sentences.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            sid = row["id"].strip()
            entry = {"id": f"s-{sid}", "en": row["english"].strip(),
                     "target": row["target"].strip(), "topic": row["topic"].strip()}
            if (row.get("roman") or "").strip():
                entry["roman"] = row["roman"].strip()
            # notes = ASK marks a question to put to a grandparent on the Family page.
            if "ASK" in (row.get("notes") or ""):
                entry["ask"] = True
            for key, prefix in (("audio", "t"), ("promptAudio", "e")):
                clip = audio_src / f"{prefix}-{sid}.mp3"
                if clip.exists():
                    shutil.copy2(clip, audio_dst / clip.name)
                    entry[key] = f"audio/{meta['id']}/{clip.name}"
            sentences.append(entry)
    data_dir = DOCS / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    out = {"language": meta["id"], "label": meta["label"], "bcp47": meta["bcp47"],
           "resources": meta["resources"]}
    out.update({k: meta[k] for k in OPTIONAL_KEYS if k in meta})
    preset = meta.get("checklists")
    if preset is None and not (DOCS / "data" / f"pairs-{meta['id']}.json").exists():
        preset = "course"
    if preset:
        out["checklists"], out["cta"] = PRESETS[preset]
        out.setdefault("soundCheck", COURSE_SOUND_CHECK)
        out.setdefault("statements", COURSE_STATEMENTS)
    topics_csv = src / "topics.csv"
    if topics_csv.exists():
        with open(topics_csv, newline="", encoding="utf-8") as f:
            out["topics"] = [{"id": r["topic"].strip(), "title": r["title"].strip(),
                              "activity": r["activity"].strip()} for r in csv.DictReader(f)]
    out["sentences"] = sentences
    (data_dir / f"{meta['id']}.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    sync_method_docs()
    write_manifest()
    print(f"{meta['id']}: {len(sentences)} sentences, {len(out.get('topics', []))} topics")


def sync_method_docs() -> None:
    dst = DOCS / "method"
    dst.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name, _ in METHOD_DOCS:
        src = ROOT / src_name
        if src.exists():
            shutil.copy2(src, dst / dst_name)


def write_manifest() -> None:
    langs = [{"id": m["id"], "label": m["label"], "data": f"data/{m['id']}.json"}
             for m in LANGS.values()
             if (DOCS / "data" / f"{m['id']}.json").exists()]
    manifest = {"languages": langs,
                "methodDocs": [{"title": t, "file": f"method/{d}", "src": Path(s).name}
                                for s, d, t in METHOD_DOCS]}
    (DOCS / "data" / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "Spanish")
