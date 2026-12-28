// The guided tour and all tutorials, played to the end by real touches: every step finds its button, nothing covers it, a wrong tap changes nothing, the words are on the screen, the saved data stays the same.
// Then: stop and go on, the three dots, the phone's Back, a turn halfway, and a voice script line for each step. node lessons.mjs [chromium,webkit] [WxH,WxH] [id,id | more | none] [shots=FOLDER] [dark]
import path from 'node:path'; import fs from 'node:fs'; import { serve, launch, phone, report, many } from './pw.mjs';
const A = process.argv.slice(2), shots = (A.find(x => x.startsWith('shots=')) || '').slice(6), dark = A.includes('dark'), sizes = (A[1] || '393x852').split(',').map(x => x.split('x').map(Number)), only = A[2] && !/=|dark/.test(A[2]) ? A[2].split(',') : null, { ok, end } = report(), url = await serve();
const ST = `(()=>{if(!T)return{end:1};if(T.page)return{page:1,i:T.i};const e=tEl();if(!e||T.busy||T.hit)return{i:T.i,busy:1,none:!e,hit:T.hit};const r=e.getBoundingClientRect(),x=Math.max(4,Math.min(innerWidth-4,r.left+r.width/2)),y=Math.max(4,Math.min(innerHeight-4,r.top+r.height/2)),s=T.steps[T.i],b=$('.tr-bl');b.style.pointerEvents='none';const u=document.elementFromPoint(x,y);b.style.pointerEvents='';const w=$('#pr-say').getBoundingClientRect(),p=$('#pr-pato').getBoundingClientRect(),over=!(w.right<=r.left+1||w.left>=r.right-1||w.bottom<=r.top+1||w.top>=r.bottom-1);
  let vis=1;for(let z=e;z;z=z.parentElement)vis*=+getComputedStyle(z).opacity;return{i:T.i,n:T.steps.length,vis,x,y,p:s.p,ack:!!s.ack,off:r.top<-2&&r.height<innerHeight*.6||r.top>innerHeight-10||r.left+r.width/2>innerWidth-4||r.left+r.width/2<4,cover:!s.ack&&!(u&&(e.contains(u)||u.contains(e)))&&(u?u.tagName+'.'+u.className:'nothing'),say:w.left<0||w.right>innerWidth+1||w.top<0||w.bottom>innerHeight+1||p.left<0,over:over&&!s.ack&&r.height<innerHeight*.5}})()`;
await many((A[0] || 'chromium,webkit').split(','), 2, async eng => {
  const b = await launch(eng), open = (w, h) => phone(b, url, w, h, { dark, seed: { psolv_settings_v1: JSON.stringify({ nick: 'Ana', asked: 1, toured: 1, theme: dark ? 'dark' : 'light' }) } });
  const data = g => g.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k !== 'psolv_lessons_v2').sort().map(k => [k, localStorage[k]])));
  const snap = async (g, n) => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await g.screenshot({ path: path.join(shots, n + '.png') }); } };
  const play = async (g, id, tag, upTo = 99) => {
    let last = -1, n = 0, t0 = Date.now(); const seen = [];
    while (Date.now() - t0 < 12000) {
      let s = await g.ev(ST); if (s.vis < .4) { await g.waitForTimeout(700); s = await g.ev(ST); } if (s.end || s.page || s.i >= upTo) return { seen, s }; if (s.busy || s.i === last) { await g.waitForTimeout(60); if (s.i === last && Date.now() - t0 > 6000 && !s.hit) return { seen, s, stuck: 1 }; continue; }
      const nm = `${tag} ${id} ${s.i + 1}`; ok(`${nm} the button is free`, !s.cover, s.cover || 'quiet'); ok(`${nm} the button can be seen`, s.vis > .4, s.vis > .4 ? 'quiet' : 'opacity ' + s.vis); ok(`${nm} the button is in view`, !s.off, 'quiet'); ok(`${nm} the words fit`, !s.say, s.say ? s.p : 'quiet'); ok(`${nm} the words do not lie on the button`, !s.over, s.over ? s.p : 'quiet');
      if (shots) { await g.waitForTimeout(420); await snap(g, `${tag}-${id}-${String(s.i + 1).padStart(2, '0')}`); }
      if (!s.ack) { await g.evaluate(() => { const e = document.querySelector('#view'); e && e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }); const i = await g.ev('T?T.i:-9'); ok(`${nm} a wrong tap changes nothing`, i === s.i, i === s.i ? 'quiet' : i); }
      await g.touchscreen.tap(s.x, s.y); last = s.i; n++; seen.push(s.i); t0 = Date.now();
    } return { seen, s: await g.ev(ST), stuck: 1 };
  };
  for (const [w, h] of sizes) {
    const g0 = await open(w, h), ids = await g0.ev('["tour",...LESSONS.map(l=>l.id)]'), tag = `${eng} ${w}x${h}`.replace(' ', '-'), list = ids.filter(x => !only || only.includes(x)); await g0.context().close();
    const one = async id => {
      const g = await open(w, h), k = ids.indexOf(id) - 1; await g.ev('saveSet()'); const was = await data(g); await g.ev(k < 0 ? 'tourStart()' : `tOpen(${k})`); await g.waitForTimeout(900); await snap(g, `${tag}-${id}-00`);
      const fit = () => g.evaluate(() => { const v = innerWidth, l = [...document.querySelectorAll('#wel-root .w5-tx h1 em,#wel-root .w5-tx p,#wel-root .btn,#tour-x')].filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > v + 1 || r.top < -1 || r.bottom > innerHeight + 1; }); return l.map(e => e.textContent || e.id).join('|'); });
      let f = await fit(); ok(`${tag} ${id} first page fits`, !f, f || 'quiet'); await g.locator('#wel87-go').tap(); await g.waitForTimeout(300); const r = await play(g, id, tag); await g.waitForTimeout(900);
      ok(`${tag} ${id} to the end`, !!r.s.page && !r.stuck, `${r.seen.length} steps${r.stuck ? ' STUCK at ' + (r.s.i + 1) + ' ' + JSON.stringify(r.s) + ' ' + await g.ev('T&&T.steps[T.i]&&T.steps[T.i].p') + ' tab ' + await g.ev('tab') : ''}`);
      if (r.s.page) { f = await fit(); ok(`${tag} ${id} last page fits`, !f, f || 'quiet'); await snap(g, `${tag}-${id}-99`); } if (r.stuck) await snap(g, `${tag}-${id}-stuck`);
      await g.ev('tourEnd()'); await g.waitForTimeout(400); const now = await data(g), strip = x => x.replace(/\["pato-lite","[^"]*"\],?/, ''), /* the app's own mark for a slow device, not the student's */ df = strip(now) === strip(was) ? '' : now.slice(0, 900) + ' < ' + was.slice(0, 900); ok(`${tag} ${id} saved data is the same`, strip(now) === strip(was), df || 'quiet'); ok(`${tag} ${id} no errors`, !g.errs.length, g.errs[0] || 'quiet'); await g.context().close();
    };
    await many(list, 4, one);
  }
  if (!only || only[0] === 'more') { /* stop and go on, the dots, Back, a turn */
    const g = await open(393, 852); await g.ev('tOpen(5)'); await g.waitForTimeout(600); await g.locator('#wel87-go').tap(); await g.waitForTimeout(400); await play(g, 'pump', eng + '-stop', 5); await g.locator('#tour-x').tap(); await g.waitForTimeout(700);
    const m = await g.evaluate(() => [...document.querySelectorAll('#tour-menu [data-tm]')].map(e => e.innerText.replace(/\s+/g, ' ').trim())); ok(`${eng} the three dots: Voice, Words, Close tutorial`, /Voice.*Soon/.test(m[0]) && /Words.*On/.test(m[1]) && m[2] === 'Close tutorial', m.join(', ')); await snap(g, eng + '-dots'); await g.locator('#tour-menu [data-tm]').nth(0).tap(); await g.waitForTimeout(700); ok(`${eng} Voice says it comes later`, /voice later|Voice|later/.test(await g.evaluate(() => document.body.innerText))); await snap(g, eng + '-voice'); await g.waitForTimeout(400); await g.locator('#tour-x').tap(); await g.waitForTimeout(700);
    await g.locator('#tour-menu [data-tm]').nth(2).tap(); await g.waitForTimeout(600); ok(`${eng} Close tutorial goes back to the list`, await g.ev('!T&&!PRAC&&tab==="howto"')); ok(`${eng} the list says Continue`, /Continue · 6 Pumps/.test(await g.evaluate(() => document.querySelector('#view').innerText))); await snap(g, eng + '-list');
    await g.locator('[data-do="lesgo"]').tap(); await g.waitForFunction(() => window.__ev('T&&!T.run&&!T.busy'), null, { timeout: 15000 }); ok(`${eng} it goes on at the same step`, await g.ev('T.i') === 5 && await g.ev('tab') === 'calc', String(await g.ev('T.i'))); await g.ev('keyBack()'); await g.waitForTimeout(400); ok(`${eng} the phone's Back closes it`, await g.ev('!T&&!PRAC'));
    await g.ev('tOpen(7)'); await g.waitForTimeout(600); await g.locator('#wel87-go').tap(); await g.waitForTimeout(400); await play(g, 'scores', eng + '-turn', 5); await g.setViewportSize({ width: 852, height: 393 }); await g.waitForTimeout(1500); const r = await play(g, 'scores', eng + '-turned'); ok(`${eng} the phone is turned halfway: still to the end`, !!r.s.page, JSON.stringify(r.s)); ok(`${eng} no errors`, !g.errs.length, g.errs[0] || '');
  }
  await b.close();
});
/* every step has its line in the voice script. Steps with the same words (typing one number) share a line */
const D = path.join(import.meta.dirname, '../DOCS/LESSON SCRIPTS'), src = fs.readFileSync(path.join(import.meta.dirname, '../PARTS/lessons.js'), 'utf8').split('/* the picture on')[0], f = new Function(src + ';return [["tour",TOUR],...LESSONS.map(l=>[l.id,l.steps])]')(), fl = fs.existsSync(D) ? fs.readdirSync(D) : [];
for (const [id, st] of f) { const u = st.filter((x, k) => !k || x.p !== st[k - 1].p), n = fl.find(x => x.toLowerCase().endsWith(' ' + id + '.txt')), t = n ? fs.readFileSync(path.join(D, n), 'utf8') : '', tags = [...t.matchAll(/^\[(\w+)\]/gm)].map(x => x[1]).join(); ok(`script ${id}: a line for each step`, tags === ['p', ...u.map((_, i) => i), 'z'].join(), tags || 'no file, needs ' + u.length); ok(`script ${id}: never says tap, no long dash`, !/\btaps?\b|\u2014/i.test(t), 'quiet'); }
end();
