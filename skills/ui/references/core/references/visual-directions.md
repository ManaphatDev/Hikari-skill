# Visual directions: pick a look from the brand and the job, not from a trend list

Use this only when the project has no design system or brand guide. Choose one direction from the audience, the usage pattern and the brand's personality, then build it from tokens (`tokens.md`, `uicolor.py brand`). Never pick a "style" (glassmorphism, bento, neumorphism) first.

All fonts below are free on Google Fonts and include Thai and Latin glyphs (checked 2026-10-26 via Fontsource packages). Pair one family per product; add a second only for display headings.

## 1. Choose with three questions

Start from the industry when it is listed: `python3 ../scripts/industry.py "<business>"` returns the direction, brand words, fonts, a seed color and the industry's usual mistakes (217 entries in `industries.json`; starting points, not research). Overrule it when the three questions below say otherwise.

1. **Usage**: daily tool used for hours / occasional consumer app / one-off marketing page?
2. **Audience**: experts or general public; age range; device and connectivity.
3. **Brand personality**: pick two words the brand owner agrees on (e.g., "calm, trustworthy" or "bold, playful").

## 2. Directions

| Direction | Fits | Type (Thai + Latin) | Shape & density | Color use | Motion | Avoid |
|---|---|---|---|---|---|---|
| **Calm utility** | Daily tools, admin, fintech back office, field apps | IBM Plex Sans Thai, Noto Sans Thai; looped IBM Plex Sans Thai Looped for older users | Radius 6–10; compact rows; lists and tables over cards | Neutrals + one accent; status colors carry meaning | Minimal, 120–200 ms | Decorative illustrations, big heroes |
| **Friendly consumer** | Booking, delivery, health, education apps | Anuphan, Noto Sans Thai, Bai Jamjuree | Radius 12–16; comfortable spacing; photos where they help decide | Brand accent for actions; soft tints for selected states | Gentle springs on sheets and success | Emoji as icons, confetti everywhere |
| **Editorial / content** | News, docs, long reading, knowledge bases | Body: Sarabun, Noto Serif Thai or Trirong for long text; UI chrome: Noto Sans Thai | Narrow reading column; strong typographic hierarchy; few boxes | Near-monochrome; accent for links only | Almost none | Cards around every article, tiny body text |
| **Premium / restrained** | Luxury, real estate, high-end services | Display: Noto Serif Thai or Trirong; body: IBM Plex Sans Thai | Generous space on marketing pages only; app screens stay efficient | Dark or warm neutrals; one metallic or deep accent | Slow, subtle fades on marketing pages | Gold gradients, low-contrast gray text |
| **Bold / youthful** | Gaming, entertainment, youth brands, campaigns | Display: Kanit or Prompt; body: Noto Sans Thai or Anuphan | Bigger type contrast; chunky shapes allowed on marketing surfaces | High-saturation accent, still passing contrast for text | Expressive on marketing, calm inside the app | Bold styling on dense data screens |
| **Technical / precise** | Developer tools, analytics, IoT dashboards | Chakra Petch or IBM Plex Sans Thai; tabular numbers | Square-ish radius 2–6; dense grids; monospace for code/IDs | Dark theme first is fine; semantic colors strictly | Instant feedback, no decoration | Neon-on-black that fails contrast |

The Motion column sets how much things **move**. The feedback floor in `micro-interactions.md` §3 applies to every direction, "minimal" and "almost none" included.

## 3. Turn the direction into tokens

1. Run `uicolor.py brand "<brand color>"` and paste the accent roles over `tokens.css`.
2. Set the font stack (`--font-ui`) and radius values from the row above; keep spacing on the 4/8 scale.
3. Re-run `uicolor.py check`; fix any failing pair before designing screens.
4. Write the direction in one paragraph in the Overview of `DESIGN.md` (words, type, radius, density, accent rules) so later screens stay consistent.

## 4. Mixing surfaces

Marketing pages may be more expressive than the app; the app's working screens follow the calmer end of the same direction. Keep the same fonts and accent so both read as one brand.

## 5. Not a style menu

Trend styles can be borrowed as a detail only when they serve the content: glass for a floating control over media (see Liquid Glass rules in `mobile`), a bento grid for a marketing feature overview. Never as the default look of a product.
