#!/usr/bin/env node
// Hikari: measure a rendered page against published standards and print pass / fail with the measured value.
//
//   node uimeasure.mjs <page.html | URL> [--scope '[data-scenario]'] [--widths 320,1280]
//        [--states loading,empty,error --state-param __state] [--touch] [--axe] [--json] [--max-tab 40]
//
// Checks (each row cites its standard; nothing here is a matter of taste):
//   1.4.3   text contrast            ≥ 4.5:1, large text (≥ 24 px, or ≥ 18.66 px bold) ≥ 3:1
//   1.4.11  focus indicator contrast ≥ 3:1 against the background next to it (outline or box-shadow ring)
//   2.4.7   focus visible            a Tab-focused element shows an outline, ring, border or fill change
//   2.5.8   target size (minimum)    ≥ 24 × 24 CSS px, or the 24 px spacing exception; inline links exempt
//   HIG/M3  touch target (--touch)   ≥ 44 pt (Apple HIG) / 48 dp (Material 3): a platform guideline, not WCAG
//   1.4.10  reflow                   no horizontal page scroll at 320 CSS px (run with --widths 320,...)
//   1.4.4   resize text 200 %        no clipped or escaping text with html font-size 200 %; also counts text sized in px that does not grow
//   1.4.12  text spacing             no clipped or escaping text with line-height 1.5, letter .12em, word .16em, paragraph 2em
//   clip    text clipped             overflow hidden/clip hides text without ellipsis or line-clamp (truncation is reported, not failed)
//   escape  content escapes scope    a descendant extends past its --scope container by > 1 px
//   locale-th Thai body line-height  multi-line Thai text with line-height < 1.5 × font-size (Hikari locale-th, not WCAG)
//   pressed a control changes while pressed  Hikari micro-interaction floor, not WCAG. CSS :active first, then a real press
//                                      released outside the control (no click fires), so feedback drawn by script counts.
//                                      A missing hover style is listed, not failed.
//   axe     axe-core WCAG 2.x A/AA + 2.2 AA rules, when axe-core is installed (--axe)
//
// --scope labels every finding with the nearest [data-scenario] / [data-state] value, so a stress-test or state page
// reads per instance. --states loads <url>?<state-param>=<state> for each state (fresh load per state).
// Exit 1 when any standard fails; exit 2, with "NOT MEASURED", when the page cannot be loaded (never a silent pass). Needs Node 18+ and Playwright (same lookup as uiscan's sibling tools).

const TOOL_VERSION = '0.23.1'; // Hikari version
import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  else pos.push(argv[i]);
}
if (opt.version) { console.log(TOOL_VERSION); process.exit(0); }
if (!pos.length) { console.error('usage: node uimeasure.mjs <page.html | URL> [--scope sel] [--widths 320,1280] [--states a,b --state-param __state] [--touch] [--axe] [--json]'); process.exit(2); }

const bases = [import.meta.url, pathToFileURL(resolve(here, '../../spec-sheet/motion/headless/package.json')).href, pathToFileURL(process.cwd() + '/').href];
const need = name => { for (const b of bases) { try { return createRequire(b)(name); } catch { /* next */ } } return null; };
const pw = need('playwright');
if (!pw) { console.error('playwright not found: `npm i playwright` (or `npm install` in spec-sheet/motion/headless)'); process.exit(2); }
let axeSource = null;
if (opt.axe) {
  for (const b of bases) { try { axeSource = readFileSync(createRequire(b).resolve('axe-core/axe.min.js'), 'utf8'); break; } catch { /* next */ } }
}

const base = /^https?:|^file:/.test(pos[0]) ? pos[0] : pathToFileURL(resolve(pos[0])).href;
const widths = String(opt.widths || '1280').split(',').map(Number);
const states = opt.states ? String(opt.states).split(',') : [null];
const param = opt['state-param'] || '__state';
const SCOPE = opt.scope || null;
const MAXTAB = +(opt['max-tab'] || 40);
const SPACING = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';

// ---------- in-page measurement (serialized into the page) ----------
function inPage({ SCOPE, touch, mode }) {
  const parse = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (top, bot) => { const a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1]; };
  function bgOf(el) {
    const layers = [];
    let via = '';
    outer: for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      // pseudo-elements paint above the element's own background (component libraries draw surfaces there)
      for (const ps of e === el ? [] : ['::after', '::before']) {
        const pc = getComputedStyle(e, ps);
        if (pc.content === 'none' || pc.content === 'normal' || pc.position !== 'absolute') continue;
        const box = el.getBoundingClientRect(); // an underline or indicator bar is not the surface behind the text
        if (parseFloat(pc.width) < box.width * 0.9 || parseFloat(pc.height) < box.height * 0.9) continue;
        if (pc.backgroundImage && pc.backgroundImage !== 'none') return { unknown: 'background image or gradient on ' + tag(e) + ps };
        const c = parse(pc.backgroundColor); if (c && c[3] > 0) { layers.push(c); via = tag(e) + ps; if (c[3] >= 1) break outer; }
      }
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return { unknown: 'background image or gradient on ' + tag(e) };
      const c = parse(cs.backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let col = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) col = over(layers[i], col);
    return { col, via };
  }
  const tag = e => { let s = e.tagName.toLowerCase(); if (e.id) s += '#' + e.id; else if (e.classList.length) s += '.' + [...e.classList].slice(0, 2).join('.'); return s; };
  const label = e => { const s = e.closest('[data-scenario],[data-state]'); return s ? (s.getAttribute('data-scenario') || s.getAttribute('data-state')) : ''; };
  const visible = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0; };
  const roots = SCOPE ? [...document.querySelectorAll(SCOPE)] : [document.body];
  const inScope = e => roots.some(r => r.contains(e));
  const all = roots.flatMap(r => [r, ...r.querySelectorAll('*')]).filter(e => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(e.tagName));
  const ownText = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
  const out = [];
  const push = (sc, check, el, measured, threshold, pass, note) => out.push({ sc, check, where: el ? tag(el) : 'page', scenario: el ? label(el) : '', measured, threshold, pass, note: note || '' });

  if (mode === 'base') {
    // 1.4.3 text contrast
    for (const e of all) {
      const t = ownText(e); if (!t || !visible(e)) continue;
      if (e.closest('[disabled],[aria-disabled="true"]')) continue;
      const cs = getComputedStyle(e), fg = parse(cs.color); if (!fg) continue;
      const bg = bgOf(e);
      const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700, large = size >= 24 || (size >= 18.66 && bold);
      const need = large ? 3 : 4.5;
      if (bg.unknown) { push('1.4.3', 'text contrast', e, 'not measurable', '≥ ' + need + ':1', null, bg.unknown); continue; }
      const r = ratio(over(fg, bg.col), bg.col);
      push('1.4.3', 'text contrast', e, r.toFixed(2) + ':1', '≥ ' + need + ':1' + (large ? ' (large)' : ''), r >= need - 0.005, '"' + t.slice(0, 32) + '"' + (bg.via ? ' · surface from ' + bg.via : ''));
    }
    // 2.5.8 target size + touch guideline
    const sel = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=switch],[role=tab],[tabindex]:not([tabindex="-1"])';
    const targets = all.filter(e => e.matches(sel) && visible(e) && !e.closest('[disabled]'));
    const rects = targets.map(e => e.getBoundingClientRect());
    targets.forEach((e, i) => {
      const r0 = rects[i], cs = getComputedStyle(e);
      // a checkbox or radio is activated through its label too: measure the label box as the hit area
      const lab = e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type) && e.labels && e.labels[0] ? e.labels[0] : null;
      const r = lab ? lab.getBoundingClientRect() : r0;
      const inline = e.tagName === 'A' && cs.display === 'inline' && e.parentElement && /\S/.test(ownText(e.parentElement));
      const w = Math.round(r.width * 10) / 10, h = Math.round(r.height * 10) / 10;
      if (inline) { push('2.5.8', 'target size', e, w + '×' + h, '≥ 24×24', true, 'inline link in text: exempt'); return; }
      let pass = w >= 24 && h >= 24, note = '';
      if (!pass) {
        const cx = r0.x + r0.width / 2, cy = r0.y + r0.height / 2;
        const spaced = rects.every((q, j) => j === i || Math.hypot(q.x + q.width / 2 - cx, q.y + q.height / 2 - cy) >= 24);
        if (spaced) { pass = true; note = 'passes by the 24 px spacing exception'; }
      }
      if (lab) note = (note ? note + '; ' : '') + 'hit area is the label';
      push('2.5.8', 'target size', e, w + '×' + h, '≥ 24×24', pass, note);
      if (touch) push('HIG/M3', 'touch target', e, w + '×' + h, '≥ 44×44 pt (iOS) / 48×48 dp (Android)', w >= 44 && h >= 44, [lab ? 'hit area is the label' : '', h >= 44 && h < 48 ? 'meets iOS 44, below Android 48' : ''].filter(Boolean).join('; '));
    });
    // locale-th body line-height
    for (const e of all) {
      const t = ownText(e); if (!/[฀-๿]/.test(t) || !visible(e)) continue;
      const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize);
      const lh = cs.lineHeight === 'normal' ? fs * 1.2 : parseFloat(cs.lineHeight);
      if (e.getBoundingClientRect().height < lh * 1.9) continue; // one line: labels may sit tighter
      push('locale-th', 'Thai body line-height', e, (lh / fs).toFixed(2) + '×', '≥ 1.5× font-size', lh / fs >= 1.495, 'ui-craft rule, not WCAG');
    }
  }

  // text clipping + escaping scope (every mode: base, text-200, spacing)
  for (const e of all) {
    if (!visible(e)) continue;
    const cs = getComputedStyle(e);
    const hidesX = /hidden|clip/.test(cs.overflowX), hidesY = /hidden|clip/.test(cs.overflowY);
    if ((hidesX || hidesY) && e.textContent.trim()) {
      const cx = hidesX && e.scrollWidth > e.clientWidth + 1, cy = hidesY && e.scrollHeight > e.clientHeight + 1;
      if (cx || cy) {
        const trunc = cs.textOverflow === 'ellipsis' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none');
        push(mode === 'base' ? 'clip' : mode, trunc ? 'text truncated' : 'text clipped', e,
          (cx ? `width ${e.scrollWidth}>${e.clientWidth}` : '') + (cx && cy ? ', ' : '') + (cy ? `height ${e.scrollHeight}>${e.clientHeight}` : ''),
          'content fits, or truncation with a way to read it', trunc ? true : false, trunc ? 'truncated: give the full text a route (tooltip, expand, detail page)' : '"' + e.textContent.trim().slice(0, 32) + '"');
      }
    }
  }
  if (SCOPE) roots.forEach(root => {
    const R = root.getBoundingClientRect(), rcs = getComputedStyle(root);
    if (/hidden|clip|auto|scroll/.test(rcs.overflowX)) return;
    let worst = null, d = 0;
    root.querySelectorAll('*').forEach(e => { if (!visible(e)) return; const r = e.getBoundingClientRect(); const x = Math.max(r.right - R.right, R.left - r.left); if (x > d + 1) { d = x; worst = e; } });
    if (worst) push(mode === 'base' ? 'escape' : mode, 'content escapes its container', worst, '+' + Math.round(d) + ' px', '0 px', false, 'scope ' + (label(root) || tag(root)));
  });
  return out;
}

// ---------- runner ----------
const browser = await pw.chromium.launch();
const rows = [];
const urlFor = s => { if (!s) return base; const u = new URL(base); u.searchParams.set(param, s); return u.href; };
async function load(width, url, css) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const origin = base.startsWith('file:') ? 'file:' : new URL(base).origin;
  await page.route('**/*', async r => {
    const u = r.request().url();
    if (u.startsWith('file:') || u.startsWith(origin) || u.startsWith('data:')) return r.continue();
    try { await r.fulfill({ response: await r.fetch({ timeout: 6000 }) }); } catch { await r.abort().catch(() => {}); }
  });
  let resp = null, err = null;
  try { resp = await page.goto(url, { waitUntil: 'load', timeout: 20000 }); } catch (e) { err = e; }
  const failedLoad = err && !/Timeout/i.test(String(err)) ? String(err).split('\n')[0]
    : resp && resp.status() >= 400 ? 'HTTP ' + resp.status()
    : await page.evaluate(() => !document.body || document.body.querySelectorAll('*').length === 0).catch(() => true) ? 'the page rendered nothing' : null;
  if (failedLoad) {
    console.error(`NOT MEASURED ${url}: ${failedLoad}. Nothing was checked; this is not a pass. Open the page in a browser that can reach it, or measure a saved copy.`);
    await browser.close(); process.exit(2);
  }
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); // live sites redirect or hydrate after load
  if (css) await retry(page, () => page.addStyleTag({ content: css }));
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await page.waitForTimeout(150);
  return page;
}
// a live page may navigate (redirect, consent, hydration) while we read it: wait and try once more
async function retry(page, fn) {
  try { return await fn(); } catch (e) {
    if (!/context was destroyed|navigation|Target closed|detached/i.test(String(e))) throw e;
    await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    return fn();
  }
}
// Hikari floor: does a control visibly answer a press? (micro-interactions.md §3)
async function pressedFeedback(page, touch) {
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' }); // read end values, not mid-way
  const list = await page.evaluate(({ SCOPE, MAX }) => {
    const sel = 'button,summary,[role=button],[role=tab],[role=switch],[role=menuitem],[role=checkbox],input[type=button],input[type=submit],input[type=reset],input[type=checkbox],input[type=radio],a[href]';
    const roots = SCOPE ? [...document.querySelectorAll(SCOPE)] : [document.body];
    const out = [];
    for (const e of document.querySelectorAll(sel)) {
      if (out.length >= MAX) break;
      if (!roots.some(r => r.contains(e))) continue;
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || !r.height || r.bottom <= 0 || r.right <= 0 || cs.visibility === 'hidden' || +cs.opacity === 0 || cs.pointerEvents === 'none') continue;
      if (e.closest('[disabled],[aria-disabled="true"],[inert]')) continue;
      // pressing the already-current item may rightly change nothing; a link inside a sentence is text, not a control
      if (e.matches('[aria-selected="true"],[aria-current]:not([aria-current="false"]),input[type=radio]:checked')) continue;
      if (e.tagName === 'A' && cs.display === 'inline') continue;
      e.setAttribute('data-uc-fb', out.length);
      const native = (e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type) && cs.appearance !== 'none')
        || (cs.borderTopStyle === 'outset' && cs.backgroundColor === 'rgb(239, 239, 239)'); // unstyled button: the browser paints its own press
      const s = e.closest('[data-scenario],[data-state]');
      out.push({ native, where: e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''), scenario: s ? (s.getAttribute('data-scenario') || s.getAttribute('data-state')) : '' });
    }
    return out;
  }, { SCOPE, MAX: MAXTAB });
  await page.evaluate(() => {
    const P = ['color', 'background-color', 'background-image', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'border-top-width', 'border-bottom-width', 'outline-style', 'outline-color', 'outline-width', 'box-shadow', 'transform', 'scale', 'translate', 'rotate', 'opacity', 'filter', 'text-decoration-line', 'font-weight', 'top', 'left', 'width', 'height', 'clip-path', 'visibility'];
    window.__ucSnap = i => {
      const e = document.querySelector(`[data-uc-fb="${i}"]`); if (!e) return 'gone';
      const els = [e, ...[...e.querySelectorAll('*')].slice(0, 40), e.nextElementSibling, e.parentElement].filter(Boolean);
      return els.map(x => [null, '::before', '::after'].map(ps => { const c = getComputedStyle(x, ps); return P.map(p => c.getPropertyValue(p)).join(';'); }).join('/')).join('|') + '#' + e.querySelectorAll('*').length + e.className + e.textContent;
    };
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const snap = i => page.evaluate(i => window.__ucSnap(i), i);
  const res = [];
  for (let i = 0; i < list.length; i++) {
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-uc-fb="${i}"]` });
    const force = c => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: c });
    await page.mouse.move(0, 0);
    const rest = await snap(i);
    await force(['hover']); const hover = await snap(i);
    await force(['hover', 'active']); const active = await snap(i);
    await force([]);
    // with a mouse the control is already hovered, so the press must differ from hover; on touch it must differ from rest
    let how = active !== (touch ? rest : hover) ? ':active style' : '';
    if (!how && !list[i].native) { // a script may draw it: press for real, release away from the control so nothing is clicked
      const el = page.locator(`[data-uc-fb="${i}"]`);
      await el.scrollIntoViewIfNeeded({ timeout: 1000 }).catch(() => {});
      const b = await el.boundingBox().catch(() => null);
      if (b) {
        const vp = page.viewportSize();
        const away = b.x <= 2 && b.y <= 2 ? [vp.width - 1, vp.height - 1] : [1, 1];
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        const before = await snap(i);
        await page.mouse.down(); await page.waitForTimeout(120);
        if (await snap(i) !== before) how = 'changed by script';
        await page.mouse.move(...away); await page.mouse.up();
      }
    }
    res.push({ ...list[i], how, hovers: hover !== rest, sameAsHover: !how && active !== rest });
  }
  await cdp.detach();
  return res;
}
const tagRows = (list, width, state, mode) => list.forEach(r => rows.push({ width, state: state || '', ...r }));

for (const state of states) for (const width of widths) {
  const url = urlFor(state);
  let p = await load(width, url);
  tagRows(await retry(p, () => p.evaluate(inPage, { SCOPE, touch: !!opt.touch, mode: 'base' })), width, state);
  // 1.4.10 reflow at 320
  if (width <= 320) {
    const [sw, iw] = await retry(p, () => p.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]));
    rows.push({ width, state: state || '', sc: '1.4.10', check: 'reflow (no horizontal scroll)', where: 'page', scenario: '', measured: `scrollWidth ${sw} / viewport ${iw}`, threshold: '≤ viewport', pass: sw <= iw + 1, note: '' });
  }
  // 2.4.7 + 1.4.11 focus, by keyboard on this fresh page
  const focusRows = await (async () => {
    const res = [];
    for (let i = 0; i < 300 && res.length < MAXTAB; i++) {
      await p.keyboard.press('Tab');
      const r = await p.evaluate(({ SCOPE }) => {
        const e = document.activeElement; if (!e || e === document.body) return { end: true };
        if (SCOPE && ![...document.querySelectorAll(SCOPE)].some(s => s.contains(e))) return { skip: true };
        const cs = getComputedStyle(e);
        const clone = { o: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, ow: parseFloat(cs.outlineWidth), oc: cs.outlineColor, sh: cs.boxShadow, bc: cs.borderColor, bg: cs.backgroundColor };
        e.blur(); const b = getComputedStyle(e); const base = { sh: b.boxShadow, bc: b.borderColor, bg: b.backgroundColor }; e.focus({ focusVisible: true });
        const tag = e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '');
        const s = e.closest('[data-scenario],[data-state]');
        return { key: [...document.querySelectorAll('*')].indexOf(e), baseSh: base.sh, tag, scenario: s ? (s.getAttribute('data-scenario') || s.getAttribute('data-state')) : '', fv: e.matches(':focus-visible'), ...clone, changed: clone.sh !== base.sh || clone.bc !== base.bc || clone.bg !== base.bg };
      }, { SCOPE });
      if (r.end) break; if (r.skip) continue;
      if (res.some(x => x.key === r.key)) break; // wrapped around
      res.push(r);
    }
    return res;
  })();
  // a box-shadow ring that appears on focus: no offset, spread >= 1 px, not inset
  const ringOf = (sh, baseSh) => {
    if (!sh || sh === 'none' || sh === baseSh) return null;
    const parts = sh.split(/,(?![^(]*\))/).map(x => x.trim()).filter(x => !(baseSh || '').includes(x));
    for (const x of parts) {
      if (/inset/.test(x)) continue;
      const col = (x.match(/rgba?\([^)]+\)/) || [])[0]; const n = (x.replace(/rgba?\([^)]+\)/, '').match(/-?[\d.]+px/g) || []).map(parseFloat);
      if (col && n.length >= 4 && n[0] === 0 && n[1] === 0 && n[3] >= 1) return { col, w: n[3] };
    }
    return null;
  };
  for (const f of focusRows) {
    const shown = f.o || f.changed;
    const sring = !f.o ? ringOf(f.sh, f.baseSh) : null;
    rows.push({ width, state: state || '', sc: '2.4.7', check: 'focus visible (Tab)', where: f.tag, scenario: f.scenario, measured: f.o ? `outline ${f.ow}px` : f.changed ? 'ring / border / fill change' : 'no change', threshold: 'visible indicator', pass: shown, note: '' });
    if (f.o || sring) {
      const rr = await p.evaluate(({ oc, key }) => {
        const parse = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [q[0], q[1], q[2]]; };
        const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
        const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
        const e = document.querySelectorAll('*')[key]; if (!e) return null;
        const pa = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [q[0], q[1], q[2], q.length > 3 ? q[3] : 1]; };
        const ov = (t, u) => [0, 1, 2].map(i => t[i] * t[3] + u[i] * (1 - t[3])).concat(1);
        const layers = [];
        outer: for (let a = e.parentElement; a; a = a.parentElement) {
          for (const ps of ['::after', '::before']) { const pc = getComputedStyle(a, ps); if (pc.content === 'none' || pc.content === 'normal' || pc.position !== 'absolute') continue; const box = e.getBoundingClientRect(); if (parseFloat(pc.width) < box.width * 0.9 || parseFloat(pc.height) < box.height * 0.9) continue; const c = pa(pc.backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break outer; } }
          const c = pa(getComputedStyle(a).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
        }
        let bg = [255, 255, 255, 1]; for (let i = layers.length - 1; i >= 0; i--) bg = ov(layers[i], bg);
        const ring = ov(pa(oc) || [0, 0, 0, 1], bg);
        const x = lum(ring), y = lum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      }, { oc: f.o ? f.oc : sring.col, key: f.key });
      if (rr) rows.push({ width, state: state || '', sc: '1.4.11', check: 'focus ring contrast', where: f.tag, scenario: f.scenario, measured: rr.toFixed(2) + ':1', threshold: '≥ 3:1', pass: rr >= 2.995, note: (f.o ? 'outline' : `box-shadow ring ${sring.w}px`) + ' vs the background behind the element' });
    }
  }
  if (axeSource) {
    await p.addScriptTag({ content: axeSource });
    const res = await p.evaluate(async ({ SCOPE }) => {
      const ctx = SCOPE ? { include: [...document.querySelectorAll(SCOPE)] } : document;
      const r = await window.axe.run(ctx, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      return { inc: r.incomplete.reduce((n, i) => n + i.nodes.length, 0), v: r.violations.map(v => ({ id: v.id, impact: v.impact, tags: v.tags.filter(t => /^wcag\d/.test(t)).join(' '), n: v.nodes.length, help: v.help, target: v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ') })), passes: r.passes.length };
    }, { SCOPE });
    res.v.forEach(v => rows.push({ width, state: state || '', sc: 'axe:' + v.id, check: v.help, where: v.target, scenario: '', measured: v.n + ' node(s), ' + v.impact, threshold: v.tags, pass: false, note: '' }));
    if (res.inc) rows.push({ width, state: state || '', sc: 'axe', check: 'axe-core needs review', where: 'page', scenario: '', measured: res.inc + ' node(s) axe could not decide', threshold: '', pass: null, note: 'often backgrounds drawn by pseudo-elements; the 1.4.3 rows above measure those' });
    rows.push({ width, state: state || '', sc: 'axe', check: 'axe-core rules passed', where: 'page', scenario: '', measured: res.passes + ' rules', threshold: '', pass: true, note: 'axe-core ' + (await p.evaluate(() => window.axe.version)) });
  }
  await p.close();
  p = await load(width, url);
  for (const f of await retry(p, () => pressedFeedback(p, !!opt.touch))) {
    const unseen = !f.how && f.native;
    rows.push({ width, state: state || '', sc: 'pressed', check: 'pressed feedback', where: f.where, scenario: f.scenario, measured: f.how || (unseen ? 'browser default control' : 'no change'), threshold: 'visible change while pressed', pass: unseen ? null : !!f.how, note: unseen ? 'the browser draws its own press; not readable from styles' : f.how ? '' : f.sameAsHover ? 'ui-craft floor, not WCAG; pressed looks the same as hovered, so a mouse click shows nothing' : 'ui-craft floor, not WCAG' });
    if (!f.hovers && !f.native && !opt.touch) rows.push({ width, state: state || '', sc: 'hover', check: 'hover feedback', where: f.where, scenario: f.scenario, measured: 'no CSS change', threshold: 'listed only', pass: null, note: 'pointer users get no sign the control is live' });
  }
  await p.close();
  // 1.4.4 text 200 % and 1.4.12 text spacing: clipping / escaping only
  const sizes = pg => retry(pg, () => pg.evaluate(SCOPE => {
    const roots = SCOPE ? [...document.querySelectorAll(SCOPE)] : [document.body];
    // keyed by order among text elements in the body, so an injected <style> in <head> does not shift the keys
    return [...document.body.querySelectorAll('*')].filter(e => !['STYLE', 'SCRIPT'].includes(e.tagName) && roots.some(r => r.contains(e)) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getBoundingClientRect().width > 0)
      .map((e, i) => [i + ':' + e.tagName, parseFloat(getComputedStyle(e).fontSize)]);
  }, SCOPE));
  const baseP = await load(width, url); const before = new Map(await sizes(baseP)); await baseP.close();
  for (const [mode, css] of [['1.4.4', 'html{font-size:200%!important}'], ['1.4.12', SPACING]]) {
    p = await load(width, url, css);
    if (mode === '1.4.4') {
      const after = await sizes(p); const fixed = after.filter(([i, fs]) => before.has(i) && Math.abs(before.get(i) - fs) < 0.5).length;
      if (after.length) rows.push({ width, state: state || '', sc: '1.4.4', check: 'text that ignores the browser text size', where: 'page', scenario: '', measured: `${fixed} of ${after.length} text elements unchanged at 200 %`, threshold: 'rem / em sizes scale', pass: null, note: fixed ? 'px font sizes ignore the browser text-size setting; page zoom still works (covered by 1.4.10)' : '' });
    }
    tagRows((await retry(p, () => p.evaluate(inPage, { SCOPE, touch: false, mode }))).filter(r => !r.pass), width, state, mode);
    rows.push({ width, state: state || '', sc: mode, check: mode === '1.4.4' ? 'text at 200 % (clip / escape)' : 'text spacing (clip / escape)', where: 'page', scenario: '', measured: 'see failures above', threshold: 'nothing clipped or escaping', pass: true, note: '', summary: true });
    await p.close();
  }
}
await browser.close();
if (opt.axe && !axeSource) rows.push({ width: '', state: '', sc: 'axe', check: 'axe-core not installed', where: '', scenario: '', measured: 'skipped', threshold: '', pass: null, note: '`npm i -D axe-core` to add the full rule set' });

// summary rows for 1.4.4 / 1.4.12 should fail when their own failures exist
for (const r of rows) if (r.summary) {
  const fails = rows.filter(x => !x.summary && x.sc === r.sc && x.pass === false && x.width === r.width && x.state === r.state).length;
  r.pass = fails === 0; r.measured = fails ? fails + ' failure(s)' : 'none clipped or escaping';
}
const failed = rows.filter(r => r.pass === false && !r.summary);
if (opt.json) { console.log(JSON.stringify({ rows, failed: failed.length }, null, 1)); process.exit(failed.length ? 1 : 0); }

// human report: a summary per standard, then every failure
const key = r => r.sc.startsWith('axe:') ? 'axe' : r.sc;
const groups = new Map();
const NAMES = { pressed: 'pressed feedback (Hikari floor)', '1.4.4': 'text at 200 % (clip / escape)', '1.4.12': 'text spacing (clip / escape)', axe: 'axe-core WCAG A/AA rules', clip: 'text clipped / truncated', escape: 'content escapes its container' };
rows.filter(r => !r.summary || r.pass).forEach(r => { const k = key(r); const g = groups.get(k) || { sc: k, check: NAMES[k] || r.check, pass: 0, fail: 0, na: 0 }; r.pass === true ? g.pass++ : r.pass === false ? g.fail++ : g.na++; groups.set(k, g); });
console.log(`\nuimeasure ${pos[0]} · widths ${widths.join(', ')}${states[0] ? ' · states ' + states.join(', ') : ''}${SCOPE ? ' · scope ' + SCOPE : ''}\n`);
console.log('| Standard | Check | Pass | Fail | Not measurable |\n|---|---|---|---|---|');
for (const g of groups.values()) console.log(`| ${g.sc} | ${g.check} | ${g.pass} | ${g.fail} | ${g.na} |`);
if (failed.length) {
  // identical failures (same standard, element, value) are one row with a count and the places they occur
  const merged = new Map();
  failed.forEach(r => { const k = [r.sc, r.where, r.measured, r.threshold].join('|'); const m = merged.get(k) || { ...r, n: 0, at: new Set() }; m.n++; m.at.add([r.state, r.scenario].filter(Boolean).join(' / ') + (widths.length > 1 ? ' @' + r.width : '')); merged.set(k, m); });
  console.log('\n| Standard | Where | Measured | Threshold | × | State / scenario @ width | Note |\n|---|---|---|---|---|---|---|');
  [...merged.values()].forEach(r => { const at = [...r.at]; console.log(`| ${r.sc} | \`${r.where}\` | ${r.measured} | ${r.threshold} | ${r.n} | ${at.slice(0, 4).join(', ')}${at.length > 4 ? ` +${at.length - 4} more` : ''} | ${r.note} |`); });
}
const na = rows.filter(r => r.pass === null);
if (na.length) {
  const notes = new Map();
  na.forEach(r => { const k = [r.sc, r.check, r.measured, r.note].join('|'); const m = notes.get(k) || { ...r, n: 0 }; m.n++; notes.set(k, m); });
  console.log('\nNot a pass or a fail: check by eye, or act on the note\n\n| Standard | Check | Measured | × | Note |\n|---|---|---|---|---|');
  [...notes.values()].forEach(r => console.log(`| ${r.sc} | ${r.check} | ${r.measured} | ${r.n} | ${r.note} |`));
}
console.log(`\n${failed.length ? 'FAIL' : 'ok'} ${failed.length} failure(s)`);
process.exit(failed.length ? 1 : 0);
