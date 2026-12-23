#!/usr/bin/env node
// spec-sheet: measure one element in each interaction state, the way the skill's section 3 asks.
//
//   node measure-states.mjs <page.html | URL> --sel 'button.primary' [--widths 1000,375] [--zoom200]
//
// Every state runs on a fresh page load:
//   rest      as loaded
//   hover     CDP CSS.forcePseudoState hover          (a real mouse.down would also focus the element)
//   pressed   CDP forcePseudoState hover + active
//   focus     Tab until the element has focus (Tab starts from the top of a fresh page)
//   ::before / ::after   computed boxes of the pseudo-elements (hit-area extensions are not in the rect)
// plus the same read at each --widths value and at 200 % text with --zoom200.
// Output: one JSON object per state with the box and the computed properties a spec sheet needs.
// Needs Node 18+ and Playwright (same lookup as sheetcheck.mjs). Disabled state: add `disabled` to a copy of the element yourself.

import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  else pos.push(argv[i]);
}
if (!pos.length || !opt.sel) { console.error("usage: node measure-states.mjs <page.html | URL> --sel '<css selector>' [--widths 1000,375] [--zoom200]"); process.exit(2); }

let chromium;
for (const base of [import.meta.url, pathToFileURL(resolve(here, '../motion/headless/package.json')).href, pathToFileURL(process.cwd() + '/').href]) {
  try { ({ chromium } = createRequire(base)('playwright')); break; } catch { /* try next */ }
}
if (!chromium) { console.error('playwright not found: `npm i playwright` (or `npm install` in ../motion/headless)'); process.exit(2); }

const url = /^https?:|^file:/.test(pos[0]) ? pos[0] : pathToFileURL(resolve(pos[0])).href;
const widths = String(opt.widths || '1000').split(',').map(Number);
const KEYS = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderTopColor',
  'borderRadius', 'minWidth', 'minHeight', 'gap', 'fontSize', 'lineHeight', 'fontWeight', 'letterSpacing', 'color', 'backgroundColor', 'boxShadow', 'outlineStyle', 'outlineWidth',
  'outlineOffset', 'opacity', 'top', 'right', 'bottom', 'left', 'transform', 'marginBottom'];

const browser = await chromium.launch();
const SEL = opt.sel;
const read = (page, pseudo) => page.evaluate(([sel, pseudo, KEYS]) => {
  const e = document.querySelector(sel);
  if (!e) return { error: 'selector not found: ' + sel };
  const r = e.getBoundingClientRect(), c = getComputedStyle(e, pseudo || null), o = {};
  KEYS.forEach(k => { o[k] = c[k]; });
  if (pseudo) { o.content = c.content; if (c.content === 'none') return { none: true }; }
  else o.rect = { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
  return o;
}, [SEL, pseudo || null, KEYS]);

async function fresh(width, extra) {
  const page = await browser.newPage({ viewport: { width, height: 700 } });
  try { await page.goto(url, { waitUntil: 'load', timeout: 20000 }); } catch { /* keep what loaded */ }
  if (extra) await page.addStyleTag({ content: extra });
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  return page;
}
async function forced(page, classes) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: SEL });
  await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: classes });
}

const out = [];
for (const w of widths) {
  let p = await fresh(w);
  out.push({ state: 'rest', width: w, ...(await read(p)), before: await read(p, '::before'), after: await read(p, '::after') });
  await p.close();

  for (const [name, classes] of [['hover', ['hover']], ['pressed', ['hover', 'active']]]) {
    p = await fresh(w); await forced(p, classes);
    out.push({ state: name, width: w, ...(await read(p)), before: await read(p, '::before') });
    await p.close();
  }

  p = await fresh(w);
  let hit = false;
  for (let i = 0; i < 60 && !hit; i++) {
    await p.keyboard.press('Tab');
    hit = await p.evaluate(sel => document.activeElement === document.querySelector(sel), SEL);
  }
  out.push({ state: 'focus-visible (Tab)', width: w, reachedByTab: hit, matchesFocusVisible: hit ? await p.evaluate(sel => document.querySelector(sel).matches(':focus-visible'), SEL) : null, ...(await read(p)) });
  await p.close();
}
if (opt.zoom200) {
  const p = await fresh(widths[0], 'html{font-size:200% !important}');
  out.push({ state: 'rest · 200% text', width: widths[0], ...(await read(p)) });
  await p.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
