#!/usr/bin/env python3
"""uiscan: static scan of front-end code for common UI/UX, accessibility and AI-look problems.

    python3 uiscan.py PATH [PATH...] [--json] [--min-sev N]

PATH can be files or folders (scans .html .htm .css .scss .jsx .tsx .js .ts .vue .svelte).
Output: file:line  [sev]  RULE  message  (principle / WCAG reference)
Severity follows the audit scale: 4 blocker · 3 major · 2 minor · 1 polish.
Exit code 1 if any finding with severity >= 3.

This is a pattern scanner: every hit is a lead to confirm in context, not a verdict.
It cannot judge layout, hierarchy or real rendered contrast; use the review passes for those.
"""
TOOL_VERSION = "0.23.1"  # Hikari version; copies in a team repo are compared against it
import json
import pathlib
import re
import sys

EXTS = {".html", ".htm", ".css", ".scss", ".jsx", ".tsx", ".js", ".ts", ".vue", ".svelte"}
SKIP_DIRS = {"node_modules", ".git", "dist", "build", ".next", "out", "coverage", "vendor"}

EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿⭐✨]")

# (id, severity, regex, message, reference) — simple single-line patterns
LINE_RULES = [
    ("ZOOM_DISABLED", 3, re.compile(r"user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b", re.I),
     "Viewport blocks zoom", "WCAG 1.4.4"),
    ("PASTE_BLOCKED", 4, re.compile(r"onpaste\s*=\s*[\"'][^\"']*return\s+false|onPaste\s*=\s*\{[^}]*preventDefault|addEventListener\(\s*['\"]paste['\"][^)]*preventDefault", re.I),
     "Paste is blocked (breaks password managers and OTP)", "WCAG 3.3.8 · M3 Postel"),
    ("CLICKABLE_DIV", 3, re.compile(r"<(div|span|li|td)\b[^>]*\bon(click|Click)\s*=", re.I),
     "Non-semantic element used as a button or link (no keyboard, no role)", "N2 affordance · WCAG 2.1.1 / 4.1.2"),
    ("JS_NAV", 2, re.compile(r"\bon(click|Click)\s*=\s*[\"'{][^\"'}]*(location\.href|router\.push|navigate\()", re.I),
     "Navigation done in a click handler; use a real link", "web §3"),
    ("HREF_HASH", 2, re.compile(r"href\s*=\s*[\"'](#|javascript:)[\"']", re.I),
     "Empty or javascript: link", "WCAG 2.4.4 · N3"),
    ("TRANSITION_ALL", 1, re.compile(r"transition\s*:\s*all\b|transition-all\b", re.I),
     "transition: all animates layout properties and costs performance", "web §8"),
    ("VH_100", 2, re.compile(r"(?<![\w-])100vh\b|\bh-screen\b"),
     "100vh overflows behind mobile browser bars; use dvh/svh or content height", "mobile §2"),
    ("GRADIENT_TEXT", 1, re.compile(r"background-clip\s*:\s*text|bg-clip-text", re.I),
     "Gradient text (AI-look tell)", "core §8"),
    ("BREAK_ALL", 2, re.compile(r"word-break\s*:\s*break-all|break-all\b", re.I),
     "break-all splits words mid-word (breaks Thai and other scripts)", "locale-th"),
    ("TABINDEX_POSITIVE", 2, re.compile(r"tabindex\s*=\s*[\"']?[1-9]", re.I),
     "Positive tabindex breaks natural focus order", "WCAG 2.4.3"),
    ("AUTOPLAY", 2, re.compile(r"<video\b[^>]*\bautoplay\b(?![^>]*\bmuted\b)", re.I),
     "Autoplay video without muted", "WCAG 1.4.2"),
    # AI-look tells (sign → fix: core/references/ai-tells.md)
    ("HEAVY_WEIGHT", 1, re.compile(r"\bfont-(extrabold|black)\b|font-weight\s*:\s*(800|900)\b", re.I),
     "Heading weight 800-900; hierarchy from size and color, weights 400-600 (AI-look tell)", "ai-tells.md · Type"),
    ("GLOW_SHADOW", 1, re.compile(r"shadow-\[0_0_\d+px|box-shadow\s*:\s*0(px)?\s+0(px)?\s+[1-9]\d+px\s+(?!rgba?\(0\s*,\s*0\s*,\s*0)", re.I),
     "Glow shadow (no offset, large blur): a tell in daily-use UI; on a marketing surface check it is deliberate and text over it passes contrast", "ai-tells.md · Surfaces"),
    ("HYPE_COPY", 1, re.compile(r"\b(supercharge\w*|seamless(ly)?|revolutioni[sz]\w*|game-?changing|unlock (the|your) (power|potential))\b|ปลดล็อก|ไร้รอยต่อ", re.I),
     "Hype copy; say what the thing actually does (AI-look tell)", "ai-tells.md · Copy"),
]

# Tailwind arbitrary spacing and CSS padding / margin / gap off the 4/8 scale (1-2 px nudges allowed)
TW_SPACE = re.compile(r"(?<![\w-])-?(?:[mp][trblxy]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|left|right|bottom|h|w|min-[hw]|max-[hw])-\[(\d+(?:\.\d+)?)px\]")
CSS_SPACE = re.compile(r"(?<![\w-])(?:padding|margin|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block))?\s*:\s*([^;}\n\"']+)", re.I)
EXCLAIM_TEXT = re.compile(r">[^<>{}]*(!!|\bwelcome back\b[^<]*!|ยินดีต้อนรับกลับ[^<]*!)[^<>]*<", re.I)

INPUT_TAG = re.compile(r"<input\b[^>]*>", re.I | re.S)
IMG_TAG = re.compile(r"<img\b[^>]*>", re.I | re.S)
BUTTON_TAG = re.compile(r"<button\b[^>]*>(.*?)</button>", re.I | re.S)
CLICK_BLOCK = re.compile(r"<(div|span|a|button)\b[^>]*\bon(click|Click)\b[^>]*>([^<]{0,12})</\1>", re.I)
LABEL_FOR = re.compile(r"<label\b[^>]*\b(for|htmlFor)\s*=\s*[\"'{]([\w-]+)", re.I)
CSS_RULE = re.compile(r"([^{}]+)\{([^{}]*)\}")
HEX = r"#[0-9a-fA-F]{3,8}\b"


def attr(tag, name):
    m = re.search(r"\b" + name + r"\s*=\s*[\"'{]([^\"'}]*)", tag, re.I)
    return m.group(1) if m else None


def line_of(text, idx):
    return text.count("\n", 0, idx) + 1


# ---------- contrast (same math as uicolor.py, hex only) ----------
def _rgb(h):
    h = h.lstrip("#")
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _lum(rgb):
    def ch(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = _lum(_rgb(a)), _lum(_rgb(b))
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def scan_text(path, text):
    out = []

    def add(idx, rule, sev, msg, ref):
        out.append({"file": str(path), "line": line_of(text, idx), "sev": sev, "rule": rule, "message": msg, "ref": ref})

    for i, line in enumerate(text.splitlines(), 1):
        for rule, sev, rx, msg, ref in LINE_RULES:
            if rx.search(line):
                out.append({"file": str(path), "line": i, "sev": sev, "rule": rule, "message": msg, "ref": ref})

    off = []
    for i, line in enumerate(text.splitlines(), 1):
        vals = [float(v) for v in TW_SPACE.findall(line)]
        for m in CSS_SPACE.finditer(line):
            vals += [float(v) for v in re.findall(r"(?<![\w.])(\d+(?:\.\d+)?)px\b", m.group(1))]
        bad = sorted({v for v in vals if v > 2 and v % 4})
        if bad:
            off.append(i)
            out.append({"file": str(path), "line": i, "sev": 1, "rule": "OFF_SCALE_SPACING",
                        "message": "Spacing off the 4/8 scale: " + ", ".join(f"{v:g}px" for v in bad) + " (AI-look tell when nobody chose it)",
                        "ref": "core §3 · ai-tells.md · Spacing"})
    prose = re.sub(r"<(script|style)\b.*?</\1>", lambda m: re.sub(r"[^\n]", " ", m.group(0)), text, flags=re.S | re.I)
    for m in EXCLAIM_TEXT.finditer(prose):
        add(m.start(), "EXCLAIM_COPY", 1, "Exclamation marks or a greeting headline in interface text (AI-look tell)", "ai-tells.md · Copy")

    # outline removed without any focus-visible replacement in the same file
    if re.search(r"outline\s*:\s*(none|0)\b|outline-none\b", text) and not re.search(r"focus-visible", text):
        m = re.search(r"outline\s*:\s*(none|0)\b|outline-none\b", text)
        add(m.start(), "FOCUS_REMOVED", 3, "Focus outline removed with no :focus-visible replacement in this file", "WCAG 2.4.7 · N5")

    labelled = {m.group(2) for m in LABEL_FOR.finditer(text)}
    for m in INPUT_TAG.finditer(text):
        tag = m.group(0)
        typ = (attr(tag, "type") or "text").lower()
        if typ in ("hidden", "submit", "button", "checkbox", "radio", "image", "reset"):
            continue
        has_name = attr(tag, "aria-label") or attr(tag, "aria-labelledby") or (attr(tag, "id") in labelled)
        wrapped = re.search(r"<label\b[^>]*>[^<]*$", text[max(0, m.start() - 200):m.start()], re.I)
        if not has_name and not wrapped:
            msg = "Input without a label" + (" (placeholder used as label)" if attr(tag, "placeholder") else "")
            add(m.start(), "INPUT_NO_LABEL", 3, msg, "WCAG 1.3.1 / 3.3.2 · C4")
        idv = (attr(tag, "id") or "") + " " + (attr(tag, "name") or "")
        wants = typ in ("email", "password", "tel") or re.search(r"name|email|phone|tel|pass|address|zip|postal", idv, re.I)
        if wants and not attr(tag, "autocomplete") and not attr(tag, "autoComplete"):
            add(m.start(), "NO_AUTOCOMPLETE", 2, f"'{typ}' input without autocomplete", "WCAG 1.3.5 · web §7")
        if typ == "text" and re.search(r"email|phone|tel|mobile", idv, re.I):
            add(m.start(), "WRONG_INPUT_TYPE", 2, "Email/phone collected in a plain text input (wrong keyboard)", "mobile §6")

    for m in IMG_TAG.finditer(text):
        tag = m.group(0)
        if attr(tag, "alt") is None and not re.search(r"\balt\b", tag):
            add(m.start(), "IMG_NO_ALT", 3, "Image without alt (use alt=\"\" if decorative)", "WCAG 1.1.1")
        if not (attr(tag, "width") and attr(tag, "height")) and "aspect" not in tag:
            add(m.start(), "IMG_NO_SIZE", 1, "Image without width/height (layout shift)", "CLS · web §8")

    for m in BUTTON_TAG.finditer(text):
        tag_open = text[m.start():m.start() + text[m.start():].find(">") + 1]
        inner = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        if not inner and not attr(tag_open, "aria-label"):
            add(m.start(), "ICON_BUTTON_NO_NAME", 3, "Icon-only button without aria-label", "WCAG 4.1.2")
        if re.search(r"\bdisabled\b(?!\s*=\s*\{)", tag_open) and re.search(r"submit", tag_open + inner, re.I):
            add(m.start(), "SUBMIT_PREDISABLED", 2, "Submit disabled up front; keep enabled and validate on submit", "H5 / N6 · web §7")

    for m in CLICK_BLOCK.finditer(text):
        content = m.group(3).strip()
        if content and EMOJI.fullmatch(content.replace("️", "")[:2] if len(content) <= 2 else content) or (content and all(EMOJI.match(c) or c in "️ " for c in content)):
            add(m.start(), "EMOJI_ICON_CONTROL", 3, "Control whose only content is an emoji (no text label or accessible name)", "WCAG 4.1.2 · core §8")

    if len(EMOJI.findall(re.sub(r"<script.*?</script>", "", text, flags=re.S))) >= 4:
        m = EMOJI.search(text)
        add(m.start(), "EMOJI_DECOR", 1, "Emoji used as UI decoration (AI-look tell)", "core §8")

    if re.search(r"linear-gradient\([^)]*(#7c3aed|#8b5cf6|#a855f7|purple|violet)[^)]*(#ec4899|#db2777|pink)", text, re.I):
        m = re.search(r"linear-gradient", text)
        add(m.start(), "PURPLE_PINK_GRADIENT", 1, "Purple-to-pink gradient (AI-look tell)", "core §8")

    # nested cards in CSS (".card .card")
    for m in re.finditer(r"\.(card|panel|tile)\s+\.\1\b", text):
        add(m.start(), "NESTED_CARD", 1, "Card nested inside card", "G3 common region · core §8")

    # CSS: contrast within rule, small input font, thai letter-spacing
    body_bg = None
    for sel, body in CSS_RULE.findall(text):
        if re.search(r"(^|[\s,])(body|html|:root)\b", sel):
            mbg = re.search(r"background(-color)?\s*:\s*(" + HEX + ")", body)
            if mbg:
                body_bg = mbg.group(2)
    thai_doc = bool(re.search(r"lang\s*=\s*[\"']th", text)) or bool(re.search(r"[฀-๿]", text))
    for mm in CSS_RULE.finditer(text):
        sel, body = mm.group(1).strip(), mm.group(2)
        col = re.search(r"(?<![-\w])color\s*:\s*(" + HEX + ")", body)
        bg = re.search(r"background(-color)?\s*:\s*(" + HEX + ")", body)
        bg_decl = re.search(r"background(-color|-image)?\s*:\s*([^;]+)", body)
        bg_unknown = bool(bg_decl) and not bg
        if col and "transparent" not in body and not bg_unknown:
            fg = col.group(1)
            back = bg.group(2) if bg else (body_bg or "#ffffff")
            assumed = "" if bg else (" (background not set in this rule: checked against the page background, confirm the real parent background)" if body_bg else " (background not set: assumes white, confirm)")
            r = ratio(fg, back)
            large = re.search(r"font-size\s*:\s*(2[4-9]|[3-9]\d)px", body) or (re.search(r"font-weight\s*:\s*(bold|[7-9]00)", body) and re.search(r"font-size\s*:\s*(1[89]|2\d)px", body))
            need = 3.0 if large else 4.5
            if r < need:
                add(mm.start(), "LOW_CONTRAST", 3, f"{sel}: {fg} on {back} = {r:.2f}:1, needs {need}:1{assumed}", "WCAG 1.4.3")
        if ":focus-visible" in sel or ":focus" in sel:
            ring = re.search(r"(outline(-color)?|border(-color)?|box-shadow)\s*:[^;]*?(" + HEX + ")", body)
            if ring:
                r = ratio(ring.group(4), body_bg or "#ffffff")
                if r < 3.0:
                    add(mm.start(), "FOCUS_WEAK", 3, f"{sel}: focus indicator {ring.group(4)} = {r:.2f}:1 against the background, needs 3:1", "WCAG 1.4.11 / 2.4.7")
        if re.search(r"\b(input|textarea|select)\b", sel):
            fs = re.search(r"font-size\s*:\s*(\d+(\.\d+)?)px", body)
            if fs and float(fs.group(1)) < 16:
                add(mm.start(), "SMALL_INPUT_FONT", 2, f"{sel}: input font-size {fs.group(1)}px < 16px (iOS zooms on focus)", "mobile §2")
        if thai_doc:
            ls = re.search(r"letter-spacing\s*:\s*([\d.]+)(em|px)", body)
            if ls and float(ls.group(1)) > 0:
                add(mm.start(), "THAI_LETTER_SPACING", 2, f"{sel}: letter-spacing on a Thai page", "locale-th")
            lh = re.search(r"line-height\s*:\s*([\d.]+)\s*;", body)
            if lh and float(lh.group(1)) < 1.3 and float(lh.group(1)) > 0.5:
                add(mm.start(), "THAI_TIGHT_LEADING", 2, f"{sel}: line-height {lh.group(1)} clips Thai marks", "locale-th")
    return out


def iter_files(paths):
    for p in map(pathlib.Path, paths):
        if p.is_file():
            yield p
        elif p.is_dir():
            for f in p.rglob("*"):
                if f.is_file() and f.suffix.lower() in EXTS and not (set(f.parts) & SKIP_DIRS):
                    yield f


def main(argv):
    if "--version" in argv:
        print(TOOL_VERSION)
        return 0
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    as_json = "--json" in argv
    min_sev = int(argv[argv.index("--min-sev") + 1]) if "--min-sev" in argv else 1
    paths = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] != "--min-sev")]
    findings = []
    for f in iter_files(paths):
        try:
            findings += scan_text(f, f.read_text(encoding="utf-8", errors="replace"))
        except OSError as e:
            print(f"skip {f}: {e}", file=sys.stderr)
    seen, uniq = set(), []
    for x in sorted(findings, key=lambda x: (-x["sev"], x["file"], x["line"], x["rule"])):
        k = (x["file"], x["line"], x["rule"])
        if k not in seen and x["sev"] >= min_sev:
            seen.add(k)
            uniq.append(x)
    if as_json:
        json.dump(uniq, sys.stdout, ensure_ascii=False, indent=2)
        print()
    else:
        for x in uniq:
            print(f"{x['file']}:{x['line']}  [{x['sev']}]  {x['rule']:<20} {x['message']}  ({x['ref']})")
        counts = {s: sum(1 for x in uniq if x["sev"] == s) for s in (4, 3, 2, 1)}
        print(f"\n{len(uniq)} finding(s): sev4 {counts[4]} · sev3 {counts[3]} · sev2 {counts[2]} · sev1 {counts[1]}")
    return 1 if any(x["sev"] >= 3 for x in uniq) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
