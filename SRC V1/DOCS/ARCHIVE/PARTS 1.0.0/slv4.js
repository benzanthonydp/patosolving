/* PatoSolving 1.0.0 slv4.js: Distilled Drills Hub (with Skeleton Fallback) + Tactile Keypad Active Drills + Focused Tool Sub-Pages (Basic Math, Converter, Drip Tapper, Reference) launched from + Tools Sheet. */

let activeDrillSession = null;
let drillTimerIv = 0;
let toolPage = null; /* "basic" | "convert" | "tapper" | "reference" | null */

/* Quick Converter State */
let convCat = "weight";
let convA = "70";
let convFrom = "kg";
let convTo = "lb";

/* Interactive Bedside IV Drip-Rate Tap Counter */
let tapTimes = [];
let tapTarget = "31";
let tapLastBpm = 0;

function stopDrillTimer() {
  if (drillTimerIv) { clearInterval(drillTimerIv); drillTimerIv = 0; }
}

function exitDrillSession(silent) {
  stopDrillTimer();
  activeDrillSession = null;
  if (!silent) { navDir = "l"; showScreen(true); }
}

function openToolPage(sub) {
  const valid = ["basic", "convert", "tapper", "reference"];
  toolPage = valid.includes(sub) ? sub : "convert";
  navDir = "r";
  scrollTo(0, 0);
  showScreen(true);
}

function closeToolPage() {
  toolPage = null;
  navDir = "l";
  scrollTo(0, 0);
  showScreen(true);
}

function getDrillsEngine() { return window.PatoDrills || null; }

function isDrillsReady() {
  const pd = getDrillsEngine();
  return !!(pd && typeof pd.getStats === "function" && typeof pd.generate === "function");
}

function drillsSkeletonFallbackHTML() {
  if (typeof renderSkeleton === "function") return renderSkeleton("drills");
  return `<div class="slv-calc-shell" aria-hidden="true">
    <section class="slv-drl-hero">
      <div class="slv-drl-stats"><span class="sk pill" style="height:34px;width:44%"></span><span class="sk pill" style="height:24px;width:78px"></span></div>
      <div class="slv-dom-pills"><span class="sk" style="height:38px;border-radius:16px"></span><span class="sk" style="height:38px;border-radius:16px"></span><span class="sk" style="height:38px;border-radius:16px"></span></div>
      <span class="sk pill" style="height:46px;width:100%"></span>
    </section>
    <div class="agroup">
      <div class="arow-btn"><span class="sk circ" style="width:34px;height:34px"></span><span class="sk pill" style="height:13px;width:54%"></span></div>
      <div class="arow-btn"><span class="sk circ" style="width:34px;height:34px"></span><span class="sk pill" style="height:13px;width:48%"></span></div>
      <div class="arow-btn"><span class="sk circ" style="width:34px;height:34px"></span><span class="sk pill" style="height:13px;width:52%"></span></div>
    </div>
  </div>`;
}

function getDrillStats() {
  const pd = getDrillsEngine();
  if (pd && typeof pd.getStats === "function") return pd.getStats();
  const buckets = (pd && Array.isArray(pd.BUCKETS)) ? pd.BUCKETS : [
    { id: "conv", title: "Conversions" }, { id: "oral", title: "Oral Doses" }, { id: "parent", title: "Parenteral" },
    { id: "pedia", title: "Pediatric & SDR" }, { id: "iv_gtt", title: "Gravity IV Drip" }, { id: "iv_pump", title: "IV Pump & Blood" },
    { id: "crit_ob", title: "Critical Care & OB" }, { id: "conc", title: "Dilutions & mEq" }, { id: "specialty", title: "Burns, Labs & Scores" }
  ];
  return {
    buckets: buckets.map(b => ({ id: b.id, title: b.title || b.name, pct: 0, attempts: 0 })),
    domains: { conceptual: 0, unitConversion: 0, computational: 0 },
    streak: 0,
    totalAnswered: 0,
    overallPct: 0
  };
}

function startDrillMode(mode, bucketId) {
  const pd = getDrillsEngine();
  stopDrillTimer();
  toolPage = null;
  if (!isDrillsReady()) {
    tab = "drills";
    renderDrills();
    return;
  }
  let items = [];
  if (mode === "trap") {
    for (let i = 0; i < 5; i++) {
      const it = typeof pd.generateTrap === "function" ? pd.generateTrap(i) : null;
      if (it) items.push(it);
    }
  } else if (mode === "daily5" && typeof pd.buildDaily5 === "function") {
    items = pd.buildDaily5() || [];
  } else if (mode === "exam" && typeof pd.buildExam === "function") {
    items = pd.buildExam(20) || [];
  } else if (typeof pd.generate === "function") {
    const count = mode === "exam" ? 20 : mode === "daily5" ? 5 : 6;
    const bList = Array.isArray(pd.BUCKETS) ? pd.BUCKETS : [];
    for (let i = 0; i < count; i++) {
      const bid = bucketId || (bList.length ? bList[i % bList.length].id : "oral");
      const it = pd.generate(bid, mode);
      if (it) items.push(it);
    }
  }
  if (!items.length) {
    tab = "drills";
    renderDrills();
    return;
  }
  activeDrillSession = {
    mode,
    title: mode === "daily5" ? "Daily 5" : mode === "trap" ? "Find the Error" : mode === "exam" ? "20-Item Exam" : "Guided Practice",
    items,
    idx: 0,
    input: "",
    selectedStep: null,
    feedback: null,
    results: [],
    startedAt: Date.now(),
    limitSec: mode === "exam" ? 20 * 60 : 0,
    leftSec: mode === "exam" ? 20 * 60 : 0,
    finished: false
  };
  if (mode === "exam") {
    drillTimerIv = setInterval(() => {
      if (!activeDrillSession || activeDrillSession.finished) { stopDrillTimer(); return; }
      activeDrillSession.leftSec = Math.max(0, activeDrillSession.limitSec - Math.floor((Date.now() - activeDrillSession.startedAt) / 1000));
      const el = $("#drl-clock");
      if (el) el.textContent = fmtClock(activeDrillSession.leftSec);
      if (activeDrillSession.leftSec <= 0) {
        activeDrillSession.finished = true;
        stopDrillTimer();
        renderDrills();
      }
    }, 1000);
  }
  tab = "drills";
  navDir = "r";
  showScreen(true);
}

const fmtClock = sec => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

function handleDrillKey(k) {
  const s = activeDrillSession;
  if (!s || s.finished || s.feedback) return;
  if (k === "=") { submitDrillAnswer(); return; }
  buzz(10);
  let cur = String(s.input || "");
  if (k === "C") cur = "";
  else if (k === "DEL") cur = cur.slice(0, -1);
  else if (k === ".") { if (!cur.includes(".")) cur = cur === "" ? "0." : cur + "."; }
  else if (k === "00") { cur = cur === "" || cur === "0" ? "0" : cur + "00"; }
  else { cur = cur === "0" ? k : cur + k; }
  s.input = cur;
  const valEl = $("#drl-ans-val");
  if (valEl) {
    valEl.classList.toggle("is-empty", !cur);
    valEl.innerHTML = (cur ? esc(cur) : "0") + '<i class="slv-in-caret" aria-hidden="true"></i>';
  }
}

function submitDrillAnswer() {
  const s = activeDrillSession; if (!s || s.finished || s.feedback) return;
  const item = s.items[s.idx]; if (!item) return;
  const pd = getDrillsEngine();
  let grade;
  if (item.kind === "trap" || s.mode === "trap") {
    if (s.selectedStep == null) { islandPush("Tap a step first", { tone: "warn" }); return; }
    if (pd && typeof pd.grade === "function") grade = pd.grade(item, s.selectedStep);
    else {
      const ok = Number(s.selectedStep) === Number(item.errorStepIndex ?? item.trapStep ?? 0);
      grade = { ok, domain: ok ? null : "Conceptual", diagnosis: ok ? "Trap caught." : (item.explanation || "Review the safety error."), expectedDisplay: item.expectedDisplay || item.correctLabel || "" };
    }
  } else {
    const val = String(s.input || "").trim();
    if (!val) { islandPush("Enter an answer first", { tone: "warn" }); return; }
    if (val.includes(",")) { islandPush("Comma blocked", { sub: "Use a decimal point", tone: "warn" }); return; }
    if (pd && typeof pd.grade === "function") grade = pd.grade(item, val);
    else {
      const ok = val === String(item.expectedDisplay || item.answer || "");
      grade = { ok, domain: ok ? null : "Rounding", diagnosis: ok ? "Exact TJC-safe answer." : `Expected ${item.expectedDisplay || item.answer}`, expectedDisplay: item.expectedDisplay || item.answer || "" };
    }
  }
  s.feedback = grade;
  s.results.push({ item, ok: !!grade.ok, grade });
  buzz(grade.ok ? 16 : 30);
  renderDrills();
}

function openDrillStepsSheet() {
  const s = activeDrillSession; if (!s) return;
  const item = s.items[s.idx]; if (!item) return;
  const fSteps = item.proof && Array.isArray(item.proof.formulaSteps) ? item.proof.formulaSteps : [];
  const daSteps = item.proof && Array.isArray(item.proof.daSteps) ? item.proof.daSteps : [];
  const fb = s.feedback;
  const mkSteps = (h, arr) => `<div class="slv-method"><h4>${esc(h)}</h4><ol class="slv-steps">${arr.map((x, i) => `<li><span class="slv-step-n">${i + 1}</span><span>${esc(x)}</span></li>`).join("")}</ol></div>`;
  openSheet("Step-by-Step Proof", `<div class="acard-gap">
    ${fb && fb.expectedDisplay ? `<p class="slv-disp-sub">Expected: <b class="slv-exact-val">${esc(fb.expectedDisplay)} ${esc(item.unit || "")}</b></p>` : ""}
    ${fb && fb.diagnosis ? `<p class="slv-disp-sub">${esc(fb.diagnosis)}</p>` : ""}
    ${fSteps.length ? mkSteps("Formula Proof", fSteps) : ""}
    ${daSteps.length ? mkSteps("Dimensional Analysis", daSteps) : ""}
  </div>`);
}

function nextDrillItem() {
  const s = activeDrillSession; if (!s) return;
  if (s.idx + 1 >= s.items.length) {
    s.finished = true;
    stopDrillTimer();
  } else {
    s.idx++;
    s.input = "";
    s.selectedStep = null;
    s.feedback = null;
  }
  renderDrills();
}

function renderActiveDrillHTML() {
  const s = activeDrillSession;
  const xBtn = `<button type="button" class="iconbtn" data-do="drillexit" aria-label="Exit drill">${ico(IC.close, 19)}</button>`;
  bar(`<div class="ab-txt"><h1 class="ab-title sm">${esc(s.title)}</h1></div>`,
    (s.mode === "exam" && !s.finished ? `<span class="live-ind wave"><i class="live-dot" aria-hidden="true"></i><span class="slv-timer" id="drl-clock">${fmtClock(s.leftSec)}</span></span>` : "") + xBtn);

  if (s.finished) {
    const correct = s.results.filter(r => r.ok).length;
    const total = s.items.length || 1;
    const pct = Math.round((correct / total) * 100);
    const pass = pct >= 90;
    return `<div class="slv-calc-shell">
      <section class="slv-drl-hero" style="text-align:center;justify-items:center">
        <span class="slv-tag ${pass ? "ac" : "pop"}">${pass ? "90% Pass Met" : "Below 90%"}</span>
        <b class="slv-ans-val">${pct}%</b>
        <p class="slv-disp-sub"><b>${correct} / ${total}</b> verified</p>
        <div class="slv-btn-side">
          <button type="button" class="btn ghost" data-do="drillexit">Done</button>
          <button type="button" class="btn" data-drill-mode="${esc(s.mode)}">Again</button>
        </div>
      </section>
      <div class="agroup">${s.results.map((r, i) => `<div class="arow-btn" style="cursor:default">
        <span class="slv-pst${r.ok ? "" : " pop"}">${ico(r.ok ? IC.check : IC.alert, 16)}</span>
        <span class="am"><b>Item ${i + 1} · ${esc(r.item.bucketTitle || r.item.title || "Order")}</b><small>${esc(r.ok ? "Correct" : (r.grade.domain || "Review"))}</small></span>
      </div>`).join("")}</div>
    </div>`;
  }

  const item = s.items[s.idx];
  const isTrap = item.kind === "trap" || s.mode === "trap";
  const pct = Math.round(((s.idx + 1) / s.items.length) * 100);
  const fb = s.feedback;
  const trapSteps = Array.isArray(item.steps) ? item.steps : [];

  const keys = [
    ["7", "7", ""], ["8", "8", ""], ["9", "9", ""], ["DEL", ico(IC.del, 20), "fn"],
    ["4", "4", ""], ["5", "5", ""], ["6", "6", ""], ["C", "C", "clr"],
    ["1", "1", ""], ["2", "2", ""], ["3", "3", ""], ["=", "Check", "eq tall"],
    ["00", "00", ""], ["0", "0", ""], [".", ".", ""]
  ];

  const inputUI = isTrap
    ? `<div class="acard-gap">${trapSteps.map((st, i) => {
        const picked = s.selectedStep === i;
        const isTarget = fb && Number(i) === Number(item.errorStepIndex ?? item.trapStep ?? -1);
        const cls = fb ? (isTarget ? " ok" : (picked && !fb.ok ? " bad" : "")) : "";
        return `<button type="button" class="slv-trap-step${cls}" data-trap-step="${i}" aria-pressed="${picked}"${fb ? " disabled" : ""}>
          <span class="slv-step-n">${i + 1}</span>
          <span style="font-size:.85rem;line-height:1.4">${esc(typeof st === "string" ? st : (st.text || st.label || ""))}</span>
        </button>`;
      }).join("")}${fb ? "" : `<button type="button" class="btn wide" id="drl-check" data-do="drillcheck">${ico(IC.check, 17)}<span>Check Answer</span></button>`}</div>`
    : `<div class="slv-drl-ans-box">
        <span class="slv-in-val${s.input ? "" : " is-empty"}" id="drl-ans-val">${s.input ? esc(s.input) : "0"}${fb ? "" : '<i class="slv-in-caret" aria-hidden="true"></i>'}</span>
        ${item.unit ? `<span class="slv-ans-unit">${esc(item.unit)}</span>` : ""}
      </div>
      ${fb ? "" : `<div class="slv-pad" role="group" aria-label="Drill keypad">${keys.map(([k, lbl, cls]) => `<button type="button" class="slv-key${cls ? " " + cls : ""}" data-dkey="${esc(k)}" aria-label="${esc(k)}">${lbl}</button>`).join("")}</div>`}`;

  const fbCard = fb ? `<section class="slv-disp${fb.ok ? "" : " hold"}">
    <div class="slv-disp-top" style="min-height:auto">
      <b style="font-size:1.02rem;color:${fb.ok ? "var(--btn-ink)" : "var(--pop-t,var(--pop))"}">${fb.ok ? "Correct" : "Mistake Diagnosed"}</b>
      ${fb.domain ? `<span class="slv-tag pop">${esc(fb.domain)}</span>` : '<span class="slv-tag ac">Verified</span>'}
    </div>
    <p class="slv-disp-sub">${esc(fb.diagnosis || fb.explanation || "")}${fb.expectedDisplay ? ` · Answer: <b>${esc(fb.expectedDisplay)} ${esc(item.unit || "")}</b>` : ""}</p>
    <div class="slv-btn-side">
      <button type="button" class="btn ghost sm" data-do="drillsteps">${ico(IC.steps, 15)}<span>Steps</span></button>
      <button type="button" class="btn sm" data-do="drillnext">${s.idx + 1 >= s.items.length ? "Results" : "Next"}</button>
    </div>
  </section>` : "";

  return `<div class="slv-calc-shell">
    <div class="pr-top"><span>${s.idx + 1} / ${s.items.length}</span><span class="pr-bar"><b style="width:${pct}%"></b></span></div>
    <section class="slv-drl-card">
      <div class="slv-strip">
        <span class="slv-tag ac">${esc(item.bucketTitle || item.category || "Drill")}</span>
        ${isTrap ? '<span class="slv-tag pop">Trap</span>' : ""}
      </div>
      <p style="margin:0;font-size:.95rem;font-weight:700;line-height:1.45;color:var(--ink)">${esc(item.prompt || item.order || item.stem || "")}</p>
      ${item.trapDisplay ? `<div class="slv-guard"><span class="slv-guard-ic">${ico(IC.alert, 15)}</span><div class="slv-guard-tx"><b>Chart Note</b><p>${esc(item.trapDisplay)}</p></div></div>` : ""}
    </section>
    ${inputUI}
    ${fbCard}
  </div>`;
}

function renderDrills() {
  if (activeDrillSession) {
    $("#view").innerHTML = renderActiveDrillHTML();
    return;
  }
  bar(titleBar("Drills"), moonBtn() + avBtn());
  if (!isDrillsReady()) {
    $("#view").innerHTML = drillsSkeletonFallbackHTML();
    return;
  }
  const st = getDrillStats();
  const dom = st.domains || { conceptual: 0, unitConversion: 0, computational: 0 };
  const buckets = st.buckets || [];
  const attempted = buckets.filter(b => b.attempts > 0);
  const acc = Number.isFinite(st.overallPct)
    ? Math.round(st.overallPct)
    : (attempted.length ? Math.round(attempted.reduce((s, b) => s + (b.pct || 0), 0) / attempted.length) : 0);

  const hero = `<section class="slv-drl-hero" id="drl-daily">
    <div class="slv-drl-stats">
      <div><b class="slv-stat-v">${acc}%</b><span class="slv-stat-l">Accuracy</span></div>
      <span class="slv-tag ac">Streak ${st.streak || 0}</span>
    </div>
    <div class="slv-dom-pills">
      <div class="slv-dom-p${dom.conceptual ? " pop" : ""}"><span>Conceptual</span><b>${dom.conceptual || 0}</b></div>
      <div class="slv-dom-p${dom.unitConversion ? " pop" : ""}"><span>Units</span><b>${dom.unitConversion || 0}</b></div>
      <div class="slv-dom-p${dom.computational ? " pop" : ""}"><span>Rounding</span><b>${dom.computational || 0}</b></div>
    </div>
    <button type="button" class="btn wide" data-drill-mode="daily5">${ico(IC.drills, 17)}<span>Start Daily 5</span></button>
  </section>`;

  const modes = `<div class="agroup">
    <button type="button" class="arow-btn" data-drill-mode="guided"><span class="slv-pst">${ico(IC.book, 17)}</span><span class="am"><b>Guided Practice</b></span><span class="rval">${ico(IC.chev, 16)}</span></button>
    <button type="button" class="arow-btn" data-drill-mode="trap"><span class="slv-pst pop">${ico(IC.alert, 17)}</span><span class="am"><b>Find the Error</b></span><span class="rval"><span class="slv-tag pop">10 Traps</span>${ico(IC.chev, 16)}</span></button>
    <button type="button" class="arow-btn" data-drill-mode="exam"><span class="slv-pst">${ico(IC.clock, 17)}</span><span class="am"><b>20-Item Exam</b></span><span class="rval"><span class="slv-tag">20 min</span>${ico(IC.chev, 16)}</span></button>
  </div>`;

  if (isSplit()) {
    const radarRows = buckets.map(b => {
      const p = Math.max(0, Math.min(100, Math.round(b.pct || 0)));
      return `<div class="slv-rad-r"><span>${esc(b.title)}</span><div class="slv-rad-bar${p > 0 && p < 70 ? " low" : ""}"><i style="width:${Math.max(4, p)}%"></i></div><span class="slv-radar-pct">${p}%</span></div>`;
    }).join("");
    $("#view").innerHTML = `<div class="sp"><div class="sp-l">${hero}${modes}</div><div class="sp-r"><div class="slv-sec-hd"><h3>9-Bucket Mastery</h3><span>${st.totalAnswered || 0} logged</span></div><section class="slv-radar">${radarRows}</section></div></div>`;
  } else {
    $("#view").innerHTML = `<div class="slv-calc-shell">${hero}${modes}</div>`;
  }
}

/* ---------- Focused Tool Sub-Pages (Launched ONLY from + Tools Sheet) ---------- */
const CONV_CATS = [
  { id: "weight", label: "Weight", units: ["kg", "lb", "g"], fn: (v, a, b) => { const kg = a === "kg" ? v : a === "lb" ? v / 2.2 : v / 1000; return b === "kg" ? kg : b === "lb" ? kg * 2.2 : kg * 1000; }, note: "1 kg = 2.2 lb" },
  { id: "mass", label: "Mass", units: ["g", "mg", "mcg"], fn: (v, a, b) => { const mg = a === "g" ? v * 1000 : a === "mg" ? v : v / 1000; return b === "g" ? mg / 1000 : b === "mg" ? mg : mg * 1000; }, note: "Exact 1000x metric" },
  { id: "vol", label: "Volume", units: ["L", "mL", "tsp", "tbsp", "oz"], fn: (v, a, b) => { const m = { L: 1000, mL: 1, tsp: 5, tbsp: 15, oz: 30 }; return (v * m[a]) / m[b]; }, note: "1 tsp = 5 mL · 1 tbsp = 15 mL · 1 oz = 30 mL" },
  { id: "temp", label: "Temp", units: ["C", "F"], fn: (v, a, b) => a === b ? v : a === "C" ? (v * 9) / 5 + 32 : ((v - 32) * 5) / 9, note: "F = (C x 9/5) + 32" },
  { id: "lab_glu", label: "Glucose SI", units: ["mg/dL", "mmol/L"], fn: (v, a, b) => a === b ? v : a === "mg/dL" ? v / 18.0182 : v * 18.0182, note: "PH SI: 1 mmol/L = 18.0182 mg/dL" },
  { id: "lab_cr", label: "Creatinine SI", units: ["mg/dL", "umol/L"], fn: (v, a, b) => a === b ? v : a === "mg/dL" ? v * 88.4 : v / 88.4, note: "PH SI: 1 mg/dL = 88.4 umol/L" },
  { id: "lab_bun", label: "BUN SI", units: ["mg/dL", "mmol/L"], fn: (v, a, b) => a === b ? v : a === "mg/dL" ? v * 0.357 : v / 0.357, note: "PH SI: 1 mg/dL = 0.357 mmol/L" },
  { id: "conc", label: "% w/v", units: ["% w/v", "mg/mL"], fn: (v, a, b) => a === b ? v : a === "% w/v" ? v * 10 : v / 10, note: "1% w/v = 10 mg/mL" }
];

function computeQuickConvert() {
  const cat = CONV_CATS.find(c => c.id === convCat) || CONV_CATS[0];
  const raw = String(convA || "").trim();
  if (!raw) return { ok: false, out: "-", note: cat.note };
  if (raw.includes(",")) return { ok: false, out: "No commas", err: true, note: "Use a decimal point." };
  const n = Number(raw);
  if (!Number.isFinite(n)) return { ok: false, out: "Invalid", err: true, note: "Enter a number." };
  const res = cat.fn(n, convFrom, convTo);
  const clean = Number.isInteger(res) ? String(res) : Number(res.toFixed(4)).toString();
  return { ok: true, out: clean, note: cat.note };
}

function tapStatusText() {
  const targetN = Number(tapTarget) || 0;
  const diff = tapLastBpm && targetN ? Math.round(tapLastBpm - targetN) : 0;
  if (!tapLastBpm) return "Tap on each falling drop (3+ taps).";
  if (targetN > 0) {
    return Math.abs(diff) <= 2 ? `On target (${tapLastBpm} vs ${targetN})` : `${diff > 0 ? "+" + diff : diff} gtt/min vs ${targetN}`;
  }
  return `${tapLastBpm} gtt/min`;
}

function renderToolPage() {
  if (toolPage === "basic") {
    childBar("Basic Math");
    if (typeof renderBasicTool === "function") {
      const html = renderBasicTool();
      if (typeof html === "string" && html) $("#view").innerHTML = html;
    } else if (typeof renderSkeleton === "function") {
      $("#view").innerHTML = renderSkeleton("calc");
    }
    return;
  }

  if (toolPage === "tapper") {
    childBar("Drip Tapper");
    $("#view").innerHTML = `<div class="slv-calc-shell"><section class="gl-card slv-tapper" id="slv-tapper-card">
      <div class="slv-disp-top" style="width:100%;min-height:auto">
        <b style="font-size:1rem">Bedside Drip Rate</b>
        <span class="live-ind${tapTimes.length >= 2 ? " wave" : " muted"}"><i class="live-dot" aria-hidden="true"></i><span>${tapTimes.length >= 2 ? "Live" : "Ready"}</span></span>
      </div>
      <div class="slv-bpm" id="tap-bpm">${tapLastBpm ? tapLastBpm + " gtt/min" : "0 gtt/min"}</div>
      <p class="slv-disp-sub" id="tap-status">${esc(tapStatusText())}</p>
      <button type="button" class="slv-tap-btn" id="tap-go" data-do="driptap"><div><b>TAP DROP</b><small>${tapTimes.length} taps</small></div></button>
      <div class="slv-inrow" style="width:100%;max-width:290px">
        <input class="slv-in" id="tap-target" type="text" inputmode="numeric" value="${esc(tapTarget)}" placeholder="Target gtt/min" aria-label="Target gtt per minute">
        <button type="button" class="btn ghost sm" data-do="tapreset">Reset</button>
      </div>
    </section></div>`;
    return;
  }

  if (toolPage === "reference") {
    childBar("Reference");
    $("#view").innerHTML = `<div class="slv-calc-shell">
      <div class="slv-sec-hd"><h3>Syringe &amp; Rounding</h3><span>Curren · INS 2024</span></div>
      <div class="slv-tbl-wrap"><table class="slv-tbl">
        <thead><tr><th>Context</th><th>Rule</th><th>Example</th></tr></thead>
        <tbody>
          <tr><td><b>&lt; 1 mL</b></td><td>Round to 0.01 mL (TB syringe)</td><td class="slv-num">0.4667 -&gt; 0.47 mL</td></tr>
          <tr><td><b>&gt;= 1 mL</b></td><td>Round to 0.1 mL (3 / 5 mL syringe)</td><td class="slv-num">1.74 -&gt; 1.7 mL</td></tr>
          <tr><td><b>Gravity IV</b></td><td>Nearest whole gtt/min</td><td class="slv-num">31.25 -&gt; 31 gtt/min</td></tr>
          <tr><td><b>Pedia SDR</b></td><td>Never round above SDR_max</td><td class="slv-num">Truncation lock</td></tr>
          <tr><td><b>Tablets</b></td><td>Scored to 0.5; NEVER split ER/EC</td><td class="slv-num">Rule of 3</td></tr>
        </tbody>
      </table></div>

      <div class="slv-sec-hd"><h3>TJC Do-Not-Use</h3><span>IM.02.02.01</span></div>
      <div class="slv-tbl-wrap"><table class="slv-tbl">
        <thead><tr><th>Never Write</th><th>Write Instead</th></tr></thead>
        <tbody>
          <tr><td class="bad-col">U, u</td><td><b>units</b></td></tr>
          <tr><td class="bad-col">IU</td><td><b>International Units</b></td></tr>
          <tr><td class="bad-col">QD, QOD</td><td><b>daily, every other day</b></td></tr>
          <tr><td class="bad-col">5.0 (trailing zero)</td><td><b>5</b></td></tr>
          <tr><td class="bad-col">.5 (naked decimal)</td><td><b>0.5</b></td></tr>
          <tr><td class="bad-col">MS, MSO4, MgSO4</td><td><b>morphine / magnesium sulfate</b></td></tr>
        </tbody>
      </table></div>

      <div class="slv-sec-hd"><h3>FDA Tall Man &amp; LASA</h3><span>M-140</span></div>
      <div class="slv-tbl-wrap"><table class="slv-tbl">
        <thead><tr><th>Pair A</th><th>Pair B</th></tr></thead>
        <tbody>
          <tr><td><b>DOBUTamine</b></td><td><b>DOPamine</b></td></tr>
          <tr><td><b>niCARdipine</b></td><td><b>NIFEdipine</b></td></tr>
          <tr><td><b>predniSONE</b></td><td><b>prednisoLONE</b></td></tr>
          <tr><td><b>hydrALAZINE</b></td><td><b>hydrOXYzine</b></td></tr>
          <tr><td><b>Calcium Chloride</b></td><td><b>Calcium Gluconate (3x)</b></td></tr>
        </tbody>
      </table></div>

      <div class="slv-sec-hd"><h3>Core Formulas</h3><span>170 Sources</span></div>
      <section class="slv-adpie">
        <div class="slv-adpie-r"><b>Basic Dosage</b><p>(Desired / Have) x Quantity</p></div>
        <div class="slv-adpie-r"><b>Gravity IV</b><p>(Volume mL x Drop Factor) / Time min</p></div>
        <div class="slv-adpie-r"><b>Mosteller BSA</b><p>sqrt((Height cm x Weight kg) / 3600)</p></div>
        <div class="slv-adpie-r"><b>Holliday-Segar</b><p>100 / 50 / 20 mL/kg/day · 4-2-1 hourly</p></div>
        <div class="slv-adpie-r pop"><b>Safety Holds</b><p>DKA K+ &lt; 3.5 mmol/L · Peripheral &lt;= 900 mOsm/L · KCl &lt;= 40 mEq/L &amp; 10 mEq/hr · Catch-up &lt;= 25%</p></div>
      </section>
    </div>`;
    return;
  }

  /* Default toolPage === "convert" */
  childBar("Converter");
  const cv = computeQuickConvert();
  $("#view").innerHTML = `<div class="slv-calc-shell">
    <div class="slv-strip">${CONV_CATS.map(c => `<button type="button" class="slv-chip${c.id === convCat ? " on" : ""}" data-ccat="${c.id}">${esc(c.label)}</button>`).join("")}</div>
    <section class="slv-disp${cv.err ? " hold" : ""}" id="cv-disp">
      <div class="slv-disp-top">
        <div class="slv-disp-read"><span class="slv-ans-val${cv.err ? " hold" : ""}" id="cv-out">${esc(cv.out)}</span><span class="slv-ans-unit" id="cv-unit"${cv.ok ? "" : " hidden"}>${esc(convTo)}</span></div>
        <button type="button" class="slv-steps-btn" data-do="cvswap">${ico(IC.swap, 14)}<span>Swap</span></button>
      </div>
      <p class="slv-disp-sub" id="cv-note">${esc(cv.note)}</p>
    </section>
    <section class="slv-drl-card">
      <div class="slv-field">
        <label class="slv-flab" for="cv-in"><span>From (${esc(convFrom)})</span><span>To (${esc(convTo)})</span></label>
        <div class="slv-inrow">
          <input class="slv-in${cv.err ? " err" : ""}" id="cv-in" type="text" inputmode="decimal" value="${esc(convA)}" autocomplete="off">
          <button type="button" class="slv-unit-btn" data-do="cvfrom"><span>${esc(convFrom)}</span>${ico(IC.down, 13)}</button>
          <button type="button" class="slv-unit-btn" data-do="cvto"><span>${esc(convTo)}</span>${ico(IC.down, 13)}</button>
        </div>
      </div>
    </section>
  </div>`;
}

document.addEventListener("click", e => {
  const t = e.target; if (!(t instanceof Element) || t.closest("#sheet-root,#wel-root,#tour-root")) return;

  if (toolPage && toolPage !== "basic") {
    const cc = t.closest("[data-ccat]");
    if (cc) {
      convCat = cc.dataset.ccat;
      const cat = CONV_CATS.find(c => c.id === convCat) || CONV_CATS[0];
      convFrom = cat.units[0]; convTo = cat.units[1] || cat.units[0];
      renderToolPage(); return;
    }
    const act = t.closest("[data-do]");
    if (act) {
      const a = act.dataset.do;
      const cat = CONV_CATS.find(c => c.id === convCat) || CONV_CATS[0];
      if (a === "cvswap") { [convFrom, convTo] = [convTo, convFrom]; renderToolPage(); }
      else if (a === "cvfrom") openGooeyMenu(act, cat.units.map(u => ({ label: u, on: convFrom === u, fn: () => { convFrom = u; renderToolPage(); } })));
      else if (a === "cvto") openGooeyMenu(act, cat.units.map(u => ({ label: u, on: convTo === u, fn: () => { convTo = u; renderToolPage(); } })));
      else if (a === "driptap") {
        const now = Date.now();
        if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 10000) tapTimes = [];
        tapTimes.push(now);
        if (tapTimes.length > 10) tapTimes.shift();
        if (tapTimes.length >= 2) {
          const spanSec = (tapTimes[tapTimes.length - 1] - tapTimes[0]) / 1000;
          tapLastBpm = spanSec > 0 ? Math.round(((tapTimes.length - 1) / spanSec) * 60) : 0;
          appState.tapsDone = (appState.tapsDone || 0) + 1; saveState();
        }
        buzz(14); renderToolPage();
      } else if (a === "tapreset") {
        tapTimes = []; tapLastBpm = 0; renderToolPage();
      }
    }
    return;
  }

  if (tab === "drills" && !toolPage) {
    const dm = t.closest("[data-drill-mode]");
    if (dm) { buzz(16); startDrillMode(dm.dataset.drillMode); return; }
    const dk = t.closest("[data-dkey]");
    if (dk) { handleDrillKey(dk.dataset.dkey); return; }
    const ts = t.closest("[data-trap-step]");
    if (ts && activeDrillSession && !activeDrillSession.feedback) {
      activeDrillSession.selectedStep = +ts.dataset.trapStep;
      buzz(10); renderDrills(); return;
    }
    const act = t.closest("[data-do]");
    if (act) {
      if (act.dataset.do === "drillexit") exitDrillSession();
      else if (act.dataset.do === "drillcheck") submitDrillAnswer();
      else if (act.dataset.do === "drillnext") nextDrillItem();
      else if (act.dataset.do === "drillsteps") openDrillStepsSheet();
    }
  }
});

document.addEventListener("input", e => {
  const t = e.target; if (!(t instanceof Element)) return;
  if (toolPage === "convert" && t.id === "cv-in") {
    convA = t.value;
    const cv = computeQuickConvert();
    t.classList.toggle("err", !!cv.err);
    const disp = $("#cv-disp"); if (disp) disp.classList.toggle("hold", !!cv.err);
    const out = $("#cv-out"); if (out) { out.textContent = cv.out; out.classList.toggle("hold", !!cv.err); }
    const unit = $("#cv-unit"); if (unit) unit.hidden = !cv.ok;
    const note = $("#cv-note"); if (note) note.textContent = cv.note;
  } else if (toolPage === "tapper" && t.id === "tap-target") {
    tapTarget = t.value;
    const st = $("#tap-status"); if (st) st.textContent = tapStatusText();
  }
});

document.addEventListener("keydown", e => {
  if (tab !== "drills" || toolPage || !activeDrillSession || activeDrillSession.finished || activeDrillSession.feedback) return;
  if ($("#sheet-root").firstChild || $("#wel-root").firstChild || $("#tour-root").firstChild) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const item = activeDrillSession.items[activeDrillSession.idx];
  if (!item || item.kind === "trap" || activeDrillSession.mode === "trap") return;
  if (/^[0-9.]$/.test(e.key)) { e.preventDefault(); handleDrillKey(e.key); }
  else if (e.key === "Backspace") { e.preventDefault(); handleDrillKey("DEL"); }
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); handleDrillKey("="); }
  else if (e.key === ",") { e.preventDefault(); islandPush("Comma blocked", { sub: "Use a decimal point", tone: "warn" }); }
});
