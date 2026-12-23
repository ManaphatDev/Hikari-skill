# Checks and score

## Gates: pass or fail, measured only

- No measured WCAG failure: `references/review/scripts/uimeasure.mjs <page> --widths 320,390,1280` (add `--touch` for mobile).
- `references/review/scripts/uiscan.py <paths>` reports no finding of severity 3 or higher.

A check that could not run is reported as NOT MEASURED with the reason. It is not a pass.

## Score: 0 to 100, to show progress, never a gate

`python3 scripts/score.py <paths>` turns the scanner findings into one number and a grade (A 90, B 80, C 70, D 60, else F). The same files always give the same number. It reads code only, so show it beside the gate results, never instead of them.

## Review findings

Tag every finding with one impact, and rank by it: blocks the task > adds friction > reduces trust > minor polish. Keep the severity (0 to 4). The detailed review's Nielsen score stays in `references/review/GUIDE.md` §5.

Severity of a missing micro-interaction follows pass 10 in `references/review/GUIDE.md`. It is this plugin's own rule, since WCAG does not require every state.
