/* sol6.js: Drills and the four Tools. The questions, the checking and the scores come from PatoDrills. */
const RUN_K = "psolv_run_v2";
const BN = { conv: ["Change units", "swap"], oral: ["Tablets and syrups", "pill"], parent: ["Injections and powders", "syringe"], pedia: ["Children's doses", "baby"], iv_gtt: ["Drops per minute", "drop"], iv_pump: ["Pumps and blood", "pump"], crit_ob: ["ICU and OB drips", "heart"], conc: ["Dilutions and mEq", "beaker"], specialty: ["Burns, OB, ABG, scores", "list"] };
/* the three kinds of mistake */
const KIND = { Conceptual: ["Concept", "The formula or the plan"], "Unit Conversion": ["Units", "mg and mcg, lb and kg, hours and minutes"], "Computational & Rounding": ["Rounding", "The arithmetic and the last step"] };
const WHY = { metric_1000x: "Your answer is 1,000 times off. Check mg and mcg, or g and mg.", lb_kg_2_2x: "This is what you get with pounds. Change lb to kg first: divide by 2.2.", decimal_10x: "The decimal point is one place off.", drop_factor_confusion: "This is the answer for another tubing. Read the drop factor in the question.", formula_inversion: "It is upside down. Put what is ordered on top, and what is in stock below.", day_vs_dose_freq: "Check if the question asks for one dose or for the whole day.", rounding_error: "Your steps are right. Look at the rounding again.", empty_input: "No answer yet.", comma_blocked: "Use a period, not a comma.", invalid_number: "This is not a number.", tjc_missing_leading_zero: "Write a zero before the point: 0.5, not .5", tjc_trailing_zero: "No zero at the end: 5, not 5.0", general_conceptual: "Look at the steps and find where yours is different.", general_unitConversion: "Look at the units in the steps.", general_computational: "Look at the arithmetic in the steps." };
const whyOf = (it, g) => it.kind === "trap" ? it.explanation : WHY[g.pattern] || WHY.general_conceptual;
const trapT = s => s.replace(/^Trap \d+: /, "").replace(/\s*\((?:V\d|M-)[^)]*\)/g, "");

/* ---------- the Drills page */
function renderDrills() {
  mainBar("Drills"); const st = PatoDrills.getStats(), r = rd(RUN_K, {}), left = r.items && r.items.length && r.at < r.items.length && !(r.mode === "daily") ? r : null;
  const d = st.domains, sum = d.conceptual + d.unitConversion + d.computational, best = Math.max(d.conceptual, d.unitConversion, d.computational);
  const A = `${dayCard()}
    <section class="agroup">${left ? row("runback", IC.play, "Continue", `${left.title}, ${left.at + 1} of ${left.items.length}`) : ""}${row("trap", IC.alert, "Find the mistake", "A solved problem with one wrong step")}${row("exam", IC.clock, "Exam", "20 questions, 20 minutes, answers at the end")}</section>
    ${sum ? `${head("Your mistakes")}<section class="card nx-c sv-ms">${[["Conceptual", d.conceptual], ["Unit Conversion", d.unitConversion], ["Computational & Rounding", d.computational]].map(([k, n]) => `<div class="sv-mt"><span><b>${KIND[k][0]}</b><small>${KIND[k][1]}</small></span><b>${n}</b><i><u style="width:${best ? Math.round(n / best * 100) : 0}%"></u></i></div>`).join("")}</section>` : ""}`;
  const B = `${head("Practice one topic")}<section class="agroup">${st.buckets.map(b => `<button type="button" class="arow-btn" data-topic="${b.id}"><span class="pst">${ico(IC[BN[b.id][1]], 17)}</span><span class="am"><b>${BN[b.id][0]}</b>${b.attempts ? `<small>${b.correct} of ${b.attempts} right</small>` : ""}</span><span class="rval">${b.attempts ? `<b>${b.pct}%</b>` : ""}${ico(IC.chev, 16)}</span></button>`).join("")}</section>`;
  V().innerHTML = isSplit() ? `<div class="nx-split half"><div class="nx-l">${A}</div><div class="nx-r">${B}</div></div>` : `<div class="nx-body">${A}${B}</div>`;
}

/* ---------- one run. ans: what was typed or picked, g: how it was checked */
let R = null, runT = 0;
const LIVE = () => R && !R.done, exam = () => R.mode === "exam";
const saveRun = () => wr(RUN_K, R.done ? {} : { mode: R.mode, b: R.b, title: R.title, items: R.items, ans: R.ans, g: R.g, at: R.at, left: R.left, d: R.d });
function startRun(mode, b, items) {
  const D = PatoDrills, many = (n, f) => Array.from({ length: n }, (_, k) => f(k));
  const pick = () => (mode === "daily" ? D.buildDaily5() : mode === "exam" ? D.buildExam(20) : mode === "trap" ? many(D.TRAP_COUNT, k => D.generateTrap(k)).sort(() => Math.random() - .5).slice(0, 5) : many(5, () => D.generate(b, "guided"))); items = items || (PRAC ? tSame(pick).slice(0, 2) : pick());
  R = { mode, b, items, at: 0, ans: [], g: [], v: "", left: mode === "exam" ? 1200 : 0, d: today(), title: mode === "daily" ? "Daily 5" : mode === "exam" ? "Exam" : mode === "trap" ? "Find the mistake" : mode === "again" ? "My mistakes" : BN[b][0] }; saveRun(); if (tab === "run") { showScreen(); scrollTo(0, 0); waveRun(); } else go("run"); clock();
}
function resumeRun() { const r = rd(RUN_K, {}); if (!r.items) return; R = Object.assign({ v: "" }, r); R.v = R.ans[R.at] || ""; go("run"); clock(); }
const daily = () => { const r = rd(RUN_K, {}); if (r.mode === "daily" && r.d === today() && r.at > 0) resumeRun(); else startRun("daily"); };
function clock() { clearInterval(runT); if (!LIVE() || !exam()) return; const end = Date.now() + R.left * 1000; runT = setInterval(() => { if (!LIVE() || tab !== "run") { clearInterval(runT); return; } R.left = Math.max(0, Math.round((end - Date.now()) / 1000)); const e = $("#run-clk"); if (e) { e.textContent = clkTx(); e.classList.toggle("low", R.left < 120); } if (!R.left) { toast("Time is up", "warn"); finishRun(); } }, 500); }
const clkTx = () => `${Math.floor(R.left / 60)}:${String(R.left % 60).padStart(2, "0")}`;
const cur = () => R.items[R.at], seen = () => !!R.g[R.at], runPad = () => LIVE();
function renderRun() {
  if (R.done) { renderResult(); return; } const it = cur(), n = R.items.length, trap = it.kind === "trap", g = !exam() && R.g[R.at];
  bar(backBtn() + titleBar(R.title).replace("ab-title", "ab-title sm"), exam() ? `<span class="sv-clk${R.left < 120 ? " low" : ""}" id="run-clk">${clkTx()}</span>` : moonBtn());
  const q = `<div class="sv-pr"><div class="hd-q-bar"><i style="--p:${(R.at + (g ? 1 : 0)) / n}"></i></div><span>${R.at + 1} of ${n}</span></div>
    <section class="sv-q" id="run-q"><h2>${esc(!trap ? it.title : g ? trapT(it.title) : "Which step is wrong?")}</h2><p>${esc(nice(trap ? it.prompt.replace(/ ?Tap the (?:broken|wrong)[^.!]*[.!]/i, "") : it.prompt))}</p>${trap ? "" : `<div class="sv-al${g ? g.ok ? " ok" : " no" : ""}" aria-live="polite"><b class="${R.v === "" ? "no-v" : ""}">${R.v === "" ? '<i class="sv-cur"></i>' : esc(R.v)}</b><span>${esc(nice(it.unit))}</span></div>`}</section>
    ${trap ? `<section class="agroup sv-tr">${it.steps.map((s, k) => `<button type="button" class="arow-btn${g || exam() ? g ? k === it.errorStepIndex ? " ok" : k === +R.ans[R.at] ? " no" : "" : k === +R.v && R.v !== "" ? " sel" : "" : ""}" data-trap="${k}"${g ? " disabled" : ""}><span class="nx-num">${k + 1}</span><span class="am"><b>${esc(nice(s.replace(/^Step \d+: /, "")))}</b></span></button>`).join("")}</section>` : ""}
    ${g ? fbHTML(it, g) : ""}`;
  V().innerHTML = `<div class="sv-cp sv-run"><div class="sv-m">${q}</div>${!sidePad() ? "" : `<div class="sv-k">${runPadHTML()}</div>`}</div>`;
}
const ansOf = it => it.kind === "trap" ? `Step ${it.errorStepIndex + 1}` : nice(it.expectedDisplay + (it.unit ? " " + it.unit : ""));
const fbHTML = (it, g) => `<section class="sv-fb" data-ok="${g.ok ? 1 : 0}" role="status"><b>${ico(g.ok ? IC.check : IC.close, 18)}${g.ok ? "Right" : "Not yet"}${g.ok ? "" : `<em>${(KIND[g.domain] || KIND.Conceptual)[0]}</em>`}</b>${g.ok && it.kind !== "trap" ? "" : `<p>${esc(nice(whyOf(it, g)))}</p>`}${g.ok ? "" : `<p>The answer is <strong>${esc(ansOf(it))}</strong></p>`}</section>`;
/* under the question: the keypad, then Steps and Next */
const RKEYS = () => KEYS.map(k => k[0] === "=" ? ["ok", exam() ? "Next" : "Check", exam() ? "Next question" : "Check the answer", "eq"] : k[0] === "00" ? ["skip", "Skip", "Skip this one"] : k);
function runPadHTML() {
  if (!R || R.done) return ""; const it = cur();
  if (seen() && !exam()) return `<div class="sv-nx"><button type="button" class="btn ghost" data-do="runsteps">${ico(IC.steps, 17)}<span>Steps</span></button><button type="button" class="btn" data-do="runnext">${R.at + 1 < R.items.length ? "Next" : "See my result"}</button></div>`;
  if (it.kind === "trap") return exam() ? `<div class="sv-nx one"><button type="button" class="btn" data-do="runnext"${R.v === "" ? " disabled" : ""}>Next</button></div>` : "";
  return `<div class="sv-pad" role="group" aria-label="Keypad">${RKEYS().map(([k, l, a, c]) => `<button type="button" class="sv-key${c ? " " + c : ""}${k === "ok" && R.v !== "" ? " lit" : ""}" data-k="${k}"${a ? ` aria-label="${a}"` : ""}>${k === "del" ? ico(l, 21) : l || k}</button>`).join("")}</div>`;
}
function runDraw() { const y = scrollY; renderRun(); drawPad(); scrollTo(0, y); }
function runKey(k) {
  const it = cur(); if (!it || it.kind === "trap" || seen() && !exam()) { if (k === "ok" && seen()) runNext(); return; } buzz(8); let v = R.v;
  if (k === "ok") { if (v === "") { buzz(24); const e = $(".sv-al"); if (e && animOn()) e.animate([{ transform: "none" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 240 }); return; } if (exam()) runNext(); else check(); return; }
  if (k === "skip") { R.v = ""; if (exam()) runNext(); else { R.ans[R.at] = ""; check(); } return; }
  if (k === "del") v = v.slice(0, -1); else if (k === "C") v = ""; else if (k === ".") { if (v.includes(".")) return; v = (v || "0") + "."; } else if ((v + k).length > 10) return; else v = v === "0" ? (k === "00" ? "0" : k) : v === "" && k === "00" ? "0" : v + k;
  R.v = v; const e = $(".sv-al b"); if (e) { e.className = v === "" ? "no-v" : ""; e.innerHTML = v === "" ? '<i class="sv-cur"></i>' : esc(v); }
}
/* PatoDrills checks it and keeps the score. It is asked once for each answer */
const gradeOf = (it, v) => { const g = PatoDrills.grade(it, it.kind === "trap" ? (v === "" ? -1 : +v) : v.replace(/\.$/, "")); return { ok: g.ok, domain: g.domain, pattern: g.pattern }; };
function check() { R.ans[R.at] = R.v; const g = R.g[R.at] = gradeOf(cur(), R.v); buzz(g.ok ? 14 : 30); saveRun(); runDraw(); const f = $(".sv-fb"); if (f) { waveEl(f); const b = HTML.classList.contains("has-pad") ? $("#pad").offsetTop : innerHeight; if (f.getBoundingClientRect().bottom > b) f.scrollIntoView({ block: "nearest", behavior: animOn() ? "smooth" : "auto" }); } }
function pickTrap(k) { if (seen() && !exam()) return; R.v = String(k); if (exam()) { buzz(10); runDraw(); } else check(); }
function runNext() { if (exam()) R.ans[R.at] = R.v; if (R.at + 1 >= R.items.length) { finishRun(); return; } R.at++; R.v = R.ans[R.at] || ""; saveRun(); showScreen(); scrollTo(0, 0); waveRun(null, ".sv-pr"); }
function finishRun() {
  clearInterval(runT); if (exam()) R.items.forEach((it, k) => { R.g[k] = gradeOf(it, R.ans[k] || ""); }); R.done = 1; if (R.mode === "daily") { appSt.day = { d: today(), ok: R.g.filter(g => g && g.ok).length }; appSt.days = Object.fromEntries([...Object.entries(appSt.days || {}), [appSt.day.d, appSt.day.ok]].slice(-400)); saveSt(); } saveRun(); showScreen(); scrollTo(0, 0); waveRun();
}
const wrongs = () => R.items.filter((_, k) => !(R.g[k] && R.g[k].ok));
function renderResult() {
  bar(backBtn() + titleBar(R.title).replace("ab-title", "ab-title sm"), moonBtn()); const n = R.items.length, w = wrongs(), ok = n - w.length, by = {}; R.g.forEach((g, k) => { if (g && !g.ok) { const d = (KIND[g.domain] || KIND.Conceptual)[0]; by[d] = (by[d] || 0) + 1; } });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0], w1 = w.find(x => x.calcId && F[x.calcId]), tp = w[0] && w[0].bucketId;
  const A = `<section class="card nx-empty sv-res"><span class="nx-pet" data-buddy="empty"></span><b class="sv-big">${ok} of ${n}</b><small>${w.length ? top && !Object.entries(by).some(x => x !== top && x[0] !== top[0] && x[1] === top[1]) ? `Most of your mistakes are in ${top[0].toLowerCase()}.` : "Look at the ones you missed." : "All right. Well done."}</small>${w.length ? `<div class="sv-kd">${Object.keys(KIND).map(k => KIND[k][0]).map(k => `<span class="${by[k] ? "on" : ""}">${k}<b>${by[k] || 0}</b></span>`).join("")}</div>` : ""}${w.length ? btn2("Start over", "Try my mistakes again", "runover", "runwrong") : `<button type="button" class="btn wide" data-do="runover">Start over</button>`}</section>
    ${w.length ? `${head("Practice next")}<section class="agroup">${w1 ? crow(w1.calcId) : ""}${tp ? `<button type="button" class="arow-btn" data-topic="${tp}"><span class="pst">${ico(IC[BN[tp][1]], 17)}</span><span class="am"><b>${BN[tp][0]}</b><small>Five more questions</small></span><span class="rval">${ico(IC.chev, 16)}</span></button>` : ""}</section>` : ""}`;
  const B = `${head("Your answers")}<section class="agroup">${R.items.map((it, k) => `<button type="button" class="arow-btn sv-rv" data-rev="${k}"><span class="sv-mk ${R.g[k] && R.g[k].ok ? "ok" : "no"}">${ico(R.g[k] && R.g[k].ok ? IC.check : IC.close, 15)}</span><span class="am"><b>${esc(it.kind === "trap" ? trapT(it.title) : it.title)}</b><small>${it.kind === "trap" ? "Find the mistake" : `You: ${esc(R.ans[k] || "no answer")}${R.g[k] && R.g[k].ok ? "" : `. Answer: ${esc(ansOf(it))}`}`}</small></span><span class="rval">${ico(IC.chev, 16)}</span></button>`).join("")}</section>`;
  V().innerHTML = isSplit() ? `<div class="nx-split half"><div class="nx-l">${A}</div><div class="nx-r">${B}</div></div>` : `<div class="nx-body">${A}${B}</div>`; paintBuddy(V());
}
const revSheet = k => { const it = R.items[k], g = R.g[k]; openSteps(Object.assign({}, it.proof, { exactDisplay: it.expectedExact, roundingRule: it.roundingRule }), {}); $("#sheet-root .acard-gap").insertAdjacentHTML("afterbegin", `<p class="sv-rq">${esc(nice(it.prompt))}</p>${g && !g.ok ? fbHTML(it, g) : ""}`); };
/* leaving in the middle: the place is kept, so nothing is asked */
const runLeave = () => { clearInterval(runT); if (LIVE()) saveRun(); };

/* ---------- + Tools */
const TOOLS = [["check", IC.heart, "Patient checks", "Scores, pregnancy, newborn and labs"], ["math", IC.solve, "Basic math", "A plain calculator that keeps every digit"], ["conv", IC.swap, "Converter", "One amount in all its units at once"], ["taps", IC.tap, "Drop counter", "Tap with each drop and see the gtt/min"], ["ref", IC.book, "Reference", "Rounding, what never to write, look-alike names"]];
const openTools = () => openSheet("Tools", `<section class="agroup">${TOOLS.map(t => row(t[0] === "check" ? "check" : "tool-" + t[0], t[1], t[2], t[3])).join("")}</section>`);

let mx = "", mAns = "", mErr = "";
const MK = [["C", "C", "Clear", "fn"], ["("], [")"], ["÷", "÷", "Divide", "fn"], ["7"], ["8"], ["9"], ["×", "×", "Times", "fn"], ["4"], ["5"], ["6"], ["−", "−", "Minus", "fn"], ["1"], ["2"], ["3"], ["+", "+", "Plus", "fn"], ["."], ["0"], ["del", IC.del, "Delete", "fn"], ["=", "=", "Equals", "eq"]];
const mathPad = () => `<div class="sv-pad" role="group" aria-label="Keypad">${MK.map(([k, l, a, c]) => `<button type="button" class="sv-key${c ? " " + c : ""}" data-k="${k}"${a ? ` aria-label="${a}"` : ""}>${k === "del" ? ico(l, 21) : l || k}</button>`).join("")}</div>`;
const mScr = () => `<section class="sv-ans sv-mscr" role="status" aria-live="polite"><small>${esc(mx || "\u00a0")}</small><div class="sv-n"><b>${esc(mErr || mAns || "0")}</b></div></section>`;
function renderMath() { childBar("Basic math"); V().innerHTML = `<div class="sv-cp sv-mt5"><div class="sv-m">${mScr()}<div class="sv-ch sv-q5">${[["÷ 2.2", "lb to kg"], ["× 2.2", "kg to lb"], ["× 1000", "g to mg"], ["÷ 1000", "mg to g"], ["× 60", "hr to min"]].map(([a, t]) => `<button type="button" class="sv-c" data-mq="${a}"><span><small>${t}</small><b>${a}</b></span></button>`).join("")}</div></div>${!sidePad() ? "" : `<div class="sv-k">${mathPad()}</div>`}</div>`; }
function mathKey(k) {
  buzz(8); mErr = ""; const run = end => { if (!mx) { mAns = ""; return; } try { mAns = PatoMath.evalBasicExpr(mx).display; if (end) { mx = mAns.replace(/,/g, ""); } } catch (e) { if (end) mErr = e && e.name === "RangeError" ? "Cannot divide by 0" : "Check it"; } };
  if (k === "C") { mx = mAns = ""; } else if (k === "del") { mx = mx.slice(0, -1); run(); } else if (k === "=") run(1); else if (k.length > 1) { if (mx) { mx = `(${mx}) ${k}`; run(1); } } else { if (mx.length > 60) return; mx += k; run(); }
  const e = $(".sv-mscr"); if (e) e.outerHTML = mScr();
}

/* every unit is asked from the same exact math as the calculators */
let K = { c: "mass", v: "1", u: "g", lab: "creatinine" };
const KC = [["mass", "Medicine", ["g", "mg", "mcg"], "g"], ["weight", "Body weight", ["kg", "lb"], "kg"], ["volume", "Volume", ["L", "mL", "oz", "tbsp", "tsp"], "mL"], ["length", "Length", ["m", "cm", "in"], "cm"], ["temp", "Temperature", ["C", "F"], "C"], ["si_lab", "Lab results", [], ""]];
const kSolve = o => { try { const r = PatoMath.solveCalculator("unit_convert", o, policy()); return r.ok ? nice(r.primaryDisplay) : "–"; } catch (_) { return "–"; } };
function kRows() {
  if (!/\d/.test(K.v)) return `<p class="nx-none">Type a number</p>`; const v = K.v.replace(/\.$/, "");
  if (K.c === "si_lab") return `<section class="agroup">${Object.entries(SI_LAB).map(([k, [n, a, b]]) => `<div class="arow-btn sv-kr"><span class="am"><b>${n}</b><small>${a} to ${b}</small></span><span class="rval"><b>${esc(kSolve({ category: "si_lab", labTest: k, labDirection: "conv_to_si", value: v }))}</b>${uTx(b)}</span></div>`).join("")}</section>`;
  return `<section class="agroup">${KC.find(x => x[0] === K.c)[2].filter(u => u !== K.u).map(u => `<div class="arow-btn sv-kr"><span class="am"><b>${uTx(u)}</b></span><span class="rval"><b>${esc(kSolve({ category: K.c, fromUnit: K.u, toUnit: u, value: v }))}</b></span></div>`).join("")}</section>`;
}
const kBox = () => `<section class="sv-eq" id="k-box">${fld("Amount", `<div class="sv-f2"><div class="pick sv-b"><b>${esc(K.v)}<i class="sv-cur"></i></b></div>${K.c === "si_lab" ? "" : `<button type="button" class="pick sv-u" data-ku aria-haspopup="dialog" aria-label="Unit, ${uTx(K.u)}"><span>${uTx(K.u)}</span>${ico(IC.down, 15)}</button>`}</div>`, 1)}</section>`;
function renderConv() { childBar("Converter"); V().innerHTML = `<div class="sv-cp"><div class="sv-m">${chips("kc", KC.map(x => [x[0], x[1]]), v => v === K.c)}${kBox()}<div id="k-rows">${kRows()}</div></div>${!sidePad() ? "" : `<div class="sv-k">${convPad()}</div>`}</div>`; }
/* only numbers: Next and = have no use here */
const convPad = () => `<div class="sv-pad" role="group" aria-label="Keypad">${KEYS.filter(k => k[0] !== "=").map(([k, l, a, c]) => `<button type="button" class="sv-key${c ? " tall " + c : ""}" data-k="${k}"${a ? ` aria-label="${a}"` : ""}>${k === "del" ? ico(l, 21) : l || k}</button>`).join("")}</div>`;
const kPut = () => { $("#k-box").outerHTML = kBox(); $("#k-rows").innerHTML = kRows(); };
function convKey(k) { buzz(8); let v = K.v; if (k === "del") v = v.slice(0, -1); else if (k === "C" || k === "next" || k === "=") { if (k !== "C") return; v = ""; } else if (k === ".") { if (v.includes(".")) return; v = (v || "0") + "."; } else if (v.length > 8) return; else v = v === "0" ? (k === "00" ? "0" : k) : v === "" && k === "00" ? "0" : v + k; K.v = v; kPut(); }

let tps = [], tpB = 0, tpGo = "";
const tpTx = () => { const t = +tpGo, d = tpB - t; return !tpB ? tps.length ? `${3 - tps.length} more` : "Tap at least 3 times" : t > 0 ? Math.abs(d) <= 2 ? "Right on the order" : d > 0 ? `${d} too fast. Close the clamp a little` : `${-d} too slow. Open the clamp a little` : "Type the order to compare"; };
/* the needle: the order is in the middle, half of it at the left end, one and a half at the right end */
const tpAt = () => tpB && +tpGo > 0 ? Math.max(3, Math.min(97, 50 + (tpB / +tpGo - 1) * 100)) : 50;
function tpPut() { $("#tp-n").textContent = tpB || "0"; $("#tp-t").textContent = tpTx(); const s = $(".sv-sc"); s.dataset.s = !tpB || !(+tpGo > 0) ? "" : Math.abs(tpB - +tpGo) <= 2 ? "ok" : "no"; s.style.setProperty("--p", tpAt() + "%"); $("#tap-go").style.setProperty("--n", tps.length); }
function renderTaps() { childBar("Drop counter"); V().innerHTML = `<div class="sv-tp"><section class="hero-duty sv-th"><div class="hd-top"><span class="hd-loc">Drops per minute</span></div><div class="hd-mid"><div class="hd-big"><b id="tp-n"></b><span>gtt/min</span></div></div><div class="sv-sc" aria-hidden="true"><div><i></i></div><span>Slow</span><span>Order</span><span>Fast</span></div><p id="tp-t" role="status"></p></section><section class="sv-eq sv-to"><div class="field sv-f"><label class="flabel" for="tp-o">Ordered, gtt/min</label><div class="sv-f2"><input type="text" inputmode="numeric" id="tp-o" value="${esc(tpGo)}" maxlength="3" placeholder="For example 31" autocomplete="off"><button type="button" class="btn ghost" data-do="tapreset">${ico(IC.redo, 16)}<span>Start again</span></button></div></div></section><button type="button" class="sv-tap" id="tap-go">${ico(IC.drop, 44)}<b>Tap</b><span>with each drop</span></button></div>`; tpPut(); }
function tapDrop() {
  const n = performance.now(); if (tps.length && n - tps[tps.length - 1] > 10000) tps = []; tps.push(n); if (tps.length > 10) tps.shift(); if (tps.length > 2) tpB = Math.round((tps.length - 1) / ((n - tps[0]) / 60000)); buzz(14);
  const b = $("#tap-go"); tpPut(); if (animOn()) b.querySelector("svg").animate([{ transform: "translateY(-10px)", opacity: .3 }, { transform: "none", opacity: 1 }], { duration: 220 });
}
const REF = [["Round like this", [["Below 1 mL", "2 decimals, 0.467 is 0.47 mL"], ["1 mL and up", "1 decimal, 1.74 is 1.7 mL"], ["Drops", "Whole drops, 31.25 is 31 gtt/min"], ["Children", "Never round up over the safe maximum"], ["Tablets", "Half only on a score line. ER and coated: never"]]],
  ["Never write", [["U or u", "units"], ["IU", "International Units"], ["QD, QOD", "daily, every other day"], ["5.0", "5"], [".5", "0.5"], ["MS, MSO4", "morphine sulfate"], ["MgS" + "O4", "magnesium sulfate"]]],
  ["Look-alike names", [["DOBUTamine", "DOPamine"], ["niCARdipine", "NIFEdipine"], ["predniSONE", "prednisoLONE"], ["hydrALAZINE", "hydrOXYzine"], ["Calcium chloride", "calcium gluconate, 3 times weaker"]]],
  ["Formulas", [["Dose", "ordered ÷ in stock × per"], ["Drops per minute", "mL × drop factor ÷ minutes"], ["Pump", "mL ÷ hours"], ["Body surface", "√(cm × kg ÷ 3600)"], ["Child's daily fluid", "100, 50, 20 mL per kg"]]],
  ["Stop and ask", [["Insulin drip", "potassium below 3.5"], ["Potassium, small vein", "over 10 mEq an hour or 40 mEq in a liter"], ["Small vein", "over 900 mOsm/L"], ["Late IV", "more than 25% faster than ordered"]]]];
function renderRef() { childBar("Reference"); V().innerHTML = `<div class="sv-ref">${REF.map(([t, l]) => `<div><h3 class="section-title">${t}</h3><section class="card nx-c">${l.map(([a, b]) => `<div class="nx-kv${t === "Never write" ? " bad" : ""}"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join("")}</section></div>`).join("")}</div>`; }
