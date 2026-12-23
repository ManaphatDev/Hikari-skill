# UI Spec — dimensional drawing

Draw one subject the way Apple's accessory dimensional drawings do: one dense sheet, notes top-left, a plan view, an exploded view, small detail views and variable tables. A developer should be able to rebuild the component's **architecture** from it (spacing, sizes, radii, layers, states, hit area) without the copy. Output is one self-contained HTML file; publish it as an artifact where the environment offers one, otherwise save the `.html`.

Worked examples next to this file (copy their drawing kit instead of starting blank):
- `examples/button-sheet.html` — control: state strip, focus-ring corner, hit area, token names, `[CHECK]` and `*` flags
- `examples/dialog-sheet.html` — overlay: scrim, viewport placement, header controls, field, footer actions
- `examples/card-sheet.html` — container: flexible width, body well, nested corner, shadow envelope

Adapted from `dimensional-drawing` by Enes Ozturk (MIT); see the plugin's NOTICE.md.

## 0. Load what you need

- `../core/GUIDE.md` for the rules the sheet checks (spacing scale, concentric corners, states, contrast). Read it once per conversation, relative to this skill's base directory.
- The platform skill only for platform values: `../mobile/GUIDE.md` (touch targets, safe areas, sheets) or `../web/GUIDE.md` (breakpoints, focus, pointer vs touch).
- `references/drawing-kit.md` and `references/views.md` before drawing: helper API, line weights, lettering, pitfalls; which views each component type needs.
- `references/motion.md` only when asked to animate the sheet.
-

## 1. House rules

1. **Monochrome.** Black line on white, grays only. Tell things apart by line weight, dash, hatch and light gray fill. Single light theme by design (`color-scheme: light`, every color explicit).
2. **Architecture, not content.** Draw slots, never real copy: `TITLE SLOT · FLEX`, `ACTION · HUG`, `CONTENT SLOT · FILL`, `LABEL SLOT`, `VALUE SLOT`, lead box with an X. No text-width dimensions. HUG = sized by content, FLEX = takes remaining space, FILL = parent width.
3. **Variables, not numbers.** Every dimension on the drawing is a code; tables give code, variable, value. Derived values are formulas with the result: `H1 = 2·S1 + H3 = 64`, `R2 = R1 − B − S6 = 11`.
4. **Unbranded.** No product or company names, logos or wordmarks unless the user asks. Neutral drawing numbers (`UI-CARD-001`).
5. **Never invent values.** Anything not in the source is `[TBD]` and drawn as a proportional schematic. A sample made for illustration says so in the SOURCE cell.
6. **Tokens name the variables.** When the project has tokens, the VARIABLE column holds the token name (`space-4`, `radius-m`); otherwise a short descriptive name (`body-pad`). Project context wins, as in core §1.
7. **Record, flag, don't fix.** The sheet documents what exists. Rule breaks are marked on the sheet (§5) and fixed later with `fix`; never quietly round a measured 6 to 8.

## 2. Code system

| Prefix | Meaning | Examples |
|---|---|---|
| S# | spacing | S1 container pad, S2 inner pad, S3 stack gap, S4 min gap flex↔hug, S5 lead gap, S6 inner inset |
| H# / Z# / I# | heights / square sizes / icon size | H1 header-min, H3 action-h, H5 input-h, Z1 lead, I1 icon |
| LH / FS | label line-height / font size (only where they set a height) | `S3 = (H1 − LH) ÷ 2` |
| B, W | border, width (range or fixed) | W = 420–680, W = HUG |
| R# | radius | R1 container, R2 inner = R1 − B − S6, R4 pill = h ÷ 2, R5 ring = R1 + F2 |
| F# / FC | focus ring width, offset; ring contrast requirement | F1 2, F2 2, FC ≥ 3:1 |
| T# | hit area | T1 touch min (44 pt iOS, 48 dp Android), T2 web min 24 px |
| Y, BL, SP, E# | shadow offset / blur / spread, envelope | E1 = BL+SP−Y, E2 = BL+SP, E3 = BL+SP+Y |
| V1, MH, SA# | viewport margin, max height, safe-area insets | MH = 100vh − 2·V1, SA1 bottom inset |

## 3. Measure

1. **Read the real source**: repo file, Storybook story, design file, artifact or URL. Survey every instance (grep counts) so the variables describe the system, not one example; note the instance count in SOURCE.
2. **Render and walk the box tree** in Playwright: strip zoom and template holes, wait for fonts, read `getBoundingClientRect` and `getComputedStyle` (padding, gap, radius, border, min-height, flex-shrink, min-width, outline, outline-offset, box-shadow). Measure at two widths when the component is responsive (width HUG vs FILL, font-size per breakpoint) and once at 200 % text (`html{font-size:200%}`) to back the 200 % note. Padding that is not symmetric, or a height that is not `2·pad + line-height`, means something else is in the box (an edge shadow, a border): record it as its own code.
3. **States**, each on a **fresh page load** (a click makes the next Tab start from the clicked element and lands on a neighbor): focus-visible by pressing Tab once (a mouse click can focus a button without `:focus-visible`, and a product that styles `:focus` shows its ring on click anyway, so the Tab state is the one to record); hover and pressed with CDP `CSS.forcePseudoState` (`hover`, `active`), because a real `mouse.down` also focuses the control and mixes the focus style into "pressed"; disabled and loading via props or the story's controls. Also read the box's `getBoundingClientRect` in every state (a pressed control may move) and `getComputedStyle(el, '::before' | '::after')` (pseudo-elements that extend the hit area are not in the rect). `node scripts/measure-states.mjs <page> --sel '<selector>' [--widths 1000,375] [--zoom200]` does all of this and prints JSON per state. A state the source lacks is listed as `[TBD]`, not drawn from imagination.
4. **Hit area**: the element's own box plus any padding, `::before` extension or platform default. If nothing extends a control below the platform minimum, mark it `[CHECK]`.
5. **Native code** (SwiftUI, Compose, Flutter): read values from modifiers and theme files; units pt / dp, say so in UNITS.
6. **Screenshot only**: measure pixels, state the scale factor, mark every value `≈` and keep the uncertainty in the notes.

## 4. Page and sheet

- **Title block** (HTML, top): title + one-line scope, DWG NO., REV (letter + date), SHEETS, UNITS, SCALE, SOURCE; numbered general notes in two columns; a row of 6–7 key variables.
- **Sheet**: one SVG per sheet, `viewBox="0 0 1700 1060"`, inside an `overflow-x:auto` frame with `min-width:1100px`. Prefer one sheet; a second keeps the same structure and notes cross-reference (`SEE SHEET 2`). Footer under the sheet: `DATE | UI COMPONENT REFERENCE` left, `NAME, ARCHITECTURE | n` right.
- **Layout on the sheet**: notes top-left (boxed numbers that also appear on the drawing); plan view top-center at a scale where most chain dimensions span ≥ ~28 px (smaller spans take arrows outside); exploded layers left (canvas → [scrim] → shadow → [hit area] → [focus ring] → container → inset surfaces → slots); detail views along the bottom; variable tables in the right column. Coordinates, line weights and helpers: `references/drawing-kit.md`.

### Views by component type

Button / chip / input (state strip, focus-ring corner, hit area), card / list row, dialog / popover (viewport placement, scrim), bottom sheet (safe area, detents, keyboard), page layout (one plan per width). What each needs: `references/views.md`.

## 5. Hikari checks marked on the sheet

The drawing stays neutral, but these rules are checked while measuring and marked where they fail:

| Check | Rule | Mark on the sheet |
|---|---|---|
| Spacing on the 4/8 scale | core §3 | value `6 *` in the table, note "* = off the 4/8 scale" |
| Concentric corners | core §3 | inner radius drawn as `R1 − B − S6`; a measured value that differs → `[CHECK]` |
| Hit area ≥ platform minimum | mobile targets; WCAG 2.5.8 (24 px) on web | T1 / T2 drawn as hatched band; missing extension → `[CHECK]` |
| Focus ring present and outside the fill | WCAG 2.4.7, 1.4.11 (≥ 3:1) | F1, F2, R5 drawn; FC ≥ 3:1 stated as a requirement (color is out of scope) |
| States complete | core §6 | every missing state listed `[TBD]` in the strip |
| 200% text | WCAG 1.4.4 | note that HUG heights and widths grow; flag fixed heights that would clip `[CHECK]` |
| Stacked-mark scripts (Thai) | core localization, `../core/references/locale-th.md` | when the product ships Thai: render each fixed-height text slot with a stacked-mark sample (`ปั๊ม ผู้ใหญ่ ญี่ปุ่น`) in the real Thai font, size and height; a clipped or touching mark, or body text below LH 1.5·FS, → `[CHECK TH]`. No Thai font available → `[CHECK TH]` as unverified |

Lettering is English caps by default (a drawing convention). If the user wants Thai on the sheet, use a Thai family (IBM Plex Sans Thai, Noto Sans Thai), no `text-transform` or letter-spacing on Thai text, and line-height ≥ 1.5 in the HTML parts.

## 6. Before publishing

1. Every code on the drawing exists in a table; every formula closes (header = 2·S1 + H3, W = sum of the chain). The checker verifies table formulas; chain sums on the drawing (overall = sum of regions) you add up yourself.
2. Run `node scripts/sheetcheck.mjs <sheet.html> --shot <dir>` from this skill's base directory (needs Playwright: `npm install --prefix motion/headless` once, or any global install; offline it checks with fallback fonts and says so). It renders the sheet and fails on overlapping labels, lines running through labels, labels crossing the sheet border, non-gray colors, codes drawn but not defined, and table formulas that don't close. Then look at the screenshot yourself: crowded chains, arrows crossing arrows, empty quadrants.
3. Fix in one pass, re-run until it prints `ok`, then deliver.

To animate the finished sheet, follow `references/motion.md`.

## 7. Reply

One or two sentences in the user's language: what was drawn, then the `[TBD]` values the team should define and the `[CHECK]` items (with "fix with `fix`" when the user owns the code).
