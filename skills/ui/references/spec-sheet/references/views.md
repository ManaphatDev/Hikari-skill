# Views by component type

Pick the views that apply; the plan view, exploded layers and variable tables are always on the sheet. Worked examples: `../examples/button-sheet.html`, `../examples/dialog-sheet.html`, `../examples/card-sheet.html`.

## Button / chip / input / toggle

- Plan at 3–4:1 so the icon, gap and padding chain is readable.
- **State strip** at one scale, W dimensioned on the first and last state to show it does not change: rest, hover · pointer only, pressed, focus-visible, disabled, loading. A state the source lacks is drawn as an empty dashed frame labeled `[TBD]`.
- **Focus-ring corner** detail at 4:1: container arc R1, ring edges at F2 and F2 + F1, shared center, `R5 = R1 + F2` (concentric outward).
- **Hit-area** detail: drawn height H1 inside a hatched band T1, `(T1 − H1) ÷ 2` above and below; T2 for web.
- Variants (size, style) share one plan; a small table lists what changes per variant (H1, S1, R1, fill).
- **Draw what the source has, not the template.** Found while measuring a real button (GOV.UK Frontend): R1 = 0 (no radius details, no concentric check; the table says `R1 = 0`); the focus state changes fill and border and has no outer ring (no ring layer or Detail A; F-codes record only the transparent forced-colors outline); an edge shadow that is part of the button (an `SH` layer, `S4 = S3 − SH ÷ 2`, so padding is not symmetric and `(H1 − LH) ÷ 2` does not apply); pressed that moves the control down by SH instead of changing its fill; a hit area that is a `::before` covering only the shadow (T3 = H1 + SH, below T1 → `[CHECK]`). Use `examples/button-sheet.html` for the structure, change the geometry to match.

## Card / list row

- Body-well insets (S6), well padding, stack gap, flex vs hug footer.
- Nested corner `R2 = R1 − B − S6`; shadow envelope E1–E3 when the card has elevation.
- List row: the whole row's touch target, leading/trailing slots, divider inset.

## Dialog / popover

- Viewport placement at 0.25:1: centered on both axes, full-bleed scrim, MH box, V1, envelope inside the viewport.
- Scrim as its own layer in the exploded view.
- Header controls (lead R4, close Z2 with centered icon `(Z2 − I1) ÷ 2`), field detail (label → S4 → input H5, pad S9, R3), footer actions (end-aligned, gap S7, per-button padding).
- Popover: anchor offset, arrow size and position, collision padding `[TBD]` if not in source.

## Bottom sheet / mobile screen (with mobile)

- Grabber Z#, top radius, detents (`[TBD]` if not in source).
- Bottom safe-area inset SA1 under the last action; top inset on full-height sheets.
- Keyboard-up layout as a second plan when the sheet has fields.
- Thumb-zone note for the primary action; units pt / dp.

## Navigation / page layout (with web)

- One plan per width that matters (320, 390, 768, 1280), same scale per sheet.
- Column grid, gutters, max content width, sticky regions, safe areas.
- Breakpoint table: width → columns, gutter, nav pattern.

## Physical products (only when explicitly asked)

The kit also draws physical objects, outside Hikari's main scope:
- Third-angle top / front / right views + section A–A with hatched cut solids.
- Positions (packed, deployed, parts removed) and a size strip to scale.
- Units mm; published specs only, sources listed, conflicting figures marked `CONFLICT`, everything else `[TBD]`; no logos or surface textures.
