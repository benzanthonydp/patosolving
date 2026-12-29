// Every example of the math part (the 54 golden ones are in it), put in by real touches on the calculator pages. The screen must say what PatoMath says.
// A HOLD: its number is nowhere but in the Steps. A changed box takes the old answer away. A button behind the keypad or a bar fails here, because the finger cannot reach it.
// node calc_ui.mjs [chromium,webkit] [WxH,WxH] [calculator,calculator]
import { serve, launch, phone, report, many, sl } from './pw.mjs';
const A = process.argv.slice(2), sizes = (A[1] || '360x740').split(',').map(x => x.split('x').map(Number)), only = A[2] ? A[2].split(',') : null, { ok, end } = report(), url = await serve(); let done = 0, holds = 0;
await many((A[0] || 'chromium').split(','), 2, async eng => {
  const b = await launch(eng);
  for (const [w, h] of sizes) {
    const g0 = await phone(b, url, w, h), all = JSON.parse(await g0.ev('JSON.stringify(CALC_IDS.flatMap(id=>PatoMath.getCalculator(id).presets.map((p,n)=>[id,n,p.label])))')); await g0.context().close(); const list = all.filter(x => !only || only.includes(x[0]));
    const at = eng === 'webkit' ? 2 : 5; /* more pages at once are too slow in Safari's engine here */ const groups = Array.from({ length: at }, (_, k) => list.filter((_, i) => i % at === k));
    await many(groups, at, async grp => {
      const g = await phone(b, url, w, h, { seed: { psolv_settings_v1: JSON.stringify({ anim: 'off', asked: 1, toured: 1 }) } }), J = async x => JSON.parse(await g.ev(`JSON.stringify(${x})`)); let last = { x: 0, y: 0, t: 0 }; const tap = async q => { const e = g.locator(q).first(); await e.evaluate(x => { if (!x.matches('.sv-key')) x.scrollIntoView({ block: 'center' }); }, null, { timeout: 4000 }); await sl(40); /* out from under the keypad first, as a finger does */ const r = await e.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (!q.startsWith('.sv-key') && (last.pick || Math.abs(x - last.x) < 40 && Math.abs(y - last.y) < 40)) await sl(Math.max(0, 370 - (Date.now() - last.t))); /* the app ignores a second tap on the same spot within 350 ms on purpose */ await e.tap({ timeout: 4000 }); if (!q.startsWith('.sv-key')) last = { x, y, t: Date.now(), pick: q.includes('data-pick') }; };
      for (const [id, n, label] of grp) {
        const t = `${eng} ${w}x${h} ${id} ${label}`; try {
          await g.ev(`closeSheet(true);closeGooeyMenu(true);C=null;go("${await g.ev(`TAB_OF["${id}"]`)}")`); await tap(`#view [data-calc="${id}"]`); await g.waitForFunction(x => window.__ev('C&&C.id') === x, id); 
          const want = await J(`(()=>{const i=newInputs("${id}"),p=PatoMath.getCalculator("${id}").presets[${n}].inputs;Object.keys(p).forEach(k=>{if(defOf("${id}",k))i[k]=String(p[k])});const r=PatoMath.solveCalculator("${id}",inputsFor("${id}",i),policy());return{i,r,s:stateOf(r),parts:partsOf(r)?partsOf(r).flat().filter(Boolean):[nice(r.primaryDisplay)]}})()`), i = want.i;
          const choose = async (q, k) => { if (await g.ev(`C.i[${JSON.stringify(k)}]`) === i[k]) return; await tap(q); await g.waitForSelector('#sheet-root [data-pick]'); const at = await J(`((${rowsHas}))(${JSON.stringify(id)},${JSON.stringify(k)},${JSON.stringify(i[k])})`); await tap(`#sheet-root [data-pick="${at}"]`); await g.waitForFunction(() => !document.querySelector('#sheet-root').firstChild); };
          const rowsHas = `(id,k,v)=>rowKeys(id,C.i).includes(k)?rowsOf(id,k,C.i).findIndex(x=>x[0]===v):optsOf(id,k,C.i).indexOf(v)`;
          for (let round = 0; round < 2; round++) for (const k of await J(`chOf("${id}",C.i)`)) await choose(`.sv-cp [data-c="${k}"]`, k);
          for (const k of await J(`rowKeys("${id}",C.i)`)) await choose(`.sv-cp [data-r="${k}"]`, k);
          for (const k of await J(`boxesOf("${id}",C.i)`)) {
            const kd = await g.ev(`kindOf("${id}","${k}",C.i)`), u = await J(`unitOf("${id}","${k}",C.i).k||""`), v = i[k]; if (u) await choose(`.sv-cp [data-u="${u}"]`, u);
            if (kd === 'pick') { if (v) await choose(`.sv-cp [data-c="${k}"]`, k); continue; } if (await g.ev(`C.i["${k}"]`) === v) continue;
            await tap(`.sv-cp [data-b="${k}"]`); if (kd === 'date') { const [y, m, d] = v.split('-').map(Number); await g.waitForSelector('#sv-mon'); await g.evaluate(x => { for (let z = 0; z < 400; z++) { const o = window.__ev('mo') - x; if (!o) break; document.querySelector(`#sv-mon [data-mo="${o > 0 ? -1 : 1}"]`).click(); } }, y * 12 + m - 1); await tap(`#sv-mon [data-day="${v}"]`); await g.waitForFunction(() => !document.querySelector('#sheet-root').firstChild); continue; }
            if (await g.ev(`C.i["${k}"]`) !== '') await tap('.sv-key[data-k="C"]'); for (const c of v.replace(/,/g, '')) { if (c === ':') continue; await tap(`.sv-key[data-k="${c}"]`); }
          }
          const drug = await g.ev(`!!$("#cp-drug")`); if (drug && i.drugName) await g.locator('#cp-drug').fill(i.drugName), await g.keyboard.press('Enter');
          if (await g.ev('!C.r')) await tap('.sv-key[data-k="="]'); await g.waitForFunction(() => window.__ev('!!C.r'));
          const s = await g.ev('stateOf(C.r)'), scr = await g.evaluate(() => document.querySelector('.sv-ans').innerText.replace(/\s+/g, ' ')), flat = x => x.replace(/\s+/g, ' '); ok(`${t}: state ${want.s}`, s === want.s, s === want.s ? 'quiet' : [s, scr, JSON.stringify(await J('C.i')), JSON.stringify(i)].join(' | '));
          if (want.s === 'ok') { const miss = want.parts.filter(p => !flat(scr).toLowerCase().includes(flat(p).toLowerCase())); ok(`${t}: the screen shows it`, !miss.length, miss.length ? miss + ' | ' + scr : 'quiet'); }
          if (want.s === 'hold') {
            holds++; ok(`${t}: the HOLD is one line first`, /HOLD/.test(scr) && !/What to do/.test(scr), 'quiet'); await tap('.sv-ans [data-do="holdopen"]'); await g.waitForSelector('.sv-why'); const op = await g.evaluate(() => document.querySelector('.sv-ans').innerText), card = await g.evaluate(() => document.querySelector('.sv-ans').outerHTML.replace(/<svg.*?<\/svg>/g, '').replace(/ data-\w+="[^"]*"/g, '')), all = await J('Object.values(C.i)'), txt = await g.ev('holdOf(C.r).join(" ")'), num = x => String(x).match(/\d[\d,]*\.?\d*/g) || [], secret = [...num(want.r.exactDisplay), ...num((/(?:Calculated:?|Order(?:ed)?:?|Exact:?) [^|(]*/i.exec(want.r.secondaryDisplay) || [''])[0])].map(x => x.replace(/,/g, '').replace(/\.$/, '')).filter(x => !all.includes(x) && !num(txt).includes(x));
            ok(`${t}: HOLD is said`, /HOLD/.test(scr) && /What to do/.test(op), 'quiet'); const tx = await g.ev('answerText(C.id,C.r)+typedText(C.id,C.i)'), leak = secret.filter(x => num(card).includes(x) || num(tx).includes(x)); ok(`${t}: no number outside the Steps`, !leak.length, leak.length ? leak + ' | ' + scr : 'quiet');
            await g.ev('saveLog()'); const lg = await g.ev('logs[0].summary'), isl = await g.evaluate(() => (document.querySelector('#island-host') || {}).innerText || ''); ok(`${t}: not in the log or the island`, /^HOLD/.test(lg) && !secret.some(x => num(lg).includes(x) || num(isl).includes(x)), 'quiet');
            await tap('.sv-ans [data-do="steps"]'); await g.waitForSelector('#st-in'); ok(`${t}: the Steps say Do not give`, /Do not give/.test(await g.locator('#st-in').innerText()), 'quiet'); await g.ev('closeSheet(true)');
          }
          const bx = await J(`boxesOf("${id}",C.i).filter(k=>kindOf("${id}",k,C.i)==="num")`); if (bx.length) { await tap(`.sv-cp [data-b="${bx[0]}"]`); await tap('.sv-key[data-k="C"]'); ok(`${t}: a changed box takes the answer away`, await g.ev('!C.r') && await g.evaluate(() => document.querySelector('.sv-ans').dataset.s) === '0', 'quiet'); }
          done++;
        } catch (e) { ok(t, false, String(e.message).split('\n').slice(0, 4).join(' ').slice(0, 300) + (String(e.stack).match(/calc_ui.mjs:\d+:\d+/g) || []).join() + ' ' + await g.ev('JSON.stringify([C&&C.i,!!(C&&C.r),!!_gMenu,tab])')); }
      }
      ok(`${eng} ${w}x${h} no errors`, !g.errs.length, g.errs[0] || 'quiet'); await g.context().close();
    });
  }
  await b.close();
});
console.log(done + ' examples put in, ' + holds + ' holds'); end();
