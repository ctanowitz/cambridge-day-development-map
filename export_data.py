#!/usr/bin/env python3
"""
Writes data/developments.json for the map page from the "Cambridge Day
Developments" Google Sheet. Only reads the sheet, never changes it. Only rows
whose Subject is "primary" are used.

Each place is sorted into commercial, residential, academic, public or general by
having Claude read its articles (from the
WordPress exports in ../Development). The answers, with reasons, are kept in
place_types.json. To correct one, change its "type" there and add "locked": true;
otherwise a place is only looked at again when its set of articles changes.

A local data-refresh tool, not part of the page. It uses the Google login of the
sibling "Cambridge Day Restaurants" project and the spreadsheet id saved by
../Development/cambridgeday_developments.py. Run from anywhere:

    "../Cambridge Day Restaurants/venv/bin/python3" export_data.py
"""

import json
import os
import sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
RESTAURANTS = HERE.parent / "Cambridge Day Restaurants"
STATE = HERE.parent / "Development" / "developments_state.json"
OUT = HERE / "data" / "developments.json"
TYPES_FILE = HERE / "place_types.json"
TYPES = ("commercial", "residential", "academic", "public", "general")
RULES = 2  # raise this after changing PROMPT, so every place that isn't locked is read again

sys.dont_write_bytecode = True
sys.path[:0] = [str(RESTAURANTS), str(STATE.parent)]

PROMPT = """\
These are news articles from Cambridge Day, all about one place in the Cambridge, Massachusetts area.

Place: {name}
Address: {address}

{articles}

What is being built, planned, renovated or fought over at THIS place? Some articles also cover other \
places; ignore those. If plans changed over time, go by the most recent plan. Go down this list and \
choose the first that fits:
1. "residential": public, subsidized or affordable housing, whoever owns the land or used to own it \
(including former university property that is becoming affordable housing, and city lots planned for housing).
2. "academic": related to a university or college (MIT, Harvard, Lesley, Tufts and so on): it is owned, \
being developed, being sold or mainly used by the school. Includes dorms, classrooms, campus buildings, and \
housing, labs, shops or mixed projects the school itself is developing. Not academic: a private company's \
project that merely has a university tenant, partner or neighbor, or property the school has already sold \
to someone with other plans.
3. "public": parks, plazas, gardens, streets, paths, transit, public schools, libraries, courthouses, \
government buildings, city-owned community centers, public art, public parking, and other publicly owned \
facilities and land.
4. "residential": homes are the main use (apartments, condos, senior housing, shelters), even with some \
shops or community space on the ground floor.
5. "commercial": business is the main use (offices, labs, retail, restaurants, hotels, theaters and other \
entertainment run as businesses, private utility companies' facilities).
6. "general": homes and commercial space are both major parts; or it is something else (religious or \
nonprofit buildings); or the articles don't say what the use is.

Return ONLY a JSON object: {{"type": "...", "reason": "one short sentence with the facts from the articles"}}
"""


def sort_places(records: list[dict]) -> int:
    """Set each record's "type". Returns the number of places that could not be sorted."""
    from cambridgeday_developments import CLAUDE_MODEL, claude_json, load_articles, run_all

    places = defaultdict(list)
    for r in records:
        places[f"{r['lat']:.5f},{r['lng']:.5f}"].append(r)
    saved = json.loads(TYPES_FILE.read_text(encoding="utf-8")) if TYPES_FILE.exists() else {}
    save = lambda: TYPES_FILE.write_text(json.dumps(saved, indent=1, ensure_ascii=False, sort_keys=True), encoding="utf-8")
    urls = lambda rows: sorted({r["url"] for r in rows if r["url"]})

    # The newsroom's categories decide between commercial and residential, but WordPress has no
    # academic or public category, so those places are read too.
    def filed_as(rows):
        cats = {c for r in rows for c in r["categories"]}
        com, res = "Commercial Development" in cats, "Residential Development" in cats
        if com and res:  # usually different stories filed differently, so go by what they say
            return None
        return "commercial" if com else "residential" if res else None

    def current(key, rows):
        old = saved.get(key)
        return old and (old.get("locked") or (old["urls"] == urls(rows) and old.get("rules") == RULES))

    jobs = {k: (k, rows) for k, rows in places.items() if not current(k, rows)}
    failed = 0
    if jobs:
        for line in (RESTAURANTS / ".env").read_text().splitlines():
            k, eq, v = line.strip().removeprefix("export ").partition("=")
            if eq and k.strip() == "ANTHROPIC_API_KEY":
                os.environ.setdefault(k.strip(), v.strip().strip("'\""))
        from anthropic import Anthropic
        client = Anthropic(max_retries=5)
        texts = {a["url"]: a for a in load_articles(sorted(STATE.parent.glob("*.xml")))}

        def ask(job):
            _, rows = job
            rows = sorted(rows, key=lambda r: r["date"] or "", reverse=True)
            name = "; ".join(dict.fromkeys(r["name"] for r in rows if r["name"]))
            arts = [texts[u] for u in dict.fromkeys(r["url"] for r in rows) if u in texts]
            if not arts:
                raise ValueError("article text not in the exports")
            got = claude_json(client, CLAUDE_MODEL, PROMPT.format(
                name=name, address=rows[0]["address"], articles="\n\n".join(
                    f'<article date="{a["date"]}">\n{a["title"]}\n\n{a["text"]}\n</article>' for a in arts)), "{", "}")
            if got.get("type") not in TYPES:
                raise ValueError(f"unexpected type {got.get('type')!r}")
            return {"name": name, "address": rows[0]["address"], "type": got["type"],
                    "reason": got.get("reason", ""), "urls": urls(rows), "rules": RULES}

        print(f"Reading the articles for {len(jobs)} places")
        failed = run_all("Sorting", jobs, ask, saved, save, 8)
    for k, rows in places.items():
        got = saved.get(k, {})
        kind = got.get("type", "general")
        if not got.get("locked") and kind not in ("academic", "public"):
            kind = filed_as(rows) or kind
        if kind not in TYPES:
            sys.exit(f"{TYPES_FILE.name}: {k} has type {kind!r}; use one of {', '.join(TYPES)}. Nothing written.")
        for r in rows:
            r["type"] = kind
    print("Places:", dict(Counter(rows[0]["type"] for rows in places.values())))
    return failed


def main() -> int:
    from cambridgeday_restaurants import get_sheets_service

    sid = json.loads(STATE.read_text())["spreadsheet_id"]
    api = get_sheets_service(RESTAURANTS / "client_secret.json", RESTAURANTS / "token.json").spreadsheets()
    rows = api.values().get(spreadsheetId=sid, range="Developments!A:Z").execute(num_retries=5).get("values", [])
    if not rows:
        sys.exit("The sheet is empty. Nothing written.")
    header = rows[0]
    needed = ("Headline", "Address", "First Sentence", "Article", "Date", "Category", "Image", "Latitude",
              "Longitude", "Location Check", "Development", "Needs Checking", "Subject")
    missing = [h for h in needed if h not in header]
    if missing:
        sys.exit(f"The sheet no longer has these columns: {', '.join(missing)}. Nothing written.")

    records, no_coords, not_primary, unread, bad = [], 0, 0, [], []
    for n, row in enumerate(rows[1:], 2):
        r = dict(zip(header, row + [""] * (len(header) - len(row))))
        if not r["Latitude"].strip() or not r["Longitude"].strip():
            no_coords += 1
            continue
        if r["Subject"].strip().lower() != "primary":
            not_primary += 1
            if not r["Subject"].strip():
                unread.append(n)
            continue
        try:
            lat, lng = float(r["Latitude"]), float(r["Longitude"])
        except ValueError:
            bad.append(n)
            continue
        records.append({
            "name": r["Development"].strip() or None,
            "address": r["Address"] or None,
            "excerpt": r["First Sentence"] or None,
            "url": r["Article"] or None,
            "title": r["Headline"] or None,
            "image": r["Image"] or None,
            "date": r["Date"] or None,
            "categories": [c.strip() for c in r["Category"].split(",") if c.strip()],
            # Shown as "Approximate location" until someone clears the mark in the sheet.
            "approximate": bool(r["Needs Checking"].strip()) or r["Location Check"].startswith("Review"),
            "lat": lat,
            "lng": lng,
        })
    failed = sort_places(records)
    OUT.write_text(json.dumps(records, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {len(records)} rows to {OUT.name} ({no_coords} skipped, no coordinates; {not_primary} skipped, not primary)")
    if unread:
        print(f"Rows with no Subject yet (run ../Development/review_articles.py): {unread}")
    if bad:
        print(f"Skipped sheet rows with unreadable coordinates: {bad}")
    if failed:
        print(f"{failed} places could not be sorted and are shown as general; run again to retry them.")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
