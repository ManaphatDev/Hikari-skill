# Drawing kit

Everything here is in sheet units on a `viewBox="0 0 1700 1060"` SVG. Copy the `<style>` block and the kit functions from `../examples/dialog-sheet.html` (or `../examples/button-sheet.html`) rather than retyping them.

## Helpers (inline JS)

`begin(svgId)` per sheet: clears the SVG, creates `<defs>` with a unique arrow marker and a 45° hatch pattern (ids get a counter so several sheets on one page don't clash), and draws the rounded sheet border at 20 px inset.

```js
dimH(x1,x2,y,ext1Y,ext2Y,label,{below,dx,dy,c})   // horizontal dim; span <28 → arrows outside
dimV(y1,y2,x,ext1X,ext2X,label,{side:'l'|'r'})    // vertical dim; no side → rotated label
callout(px,py,ex,ey,label,dir)                    // dot + leader + shoulder + text
rad(cornerX,cornerY,r,'tl'|'tr'|'bl'|'br',label,len)
nb(x,y,n)                                          // boxed note number
detailRef(cx,cy,r,label,lx,ly)                     // dashed circle + leader to "DETAIL C"
table(x,y,title,[[code,variable,value]…])          // column widths 40/88/96; returns the next y
notes([[n,text]…])                                 // n = 0 → un-numbered line
slotLabel(x,y,w,h,label,'l'?,bg?)                  // bg = slot background → label on a plate, lifted above later lines
title(x,y,title,subtitle) · rr(x,y,w,h,r,class)
```

Pass `null` for an extension that the previous dimension in a chain already drew.

## Line weights and classes

| Element | Class | Weight / pattern |
|---|---|---|
| Object outline | `obj` (`objf` filled) | 1.6 px |
| Dimension line | `dl` | 0.7 px, 7 px filled arrows |
| Extension line | `ext` | 0.55 px, 3 px gap from the feature, 5 px overshoot |
| Slot | `slot` | dashed 4 3 |
| HUG element | `hug` | light gray fill, 1 px |
| Inset surface | `well` | lighter gray fill |
| Phantom / region / hit area | `ph` | long dash 14 3 3 3 |
| Centerline | `cl` | dash-dot 16 3 2 3 |
| Envelope | `env` | dash-dot 10 3 2 3 |
| Keep-out / hit band | `fill="url(#hat…)"` on a class without `fill` | 45° hatch |

Text: dimension text 11 px with a white `paint-order: stroke` knockout (`dt`); small caps labels 9.5 px (`dts`); slot labels 9 px caps letter-spaced (`sl`); view titles 12 px caps letter-spaced with a 9.5 px subtitle `SCALE 0.9:1 · …` (`vt` + `dts`); table text 10.5 px (`th`, `tc`). Lettering: Arimo, falling back to Arial / Helvetica (Arimo is metric-compatible with Arial, so label widths hold).

Gray tokens used by the examples: ink `#111`, ink2 `#444`, ink3 `#7a7a7a`, fill `#f3f3f3`, fill2 `#e6e6e6`, pressed `#d6d6d6`, paper `#ececec`, sheet `#ffffff`. `scripts/sheetcheck.mjs` rejects any hex that is not a gray.

## Views

- **Plan scale**: pick a scale where most chain dimensions span ≥ ~28 px so their arrows sit inside; smaller spans (S2 = 6 at 3:1, S1 = 14 at 0.9:1) take arrows outside and a `dx` nudge.
- **Exploded projection**: `matrix(.94s, .17s, −.34s, .47s, tx, ty − z)`; layers about 40–46 units apart; phantom verticals from the bottom lifted layer to the top one at the four corners; labels and leaders on the left, title 12 px + subtitle 9.5 px.
- **Nested / concentric corner**: shared center, arcs for each edge, `R2 = R1 − B − S6` inward or `R5 = R1 + F2` outward; 4:1.
- **Radius details**: one quarter-arc per radius at 2–2.4:1 with a center cross and a radius leader at 225°.
- **State strip**: same scale for every state, W dimensioned on the first and the last to show it does not change.

## Pitfalls

- A CSS `fill` rule on a class overrides a `fill="url(#hat)"` attribute: hatched shapes need a class without `fill`.
- Inside transformed groups (exploded view) use `vector-effect: non-scaling-stroke`, and set CSS-variable fills via `style`, not attributes.
- Stagger labels in tight chains with `dx` / `dy`.
- Centerlines through a slot: pass the slot's background to `slotLabel(…, bg)` (`var(--sheet)`, `var(--fill)`, `var(--fill2)`). The label gets a plate in that color and is moved to the top of the sheet after drawing, so the centerline breaks cleanly around it. Leaders and extension lines should go around labels, not through them (short ticks instead of full-height lines inside a control).
- `getBBox()` ignores transforms, so rotated labels look like overlaps; `sheetcheck.mjs` uses screen boxes instead.
- Table values are 96 px wide: a formula longer than ~15 characters runs into the border (`2·B+S3+LH+S4 = 38` fits, with spaces it does not). Drop the spaces or define an intermediate code.
- Notes text is long: keep plan-view left dimensions clear of the notes column (x ≲ 650 until y ≈ 260).
