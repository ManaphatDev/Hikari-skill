# UI Foundations

Shared core for every interface. Pair it with `mobile` or `web` (sibling guides, at `../mobile/GUIDE.md` and `../web/GUIDE.md` from this guide's folder), with `flows` when the task spans several screens, with `review` for reviews, and with `spec-sheet` for a measured anatomy / spec sheet of a finished component.

Sibling guides sit next to this folder, so `../<name>/…` paths resolve from this guide's folder.

**Relation to other installed skills.** If `antislop-*` or `frontend-design` also load, use them for general taste; for product UI, the concrete values here (tokens, states, platform specs) win where they differ. `frontend-design`'s bold aesthetic exploration suits marketing and brand pieces more than daily-use tools. For charts and dashboards' visual encoding use the `dataviz` skill.

**Source labels used in this plugin:** [spec] = official standard or platform spec; [guide] = official guidance or widely cited research; [practice] = common professional practice, adjust with judgment.

## 1. Before designing

0. **Project context wins**: look first for the project's own design system, tokens, component library, brand guide, existing screens and locale. Follow them; the rules in this plugin only fill gaps and settle conflicts toward usability and accessibility.
1. **Job of the screen**: write "User comes here to ___." One primary action per screen or region.
2. **Who and where**: device, context (walking, desk, gloves, sunlight), frequency (daily vs yearly), expertise. Daily tools favor density and speed; rare tasks favor guidance.
3. **Real content**: real names and lengths, real currency in the product's locale, strings in every supported language, the longest plausible value, the zero case. No lorem ipsum, "John Doe", or invented stats; missing facts become visible placeholders like [PRICE].
4. **Conventions first** [guide: Jakob's law]: use the platform's standard pattern unless there is a measured reason not to.
5. **Study real references** for anything non-trivial: which sources to use for flows, visuals, case studies and design systems, and how to turn them into decisions, is in `../examples-research/GUIDE.md` (catalog: `../examples-research/references/sources.md`). Dribbble-style concept shots are not evidence for product UX.
6. **Visual direction (no design system yet)**: start with `python3 scripts/industry.py "<business, Thai or English>"` (217 industries in `references/industries.json`: direction, brand words, Thai-capable fonts, a seed color for `uicolor.py brand`, and what to avoid in that field); these are starting points written from general practice, not research, so confirm with `examples-research`. Then choose one of the six directions in `references/visual-directions.md` from usage, audience and two brand words; never start from a trend style.
7. **Tokens: source, map, verify.** Use the project's design system. If none exists, take tokens from an established system (Material Theme Builder for Android, iOS system colors, Radix Colors or Tailwind for web) as described in `references/tokens.md`; `references/tokens.css` is a ready Radix-based mapping that passes WCAG 2 in light and dark. Published palettes can fail WCAG 2 as documented, so verify every pair with the checker. Never invent ad-hoc colors, sizes or radii per screen.

## 1a. Name the pattern

When the user describes a UI element vaguely, name the standard pattern with a one-line explanation and propose the exact pattern for the platform ("That's a **bottom sheet**: …"). Names, platform equivalents and what to ask for: `references/ui-glossary.md`.

## 1b. Design principles

The full rulebook (Gestalt, Laws of UX, Norman, Nielsen) with apply / misuse for each and IDs shared with `review` is in `references/design-principles.md`. For every key screen check at least G1 proximity, G2 similarity, C1 Hick, C4 recognition, C5 Jakob, M1 Fitts, N3 signifiers, N5 feedback, H5 error prevention; for flows add R3 peak-end, R4 goal-gradient, R5 drafts, H3 control, H9 recovery. Use motivation effects (R3–R7) only in ways the user would agree to.

## 2. Visual hierarchy

Visual hierarchy expresses a content priority decided first: rank each screen's content Must / Should / Could / Remove (method in `../flows/references/flow-deliverables.md` §3), then style it.

Tools, roughly strongest first [practice]:
1. **Position**: top and leading edge are read first; the bottom of a phone is where the thumb acts.
2. **Grouping by space**: space inside a group clearly smaller than space between groups. Fixes most "messy" layouts.
3. **Size** 4. **Weight** 5. **Color/contrast** (gray levels do most of the work; one accent) 6. **Enclosure** (borders, fills, cards) last.

Rules:
- One focal point per region. If everything is bold, nothing is.
- Three text emphasis levels (primary, secondary, tertiary). Add a size only after weight and color are used.
- De-emphasize secondary content before making primary content louder.
- Values usually outrank labels: "฿18,450" matters more than "Total".
- Squint test: blur the screen; primary action and main content still stand out.
- People scan [guide]: front-load headings and list items with the distinguishing words; keep a clean left scan line.

## 3. Layout and spacing

- Spacing from the 4/8 scale only (4, 8, 12, 16, 24, 32, 48, 64) [practice].
- Align to a grid, edge or baseline; ±1px optical tweaks allowed.
- Reading text ~45–75 characters per line [practice: typographic convention]; judge scripts without word spaces (e.g., Thai) visually.
- Lists before cards. Cards only for distinct, tappable or visual units. Never nest cards.
- Concentric corners: inner radius = outer radius − padding; 2–3 radius values in the product.
- Fitts's law [guide]: frequent targets larger and closer to the thumb/pointer; destructive targets away from frequent ones.
- Hick's law [guide]: fewer, clearer choices decide faster; rare options behind "More".

## 4. Typography

- 3–4 sizes per screen; scale in `references/tokens.md`.
- Native: system font and system text styles (Dynamic Type, Material type scale) so user text size applies. Web: one brand family at most plus system fallback.
- Works at 200% text size [spec: WCAG 1.4.4]: wraps, rows grow, nothing clips.
- Tabular figures for prices, times, tables, timers. Real ellipsis "…"; non-breaking space between number and unit.

### Localization [practice]
- Size labels, buttons, tabs and columns for the longest supported language, not the design language.
- Format dates, numbers and currency with the locale (`Intl.*`, platform formatters); never build them by string concatenation.
- Scripts with stacked marks (Thai, Lao, Devanagari…) need taller line-height and no letter-spacing.
- Never `word-break: break-all`; let the platform's line breaker work.
- Right-to-left languages: use logical properties (`margin-inline-start`) and mirror directional icons.
- **Locale packs**: when the audience reads Thai, read `references/locale-th.md` (typography, formats, payments, consent, copy). For another market, create `references/locale-<code>.md` with the same headings.

## 5. Color

- Neutral surfaces + one accent; semantic colors only for meaning.
- Never color alone for status [spec: WCAG 1.4.1]: pair with icon or text.
- Contrast [spec: WCAG 1.4.3 / 1.4.11]: 4.5:1 text, 3:1 large text, 3:1 control boundaries and focus indicators. Check with `scripts/uicolor.py contrast` / `check`.
- Hover, pressed and focus states more contrasting than rest.
- Dark mode: layered dark grays, slightly desaturated accents; re-check every pair.
- Elevation only for overlays and sticky bars; most rows have no shadow.

## 6. States: design all of them

- **Loading**: skeleton shaped like the content; short delay before showing so fast loads don't flicker. Buttons: spinner inside, label kept, width stable.
- **Empty**: purpose + one action. First use, no results and all done are different.
- **Error**: cause in plain words, how to fix, Retry; keep everything typed.
- **Offline / partial**: cached content, quiet banner, queued items visible.
- **Permission denied**: value explained, link to Settings, non-permission path.
- **Overflow**: two-line truncation, long names, five-digit prices, 99+, 200% text.
- **Interactive**: rest, hover (pointer only), pressed, focus-visible, selected, disabled, loading.
- **Between states**: the change itself is designed too (press, pending, added, removed, opened, closed): `references/micro-interactions.md`.
- **Success**: outcome + next step, then get out of the way.
- **No dead ends**: every screen has a next step or a way back.

## 7. Feedback, motion, latency

**Micro-interactions are part of the design, not a finishing extra.** When building or changing a screen, read `references/micro-interactions.md`: write the inventory of controls and state changes, then give every one its floor feedback. A static screen with all its states drawn is still unfinished.

- Pressed feedback within ~100 ms [guide]; keep responses under ~400 ms where possible [guide: Doherty threshold], otherwise show progress.
- Optimistic UI for low-risk actions; roll back with a clear message on failure.
- Destructive: confirm, or better act + Undo.
- **Interaction motion** (the user waits on it: hover, press, toggle, menus, dialogs, sheets, page changes) is sized by how much changes, using Material 3 duration tokens [guide]: small 50–200 ms (short1–4), medium 250–400 ms (medium1–4: dialogs, expand, sheets; small menus and popovers stay at 150–200 ms), large 450–600 ms (long1–4: full-screen sheets, page transitions). Interruptible, never blocks input, transform/opacity first.
- **Screen transitions** (changing screens): choose the move from how the two screens relate (deeper → Slide, peers → Fade, same object grown → Shared element or Zoom, short side task → Modal sheet, other side of one object → Flip, born from a tap point → Circle reveal, layered context → Card stack), with a reduced-motion version for each, in `references/screen-transitions.md`; clickable demo: `examples/screen-transitions.html`.
- **Expressive motion** (hero, animated backgrounds, text reveals, brand intros, marketing pages) has no duration rule and is never an AI tell. It is judged only by WCAG 2.2.2 (auto-moving over 5 s can be paused), 2.3.1 (no more than 3 flashes per second) and a reduced-motion variant.
- Every motion honors reduced-motion [spec: WCAG 2.3.3 AAA, platform settings].

## 8. AI-generated tells: remove every one

The short list. Animation is exempt (judged only by WCAG 2.2.2, 2.3.1 and reduced motion); static effects like glows depend on the surface (table in `references/ai-tells.md`). The full sign → fix catalog (surfaces, type, icons, spacing, copy incl. Thai, components, heroes, mobile, motion, and the template look that a clean-up falls back to) is `references/ai-tells.md`; hero and empty-state images: `references/hero-visuals.md`.

- Purple/indigo-to-pink gradients, gradient text, glowing blobs, glass effects on content.
- Every element in a rounded, shadowed card; cards inside cards; left-border accent cards.
- "Welcome back, John! 👋" header blocks; emoji as icons; sparkle icons.
- Home = four stat tiles + one chart + "Recent activity" with invented numbers.
- Landing-page composition (centered headline, subtitle, two buttons) inside an app.
- One giant radius on everything, or random radii.
- An icon on every label; pills/badges everywhere; three or more accent colors.
- Decorative illustrations on utility screens.
- Placeholder text as the only label.
- Airy, oversized everything; real products are denser.
- Uniform content lengths; nothing wraps or truncates.
- Generic copy ("Unlock the power of…", "Seamless", "Get started" on every button). Buttons say what happens ("Pay ฿1,290", "Send code").

## 9. Delivery check (foundations)

- [ ] One primary action per region; squint test passes
- [ ] Grouping by space unambiguous; spacing, radius, colors from tokens
- [ ] Real content incl. longest, shortest, empty, every supported language
- [ ] All states from §6
- [ ] Every control and state change has its micro-interaction (`references/micro-interactions.md` §8), seen by using the screen
- [ ] Contrast checked (script, not eyeballed) for new color pairs
- [ ] Works at 200% text
- [ ] Nothing from §8 remains
- [ ] Core principles from §1b checked; no motivation effect used as a dark pattern

Then run the platform checklist in `mobile` or `web`.
