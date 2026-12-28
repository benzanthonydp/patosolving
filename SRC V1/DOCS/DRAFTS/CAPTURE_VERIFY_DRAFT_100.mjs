// Captures all 24 categorized 2x PNG screenshots for DRAFT 1.0.0 PATOSOLVING.html
// and verifies 100% gallery integrity, 0 console/page errors, and exact layout metrics.
// Run: node "C:\Users\Eiko\Desktop\DEVELOPMENT\PATOSOLVING\SRC V1\DOCS\DRAFTS\CAPTURE_VERIFY_DRAFT_100.mjs"
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from '../../TESTS/cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DRAFT_NAME = 'DRAFT 1.0.0 PATOSOLVING';
const STUDIO_HTML = path.join(HERE, `${DRAFT_NAME}.html`);
const IMG_DIR = path.join(HERE, `${DRAFT_NAME} IMAGES`);
const PY = process.platform === 'win32' ? 'python' : 'python3';

let passCount = 0;
let failCount = 0;

function chk(name, ok, detail = '') {
  if (ok) {
    passCount++;
    console.log(`PASS | ${name}`);
  } else {
    failCount++;
    console.log(`FAIL | ${name}${detail ? ' | ' + (typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 480)) : ''}`);
  }
}

execFileSync(PY, ['-B', path.join(HERE, 'GEN_DRAFT_100.py')], { stdio: 'inherit' });
const SHOTS = JSON.parse(execFileSync(PY, ['-B', path.join(HERE, 'GEN_DRAFT_100.py'), '--shots'], { encoding: 'utf8' }));
chk('GEN_DRAFT_100.py defines exactly 24 categorized shots', SHOTS.length === 24, SHOTS.length);

mkdirSync(IMG_DIR, { recursive: true });
for (const f of readdirSync(IMG_DIR)) {
  if (f.endsWith('.png')) unlinkSync(path.join(IMG_DIR, f));
}

const outer = readFileSync(STUDIO_HTML, 'utf8');
const mB64 = outer.match(/id="real-app-b64">([\s\S]*?)<\/script>/);
chk('Studio HTML embeds Base64 real app', !!mB64);
const innerHtml = Buffer.from(mB64[1].trim(), 'base64');

const srv = createServer((req, res) => {
  const u = decodeURIComponent((req.url || '/').split('?')[0]);
  if (u === '/app') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(innerHtml);
    return;
  }
  const target = u === '/' ? STUDIO_HTML : path.join(HERE, u.replace(/^\/+/, ''));
  if (!existsSync(target)) {
    res.writeHead(404);
    res.end();
    return;
  }
  const ct = target.endsWith('.png') ? 'image/png' : 'text/html; charset=utf-8';
  res.writeHead(200, { 'Content-Type': ct });
  res.end(readFileSync(target));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;

const p = await open({ port: 9696, width: 393, height: 852, dpr: 2 });
try {
  await p.goto(base + '/app', 1800);
  const booted = await p.js(`
    for (let i = 0; i < 30; i++) {
      if (window.__draftApi) return true;
      await new Promise(r => setTimeout(r, 120));
    }
    return false;
  `);
  chk('Embedded real app boots __draftApi cleanly', booted && p.logs.length === 0, p.logs);

  let lastKey = '';
  for (const [fn, state, w, h, hw, sat, sab, sal, sar, dark] of SHOTS) {
    const key = `${w}x${h}`;
    if (key !== lastKey) {
      await p.size(w, h, 2, w < 1024);
      lastKey = key;
    }
    const err0 = p.logs.length;
    await p.js(`
      window.__draftApi.setHardware(${JSON.stringify(hw)}, ${sat}, ${sab}, ${sal}, ${sar});
      window.__draftApi.setDark(${!!dark});
      window.__draftApi.jump(${JSON.stringify(state)});
      await new Promise(r => setTimeout(r, ${['welcome', 'trap_graded', 'steps', 'tools_sheet', 'formula_picker', 'update_banner'].includes(state) ? 650 : 420}));
      window.scrollTo(0, 0);
    `);

    const metrics = await p.js(`
      const ov = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const ab = document.querySelector('#appbar')?.getBoundingClientRect();
      const tb = document.querySelector('#tabbar')?.getBoundingClientRect();
      const wrapEl = document.querySelector('.wrap');
      const wrap = wrapEl?.getBoundingClientRect();
      const wrapPadL = wrapEl ? parseFloat(getComputedStyle(wrapEl).paddingLeft) || 0 : 0;
      const sp = document.querySelector('.sp')?.getBoundingClientRect();
      const spl = document.querySelector('.sp-l')?.getBoundingClientRect();
      const lay = document.documentElement.dataset.lay;
      const upBanVisible = !!document.querySelector('#up-ban');
      const eqSlots = document.querySelectorAll('.eq-slot').length;
      return {
        ov,
        lay,
        abTop: ab ? Math.round(ab.top) : null,
        abH: ab ? Math.round(ab.height) : null,
        tbLeft: tb ? Math.round(tb.left) : null,
        railGap: (tb && wrap && lay === 'side') ? Math.round((wrap.left + wrapPadL) - tb.right) : null,
        splitRatio: (sp && spl && sp.width > 0) ? +(spl.width / sp.width).toFixed(3) : null,
        upBanVisible,
        eqSlots,
      };
    `);

    let ok = p.logs.length === err0 && metrics.ov <= 0;
    if (hw === 'di' && w === 393 && state !== 'welcome') {
      ok = ok && metrics.abTop !== null && Math.abs(metrics.abTop - sat) <= 2 && metrics.abH <= 76;
    }
    if (state === 'update_banner') {
      ok = ok && metrics.upBanVisible;
    }
    if (state === 'dose' || state === 'iv') {
      ok = ok && metrics.eqSlots >= 2;
    }
    if (w === 852 && h === 393) {
      ok = ok && metrics.lay === 'side' && metrics.tbLeft >= sal && (metrics.railGap === null || metrics.railGap >= 8);
    }
    if (w === 1024 && h === 768) {
      ok = ok && metrics.lay === 'split' && metrics.splitRatio >= 0.26 && metrics.splitRatio <= 0.38;
    }

    chk(`Shot ${fn} (${state} @ ${w}x${h}${dark ? ' dark' : ''})`, ok, { metrics, errs: p.logs.slice(err0) });
    await p.shot(path.join(IMG_DIR, fn));
  }

  const files = readdirSync(IMG_DIR).filter(f => f.endsWith('.png')).sort();
  const expected = SHOTS.map(s => s[0]).sort();
  chk('Exact 24 PNGs written to DRAFT 1.0.0 PATOSOLVING IMAGES/', files.join(',') === expected.join(','), { count: files.length });

  p.logs.length = 0;
  await p.size(1366, 900, 1, false);
  await p.goto(base + '/', 2600);
  const studioCheck = await p.js(`
    const tabs = [...document.querySelectorAll('.nav-tab')];
    const hwBtns = document.querySelectorAll('.dev-btn').length;
    const qaBtns = document.querySelectorAll('.qa-btn').length;
    const frame = document.getElementById('app-frame');
    let innerApi = false, themeCount = 0, innerTabCount = 0;
    try {
      const api = frame.contentWindow && frame.contentWindow.__draftApi;
      innerApi = !!api;
      themeCount = api && api.themes ? api.themes().length : 0;
      innerTabCount = frame.contentDocument.querySelectorAll('#tabbar button').length;
    } catch (_) {}

    document.getElementById('btn-test-isl')?.click();
    await new Promise(r => setTimeout(r, 250));
    let islandShown = false;
    try {
      islandShown = !!(frame.contentDocument.querySelector('#island-host .island-pill, #island-host > *'));
    } catch (_) {}

    tabs[1].click();
    await new Promise(r => setTimeout(r, 900));
    const imgs = [...document.querySelectorAll('#p-gal img')];
    const okImgs = imgs.filter(i => i.complete && i.naturalWidth > 0).length;
    const broken = imgs.filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.getAttribute('src'));
    const ov = document.documentElement.scrollWidth - document.documentElement.clientWidth;

    tabs[2].click();
    const findRows = document.querySelectorAll('#p-find tbody tr').length;
    tabs[3].click();
    const planRows = document.querySelectorAll('#p-plan tbody tr').length;

    return { tabCount: tabs.length, hwBtns, qaBtns, innerApi, themeCount, innerTabCount, islandShown, totalImgs: imgs.length, okImgs, broken, ov, findRows, planRows };
  `);

  chk('Outer Studio: 4 tabs, 9 hardware frames, 20 jump pills, 16 themes, 3 inner tabs, live iframe & island',
    studioCheck.tabCount === 4 && studioCheck.hwBtns === 9 && studioCheck.qaBtns === 20 && studioCheck.innerApi && studioCheck.themeCount === 16 && studioCheck.innerTabCount === 3 && studioCheck.islandShown && studioCheck.findRows >= 10 && studioCheck.planRows >= 5,
    studioCheck);
  chk(`Outer Studio Gallery: ${studioCheck.okImgs}/${studioCheck.totalImgs} images complete & naturalWidth > 0`,
    studioCheck.totalImgs === 24 && studioCheck.okImgs === 24 && studioCheck.ov <= 0,
    studioCheck);
  chk('Outer Studio + Inner App: ZERO console/page errors', p.logs.length === 0, p.logs);
} finally {
  await p.close();
  srv.close();
}

console.log(`\nCAPTURE_VERIFY_DRAFT_100.mjs: ${passCount}/${passCount + failCount} PASS`);
process.exit(failCount ? 1 : 0);
