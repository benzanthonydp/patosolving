/* lessons.js: the words and the pictures of the guided tour and of the tutorials. tour.js plays them.
   The voice scripts are in DOCS/LESSON SCRIPTS: [p] first page, [0] [1].. the steps in this order (steps with the same words are one line), [z] last page. TESTS/lessons.mjs checks it. */
const see = q => [...document.querySelectorAll(q)].find(e => e.getClientRects().length) || null;
/* q: what to tap (a selector or a function), p: the words ({{word}} is a word on the screen), ok(): the app is where the step wants it, no(): leave the step out.
   tp: a real tap. ak: only look, any tap goes on. */
const tp = (q, p, ok, no) => ({ q, p, ok, no }), ak = (q, p, no) => ({ q, p, ack: 1, no });
const tTab = k => `#tabbar [data-tab="${k}"]`, tKey = k => `.sv-key[data-k="${k}"]`, tCalc = id => `#view [data-calc="${id}"]`;
/* the same in a drill */
const tDrill = (v, p) => v.split("").map((c, n) => tp(tKey(c), p, () => R && R.v === v.slice(0, n + 1)));
/* typing one number: a tap for each digit, the words stay the same */
const tNum = (k, v, p) => v.split("").map((c, n) => tp(tKey(c), p, () => C && C.i[k] === v.slice(0, n + 1)));
const tSolve = p => tp(tKey("="), p || "Tap {{=}}.", () => !!C && !!C.r);
/* a choice: its row opens a sheet, then the word in it */
const tMenuIt = t => () => [...document.querySelectorAll("#sheet-root [data-pick],#sheet-root [data-pinto]")].find(e => e.getClientRects().length && e.textContent.includes(t)) || null;
const tPick = (k, t, v, p, p2) => [tp(`.sv-cp [data-c="${k}"],.sv-cp [data-r="${k}"]`, p, () => !!tMenuIt("")()), tp(tMenuIt(t), p2, () => !!C && C.i[k] === v)];
const tSwap = (t, id) => [tp("#cp-name", "Tap the {{name}}. Its neighbors are in there.", () => !!tMenuIt("")()), tp(tMenuIt(t), `Tap {{${t}}}.`, () => !!C && C.id === id)];
const tBack = p => tp("#ab-back", p || "Tap the {{back arrow}}.", () => tab !== "calc" && tab !== "conv" && tab !== "taps", () => !see("#ab-back") || isSplit() && isList(tab)); /* a wide screen has the list beside it */
const tTool = (k, p) => [tp("#fab-add", "Tap the {{round button}}.", () => !!see('#sheet-root [data-do="tool-math"]')), tp(`#sheet-root [data-do="tool-${k}"]`, p, () => tab === k)];
const tpNext = (k, p) => tp(tKey("next"), p, () => C && C.f === k);

const TOUR = [
  ak(".hero-duty.sv-day", "This is {{Home}}. Five short questions wait here every day."),
  ak("#home-cal", "Your week. A dot is a day you did your five questions."),
  ak(".sv-find", "Type what you need, like drops or syrup."),
  ak("#pin-rows", "Your own groups. {{Filter}} shows another one."),
  tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
  ak("#grp-rows", "Each row says what it solves. Tap one and it opens."),
  tp(tTab("iv"), "Tap {{IV}}.", () => tab === "iv"),
  ak("#grp-rows", "Drops, pumps, drips and fluids are here."),
  tp(tTab("drills"), "Tap {{Drills}}.", () => tab === "drills"),
  ak("#view .agroup", "Find a mistake in a solved problem, or try the exam."),
  tp("#fab-add", "The round button has the {{Tools}}. Tap it.", () => !!see('#sheet-root [data-do="tool-math"]')),
  ak("#sheet-root .agroup", "Patient checks, a plain calculator, a converter, a drop counter and a reference."),
  tp("#pill-btn", "Tap your {{Profile}}.", () => tab === "profile"),
  ak('#view [data-do="howto"]', "The tutorials are here. The first one takes a minute.")
];

const LESSONS = [
  { id: "tablet", t: "Solve a tablet dose", steps: [
    tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
    tp(tCalc("oral_dose"), "The order is 750 mg. The tablets are 250 mg. Tap it.", () => !!C && C.id === "oral_dose"),
    ak(".sv-top", "This is the formula. It fills in with your numbers."),
    ...tNum("desired", "750", "The lit box is what the doctor ordered. Type {{750}}."),
    ak(".sv-pad", "{{C}} clears the box. The key above it takes one number away."),
    tpNext("have", "Tap {{Next}}."),
    ...tNum("have", "250", "Now what one tablet has. Type {{250}}."),
    ak('.sv-cp [data-u="haveUnit"]', "The unit is its own button. The label says mg, so it stays."),
    tp(tKey("="), "Per 1 is filled in already. Tap {{=}}.", () => !!C && stateOf(C.r) === "ok"),
    ak(".sv-ans", "Three. Always ask yourself if that makes sense."),
    tp('.sv-ans [data-do="steps"]', "Tap {{Steps}}.", () => !!see("#st-in")),
    ak("#st-in", "Every step is here, so you can learn it and check it.")
  ] },
  { id: "steps", t: "Read the Steps", steps: [
    tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
    tp(tCalc("oral_dose"), "Tap the first one.", () => !!C && C.id === "oral_dose"),
    tp("#cp-try", "Tap {{Try an example}}.", () => !!tMenuIt("")()),
    tp(tMenuIt("Amoxicillin"), "Tap {{Amoxicillin}}.", () => !!C && C.i.desired === "750"),
    tSolve("The boxes are filled in. Tap {{=}}."),
    tp('.sv-ans [data-do="steps"]', "Tap {{Steps}}.", () => !!see("#st-in")),
    ak("#st-in .sv-steps", "One step on each line, from the order to the answer."),
    tp('#sheet-root [data-seg="proof:da"]', "Tap {{Units cancel}}.", () => settings.proofMethod === "da"),
    ak("#st-in", "The same answer, the other way: cross out the units."),
    tp("#sheet-root .sv-src summary", "Tap the {{sources}} to see where the rule comes from.", () => !!see("#sheet-root .sv-src[open]")),
    ak("#sheet-root .sv-src", "You can look them up yourself.")
  ] },
  { id: "hold", t: "When it says HOLD", steps: [
    tp(tTab("iv"), "Tap {{IV}}.", () => tab === "iv"),
    tp(tCalc("dka_insulin"), "The order is an insulin drip for DKA. Tap it.", () => !!C && C.id === "dka_insulin"),
    ...tNum("serumK", "3.4", "It asks for the potassium first. Type {{3.4}}."),
    tpNext("weight", "Tap {{Next}}."),
    ...tNum("weight", "68", "The patient weighs 68 kg. Type {{68}}."),
    tSolve(),
    ak(".sv-ans", "HOLD, and no number. Potassium is too low for insulin."),
    tp('.sv-ans [data-do="holdopen"]', "Tap {{HOLD}} to see why.", () => !!see(".sv-next")),
    ak(".sv-ans .sv-next", "This is what to do now."),
    tp('.sv-ans [data-do="steps"]', "Tap {{Steps}}.", () => !!see("#st-in")),
    ak("#st-in .sv-no", "The number is only in here, to learn from. Never give it."),
    tp('.sv-cp [data-b="serumK"]', "Later the lab says 4.2. Tap {{Potassium}}.", () => !!C && C.f === "serumK"),
    tp(tKey("C"), "Tap {{C}} to clear the box.", () => !!C && C.i.serumK === ""),
    ...tNum("serumK", "4.2", "Type {{4.2}}."),
    tSolve(),
    ak(".sv-ans", "Now there is a rate. The doctor still decides when to start.")
  ] },
  { id: "liquid", t: "Liquids, injections and powders", steps: [
    tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
    tp(tCalc("oral_liquid"), "Syrup first. The label says 125 mg in 5 mL. Tap it.", () => !!C && C.id === "oral_liquid"),
    ...tNum("desired", "250", "The order is 250 mg. Type {{250}}."),
    tpNext("have", "Tap {{Next}}."),
    ...tNum("have", "125", "The label again: type {{125}}."),
    tpNext("qty", "Tap {{Next}}."),
    ...tNum("qty", "5", "And that is in 5 mL. Type {{5}}."),
    tSolve(),
    ak(".sv-ans", "10 mL. Measure it with an oral syringe, not a spoon."),
    ...tSwap("Injection", "parenteral_vol"),
    ...tNum("desired", "30", "Ordered 30 mg. Type {{30}}."),
    tpNext("have", "Tap {{Next}}."),
    ...tNum("have", "60", "The vial has 60 mg. Type {{60}}."),
    tpNext("qty", "Tap {{Next}}."),
    ...tNum("qty", "2", "In 2 mL. Type {{2}}."),
    ...tPick("route", "in a muscle", "IM", "Tap {{Route}}.", "Tap {{IM}}. A muscle has a limit, so it asks where."),
    ak(".sv-ans", "1 mL, and the notes tell you what to check."),
    ...tSwap("Powder vial", "reconstitution"),
    ...tNum("ordered", "500", "Ordered 500 mg. Type {{500}}."),
    tpNext("finalConc", "Tap {{Next}}."),
    ...tNum("finalConc", "250", "After mixing, the label says 250 mg in each mL. Type {{250}}."),
    tSolve(),
    ak(".sv-ans", "2 mL. Use the strength after mixing, never only the water you added.")
  ] },
  { id: "drops", t: "Drops per minute", steps: [
    tp(tTab("iv"), "Tap {{IV}}.", () => tab === "iv"),
    tp(tCalc("iv_gravity"), "1,000 mL in 8 hours, with no pump. Tap it.", () => !!C && C.id === "iv_gravity"),
    ...tNum("volumeMl", "1000", "Type {{1000}}."),
    tpNext("time", "Tap {{Next}}."),
    ...tNum("time", "8", "8 hours. Type {{8}}."),
    tpNext("dropFactor", "Tap {{Next}}."),
    tp(tMenuIt("15 gtt"), "The drop factor is on the tubing pack. Tap {{15}}.", () => !!C && C.i.dropFactor === "15"),
    ak(".sv-ans", "31 drops in a minute. Always a whole drop."),
    ...tPick("dropFactor", "60 gtt", "60", "Now a microdrip. Tap {{Drop factor}}.", "Tap {{60}}."),
    ak(".sv-ans", "125. With 60, drops per minute and mL per hour are the same number.")
  ] },
  { id: "pump", t: "Pumps and ICU drips", steps: [
    tp(tTab("iv"), "Tap {{IV}}.", () => tab === "iv"),
    tp(tCalc("iv_pump_ivpb"), "100 mL of an antibiotic in 30 minutes. Tap it.", () => !!C && C.id === "iv_pump_ivpb"),
    ...tNum("volumeMl", "100", "Type {{100}}."),
    tpNext("time", "Tap {{Next}}."),
    ...tNum("time", "30", "Type {{30}}."),
    ak('.sv-cp [data-u="timeUnit"]', "Look at the unit. This one is minutes, and a tap changes it."),
    tSolve(),
    ak(".sv-ans", "A pump always counts in mL per hour: 200."),
    tBack(),
    tp(tCalc("crit_drip"), "Now a drip for the ICU. Tap it.", () => !!C && C.id === "crit_drip"),
    ...tNum("doseRate", "5", "Ordered 5 mcg/kg/min. Type {{5}}."),
    tpNext("weight", "Tap {{Next}}."),
    ...tNum("weight", "64", "Type the weight, {{64}} kg."),
    tpNext("drugAmt", "Tap {{Next}}."),
    ...tNum("drugAmt", "400", "The bag has 400 mg. Type {{400}}."),
    tpNext("bagMl", "Tap {{Next}}."),
    ...tNum("bagMl", "250", "In 250 mL. Type {{250}}."),
    tSolve(),
    ak(".sv-ans", "12 mL per hour. Drips like this need a second nurse to check."),
    ...tPick("mode", "The dose running now", "reverse", "The pump is running already? Tap {{Find}}.", "Tap {{The dose running now}}."),
    ak(".sv-top", "Now it starts from the pump and tells you the dose.")
  ] },
  { id: "child", t: "Children's doses", steps: [
    tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
    tp(tCalc("pedia_sdr"), "A child of 10 kg. Is the ordered dose safe? Tap it.", () => !!C && C.id === "pedia_sdr"),
    ...tNum("weight", "10", "Type the weight, {{10}} kg."),
    tpNext("sdrMin", "Tap {{Next}}."),
    ...tNum("sdrMin", "20", "The drug guide says 20 to 40 mg for each kg. Type {{20}}."),
    tpNext("sdrMax", "Tap {{Next}}."),
    ...tNum("sdrMax", "40", "Then {{40}}."),
    tpNext("dosesPerDay", "Tap {{Next}}."),
    ...tNum("dosesPerDay", "3", "Every 8 hours is 3 doses a day. Type {{3}}."),
    tp('.sv-cp [data-b="orderedDoseMg"]', "Tap {{Ordered, one dose}}.", () => !!C && C.f === "orderedDoseMg"),
    ...tNum("orderedDoseMg", "100", "Type {{100}}."),
    tSolve(),
    ak(".sv-ans", "This one is inside the safe range."),
    tp('.sv-cp [data-b="orderedDoseMg"]', "What if the order says 200? Tap the box.", () => !!C && C.f === "orderedDoseMg"),
    tp(tKey("C"), "Tap {{C}}.", () => !!C && C.i.orderedDoseMg === ""),
    ...tNum("orderedDoseMg", "200", "Type {{200}}."),
    tSolve(),
    ak(".sv-ans", "HOLD. That is over the safe maximum, so you ask first.")
  ] },
  { id: "scores", t: "Scores and OB", steps: [
    tp("#fab-add", "Tap the {{round button}}.", () => !!see('#sheet-root [data-do="check"]')),
    tp('#sheet-root [data-do="check"]', "What is not a medicine is in {{Patient checks}}. Tap it.", () => tab === "check"),
    tp(tCalc("apgar"), "A baby was just born. Tap it.", () => !!C && C.id === "apgar"),
    ...tPick("appearance", "Pink body", "1", "Tap {{Color}}.", "Pink, but the hands are blue. Tap it."),
    ...tPick("pulse", "100 or more", "2", "Tap {{Pulse}}.", "It is 140. Tap {{100 or more}}."),
    ...tPick("grimace", "Cries", "2", "Tap {{Response}}.", "The baby cries. Tap it."),
    ...tPick("activity", "Moves well", "2", "Tap {{Muscle tone}}.", "Tap {{Moves well}}."),
    ...tPick("respiration", "Good cry", "2", "Tap {{Breathing}}.", "Tap {{Good cry}}."),
    ak(".sv-ans", "9 of 10. With the last sign, the score comes by itself."),
    tBack(),
    tp(tCalc("naegele_edd"), "Now the mother's side. Tap it.", () => !!C && C.id === "naegele_edd"),
    tp('.sv-cp [data-b="lmp"]', "Tap {{First day of last period}}.", () => !!see("#sv-mon")),
    tp('#sv-mon [data-mo="-1"]', "Tap the {{arrow}} for the month before.", () => { const n = new Date(), a = see("#sv-mon b"); return !!a && !a.textContent.includes(n.toLocaleString("en-US", { month: "long" })); }),
    tp('#sv-mon [data-day$="-10"]', "Tap the {{10}}.", () => !!C && !!C.i.lmp),
    ak(".sv-ans", "That is the due date. The usual 28 days were filled in already.")
  ] },
  { id: "drills", t: "Practice and fix mistakes", steps: [
    tp(tTab("drills"), "Tap {{Drills}}.", () => tab === "drills"),
    tp('#view [data-topic="iv_gtt"]', "Pick what you want to practice. Tap {{Drops per minute}}.", () => tab === "run"),
    ak("#run-q", "Read it first, then solve it on paper."),
    ...tDrill("21", "The answer is 21. Type {{21}}."),
    tp(tKey("ok"), "Tap {{Check}}.", () => !!R && !!R.g[0]),
    tp('[data-do="runnext"]', "Right. Tap {{Next}}.", () => !!R && R.at === 1),
    ...tDrill("125", "Now a wrong one, to see what happens. Type {{125}}."),
    tp(tKey("ok"), "Tap {{Check}}.", () => !!R && !!R.g[1]),
    ak(".sv-fb", "It tells you what kind of mistake it was, and the answer."),
    tp('[data-do="runsteps"]', "Tap {{Steps}}.", () => !!see("#st-in")),
    ak("#st-in", "Find the line where yours was different."),
    tp('[data-do="runnext"]', "Tap {{See my result}}.", () => !!R && !!R.done),
    tp('[data-do="runwrong"]', "Tap {{Try my mistakes again}}.", () => !!R && !R.done && R.mode === "again"),
    ...tDrill("31", "Only the wrong one comes back. Type {{31}}."),
    tp(tKey("ok"), "Tap {{Check}}.", () => !!R && !!R.g[0]),
    ak(".sv-fb", "Right this time. That is how it stays.")
  ] },
  { id: "tools", t: "Tools and your own groups", steps: [
    ...tTool("conv", "Tap {{Converter}}."),
    tp('#view [data-chip="kc:weight"]', "Tap {{Body weight}}.", () => K.c === "weight"),
    ak("#k-rows", "Type one number and see it in the other units."),
    tBack(),
    ...tTool("taps", "Tap {{Drop counter}}."),
    ...[1, 2, 3, 4].map(n => tp("#tap-go", "Look at the drip chamber. Tap once for each drop.", () => tps.length >= n)),
    ak(".sv-th", "It counts the drops per minute for you."),
    ak(".sv-to", "Type the order here, and the line shows slow or fast."),
    tBack(),
    tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
    tp(tCalc("oral_liquid"), "Let's keep the syrup close. Tap it.", () => !!C && C.id === "oral_liquid"),
    tp("#cp-pin", "Tap the {{pin}}.", () => !!tMenuIt("Pedia")()),
    tp(tMenuIt("Pedia"), "Tap {{Pedia}}.", () => pins[0][1].includes("oral_liquid")),
    tBack(),
    tp(tTab("home"), "Tap {{Home}}.", () => tab === "home"),
    ak("#pin-rows", "There it is, in your own group."),
    tp('#view [data-do="pins"]', "Tap {{Groups}}.", () => tab === "pins"),
    ak("#view .sv-pg", "Change the name, the order and what is in it.")
  ] }
];

/* the picture on the first and the last page of each: f is the finished one */
const LP = (() => {
  const at = (x, y, w, h, r, d) => ` style="left:calc(${x}*var(--u));top:calc(${y}*var(--u));${w ? `width:calc(${w}*var(--u));` : ""}${h ? `height:calc(${h}*var(--u));` : ""}--r:${r || 0}deg;--d:${d || 0}ms"`;
  const LK = { cat: { skin: "cat-orange", outfit: "scrubs-blue", hat: "nurse" }, duck: { skin: "duck-white", outfit: "scrubs-green", glasses: "round" }, goat: { skin: "goat", outfit: "coat", glasses: "readers" }, kid: { skin: "goat-brown", outfit: "hoodie", hat: "cap" } };
  const cast = k => k === "me" ? '<span data-buddy="tour"></span>' : PB.w5.cast(LK[k]), ok = IC.check;
  const who = (k, x, y, w, fl, d) => `<span class="lp-w${fl ? " f" : ""}${k === "me" ? " lp-me" : ""}"${at(x, y, w, w, 0, d || 140)}>${cast(k)}</span>`;
  const chip = (x, y, r, d, i, t, on) => `<div class="w5-c${on ? " on" : ""}"${at(x, y, 0, 0, r, d)}><span>${ico(i, 17)}<b>${t}</b></span></div>`;
  const pin = (x, y, d, i, c) => `<div class="lp-pin${c ? " " + c : ""}"${at(x, y, 0, 0, 0, d)}>${ico(i, 20)}</div>`;
  const pic = (x, y, w, h, r, d, i, c) => `<div class="lp-pc${c ? " " + c : ""}"${at(x, y, w, h, r, d)}><div>${i}</div></div>`;
  const gl = (x, y, w, r, d, i, c) => `<div class="lp-gl${c ? " " + c : ""}"${at(x, y, w, 0, r, d)}>${i}</div>`;
  const inr = (k, l, b, w, fl) => `<span class="lp-in${fl ? " f" : ""}" style="left:${l}%;bottom:${b}%;width:${w}%">${cast(k)}</span>`;
  const sv = (i, d) => `<svg class="lx" style="--d:${d || 0}ms" viewBox="0 0 340 372" aria-hidden="true">${i}</svg>`;
  const row = (n, t, on, j) => `<p class="lp-r${on ? " on" : ""}" style="--j:${j || 0}"><i>${on ? ico(ok, 14) : ""}</i>${n ? `<b>${n}</b>` : ""}<span>${t}</span></p>`;
  const mini = (i, t, s) => `<div class="lp-mini">${ico(i, 18)}<div><strong>${t}</strong>${s ? `<small>${s}</small>` : ""}</div></div>`;
  const lines = (n, k) => `<div class="lp-ln">${Array.from({ length: n }, (_, i) => `<u style="width:${[92, 78, 86, 60][i % 4]}%"${k && k.includes(i) ? ' class="h"' : ""}></u>`).join("")}</div>`;
  return {
    tour: { up: 1, h: "Now go|solve it.", a: f => sv(`<path d="M92 44C300 44 300 126 170 132S40 214 170 220S300 300 236 320" class="lx-tl on"/>`) + [["Home", IC.home, 10, 4, -3], ["Dose", IC.syringe, 176, 88, 3], ["IV", IC.bag, 22, 176, -3], ["Drills", IC.target, 176, 262, 3]].map(([t, i, x, y, r], j) => gl(x, y, 150, r, 80 + j * 110, mini(i, t), "up" + (f || !j ? " on" : ""))).join("") + who("me", f ? 20 : 24, 246, 132, 0, 420) },
    tablet: { h: "Three tablets,|and you know why.", a: f => who("me", 104, -6, 132, 0, 120) + gl(22, 118, 296, -2, 60, `<strong>Order: 750 mg</strong>` + row("", "Ordered 750 mg", 1) + row("", "In stock 250 mg", 1, 1) + row("", f ? "Give 3 tablets" : "How many?", f, 2), "q") + (f ? chip(210, 300, 4, 420, ok, "Checked", 1) : chip(206, 300, 4, 420, IC.pill, "250 mg each")) },
    steps: { up: 1, h: "Not magic,|just steps.", a: f => gl(34, 10, 268, 2, 40, `<strong>Steps</strong>` + row("1", "750 ÷ 250", 1) + row("2", f ? "3 × 1 tablet" : "", f, 1) + row("3", f ? "Give 3 tablets" : "", f, 2), "q") + who("me", 190, 222, 148, 1, 260) + (f ? chip(20, 254, -3, 440, ok, "Units cancel", 1) + chip(44, 312, 3, 500, IC.book, "Sources") : chip(40, 268, -3, 440, IC.steps, "Why 3?")) },
    hold: { h: "Stop first,|then ask.", a: f => who("me", 182, -10, 142, 1, 120) + gl(16, 104, 262, -3, 60, `<strong>${f ? "Potassium 4.2" : "HOLD"}</strong>` + row("", f ? "Safe to start" : "Potassium 3.4", f) + row("", "Insulin drip", f, 1), "q") + pin(58, 66, 380, f ? ok : IC.shield, "big" + (f ? " on" : "")) + who("cat", 214, 236, 112, 1, 340) + chip(18, 300, -3, 460, f ? ok : IC.alert, f ? "Checked again" : "Call the doctor", f) },
    liquid: { up: 1, h: "The label|tells you.", a: f => [["Syrup", "125 mg in 5 mL", IC.bottle, 14, 6, -3], ["Injection", "60 mg in 2 mL", IC.syringe, 142, 84, 3], ["Powder", "250 mg in each mL", IC.vial, 10, 162, -2]].map(([t, s, i, x, y, r], j) => gl(x, y, 190, r, 60 + j * 110, mini(f ? ok : i, t, s), "up" + (f || !j ? " on" : ""))).join("") + who("me", 186, 224, 146, 1, 420) + (f ? chip(16, 300, -3, 500, ok, "10, 1 and 2 mL", 1) : chip(24, 300, -3, 500, IC.search, "How many mL?")) },
    drops: { h: "You can|count on it.", a: f => pin(170, 12, 40, IC.bag, "big") + sv(`<path d="M170 40V190" class="lx-tl on"/>`, 80) + [0, 1, 2].map(i => pin(170, 78 + i * 46, 160 + i * 110, IC.drop, f ? "on" : "")).join("") + who("me", -8, 190, 158, 0, 260) + gl(200, 150, 138, 4, 300, `<small>Drops per minute</small><strong class="big">${f ? 31 : "?"}</strong>`, "num") + (f ? chip(168, 300, -3, 480, ok, "A whole drop", 1) : chip(168, 300, -3, 480, IC.clock, "8 hours")) },
    pump: { up: 1, h: "Set the pump,|check it twice.", a: f => gl(40, 14, 258, -2, 60, `<small>Pump</small><strong class="big">${f ? 12 : "--"}</strong><small>mL per hour</small>`, "card on") + who("me", -8, 200, 156, 0, 260) + who("goat", 212, 214, 124, 1, 340) + (f ? chip(112, 178, 3, 460, ok, "Second check", 1) : chip(112, 178, 3, 460, IC.pump, "400 mg in 250 mL")) },
    child: { h: "Small patient,|careful math.", a: f => who("kid", 184, 6, 142, 1, 120) + gl(10, 26, 176, -3, 60, `<small>Weight</small><strong class="big">10 kg</strong>`, "num") + gl(24, 158, 290, 2, 160, row("", "Safe: 200 to 400 mg", 1) + row("", "Ordered: 300 mg", f, 1), "q") + who("me", -10, 284, 118, 0, 320) + (f ? chip(150, 304, 3, 460, ok, "Inside the range", 1) : chip(150, 304, 3, 460, IC.baby, "Is it safe?")) },
    scores: { up: 1, h: "Look, pick,|and it adds up.", a: f => gl(20, 8, 262, -2, 60, `<strong>Apgar</strong>` + row("", "Color", 1) + row("", "Pulse", f, 1), "q") + who("me", 184, 212, 150, 1, 280) + gl(14, 190, 150, 3, 340, `<small>Score</small><strong class="big">${f ? "9" : "?"}</strong>`, "num") + chip(30, 312, -3, 500, f ? ok : IC.cal, f ? "Due date too" : "When is it due?", f) },
    drills: { h: "Wrong once,|not twice.", a: f => gl(48, 0, 246, 5, 0, `<strong>&nbsp;</strong>` + lines(3), "wait") + gl(34, 26, 262, -2, 80, `<strong>Drops per minute</strong>` + row("1", "21", 1) + row("2", f ? "31" : "125", f, 1), "q") + (f ? who("me", 176, 208, 150, 1, 300) + chip(18, 276, -4, 460, ok, "All right", 1) : who("goat", 210, 214, 120, 1, 300) + who("me", -6, 222, 136, 0, 360) + chip(108, 312, 3, 460, IC.redo, "Try again")) },
    tools: { up: 1, h: "Your app,|your way.", a: f => [["Converter", IC.swap, 8, 8, -3], ["Drop counter", IC.tap, 148, 72, 3]].map(([t, i, x, y, r], j) => gl(x, y, 182, r, 60 + j * 110, mini(i, t), "up on")).join("") + gl(18, 146, 220, -2, 260, `<strong>Pedia</strong>` + row("", "Child's safe dose", 1) + row("", "Oral liquid", f, 1), "q") + who("me", 194, 232, 140, 1, 340) + (f ? chip(20, 318, -3, 480, ok, "Pinned", 1) : chip(20, 318, -3, 480, IC.pin, "Keep it close")) }
  };
})();
