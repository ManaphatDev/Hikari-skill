#!/usr/bin/env python3
"""Check product docs for completeness against docs' templates.

    python3 check_docs.py <docs folder or PRD.md> [--json]
    python3 check_docs.py <repo root> --team [--json]

--team checks LOG.md (entry format, Next and Status lines, time order,
.gitattributes merge=union) and the team context files in references/team-context-files.md: AGENTS.md
(owner, commands, links), CLAUDE.md and other tool files point to AGENTS.md, DESIGN.md
structure (front matter, name, colors.primary, section order; run the official
`npx @google/design.md lint` too), CONTEXT.md, ARCHITECTURE.md, CODEOWNERS, and long
sentences copied between files. With --team, docs/ is checked as well when it exists.

PRD checks: every template section present and not empty (or N/A with a reason);
the summary is 3-5 lines; each success metric row has a target with a number and a way
to measure; each "### Task:" block has a user story, at least one Given/When/Then and
empty, error and accessibility criteria; no TODO / TBD / lorem left.
Optional project files (references/project-files.md), checked only when present: not
empty and their key parts present (links in research.md, Mermaid in screens-and-flows.md,
before/after in qa-report.md...). Exit 1 when anything required is missing.
"""
TOOL_VERSION = "0.23.1"  # Hikari version; copies in a team repo are compared against it
import json
import pathlib
import re
import sys

# each section: English name, then patterns that also match it (Thai headings included)
SECTIONS = [("Summary", r"summary|สรุป"), ("Problem", r"problem|ปัญหา"), ("Users", r"^users?\b(?!\s+stor)|(?<!เรื่องราว)ผู้ใช้|กลุ่มเป้าหมาย"),
            ("Goals", r"goal|เป้าหมาย|ตัวชี้วัด"), ("Scope", r"scope|ขอบเขต"),
            ("User stories", r"user stor|acceptance|เกณฑ์การยอมรับ|เรื่องราวผู้ใช้"), ("Screens and flows", r"screen|หน้าจอ"),
            ("Functional requirements", r"^functional|ความต้องการด้านฟังก์ชัน|^ฟังก์ชัน"), ("Non-functional requirements", r"non-functional|ไม่ใช่ฟังก์ชัน"),
            ("Content and data", r"content|เนื้อหา"), ("Analytics events", r"analytics|event|อีเวนต์|การวัดผล"),
            ("Dependencies", r"dependenc|risk|ความเสี่ยง"), ("Release plan", r"release|แผนการปล่อย|แผนเปิดตัว"),
            ("Change log", r"change ?log|บันทึกการเปลี่ยนแปลง")]
FILES = {
    "research.md": [(r"https?://", "at least one link to a reference"), (r"(?i)steal", "a steal list"), (r"(?i)avoid", "an avoid list")],
    "screens-and-flows.md": [(r"```mermaid", "a Mermaid flow"), (r"(?i)screen", "a screen list")],
    "content.md": [(r"(?i)error|ผิดพลาด|ไม่สำเร็จ", "error messages"), (r"(?i)empty|ว่าง|ยังไม่มี", "empty-state copy")],
    "qa-report.md": [(r"→|->", "before → after values"), (r"(?i)wcag|1\.4\.3|2\.5\.8", "WCAG results")],
}
PLACEHOLDER = re.compile(r"\b(TODO|TBD|lorem ipsum|xxx)\b|\[(name|date|Product)\]", re.I)


def check_prd(text):
    out = []
    heads = re.findall(r"^##\s+\d*\.?\s*(.+)$", text, re.M)
    bodies = re.split(r"^##\s+.*$", text, flags=re.M)[1:]
    for want, pat in SECTIONS:
        idx = next((i for i, h in enumerate(heads) if re.search(pat, h.strip(), re.I)), None)
        if idx is None:
            out.append(("missing", f"PRD section '{want}'"))
            continue
        body = bodies[idx].strip() if idx < len(bodies) else ""
        if not body:
            out.append(("empty", f"PRD section '{heads[idx].strip()}' is empty (write N/A and why)"))
        elif re.fullmatch(r"(?is)n/?a\.?", body):
            out.append(("empty", f"PRD section '{heads[idx].strip()}' says N/A without a reason"))
        if want == "Summary":
            lines = [l for l in body.splitlines() if l.strip()]
            if not 1 <= len(lines) <= 6:
                out.append(("weak", f"Summary has {len(lines)} lines; keep it to 3-5 for executives"))
        if want == "Goals":
            rows = [r for r in body.splitlines() if r.startswith("|") and not re.match(r"\|\s*-", r)][1:]  # skip the header row
            if not rows:
                out.append(("missing", "no success metric rows"))
            for r in rows:
                cells = [c.strip() for c in r.strip("|").split("|")]
                if len(cells) >= 5 and (not re.search(r"\d", cells[3]) or not cells[4]):
                    out.append(("missing", f"metric '{cells[1] or cells[0]}' needs a numeric target and how it is measured"))
    tasks = re.split(r"^###\s+(?:Task|งาน)\s*:\s*", text, flags=re.M)[1:]
    if not tasks:
        out.append(("missing", "no '### Task:' (or '### งาน:') blocks with user stories"))
    for t in tasks:
        name = t.splitlines()[0].strip()
        need = [(r"(?i)\bas an? |ในฐานะ", "a user story"), (r"(?i)given .*?when .*?then|กำหนดให้.*?เมื่อ.*?แล้ว", "a Given/When/Then"),
                (r"(?i)empty|ว่าง|ไม่มีข้อมูล|ไม่มีรายการ", "an empty-state criterion"), (r"(?i)error|fail|ผิดพลาด|ไม่สำเร็จ", "an error criterion"),
                (r"(?i)accessib|wcag|contrast|การเข้าถึง", "accessibility criteria")]
        for rx, what in need:
            if not re.search(rx, t, re.S):
                out.append(("missing", f"task '{name}': {what}"))
    for m in PLACEHOLDER.finditer(text):
        out.append(("placeholder", f"placeholder left: '{m.group(0)}' at line {text[:m.start()].count(chr(10)) + 1}"))
    return out


DESIGN_ORDER = [("overview", r"overview|brand & style"), ("colors", r"^colou?rs"), ("typography", r"^typography"),
                ("layout", r"^layout"), ("elevation", r"^elevation"), ("shapes", r"^shapes"), ("components", r"^components"),
                ("dos", r"^do'?s and don'?ts")]
POINTERS = [".github/copilot-instructions.md", "GEMINI.md", ".cursor/rules/agents.mdc"]


def check_team(root):
    out = []
    def read(rel):
        f = root / rel
        return f.read_text(encoding="utf-8") if f.exists() else None
    owned = lambda t: re.search(r"(?i)owner\s*:", t) and re.search(r"(?i)last reviewed\s*:", t)
    agents = read("AGENTS.md")
    if agents is None:
        out.append(("missing", "AGENTS.md"))
    else:
        if not owned(agents):
            out.append(("missing", "AGENTS.md: 'Owner:' and 'Last reviewed:' line"))
        if not re.search(r"(?im)^##\s+(commands|คำสั่ง)", agents) or not re.search(r"`[^`]+`", agents):
            out.append(("missing", "AGENTS.md: a Commands section with runnable commands"))
        if not re.search(r"git fetch|git pull", agents):
            out.append(("missing", "AGENTS.md: sync with the remote at the start of every task (git fetch, git pull --ff-only)"))
        if re.search(r"(?m)^(?!.*\bnever\b).*git reset --hard", agents, re.I):
            out.append(("missing", "AGENTS.md: 'git reset --hard' as a sync step deletes local work; use --ff-only and stop on conflicts"))
        for link in ("CONTEXT.md", "DESIGN.md"):
            if link not in agents:
                out.append(("missing", f"AGENTS.md: link to {link}"))
        if len(agents.splitlines()) > 200:
            out.append(("weak", f"AGENTS.md has {len(agents.splitlines())} lines; agents load it every task, keep it under ~150"))
    claude = read("CLAUDE.md")
    if claude is not None and "@AGENTS.md" not in claude:
        out.append(("missing", "CLAUDE.md: import AGENTS.md with '@AGENTS.md' instead of a second copy"))
    for rel in POINTERS:
        t = read(rel)
        if t is not None and "AGENTS.md" not in t:
            out.append(("missing", f"{rel}: point to AGENTS.md"))
    design = read("DESIGN.md")
    if design is None:
        out.append(("missing", "DESIGN.md"))
    else:
        fm = re.match(r"---\n(.*?)\n---\n", design, re.S)
        if not fm:
            out.append(("missing", "DESIGN.md: YAML front matter between '---' lines"))
        else:
            y = fm.group(1)
            if not re.search(r"(?m)^name:\s*\S", y):
                out.append(("missing", "DESIGN.md: 'name' in front matter"))
            if not re.search(r"(?ms)^colors:\s*\n(?:\s+.*\n)*?\s+primary:\s*\S", y + "\n"):
                out.append(("missing", "DESIGN.md: colors.primary token"))
        heads = [h.strip().lower() for h in re.findall(r"^##\s+(.+)$", design, re.M)]
        pos = []
        for key, pat in DESIGN_ORDER:
            i = next((n for n, h in enumerate(heads) if re.search(pat, h)), None)
            if i is not None:
                pos.append((i, key))
        if [k for _, k in sorted(pos)] != [k for _, k in pos]:
            out.append(("missing", "DESIGN.md: sections out of order (Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts)"))
        if not owned(design):
            out.append(("weak", "DESIGN.md: add 'Owner:' and 'Last reviewed:' in the Overview"))
    context = read("CONTEXT.md")
    if context is None:
        out.append(("missing", "CONTEXT.md"))
    else:
        if not owned(context):
            out.append(("missing", "CONTEXT.md: 'Owner:' and 'Last reviewed:' line"))
        if len(context.splitlines()) > 60:
            out.append(("weak", f"CONTEXT.md has {len(context.splitlines())} lines; keep it under 60 and move detail to the PRD"))
        dup = [h for h in re.findall(r"(?m)^#{2,3}\s+(.+)$", context) if re.search(r"(?i)goal|scope|metric|requirement|acceptance|user stor|release|เป้าหมาย|ขอบเขต|ตัวชี้วัด|ความต้องการ|เกณฑ์การยอมรับ", h)]
        for h in dup:
            out.append(("missing", f"CONTEXT.md section '{h.strip()}' belongs in the PRD; CONTEXT.md links to it"))
        if not re.search(r"PRD", context):
            out.append(("missing", "CONTEXT.md: link to the current PRD"))
    log = read("LOG.md")
    if log is None:
        out.append(("missing", "LOG.md: the progress log the next person or AI reads first"))
    else:
        entries = re.split(r"(?m)^## (?=\d{4}-\d{2}-\d{2})", log)[1:]
        if not entries:
            out.append(("missing", "LOG.md: no entries in '## YYYY-MM-DD HH:MM · who · tool' form"))
        for e in entries[-5:]:
            head = e.splitlines()[0].strip()
            if head.count("·") < 2:
                out.append(("missing", f"LOG.md entry '{head[:40]}': needs '· who · tool'"))
            for key, rx in (("Next", r"(?im)^-\s*next\s*:|ขั้นต่อไป"), ("Status", r"(?im)^-\s*status\s*:|สถานะ")):
                if not re.search(rx, e):
                    out.append(("missing", f"LOG.md entry '{head[:40]}': no '{key}:' line"))
        dates = re.findall(r"(?m)^## (\d{4}-\d{2}-\d{2}(?: \d{2}:\d{2})?)", log)
        if dates != sorted(dates):
            out.append(("weak", "LOG.md: entries are not in time order; append new ones at the end"))
        if len(log.splitlines()) > 400:
            out.append(("weak", "LOG.md is over 400 lines; move older months to docs/log/YYYY-MM.md"))
        ga = read(".gitattributes") or ""
        if not re.search(r"(?m)^LOG\.md\s+.*merge=union", ga):
            out.append(("weak", ".gitattributes: add 'LOG.md merge=union' so parallel branches do not conflict on the log"))
        if agents is not None and "LOG.md" not in agents:
            out.append(("missing", "AGENTS.md: tell agents to read and append LOG.md"))
    vend = root / "tools" / "ui-craft"
    if vend.is_dir():
        parse = lambda v: tuple(int(x) for x in re.findall(r"\d+", v)[:3])
        for f in sorted(vend.glob("*.py")):
            m = re.search(r'TOOL_VERSION = "([^"]+)"', f.read_text(encoding="utf-8", errors="replace"))
            if not m:
                out.append(("weak", f"tools/ui-craft/{f.name}: no TOOL_VERSION, so nobody can tell how old it is; re-copy it from Hikari {TOOL_VERSION}"))
            elif parse(m.group(1)) < parse(TOOL_VERSION):
                out.append(("weak", f"tools/ui-craft/{f.name} is {m.group(1)}, Hikari is {TOOL_VERSION}: re-copy it"))
    if read("ARCHITECTURE.md") is None:
        out.append(("weak", "ARCHITECTURE.md missing (needed for code repos)"))
    if not any((root / p).exists() for p in (".github/CODEOWNERS", "CODEOWNERS", "docs/CODEOWNERS")):
        out.append(("weak", "CODEOWNERS missing: nothing routes doc changes to their owners"))
    # the same long sentence in two files = two sources of truth
    seen = {}
    for rel in ["AGENTS.md", "CONTEXT.md", "DESIGN.md", "BRAND.md", "ARCHITECTURE.md", "docs/PRD.md"]:
        t = read(rel)
        if not t:
            continue
        for sent in re.split(r"(?<=[.!?。])\s+|\n", t):
            words = sent.strip().split()
            if len(words) >= 12 and not sent.strip().startswith(("|", "-", "`", "#")):
                seen.setdefault(" ".join(words).lower(), set()).add(rel)
    for sent, files in seen.items():
        if len(files) > 1:
            out.append(("weak", f"same sentence in {', '.join(sorted(files))}: keep it in one file and link"))
    return out


def main(argv):
    if "--version" in argv:
        print(TOOL_VERSION)
        return 0
    if not argv or argv[0].startswith("--"):
        print(__doc__)
        return 2
    target = pathlib.Path(argv[0])
    if "--team" in argv:
        results = check_team(target)
        if (target / "docs").is_dir():
            argv = [str(target / "docs")] + [a for a in argv[1:] if a != "--team"] + ["--nested"]
            sub = main_docs(target / "docs", require_all=False)
            results += sub
        return report(results, argv)
    return report(main_docs(target), argv)


def main_docs(target, require_all=False):
    folder = target if target.is_dir() else target.parent
    prd = target if target.is_file() else next((p for p in folder.glob("*.md") if p.name.lower() in ("prd.md", "prd-th.md")), None)
    results = []
    if prd is None:
        results.append(("missing", "PRD.md"))
    else:
        results += check_prd(prd.read_text(encoding="utf-8"))
    if target.is_dir():
        for name, needs in FILES.items():
            f = folder / name
            if not f.exists():
                if require_all:
                    results.append(("missing", name))
                continue
            text = f.read_text(encoding="utf-8")
            if len(text.split()) < 20:
                results.append(("empty", f"{name} is nearly empty"))
            for rx, what in needs:
                if not re.search(rx, text):
                    results.append(("missing", f"{name}: {what}"))
    return results


def report(results, argv):
    blocking = [r for r in results if r[0] in ("missing", "empty", "placeholder")]
    if "--json" in argv:
        print(json.dumps([{"kind": k, "item": i} for k, i in results], ensure_ascii=False, indent=1))
    else:
        for k, i in results:
            print(f"{k:12} {i}")
        print(f"\n{'FAIL' if blocking else 'ok'} {len(blocking)} required item(s) missing, {len(results) - len(blocking)} to improve")
    return 1 if blocking else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
