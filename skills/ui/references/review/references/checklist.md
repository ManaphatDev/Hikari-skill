# Audit checklist

Mark each item Pass / Fail / N/A / Needs testing. Only failures become findings.

## 1. Task flow
- Each top task completes without dead ends.
- Steps are minimal; no step without a purpose.
- No data asked twice in the same process (WCAG 3.3.7).
- Progress visible in flows over three steps; progress saved.
- Errors recoverable in place; input kept.
- Cancel/Back explain what is lost; drafts protected.
- Confirmation shows outcome and next step.
- Notifications and links deep-link into the right state.

## 2. Nielsen's 10 usability heuristics
IDs for findings and the heuristic score (GUIDE.md §5): the numbers below are H1–H10.

1. **Visibility of system status**: feedback within ~100 ms; progress for long work; current location shown.
2. **Match with the real world**: user's words, familiar units, logical order, local date, number and currency formats.
3. **User control and freedom**: Undo, Cancel, Back, easy exit from modes.
4. **Consistency and standards**: same term, icon, position for the same thing; platform conventions followed.
5. **Error prevention**: constraints, defaults, confirmation for irreversible actions, disabled impossible options with reason.
6. **Recognition rather than recall**: options visible, recent items, labels on icons, examples in fields.
7. **Flexibility and efficiency**: shortcuts, bulk actions, saved filters, keyboard for power users.
8. **Aesthetic and minimalist design**: nothing competes with the primary content; no decorative noise.
9. **Help users recognize, diagnose, recover from errors**: plain-language cause and fix, near the problem.
10. **Help and documentation**: inline help where needed; help in a consistent place (WCAG 3.2.6).

## 2b. Design principles
Check Gestalt (G1–G7), cognition (C1–C12), motor/timing (M1–M3), motivation (R1–R8, including dark-pattern misuse) and Norman (N1–N8) from `../../core/references/design-principles.md`. Cite the ID in findings.

## 3. Visual hierarchy and layout
- One focal point per region; squint test passes.
- Grouping by space unambiguous; related items closer than unrelated.
- Alignment to a grid; consistent spacing scale.
- Three text emphasis levels or fewer; no shouting.
- Density fits usage (daily tools denser).
- Primary action identifiable in under 2 seconds.
- Line length readable; no oversized hero blocks in app screens.

## 4. Platform conformance
- **iOS**: tab bar for top level; push + edge-swipe back; sheets with detents; system pickers; 44 pt targets; Liquid Glass only on the controls layer (sparingly on custom controls); legible across the translucency range from clear to tinted.
- **Android**: navigation bar/rail by window size (drawer deprecated in M3 Expressive; expanded rail preferred); system and predictive back work; edge-to-edge insets; 48 dp targets; one FAB max.
- **Web**: real links for navigation; URL holds view state; Back/refresh restore; responsive states for < 600, 600–839, 840–1199, ≥ 1200; no horizontal scroll.
- **PWA**: standalone has in-app back where needed; offline and queue states visible.

## 5. States
- Loading (layout-matched skeleton; button loading keeps label).
- Empty (first use, no results, all done are distinct).
- Error (cause + fix + retry).
- Offline / partial / queued.
- Permission denied.
- Overflow: long names, longest supported language, large numbers, 99+, 200% text.
- Interactive: hover (pointer), pressed, focus-visible, selected, disabled.

## 6. Accessibility (WCAG 2.2 AA)
- Text contrast 4.5:1 (3:1 for large text); UI component and focus indicator contrast 3:1 — measure with the audit skill's `scripts/uicolor.py` (`contrast`, or `sample` for screenshots) when possible.
- Color not the only means of conveying information.
- Targets ≥ 24×24 CSS px (2.5.8); 44 pt / 48 dp on native.
- Every control labeled; icon-only buttons have accessible names.
- Full keyboard operation; logical focus order; focus visible and not obscured (2.4.11).
- Dialogs trap and return focus; Esc closes.
- Drag actions have single-pointer alternative (2.5.7).
- Text scales to 200% without loss; reflow at 320 CSS px width.
- Headings hierarchical; landmarks; skip link (web).
- Motion respects reduced-motion; nothing flashes more than 3 times per second.
- Authentication without cognitive tests; paste allowed (3.3.8).
- Error messages programmatically tied to fields; live regions for async messages.

## 7. Content and copy
- Buttons state the result ("Save changes", not "OK").
- Errors explain the fix.
- Same noun for the same object everywhere.
- No jargon or internal codes shown to end users.
- Localization: labels fit the longest language; locale formats via formatters; for Thai, the checks in `../../core/references/locale-th.md`.
- Numbers formatted for locale; tabular figures where compared.

## 8. AI-generated tells
- Gradient washes, gradient text, glow, glass on content.
- Card-in-card, card per row, left-border accent cards.
- Greeting block with emoji; emoji as icons.
- Four stat tiles + chart as default home; invented numbers.
- Landing-page composition inside an app.
- Uniform huge radius; icons on every label; badge/pill overload; 3+ accents.
- Decorative illustration on utility screens.
- Placeholder-only labels.
- Oversized, airy layout with little content.
- Generic copy ("Unlock", "Seamless", "Get started" everywhere).

## 9. Performance signals
- No visible layout shift when images, fonts or data load.
- Feedback on tap/click immediate; long operations show progress.
- Core Web Vitals (if measurable): LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at p75.
- Large script fonts (Thai, CJK) subset; images sized and lazy-loaded below the fold.

## 10. Micro-interactions
Yardstick: `../../core/references/micro-interactions.md` (§3 floor, §4 situational).
- Every control shows pressed and focus; hover on pointer devices.
- Every async action shows pending, done and error; repeat clicks send once; focus is kept.
- Toggles, tabs, menus, dialogs, sheets change visibly, and overlays animate out as well as in.
- Added, removed and reordered items do not jump; destructive removal offers Undo.
- Copy, save and similar actions confirm and announce it.
- Motion can be interrupted, never blocks input; reduced motion keeps the states.
- Signature effects at most 1–2 per view and not in the way of the task.

## Code scan (when source is available)
Search the code for these patterns and confirm each hit in context:
- `onClick` on `div`/`span` used as buttons or links → use `<button>` / `<a>`.
- `outline: none` / `outline: 0` without a `:focus-visible` replacement.
- `user-scalable=no` or `maximum-scale=1` combined with blocked zoom.
- `transition: all`.
- `100vh` on mobile layouts → `dvh`/`svh`.
- `<input>` without associated `<label>` or `aria-label`; placeholder used as label.
- Inputs with `font-size` < 16px on mobile.
- `onPaste` handlers that `preventDefault`.
- `<img>` without `width`/`height` or `aspect-ratio`; missing `alt`.
- Hard-coded colors outside tokens; inconsistent radii and spacing values.
- `letter-spacing` applied to Thai or other stacked-mark scripts; `word-break: break-all`.
- Navigation implemented with `router.push` on buttons instead of links.
- `z-index` sticky elements without `scroll-margin`/`scroll-padding` for focused content.
