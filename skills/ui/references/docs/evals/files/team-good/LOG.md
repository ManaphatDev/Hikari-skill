# Log
Owner: Somchai · Last reviewed: 2026-11-01
Format: one `## YYYY-MM-DD HH:MM · who · tool` entry per session, appended at the end. Older months move to docs/log/YYYY-MM.md.

## 2026-11-01 14:30 · Somchai · Claude Code (claude-sonnet-5-5)
- Task: booking flow, step 2 (time picker) · Branch: feat/booking-time
- Done: TimeSlotList with loading / empty / error states; tokens from DESIGN.md
- Checks: uiscan sev3 0; uimeasure 1.4.3 / 2.5.8 / 2.4.7 pass at 390 and 1280
- Status: in progress
- Next: payment summary screen; wire `POST /bookings`
- Blocked / questions: slot API returns UTC, PRD wants Bangkok time (asked Nok)
- Links: PR #42, docs/PRD.md#task-book-a-slot

## 2026-11-01 16:10 · Nok · Codex
- Task: booking flow, step 3 (payment summary) · Branch: feat/booking-pay
- Done: summary screen with error and retry states
- Checks: uiscan sev3 0
- Status: done
- Next: hand over to QA for usability test on 5 users
- Links: PR #43
