# AGENTS.md
Owner: Somchai · Last reviewed: 2026-11-01

## Project
A booking app for Thai spas. Product context: CONTEXT.md. Requirements: docs/PRD.md. Design system: DESIGN.md. Code map: ARCHITECTURE.md.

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
