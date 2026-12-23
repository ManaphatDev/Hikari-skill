# Web UI

## 0. Load the core first

Sibling guides sit next to this folder, so `../<name>/…` paths resolve from this guide's folder.

Read `../core/GUIDE.md` (relative to this skill's base directory) unless already loaded in this conversation. If it cannot be read, apply at least: one primary action per region; grouping by space; real content incl. every supported language and long strings; tokens instead of ad-hoc values; all states; contrast 4.5:1 / 3:1; no AI tells.

Then read `../core/references/micro-interactions.md` before building or changing any control: its inventory (§2) and floor (§3) are part of the screen, not an extra.

Also: multi-page journeys → `../flows/GUIDE.md`; references (Refero/Mobbin for product UI, Page Flows for funnels, Godly/Awwwards for marketing pages, Polaris/Ant Design/Fluent 2 for admin patterns) → `../examples-research/GUIDE.md`; phone layouts of a responsive site → touch rules in `../mobile/GUIDE.md` §3–§6; charts → `dataviz` skill; landing-page SEO → `searchfit-seo` skills.

References in this skill: `references/examples.md` (React/Next.js, Vue, Tailwind, HTML patterns), `references/web-interface-rules.md` (extended checklist).

Source labels: [spec] · [guide] · [practice] (see foundations).

## 1. Classify the page

| Type | Goal | Hierarchy |
|---|---|---|
| Marketing / landing | Understand offer, take one action | One message per section; one CTA repeated; proof near CTA |
| Content / docs | Read and find | Headings, table of contents, readable line length, search |
| Web app / admin tool | Repeat tasks fast | Dense tables, persistent nav, filters, bulk actions, keyboard |
| Dashboard | Notice what needs action | Exceptions and trends first; every number with period and source |
| Checkout / form flow | Finish without errors | Single column, progress, no distractions |

## 2. Responsive layout by width

Breakpoints where content breaks, not device names. Material window size classes [spec: Android] are a sound starting grid for web apps [practice]:

| Width (CSS px) | Layout | App navigation |
|---|---|---|
| < 600 | Single column; tables → card rows or scroll container | Top bar + bottom nav (app) or labeled menu button (site) |
| 600–839 | One or two columns; supporting content below | Navigation rail (icon + label) |
| 840–1199 | List-detail side by side; filters in a side panel | Rail or collapsible sidebar |
| ≥ 1200 | Multi-pane; persistent sidebar; capped content width | Persistent sidebar, max two levels |

- Define states across the whole range; drag the viewport through every width.
- Cap content width (reading ~65ch; app content often 1200–1440px) [practice].
- CSS grid/flex with `minmax()`, `auto-fit`, `clamp()`; no JS layout measurement.
- No horizontal page scroll at any width; reflow at 320 CSS px [spec: WCAG 1.4.10].
- Test ultra-wide (browser zoom 50%) and 200% zoom; never disable zoom.

## 3. Navigation and wayfinding

- Websites: top nav with a short set of clear labels (often 5–7) [practice]; logo → home; current page marked; footer for the long tail.
- Web apps: sidebar for top-level areas (two levels max); page header with title + primary action; breadcrumbs when deeper than two.
- Global search; ⌘/Ctrl+K command palette in power tools.
- Links go places (`<a href>`), buttons act. New-tab, middle-click and copy-link must work.
- View state in the URL: filters, sort, tab, page, selected item, open panel. Refresh, Back and shared links restore it, plus scroll position.
- `<title>` reflects the page and record.

## 4. Page anatomy (web app)

```
Header:  [Title + key meta]                         [Secondary] [Primary]
Toolbar: [Search] [Filter chips] [Saved views]       [Density] [Export]
Body:    List/Table                      | Detail panel (≥ 840)
Footer:  Count · Pagination · Bulk-action bar (on selection)
```

One primary button per header. Row actions on hover plus a visible "…" menu. Destructive actions in "…" or a danger zone, never beside Save.

## 5. Data tables

- Text left, numbers right, tabular figures, consistent units/decimals.
- Sticky header; first column identifies the row; sort state visible.
- Density toggle for daily users; column priority plan for narrow widths.
- Empty, filtered-to-zero, loading (skeleton rows), error states.
- Large lists: virtualize or paginate; show total.

## 6. Keyboard and focus [spec: WCAG 2.2]

- Every action works by keyboard in logical order; WAI-ARIA Authoring Practices patterns for menus, tabs, dialogs, comboboxes.
- `:focus-visible` ring; no `outline: none` without replacement; focused element never hidden by sticky UI (2.4.11).
- Dialogs trap focus, Esc closes, focus returns to trigger (native `<dialog>` + `showModal()` does most of this).
- Skip link; one `<h1>`; hierarchical headings; native elements before ARIA.
- Icon-only buttons have accessible names; tooltips are never the only label.
- Drag has a click alternative (2.5.7); targets ≥ 24×24 (2.5.8).

## 7. Forms

- `<label>` for every control; correct `type`, `inputmode`, `autocomplete`, `name`.
- Never block typing or paste; validate and explain.
- Submit enabled until the request starts, then progress + disabled + idempotency key; on error focus the first invalid field.
- Warn before leaving with unsaved changes.
- Don't re-ask data from the same process (3.3.7); no cognitive tests to log in, password managers and pasted codes work (3.3.8).

## 8. Performance as UX

- Core Web Vitals good at p75 [guide: web.dev]: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- Reserve space for images/embeds; skeletons match final layout.
- Preload only above-the-fold images and critical fonts; subset large script fonts (Thai, CJK) with `unicode-range`.
- Mutations feel instant: under ~500 ms or optimistic [practice: Vercel guidelines].
- Delay spinners briefly to avoid flicker; once shown keep them long enough to read.
- Animate transform/opacity first; never `transition: all`; honor `prefers-reduced-motion` (what else may animate: `micro-interactions.md` §7).

## 9. Pointer details

- Hover reveals are a bonus, never the only path.
- `cursor: pointer` only on things that act; no dead zones in clickable-looking controls.
- Tooltips: delay the first, instant for the next in a group.
- `color-scheme` and `theme-color` set per theme.

## 10. Web delivery checklist

- [ ] Page type identified; hierarchy matches it
- [ ] States across < 600, 600–839, 840–1199, ≥ 1200; no horizontal scroll; 320px reflow
- [ ] Real links; view state in URL; Back/refresh restore it
- [ ] Full keyboard path; visible focus never hidden
- [ ] Micro-interaction inventory done; press, pending, done, error, add / remove and overlay enter / exit all seen working
- [ ] Forms: labels, autocomplete, inline errors, focus to first error, paste allowed
- [ ] Tables: alignment, sticky header, narrow-width plan, empty/loading/error
- [ ] No layout shift from images, fonts, skeletons
- [ ] Foundations checklist passed
