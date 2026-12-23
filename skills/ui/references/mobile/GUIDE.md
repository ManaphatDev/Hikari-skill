# Mobile UI

## 0. Load the core first

Sibling guides sit next to this folder, so `../<name>/…` paths resolve from this guide's folder.

Read `../core/GUIDE.md` (relative to this skill's base directory) unless it is already loaded in this conversation; it holds hierarchy, tokens, states and the AI-look list. If it cannot be read, apply at least: one primary action per screen; grouping by space; real content incl. every supported language and long strings; tokens instead of ad-hoc values; all states (loading, empty, error, offline, overflow); contrast 4.5:1 / 3:1; no AI tells (gradients, card-in-card, emoji icons, stat-tile homes).

Read `../core/references/micro-interactions.md` before building or changing any control: its inventory (§2) and floor (§3) are part of the screen, not an extra.

For multi-screen journeys also read `../flows/GUIDE.md`. Code patterns (SwiftUI, Compose, Flutter, React Native, PWA): `references/examples.md`.

Source labels: [spec] official spec/standard · [guide] official guidance · [practice] professional practice.

## 1. Classify the target

| Target | Follow |
|---|---|
| iOS native (SwiftUI/UIKit) | Apple HIG |
| Android native (Compose/Views) | Material 3 (+ Expressive components where the app's style fits) |
| Cross-platform (Flutter, RN) | Shared brand and content; adapt back behavior, sheets, pickers, alerts, typography, icons per OS |
| Mobile web / PWA | `../web/GUIDE.md` + the touch rules here |

Design at 390pt wide; check 360dp, 320 (small or zoomed), 430. Tablets: §7.

## 2. Platform specs

| Spec | iOS | Android | Mobile web / PWA |
|---|---|---|---|
| Min touch target | 44×44 pt [spec: HIG] | 48×48 dp [spec: Material] | 24×24 CSS px floor [spec: WCAG 2.5.8]; design 44–48 [practice] |
| Side margin | 16–20 [practice] | 16 [practice] | 16 [practice] |
| Body text | 17 pt Dynamic Type Body [spec] | 14–16 sp [practice] | ≥16 px; smaller inputs zoom on iOS Safari focus [guide] |
| Top-level nav | Tab bar, 3–5 items [guide] | Navigation bar, 3–5 items [guide] | Bottom nav 3–5 for app-like PWAs |
| Safe areas | Notch, Dynamic Island, home indicator | Edge-to-edge + insets [guide] | `viewport-fit=cover` + `env(safe-area-inset-*)`; `dvh`/`svh` not `100vh` |

### iOS Liquid Glass [guide: HIG Materials, checked 2026-10-19]
- Liquid Glass is the functional layer for controls and navigation (tab bars, toolbars, sidebars, floating controls) above the content layer. Don't use it in the content layer (cards, rows, backgrounds); use standard materials there. Exception: transient controls such as sliders and toggles take on glass while being operated.
- Apply glass to custom controls sparingly, only on the most important functional elements; system components adopt it automatically. Don't stack glass on glass.
- Regular variant by default, and for anything text-heavy (alerts, sidebars, popovers). Clear only over visually rich media (photos, video); over bright media add a dark dimming layer of about 35%.
- Use system vibrant label and fill colors on materials for legibility.
- iOS 27 (announced WWDC June 2026; checked against reports of the first beta): users get a Liquid Glass translucency slider from ultra clear to fully tinted, and glass diffuses busy content more. Test controls at both ends of that range, plus dark mode, large text, Reduce Transparency, Increase Contrast and Reduce Motion.
- Re-check the HIG Materials, Tab bars and Color pages each June after WWDC.

### Android
- System back and predictive back always work and never trap the user [guide].
- Edge-to-edge by default: draw behind system bars, pad content with insets [guide].
- Material 3 Expressive [guide: Google, 2025; checked 2026-10-19] adds button groups, split buttons, toolbars, a loading indicator, FAB updates, a larger shape library with morphing, spring-based motion and emphasized type styles. Use them where they clarify action priority; keep work tools calm (one emphasized element per screen).
- M3 Expressive navigation: the original navigation bar is replaced by a shorter **flexible navigation bar** (icons with labels beside them in medium windows); the **navigation drawer is deprecated** in favor of a navigation rail with collapsed and expanded states for medium and larger windows. Existing drawers still work; prefer the expanded rail in new designs.
- Re-check Material release notes after each Google I/O.
- Dynamic color is optional for branded apps; test with several wallpapers if used.

### PWA
- Manifest: `display: standalone`, maskable icons, `theme_color` matching the top surface.
- Offline: cache the shell and the data for the current task; queue writes with idempotency keys; show queue state.
- Standalone has no browser back/reload: provide in-app back where the flow needs it.
- iOS standalone PWAs have their own storage and notification limits; verify on a real device before promising features.

## 3. Thumb reach [practice]

- Frequent and primary actions in the bottom half; status and titles at the top.
- Platform convention beats thumb theory: iOS nav-bar actions (Edit, Done, +) top-right are expected.
- Sticky bottom CTA for checkout, forms, booking and field-task flows; reserve its height + safe area so the last item scrolls clear.
- Keyboard open: focused field and submit stay visible.

## 4. Navigation patterns

| Situation | iOS | Android |
|---|---|---|
| 3–5 peer sections | Tab bar | Navigation bar |
| More than 5 | 4 tabs + More/Profile; sidebar-adaptable tab bar on iPad | Bar + overflow destination; expanded rail on larger windows |
| Drill-down | Push + back + title; edge-swipe back | Top app bar with up arrow; system back |
| Short focused sub-task | Sheet with detents | Modal bottom sheet |
| Full create/edit | Full-screen modal, Cancel / Save | Full-screen dialog, close + Save |
| Irreversible confirm | Alert, verb buttons | Dialog, verb buttons |
| Reversible action | Do it + Undo | Do it + snackbar Undo |
| 2–4 views of same data | Segmented control | Segmented button / tabs |
| Primary create action | Toolbar + button | FAB (one per screen) |

Hamburger is never primary navigation in an app. Don't block iOS edge-swipe with custom horizontal gestures. Each tab keeps its own stack and scroll. Every gesture (swipe, long-press) has a visible control too [spec: WCAG 2.5.7 for dragging].

## 5. Components as real apps use them

- **Lists**: leading icon/avatar, title, secondary line, trailing value or chevron; rows at least the platform touch target and grow with content; dividers or grouped sections, not a card per row.
- **Buttons**: one filled primary per area; secondary tonal/outlined/plain; height 44–56; label says the result.
- **Search**: in nav bar or top of list; recents; clear button.
- **Pickers**: native date, time, select.
- **Feedback**: snackbar/toast for background results; inline field errors; badges only for counts needing action.
- **Feeds**: pull-to-refresh, layout-matched skeletons, end-of-list state.
- **Images**: fixed aspect-ratio boxes; placeholder color while loading.
- **Camera capture** (receipts, documents, meter readings, proof of delivery): open camera directly, show capture with Retake, compress before upload, timestamp automatically.
- **Steppers** (− / +) for small counts, each button ≥ target size.

## 6. Forms on touch

- One column, label above, placeholder only for format ("0812345678").
- Correct keyboard: `keyboardType`/`textContentType` natively; `type` + `inputmode` + `autocomplete` on web.
- OTP autofill; paste allowed.
- Validate on blur; error under field; focus first error on submit.
- Locale formats (phone, address, names, local payment methods): read the locale pack, e.g. `../core/references/locale-th.md`.

## 7. Tablets and foldables [spec: Android window size classes; guide: HIG]

| Class | Width (dp) | Layout | Navigation |
|---|---|---|---|
| Compact | < 600 | Single pane | Navigation bar |
| Medium | 600–839 | Single pane; supporting pane may split evenly | Navigation rail (or flexible bar with horizontal items) |
| Expanded | 840–1199 | List-detail side by side; supporting pane ~70/30 | Navigation rail, collapsed or expanded |
| Large / XL | ≥ 1200 | Multi-pane | Expanded navigation rail (replaces the drawer in M3 Expressive) |

- Android default: bar when width or height is compact (or tabletop posture), rail otherwise.
- iPad: tab bar first; sidebar-adaptable style when more areas are needed; sidebars show at most two levels, deeper data uses a split view.
- Canonical layouts: list-detail, feed (adaptive grid), supporting pane; on compact, supporting content goes below or into a bottom sheet.
- Never place interactive content across a hinge.

## 8. Motion and haptics

- Pressed state immediately; interaction transitions by size per core §7 (50–200 / 250–400 / 450–600 ms), or the system springs on iOS and the M3 motion tokens on Android. Which move for which screen change: `../core/references/screen-transitions.md`.
- What each control and state change does, and the native APIs for it: `../core/references/micro-interactions.md`.
- Reduce Motion: swap movement for fades.
- Haptics: light for selection, success/warning for outcomes; never on every tap or scroll.

## 9. Mobile delivery checklist

- [ ] Platform conventions for nav, back, sheets, pickers, alerts
- [ ] Primary action in thumb reach or the platform-expected spot
- [ ] Targets ≥ 44 pt / 48 dp with spacing
- [ ] Safe areas, keyboard, sticky bars never hide content
- [ ] Every gesture has a visible alternative
- [ ] Micro-interaction inventory done; press, pending, done, error, add / remove and sheet enter / exit all seen working
- [ ] Works at 320, 360, 390, 430 and 200% text
- [ ] Offline/queued state visible for field apps
- [ ] Reduce Motion / Transparency, Increase Contrast respected
- [ ] Foundations checklist passed

## References
Apple HIG · Material 3 (m3.material.io) · Android adaptive apps (developer.android.com/develop/adaptive-apps) · WCAG 2.2 · Real-app references and how to study them: `../examples-research/GUIDE.md` (Mobbin, Refero, Page Flows, Appshots).
