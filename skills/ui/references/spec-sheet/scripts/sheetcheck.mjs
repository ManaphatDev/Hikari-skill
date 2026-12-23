#!/usr/bin/env node
// Pre-publish check for spec-sheet drawing sheets (single-file HTML with inline SVG sheets).
//
//   node sheetcheck.mjs sheet.html [more.html …] [--shot out-dir] [--width 1800]
//
// Renders each file in Chromium (Playwright) and reports:
//   OVERLAP   two text labels on a sheet overlap (transform-aware, so rotated labels count correctly)
//   OUTSIDE   a label crosses the sheet border (20 px inset on the viewBox)
//   COLOR     a hex color in the file that is not a gray (drawings are monochrome)
//   CODE      a variable code drawn on the sheet (S1, R2, T1…) that no table defines
//   LINE      a line or rect edge runs through a label (knockout labels and lines hidden under opaque shapes are fine)
//   FORMULA   a table row 'expr = result' does not close with the other rows' values
//   ERROR     a script error on the page
// --shot writes <name>.png full-page screenshots there, to look at before publishing.
// Exit 1 when anything is reported. Needs Node 18+ and Playwright
// (`npm i playwright` here, or reuse ../motion/headless after `npm install`).

import { readFileSync, mkdirSync } from 'node:fs';
import { basename, resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const files = [], opt = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  else files.push(resolve(argv[i]));
}
if (!files.length) { console.error('usage: node sheetcheck.mjs sheet.html [--shot dir] [--width 1800]'); process.exit(2); }

let chromium;
for (const base of [import.meta.url, pathToFileURL(resolve(here, '../motion/headless/package.json')).href, pathToFileURL(process.cwd() + '/').href]) {
  try { ({ chromium } = createRequire(base)('playwright')); break; } catch { /* try next */ }
}
if (!chromium) { console.error('playwright not found: `npm i playwright` (or `npm install` in ../motion/headless)'); process.exit(2); }

// Words that look like codes but are drawing vocabulary, not variables.
const STOP = new Set(['PT', 'DP', 'PX', 'TH', 'OF', 'TO', 'MM', 'VH', 'VW']);
const CODE = /^(?:[A-Z]{1,2}\d{0,2})$/;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let total = 0;
for (const file of files) {
  const issues = [];
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    const h = m[1].length === 3 ? m[1].replace(/./g, c => c + c) : m[1];
    const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    if (Math.max(r, g, b) - Math.min(r, g, b) > 6) issues.push(`COLOR #${m[1]} is not a gray`);
  }
  const page = await browser.newPage({ viewport: { width: +(opt.width || 1800), height: 1000 } });
  page.on('pageerror', e => issues.push('ERROR ' + e.message));
  // The sheet is local; only web fonts come from the network. A slow or blocked font server must not
  // fail the check (a <link> stylesheet blocks the inline script), so network requests get a time limit
  // and are aborted after it; the sheet then renders with fallback fonts.
  let offline = false;
  await page.route(u => !u.href.startsWith('file:'), async route => {
    try { await route.fulfill({ response: await route.fetch({ timeout: +(opt.fontwait || 6000) }) }); }
    catch { offline = true; await route.abort().catch(() => {}); }
  });
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load', timeout: 30000 }).catch(e => issues.push('ERROR load: ' + e.message));
  await page.evaluate(() => document.fonts && document.fonts.ready);
  if (offline) console.log(`note ${basename(file)}: web fonts unavailable; checked with fallback fonts (Arial metrics)`);
  const found = await page.evaluate(({ codeSrc, stop }) => {
    const CODE = new RegExp(codeSrc), STOP = new Set(stop), out = [];
    document.querySelectorAll('svg[viewBox]').forEach((svg, si) => {
      const vb = svg.viewBox.baseVal, sr = svg.getBoundingClientRect(), k = vb.width / sr.width;
      const ts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => {
        const r = t.getBoundingClientRect();
        return { el: t, s: t.textContent.trim(), x: (r.left - sr.left) * k, y: (r.top - sr.top) * k, w: r.width * k, h: r.height * k };
      });
      const tag = `sheet ${si + 1}`;
      for (let i = 0; i < ts.length; i++) {
        const a = ts[i];
        if (a.x < 20 || a.y < 20 || a.x + a.w > vb.width - 20 || a.y + a.h > vb.height - 20) out.push(`OUTSIDE ${tag}: "${a.s}"`);
        for (let j = i + 1; j < ts.length; j++) {
          const c = ts[j];
          const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
          if (ox > 2 && oy > 3) out.push(`OVERLAP ${tag}: "${a.s}" × "${c.s}"`);
        }
      }
      // table codes = first-column cells of tables (class tc, anchored start); drawn codes = dimension labels (class dt)
      const defined = new Set(ts.filter(t => t.el.classList.contains('tc') && t.el.getAttribute('text-anchor') === 'start').map(t => t.s));
      const drawn = new Set();
      ts.filter(t => t.el.classList.contains('dt')).forEach(t => t.s.split(/[^A-Za-z0-9]+/).forEach(w => { if (CODE.test(w) && !STOP.has(w)) drawn.add(w); }));
      if (defined.size) [...drawn].filter(c => !defined.has(c)).forEach(c => out.push(`CODE ${tag}: ${c} is drawn but not in any table`));

      // LINE: a drawn line or rect edge running through the body of a label. Labels with a knockout
      // (paint-order: stroke, as dimension text has) are meant to sit on lines and are skipped.
      const inv = svg.getScreenCTM().inverse();
      const toSheet = (el, x, y) => { const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM()).matrixTransform(inv); return [p.x, p.y]; };
      const order = new Map([...svg.querySelectorAll('*')].map((e, i) => [e, i]));
      const segs = [], covers = [];
      svg.querySelectorAll('line, polyline, rect').forEach(el => {
        if (el.closest('defs, pattern, marker, mask, clipPath')) return;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
        const n = a => +el.getAttribute(a) || 0;
        // opaque rects (with or without an outline) hide whatever was drawn before them
        if (el.tagName === 'rect' && cs.fill !== 'none' && !cs.fill.startsWith('url') && +cs.fillOpacity >= 0.99 && +cs.opacity >= 0.99) {
          const c = [toSheet(el, n('x'), n('y')), toSheet(el, n('x') + n('width'), n('y') + n('height'))];
          covers.push({ i: order.get(el), x0: Math.min(c[0][0], c[1][0]), x1: Math.max(c[0][0], c[1][0]), y0: Math.min(c[0][1], c[1][1]), y1: Math.max(c[0][1], c[1][1]) });
        }
        if (cs.stroke === 'none') return;
        let pts = [];
        if (el.tagName === 'line') pts = [[n('x1'), n('y1')], [n('x2'), n('y2')]];
        else if (el.tagName === 'polyline') pts = (el.getAttribute('points') || '').trim().split(/\s+/).map(p => p.split(',').map(Number));
        else { const x = n('x'), y = n('y'), w = n('width'), h = n('height'), r = Math.min(n('rx'), w / 2, h / 2);
          [[[x + r, y], [x + w - r, y]], [[x + w, y + r], [x + w, y + h - r]], [[x + w - r, y + h], [x + r, y + h]], [[x, y + h - r], [x, y + r]]]
            .forEach(([p, q]) => segs.push([toSheet(el, ...p), toSheet(el, ...q), el])); return; }
        for (let i = 1; i < pts.length; i++) segs.push([toSheet(el, ...pts[i - 1]), toSheet(el, ...pts[i]), el]);
      });
      const hits = (b, [x1, y1], [x2, y2]) => { // Liang–Barsky: does the segment enter box b?
        let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
        for (const [p, q] of [[-dx, x1 - b.x0], [dx, b.x1 - x1], [-dy, y1 - b.y0], [dy, b.y1 - y1]]) {
          if (p === 0) { if (q < 0) return false; continue; }
          const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
        }
        return true;
      };
      ts.forEach(t => {
        const cs = getComputedStyle(t.el);
        if (cs.paintOrder.startsWith('stroke') && parseFloat(cs.strokeWidth) >= 2 && cs.stroke !== 'none') return;
        const b = { x0: t.x + 2, x1: t.x + t.w - 2, y0: t.y + t.h * 0.3, y1: t.y + t.h * 0.75 }; // glyph body, not the line box
        // an opaque shape drawn after a line and before the label hides the line under the label (e.g. note boxes)
        const ti = order.get(t.el);
        const cover = Math.max(-1, ...covers.filter(c => c.i < ti && c.x0 <= b.x0 && c.x1 >= b.x1 && c.y0 <= b.y0 && c.y1 >= b.y1).map(c => c.i));
        const by = new Set();
        segs.forEach(([p, q, el]) => { if (order.get(el) > cover && hits(b, p, q)) by.add(el.getAttribute('class') || el.tagName); });
        if (by.size) out.push(`LINE ${tag}: "${t.s}" is crossed by ${[...by].join(', ')}`);
      });

      // FORMULA: table rows "CODE | variable | expr = result" must close using the other rows' values.
      const cells = ts.filter(t => t.el.classList.contains('tc'));
      const rows = new Map();
      cells.filter(t => t.el.getAttribute('text-anchor') === 'start').forEach(c => {
        const same = cells.filter(o => o !== c && Math.abs(o.y - c.y) < 2 && o.x > c.x && o.x - c.x < 300).sort((a, b) => a.x - b.x);
        if (same.length) rows.set(c.s, same[same.length - 1].s);
      });
      const num = v => { const m = String(v).replace(/−/g, '-').replace(/[≈*\s]/g, '').match(/^(?:.*=)?(-?\d+(?:\.\d+)?)$/); return m ? +m[1] : null; };
      rows.forEach((val, code) => {
        if (!val.includes('=')) return;
        const [lhs, rhs] = [val.slice(0, val.lastIndexOf('=')), val.slice(val.lastIndexOf('=') + 1)];
        const want = num(rhs); if (want === null) return;
        let ok = true;
        const expr = lhs.replace(/[A-Z]{1,2}\d{0,2}/g, c => { const v = rows.has(c) ? num(rows.get(c)) : null; if (v === null) ok = false; return '(' + v + ')'; })
          .replace(/[·×]/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s/g, '');
        if (!ok || !/^[\d+\-*/().]+$/.test(expr)) return;
        const got = Function('return ' + expr)();
        if (Math.abs(got - want) > 0.01) out.push(`FORMULA ${tag}: ${code} = ${lhs.trim()} gives ${+got.toFixed(2)}, table says ${want}`);
      });
    });
    return out;
  }, { codeSrc: CODE.source, stop: [...STOP] });
  issues.push(...found);
  if (opt.shot) {
    mkdirSync(resolve(opt.shot), { recursive: true });
    await page.screenshot({ path: resolve(opt.shot, basename(file).replace(/\.html?$/, '') + '.png'), fullPage: true });
  }
  await page.close();
  console.log(`${issues.length ? 'FAIL' : 'ok  '} ${basename(file)}${issues.length ? '' : ' — no overlaps or crossed labels, inside the border, grays only, codes defined, formulas close'}`);
  issues.forEach(s => console.log('     ' + s));
  total += issues.length;
}
await browser.close();
process.exit(total ? 1 : 0);
