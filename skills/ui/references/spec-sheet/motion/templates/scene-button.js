// spec-sheet motion: the button sheet (examples/button-sheet.html) drawing itself.
// Adapted from dimensional-drawing's scene-dialog.js by Enes Ozturk (MIT). render(t) is a pure function of time.
const { seg, lerp, eo, eio, clamp01 } = kit;
const DW_NS = 'http://www.w3.org/2000/svg';
const DW_CAM = [
  { t: 0, cx: 950, cy: 298, z: 4.4 }, { t: 2.3, cx: 958, cy: 302, z: 4.2 },
  { t: 4.2, cx: 1040, cy: 300, z: 1.9 }, { t: 5.3, cx: 1042, cy: 302, z: 1.87 },
  { t: 7.2, cx: 300, cy: 470, z: 1.9 }, { t: 7.8, cx: 302, cy: 472, z: 1.87 },
  { t: 9.2, cx: 950, cy: 530, z: 0.998 }, { t: 13, cx: 950, cy: 530, z: 0.988 }];
kit.scene('drawing', {
  init(kit) {
    kit.css('.dw-svg .dt{font-size:11px;fill:var(--main);paint-order:stroke;stroke:var(--ground);stroke-width:4px;stroke-linejoin:round}' +
      '.dw-svg .dts{font-size:9.5px;fill:color-mix(in srgb,var(--second) 75%,var(--ground));letter-spacing:.06em;paint-order:stroke;stroke:var(--ground);stroke-width:3px}' +
      '.dw-svg .sl{font-size:9px;fill:color-mix(in srgb,var(--second) 75%,var(--ground));letter-spacing:.08em}' +
      '.dw-svg .nt{font-size:11.5px;fill:var(--main);letter-spacing:.06em}.dw-svg .nth{font-size:13px;font-weight:700;fill:var(--main);letter-spacing:.06em}' +
      '.dw-svg .vt{font-size:12px;fill:var(--main);letter-spacing:.1em}.dw-svg .nbt{font-size:9.5px;fill:var(--main)}' +
      '.dw-svg .th{font-size:10.5px;fill:var(--main);letter-spacing:.05em}.dw-svg .tc{font-size:10.5px;fill:var(--main);text-transform:none}');
    const root = kit.h('<div class="ground"><div class="dw-cam"></div></div>');
    kit.stage.append(root);
    const camEl = root.querySelector('.dw-cam');
    this.cam = camEl.style;
    const svg = document.createElementNS(DW_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1900 1060'); svg.setAttribute('width', '1900'); svg.setAttribute('height', '1060'); svg.setAttribute('class', 'dw-svg');
    camEl.appendChild(svg);
    const REG = this.reg = []; let sv = svg, CUR = { a: 0, s: 0, d: .6, i: 0 }, noreg = 0;
    const at = (a, s, d) => { CUR = { a: a, s: s || 0, d: d || .6, i: 0 }; };
    const kind = (e, t) => { if (t === 'text') return 'f'; const c = ' ' + (e.getAttribute('class') || '') + ' ';
      if (/ (slot|ph|cl|env|hs|dis) /.test(c) || (e.getAttribute('fill') || '').indexOf('url') === 0) return 'f'; return 'd'; };
    function mk(t, a, p) { const e = document.createElementNS(DW_NS, t); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); (p || sv).appendChild(e);
      if (!noreg && t !== 'g') { const s = CUR.a + CUR.i * CUR.s; CUR.i++; const k = kind(e, t); if (k === 'd') e.setAttribute('pathLength', '1'); e.style.opacity = 0; REG.push({ e: e, a: s, b: s + CUR.d, k: k, last: -1 }); }
      return e; }
    function tx(x, y, s, c, a, p) { const t = mk('text', Object.assign({ x: x, y: y, class: c || 'dt' }, a || {}), p); t.textContent = s; return t; }
    noreg = 1; const d = mk('defs', {}); const m = mk('marker', { id: 'dwar', viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse' }, d);
    mk('path', { d: 'M0,1.7 L10,5 L0,8.3 z', class: 'arrow' }, m);
    const pt = mk('pattern', { id: 'dwhat', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, d); mk('line', { x1: 0, y1: 0, x2: 0, y2: 5, class: 'hl' }, pt); noreg = 0;
    const A = 'url(#dwar)', HAT = 'url(#dwhat)';
    function dimH(x1, x2, y, e1, e2, l, o) { o = o || {}; [[x1, e1], [x2, e2]].forEach(([x, e]) => { if (e == null) return; const s = Math.sign(y - e) || 1; mk('line', { x1: x, y1: e + s * 3, x2: x, y2: y + s * 5, class: 'ext' }); });
      if (x2 - x1 >= 28) mk('line', { x1: x1, y1: y, x2: x2, y2: y, class: 'dl', 'marker-start': A, 'marker-end': A }); else { mk('line', { x1: x1 - 13, y1: y, x2: x1, y2: y, class: 'dl', 'marker-end': A }); mk('line', { x1: x2 + 13, y1: y, x2: x2, y2: y, class: 'dl', 'marker-end': A }); }
      tx((x1 + x2) / 2 + (o.dx || 0), (o.below ? y + 13 : y - 4) + (o.dy || 0), l, o.c || 'dt', { 'text-anchor': 'middle' }); }
    function dimV(y1, y2, x, e1, e2, l, o) { o = o || {}; [[y1, e1], [y2, e2]].forEach(([y, e]) => { if (e == null) return; const s = Math.sign(x - e) || 1; mk('line', { x1: e + s * 3, y1: y, x2: x + s * 5, y2: y, class: 'ext' }); });
      if (y2 - y1 >= 28) mk('line', { x1: x, y1: y1, x2: x, y2: y2, class: 'dl', 'marker-start': A, 'marker-end': A }); else { mk('line', { x1: x, y1: y1 - 13, x2: x, y2: y1, class: 'dl', 'marker-end': A }); mk('line', { x1: x, y1: y2 + 13, x2: x, y2: y2, class: 'dl', 'marker-end': A }); }
      const c = (y1 + y2) / 2; if (o.side) { const r = o.side === 'r'; tx(r ? x + 6 : x - 6, c + 4, l, o.c || 'dt', { 'text-anchor': r ? 'start' : 'end' }); } else tx(x - 5, c, l, o.c || 'dt', { 'text-anchor': 'middle', transform: 'rotate(-90 ' + (x - 5) + ' ' + c + ')' }); }
    function callout(px, py, ex, ey, l, dir, c) { const s = dir || (ex >= px ? 1 : -1); mk('circle', { cx: px, cy: py, r: 1.8, class: 'dot' }); mk('polyline', { points: px + ',' + py + ' ' + ex + ',' + ey + ' ' + (ex + s * 10) + ',' + ey, class: 'lead' }); tx(ex + s * 14, ey + 4, l, c || 'dt', { 'text-anchor': s > 0 ? 'start' : 'end' }); }
    function rad(cx, cy, r, c, l, L) { const sx = c.indexOf('l') > -1 ? -1 : 1, sy = c.indexOf('t') > -1 ? -1 : 1; const ox = cx - sx * r, oy = cy - sy * r; callout(ox + sx * r * Math.SQRT1_2, oy + sy * r * Math.SQRT1_2, ox + sx * r * Math.SQRT1_2 + sx * L, oy + sy * r * Math.SQRT1_2 + sy * L, l, sx); }
    function nb(x, y, n) { mk('rect', { x: x - 6, y: y - 6, width: 12, height: 12, class: 'nb' }); tx(x, y + 3.5, String(n), 'nbt', { 'text-anchor': 'middle' }); }
    function rr(x, y, w, h, r, c, p) { return mk('rect', { x: x, y: y, width: w, height: h, rx: r, class: c }, p); }
    // bg: the slot's background; the label sits on a plate in that color, lifted above later lines (centerlines)
    function slotLabel(x, y, w, h, l, al, p, bg) { const a = { 'text-anchor': al === 'l' ? 'start' : 'middle' }; if (!bg) { tx(al === 'l' ? x + 6 : x + w / 2, y + h / 2 + 3.2, l, 'sl', a, p); return; }
      const s = p || sv, g = mk('g', {}, p), pl = mk('rect', { style: 'fill:' + bg + ';stroke:none' }, g), t = tx(al === 'l' ? x + 6 : x + w / 2, y + h / 2 + 3.2, l, 'sl', a, g), b = t.getBBox();
      [['x', b.x - 3], ['y', b.y - 1], ['width', b.width + 6], ['height', b.height + 2]].forEach(([k2, v]) => pl.setAttribute(k2, v)); queueMicrotask(() => s.appendChild(g)); }
    function title(x, y, t, s) { tx(x, y, t, 'vt', { 'text-anchor': 'middle' }); if (s) tx(x, y + 14, s, 'dts', { 'text-anchor': 'middle' }); }
    function xbox(x, y, w, h, p) { mk('rect', { x: x, y: y, width: w, height: h, class: 'thin' }, p); mk('path', { d: 'M' + x + ',' + y + ' l' + w + ',' + h + ' M' + (x + w) + ',' + y + ' l' + (-w) + ',' + h, class: 'thin' }, p); }
    function detailRef(cx, cy, r, lbl, lx, ly) { mk('circle', { cx: cx, cy: cy, r: r, class: 'ph' }); const a = Math.atan2(ly - cy, lx - cx); mk('line', { x1: cx + r * Math.cos(a), y1: cy + r * Math.sin(a), x2: lx, y2: ly, class: 'lead' }); tx(lx + (lx < cx ? -4 : 4), ly + 4, lbl, 'dts', { 'text-anchor': lx < cx ? 'end' : 'start' }); }
    function table(x, y, ttl, rows) { const ws = [40, 88, 96], rh = 17; tx(x, y - 8, ttl, 'vt'); [['Code', 'Variable', 'Value']].concat(rows).forEach((r, i) => { let c2 = x; r.forEach((c, j) => { mk('rect', { x: c2, y: y + i * rh, width: ws[j], height: rh, class: 'thin' }); tx(c2 + (j ? ws[j] / 2 : 6), y + i * rh + 12, c, i ? 'tc' : 'th', { 'text-anchor': j ? 'middle' : 'start' }); c2 += ws[j]; }); }); return y + (rows.length + 1) * rh + 36; }
    function notes(list) { tx(50, 58, 'Notes:', 'nth'); tx(112, 58, '(unless otherwise specified)', 'nt'); list.forEach(([n, t], i) => { const y = 88 + i * 24; nb(56, y - 4, n); tx(72, y, t, 'nt'); }); }
    kit.css('.dw-svg .objf{fill:color-mix(in srgb,var(--second) 5%,var(--ground));stroke:var(--main);stroke-width:calc(1.6px * var(--u));stroke-linejoin:round}' +
      '.dw-svg .objh{fill:color-mix(in srgb,var(--second) 10%,var(--ground));stroke:var(--main);stroke-width:1.6px}' +
      '.dw-svg .objp{fill:color-mix(in srgb,var(--second) 17%,var(--ground));stroke:var(--main);stroke-width:1.6px}' +
      '.dw-svg .dis{fill:none;stroke:var(--accent);stroke-width:1.2px;stroke-dasharray:5 3}.dw-svg .ring{fill:none;stroke:var(--main);stroke-width:3px}' +
      '.dw-svg .band{fill:none;stroke:color-mix(in srgb,var(--second) 17%,var(--ground))}.dw-svg .spin{fill:none;stroke:var(--main);stroke-width:2px;stroke-linecap:round}');
    const BW = 142, BH = 40, FILL = 'color-mix(in srgb,var(--second) 5%,var(--ground))';
    /* ---------- plan view 3:1 (camera opens on the icon / label junction) ---------- */
    const k = 3, PX = 860, PY = 280, X = v => PX + v * k, Y = v => PY + v * k;
    at(-0.95, 0, 2.4); { const x0 = X(0), y0 = Y(0), w = BW * k, h = BH * k, q = 10 * k; mk('path', { d: 'M' + x0 + ',' + (y0 + h * .55) + ' V' + (y0 + q) + ' A' + q + ',' + q + ' 0 0 1 ' + (x0 + q) + ',' + y0 + ' H' + (x0 + w - q) + ' A' + q + ',' + q + ' 0 0 1 ' + (x0 + w) + ',' + (y0 + q) + ' V' + (y0 + h - q) + ' A' + q + ',' + q + ' 0 0 1 ' + (x0 + w - q) + ',' + (y0 + h) + ' H' + (x0 + q) + ' A' + q + ',' + q + ' 0 0 1 ' + x0 + ',' + (y0 + h - q) + ' Z', class: 'objf' }); }
    at(-0.6, 0, 1.0); rr(X(16), Y(12), 16 * k, 16 * k, 0, 'hug');
    at(-0.05, .12, .55); xbox(X(16), Y(12), 16 * k, 16 * k);
    at(0.6, .25, .5); rr(X(38), Y(10), 88 * k, 20 * k, 2, 'slot'); slotLabel(X(38), Y(10), 88 * k, 20 * k, 'Label slot · hug', null, null, FILL);
    const ty = Y(-26);
    at(1.35, .07, .45); dimH(X(0), X(16), ty, Y(0), Y(12), 'S1'); dimH(X(16), X(32), ty, null, Y(12), 'I1'); dimH(X(32), X(38), ty, null, Y(10), 'S2');
    at(1.85, .1, .5); dimV(Y(0), Y(40), X(-24), X(0), X(0), 'H1');
    at(2.45, .08, .5); rr(X(0), Y(-2), BW * k, 44 * k, 0, 'ph');
    at(2.9, .07, .5); dimH(X(38), X(126), ty, null, Y(10), 'HUG', { c: 'dts' }); dimH(X(126), X(142), ty, null, Y(0), 'S1');
    at(3.2, .03, .4); dimH(X(0), X(142), Y(-50), Y(-30), Y(-30), 'W'); tx(X(71), Y(-62), 'W = HUG · min [TBD]', 'dts', { 'text-anchor': 'middle' });
    at(3.5, .05, .45); { const rx = X(166); dimV(Y(0), Y(10), rx, X(142), X(126), 'S3', { side: 'r' }); dimV(Y(10), Y(30), rx, null, X(126), 'LH', { side: 'r' }); dimV(Y(30), Y(40), rx, null, X(142), 'S3', { side: 'r' }); }
    at(3.7, .1, .6); mk('line', { x1: X(-12), y1: Y(20), x2: X(154), y2: Y(20), class: 'cl' }); mk('line', { x1: X(24), y1: Y(-8), x2: X(24), y2: Y(48), class: 'cl' });
    at(4.0, .05, .45); dimV(Y(-2), Y(42), X(-48), X(0), X(0), 'T1');
    at(4.3, .05, .45); rad(X(0), Y(40), 10 * k, 'bl', 'R1', 22);
    at(4.5, .05, .4); nb(X(71) + 86, Y(-62) - 4, 1); nb(X(35), ty - 20, 7); nb(X(-48) - 24, Y(20), 2); nb(X(120), Y(15), 5);
    at(4.7, .06, .45); detailRef(X(3), Y(3), 15, 'DETAIL A', X(-20), Y(-12)); detailRef(X(100), Y(41), 14, 'DETAIL B', X(160), Y(56));
    at(4.9, .1, .5); title(X(71), Y(40) + 92, 'Plan view', 'Scale 3:1 · reference label');
    /* ---------- exploded view: hit area and focus ring stay below, container and slots lift off the plan ---------- */
    const sc = 1.5, TX = 240, TY = 470, gap = 42, ia = .94 * sc, ib = .17 * sc, ic = -.34 * sc, id = .47 * sc;
    const P = (x, y, z) => [TX + ia * x + ic * y, TY + ib * x + id * y - z];
    const uIso = 1 / Math.sqrt(ia * id - ib * ic);
    const G = z => { const g = mk('g', { transform: 'matrix(' + ia + ',' + ib + ',' + ic + ',' + id + ',' + TX + ',' + (TY - z) + ')' }); g.style.setProperty('--u', uIso); return g; };
    at(6.15, .12, .8); let g = G(0); const hb = rr(0, -2, BW, 44, 0, 'hs', g); hb.setAttribute('fill', HAT); hb.setAttribute('fill-opacity', '.35');
    g = G(gap); rr(-4, -4, BW + 8, BH + 8, 14, 'thin', g); rr(-2, -2, BW + 4, BH + 4, 12, 'thin', g);
    noreg = 1; const MG = this.morph = [];
    const mg = (z, a0) => { const g2 = mk('g', {}); g2.style.opacity = 0; MG.push({ g: g2, z: z, a: a0 }); return g2; };
    let q = mg(gap * 2, 5.4); rr(0, 0, BW, BH, 10, 'objf', q);
    q = mg(gap * 3, 5.55); rr(16, 12, 16, 16, 0, 'hug', q); rr(38, 10, 88, 20, 2, 'slot', q);
    noreg = 0; this.iso = [ia, ib, ic, id, TX, TY]; this.flat = [k, 0, 0, k, PX, PY];
    at(6.85, .04, .45); [[0, 0], [BW, 0], [BW, BH], [0, BH]].forEach(([x, y]) => { const p1 = P(x, y, 0), p2 = P(x, y, gap * 3); mk('line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], class: 'ph' }); });
    at(7.0, .07, .45); { const LX = 200;
      [[0, [0, 42], 'L0 · Hit area', 'T1 · touch layouts'], [gap, [-4, 44], 'L1 · Focus ring', 'focus-visible only'], [gap * 2, [0, 40], 'L2 · Container', 'R1 · fill by state'], [gap * 3, [16, 28], 'L3 · Slots', 'Icon I1 · label LH']].forEach(([z, [x, y], t, st]) => {
        const p1 = P(x, y, z); mk('circle', { cx: p1[0], cy: p1[1], r: 1.8, class: 'dot' }); mk('polyline', { points: p1[0] + ',' + p1[1] + ' ' + (LX + 10) + ',' + p1[1] + ' ' + LX + ',' + p1[1], class: 'lead' });
        tx(LX - 4, p1[1] - 2, t, 'vt', { 'text-anchor': 'end' }); tx(LX - 4, p1[1] + 11, st, 'dts', { 'text-anchor': 'end' }); }); }
    at(7.5, .1, .5); title(330, TY + 110, 'Exploded view', 'Axonometric · z gaps not to scale');
    /* ---------- the rest of the sheet, drawn after the pull-back ---------- */
    at(7.7, 0, 1.6); rr(20, 20, 1860, 1020, 16, 'border');
    at(8.55, .045, .4); notes([[1, 'Label slot hugs. W = 2·S1 + I1 + S2 + label. Min width [TBD].'], [2, 'Hit area T1 on touch layouts: (T1 − H1) ÷ 2 above and below. Not in source [CHECK].'], [3, 'Loading keeps W: spinner replaces the icon, label slot stays.'], [4, 'Focus ring outside the container, offset F2, concentric: R5 = R1 + F2.'], [5, 'Thai label: LH 20 = 1.43·FS. Render a stacked-mark sample in H1 [CHECK TH].'], [6, 'At 200 % text, H1 and W grow with the label. Nothing clips.'], [7, '* = off the 4/8 spacing scale. Recorded as found, fix in a polish pass.']]);
    tx(50, 88 + 7 * 24, 'Ring contrast FC is a requirement; color is out of scope.', 'nt');
    at(8.8, .006, .25); { let yy = table(1606, 86, 'Spacing', [['S1', 'space-4', '16'], ['S2', 'icon-gap', '6 *'], ['S3', 'pad-y', '(H1−LH)÷2 = 10']]); tx(1606, yy - 26, '* off the 4/8 scale · note 7', 'dts');
      yy = table(1606, yy, 'Size', [['H1', 'button-h', '40'], ['LH', 'label-lh', '20'], ['FS', 'label-size', '14'], ['I1', 'icon-size', '16'], ['T1', 'touch-min', '44 PT · 48 DP'], ['T2', 'web-min', '24'], ['W', 'button-w', 'HUG · MIN [TBD]']]);
      yy = table(1606, yy, 'Radius', [['R1', 'radius-m', '10'], ['R4', 'radius-full', 'h ÷ 2'], ['R5', 'ring-r', 'R1+F2 = 12']]);
      table(1606, yy, 'Focus', [['F1', 'ring-w', '2'], ['F2', 'ring-offset', '2'], ['FC', 'ring-contrast', '≥ 3:1']]); }
    { const K = 4, AX = 170, AY = 640, AXf = u => AX + u * K, AYf = v => AY + v * K, C = 10; at(9.0, .07, .5);
      const arc = r2 => 'M' + AXf(C - r2) + ',' + AYf(34) + ' L' + AXf(C - r2) + ',' + AYf(C) + ' A' + r2 * K + ' ' + r2 * K + ' 0 0 1 ' + AXf(C) + ',' + AYf(C - r2) + ' L' + AXf(34) + ',' + AYf(C - r2);
      mk('path', { d: arc(13), class: 'band', 'stroke-width': 2 * K }); mk('path', { d: arc(12), class: 'thin' }); mk('path', { d: arc(14), class: 'thin' }); mk('path', { d: arc(10), class: 'obj', fill: 'none' });
      const cx = AXf(C), cy = AYf(C); mk('path', { d: 'M' + (cx - 6) + ',' + cy + ' h12 M' + cx + ',' + (cy - 6) + ' v12', class: 'thin' });
      [[10, 'R1', 200], [12, 'R5', 250]].forEach(([r2, l, dg], i) => { const a = dg * Math.PI / 180, ex = cx + r2 * K * Math.cos(a), ey = cy + r2 * K * Math.sin(a); mk('line', { x1: cx, y1: cy, x2: ex, y2: ey, class: 'dl', 'marker-end': A });
        tx(i ? (cx + ex) / 2 + 7 : (cx + ex) / 2 - 4, i ? (cy + ey) / 2 + 4 : (cy + ey) / 2 + 14, l, 'dt', { 'text-anchor': i ? 'start' : 'end' }); });
      dimH(AXf(-4), AXf(-2), AYf(38), AYf(34), AYf(34), 'F1', { below: true, dx: -12 }); dimH(AXf(-2), AXf(0), AYf(38), null, AYf(34), 'F2', { below: true, dx: 12 });
      tx(AXf(14), AYf(22), 'R5 = R1 + F2', 'dt', { style: 'text-transform:none' }); nb(AXf(38), AYf(-4), 4); title(AXf(15), 830, 'Detail A · focus ring corner', 'Scale 4:1'); }
    { const K = 2, BX = 470, BY = 650, BXf = u => BX + u * K, BYf = v => BY + v * K; at(9.3, .06, .5);
      rr(BXf(0), BYf(-2), BW * K, 44 * K, 0, 'thin').setAttribute('fill', HAT); rr(BXf(0), BYf(0), BW * K, BH * K, 10 * K, 'objf'); rr(BXf(16), BYf(12), 16 * K, 16 * K, 0, 'hug'); rr(BXf(38), BYf(10), 88 * K, 20 * K, 2, 'slot');
      const rx = BXf(BW + 14); dimV(BYf(-2), BYf(0), rx, BXf(BW), BXf(BW), '(T1−H1)÷2', { side: 'r' }); dimV(BYf(0), BYf(40), rx, null, BXf(BW), 'H1', { side: 'r' }); dimV(BYf(40), BYf(42), rx, null, BXf(BW), '(T1−H1)÷2', { side: 'r' });
      dimV(BYf(-2), BYf(42), BXf(-12), BXf(0), BXf(0), 'T1', { side: 'l' }); nb(BXf(-12) - 32, BYf(20), 2);
      tx(BXf(71), BYf(42) + 18, 'Hatched = hit area beyond the drawn button', 'sl', { 'text-anchor': 'middle' }); title(BXf(71), 830, 'Detail B · hit area', 'Scale 2:1 · T1 = 44 pt (iOS), 48 dp (Android)'); }
    { at(9.6, .07, .5); [['R1', 'Container', 10], ['R4', 'Pill (h = H1)', 20], ['R5', 'Focus ring', 12]].forEach(([c, n, r2], i) => { const x0 = 960 + i * 90, y0 = 790, L = 30, q2 = 2, RP = (u, v) => [x0 + u * q2, y0 - v * q2];
        mk('path', { d: 'M' + RP(0, L) + ' L' + RP(0, r2) + ' A' + r2 * q2 + ' ' + r2 * q2 + ' 0 0 0 ' + RP(r2, 0) + ' L' + RP(L, 0), class: 'obj', fill: 'none' });
        const cc = RP(r2, r2), a = 225 * Math.PI / 180; mk('line', { x1: cc[0], y1: cc[1], x2: cc[0] + r2 * q2 * Math.cos(a), y2: cc[1] - r2 * q2 * Math.sin(a), class: 'dl', 'marker-end': A });
        tx(x0 + L * q2 / 2 + 4, y0 - L * q2 + 12, c, 'dt'); tx(x0, y0 + 16, n, 'dts'); });
      title(1080, 830, 'Radius details', 'Scale 2:1'); }
    /* ---------- state strip, drawn left to right ---------- */
    { const s = 1.5, y = 890, w = BW * s, step = 290, x0 = 110;
      [['rest', 'Rest'], ['hover', 'Hover · pointer only'], ['pressed', 'Pressed'], ['focus', 'Focus-visible'], ['disabled', 'Disabled'], ['loading', 'Loading']].forEach(([m, l], i) => {
        const x = x0 + i * step; at(9.9 + i * .14, .03, .4);
        if (m === 'focus') { const o = 3 * s; rr(x - o, y - o, w + 2 * o, BH * s + 2 * o, 13 * s, 'ring'); }
        rr(x, y, w, BH * s, 10 * s, { rest: 'objf', hover: 'objh', pressed: 'objp', focus: 'objf', disabled: 'dis', loading: 'objf' }[m]);
        if (m === 'loading') { const cx = x + 24 * s, cy = y + 20 * s, r2 = 6 * s; mk('circle', { cx: cx, cy: cy, r: r2, class: 'thin' }); mk('path', { d: 'M' + (cx + r2) + ',' + cy + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + cx + ',' + (cy + r2), class: 'spin' }); }
        else if (m === 'disabled') { rr(x + 16 * s, y + 12 * s, 16 * s, 16 * s, 0, 'dis'); }
        else { rr(x + 16 * s, y + 12 * s, 16 * s, 16 * s, 0, 'hug'); xbox(x + 16 * s, y + 12 * s, 16 * s, 16 * s); }
        rr(x + 38 * s, y + 10 * s, 88 * s, 20 * s, 2, m === 'disabled' ? 'dis' : 'slot');
        tx(x + w / 2, y + BH * s + 22, l, 'sl', { 'text-anchor': 'middle' }); });
      at(10.9, .05, .4); dimH(x0, x0 + w, y - 18, y, y, 'W'); dimH(x0 + 5 * step, x0 + 5 * step + w, y - 18, y, y, 'W');
      at(11.0, .05, .35); nb(x0 + 5 * step + w + 16, y - 22, 3); nb(x0 + 3 * step + w + 18, y - 10, 4);
      at(11.1, .1, .5); title(950, 1006, 'States', 'Scale 1.5:1 · W equal in every state'); }
  },
  render(t) {
    t = t / 0.85;
    let i = 0; while (i < DW_CAM.length - 2 && t > DW_CAM[i + 1].t) i++;
    const c0 = DW_CAM[i], c1 = DW_CAM[i + 1], p = eio(seg(t, c0.t, c1.t));
    const z = Math.exp(lerp(Math.log(c0.z), Math.log(c1.z), p)), cx = lerp(c0.cx, c1.cx, p), cy = lerp(c0.cy, c1.cy, p);
    this.cam.transform = 'translate(' + (960 - cx * z) + 'px,' + (540 - cy * z) + 'px) scale(' + z + ')';
    for (const it of this.reg) {
      let v = clamp01((t - it.a) / (it.b - it.a)); v = Math.round(v * 400) / 400;
      if (v === it.last) continue; it.last = v; const s = it.e.style;
      if (it.k === 'f') { s.opacity = eo(v); continue; }
      const e = eio(v); s.opacity = Math.min(1, v * 6);
      if (v >= 1) { s.strokeDasharray = ''; s.strokeDashoffset = ''; } else { s.strokeDasharray = '1 2'; s.strokeDashoffset = 1 - e; }
      s.fillOpacity = eo(seg(v, .55, 1));
    }
    const F = this.flat, I = this.iso;
    this.morph.forEach((m, j) => {
      const v = eio(seg(t, m.a, m.a + 1.5)), M = F.map((f, n) => lerp(f, I[n], v));
      M[5] -= m.z * v;
      m.g.style.opacity = eo(seg(t, m.a + 0.05, m.a + 0.5));
      const fo = eo(seg(t, m.a + 0.55, m.a + 1.25)); if (fo !== m.fo) { m.fo = fo; m.fills = m.fills || m.g.querySelectorAll('.obj,.objf,.well,.hug'); m.fills.forEach(e => { e.style.fillOpacity = fo; }); }
      m.g.setAttribute('transform', 'matrix(' + M.join(',') + ')');
      m.g.style.setProperty('--u', 1 / Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])));
    });
  },
});
