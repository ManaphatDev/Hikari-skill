# Design tokens: source them, map them, verify them

Never invent a palette per screen. Take tokens from an established, tested system, map them to roles, then verify contrast. Order of preference:

1. **The project's own design system** (or the user's/organization's default). Use it as-is.
2. **The platform's system** for native apps.
3. **An open-source token set** for web/PWA or when no system exists.
4. The starter mapping in `tokens.css` (Radix Colors, already mapped and verified).

## Where to get tokens

| Need | Source | Notes |
|---|---|---|
| Android native | Material 3 color roles via **Material Theme Builder** (m3.material.io/theme-builder) from one brand color; exports themes as code | Use the roles (`primary`, `onPrimary`, `surface`, `onSurfaceVariant`, `outline`…), never raw tonal values |
| iOS native | **System semantic colors** (`.primary`, `.secondary`, system backgrounds, `.separator`) + one accent asset | Automatically adapts to dark mode and Increase Contrast |
| Web / PWA | **Radix Colors** (MIT, `@radix-ui/colors`, light + dark scales of 12 steps) | Steps have documented jobs: 1–2 backgrounds, 3–5 component fills, 6–8 borders, 9–10 solids, 11–12 text |
| Web / Tailwind | Tailwind's default palette (50–950 per hue) | Pick neutral + one accent hue; verify every pair yourself |
| Cross-platform source of truth | **W3C Design Tokens Format 2025.10** (first stable spec, Oct 2025) + Style Dictionary or Terrazzo to generate iOS, Android, web and Flutter outputs | Keep one tokens file; generate per platform |
| Thai fonts | Google Fonts Thai families (IBM Plex Sans Thai, Noto Sans Thai, Anuphan, Sarabun) | Sarabun descends from the Thai government's National Fonts set |

## Verified pitfalls (checked with uicolor.py, WCAG 2.x)

Published systems often target APCA or assume large text, so their "documented" pairings can fail WCAG 2 AA, which is what most accessibility laws and audits use:

| Pair from Radix docs | WCAG 2 result | Fix used in tokens.css |
|---|---|---|
| White text on blue-9 `#0090ff` | 3.26:1 fail | Accent = indigo-9 `#3e63dd` (5.21:1) |
| White on red-9 `#e5484d` (destructive button) | 3.91:1 fail | Solid danger = red-11 `#ce2c31` (5.21:1) |
| slate-7 `#cdced6` border on white ("borders and focus rings") | 1.57:1 fail for control boundaries | Input outlines = slate-9 `#8b8d98` (3.30:1) |
| green-11 on green-3, amber-11 on amber-3, blue-11 on blue-3 | 4.2–4.3:1 fail | Chip text = step 12 on step 3 |
| indigo-9 focus ring on dark slate-2 | below 3:1 | Dark focus ring = indigo-11 |

Rule: whatever the source, run the checker on every text and control pair before shipping.

## Rebrand from one color

```bash
python3 <plugin>/skills/ui/references/core/scripts/uicolor.py brand "#0090ff"
```
Prints accent roles (`--accent`, `--accent-hover`, `--on-accent`, `--link`, `--accent-soft`, `--accent-soft-text`, `--focus`) for light and dark, then the contrast checks. It keeps the brand color when a white or dark label passes 4.5:1 and darkens it only when neither does; links and soft-chip text are searched in OKLCH lightness at the brand hue until they pass. A WARN line means the button fill barely differs from the surface (e.g., a near-white or near-black brand): add an outline or use the soft style there. Paste the output over the accent block in `tokens.css`, then run `check` again. Pass `--surface`, `--bg`, `--dark-surface`, `--dark-bg` if the neutrals differ.

## Export for every platform (W3C Design Tokens Format 2025.10)

```bash
python3 <plugin>/skills/ui/references/core/scripts/uicolor.py dtcg --css tokens.css --theme light > tokens.light.tokens.json
python3 <plugin>/skills/ui/references/core/scripts/uicolor.py dtcg --css tokens.css --theme dark  > tokens.dark.tokens.json
```
Colors become `{"$type": "color", "$value": {"colorSpace": "srgb", "components": [...], "hex": "#..."}}`, px/rem become `dimension`, ms/s become `duration`, easing becomes `cubicBezier`. Shadows and font stacks are listed as skipped. Feed the files to Style Dictionary or Terrazzo to generate Swift, Kotlin/Compose, Flutter and CSS outputs from one source.

## Roles in tokens.css

| Token | Use |
|---|---|
| `--bg` | Page/app background |
| `--surface` | Lists, tables, panels, sheets, inputs |
| `--surface-2` | Hover, selected row, skeleton blocks |
| `--text` / `--text-2` | Primary / secondary text (tertiary = `--text-2` at smaller size) |
| `--border` / `--border-strong` | Decorative dividers / control outlines (3:1) |
| `--accent` / `--accent-hover` / `--on-accent` | Solid primary buttons, active nav, toggles |
| `--link` | Links and accent-colored text |
| `--accent-soft` / `--accent-soft-text` | Selected chips, nav pill, info tint |
| `--focus` | Focus ring |
| `--success`, `--warning`, `--danger` | Status text on surfaces |
| `--*-soft` / `--*-soft-text` | Status chips and banners |
| `--danger-solid` / `--on-danger` | Destructive buttons |

Re-check after any change:
```bash
python3 <plugin>/skills/ui/references/core/scripts/uicolor.py check \
  --css <plugin>/skills/ui/references/core/references/tokens.css \
  --pairs <plugin>/skills/ui/references/core/references/token-pairs.json
```

## Type scale

| Role | Mobile native | Web / PWA | Line-height (Thai) |
|---|---|---|---|
| Display (key number) | 28–34 | 32 | 1.3 |
| Title (screen) | 22 | 24 | 1.35 |
| Heading (section) | 17 semibold | 20 | 1.4 |
| Body | 17 pt iOS / 16 sp Android | 16 | 1.6 |
| Small / secondary | 14–15 | 14 | 1.55 |
| Caption | 12–13 | 12 | 1.5 |

Native apps map these to Dynamic Type styles (iOS) or the Material type scale (Android) so user text-size settings apply.

## Space, radius, elevation, motion
- Space: 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: 6 (small chips), 10 (buttons/inputs on web), 16 (sheets, panels, list groups), full (pills, FAB, avatars). Inner = outer − padding.
- Elevation: none for content; `--shadow-1` sticky bars; `--shadow-2` menus, popovers, dialogs.
- Motion (interaction): 100 ms press and hover, 150 ms closing, 200 ms toggles, tabs and menus, 300 ms dialogs and reorder, 450 ms full-screen sheets and page changes (Material 3 short / medium / long tokens; core §7). Token names and the five curves: `micro-interactions.md` §6, shipped in `tokens.css`. Expressive motion has no duration token.

## Tailwind CSS v4 mapping

```css
@import "tailwindcss";
@import "./tokens.css";

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-surface-2: var(--surface-2);
  --color-fg: var(--text);
  --color-fg-2: var(--text-2);
  --color-line: var(--border);
  --color-line-strong: var(--border-strong);
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-on-accent: var(--on-accent);
  --color-link: var(--link);
  --color-accent-soft: var(--accent-soft);
  --color-accent-soft-text: var(--accent-soft-text);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
  --color-danger-solid: var(--danger-solid);
  --color-on-danger: var(--on-danger);
  --radius-s: var(--radius-s);
  --radius-m: var(--radius-m);
  --radius-l: var(--radius-l);
}
```

## Native mapping

| Token | Jetpack Compose `ColorScheme` | SwiftUI |
|---|---|---|
| `--accent` / `--on-accent` | `primary` / `onPrimary` | AccentColor asset |
| `--accent-soft` / `--accent-soft-text` | `primaryContainer` / `onPrimaryContainer` | Asset colors |
| `--surface` / `--text` | `surface` / `onSurface` | system background / `.primary` |
| `--text-2` | `onSurfaceVariant` | `.secondary` |
| `--border-strong` / `--border` | `outline` / `outlineVariant` | `Color(.separator)` for dividers |
| `--danger` | `error` | `.red` or asset |
