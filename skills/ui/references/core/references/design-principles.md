# Design principles: what they mean, how to apply them, how they get misused

One rulebook for designing and for auditing. `review` uses the same IDs, so a finding can cite "P-G1" or "P-N3".
Sources: Laws of UX (Jon Yablonski, lawsofux.com), Don Norman, *The Design of Everyday Things*; Jakob Nielsen's 10 usability heuristics; Gestalt psychology. Checked 2026-10-26. Definitions are paraphrased.

How to use: principles explain *why* a layout works; they don't replace platform conventions, real content or user testing. When two principles conflict, choose the one that serves the user's task on this screen, and note the trade-off.

## G. Perception and grouping (Gestalt)

| ID | Principle | Means | Apply | Common misuse |
|---|---|---|---|---|
| G1 | **Proximity** | Things close together read as a group | Space inside a group smaller than between groups; label sits closer to its field than to the next field | Even spacing everywhere, so nothing groups; label equidistant between two inputs |
| G2 | **Similarity** | Things that look alike read as related | Same style for same function (all links one color, all destructive actions one style) | Styling a non-clickable label like a link; two different actions looking identical |
| G3 | **Common region** | Things inside one boundary read as a group | Use a section background or card only when space alone can't group | A card around every element, so boundaries mean nothing (AI tell) |
| G4 | **Uniform connectedness** | Visually connected things read as more related | Steppers, timelines, connected segmented controls | Decorative lines that connect unrelated things |
| G5 | **Prägnanz (simplicity)** | People read complex visuals in their simplest form | Simple shapes and icons; one clear silhouette per control | Over-detailed icons, ornamental shapes that compete with content |
| G6 | **Figure–ground** [practice] | People separate foreground from background | Overlays (sheets, dialogs) clearly above content with scrim or elevation; text never on busy images without a layer | Low-contrast modals; text on photos without dimming |
| G7 | **Continuity** [practice] | The eye follows lines and alignments | Strong left edge for scanning; consistent column alignment in tables | Ragged alignments that break the scan line |

## C. Cognition and decisions

| ID | Principle | Means | Apply | Common misuse |
|---|---|---|---|---|
| C1 | **Hick's law** | Decision time grows with the number and complexity of choices | Show the common 3–5 options; progressive disclosure for the rest; a recommended default | Hiding everything behind "More", so frequent options get slower |
| C2 | **Miller's law + chunking** | Working memory holds only a few items; chunking helps | Chunk numbers (081-234-5678), group long forms into sections, keep needed info on screen | Treating "7±2" as a cap on visible menu items: visible options are recognized, not memorized; broad, shallow menus often beat deep ones |
| C3 | **Cognitive load** | Mental effort needed to use the interface | Remove decisions the system can make; defaults; one task per screen | Cutting content users need to decide, in the name of "minimalism" |
| C4 | **Recognition over recall** (Nielsen) | Seeing options is easier than remembering them | Recent items, visible labels, examples in fields, autocomplete | Icon-only controls; codes the user must remember from a previous screen |
| C5 | **Jakob's law** | Users expect your product to work like the others they use | Platform and category conventions first (`mobile`, `web`, reference libraries) | Novel navigation or gestures for their own sake |
| C6 | **Mental model** | Users act on what they believe the system does | Name things in users' words; match their sequence (choose → pay → receive) | Exposing internal structure (database tables, org chart) as navigation |
| C7 | **Tesler's law** | Some complexity can't be removed; someone must carry it | Move it to the system (address lookup, smart defaults, auto-detect) instead of the user | "Simplifying" by deleting needed options, pushing work to support staff |
| C8 | **Pareto principle** | Roughly 80% of use comes from 20% of features | Optimize the top tasks first; give them the prime positions | Ignoring the long tail entirely (e.g., no way to reach rare settings) |
| C9 | **Occam's razor** | Prefer the simplest solution that works equally well | Remove elements that don't change a decision or action | Removing affordances and labels until the UI is ambiguous |
| C10 | **Paradox of the active user** | People start using, they don't read manuals | Inline guidance at the point of need; good empty states | Long onboarding tours before any value |
| C11 | **Selective attention** | People focus on what matches their goal and ignore the rest | Put critical messages in the task path (inline), not in banners users have learned to ignore | Ad-like banners for important errors ("banner blindness") |
| C12 | **Choice overload** | Too many options cause stalling or regret | Filters, comparison, "most popular" marker | Fake scarcity or a decoy option to manipulate choice |

## M. Motor and timing

| ID | Principle | Means | Apply | Common misuse |
|---|---|---|---|---|
| M1 | **Fitts's law** | Time to hit a target depends on its distance and size | Large primary targets near the thumb or pointer; ≥ 44 pt / 48 dp; screen edges and corners are easy on desktop | Tiny close buttons; destructive action right next to the primary one |
| M2 | **Doherty threshold** | Productivity rises when responses come within about 400 ms | Instant pressed state; optimistic UI; skeletons; progress for longer work | Fake delays "to feel thorough" without a reason |
| M3 | **Postel's law** | Be liberal in what you accept, conservative in what you send | Accept phone numbers with or without dashes, trim spaces, many date formats; output one consistent format | Rejecting valid input over formatting; blocking paste |

## R. Memory, motivation and perception of quality

| ID | Principle | Means | Apply | Common misuse (ethics) |
|---|---|---|---|---|
| R1 | **Serial position** | First and last items are remembered best | Put key navigation items at the ends; most important point first and last in copy | — |
| R2 | **Von Restorff (isolation)** | The item that differs is remembered | One accent for the primary action or key status | Many "highlighted" items, so none stands out; never rely on color alone (`core` §5) |
| R3 | **Peak-end rule** | Experiences are judged by their peak and their end | Make success and completion moments clear and pleasant; make errors recoverable | Hiding a bad experience (hard cancellation) behind a nice ending |
| R4 | **Goal-gradient** | Motivation rises near the goal | Progress indicators, "2 of 3", show what's left | Fake progress that jumps back; pre-filled progress to pressure |
| R5 | **Zeigarnik effect** | Unfinished tasks stay in mind | Save drafts; "Continue where you left off"; profile completion only when it helps the user | Nagging notifications to force completion |
| R6 | **Aesthetic-usability effect** | Attractive designs are perceived as easier to use | Polish builds trust, but test usability separately | Using polish to hide usability problems in tests ("they liked it" ≠ "they succeeded") |
| R7 | **Parkinson's law** | Tasks expand to fill available time | Autofill, defaults, short forms to finish faster | Artificial countdowns to rush purchases |
| R8 | **Flow** | Full focus when challenge matches skill and feedback is clear | Remove interruptions during focused tasks; keep feedback immediate | Interrupting tasks with upsells or rating prompts |

Ethics rule: R3–R7 and C12 are powerful and easy to turn into dark patterns. Use them only in ways the user would agree to if they saw how they work.

## N. Interaction (Don Norman)

| ID | Principle | Means | Apply | Common misuse |
|---|---|---|---|---|
| N1 | **Discoverability** | People can tell what actions are possible and how | Visible primary actions; no essential action only behind a gesture or hover | Swipe-only delete; hover-only menus |
| N2 | **Affordance** | What an element allows you to do | Real buttons, inputs, sliders for their jobs | Divs styled as buttons without button behavior |
| N3 | **Signifier** | The cue that shows where and how to act | Button shape, underlined links, chevrons, drag handles, labels on icons | Flat text that is secretly clickable; clickable-looking text that isn't |
| N4 | **Mapping** | Controls relate clearly to their effects | Controls next to what they change; up/down order matches result; toggles near the item | Global save buttons far from the edited content |
| N5 | **Feedback** | Immediate, clear information about what happened | Pressed states, inline validation, toasts with Undo, status updates | Silent failures; spinners with no end; success with no confirmation |
| N6 | **Constraints** | Limits that prevent wrong actions | Date pickers that block invalid dates, numeric keyboards, disabled impossible options with a reason | Disabling Submit with no explanation |
| N7 | **Conceptual model** | The user's understanding of how the product works | Consistent objects and statuses across screens and platforms | Same object called different names in app and web |
| N8 | **Gulfs of execution and evaluation** [guide] | The gap between intent and how to act, and between action and knowing the result | Execution: clear signifiers and labels. Evaluation: visible state change and feedback | Actions that change state invisibly |

## H. Nielsen's 10 heuristics, as design-time rules

| ID | Heuristic | Design-time rule |
|---|---|---|
| H1 | Visibility of system status | Every action gets feedback; long work shows progress; location is always visible |
| H2 | Match the real world | Users' words, units, formats and order (locale pack for local formats) |
| H3 | User control and freedom | Undo, Cancel, Back always available; easy exit from modes |
| H4 | Consistency and standards | Same thing, same name, same place; follow platform conventions |
| H5 | Error prevention | Constraints and defaults before error messages; confirm only irreversible actions |
| H6 | Recognition rather than recall | See C4 |
| H7 | Flexibility and efficiency | Shortcuts, bulk actions, saved filters for frequent users, without hurting novices |
| H8 | Aesthetic and minimalist design | Every element earns its place; nothing competes with the primary content |
| H9 | Help users recover from errors | Plain cause + fix, next to the problem, input kept |
| H10 | Help and documentation | Inline help where needed, in a consistent place |

## Using them

**While designing** — for each key screen, check at least: G1, G2, C1, C4, C5, M1, N3, N5, H5. For flows add: R3, R4, R5, H3, H9.

**When principles conflict** (examples):
- C1 Hick (fewer choices) vs C8 Pareto (rare features must stay reachable): show the frequent few, keep the rest one tap away with a clear label.
- R6 aesthetics vs H8 minimalism: polish details, don't add elements.
- C9 Occam (remove) vs N3 signifiers (add cues): keep the cue if anyone would hesitate without it.

**When auditing** — `review` findings cite the ID here (e.g., "violates N3 signifier: card is clickable but looks static") alongside WCAG criteria and platform rules.
