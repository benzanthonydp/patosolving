// Pictures of DRAFT 2.0.0, then the check of the finished Studio.
// node CAPTURE_VERIFY_DRAFT_200.mjs shots APP.html 0/3 (a third, run them side by side)   |   node CAPTURE_VERIFY_DRAFT_200.mjs studio OUT.png
// a 4th word, after or before: the pictures of the newest LOOK (new, or the look before). A 5th word is its number, 3 if left out
import { mkdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const HERE = import.meta.dirname, [mode, arg, part = '0/1', L2, LK = '3'] = process.argv.slice(2), N = L2 ? `DRAFT 2.0.0 LOOK ${LK} PATOSOLVING` : 'DRAFT 2.0.0 PATOSOLVING', [k, of] = part.split('/').map(Number), w = n => new Promise(r => setTimeout(r, n));
const { open } = await import(pathToFileURL(path.join(HERE, '../../TESTS/cdp.mjs')).href);
const p = await open({ port: 9100 + Math.floor(Math.random() * 800), width: 393, height: 852, dpr: 2 }); let bad = 0;
if (mode === 'studio') {
  await p.size(1280, 900, 1, false); await p.goto(pathToFileURL(`${HERE}/${N}.html`).href, 3500);
  const r = await p.js(`const w=n=>new Promise(r=>setTimeout(r,n)),q=s=>[...document.querySelectorAll(s)],f=document.getElementById('app-frame'),d=()=>f.contentWindow.document;const im=q('.ba-2 img');im.forEach(i=>i.loading='eager');await w(1200);const o={ba:[im.length,im.filter(i=>i.naturalWidth).length],dead:[]};
  for(const b of q('.qa-btn')){b.click();await w(b.dataset.jump==='dots'?1400:330);const D=d(),t=(D.querySelector('#view')||{}).innerText+(D.querySelector('#wel-root')||{}).innerText;if(!t||t.length<20||D.documentElement.scrollWidth>D.documentElement.clientWidth)o.dead.push(b.dataset.jump)}
  o.btn=q('.qa-btn').length;q('.nav-tab')[1].click();await w(1200);const g=q('#p-gal img');g.forEach(i=>i.loading='eager');await w(1200);o.gal=[g.length,g.filter(i=>i.naturalWidth).length];q('.nav-tab')[2].click();await w(200);o.find=q('.audit-tbl tbody tr').length;q('.nav-tab')[0].click();q('.qa-btn[data-jump=home2]')[0].click();document.getElementById('btn-dark').click();await w(500);o.dark=d().documentElement.dataset.theme;document.getElementById('btn-light').click();o.themes=document.getElementById('sel-theme').options.length;await w(900);o.ov=document.documentElement.scrollWidth-document.documentElement.clientWidth;return o`);
  console.log(JSON.stringify(r), JSON.stringify(p.logs.slice(0, 5))); await p.shot(arg); await p.close(); process.exit(0);
}
const SHOTS = JSON.parse(execFileSync('python', ['-B', '-X', 'utf8', `${HERE}/GEN_DRAFT_200${L2 ? '_LOOK' + LK : ''}.py`, L2 === 'before' ? 'before' : 'list'], { encoding: 'utf8' })), dir = `${HERE}/${N} IMAGES`; mkdirSync(L2 ? dir + '/BEFORE' : dir, { recursive: true });
await p.goto(pathToFileURL(arg).href, 900);
for (const [f, st, W, H, hw, sat, sab, sal, sar, dark] of SHOTS.filter((_, i) => i % of === k)) {
  const n0 = p.logs.length, still = !/^(welcome|tour|tut|dots|lesson)/.test(st); await p.size(W, H);
  const ov = await p.js(`const a=__draftApi,w=n=>new Promise(r=>setTimeout(r,n));a.anim("${still ? 'off' : 'normal'}");a.jump('home');${/^duck/.test(st) ? '' : 'a.setDuck(0);'}a.setHardware('${hw}',${sat},${sab},${sal},${sar});a.setDark(${!!dark});a.jump('${st}');await w(${still ? 500 : 2300});return document.documentElement.scrollWidth-innerWidth`).catch(e => { bad++; console.log('FAIL', f, String(e).slice(0, 300)); });
  await p.js(`document.getElementById('cut')?.remove();${hw === 'di' && H > W ? `const c=document.createElement('div');c.id='cut';c.style.cssText='position:fixed;z-index:99999;top:11px;left:50%;width:120px;height:34px;margin-left:-60px;border-radius:99px;background:#26262a;pointer-events:none';document.documentElement.append(c)` : ''}`); // the camera island of the phone
  if (ov > 0) { bad++; console.log('SIDEWAYS SCROLL', f, ov); } if (p.logs.length > n0) { bad++; console.log('ERROR', f, JSON.stringify(p.logs.slice(n0)).slice(0, 300)); } await p.shot(`${dir}/${f}`);
}
console.log(mode, part, bad ? bad + ' FAILED' : 'ok'); await p.close(); process.exit(0);
