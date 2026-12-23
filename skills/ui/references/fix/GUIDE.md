# UI Polish

Change the work, not just describe it. review finds and ranks; fix fixes and proves the fix. `[CHECK]` and `*` items on a `spec-sheet` sheet are fix candidates too; redraw the sheet after the fix.

## 0. Load what you need

Read `../core/references/micro-interactions.md`, `../core/GUIDE.md` and the platform skill (`../mobile/GUIDE.md` or `../web/GUIDE.md`) relative to this skill's base directory, unless already loaded. If a path does not resolve, invoke `../core/GUIDE.md` and the platform skill by name. Tools live in `../review/scripts/` (`uiscan.py`, `uicolor.py`).

## 1. Scope and guardrails

- Polish keeps the product's identity: its design system, brand colors, fonts, copy voice and information architecture stay unless they break a rule. Bigger changes (new navigation, new flow) are proposals, not silent edits.
- Work on a copy or a branch when the files are the user's originals; say which files changed.
- Don't touch business logic, data fetching or tests except where a UI fix requires it (e.g., adding a label id).

## 1a. Decide how much to change

Read the baseline (§2) honestly before planning, using `../core/references/ai-tells.md`:
- **Heavy**: many signs across color, type, icons and copy. Full fix order (§3).
- **Light**: mostly designed, a few signs left. Fix only what was found; keep palette, type, layout and visuals. Bigger ideas (a missing rich moment, a hero scene) go under "Proposed, not applied".
- **None**: say so plainly and suggest at most three refinements with exact values; apply them only if the user agrees. Never change a good screen just to make it different.
Accessibility and platform blockers (§3 steps 1–2) and gaps in the micro-interaction floor (`micro-interactions.md` §3) are fixed at every level: adding missing feedback is not changing a good screen for the sake of it.

## 2. Baseline

1. Code: `python3 ../review/scripts/uiscan.py <paths> --json > before.json` (run from this skill's base directory, or use the absolute path). Note the counts by severity.
2. Colors: list the text/background and control/background pairs actually used; check with `uicolor.py contrast` or, for a token file, `uicolor.py check`.
3. Read the screens against: the minimum principle set (`core` §1b), states (§6), AI tells (§8 and `../core/references/ai-tells.md`; list each sign with where it lives), and the platform checklist.

## 2b. Quick pattern check (13 items)

Report each as ✅ ok / ❌ missing / ➖ not relevant, with the screen where it applies:

1. **Loading**: skeleton screens for lists, tables and cards (spinner only for small areas); no layout jump when data arrives.
2. **Long tasks**: determinate progress bar for uploads and imports.
3. **Feedback**: every save, delete or send confirms (toast/snackbar or inline status); reversible destructive actions offer Undo.
4. **Empty states**: every list has an empty state with a next step.
5. **Errors**: network and server errors show a human message and Retry, keep input; never a blank screen.
6. **Forms**: visible labels, inline validation on blur, focus to first error on submit, required/optional marked.
7. **Overlays**: modals only for decisions that must block; long forms on a page or full-screen modal; bottom sheets for quick mobile tasks; side drawers for filters and details on wide screens.
8. **Menus**: row actions in a kebab ⋮ / meatballs ⋯ menu; plain action lists in a dropdown menu, richer content in a popover; icon-only buttons have an accessible name and, on pointer devices, a tooltip.
9. **Navigation**: current location highlighted; back link or breadcrumbs on deep pages; app primary nav is a tab bar / navigation bar / rail, not a hamburger.
10. **Selection**: long option lists use a combobox or searchable picker; active filters appear as removable chips.
11. **Settings**: toggle switches for settings that apply instantly, checkboxes for options saved with a button.
12. **Speed feel**: likes, toggles and reorders are optimistic where rollback is safe.

13. **Micro-interactions**: every control and state change meets the floor in `micro-interactions.md` §3. Write the inventory (§2) of this screen first and fix from it.

Names come from `../core/references/ui-glossary.md`; when a check fails, name the pattern that fixes it.

## 3. Fix in this order

1. **Severity 4–3 blockers**: blocked paste, missing labels and names, non-semantic controls, removed or weak focus, failing contrast, zoom blocked, broken keyboard path, missing error recovery.
2. **Platform conformance**: navigation pattern, targets ≥ 44 pt / 48 dp, safe areas, sticky CTA space, input types and autocomplete.
3. **States and the changes between them**: add or repair loading (layout-matched skeleton), empty, error with retry, offline, overflow; then each row of the inventory (pressed, pending, done, added, removed, opened, closed).
4. **Hierarchy and layout**: one primary action per region, grouping by space, remove card-in-card and per-row cards, fix alignment and spacing to the scale.
5. **AI tells and copy**: gradients, emoji icons, greeting blocks, stat-tile homes, generic CTAs → verbs that say the result; real content lengths. Use the fix paired with each sign in `ai-tells.md`; replace filler visuals per `hero-visuals.md`, asking before any paid image generation.
6. **Tokens**: replace ad-hoc values with the project's tokens, or the starter tokens / `uicolor.py brand` output when the project has none.

Make each fix minimal and local. Prefer the platform component over a custom rebuild.

## 4. Prove it

1. Re-run `uiscan.py` → `after.json`; every remaining sev ≥ 3 hit is either fixed or explained (false positive, out of scope, needs a decision).
2. Re-check every changed color pair. If the UI renders, run `../review/scripts/uimeasure.mjs` before and after and put both values in the report table.
3. If a browser or preview is available, view the result at the widths that matter (320, 390, 768, 1280) and fix what looks wrong.
4. **Template check**: swap the product name for a competitor's. If the screen still fits, it has become a template: propose (light) or apply (heavy) stronger copy, one rich moment and one signature detail from the product's world (`ai-tells.md` → Template look).

## 5. Report

Short, in the user's language:

```markdown
**Polished:** [files / screens]
**Scanner:** sev4 2 → 0 · sev3 15 → 1 · sev2 9 → 3 (remaining: [why])
**Changed**
- [where] — [what] (rule: N3 / WCAG 2.4.7 / mobile §3)
**Proposed, not applied** (needs your decision)
- [bigger change] — [why]
**Not checked** — [e.g., screen-reader output on a real device]

| # | Check | Before | After |
|---|---|---|---|
| 1 | Loading | ❌ | ✅ |
| … | | | |

**Pattern names to use in your next prompts:** [5 names from the glossary that would have described this work, each with one line]
```

Rules while fixing: reuse the project's component library (shadcn/ui, MUI, Radix, Material, SwiftUI…) instead of adding a new one, and ask before adding dependencies. Show the planned diff before large edits. Take durations and curves from `micro-interactions.md` §6, honor reduced motion, nothing flashes. After fixing, use the screen (press, submit twice, fail, delete) and report what you saw.
