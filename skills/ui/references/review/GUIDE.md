# UI Audit

Find and rank problems with evidence; do not redesign during the audit. To apply fixes afterwards, use `fix`. For a measured anatomy / spec sheet of one component, use `spec-sheet`; its variable codes (S1, R2, T1…) can be cited in findings.

## 0. Load the yardstick

Sibling guides sit next to this folder, so `../<name>/…` paths resolve from this guide's folder.

Read `../core/GUIDE.md` and the platform skill (`../mobile/GUIDE.md` or `../web/GUIDE.md`) relative to this skill's base directory, unless already loaded; add `../flows/GUIDE.md` when auditing a multi-step task. Full checklist: `references/checklist.md`. Report format: `references/report-template.md`.

## 1. Set up

Establish from the request, or state an assumption:
- **Artifact** and what it cannot show (a screenshot cannot show focus order, timing, screen-reader output, or exact colors of anti-aliased text).
- **Platform**: iOS, Android, PWA, responsive web, desktop web app.
- **Users and top 3–5 tasks**.
- **Depth**: Quick scan (default for 1–3 screens: passes 3–8 and 10, top issues), Full (all passes, all tasks), **Detailed** (Full plus the heuristic score, the measured-evidence table and a block per finding; use when the user asks for a detailed or scored report, or the report goes to people outside the team), Focused (one pass or one flow), or **Pattern check** (the 13-item ✅/❌/➖ list in `../fix/GUIDE.md` §2b, naming the missing pattern for each ❌).
- **Previous audit**: if one exists in the conversation or files, this is a re-audit (§6).
- **A code change instead of a screen** ("review my changes", a branch, `pr 482`): follow `references/change-review.md` instead of §2–§8. It resolves the scope from git, measures base against head with `scripts/scan_diff.py` (uiscan findings introduced / fixed, removed accessibility signals), re-measures rendered surfaces with `uimeasure.mjs` when a preview runs, classifies findings Introduced / Regression / Pre-existing with this skill's severity, and ends with a verdict. Read-only: never checkout, switch or stash.

## 2. Walk the tasks (cognitive walkthrough)

At every step of each top task, as a first-time user:
1. Will they know what to do here?
2. Will they notice the control that does it?
3. Will they understand the control does what they want?
4. After acting, will they see it worked and what is next?

Repeat as an expert: speed, shortcuts, needless repetition.

## 3. Run the passes

1. Task flow · 2. Nielsen's 10 heuristics · 3. Visual hierarchy and layout · 4. Platform conformance · 5. States · 6. Accessibility (WCAG 2.2 AA) · 7. Content, copy and localization · 8. AI-generated tells · 9. Performance signals · 10. Micro-interactions.

Items per pass: `references/checklist.md`. Pass 10 runs in every depth, Quick scan included, against `../core/references/micro-interactions.md`: list the screen's controls and state changes, try each one (press, Tab, submit twice, fail it, delete, open and close, reduced motion), and report the missing ones. Severity: an action that can be sent twice, or gives no pending, result or error = 3; no pressed state, or overlays and list changes that jump = 2; polish = 1. From screenshots alone, mark the pass Needs testing.

For pass 8, list each sign from `../core/references/ai-tells.md` with where it lives, and say plainly when there are none.

## 4. Measure instead of guessing

Use tools whenever the artifact allows; label results Verified only when measured.

- **Contrast** with `scripts/uicolor.py` in this skill (an identical copy of the one in core):
  - known colors (code, CSS, design file): `uicolor.py contrast "#fg" "#bg"` (hex, rgb(), hsl(), oklch(), alpha all accepted) → Verified.
  - token files: `uicolor.py check --css tokens.css --pairs pairs.json`.
  - screenshots only: `uicolor.py sample shot.png --box X,Y,W,H` (needs Pillow) → Likely, since anti-aliasing and compression lower the measured value; prefer lossless PNG.
- **Live URL, automated a11y**: `npx @axe-core/cli <url>` when the network allows; report rule IDs and counts, then confirm each in context (automated tools miss most issues and report some false positives).
- **Live URL, performance and a11y scores**: `npx lighthouse <url> --only-categories=performance,accessibility --output=json --output-path=./lh.json --chrome-flags="--headless"` when Chrome and network are available. Lab data ≠ field Core Web Vitals; say which you have.
- **No shell access to the site** (blocked network, login wall): use the available browser tools to inspect, or mark the item "Needs testing" and give the exact command for the user to run.
- **Rendered page** (URL, dev server or HTML file): `node scripts/uimeasure.mjs <page> --widths 320,1280 [--touch] [--axe]` reports controls with no pressed style (Hikari floor, not WCAG), measures text contrast (1.4.3), focus visible and ring contrast by Tab (2.4.7, 1.4.11), target size (2.5.8; 44 pt / 48 dp with `--touch`), reflow at 320 (1.4.10), 200 % text (1.4.4), text spacing (1.4.12), clipped text and Thai line-height, and runs axe-core when installed. Quote its measured value and threshold in each finding. It cannot see controls the browser does not expose (a clickable `div` is absent from its target and focus rows), so pair it with `uiscan.py`.
- **Code**: `python3 scripts/uiscan.py <paths>` (add `--json` for machine output) reports `file:line [sev] RULE message (reference)` for a11y, UX and AI-look patterns, including same-rule CSS contrast. Confirm each hit in context; it cannot judge layout or rendered contrast. Then run the manual pattern list in `references/checklist.md` §Code for what the scanner misses.

## 5. Rate each finding

Severity (Nielsen 0–4), from frequency × impact × persistence:

| Sev | Meaning | Action |
|---|---|---|
| 4 | Catastrophe: blocks a task, loses data, or fails accessibility on a core path | Fix before release |
| 3 | Major: frequent or costly confusion, errors, slowdowns | Fix next |
| 2 | Minor: friction with a workaround | Schedule |
| 1 | Cosmetic | When convenient |
| 0 | Not a problem (only note to prevent a wrong fix) | — |

Effort: S (≤ 1 h), M (≤ 1 day), L (more). Rank by severity, then effort ascending.

Pass scorecard: rate each pass Good / Needs work / Poor with one line of reason.

**Heuristic score (Detailed depth; optional otherwise).** Tag every finding with the Nielsen heuristic it breaks (H1–H10, the numbering in `references/checklist.md` §2). Each heuristic then scores from its worst finding, by this fixed rule and nothing else:

| Score | Rule |
|---|---|
| 4 | Checked and no finding |
| 3 | Worst finding is severity 1 |
| 2 | Worst finding is severity 2 |
| 1 | Worst finding is severity 3 |
| 0 | Worst finding is severity 4 |

A heuristic that was not assessed is `n/a` and leaves the total: report `score / (4 × assessed heuristics)`, e.g. `27 / 40` or `22 / 32`. The score is a summary of expert findings, not a measurement: label it so, show it beside the measured counts (WCAG fails, scanner severities) and never replace them, and never use it as a gate (gates use measured numbers). A re-audit shows the score change per heuristic. Because the score follows from the findings, a heuristic cannot be scored without naming the finding behind every score below 4.

## 6. Re-audit

When a previous audit exists: keep finding IDs; mark each Fixed / Partly fixed / Not fixed / Regressed; list new findings with new IDs; show the scorecard change per pass. Verify fixes against the same tasks and artifact type as before.

## 7. Evidence rules

- Every finding: **heuristic** (H1–H10, when the finding breaks one), **where**, **observed**, **why** (principle ID from `../core/references/design-principles.md`, e.g. N3 or H5 / WCAG SC / platform rule), **fix** (concrete value, component, copy or code), **confidence** (Verified / Likely / Needs testing).
- Never invent metrics, quotes or test results; screenshot contrast without known colors is an estimate.
- Praise only what must survive a redesign.
- Expert review finds part of the real problems; recommend testing severity 3–4 areas with about 5 users from the target group.

## 8. Report

Use `references/report-template.md`, in the user's language: the standard form, the **Detailed** form for Detailed depth, or for one or two screens the short form (Blocker / Should fix / Polish). If the user then asks for fixes, switch to the build skills and fix in rank order.
