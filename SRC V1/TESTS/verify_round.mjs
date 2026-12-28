// Hostile Roundness, Purity, Parity, Removal & Copyright Gate for PatoSolving 1.0.0.
// Run: node "C:\Users\Eiko\Desktop\DEVELOPMENT\PATOSOLVING\SRC V1\TESTS\verify_round.mjs"
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { open, ROOT } from './cdp.mjs';

const PARTS = path.join(ROOT, 'SRC V1', 'PARTS');
const COPAR_PARTS = 'C:/Users/Eiko/Desktop/DEVELOPMENT/PATOWORKSPACE/PATOCOPAR APK/SRC V7/PARTS';
const BUILT_HTML = path.join(ROOT, 'PATOSOLVING APP V1.html');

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

const sha256 = p => createHash('sha256').update(readFileSync(p)).digest('hex');

// 1. Static source integrity checks
const SHARED_5 = ['v87.css', 'pb.js', 'pet.css', 'ps-assets.json', 'web/lock-loader.js'];
const shaDiffs = [];
for (const rel of SHARED_5) {
  const a = path.join(PARTS, rel);
  const b = path.join(COPAR_PARTS, rel);
  if (!existsSync(a) || !existsSync(b) || sha256(a) !== sha256(b)) shaDiffs.push(rel);
}
chk('5/5 shared files SHA-256 byte-identical to PatoCOPAR 9.5.6', shaDiffs.length === 0, shaDiffs);
chk('Drugs files deleted (drugs_core.js & slv3.js absent)', !existsSync(path.join(PARTS, 'drugs_core.js')) && !existsSync(path.join(PARTS, 'slv3.js')));

function collectFiles(dir, prefix = '') {
  const out = [];
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...collectFiles(full, rel));
    else if (/\.(js|css|py|webmanifest|json|html)$/i.test(ent.name)) out.push({ rel, full });
  }
  return out;
}

const OWNED_PARTS = collectFiles(PARTS).filter(f => !SHARED_5.includes(f.rel) && !['style.css', 'prof.css'].includes(f.rel));
const emDashFiles = [];
const emojiFiles = [];
const davisHits = [];
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const DAVIS_PATTERNS = [
  /F\.\s*A\.\s*Davis/i,
  /Davis's\s+Drug\s+Guide/i,
  /Uncorrected\s+page\s+proofs/i,
  /methazolDEDAMIDE/i,
  /<<005>/,
  /Vallerand/i,
  /Sanoski/i,
];

for (const f of OWNED_PARTS) {
  const txt = readFileSync(f.full, 'utf8');
  if (txt.includes('\u2014')) emDashFiles.push(f.rel);
  if (EMOJI_RE.test(txt)) emojiFiles.push(f.rel);
}
for (const f of collectFiles(PARTS)) {
  const txt = readFileSync(f.full, 'utf8');
  for (const re of DAVIS_PATTERNS) {
    if (re.test(txt)) davisHits.push(`${f.rel} matched ${re}`);
  }
}

chk('ZERO em dashes in authored PARTS/*', emDashFiles.length === 0, emDashFiles);
chk('ZERO emojis in authored PARTS/*', emojiFiles.length === 0, emojiFiles);
chk('ZERO copyrighted Davis strings in PARTS/*', davisHits.length === 0, davisHits);
chk('Compiled PATOSOLVING APP V1.html exists', existsSync(BUILT_HTML), BUILT_HTML);

if (!existsSync(BUILT_HTML)) {
  console.log(`\n${passCount} pass, ${failCount} fail`);
  process.exit(1);
}

const html = readFileSync(BUILT_HTML, 'utf8');
chk('Compiled HTML has NO #file-restore backup input', !html.includes('id="file-restore"'));

const srv = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/`;

const p = await open({ port: 9781, width: 393, height: 852, dpr: 1 });

const SCAN_FN = `(() => {
  const boxy = {};
  const nativePickers = [];
  const illegalClose = [];

  document.querySelectorAll('select, input[type="date"], input[type="time"], input[type="month"], input[type="week"], input[type="color"], input[type="datetime-local"]').forEach(e => {
    if (e.checkVisibility && e.checkVisibility()) nativePickers.push((e.tagName + '#' + (e.id || '') + '[type=' + (e.type || '') + ']'));
  });

  const closeContainers = ['#sheet-root', '.gmenu-single', '.st88-wrap', '.th-grid'];
  const isCloseText = t => /^(\\u00d7|\\u2715|x|exit|close)$/i.test(t.trim());
  for (const sel of closeContainers) {
    document.querySelectorAll(sel + ' button').forEach(btn => {
      if (!btn.checkVisibility || !btn.checkVisibility()) return;
      const txt = (btn.innerText || '').trim();
      const aria = (btn.getAttribute('aria-label') || '').trim();
      if (isCloseText(txt) || /^(close|exit)$/i.test(aria) || /\\u00d7|\\u2715/.test(txt)) {
        illegalClose.push(sel + ' -> ' + (txt || aria || btn.className));
      }
    });
  }
  const ab = document.querySelector('#appbar');
  if (ab && (document.querySelector('#cl-stage') || document.querySelector('[data-ts]'))) {
    ab.querySelectorAll('button').forEach(btn => {
      if (!btn.checkVisibility || !btn.checkVisibility()) return;
      const txt = (btn.innerText || '').trim();
      const aria = (btn.getAttribute('aria-label') || '').trim();
      if (isCloseText(txt) || /^(close|exit)$/i.test(aria)) {
        illegalClose.push('#appbar(studio) -> ' + (txt || aria));
      }
    });
  }

  const alpha = s => {
    const m = /\\(([^)]+)\\)/.exec(s || '');
    if (!m) return 1;
    const v = m[1].replace('srgb', '').trim().split(/[ ,/]+/);
    return v.length > 3 ? parseFloat(v[3]) : 1;
  };

  document.querySelectorAll('body *').forEach(e => {
    if (e.closest('svg,canvas,table,#wel-root') || e.matches('#appbar,.fhead') || /^(script|style)$/i.test(e.tagName)) return;
    const q = e.getBoundingClientRect();
    if (q.width < 60 || q.height < 40 || q.right <= 0 || q.left >= innerWidth) return;
    if (!e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
    if (q.width >= innerWidth - 2 && (q.height > 300 || q.top <= 1 || q.bottom >= innerHeight - 1)) return;
    const c = getComputedStyle(e);
    const S = ['Top', 'Right', 'Bottom', 'Left'];
    const four = S.every(s => parseFloat(c['border' + s + 'Width']) > 0 && alpha(c['border' + s + 'Color']) > 0.04);
    const fill = alpha(c.backgroundColor) > 0.04;
    if (!four && !fill) return;
    const radii = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(s => parseFloat(c['border' + s + 'Radius']) || 0);
    const r = Math.min(...radii);
    if (e.classList.contains('sheet') && radii[0] >= 20 && radii[1] >= 20) return;
    if (e.matches('.st88-tile,.st88-th-tile,.st88-mini,.st88-surprise,.th-tri,.slv-pst,.pst,.slv-tool-ic,.brand-logo,.eq-slot') && r >= 10) return;
    if (r >= 16 || r >= q.height / 2 - 1) return;
    if (!four) {
      for (let x = e.parentElement, k = 0; x && k < 6 && x !== document.body; x = x.parentElement, k++) {
        if (parseFloat(getComputedStyle(x).borderTopLeftRadius) >= 16) return;
      }
    }
    const key = (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 3).join('.') : e.tagName.toLowerCase()) + ' r=' + r.toFixed(1);
    if (!boxy[key]) boxy[key] = Math.round(q.width) + 'x' + Math.round(q.height) + (four ? ' border' : '') + (fill ? ' fill' : '');
  });

  const bodyTxt = document.body.innerText || '';
  const hasEmDash = bodyTxt.includes('\\u2014');
  const hasEmoji = /[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u.test(bodyTxt);

  return { boxy, nativePickers, illegalClose, hasEmDash, hasEmoji };
})()`;

const boxySeen = {};
const pickerSeen = [];
const closeSeen = [];
const emDashScreens = [];
const emojiScreens = [];
let screensAudited = 0;

async function auditScreen(label, setupJs) {
  await p.js(`${setupJs}; await new Promise(r => setTimeout(r, 260));`);
  const res = await p.js(`return ${SCAN_FN};`);
  screensAudited++;
  for (const [k, v] of Object.entries(res.boxy || {})) {
    (boxySeen[k] ||= { v, at: [] }).at.push(label);
  }
  for (const pk of res.nativePickers || []) pickerSeen.push(`${label}: ${pk}`);
  for (const cl of res.illegalClose || []) closeSeen.push(`${label}: ${cl}`);
  if (res.hasEmDash) emDashScreens.push(label);
  if (res.hasEmoji) emojiScreens.push(label);
}

try {
  await p.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__skipWelcome = true;' });
  await p.goto(url, 1500);
  await p.js(`window.__draftApi.setHardware('di', 54, 24, 0, 0);`);

  // Structural Parity & Purity assertions
  const parity = await p.js(`
    window.__draftApi.jump('dose');
    await new Promise(r => setTimeout(r, 140));
    const tabs = [...document.querySelectorAll('#tabbar button')].map(b => b.innerText.trim());
    const hasFab = !!document.querySelector('#fab-add') && !document.querySelector('#fab-add').hidden;
    const hasKeypad = document.querySelectorAll('.slv-pad .slv-key').length >= 16;
    const hasEqSlots = document.querySelectorAll('.eq-slot').length >= 2;
    const hasScopeGate = !!document.querySelector('#slv-scope-gate');
    const hasDrugsTab = tabs.some(t => /drug/i.test(t));
    const backParity = typeof window.patoBack === 'function' && window.patoBack === window.__patoBack;

    window.__draftApi.jump('profile');
    await new Promise(r => setTimeout(r, 140));
    const idc = document.querySelector('.idc.idc76');
    const hasIdc76 = !!idc && !!idc.querySelector('.idc76-av') && !!idc.querySelector('.idc76-nm') && !!idc.querySelector('.idc76-edit');
    const hasForbiddenIdcParts = !!document.querySelector('.idc76-dot,.idc76-pills,.idc76-rows,.slv-shelf,.slv-medal');
    const hasUpCard = !!document.querySelector('#up-card');
    const profBodyTxt = document.querySelector('#view')?.innerText || '';
    const hasBackup = !!document.querySelector('#file-restore,#bk-sec,.bk-grid') || /Save backup|Load file|Backup & Data/i.test(profBodyTxt);

    window.__draftApi.jump('update_banner');
    await new Promise(r => setTimeout(r, 140));
    const hasUpBan = !!document.querySelector('#up-ban') && !!document.querySelector('#pill-btn .cm-dot[data-up="1"]');

    window.__draftApi.jump('skeleton');
    await new Promise(r => setTimeout(r, 140));
    const hasSkel = document.querySelectorAll('.sk').length >= 3;

    window.__draftApi.jump('buddy');
    await new Promise(r => setTimeout(r, 140));
    const animals = [...document.querySelectorAll('[data-ban]')].map(b => b.dataset.ban);
    const buddyPunch = /punch/i.test(document.body.innerText);

    window.__draftApi.jump('theme');
    await new Promise(r => setTimeout(r, 140));
    const themeCount = document.querySelectorAll('[data-ts]').length;
    const themePunch = /punch|Warm Espresso|Tribute/i.test(document.body.innerText);

    window.__draftApi.jump('more');
    await new Promise(r => setTimeout(r, 140));
    const morePunch = /punch|prank/i.test(document.body.innerText);

    return {
      tabs, hasFab, hasKeypad, hasEqSlots, hasScopeGate, hasDrugsTab, backParity,
      hasIdc76, hasForbiddenIdcParts, hasUpCard, hasBackup, hasUpBan, hasSkel,
      animals, buddyPunch, themeCount, themePunch, morePunch
    };
  `);

  chk('3 tabs (Dose, IV, Drills) + FAB + Live Formula .eq-slot + keypad + 0 Drugs + 0 Scope Gate',
    parity.tabs.join(',') === 'Dose,IV,Drills' && parity.hasFab && parity.hasKeypad && parity.hasEqSlots && !parity.hasDrugsTab && !parity.hasScopeGate, parity);
  chk('1:1 PatoCOPAR Profile (.idc76 Avatar+Nickname+Edit, #up-card, 0 Backup & Data, 0 Medals)',
    parity.hasIdc76 && !parity.hasForbiddenIdcParts && parity.hasUpCard && !parity.hasBackup, parity);
  chk('Update Notification (#up-ban + red dot), Skeleton (.sk) & window.patoBack === window.__patoBack',
    parity.hasUpBan && parity.hasSkel && parity.backParity, parity);
  chk('0 Punch & 0 Dark Mode Prank (3 animals duck,goat,cat; 16 themes; clean More)',
    parity.animals.join(',') === 'duck,goat,cat' && !parity.buddyPunch && parity.themeCount === 16 && !parity.themePunch && !parity.morePunch, parity);

  const STATES = [
    'welcome', 'dose', 'iv', 'basic', 'steps', 'hold', 'v04_hold', 'v51_ca',
    'tools_sheet', 'formula_picker', 'convert', 'tapper', 'reference',
    'drills', 'drill_active', 'trap', 'exam',
    'profile', 'buddy', 'theme', 'more', 'patch', 'tour', 'update_banner', 'skeleton',
  ];

  for (const st of STATES) {
    await auditScreen(`state:${st}`, `window.__draftApi.jump(${JSON.stringify(st)});`);
  }

  await auditScreen('sheet:edit_profile', `window.__draftApi.jump('profile'); await new Promise(r=>setTimeout(r,120)); document.querySelector('[data-do="editprofile"]')?.click();`);
  await auditScreen('sheet:reset_data', `window.__draftApi.jump('profile'); await new Promise(r=>setTimeout(r,120)); document.querySelector('[data-do="askreset"]')?.click();`);

  await p.js(`window.__draftApi.setDark(true);`);
  await auditScreen('dark:dose', `window.__draftApi.jump('dose');`);
  await auditScreen('dark:iv', `window.__draftApi.jump('iv');`);
  await auditScreen('dark:steps', `window.__draftApi.jump('steps');`);
  await p.js(`window.__draftApi.setDark(false);`);
  await p.size(1024, 768, 1);
  await p.js(`window.__draftApi.setHardware('flat', 20, 16, 0, 0);`);
  await auditScreen('ipad:dose', `window.__draftApi.jump('dose');`);
  await auditScreen('ipad:iv', `window.__draftApi.jump('iv');`);
  await auditScreen('ipad:profile', `window.__draftApi.jump('profile');`);

  chk(`ZERO boxy cards (<16px) across ${screensAudited} screens`, Object.keys(boxySeen).length === 0, boxySeen);
  chk(`ZERO native <select>/<input type=date> pickers across ${screensAudited} screens`, pickerSeen.length === 0, pickerSeen);
  chk(`ZERO X/Exit buttons on sheets, studios, filters across ${screensAudited} screens`, closeSeen.length === 0, closeSeen);
  chk(`ZERO rendered em dashes across ${screensAudited} screens`, emDashScreens.length === 0, emDashScreens);
  chk(`ZERO rendered emojis across ${screensAudited} screens`, emojiScreens.length === 0, emojiScreens);
  chk('ZERO console/page errors during roundness sweep', p.logs.length === 0, p.logs);
} finally {
  await p.close();
  srv.close();
}

console.log(`\nverify_round.mjs: ${passCount}/${passCount + failCount} PASS`);
process.exit(failCount ? 1 : 0);
