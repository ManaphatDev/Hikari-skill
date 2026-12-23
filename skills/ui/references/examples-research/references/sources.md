# Sources: what to study, and for what

Catalog for `examples-research`. Use references for **structure and behavior** (steps, order, states, copy, density), never to copy a product's visual identity.

Checked 2026-10-26. Catalog sizes and prices change; verify on each site before quoting them to a user.

## 1. Real-product flows and screens (structure, behavior)

| Library | Platforms | Strongest for | Use it when |
|---|---|---|---|
| **Mobbin** (mobbin.com) | iOS, Android, web apps | Complete user flows from well-known apps, organized as journeys; search by screen, element, flow | Planning a product's start, funnel or feature: onboarding, checkout, empty states, dashboards, settings |
| **Refero** (refero.design) | Web, iOS | Web-first SaaS and B2B: dashboards, settings, tables, marketing pages; strong filters | Structuring a SaaS/admin feature or dashboard; finding a specific component pattern fast |
| **Page Flows** (pageflows.com) | Web, mobile | Recorded end-to-end flows; sign-up and marketing funnels in sequence | Landing → sign-up → activation; growth and conversion flows where order and timing matter |
| **Appshots** (appshots.design) | iOS, Android, web (per site filters) | Fast visual comparison across many apps; also offers flow recordings | Quick pattern comparison or visual inspiration when you need breadth, not depth |

Notes:
- Refero mostly returns individual screens; reconstruct the flow yourself or confirm order in Mobbin / Page Flows.
- Mobbin and Refero offer MCP servers on paid plans. If one is connected in the session, search through it; otherwise use the website or ask the user for screenshots.
- These sites are often unreachable from automated fetch. Don't scrape paywalled content; ask the user to share screens or links when needed.
- Official galleries also work and are free: Apple Design Resources / HIG examples, Material 3 component pages, design systems from GOV.UK, Shopify Polaris, Atlassian.

## 2. Visual and interaction inspiration (taste, motion, layout ideas)

| Source | What it is | Use it for | Watch out |
|---|---|---|---|
| **Godly** (godly.website) | Curated, mostly live marketing and portfolio sites, many with motion | Landing pages, typography and motion ideas for brand pieces | Built for impact, not daily-use tools |
| **Awwwards** (awwwards.com) | Juried showcase of award-winning sites, with scores | Expressive marketing and campaign sites; interaction ideas | Often heavy and experimental; check performance and accessibility before borrowing |
| **Dribbble** (dribbble.com) | Designers' shots: concepts, components, illustrations | Visual details: icon style, color moods, micro-interactions | Many shots are concepts never shipped: no real data, no states, often the exact "AI look" (gradients, glass, floating cards). Never use as evidence for product UX |
| **Behance** (behance.net) | Long-form project presentations | Full brand and UI explorations, including process | Presentation polish ≠ shipped product |
| **Framer Marketplace** (framer.com/marketplace) | Website templates, incl. portfolios | Section patterns and layout rhythm for marketing sites | Templates converge on the same look; adapt, don't clone |

Rule: inspiration sources inform **look and feel** of marketing and brand surfaces. For product screens and flows, Section 1 sources and the platform guidelines win.

## 3. Case studies and design writing (reasoning, process)

| Source | Use it for | Watch out |
|---|---|---|
| **UX Collective** (uxdesign.cc) and other Medium publications | How teams reasoned through a redesign, research methods, critiques | Quality varies; prefer posts with real data or shipped results |
| **Bestfolios** (bestfolios.com) | Examples of portfolios and case-study structure | Portfolio storytelling, not product guidance |
| **Behance** project pages, **Framer Marketplace** portfolio templates | Presenting your own case study or portfolio site | Same caveats as in Section 2 |

## 4. Design systems and guidelines (rules, components, specs)

| System | Platform / domain | Use it for |
|---|---|---|
| **Apple HIG** (developer.apple.com/design/human-interface-guidelines) | iOS, iPadOS, macOS, watchOS, visionOS | Platform conventions; required reading for any Apple app (see `mobile`) |
| **Material 3** (m3.material.io) | Android, also web | Components, layout, adaptive navigation (see `mobile`) |
| **Fluent 2** (fluent2.microsoft.design) | Windows, Microsoft 365, web | Productivity-app density, desktop patterns |
| **Shopify Polaris** (polaris-react.shopify.com) | Commerce admin (web) | Admin tables, filters, bulk actions, merchant-facing copy |
| **Ant Design** (ant.design) | Enterprise web apps | Dense data-heavy back-office UI, forms, tables |

Rule: when the project uses one of these systems, follow it over this plugin's generic defaults (`core` §1 step 0). When it doesn't, borrow patterns, not the visual skin, so the product doesn't look like a cloned template.

## Picking sources by task

| Task | Start with | Then |
|---|---|---|
| New mobile flow | Mobbin, Appshots | HIG / Material 3 |
| SaaS / admin feature | Refero, Mobbin | Polaris, Ant Design, Fluent 2 |
| Sign-up or growth funnel | Page Flows, Mobbin | `flows` recipes |
| Marketing / landing page | Godly, Awwwards, Framer Marketplace | `web` performance + a11y rules |
| Visual refresh of an app | Mobbin (same category), then Dribbble for details | `core` tokens + AI-tells check |
| Learning the reasoning | UX Collective case studies | Test with real users |

## 5. Copy-paste component libraries (building, not evidence)

These ship code to copy into the project, not examples of how real products solve a task. Licenses checked 2026-11-01 from each repository's LICENSE file or, where noted, the site.

| Library | What it is | License | Watch out |
|---|---|---|---|
| **shadcn/ui** (ui.shadcn.com) | Accessible components on Radix primitives + Tailwind, copied into the project via its CLI | MIT (LICENSE in shadcn-ui/ui) | The default look is everywhere; restyle with the project's tokens or it reads as a template |
| **Magic UI** (magicui.design) | Animated React components and effects for marketing pages | MIT (LICENSE in magicuidesign/magicui); separate paid templates | Animated parts are fine anywhere; check reduced motion and pause for long loops |
| **ReactVibe** (reactvibe.com) | 74 copy-paste React components, blocks, dashboard systems, backgrounds and text effects, many on Framer Motion | MIT per the site; items marked PRO look paid (no LICENSE file read) | Check which parts are PRO before pasting; same motion checks as Magic UI |

Rules for any of them, in `../GUIDE.md` §7: confirm the license and paid parts; rewrite to the project's tokens; match static effects to the surface (`../../core/references/ai-tells.md`); give long or large motion a pause control and a `prefers-reduced-motion` variant; measure with `uimeasure.mjs` once installed.

