# Web interface rules (extended)

Condensed and paraphrased from Vercel's Web Interface Guidelines (vercel.com/design/guidelines, repo github.com/vercel-labs/web-interface-guidelines) plus WCAG 2.2. Use as a build checklist and as audit material for `review`. Vercel's copywriting section is brand-specific and is not reproduced here.

## Interactions
- Keyboard-operable flows following WAI-ARIA Authoring Practices.
- Visible focus via `:focus-visible`; `:focus-within` for grouped controls; focused element never covered by sticky or overlay UI.
- Hit targets ≥ 24 px (expand hit area when the visual is smaller); ≥ 44 px on mobile.
- Mobile inputs ≥ 16 px font to avoid iOS zoom; never disable zoom.
- Inputs keep value and focus after hydration.
- Loading buttons keep their label and add an indicator.
- Delay loading indicators ~150–300 ms; once shown keep them ~300–500 ms.
- Persist filters, tabs, pagination, open panels in the URL; restore scroll on Back/Forward.
- Optimistic updates when success is likely; on failure roll back or offer Undo.
- Menu items that open a further step end with "…"; so do in-progress labels ("Saving…").
- Destructive actions: confirm or Undo window.
- `touch-action: manipulation` on controls; deliberate `overscroll-behavior` in modals/drawers.
- Autofocus the single primary input on desktop only; rarely on mobile.
- If part of a control looks interactive, all of it is.
- Every drag/swipe/pinch has a click and keyboard alternative unless essential.
- Navigation uses `<a>`/router links, never buttons or divs.
- `aria-live="polite"` for toasts and inline validation.
- Localize keyboard shortcuts and show platform symbols.

## Animation
- Every control and state change has feedback (`../../core/references/micro-interactions.md`).
- Honor `prefers-reduced-motion`.
- CSS first, then Web Animations API, then JS libraries.
- Animate `transform` and `opacity`; never `transition: all`.
- Interaction motion (hover, press, menus, dialogs) explains cause and effect, is interruptible and is timed by size (core §7); expressive motion on marketing pages is free.
- No autoplay except muted, non-essential loops; motion over 5 s needs pause/stop.

## Layout
- Align intentionally to grid/edge/baseline; optical ±1 px tweaks allowed.
- Balance icon stroke and text weight when side by side.
- Test mobile, laptop, ultra-wide (zoom 50%).
- Safe-area insets via `env()`.
- Only useful scrollbars; check with macOS "always show scroll bars".
- Prefer flex/grid/intrinsic sizing over JS measurement.

## Content
- Inline help before tooltips.
- Skeletons mirror final content.
- `<title>` reflects context.
- No dead ends; design empty, sparse, dense and error states.
- Tabular numbers for comparison.
- Never color alone for status.
- Icon-only buttons have `aria-label`; decoration `aria-hidden`.
- Native semantics before ARIA; hierarchical headings; skip link.
- Handle short, average, very long user content.
- Format dates, numbers, currency by locale; detect language from browser settings, not IP/GPS.
- `translate="no"` on brand names, code, identifiers.
- `scroll-margin-top` on linked headings under sticky headers.
- Non-breaking spaces in "10 MB", "⌘ K".

## Text wrapping and truncation
- Headings: `text-wrap: balance` (browsers balance only short blocks of a few lines); body paragraphs: `text-wrap: pretty` to avoid a one-word last line. Both are progressive enhancement; nothing breaks without them.
- Containers that show user strings (URLs, emails, IDs, file names) get `overflow-wrap: anywhere`; a flex or grid child that must shrink or truncate needs `min-width: 0`. Never `word-break: break-all` (it splits Thai and Latin mid-word).
- One-line truncation: `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`. Multi-line: `line-clamp` (with `display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: N` as the fallback). Clamp only at whole lines and keep Thai line-height ≥ 1.5, or `overflow: hidden` cuts the marks below the last line.
- Truncated text always has a route to the full text (tooltip on pointer, expand, detail page). Never truncate what the task needs: prices, error messages, names in a confirmation.
- Numbers: `font-variant-numeric: tabular-nums` (prefer it to `font-feature-settings: "tnum"`); use `font-feature-settings` only for features with no `font-variant-*` property. `hyphens: auto` needs a correct `lang`.
- Measured by `../review/scripts/uimeasure.mjs` (clipped vs truncated text, content escaping its container, WCAG 1.4.12 text spacing); the long-string and Thai scenarios are in `component-test` (Stress mode).

## Forms
- Enter submits a single-input form; Cmd/Ctrl+Enter submits a textarea.
- Every control labeled; checkbox/radio label shares the hit target.
- Submit stays enabled until request starts; then disabled + spinner + idempotency key.
- Don't block keystrokes; don't pre-disable submit for incomplete forms.
- Errors beside fields; focus first error on submit.
- Meaningful `autocomplete` and `name`; correct `type`/`inputmode`; spellcheck off for codes.
- Placeholder shows an example and ends with "…".
- Warn on unsaved changes.
- Password managers and pasted OTP work; don't trigger password managers on search.
- Trim trailing whitespace.
- Explicit colors on native `<select>` for dark mode on Windows.

## Performance
- Test throttled CPU/network, iOS Low Power Mode, Safari.
- Minimize re-renders; prefer uncontrolled inputs.
- Mutations under ~500 ms.
- Virtualize large lists or `content-visibility: auto`.
- Preload above-the-fold images only; explicit dimensions everywhere.
- `preconnect` to asset/CDN origins; preload and subset critical fonts.
- Long tasks to Web Workers.
- Video instead of animated GIF.

## Design details
- Layered shadows (ambient + direct) where elevation is used; borders with shadows for crisp edges.
- Child radius ≤ parent radius, concentric.
- Tint borders/shadows/text toward the background hue on colored surfaces.
- Color-blind-safe chart palettes.
- Interaction states more contrasting than rest.
- `theme-color` meta and `color-scheme` set per theme.

## WCAG 2.2 additions to check
- 2.4.11 Focus Not Obscured (AA)
- 2.5.7 Dragging Movements (AA)
- 2.5.8 Target Size Minimum 24×24 (AA)
- 3.2.6 Consistent Help (A)
- 3.3.7 Redundant Entry (A)
- 3.3.8 Accessible Authentication Minimum (AA)
