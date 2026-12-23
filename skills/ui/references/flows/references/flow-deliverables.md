# Hierarchy, flows and wireframes: which deliverable, how to make it

Definitions follow common UX usage (NN/g coined "wireflow"); checked 2026-10-26.

## 1. Three kinds of hierarchy (don't mix them up)

| Hierarchy | Question it answers | Deliverable | Where |
|---|---|---|---|
| **Navigation / IA hierarchy** | Where does everything live; how deep is it? | Sitemap / IA tree | §2 below, `flows` SKILL §2 |
| **Information (content) hierarchy** | On this screen, what matters most to this user right now? | Content priority list per screen | §3 below |
| **Visual hierarchy** | Does the eye land on that priority first? | The designed screen | `core` §2 |

Order of work: IA hierarchy → content priority per screen → visual hierarchy. Visual styling cannot fix a wrong content priority.

## 2. Sitemap / IA tree

- One node per screen or page; children = screens reached from it. Mark the 3–5 top-level destinations, and show per-role differences.
- Note depth: frequent tasks should sit within about three steps of home [practice].
- Text form is enough and easy to review:

```
App (role: resident)
├─ Home            ← next booking, primary action "Book"
├─ Bookings
│  ├─ Booking detail
│  └─ Reschedule (sheet)
├─ Explore
│  └─ Shop detail → Book flow
└─ Account
   ├─ Profile
   └─ Notifications settings
```

## 3. Content priority per screen (information hierarchy)

For each key screen, before any layout:
1. List every piece of content and action the screen could show (content inventory).
2. Rank by what this user needs for this screen's job, at this moment: **Must (first viewport) / Should (visible on scroll) / Could (behind tap or "More") / Remove**.
3. Exactly one primary action; name it with a verb.
4. Write the result as an ordered list; the wireframe follows this order.

```
Screen: Booking detail   Job: "check details and get there on time"
Must:   date & time · shop name · address + Directions · status
Should: service + price · stylist · cancel policy line
Could:  booking ID · receipt · share
Primary action: Directions (Reschedule / Cancel in "…")
```

## 4. The deliverable ladder

| Deliverable | Shows | Branches? | Shows UI? | Use when |
|---|---|---|---|---|
| **Task flow** | One linear path all users take for one task | No | No | Clarifying the minimum steps of a single task (sign up, pay) |
| **User flow** | Paths a given user type takes, with decisions, errors, entry points | Yes | No | Mapping a feature with conditions, roles, failures; finding the key routes |
| **Wireframe** | Layout, content priority and controls of one screen, without visual styling | — | Yes (low/mid fidelity) | Agreeing structure before visuals |
| **Wireflow** | Wireframes connected by arrows, with triggers and decision points | Yes | Yes | Interactions where content or layout changes across a few screens or states (checkout, onboarding, multi-step forms) |
| **Prototype / hi-fi** | Final visuals and interactions | — | Full | Testing with users, hand-off |

Pick the lightest one that answers the open question. Small features: task flow → wireframes. Complex features: user flow → wireflow for the risky part only.

## 5. Notation

Use one consistent notation. Mermaid flowcharts render in many tools and stay editable as text:

| Element | Mermaid | Meaning |
|---|---|---|
| Start / end | `([Start])` | Entry point or done state |
| Screen | `[Screen name]` | A screen or page |
| User action | edge label `-->|taps Pay|` | What the user does |
| System action | `[[System: charge card]]` | Background step |
| Decision | `{Logged in?}` | Branch with labeled exits |
| Error / alternative path | `-.->` dotted edge | Non-happy path |

### Task flow template (linear)
```mermaid
flowchart LR
  A([Cart]) --> B[Delivery address] --> C[Payment] --> D[[System: charge]] --> E[Confirmation] --> F([Done])
```

### User flow template (with decisions and errors)
```mermaid
flowchart TD
  S([Tap "Request return"]) --> L{Within return window?}
  L -- No --> X[Explain policy + contact support] --> Z([End])
  L -- Yes --> R[Choose items + reason] --> P[Add photos]
  P --> M{Pickup or drop-off?}
  M -- Pickup --> T[Choose time slot]
  M -- Drop-off --> Q[Show QR + nearest points]
  T --> C[Review + submit]
  Q --> C
  C --> V[[System: create request]]
  V -. upload fails .-> E[Keep draft, retry banner] -.-> C
  V --> D[Status: Waiting for approval] --> Z2([Done])
```

Every user flow lists: entry points, the user type, each decision with all exits labeled, error and offline paths, and the done state.

## 6. Wireframes

Fidelity:
- **Low**: boxes, real headings, placeholder blocks; minutes per screen; for exploring options.
- **Mid** (default for hand-off of structure): real content and copy, real component types (list, tab bar, sheet), correct order from §3, grayscale only.
- **High**: is the visual design; use the platform skill and tokens instead.

Rules for mid-fidelity wireframes:
- Grayscale, one font, no brand colors, no images beyond labeled placeholders, so feedback stays on structure.
- Real content at real lengths, including the longest name and the Thai string where relevant; never lorem ipsum.
- Draw at the real frame: 390×844 for phones, the web breakpoints from `web` (draw at least the narrowest and widest).
- One visually primary action per screen region; platform-correct components (tab bar vs navigation bar, sheet vs dialog).
- Numbered annotations beside the frame for behavior: "① opens camera directly", "② disabled until a photo exists? No: always enabled, shows error".
- Include the key states as extra frames: empty, loading, error, offline for screens that need them.

## 7. Wireflows

1. Pick the flow segment where screens change state (don't wireflow the whole app).
2. Lay mid-fidelity frames left to right in the order users reach them; one frame per **state**, not just per screen (e.g., "Payment – card error").
3. Draw arrows from the **control** that triggers the move, labeled with the action ("taps Pay").
4. Mark decision points as diamonds or labeled split arrows; route error and alternative paths visibly (dotted).
5. Annotate system behavior on the arrows or frames ("validates on blur", "sends OTP, 60 s resend").
6. Mark entry and exit points.

## 8. Producing them in this environment

- Text first: sitemap tree, content priority lists, Mermaid task/user flows inside the reply or a doc.
- Wireframes and wireflows: if a visual canvas (design or whiteboard artifact) is available, draw frames there in grayscale with numbered notes; otherwise grayscale HTML frames side by side, or ASCII for quick checks.
- Keep the same screen names in sitemap, flows, wireframes and the final design, so reviewers can trace each screen.

## 9. Checklist

- [ ] Sitemap shows top-level destinations per role and depth of frequent tasks
- [ ] Each key screen has a content priority list and one named primary action
- [ ] Task flow has no branches; user flow labels every decision exit and has error/offline paths
- [ ] Wireframes are grayscale, real content, real frame sizes, platform-correct components, annotated, with key states
- [ ] Wireflow shows one frame per state, arrows from triggering controls, entry/exit and error paths
- [ ] Screen names identical across all deliverables
