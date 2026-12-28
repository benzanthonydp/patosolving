/* sol5.js: the calculator page, the keypad, the HOLD card and the Steps. It shows what PatoMath answers and never calculates itself. */

/* ---------- what a calculator asks for. No screen here, so words.test.mjs and calc.test.mjs can run it alone */
const defs = id => PatoMath.getCalculator(id).fields, defOf = (id, k) => defs(id).find(f => f.key === k);
const val = (x, ...a) => typeof x === "function" ? x(...a) : x;
const lines = (id, i) => val(F[id].eq, i) || [], moreOf = (id, i) => val(F[id].more, i) || [], rowKeys = (id, i) => val(F[id].rows, i) || [];
const chOf = (id, i) => (F[id].ch || []).map(c => val(c, i)).filter(Boolean);
/* the boxes in the order they are read */
const keysIn = (id, t) => Array.isArray(t) ? t.flatMap(x => keysIn(id, x)) : defOf(id, t) ? [t] : [];
const boxesOf = (id, i) => [...new Set([...keysIn(id, lines(id, i)), ...keysIn(id, moreOf(id, i))])];
const isPick = (id, k) => defOf(id, k).type === "select" && (!UN[k] || k === "dropFactor");
const kindOf = (id, k, i) => k === "lmp" || k === "visitDate" ? "date" : k === "startTime" || (id === "unit_convert" && k === "value" && i.category === "military_time") ? "time" : isPick(id, k) ? "pick" : "num";
const unitOf = (id, k, i) => { const u = val(UN[k], i, id) || ""; return u[0] === "@" ? { k: u.slice(1), v: i[u.slice(1)] } : { v: u }; };
const canSkip = (id, k, i) => maySkip(id, k, i) || moreOf(id, i).flat(9).includes(k);
function newInputs(id) {
  const i = {}, keep = KEEP[id] || [], rows = Object.keys(RW).map(k => k.split(".").pop());
  defs(id).forEach(f => { i[f.key] = f.type === "select" || f.type === "bool" ? String(f.default == null ? (f.options || ["false"])[0] : f.default) : ""; });
  keep.forEach(k => { const f = defOf(id, k), p = PatoMath.getCalculator(id).presets[0].inputs[k]; i[k] = String(f && f.default != null ? f.default : p == null ? "" : p); });
  ["dropFactor"].forEach(k => { if (k in i) i[k] = ""; }); rowKeys(id, i).concat(id === "clinical_scores" || id === "bishop_score" ? defs(id).map(f => f.key).filter(k => rows.includes(k)) : []).forEach(k => { i[k] = ""; });
  return i;
}
/* a choice that changes what other boxes mean */
function setIn(id, i, k, v) {
  i[k] = v;
  if (id === "insulin_heparin" && k === "drugType") i.stockUnitsPerMl = { heparin: "10000", insulin_u100: "100", insulin_u500: "500" }[v];
  if (id === "crit_drip" && k === "doseUnit") i.drugAmtUnit = v.startsWith("units") ? "units" : i.drugAmtUnit === "units" ? "mg" : i.drugAmtUnit;
  if (id === "unit_convert" && k === "category" && CONV_UNITS[v]) { const d = { mass: ["g", "mg"], volume: ["L", "mL"], weight: ["lb", "kg"], length: ["in", "cm"], temp: ["C", "F"], concentration: ["%", "mg/mL"] }[v]; i.fromUnit = d[0]; i.toUnit = d[1]; i.value = ""; }
  if (id === "unit_convert" && k === "category") i.value = "";
  if (id === "unit_convert" && k === "fromUnit" && i.fromUnit === i.toUnit) i.toUnit = CONV_UNITS[i.category].find(u => u !== v);
  if (id === "unit_convert" && k === "toUnit" && i.fromUnit === i.toUnit) i.fromUnit = CONV_UNITS[i.category].find(u => u !== v);
}
const optsOf = (id, k, i) => id === "unit_convert" && (k === "fromUnit" || k === "toUnit") ? CONV_UNITS[i.category] || [] : defOf(id, k).type === "bool" ? ["false", "true"] : defOf(id, k).options || [];
const wordOf = (id, k, v) => v === "" ? "Choose" : String((OP[id + "." + k] || OP[k] || {})[v] || (k === "dropFactor" ? v : v));
const lblOf = (id, k) => LB2[id + "." + k] || LB[k] || k;
/* the first box that still needs something */
const missing = (id, i) => rowKeys(id, i).find(k => i[k] === "") || boxesOf(id, i).find(k => i[k] === "" && !canSkip(id, k, i)) || "";
/* what goes to PatoMath: a box that is not on the page is sent empty, so an old number in it cannot count */
function inputsFor(id, i) {
  const on = new Set([...boxesOf(id, i), ...rowKeys(id, i)]), o = {};
  defs(id).forEach(f => { const v = i[f.key]; o[f.key] = f.type === "bool" ? v === "true" : f.type === "number" || f.type === "text" ? on.has(f.key) || f.key === "drugName" ? v : "" : v === "" && f.default != null ? String(f.default) : v; });
  return o;
}
const policy = () => ({ pedsRounding: settings.pedsRounding, ivCatchupCapPct: +settings.ivCatchupCapPct, morseHighCutoff: +settings.morseHighCutoff, adultPumpDecimals: +settings.adultPumpDecimals });
/* 0 nothing yet, ok an answer, typed something typed is wrong, hold stop */
function stateOf(r) {
  if (!r) return "0"; const b = (r.alerts || []).find(a => a.tier === "block") || (r.alerts || [])[0]; if (r.ok && !r.halted && !(r.alerts || []).some(a => a.tier === "block")) return "ok";
  return b && TYPED[b.code] && !(r.alerts || []).some(a => HOLDS[a.code]) ? "typed" : "hold";
}
const holdOf = r => { const a = (r.alerts || []).find(x => HOLDS[x.code]), h = HOLDS[a ? a.code : "SAFETY_HALT"]; return h.map(s => s.replace("{cap}", settings.ivCatchupCapPct)); };
const nice = s => String(s == null ? "" : s).replace(/ ?\((?:V\d\d|M-\d)[^)]*\)/g, "").replace(/\b(?:Pass \d+ )?V\d\d[A-Z]?\d?(?:-REV)?:? ?/g, "").replace(/m\^2/g, "m²").replace(/\bPaCO2\b/g, "PaCO₂").replace(/ x /g, " × ").replace(/ ?-> ?/g, " → ").replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/\bsqrt\(/g, "√(").replace(/\bMg[S]O4\b/g, "magnesium sulfate").replace(/(\d) ([CF])\b/g, "$1 °$2").replace(/ \((?:WITHIN LIMIT|UNSAFE)\)/, "").replace(/\b\d{4}-\d\d-\d\d\b/g, dayTx);
const uTx = u => ({ C: "°C", F: "°F" })[u] || nice(u);
const unitR = r => r.unit && !(/[A-Za-z]/.test(r.primaryDisplay) && r.primaryDisplay.includes(r.unit)) ? uTx(r.unit) : ""; /* some answers have the unit in them already */
/* the answer: one number, or a few with a name each */
function partsOf(r) {
  const l = String(r.primaryDisplay).split(/ \| | \+ (?=(?:P2|IM): )/); if (l.length < 2) return null;
  return l.map(s => { const m = /^([^:]{1,28}): (.+)$/.exec(s); return m ? [PART[m[1]] || m[1], nice(m[2])] : ["", nice(s)]; });
}
/* the small line under it. What is about rounding or the formula goes to the Steps */
const SEC_NO = /half-up|\bdp\b|NIST|Tall Man|LASA|^Formula|Whole mL\/hr|blocked|trap|sqrt|Round-down|round-down|exact pump rate|anhydrous|historical|M-\d|^SDR|^Hillier|^Serum |^Glucose \(|^\(|^4-2-1x|^Textbook/i, SEC = [["Equivalent pump rate", "On a pump"], ["Equivalent liquid volume", "In the syringe"], ["Household reference", "At home"], ["Ordered dose", "Order"], ["Infusion duration", "It runs"], ["Rate per minute", "Each minute"], ["Exact +280 d EDD", "Due date"], ["Naegele", "By Naegele"], ["Bag concentration", "The bag has"], ["Peripheral vein acceptable", "Safe for a small vein"], ["CVAD REQUIRED", "Needs a central line"], ["Average oral intake target", "About"]];
const secOf = r => String(r.secondaryDisplay || "").split(" | ").filter(s => s && !SEC_NO.test(s)).map(s => { const m = SEC.find(x => s.startsWith(x[0])); return nice(m ? m[1] + s.slice(m[0].length) : s); }).slice(0, 2);
const notesOf = r => (r.alerts || []).filter(a => a.tier !== "block" && NOTES_[a.code]).sort((a, b) => (a.tier === "critical" ? 0 : 1) - (b.tier === "critical" ? 0 : 1));
const answerText = (id, r) => { const s = stateOf(r); return s === "hold" ? "HOLD. " + holdOf(r)[0] + "." : s === "ok" ? (p => p ? p.map(x => (x[0] ? x[0] + ": " : "") + x[1]).join("; ") : nice(r.primaryDisplay) + (unitR(r) ? " " + unitR(r) : ""))(partsOf(r)) : ""; };
const typedText = (id, i) => [...rowKeys(id, i), ...boxesOf(id, i)].filter(k => i[k] !== "").map(k => { const o = rowKeys(id, i).includes(k) && rowsOf(id, k, i).find(x => x[0] === i[k]); if (o) return `${lblOf(id, k)} ${o[1]}`; const u = uTx(unitOf(id, k, i).v || ""); return `${lblOf(id, k)} ${kindOf(id, k, i) === "date" ? dayTx(i[k]) : i[k]}${u ? " " + u : ""}`; }).join(", ");
const dayTx = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso); return m ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m[2] - 1]} ${+m[3]}, ${m[1]}` : iso; };

/* ---------- the page */
let C = null; /* the open calculator. id, i: what is typed, f: the lit box, r: the answer, bad: say what is missing */
const freshC = id => { const i = newInputs(id); C = { id, i, f: "", r: null, bad: "" }; C.f = boxesOf(id, i).find(k => i[k] === "") || boxesOf(id, i)[0] || rowKeys(id, i)[0] || ""; if (!C.f) C.r = PatoMath.solveCalculator(id, inputsFor(id, i), policy()); }; /* nothing to fill in (a known fluid): the answer is there at once */
function openCalc(id) {
  freshC(id); appSt.recentCalcs = [id, ...appSt.recentCalcs.filter(x => x !== id)].slice(0, 8); saveSt();
  if (isSplit() && isList(tab) && TAB_OF[id] === tab) { paneIn(); return; } go("calc");
}
const paneIn = () => { const p = $("#cp-pane"), l = $("#grp-rows"); if (!p) { showScreen(); return; } p.innerHTML = cpHTML(); l.querySelectorAll("[data-calc]").forEach(b => { const on = b.dataset.calc === C.id; b.classList.toggle("sel", on); if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); drawPad(); scrollTo(0, 0); waveEl(p); };
const nameBtn = id => `<button type="button" class="sv-nm" id="cp-name" aria-haspopup="dialog" aria-label="${esc(F[id].t)}. Others in ${GRP_OF[id][1]}"><span><small>${TNAME[TAB_OF[id]]}</small><b>${esc(F[id].t)}</b></span>${ico(IC.down, 16)}</button>`;
const cpTools = id => `<button type="button" class="iconbtn sv-pin${pinIn(id) ? " on" : ""}" id="cp-pin" aria-haspopup="dialog" aria-label="Pin to a group">${ico(IC.pin, 20)}</button><button type="button" class="iconbtn" id="cp-again" aria-label="Start again">${ico(IC.redo, 20)}</button>`;
function renderCalc() {
  const id = C.id; if (isSplit()) { childBar(TNAME[TAB_OF[id]]); V().innerHTML = `<div class="nx-split"><div class="nx-l">${listHTML(TAB_OF[id], id)}</div><div class="nx-r" id="cp-pane">${cpHTML()}</div></div>`; const l = $(".nx-l"), e = l.querySelector(".sel"); if (e) l.scrollTop = Math.max(0, e.offsetTop - l.offsetTop - l.clientHeight / 2); return; }
  bar(backBtn() + nameBtn(id), cpTools(id)); V().innerHTML = cpHTML();
}
const cpHTML = () => { const id = C.id, k = hasPad(); return `<div class="sv-cp${k ? "" : " nopad"}">${isSplit() ? `<div class="sv-hd">${nameBtn(id)}<span>${cpTools(id)}</span></div>` : ""}<div class="sv-m">${fmHTML()}${ansHTML()}${modeHTML()}${eqHTML()}${rowsHTML()}${chHTML()}</div>${sidePad() && k ? `<div class="sv-k">${padHTML()}</div>` : ""}</div>`; };
/* the keypad slides up from the bottom everywhere. Only a phone on its side has no height for that, so there, and beside a list in a low window, it has a panel at the right */
const sidePad = () => layNow === "side" || isSplit() && innerHeight < 700;
const hasPad = () => C && boxesOf(C.id, C.i).some(k => /num|time/.test(kindOf(C.id, k, C.i)));
/* only the parts that changed are drawn again, so a box that is typed in keeps its place */
function cpDraw(all) {
  if (!C || !$(".sv-cp")) return; if (all) { const p = $("#cp-pane"), y = scrollY; if (p) p.innerHTML = cpHTML(); else V().innerHTML = cpHTML(); drawPad(); scrollTo(0, y); return; }
  $(".sv-top").outerHTML = fmHTML(); $(".sv-ans").outerHTML = ansHTML(); const e = $(".sv-nb"); if (e) e.outerHTML = eqHTML(); const w = $(".sv-rowsb"); if (w) w.outerHTML = rowsHTML(); drawPad();
}

/* the answer, or the HOLD card in its place. The number of a HOLD is not here, not in the copied text, not in the log and not read aloud: only in the Steps */
function ansHTML() {
  const { id, r } = C, s = stateOf(r), rk = rowKeys(id, C.i);
  const box = (h, st) => `<section class="sv-ans" data-s="${st || s}" role="status" aria-live="polite">${h}</section>`;
  if (s === "hold") { const [a, why, next] = holdOf(r); return box(`<button type="button" class="sv-hold" data-do="holdopen" aria-expanded="${!!C.open}">${ico(IC.shield, 20)}<span><b>HOLD</b> ${esc(a)}</span>${ico(IC.down, 17)}</button>${C.open ? `<div class="sv-why"><p>${esc(why)}</p><p class="sv-next"><b>What to do.</b> ${esc(next)}</p><div class="sv-acts"><button type="button" class="btn ghost" data-do="steps">${ico(IC.steps, 17)}<span>Steps</span></button></div></div>` : ""}`); }
  if (s === "typed") return box(`<h2>Check what you typed</h2><p>${esc(TYPED[(r.alerts.find(a => TYPED[a.code]) || {}).code] || TYPED.INVALID_INPUT)}</p>`);
  if (s === "ok") {
    const p = partsOf(r), t = nice(r.primaryDisplay), n = notesOf(r), sec = secOf(r);
    return box(`${p ? `<dl class="sv-parts">${p.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join("")}</dl>` : `<div class="sv-n${t.length > 9 ? " l" : ""}${t.length > 20 ? " xl" : ""}"><b>${esc(t)}</b>${unitR(r) ? `<span>${esc(unitR(r))}</span>` : ""}</div>`}${sec.length ? `<small class="sv-sec">${sec.map(esc).join("<br>")}</small>` : ""}${n.slice(0, 2).map(a => `<p class="sv-note">${ico(a.tier === "critical" ? IC.shield : IC.alert, 16)}<span>${esc(NOTES_[a.code])}</span></p>`).join("")}<div class="sv-acts"><button type="button" class="btn" data-do="steps">${ico(IC.steps, 17)}<span>Steps</span>${n.length > 2 ? `<small>+${n.length - 2}</small>` : ""}</button><button type="button" class="btn ghost" data-do="copy">${ico(IC.cp, 16)}<span>Copy</span></button></div>`);
  }
  const m = rk.length ? rk.filter(k => C.i[k] !== "").length : 0, any = boxesOf(id, C.i).some(k => C.i[k] !== "" && !(KEEP[id] || []).includes(k)) || m > 0;
  return box(C.bad ? `<p class="sv-miss">${esc(C.bad)}</p>` : any ? `<p>${rk.length ? `${m} of ${rk.length} picked` : missing(id, C.i) ? "Fill in the boxes" : "Tap ="}</p>` : `<button type="button" class="nx-link" id="cp-try" data-do="example">Try an example</button>`);
}

/* the formula in words. Each name turns into the number that is typed */
const opTx = s => `<span class="sv-op">${esc(s)}</span>`;
const shown = k => { const v = C.i[k], kd = kindOf(C.id, k, C.i); return v === "" ? "" : kd === "date" ? dayTx(v) : kd === "pick" ? wordOf(C.id, k, v) : v; };
const tokTx = k => { const v = shown(k), u = uTx(unitOf(C.id, k, C.i).v || ""); return `<span class="sv-t${v ? " in" : ""}${C.f === k ? " on" : ""}">${v ? `<b>${esc(v)}</b>${u ? ` ${esc(u)}` : ""}` : esc(lblOf(C.id, k))}</span>`; };
const tokHTML = t => Array.isArray(t) ? `<span class="sv-fr"><span>${partHTML(t[0])}</span><i></i><span>${partHTML(t[1])}</span></span>` : defOf(C.id, t) ? tokTx(t) : opTx(t);
/* a sign stays with the name after it, so no line ends with a loose × */
const lineHTML = l => l.map((t, n) => { const op = x => typeof x === "string" && !defOf(C.id, x); return op(t) && n + 1 < l.length ? "" : n && op(l[n - 1]) ? `<span class="sv-g">${tokHTML(l[n - 1])}${tokHTML(t)}</span>` : tokHTML(t); }).join("");
const partHTML = p => Array.isArray(p) ? p.map(tokHTML).join("") : tokHTML(p);
/* one row for each number: its name, what is typed, its unit */
function boxHTML(k) {
  const { id, i } = C, kd = kindOf(id, k, i), u = unitOf(id, k, i), v = shown(k), opt = canSkip(id, k, i), on = C.f === k, l = lblOf(id, k), pick = kd === "pick" || kd === "date";
  const u2 = u.k ? `<button type="button" class="sv-u" data-u="${u.k}" aria-haspopup="dialog" aria-label="Unit of ${esc(l)}, ${esc(u.v)}">${esc(uTx(u.v))}${ico(IC.down, 13)}</button>` : `<span class="sv-u">${u.v && kd !== "date" ? esc(uTx(u.v)) : pick ? ico(IC.down, 15) : ""}</span>`;
  return `<div class="sv-box${on ? " on" : ""}${C.bad && on ? " need" : ""}"><button type="button" class="sv-b" data-${kd === "pick" ? "c" : "b"}="${k}"${kd === "pick" ? ' aria-haspopup="dialog"' : ` aria-pressed="${on}"`} aria-label="${esc(l)}${v ? ", " + esc(v) + (u.v ? " " + esc(u.v) : "") : opt ? ", you may skip it" : ", empty"}"><small>${esc(l)}</small><b${v === "" ? ' class="no"' : ""}>${v !== "" ? esc(v) : ""}${on && !pick ? '<i class="sv-cur"></i>' : v === "" ? pick ? "Choose" : opt ? "skip" : "–" : ""}</b></button>${u2}</div>`;
}
/* the block on top. A score has no formula, so it shows the points that are added */
function fmHTML() {
  const { id, i } = C, l = lines(id, i), rk = rowKeys(id, i), pt = k => { const o = rowsOf(id, k, i).find(x => x[0] === i[k]); return `<span class="sv-g">${k === rk[0] ? "" : opTx("+")}<span class="sv-t${C.f === k && !o ? " on" : ""}">${o ? `<b>${o[1]}</b>` : esc(lblOf(id, k))}</span></span>`; };
  const h = rk.length ? `<div class="sv-ln">${rk.map(pt).join("")}</div>` : (l.length > 1 ? l.filter(x => x.length > 1 || Array.isArray(x[0])) : l).map(x => `<div class="sv-ln">${lineHTML(x)}</div>`).join("");
  return `<section class="sv-top${boxesOf(id, i).length + rk.length > 4 ? " m" : ""}"><h2>${esc(F[id].q)}</h2>${h ? `<div class="sv-fm" role="img" aria-label="Formula">${h}</div>` : ""}</section>`;
}
function eqHTML() {
  const { id, i } = C, l = lines(id, i), m = boxesOf(id, i).filter(k => keysIn(id, moreOf(id, i)).includes(k)), bx = boxesOf(id, i).filter(k => !m.includes(k)); if (!l.length) return "";
  const h = val(F[id].hint, i);
  const uw = Math.max(...boxesOf(id, i).map(k => { const u = unitOf(id, k, i); return uTx(u.v || "").length + (u.k ? 2.4 : 0); })); /* the units are one column, as wide as the longest */
  return `<section class="sv-eq sv-nb" style="--uw:${uw}">${bx.map(boxHTML).join("")}${m.length ? `<p class="sv-if">If you have it</p>${m.map(boxHTML).join("")}` : ""}${h ? `<p class="sv-hint">${esc(h)}</p>` : ""}</section>`;
}
/* scores: one row for each sign */
function rowsHTML() {
  const { id, i } = C, l = rowKeys(id, i); if (!l.length) return "";
  return `<section class="agroup sv-rowsb">${l.map(k => { const o = rowsOf(id, k, i).find(x => x[0] === i[k]); return `<button type="button" class="arow-btn${C.f === k && !o ? " on" : ""}" data-r="${k}" aria-haspopup="dialog"><span class="am"><b>${esc(lblOf(id, k))}</b><small>${o ? esc(o[2]) : "Choose"}</small></span><span class="rval">${o ? `<b>${o[1]}</b>` : ""}${ico(IC.down, 16)}</span></button>`; }).join("")}</section>`;
}
/* a choice that changes the boxes comes first, the others come after them with the name of the medicine */
const isMode = k => { const { id, i } = C, sig = j => JSON.stringify([boxesOf(id, j), rowKeys(id, j), lines(id, j)]), now = sig(i); return optsOf(id, k, i).some(v => { const j = Object.assign({}, i); setIn(id, j, k, v); return sig(j) !== now; }); };
const chRow = k => `<div class="sv-box"><button type="button" class="sv-b" data-c="${k}" aria-haspopup="dialog"><small>${esc(lblOf(C.id, k))}</small><b>${esc(wordOf(C.id, k, C.i[k]))}</b></button><span class="sv-u">${ico(IC.down, 15)}</span></div>`;
const modeHTML = () => { const l = chOf(C.id, C.i).filter(isMode); return l.length ? `<section class="sv-eq sv-md">${l.map(chRow).join("")}</section>` : ""; };
function chHTML() {
  const { id, i } = C, l = chOf(id, i).filter(k => !isMode(k)); if (!l.length && !F[id].drug) return "";
  return `<section class="sv-eq sv-ch2">${l.map(chRow).join("")}${F[id].drug ? `<label class="sv-box sv-dr"><small>Medicine name</small><input type="text" id="cp-drug" value="${esc(i.drugName)}" placeholder="Not needed" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false"></label>` : ""}</section>`;
}

/* ---------- the keypad: it slides up when a number is asked, and down when the answer is there. The tall key says Next while a box is empty, then = */
const KEYS = [["7"], ["8"], ["9"], ["del", IC.del, "Delete", "fn"], ["4"], ["5"], ["6"], ["C", "C", "Clear this box", "fn"], ["1"], ["2"], ["3"], ["=", "=", "Solve", "eq"], ["."], ["0"], ["00"]];
const padKeys = (l, t) => `<div class="sv-pad" role="group" aria-label="Keypad">${l.map(([k, w, a, c]) => `<button type="button" class="sv-key${c ? " " + c : ""}" data-k="${k}"${a ? ` aria-label="${a}"` : ""}>${k === "del" ? ico(w, 21) : k === "." && t ? ":" : w || k}</button>`).join("")}</div>`;
const padHTML = () => padKeys(KEYS, C && C.f && kindOf(C.id, C.f, C.i) === "time");
/* on a wide screen a calculator is open beside its list, so the tab is still the list */
const calcOn = () => tab === "calc" || !!C && isSplit() && isList(tab);
const padUp = () => calcOn() ? !!C && !!C.f && hasPad() && /num|time/.test(kindOf(C.id, C.f, C.i)) : tab === "run" ? runPad() : tab === "conv" || tab === "math";
let padT = null;
/* on a wide screen it belongs to the calculator beside the list, not to the whole screen */
function padFit() { const p = $("#pad"), m = innerWidth >= 600 && $(".sv-cp"), r = m && m.getBoundingClientRect(); p.style.left = r ? r.left + r.width / 2 + "px" : ""; p.style.width = r ? Math.min(r.width + (isSplit() ? 0 : 24), 744) + "px" : ""; }
let padSd = false; window.addEventListener("resize", () => { if (padSd !== sidePad() && booted && /^(calc|run|conv|math|dose|iv|check)$/.test(tab)) showScreen(); padSd = sidePad(); if (HTML.classList.contains("has-pad")) padFit(); });
function drawPad() {
  const p = $("#pad"), on = !sidePad() && padUp(), h = on ? calcOn() ? padHTML() : tab === "run" ? runPadHTML() : tab === "conv" ? convPad() : mathPad() : "", was = HTML.classList.contains("has-pad"), up = on && !!h;
  if (up) { if (p._h !== h || !was) { p.innerHTML = p._h = h; } p.hidden = false; padFit(); HTML.style.setProperty("--padh", p.offsetHeight + "px"); }
  if (up !== was) { HTML.classList.toggle("has-pad", up); if (padT) { padT.onfinish = null; padT.cancel(); padT = null; } if (animOn() && (up || p.innerHTML)) { padT = p.animate([{ translate: up ? "0 105%" : "0 0" }, { translate: up ? "0 0" : "0 105%" }], { duration: up ? 340 : 240, easing: up ? "cubic-bezier(.22,1,.36,1)" : "cubic-bezier(.4,0,1,1)", fill: up ? "none" : "forwards" }); padT.onfinish = () => { if (!HTML.classList.contains("has-pad")) { p.hidden = true; p._h = p.innerHTML = ""; } padT.cancel(); padT = null; }; } else if (!up) { p.hidden = true; p._h = p.innerHTML = ""; } }
  padLit();
}
/* Next while another box is empty, = when all are filled */
function padLit() { const e = document.querySelector(".sv-pad .sv-key.eq"); if (!e || !C || tab === "run" || tab === "math") return; const m = missing(C.id, C.i), nx = [...rowKeys(C.id, C.i), ...boxesOf(C.id, C.i)].some(k => k !== C.f && C.i[k] === "" && !canSkip(C.id, k, C.i)); e.dataset.k = nx ? "next" : "="; e.textContent = nx ? "Next" : "="; e.setAttribute("aria-label", nx ? "Next box" : "Solve"); e.classList.toggle("lit", !C.r && !m); }
const setF = k => { C.f = k; C.bad = ""; const p = $(".sv-pad"), t = p && p.querySelector('[data-k="."]'); if (t) t.textContent = k && kindOf(C.id, k, C.i) === "time" ? ":" : "."; };
function edited() { C.r = null; C.open = 0; C.bad = ""; }
function pressKey(k) {
  if (!C) return; const { id, i } = C, l = boxesOf(id, i); buzz(8);
  if (k === "=") { solve(); return; }
  if (k === "next") { const a = l.indexOf(C.f), o = [...l.slice(a + 1), ...l.slice(0, a + 1)], t = o.find(x => i[x] === "" && !canSkip(id, x, i)) || o[0]; setF(t); if (/pick|date/.test(kindOf(id, t, i))) { cpDraw(); openBox(t); return; } cpDraw(); seeBox(); return; }
  if (!C.f || !/num|time/.test(kindOf(id, C.f, i))) { const t = l.find(x => /num|time/.test(kindOf(id, x, i))); if (!t) return; setF(t); }
  const t = kindOf(id, C.f, i) === "time"; let v = i[C.f];
  if (k === "del") v = v.slice(0, -1); else if (k === "C") v = "";
  else if (t) { const d = (v.replace(/\D/g, "") + (/\d/.test(k) ? k : "")).slice(0, 4); v = d.length > 2 ? d.slice(0, -2).padStart(2, "0").slice(-2) + ":" + d.slice(-2) : d; if (d.length === 3) v = d.slice(0, 2) + ":" + d.slice(2); if (k === "." && d.length === 1) v = "0" + d; }
  else if (k === ".") { if (v.includes(".")) return; v = (v || "0") + "."; }
  else if ((v + k).replace(/\D/g, "").length > 9) return; else v = v === "0" ? (k === "00" ? "0" : k) : v === "" && k === "00" ? "0" : v + k;
  if (v === i[C.f]) return; i[C.f] = v; edited(); cpDraw();
}
const seeBox = () => { const e = $(".sv-box.on,.sv-rowsb .on"); if (e) { const r = e.getBoundingClientRect(), b = innerHeight - (HTML.classList.contains("has-pad") ? $("#pad").offsetHeight : 0); if (r.bottom > b - 8 || r.top < 70) e.scrollIntoView({ block: "center", behavior: animOn() ? "smooth" : "auto" }); } };
function solve(quiet) {
  const { id, i } = C, m = missing(id, i);
  if (m) { C.r = null; setF(m); C.bad = quiet ? "" : `Fill in: ${lblOf(id, m)}`; cpDraw(); if (!quiet) { buzz(24); seeBox(); const e = $(".sv-box.on"); if (e && animOn()) e.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 240 }); } return; }
  try { C.r = PatoMath.solveCalculator(id, inputsFor(id, i), policy()); } catch (_) { C.r = { ok: false, halted: true, alerts: [{ tier: "block", code: "SAFETY_HALT" }], formulaSteps: [], daSteps: [] }; }
  C.f = ""; const s = stateOf(C.r); buzz(s === "ok" ? 14 : 30); appSt.solveCount = (appSt.solveCount || 0) + 1; if (s === "hold") appSt.holdsCaught = (appSt.holdsCaught || 0) + 1; saveSt();
  cpDraw(); scrollTo({ top: 0, behavior: animOn() ? "smooth" : "auto" }); const a = $(".sv-ans"); if (a && animOn()) a.animate([{ opacity: .2, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 320 / rate, easing: "cubic-bezier(.22,1,.36,1)" });
}

/* ---------- choices: units, rows, dates. All of them slide up */
function openBox(k) {
  const { id, i } = C, kd = kindOf(id, k, i);
  if (kd === "date") { openDate(k); return; }
  if (kd === "pick") chSheet(k);
}
/* a pick is never half done, so the answer comes by itself when nothing is missing. A typed number waits for = */
const picked = () => { if (C && !missing(C.id, C.i)) solve(true); };
function choose(k, v) {
  const { id, i } = C; if (i[k] === v) return; setIn(id, i, k, v); edited(); buzz(10); const l = [...rowKeys(id, i), ...boxesOf(id, i)]; if (!l.includes(C.f) || C.f === k) C.f = missing(id, i) || l[0] || "";
  cpDraw(true); picked();
}
const chSheet = k => { const { id, i } = C; pickSheet(lblOf(id, k), optsOf(id, k, i).map(v => [v, k === "dropFactor" ? v + " gtt/mL" : uTx(wordOf(id, k, v))]), i[k], v => choose(k, v)); };
const rowSheet = k => { const { id, i } = C; pickSheet(lblOf(id, k), rowsOf(id, k, i).map(x => [x[0], x[2], String(x[1])]), i[k], v => choose(k, v)); };
const nameSheet = () => { const g = GRP_OF[C.id]; pickSheet(g[1], g[2].map(id => [id, F[id].t]), C.id, id => { if (id !== C.id) swapCalc(id); }); };
/* another one of the same group: the page stays, only what is in it changes */
function swapCalc(id) { freshC(id); appSt.recentCalcs = [id, ...appSt.recentCalcs.filter(x => x !== id)].slice(0, 8); saveSt(); if (tab === "calc") { showScreen(); scrollTo(0, 0); waveRun(); } else paneIn(); }
function startAgain() { const o = C, any = JSON.stringify(o.i) !== JSON.stringify(newInputs(o.id)); if (!any && !o.r) { toast("It is already empty"); return; } freshC(o.id); buzz(14); cpDraw(true); scrollTo(0, 0); waveEl($(".sv-m")); islandPush("Cleared", { onUndo: () => { if (C && C.id === o.id) { C = o; cpDraw(true); } } }); }
/* examples come from the math part, without its numbers for the testers */
const exName = s => s.replace(/\s*\(([^()]*?)[,\s]*\bV\d+[^()]*\)/g, (_, a) => a.trim() ? ` (${a.trim()})` : "").replace(/\bTrap\b/g, "").replace(/\b(BLOCK|Hold Gate|Fwd|Rev|TB)\b/g, "").replace(/ -> /g, " to ").replace(/>=/g, "≥").replace(/\s{2,}/g, " ").replace(/\s+\)/g, ")").trim();
function fillEx(p) { const { id } = C, i = newInputs(id); Object.keys(p.inputs).forEach(k => { if (defOf(id, k)) i[k] = String(p.inputs[k]); }); C.i = i; C.f = boxesOf(id, i).filter(k => /num|time/.test(kindOf(id, k, i)) && i[k] !== "").pop() || ""; C.r = null; C.bad = ""; cpDraw(true); if (!C.f || rowKeys(id, i).length) picked(); }
function example() { const l = PatoMath.getCalculator(C.id).presets; if (l.length < 2) fillEx(l[0]); else pickSheet("Examples", l.map((p, n) => [n, exName(p.label)]), -1, n => fillEx(l[n])); }

/* the app's own calendar */
let mo = 0;
const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const monHTML = (cur, home) => { const y = Math.floor(mo / 12), m = mo % 12, f = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t = isoD(new Date()); return `<div class="sv-mh"><button type="button" class="iconbtn" data-mo="-1" aria-label="Month before">${ico(IC.back, 18)}</button><b>${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m]} ${y}</b><button type="button" class="iconbtn" data-mo="1" aria-label="Next month">${ico(IC.chev, 18)}</button></div><div class="sv-cal" role="grid">${["M", "T", "W", "T", "F", "S", "S"].map(d => `<small>${d}</small>`).join("")}${"<i></i>".repeat(f)}${Array.from({ length: n }, (_, k) => { const iso = isoD(new Date(y, m, k + 1)); return `<button type="button" data-day="${iso}" class="${iso === cur ? "on" : ""}${iso === t ? " now" : ""}${home && dayOk(iso) != null ? " did" : ""}"${home && iso > t ? " disabled" : ""}${iso === cur ? ' aria-current="date"' : ""}>${k + 1}</button>`; }).join("")}</div>`; };
let dateK = "";
function openDate(k) { dateK = k; const v = C.i[k], d = v ? new Date(v + "T00:00") : new Date(); mo = d.getFullYear() * 12 + d.getMonth(); setF(k); cpDraw(); openSheet(lblOf(C.id, k), `<div id="sv-mon">${monHTML(v)}</div>${canSkip(C.id, k, C.i) && v ? `<button type="button" class="btn ghost wide nx-gap" data-day="">No date</button>` : ""}`); }
function pickDay(v) { if (dateK === "home") { closeSheet(); calTo(v); return; } C.i[dateK] = v; edited(); closeSheet(); C.f = missing(C.id, C.i) || ""; cpDraw(); picked(); }

/* ---------- Steps */
const srcOf = l => [...new Set((l || []).filter(x => SRC[x]).map(x => `${SRC[x][0]} (${SRC[x][2]})`))];
function stepsHTML(x, hold) {
  const m = settings.proofMethod === "da" ? "da" : "formula", l = (m === "da" ? x.daSteps : x.formulaSteps) || [], cx = m === "da" ? [...new Set((x.cancellations || []).filter(c => c.type === "cancel").map(c => c.numeratorUnit))] : [];
  return `${seg("proof", [["formula", "Formula"], ["da", "Units cancel"]], m)}<div id="st-in" class="acard-gap">${hold ? `<p class="sv-no">${ico(IC.shield, 17)}<span><b>Do not give.</b> These numbers are only here to learn from.</span></p>` : ""}<ol class="sv-steps">${l.map((s, n) => `<li><span class="nx-num">${n + 1}</span><span>${esc(nice(s))}</span></li>`).join("") || "<li><span>No steps for this one</span></li>"}</ol>${cx.length ? `<p class="sv-cx"><span>These cancel</span>${cx.map(u => `<s>${esc(u)}</s>`).join("")}</p>` : ""}</div>`;
}
function openSteps(x, o) {
  o = o || {}; const n = o.notes || [], src = srcOf(x.sourceIds), kv = (a, b) => b ? `<div class="nx-kv"><span>${a}</span><b>${esc(nice(b))}</b></div>` : "";
  openSheet("Steps", `<div class="acard-gap sv-st">${stepsHTML(x, o.hold)}${o.hold ? "" : `<div class="sv-kvs">${kv("Before rounding", String(x.exactDisplay || "").replace(/^Exact: /, ""))}${kv("Rounding", x.roundingRule)}</div>`}${n.length ? `<h3 class="section-title">Before you give it</h3><ul class="sv-ul">${n.map(a => `<li>${esc(NOTES_[a.code])}</li>`).join("")}</ul>` : ""}${src.length ? `<details class="sv-src"><summary>${n2(src.length, "source")}${ico(IC.down, 16)}</summary><ul class="sv-ul">${src.map(s => `<li>${esc(s)}</li>`).join("")}</ul></details>` : ""}${o.foot || ""}<p class="note sv-ft">To learn and to double-check. Always follow the order, your hospital's policy and your Clinical Instructor.</p></div>`);
  $("#sheet-root .sh-stage")._x = [x, o.hold];
}
const stepsNow = () => { const h = stateOf(C.r) === "hold"; openSteps(C.r, { hold: h, notes: notesOf(C.r), foot: `<button type="button" class="btn ghost wide" data-do="savelog">${ico(IC.list, 16)}<span>Save to my log</span></button>` }); };
function proofSet(v) { settings.proofMethod = v; saveSet(); const s = $("#sheet-root .sh-stage"), e = $("#st-in"); if (!s || !e) return; const t = document.createElement("div"); t.innerHTML = stepsHTML(...s._x); e.replaceWith(t.lastElementChild); waveEl($("#st-in")); }
async function copyAns() { const t = `${F[C.id].t}: ${answerText(C.id, C.r)}\n${typedText(C.id, C.i)}`; try { await navigator.clipboard.writeText(t); toast("Copied", "ok"); } catch (_) { toast("Copy did not work here", "warn"); } }
function saveLog() { const { id, i, r } = C; logs = [{ id: "log" + Date.now(), calcId: id, title: F[id].t, summary: answerText(id, r) + " · " + typedText(id, i), at: Date.now() }, ...logs].slice(0, 100); wr("psolv_log_v1", logs); closeSheet(); toast("Saved", "ok", { act: "Open", fn: () => go("log") }); }
