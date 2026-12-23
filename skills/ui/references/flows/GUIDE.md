# UX Flows

## 0. Load the core first

Sibling guides sit next to this folder, so `../<name>/…` paths resolve from this guide's folder.

Read `../core/GUIDE.md` (relative to this skill's base directory) unless already loaded in this conversation, plus the platform skill(s): `../mobile/GUIDE.md`, `../web/GUIDE.md`. If they cannot be read, still keep: one primary action per step, all states, real content, platform conventions.

Recipes for common flows: `references/flow-patterns.md`. Finding and comparing real products: `../examples-research/GUIDE.md`.

## 1. Define before drawing

For each flow write down:
- **Actor and trigger**: who starts it, from where, why now.
- **Goal / done state** for the user and the business.
- **Frequency**: daily flows get shortcuts and fewer steps; rare flows get guidance.
- **Constraints**: permissions, offline, approvals, legal consent under local privacy law (e.g., GDPR, Thailand's PDPA) for location, photos, IDs.
- **Success metric**: completion rate, time on task, error rate or step count.

### Research real products first
For any new flow, run `../examples-research/GUIDE.md` (Compare mode): 3–8 references from products the users already know, a comparison table with links and measured values, a steal list and an avoid list. Skip it only for trivial flows or when the user supplies references.

## 2. Information architecture

1. List every object and the actions on it.
2. Group by the user's mental model, not database tables or org chart; card sorting with real users settles disputes.
3. Top level = 3–5 most-used destinations; rare ones go one level down.
4. Keep frequent tasks within about three taps/clicks of home; add shortcuts when they are deeper [practice].
5. Name places with nouns ("Orders"), actions with verbs ("New order"), in the users' words.
6. Role-based navigation instead of greyed-out menus.

### Pick the deliverable
Navigation hierarchy (sitemap) → content priority per screen → task flow or user flow → wireframes → wireflow for the risky part. Use the lightest deliverable that answers the open question. Definitions, notation (Mermaid), templates, wireframe fidelity rules and checklists: `references/flow-deliverables.md`.

## 3. Map the flow as text first

```
[Trigger] Employee paid for a client lunch and wants it reimbursed
1. Home: "New expense" (shortcut on home; used weekly)
2. Receipt: camera opens → photo → amount and date pre-filled from receipt, editable
   ↳ amount over policy limit → inline warning; continuing needs a reason
   ↳ offline → save as draft locally, queue upload, continue
3. Details: category, project (recent first), note → "Submit"
4. Confirmation: status "Waiting for approval", approver name, expected date
[Done] Approver notified with a deep link; employee sees status in "My expenses"
```

For every step define: entry point, the one primary action, data shown, data captured, validation, exits (back, cancel, error, timeout), and what is saved if the user leaves. Then count steps, inputs and decisions; remove any step that neither changes data nor reduces risk.

## 4. Flow rules

- One primary action per step.
- Visible progress in flows over three steps; progress saved and resumable.
- Smart defaults; never ask twice for the same data [spec: WCAG 3.3.7].
- Undo for reversible actions, confirmation only for irreversible ones; drafts survive accidental exits.
- Error recovery inside the flow: explain, keep input, offer the fix; never bounce to the start.
- Explicit exits: Cancel says what is lost; Back never silently discards data.
- Confirmation states the outcome and the next step, then returns the user to context.
- Interruptions (call, app switch, session expiry): restore state; re-auth without losing the form.
- Notifications deep-link to the exact object and state.

## 5. Same flow, two platforms

| Mobile | Web equivalent |
|---|---|
| Tab bar / navigation bar | Sidebar (app) or top nav (site) |
| Push screen + back | Route + breadcrumb; or detail panel beside list ≥ 840px |
| Bottom sheet | Popover, side panel or dialog |
| Full-screen modal form | Dialog for short forms; page for long ones |
| Swipe actions | Hover row actions + visible "…" menu |
| Long-press menu | Right-click menu mirrored in a visible menu |
| FAB | Primary button in page header |
| Pull to refresh | Auto-refresh, live updates or refresh button |
| Snackbar with Undo | Toast with Undo |
| Camera capture | File picker + drag-and-drop; camera on mobile web |
| Native pickers | Accessible date picker / combobox that accepts typing |

Keep object names, statuses and step order identical across platforms.

## 6. Hand-off artifacts

1. Text flow with error and edge branches (§3).
2. Screen list: name, purpose, primary action, required states.
3. Status model for objects that change state: statuses, transitions, who may move them, what each shows.
4. Open questions and assumptions for the product owner.
