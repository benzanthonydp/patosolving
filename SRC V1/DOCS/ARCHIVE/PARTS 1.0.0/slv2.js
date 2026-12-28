/* PatoSolving 1.0.0 slv2.js: 2 Dedicated Calculator Tabs (Dose 18 + IV 17 = 35), Live Visual Formula Layouts (7 Templates), Built-In Tactile Pato Keypad, Basic Math Tool, 1-Tap Steps Proof Sheet, Formula Picker Sheet, and + Tools Sheet. */

let solveQ = "";
let activeProofTab = null;

/* Separate calculator state per main tab ("dose" and "iv") */
const CALC_TABS = {
  dose: {
    id: "dose",
    title: "Dose",
    defaultGroup: "dose",
    defaultCalc: "oral_dose",
    groups: [
      {
        id: "dose",
        label: "Dose",
        icon: IC.syringe,
        items: [
          { id: "oral_dose", label: "Tablets" },
          { id: "oral_liquid", label: "Liquid" },
          { id: "parenteral_vol", label: "Injection" },
          { id: "reconstitution", label: "Powder" },
          { id: "conc_dilution", label: "Dilution" },
          { id: "insulin_heparin", label: "Insulin" }
        ]
      },
      {
        id: "pedia",
        label: "Pedia",
        icon: IC.baby,
        items: [
          { id: "pedia_sdr", label: "Pedia SDR" },
          { id: "bsa_mosteller", label: "BSA" },
          { id: "imci_rehydration", label: "IMCI" },
          { id: "apgar", label: "Apgar" },
          { id: "electrolyte_meq", label: "mEq/mg" },
          { id: "unit_convert", label: "SI/Units" }
        ]
      },
      {
        id: "ob",
        label: "OB & Scores",
        icon: IC.heart,
        items: [
          { id: "naegele_edd", label: "EDD/AOG" },
          { id: "mcdonald_johnson", label: "SFH/EFW" },
          { id: "bishop_score", label: "Bishop" },
          { id: "clinical_scores", label: "Scores" },
          { id: "hemo_sipa", label: "MAP/CPP" },
          { id: "renal_bmi_io", label: "CrCl/BMI" }
        ]
      }
    ]
  },
  iv: {
    id: "iv",
    title: "IV",
    defaultGroup: "rates",
    defaultCalc: "iv_gravity",
    groups: [
      {
        id: "rates",
        label: "Rates",
        icon: IC.drop,
        items: [
          { id: "iv_gravity", label: "Gravity" },
          { id: "iv_pump_ivpb", label: "Pump/IVPB" },
          { id: "iv_push_rate", label: "IV Push" },
          { id: "iv_duration", label: "Duration" },
          { id: "iv_offschedule", label: "Off-Sched" },
          { id: "blood_transfusion", label: "Blood" }
        ]
      },
      {
        id: "drips",
        label: "Drips",
        icon: IC.pulse,
        items: [
          { id: "crit_drip", label: "ICU Drips" },
          { id: "dka_insulin", label: "DKA K+" },
          { id: "kcl_guard", label: "KCl Guard" },
          { id: "oxytocin_drip", label: "Oxytocin" },
          { id: "magnesium_sulfate", label: "MgSO4" },
          { id: "iv_osmolarity", label: "Osmolarity" }
        ]
      },
      {
        id: "fluids",
        label: "Fluids",
        icon: IC.flame,
        items: [
          { id: "holliday_segar", label: "4-2-1" },
          { id: "burn_resus", label: "Burns" },
          { id: "pedia_uop", label: "Urine Out" },
          { id: "anion_gap_ca_na", label: "AG/Ca/Na" },
          { id: "serum_osm_abg", label: "Osm/ABG" }
        ]
      }
    ]
  }
};

/* Lookup table: calcId -> { tabId, groupId, shortLabel } */
const CALC_ROUTE = {};
Object.keys(CALC_TABS).forEach(tabId => {
  CALC_TABS[tabId].groups.forEach(g => {
    g.items.forEach(it => {
      CALC_ROUTE[it.id] = { tabId, groupId: g.id, shortLabel: it.label };
    });
  });
});

const FAM_ICONS = {
  oral_parent: IC.syringe,
  iv_blood: IC.drop,
  pedia_crit: IC.baby,
  ob_mat: IC.heart,
  er_labs: IC.flame,
  convert: IC.swap
};

const SALT_META = {
  kcl: { label: "KCl", mw: "74.55", val: "1" },
  cacl2: { label: "CaCl2", mw: "147.01", val: "2" },
  cagluconate: { label: "CaGluc", mw: "430.37", val: "2" },
  magnesium_sulfate: { label: "MgSO4", mw: "246.47", val: "2" },
  nacl: { label: "NaCl", mw: "58.44", val: "1" },
  nahco3: { label: "NaHCO3", mw: "84.01", val: "1" }
};

const OSM_PRESETS = {
  ns: { label: "0.9% NS", eq: "(9 g/L / 58.44) x 2 x 1000" },
  d5w: { label: "D5W", eq: "(50 g/L / 198.17) x 1 x 1000" },
  lr: { label: "LR", eq: "FDA Composite: 273 mOsm/L" },
  half_ns: { label: "0.45% NS", eq: "(4.5 g/L / 58.44) x 2 x 1000" },
  d5lr: { label: "D5LR", eq: "FDA Composite: 252 + 273 mOsm/L" },
  d5ns: { label: "D5NS", eq: "FDA Composite: 252 + 308 mOsm/L" },
  hypertonic_3_nacl: { label: "3% NaCl", eq: "(30 g/L / 58.44) x 2 x 1000" },
  custom: { label: "Custom", eq: "" }
};

const SI_LAB_META = {
  creatinine: { label: "SCr", conv: "mg/dL", si: "umol/L" },
  glucose: { label: "Glu", conv: "mg/dL", si: "mmol/L" },
  bun: { label: "BUN", conv: "mg/dL", si: "mmol/L" },
  calcium: { label: "Ca", conv: "mg/dL", si: "mmol/L" },
  bilirubin: { label: "Bili", conv: "mg/dL", si: "umol/L" },
  albumin: { label: "Alb", conv: "g/dL", si: "g/L" },
  hemoglobin: { label: "Hgb", conv: "g/dL", si: "g/L" }
};

const CONVERT_UNITS = {
  mass: ["mcg", "mg", "g", "kg"],
  volume: ["mL", "L", "tsp", "tbsp", "oz", "cup"],
  weight: ["kg", "lb", "g"],
  length: ["cm", "in", "m"],
  temp: ["C", "F"],
  concentration: ["%", "mg/mL", "1:N"]
};

/* Per-tab runtime state so Dose <-> IV switching preserves everything */
const tabCalcState = {
  dose: { id: null, group: null, inputs: {}, result: null, lint: [], fieldKey: null, drugOpen: false, extraOpen: false },
  iv: { id: null, group: null, inputs: {}, result: null, lint: [], fieldKey: null, drugOpen: false, extraOpen: false }
};

/* Legacy top-level mirrors synced with current tab (used by __draftApi and helpers) */
let calcMode = "formula";
let activeCalcId = (appState && appState.lastDoseId) || "oral_dose";
let activeCalcInputs = {};
let activeCalcResult = null;
let activeCalcLint = [];
let activeFieldKey = null;

/* Basic Exact-Rational Calculator State (used in + Tools -> Basic Math) */
let basicExpr = "";
let basicAns = "";
let basicErr = "";

function getMathCatalog() {
  const pm = window.PatoMath || {};
  return {
    list: Array.isArray(pm.CALC_CATALOG) ? pm.CALC_CATALOG : [],
    fams: Array.isArray(pm.CALC_FAMILIES) ? pm.CALC_FAMILIES : [],
    pm
  };
}

function getCalcById(id) {
  const { list } = getMathCatalog();
  return list.find(c => c.id === id) || list[0] || null;
}

function getFieldKey(f) { return f.key || f.name || f.id; }
function isNumericField(f) {
  const t = f.type || "number";
  return t === "number" || t === "decimal" || t === "int";
}

function normalizeFieldOptions(opts) {
  return (opts || []).map(o => typeof o === "object"
    ? { value: String(o.value ?? o.id ?? o.label), label: String(o.label ?? o.name ?? o.value) }
    : { value: String(o), label: String(o) });
}

function currentCalcTab() {
  if (typeof tab === "string" && (tab === "dose" || tab === "iv")) return tab;
  const r = CALC_ROUTE[activeCalcId];
  return r ? r.tabId : "dose";
}

function syncMirrorsFromTab(tabId) {
  const st = tabCalcState[tabId] || tabCalcState.dose;
  activeCalcId = st.id || CALC_TABS[tabId].defaultCalc;
  activeCalcInputs = st.inputs;
  activeCalcResult = st.result;
  activeCalcLint = st.lint;
  activeFieldKey = st.fieldKey;
}

function buildDefaultInputs(calc, prefill) {
  const saved = (!prefill && calcDraft && calcDraft[calc.id]) ? Object.assign({}, calcDraft[calc.id]) : {};
  const firstPreset = (!prefill && !Object.keys(saved).length && Array.isArray(calc.presets) && calc.presets[0] && calc.presets[0].inputs) ? calc.presets[0].inputs : null;
  const src = prefill || (Object.keys(saved).length ? saved : firstPreset) || {};
  const out = {};
  (calc.fields || []).forEach(f => {
    const k = getFieldKey(f);
    if (src[k] !== undefined && src[k] !== null) out[k] = String(src[k]);
    else if (f.type === "bool" || f.type === "boolean" || f.type === "toggle") out[k] = f.default === true ? "true" : "false";
    else if (f.defaultValue !== undefined) out[k] = String(f.defaultValue);
    else if (f.default !== undefined) out[k] = String(f.default);
    else if (Array.isArray(f.options) && f.options.length) {
      const o0 = f.options[0];
      out[k] = String(typeof o0 === "object" ? (o0.value ?? o0.id ?? o0.label) : o0);
    } else out[k] = "";
  });
  Object.keys(src).forEach(k => { if (out[k] === undefined && src[k] !== undefined && src[k] !== null) out[k] = String(src[k]); });
  return out;
}

/* Mode-aware visible numeric slots for keypad & Next-key cycling */
function getVisibleNumericSlots(calc, inp, extraOpen) {
  if (!calc) return [];
  const id = calc.id;
  inp = inp || {};
  switch (id) {
    case "oral_dose":
    case "oral_liquid":
    case "parenteral_vol":
      return ["desired", "have", "qty"];
    case "reconstitution":
      return (extraOpen || inp.vialMass || inp.diluentAdded)
        ? ["ordered", "finalConc", "vialMass", "diluentAdded"]
        : ["ordered", "finalConc"];
    case "conc_dilution": {
      const m = inp.mode || "c1v1";
      if (m === "ratio_dose") return ["ratioN", "desiredMg"];
      if (m === "pct_to_mgml") return ["pctVal"];
      return ["c2", "v2", "c1"];
    }
    case "insulin_heparin":
      return ["desiredUnits", "stockUnitsPerMl"];
    case "electrolyte_meq":
      return ["amount"];
    case "iv_gravity":
      return ["volumeMl", "time"];
    case "iv_pump_ivpb":
      return inp.isSecondary === "true" ? ["volumeMl", "time", "primaryRate"] : ["volumeMl", "time"];
    case "iv_push_rate":
      return ["totalVol", "totalMin"];
    case "iv_duration":
      return ["volumeMl", "rateMlHr"];
    case "iv_offschedule":
      return ["remVol", "remHr", "orderedVol", "orderedHr"];
    case "blood_transfusion":
      return ["volumeMl", "totalHr", "phase1Rate"];
    case "iv_osmolarity":
      return (inp.preset || "ns") === "custom" ? ["gPerL", "mw", "nIons"] : [];
    case "pedia_sdr": {
      const base = ["weight", "orderedDoseMg", "dosesPerDay", "sdrMin", "sdrMax"];
      return (extraOpen || inp.adultMaxSingleMg || inp.stockConcMgPerMl)
        ? base.concat(["adultMaxSingleMg", "stockConcMgPerMl"])
        : base;
    }
    case "crit_drip": {
      const m = inp.mode || "forward";
      const du = inp.doseUnit || "mcg/kg/min";
      const isWt = du.indexOf("/kg/") !== -1;
      const list = m === "reverse" ? ["pumpRate", "drugAmt", "bagMl"] : ["doseRate", "drugAmt", "bagMl"];
      if (isWt) list.splice(1, 0, "weight");
      if (m === "forward" && isWt && (extraOpen || inp.bolusPerKg)) list.push("bolusPerKg");
      return list;
    }
    case "dka_insulin":
      return ["serumK", "weight", "concUnitsPerMl", "bloodGlucose"];
    case "kcl_guard":
      return ["kclMeq", "bagMl", "rateMlHr"];
    case "bsa_mosteller":
      return ["height", "weight", "dosePerM2"];
    case "holliday_segar":
    case "imci_rehydration":
      return ["weight"];
    case "pedia_uop":
      return ["urineMl", "weight", "hours"];
    case "apgar":
    case "bishop_score":
      return [];
    case "naegele_edd":
      return ["cycleDays"];
    case "mcdonald_johnson":
      return ["sfhCm", "maternalWeightKg"];
    case "oxytocin_drip":
      return (inp.mode || "forward") === "reverse"
        ? ["pumpMlHr", "unitsInBag", "bagMl"]
        : ["doseMuMin", "unitsInBag", "bagMl"];
    case "magnesium_sulfate":
      return (inp.regimen || "zuspan_iv") === "pritchard_who"
        ? []
        : ["loadG", "loadBagMl", "loadMin", "maintGPerHr", "maintBagG", "maintBagMl"];
    case "burn_resus":
      return ["weight", "tbsaPct", "hoursDelayed"];
    case "hemo_sipa":
      return ["sbp", "dbp", "icp", "hr", "ageYears"];
    case "anion_gap_ca_na": {
      const m = inp.mode || "anion_gap";
      if (m === "corrected_ca") return ["totalCa", "albumin"];
      if (m === "corrected_na") return ["na", "glucose"];
      return ["na", "cl", "hco3", "albumin"];
    }
    case "serum_osm_abg": {
      const m = inp.mode || "osmolality";
      if (m === "abg") return ["ph", "paco2", "hco3"];
      return (extraOpen || inp.ethanol || inp.measuredOsm)
        ? ["na", "glucose", "bun", "ethanol", "measuredOsm"]
        : ["na", "glucose", "bun"];
    }
    case "renal_bmi_io": {
      const m = inp.mode || "renal_crcl";
      if (m === "bmi") return ["weightKg", "height"];
      if (m === "io_iwl") return ["intakeMl", "outputMl", "weightKg", "tempC"];
      return ["ageYears", "weightKg", "scr", "height"];
    }
    case "clinical_scores":
      return (inp.scoreType || "news2") === "news2"
        ? ["rr", "spo2", "sbp", "pulse", "tempC"]
        : [];
    case "unit_convert":
      return (inp.category || "si_lab") === "military_time" ? [] : ["value"];
    default:
      return (calc.fields || []).filter(isNumericField).map(getFieldKey);
  }
}

function ensureTabCalcReady(tabId) {
  const cfg = CALC_TABS[tabId] || CALC_TABS.dose;
  const st = tabCalcState[cfg.id];
  const { list } = getMathCatalog();
  if (!list.length) return null;

  const savedId = cfg.id === "iv" ? (appState.lastIvId || cfg.defaultCalc) : (appState.lastDoseId || cfg.defaultCalc);
  if (!st.id || !CALC_ROUTE[st.id] || CALC_ROUTE[st.id].tabId !== cfg.id) {
    st.id = (CALC_ROUTE[savedId] && CALC_ROUTE[savedId].tabId === cfg.id) ? savedId : cfg.defaultCalc;
  }
  const route = CALC_ROUTE[st.id];
  const savedGrp = cfg.id === "iv" ? appState.ivGroup : appState.doseGroup;
  if (!st.group || !cfg.groups.some(g => g.id === st.group)) {
    st.group = (savedGrp && cfg.groups.some(g => g.id === savedGrp)) ? savedGrp : (route ? route.groupId : cfg.defaultGroup);
  }

  const calc = getCalcById(st.id);
  if (!calc) return null;

  if (!Object.keys(st.inputs).length) {
    st.inputs = buildDefaultInputs(calc, null);
    st.drugOpen = false;
    st.extraOpen = false;
    syncMirrorsFromTab(cfg.id);
    runActiveCalc(true, cfg.id, true);
  } else {
    syncMirrorsFromTab(cfg.id);
  }

  const numKeys = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);
  if (!st.fieldKey || !numKeys.includes(st.fieldKey)) st.fieldKey = numKeys[0] || null;
  activeFieldKey = st.fieldKey;
  return calc;
}

function openCalculator(id, prefill, autoSolve) {
  const calc = getCalcById(id);
  if (!calc) return;
  const route = CALC_ROUTE[calc.id] || { tabId: "dose", groupId: "dose" };
  const targetTab = route.tabId;
  const st = tabCalcState[targetTab];

  const shellEl = $("#slv-calc-shell");
  const wasSameTab = !!(shellEl && shellEl.dataset && shellEl.dataset.ctab === targetTab) && !(typeof toolPage === "string" && toolPage) && !(typeof pfSub === "string" && pfSub);

  st.id = calc.id;
  st.group = route.groupId;
  st.inputs = buildDefaultInputs(calc, prefill || null);
  st.result = null;
  st.lint = [];
  st.drugOpen = false;
  st.extraOpen = false;
  const numKeys = getVisibleNumericSlots(calc, st.inputs, false);
  st.fieldKey = numKeys[0] || null;

  if (targetTab === "iv") {
    appState.lastIvId = calc.id;
    appState.ivGroup = route.groupId;
  } else {
    appState.lastDoseId = calc.id;
    appState.doseGroup = route.groupId;
  }
  appState.lastCalcId = calc.id;
  saveState();

  calcDraft[calc.id] = Object.assign({}, st.inputs);
  saveDraft();

  activeProofTab = settings.proofMethod || "both";
  calcMode = "formula";
  if (typeof toolPage !== "undefined") toolPage = null;
  if (typeof pfSub !== "undefined") pfSub = null;
  tab = targetTab;
  syncMirrorsFromTab(targetTab);

  if (autoSolve !== false) runActiveCalc(true, targetTab, true);

  if (wasSameTab && isSplit() && $("#slv-calc-host")) {
    $$(".slv-calc-row[data-calc]").forEach(r => r.classList.toggle("sel", r.dataset.calc === st.id));
    $("#slv-calc-host").innerHTML = renderCalculatorShellHTML(targetTab, true);
    wvRun($("#slv-calc-host"), "r", { railSteady: true });
  } else if (wasSameTab && !isSplit() && $("#slv-calc-shell")) {
    $("#slv-calc-shell").outerHTML = renderCalculatorShellHTML(targetTab, false);
  } else {
    showScreen(true);
  }
}

function runActiveCalc(silent, forceTab, skipRender) {
  const tabId = forceTab || currentCalcTab();
  const st = tabCalcState[tabId] || tabCalcState.dose;
  const calc = getCalcById(st.id);
  if (!calc || !window.PatoMath) return;

  const visibleNums = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);
  const lints = [];
  (calc.fields || []).forEach(f => {
    const k = getFieldKey(f);
    const v = String(st.inputs[k] ?? "");
    if ((isNumericField(f) || visibleNums.includes(k)) && v.includes(",")) {
      lints.push({ field: k, msg: `${f.label || k}: commas blocked, use a decimal point` });
    }
    if (typeof PatoMath.lintClinicalInput === "function" && v.trim() && (isNumericField(f) || k === "drugName")) {
      const found = PatoMath.lintClinicalInput(v);
      if (Array.isArray(found) && found.length) {
        found.forEach(x => lints.push({ field: k, msg: x.message || x.detail || `Avoid ${x.match}` }));
      }
    }
  });
  st.lint = lints;
  syncMirrorsFromTab(tabId);

  if (lints.some(x => x.msg.includes("commas blocked"))) {
    st.result = null;
    syncMirrorsFromTab(tabId);
    if (!silent) { buzz(28); islandPush("Comma blocked", { sub: "Use a decimal point only", tone: "bad" }); }
    if (!skipRender) refreshResultOnly(tabId);
    return;
  }

  const payload = Object.assign({}, st.inputs);
  (calc.fields || []).forEach(f => {
    const k = getFieldKey(f);
    if (f.type === "bool" || f.type === "boolean" || f.type === "toggle") {
      payload[k] = payload[k] === "true" || payload[k] === true;
    }
  });

  try {
    const res = PatoMath.solveCalculator(calc.id, payload, getClinicalPolicy());
    st.result = res;
    if (res && res.ok) {
      appState.solveCount = (appState.solveCount || 0) + 1;
      if ((res.alerts || []).some(a => a.tier === "block" || a.tier === "critical")) {
        appState.holdsCaught = (appState.holdsCaught || 0) + 1;
      }
      appState.recentCalcs = [{ id: calc.id, at: Date.now() }, ...(appState.recentCalcs || []).filter(r => r.id !== calc.id)].slice(0, 6);
      saveState();
      if (!silent) buzz(16);
    } else if (!silent) {
      buzz(24);
      const firstAlert = res && res.alerts && res.alerts[0];
      islandPush(firstAlert ? firstAlert.title : "Check inputs", { sub: firstAlert ? firstAlert.detail : "Fill required values", tone: "warn" });
    }
  } catch (err) {
    st.result = {
      ok: false,
      primaryDisplay: "HOLD",
      unit: "",
      exactDisplay: "",
      alerts: [{ tier: "block", title: "Input Error", detail: String(err && err.message || "Invalid value"), action: "Check numbers and units." }]
    };
    if (!silent) { buzz(28); islandPush("Input error", { sub: String(err && err.message || ""), tone: "bad" }); }
  }
  syncMirrorsFromTab(tabId);
  if (!skipRender) refreshResultOnly(tabId);
}

/* Bug #3 Fix: update ONLY #slv-disp when typing into [data-cf-txt] so focused <input> never loses focus! */
function refreshResultOnly(forceTab) {
  const tabId = forceTab || currentCalcTab();
  const st = tabCalcState[tabId] || tabCalcState.dose;
  const calc = getCalcById(st.id);
  const disp = $("#slv-disp");
  if (disp && calc) {
    disp.outerHTML = renderDisplayCardHTML(calc, st);
  }
}

function refreshCalcShell(forceTab) {
  const tabId = forceTab || currentCalcTab();
  const host = $("#slv-calc-shell");
  if (host) {
    host.outerHTML = renderCalculatorShellHTML(tabId, isSplit());
  }
}

function clearStaleOnEdit(textOnly) {
  const tabId = currentCalcTab();
  const st = tabCalcState[tabId] || tabCalcState.dose;
  st.result = null;
  st.lint = [];
  calcDraft[st.id] = Object.assign({}, st.inputs);
  saveDraft();
  syncMirrorsFromTab(tabId);
  if (textOnly) refreshResultOnly(tabId);
  else refreshCalcShell(tabId);
}

/* ---------- Formula Keypad Handler ---------- */
function handleFormulaKey(k) {
  const tabId = currentCalcTab();
  const st = tabCalcState[tabId] || tabCalcState.dose;
  const calc = getCalcById(st.id);
  if (!calc) return;
  const numKeys = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);

  if (k === "=") {
    runActiveCalc(false, tabId, true);
    refreshCalcShell(tabId);
    return;
  }
  if (k === "NEXT") {
    buzz(10);
    if (numKeys.length) {
      const idx = numKeys.indexOf(st.fieldKey);
      st.fieldKey = numKeys[(idx + 1) % numKeys.length];
      syncMirrorsFromTab(tabId);
      refreshCalcShell(tabId);
    }
    return;
  }
  if (!st.fieldKey || !numKeys.includes(st.fieldKey)) st.fieldKey = numKeys[0] || null;
  if (!st.fieldKey) return;

  buzz(10);
  let cur = String(st.inputs[st.fieldKey] ?? "");
  if (k === "C") cur = "";
  else if (k === "DEL") cur = cur.slice(0, -1);
  else if (k === ".") {
    if (!cur.includes(".")) cur = (cur === "" ? "0." : cur + ".");
  } else if (k === "00") {
    cur = cur === "" || cur === "0" ? "0" : cur + "00";
  } else {
    cur = cur === "0" ? k : cur + k;
  }
  st.inputs[st.fieldKey] = cur;
  clearStaleOnEdit(false);
}

/* ---------- Live Display & Triggered-Only Safety Guardrails ---------- */
function renderDisplayCardHTML(calc, st) {
  const res = st.result;
  const lints = st.lint || [];
  const alerts = res && Array.isArray(res.alerts) ? res.alerts : [];
  const criticals = alerts.filter(a => a.tier === "block" || a.tier === "critical");
  const hasHold = !!(res && (!res.ok || alerts.some(a => a.tier === "block")));
  const numKeys = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);
  const noKeypad = numKeys.length === 0;

  const lintHtml = lints.length
    ? `<div class="slv-guards">${lints.map(l => `<div class="slv-guard" role="alert"><span class="slv-guard-ic">${ico(IC.alert, 15)}</span><div class="slv-guard-tx"><b>Input Blocked</b><p>${esc(l.msg)}</p></div></div>`).join("")}</div>`
    : "";

  const guardHtml = criticals.length
    ? `<div class="slv-guards">${criticals.map(a => `<div class="slv-guard" role="alert"><span class="slv-guard-ic">${ico(IC.alert, 15)}</span><div class="slv-guard-tx"><b>${esc(a.title || "Clinical Alert")}</b><p>${esc(a.detail || "")}</p>${a.action ? `<small>${esc(a.action)}</small>` : ""}</div></div>`).join("")}</div>`
    : "";

  const primary = res ? (res.primaryDisplay || (hasHold ? "HOLD" : "-")) : "-";
  const unit = res && !hasHold && res.unit ? res.unit : "";
  const exactLine = res
    ? [res.exactDisplay, res.secondaryDisplay].filter(Boolean).join(" · ")
    : (noKeypad ? "Tap Solve to calculate" : "Tap = to solve");

  const footRight = res
    ? `<button type="button" class="slv-steps-btn" id="btn-steps" data-do="opensteps">${ico(IC.steps, 14)}<span>Steps</span>${ico(IC.chev, 13)}</button>`
    : (noKeypad ? `<button type="button" class="slv-steps-btn" data-do="solvenow">${ico(IC.check, 14)}<span>Solve</span></button>` : "");

  return `<section class="slv-disp${hasHold || lints.length ? " hold" : ""}" id="slv-disp" aria-live="polite">
    <div class="slv-disp-top">
      <div class="slv-disp-read">
        <span class="slv-ans-val${hasHold ? " hold" : (!res ? " muted" : "")}">${esc(primary)}</span>
        ${unit ? `<span class="slv-ans-unit">${esc(unit)}</span>` : ""}
      </div>
    </div>
    <p class="slv-disp-sub">${esc(exactLine)}</p>
    ${lintHtml}
    ${guardHtml}
    <div class="slv-disp-foot">
      <span class="slv-disp-status ${hasHold ? "hold" : (res && res.ok ? "ok" : "")}">${ico(hasHold ? IC.alert : IC.shield, 14)}<span>${hasHold ? "Safety Hold" : (res && res.ok ? "Dual Verified" : "Ready")}</span></span>
      ${footRight}
    </div>
  </section>`;
}

/* ---------- Live Visual Formula Slot & Equation Primitives (7 Composable Templates) ---------- */
function eqSlot(st, key, label, unitKey, staticUnit, unitSuffix) {
  const val = st.inputs[key] ?? "";
  const act = st.fieldKey === key;
  const err = String(val).includes(",");
  let uHtml = "";
  if (unitKey) {
    const curU = st.inputs[unitKey] || "";
    const dispU = unitSuffix ? (curU + unitSuffix) : curU;
    uHtml = `<button type="button" class="eq-u" data-cu-menu="${esc(unitKey)}" aria-haspopup="menu"><span>${esc(dispU)}</span>${ico(IC.down, 10)}</button>`;
  } else if (staticUnit) {
    uHtml = `<span class="eq-u static">${esc(staticUnit)}</span>`;
  }
  return `<div class="eq-slot${act ? " active" : ""}${err ? " err" : ""}" data-cf-focus="${esc(key)}" role="button" tabindex="0" aria-label="${esc(label)}">
    <span class="eq-lab">${esc(label)}</span>
    <span class="eq-val-row"><span class="eq-val${val === "" ? " is-empty" : ""}">${val === "" ? "0" : esc(val)}${act ? '<i class="slv-in-caret" aria-hidden="true"></i>' : ""}</span>${uHtml}</span>
  </div>`;
}

const eqOp = sym => `<span class="eq-op" aria-hidden="true">${esc(sym)}</span>`;
const eqFrac = (numHtml, denHtml) => `<span class="eq-frac"><span class="eq-num">${numHtml}</span><span class="eq-bar" aria-hidden="true"></span><span class="eq-den">${denHtml}</span></span>`;
const eqRow = html => `<div class="eq-row">${html}</div>`;
const eqPills = (key, cur, items, autoSolveFlag) => `<div class="slv-strip">${items.map(([v, l]) => `<button type="button" class="slv-chip${String(cur) === String(v) ? " on" : ""}" data-cf="${esc(key)}" data-cv="${esc(v)}"${autoSolveFlag ? ' data-autosolve="1"' : ""} aria-pressed="${String(cur) === String(v)}">${esc(l)}</button>`).join("")}</div>`;

function renderDrugChipAndInput(st) {
  const val = st.inputs.drugName || "";
  const toggleBtn = `<button type="button" class="eq-drug-chip${st.drugOpen || val ? " on" : ""}" data-do="toggledrug">${val ? esc(val) : "+ Drug"}</button>`;
  const inputRow = st.drugOpen
    ? `<div class="eq-drug-row"><input class="slv-in" data-cf-txt="drugName" type="text" value="${esc(val)}" placeholder="Optional drug name" autocomplete="off"></div>`
    : "";
  return { toggleBtn, inputRow };
}

function bishopDilationBucket(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return "0";
  if (n < 3) return "2";
  if (n < 5) return "3";
  return "5";
}
function bishopEffBucket(scale, inp) {
  if (scale === "original") {
    const n = Number(inp.effacementPct);
    if (!Number.isFinite(n) || n < 40) return "20";
    if (n < 60) return "40";
    if (n < 80) return "60";
    return "80";
  }
  const len = Number(inp.lengthCm);
  if (scale === "calder") {
    if (!Number.isFinite(len) || len > 4) return "4.5";
    if (len > 2) return "3";
    if (len >= 1) return "1.5";
    return "0.5";
  }
  if (!Number.isFinite(len) || len > 2.5) return "3";
  if (len > 1.5) return "2";
  if (len > 0.5) return "1.5";
  return "0.5";
}

function renderVisualEquationHTML(calc, st) {
  const id = calc.id;
  const inp = st.inputs;
  const S = (k, l, uk, su, suf) => eqSlot(st, k, l, uk, su, suf);
  let eqHtml = "";
  let optsHtml = "";
  let extraRows = "";

  switch (id) {
    /* ---------- TEMPLATE 1: Fraction x Factor ---------- */
    case "oral_dose": {
      const form = inp.form || "tablet";
      const rel = inp.releaseType || "IR";
      const scored = inp.scored !== "false";
      const drug = renderDrugChipAndInput(st);
      eqHtml = eqRow(
        eqFrac(S("desired", "Ordered D", "desiredUnit"), S("have", "Stock H", "haveUnit")) +
        eqOp("x") +
        S("qty", "Qty Q", null, form === "capsule" ? "cap" : "tab")
      );
      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${form === "tablet" ? " on" : ""}" data-cf="form" data-cv="tablet">Tablet</button>
        <button type="button" class="slv-chip${form === "capsule" ? " on" : ""}" data-cf="form" data-cv="capsule">Capsule</button>
        <button type="button" class="slv-chip${rel !== "IR" ? " pop" : ""}" data-cf-menu="releaseType">${esc(rel)} ${ico(IC.down, 11)}</button>
        ${form === "tablet" ? `<button type="button" class="slv-chip${scored ? " on" : ""}" data-cf="scored" data-cv="${scored ? "false" : "true"}">${scored ? "Scored" : "Unscored"}</button>` : ""}
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }
    case "oral_liquid": {
      const drug = renderDrugChipAndInput(st);
      eqHtml = eqRow(
        eqFrac(S("desired", "Ordered D", "desiredUnit"), S("have", "Stock H", "haveUnit")) +
        eqOp("x") +
        S("qty", "Vol Q", "qtyUnit")
      );
      optsHtml = `<div class="slv-strip">${drug.toggleBtn}</div>${drug.inputRow}`;
      break;
    }
    case "parenteral_vol": {
      const route = inp.route || "IVP";
      const site = inp.site || "ventrogluteal";
      const age = inp.patientAgeGroup || "adult";
      const drug = renderDrugChipAndInput(st);
      const siteMap = { ventrogluteal: "VG", vastus_lateralis: "VL", deltoid: "Deltoid" };
      eqHtml = eqRow(
        eqFrac(S("desired", "Ordered D", "desiredUnit"), S("have", "Stock H", "haveUnit")) +
        eqOp("x") +
        S("qty", "Vol", null, "mL")
      );
      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${route === "IVP" ? " on" : ""}" data-cf="route" data-cv="IVP">IVP</button>
        <button type="button" class="slv-chip${route === "IM" ? " on" : ""}" data-cf="route" data-cv="IM">IM</button>
        <button type="button" class="slv-chip${route === "SUBCUT" ? " on" : ""}" data-cf="route" data-cv="SUBCUT">Subcut</button>
        ${route === "IM" ? `<button type="button" class="slv-chip" data-cf-menu="site">${esc(siteMap[site] || site)} ${ico(IC.down, 11)}</button>` : ""}
        ${route === "IM" ? `<button type="button" class="slv-chip" data-cf-menu="patientAgeGroup">${esc(age)} ${ico(IC.down, 11)}</button>` : ""}
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }
    case "iv_gravity": {
      const df = inp.dropFactor || "15";
      eqHtml = eqRow(
        eqFrac(
          S("volumeMl", "Volume", null, "mL") + eqOp("x") +
          `<button type="button" class="eq-u" data-cf-menu="dropFactor">${esc(df)} gtt/mL ${ico(IC.down, 10)}</button>`,
          S("time", "Time", "timeUnit")
        )
      );
      optsHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Drop Factor</span>${eqPills("dropFactor", df, [["10", "10"], ["15", "15"], ["20", "20"], ["60", "60 Micro"]])}</div>`;
      break;
    }
    case "iv_push_rate": {
      const sec = inp.intervalSec || "15";
      eqHtml = eqRow(
        eqFrac(S("totalVol", "Volume", null, "mL"), S("totalMin", "Push Time", null, "min")) +
        eqOp("x") +
        `<button type="button" class="eq-u" data-cf-menu="intervalSec">${esc(sec)} sec ${ico(IC.down, 10)}</button>`
      );
      optsHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Interval</span>${eqPills("intervalSec", sec, [["15", "15 sec"], ["30", "30 sec"], ["60", "60 sec"]])}</div>`;
      break;
    }

    /* ---------- TEMPLATE 2: Direct Fraction ---------- */
    case "reconstitution": {
      const showDisp = st.extraOpen || !!(inp.vialMass || inp.diluentAdded);
      const drug = renderDrugChipAndInput(st);
      eqHtml = eqRow(
        eqFrac(S("ordered", "Ordered", "orderedUnit"), S("finalConc", "Final Conc", "finalConcUnit", null, "/mL"))
      );
      if (showDisp) {
        eqHtml += eqRow(
          eqOp("Check:") + S("vialMass", "Vial", "vialMassUnit") + eqOp("/") + S("diluentAdded", "Diluent", null, "mL")
        );
      }
      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${showDisp ? " on" : ""}" data-do="toggleextra">${showDisp ? "Displacement On" : "+ Displacement"}</button>
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }
    case "insulin_heparin": {
      const dt = inp.drugType || "heparin";
      eqHtml = eqRow(eqFrac(S("desiredUnits", "Ordered", null, "units"), S("stockUnitsPerMl", "Stock", null, "u/mL")));
      optsHtml = eqPills("drugType", dt, [["heparin", "Heparin"], ["insulin_u100", "U-100"], ["insulin_u500", "U-500"]]);
      break;
    }
    case "iv_pump_ivpb": {
      const isSec = inp.isSecondary === "true";
      const drug = renderDrugChipAndInput(st);
      eqHtml = eqRow(
        eqFrac(S("volumeMl", isSec ? "VTBI" : "Volume", null, "mL"), S("time", "Time", "timeUnit")) +
        (isSec ? (eqOp("->") + S("primaryRate", "Primary (opt)", null, "mL/hr")) : "")
      );
      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${isSec ? " on" : ""}" data-cf="isSecondary" data-cv="true">Secondary IVPB</button>
        <button type="button" class="slv-chip${!isSec ? " on" : ""}" data-cf="isSecondary" data-cv="false">Primary</button>
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }
    case "iv_duration": {
      eqHtml = eqRow(eqFrac(S("volumeMl", "Volume", null, "mL"), S("rateMlHr", "Rate", null, "mL/hr")));
      optsHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Start 24h</span><input class="slv-in" style="min-height:38px;max-width:140px;padding:0 12px;font-size:.88rem;text-align:center" data-cf-txt="startTime" type="text" value="${esc(inp.startTime || "")}" placeholder="22:00" autocomplete="off"></div>`;
      break;
    }
    case "pedia_uop": {
      const ag = inp.ageGroup || "infant_child";
      eqHtml = eqRow(
        eqFrac(S("urineMl", "Urine", null, "mL"), S("weight", "Weight", "weightUnit") + eqOp("x") + S("hours", "Time", null, "hr"))
      );
      optsHtml = eqPills("ageGroup", ag, [["infant_child", "Infant/Child (<1)"], ["adolescent_adult", "Adult (<0.5)"]]);
      break;
    }

    /* ---------- TEMPLATE 3: Algebraic / Multi-Term ---------- */
    case "conc_dilution": {
      const m = inp.mode || "c1v1";
      const drug = renderDrugChipAndInput(st);
      if (m === "ratio_dose") {
        eqHtml = eqRow(
          eqFrac(S("desiredMg", "Dose (opt)", null, "mg"), eqOp("1000 /") + S("ratioN", "1:N", null, "N"))
        );
      } else if (m === "pct_to_mgml") {
        eqHtml = eqRow(S("pctVal", "Percent", null, "% w/v") + eqOp("x 10 = mg/mL"));
      } else {
        eqHtml = eqRow(
          eqFrac(S("c2", "Target C2", null, "%") + eqOp("x") + S("v2", "Final V2", null, "mL"), S("c1", "Stock C1", null, "%"))
        );
      }
      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${m === "c1v1" ? " on" : ""}" data-cf="mode" data-cv="c1v1">C1V1=C2V2</button>
        <button type="button" class="slv-chip${m === "ratio_dose" ? " on" : ""}" data-cf="mode" data-cv="ratio_dose">1:N Ratio</button>
        <button type="button" class="slv-chip${m === "pct_to_mgml" ? " on" : ""}" data-cf="mode" data-cv="pct_to_mgml">% w/v</button>
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }
    case "iv_offschedule": {
      eqHtml = eqRow(
        eqFrac(S("remVol", "Rem Vol", null, "mL"), S("remHr", "Rem Hr", null, "hr")) +
        eqOp("vs") +
        eqFrac(S("orderedVol", "Ord Vol", null, "mL"), S("orderedHr", "Ord Hr", null, "hr"))
      );
      break;
    }
    case "blood_transfusion": {
      const df = inp.dropFactor || "10";
      eqHtml = eqRow(
        S("phase1Rate", "Ph1 (15m)", null, "mL/hr") +
        eqOp("->") +
        eqFrac(S("volumeMl", "Unit Vol", null, "mL") + eqOp("x " + df), S("totalHr", "Time <=4h", null, "hr"))
      );
      optsHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Blood Tubing</span>${eqPills("dropFactor", df, [["10", "10 gtt"], ["15", "15 gtt"], ["20", "20 gtt"]])}</div>`;
      break;
    }
    case "iv_osmolarity": {
      const pre = inp.preset || "ns";
      const meta = OSM_PRESETS[pre] || OSM_PRESETS.ns;
      if (pre === "custom") {
        eqHtml = eqRow(
          eqFrac(S("gPerL", "Solute", null, "g/L"), S("mw", "MW", null, "g/mol")) +
          eqOp("x") + S("nIons", "Ions", null, "n") + eqOp("x 1000")
        );
      } else {
        eqHtml = eqRow(`<span class="eq-op" style="font-size:.86rem">${esc(meta.label)}: ${esc(meta.eq)}</span>`);
      }
      optsHtml = eqPills("preset", pre, [
        ["ns", "0.9% NS"], ["d5w", "D5W"], ["lr", "LR"], ["half_ns", "0.45% NS"],
        ["d5lr", "D5LR"], ["d5ns", "D5NS"], ["hypertonic_3_nacl", "3% NaCl"], ["custom", "Custom"]
      ], true);
      break;
    }
    case "electrolyte_meq": {
      const saltKey = inp.salt || "kcl";
      const dir = inp.direction || "meq_to_mg";
      const sm = SALT_META[saltKey] || SALT_META.kcl;
      if (dir === "meq_to_mg") {
        eqHtml = eqRow(S("amount", "Amount", null, "mEq") + eqOp("x") + eqFrac(eqOp(sm.mw), eqOp("Val " + sm.val)));
      } else {
        eqHtml = eqRow(eqFrac(S("amount", "Amount", null, "mg") + eqOp("x Val " + sm.val), eqOp(sm.mw)));
      }
      optsHtml = eqPills("salt", saltKey, [
        ["kcl", "KCl"], ["cacl2", "CaCl2"], ["cagluconate", "CaGluc"], ["magnesium_sulfate", "MgSO4"], ["nacl", "NaCl"], ["nahco3", "NaHCO3"]
      ]) + eqPills("direction", dir, [["meq_to_mg", "mEq -> mg"], ["mg_to_meq", "mg -> mEq"]]);
      break;
    }
    case "burn_resus": {
      const pt = inp.patientType || "adult_thermal";
      const factor = pt === "adult_thermal" ? "2" : (pt === "peds_thermal" ? "3" : "4");
      eqHtml = eqRow(
        eqOp(factor + " mL x") + S("weight", "Weight", "weightUnit") + eqOp("x") + S("tbsaPct", "TBSA", null, "%")
      ) + eqRow(
        eqOp("Elapsed:") + S("hoursDelayed", "Delay", null, "hr") + eqOp("of 8 hr")
      );
      optsHtml = eqPills("patientType", pt, [["adult_thermal", "Adult 2 mL"], ["peds_thermal", "Peds 3 mL"], ["electrical", "Elec 4 mL"]]);
      break;
    }
    case "bsa_mosteller": {
      const sys = inp.system || "metric";
      const drug = renderDrugChipAndInput(st);
      eqHtml = eqRow(
        `<span class="eq-sqrt">${eqOp("sqrt")}${eqFrac(
          S("height", "Height", null, sys === "imperial" ? "in" : "cm") + eqOp("x") +
          S("weight", "Weight", null, sys === "imperial" ? "lb" : "kg"),
          eqOp(sys === "imperial" ? "3131" : "3600")
        )}</span>` +
        eqOp("x") + S("dosePerM2", "Dose (opt)", null, "mg/m2")
      );
      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${sys === "metric" ? " on" : ""}" data-cf="system" data-cv="metric">Metric cm/kg</button>
        <button type="button" class="slv-chip${sys === "imperial" ? " on" : ""}" data-cf="system" data-cv="imperial">Imperial in/lb</button>
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }

    /* ---------- TEMPLATE 4: Titrated Drip Chain ---------- */
    case "crit_drip": {
      const m = inp.mode || "forward";
      const du = inp.doseUnit || "mcg/kg/min";
      const isWt = du.indexOf("/kg/") !== -1;
      const isMin = du.endsWith("/min");
      const showBolus = m === "forward" && isWt && (st.extraOpen || !!inp.bolusPerKg);
      const drug = renderDrugChipAndInput(st);

      const bagConcHtml = S("drugAmt", "Drug", "drugAmtUnit") + eqOp("/") + S("bagMl", "Bag", null, "mL");
      if (m === "forward") {
        const num = S("doseRate", "Dose", null, du) + (isWt ? (eqOp("x") + S("weight", "Weight", "weightUnit")) : "") + (isMin ? eqOp("x 60") : "");
        eqHtml = eqRow(eqFrac(num, bagConcHtml));
        if (showBolus) eqHtml += eqRow(eqOp("Bolus:") + S("bolusPerKg", "Per kg", null, "/kg"));
      } else {
        const num = S("pumpRate", "Pump", null, "mL/hr") + eqOp("x (") + bagConcHtml + eqOp(")");
        const den = (isWt ? S("weight", "Weight", "weightUnit") : eqOp("1")) + (isMin ? eqOp("x 60") : "");
        eqHtml = eqRow(eqFrac(num, den));
      }

      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${m === "forward" ? " on" : ""}" data-cf="mode" data-cv="forward">Dose -> mL/hr</button>
        <button type="button" class="slv-chip${m === "reverse" ? " on" : ""}" data-cf="mode" data-cv="reverse">mL/hr -> Dose</button>
        <button type="button" class="slv-chip on" data-cf-menu="doseUnit">${esc(du)} ${ico(IC.down, 11)}</button>
        ${m === "forward" && isWt ? `<button type="button" class="slv-chip${showBolus ? " on" : ""}" data-do="toggleextra">${showBolus ? "Bolus On" : "+ Bolus"}</button>` : ""}
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }
    case "dka_insulin": {
      eqHtml = eqRow(
        eqOp("[") + S("serumK", "K+ Gate", null, "mmol/L") + eqOp("] ->") +
        eqFrac(eqOp("0.1 x") + S("weight", "Weight", "weightUnit"), S("concUnitsPerMl", "Conc", null, "u/mL"))
      ) + eqRow(eqOp("BG:") + S("bloodGlucose", "Glucose (opt)", null, "mg/dL"));
      break;
    }
    case "kcl_guard": {
      const acc = inp.access || "peripheral";
      eqHtml = eqRow(
        eqFrac(S("kclMeq", "KCl", null, "mEq"), S("bagMl", "Bag", null, "mL")) +
        eqOp("x") + S("rateMlHr", "Rate", null, "mL/hr")
      );
      optsHtml = eqPills("access", acc, [["peripheral", "Peripheral <=40/10"], ["central", "Central ECG <=20"]]);
      break;
    }
    case "oxytocin_drip": {
      const m = inp.mode || "forward";
      if (m === "forward") {
        eqHtml = eqRow(
          eqFrac(
            S("doseMuMin", "Dose", null, "mU/min") + eqOp("x 60 x") + S("bagMl", "Bag", null, "mL"),
            S("unitsInBag", "Bag U", null, "units") + eqOp("x 1000")
          )
        );
      } else {
        eqHtml = eqRow(
          eqFrac(
            S("pumpMlHr", "Pump", null, "mL/hr") + eqOp("x") + S("unitsInBag", "Bag U", null, "units") + eqOp("x 1000"),
            S("bagMl", "Bag", null, "mL") + eqOp("x 60")
          )
        );
      }
      optsHtml = eqPills("mode", m, [["forward", "mU/min -> mL/hr"], ["reverse", "mL/hr -> mU/min"]]);
      break;
    }
    case "magnesium_sulfate": {
      const reg = inp.regimen || "zuspan_iv";
      if (reg === "pritchard_who") {
        eqHtml = eqRow(`<span class="eq-op" style="font-size:.84rem">IV Load 4 g (20 mL 20%) + IM 10 g (5 g/buttock) -> 5 g IM q4h</span>`);
      } else {
        eqHtml = eqRow(
          eqOp("Load:") + S("loadG", "Dose", null, "g") +
          eqFrac(S("loadBagMl", "Bag", null, "mL") + eqOp("x 60"), S("loadMin", "Min", null, "min"))
        ) + eqRow(
          eqOp("Maint:") + eqFrac(S("maintGPerHr", "Rate", null, "g/hr") + eqOp("x") + S("maintBagMl", "Bag", null, "mL"), S("maintBagG", "Bag g", null, "g"))
        );
      }
      optsHtml = eqPills("regimen", reg, [["zuspan_iv", "Zuspan IV"], ["pritchard_who", "WHO Pritchard"]], true);
      break;
    }

    /* ---------- TEMPLATE 5: Weight Rule + Range Bar ---------- */
    case "pedia_sdr": {
      const basis = inp.sdrBasis || "day";
      const showCaps = st.extraOpen || !!(inp.adultMaxSingleMg || inp.stockConcMgPerMl);
      const drug = renderDrugChipAndInput(st);
      const resMeta = st.result && st.result.meta ? st.result.meta : null;
      let rangeBarHtml = "";
      if (resMeta && resMeta.maxDay && resMeta.evalDaily) {
        const maxN = typeof resMeta.maxDay.toNumber === "function" ? resMeta.maxDay.toNumber() : 0;
        const evalN = typeof resMeta.evalDaily.toNumber === "function" ? resMeta.evalDaily.toNumber() : 0;
        const minN = resMeta.minDay && typeof resMeta.minDay.toNumber === "function" ? resMeta.minDay.toNumber() : 0;
        if (maxN > 0) {
          const pct = Math.max(4, Math.min(100, Math.round((evalN / maxN) * 100)));
          const over = !!resMeta.blocked || evalN > maxN;
          rangeBarHtml = `<div class="eq-range"><div class="eq-range-top"><span>Min ${Math.round(minN)} mg/d</span><b>${Math.round(evalN)} mg/d</b><span>Max ${Math.round(maxN)} mg/d</span></div><div class="eq-range-track"><div class="eq-range-fill${over ? " pop" : ""}" style="width:${pct}%"></div></div></div>`;
        }
      }
      eqHtml = eqRow(
        S("weight", "Weight", "weightUnit") + eqOp("·") +
        S("orderedDoseMg", "Order", null, "mg") + eqOp("x") + S("dosesPerDay", "Freq", null, "/d")
      ) + eqRow(
        eqOp("[") + S("sdrMin", "Min", null, "mg/kg") + eqOp("..") + S("sdrMax", "Max", null, "mg/kg") + eqOp("]") +
        `<button type="button" class="eq-u" data-cf="sdrBasis" data-cv="${basis === "day" ? "dose" : "day"}">/${esc(basis)}</button>`
      ) + rangeBarHtml;
      if (showCaps) {
        eqHtml += eqRow(S("adultMaxSingleMg", "Adult Cap", null, "mg") + eqOp("·") + S("stockConcMgPerMl", "Stock", null, "mg/mL"));
      }
      optsHtml = `<div class="slv-strip">
        <button type="button" class="slv-chip${showCaps ? " on" : ""}" data-do="toggleextra">${showCaps ? "Caps/Stock On" : "+ Caps/Stock"}</button>
        ${drug.toggleBtn}
      </div>${drug.inputRow}`;
      break;
    }
    case "holliday_segar": {
      eqHtml = eqRow(S("weight", "Weight", "weightUnit") + eqOp("-> 100/50/20 & 4-2-1"));
      break;
    }
    case "imci_rehydration": {
      const plan = inp.plan || "plan_b";
      const ruleTxt = plan === "plan_b" ? "75 mL/kg x" : "(30 + 70) mL/kg x";
      const timeTxt = plan === "plan_b" ? "-> 4 hr ORS" : (plan === "plan_c_lt12m" ? "-> 1h + 5h" : "-> 30m + 2.5h");
      eqHtml = eqRow(eqOp(ruleTxt) + S("weight", "Weight", "weightUnit") + eqOp(timeTxt));
      optsHtml = eqPills("plan", plan, [["plan_b", "Plan B"], ["plan_c_lt12m", "Plan C <12m"], ["plan_c_ge12m", "Plan C >=12m"]]);
      break;
    }

    /* ---------- TEMPLATE 6: Clinical Equation Trio ---------- */
    case "hemo_sipa": {
      eqHtml = eqRow(
        eqFrac(S("sbp", "SBP", null, "mmHg") + eqOp("+ 2x") + S("dbp", "DBP", null, "mmHg"), eqOp("3")) +
        eqOp("-") + S("icp", "ICP (opt)", null, "mmHg")
      ) + eqRow(
        eqOp("SI:") + eqFrac(S("hr", "HR (opt)", null, "bpm"), eqOp("SBP")) + eqOp("·") + S("ageYears", "Age", null, "yr")
      );
      break;
    }
    case "anion_gap_ca_na": {
      const m = inp.mode || "anion_gap";
      if (m === "corrected_ca") {
        eqHtml = eqRow(S("totalCa", "Total Ca", null, "mg/dL") + eqOp("+ 0.8(4 -") + S("albumin", "Alb", null, "g/dL") + eqOp(")"));
      } else if (m === "corrected_na") {
        eqHtml = eqRow(S("na", "Na+", null, "mEq/L") + eqOp("+ 0.016(") + S("glucose", "Glucose", null, "mg/dL") + eqOp("- 100)"));
      } else {
        eqHtml = eqRow(
          S("na", "Na+", null, "mEq/L") + eqOp("- (") + S("cl", "Cl-", null, "mEq/L") + eqOp("+") + S("hco3", "HCO3", null, "mEq/L") + eqOp(")")
        ) + eqRow(eqOp("Figge:") + S("albumin", "Alb (opt)", null, "g/dL"));
      }
      optsHtml = eqPills("mode", m, [["anion_gap", "Anion Gap"], ["corrected_ca", "Corr Ca"], ["corrected_na", "Corr Na"]]);
      break;
    }
    case "serum_osm_abg": {
      const m = inp.mode || "osmolality";
      if (m === "abg") {
        const chr = inp.chronic === "true";
        eqHtml = eqRow(S("ph", "pH", null, "") + eqOp("·") + S("paco2", "PaCO2", null, "mmHg") + eqOp("·") + S("hco3", "HCO3-", null, "mEq/L"));
        optsHtml = `<div class="slv-strip">
          <button type="button" class="slv-chip" data-cf="mode" data-cv="osmolality">Serum Osm</button>
          <button type="button" class="slv-chip on" data-cf="mode" data-cv="abg">ABG Winter's</button>
          <button type="button" class="slv-chip${chr ? " on" : ""}" data-cf="chronic" data-cv="${chr ? "false" : "true"}">${chr ? "Chronic" : "Acute"}</button>
        </div>`;
      } else {
        const showEt = st.extraOpen || !!(inp.ethanol || inp.measuredOsm);
        eqHtml = eqRow(
          eqOp("2x") + S("na", "Na+", null, "mEq/L") + eqOp("+") +
          eqFrac(S("glucose", "Glu", null, "mg/dL"), eqOp("18")) + eqOp("+") +
          eqFrac(S("bun", "BUN", null, "mg/dL"), eqOp("2.8"))
        );
        if (showEt) {
          eqHtml += eqRow(S("ethanol", "EtOH /3.7", null, "mg/dL") + eqOp("·") + S("measuredOsm", "Meas Osm", null, "mOsm"));
        }
        optsHtml = `<div class="slv-strip">
          <button type="button" class="slv-chip on" data-cf="mode" data-cv="osmolality">Serum Osm</button>
          <button type="button" class="slv-chip" data-cf="mode" data-cv="abg">ABG Winter's</button>
          <button type="button" class="slv-chip${showEt ? " on" : ""}" data-do="toggleextra">${showEt ? "Gap On" : "+ EtOH/Gap"}</button>
        </div>`;
      }
      break;
    }
    case "renal_bmi_io": {
      const m = inp.mode || "renal_crcl";
      if (m === "bmi") {
        eqHtml = eqRow(eqFrac(S("weightKg", "Weight", null, "kg"), S("height", "Height", "heightUnit") + eqOp("^2")));
        optsHtml = eqPills("mode", m, [["renal_crcl", "CrCl"], ["bmi", "BMI"], ["io_iwl", "I&O"]]);
      } else if (m === "io_iwl") {
        eqHtml = eqRow(S("intakeMl", "Intake", null, "mL") + eqOp("-") + S("outputMl", "Output", null, "mL")) +
          eqRow(S("weightKg", "Wt (opt)", null, "kg") + eqOp("·") + S("tempC", "Temp", null, "C"));
        optsHtml = eqPills("mode", m, [["renal_crcl", "CrCl"], ["bmi", "BMI"], ["io_iwl", "I&O"]]);
      } else {
        const sex = inp.sex || "female";
        eqHtml = eqRow(
          eqFrac(
            eqOp("(140 -") + S("ageYears", "Age", null, "yr") + eqOp(") x") + S("weightKg", "ABW", null, "kg"),
            eqOp("72 x") + S("scr", "SCr", null, "mg/dL")
          )
        ) + eqRow(eqOp("IBW:") + S("height", "Height", "heightUnit") + (sex === "female" ? eqOp("x 0.85") : ""));
        optsHtml = `<div class="slv-strip">
          <button type="button" class="slv-chip on" data-cf="mode" data-cv="renal_crcl">CrCl</button>
          <button type="button" class="slv-chip" data-cf="mode" data-cv="bmi">BMI</button>
          <button type="button" class="slv-chip" data-cf="mode" data-cv="io_iwl">I&O</button>
          <button type="button" class="slv-chip${sex === "female" ? " on" : ""}" data-cf="sex" data-cv="${sex === "female" ? "male" : "female"}">${sex === "female" ? "Female x0.85" : "Male"}</button>
        </div>`;
      }
      break;
    }
    case "naegele_edd": {
      eqHtml = eqRow(
        `<div class="eq-slot" style="cursor:default"><span class="eq-lab">LMP</span><input class="slv-in-text" style="width:124px;font-size:.86rem" data-cf-txt="lmp" type="date" value="${esc(inp.lmp || "")}" aria-label="Last Menstrual Period"></div>` +
        eqOp("+ 280d") +
        S("cycleDays", "Cycle", null, "d")
      );
      optsHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Visit (AOG)</span><input class="slv-in" style="min-height:38px;max-width:170px;padding:0 12px;font-size:.84rem" data-cf-txt="visitDate" type="date" value="${esc(inp.visitDate || "")}" aria-label="Visit date for AOG"></div>`;
      break;
    }
    case "mcdonald_johnson": {
      const sta = inp.station || "above";
      const nVal = sta === "below" ? "11" : (sta === "at" ? "12" : "13");
      eqHtml = eqRow(
        eqFrac(S("sfhCm", "SFH", null, "cm") + eqOp("x 8"), eqOp("7")) +
        eqOp("&") + eqOp("(SFH - " + nVal + ") x 155")
      ) + eqRow(eqOp("Adj:") + S("maternalWeightKg", "Mat Wt (opt)", null, "kg"));
      optsHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Station</span>${eqPills("station", sta, [["above", "Above (-13)"], ["at", "At (-12)"], ["below", "Below (-11)"]])}</div>`;
      break;
    }

    /* ---------- TEMPLATE 7: Tap Scoreboard / Converter ---------- */
    case "apgar": {
      const rows = [
        ["appearance", "Appear", [["0", "0 Blue"], ["1", "1 Acro"], ["2", "2 Pink"]]],
        ["pulse", "Pulse", [["0", "0 None"], ["1", "1 <100"], ["2", "2 >=100"]]],
        ["grimace", "Grimace", [["0", "0 None"], ["1", "1 Grim"], ["2", "2 Cry"]]],
        ["activity", "Activity", [["0", "0 Limp"], ["1", "1 Flex"], ["2", "2 Active"]]],
        ["respiration", "Resp", [["0", "0 None"], ["1", "1 Weak"], ["2", "2 Cry"]]]
      ];
      eqHtml = rows.map(([k, lab, opts]) => `<div class="slv-opt-row"><span class="slv-opt-lab">${esc(lab)}</span>${eqPills(k, inp[k] || "2", opts, true)}</div>`).join("");
      break;
    }
    case "bishop_score": {
      const sc = inp.scale || "original";
      const dBucket = bishopDilationBucket(inp.dilationCm);
      const eBucket = bishopEffBucket(sc, inp);
      const effKey = sc === "original" ? "effacementPct" : "lengthCm";
      const effOpts = sc === "original"
        ? [["20", "0-30%"], ["40", "40-50%"], ["60", "60-70%"], ["80", ">=80%"]]
        : sc === "calder"
          ? [["4.5", ">4cm"], ["3", "2-4"], ["1.5", "1-2"], ["0.5", "<1"]]
          : [["3", ">2.5"], ["2", "1.6-2.5"], ["1.5", "0.6-1.5"], ["0.5", "<=0.5"]];
      eqHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Dilation</span>${eqPills("dilationCm", dBucket, [["0", "0"], ["2", "1-2"], ["3", "3-4"], ["5", ">=5cm"]], true)}</div>
        <div class="slv-opt-row"><span class="slv-opt-lab">${sc === "original" ? "Efface" : "Length"}</span>${eqPills(effKey, eBucket, effOpts, true)}</div>
        <div class="slv-opt-row"><span class="slv-opt-lab">Station</span>${eqPills("station", inp.station || "0", [["-3", "-3"], ["-2", "-2"], ["-1", "-1"], ["0", "0"], ["+1", "+1"], ["+2", "+2"]], true)}</div>
        <div class="slv-opt-row"><span class="slv-opt-lab">Firmness</span>${eqPills("consistency", inp.consistency || "soft", [["firm", "Firm"], ["medium", "Med"], ["soft", "Soft"]], true)}</div>
        <div class="slv-opt-row"><span class="slv-opt-lab">Position</span>${eqPills("position", inp.position || "anterior", [["posterior", "Post"], ["mid", "Mid"], ["anterior", "Ant"]], true)}</div>`;
      optsHtml = eqPills("scale", sc, [["original", "Original %"], ["calder", "Calder cm"], ["modern", "Modern cm"]], true);
      break;
    }
    case "clinical_scores": {
      const stype = inp.scoreType || "news2";
      optsHtml = eqPills("scoreType", stype, [["news2", "NEWS2"], ["gcs", "GCS"], ["braden", "Braden"], ["morse", "Morse"]], true);
      if (stype === "news2") {
        const sc2 = inp.spo2Scale || "1";
        const o2 = inp.onOxygen === "true";
        eqHtml = eqRow(S("rr", "RR", null, "/m") + S("spo2", "SpO2", null, "%") + S("sbp", "SBP", null, "mmHg")) +
          eqRow(S("pulse", "Pulse", null, "/m") + S("tempC", "Temp", null, "C"));
        extraRows = `<div class="slv-strip">
          <button type="button" class="slv-chip${sc2 === "1" ? " on" : ""}" data-cf="spo2Scale" data-cv="1">SpO2 S1</button>
          <button type="button" class="slv-chip${sc2 === "2" ? " on" : ""}" data-cf="spo2Scale" data-cv="2">S2 COPD</button>
          <button type="button" class="slv-chip${o2 ? " pop" : ""}" data-cf="onOxygen" data-cv="${o2 ? "false" : "true"}">${o2 ? "On O2 (+2)" : "Room Air"}</button>
          <button type="button" class="slv-chip" data-cf-menu="consciousness">ACVPU: ${esc(inp.consciousness || "A")} ${ico(IC.down, 11)}</button>
        </div>`;
      } else if (stype === "gcs") {
        const peds = inp.gcsPeds === "true";
        eqHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Eye</span>${eqPills("gcsEye", inp.gcsEye || "4", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">Verbal</span>${eqPills("gcsVerbal", inp.gcsVerbal || "5", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">Motor</span>${eqPills("gcsMotor", inp.gcsMotor || "6", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">Scale</span>${eqPills("gcsPeds", peds ? "true" : "false", [["false", "Adult"], ["true", "Peds <2y"]], true)}</div>`;
      } else if (stype === "braden") {
        const bRows = [
          ["sensory", "Sensory", 4], ["moisture", "Moisture", 4], ["activity", "Activity", 4],
          ["mobility", "Mobility", 4], ["nutrition", "Nutrition", 4], ["friction", "Friction", 3]
        ];
        eqHtml = bRows.map(([k, lab, max]) => {
          const arr = [];
          for (let i = 1; i <= max; i++) arr.push([String(i), String(i)]);
          return `<div class="slv-opt-row"><span class="slv-opt-lab">${esc(lab)}</span>${eqPills(k, inp[k] || String(max), arr, true)}</div>`;
        }).join("");
      } else {
        eqHtml = `<div class="slv-opt-row"><span class="slv-opt-lab">Fall Hx</span>${eqPills("fallHx", inp.fallHx || "0", [["0", "No (0)"], ["25", "Yes (25)"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">2nd Dx</span>${eqPills("secondaryDx", inp.secondaryDx || "0", [["0", "No (0)"], ["15", "Yes (15)"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">Aid</span>${eqPills("ambAid", inp.ambAid || "0", [["0", "None"], ["15", "Cane (15)"], ["30", "Furn (30)"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">IV Lock</span>${eqPills("ivLock", inp.ivLock || "0", [["0", "No (0)"], ["20", "Yes (20)"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">Gait</span>${eqPills("gait", inp.gait || "0", [["0", "Norm"], ["10", "Weak (10)"], ["20", "Imp (20)"]], true)}</div>
          <div class="slv-opt-row"><span class="slv-opt-lab">Mental</span>${eqPills("mental", inp.mental || "0", [["0", "Orient"], ["15", "Forget (15)"]], true)}</div>`;
      }
      break;
    }
    case "unit_convert": {
      const cat = inp.category || "si_lab";
      optsHtml = eqPills("category", cat, [
        ["si_lab", "SI Lab"], ["mass", "Mass"], ["volume", "Vol"], ["weight", "Weight"],
        ["length", "Length"], ["temp", "Temp"], ["concentration", "Conc"], ["military_time", "24h"]
      ]);
      if (cat === "si_lab") {
        const lt = inp.labTest || "creatinine";
        const dir = inp.labDirection || "si_to_conv";
        const meta = SI_LAB_META[lt] || SI_LAB_META.creatinine;
        const inU = dir === "si_to_conv" ? meta.si : meta.conv;
        const outU = dir === "si_to_conv" ? meta.conv : meta.si;
        eqHtml = eqRow(
          S("value", meta.label, null, inU) +
          `<button type="button" class="eq-u" data-do="swapunit" aria-label="Swap direction">${ico(IC.swap, 13)}</button>` +
          `<span class="eq-op">${esc(outU)}</span>`
        );
        extraRows = eqPills("labTest", lt, [
          ["creatinine", "SCr"], ["glucose", "Glu"], ["bun", "BUN"], ["calcium", "Ca"], ["bilirubin", "Bili"], ["albumin", "Alb"], ["hemoglobin", "Hgb"]
        ]);
      } else if (cat === "military_time") {
        eqHtml = eqRow(
          `<div class="eq-slot" style="cursor:default;flex:1"><span class="eq-lab">Time (12h or 24h)</span><input class="slv-in-text" data-cf-txt="value" type="text" value="${esc(inp.value || "")}" placeholder="22:00 or 2:30 PM" autocomplete="off"></div>` +
          `<button type="button" class="slv-steps-btn" data-do="solvenow">Convert</button>`
        );
      } else {
        const units = CONVERT_UNITS[cat] || ["mg", "mcg"];
        const fromU = units.includes(inp.fromUnit) ? inp.fromUnit : units[0];
        const toU = units.includes(inp.toUnit) ? inp.toUnit : (units[1] || units[0]);
        if (inp.fromUnit !== fromU) inp.fromUnit = fromU;
        if (inp.toUnit !== toU) inp.toUnit = toU;
        eqHtml = eqRow(
          S("value", "Value", "fromUnit") +
          `<button type="button" class="eq-u" data-do="swapunit" aria-label="Swap units">${ico(IC.swap, 13)}</button>` +
          `<button type="button" class="eq-u" data-cu-menu="toUnit">${esc(toU)} ${ico(IC.down, 10)}</button>`
        );
      }
      break;
    }
    default: {
      const nums = (calc.fields || []).filter(isNumericField);
      eqHtml = eqRow(nums.map(f => S(getFieldKey(f), f.label || getFieldKey(f))).join(""));
    }
  }

  const hasHold = !!(st.result && (!st.result.ok || (st.result.alerts || []).some(a => a.tier === "block")));
  return `<section class="slv-eq-box${hasHold ? " hold" : ""}" aria-label="${esc(calc.title)}">${eqHtml}</section>${optsHtml}${extraRows}`;
}

function renderFormulaKeypadHTML(calc, st) {
  const numKeys = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);
  if (!numKeys.length) return "";
  const keys = [
    ["7", "7", ""], ["8", "8", ""], ["9", "9", ""], ["DEL", ico(IC.del, 20), "fn"],
    ["4", "4", ""], ["5", "5", ""], ["6", "6", ""], ["C", "C", "clr"],
    ["1", "1", ""], ["2", "2", ""], ["3", "3", ""], ["NEXT", "Next", "fn"],
    ["00", "00", ""], ["0", "0", ""], [".", ".", ""], ["=", "=", "eq"]
  ];
  return `<div class="slv-pad" role="group" aria-label="Clinical keypad">${keys.map(([k, lbl, cls]) => `<button type="button" class="slv-key${cls ? " " + cls : ""}" data-fkey="${esc(k)}" aria-label="${esc(k)}">${lbl}</button>`).join("")}</div>`;
}

/* ---------- Zero-Confusion 2-Row Selector (Phone) & Expanded 3-Group Rail (Split) ---------- */
function renderTopSelectorHTML(tabId, st, calc, splitMode) {
  const cfg = CALC_TABS[tabId] || CALC_TABS.dose;
  const hasPresets = calc && Array.isArray(calc.presets) && calc.presets.length > 0;

  if (splitMode) {
    return `<div class="slv-mode-bar">
      <div class="slv-mode-pick" style="cursor:default">
        <span class="slv-mp-l">${ico(FAM_ICONS[calc && calc.family] || IC.solve, 17)}<span class="slv-mp-t">${esc(calc ? calc.title : cfg.title)}</span></span>
      </div>
      ${hasPresets ? `<button type="button" class="slv-mode-btn" data-do="presets" aria-label="Examples">${ico(IC.spark, 15)}<span>Examples</span></button>` : ""}
      <button type="button" class="slv-mode-btn" id="btn-formula-pick" data-do="pickformula" aria-label="All 35 Formulas">${ico(IC.search, 15)}</button>
    </div>`;
  }

  const grp = cfg.groups.find(g => g.id === st.group) || cfg.groups[0];
  const row1 = `<div class="slv-grp-row">
    <div class="slv-grp-tabs" role="tablist" aria-label="${esc(cfg.title)} groups">
      ${cfg.groups.map(g => `<button type="button" role="tab" class="slv-grp-pill${g.id === grp.id ? " on" : ""}" data-calc-grp="${esc(g.id)}" aria-selected="${g.id === grp.id}" aria-pressed="${g.id === grp.id}">${esc(g.label)}</button>`).join("")}
    </div>
    <button type="button" class="slv-ico-pill" id="btn-formula-pick" data-do="pickformula" aria-label="Search all 35 formulas">${ico(IC.search, 16)}</button>
    ${hasPresets ? `<button type="button" class="slv-ico-pill" data-do="presets" aria-label="Examples">${ico(IC.spark, 16)}</button>` : ""}
  </div>`;

  const row2 = `<div class="slv-fstrip" role="group" aria-label="${esc(grp.label)} formulas">
    ${grp.items.map(it => `<button type="button" class="slv-chip${it.id === st.id ? " on" : ""}" data-calc="${esc(it.id)}" aria-pressed="${it.id === st.id}">${esc(it.label)}</button>`).join("")}
  </div>`;

  return row1 + row2;
}

function renderCalculatorShellHTML(tabId, splitMode) {
  const calc = ensureTabCalcReady(tabId);
  if (!calc) {
    return typeof renderSkeleton === "function" ? renderSkeleton("calc") : '<div class="empty">Loading calculators...</div>';
  }
  const st = tabCalcState[tabId];
  return `<div class="slv-calc-shell" id="slv-calc-shell" data-ctab="${esc(tabId)}">
    ${renderTopSelectorHTML(tabId, st, calc, !!splitMode)}
    ${renderDisplayCardHTML(calc, st)}
    ${renderVisualEquationHTML(calc, st)}
    ${renderFormulaKeypadHTML(calc, st)}
  </div>`;
}

function renderSplitRailHTML(tabId) {
  const { list } = getMathCatalog();
  if (!list.length) {
    return typeof renderSkeleton === "function" ? renderSkeleton("rail") : "";
  }
  const cfg = CALC_TABS[tabId] || CALC_TABS.dose;
  const st = tabCalcState[tabId];
  const q = solveQ.trim().toLowerCase();
  const searchBar = `<div class="sbar-row"><label class="hsearch">${ico(IC.search, 17)}<input type="search" id="slv-search" value="${esc(solveQ)}" placeholder="Search 35 formulas" autocomplete="off" aria-label="Search formulas"></label></div>`;

  if (q) {
    const hits = list.filter(c => [c.id, c.title, c.family, (CALC_ROUTE[c.id] && CALC_ROUTE[c.id].shortLabel) || "", ...(c.tags || [])].join(" ").toLowerCase().includes(q));
    return `${searchBar}${hits.length
      ? `<div class="slv-fam-card">${hits.map(c => `<button type="button" class="slv-calc-row${st.id === c.id ? " sel" : ""}" data-calc="${esc(c.id)}"><b>${esc(c.title)}</b>${ico(IC.chev, 15)}</button>`).join("")}</div>`
      : '<div class="empty">No matching formula.</div>'}`;
  }

  const grpCards = cfg.groups.map(g => `<section class="slv-fam-card sm-acc" data-grp-acc="${esc(g.id)}" data-open="1">
    <button type="button" class="slv-fam-btn" data-fam-toggle="grp_${esc(g.id)}" aria-expanded="true">
      <span class="slv-pst">${ico(g.icon, 16)}</span>
      <b>${esc(g.label)}</b>
      <span class="slv-fam-cnt">${g.items.length}</span>
      <span class="sm-acc-ch">${ico(IC.down, 16)}</span>
    </button>
    <div class="sm-acc-b"><div class="sm-acc-bi">${g.items.map(it => {
      const c = getCalcById(it.id);
      return `<button type="button" class="slv-calc-row${st.id === it.id ? " sel" : ""}" data-calc="${esc(it.id)}"><b>${esc(it.label)}</b><small style="color:var(--muted);font-size:.72rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:52%">${esc(c ? c.title.split("(")[0].trim() : "")}</small>${ico(IC.chev, 14)}</button>`;
    }).join("")}</div></div>
  </section>`).join("");

  return `${searchBar}<div class="slv-pick-list">${grpCards}</div>`;
}

/* ---------- 2 Dedicated Calculator Pages: renderDose() & renderIV() ---------- */
function renderCalcTabPage(tabId) {
  bar(brandHTML(), moonBtn() + avBtn());
  const calc = ensureTabCalcReady(tabId);
  if (!calc) {
    $("#view").innerHTML = typeof renderSkeleton === "function" ? renderSkeleton("calc") : "";
    return;
  }
  if (isSplit()) {
    $("#view").innerHTML = `<div class="sp">
      <div class="sp-l" id="slv-dir-host">${renderSplitRailHTML(tabId)}</div>
      <div class="sp-r" id="slv-calc-host">${renderCalculatorShellHTML(tabId, true)}</div>
    </div>`;
  } else {
    $("#view").innerHTML = renderCalculatorShellHTML(tabId, false);
  }
}

function renderDose() { renderCalcTabPage("dose"); }
function renderIV() { renderCalcTabPage("iv"); }
function renderSolve() { renderCalcTabPage(currentCalcTab()); }

/* ---------- Dual-Method Steps Proof Sheet ---------- */
function renderProofSheetBody(calc, res) {
  const mode = activeProofTab || settings.proofMethod || "both";
  const modes = [["both", "Compare"], ["formula", "Formula"], ["da", "Dim. Analysis"]];
  const mIdx = Math.max(0, modes.findIndex(x => x[0] === mode));
  const alerts = Array.isArray(res.alerts) ? res.alerts : [];
  const cancels = Array.isArray(res.cancellations) ? res.cancellations : [];
  const fSteps = Array.isArray(res.formulaSteps) ? res.formulaSteps : [];
  const daSteps = Array.isArray(res.daSteps) ? res.daSteps : [];
  const srcs = Array.isArray(res.sourceIds) && res.sourceIds.length ? res.sourceIds : (calc.sourceIds || []);

  const guardHtml = alerts.length ? `<div class="slv-guards">${alerts.map(a => {
    const adv = a.tier === "advisory";
    return `<div class="slv-guard${adv ? " advisory" : ""}" role="alert">
      <span class="slv-guard-ic">${ico(adv ? IC.info : IC.alert, 16)}</span>
      <div class="slv-guard-tx"><b>${esc(a.title || "Clinical Guardrail")}</b><p>${esc(a.detail || "")}</p>${a.action ? `<small>${esc(a.action)}</small>` : ""}</div>
    </div>`;
  }).join("")}</div>` : "";

  const cancelHtml = cancels.length ? `<div class="slv-cancel-row">${cancels.map(c => {
    if (typeof c === "string") return `<span class="slv-cx">${esc(c)}</span>`;
    if (c.type === "cancel") return `<span class="slv-cx"><s>${esc(c.numeratorUnit || "")}</s> / <s>${esc(c.denominatorUnit || "")}</s></span>`;
    if (c.type === "convert") return `<span class="slv-cx"><s>${esc(c.fromUnit || "")}</s> <b>-> ${esc(c.toUnit || "")}</b></span>`;
    return `<span class="slv-cx">${esc(c.detail || "")}</span>`;
  }).join("")}</div>` : "";

  const mkSteps = (h, arr) => `<div class="slv-method"><h4>${esc(h)}</h4><ol class="slv-steps">${arr.map((s, i) => `<li><span class="slv-step-n">${i + 1}</span><span>${esc(s)}</span></li>`).join("")}</ol></div>`;

  return `<div id="proof-sheet-inner" class="acard-gap">
    <div class="slv-disp-top" style="min-height:auto">
      <div class="slv-disp-read"><span class="slv-ans-val" style="font-size:1.75rem">${esc(res.primaryDisplay || "HOLD")}</span>${res.unit ? `<span class="slv-ans-unit">${esc(res.unit)}</span>` : ""}</div>
      <span class="slv-tag ac">Dual Verified</span>
    </div>
    ${res.exactDisplay || res.roundingRule ? `<p class="slv-disp-sub">${esc([res.exactDisplay, res.roundingRule].filter(Boolean).join(" · "))}</p>` : ""}
    ${guardHtml}
    ${(fSteps.length || daSteps.length) ? `<div class="al-seg" role="tablist" style="--n:3;--i:${mIdx}">${modes.map(([id, lbl]) => `<button type="button" role="tab" data-ptab="${id}" aria-selected="${mode === id}">${esc(lbl)}</button>`).join("")}</div>` : ""}
    ${cancelHtml}
    ${(mode === "both" || mode === "formula") && fSteps.length ? mkSteps("Clinical Formula (D/H x Q)", fSteps) : ""}
    ${(mode === "both" || mode === "da") && daSteps.length ? mkSteps("Dimensional Analysis", daSteps) : ""}
    ${srcs.length ? `<div class="slv-src-row">${srcs.map(s => `<span class="slv-src-chip">${esc(s)}</span>`).join("")}</div>` : ""}
    <div class="slv-btn-side">
      <button type="button" class="btn ghost sm" data-do="copyproof">${ico(IC.cp, 15)}<span>Copy</span></button>
      <button type="button" class="btn sm" data-do="savelog">${ico(IC.check, 15)}<span>Save log</span></button>
    </div>
    <p class="slv-disc">${esc(res.footerDisclaimer || (window.PatoMath && PatoMath.FOOTER_DISCLAIMER) || "Verify against physician order, institutional policy, and licensed pharmacist/CI.")}</p>
  </div>`;
}

function openProofSheet() {
  const tabId = currentCalcTab();
  const st = tabCalcState[tabId] || tabCalcState.dose;
  const calc = getCalcById(st.id);
  if (!calc || !st.result) return;
  const res = st.result;
  const s = openSheet(calc.title, renderProofSheetBody(calc, res));
  s.addEventListener("click", e => {
    const pt = e.target.closest("[data-ptab]");
    if (pt) {
      activeProofTab = pt.dataset.ptab;
      const box = s.querySelector("#proof-sheet-inner");
      if (box) box.outerHTML = renderProofSheetBody(calc, res);
      return;
    }
    const act = e.target.closest("[data-do]");
    if (!act) return;
    if (act.dataset.do === "copyproof") {
      const txt = [
        `${calc.title}: ${res.primaryDisplay} ${res.unit || ""}`.trim(),
        res.exactDisplay || "",
        ...(res.formulaSteps || []).map((x, i) => `Formula ${i + 1}: ${x}`),
        ...(res.daSteps || []).map((x, i) => `DA ${i + 1}: ${x}`)
      ].filter(Boolean).join("\n");
      if (typeof copyText === "function") copyText(txt);
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      buzz(16);
      islandPush("Proof copied", { tone: "ok" });
    } else if (act.dataset.do === "savelog") {
      calcLog.unshift({
        id: "log-" + Date.now(),
        calcId: calc.id,
        title: calc.title,
        summary: `${res.primaryDisplay} ${res.unit || ""}`.trim(),
        at: Date.now()
      });
      saveLog();
      buzz(18);
      islandPush("Saved to log", { sub: calc.title, tone: "ok" });
    }
  });
}

/* ---------- All 35 Formula Picker Sheet ---------- */
function renderFormulaPickerListHTML() {
  const { list } = getMathCatalog();
  const q = solveQ.trim().toLowerCase();
  const searchBar = `<div class="sbar-row"><label class="hsearch">${ico(IC.search, 17)}<input type="search" id="slv-sh-search" value="${esc(solveQ)}" placeholder="Search all 35 formulas" autocomplete="off" aria-label="Search formulas"></label></div>`;
  if (q) {
    const hits = list.filter(c => [c.id, c.title, c.family, (CALC_ROUTE[c.id] && CALC_ROUTE[c.id].shortLabel) || "", ...(c.tags || [])].join(" ").toLowerCase().includes(q));
    return `${searchBar}${hits.length
      ? `<div class="slv-fam-card">${hits.map(c => `<button type="button" class="slv-calc-row${activeCalcId === c.id ? " sel" : ""}" data-calc="${esc(c.id)}"><b>${esc(c.title)}</b>${ico(IC.chev, 15)}</button>`).join("")}</div>`
      : '<div class="empty">No matching formula.</div>'}`;
  }
  const allGroups = [
    ...CALC_TABS.dose.groups.map(g => Object.assign({ tabLbl: "Dose" }, g)),
    ...CALC_TABS.iv.groups.map(g => Object.assign({ tabLbl: "IV" }, g))
  ];
  const cards = allGroups.map((g, idx) => `<section class="slv-fam-card sm-acc" data-open="${idx < 2 ? "1" : "0"}">
    <button type="button" class="slv-fam-btn" data-fam-toggle="sh_${esc(g.id)}" aria-expanded="${idx < 2}">
      <span class="slv-pst">${ico(g.icon, 16)}</span>
      <b>${esc(g.label)} (${esc(g.tabLbl)})</b>
      <span class="slv-fam-cnt">${g.items.length}</span>
      <span class="sm-acc-ch">${ico(IC.down, 16)}</span>
    </button>
    <div class="sm-acc-b"><div class="sm-acc-bi">${g.items.map(it => {
      const c = getCalcById(it.id);
      return `<button type="button" class="slv-calc-row${activeCalcId === it.id ? " sel" : ""}" data-calc="${esc(it.id)}"><b>${esc(c ? c.title : it.label)}</b>${ico(IC.chev, 15)}</button>`;
    }).join("")}</div></div>
  </section>`).join("");
  return `${searchBar}<div class="slv-pick-list">${cards}</div>`;
}

function openFormulaPickerSheet() {
  solveQ = "";
  const s = openSheet("All 35 Formulas", `<div id="slv-sh-body">${renderFormulaPickerListHTML()}</div>`);
  s.addEventListener("input", e => {
    if (e.target.id === "slv-sh-search") {
      solveQ = e.target.value;
      const body = s.querySelector("#slv-sh-body");
      if (body) {
        body.innerHTML = renderFormulaPickerListHTML();
        const inp = s.querySelector("#slv-sh-search");
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }
    }
  });
  s.addEventListener("click", e => {
    const ft = e.target.closest("[data-fam-toggle]");
    if (ft) {
      const card = ft.closest(".slv-fam-card");
      if (card) {
        const next = card.dataset.open !== "1";
        card.dataset.open = next ? "1" : "0";
        ft.setAttribute("aria-expanded", String(next));
      }
      return;
    }
    const cr = e.target.closest("[data-calc]");
    if (cr) { closeSheet(true); openCalculator(cr.dataset.calc, null, true); }
  });
}

/* ---------- + FAB Tools Sheet (2x2 Grid, Zero Descriptions) ---------- */
function openToolsSheet() {
  const s = openSheet("Tools", `<div class="slv-tools-grid">
    <button type="button" class="slv-tool-tile" data-tool="basic"><span class="slv-tool-ic">${ico(IC.solve, 22)}</span><span>Basic Math</span></button>
    <button type="button" class="slv-tool-tile" data-tool="convert"><span class="slv-tool-ic">${ico(IC.swap, 22)}</span><span>Converter</span></button>
    <button type="button" class="slv-tool-tile" data-tool="tapper"><span class="slv-tool-ic">${ico(IC.drop, 22)}</span><span>Drip Tapper</span></button>
    <button type="button" class="slv-tool-tile pop" data-tool="reference"><span class="slv-tool-ic">${ico(IC.shield, 22)}</span><span>Reference</span></button>
  </div>`);
  s.addEventListener("click", e => {
    const b = e.target.closest("[data-tool]"); if (!b) return;
    const tool = b.dataset.tool;
    buzz(14);
    closeSheet(true);
    if (typeof openToolPage === "function") openToolPage(tool);
  });
}

/* ---------- Exact BigInt Basic Math Tool (toolPage === "basic") ---------- */
function evalBasicLive(commit) {
  basicErr = "";
  const raw = basicExpr.trim();
  if (!raw) { basicAns = ""; return; }
  try {
    const r = PatoMath.evalBasicExpr(raw);
    basicAns = r.display;
    if (commit) {
      basicExpr = r.display;
      buzz(16);
    }
  } catch (e) {
    if (commit) {
      basicErr = (e && e.name === "RangeError") ? "Cannot divide by zero" : "Check expression";
      buzz(24);
    }
  }
}

function handleBasicKey(k) {
  buzz(10);
  if (k === "C") { basicExpr = ""; basicAns = ""; basicErr = ""; }
  else if (k === "DEL") { basicExpr = basicExpr.slice(0, -1); evalBasicLive(false); }
  else if (k === "=") { evalBasicLive(true); }
  else if (k === "LB2KG") { if (basicExpr) { basicExpr = `(${basicExpr}) ÷ 2.2`; evalBasicLive(true); } }
  else if (k === "KG2LB") { if (basicExpr) { basicExpr = `(${basicExpr}) × 2.2`; evalBasicLive(true); } }
  else if (k === "X1000") { if (basicExpr) { basicExpr = `(${basicExpr}) × 1000`; evalBasicLive(true); } }
  else if (k === "D1000") { if (basicExpr) { basicExpr = `(${basicExpr}) ÷ 1000`; evalBasicLive(true); } }
  else if (k === "X60") { if (basicExpr) { basicExpr = `(${basicExpr}) × 60`; evalBasicLive(true); } }
  else {
    basicExpr += k;
    evalBasicLive(false);
  }
  const box = $("#slv-basic-shell");
  if (box) box.outerHTML = renderBasicToolHTML();
}

function renderBasicToolHTML() {
  const shown = basicErr || basicAns || basicExpr || "0";
  const isErr = !!basicErr;
  const shortcuts = [
    ["LB2KG", "lb -> kg"],
    ["KG2LB", "kg -> lb"],
    ["X1000", "x 1000"],
    ["D1000", "/ 1000"],
    ["X60", "x 60"],
    ["(", "("],
    [")", ")"]
  ];
  const keys = [
    ["C", "C", "clr"], ["DEL", ico(IC.del, 20), "fn"], ["%", "%", "op"], ["÷", "÷", "op"],
    ["7", "7", ""], ["8", "8", ""], ["9", "9", ""], ["×", "×", "op"],
    ["4", "4", ""], ["5", "5", ""], ["6", "6", ""], ["−", "−", "op"],
    ["1", "1", ""], ["2", "2", ""], ["3", "3", ""], ["+", "+", "op"],
    ["00", "00", ""], ["0", "0", ""], [".", ".", ""], ["=", "=", "eq"]
  ];
  return `<div class="slv-calc-shell" id="slv-basic-shell">
    <section class="slv-disp${isErr ? " hold" : ""}" id="slv-disp">
      <div class="slv-expr">${esc(basicExpr || "Exact BigInt Math")}</div>
      <div class="slv-disp-top">
        <div class="slv-disp-read"><span class="slv-ans-val${isErr ? " hold" : (!basicExpr ? " muted" : "")}">${esc(shown)}</span></div>
      </div>
      <div class="slv-disp-foot">
        <span class="slv-disp-status ok">${ico(IC.shield, 14)}<span>Zero float drift</span></span>
        <button type="button" class="slv-steps-btn" data-do="copybasic">${ico(IC.cp, 14)}<span>Copy</span></button>
      </div>
    </section>
    <div class="slv-strip" aria-label="Nursing shortcuts">${shortcuts.map(([k, l]) => `<button type="button" class="slv-chip" data-bkey="${esc(k)}">${esc(l)}</button>`).join("")}</div>
    <div class="slv-pad" role="group" aria-label="Basic calculator keypad">${keys.map(([k, lbl, cls]) => `<button type="button" class="slv-key${cls ? " " + cls : ""}" data-bkey="${esc(k)}" aria-label="${esc(k)}">${lbl}</button>`).join("")}</div>
  </div>`;
}

function renderBasicTool() {
  return renderBasicToolHTML();
}

/* ---------- Unit / Option Menu Helper ---------- */
function getUnitMenuOptions(calc, unitKey, inp) {
  if (calc.id === "unit_convert" && (unitKey === "fromUnit" || unitKey === "toUnit")) {
    const cat = inp.category || "mass";
    return (CONVERT_UNITS[cat] || ["mg", "mcg"]).map(u => ({ value: u, label: u }));
  }
  const f = (calc.fields || []).find(x => getFieldKey(x) === unitKey);
  return normalizeFieldOptions(f && f.options);
}

/* ---------- Global Event Listeners (Dose, IV, & Basic Tool) ---------- */
function isCalcTabActive() {
  return (tab === "dose" || tab === "iv" || tab === "solve") && !(typeof toolPage === "string" && toolPage);
}

document.addEventListener("click", e => {
  const t = e.target;
  if (!(t instanceof Element) || t.closest("#sheet-root,#wel-root,#tour-root")) return;

  /* Basic Math Tool actions (when toolPage === "basic") */
  if (typeof toolPage === "string" && toolPage === "basic") {
    const bk = t.closest("[data-bkey]");
    if (bk) { handleBasicKey(bk.dataset.bkey); return; }
    const act = t.closest("[data-do]");
    if (act && act.dataset.do === "copybasic") {
      const val = basicAns || basicExpr || "0";
      if (typeof copyText === "function") copyText(val);
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).catch(() => {});
      buzz(14);
      islandPush("Copied " + val, { tone: "ok" });
    }
    return;
  }

  if (!isCalcTabActive()) return;
  const tabId = currentCalcTab();
  const st = tabCalcState[tabId] || tabCalcState.dose;
  const calc = getCalcById(st.id);

  /* Split rail accordion toggle */
  const ft = t.closest("[data-fam-toggle]");
  if (ft) {
    const card = ft.closest(".slv-fam-card");
    if (card) {
      const next = card.dataset.open !== "1";
      card.dataset.open = next ? "1" : "0";
      ft.setAttribute("aria-expanded", String(next));
    }
    return;
  }

  /* Group pill switch (Row 1 on phone) */
  const grpBtn = t.closest("[data-calc-grp]");
  if (grpBtn) {
    const gid = grpBtn.dataset.calcGrp;
    const cfg = CALC_TABS[tabId];
    const grp = cfg && cfg.groups.find(g => g.id === gid);
    if (grp) {
      buzz(10);
      st.group = gid;
      if (tabId === "iv") appState.ivGroup = gid; else appState.doseGroup = gid;
      saveState();
      const firstId = grp.items[0] && grp.items[0].id;
      if (firstId && !grp.items.some(x => x.id === st.id)) {
        openCalculator(firstId, null, true);
      } else {
        refreshCalcShell(tabId);
      }
    }
    return;
  }

  /* Formula pill / rail row switch (1-tap!) */
  const cr = t.closest("[data-calc]");
  if (cr) {
    buzz(12);
    openCalculator(cr.dataset.calc, null, true);
    return;
  }

  /* Merged inline unit pill menu inside .eq-slot (MUST run before [data-cf-focus]) */
  const cum = t.closest("[data-cu-menu]");
  if (cum && calc) {
    const uk = cum.dataset.cuMenu;
    const units = getUnitMenuOptions(calc, uk, st.inputs);
    if (!units.length) return;
    openGooeyMenu(cum, units.map(u => ({
      label: u.label,
      on: st.inputs[uk] === u.value,
      fn: () => {
        st.inputs[uk] = u.value;
        if (calc.id === "unit_convert" && (st.inputs.category === "temp") && uk === "fromUnit") {
          st.inputs.toUnit = u.value === "C" ? "F" : "C";
        }
        clearStaleOnEdit(false);
      }
    })));
    return;
  }

  /* Direct option chip tap */
  const cf = t.closest("[data-cf]");
  if (cf && calc) {
    const k = cf.dataset.cf;
    const v = cf.dataset.cv;
    const autoS = cf.dataset.autosolve === "1";
    st.inputs[k] = v;

    /* Smart companion defaults on mode/type switches so zero formulas break */
    if (calc.id === "insulin_heparin" && k === "drugType") {
      st.inputs.stockUnitsPerMl = v === "insulin_u100" ? "100" : (v === "insulin_u500" ? "500" : "10000");
    } else if (calc.id === "bishop_score" && k === "scale") {
      if (v === "original" && !st.inputs.effacementPct) st.inputs.effacementPct = "60";
      if (v !== "original" && !st.inputs.lengthCm) st.inputs.lengthCm = "1.5";
    } else if (calc.id === "unit_convert" && k === "category") {
      if (v === "military_time") {
        if (!String(st.inputs.value || "").includes(":")) st.inputs.value = "14:30";
      } else if (CONVERT_UNITS[v]) {
        st.inputs.fromUnit = CONVERT_UNITS[v][0];
        st.inputs.toUnit = CONVERT_UNITS[v][1] || CONVERT_UNITS[v][0];
        if (String(st.inputs.value || "").includes(":")) st.inputs.value = "1";
      } else if (v === "si_lab") {
        if (String(st.inputs.value || "").includes(":")) st.inputs.value = "132.6";
      }
    }

    const visNums = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);
    if (!visNums.includes(st.fieldKey)) st.fieldKey = visNums[0] || null;
    buzz(10);

    if (autoS && visNums.length === 0) {
      calcDraft[st.id] = Object.assign({}, st.inputs);
      saveDraft();
      runActiveCalc(true, tabId, true);
      refreshCalcShell(tabId);
    } else {
      clearStaleOnEdit(false);
    }
    return;
  }

  /* Gooey option menu chip */
  const cfm = t.closest("[data-cf-menu]");
  if (cfm && calc) {
    const k = cfm.dataset.cfMenu;
    const f = (calc.fields || []).find(x => getFieldKey(x) === k);
    const opts = normalizeFieldOptions(f && f.options);
    openGooeyMenu(cfm, opts.map(o => ({
      label: o.label,
      on: st.inputs[k] === o.value,
      fn: () => {
        st.inputs[k] = o.value;
        if (calc.id === "crit_drip" && k === "doseUnit") {
          const isUnits = o.value.startsWith("units");
          if (isUnits && st.inputs.drugAmtUnit !== "units") st.inputs.drugAmtUnit = "units";
          else if (!isUnits && st.inputs.drugAmtUnit === "units") st.inputs.drugAmtUnit = "mg";
        }
        const visNums = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);
        if (!visNums.includes(st.fieldKey)) st.fieldKey = visNums[0] || null;
        clearStaleOnEdit(false);
      }
    })));
    return;
  }

  /* Focus a tappable .eq-slot */
  const foc = t.closest("[data-cf-focus]");
  if (foc) {
    st.fieldKey = foc.dataset.cfFocus;
    syncMirrorsFromTab(tabId);
    buzz(8);
    refreshCalcShell(tabId);
    return;
  }

  /* Keypad press */
  const fk = t.closest("[data-fkey]");
  if (fk) { handleFormulaKey(fk.dataset.fkey); return; }

  /* Action buttons */
  const act = t.closest("[data-do]");
  if (act) {
    const a = act.dataset.do;
    if (a === "pickformula") openFormulaPickerSheet();
    else if (a === "presets" && calc && calc.presets && calc.presets.length) {
      openGooeyMenu(act, calc.presets.map(p => ({
        label: p.label,
        fn: () => {
          st.inputs = buildDefaultInputs(calc, p.inputs);
          const visNums = getVisibleNumericSlots(calc, st.inputs, st.extraOpen);
          st.fieldKey = visNums[0] || null;
          calcDraft[st.id] = Object.assign({}, st.inputs);
          saveDraft();
          runActiveCalc(false, tabId, true);
          refreshCalcShell(tabId);
        }
      })));
    } else if (a === "opensteps") openProofSheet();
    else if (a === "solvenow") { runActiveCalc(false, tabId, true); refreshCalcShell(tabId); }
    else if (a === "toggledrug") {
      st.drugOpen = !st.drugOpen;
      buzz(8);
      refreshCalcShell(tabId);
      if (st.drugOpen) {
        const inpEl = document.querySelector('[data-cf-txt="drugName"]');
        if (inpEl) inpEl.focus();
      }
    } else if (a === "toggleextra") {
      st.extraOpen = !st.extraOpen;
      buzz(8);
      refreshCalcShell(tabId);
    } else if (a === "swapunit" && calc && calc.id === "unit_convert") {
      if ((st.inputs.category || "si_lab") === "si_lab") {
        st.inputs.labDirection = st.inputs.labDirection === "conv_to_si" ? "si_to_conv" : "conv_to_si";
      } else {
        const tmp = st.inputs.fromUnit;
        st.inputs.fromUnit = st.inputs.toUnit;
        st.inputs.toUnit = tmp;
      }
      buzz(10);
      clearStaleOnEdit(false);
    }
  }
});

/* Text / Date inputs: Bug #3 Fix (ONLY update #slv-disp, NEVER destroy focused input!) */
function handleCalcTextChange(t) {
  if (!isCalcTabActive()) return;
  const tabId = currentCalcTab();
  const st = tabCalcState[tabId] || tabCalcState.dose;
  if (t.id === "slv-search") {
    solveQ = t.value;
    const host = $("#slv-dir-host");
    if (host) {
      host.innerHTML = renderSplitRailHTML(tabId);
      const el = $("#slv-search");
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }
    return;
  }
  const txt = t.closest("[data-cf-txt]");
  if (txt) {
    st.inputs[txt.dataset.cfTxt] = txt.value;
    clearStaleOnEdit(true);
  }
}
document.addEventListener("input", e => {
  const t = e.target; if (t instanceof Element) handleCalcTextChange(t);
});
document.addEventListener("change", e => {
  const t = e.target; if (t instanceof Element && t.closest("[data-cf-txt]")) handleCalcTextChange(t);
});

/* Physical keyboard support on desktop/tablet */
document.addEventListener("keydown", e => {
  if ($("#sheet-root").firstChild || $("#wel-root").firstChild || $("#tour-root").firstChild) return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;

  if (typeof toolPage === "string" && toolPage === "basic") {
    if (/^[0-9.%()]$/.test(e.key)) { e.preventDefault(); handleBasicKey(e.key); }
    else if (e.key === "+") { e.preventDefault(); handleBasicKey("+"); }
    else if (e.key === "-") { e.preventDefault(); handleBasicKey("−"); }
    else if (e.key === "*") { e.preventDefault(); handleBasicKey("×"); }
    else if (e.key === "/") { e.preventDefault(); handleBasicKey("÷"); }
    else if (e.key === "Backspace") { e.preventDefault(); handleBasicKey("DEL"); }
    else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); handleBasicKey("="); }
    else if (e.key === ",") { e.preventDefault(); islandPush("Comma blocked", { sub: "Use a decimal point", tone: "bad" }); }
    return;
  }

  if (!isCalcTabActive()) return;
  if (/^[0-9.]$/.test(e.key)) { e.preventDefault(); handleFormulaKey(e.key); }
  else if (e.key === "Backspace") { e.preventDefault(); handleFormulaKey("DEL"); }
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); handleFormulaKey("="); }
  else if (e.key === "Tab") { e.preventDefault(); handleFormulaKey("NEXT"); }
  else if (e.key === ",") { e.preventDefault(); islandPush("Comma blocked", { sub: "Use a decimal point", tone: "bad" }); }
});
