# Build an app or website

Runs the whole Hikari pipeline for one product: from the idea to screens that are researched, designed, built and measured. Each stage calls the skill that owns it and ends at a gate with a measurable result, so the user sees what was decided, built and proven.

**Orchestrate, don't restate.** The rules live in the stage skills; this file only decides order, scope, checkpoints and gates. Load each stage skill when its stage starts, not all at once: by reading `../<name>/GUIDE.md` from this skill's base directory. Never claim a stage passed without its evidence.

## 0. Intake: one sentence becomes a brief

In a git repo, sync with the remote before anything else: `git fetch --prune`, `git status -sb`, then `git pull --ff-only` when the tree is clean and only behind. With uncommitted changes or diverged branches, stop and tell the user; never reset, stash or force-push to make it match. Then read `LOG.md` and `CONTEXT.md` if they exist.


Write a brief of seven lines from the request and the project, asking only for what is missing (at most three questions in one go; if the user is away, assume, say so at the top and continue):

1. **Product and job**: what it does, for whom, in one sentence.
2. **Platform**: website, web app, iOS / Android app, PWA; one platform first.
3. **Top 3–5 tasks** users come for; these define the first release.
4. **Audience and language**: Thai, English or both (Thai pulls in `../core/references/locale-th.md`).
5. **Constraints**: brand or design system, payments, accounts, PDPA consent, offline, approvals.
6. **Stack and starting point**: new or existing repo, framework (React / Next, Vue, SwiftUI, Compose, Flutter), component library.
7. **Deliverable**: clickable prototype (one HTML file or a design artifact), production code in their repo, or design only; plus the done criteria from §6.

**Scope rule:** the first pass builds the screens for the top tasks plus the states they need, not the whole product. Everything else goes to a **Later** list.

Record the brief as the first draft of `docs/PRD.md` (through `docs`) and set up the core team files if the repo lacks them. Append an entry to `LOG.md` (format in `../docs/references/team-context-files.md`) at every gate and whenever a session stops, with the gate's result, so another person or AI can resume from the log alone.

**Documents:** at every gate, run `docs` to write or update that stage's files (the PRD draft after intake, requirements and acceptance criteria after §2, gate results in `LOG.md`, the final PRD and `ARCHITECTURE.md` at §6) and its `check_docs.py`. The documents are that skill's job; this one only calls it.

## 1. Research what shipped products do · `examples-research`

Run Compare mode for the one or two flows that carry the product (booking, checkout, onboarding, the main dashboard): 3–8 references with links, the comparison table, steal and avoid lists.

If real users can be reached, run `user-testing` to write a short interview guide or usability test plan for the riskiest assumption. Plans are deliverables; findings from people the team has not talked to are not. Mark every unvalidated assumption **assumption** in the decisions log.

**Gate 1:** the comparison table exists with a link for every reference, and each design decision so far cites a reference, a platform rule or a stated user need.

## 2. Map the screens · `flows`

From the brief and the research: the information architecture, the screen list, the task flows for the top tasks (Mermaid), including error, empty and offline branches, and wireframes for each screen.

**Checkpoint (stop and ask):** show the screen list, the flow diagram and the visual direction (one of the six in `../core/references/visual-directions.md`, chosen from usage, audience and two brand words). Changing these later redoes everything after them. Continue without an answer only if the user said to just do it, and say which you chose.

**Gate 2:** every top task has a path from entry to done; every screen in the flows is in the screen list; every flow has its failure branch; the PRD has a user story and acceptance criteria for each top task (`check_docs.py` on `PRD.md` passes).

## 3. Design and build · `core` + `mobile` or `web`

1. Tokens first: the project's design system, or tokens from `core` §1 step 7 for the chosen direction (start from `../core/scripts/industry.py "<industry>"`), checked for contrast with `../review/scripts/uicolor.py`.
2. Build the screens in the deliverable's form, one task flow at a time, in the user's stack and component library. Each screen gets every state it needs (`core` §6): loading, empty, error, success, offline where it applies. Write the micro-interaction inventory for each screen and build it in (`../core/references/micro-interactions.md`).
3. Use real-shaped content in the product's language, never lorem ipsum.
4. For a new design (no code requested) where a Design artifact type is available, build there; otherwise one self-contained HTML prototype per flow.

**Gate 3:** every screen in the list exists and renders; each has its states and its micro-interaction inventory, tried by using it; nothing from the `core` §9 delivery checklist is open.

## 4. Review and fix with numbers · `review` → `fix`

1. Run `review` on the built screens: `uiscan.py` on the code, and `uimeasure.mjs` on every rendered screen at 320 / 390 / 1280 (`--touch` for mobile; `--axe` when axe-core is installed). A `NOT MEASURED` result is reported as not measured, never as passing.
2. Run `fix` in its severity order, then re-run both tools.
3. Repeat at most three rounds; what is still open goes in the report with a reason.

**Gate 4:** 0 severity-4 and 0 severity-3 scanner findings (or each explained), 0 controls without pressed feedback (or each explained), no floor gap left from `review` pass 10, and 0 failures for WCAG 1.4.3, 1.4.11, 2.4.7, 2.5.8 and 1.4.10 on the top-task screens, shown as a before → after table.

## 5. Prove the key components · `component-test`

For the one to three components the top tasks depend on (the booking card, the checkout form, the main table), run Stress mode: long and unbreakable text, Thai, 0 and many items, 320 px. Fix what breaks and re-measure.

This writes throwaway pages: say so, and ask before running it in the user's repo.

**Gate 5:** each key component survives its scenarios, or the remaining breaks are listed with owners.

## 6. Hand off

- Update `README.md` (how to run it), `ARCHITECTURE.md` (where each screen lives) and the final PRD through `docs`.
- Optional, when the team builds from specs: `spec-sheet` for the key components, linked from `ARCHITECTURE.md`.
- Append the final `LOG.md` entry with the table below as its result.
- The final report, in the user's language:

```markdown
**[Product]** · [platform] · first release: [top tasks]
| Stage | Result | Evidence |
|---|---|---|
| Research | 6 references compared, 9 tactics adopted | comparison table, links |
| Screens | 11 screens, 4 flows, 3 failure branches | flow diagram |
| Build | 11 / 11 screens, all states | files / artifact |
| Review | sev3 12 → 0 · WCAG fails 23 → 0 at 320 / 390 / 1280 | before → after table |
| Components | BookingCard, PaymentForm survive 14 scenarios | test pages |
**Assumptions not yet validated:** …  **Later:** …  **Not measured:** …
```

Done means every gate passed with its evidence and `check_docs.py docs/` prints `ok`, or the report says what did not pass and why.

## Before you finish

| Mistake | Fix |
|---|---|
| Every stage skill loaded at the start | Load each one when its stage begins |
| The whole product built before anyone saw the screen list | Stop at the §2 checkpoint |
| Research skipped "to save time" | Gate 1 needs links; trivial products may use 3 references |
| A stage marked done without its numbers | Show the gate's evidence, or say it was not met |
| Screens shipped static, motion "later" | The floor is part of Gate 3 |
| `NOT MEASURED` read as a pass | Report it as not measured and say where to measure |
| Scope grew to every idea mentioned | Top tasks now; the rest on the Later list |
| Rules restated here instead of following the stage skill | Follow the stage skill's own steps |
| No `LOG.md` entry at a gate or when stopping | Append one: done, checks that ran, status, next |
| Docs written here instead of by `docs` | Call that skill at each gate |
