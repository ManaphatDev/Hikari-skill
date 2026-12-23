# PRD template

Fill every section, or write N/A with the reason. Headings may be in Thai (`## 1. สรุป`, `### งาน: จองคิว`, `ในฐานะ…`, `กำหนดให้ … เมื่อ … แล้ว …`); `scripts/check_docs.py` reads both. Keep it short enough to read in ten minutes: tables over prose, links to the other project files instead of copying them. Write it in the user's language.

```markdown
# [Product] — Product Requirements
Version 0.1 · [date] · Owner: [name] · Status: draft / in review / approved

## 1. Summary (for executives)
Three to five lines: the problem, who has it, what we build first, how we will know it worked, what it needs (time, people, money) if known.

## 2. Problem and evidence
- The problem in the user's words.
- Evidence: research findings, support tickets, numbers, references (link `research.md` if there is one). Mark anything unvalidated as **assumption**.

## 3. Users
| Segment | Context (device, place, frequency) | Main need | Language |
|---|---|---|---|

## 4. Goals and success metrics
| Goal | Metric | Today | Target | How measured (event, tool) |
|---|---|---|---|---|
| Faster booking | Time from open to booked | unknown | ≤ 60 s for 80 % of sessions | `booking_started` → `booking_confirmed` |
Non-goals: what this release deliberately does not do.

## 5. Scope
- **First release** (top tasks): …
- **Later**: …
- **Out of scope**: …

## 6. User stories and acceptance criteria
One block per top task. Every block includes the states and the accessibility criteria, so "done" is testable.

### Task: Book a slot
- As a [segment], I want to [action] so that [outcome].
- Acceptance criteria:
  - Given …, when …, then …
  - Empty: no slots that day → message with the next available day.
  - Error: payment fails → stays on the summary, keeps the selection, shows retry.
  - Accessibility: text contrast ≥ 4.5:1 (WCAG 1.4.3); targets ≥ 24 px web / 44 pt iOS / 48 dp Android (2.5.8, platform); focus visible (2.4.7); works at 320 px (1.4.10) and at 200 % text (1.4.4).

## 7. Screens and flows
Link `screens-and-flows.md`; list the screens of the first release.

## 8. Functional requirements
| ID | Requirement | Priority (must / should / could) | Task |
|---|---|---|---|

## 9. Non-functional requirements
Performance (Core Web Vitals or app start time), accessibility (WCAG 2.2 AA), localization (Thai typography, Buddhist-era dates if used, ฿ formatting), privacy and consent (PDPA), security, offline, supported devices and browsers.

## 10. Content and data
Key content types, where data comes from, what is personal data, retention.

## 11. Analytics events
| Event | When it fires | Properties | Metric it feeds |
|---|---|---|---|

## 12. Dependencies, risks and open questions
| Item | Type (dependency / risk / question) | Impact | Owner | Next step |
|---|---|---|---|---|

## 13. Release plan
Milestones, what is prototyped vs built, how it will be tested with users (link `user-research-plan.md` if there is one).

## 14. Change log
| Version | Date | Change |
|---|---|---|
```
