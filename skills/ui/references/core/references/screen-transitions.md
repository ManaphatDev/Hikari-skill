# Screen transitions: choose the move from how two screens relate

A transition tells the user how the new screen relates to the old one. Pick the move from that relationship, never from what looks good in a reel. Interactive demo of all thirteen: `../examples/screen-transitions.html` (open it in a browser; the "Reduce motion" box shows each fallback).

Source labels as in `../GUIDE.md`: [spec] standard or platform document, [guide] official guidance, [practice] common practice.

## 1. Choose by relationship

| The new screen is… | Use | Why |
|---|---|---|
| Deeper in the same hierarchy (list → detail, step 1 → 2) | **Slide** | Direction says "further in"; back reverses it |
| A peer (tab, settings, a different destination) | **Fade** | No spatial claim; avoids implying hierarchy |
| The same object grown (card → full screen, thumbnail → hero) | **Shared element** or **Zoom** | The user keeps track of the thing they touched |
| A short side task that returns to the same place | **Modal sheet** | The page underneath stays; dismissing is cheap |
| The other side of the same object (front/back, edit/preview of one card) | **Flip** | Only when both faces are one object |
| Born from one point (FAB, a toggle, a tapped spot) | **Circle reveal** | The origin is the meaning |
| A layer on top of kept context | **Card stack** | The previous screen stays visible beneath |
| The next step in an ordered sequence (onboarding, wizard, date or time stepper) | **Shared axis Y** | A short move along one axis says "next / previous" without claiming depth |
| Deeper in the hierarchy on iOS, where depth cues are the platform's own look | **Push + parallax** (back: **Swipe-back**) | The new page covers the old one, which moves less and dims; the back gesture is part of the same move |
| A side panel from the edge (navigation menu, filters) over kept context | **Drawer** | The page stays visible; the edge is the origin |
| More about the same item, without leaving the list | **Expand** | No new screen: the place in the list is kept |

Material's four patterns map onto this [guide: Material Components for Android, Motion]: *container transform* ≈ Shared element / Zoom (a card or FAB opening into a detail page), *shared axis* ≈ Slide on the horizontal axis (parent-child, spatial or navigational relationship) and Shared axis Y on the vertical axis (a vertical sequence; the demo moves 30 px and fades the outgoing screen in the first 30 % of the move: values chosen for the demo, not copied from Material), *fade through* ≈ Fade (destinations with no strong relationship, such as bottom-navigation switches), *fade* = elements entering or leaving within the screen (dialog, menu, snackbar). Default durations in that documentation: container transform 300 ms in / 250 ms out, shared axis 300 ms, fade through 300 ms, fade 150 ms in / 75 ms out.

## 2. The thirteen patterns

| Pattern | Use when | Avoid when | Reduced-motion version | Time (core §7) |
|---|---|---|---|---|
| **Slide** | Going deeper; the back move is the exact reverse | Peers (tabs); long lists that jump while sliding | Dissolve or a very short, small-distance slide | Medium, ~300 ms |
| **Fade** | Switching tabs or settings pages; refreshing content | The user must see where they came from (hierarchy) | Already low motion: keep | Small–medium, 150–300 ms |
| **Zoom** | A card opens full screen; the source card is on screen | The source is off screen or recycled; a large scale change on a big surface | Dissolve (scaling is a known trigger) | Medium–large, 300–450 ms |
| **Shared element** | One object stays recognizable across two screens (thumbnail → hero) | The object differs in the two screens (crop, content) so it jumps; the content under it is not ready | Cross-fade the two containers | Medium–large, 300–450 ms |
| **Modal sheet** | A quick task or command that ends back where it started | A multi-step flow (use pushed screens); no visible way to close | Fade the sheet and scrim | Medium, 250–400 ms |
| **Flip** | Two faces of one object, both short | Navigating to a different screen; any content that only exists on the back | Cross-fade the two faces (spinning and 3D are known triggers) | Medium, 300–450 ms |
| **Circle reveal** | The tap point or a control is the origin | Ordinary navigation; a full-screen sweep on every tap | Fade | Large, 400–500 ms |
| **Card stack** | Layered context: the previous screen should stay visible | More than two or three visible layers; parallax or blur on the lower layers | No scaling, parallax or blur of lower layers: slide or fade the top one | Large, 400–500 ms |
| **Shared axis Y** | Steps in one ordered sequence; "next" and "previous" are the only relationship | A deeper level of the hierarchy (use Slide or Push); steps that can be reached in any order (use Fade) | Dissolve | Medium, ~300 ms |
| **Push + parallax** | Going deeper on iOS-style navigation; the new page covers the old one | Peers; a user who has Reduce Motion on (parallax and depth are known triggers) | Dissolve with no parallax, shadow or dimming of the lower page | Medium, ~350 ms |
| **Swipe-back** | The back move of a push: the page follows the finger from the left edge, release past 40 % of the width (the demo's value, a design choice) or a quick flick goes back, a shorter release cancels | The web, where the browser or OS already owns the edge swipe; as the only way back | No following: a release past the threshold dissolves back; the back button always works | Follows the finger; the finishing move 150–350 ms, shorter the further it already went |
| **Drawer** | A navigation menu or filter panel over kept context | A multi-step task; a panel nearly as wide as the screen (use a pushed page) | Fade the panel and scrim | Medium, ~300 ms |
| **Expand** | A short extra detail inside the same list item (disclosure / accordion) | Long or nested content; large lists where many rows below must reflow | No height animation: fade the content in | Medium, 200–300 ms |

Times are ranges inside core §7 (interaction motion: small 50–200, medium 250–400, large 450–600 ms). Material's component defaults sit at the low end (300 ms), which feels right for most page changes; go to the large range only when the surface is full screen. Never block input while it plays [guide: Apple HIG Motion, "let people cancel motion"].

## 3. Rules for every transition

1. **Purpose.** Motion supports the task: it shows where something came from, where it went, or what layer you are on [guide: Apple HIG Motion, "add motion purposefully"]. Do not add travel to frequent, trivial changes [guide: HIG]; they still need visible feedback (`micro-interactions.md`).
2. **Back mirrors forward.** If a screen came in from the right, it leaves to the right; a sheet that rose leaves downward [guide: HIG, realistic feedback motion].
3. **Replace, do not delete, under reduced motion.** Motion that carries meaning (hierarchy, status) gets a version that avoids motion, such as a dissolve, highlight fade or color shift; purely decorative motion stops [guide: Apple, Reduced Motion evaluation criteria]. The problem types are spinning, scaling, depth effects (parallax, animated blur) and multi-axis motion [guide: same page]. So Flip, Zoom, Circle reveal and Card stack always need the fallback in the table. Web: `@media (prefers-reduced-motion: reduce)`; iOS: Reduce Motion (and Prefer Cross-Fade Transitions); Android: the animator duration scale. WCAG 2.3.3 (AAA) says motion triggered by interaction can be turned off [spec].
4. **Do not rely on the animation to carry information.** The end state alone must make sense, and screen-reader users hear the new screen, not the move [guide: HIG, "make motion optional"].
5. **Focus.** On enter, move focus to the new screen's heading or first control; on back or close, return it to the control that opened it. The screen underneath a sheet or stack is not focusable while covered (`inert` on the web) [spec: WCAG 2.4.3 Focus Order].
6. **Load before you animate.** Start a transition when the destination can render its first meaningful content; animate transform and opacity only (never `transition: all`), keep it interruptible (a second tap or a back gesture cancels it) [practice]. Expand is the one exception: it animates height, which is layout, so keep the panel short and measure the frames.
7. **One pattern per relationship.** Use the same move for the same kind of step everywhere in the product; mixing slide and zoom for the same list → detail step reads as two different apps [guide: Nielsen H4].
8. **Expressive exception.** Marketing or brand reveals are not interaction motion; they follow the expressive rule in core §7 (WCAG 2.2.2, 2.3.1, reduced-motion variant).
9. **A gesture is never the only way.** Swipe-back needs a visible back control and a keyboard route (WCAG 2.5.1 Pointer Gestures and 2.5.7 Dragging Movements: a single pointer without a path or drag must reach the same result) [spec]. While the finger is down the screen follows it with no easing; after release, cancel or finish from the current position, never jump. Where the OS or browser owns the edge swipe, do not build your own [practice].
10. **Disclosure semantics for Expand.** The trigger is a button with `aria-expanded` and `aria-controls`; focus stays on it; the revealed content follows it in reading order [practice, WAI-ARIA disclosure pattern].

## 4. Implementation notes

| Platform | Patterns | Notes |
|---|---|---|
| Web | Slide, Fade, Shared axis Y, Push, Drawer, Modal sheet: CSS or Web Animations API (`transform`, `opacity`). Expand: `height` with `overflow: hidden`, or `grid-template-rows`. Swipe-back: pointer events on an edge strip, only in an installed app or a view the browser does not navigate with; browsers use the edge swipe for history. Shared element, Zoom: View Transitions API with `view-transition-name`, where supported, else no animation. Circle reveal: `clip-path: circle()` | Feature-detect; the no-animation fallback must be a complete experience; test with `prefers-reduced-motion` on |
| iOS | Slide and Push + parallax = navigation push (the system supplies the parallax, shadow and the edge swipe back: use it, do not rebuild it); Modal sheet = sheet with detents; Zoom and Shared element: the zoom navigation transition or matched geometry in SwiftUI; Card stack = card-style modal; Expand = a disclosure group | Check the minimum iOS version before using the zoom transition; honour Reduce Motion |
| Android | Container transform, Shared axis (X, Y, Z), Fade through, Fade from Material Components; Circle reveal via the circular reveal animator; Drawer = navigation drawer; Swipe-back = the system back gesture | Use the library defaults (300 / 250 / 150 / 75 ms) unless a measured reason says otherwise; handle back through the system back API instead of detecting edge touches yourself |

## 5. Check

- Each transition names its relationship in the table above and uses the pattern that row prescribes.
- Duration sits inside the range of its row; nothing blocks input while it plays.
- A reduced-motion version exists for every pattern and is not "no feedback at all".
- A gesture (Swipe-back) has a visible button and a keyboard route that give the same result.
- Focus lands on the new screen and returns on back; covered screens are inert.
- `uiscan.py` reports no `TRANSITION_ALL`; the page has a `prefers-reduced-motion` block.
