#!/usr/bin/env python3
"""industry.py: look up a starting point for a product's industry.

    python3 industry.py QUERY...          best matches with direction, fonts, seed color and what to avoid
    python3 industry.py QUERY --json      the same as JSON
    python3 industry.py --list [--group TEXT]
    python3 industry.py --version

QUERY may be Thai or English: "สปา", "thai massage", "ระบบรถรับส่งพนักงาน", "fintech".
Standard library only; no network. Reads ../references/industries.json.

Each entry is a starting point written from general design practice, not market research.
Run `uicolor.py brand <seed>` for accessible color roles and `examples-research` to check the real market.
"""
import json, sys
from pathlib import Path

TOOL_VERSION = "0.23.0"  # Hikari version
DATA = Path(__file__).resolve().parent.parent / "references" / "industries.json"


def load():
    return json.loads(DATA.read_text(encoding="utf-8"))


def terms(e):
    t = [e["id"].replace("-", " "), e["th"], e["en"]] + e.get("aliases", [])
    return [x.casefold() for x in t if x]


def score(e, q, tokens):
    s = 0
    for t in terms(e):
        if q == t: s += 100
        elif len(q) >= 2 and q in t: s += 50
        elif len(t) >= 2 and t in q: s += 40       # "ทำเว็บร้านนวด" contains "ร้านนวด"
    hay = " ".join(terms(e) + [e["group"].casefold()] + [w.casefold() for w in e["words"]])
    for tok in tokens:
        if len(tok) >= 2 and tok in hay: s += 10
    avoid = " ".join(e["avoid"]).casefold()
    for tok in tokens:
        if len(tok) >= 4 and tok in avoid: s += 2
    return s


def show(e, n=None):
    f = e["fonts"]
    fonts = ", ".join(f"{k}: {v}" for k, v in f.items())
    here = Path(__file__).resolve().parent
    print(f"{e['en']} / {e['th']}  [{e['id']}]  ({e['group']})")
    print(f"  direction : {e['direction']}  (see references/visual-directions.md)")
    print(f"  brand words: {', '.join(e['words'])}")
    print(f"  fonts     : {fonts}  (Thai + Latin)")
    print(f"  seed color: {e['seed']}  ->  python3 {here / 'uicolor.py'} brand \"{e['seed']}\"")
    print("  avoid     :")
    for a in e["avoid"]:
        print(f"    - {a}")


def main(argv):
    if "--version" in argv:
        print(TOOL_VERSION); return 0
    if not DATA.exists():
        print(f"industry: {DATA} not found", file=sys.stderr); return 2
    d = load()
    items = d["industries"]
    as_json = "--json" in argv
    if "--list" in argv:
        g = None
        if "--group" in argv:
            i = argv.index("--group")
            g = argv[i + 1].casefold() if i + 1 < len(argv) else None
        for e in items:
            if g and g not in e["group"].casefold(): continue
            print(f"{e['id']:26} {e['th']} / {e['en']}  [{e['group']}]")
        return 0
    words = [a for a in argv if not a.startswith("--")]
    if not words:
        print(__doc__); return 2
    q = " ".join(words).casefold()
    tokens = [w.casefold() for w in words]
    ranked = sorted(((score(e, q, tokens), e) for e in items), key=lambda x: -x[0])
    top = ranked[0][0]
    hits = [(s, e) for s, e in ranked if s > 0 and s >= max(10, top * 0.3)][:3]
    if not hits:
        print(f"industry: no match for '{q}'. Try --list, or use the closest direction in visual-directions.md.", file=sys.stderr)
        return 1
    if as_json:
        print(json.dumps([e for _, e in hits], ensure_ascii=False, indent=1)); return 0
    for k, (s, e) in enumerate(hits):
        if k: print()
        show(e)
    print("\nStarting points, not market research. Verify with examples-research.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
