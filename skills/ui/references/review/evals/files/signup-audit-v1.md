# UI Audit: Acme sign-up (signup.html)
Platform: Web · Artifact: code · Depth: Full · Date: 2026-10-12

## Summary
Severity counts: 4 ×2 · 3 ×3 · 2 ×1

## Findings
| ID | Sev | Effort | Where | Problem | Fix | Confidence |
|----|-----|--------|-------|---------|-----|------------|
| A1 | 4 | S | Form › Submit | Submit disabled until every field has 3+ chars, no reason shown | Keep enabled; on submit focus first invalid field with message | Verified |
| A2 | 4 | S | Form › Password fields | Paste blocked (`onpaste="return false"`); breaks password managers | Remove paste blocking | Verified |
| A3 | 3 | S | Form › all inputs | Placeholder-only labels; no `<label>`, no `autocomplete` | Add visible labels and autocomplete attributes | Verified |
| A4 | 3 | S | Form › error text | `#ff6b6b` on white is 2.78:1 and message "Error 422" is meaningless; form resets on error | Darker error color, plain-language message per field, keep input | Verified |
| A5 | 3 | S | Form › inputs | `outline: none` with no focus replacement | `:focus-visible` ring 2px, 3:1 contrast | Verified |
| A6 | 2 | S | "Log in" link | `div` with onclick, not a link; not keyboard reachable | Use `<a href="/login">` | Verified |

## Scorecard
| Pass | Rating |
|------|--------|
| Accessibility | Poor |
| States | Poor |
| Content & copy | Needs work |
