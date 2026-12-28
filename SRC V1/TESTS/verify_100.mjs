// End-to-End Automated & Hostile Real-Pointer Verification Suite for PatoSolving 1.0.0.
// Run: node "C:\Users\Eiko\Desktop\DEVELOPMENT\PATOSOLVING\SRC V1\TESTS\verify_100.mjs"
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { open, ROOT, sleep } from './cdp.mjs';

const PARTS = path.join(ROOT, 'SRC V1', 'PARTS');
const TESTS = path.join(ROOT, 'SRC V1', 'TESTS');
const BUILT_HTML = path.join(ROOT, 'PATOSOLVING APP V1.html');
const PY = process.platform === 'win32' ? 'python' : 'python3';
const TMP = mkdtempSync(path.join(tmpdir(), 'psolv-v100-'));

let passCount = 0;
let failCount = 0;

function chk(name, ok, detail = '') {
  if (ok) {
    passCount++;
    console.log(`PASS | ${name}`);
  } else {
    failCount++;
    console.log(`FAIL | ${name}${detail ? ' | ' + (typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 500)) : ''}`);
  }
}

async function realClick(p, selector, pauseAfter = 120) {
  const pt = await p.js(`
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      el.scrollIntoView({ block: 'center', inline: 'center' });
    }
    const r2 = el.getBoundingClientRect();
    return { x: Math.round(r2.left + r2.width / 2), y: Math.round(r2.top + r2.height / 2), w: r2.width, h: r2.height };
  `);
  if (!pt || pt.w <= 0 || pt.h <= 0) {
    throw new Error(`realClick target missing or 0-size: ${selector}`);
  }
  await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  await p.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(30);
  await p.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  if (pauseAfter > 0) await sleep(pauseAfter);
  return pt;
}

async function realTypeChars(p, text) {
  for (const ch of text) {
    await p.send('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, unmodifiedText: ch, key: ch });
    await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
    await sleep(40);
  }
}

try {
  // 1. Math Audit (263/263: 54 golden vectors + evalBasicExpr + fuzzing + TJC regex)
  try {
    const out = execFileSync(process.execPath, [path.join(TESTS, 'math_audit.mjs')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    const ok = !/FAILED:\s*[1-9]/.test(out) && !/^\s*FAIL\b/m.test(out) && /PASSED:\s*263/i.test(out);
    chk('math_audit.mjs (263/263: 54 golden vectors + evalBasicExpr + TJC)', ok, out.trim().split('\n').slice(-4).join(' ; '));
  } catch (e) {
    chk('math_audit.mjs', false, String(e.stdout || e.stderr || e.message));
  }

  // 2. Build standalone HTML (--install)
  try {
    const out = execFileSync(PY, ['-B', path.join(PARTS, 'build.py'), '--install'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    chk('build.py --install produces PATOSOLVING APP V1.html', existsSync(BUILT_HTML) && /installed PATOSOLVING APP V1\.html/.test(out), out.trim());
  } catch (e) {
    chk('build.py --install', false, String(e.stderr || e.message));
  }

  // 3. Build & test locked web PWA (--web <tmp> --lock-origin <O>) + offline reload + zero source leak
  const webDir = path.join(TMP, 'web');
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.webmanifest': 'application/manifest+json',
    '.json': 'application/json',
    '.png': 'image/png',
  };
  const webSrv = createServer((req, res) => {
    const u = decodeURIComponent((req.url || '/').split('?')[0]);
    const file = path.join(webDir, u === '/' ? 'index.html' : path.basename(u));
    if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  await new Promise(r => webSrv.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${webSrv.address().port}`;

  try {
    execFileSync(PY, ['-B', path.join(PARTS, 'build.py'), '--web', webDir, '--lock-origin', origin], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    const lockedPage = readFileSync(path.join(webDir, 'index.html'), 'utf8');
    const leaked = ['CALC_CATALOG', 'solveCalculator', 'PatoDrills', 'dka_insulin', 'psolv_settings_v1', 'NIFEdipine', 'evalBasicExpr'].filter(s => lockedPage.includes(s));
    chk('Locked web PWA index.html leaks ZERO source code', leaked.length === 0 && lockedPage.includes('id="pk"'), leaked);

    const wp = await open({ port: 9694, width: 393, height: 852, dpr: 2 });
    try {
      await wp.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__skipWelcome = true;' });
      await wp.goto(origin + '/', 2400);
      const online = await wp.js(`
        const swReady = await Promise.race([
          navigator.serviceWorker.ready.then(() => true),
          new Promise(r => setTimeout(() => r(false), 6000))
        ]);
        const m = await (await fetch('./manifest.webmanifest')).json();
        const ic = await Promise.all(m.icons.map(async i => (await fetch(i.src)).status));
        const tabs = [...document.querySelectorAll('#tabbar button')].map(b => b.innerText.trim());
        return { swReady, tabs, ic, mask: m.icons.some(i => i.purpose === 'maskable'), title: document.title };
      `);
      chk('Locked web PWA opens online with SW, 3 tabs (Dose, IV, Drills) & 200 icons',
        online.swReady && online.tabs.join(',') === 'Dose,IV,Drills' && online.mask && online.ic.every(s => s === 200) && wp.logs.length === 0,
        { online, logs: wp.logs });

      await new Promise(r => { webSrv.close(r); webSrv.closeAllConnections?.(); });
      await sleep(300);
      await wp.goto(origin + '/', 2200);
      const off = await wp.js(`return { tabs: document.querySelectorAll('#tabbar button').length, hasApi: !!window.__draftApi, hasMath: !!window.PatoMath };`);
      chk('Locked web PWA reloads cleanly offline via Service Worker', off.tabs === 3 && off.hasApi && off.hasMath, off);
    } finally {
      await wp.close();
    }
  } catch (e) {
    chk('Locked web PWA end-to-end test', false, String(e));
    try { webSrv.close(); } catch {}
  }

  // 4. Serve compiled standalone app for 9-viewport Light/Dark, Real CDP Pointer Clicks & Deep Functional Tests
  const appHtml = readFileSync(BUILT_HTML, 'utf8');
  const appSrv = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(appHtml);
  });
  await new Promise(r => appSrv.listen(0, '127.0.0.1', r));
  const appUrl = `http://127.0.0.1:${appSrv.address().port}/`;

  const p = await open({ port: 9695, width: 393, height: 852, dpr: 2 });
  try {
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__skipWelcome = true;' });
    await p.goto(appUrl, 1600);

    // 4A. ALL 9 Viewport Sizes in Light & Dark modes
    const VIEWPORTS = [
      { name: '320x568', w: 320, h: 568, hw: 'flat', sat: 20, sab: 10, sal: 0, sar: 0, expectSplit: false, expectSide: false },
      { name: '360x740', w: 360, h: 740, hw: 'flat', sat: 24, sab: 12, sal: 0, sar: 0, expectSplit: false, expectSide: false },
      { name: '393x852', w: 393, h: 852, hw: 'di', sat: 54, sab: 24, sal: 0, sar: 0, expectSplit: false, expectSide: false, checkSat: true },
      { name: '852x393', w: 852, h: 393, hw: 'di', sat: 10, sab: 18, sal: 56, sar: 24, expectSplit: false, expectSide: true },
      { name: '768x1024', w: 768, h: 1024, hw: 'flat', sat: 20, sab: 16, sal: 0, sar: 0, expectSplit: false, expectSide: false },
      { name: '1024x1366', w: 1024, h: 1366, hw: 'flat', sat: 20, sab: 16, sal: 0, sar: 0, expectSplit: true, expectSide: false },
      { name: '1024x768', w: 1024, h: 768, hw: 'flat', sat: 20, sab: 16, sal: 0, sar: 0, expectSplit: true, expectSide: false },
      { name: '1280x800', w: 1280, h: 800, hw: 'flat', sat: 12, sab: 12, sal: 0, sar: 0, expectSplit: true, expectSide: false },
      { name: '1920x1080', w: 1920, h: 1080, hw: 'flat', sat: 0, sab: 0, sal: 0, sar: 0, expectSplit: true, expectSide: false },
    ];

    for (const vp of VIEWPORTS) {
      await p.size(vp.w, vp.h, 1, vp.w < 1024);
      for (const dark of [false, true]) {
        const errStart = p.logs.length;
        await p.js(`
          window.__draftApi.setHardware(${JSON.stringify(vp.hw)}, ${vp.sat}, ${vp.sab}, ${vp.sal}, ${vp.sar});
          window.__draftApi.setDark(${dark});
          window.__draftApi.jump('dose');
          await new Promise(r => setTimeout(r, 180));
        `);
        const m = await p.js(`
          const ov = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          const ab = document.querySelector('#appbar')?.getBoundingClientRect();
          const tb = document.querySelector('#tabbar')?.getBoundingClientRect();
          const wrapEl = document.querySelector('.wrap');
          const wrap = wrapEl?.getBoundingClientRect();
          const wrapPadL = wrapEl ? parseFloat(getComputedStyle(wrapEl).paddingLeft) || 0 : 0;
          const sp = document.querySelector('.sp')?.getBoundingClientRect();
          const spl = document.querySelector('.sp-l')?.getBoundingClientRect();
          const spr = document.querySelector('.sp-r')?.getBoundingClientRect();
          const lay = document.documentElement.dataset.lay;
          const abTop = ab ? Math.round(ab.top) : -1;
          const abH = ab ? Math.round(ab.height) : -1;
          const railGap = (tb && wrap && lay === 'side') ? Math.round((wrap.left + wrapPadL) - tb.right) : null;
          const splitRatio = (sp && spl && sp.width > 0) ? +(spl.width / sp.width).toFixed(3) : null;
          return { ov, lay, abTop, abH, tbLeft: tb ? Math.round(tb.left) : -1, railGap, splitRatio, sprW: spr ? Math.round(spr.width) : 0 };
        `);
        const noErr = p.logs.length === errStart;
        let ok = noErr && m.ov <= 0 && m.abH > 0 && m.abH <= 76;
        if (vp.checkSat) ok = ok && Math.abs(m.abTop - vp.sat) <= 2;
        if (vp.expectSide) ok = ok && m.lay === 'side' && m.tbLeft >= vp.sal && (m.railGap === null || m.railGap >= 8);
        if (vp.expectSplit) ok = ok && m.lay === 'split' && m.splitRatio >= 0.22 && m.splitRatio <= 0.42 && m.sprW > 300;
        chk(`Viewport ${vp.name} (${dark ? 'Dark' : 'Light'}) layout & 0px overflow`, ok, { m, errs: p.logs.slice(errStart) });
      }
    }

    await p.size(393, 852, 2, true);
    await p.js(`window.__draftApi.setHardware('di', 54, 24, 0, 0); window.__draftApi.setDark(false); window.__draftApi.jump('dose');`);
    await sleep(200);

    const realErr0 = p.logs.length;

    // 4B. REAL CDP MOUSE POINTER CLICK TESTS (Hostile Bug #1, #2, #3 Regression Gates)
    // Test 1: #theme-btn real mouse click toggles Dark mode + mid-wave (350ms) click on IV tab
    await realClick(p, '#theme-btn', 350);
    const darkAfterRealClick = await p.js(`return document.documentElement.dataset.theme;`);
    // Immediately click IV tab while 1.75s theme wave is mid-flight!
    await realClick(p, '#tabbar button[data-tab="iv"]', 180);
    const tabMidWave = await p.js(`return window.__draftApi.getState().tab;`);
    chk('REAL POINTER: #theme-btn toggles Dark & mid-wave (350ms) click switches to IV tab',
      darkAfterRealClick === 'dark' && tabMidWave === 'iv',
      { darkAfterRealClick, tabMidWave });

    // Wait for wave to finish and switch back to Light via real click on #theme-btn
    await sleep(1650);
    await realClick(p, '#theme-btn', 200);
    await sleep(1850);

    // Test 2: #pill-btn -> Profile (.idc76) -> #ab-back (< Back via real mouse click, Bug #1)
    await realClick(p, '#pill-btn', 220);
    const onProfile = await p.js(`return { tab: window.__draftApi.getState().tab, hasIdc76: !!document.querySelector('.idc.idc76'), hasBack: !!document.querySelector('#ab-back'), hasUpCard: !!document.querySelector('#up-card'), noBackup: !document.querySelector('#file-restore,#bk-sec') };`);
    await realClick(p, '#ab-back', 220);
    const afterProfileBack = await p.js(`return { tab: window.__draftApi.getState().tab, hasBack: !!document.querySelector('#ab-back') };`);
    chk('REAL POINTER: #pill-btn -> Profile (.idc76) -> #ab-back returns cleanly (Bug #1 dead)',
      onProfile.tab === 'profile' && onProfile.hasIdc76 && onProfile.hasBack && onProfile.hasUpCard && onProfile.noBackup && afterProfileBack.tab === 'iv' && !afterProfileBack.hasBack,
      { onProfile, afterProfileBack });

    // Test 3: Dose <-> IV tabs, formula pill, .eq-slot tap, keypad + = via real mouse clicks
    await realClick(p, '#tabbar button[data-tab="dose"]', 180);
    const onDoseTab = await p.js(`return window.__draftApi.getState().tab;`);
    await realClick(p, '#tabbar button[data-tab="iv"]', 180);
    await realClick(p, '[data-calc="iv_gravity"]', 160);
    await realClick(p, '.eq-slot[data-cf-focus="volumeMl"]', 120);
    await realClick(p, '[data-fkey="C"]', 60);
    await realClick(p, '[data-fkey="5"]', 60);
    await realClick(p, '[data-fkey="0"]', 60);
    await realClick(p, '[data-fkey="0"]', 80);
    const staleMid = await p.js(`return document.querySelector('#slv-disp')?.innerText || '';`);
    await realClick(p, '[data-fkey="="]', 150);
    const solved16 = await p.js(`return document.querySelector('#slv-disp')?.innerText || '';`);
    await realClick(p, '#btn-steps', 200);
    const stepsOpen = await p.js(`
      const open = !!document.querySelector('#proof-sheet-inner');
      document.querySelector('[data-ptab="da"]')?.click();
      await new Promise(r => setTimeout(r, 80));
      const daCount = document.querySelectorAll('#proof-sheet-inner .slv-method').length;
      document.querySelector('.sheet-bg')?.click();
      await new Promise(r => setTimeout(r, 340));
      return { open, daCount };
    `);
    chk('REAL POINTER: Dose <-> IV, formula pill, .eq-slot, keypad (500 -> 16 gtt/min) & Steps sheet',
      onDoseTab === 'dose' && /Tap = to solve/i.test(staleMid) && /16/.test(solved16) && stepsOpen.open && stepsOpen.daCount === 1,
      { onDoseTab, staleMid: staleMid.slice(0, 80), solved16: solved16.slice(0, 80), stepsOpen });

    // Test 4: Typing 2+ chars into [data-cf-txt] without losing focus (Bug #3 dead)
    await realClick(p, '#tabbar button[data-tab="dose"]', 180);
    await realClick(p, '[data-calc="oral_dose"]', 160);
    const hasTxtAlready = await p.js(`return !!document.querySelector('[data-cf-txt="drugName"]');`);
    if (!hasTxtAlready) {
      await realClick(p, '.eq-drug-chip', 140);
    }
    await realClick(p, '[data-cf-txt="drugName"]', 80);
    await realTypeChars(p, 'Amox');
    const txtRes = await p.js(`
      const el = document.querySelector('[data-cf-txt="drugName"]');
      return { val: el ? el.value : null, focused: document.activeElement === el };
    `);
    chk('REAL POINTER: typing 4 chars into [data-cf-txt="drugName"] keeps focus (Bug #3 dead)',
      txtRes.focused && txtRes.val && txtRes.val.endsWith('Amox'), txtRes);

    // Test 5: + Tools FAB -> Basic Math -> 0.1 + 0.2 = 0.3 -> #ab-back via real mouse clicks
    await realClick(p, '#fab-add', 220);
    const toolsCount = await p.js(`return document.querySelectorAll('.slv-tool-tile').length;`);
    await realClick(p, '[data-tool="basic"]', 220);
    await realClick(p, '[data-bkey="C"]', 60);
    for (const k of ['0', '.', '1', '+', '0', '.', '2', '=']) {
      await realClick(p, `[data-bkey="${k}"]`, 50);
    }
    const basicVal = await p.js(`return document.querySelector('#slv-disp .slv-ans-val')?.innerText || '';`);
    await realClick(p, '#ab-back', 220);
    const backFromBasic = await p.js(`return { tab: window.__draftApi.getState().tab, toolPage: window.__draftApi.getState().toolPage };`);
    chk('REAL POINTER: + Tools (4 tiles) -> Basic Math (0.1+0.2=0.3) -> #ab-back returns cleanly',
      toolsCount === 4 && /0\.3/.test(basicVal) && backFromBasic.tab === 'dose' && !backFromBasic.toolPage,
      { toolsCount, basicVal, backFromBasic });

    // 4C. Clinical Holds (V24-REV DKA K+ 3.4, V04-REV NIFEdipine ER, V51 CaCl2 2.93x)
    const holds = await p.js(`
      window.__draftApi.jump('hold');
      await new Promise(r => setTimeout(r, 150));
      const dkaHold = !!document.querySelector('#slv-disp.hold') && /3\\.5/.test(document.querySelector('#slv-disp')?.innerText || '');

      window.__draftApi.jump('v04_hold');
      await new Promise(r => setTimeout(r, 150));
      const erHold = !!document.querySelector('#slv-disp.hold') && /DO NOT SPLIT|HOLD|CRUSH/i.test(document.querySelector('#slv-disp')?.innerText || '');

      window.__draftApi.jump('v51_ca');
      await new Promise(r => setTimeout(r, 150));
      const caTxt = document.querySelector('#slv-disp')?.innerText || '';
      const caOk = /13\\.6/.test(caTxt) && /2\\.93|3x|elemental|NOT interchangeable/i.test(caTxt);
      return { dkaHold, erHold, caOk };
    `);
    chk('Clinical Holds: V24-REV DKA K+ 3.4, V04-REV NIFEdipine ER & V51 CaCl2 2.93x',
      holds.dkaHold && holds.erHold && holds.caOk, holds);

    // 4D. Tools Sub-pages: Converter, Drip Tapper live beat + reset, Reference
    const toolsFlow = await p.js(`
      window.__draftApi.jump('convert');
      await new Promise(r => setTimeout(r, 140));
      const convOk = /Glucose SI|Creatinine|Weight/i.test(document.querySelector('#view')?.innerText || '');

      window.__draftApi.jump('tapper');
      await new Promise(r => setTimeout(r, 140));
      for (let i = 0; i < 4; i++) {
        document.querySelector('#tap-go')?.click();
        await new Promise(r => setTimeout(r, 260));
      }
      const bpmPos = parseInt(document.querySelector('#tap-bpm')?.innerText || '0', 10) > 0;
      const liveWave = !!document.querySelector('#slv-tapper-card .live-ind.wave');
      document.querySelector('[data-do="tapreset"]')?.click();
      await new Promise(r => setTimeout(r, 80));
      const resetOk = (document.querySelector('#tap-bpm')?.innerText || '').trim() === '0 gtt/min';

      window.__draftApi.jump('reference');
      await new Promise(r => setTimeout(r, 120));
      const refTxt = document.querySelector('#view')?.innerText || '';
      const refOk = /IM\\.02\\.02\\.01/.test(refTxt) && /DOBUTamine/.test(refTxt) && /900 mOsm\\/L/.test(refTxt);
      return { convOk, bpmPos, liveWave, resetOk, refOk };
    `);
    chk('Tools Sub-Pages: Converter (PH SI), Drip Tapper live beat + reset & Reference tables',
      toolsFlow.convOk && toolsFlow.bpmPos && toolsFlow.liveWave && toolsFlow.resetOk && toolsFlow.refOk, toolsFlow);

    // 4E. Distilled Drills Hub + Built-In Keypad Drill + Find-the-Error Trap
    const drillFlow = await p.js(`
      window.__draftApi.jump('drills');
      await new Promise(r => setTimeout(r, 140));
      const modeRows = document.querySelectorAll('.agroup .arow-btn').length;
      document.querySelector('[data-drill-mode="daily5"]')?.click();
      await new Promise(r => setTimeout(r, 180));
      const hasDrillPad = document.querySelectorAll('.slv-pad [data-dkey]').length >= 15;
      document.querySelector('[data-dkey="1"]')?.click();
      document.querySelector('[data-dkey="="]')?.click();
      await new Promise(r => setTimeout(r, 160));
      const graded = /Correct|Mistake Diagnosed/i.test(document.querySelector('#view')?.innerText || '');

      window.__draftApi.jump('trap');
      await new Promise(r => setTimeout(r, 180));
      const steps = document.querySelectorAll('[data-trap-step]').length;
      document.querySelector('[data-trap-step="0"]')?.click();
      await new Promise(r => setTimeout(r, 80));
      document.querySelector('#drl-check')?.click();
      await new Promise(r => setTimeout(r, 160));
      const trapGraded = /Correct|Mistake Diagnosed/i.test(document.querySelector('#view')?.innerText || '');
      return { modeRows, hasDrillPad, graded, steps, trapGraded };
    `);
    chk('Distilled Drills Hub (3 rows) + Active Keypad Drill + Find-the-Error Trap',
      drillFlow.modeRows === 3 && drillFlow.hasDrillPad && drillFlow.graded && drillFlow.steps >= 2 && drillFlow.trapGraded, drillFlow);

    // 4F. 1:1 PatoCOPAR Profile, Update Banner, Skeleton, 16 Themes, 3 Animals (0 Punch), More Settings, Tour, patoBack
    const profFlow = await p.js(`
      const backParity = typeof window.patoBack === 'function' && window.patoBack === window.__patoBack;
      window.__draftApi.jump('profile');
      await new Promise(r => setTimeout(r, 140));
      const hasIdc76 = !!document.querySelector('.idc.idc76 .idc76-av') && !!document.querySelector('.idc.idc76 .idc76-nm') && !!document.querySelector('.idc.idc76 .idc76-edit');
      const noMedalsOrBackup = !document.querySelector('.slv-shelf,.slv-medal,#file-restore,#bk-sec,.bk-grid') && !/Save backup|Load file/i.test(document.querySelector('#view')?.innerText || '');
      const hasUpCard = !!document.querySelector('#up-card');

      window.__draftApi.jump('update_banner');
      await new Promise(r => setTimeout(r, 140));
      const hasUpBan = !!document.querySelector('#up-ban') && !!document.querySelector('#pill-btn .cm-dot[data-up="1"]');

      window.__draftApi.jump('skeleton');
      await new Promise(r => setTimeout(r, 120));
      const hasSkel = document.querySelectorAll('.sk').length >= 3;

      window.__draftApi.jump('theme');
      await new Promise(r => setTimeout(r, 140));
      const themeCount = document.querySelectorAll('[data-ts]').length;
      document.querySelector('[data-ts="cobalt"]')?.click();
      await new Promise(r => setTimeout(r, 100));
      const cobaltOn = document.documentElement.dataset.accent === 'cobalt';
      window.__draftApi.setAccent('sorrel');

      window.__draftApi.jump('buddy');
      await new Promise(r => setTimeout(r, 140));
      const animalCount = document.querySelectorAll('[data-ban]').length;
      let pickedPunch = false;
      for (let i = 0; i < 8; i++) {
        document.querySelector('#cl-rand')?.click();
        if (/punch/i.test(document.body.innerText)) pickedPunch = true;
      }

      window.__draftApi.jump('more');
      await new Promise(r => setTimeout(r, 140));
      const hasMore = /Adult pump rounding/i.test(document.body.innerText) && !/punch|prank/i.test(document.body.innerText);

      window.__draftApi.jump('tour');
      await new Promise(r => setTimeout(r, 180));
      const tourOpen = !!document.querySelector('.slv-tour-ov');
      document.querySelector('#tour-x')?.click();
      await new Promise(r => setTimeout(r, 100));
      const tourClosed = !document.querySelector('.slv-tour-ov');

      return { backParity, hasIdc76, noMedalsOrBackup, hasUpCard, hasUpBan, hasSkel, themeCount, cobaltOn, animalCount, pickedPunch, hasMore, tourOpen, tourClosed };
    `);
    chk('1:1 Profile (.idc76, 0 Backup/Medals), Update (#up-card/#up-ban), Skeleton, 16 Themes, 3 Animals, patoBack & Tour',
      profFlow.backParity && profFlow.hasIdc76 && profFlow.noMedalsOrBackup && profFlow.hasUpCard && profFlow.hasUpBan && profFlow.hasSkel && profFlow.themeCount === 16 && profFlow.cobaltOn && profFlow.animalCount === 3 && !profFlow.pickedPunch && profFlow.hasMore && profFlow.tourOpen && profFlow.tourClosed,
      profFlow);

    chk('ZERO console/page errors across all HTTP functional & real-pointer flows', p.logs.length === realErr0, p.logs.slice(realErr0));
  } finally {
    await p.close();
    appSrv.close();
  }

  // 5. Direct file:/// open test with real mouse clicks & 0 console errors
  const fp = await open({ port: 9697, width: 393, height: 852, dpr: 2 });
  try {
    const fileUrl = pathToFileURL(BUILT_HTML).href;
    await fp.goto(fileUrl, 1800);
    // Dismiss Welcome Back via real pointer click if shown
    const hasWel = await fp.js(`return !!document.querySelector('#wel87-go');`);
    if (hasWel) {
      await realClick(fp, '#wel87-go', 320);
    }
    await realClick(fp, '#theme-btn', 220);
    const fileDark = await fp.js(`return document.documentElement.dataset.theme;`);
    await sleep(1800);
    await realClick(fp, '#pill-btn', 220);
    const fileProf = await fp.js(`return !!document.querySelector('.idc.idc76') && !!document.querySelector('#ab-back');`);
    await realClick(fp, '#ab-back', 220);
    await realClick(fp, '#tabbar button[data-tab="iv"]', 180);
    const fileIv = await fp.js(`return window.__draftApi.getState().tab === 'iv' && document.querySelectorAll('.eq-slot').length >= 2;`);
    await realClick(fp, '#fab-add', 200);
    await realClick(fp, '[data-tool="basic"]', 200);
    await realClick(fp, '#ab-back', 200);
    const fileBack = await fp.js(`return !window.__draftApi.getState().toolPage && window.__draftApi.getState().tab === 'iv';`);
    chk('Direct file:/// PATOSOLVING APP V1.html opens & passes real pointer clicks with 0 errors',
      fileDark === 'dark' && fileProf && fileIv && fileBack && fp.logs.length === 0,
      { fileUrl, hasWel, fileDark, fileProf, fileIv, fileBack, logs: fp.logs });
  } finally {
    await fp.close();
  }
} finally {
  rmSync(TMP, { recursive: true, force: true });
}

console.log(`\nverify_100.mjs: ${passCount}/${passCount + failCount} PASS`);
process.exit(failCount ? 1 : 0);
