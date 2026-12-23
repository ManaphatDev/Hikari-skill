# UI pattern names: name it, then get it

Many requests describe a pattern without its name ("the grey boxes while it loads"). Map the description to the standard name, say the name with a one-line explanation, then propose the exact pattern. Names differ by platform; use the target platform's word in specs and code.

Format: **Name** (other names · iOS / Android / web) — what it is. *Ask:* how to request it.

## Loading and feedback
- **Skeleton screen** (skeleton loader, shimmer) — grey shapes in the layout of the coming content. *Ask:* "skeletons matching the list rows while data loads". Prefer over a spinner for content areas (`core` §6).
- **Spinner** (activity indicator · iOS ActivityIndicator / Android indeterminate CircularProgressIndicator) — unknown duration. **Progress bar** (determinate) — known duration or percentage. *Ask:* "determinate progress bar for uploads and imports".
- **Toast** (snackbar · Android Snackbar / web toast; iOS has no system toast: use a banner, inline status or HUD) — brief message that disappears by itself. *Ask:* "toast 'Saved' with Undo". Errors that need action stay on screen instead.
- **Optimistic UI** — show the result before the server confirms; roll back with a message on failure. *Ask:* "optimistic like count with rollback".
- **Inline validation** — error text next to the field, on blur or submit. *Ask:* "validate email inline on blur; on submit focus the first error".
- **Empty state** (zero state) — what a screen shows with no data, plus a next step. First use, no results and all done are different empty states.
- **Pull to refresh** · **Banner** (persistent message at the top of a region, e.g., offline) · **Badge** (count or dot on an icon).

## Overlays
- **Modal / dialog** — blocks until closed. **Alert dialog** — short yes/no confirmation with verb buttons.
- **Bottom sheet** (iOS sheet with detents / Android bottom sheet) — slides up on mobile; partial height for quick tasks. **Action sheet** (iOS) — sheet that only lists actions.
- **Drawer / side sheet** (slide-over, offcanvas) — slides in from the side, usually for filters or details on web and tablets.
- **Full-screen modal** (iOS full-screen cover / Android full-screen dialog) — long create/edit flows on phones.
- **Tooltip** — short text label on hover or keyboard focus, nothing clickable inside; never the only label, and absent on touch.
- **Popover** (flyout) — floating card anchored to a control, can contain fields or links.
- **Dropdown menu** (menu · iOS context menu/pull-down button / Android menu) — a plain list of actions or options from a button. If it's only a list, it's a menu, not a popover.
- **Context menu** — menu on right-click or long-press; always mirrored by a visible control.
- **Coach marks** (product tour) — step-by-step highlights for new users; prefer just-in-time hints over long tours.
- **Command palette** (⌘K / Ctrl+K) — search box for every action in power tools.

## Navigation and structure
- **Tab bar** (iOS) / **navigation bar** (Android M3) / **bottom navigation** (web) — 3–5 top-level destinations at the bottom of a phone app.
- **Navigation rail** — vertical strip of destinations on tablets and medium windows. **Sidebar** — persistent side navigation on wide screens.
- **Top app bar** (Android) / **navigation bar** (iOS: the top bar with title and back) — note iOS and Android use "navigation bar" for different things; say "top bar" or "bottom bar" when it matters.
- **Tabs** — switch between views of a section. **Segmented control** (iOS) / **segmented button** (Android) — switch an option or view among 2–5 short choices.
- **Breadcrumbs** — Home › Projects › Settings, for hierarchies deeper than two on the web.
- **Hamburger menu** ☰ — hidden main menu; acceptable on websites, not as primary navigation in apps. **Kebab** ⋮ / **meatballs** ⋯ — overflow menu for more actions on an item or page.
- **Accordion** (collapsible, disclosure) — expandable sections.
- **Progress stepper** (wizard steps) — shows progress in a multi-step flow. On iOS, **stepper** also means the − / + number control; say "progress stepper" for the wizard.
- **Pagination** vs **infinite scroll** vs **Load more** — pages with numbers (findable, shareable), endless feed (browsing), or a button (control without page jumps).
- **Sticky header** (sticks after scrolling) vs **fixed header** (always pinned) — both must not cover focused content.
- **Hero section** — top of a landing page: headline, subline, one CTA. Not for app home screens.
- **FAB** (floating action button, Android) — the one primary create action on a screen.

## Inputs and selection
- **Text field** with a **label above** (default) or **floating label** (label moves up on focus). Floating labels save space but can shrink to unreadable sizes and confuse autofill; prefer labels above unless the design system uses floating labels well.
- **Combobox** (autocomplete, typeahead) — a dropdown you can type in, for long option lists.
- **Select / picker** — choose from a list; use the native picker on mobile.
- **Chips** (tags, pills) — compact options or filters; removable chips show active filters.
- **Toggle switch** — applies immediately. **Checkbox** — part of a form saved with a button, or multi-select. **Radio buttons** — one of a few options, all visible.
- **Slider** — approximate value; pair with an input when precision matters. **Stepper (− / +)** — small counts.
- **Date picker**, **time picker**, **OTP / code input**, **search field** with clear button.

## Lists and data
- **List item / row** with leading icon, title, supporting text, trailing value or chevron.
- **Card** — a distinct, tappable unit; not a wrapper for every element.
- **Data table** with sticky header, sortable columns, row actions in a kebab menu, **bulk-action bar** on selection.
- **Swipe actions** — reveal actions by swiping a row; always with a visible alternative.

## Motion and feedback
- **Micro-interaction** — the small response to one action: press, toggle, copy → check. Rules: `micro-interactions.md`.
- **Optimistic UI** — show the result at once, roll back if the server refuses.
- **FLIP** / **shared element** — an element glides or morphs to its new place instead of jumping.
- **Odometer** (rolling counter) — digits roll as a number changes.
- **Hold to confirm**, **magnetic button**, **spotlight**, **confetti / particle burst** — see the tiers in `micro-interactions.md` §4–§5.

## Ellipsis (…) patterns
- **Truncation** — one line (`text-overflow: ellipsis`) or several (`line-clamp`); important text keeps a way to read it all.
- **Overflow menu** — meatball ⋯ in toolbars and cards, kebab ⋮ in compact rows; opens from the button, Esc closes.
- **Pagination ellipsis** — `1 … 4 5 6 … 20`; make the … open a jump-to-page field.
- **Collapsed breadcrumbs** — middle levels behind a ⋯ button that expands.
- **Typing / progress dots** — three dots about 160 ms apart ("Saving…"); still under reduced motion.

## Saying it back
When the user describes a pattern in their own words, reply with the name and one line: "That's a **bottom sheet**: a panel that slides up from the bottom for a quick task without leaving the screen." Then propose the exact implementation for the target platform.
