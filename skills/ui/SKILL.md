---
name: ui
description: "Design, build, review, fix and document UI for websites and mobile apps: screens, flows, micro-interactions, accessibility (WCAG), Thai text, PRD and spec sheets. Use for any interface request, e.g. ทำเว็บ/แอป, ออกแบบหน้าจอ, รีวิวหรือแก้ UI, ดูตัวอย่างจริง, เขียน PRD. Not for backend-only work."
argument-hint: "[build|plan|review|fix|docs] [target]"
---

# UI

One skill, five commands. Pick the command, size the job, then read only what that needs.

## Levels

Start at 0 and climb only when you want more.

| Level | You want | You do |
|---|---|---|
| 0 | better UI, nothing to learn | ask as usual |
| 1 | aim one pass | name a command |
| 2 | the same taste every session | `docs`: DESIGN.md and AGENTS.md |
| 3 | proof it does not regress | gates and `scripts/score.py` before merging |

## 1. Pick the command

`$ARGUMENTS` starts with a command name: use it. Otherwise infer it from the request, and ask only if two fit.

| Command | Use it to | Read |
|---|---|---|
| build | make or redesign a screen, site or app | `commands/build.md` |
| plan | study real products, map screens, plan user tests | `commands/plan.md` |
| review | report problems or test a component, change nothing | `commands/review.md` |
| fix | find problems and repair them | `commands/fix.md` |
| docs | PRD, team docs, spec sheet | `commands/docs.md` |

## 2. Size the job

| Size | Job | Process |
|---|---|---|
| XS | one tweak | edit, then the checks below |
| S | one screen or component | platform guide, build, check |
| M | several screens | `plan` first, then build |
| L | a whole product | `references/pipeline/GUIDE.md` with its gates |

## 3. Always, for any UI change

- Read `references/core/GUIDE.md`, plus `references/web/GUIDE.md` or `references/mobile/GUIDE.md`.
- Read `references/motion.md`. Every interactive element gets its states.
- Before saying done, run the checks in `references/scoring.md` and report what ran and what did not.
