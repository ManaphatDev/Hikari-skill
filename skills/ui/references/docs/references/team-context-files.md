# Team context files

Files a team keeps in the repo so every person and every AI coding tool works from the same facts. Checked 2026-11-01. `DESIGN.md` is an **alpha** format from Google Labs (spec and linter `@google/design.md`, Apache-2.0); re-check the spec before relying on new fields.

## Rules that make them work for a team

1. **One source, pointers elsewhere.** `AGENTS.md` holds the agent instructions; every tool-specific file only points to it. Two copies drift within a week.
2. **Short.** Agents load these files on every task. `AGENTS.md` stays under about 150 lines and `CONTEXT.md` under 60; detail lives in `docs/` and is linked.
3. **Owned.** Each file starts with `Owner:` and `Last reviewed:`; `CODEOWNERS` routes changes to that owner. Design owns `DESIGN.md`, the product owner `CONTEXT.md` and `docs/PRD.md`, the tech lead `AGENTS.md` and `ARCHITECTURE.md`.
4. **Changed by pull request** like code, and checked in CI (below).
5. **Facts, not wishes.** A rule an agent cannot check ("make it beautiful") is noise; a rule it can check ("colors only from DESIGN.md tokens; text contrast ≥ 4.5:1") is useful.
6. **Start from the remote**: every session syncs with the remote first (fast-forward only) and stops instead of overwriting local work; the commands are in the AGENTS.md template.
7. **Team language for prose, English for code**: Thai prose is fine; commands, paths, token names and code stay in English.

## The set

Core for every team: `AGENTS.md`, `CLAUDE.md`, `CONTEXT.md`, `DESIGN.md`, `LOG.md`, plus `ARCHITECTURE.md` in code repos. Everything else is added when the team actually needs it.


| File | For | Owner | Required |
|---|---|---|---|
| `AGENTS.md` | Agent instructions: commands, conventions, boundaries, where the docs are | Tech lead | Yes |
| `CLAUDE.md` | Claude Code: one line `@AGENTS.md` plus Claude-only notes | Tech lead | If anyone uses Claude Code |
| `.github/copilot-instructions.md`, `GEMINI.md`, `.cursor/rules/agents.mdc` | Pointers to `AGENTS.md` for those tools | Tech lead | Only for tools the team uses |
| `DESIGN.md` | Design system for humans and agents: YAML tokens + rationale (Google format) | Design | Yes, for any UI |
| `CONTEXT.md` | Permanent repo-level page: product, users, Thai ↔ English glossary, link to the current PRD, decision index; never goals, scope or requirements (those are per-project PRD) | Product | Yes for teams |
| `BRAND.md` | Voice and tone, words to use and avoid, Thai and English examples, logo rules | Brand / marketing | Only with a real brand |
| `ARCHITECTURE.md` | Folder map, main modules, data flow, where to change what | Tech lead | Yes, for code repos |
| `LOG.md` | Progress log: every person and AI session reads the last entries before starting and appends one when it stops, so the next one (human or another AI) can continue | Everyone, append-only | Yes |
| `.gitattributes` | `LOG.md merge=union` so parallel branches' entries merge without conflicts | Tech lead | With LOG.md |
| `docs/adr/NNNN-title.md` | One decision each: context, decision, consequences | Whoever decided | When decisions are made |
| `docs/PRD.md` and optional project files | See `project-files.md` | Product | PRD per project; others only when needed |
| `.github/CODEOWNERS` | Routes each file to its owner for review | Tech lead | Yes |

## Templates

### AGENTS.md

```markdown
# AGENTS.md
Owner: [name] · Last reviewed: [date]

## Project
[One sentence.] Product context: CONTEXT.md. Requirements: docs/PRD.md. Design system: DESIGN.md. Code map: ARCHITECTURE.md.

## Commands
- Install: `pnpm install`
- Dev: `pnpm dev` (http://localhost:3000)
- Test: `pnpm test` · Lint: `pnpm lint` · Types: `pnpm typecheck`
- UI checks: `python3 tools/ui-craft/uiscan.py src` · docs: `python3 tools/ui-craft/check_docs.py docs`

## Conventions
- Stack: [framework, styling, component library]. Use existing components before adding new ones.
- Colors, type, spacing and radii only from DESIGN.md tokens; never hard-coded values.
- Every screen ships loading, empty, error and success states.
- Text contrast ≥ 4.5:1, targets ≥ 24 px web / 44 pt iOS / 48 dp Android, visible focus.
- Thai text: line-height ≥ 1.5 for body, no letter-spacing, never `word-break: break-all`.
- User-facing text comes from the i18n catalog (or docs/content.md before code exists); do not invent copy.

## Before and after every task
- Start: sync with the remote before anything else, so you read the latest LOG.md and code:
  1. `git fetch --prune` then `git status -sb`.
  2. Clean and only behind → `git pull --ff-only`.
  3. Uncommitted changes, or ahead and behind (diverged) → stop and tell the person; never `git reset --hard`, `git stash`, `git push --force` or a rebase without their OK.
  4. On a feature branch, `git log --oneline HEAD..origin/main` shows what landed on main; say so if it touches your files.
- Then read CONTEXT.md and the last 5 entries of LOG.md (`tail -n 60 LOG.md`).
- Stop (done, blocked or handing over): append one entry to the end of LOG.md in its format. Never edit or delete earlier entries.

## Boundaries
- Ask before adding dependencies, changing the database schema or touching auth and payments.
- Never commit secrets; `.env.example` lists the variables.

## Done means
Tests, lint and types pass; UI checks show no new severity-3 findings; docs updated if behavior changed.
```

### CLAUDE.md

```markdown
@AGENTS.md

<!-- Claude Code only notes below; everything shared belongs in AGENTS.md -->
```

### Pointer files for other tools

`.github/copilot-instructions.md` and `GEMINI.md`: one line, `Follow AGENTS.md in the repository root; it is the single source of project instructions.` Cursor, `.cursor/rules/agents.mdc`:

```markdown
---
description: Project instructions
alwaysApply: true
---
Follow AGENTS.md in the repository root; it is the single source of project instructions.
```

### DESIGN.md (Google Labs format, alpha)

YAML front matter for tokens, then `##` sections in this order, omitting any that do not apply: Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts. At least a `primary` color. Values come from the project's tokens or `core` tokens, with contrast measured by `uicolor.py`, never invented.

```markdown
---
version: alpha
name: [Product] Design System
description: [one line]
colors:
  primary: "#0D74CE"
  neutral: "#FCFCFD"
  on-primary: "#FFFFFF"
typography:
  body-md:
    fontFamily: IBM Plex Sans Thai
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
rounded:
  sm: 6px
  md: 10px
---

## Overview
Owner: [design lead] · Last reviewed: [date]. [Personality, audience, the feeling the UI should give; the visual direction chosen and why.]

## Colors
[Role of each color, with measured contrast: on-primary (#FFFFFF) on primary (#0D74CE) = 4.77:1, measured with uicolor.py.]

## Typography
[Families and why; Thai: body line-height 1.5–1.7, no letter-spacing.]

## Layout
[Grid or margins, the 4/8 spacing scale, breakpoints.]

## Elevation & Depth
## Shapes
## Components
[Buttons, inputs, lists... states: hover, focus-visible, pressed, disabled, loading.]

## Do's and Don'ts
- Do keep text contrast ≥ 4.5:1 and focus visible on every control.
- Do size touch targets ≥ 44 pt (iOS) / 48 dp (Android).
- Don't use colors, sizes or radii that are not tokens here.
- Don't put letter-spacing on Thai text.
```

Check and export with the official CLI: `npx @google/design.md lint DESIGN.md`, `npx @google/design.md export --format css-tailwind DESIGN.md > theme.css` (also `json-tailwind`, `dtcg`, `css-vars`). The DESIGN.md is the source; exported files are generated.

### CONTEXT.md

The permanent, repo-level page every agent reads before each task. It holds only what stays true across projects; anything per project lives in a PRD. Keep it under 60 lines.

| CONTEXT.md (permanent, repo) | PRD (per project) |
|---|---|
| What the product is, one sentence | Problem, evidence, goals |
| Who uses it, one line per group | Metrics and targets |
| Thai ↔ English glossary | Scope, user stories, acceptance criteria |
| Links: current PRD(s), ADR index | Requirements, risks, release plan |

```markdown
# Context
Owner: [product owner] · Last reviewed: [date]

**Product:** [one sentence]
**Users:** [group: where, how often] · [group: …]
**Current work:** docs/PRD.md ([project], [status]) · earlier: docs/prd/ …

## Glossary
| Term (TH) | Term (EN) | Meaning in this product |
|---|---|---|
| การจอง | booking | one reserved slot for one customer |

## Decisions
| Date | Decision | Record |
|---|---|---|
| | | docs/adr/0001-... |
```

A small solo project with one PRD for life may put the Product and Users lines in the Project section of `AGENTS.md` instead and skip this file.

### BRAND.md

Voice in three adjectives with "this, not that" pairs; words to use and avoid (Thai and English); how to address users (คุณ / ไม่ใช้คำลงท้าย in UI labels); three before → after copy examples; logo clear space and misuse; legal names and trademarks. Colors and type live in DESIGN.md, not here.

### ARCHITECTURE.md

Bird's-eye view in five lines; a folder map (one line per top folder); the main modules and how data flows between them; where to change what ("a new screen: `app/(routes)/…`, its states in `components/…`"); invariants that must not break. Link code by path; no line numbers, they rot.

### LOG.md

Append-only, newest at the bottom (so `tail` shows the latest and `merge=union` can merge branches). One entry per session or hand-over, at most about 15 lines:

```markdown
# Log
Owner: [tech lead] · Last reviewed: [date]
Format: one `## YYYY-MM-DD HH:MM · who · tool` entry per session, appended at the end. Older months move to docs/log/YYYY-MM.md.

## 2026-11-01 14:30 · Somchai · Claude Code (claude-sonnet-5-5)
- Task: booking flow, step 2 (time picker) · Branch: feat/booking-time
- Synced: origin/feat/booking-time @ 3f2c1a9 (fast-forward, clean)
- Done: TimeSlotList with loading / empty / error states; tokens from DESIGN.md
- Checks: uiscan sev3 0; uimeasure 1.4.3 / 2.5.8 / 2.4.7 pass at 390 and 1280
- Status: in progress
- Next: payment summary screen; wire `POST /bookings`
- Blocked / questions: slot API returns UTC, PRD wants Bangkok time (asked Nok)
- Links: PR #42, docs/PRD.md#task-book-a-slot
```

Rules: `Synced` records the remote commit the session started from (or why it could not sync); `who` is the person, `tool` is the AI and model (or "manual"); **Next** is written for someone with no memory of this session; facts only (what ran, what passed), no plans dressed as results; decisions go to an ADR or CONTEXT.md and the entry links them. `.gitattributes` holds `LOG.md merge=union`. Past about 300 lines, move older months to `docs/log/YYYY-MM.md`.

### ADR (`docs/adr/0001-use-design-md.md`)

```markdown
# 1. Use DESIGN.md as the design source of truth
Date: [date] · Status: accepted (proposed / accepted / superseded by 7)

## Context
## Decision
## Consequences
```

### CODEOWNERS

```
/DESIGN.md            @team/design
/BRAND.md             @team/brand
/CONTEXT.md /docs/    @team/product
/AGENTS.md /CLAUDE.md /ARCHITECTURE.md  @team/tech-leads
```

## Checks in CI

The team repo does not have the plugin, so copy the two single-file tools into `tools/ui-craft/` (`check_docs.py` from this skill, `uiscan.py` from `review`) and run on every pull request:

```yaml
# .github/workflows/docs-and-ui.yml
name: docs-and-ui
on: pull_request
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: python3 tools/ui-craft/check_docs.py . --team
      - run: npx -y @google/design.md@0.4.0 lint DESIGN.md
      - run: python3 tools/ui-craft/uiscan.py src
```

Pin the `@google/design.md` version while the format is alpha, and bump it on purpose. Each copied tool carries `TOOL_VERSION`; `check_docs.py --team` warns when a copy in `tools/ui-craft/` is older than the plugin, so re-copy after updating Hikari.
