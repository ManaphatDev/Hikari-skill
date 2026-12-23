#!/usr/bin/env python3
"""review change review (references/change-review.md). Measure what a change did to the UI scan: run review's uiscan.py on the base and head
version of every changed UI file and report findings introduced, fixed and unchanged,
plus removed-line signals (aria-*, alt, focus, outline, prefers-*, lang, tabular-nums...).

    python3 scan_diff.py [--base REF] [--head REF] [--json] [-- pathspec...]

--base defaults to the merge base with the default branch; --head defaults to the working
tree (uncommitted and untracked files included). Read-only: never checks out or stashes.
Exit 1 when the change introduces any finding of severity >= 3.
"""
TOOL_VERSION = "0.23.1"  # Hikari version; copies in a team repo are compared against it
import json
import pathlib
import re
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
UISCAN = HERE / "uiscan.py"
EXTS = {".html", ".htm", ".css", ".scss", ".jsx", ".tsx", ".js", ".ts", ".vue", ".svelte"}
EXCLUDE = re.compile(r"(^|/)(node_modules|dist|build|out|\.next|coverage|vendor|third_party|__snapshots__|storybook-static|test-results|playwright-report)/|\.min\.(js|css)$|\.d\.ts$|\.map$|\.snap$|\.gen\.|\.generated\.|(^|/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|composer\.lock|Gemfile\.lock|poetry\.lock|uv\.lock|Cargo\.lock)$")
SIGNALS = [
    (r"aria-|role=", "accessible name / role / announcement", "web · mobile (WCAG 4.1.2)"),
    (r"\balt=|<label|htmlFor|\bfor=|scope=", "image or field association", "web forms (WCAG 1.1.1 / 1.3.1)"),
    (r"focus|outline|tabindex", "focus indicator or tab order", "web keyboard (WCAG 2.4.7 / 2.4.3)"),
    (r"prefers-reduced-motion", "reduced-motion support", "core §7 (WCAG 2.3.3)"),
    (r"prefers-contrast|forced-colors", "contrast preference support", "core §5"),
    (r"\blang=|\bdir=", "language / direction metadata", "core localization (WCAG 3.1.1)"),
    (r"text-wrap|line-clamp|overflow-wrap|word-break|tabular-nums|font-feature", "wrapping or numeral rendering", "core §4 · locale-th"),
    (r"<button|<a\b|<nav|<main|<ul|<label", "semantic element (check it was not replaced by div/span)", "web (WCAG 4.1.2)"),
    (r"safe-area|env\(safe", "safe-area handling", "mobile"),
]


def git(*args, check=True):
    r = subprocess.run(["git", *args], capture_output=True, text=True)
    if check and r.returncode:
        raise SystemExit(f"git {' '.join(args)}: {r.stderr.strip()}")
    return r.stdout


def default_base():
    for ref in ("origin/HEAD", "origin/main", "origin/master", "main", "master"):
        if subprocess.run(["git", "rev-parse", "--verify", "-q", ref], capture_output=True).returncode == 0:
            mb = git("merge-base", ref, "HEAD", check=False).strip()
            if mb:
                return mb, ref
    raise SystemExit("cannot resolve a base: pass --base <ref>")


def main(argv):
    if "--version" in argv:
        print(TOOL_VERSION)
        return 0
    args, paths = argv, []
    if "--" in argv:
        i = argv.index("--")
        args, paths = argv[:i], argv[i + 1:]
    opt = {}
    it = iter(args)
    for a in it:
        if a in ("--base", "--head"):
            opt[a[2:]] = next(it)
        elif a == "--json":
            opt["json"] = True
    for marker in ("rebase-merge", "rebase-apply", "MERGE_HEAD", "CHERRY_PICK_HEAD"):
        if pathlib.Path(git("rev-parse", "--git-path", marker).strip()).exists():
            raise SystemExit(f"the tree is mid-operation ({marker}); finish or abort it first")
    if "base" in opt:
        base, base_name = git("rev-parse", opt["base"]).strip(), opt["base"]
    else:
        base, base_name = default_base()
    head = opt.get("head")
    diff_args = ["diff", "--name-status", "--find-renames=40%", base] + ([head] if head else []) + ["--"] + paths
    changed = []
    for line in git(*diff_args).splitlines():
        parts = line.split("\t")
        status, path = parts[0], parts[-1]
        old = parts[1] if status.startswith("R") else path
        changed.append((status[0], old, path))
    if not head:
        for path in git("ls-files", "--others", "--exclude-standard", "--", *paths).splitlines():
            changed.append(("A", path, path))
    excluded = [p for _, _, p in changed if EXCLUDE.search(p)]
    ui = [(s, o, p) for s, o, p in changed if pathlib.Path(p).suffix.lower() in EXTS and not EXCLUDE.search(p)]

    tmp = pathlib.Path(tempfile.mkdtemp())
    before, after = tmp / "before", tmp / "after"
    for s, old, path in ui:
        if s != "A":
            src = subprocess.run(["git", "show", f"{base}:{old}"], capture_output=True)
            if src.returncode == 0:
                (before / path).parent.mkdir(parents=True, exist_ok=True)
                (before / path).write_bytes(src.stdout)
        if s != "D":
            if head:
                src = subprocess.run(["git", "show", f"{head}:{path}"], capture_output=True).stdout
            else:
                src = pathlib.Path(path).read_bytes()
            (after / path).parent.mkdir(parents=True, exist_ok=True)
            (after / path).write_bytes(src)

    def scan(root):
        if not root.exists():
            return []
        r = subprocess.run([sys.executable, "-I", str(UISCAN), str(root), "--json"], capture_output=True, text=True)
        out = json.loads(r.stdout or "[]")
        for f in out:
            rel = pathlib.Path(f["file"]).relative_to(root).as_posix()
            f["file"] = rel
            lines = (root / rel).read_text(encoding="utf-8", errors="replace").splitlines()
            f["text"] = lines[f["line"] - 1].strip() if 0 < f["line"] <= len(lines) else ""
        return out

    b, a = scan(before), scan(after)
    key = lambda f: (f["file"], f["rule"], f["text"])
    bk = {}
    for f in b:
        bk[key(f)] = bk.get(key(f), 0) + 1
    introduced, unchanged = [], []
    for f in a:
        k = key(f)
        if bk.get(k, 0) > 0:
            bk[k] -= 1
            unchanged.append(f)
        else:
            introduced.append(f)
    ak = {}
    for f in a:
        ak[key(f)] = ak.get(key(f), 0) + 1
    fixed = []
    for f in b:
        k = key(f)
        if ak.get(k, 0) > 0:
            ak[k] -= 1
        else:
            fixed.append(f)

    # removed-line signals
    patch = git("diff", "-U0", base, *([head] if head else []), "--", *(paths or ["."]))
    signals, cur = [], None
    for line in patch.splitlines():
        if line.startswith("+++ "):
            cur = line[6:] if line.startswith("+++ b/") else line[4:]
        elif line.startswith("--- "):
            continue
        elif line.startswith("-") and cur and not EXCLUDE.search(cur):
            for rx, what, owner in SIGNALS:
                if re.search(rx, line[1:]):
                    signals.append({"file": cur, "removed": line[1:].strip()[:100], "what": what, "owner": owner})
                    break

    result = {"base": base[:10], "base_ref": base_name, "head": head or "working tree", "files_changed": len(changed),
              "ui_files": len(ui), "excluded": excluded, "before": len(b), "after": len(a),
              "introduced": introduced, "fixed": fixed, "unchanged": len(unchanged), "removed_signals": signals}
    if opt.get("json"):
        print(json.dumps(result, ensure_ascii=False, indent=1))
    else:
        sev = lambda L, s: sum(1 for f in L if f["sev"] == s)
        print(f"Base {base_name} @ {base[:10]} · head {head or 'working tree'} · {len(changed)} files changed, {len(ui)} UI files scanned"
              + (f", excluded {len(excluded)}" if excluded else ""))
        print("\n| uiscan | sev4 | sev3 | sev2 | sev1 | total |\n|---|---|---|---|---|---|")
        for name, L in (("before", b), ("after", a), ("introduced", introduced), ("fixed", fixed)):
            print(f"| {name} | {sev(L,4)} | {sev(L,3)} | {sev(L,2)} | {sev(L,1)} | {len(L)} |")
        if introduced:
            print("\n| Sev | Introduced at | Rule | Message |\n|---|---|---|---|")
            for f in sorted(introduced, key=lambda f: -f["sev"]):
                print(f"| {f['sev']} | `{f['file']}:{f['line']}` | {f['rule']} | {f['message'][:110]} |")
        if fixed:
            print("\n| Sev | Fixed (was at) | Rule |\n|---|---|---|")
            for f in sorted(fixed, key=lambda f: -f["sev"]):
                print(f"| {f['sev']} | `{f['file']}:{f['line']}` | {f['rule']} |")
        if signals:
            print("\nRemoved-line signals (leads, not findings: check whether the change replaced them):\n\n| File | Removed | Lost? | Owner |\n|---|---|---|---|")
            for s in signals:
                print(f"| `{s['file']}` | `{s['removed']}` | {s['what']} | {s['owner']} |")
    return 1 if any(f["sev"] >= 3 for f in introduced) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
