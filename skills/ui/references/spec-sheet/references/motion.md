# Motion: the sheet drawing itself

Turn a finished spec-sheet sheet into an ~10 s film: lines draw in like a pen while a camera moves over the paper. Same rules as the drawing: monochrome, slots not content, variable codes, unbranded. This is a presentation film, not product UI motion, so it is expressive motion under core §7 (no duration rule); still no flashing and no bounce.

Start from a template in `../motion/templates/` + `base.css` (11 s, 1920×1080). Adapt it; do not start blank.

| Template | Use for | Notes |
|---|---|---|
| `scene-dialog.js` | containers, cards, dialogs, sheets (layers + insets) | upstream reference, 60 fps |
| `scene-button.js` | controls: button, chip, input, toggle (3:1 plan, hit area + focus ring layers, state strip) | rendered 30 fps in tests; the state strip draws left to right at 9.9–11.1 s |

## Where it runs

| Environment | Use |
|---|---|
| Claude with a **Motion** artifact type | Section "Claude Motion" below. Primary, tuned target. |
| Anything else | `../motion/headless/`: Playwright draws each frame, ffmpeg encodes. See its README. |

The scene file is the same in both. It needs only a tiny `kit` (`seg, lerp, eo, ei, eio, clamp01, stage, h, css, scene`) and must be a **pure function of time**: `render(t)` sets every property from `t` alone, never from the previous frame, so any frame can be rendered directly.

## Choreography (reference timing, seconds)

Scene time is scaled with `t = t / 0.85` (about 15 % faster on screen). Change that one factor to retime the whole film.

1. **0 – 2.3 · Close-up on the header.** Camera ~4.4× on the plan's most characteristic corner. The outline draws from the corner, then the first slots and their dims. Tiny drift (z 4.4 → 4.2).
2. **2.3 – 4.2 · Pull back to the plan.** Log-zoom to ~1.7× while the rest of the plan draws: slots, centerlines, dimension chains, radius callouts, note numbers, detail circles, view title.
3. **4.2 – 7.2 · Layers lift.** Camera eases to the exploded view. Copies of the plan layers morph from the flat plan matrix to the axonometric matrix and rise to their z. **Strokes first, fills after** (fills fade in from `a+0.55` to `a+1.25`), otherwise a white fill flashes over the lines. Static bottom layers draw in under them; leaders and labels follow.
4. **7.2 – 9.2 · Pull back to the full sheet.** Zoom to 1.0. Border, notes, tables and detail views each draw in a 0.3–0.5 s burst.
5. **9.2 – end · Hold.** Very slow push (z 0.998 → 0.988).

Keep films 8–15 s. For a button sheet, open on the focus-ring corner or the icon/label junction, and let the state strip draw left to right in the last pull-back.

## How the template works

- **One SVG, one camera.** The sheet is drawn once in `init` at `viewBox 0 0 1900 1060` (wider than 1700 so the last frame fills 16:9). A wrapper `.dw-cam` gets `translate(960 − cx·z, 540 − cy·z) scale(z)` from camera keys `DW_CAM = [{t, cx, cy, z}]`, eased in-out with **log zoom** (`exp(lerp(log z0, log z1, p))`).
- **Registration.** `at(start, stagger, dur)` before drawing a group: every element made by `mk()` after it gets a window `[start + i·stagger, … + dur]`. Order: outline → structure → slots → dims → labels.
- **Two kinds of element.** `d` (drawn): solid strokes with `pathLength=1`, `strokeDasharray: 1 2`, offset 1 → 0, fill fading in over the last 45 %. `f` (faded): text, dashed slots, centerlines, envelopes, hatches (dashed lines can't use the dash trick).
- **Morph groups.** `mg(z, start)` lerps the group matrix from `flat = [k,0,0,k,PX,PY]` to `iso = [.94s,.17s,−.34s,.47s,TX,TY]` and subtracts `z·v` from ty; `--u = 1/√|det M|` keeps stroke widths constant while it scales.
- **Performance.** Values quantized to 1/400 and skipped when unchanged; morph-group fills queried once.

## Adapting to a new component

1. Copy the sheet geometry (plan origin `PX, PY`, scale `k`, the `r()/dimH()/dimV()/rad()/nb()/detailRef()/table()/notes()` calls) into `init`, keeping the template's helpers.
2. Rewrite the `at()` timeline: open on the most characteristic corner, draw the rest of the plan while pulling back.
3. List the exploded layers: static bottom ones with `G(z)`, lifting ones with `mg(z, start)`, 0.1 s apart.
4. Retarget `DW_CAM`: close-up → plan center → exploded center → sheet center (`950, 530`, z ≈ 1).
5. Check stills at the key beats (0, 1.2, 2.4, 3.3, 4.6, 5, 5.9, 6.6, 8, 10, 11 s): nothing pops instead of drawing, no fill flash, no label outside the frame mid-move, a calm first second.
6. Render.

Style: one thing leads at a time; dims after the geometry they measure, labels after their leaders. Ease-in-out for camera and strokes, ease-out for fades. White background, ink `#111`, grays only. No music or voice unless asked.

## Claude Motion

1. Create an artifact from the **Motion** type (list the artifact types, or quickstart). Follow the instructions the type returns; they win over this file if they differ.
2. Write the store documents with the artifact data tool (pin writes with the version once a document exists):

| collection | doc_id | data |
|---|---|---|
| `film` | `meta` | `{ "title": "<Component> Drawing Motion", "v": 1 }` |
| `film` | `script` | `{ "code": "window.CUT = kit.scenes();" }` |
| `modules` | `scenes.json` | `{ "kind": "json", "text": "<JSON below as a string>" }` |
| `modules` | `base.css` | `{ "kind": "css", "text": "<motion/templates/base.css>" }` (keep the type's own base rules, append the `.dw-*` rules) |
| `modules` | `scene-drawing.js` | `{ "kind": "js", "text": "<your adapted scene>" }` |

```json
{
  "v": 1, "stage": "final",
  "look": "Technical drawing: the component's dimensional drawing draws itself line by line, camera pulls back, layers explode, full sheet completes. Black line on white.",
  "palettes": [["#FFFFFF", "#111111", "#111111", "#767676"]],
  "width": 1920, "height": 1080, "fps": 60, "background": "#FFFFFF",
  "fonts": { "sans": { "family": "Arimo", "or": "instrument-sans" } },
  "scenes": [{ "id": "drawing", "name": "The drawing", "dur": 11, "desc": "Header draws up close, pull back to plan, layers lift into the exploded view, out to the whole sheet." }]
}
```

The scene id must match `kit.scene('drawing', …)` and the module name `scene-<id>.js`. Open the artifact, scrub the timeline, export MP4 from the Motion UI. For small timing changes, replace text in `modules/scene-drawing.js` (the `t / 0.85` factor or a `DW_CAM` key); test frames first with the headless renderer's `--still <t>`.

## Headless

From this skill's base directory:

```bash
npm install --prefix motion/headless          # once: playwright + its chromium
node motion/headless/render.mjs --scene motion/templates/scene-dialog.js --css motion/templates/base.css --out dialog.mp4
node motion/headless/render.mjs --scene motion/templates/scene-button.js --css motion/templates/base.css --fps 30 --out button.mp4
node motion/headless/render.mjs --scene motion/templates/scene-button.js --css motion/templates/base.css --still 6.6 --out frame.png
```

Needs Node 18+ and ffmpeg. Other animation libraries (Remotion, Motion Canvas, GSAP, Lottie) are not tested; porting is possible because the scene is pure, but check their licenses first (Remotion needs a company license above 3 people).
