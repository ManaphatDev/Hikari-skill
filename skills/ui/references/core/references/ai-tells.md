# AI tells: sign → fix

The long form of core §8. Use it in an audit (one line per sign found, with where it lives) and in a polish pass (apply the fix). Each line pairs a sign with its fix. Project tokens and a real brand win over the fixes here; a sign is only a sign when nobody chose it.

**Animation is exempt.** Motion of any kind (animated backgrounds, text reveals, loops, parallax, hover scale, springs) is never an AI tell in this catalog. It is judged only by the standards in **Motion: standards only** below.

**The job decides for static effects.** Glows, gradients and decorative backgrounds are not wrong in themselves:

| Surface | Glows, gradients, decorative backgrounds |
|---|---|
| Landing page, launch, campaign, brand or portfolio site, onboarding, empty state, game | Fine when chosen for the brand and the story: one lead moment per screen, the rest calm |
| Daily-use product UI: dashboards, admin, forms, lists, settings, checkout | Avoid glows and decorative backgrounds; they compete with the task for hours a day |

On every surface text over them still needs readable contrast. In an audit, report them as signs only when they sit on a daily-use surface, repeat everywhere, or fail one of those checks; on a marketing surface, name them and judge the execution.

Adapted from unslop by Damir Sokolovsky (https://github.com/heydamir/unslop), CC BY 4.0; see the plugin's NOTICE.md. Lines marked *(Hikari)* are additions for mobile, accessibility and Thai.

## Surfaces and color

- Purple-to-blue or violet-to-pink gradients on backgrounds, cards, buttons or the active nav item → one neutral surface; the accent only where it means something
- Gradient text in headings, numbers or the logo → solid primary text color
- Colored glows (`shadow-[0_0_20px_rgba(139,92,246,.5)]`, `drop-shadow` on emoji, glowing pills) → remove; depth from surface steps and hairlines
- Radial color washes or blurred blobs behind content → remove
- Neon or high-contrast colored borders → hairline, text color at 6–10 % opacity
- Five near-identical tints of one hue for text → three text roles from one neutral ramp
- Everything highlighted, so nothing leads → one accent, used once or twice per screen
- Custom glass cards with a white inner highlight and a colored shadow → plain raised surface with a hairline. Platform material (iOS Liquid Glass bars and sheets) is not a sign *(Hikari)*
- Surfaces in apps tinted orange, blue or green → neutral surfaces; the product's color lives in the accent, charts and content

## Type

- Headings at 800–900 → size and color for hierarchy, weights 400–600
- Uppercase Latin labels with wide tracking (`NAVIGATION`, `PAID THIS MONTH`) → sentence case, normal tracking. Thai has no case; the Thai equivalent is shouting with bold + size on every label *(Hikari)*
- Many sizes and weights on one screen → a few sizes from the scale
- Mixed number formats (`$48,210` next to `$124,860.40`, `07`) → one format, `tabular-nums`
- Negative letter spacing on small text → zero or slightly positive; never any tracking on Thai *(Hikari)*
- Italic for emphasis → color or weight (Thai has no true italic) *(Hikari)*
- Thai line-height copied from Latin (1.2) so marks touch or clip → locale-th.md values *(Hikari)*

## Icons

- Emoji as nav icons, label decoration or status (🏠 📥 🚀 💰 ⚠️ 📈 🔥) → one line-icon set, or nothing
- Emoji inside pills and counts (`18 👤`) → plain number
- Icons in many sizes, strokes and colors → one size, one stroke, the color of their text role
- Icons nudged off the column → same icon box width in every row, fixed gap to the label
- A sparkle ✨ for anything AI → remove, or a plain icon only where it explains something

## Spacing

- Arbitrary values (`mt-[13px]`, `ml-[7px]`, `h-[31px]`) → steps from the 4/8 scale (§3); a 2 px nudge inside a small control or an odd value that exactly centers something may stay
- Rows in one list with different heights or gaps → one height, one gap
- Groups closer to their neighbours than to their own items → smaller gaps inside groups, bigger between
- Uneven padding in sibling cards → one padding
- Airy, oversized everything → real density: nav rows 32–36 on desktop, touch rows ≥ 44 pt / 48 dp

## Copy

- Greeting headlines (`Welcome back, Damir! 👋`, `สวัสดีคุณสมชาย! 👋`) → the page or period as the title (`October 2026`, `ตุลาคม 2569`)
- Exclamation marks and `!!` in interface text → plain statement
- Changes without a reference (`+12%!!`) → `+12% vs last month`, `+12% จากเดือนก่อน`
- Wordy placeholders (`Search anything...`) → `Search`, `ค้นหา`
- Hype words (supercharge, seamless, unlock, magic, revolutionize, AI-powered on everything; ปลดล็อก, ไร้รอยต่อ, ยกระดับ) → what the thing actually does
- Trailing periods on labels and buttons → none
- Fake-looking data (`$123,456`, `[X]`, `Lorem`) → plausible numbers and names
- Unverifiable claims (`Loved by 10,000+ teams`, `10x faster`, star rows without a source) → ask whether real; quiet and specific if yes, removed if not
- Machine-translated Thai (`คลิกที่นี่เพื่อเริ่มต้นใช้งาน`, polite particles ครับ/ค่ะ on buttons) → short verb-first Thai: `เริ่มใช้งาน` *(Hikari)*

## Components

- Glowing pills for counts, plans, shortcuts or status → quiet text (mono for meta) or a keycap
- `PRO`, `New ✨`, `Beta 🚀` badges everywhere → remove, or one quiet text badge where it is true
- Every element a full pill → radius by size, nested radius `inner = outer − padding`
- Charts with rainbow bars inside one series, glowing or pill-shaped bars, uppercase day labels → muted grid and labels, one highlight color (use the `dataviz` skill)
- Every chart in shades of the accent, so nothing leads → neutral steps, accent on the one thing that matters
- Decorative sparklines, tallies or mini bars on every stat card → the number, its label and its change; a trend line only where the trend is the point
- Equal cards side by side with the same chart → one main chart, compact stats, varied widths
- Logo as a gradient tile with a sparkle, or a glossy orb → product name in the main family plus a flat mark in one color

## Landing pages and heroes

- Pill badge above the headline (`✨ Introducing X 2.0`) → remove, or a quiet text link if it is real news
- A headline that fits any product (`Supercharge your workflow with AI`) → what this product does for whom, with its own nouns
- Generic floating blobs, orbs, grids and glowing lines behind the hero, unrelated to the product → plain background, a deliberate brand effect, a scene from the product's world, or a product view (`hero-visuals.md`)
- Everything stacked and centered (headline, text, buttons, picture) → asymmetric split, or text over a large product view; centered only for a short hero with no visual
- Three or more buttons, or chips and avatars under them → one primary, at most one secondary
- Feature cards with an emoji, a bold title and a vague line → fewer features, concrete copy, line icons or none

## Mobile *(Hikari)*

- A landing-page hero on an app's home screen → the user's content or next task first
- A desktop sidebar squeezed into a phone, or a hamburger as the app's primary nav → tab bar / navigation bar (mobile)
- Header button, FAB and sticky bottom button all competing → one primary action per screen
- Pills and chips below the touch minimum → 44 pt / 48 dp targets, visual size may stay smaller
- Bottom sheets for everything, including long forms → full screen or a pushed page

## Visuals

- Glossy 3D blobs, orbs, chrome liquid, a purple nebula as the hero → the product itself or one concrete metaphor for what it does
- Robots, glowing brains, circuit lines, holograms for anything AI → remove, or show what the AI actually produces
- Text, fake buttons or a fake logo baked into an image → real text in the page, a clean image
- An image with a hard edge on a page of a different color → background matched to the page, soft mask at the edges
- A visual on every section, or decoration on utility screens → one visual where it helps, usually only the hero

## Motion: standards only

Animation is exempt from this catalog. Missing feedback is not a tell but it is a finding (`micro-interactions.md`; `review` pass 10). Report motion as a fault only when it fails a standard:
- Moving, blinking or auto-updating content that starts by itself and lasts more than 5 s, with no way to pause, stop or hide it (WCAG 2.2.2, level A)
- Anything flashing more than 3 times per second (WCAG 2.3.1, level A)
- No `prefers-reduced-motion` variant for large or looping motion (WCAG 2.3.3 AAA; platform reduce-motion settings) *(Hikari)*
- Animating width, height, top or left, or `transition: all`, causing jank or layout shift (performance: `web` §8, CLS)

## Template look

Not slop, but what a cleaned-up screen falls back to when nobody decided anything. Check after a polish pass.

- Pure grey `#161616`, Inter, white text and the old brand color on one button, on a product whose world is warm or bright → a ramp tinted toward the product's world (`visual-directions.md`) and an accent from it
- **Swap test**: replace the product name with a competitor's; if the screen still fits, push the copy, the one rich moment and one signature detail harder
- A hero visual that is an empty box or a generic picture → a product preview in code or an image from the product's world
- Every product getting the same layout, type and palette → let the direction choose
