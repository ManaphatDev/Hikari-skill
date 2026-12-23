#!/usr/bin/env python3
"""uicolor: contrast checks, brand-to-token generation, DTCG export and screenshot sampling.

Standard library only (screenshot sampling needs Pillow). WCAG 2.x contrast throughout.

  contrast  FG BG [--over COLOR]        one pair; colors may be hex/#rgba, rgb(), hsl(), oklch(), names
  check     --css tokens.css --pairs pairs.json
                                        every pair in light and dark; exit 1 on any failure
  brand     COLOR [--surface #fff --bg #f9f9fb --dark-surface #18191b --dark-bg #111113]
                                        accessible accent roles (light + dark) from one brand color, as CSS
  dtcg      --css tokens.css [--theme light|dark]
                                        export tokens as W3C Design Tokens Format 2025.10 JSON
  sample    IMAGE --box X,Y,W,H         estimate text/background contrast inside a screenshot region
            IMAGE --at X,Y --at X,Y     exact pixels (first = foreground, second = background)

Thresholds: text 4.5:1 · large text 3:1 · UI boundaries and focus 3:1.
"""
import json
import math
import re
import sys

THRESHOLDS = {"text": 4.5, "large": 3.0, "ui": 3.0}
NAMED = {"white": "#ffffff", "black": "#000000", "transparent": "#00000000"}

# ---------- parsing ----------

def _num(tok, scale=1.0):
    tok = tok.strip()
    if tok.endswith("%"):
        return float(tok[:-1]) / 100.0 * scale
    return float(tok)


def _split_args(inner):
    inner = inner.replace(",", " ")
    alpha = None
    if "/" in inner:
        inner, a = inner.split("/", 1)
        alpha = a.strip()
    parts = inner.split()
    return parts, alpha


def parse_color(value):
    """Return (r, g, b, a) with channels in 0..1 (sRGB, gamma-encoded)."""
    v = value.strip().lower()
    v = NAMED.get(v, v)
    if v.startswith("#"):
        h = v[1:]
        if len(h) in (3, 4):
            h = "".join(c * 2 for c in h)
        if len(h) not in (6, 8) or not re.fullmatch(r"[0-9a-f]+", h):
            raise ValueError(f"bad hex color: {value}")
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return r, g, b, a
    m = re.fullmatch(r"(rgba?|hsla?|oklch)\((.*)\)", v)
    if not m:
        raise ValueError(f"unsupported color: {value}")
    fn, inner = m.groups()
    parts, alpha = _split_args(inner)
    if len(parts) == 4 and alpha is None:
        alpha = parts.pop()
    a = _num(alpha) if alpha is not None else 1.0
    if fn.startswith("rgb"):
        r, g, b = (_num(p, 255) / 255 for p in parts)
        return clamp01(r), clamp01(g), clamp01(b), a
    if fn.startswith("hsl"):
        hue = float(parts[0].replace("deg", ""))
        s, l = _num(parts[1], 1), _num(parts[2], 1)
        if not parts[1].endswith("%"):
            s /= 100
        if not parts[2].endswith("%"):
            l /= 100
        r, g, b = hsl_to_rgb(hue, s, l)
        return r, g, b, a
    # oklch(L C H)
    L = _num(parts[0], 1)
    if not parts[0].endswith("%") and L > 1:
        L /= 100
    C = _num(parts[1], 0.4)
    H = float(parts[2].replace("deg", ""))
    r, g, b = oklch_to_srgb(L, C, H)
    return clamp01(r), clamp01(g), clamp01(b), a


def clamp01(x):
    return min(1.0, max(0.0, x))


def hsl_to_rgb(h, s, l):
    c = (1 - abs(2 * l - 1)) * s
    hp = (h % 360) / 60
    x = c * (1 - abs(hp % 2 - 1))
    r, g, b = [(c, x, 0), (x, c, 0), (0, c, x), (0, x, c), (x, 0, c), (c, 0, x)][int(hp) % 6]
    m = l - c / 2
    return r + m, g + m, b + m


def to_hex(r, g, b):
    return "#" + "".join(f"{round(clamp01(c) * 255):02x}" for c in (r, g, b))


def composite(fg, bg):
    r, g, b, a = fg
    br, bgc, bb, _ = bg
    return (r * a + br * (1 - a), g * a + bgc * (1 - a), b * a + bb * (1 - a), 1.0)

# ---------- contrast ----------

def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(rgb):
    r, g, b = (_lin(c) for c in rgb[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg, bg, over="#ffffff"):
    bgc = parse_color(bg) if isinstance(bg, str) else bg
    if bgc[3] < 1:
        bgc = composite(bgc, parse_color(over))
    fgc = parse_color(fg) if isinstance(fg, str) else fg
    if fgc[3] < 1:
        fgc = composite(fgc, bgc)
    l1, l2 = luminance(fgc), luminance(bgc)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)

# ---------- OKLab / OKLCH (Björn Ottosson) ----------

def srgb_to_oklab(r, g, b):
    r, g, b = _lin(r), _lin(g), _lin(b)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (math.copysign(abs(x) ** (1 / 3), x) for x in (l, m, s))
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def _gamma(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055 if c > 0 else 12.92 * c


def oklab_to_srgb_raw(L, a, b):
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return r, g, bb  # linear, may be out of gamut


def oklch_to_srgb(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    return tuple(_gamma(c) for c in oklab_to_srgb_raw(L, a, b))


def srgb_to_oklch(r, g, b):
    L, a, bb = srgb_to_oklab(r, g, b)
    return L, math.hypot(a, bb), math.degrees(math.atan2(bb, a)) % 360


def in_gamut_oklch(L, C, H):
    """Reduce chroma until the color fits sRGB; return hex."""
    while C > 0:
        lin = oklab_to_srgb_raw(L, C * math.cos(math.radians(H)), C * math.sin(math.radians(H)))
        if all(-1e-4 <= c <= 1 + 1e-4 for c in lin):
            break
        C -= 0.002
    return to_hex(*oklch_to_srgb(L, max(C, 0), H))

# ---------- brand generation ----------

def search_L(C, H, start, step, ok, limit=400):
    L = start
    for _ in range(limit):
        if not 0 <= L <= 1:
            break
        hx = in_gamut_oklch(L, C, H)
        if ok(hx):
            return hx
        L += step
    return None


def brand_tokens(brand, surface, bg, dsurface, dbg):
    r, g, b, _ = parse_color(brand)
    L0, C0, H = srgb_to_oklch(r, g, b)
    brand_hex = to_hex(r, g, b)
    dark_label = "#1c2024"
    out = {"light": {}, "dark": {}}
    notes = []

    def solid(mode):
        white_ok = ratio("#ffffff", brand_hex) >= 4.5
        dark_ok = ratio(dark_label, brand_hex) >= 4.5
        if white_ok:
            return brand_hex, "#ffffff", "brand kept, white label"
        if dark_ok:
            return brand_hex, dark_label, "brand kept, dark label (white would fail)"
        hx = search_L(C0, H, L0, -0.005, lambda h: ratio("#ffffff", h) >= 4.5)
        return hx or "#1c2024", "#ffffff", "brand darkened so a white label passes"

    for mode, surf, back, toward in (("light", surface, bg, -0.005), ("dark", dsurface, dbg, +0.005)):
        acc, on_acc, why = solid(mode)
        notes.append(f"{mode}: accent {acc} ({why})")
        aL, aC, aH = srgb_to_oklch(*parse_color(acc)[:3])
        hover = in_gamut_oklch(aL - 0.04, aC, aH)
        if ratio(on_acc, hover) < 4.5:
            hover = in_gamut_oklch(aL + 0.04, aC, aH)
        link = search_L(C0, H, L0, toward, lambda h: ratio(h, surf) >= 4.5 and ratio(h, back) >= 4.5)
        if mode == "light":
            soft = in_gamut_oklch(0.955, min(C0, 0.035), H)
            soft_text = search_L(min(C0, 0.12), H, 0.45, -0.005, lambda h: ratio(h, soft) >= 4.5)
        else:
            soft = in_gamut_oklch(0.27, min(C0, 0.06), H)
            soft_text = search_L(min(C0, 0.08), H, 0.80, +0.005, lambda h: ratio(h, soft) >= 4.5)
        fallback_text = max(("#1c2024", "#edeef0", "#000000", "#ffffff"),
                            key=lambda c: min(ratio(c, surf), ratio(c, back)))
        for label, val in (("link", link), ("soft text", soft_text)):
            if val is None:
                notes.append(f"{mode}: no {label} color at this hue passes 4.5:1 on the given surfaces; fell back to {fallback_text}")
        link = link or fallback_text
        soft_text = soft_text or max(("#1c2024", "#edeef0"), key=lambda c: ratio(c, soft))
        out[mode] = {
            "--accent": acc, "--accent-hover": hover, "--on-accent": on_acc,
            "--link": link, "--accent-soft": soft, "--accent-soft-text": soft_text, "--focus": link,
        }
    return out, notes


def cmd_brand(args):
    brand = args[0]
    opts = dict(zip(args[1::2], args[2::2]))
    toks, notes = brand_tokens(
        brand, opts.get("--surface", "#ffffff"), opts.get("--bg", "#f9f9fb"),
        opts.get("--dark-surface", "#18191b"), opts.get("--dark-bg", "#111113"))
    print(f"/* Accent roles generated from {brand} by uicolor.py brand */")
    for n in notes:
        print(f"/* {n} */")
    print(":root {")
    for k, v in toks["light"].items():
        print(f"  {k}: {v};")
    print("}\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme=\"light\"]) {")
    for k, v in toks["dark"].items():
        print(f"    {k}: {v};")
    print("  }\n}")
    print(':root[data-theme="dark"] {')
    for k, v in toks["dark"].items():
        print(f"  {k}: {v};")
    print("}")
    surf = {"light": (opts.get("--surface", "#ffffff"), opts.get("--bg", "#f9f9fb")),
            "dark": (opts.get("--dark-surface", "#18191b"), opts.get("--dark-bg", "#111113"))}
    print("\n/* checks */")
    failed = 0
    for mode, t in toks.items():
        s, b = surf[mode]
        checks = [("label on accent", t["--on-accent"], t["--accent"], 4.5),
                  ("label on hover", t["--on-accent"], t["--accent-hover"], 4.5),
                  ("link on surface", t["--link"], s, 4.5), ("link on bg", t["--link"], b, 4.5),
                  ("soft text on soft", t["--accent-soft-text"], t["--accent-soft"], 4.5),
                  ("focus on surface", t["--focus"], s, 3.0)]
        for name, fg, bg_, need in checks:
            r = ratio(fg, bg_)
            failed += r < need
            print(f"/* {mode:5} {'PASS' if r >= need else 'FAIL'} {r:5.2f}:1 {name} */")
        shape = ratio(t["--accent"], s)
        if shape < 3.0:
            print(f"/* {mode:5} WARN {shape:5.2f}:1 accent fill vs surface: the label passes, but the button shape is faint;"
                  f" add a --border-strong outline or use the soft style in this mode */")
    return 1 if failed else 0

# ---------- token files ----------

VAR_RE = re.compile(r"(--[\w-]+)\s*:\s*([^;{}]+?)\s*(?=;|})")


def load_css_vars(path):
    text = re.sub(r"/\*.*?\*/", "", open(path, encoding="utf-8").read(), flags=re.S)
    marker = re.search(r"prefers-color-scheme:\s*dark|data-theme=[\"']?dark|\.dark\b|\.dark-theme\b", text)
    light_src, dark_src = (text[:marker.start()], text[marker.start():]) if marker else (text, "")
    light = {k: v.strip() for k, v in VAR_RE.findall(light_src)}
    themes = {"light": light}
    if dark_src:
        themes["dark"] = {**light, **{k: v.strip() for k, v in VAR_RE.findall(dark_src)}}
    return themes


def is_color(v):
    try:
        parse_color(v)
        return True
    except (ValueError, IndexError):
        return False


def cmd_check(args):
    opts = dict(zip(args[::2], args[1::2]))
    pairs = json.load(open(opts["--pairs"], encoding="utf-8"))
    themes = load_css_vars(opts["--css"]) if "--css" in opts else {"light": {}}
    failed = 0
    for theme, tv in themes.items():
        print(f"== {theme} ==")
        for p in pairs:
            fg = tv.get(p["fg"], p["fg"])
            bg = tv.get(p["bg"], p["bg"])
            need = THRESHOLDS[p.get("kind", "text")]
            r = ratio(fg, bg)
            failed += r < need
            print(f"{'PASS' if r >= need else 'FAIL'}  {r:5.2f}:1 (need {need})  {p.get('name', '')}  {p['fg']}={fg} on {p['bg']}={bg}")
    print(f"\n{failed} failing pair(s)")
    return 1 if failed else 0


def cmd_contrast(args):
    over = args[args.index("--over") + 1] if "--over" in args else "#ffffff"
    fg, bg = args[0], args[1]
    r = ratio(fg, bg, over)
    print(f"{fg} on {bg}: {r:.2f}:1  text {'PASS' if r >= 4.5 else 'FAIL'} · large/ui {'PASS' if r >= 3 else 'FAIL'}")
    return 0 if r >= 4.5 else 1


def dtcg_value(name, v):
    if is_color(v):
        r, g, b, a = parse_color(v)
        val = {"colorSpace": "srgb", "components": [round(r, 4), round(g, 4), round(b, 4)], "hex": to_hex(r, g, b)}
        if a < 1:
            val["alpha"] = round(a, 4)
        return {"$type": "color", "$value": val}
    m = re.fullmatch(r"(-?[\d.]+)(px|rem)", v)
    if m:
        return {"$type": "dimension", "$value": {"value": float(m.group(1)), "unit": m.group(2)}}
    m = re.fullmatch(r"(-?[\d.]+)(ms|s)", v)
    if m:
        return {"$type": "duration", "$value": {"value": float(m.group(1)), "unit": m.group(2)}}
    m = re.fullmatch(r"cubic-bezier\(([^)]*)\)", v)
    if m:
        return {"$type": "cubicBezier", "$value": [float(x) for x in m.group(1).split(",")]}
    if re.fullmatch(r"[\d.]+", v):
        return {"$type": "number", "$value": float(v)}
    return None


def cmd_dtcg(args):
    opts = dict(zip(args[::2], args[1::2]))
    theme = opts.get("--theme", "light")
    tv = load_css_vars(opts["--css"])[theme]
    out, skipped = {}, []
    for name, v in tv.items():
        tok = dtcg_value(name, v)
        if tok is None:
            skipped.append(name)
            continue
        group = {"color": "color", "dimension": "size", "duration": "motion", "cubicBezier": "motion", "number": "number"}[tok["$type"]]
        out.setdefault(group, {})[name.lstrip("-")] = tok
    out["$description"] = f"ui-craft tokens ({theme}) exported from {opts['--css']}; skipped (not representable): {', '.join(skipped) or 'none'}"
    json.dump(out, sys.stdout, indent=2, ensure_ascii=False)
    print()
    return 0


def cmd_sample(args):
    try:
        from PIL import Image
    except ImportError:
        print("Pillow is required: pip install pillow")
        return 2
    img = Image.open(args[0]).convert("RGB")
    if "--box" in args:
        x, y, w, h = (int(n) for n in args[args.index("--box") + 1].split(","))
        raw = img.crop((x, y, x + w, y + h)).tobytes()
        px = [tuple(raw[i:i + 3]) for i in range(0, len(raw), 3)]
        cols = [tuple(c / 255 for c in p) + (1.0,) for p in px]
        cols.sort(key=luminance)
        dark, light = cols[0], cols[-1]
        r = ratio(dark, light)
        print(f"darkest {to_hex(*dark[:3])} · lightest {to_hex(*light[:3])} · {r:.2f}:1 (estimate: anti-aliasing and compression lower measured contrast)")
        return 0
    pts = [tuple(int(n) for n in args[i + 1].split(",")) for i, a in enumerate(args) if a == "--at"]
    cols = [tuple(c / 255 for c in img.getpixel(p)) + (1.0,) for p in pts]
    for p, c in zip(pts, cols):
        print(f"{p}: {to_hex(*c[:3])}")
    if len(cols) >= 2:
        print(f"{ratio(cols[0], cols[1]):.2f}:1 first on second")
    return 0


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    cmd, rest = argv[0], argv[1:]
    return {"contrast": cmd_contrast, "check": cmd_check, "brand": cmd_brand,
            "dtcg": cmd_dtcg, "sample": cmd_sample}.get(cmd, lambda a: (print(__doc__), 2)[1])(rest)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
