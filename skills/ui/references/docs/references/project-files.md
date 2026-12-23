# Project files

Fewer files that stay true beat many that drift. Every fact lives in one file; the others link to it. Write prose in the user's language; keep code, tokens and file names in English.

## Core: every project

| File | Written | Complete when |
|---|---|---|
| `docs/PRD.md` | after intake (draft) → after the screen plan (requirements) → at release (final) | Every section of `prd-template.md` filled or N/A with a reason; each top task has a user story and acceptance criteria; each success metric has a number and a way to measure |
| `LOG.md` | at the end of every session, by whoever (person or AI) worked | Entries in the format in `team-context-files.md`; the last one says the status and what comes next |
| `AGENTS.md` + `CLAUDE.md`, `CONTEXT.md`, `DESIGN.md` | once, then kept current | See `team-context-files.md` |
| `ARCHITECTURE.md` | code repos, once there is code | Folder map, modules, data flow, where to change what |

Where things go that used to have their own file: how to run the project → `README.md`; the Later list and open questions → the PRD; decisions → an ADR (`docs/adr/`) linked from `CONTEXT.md`; progress and gate results → `LOG.md`; QA numbers for the team → CI output and the `LOG.md` entry.

## Only when needed

| File | Write it when | Complete when |
|---|---|---|
| `docs/research.md` | a new feature needs real-product research (`examples-research`) | 3–8 references with links, the comparison table, steal list (≥ 5), avoid list, decisions with their source |
| `docs/user-research-plan.md` | the team will talk to or test with real users (`user-testing`) | The riskiest assumption, method, script or tasks with metrics, recruit criteria; marked "plan, not findings" |
| `docs/screens-and-flows.md` | before screens are built (`flows`) | IA, screen list with each screen's job, a Mermaid flow per top task with failure branches, wireframes or links |
| `docs/content.md` | during design, before code exists; afterwards the i18n catalog is the single source of strings | Every user-facing string per screen and state, Thai and English when both ship |
| `docs/qa-report.md` | results must go to people outside the team (a client, executives) | uiscan and uimeasure before → after per check and width, NOT MEASURED items, open issues with owners |
| `BRAND.md` | there is a real brand and people write marketing copy | See `team-context-files.md` |

If a document must be shared with executives or a client and a document artifact type is available, publish it there as well and link it from `LOG.md`.
