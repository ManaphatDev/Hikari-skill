# Hikari

Practical UI/UX skills for mobile and web, plus a separate audit workflow. Built from official platform guidance, open-source token systems and proven community checklists. Project-agnostic: each project's own design system and locale take priority; the plugin fills gaps. Thai is included as an optional locale pack.

## Install

```
/plugin marketplace add ManaphatDev/hikari-skill
/plugin install hikari@hikari-skill
```

## Use

One skill, five commands. Ask in plain words, or name one:

| Command | Use it for |
|---|---|
| `/hikari:ui build` | Make or redesign a screen, site or app |
| `/hikari:ui plan` | Study real products, map screens, plan user tests |
| `/hikari:ui review` | Report problems or test a component, change nothing |
| `/hikari:ui fix` | Find problems and repair them |
| `/hikari:ui docs` | PRD, team docs, spec sheet |

Guides load only when a task needs them. Hooks scan UI files after an edit and before the turn ends.

Platform facts carry a "checked" date. Re-check Apple HIG after each WWDC (June) and Material release notes after each Google I/O (May).

## Tools included
`uiscan.py`, `uimeasure.mjs`, `scan_diff.py` and `check_docs.py` print their version with `--version`; it matches the plugin version.
- `skills/ui/references/core/scripts/industry.py` — looks up a starting point for 217 industries (Thai or English text): visual direction, brand words, Thai-capable fonts, a seed color for `uicolor.py brand`, and common mistakes; data in `references/industries.json`; starting points written from general practice, not research.
- `skills/ui/references/review/scripts/uiscan.py` — static code scan (HTML, CSS, JSX/TSX, Vue, Svelte): ~30 rules for accessibility, UX, Thai typography and AI-look tells, with severity, `file:line`, principle/WCAG reference, same-rule CSS contrast; `--json`; exit 1 on sev ≥ 3.
- `skills/ui/references/review/scripts/uimeasure.mjs` — measures a rendered page (or each scenario / state on it) against published standards and prints pass / fail with the value: WCAG 1.4.3 text contrast, 1.4.11 focus-ring contrast (outline or box-shadow ring), 2.4.7 focus visible by Tab, 2.5.8 target size (plus 44 pt / 48 dp with `--touch`), 1.4.10 reflow at 320, 1.4.4 200 % text (clipping, plus px text that does not grow), 1.4.12 text spacing, clipped text, Thai line-height; axe-core WCAG A/AA rules when installed. Needs Playwright.
- `skills/ui/references/docs/scripts/check_docs.py` — checks a PRD (Thai or English headings) and the project docs folder: every section present and filled, metrics with a numeric target and a way to measure, each task with a story, Given / When / Then, empty, error and accessibility criteria, no placeholders.
- `skills/ui/references/review/scripts/scan_diff.py` — runs `uiscan.py` on the base and head version of every changed UI file and reports findings introduced and fixed, plus removed accessibility signals; read-only on the git tree.
- `skills/ui/references/spec-sheet/scripts/sheetcheck.mjs` — renders a drawing sheet in Chromium and fails on overlapping labels, labels crossing the sheet border, non-gray colors and codes drawn but missing from the tables; `--shot` saves screenshots. Needs Playwright.
- `skills/ui/references/spec-sheet/scripts/measure-states.mjs` — measures one element at rest, hover, pressed, focus-visible (Tab), its `::before` box, at several widths and 200 % text, on fresh page loads.
- `skills/ui/references/spec-sheet/motion/headless/render.mjs` — renders a sheet's motion scene to MP4 (Playwright + ffmpeg) or a single still.
- `tests/check_plugin.py` — run after any edit: frontmatter, every referenced path, JSON, identical tool copies, token contrast, brand generator. Exit 1 on failure.
- `skills/ui/references/core/scripts/uicolor.py` (identical copy in `skills/ui/references/review/scripts/` so the audit works on its own; standard library, Pillow only for screenshots):
  - `contrast` — WCAG 2.x ratio for hex, rgb(), hsl(), oklch(), alpha colors
  - `check` — every token pair in light and dark; exits non-zero on failure (CI-friendly)
  - `brand` — accessible accent roles (light + dark) from one brand color
  - `dtcg` — export tokens.css as W3C Design Tokens Format 2025.10 JSON for Style Dictionary / Terrazzo
  - `sample` — estimate contrast from a screenshot region or exact pixels
- `skills/ui/references/core/references/ui-glossary.md` — ~60 UI pattern names with other names, iOS / Android / web equivalents and how to ask for each; skills name the pattern when you describe it vaguely.
- `skills/ui/references/core/references/visual-directions.md` — six brand-led directions (calm utility, friendly consumer, editorial, premium, bold, technical) with Thai + Latin Google Fonts, radius, density, color and motion rules; replaces picking a trend style.
- `skills/ui/references/core/references/ai-tells.md` — sign → fix catalog of AI-generated tells, incl. mobile and Thai, and the template-look swap test.
- `skills/ui/references/core/references/hero-visuals.md` — product preview or one scene instead of filler; prompt recipe; placement and LCP.
- `skills/ui/references/core/references/tokens.css` — starter tokens mapped from Radix Colors v3 (MIT): slate + indigo + green/amber/red; every listed pair passes WCAG 2 AA in light and dark.

## Locale packs
- `skills/ui/references/core/references/locale-th.md` — Thai typography, dates (พ.ศ.), formats, payments, PDPA consent, copy.
- Add another market by creating `locale-<code>.md` with the same headings; the skills load it when the audience matches.

## Precedence with other installed skills
- Product UI values (tokens, states, platform specs) here win over generic taste rules from `antislop-*` and `frontend-design`; `frontend-design` stays the better fit for expressive marketing and brand pieces.
- `review` is the structured, severity-ranked review; general design critique skills remain fine for quick opinions.
- Charts: `dataviz`. SEO for marketing pages: `searchfit-seo`.
- Hand-off: `spec-sheet` is the measured drawing of one component; general hand-off documents (specs for a whole feature, redline notes in a design tool) can use a hand-off skill such as `design:design-handoff` alongside it.

## Sources
- Apple Human Interface Guidelines (incl. Sidebars, Liquid Glass)
- Material 3, Material 3 Expressive, Android window size classes, canonical layouts, adaptive navigation
- WCAG 2.2 (incl. 2.4.11, 2.5.7, 2.5.8, 3.3.7, 3.3.8)
- Vercel Web Interface Guidelines (paraphrased)
- Radix Colors v3.0.0 (MIT); W3C Design Tokens Format 2025.10
- Nielsen's 10 usability heuristics and 0–4 severity scale
- Laws of UX (Jon Yablonski); Don Norman, The Design of Everyday Things; Gestalt principles
- Core Web Vitals thresholds (LCP 2.5 s, INP 200 ms, CLS 0.1 at p75)
- Apple accessory dimensional drawings (style reference); `dimensional-drawing` by Enes Ozturk (MIT), adapted for spec-sheet
- `skills` by Jakub Krehel (MIT, https://github.com/jakubkrehel/skills), adapted for component-test and review's change review
- DESIGN.md format by Google Labs (https://github.com/google-labs-code/design.md, Apache-2.0, alpha), referenced for the team templates; AGENTS.md open format
- `unslop` by Damir Sokolovsky (CC BY 4.0, https://github.com/heydamir/unslop), adapted for ai-tells.md, hero-visuals.md and the fix change-level gate

Rules are tagged [spec], [guide] or [practice] so the strength of each claim is visible.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
