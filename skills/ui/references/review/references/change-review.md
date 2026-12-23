# Change review: a diff, branch or pull request

Reviews a change rather than a screen: resolves the scope, measures base against head, reads both sides of the diff and classifies every finding. The author is asking "did I make this worse?", so report what the change caused and stay mostly quiet about what it merely touched.

Adapted from `interface-review` by Jakub Krehel (MIT); see the plugin's NOTICE.md. The measured base-vs-head scan and the Hikari routing are additions.

Scripts live in the review skill's `scripts/` folder; below, `<review>` is that skill's base directory: `scan_diff.py` (Python 3 and git) and `uimeasure.mjs` for rendered checks.

**Measured before judged.** Every finding carries evidence: a scanner rule that fires on head and not on base, a rendered value against a WCAG threshold, or a removed line nothing replaced. Correctness, tests, security and performance belong to the project's code review; name such a concern once and drop it. Rules come from the Hikari skills; severity from review §5.

## 1. Resolve the scope first

The request names the target: "audit PR 482" reviews pull request 482. Accepted targets: `working`, `staged`, `branch`, `pr <n>`, a ref, or `<a>..<b>` / `<a>...<b>`. How each resolves, and the traps (two-dot vs three-dot, untracked files, shallow clones, mid-rebase trees): `scope-resolution.md`.

With no target, stop at the first match: (1) `HEAD` is ahead of the merge base with the default branch → that range **plus** uncommitted changes, counted separately; (2) the tree is dirty → the uncommitted changes; (3) neither → nothing to review: state the branch, the last commit and any open PR, and offer those as routes. Never fall back to `HEAD~1..HEAD` on your own, and never report a review of nothing as approved.

## 2. Measure base against head

With the repository as the working directory:

```bash
python3 <review>/scripts/scan_diff.py --base <base> [--head <ref>]      # head defaults to the working tree
```

It scans the base and head versions of every changed UI file with `uiscan.py` (read-only: `git show`, no checkout), excludes lockfiles, generated output and snapshots, and prints:

- uiscan counts before / after by severity, and the findings **introduced** and **fixed** by the change;
- **removed-line signals**: deleted `aria-*`, `alt`, labels, focus and outline rules, `prefers-reduced-motion`, `lang`, wrapping and numeral rules, semantic elements, safe-area handling.

A signal is a lead, not a finding. Check `removed-signals.md` for equivalent replacements (an `outline` moved to a `box-shadow` ring on the same `:focus-visible`, `role="button"` dropped because the element became a `<button>`) before calling it a `Regression`.

## 3. A diff is not a surface

A changed file is evidence; the review subject is the surfaces it renders in. Expand one hop to direct importers; a second hop only for tokens, theme values and shared primitives, where one line reaches the whole product. For a changed token, search the token name, not the file. Review at most five consumers, route and layout entry points first, then by importer count, and say how many you did not expand.

## 4. Re-measure rendered surfaces when a preview runs

Visual and runtime claims are **Not verified** unless the project has a cheap preview (a dev server, Storybook) or the user asks. When it does, measure the affected surfaces on head, and on base through a temporary worktree (`git worktree add /tmp/review-base <base>`, removed afterwards), from the repository:

```bash
node <review>/scripts/uimeasure.mjs <surface-url> --widths 320,1280 [--touch] [--axe]
```

A check that passes on base and fails on head is a measured `Regression`, reported with both values (`1.4.3: 4.62:1 → 3.91:1`). Never `git checkout`, `git switch`, `git stash` or `gh pr checkout`: they rewrite files the author has open. `git fetch` and worktrees are fine.

## 5. Classify every finding

- `Introduced`: the change created it.
- `Regression`: the change weakened something previously correct (a removed signal with no replacement, a check that passed on base).
- `Pre-existing`: present before and not made worse.

Status by cause, not location: a finding on an untouched consumer of a changed token is `Introduced`. To check whether a line predates the change, `git blame -L <n>,<n> <base>..<head> -- <file>` (a `^` prefix means unchanged since base).

## 6. Hold the change to its stated intent

Read the PR title and body, the linked issue and the commit messages, then look for the **incomplete** change, which a surface review misses because it only inspects what exists:

- A new variant or size missing some of hover, focus-visible, pressed, disabled, loading, selected.
- A new user-facing string missing from the project's translation catalogue, or Thai copy added without checking line-height (locale-th).
- A new component with no empty, loading, error or narrow-width state (core §6). Suggest `component-test` to the user; do not start it.
- A control added to one surface but not its siblings; a new touch target below 44 pt / 48 dp on mobile.

Do not report scope creep; that is a process question.

## 7. Report

Scope block, then findings, then at most three pre-existing ones. Severity is Nielsen 0–4 from review §5; a removed accessible name or focus indicator on a core path is 4.

```markdown
| Target | branch `feature/delete-dialog` |
|---|---|
| Base / head | `main` @ d65bc33 / working tree · 1 commit + 1 uncommitted file |
| Files | 3 UI files scanned · excluded `package-lock.json` |
| Surfaces expanded | `BookingPage`, `AdminBookings`; 2 more `Dialog` consumers not expanded |
| uiscan | before 1 (sev3 1) → after 7 (sev3 3) · introduced 7 · fixed 1 |
| Rendered | Not verified (no preview running) |

| Sev | Status | Location | Evidence | Fix | Owner |
|---|---|---|---|---|---|
| 4 | Regression | `src/Dialog.tsx:5` | `aria-label="Close"` removed; icon-only button has no name (WCAG 4.1.2) | restore `aria-label="Close"` | web |
| 4 | Regression | `src/dialog.css:2` | `:focus-visible` ring removed, `outline: none` added (WCAG 2.4.7) | restore the ring | web |
| 3 | Introduced | `src/Dialog.tsx:6` | clickable `div` (no keyboard, no role) | `<button type="button">` | web |
**Fixed by this change:** `.hint` contrast 2.85:1 → 7.00:1 (WCAG 1.4.3).
**Pre-existing:** none.
**Verdict:** Request changes (2 severity-4 regressions).
```

Verdict: **Request changes** with any severity 4 or 3 Introduced / Regression; **Approve with comments** with only 2–1; **Approve** with none, saying "No interface regressions in this change." The fixed list is part of the result: an improvement is evidence too.

## Before you finish

| Mistake | Fix |
|---|---|
| Only uncommitted files counted while `HEAD` is ahead of the merge base | Review the range plus the uncommitted changes, both counts |
| A report on `HEAD~1..HEAD` the user never chose | Offer the routes in §1 |
| A finding with no evidence column | Quote the scan rule, the measured value or the removed line |
| A removed `aria-label` / outline / `prefers-reduced-motion` with no finding and no note | Check `removed-signals.md`, then report or clear it |
| A changed shared component with no consumers expanded | Expand and name the ones skipped |
| A finding on an untouched consumer of a changed token marked Pre-existing | The change caused it: Introduced or Regression |
| `git checkout` / `stash` / `gh pr checkout` in the log | Fetch and `git show`; worktrees for rendering |
| Thirty pre-existing findings | At most three; a full audit is `review` |
