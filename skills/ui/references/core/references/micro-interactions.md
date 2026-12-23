# Micro-interactions: every control answers, every change is visible

The one place for micro-interaction rules in Hikari. Designing, fixing and reviewing all use it. A screen that renders every state but jumps between them, or whose controls do nothing when pressed, is **not finished**. Leaving these out is a defect, not restraint.

Source labels as in `../GUIDE.md`: [spec] standard or platform document, [guide] official guidance, [practice] common practice. Changing screens is a different subject: `screen-transitions.md`.

## 1. Rules

1. **Feedback is not movement** [practice]. Every interaction gets a visible change of state. Movement is added only where it shows where something came from, went, or what changed.
2. **Three tiers**: **floor** (§3, required wherever the element exists), **situational** (§4, required once the screen has that behaviour), **signature** (§5, optional, at most 1–2 per view). Restraint applies to the signature tier, never to the floor. A list of possible effects is not a quota: do not add one that has no job on the screen.
3. **Frequent and keyboard-driven actions are near-instant** (command palette, context menu, moving through a list, tab switch by keyboard): 0–50 ms, no travel [guide: Apple HIG Motion, avoid motion on very frequent interactions].
4. **Never block input** [guide: HIG]. A second action interrupts or reverses the first from its current position.
5. **Project context wins**: a component library that already has these states (Material, shadcn/Radix, native iOS and Android controls) keeps them. Check they are there; do not stack a second effect on top.

## 2. How to apply: inventory first

Before building or changing a screen, list what can be touched and what can change, one row each, then build from the list:

| Element or change | Trigger | Feedback | Duration / curve | Reduced motion |
|---|---|---|---|---|
| Save button | press, request, result | pressed → pending → saved / error + Retry | fast, enter | no scale, same states |
| Row removed | delete | row collapses, list closes up, toast with Undo | slow, exit | disappears, toast stays |

The inventory is part of the hand-off: a control or change with no row is a gap. Verify by using the screen, not by reading the code: press, Tab, delete, submit twice, fail the request, turn on reduced motion. `../../review/scripts/uimeasure.mjs` reports controls with no pressed style (CSS or script); it cannot see the other rows.

## 3. Floor: required wherever the element exists

| Element or event | Must do | Duration | Reduced motion |
|---|---|---|---|
| Button, icon button, tappable card or row | Hover (pointer devices), **pressed within ~100 ms** (colour; buttons may add `scale(0.97)`, large surfaces use colour only), visible focus ring | fast | Colour only |
| Action that takes time (save, send, pay, load more) | Pressed → **pending** (spinner or dots, label kept, width stable, repeat clicks ignored) → **done** (check, new label or toast) → **error** (roll back, say why, Retry, input kept). Spinner appears after a short delay so fast results do not flicker | state changes: exit / base | Same states, no spinning travel: static dots or "Saving…" |
| Toggle, checkbox, radio, switch, chip, segment | The mark or thumb moves or fills; state also readable without colour | exit–base | Instant |
| Tabs, segmented control | Indicator moves to the new tab; keyboard switch is instant | base | Instant |
| Text field | Focus ring; validation message appears under the field and is announced; live checklist for password rules | exit | Instant |
| Menu, popover, dropdown, tooltip | Opens from its trigger (`transform-origin`), fade with a small scale; closes faster; tooltip waits before showing | base in, fast–exit out | Fade |
| Dialog, sheet, drawer | Enter and exit (not only enter), scrim fades; see `screen-transitions.md` | slow–large in, shorter out | Fade |
| Item added, removed, reordered, filtered | New item fades in; removed item collapses; the others glide to their places; destructive removal offers Undo | base–slow | No travel: instant or cross-fade |
| Content loading | Skeleton shaped like the content cross-fades to it, no layout shift | exit–base | Instant |
| Copied, saved, bookmarked, completed | The icon or label confirms (copy ↔ check cross-fade) and a live region says so | exit | Instant swap |
| Disclosure, accordion | Chevron turns, content opens | slow | Fade, no height motion |

## 4. Situational: required once the screen has the behaviour

| Behaviour | Do | Guard |
|---|---|---|
| Drag and drop | Lift (shadow layer, `scale(1.02)`), others open a gap, drop settles from the release point | Buttons or menu that do the same without dragging [spec: WCAG 2.5.7] |
| Swipe actions | Actions revealed in step with the finger, then snap | A visible control for each action [spec: WCAG 2.5.1] |
| Bottom sheet swipe-to-dismiss | Follows the finger, keeps release velocity, resists upward drag | A close button |
| Undo after delete | Toast with a countdown bar; restores the item where it was | Pause on hover and focus, keep Undo reachable after it closes [spec: WCAG 2.2.1]; `role="status"` |
| Hold to confirm (rare, no undo possible) | Fill over 1.2–1.5 s; early release cancels | Keyboard activation opens an ordinary confirm dialog instead: holding a key depends on timing [spec: WCAG 2.1.1]. Prefer act + Undo |
| Multi-step progress | Connector fills to the next node (~200 ms) | Current step in text too |
| A number that changes while being watched | Digits roll up or down; `tabular-nums` | Screen readers get the final value only; never in dense tables |
| Last item removed | Row collapses, then the empty state fades in | |
| Multi-select drag | Items gather into a stack with a count | The count is text |
| Speed-dial / expanding action button | Trigger turns into close, actions appear with a 30–50 ms stagger | Esc closes, focus returns |
| Card opening into detail, list re-sort, icon morph (menu ↔ close, play ↔ pause) | Morph the same element instead of swapping it | §7 View Transitions and FLIP notes |
| Toolbar for selected text | Appears above the selection | Reachable by keyboard |
| Scroll past the end (touch) | Keep the platform's own rubber band | Do not rebuild it, never scroll-jack |

## 5. Signature: optional, 1–2 per view

Magnetic buttons (≤ 6 px travel), pointer spotlight, particle burst on a real milestone (≤ 400 ms), circular theme reveal from the clicked point, text or image reveal with a mask, scroll-driven reveals. These suit landing, brand and celebration moments; on daily-use task screens they compete with the work. They are judged by the expressive-motion rule in `../GUIDE.md` §7 (WCAG 2.2.2, 2.3.1, reduced motion), not as AI tells.

Polish that costs little: a small pulse on success, a 2–4 px blur plus `scale(0.85 → 1)` while cross-fading icons, dimming the background so the eye lands on the new surface.

## 6. Timing and curves

One set, shared with `tokens.css`. Durations are Material 3 tokens [guide]. Exit is one step shorter than enter. Stagger 30–50 ms per item, 250 ms at most for the whole group.

| Token | Value | M3 | For |
|---|---|---|---|
| `--dur-instant` | 50 ms | short1 | Frequent, keyboard-driven |
| `--dur-fast` | 100 ms | short2 | Press, hover |
| `--dur-exit` | 150 ms | short3 | Closing, small cross-fades |
| `--dur-base` | 200 ms | short4 | Toggles, tabs, menus, list entries |
| `--dur-slow` | 300 ms | medium2 | Dialogs, reorder, expand |
| `--dur-large` | 450 ms | long1 | Full-screen sheets and pages |

| Token | Curve | What it is | For |
|---|---|---|---|
| `--ease-enter` | `cubic-bezier(0.25, 1, 0.5, 1)` | easeOutQuart | Things arriving |
| `--ease-layout` | `cubic-bezier(0.22, 1, 0.36, 1)` | easeOutQuint (often mislabelled "out-expo") | Things moving to a new place |
| `--ease-exit` | `cubic-bezier(0.55, 0, 1, 0.45)` | easeInCirc (often mislabelled "in-expo") | Things leaving |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | M3 standard | Menus, tabs, toggles, press |
| `--ease-overshoot` | `cubic-bezier(0.34, 1.3, 0.64, 1)` | about 3 % past the target | Small marks only |

**Bounce.** No visible bounce on containers, and none at all in daily-use, technical or business screens. `--ease-overshoot` is for marks under about 48 px (a check, a thumb, a like icon) in friendly or youthful directions. A curve such as `(0.34, 1.56, 0.64, 1)` overshoots by about 10 % and reads as cartoonish.

**Springs** (Motion / Framer Motion, mass 1; overshoot computed from the damping ratio): snappy `stiffness 500, damping 35` (≈ 2 %) for buttons and toggles; smooth `300, 30` (< 0.5 %) for cards, drawers, layout; gentle `200, 26` (≈ 0.1 %) for dialogs. On iOS and Android use the system springs and motion tokens.

## 7. Implementation

### Accessibility and performance
- Reduced motion [spec: WCAG 2.3.3 AAA, platform settings]: keep every state, drop the travel (cross-fade 100–150 ms or instant), no magnetic, parallax, particles or overshoot.
- Hover effects only inside `@media (hover: hover) and (pointer: fine)`, so they do not stick on touch.
- While pending use `aria-disabled="true"` and ignore clicks. `disabled` throws keyboard focus back to the page.
- Announce async results with `aria-live="polite"` (errors `assertive`). Never colour alone.
- Animate `transform` and `opacity`; `clip-path` and `filter` on small areas. Colour, background and border colour on a control are fine (repaint, no layout). Layout properties (`height`, `grid-template-rows`) only to open or close one short in-flow region, such as a disclosure or a removed row; check it holds frame rate. Never `transition: all`, never `top` / `left` / `width`.
- Shadows: put the raised shadow on `::after` and fade its opacity.
- `will-change` just before, removed after. Pause shimmers and typing dots off screen and when the page is hidden.

### Web
```css
.btn { transition: transform var(--dur-fast) var(--ease-standard), background-color var(--dur-fast) linear; }
.btn:active { transform: scale(0.97); }
@media (hover: hover) and (pointer: fine) { .btn:hover { background: var(--accent-hover); } }

/* a dialog that animates in AND out, no library */
dialog { --from: 0.96; opacity: 0; transform: scale(var(--from));
  transition: opacity var(--dur-exit) var(--ease-exit), transform var(--dur-exit) var(--ease-exit),
    display var(--dur-exit) allow-discrete, overlay var(--dur-exit) allow-discrete; }
dialog[open] { opacity: 1; transform: none; transition-duration: var(--dur-slow); transition-timing-function: var(--ease-enter); }
@starting-style { dialog[open] { opacity: 0; transform: scale(var(--from)); } }

@media (prefers-reduced-motion: reduce) {
  .btn:active { transform: none; }
  dialog { --from: 1; }
}
```

- Menus and dialogs: `popover` and `<dialog>` use the top layer, so `overflow: hidden` cannot clip them. Background `inert`, Esc closes, focus returns to the trigger. Lock background scroll without a layout jump (`scrollbar-gutter: stable`).
- Touch: `touch-action: pan-y` on swipeable rows, `none` only on a drag handle.
- Scroll effects: `animation-timeline: scroll()` / `view()` inside `@supports`, as an extra only.

**View Transitions** (shared element, re-sort, theme reveal). Feature-detect. By default the page is captured as one snapshot and **clicks are swallowed until the transition ends** (checked in Chromium). For an in-page change, capture only what moves:

```css
:root { view-transition-name: none; }
::view-transition { pointer-events: none; }
```
```js
let running;
function withTransition(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  running?.skipTransition();
  running = document.startViewTransition(update);
}
```

The named elements themselves still cannot be clicked while they move, so keep it at `--dur-slow` or less, and use CSS or FLIP when a moving item must stay clickable. A whole-page effect (circular theme reveal) needs the root captured and so blocks input: keep it short and rare. Each `view-transition-name` must be unique among rendered elements. Cross-document: `@view-transition { navigation: auto; }` on both pages.

**FLIP** (re-sort, filter, grid ↔ list, removal closing up), interruptible because the first measurement includes any animation still running:

```js
function flip(elements, change) {
  const first = new Map(elements.map(el => [el, el.getBoundingClientRect()]));
  elements.forEach(el => el.getAnimations().forEach(a => a.cancel()));
  change();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  elements.forEach(el => {
    const a = first.get(el), b = el.getBoundingClientRect();
    if (a.left !== b.left || a.top !== b.top)
      el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }],
        { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  });
}
```

Scaling in a FLIP stretches text and corners: translate, and cross-fade when the size changes.

### Native
- SwiftUI: system button styles already press; a custom `ButtonStyle` reads `isPressed`. `.sensoryFeedback` for outcomes, `.contentTransition(.numericText())` for numbers, `withAnimation` for list changes.
- Compose: keep the ripple (indication) on clickables; `animate*AsState`, `AnimatedContent`, `animateContentSize`, `Modifier.animateItem()` in lazy lists.

## 8. Check
- [ ] Inventory written; every control and change on the screen has a row
- [ ] Every control: pressed and focus visible; hover on pointer devices
- [ ] Every async action: pending, done and error seen by triggering them; a double click sends once; focus is not lost
- [ ] Additions, removals, menus and dialogs animate in and out, and can be interrupted
- [ ] Reduced motion keeps every state and drops the travel
- [ ] At most 1–2 signature effects per view
