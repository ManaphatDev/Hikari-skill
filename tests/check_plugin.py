#!/usr/bin/env python3
"""Structural self-check for the ui-craft plugin. Run from anywhere:

    python3 tests/check_plugin.py

Checks: manifest and skill frontmatter, every relative path a skill mentions exists,
JSON files parse, the two uicolor.py copies are identical, starter tokens pass contrast
in light and dark, and the brand generator passes for a spread of brand colors.
Exit code 1 on any failure.
"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKILLS = ROOT / "skills"
REFS = SKILLS / "ui" / "references"
problems = []


def fail(msg):
    problems.append(msg)
    print("FAIL", msg)


def ok(msg):
    print("ok  ", msg)


# manifest
manifest = json.loads((ROOT / ".claude-plugin" / "plugin.json").read_text(encoding="utf-8"))
if not re.fullmatch(r"[a-z0-9-]+", manifest.get("name", "")):
    fail("plugin name must be kebab-case")
else:
    ok(f"manifest {manifest['name']} {manifest.get('version')}")

# one skill, its guides and commands
path_re = re.compile(r"(?:\.\./)+[a-z-]+/[A-Za-z0-9/_.-]+\.(?:md|py|css|json|html|js|mjs)|(?:commands|references|scripts|examples|motion)/[A-Za-z0-9/_.-]+\.(?:md|py|css|json|html|js|mjs)")
ui = SKILLS / "ui"
text = (ui / "SKILL.md").read_text(encoding="utf-8")
m = re.match(r"---\nname: ui\ndescription: (.+)\n", text)
if not m or len(m.group(1)) > 500:
    fail("ui: frontmatter name must be ui and the description at most 500 characters")
else:
    ok(f"ui: description {len(m.group(1))} characters")
docs = [ui / "SKILL.md"] + sorted((ui / "commands").glob("*.md")) + sorted(ui.glob("references/*.md")) + sorted(ui.glob("references/*/GUIDE.md")) + sorted(ui.glob("references/*/references/*.md"))
for src in docs:
    guide_dir = src.parent.parent if src.parent.name == "references" and src.parent.parent.parent.name == "references" else src.parent
    bases = [src.parent, guide_dir, ui]
    for ref in sorted(set(path_re.findall(src.read_text(encoding="utf-8")))):
        if ref in ("docs/PRD.md",) or any((b / ref).resolve().exists() for b in bases):
            continue
        fail(f"{src.relative_to(ROOT)} references missing {ref}")
extra = sorted(p.name for p in SKILLS.iterdir() if p.is_dir() and p.name != "ui")
if extra:
    fail(f"only the ui skill may exist, found: {', '.join(extra)}")
ok(f"{len(docs)} skill documents checked, one skill")

# tool versions match the plugin version (copies in team repos are compared against them)
vers = {}
for tool in ["ui/references/review/scripts/uiscan.py", "ui/references/review/scripts/scan_diff.py", "ui/references/review/scripts/uimeasure.mjs", "ui/references/docs/scripts/check_docs.py", "ui/references/core/scripts/industry.py"]:
    m = re.search(r"TOOL_VERSION = ['\"]([^'\"]+)", (SKILLS / tool).read_text(encoding="utf-8"))
    vers[tool] = m.group(1) if m else None
bad_v = {t: v for t, v in vers.items() if v != manifest.get("version")}
fail(f"TOOL_VERSION differs from plugin.json {manifest.get('version')}: {bad_v}") if bad_v else ok(f"tool versions match the plugin ({manifest.get('version')})")

# industries.json: complete, valid, fonts real, every seed passes the brand generator; industry.py finds Thai and English
_ind = json.loads((REFS / "core" / "references" / "industries.json").read_text(encoding="utf-8"))
_dirs = {"calm-utility", "friendly-consumer", "editorial-content", "premium-restrained", "bold-youthful", "technical-precise"}
_vd = (REFS / "core" / "references" / "visual-directions.md").read_text(encoding="utf-8")
_items = _ind["industries"]; _probs = []
if len(_items) < 190 or _ind.get("count") != len(_items): _probs.append(f"count {len(_items)} / declared {_ind.get('count')}")
if len({e["id"] for e in _items}) != len(_items): _probs.append("duplicate ids")
for e in _items:
    if not re.fullmatch(r"#[0-9a-f]{6}", e.get("seed", "")): _probs.append(f"{e['id']}: seed")
    if e.get("direction") not in _dirs: _probs.append(f"{e['id']}: direction")
    if len(e.get("avoid", [])) < 2 or any(len(a) < 8 for a in e["avoid"]): _probs.append(f"{e['id']}: avoid")
    if not re.search(r"[\u0e00-\u0e7f]", e.get("th", "")) or not e.get("en") or not e.get("group") or len(e.get("words", [])) != 2: _probs.append(f"{e['id']}: names/group/words")
    for fam in e.get("fonts", {}).values():
        if fam not in _vd: _probs.append(f"{e['id']}: font {fam} not in visual-directions.md")
    r = subprocess.run([sys.executable, "-I", str(REFS / "core" / "scripts" / "uicolor.py"), "brand", e["seed"]], capture_output=True, text=True)
    if r.returncode != 0 or " FAIL " in r.stdout or " PASS " not in r.stdout: _probs.append(f"{e['id']}: brand generator")
fail(f"industries.json problems: {_probs[:8]} (+{max(0, len(_probs) - 8)})") if _probs else ok(f"industries.json: {len(_items)} industries valid, fonts listed, every seed passes uicolor brand")
_ind_tool = str(REFS / "core" / "scripts" / "industry.py")
for _q, _want in [("สปา", "spa"), ("ร้านนวดแผนไทย", "thai-massage"), ("ระบบรถรับส่งพนักงาน", "fleet-erp"), ("thai massage", "thai-massage"), ("fintech", None)]:
    r = subprocess.run([sys.executable, "-I", _ind_tool, _q, "--json"], capture_output=True, text=True)
    ids = [x["id"] for x in json.loads(r.stdout)] if r.returncode == 0 else []
    if _want and (not ids or ids[0] != _want): fail(f"industry.py '{_q}' -> {ids[:3]}, wanted {_want} first")
    if _want is None and not ids: fail(f"industry.py '{_q}' found nothing")
r = subprocess.run([sys.executable, "-I", _ind_tool, "zzzzqq"], capture_output=True, text=True)
fail("industry.py should exit 1 on no match") if r.returncode != 1 else ok("industry.py finds Thai and English queries and exits 1 on no match")

# screen transitions: the reference names all thirteen patterns and the demo is clean
_st = (REFS / "core" / "references" / "screen-transitions.md").read_text(encoding="utf-8")
_demo = (REFS / "core" / "examples" / "screen-transitions.html").read_text(encoding="utf-8")
_pats = ["Slide", "Fade", "Zoom", "Shared element", "Modal sheet", "Flip", "Circle reveal", "Card stack", "Shared axis Y", "Push + parallax", "Swipe-back", "Drawer", "Expand"]
_miss = [p for p in _pats if f"**{p}**" not in _st or f"name:'{p}'" not in _demo]
_miss += [x for x in ["prefers-reduced-motion", "inert", "aria-live"] if x not in _demo]
_scan = subprocess.run([sys.executable, "-I", str(REFS / "review" / "scripts" / "uiscan.py"), str(REFS / "core" / "examples" / "screen-transitions.html")], capture_output=True, text=True)
fail(f"screen transitions reference/demo incomplete: {_miss}") if _miss else ok("screen transitions: 13 patterns in the reference and the demo; demo has reduced-motion, inert and live status")
fail("screen-transitions demo has uiscan findings:\n" + _scan.stdout[-600:]) if _scan.returncode != 0 or "0 finding(s)" not in _scan.stdout else ok("screen-transitions demo: uiscan finds nothing")

# review Detailed report: the heuristic score rule and the template sections stay in step
_sk = (REFS / "review" / "GUIDE.md").read_text(encoding="utf-8")
_tp = (REFS / "review" / "references" / "report-template.md").read_text(encoding="utf-8")
_need_sk = ["Heuristic score", "| 4 | Checked and no finding |", "| 3 | Worst finding is severity 1 |", "| 2 | Worst finding is severity 2 |",
            "| 1 | Worst finding is severity 3 |", "| 0 | Worst finding is severity 4 |", "never use it as a gate", "4 × assessed"]
_need_tp = ["## Verdict", "## Heuristic score", "## Measured evidence", "## Findings by severity", "| H1 |", "320 | 390 | 1280", "Check after fixing"]
_miss = [x for x in _need_sk if x not in _sk] + [x for x in _need_tp if x not in _tp]
fail(f"review Detailed report incomplete: {_miss}") if _miss else ok("review Detailed report: score rule and template sections present")

# JSON
for jf in sorted(SKILLS.rglob("*.json")):
    try:
        json.loads(jf.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        fail(f"{jf.relative_to(ROOT)}: {e}")
ok("json files parse")

# identical tool copies
copies = sorted(SKILLS.rglob("uicolor.py"))
digests = {hashlib.sha256(p.read_bytes()).hexdigest() for p in copies}
if len(digests) != 1:
    fail("uicolor.py copies differ: " + ", ".join(str(p.relative_to(ROOT)) for p in copies))
else:
    ok(f"uicolor.py copies identical ({len(copies)})")

tool = str(REFS / "core" / "scripts" / "uicolor.py")
refs = REFS / "core" / "references"
r = subprocess.run([sys.executable, "-I", tool, "check", "--css", str(refs / "tokens.css"),
                    "--pairs", str(refs / "token-pairs.json")], capture_output=True, text=True)
if r.returncode:
    fail("starter tokens fail contrast:\n" + r.stdout)
else:
    ok("starter tokens pass contrast (light + dark)")

for brand in ["#0090ff", "#ffc53d", "#e5484d", "#10b981", "#6d28d9", "#111111", "#f5f5f5", "oklch(0.7 0.15 150)"]:
    r = subprocess.run([sys.executable, "-I", tool, "brand", brand], capture_output=True, text=True)
    if r.returncode or " FAIL " in r.stdout:
        fail(f"brand {brand} produced failing pairs")
ok("brand generator passes for 8 sample colors")

scan = str(REFS / "review" / "scripts" / "uiscan.py")
fx = REFS / "review" / "evals" / "files"
expect = {"signup.html": {"PASTE_BLOCKED", "INPUT_NO_LABEL", "FOCUS_REMOVED", "LOW_CONTRAST", "CLICKABLE_DIV", "SUBMIT_PREDISABLED"},
          "booking-home.html": {"ZOOM_DISABLED", "EMOJI_ICON_CONTROL", "GRADIENT_TEXT", "NESTED_CARD", "THAI_LETTER_SPACING"},
          "signup-v2.html": {"FOCUS_WEAK", "LOW_CONTRAST", "CLICKABLE_DIV"},
          "vibecoded.html": {"OFF_SCALE_SPACING", "GLOW_SHADOW", "HEAVY_WEIGHT", "EXCLAIM_COPY", "HYPE_COPY"}}
for name, rules in expect.items():
    r = subprocess.run([sys.executable, "-I", scan, str(fx / name), "--json"], capture_output=True, text=True)
    got = {x["rule"] for x in json.loads(r.stdout or "[]")}
    if not rules <= got:
        fail(f"uiscan missed {sorted(rules - got)} in {name}")
# no false positives on the clean lines of the AI-tell fixture (8/16/2 px, `!!` in a script)
r = subprocess.run([sys.executable, "-I", scan, str(fx / "vibecoded.html"), "--json"], capture_output=True, text=True)
hits = json.loads(r.stdout or "[]")
src = (fx / "vibecoded.html").read_text().splitlines()
fp = [h for h in hits if h["rule"] in ("OFF_SCALE_SPACING", "EXCLAIM_COPY") and any(k in src[h["line"] - 1] for k in (".ok", "p-[8px]", "<script"))]
if fp:
    fail(f"uiscan false positives in vibecoded.html: {[(h['line'], h['rule']) for h in fp]}")
ok("uiscan finds the planted issues in all fixtures")

# check_docs: a complete Thai PRD passes, a weak one fails on the planted gaps
cd = str(REFS / "docs" / "scripts" / "check_docs.py"); cf = REFS / "docs" / "evals" / "files"
good = subprocess.run([sys.executable, "-I", cd, str(cf / "prd-good-th.md")], capture_output=True, text=True)
weak = subprocess.run([sys.executable, "-I", cd, str(cf / "prd-weak.md"), "--json"], capture_output=True, text=True)
items = " ".join(x["item"] for x in json.loads(weak.stdout or "[]"))
want = ["'Users'", "'Scope'", "metric 'Satisfaction'", "empty-state criterion", "accessibility criteria", "'TBD'"]
if good.returncode == 0 and weak.returncode == 1 and all(w in items for w in want):
    ok("check_docs passes a complete Thai PRD and catches the gaps in a weak one")
else:
    fail(f"check_docs unexpected: good rc={good.returncode} {good.stdout[-200:]} weak rc={weak.returncode} missing={[w for w in want if w not in items]}")
# --team: the template-built repo passes; a broken copy is caught
import shutil as _sh, tempfile as _tf
tg = cf / "team-good"
g2 = subprocess.run([sys.executable, "-I", cd, str(tg), "--team"], capture_output=True, text=True)
bad = pathlib.Path(_tf.mkdtemp()) / "team"; _sh.copytree(tg, bad)
(bad / "CLAUDE.md").write_text((bad / "AGENTS.md").read_text())          # a second copy instead of @AGENTS.md
d = (bad / "DESIGN.md").read_text().replace("## Colors", "## Zcolors").replace("## Overview", "## Colors-later").replace("## Zcolors", "## Overview")
(bad / "DESIGN.md").write_text(d.replace("  primary:", "  brand:"))   # sections swapped, no primary
(bad / "AGENTS.md").write_text("\n".join(l for l in (bad / "AGENTS.md").read_text().replace("Owner:", "Team:").splitlines() if "git fetch" not in l and "git pull" not in l))
(bad / "tools" / "ui-craft").mkdir(parents=True); (bad / "tools" / "ui-craft" / "uiscan.py").write_text('TOOL_VERSION = "0.1.0"\n')
(bad / "CONTEXT.md").write_text((bad / "CONTEXT.md").read_text().replace("## Decisions", "## Goals and success metrics\n| a | b |\n\n## Decisions").replace("docs/PRD.md", "docs/plan.md"))
(bad / "LOG.md").write_text((bad / "LOG.md").read_text().replace("- Next: hand over", "- Later: hand over"))  # last entry loses Next
b2 = subprocess.run([sys.executable, "-I", cd, str(bad), "--team", "--json"], capture_output=True, text=True)
bi = " ".join(x["item"] for x in json.loads(b2.stdout or "[]"))
wantb = ["CLAUDE.md: import AGENTS.md", "colors.primary", "AGENTS.md: 'Owner:'", "no 'Next:' line", "sync with the remote", "tools/ui-craft/uiscan.py is 0.1.0", "belongs in the PRD", "CONTEXT.md: link to the current PRD"]
if g2.returncode == 0 and b2.returncode == 1 and all(w in bi for w in wantb):
    ok("check_docs --team passes the template team repo and catches a duplicated CLAUDE.md, missing primary token, owner, LOG Next line, the remote-sync rule, a stale tool copy and PRD content in CONTEXT.md")
else:
    fail(f"check_docs --team unexpected: good rc={g2.returncode} {g2.stdout[-300:]} bad rc={b2.returncode} missing={[w for w in wantb if w not in bi]}")

# scan_diff: base vs head on a throwaway git repo (aria-label removed, contrast fixed)
import shutil, tempfile
if shutil.which("git"):
    repo = pathlib.Path(tempfile.mkdtemp())
    g = lambda *a: subprocess.run(["git", "-C", str(repo), *a], capture_output=True, text=True)
    g("init", "-q", "-b", "main"); g("config", "user.email", "t@t"); g("config", "user.name", "t")
    (repo / "a.html").write_text('<button aria-label="Close"><svg></svg></button>\n<style>.h{color:#999999;background:#ffffff}</style>\n')
    g("add", "-A"); g("commit", "-qm", "base")
    (repo / "a.html").write_text('<button><svg></svg></button>\n<style>.h{color:#595959;background:#ffffff}</style>\n')
    r = subprocess.run([sys.executable, "-I", str(REFS / "review" / "scripts" / "scan_diff.py"), "--base", "main", "--json"], cwd=repo, capture_output=True, text=True)
    d = json.loads(r.stdout or "{}")
    intro = {f["rule"] for f in d.get("introduced", [])}; fixed = {f["rule"] for f in d.get("fixed", [])}
    if "ICON_BUTTON_NO_NAME" in intro and "LOW_CONTRAST" in fixed and any("aria-label" in x["removed"] for x in d.get("removed_signals", [])) and r.returncode == 1:
        ok("scan_diff reports introduced, fixed and removed-signal findings")
    else:
        fail(f"scan_diff unexpected: rc={r.returncode} introduced={intro} fixed={fixed} {r.stderr[-200:]}")
else:
    print("skip  scan_diff (git not found)")

# spec-sheet: drawings are monochrome (every hex a gray) in examples and motion templates
spec = REFS / "spec-sheet"
if spec.exists():
    bad = []
    for f in sorted(list((spec / "examples").glob("*.html")) + list((spec / "motion" / "templates").glob("*"))):
        for h in re.findall(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", f.read_text(encoding="utf-8")):
            h6 = "".join(c * 2 for c in h) if len(h) == 3 else h
            r, g, b = (int(h6[i:i + 2], 16) for i in (0, 2, 4))
            if max(r, g, b) - min(r, g, b) > 6:
                bad.append(f"{f.relative_to(ROOT)} #{h}")
    if bad:
        fail("spec-sheet non-gray colors: " + ", ".join(bad))
    else:
        ok("spec-sheet examples and motion templates are grays only")
    # render check when node + playwright are available (optional)
    import shutil
    examples = sorted(str(p) for p in (spec / "examples").glob("*.html"))
    if shutil.which("node"):
        r = subprocess.run(["node", str(spec / "scripts" / "sheetcheck.mjs"), *examples], capture_output=True, text=True)
        if r.returncode == 2:
            print("skip  sheetcheck (playwright not installed)")
        elif r.returncode:
            fail("sheetcheck:\n" + r.stdout)
        else:
            ok(f"sheetcheck passes on {len(examples)} example sheets")
        # measure-states: forced hover/pressed, Tab focus, pseudo-element box, on a tiny fixture
        import tempfile, json, pathlib
        fx = pathlib.Path(tempfile.mkdtemp()) / "fx.html"
        fx.write_text('<style>b{display:block;position:relative;width:100px;height:30px;background:#ccc;margin:20px}'
                      'b:hover{background:#999}b:active{top:3px}b:focus{outline:2px solid #000}'
                      'b::before{content:"";position:absolute;top:-2px;bottom:-4px;left:0;right:0}</style><b tabindex=0 id=x></b>')
        m = subprocess.run(["node", str(spec / "scripts" / "measure-states.mjs"), str(fx), "--sel", "#x"], capture_output=True, text=True)
        if m.returncode == 2:
            print("skip  measure-states (playwright not installed)")
        elif m.returncode:
            fail("measure-states:\n" + m.stderr)
        else:
            st = {o["state"]: o for o in json.loads(m.stdout)}
            good = (st["pressed"]["rect"]["y"] - st["rest"]["rect"]["y"] == 3 and st["hover"]["backgroundColor"] != st["rest"]["backgroundColor"]
                    and st["focus-visible (Tab)"]["reachedByTab"] and st["rest"]["before"]["top"] == "-2px")
            ok("measure-states reads hover, pressed shift, Tab focus and ::before") if good else fail("measure-states returned unexpected values")
        # uimeasure: standards checks on a fixture with known values (#777 = 4.48:1 fails, #767676 = 4.54:1 passes)
        um = subprocess.run(["node", str(REFS / "review" / "scripts" / "uimeasure.mjs"), str(REFS / "review" / "evals" / "files" / "measure-fixture.html"),
                             "--scope", "[data-scenario]", "--widths", "320", "--json"], capture_output=True, text=True)
        if um.returncode == 2:
            print("skip  uimeasure (playwright not installed)")
        else:
            rows = json.loads(um.stdout)["rows"]
            def res(sc, where):
                return [r["pass"] for r in rows if r["sc"] == sc and r["where"] == where and not r.get("summary")]
            want = {("1.4.3", "p.fail-text"): False, ("1.4.3", "p.pass-text"): True, ("2.5.8", "button.tiny.nofocus"): False,
                    ("2.4.7", "button.tiny.nofocus"): False, ("1.4.11", "button.ok-btn.ring"): False, ("locale-th", "p.th"): False,
                    ("1.4.10", "page"): False, ("1.4.12", "div.box"): False, ("1.4.3", "p.on-dark"): True, ("1.4.11", "button.shadowring"): False, ("1.4.11", "button.ok-btn.goodring"): True}
            bad = [k for k, v in want.items() if res(*k) != [v]]
            fail(f"uimeasure gave unexpected results for {bad}") if bad else ok("uimeasure measures contrast, targets, focus, reflow, text spacing and Thai line-height as expected")
            px = [r for r in rows if r["sc"] == "1.4.4" and r.get("pass") is None and "unchanged" in r["measured"]]
            fail(f"uimeasure px-text count wrong: {px[:1]}") if not px or not px[0]["measured"].startswith("11 of 12") else ok("uimeasure separates px text (11) from rem text (1) at 200 %")
            tl = subprocess.run(["node", str(REFS / "review" / "scripts" / "uimeasure.mjs"), str(REFS / "review" / "evals" / "files" / "target-label-fixture.html"),
                                 "--scope", "[data-scenario]", "--widths", "390", "--touch", "--json"], capture_output=True, text=True)
            trows = json.loads(tl.stdout)["rows"] if tl.stdout.strip() else []
            tres = {w: [r["pass"] for r in trows if r["sc"] == "HIG/M3" and r["where"] == w and not r.get("summary")] for w in ("input.cb-big", "input.cb-small", "input.cb-bare")}
            fail(f"uimeasure label hit-area results wrong: {tres}") if tres != {"input.cb-big": [True], "input.cb-small": [False], "input.cb-bare": [False]} else ok("uimeasure counts a checkbox's label as its hit area (48 px label passes; 20 px label and a bare 16 px box fail)")
            fb = subprocess.run(["node", str(REFS / "review" / "scripts" / "uimeasure.mjs"), str(REFS / "review" / "evals" / "files" / "feedback-fixture.html"),
                                 "--widths", "390", "--json"], capture_output=True, text=True)
            frows = json.loads(fb.stdout)["rows"] if fb.stdout.strip() else []
            fres = {r["where"].split("#")[-1]: r["pass"] for r in frows if r["sc"] == "pressed"}
            fwant = {"css": True, "none": False, "hoveronly": False, "script": True, "child": True, "fake": False, "link": False, "native": None}
            fail(f"uimeasure pressed-feedback results wrong: {fres}") if fres != fwant else ok("uimeasure reports controls with no pressed feedback (CSS or script), without clicking them")
            tr = subprocess.run(["node", str(ROOT / "tests" / "check_transitions.mjs")], capture_output=True, text=True)
            if tr.returncode == 2: print("skip  screen transitions (playwright or browser missing)")
            else: ok("screen-transitions demo: 13 patterns open and close with the right timing, focus and end state; Expand and the swipe gesture work; reduced motion dissolves") if tr.returncode == 0 else fail("screen-transitions demo:\n" + tr.stdout[-1500:])
            nm = subprocess.run(["node", str(REFS / "review" / "scripts" / "uimeasure.mjs"), "file:///nonexistent/ui-craft-check.html"], capture_output=True, text=True)
            fail("uimeasure did not refuse an unreachable page") if nm.returncode != 2 or "NOT MEASURED" not in nm.stderr else ok("uimeasure refuses to report a pass for a page it could not load")
    else:
        print("skip  sheetcheck, measure-states, uimeasure (node not found)")

print(f"\n{len(problems)} problem(s)")
sys.exit(1 if problems else 0)
