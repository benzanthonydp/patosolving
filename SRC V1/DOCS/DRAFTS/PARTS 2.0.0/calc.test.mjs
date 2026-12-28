/* every calculator without a screen: node calc.test.mjs */
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
const N = path.dirname(fileURLToPath(import.meta.url)), P = path.join(N, "../../../PARTS");
const w = { console, Date, JSON, Math, BigInt, matchMedia: () => ({ matches: false }), addEventListener() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } }; w.window = w; w.globalThis = w; vm.createContext(w);
const stub = "const ico=()=>'',IC={},$=()=>null,HTML={},esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\"/g,'&quot;');let settings={pedsRounding:'halfUpSdrLock',ivCatchupCapPct:25,morseHighCutoff:45,adultPumpDecimals:0,proofMethod:'formula'};let layNow='one';const isSplit=()=>false,SRC={},seg=()=>'',n2=(n,w)=>n+' '+w;let tab='calc',pins=[],appSt={recentCalcs:[]};const runPad=()=>false;";
const js = ["math_core.js", "math_safety.js", "math_formulas.js"].map(f => fs.readFileSync(path.join(P, f), "utf8")).join("\n");
vm.runInContext(js, w); vm.runInContext(stub + fs.readFileSync(path.join(N, "sol3.js"), "utf8") + "\n" + fs.readFileSync(path.join(N, "sol5.js"), "utf8") + "\nglobalThis.T={CALC_IDS,newInputs,inputsFor,missing,boxesOf,rowKeys,chOf,policy,stateOf,ansHTML,cpHTML,partsOf,secOf,notesOf,answerText,typedText,exName,kindOf,optsOf,setIn,set:(id,i,r)=>{C={id,i,f:'',r,bad:''}},nice,HOLDS};", w);
const T = w.T, M = w.PatoMath, bad = [], out = []; let n = 0, holds = 0;
for (const id of T.CALC_IDS) {
  const c = M.getCalculator(id), e = T.newInputs(id);
  if (T.boxesOf(id, e).length && !T.missing(id, e) && id !== "iv_osmolarity") bad.push(id + ": opens with nothing missing");
  for (const p of c.presets) {
    n++; const i = T.newInputs(id); Object.keys(p.inputs).forEach(k => { if (c.fields.some(f => f.key === k)) i[k] = String(p.inputs[k]); });
    const m = T.missing(id, i); if (m) bad.push(`${id} "${p.label}": still missing ${m}`);
    const a = M.solveCalculator(id, p.inputs, T.policy()), b = M.solveCalculator(id, T.inputsFor(id, i), T.policy()), s = r => JSON.stringify([r.ok, r.primaryDisplay, r.unit, r.exactDisplay, (r.alerts || []).map(x => x.code)]);
    if (s(a) !== s(b)) bad.push(`${id} "${p.label}": page ${s(b)} engine ${s(a)}`);
    T.set(id, i, b); const h = T.ansHTML().replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), st = T.stateOf(b);
    if (st === "hold") { holds++; const nums = (b.primaryDisplay + " " + b.secondaryDisplay + " " + b.exactDisplay).match(/\d[\d,]*\.\d+|\d[\d,]*/g) || [], rule = JSON.stringify(Object.values(T.HOLDS)); for (const x of nums) if (new RegExp("(^|[^\\d.,])" + x.replace(".", "\\.") + "($|[^\\d.,])").test(h + T.answerText(id, b)) && !new RegExp("(^|[^\\d.])" + x + "($|[^\\d.])").test(rule) && x !== "25") bad.push(`${id} "${p.label}": the HOLD card shows ${x}`); }
    else if (st !== "ok") bad.push(`${id} "${p.label}": ${st}`);
    if (/M-\d|undefined|NaN|MgSO4|\[object/.test(h)) bad.push(`${id}: odd words: ${h}`);
    out.push(`${id} | ${T.exName(p.label)} | ${T.answerText(id, b)} | ${T.secOf(b).join(" / ")} | ${T.typedText(id, i)}`);
  }
  /* every choice draws a page without a crash */
  for (const k of [...T.chOf(id, e), ...T.boxesOf(id, e).filter(k => T.kindOf(id, k, e) === "pick")]) for (const v of T.optsOf(id, k, e)) { const i = T.newInputs(id); T.setIn(id, i, k, v); T.set(id, i, null); const h = T.cpHTML(); if (/undefined|NaN|\[object/.test(h)) bad.push(`${id} ${k}=${v}: undefined on the page`); T.missing(id, i); }
}
if (process.argv[2]) console.log(out.join("\n")); console.log(`${n} examples, ${holds} holds`); if (bad.length) { console.log("FAIL\n" + bad.join("\n")); process.exit(1); } console.log("PASS");
