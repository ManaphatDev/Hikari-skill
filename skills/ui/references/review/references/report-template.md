# Audit report template

Write the report in the user's language. Keep IDs stable so findings can be tracked across rounds.

```markdown
# UI Audit: [Product / screen set]
Platform: [iOS / Android / PWA / Web]  ·  Artifact: [screenshots / URL / code]  ·  Depth: [Quick / Full / Focused: …]
Users & top tasks: [who] — 1) … 2) … 3) …
Assumptions: [anything inferred]

## Summary
[2–3 sentences: overall verdict and the biggest risk.]
Severity counts: 4 ×N · 3 ×N · 2 ×N · 1 ×N
Top 3 fixes: 1) … 2) … 3) …

## Scorecard
| Pass | Rating | Reason |
|------|--------|--------|
| Task flow | Good / Needs work / Poor | … |
| Heuristics | … | … |
| Hierarchy & layout | … | … |
| Platform conformance | … | … |
| States | … | … |
| Accessibility | … | … |
| Content & copy | … | … |
| AI-generated tells | … | … |
| Performance | … | … |
| Micro-interactions | … | … |

Measured with: [uicolor contrast/check/sample / axe-core / Lighthouse lab / code scan / none]

## Findings
| ID | Sev | Effort | Where | Problem | Fix | Confidence |
|----|-----|--------|-------|---------|-----|------------|
| A1 | 4 | S | Checkout › Pay button | Disabled with no reason when card form incomplete | Keep enabled; on tap focus first invalid field with message | Verified |

## Details
### A1 · [short title]  (Sev 4 · Effort S · Verified)
- **Where**: …
- **Observed**: …
- **Why it matters**: [heuristic / WCAG SC / platform rule] …
- **Fix**: [concrete value, component, copy, or code] …

## What works (keep)
- …

## Not assessed
- [item] — [why, e.g., screen-reader output needs device testing]

## Next steps
- Fix severity 4 and 3 items, then re-audit the same tasks.
- Test top tasks with 5 users from the target group.
```

Detailed form (Detailed depth). Same header, Summary and Not assessed as above, with these sections between Summary and Next steps. Numbers below are illustrative; every number in a real report comes from a tool run or the artifact.

```markdown
## Verdict
[Ship / Ship after fixes / Do not ship] — one sentence on why, naming the severity 4 and 3 findings.
Severity counts: 4 ×N · 3 ×N · 2 ×N · 1 ×N  ·  Measured WCAG fails: N at 320 / N at 390 / N at 1280  ·  Scanner sev ≥ 3: N

## Heuristic score — expert judgement, 27 / 40
| # | Heuristic | Score | Worst finding | Evidence |
|---|---|---|---|---|
| H1 | Visibility of system status | 2 | A4 (sev 2) | [what was seen and where] |
| H2 | Match with the real world | 4 | — | [what was checked, on which screens] |
| … | … | … | … | … |
Rule: score from the worst finding (4 none · 3 sev 1 · 2 sev 2 · 1 sev 3 · 0 sev 4). `n/a` heuristics leave the total. Shown beside the measured counts, never instead of them.

## Measured evidence
| Check | Standard | Threshold | Measured (worst element) | 320 | 390 | 1280 |
|---|---|---|---|---|---|---|
| Text contrast | WCAG 1.4.3 | 4.5 : 1 | 4.27 : 1 `.badge` | fail | fail | fail |
| Focus ring | WCAG 1.4.11 | 3 : 1 | 2.42 : 1 | fail | fail | fail |
| Target size | WCAG 2.5.8 | 24 px (44 pt iOS / 48 dp Android) | 20 × 20 px `.icon-btn` | fail | fail | pass |
| Reflow | WCAG 1.4.10 | no horizontal scroll at 320 | +185 px overflow | fail | — | — |
| Thai line-height | locale-th | ≥ 1.5 | 1.20 | fail | fail | fail |
Tools and commands run: [uimeasure.mjs flags / uiscan.py paths / uicolor.py / axe / Lighthouse]. Anything not run: NOT MEASURED, with the reason and the command for the user.

## Findings by severity
### Severity 4 · Fix before release
#### A1 · Paste is blocked on the password and confirm fields
| | |
|---|---|
| Heuristic · principle | H7 Flexibility and efficiency · WCAG 3.3.8 |
| Severity · effort · confidence | 4 · S · Verified |
| Where | `signup.html:27-28` › password and confirm-password inputs |
| Observed (before) | `onpaste` returns false: password managers and one-time-code paste fail, so people cannot finish sign-up |
| Measured | `uiscan.py` rule `PASTE_BLOCKED` (sev 4) at both lines |
| Why it matters | Blocks the core task for anyone using a password manager; fails WCAG 3.3.8 Accessible Authentication |
| Fix (after) | Remove the paste handlers; keep `autocomplete="new-password"` |
| Check after fixing | `uiscan.py` shows no `PASTE_BLOCKED`; paste into both fields works |
| Owner | [role or file owner] |

### Severity 3 · Fix next
[same block per finding]
### Severity 2 and 1 · Schedule / when convenient
[one table row per finding: ID, heuristic, where, observed, fix, effort]

## Patterns
[2–4 lines: the findings that share one cause, and the single change that fixes several (a missing token, a shared component).]

## What works (keep)
- [only what must survive a redesign, with the evidence]
```

Re-audit section (add after Summary when a previous audit exists):

```markdown
## Since last audit ([date of previous])
| ID | Was | Now | Note |
|----|-----|-----|------|
| A1 | Sev 4 | Fixed | Verified on the same task |
| A4 | Sev 3 | Partly fixed | Error shown, but focus not moved |
| A9 | — | Regressed | New sticky header hides focused fields |

Scorecard change: Accessibility Poor → Needs work; States Needs work → Good. Detailed form: add the heuristic score change per heuristic (e.g. H1 2 → 4) and the total (22 / 40 → 31 / 40).
New findings start at the next free ID.
```

Short form for one or two screens:

```markdown
**Blocker**
- [Where] — [problem] → [fix]

**Should fix**
- …

**Polish**
- …
```
