// Runs every transition in examples/screen-transitions.html (normal and reduced motion) and checks the end states.
// Exit 0 = all ok, 1 = a check failed, 2 = Playwright not installed.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { console.error('playwright not installed'); process.exit(2); }
const file = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'ui', 'references', 'core', 'examples', 'screen-transitions.html')).href;
const kinds = ['slide','fade','zoom','shared','sheet','flip','circle','stack','axis','push','swipe','drawer'];
const expectMs = {slide:300,fade:300,zoom:400,shared:400,sheet:350,flip:400,circle:500,stack:450,axis:300,push:350,swipe:350,drawer:300,expand:250};
const rng = {slide:[250,400],fade:[150,300],zoom:[300,450],shared:[300,450],sheet:[250,400],flip:[300,450],circle:[400,500],stack:[400,500],axis:[250,400],push:[250,400],swipe:[250,400],drawer:[250,400],expand:[200,300]};
let b; try { b = await chromium.launch(); } catch (e) { console.error('browser not available: ' + e.message.split('\n')[0]); process.exit(2); }
let bad = 0; const out = [];
for (const reducedMode of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 }, reducedMotion: reducedMode ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  await page.goto(file);
  for (const k of kinds) {
    await page.check(`input[value="${k}"]`);
    try { await page.click('#A button[data-act] >> nth=0', {timeout:3000}); } catch(e) { const d = await page.evaluate(() => ({aVis:getComputedStyle(document.getElementById('A')).visibility,aInert:document.getElementById('A').inert,bVis:getComputedStyle(document.getElementById('B')).visibility,mode:document.getElementById('stage').dataset.mode,anims:document.getAnimations().length})); console.log('CLICK FAIL at', reducedMode, k, JSON.stringify(d)); process.exit(1); }
    const t = await page.evaluate(() => window.__t);
    await page.waitForTimeout((reducedMode ? 150 : expectMs[k]) + 250);
    const meter = await page.evaluate(() => window.__meter && window.__meter.frames);
    const s1 = await page.evaluate(() => ({ at: document.getElementById('B').inert, bVis: getComputedStyle(document.getElementById('B')).visibility, aInert: document.getElementById('A').inert, aVis: getComputedStyle(document.getElementById('A')).visibility, focus: document.activeElement.id, anims: document.getAnimations().length, ghost: document.querySelectorAll('.ghost').length }));
    await page.click('#back');
    await page.waitForTimeout((reducedMode ? 150 : expectMs[k]) + 250);
    const s2 = await page.evaluate(() => ({ bVis: getComputedStyle(document.getElementById('B')).visibility, bInert: document.getElementById('B').inert, aInert: document.getElementById('A').inert, aVis: getComputedStyle(document.getElementById('A')).visibility, focusIsOpener: document.activeElement.hasAttribute("data-act"), anims: document.getAnimations().length, mode: document.getElementById('stage').dataset.mode, ghost: document.querySelectorAll('.ghost').length, hv: document.getElementById('hero').style.visibility, tv: document.querySelector('#A .thumb').style.visibility }));
    const okOpen = s1.at === false && s1.bVis === 'visible' && s1.aInert === true && s1.focus === 'bh' && s1.anims === 0 && s1.ghost === 0;
    const okBack = s2.bVis === 'hidden' && s2.bInert && !s2.aInert && s2.aVis === 'visible' && s2.focusIsOpener && s2.anims === 0 && s2.mode === 'full' && s2.ghost === 0 && s2.hv === '' && s2.tv === '';
    const msOk = reducedMode ? (t.ms === 150 && t.kind === k) : (t.ms === expectMs[k] && t.ms >= rng[k][0] && t.ms <= rng[k][1]);
    const durOk = reducedMode ? t.durations.every(d => d === 150) : t.durations.every(d => d === t.ms);
    const ok = okOpen && okBack && msOk && durOk && meter > 3;
    if (!ok) bad++;
    out.push(`${reducedMode ? 'reduced' : 'normal '} ${k.padEnd(7)} ms=${t.ms} anims=${t.count} open=${okOpen} back=${okBack} ${ok ? 'OK' : 'FAIL ' + JSON.stringify({s1,s2})}`);
  }
  // the heading's count matches the number of patterns offered (13 = 12 screen moves + Expand)
  const nPills = await page.locator('#pills input').count(); const h1 = await page.textContent('#ttl');
  const hOk = h1.includes(String(nPills)) && nPills === kinds.length + 1;
  if (!hOk) bad++; out.push(`${reducedMode ? 'reduced' : 'normal '} heading count ${nPills} ${hOk ? 'OK' : 'FAIL ' + h1}`);

  // Expand: in-place disclosure, no new screen
  await page.check('input[value="expand"]');
  const btn0 = page.locator('#A button[data-act] >> nth=0'), more0 = page.locator('#more1');
  await btn0.click();
  const tE = await page.evaluate(() => window.__t);
  await page.waitForTimeout(reducedMode ? 40 : 90);
  const mid = await page.evaluate(() => ({h: document.getElementById('more1').getBoundingClientRect().height, op: +getComputedStyle(document.getElementById('more1')).opacity}));
  await page.waitForTimeout(450);
  const full = await page.evaluate(() => ({h: document.getElementById('more1').getBoundingClientRect().height, anims: document.getAnimations().length, ex: document.querySelector('#A button[data-act]').getAttribute('aria-expanded'), focusBtn: document.activeElement === document.querySelector('#A button[data-act]'), still: document.getElementById('B').inert, mode: document.getElementById('stage').dataset.mode, styleH: document.getElementById('more1').style.height}));
  await btn0.click(); await page.waitForTimeout(450);
  const closed = await page.evaluate(() => ({hidden: document.getElementById('more1').hidden, ex: document.querySelector('#A button[data-act]').getAttribute('aria-expanded'), anims: document.getAnimations().length, focusBtn: document.activeElement === document.querySelector('#A button[data-act]')}));
  const expOk = tE.kind === 'expand' && tE.ms === (reducedMode ? 150 : 250) && full.h > 20 && full.anims === 0 && full.ex === 'true' && full.focusBtn && full.still === true && full.mode === 'full' && full.styleH === ''
    && closed.hidden === true && closed.ex === 'false' && closed.anims === 0 && closed.focusBtn
    && (reducedMode ? mid.h > 20 : (mid.h > 0 && mid.h < full.h));
  if (!expOk) bad++; out.push(`${reducedMode ? 'reduced' : 'normal '} expand ms=${tE.ms} mid=${mid.h.toFixed(0)}px full=${full.h.toFixed(0)}px ${expOk ? 'OK' : 'FAIL ' + JSON.stringify({tE, mid, full, closed})}`);
  // switching pattern while a card is expanded collapses it
  await btn0.click(); await page.waitForTimeout(400); await page.check('input[value="slide"]');
  const sw = await page.evaluate(() => ({hidden: document.getElementById('more1').hidden, ex: document.querySelector('#A button[data-act]').getAttribute('aria-expanded')}));
  const swOk = sw.hidden === true && sw.ex === 'false'; if (!swOk) bad++; out.push(`${reducedMode ? 'reduced' : 'normal '} expand collapses when another pattern is picked ${swOk ? 'OK' : 'FAIL ' + JSON.stringify(sw)}`);

  // Swipe-back gesture from the left edge of the detail screen
  await page.check('input[value="swipe"]');
  const stageBox = async () => page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width}; });
  const openIt = async () => { await page.click('#A button[data-act] >> nth=0'); await page.waitForTimeout((reducedMode ? 150 : 350) + 250); };
  const state = async () => page.evaluate(() => ({at: document.getElementById('B').inert ? 'A' : 'B', bTr: document.getElementById('B').style.transform, aVis: getComputedStyle(document.getElementById('A')).visibility, swipe: document.getElementById('stage').dataset.swipe, mode: document.getElementById('stage').dataset.mode, anims: document.getAnimations().length, focus: document.activeElement.id || (document.activeElement.hasAttribute('data-act') ? 'opener' : document.activeElement.tagName), aInert: document.getElementById('A').inert, bT: document.getElementById('B').style.transform, aT: document.getElementById('A').style.transform, sc: document.getElementById('scrim').style.opacity}));
  await openIt();
  const sb = await stageBox(); const y = sb.y + 220;
  const s0 = await state(); const edgeOn = s0.swipe === 'true';
  // 1) a short drag is cancelled
  await page.mouse.move(sb.x + 8, y); await page.mouse.down(); await page.mouse.move(sb.x + 8 + 40, y, {steps: 4});
  const dMid = await state(); await page.waitForTimeout(80); await page.mouse.move(sb.x + 8 + 40, y, {steps: 1});
  await page.mouse.up(); await page.waitForTimeout(reducedMode ? 100 : 400);
  const cancelled = await state();
  const tCancel = await page.evaluate(() => window.__t);
  // 2) a long drag commits
  await page.mouse.move(sb.x + 8, y); await page.mouse.down(); await page.mouse.move(sb.x + 8 + 70, y, {steps: 5}); await page.waitForTimeout(120); await page.mouse.move(sb.x + 8 + 220, y, {steps: 10}); await page.waitForTimeout(120);
  const dLong = await state();
  await page.mouse.up(); await page.waitForTimeout(reducedMode ? 300 : 600);
  const committed = await state(); const tCommit = await page.evaluate(() => window.__t);
  const swipeOk = edgeOn && cancelled.at === 'B' && cancelled.bTr === '' && cancelled.aVis === 'hidden' && cancelled.anims === 0 && cancelled.swipe === 'true' && cancelled.bT === '' && cancelled.aT === '' && cancelled.sc === ''
    && committed.at === 'A' && committed.aVis === 'visible' && committed.anims === 0 && committed.mode === 'full' && committed.swipe === 'false' && committed.focus === 'opener' && !committed.aInert && committed.bT === '' && committed.aT === '' && committed.sc === ''
    && (reducedMode ? (dMid.bTr === '' && dLong.bTr === '' && tCommit.kind === 'swipe' && tCommit.ms === 150)
                    : (dMid.bTr.includes('40px') && dLong.bTr.includes('px') && dLong.bTr !== dMid.bTr && tCancel.kind === 'swipe-cancel' && tCommit.kind === 'swipe-commit' && tCommit.ms >= 150 && tCommit.ms <= 350 && tCommit.durations.every(d => d === tCommit.ms)));
  if (!swipeOk) bad++; out.push(`${reducedMode ? 'reduced' : 'normal '} swipe-back: cancel then commit ${swipeOk ? 'OK' : 'FAIL ' + JSON.stringify({edgeOn, dMid, dLong, cancelled, committed, tCancel, tCommit})}`);
  // 3) a quick flick that does not reach 40 % still goes back
  await openIt();
  await page.mouse.move(sb.x + 8, y); await page.mouse.down(); await page.waitForTimeout(40); await page.mouse.move(sb.x + 8 + 20, y, {steps: 1}); await page.mouse.move(sb.x + 8 + 110, y, {steps: 1}); await page.mouse.up(); await page.waitForTimeout(reducedMode ? 300 : 600);
  const flick = await state(); const flickOk = flick.at === 'A' && flick.anims === 0 && flick.mode === 'full'; if (!flickOk) bad++; out.push(`${reducedMode ? 'reduced' : 'normal '} swipe-back: flick ${flickOk ? 'OK' : 'FAIL ' + JSON.stringify(flick)}`);
  // 4) the edge zone is off when a pattern without a gesture was used, and the back button still works after a swipe pattern
  await page.check('input[value="slide"]'); await openIt();
  const slideEdge = await page.evaluate(() => document.getElementById('stage').dataset.swipe); await page.click('#back'); await page.waitForTimeout(500);
  const edgeOff = slideEdge === 'false'; if (!edgeOff) bad++; out.push(`${reducedMode ? 'reduced' : 'normal '} edge swipe only for push/swipe ${edgeOff ? 'OK' : 'FAIL ' + slideEdge}`);

  // interrupt: click open then immediately back during animation
  await page.check('input[value="slide"]');
  await page.click('#A button[data-act] >> nth=1'); await page.click('#back', { force: true }).catch(()=>{});
  await page.waitForTimeout(700);
  const st = await page.evaluate(() => ({ anims: document.getAnimations().length, a: getComputedStyle(document.getElementById('A')).visibility, bInert: document.getElementById('B').inert }));
  out.push(`${reducedMode ? 'reduced' : 'normal '} interrupt ${JSON.stringify(st)}`);
  await page.keyboard.press('Escape');
  out.push(`${reducedMode ? 'reduced' : 'normal '} console errors: ${errs.length ? errs.join(' | ') : 'none'}`);
  if (errs.length) bad++;
  await ctx.close();
}
await b.close();
console.log(out.join('\n')); console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
