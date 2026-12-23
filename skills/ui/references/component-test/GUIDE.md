# Test a component

Renders one real component on a scratch page, in every state its code reaches or under every worst case that can reach it, and measures each one against published standards. "The error state is fine" becomes a number.

Adapted from `state-machine` and `break` by Jakub Krehel (MIT); see the plugin's NOTICE.md. Thai, mobile, native-preview and measured parts are Hikari additions.

Scripts: `../review/scripts/uimeasure.mjs` and `../review/scripts/uiscan.py` (Node 18+ with Playwright; Python 3).

**Observed or measured, never predicted.** A finding is something the page shows broken or a check that failed, with its value and threshold. "Spacing feels tight" is not a finding; "text escapes the card by 185 px at 560 px" is. "Everything survived" is a complete report. This skill owns no design rules and changes no visuals unasked: each failure names the Hikari skill whose rules fix it. A ranked review of a screen or a code change is `review`.

## 0. Pick the mode

| Mode | Use when the user wants | Page |
|---|---|---|
| **States** | to see or work on each product state (loading, empty, error, roles, plans) | one instance, a switcher, stays up while they iterate |
| **Stress** | to know whether it survives bad content and tight space | every scenario side by side, one look, the page is the report |

"Test this component" without more: run Stress, then offer States. Both can share one scratch folder.

## 1. Scope one component

One component per run: the booking card, the OTP field, the invoice table. "The settings page" spans several, so list them and ask which one. Restate it in one sentence: what it accepts and renders, where it lives in production and where its data comes from.

## 2. Decide what to render

**States mode: the states are the branches the code already has.** Read the component and its data hooks:

| Kind | States |
|---|---|
| Data | loading, empty, error, offline, one item, a typical set, a set long enough to scroll or paginate, partly loaded, stale while refetching |
| Account | role and permission, plan tier, owner vs member, signed out |
| Feature | flags, trial, limit reached, locked feature |
| Input (forms) | pristine, focused, filled, invalid with message, submitting, success |

A state the code cannot reach is not a state: never add a branch to render one. A state core §6 (`../core/GUIDE.md`) requires but the code lacks (no empty state, no error with retry) is reported as **Missing**, often the most useful finding of the run. Name states the way the product talks (`empty`, `member-no-access`) and group them (`Data`, `Access`).

**Stress mode: keep only the axes whose cue matches the component.** Walk `references/scenarios.md`: a text input gets content length, Thai and states, never item quantity; a fixed-label icon button gets container and environment only.

Either mode: write the list down before building, one line each, plus the kinds or axes you dropped and why, so a wrong inference is cheap to catch.

## 3. Build the scratch page

| Stack | Where it lives |
|---|---|
| React / Next / Vue / Svelte | A scratch route inside the app (`/__states/booking-card`, `/__stress/booking-card`) importing the real component, untouched. It inherits layout, fonts, global styles and providers. In Next's app router the page is `"use client"`, or fixtures vanish at the server boundary. |
| Plain HTML / CSS | A scratch HTML file linking the project's stylesheet, the component markup per state or scenario. |
| SwiftUI | One `#Preview` per state or scenario; Dynamic Type XXXL and dark mode as extra previews. |
| Jetpack Compose | `@Preview` with a `PreviewParameterProvider` yielding one fixture each; `fontScale = 2f` and night `uiMode` as extra previews. |
| Flutter | A scratch screen or the project's Widgetbook, one use case each. |

The page adds only containers, fixtures, labels and (States mode) the switcher: no fonts, styles, simulated themes or probes. A component observed under any of those is a different component. Keep everything in one folder so removal is one delete.

- **States mode:** one instance as wide as in production, inside `.state-stage`, with the switcher from `references/switcher.md` beside it (a `__state` search param, arrow keys step through states, `H` hides it). The switcher stays deliberately outside the design system.
- **Stress mode:** one column, each scenario in `<div data-scenario="<name>" style="width:…">` with its text label **above and outside** that div, so labels are not measured. Widths are fixed containers (320, squeezed, very wide), never a resized viewport, so one load shows them all.

## 4. Feed data at the boundary

Supply data where the component receives it, without editing the component: props first; then the app's own seam (a seeded query cache, a mock provider, MSW handlers). A fixture threaded five levels down tests a path production never takes. If the only way in is editing the component, say so and ask before adding a seam.

Data looks like the product: real-shaped names, amounts, dates and counts; real Thai copy and Buddhist-era dates (พ.ศ.) when the product ships Thai, in the product's Thai font. Three rows of "Test item" make every state look fine. Loading and pending states hold still, never resolving on a timeout.

## 5. Look once, then measure

1. Load the page once and look at every state or scenario. A blank region or real data where mock data should be means broken plumbing (a server boundary, a cache refetching over the seed): fix it and reload once before measuring.
2. Measure from this skill's base directory:

```bash
# States mode: every state on a fresh load
node ../review/scripts/uimeasure.mjs http://localhost:3000/__states/booking-card \
  --states loading,empty,error,one,many --state-param __state --scope '.state-stage' --widths 320,1280 [--touch] [--axe]
# Stress mode: every scenario on one page
node ../review/scripts/uimeasure.mjs http://localhost:3000/__stress/booking-card \
  --scope '[data-scenario]' --widths 320,1280 [--touch] [--axe]
```

It reports 1.4.3 text contrast, 1.4.11 focus-ring contrast and 2.4.7 focus visible by Tab, 2.5.8 target size (44 pt / 48 dp with `--touch`), 1.4.10 reflow at 320, 1.4.4 200 % text, 1.4.12 text spacing, clipped vs truncated text, content escaping its container, Thai body line-height, and axe-core when installed (`npm i -D axe-core`). Identical failures are grouped with a count.

3. The script sees only what the browser exposes: a clickable `div` never appears in the target or focus rows, and an icon button named by a glyph (`✕`) passes the name check. Run `python3 ../review/scripts/uiscan.py <component files>` alongside and read icon-button names yourself.
4. Check by eye what no script measures: layout shift between loading and loaded (the skeleton matches), and a way out of every state (retry, back, next step). Native previews: Xcode Accessibility Inspector audit, Android Accessibility Scanner or Compose `AccessibilityChecks`, recorded in the same table.
5. Stress mode: write a one-line note under each broken scenario's label in one edit, so the page reads as the report. Focus and hover beyond the script are the user's to try: invite them to Tab through.

With no browser at hand, say so, hand over the URL and the list, and skip findings.

## 6. Report and stop

In the user's language; every ❌ quotes the measured value and the threshold.

```markdown
**BookingList** · `/__states/booking-list` · 7 states · widths 320 / 1280
| State | 1.4.3 | 2.5.8 | 2.4.7 | 1.4.11 | 1.4.12 | Other |
|---|---|---|---|---|---|---|
| typical | ❌ badge 4.27:1 (≥ 4.5) | ✅ | ✅ | ❌ ring 2.42:1 (≥ 3) | ❌ title clipped 861 > 560 | Thai meta line-height 1.20× (≥ 1.5×) |
| error | ✅ | ✅ | ✅ | ❌ ring 2.42:1 | ✅ | — |
**Missing states** (core §6): empty renders a blank region.
**Survived** (Stress): Thai stacked marks, large price.
**Owners:** contrast, type, spacing, states → core (Thai: `../core/references/locale-th.md`); targets, safe areas, Dynamic Type → mobile; forms, focus, tables, responsive → web; empty-state flows and copy → flows; applying fixes → fix.
**For you to toggle:** OS dark mode, browser zoom 400 %, reduced motion.
**Not measured:** screen-reader output; text over images.
```

Then hand over the URL and (States mode) the switcher keys. Fix nothing unasked. After a fix, re-measure **every** state or scenario, since a fix for one often breaks another, and show before → after values.

## 7. Remove it on the user's word

The page stays up: in Stress mode it is half the report, in States mode the user is working on it. Delete the folder and any approved seam only when asked, then search the codebase for the route and fixture names and check the diff touches nothing else.

## Before you finish

| Mistake | Fix |
|---|---|
| The component edited to accept fixtures, or a branch added to show a state | Feed data through props or the app's seam; list unreachable states as Missing |
| A rebuilt lookalike, or the page restyles the component | Import the real component; app layout, fonts and tokens as they are |
| Every axis run against every component | Keep axes whose cue matches; say which you dropped |
| "Item 1", lorem ipsum, transliterated Thai | Product-shaped data; real Thai with stacked marks |
| A predicted failure, or a finding without a value | Render and measure it, or leave it out |
| Labels inside the measured container | Labels above and outside `[data-scenario]` / `.state-stage` |
| Measured once, after the first fix only | Re-measure everything after every change |
| A clean run padded with suggestions | "Everything survived" plus the list |
| Page deleted in the same turn it was built | Delete only on the user's word |
