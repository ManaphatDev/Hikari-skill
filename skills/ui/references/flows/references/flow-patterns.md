# Flow patterns

Recipes for recurring flows. Each lists the steps that real products converge on and the traps to avoid.

## Onboarding / first run
- Let people reach value before asking for anything optional. Ask for permissions at the moment they are needed, with the reason.
- Skip carousels of feature promises; show the real home with a helpful empty state.
- Pre-fill from invite links or company setup; ask only the missing fields.
- Trap: forcing account creation before the user sees anything useful (unless the product cannot work without it).

## Sign-in and account
- Accept paste, password managers, passkeys where possible, OTP autofill.
- One field per step only when it helps (identifier first, then method).
- Error messages say what to do ("Check the 6-digit code from SMS") without revealing which accounts exist.
- Session expiry: re-auth in place and keep unsaved work.
- No cognitive tests to log in (WCAG 3.3.8).

## Search and filter
- Search field visible on list screens with more than ~20 items.
- Show recent searches and suggestions; tolerate typos; match names in every supported language and script.
- Filters: chips for the 3–5 most used, a panel/sheet for the rest; show active filter count and "Clear all".
- Results count, sort control, and a useful "no results" state (suggest removing a filter).
- Web: filters and query live in the URL.

## Create / edit
- Short (≤ 5 fields): sheet or dialog. Long: full screen or page with sections.
- Autosave drafts for long forms; explicit Save for short ones.
- Edit uses the same layout as create, pre-filled.
- Validation on blur; summary of errors at top only for long forms, with links to fields.
- Leaving with unsaved changes asks: "Discard changes?" with Discard / Keep editing.

## List → detail
- Compact: push to detail; Back returns to the same scroll position.
- ≥ 840 px: list and detail side by side; selection reflected in URL (web).
- Detail header: object name, status, key facts, primary action. Secondary actions in "…".

## Status-driven work (orders, jobs, tickets, requests)
- Define the status machine first; every status has a color + label + icon, and an allowed next action.
- Lists group or filter by status; the user's "needs my action" items come first.
- Status changes record who and when; show a short history on the detail screen.
- Changes that affect others (reassigning an owner, changing a schedule) notify them and may need confirmation from the affected party.

## Approval
- Approver sees what changed, why, the amount or impact, and the requester in one view.
- Approve / Reject with optional reason; Reject requires a reason.
- Requester sees pending state and who it waits on.

## Checkout / payment
- Show total, fees, and delivery or service date before the payment step.
- Guest path where possible; saved methods for returning users.
- Offer the methods expected in the market (see the locale pack, e.g. `../../core/references/locale-th.md` for PromptPay and mobile banking).
- After payment: confirmation with reference number, receipt download, next step.
- Never double-charge: disable submit during processing, idempotency key, clear message if the result is unknown.

## Destructive actions
- Prefer reversible: archive or soft-delete + Undo.
- Irreversible: dialog names the object and consequence; button repeats the verb ("Delete 3 items"); for high-impact actions require typing the name.

## Permissions (camera, location, notifications)
- Pre-prompt screen explains the benefit in one sentence, then triggers the system prompt.
- If denied: the feature still works in a reduced way where possible, with a link to Settings.
- Location for tracking people (staff, couriers, family members) needs explicit consent and a visible "tracking on" indicator; check local privacy law (GDPR, PDPA, etc.).

## Offline and sync
- Read: cache what the user needs for the current task.
- Write: save locally, queue with idempotency keys, upload in order.
- UI: quiet banner while offline, "pending" marker on unsent items, count of queued items, and a clear failure state with retry for items the server rejects.
- Never block the task because the network is down if the data can be captured locally.

## Notifications
- Each notification answers: what happened, does it need action, by when.
- Tapping opens the exact object and state.
- Let users control categories; never use notifications for marketing inside work tools.
