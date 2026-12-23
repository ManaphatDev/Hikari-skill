# Hero visuals: replace filler with something true

For landing heroes, empty states, onboarding and marketing moments. Dashboards, settings and most app screens need no generated image: their rich moment is a chart drawn with care, real content (photos, avatars) or a well-set figure (§8 bans decoration on utility screens).

Adapted from unslop by Damir Sokolovsky (https://github.com/heydamir/unslop), CC BY 4.0; see the plugin's NOTICE.md.

## 1. Decide what it is

1. **Show the product first.** Build a preview in code of what the page already promises: one moment that proves the headline (one week with a booked slot, one diff with a comment), with plausible data. Showing what the copy claims is not inventing a feature.
2. **A scene, when an image tool is available.** One image from the product's world fills the hero edge to edge, subject on one side, calm empty space for the headline, product view rising from the bottom edge.
3. **Write the subject as one sentence** before generating anything, from the product's world and character (`visual-directions.md`). Shape only, do not reuse: a backup tool → a small lighthouse on a dark coast, beam into fog; a meditation app → one cup of tea steaming on a windowsill at first light. If it does not fit one sentence, it is not clear yet.
4. **Avoid the defaults** unless the product is literally about them: glossy blobs, orbs, nebulas, chrome liquid, floating cubes, neon circuits, holograms, brains, robots, rockets, crystals.

## 2. Styles that tend to work

Pick one for the character and keep it for the whole page: painted background art (calm sky, one subject, open sky for text); a cinematic photo of one object on a plain field; soft matte 3D of one small scene; a studio render of a real object from the product (card, phone, parcel) used inside the interface; one optical phenomenon on a dark field for technical products; a monochrome engraving only when the whole brand lives in print (type and paper palette to match).

Tends to fail: asking the model for film or paper grain (it bakes in a checker pattern; add texture in code); a print style on one image in an otherwise plain modern page (reads as a filter); several subjects or a collage; purple-blue glossy abstractions.

## 3. Objects for moments

- One object, studio lit, on a plain background in the exact page color, soft contact shadow, at the angle the layout needs ("tilted 20°, seen slightly from above").
- Cut it out if a background-removal tool exists, otherwise mask it into the page color. Background removal also eats dark areas near the background color (an off phone screen): ask for a contrasting flat screen color.
- Real UI on a generated device: generate it straight on, measure the screen rectangle, lay HTML over it, rotate both together, so text stays sharp and translatable.
- Everything inside one visual tells the same story: the invoice in the list is the invoice on the phone.

## 4. Generate it

- Look for an image tool among the connected tools (fal, Replicate, OpenAI images, Higgsfield, a design tool). Show the user the prompt, model and size and **ask before every paid run**. Run once, judge against the one sentence and the palette, change the prompt rather than rerolling.
- No tool: say so before the visuals step, offer to connect one, otherwise leave a correctly sized slot and put the prompt in the report, never on the page.
- Save results into the project's assets, not a temporary URL.

**Prompt recipe, in order:** subject (the sentence, physical) · setting (simple) · light and palette (name the page background color for the edges, light direction) · one style · composition (where the subject sits so text has room; 16:9 or wider for a full-hero scene, lower fifth calm under a product view) · exclusions (no text, letters, logos, UI, watermark) · format (slot aspect ratio at 2× display size).

## 5. Put it on the page

- WebP or AVIF at 2× display size, a real `alt` that says what is shown (empty `alt` only when purely decorative).
- Match the edges to the page: a mask such as `mask-image: radial-gradient(closest-side, #000 70%, transparent)` or an overlay in the page color. A hard rectangle on a different color is a tell.
- Motion is free to use (animation is exempt from the AI-tell catalog): give it a `prefers-reduced-motion` variant and a pause control when it loops over 5 s.
- Hero image: `fetchpriority="high"`, fixed width and height (no layout shift, LCP — web performance).
- Headline and Thai copy stay real text in the page, never baked into the image.
