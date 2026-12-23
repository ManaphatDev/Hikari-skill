# Write the PRD and project docs

Writes and maintains the documents a product project needs, starting with the PRD, and checks them with `scripts/check_docs.py` so "done" is testable rather than a feeling.

**A document is a decision record, not a wish list.** Every number has a source (a tool run, research, the user) or is marked **assumption**; every requirement maps to a top task; every acceptance criterion can be checked by someone who was not in the room. Write in the user's language; keep code, tokens and file names in English.

Templates: `references/prd-template.md` (the PRD), `references/project-files.md` (the other project files, which stage writes each, and when each is complete) and `references/team-context-files.md` (the files a team keeps in the repo for people and AI tools, with owners and a CI check).

## 1. Pick what to write

| The user asks for | Write |
|---|---|
| "A PRD", "requirements for this feature", a document for executives | `PRD.md` only (§2–§4) |
| Docs for a whole design or build project, or `pipeline` calls this skill | the files in `references/project-files.md` for the stages done so far |
| "Update the docs", "the design changed" | read the current files, change only what moved, add a change-log row |
| "Set this up for my team", AGENTS.md / CLAUDE.md / DESIGN.md / CONTEXT.md / BRAND.md / ARCHITECTURE.md | the team set (§4b) |

## 2. Gather what the documents rest on

Read before asking: the request, the repo (README, routes, screens, existing docs), any research, flows, designs or QA output already in the conversation or project. Then ask only for what is missing and decides the content, at most three questions in one go: who it is for and the problem; the top 3–5 tasks; a target and a way to measure for each goal; hard constraints (deadline, budget, PDPA, payments, platform). If the user is away, fill the gap as **assumption** and list it under open questions.

Sibling guides feed the docs; reuse their output instead of rewriting it: `examples-research` → `research.md`, `user-testing` → `user-research-plan.md`, `flows` → `screens-and-flows.md`, `core` tokens → `DESIGN.md`, `review` / `component-test` results → the `LOG.md` entry (or `qa-report.md` for people outside the team), `spec-sheet` sheets → linked from `ARCHITECTURE.md`.

## 3. Write the PRD

Follow `references/prd-template.md` section by section.

- **Summary** in 3–5 lines an executive can read alone: problem, who, what ships first, how success is measured, what it needs.
- **Goals** as a table with today's value, a numeric target and the event or tool that measures it. "Improve UX" is not a goal; "booking under 60 s for 80 % of sessions, measured from `booking_started` to `booking_confirmed`" is.
- **Scope** split into first release (the top tasks), Later and out of scope. Non-goals stated.
- **One block per top task**: a user story, Given / When / Then criteria, and the empty, error and loading behavior, plus accessibility criteria with their thresholds (WCAG 1.4.3 contrast 4.5:1, 2.5.8 targets 24 px web, 44 pt iOS / 48 dp Android, 2.4.7 focus visible, 1.4.10 reflow at 320 px, 1.4.4 200 % text). These are the same numbers `review` measures, so QA can check them.
- **Non-functional**: performance, WCAG 2.2 AA, localization (Thai typography from `../core/references/locale-th.md`, Buddhist-era dates if used, ฿ formatting), privacy and consent under PDPA, devices and browsers.
- **Analytics events** that feed each success metric; **risks and open questions** with an owner and a next step.
- Link to the other files instead of copying them (the screen list lives in `screens-and-flows.md`).

## 4. Write the other files

Write the **core** files in `references/project-files.md` for every project; write an **only-when-needed** file only when its condition holds, and never two files that say the same thing. Each file has a "complete when" line; meet it or say what is missing.

## 4b. Team context files

Follow `references/team-context-files.md`. The rules that matter most for a team:
- **One source**: `AGENTS.md` holds the agent instructions; `CLAUDE.md` is `@AGENTS.md`, and Copilot, Gemini and Cursor files only point to it.
- **Facts from the repo**: commands from `package.json` or the build files, the folder map from the tree, tokens from the project or `core`, contrast measured with `../review/scripts/uicolor.py`. Never write a command you have not seen work or a token you invented.
- **Short and owned**: `Owner:` and `Last reviewed:` at the top; `AGENTS.md` and `CONTEXT.md` under about 150 lines; `CODEOWNERS` routes each file to its owner.
- **DESIGN.md** in Google Labs' format (alpha): YAML tokens plus Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts; Hikari rules (WCAG thresholds, touch targets, Thai typography) go in Do's and Don'ts. Lint it with `npx @google/design.md lint DESIGN.md` and export theme files from it, never the other way round.
- **Sync first**: the AGENTS.md template makes every session start with `git fetch --prune`, `git status -sb` and `git pull --ff-only`, and stop (not reset, stash or force) when there are local changes or the branches diverged. Keep that block when adapting the template.
- **LOG.md** is the hand-over between people and AI sessions: `AGENTS.md` tells every agent to read its last entries before starting and append one entry when it stops (who, tool and model, task, done, checks that ran, status, next, blockers, links); newest at the bottom, never edited afterwards, with `LOG.md merge=union` in `.gitattributes`.
- **CONTEXT.md vs PRD**: CONTEXT.md is the permanent repo page (product, users, Thai ↔ English glossary, link to the current PRD, decision index, under 60 lines); goals, scope, metrics and requirements live only in the PRD. A solo project with one PRD may fold the product and users lines into `AGENTS.md` instead.
- Write `BRAND.md` only when there is a real brand; `ARCHITECTURE.md` for code repos; an ADR per significant decision.
- Offer the CI workflow and copy `scripts/check_docs.py` and `../review/scripts/uiscan.py` into the repo's `tools/ui-craft/` only when the user agrees: they are changes to the team's repo.

## 5. Check, then deliver

```bash
python3 scripts/check_docs.py docs/            # the whole folder
python3 scripts/check_docs.py docs/PRD.md      # the PRD alone
python3 scripts/check_docs.py . --team         # team files at the repo root, plus docs/ if present
npx @google/design.md lint DESIGN.md           # the official DESIGN.md linter
```

With `--team` it also fails on a missing `AGENTS.md` (owner, commands, links), a `CLAUDE.md` or tool file that copies instead of pointing to `AGENTS.md`, a `DESIGN.md` without front matter, `name`, `colors.primary` or with sections out of order, and a `CONTEXT.md` without an owner; it warns about a missing `ARCHITECTURE.md` or `CODEOWNERS` and the same long sentence in two files. It fails on missing or empty PRD sections, N/A without a reason, metrics without a numeric target or a way to measure, task blocks without a story, Given / When / Then, empty, error or accessibility criteria, leftover TODO / TBD / lorem, and optional project files that exist but miss their key parts (links in research, a Mermaid flow, before → after values in QA). Fix and re-run until it prints `ok`; anything still open goes under open questions, not hidden.

Save in `docs/` in the repo, or the working folder when there is none. When the PRD is for executives or a team and a document artifact type is available, publish it there too and give the link.

Reply in the user's language: what was written, the check result, the assumptions and open questions that need the user's answer.

## Before you finish

| Mistake | Fix |
|---|---|
| A goal without a number or a way to measure it | Target + event or tool, or mark it **assumption** and ask |
| Acceptance criteria only for the happy path | Add empty, error, loading and accessibility criteria |
| Accessibility as "must be accessible" | Name the WCAG criteria and thresholds |
| The screen list copied into the PRD | Link `screens-and-flows.md` |
| Invented numbers (users, revenue, time saved) | Cite the source or mark **assumption** |
| Every idea in scope | First release = top tasks; the rest under Later |
| Delivered without running `check_docs.py` | Run it and quote the result |
| A file created because it is on a list, or two files saying the same thing | Core set plus only the files whose condition holds; link instead of copying |
| Docs left stale after the design changed | Update the moved parts and add a change-log row |
| The same instructions in AGENTS.md, CLAUDE.md and .cursor rules | AGENTS.md only; the others point to it |
| A command or token in AGENTS.md / DESIGN.md nobody ran or measured | Read it from the repo or the tool output |
