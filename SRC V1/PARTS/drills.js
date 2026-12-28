/* PatoSolving 1.0.0 - Smart Randomized Practice Drills, Find-the-Error Traps & 3-Domain Mistake Diagnosis
 * Pedagogy grounded in M-154 to M-170:
 * - Dual-Method Proof (Formula D/H x Q + Dimensional Analysis) backed live by PatoMath exact Rat solvers.
 * - 3-Domain Diagnostic Taxonomy (Conceptual, Unit Conversion, Computational & Rounding; Blais & Bath 1992).
 * - Leitner Spaced Repetition + Erroneous Worked Examples ("Find the Error" traps; Schmitz 2017, Shahzeydi 2025).
 * Pure vanilla ES2020 JS (IIFE + globalThis.PatoDrills). ZERO em dashes. ZERO emojis.
 */

const PatoDrills = (function () {
  "use strict";

  const STORAGE_KEY = "psolv_drill_v1";
  const LEITNER_INTERVALS_MS = [
    0,
    4 * 3600 * 1000,      // Box 1: 4 hours
    24 * 3600 * 1000,     // Box 2: 1 day
    3 * 24 * 3600 * 1000, // Box 3: 3 days
    7 * 24 * 3600 * 1000, // Box 4: 7 days
    14 * 24 * 3600 * 1000 // Box 5: 14 days
  ];

  const BUCKETS = [
    {
      id: "conv",
      title: "Metric, Weight & Lab SI",
      shortTitle: "Conversions",
      desc: "Metric mass/volume, nursing lb/kg, temperature, and Philippine Lab SI conversions.",
      sourceIds: ["M-001", "M-019", "M-035", "M-036"]
    },
    {
      id: "oral",
      title: "Oral Solids & Liquids",
      shortTitle: "Oral Doses",
      desc: "Tablets, capsules, oral suspensions, scored splits, and Rule-of-3 checks.",
      sourceIds: ["M-001", "M-002", "M-020", "M-032"]
    },
    {
      id: "parent",
      title: "Parenteral & Reconstitution",
      shortTitle: "Parenteral",
      desc: "IM/IV/subcut volumes, 1 mL TB vs 3 mL syringes, and powder displacement.",
      sourceIds: ["M-001", "M-003", "M-030", "M-018"]
    },
    {
      id: "pedia",
      title: "Pediatric, SDR & IMCI",
      shortTitle: "Pediatric",
      desc: "Weight-based mg/kg, Safe Dose Range checks, Holliday-Segar fluids, and WHO/DOH IMCI.",
      sourceIds: ["M-001", "M-012", "M-013", "M-026"]
    },
    {
      id: "iv_gtt",
      title: "Gravity IV Drip & Time",
      shortTitle: "Gravity IV",
      desc: "Macrodrip (10/15/20) and microdrip (60) gtt/min rates plus infusion duration.",
      sourceIds: ["M-001", "M-008", "M-015"]
    },
    {
      id: "iv_pump",
      title: "IV Pump, IVPB & Blood",
      shortTitle: "Pump & Blood",
      desc: "Electronic mL/hr rates, secondary IVPB piggybacks, off-schedule checks, and PRBC transfusion.",
      sourceIds: ["M-001", "M-015", "M-021", "M-022"]
    },
    {
      id: "crit_ob",
      title: "Critical Care & OB Drips",
      shortTitle: "ICU & OB",
      desc: "Vasopressors, Heparin, ADA 2024 DKA Insulin, KCl limits, Oxytocin, and Magnesium sulfate.",
      sourceIds: ["M-016", "M-018", "M-059", "M-061"]
    },
    {
      id: "conc",
      title: "Dilutions, Osmolarity & mEq",
      shortTitle: "Concentrations",
      desc: "Percent w/v, C1V1=C2V2 dilutions, INS 900 mOsm/L cap, and electrolyte mEq to mg.",
      sourceIds: ["M-015", "M-029", "M-031", "M-034"]
    },
    {
      id: "specialty",
      title: "Burns, OB, ABG & Scores",
      shortTitle: "Specialty",
      desc: "ABA 2024/Parkland burns, Johnson EFW, Bishop, MAP/CPP, Figge AG, Winter's ABG, and NEWS2.",
      sourceIds: ["M-052", "M-066", "M-076", "M-110"]
    }
  ];

  const BUCKET_MAP = Object.create(null);
  for (let i = 0; i < BUCKETS.length; i++) BUCKET_MAP[BUCKETS[i].id] = BUCKETS[i];

  function getPM() {
    if (typeof PatoMath !== "undefined" && PatoMath) return PatoMath;
    if (typeof globalThis !== "undefined" && globalThis.PatoMath) return globalThis.PatoMath;
    return null;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function cleanNumStr(s) {
    return String(s == null ? "" : s).replace(/,/g, "").trim();
  }

  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 1e6).toString(36);
  }

  function solveLive(calcId, inputs, policy) {
    const pm = getPM();
    if (!pm || typeof pm.solveCalculator !== "function") {
      throw new Error("PatoMath must be loaded before generating live PatoDrills items.");
    }
    return pm.solveCalculator(calcId, inputs, policy);
  }

  function ratFrom(val) {
    const pm = getPM();
    return pm.Rat.fromString(cleanNumStr(val));
  }

  function ratFromMeta(val) {
    const pm = getPM();
    const s = cleanNumStr(val);
    if (s.indexOf("/") !== -1) {
      const parts = s.split("/");
      return pm.Rat.of(BigInt(parts[0]), BigInt(parts[1]));
    }
    return pm.Rat.fromString(s);
  }

  function makeCalcItem(cfg) {
    const res = solveLive(cfg.calcId, cfg.inputs, cfg.policy);
    let expectedRaw;
    if (typeof cfg.extractExpected === "function") {
      expectedRaw = cleanNumStr(cfg.extractExpected(res));
    } else if (cfg.overrideExpected != null) {
      expectedRaw = cleanNumStr(cfg.overrideExpected);
    } else {
      expectedRaw = cleanNumStr(res.primaryDisplay);
    }
    // Extract leading numeric token if primaryDisplay includes extra words/units
    const numMatch = expectedRaw.match(/^-?\d+(?:\.\d+)?/);
    const expectedDisplay = numMatch ? numMatch[0] : expectedRaw;
    const unit = cfg.unit != null ? cfg.unit : (res.unit || "");
    const b = BUCKET_MAP[cfg.bucketId] || BUCKETS[0];

    return {
      id: uid("drl"),
      kind: "calc",
      mode: cfg.mode || "guided",
      bucketId: b.id,
      bucketTitle: b.title,
      title: cfg.title,
      prompt: cfg.prompt,
      unit: unit,
      expectedDisplay: expectedDisplay,
      expectedExact: res.exactDisplay || expectedDisplay,
      roundingRule: res.roundingRule || "",
      calcId: cfg.calcId,
      inputs: cfg.inputs,
      distractors: cfg.distractors || {},
      proof: {
        formulaSteps: Array.isArray(res.formulaSteps) ? res.formulaSteps.slice() : [],
        daSteps: Array.isArray(res.daSteps) ? res.daSteps.slice() : [],
        cancellations: Array.isArray(res.cancellations) ? res.cancellations.slice() : [],
        sourceIds: Array.isArray(res.sourceIds) ? res.sourceIds.slice() : b.sourceIds.slice()
      }
    };
  }

  // =========================================================================
  // PROCEDURAL LIVE GENERATORS FOR ALL 9 CORE SKILL BUCKETS
  // =========================================================================

  function genConv(mode) {
    const variant = pick(["lb_kg", "metric", "si_scr", "si_glu", "temp"]);
    if (variant === "lb_kg") {
      const lb = pick(["110", "132", "143", "154", "165", "176", "198"]);
      const inputs = { category: "weight", value: lb, fromUnit: "lb", toUnit: "kg" };
      return makeCalcItem({
        bucketId: "conv",
        mode: mode,
        title: "Patient Weight (lb to kg)",
        prompt: "Convert an adult ward patient's weight of " + lb + " lb to kg using the nursing standard (1 kg = 2.2 lb).",
        unit: "kg",
        calcId: "unit_convert",
        inputs: inputs,
        distractors: { lbKg22High: String(Number(lb) * 2.2) }
      });
    }
    if (variant === "metric") {
      const pair = pick([
        { val: "0.25", from: "mg", to: "mcg", drug: "Digoxin" },
        { val: "0.125", from: "mg", to: "mcg", drug: "Digoxin" },
        { val: "750", from: "mg", to: "g", drug: "Cefuroxime" },
        { val: "1.5", from: "g", to: "mg", drug: "Cefuroxime" },
        { val: "500", from: "mcg", to: "mg", drug: "Ipratropium" }
      ]);
      const inputs = { category: "mass", value: pair.val, fromUnit: pair.from, toUnit: pair.to };
      return makeCalcItem({
        bucketId: "conv",
        mode: mode,
        title: "Metric Drug Mass Conversion",
        prompt: "Order reads " + pair.drug + " " + pair.val + " " + pair.from + ". Convert this dose to " + pair.to + " (use TJC leading-zero formatting).",
        unit: pair.to,
        calcId: "unit_convert",
        inputs: inputs
      });
    }
    if (variant === "si_scr") {
      const scrSi = pick(["88.4", "132.6", "176.8", "221"]);
      const inputs = { category: "si_lab", labTest: "creatinine", labDirection: "si_to_conv", value: scrSi };
      return makeCalcItem({
        bucketId: "conv",
        mode: mode,
        title: "PH Lab SI: Serum Creatinine",
        prompt: "A Philippine hospital lab reports serum creatinine as " + scrSi + " umol/L. Convert to conventional mg/dL (factor 88.4).",
        unit: "mg/dL",
        calcId: "unit_convert",
        inputs: inputs
      });
    }
    if (variant === "si_glu") {
      const gluSi = pick(["5", "7.5", "10", "12", "15"]);
      const inputs = { category: "si_lab", labTest: "glucose", labDirection: "si_to_conv", value: gluSi };
      return makeCalcItem({
        bucketId: "conv",
        mode: mode,
        title: "PH Lab SI: Blood Glucose",
        prompt: "Fasting blood glucose is reported as " + gluSi + " mmol/L. Convert to mg/dL (1 mmol/L = 18 mg/dL).",
        unit: "mg/dL",
        calcId: "unit_convert",
        inputs: inputs
      });
    }
    const tempC = pick(["37.5", "38", "38.5", "39", "39.5"]);
    const inputs = { category: "temp", value: tempC, fromUnit: "C", toUnit: "F" };
    return makeCalcItem({
      bucketId: "conv",
      mode: mode,
      title: "Body Temperature (C to F)",
      prompt: "A febrile pediatric patient has an axillary temperature of " + tempC + " C. Convert to degrees Fahrenheit.",
      unit: "F",
      calcId: "unit_convert",
      inputs: inputs
    });
  }

  function genOral(mode) {
    const variant = pick(["tab_basic", "tab_half", "liquid_g_mg", "liquid_susp"]);
    if (variant === "tab_basic") {
      const sc = pick([
        { drug: "Amoxicillin", d: "750", h: "250", form: "capsule" },
        { drug: "Paracetamol", d: "1000", h: "500", form: "tablet" },
        { drug: "metFORMIN", d: "1000", h: "500", form: "tablet" },
        { drug: "Losartan", d: "100", h: "50", form: "tablet" },
        { drug: "predniSONE", d: "20", h: "5", form: "tablet" }
      ]);
      const inputs = { drugName: sc.drug, desired: sc.d, desiredUnit: "mg", have: sc.h, haveUnit: "mg", qty: "1", form: sc.form, releaseType: "IR", scored: false };
      return makeCalcItem({
        bucketId: "oral",
        mode: mode,
        title: "Oral Solid Dose (" + sc.drug + ")",
        prompt: "Order: " + sc.drug + " " + sc.d + " mg PO now. Ward stock: " + sc.h + " mg per " + sc.form + ". How many " + sc.form + "s will you give?",
        unit: sc.form + "s",
        calcId: "oral_dose",
        inputs: inputs,
        distractors: { formulaInvert: cleanNumStr(Number(sc.h) / Number(sc.d)) }
      });
    }
    if (variant === "tab_half") {
      const sc = pick([
        { drug: "Digoxin", d: "125", du: "mcg", h: "0.25", hu: "mg" },
        { drug: "Warfarin sodium", d: "2.5", du: "mg", h: "5", hu: "mg" },
        { drug: "Captopril", d: "12.5", du: "mg", h: "25", hu: "mg" },
        { drug: "Metoprolol succinate ER", d: "25", du: "mg", h: "50", hu: "mg", rel: "ER" }
      ]);
      const inputs = { drugName: sc.drug, desired: sc.d, desiredUnit: sc.du, have: sc.h, haveUnit: sc.hu, qty: "1", form: "tablet", releaseType: sc.rel || "IR", scored: true };
      return makeCalcItem({
        bucketId: "oral",
        mode: mode,
        title: "Scored Tablet Calculation (" + sc.drug + ")",
        prompt: "Order: " + sc.drug + " " + sc.d + " " + sc.du + " PO. Available: " + sc.h + " " + sc.hu + " scored tablet (verified splittable at score line). How many tablets will you give?",
        unit: "tablet",
        calcId: "oral_dose",
        inputs: inputs,
        distractors: { formulaInvert: "2" }
      });
    }
    if (variant === "liquid_g_mg") {
      const g = pick(["0.5", "0.65", "0.75", "1"]);
      const inputs = { drugName: "Paracetamol", desired: g, desiredUnit: "g", have: "250", haveUnit: "mg", qty: "5", qtyUnit: "mL" };
      return makeCalcItem({
        bucketId: "oral",
        mode: mode,
        title: "Oral Suspension (g to mg)",
        prompt: "Order: Paracetamol " + g + " g PO for fever. Stock: Paracetamol oral suspension 250 mg per 5 mL. How many mL will you measure?",
        unit: "mL",
        calcId: "oral_liquid",
        inputs: inputs,
        distractors: { formulaInvert: cleanNumStr((250 / (Number(g) * 1000)) * 5) }
      });
    }
    const sc = pick([
      { drug: "Amoxicillin", d: "375", h: "250", q: "5" },
      { drug: "Co-Amoxiclav (Amox comp)", d: "200", h: "400", q: "5" },
      { drug: "Cefuroxime", d: "125", h: "250", q: "5" },
      { drug: "prednisoLONE", d: "18", h: "15", q: "5" }
    ]);
    const inputs = { drugName: sc.drug, desired: sc.d, desiredUnit: "mg", have: sc.h, haveUnit: "mg", qty: sc.q, qtyUnit: "mL" };
    return makeCalcItem({
      bucketId: "oral",
      mode: mode,
      title: "Oral Liquid Suspension (" + sc.drug + ")",
      prompt: "Order: " + sc.drug + " " + sc.d + " mg PO. Available bottle: " + sc.h + " mg per " + sc.q + " mL. How many mL will you draw into a metric oral syringe?",
      unit: "mL",
      calcId: "oral_liquid",
      inputs: inputs,
      distractors: { formulaInvert: cleanNumStr((Number(sc.h) / Number(sc.d)) * Number(sc.q)) }
    });
  }

  function genParent(mode) {
    const variant = pick(["tb_sub1", "im_3ml", "reconst", "heparin_sc"]);
    if (variant === "tb_sub1") {
      const sc = pick([
        { drug: "Morphine sulfate", d: "3.5", h: "7.5", route: "IVP" },
        { drug: "Morphine sulfate", d: "4", h: "10", route: "IVP" },
        { drug: "HYDROmorphone", d: "0.5", h: "2", route: "IVP" },
        { drug: "hydrALAZINE", d: "5", h: "20", route: "IVP" },
        { drug: "Midazolam", d: "2", h: "5", route: "IVP" }
      ]);
      const inputs = { drugName: sc.drug, desired: sc.d, desiredUnit: "mg", have: sc.h, haveUnit: "mg", qty: "1", route: sc.route };
      return makeCalcItem({
        bucketId: "parent",
        mode: mode,
        title: "TB Syringe Volume (< 1 mL)",
        prompt: "Order: " + sc.drug + " " + sc.d + " mg slow IV push. Available vial: " + sc.h + " mg/mL. Round to the nearest hundredth (0.01 mL) for a 1 mL TB syringe.",
        unit: "mL",
        calcId: "parenteral_vol",
        inputs: inputs,
        distractors: { formulaInvert: cleanNumStr(Number(sc.h) / Number(sc.d)) }
      });
    }
    if (variant === "im_3ml") {
      const sc = pick([
        { drug: "Ketorolac", d: "30", h: "15", route: "IM" },
        { drug: "Furosemide", d: "30", h: "10", route: "IVP" },
        { drug: "Metoclopramide", d: "10", h: "5", route: "IVP" },
        { drug: "Gentamicin", d: "60", h: "40", route: "IM" }
      ]);
      const inputs = { drugName: sc.drug, desired: sc.d, desiredUnit: "mg", have: sc.h, haveUnit: "mg", qty: "1", route: sc.route };
      return makeCalcItem({
        bucketId: "parent",
        mode: mode,
        title: "Parenteral Injection Volume",
        prompt: "Order: " + sc.drug + " " + sc.d + " mg " + (sc.route === "IM" ? "deep IM" : "slow IV push") + ". Stock: " + sc.h + " mg/mL. How many mL will you draw (no trailing zero)?",
        unit: "mL",
        calcId: "parenteral_vol",
        inputs: inputs,
        distractors: { formulaInvert: cleanNumStr(Number(sc.h) / Number(sc.d)) }
      });
    }
    if (variant === "reconst") {
      const ord = pick(["500", "750", "330"]);
      const inputs = { drugName: "ceFAZolin", ordered: ord, orderedUnit: "mg", finalConc: "330", finalConcUnit: "mg", vialMass: "1", vialMassUnit: "g", diluentAdded: "2.5" };
      return makeCalcItem({
        bucketId: "parent",
        mode: mode,
        title: "Powder Reconstitution (Displacement)",
        prompt: "Order: ceFAZolin " + ord + " mg IM. Label directs adding 2.5 mL SWFI to a 1 g vial, yielding 3 mL total volume (330 mg/mL). How many mL will you draw (round to nearest 0.1 mL)?",
        unit: "mL",
        calcId: "reconstitution",
        inputs: inputs,
        distractors: { prematureRound: cleanNumStr(Number((Number(ord) / 400).toFixed(2))) }
      });
    }
    const units = pick(["5000", "7500", "2500"]);
    const inputs = { drugType: "heparin", desiredUnits: units, stockUnitsPerMl: "10000" };
    return makeCalcItem({
      bucketId: "parent",
      mode: mode,
      title: "Subcut High-Alert Heparin",
      prompt: "Order: Heparin sodium " + units + " units subcut every 12 hr. Vial strength: 10,000 units/mL. How many mL will you draw into a 1 mL TB syringe?",
      unit: "mL",
      calcId: "insulin_heparin",
      inputs: inputs
    });
  }

  function genPedia(mode) {
    const variant = pick(["hs_daily", "imci_b", "bsa_mtx", "uop", "sdr_single"]);
    if (variant === "hs_daily") {
      const wt = pick(["8", "14", "18", "22", "25", "32"]);
      const inputs = { weight: wt, weightUnit: "kg" };
      return makeCalcItem({
        bucketId: "pedia",
        mode: mode,
        title: "Holliday-Segar Daily Maintenance",
        prompt: "Calculate the 24-hour Holliday-Segar maintenance IV fluid requirement (100/50/20 rule; AAP 2018 isotonic D5 0.9% NaCl) for a " + wt + " kg child (in mL/day).",
        unit: "mL/day",
        calcId: "holliday_segar",
        inputs: inputs
      });
    }
    if (variant === "imci_b") {
      const wt = pick(["8", "10", "12", "14", "16"]);
      const inputs = { plan: "plan_b", weight: wt, weightUnit: "kg" };
      return makeCalcItem({
        bucketId: "pedia",
        mode: mode,
        title: "WHO / DOH IMCI Plan B ORS",
        prompt: "A " + wt + " kg toddler with acute watery diarrhea is classified as 'Some Dehydration' (no SAM). Per WHO/DOH IMCI Plan B (75 mL/kg over 4 hr), how many total mL of low-osmolarity ORS are needed?",
        unit: "mL",
        calcId: "imci_rehydration",
        inputs: inputs
      });
    }
    if (variant === "bsa_mtx") {
      const sc = pick([
        { h: "110", w: "20", d: "15" },
        { h: "100", w: "16", d: "10" },
        { h: "120", w: "24", d: "15" }
      ]);
      const inputs = { system: "metric", height: sc.h, weight: sc.w, dosePerM2: sc.d, drugName: "Methotrexate" };
      return makeCalcItem({
        bucketId: "pedia",
        mode: mode,
        title: "Direct Pediatric BSA Dosing",
        prompt: "Child measures " + sc.h + " cm and weighs " + sc.w + " kg. Order: Methotrexate " + sc.d + " mg/m2 once weekly. Using unrounded Mosteller BSA, calculate the dose in mg (round to nearest 0.1 mg).",
        unit: "mg",
        calcId: "bsa_mosteller",
        inputs: inputs
      });
    }
    if (variant === "uop") {
      const sc = pick([
        { u: "36", w: "12", h: "4" },
        { u: "90", w: "15", h: "4" },
        { u: "60", w: "10", h: "4" }
      ]);
      const inputs = { urineMl: sc.u, weight: sc.w, weightUnit: "kg", hours: sc.h, ageGroup: "infant_child" };
      return makeCalcItem({
        bucketId: "pedia",
        mode: mode,
        title: "Pediatric Urine Output Check",
        prompt: "A " + sc.w + " kg toddler voided " + sc.u + " mL over " + sc.h + " hr. Calculate urine output in mL/kg/hr (oliguria alert if < 1 mL/kg/hr).",
        unit: "mL/kg/hr",
        calcId: "pedia_uop",
        inputs: inputs
      });
    }
    // Single-dose pediatric calculation using oral_liquid/pedia_sdr
    const wt = pick(["12", "16", "20", "24"]);
    const mgKg = "15";
    const expected = String(Number(wt) * Number(mgKg));
    const inputs = {
      drugName: "Paracetamol",
      weight: wt,
      weightUnit: "kg",
      orderedDoseMg: expected,
      dosesPerDay: "4",
      sdrMin: "10",
      sdrMax: "15",
      sdrBasis: "dose",
      adultMaxSingleMg: "1000"
    };
    return makeCalcItem({
      bucketId: "pedia",
      mode: mode,
      title: "Pediatric Weight-Based Single Dose",
      prompt: "A " + wt + " kg child with fever is ordered Paracetamol 15 mg/kg/dose every 6 hr (adult max 1,000 mg). Calculate the safe single dose in mg.",
      unit: "mg",
      calcId: "pedia_sdr",
      inputs: inputs,
      overrideExpected: expected,
      distractors: { freqPerDay: String(Number(expected) * 4), lbKg22High: String(Math.round(Number(expected) * 2.2)) }
    });
  }

  function genIvGtt(mode) {
    const variant = pick(["macro15", "macro20", "micro60", "duration"]);
    if (variant === "macro15") {
      const sc = pick([
        { v: "1000", t: "8", df: "15" },
        { v: "1000", t: "12", df: "15" },
        { v: "500", t: "4", df: "15" },
        { v: "750", t: "6", df: "15" }
      ]);
      const inputs = { volumeMl: sc.v, time: sc.t, timeUnit: "hr", dropFactor: sc.df };
      return makeCalcItem({
        bucketId: "iv_gtt",
        mode: mode,
        title: "Gravity Macrodrip (15 gtt/mL)",
        prompt: "Order: Infuse " + sc.v + " mL of 0.9% NaCl over " + sc.t + " hr using a 15 gtt/mL macrodrip set. Calculate the rate in whole gtt/min.",
        unit: "gtt/min",
        calcId: "iv_gravity",
        inputs: inputs,
        distractors: {
          dropFactorWrong: [
            String(Math.round((Number(sc.v) * 20) / (Number(sc.t) * 60))),
            String(Math.round((Number(sc.v) * 60) / (Number(sc.t) * 60))),
            String(Math.round((Number(sc.v) * 10) / (Number(sc.t) * 60)))
          ]
        }
      });
    }
    if (variant === "macro20") {
      const sc = pick([
        { v: "500", t: "10", df: "20" },
        { v: "1000", t: "8", df: "20" },
        { v: "250", t: "2", df: "20" }
      ]);
      const inputs = { volumeMl: sc.v, time: sc.t, timeUnit: "hr", dropFactor: sc.df };
      return makeCalcItem({
        bucketId: "iv_gtt",
        mode: mode,
        title: "Gravity Macrodrip (20 gtt/mL)",
        prompt: "Order: Infuse " + sc.v + " mL D5LR over " + sc.t + " hr with a 20 gtt/mL tubing set. Calculate the gravity drip rate in whole gtt/min.",
        unit: "gtt/min",
        calcId: "iv_gravity",
        inputs: inputs,
        distractors: {
          dropFactorWrong: [
            String(Math.round((Number(sc.v) * 60) / (Number(sc.t) * 60))),
            String(Math.round((Number(sc.v) * 15) / (Number(sc.t) * 60)))
          ]
        }
      });
    }
    if (variant === "micro60") {
      const sc = pick([
        { v: "500", t: "10", df: "60" },
        { v: "240", t: "8", df: "60" },
        { v: "300", t: "6", df: "60" }
      ]);
      const inputs = { volumeMl: sc.v, time: sc.t, timeUnit: "hr", dropFactor: sc.df };
      return makeCalcItem({
        bucketId: "iv_gtt",
        mode: mode,
        title: "Pediatric Microdrip (60 gtt/mL)",
        prompt: "Order: Infuse " + sc.v + " mL D5 0.9% NaCl over " + sc.t + " hr via a 60 gtt/mL pediatric microdrip set. Calculate gtt/min.",
        unit: "gtt/min",
        calcId: "iv_gravity",
        inputs: inputs,
        distractors: {
          dropFactorWrong: [
            String(Math.round((Number(sc.v) * 20) / (Number(sc.t) * 60))),
            String(Math.round((Number(sc.v) * 15) / (Number(sc.t) * 60)))
          ]
        }
      });
    }
    const sc = pick([
      { v: "1000", r: "125", expected: "8" },
      { v: "500", r: "100", expected: "5" },
      { v: "600", r: "75", expected: "8" }
    ]);
    const inputs = { volumeMl: sc.v, rateMlHr: sc.r, startTime: "08:00" };
    return makeCalcItem({
      bucketId: "iv_gtt",
      mode: mode,
      title: "IV Infusion Duration (Hours)",
      prompt: "A " + sc.v + " mL bag of 0.9% NaCl is infusing at " + sc.r + " mL/hr. How many hours will the bag run?",
      unit: "hr",
      calcId: "iv_duration",
      inputs: inputs,
      overrideExpected: sc.expected
    });
  }

  function genIvPump(mode) {
    const variant = pick(["ivpb_min", "ivpb_vanc", "offsched", "blood_p2"]);
    if (variant === "ivpb_min") {
      const sc = pick([
        { drug: "cefTRIAXone 1 g", v: "50", t: "30" },
        { drug: "Piperacillin-Tazobactam 4.5 g", v: "100", t: "30" },
        { drug: "Metronidazole 500 mg", v: "100", t: "60" },
        { drug: "Ampicillin 2 g", v: "50", t: "20" }
      ]);
      const inputs = { drugName: sc.drug, volumeMl: sc.v, time: sc.t, timeUnit: "min", isSecondary: true };
      return makeCalcItem({
        bucketId: "iv_pump",
        mode: mode,
        title: "Secondary IVPB Smart Pump",
        prompt: "Order: " + sc.drug + " in " + sc.v + " mL 0.9% NaCl IVPB over " + sc.t + " min. Set the electronic infusion pump rate in whole mL/hr.",
        unit: "mL/hr",
        calcId: "iv_pump_ivpb",
        inputs: inputs,
        distractors: { formulaInvert: cleanNumStr(Math.round((Number(sc.v) * Number(sc.t)) / 60)) }
      });
    }
    if (variant === "ivpb_vanc") {
      const sc = pick([
        { v: "250", t: "90" },
        { v: "250", t: "120" },
        { v: "200", t: "60" }
      ]);
      const inputs = { drugName: "Vancomycin 1 g", volumeMl: sc.v, time: sc.t, timeUnit: "min", isSecondary: true };
      return makeCalcItem({
        bucketId: "iv_pump",
        mode: mode,
        title: "Slow Vancomycin IVPB Rate",
        prompt: "Order: Vancomycin 1 g in " + sc.v + " mL 0.9% NaCl over " + sc.t + " min (prevent infusion reaction). What pump rate in whole mL/hr will you set?",
        unit: "mL/hr",
        calcId: "iv_pump_ivpb",
        inputs: inputs
      });
    }
    if (variant === "offsched") {
      const sc = pick([
        { ov: "1000", oh: "8", rv: "500", rh: "4" },
        { ov: "1000", oh: "8", rv: "420", rh: "3" },
        { ov: "1000", oh: "10", rv: "550", rh: "5" }
      ]);
      const inputs = { orderedVol: sc.ov, orderedHr: sc.oh, remVol: sc.rv, remHr: sc.rh };
      return makeCalcItem({
        bucketId: "iv_pump",
        mode: mode,
        title: "Off-Schedule IV Recalculation (<= 25%)",
        prompt: "Original order: " + sc.ov + " mL over " + sc.oh + " hr. With " + sc.rh + " hr remaining, " + sc.rv + " mL is left in the bag (within 25% catch-up policy). Calculate the adjusted rate in mL/hr.",
        unit: "mL/hr",
        calcId: "iv_offschedule",
        inputs: inputs
      });
    }
    const inputs = { volumeMl: "300", totalHr: "3", dropFactor: "10", phase1Rate: "50" };
    return makeCalcItem({
      bucketId: "iv_pump",
      mode: mode,
      title: "Two-Phase PRBC Transfusion (Phase 2)",
      prompt: "Order: 300 mL PRBC over 3 hr (AABB/INS 4 hr max, 0.9% NaCl only). First 15 min runs at 50 mL/hr (12.5 mL infused). Calculate Phase 2 pump rate (whole mL/hr) for the remaining 287.5 mL over 2.75 hr.",
      unit: "mL/hr",
      calcId: "blood_transfusion",
      inputs: inputs,
      overrideExpected: "105"
    });
  }

  function genCritOb(mode) {
    const variant = pick(["norepi_fwd", "norepi_rev", "heparin_drip", "lidocaine", "oxytocin", "magnesium", "kcl_rate"]);
    if (variant === "norepi_fwd") {
      const sc = pick([
        { wt: "80", dose: "0.05" },
        { wt: "60", dose: "0.1" },
        { wt: "70", dose: "0.08" }
      ]);
      const inputs = { drugName: "Norepinephrine", mode: "forward", doseUnit: "mcg/kg/min", doseRate: sc.dose, drugAmt: "4", drugAmtUnit: "mg", bagMl: "250", weight: sc.wt, weightUnit: "kg" };
      return makeCalcItem({
        bucketId: "crit_ob",
        mode: mode,
        title: "Norepinephrine Forward Drip (mcg/kg/min)",
        prompt: "Septic shock (" + sc.wt + " kg): Infuse Norepinephrine at " + sc.dose + " mcg/kg/min. Premix bag: 4 mg in 250 mL D5W (16 mcg/mL). Calculate the smart-pump rate in mL/hr.",
        unit: "mL/hr",
        calcId: "crit_drip",
        inputs: inputs,
        distractors: { lbKg22High: cleanNumStr(Number((Number(sc.dose) * Number(sc.wt) * 2.2 * 60 / 16).toFixed(1))) }
      });
    }
    if (variant === "norepi_rev") {
      const rate = pick(["6", "12", "15"]);
      const inputs = { drugName: "Norepinephrine", mode: "reverse", doseUnit: "mcg/kg/min", pumpRate: rate, drugAmt: "4", drugAmtUnit: "mg", bagMl: "250", weight: "80", weightUnit: "kg" };
      return makeCalcItem({
        bucketId: "crit_ob",
        mode: mode,
        title: "Vasopressor Reverse Handoff Check",
        prompt: "Shift handoff (80 kg patient): Norepinephrine (4 mg in 250 mL D5W = 16 mcg/mL) is running at " + rate + " mL/hr. Verify the delivered dose in mcg/kg/min.",
        unit: "mcg/kg/min",
        calcId: "crit_drip",
        inputs: inputs
      });
    }
    if (variant === "heparin_drip") {
      const wt = pick(["60", "75", "80", "90"]);
      const inputs = { drugName: "Heparin sodium", mode: "forward", doseUnit: "units/kg/hr", doseRate: "18", drugAmt: "25000", drugAmtUnit: "unit", bagMl: "250", weight: wt, weightUnit: "kg" };
      return makeCalcItem({
        bucketId: "crit_ob",
        mode: mode,
        title: "Weight-Based Heparin Drip",
        prompt: "PE protocol (" + wt + " kg): Infuse Heparin sodium at 18 units/kg/hr. Premix: 25,000 units in 250 mL D5W (100 units/mL). Calculate the smart-pump rate in mL/hr.",
        unit: "mL/hr",
        calcId: "crit_drip",
        inputs: inputs
      });
    }
    if (variant === "lidocaine") {
      const dose = pick(["1", "2", "3", "4"]);
      const inputs = { drugName: "Lidocaine IV", mode: "forward", doseUnit: "mg/min", doseRate: dose, drugAmt: "2", drugAmtUnit: "g", bagMl: "500" };
      return makeCalcItem({
        bucketId: "crit_ob",
        mode: mode,
        title: "Antiarrhythmic Lidocaine Drip (mg/min)",
        prompt: "Order: Lidocaine IV infusion at " + dose + " mg/min for stable VT. Bag: 2 g in 500 mL D5W (4 mg/mL). Calculate the pump rate in mL/hr.",
        unit: "mL/hr",
        calcId: "crit_drip",
        inputs: inputs
      });
    }
    if (variant === "oxytocin") {
      const dose = pick(["2", "4", "6", "8", "10"]);
      const inputs = { mode: "forward", unitsInBag: "30", bagMl: "500", doseMuMin: dose };
      return makeCalcItem({
        bucketId: "crit_ob",
        mode: mode,
        title: "OB Oxytocin Titration (mU/min)",
        prompt: "Labor induction: Infuse Oxytocin at " + dose + " mU/min (stop for tachysystole > 5 ctx/10 min). Standard bag: 30 units in 500 mL LR (60 mU/mL). Calculate pump rate in mL/hr.",
        unit: "mL/hr",
        calcId: "oxytocin_drip",
        inputs: inputs
      });
    }
    if (variant === "magnesium") {
      const gHr = pick(["1", "2"]);
      const inputs = { regimen: "zuspan_iv", loadG: "4", loadBagMl: "100", loadMin: "20", maintBagG: "40", maintBagMl: "1000", maintGPerHr: gHr };
      const expectedMaint = String(Number(gHr) * 25);
      return makeCalcItem({
        bucketId: "crit_ob",
        mode: mode,
        title: "OB Magnesium Sulfate Maintenance (Zuspan)",
        prompt: "Severe preeclampsia maintenance: Infuse magnesium sulfate at " + gHr + " g/hr IV (monitor DTRs, RR, UOP; keep 10% Calcium gluconate at bedside). Bag: 40 g in 1,000 mL. Calculate maintenance pump rate in mL/hr.",
        unit: "mL/hr",
        calcId: "magnesium_sulfate",
        inputs: inputs,
        overrideExpected: expectedMaint
      });
    }
    const rate = pick(["100", "125", "150"]);
    const inputs = { kclMeq: "20", bagMl: "1000", rateMlHr: rate, access: "peripheral" };
    return makeCalcItem({
      bucketId: "crit_ob",
      mode: mode,
      title: "Peripheral KCl Infusion Check",
      prompt: "Peripheral IV: 20 mEq Potassium chloride in 1,000 mL 0.9% NaCl infusing at " + rate + " mL/hr. Calculate the delivered potassium rate in mEq/hr (peripheral max <= 10 mEq/hr).",
      unit: "mEq/hr",
      calcId: "kcl_guard",
      inputs: inputs
    });
  }

  function genConc(mode) {
    const variant = pick(["c1v1", "kcl_meq_mg", "cacl2_meq", "osm_ns", "pct_mgml"]);
    if (variant === "c1v1") {
      const sc = pick([
        { c1: "50", c2: "10", v2: "50", label: "D50W to D10W" },
        { c1: "50", c2: "10", v2: "100", label: "D50W to D10W" },
        { c1: "50", c2: "25", v2: "40", label: "D50W to D25W" }
      ]);
      const inputs = { mode: "c1v1", c1: sc.c1, c2: sc.c2, v2: sc.v2, drugName: sc.label };
      return makeCalcItem({
        bucketId: "conc",
        mode: mode,
        title: "Stock Dilution (C1V1 = C2V2)",
        prompt: "Prepare " + sc.v2 + " mL of " + sc.c2 + "% dextrose from stock " + sc.c1 + "% dextrose (D50W). How many mL of stock D50W (V1) are needed?",
        unit: "mL",
        calcId: "conc_dilution",
        inputs: inputs
      });
    }
    if (variant === "kcl_meq_mg") {
      const meq = pick(["10", "20", "40"]);
      const inputs = { salt: "kcl", direction: "meq_to_mg", amount: meq };
      return makeCalcItem({
        bucketId: "conc",
        mode: mode,
        title: "Electrolyte Conversion (KCl mEq to mg)",
        prompt: "Convert " + meq + " mEq of Potassium chloride (MW 74.55, valence 1) to mg.",
        unit: "mg",
        calcId: "electrolyte_meq",
        inputs: inputs
      });
    }
    if (variant === "cacl2_meq") {
      const salt = pick([
        { id: "cacl2", name: "Calcium chloride dihydrate (MW 147.01, valence 2)" },
        { id: "cagluconate", name: "Calcium gluconate (MW 430.37, valence 2)" },
        { id: "magnesium_sulfate", name: "Magnesium sulfate heptahydrate (MW 246.47, valence 2)" }
      ]);
      const inputs = { salt: salt.id, direction: "mg_to_meq", amount: "1000" };
      return makeCalcItem({
        bucketId: "conc",
        mode: mode,
        title: "Electrolyte Salt Potency (1,000 mg to mEq)",
        prompt: "Calculate how many mEq are contained in 1,000 mg (1 g) of " + salt.name + ".",
        unit: "mEq",
        calcId: "electrolyte_meq",
        inputs: inputs
      });
    }
    if (variant === "osm_ns") {
      const preset = pick([
        { id: "ns", name: "0.9% Sodium Chloride (9 g/L, MW 58.44, 2 ions)" },
        { id: "d5w", name: "D5W hydrous dextrose (50 g/L, MW 198.17, 1 ion)" },
        { id: "hypertonic_3_nacl", name: "3% Sodium Chloride (30 g/L, MW 58.44, 2 ions - check INS 900 cap)" }
      ]);
      const inputs = { preset: preset.id };
      return makeCalcItem({
        bucketId: "conc",
        mode: mode,
        title: "IV Fluid Osmolarity (INS 900 mOsm/L Cap)",
        prompt: "Calculate the osmolarity in whole mOsm/L of " + preset.name + ".",
        unit: "mOsm/L",
        calcId: "iv_osmolarity",
        inputs: inputs
      });
    }
    const pct = pick(["2", "5", "10", "20"]);
    const inputs = { mode: "pct_to_mgml", pctVal: pct, drugName: "Solution" };
    return makeCalcItem({
      bucketId: "conc",
      mode: mode,
      title: "Percent w/v to mg/mL",
      prompt: "Convert a " + pct + "% w/v injectable solution to mg/mL (X% w/v = 10 x X mg/mL).",
      unit: "mg/mL",
      calcId: "conc_dilution",
      inputs: inputs
    });
  }

  function genSpecialty(mode) {
    const variant = pick(["burn_aba", "map", "figge_ag", "corr_na", "osm", "johnson_efw", "news2"]);
    if (variant === "burn_aba") {
      const sc = pick([
        { wt: "70", tbsa: "40", delay: "2" },
        { wt: "60", tbsa: "30", delay: "0" },
        { wt: "80", tbsa: "25", delay: "0" }
      ]);
      const inputs = { weight: sc.wt, weightUnit: "kg", tbsaPct: sc.tbsa, patientType: "adult_thermal", hoursDelayed: sc.delay };
      return makeCalcItem({
        bucketId: "specialty",
        mode: mode,
        title: "ABA 2024 Adult Burn Resuscitation (First 8 hr)",
        prompt: "Adult thermal burn (" + sc.wt + " kg, " + sc.tbsa + "% TBSA, arrived " + sc.delay + " hr post-injury). Using ABA 2024 (2 mL/kg/%TBSA LR; 50% in first 8 hr from time of injury), calculate the initial hourly pump rate in mL/hr.",
        unit: "mL/hr",
        calcId: "burn_resus",
        inputs: inputs,
        extractExpected: function (res) { return ratFromMeta(res.meta.abaRate1).formatSafe(1); }
      });
    }
    if (variant === "map") {
      const bp = pick([
        { sbp: "90", dbp: "60" },
        { sbp: "88", dbp: "54" },
        { sbp: "120", dbp: "75" },
        { sbp: "100", dbp: "55" }
      ]);
      const inputs = { sbp: bp.sbp, dbp: bp.dbp, icp: "", hr: "82", ageYears: "45" };
      return makeCalcItem({
        bucketId: "specialty",
        mode: mode,
        title: "Mean Arterial Pressure (MAP)",
        prompt: "ICU sepsis patient BP is " + bp.sbp + "/" + bp.dbp + " mmHg. Calculate MAP in whole mmHg (SSC 2021 sepsis target >= 65 mmHg).",
        unit: "mmHg",
        calcId: "hemo_sipa",
        inputs: inputs,
        extractExpected: function (res) { return ratFromMeta(res.meta.mapRat).formatSafe(0); }
      });
    }
    if (variant === "figge_ag") {
      const sc = pick([
        { na: "138", cl: "104", hco3: "22", alb: "2" },
        { na: "140", cl: "106", hco3: "20", alb: "2.4" },
        { na: "136", cl: "102", hco3: "22", alb: "2" }
      ]);
      const inputs = { mode: "anion_gap", na: sc.na, cl: sc.cl, hco3: sc.hco3, albumin: sc.alb };
      return makeCalcItem({
        bucketId: "specialty",
        mode: mode,
        title: "Figge Albumin-Corrected Anion Gap",
        prompt: "Labs: Na " + sc.na + ", Cl " + sc.cl + ", HCO3 " + sc.hco3 + " mEq/L, Albumin " + sc.alb + " g/dL (normal 4 g/dL). Calculate the Figge albumin-corrected Anion Gap in mEq/L.",
        unit: "mEq/L",
        calcId: "anion_gap_ca_na",
        inputs: inputs,
        extractExpected: function (res) { return ratFromMeta(res.meta.corrAg).formatSafe(1); }
      });
    }
    if (variant === "corr_na") {
      const sc = pick([
        { na: "128", glu: "350" },
        { na: "130", glu: "400" },
        { na: "126", glu: "600" }
      ]);
      const inputs = { mode: "corrected_na", na: sc.na, glucose: sc.glu };
      return makeCalcItem({
        bucketId: "specialty",
        mode: mode,
        title: "Katz Corrected Sodium (Hyperglycemia)",
        prompt: "DKA patient has measured Na " + sc.na + " mEq/L and glucose " + sc.glu + " mg/dL. Calculate the Katz corrected sodium (+1.6 per 100 mg/dL above 100) in mEq/L.",
        unit: "mEq/L",
        calcId: "anion_gap_ca_na",
        inputs: inputs,
        extractExpected: function (res) { return ratFromMeta(res.meta.katz).formatSafe(1); }
      });
    }
    if (variant === "osm") {
      const sc = pick([
        { na: "140", glu: "540", bun: "28" },
        { na: "138", glu: "180", bun: "14" },
        { na: "145", glu: "360", bun: "42" }
      ]);
      const inputs = { mode: "osmolality", na: sc.na, glucose: sc.glu, bun: sc.bun };
      return makeCalcItem({
        bucketId: "specialty",
        mode: mode,
        title: "Calculated Serum Osmolality",
        prompt: "Labs: Na " + sc.na + " mEq/L, Glucose " + sc.glu + " mg/dL, BUN " + sc.bun + " mg/dL. Calculate total serum osmolality in mOsm/kg.",
        unit: "mOsm/kg",
        calcId: "serum_osm_abg",
        inputs: inputs,
        extractExpected: function (res) { return ratFromMeta(res.meta.totalOsm).formatSafe(0); }
      });
    }
    if (variant === "johnson_efw") {
      const sc = pick([
        { sfh: "35", st: "above", wt: "95" },
        { sfh: "34", st: "at", wt: "68" },
        { sfh: "36", st: "below", wt: "72" }
      ]);
      const stTxt = sc.st === "above" ? "above ischial spines (n = 13)" : sc.st === "at" ? "at ischial spines (n = 12)" : "below ischial spines (n = 11)";
      const inputs = { sfhCm: sc.sfh, station: sc.st, maternalWeightKg: sc.wt };
      return makeCalcItem({
        bucketId: "specialty",
        mode: mode,
        title: "Johnson's Estimated Fetal Weight (EFW)",
        prompt: "Term gravida: SFH " + sc.sfh + " cm, presenting part " + stTxt + ", maternal weight " + sc.wt + " kg (subtract 1 cm if > 91 kg). Calculate EFW in grams.",
        unit: "g",
        calcId: "mcdonald_johnson",
        inputs: inputs,
        extractExpected: function (res) { return ratFromMeta(res.meta.efwG).formatSafe(0); }
      });
    }
    const hr = pick(["38", "45", "55", "115"]);
    const inputs = { scoreType: "news2", rr: "16", spo2: "98", spo2Scale: "1", onOxygen: false, sbp: "120", pulse: hr, consciousness: "A", tempC: "37" };
    return makeCalcItem({
      bucketId: "specialty",
      mode: mode,
      title: "RCP NEWS2 Aggregate Score",
      prompt: "Adult ward vitals: RR 16/min, SpO2 98% on room air, SBP 120 mmHg, Alert, Temp 37 C, and Pulse " + hr + " bpm. Calculate the total RCP NEWS2 score.",
      unit: "points",
      calcId: "clinical_scores",
      inputs: inputs,
      extractExpected: function (res) { return String(res.meta.total); }
    });
  }

  const GENERATORS = {
    conv: genConv,
    oral: genOral,
    parent: genParent,
    pedia: genPedia,
    iv_gtt: genIvGtt,
    iv_pump: genIvPump,
    crit_ob: genCritOb,
    conc: genConc,
    specialty: genSpecialty
  };

  function generate(bucketId, mode) {
    const bid = GENERATORS[bucketId] ? bucketId : pick(BUCKETS).id;
    return GENERATORS[bid](mode || "guided");
  }

  // =========================================================================
  // 11 "FIND THE ERROR" CLINICAL TRAP ARCHETYPES (M-168, M-169, M-170)
  // =========================================================================
  const TRAP_ARCHETYPES = [
    {
      trapId: "lb_as_kg",
      bucketId: "crit_ob",
      title: "Trap 1: Weight Entered in Pounds as Kilograms",
      prompt: "A student calculated a DOPamine drip (5 mcg/kg/min; bag 400 mg in 250 mL D5W = 1,600 mcg/mL) for a patient weighing 154 lb. Tap the broken step!",
      steps: [
        "Step 1: Bag concentration = (400 mg x 1,000 mcg/mg) / 250 mL = 1,600 mcg/mL.",
        "Step 2: Use patient weight directly as 154 kg in the dose formula.",
        "Step 3: Rate = (5 x 154 x 60) / 1,600 = 28.9 mL/hr.",
        "Step 4: Double-check infusion pump and verify central line access."
      ],
      errorStepIndex: 1,
      domain: "Unit Conversion",
      expectedDisplay: "Step 2 (Convert 154 lb / 2.2 = 70 kg -> 13.1 mL/hr)",
      explanation: "Using 154 lb directly as kg causes a lethal 2.2x vasopressor overdose (28.9 mL/hr instead of 13.1 mL/hr)! Always convert lb to kg without premature intermediate rounding.",
      proof: {
        formulaSteps: [
          "Weight: 154 lb / 2.2 = 70 kg exact",
          "Conc: (400 x 1,000) / 250 = 1,600 mcg/mL",
          "Pump rate: (5 mcg/kg/min x 70 kg x 60 min/hr) / 1,600 mcg/mL = 13.125 -> 13.1 mL/hr"
        ],
        daSteps: ["(5 mcg/kg/min) x (154 lb) x (1 kg / 2.2 lb) x (60 min / 1 hr) x (250 mL / 400,000 mcg) = 13.1 mL/hr"],
        sourceIds: ["M-018", "M-035", "M-140"]
      }
    },
    {
      trapId: "mg_mcg_1000x",
      bucketId: "conv",
      title: "Trap 2: 1,000x Microgram vs Milligram Slip",
      prompt: "Order: Digoxin 125 mcg PO daily. Ward stock: Digoxin 0.25 mg scored tablets. Review the student's calculation and tap the broken step!",
      steps: [
        "Step 1: Apical pulse auscultated for 1 full minute = 74 bpm (safe to proceed).",
        "Step 2: Convert 125 mcg to mg by dividing by 100 -> 1.25 mg.",
        "Step 3: Tablets = 1.25 mg / 0.25 mg = 5 tablets.",
        "Step 4: Verify patient identity using two identifiers."
      ],
      errorStepIndex: 1,
      domain: "Unit Conversion",
      expectedDisplay: "Step 2 (125 mcg / 1,000 = 0.125 mg -> 0.5 tablet)",
      explanation: "1 mg = 1,000 mcg (NOT 100 mcg)! Dividing by 100 produced a 10x lethal digoxin overdose (5 tablets instead of 0.5 tablet; also triggers Rule-of-3 > 3 tablets alert).",
      proof: {
        formulaSteps: [
          "Convert mcg to mg: 125 mcg / 1,000 = 0.125 mg",
          "Dose = 0.125 mg / 0.25 mg = 0.5 tablet (mandatory leading zero)"
        ],
        daSteps: ["125 mcg x (1 mg / 1,000 mcg) x (1 tablet / 0.25 mg) = 0.5 tablet"],
        sourceIds: ["M-001", "M-141"]
      }
    },
    {
      trapId: "day_vs_dose",
      bucketId: "pedia",
      title: "Trap 3: mg/kg/day Given as a Single Dose",
      prompt: "Order: Amoxicillin 30 mg/kg/day PO divided every 8 hr for a 20 kg child. Available: 250 mg/5 mL suspension. Tap the broken step!",
      steps: [
        "Step 1: Daily total = 30 mg/kg/day x 20 kg = 600 mg/day.",
        "Step 2: Administer 600 mg every 8 hr (3 times per day).",
        "Step 3: Volume = (600 mg / 250 mg) x 5 mL = 12 mL per dose.",
        "Step 4: Shake suspension well and measure in a metric oral syringe."
      ],
      errorStepIndex: 1,
      domain: "Conceptual",
      expectedDisplay: "Step 2 (Divide 600 mg/day by 3 doses = 200 mg/dose -> 4 mL)",
      explanation: "600 mg is the ENTIRE 24-hour daily dose! Giving 600 mg every 8 hr delivers 1,800 mg/day (a 3x pediatric overdose). Always divide mg/kg/day by doses per day (q8h = 3 doses -> 200 mg = 4 mL).",
      proof: {
        formulaSteps: [
          "Daily total = 30 mg/kg/day x 20 kg = 600 mg/day",
          "Every 8 hr = 3 doses/day -> 600 / 3 = 200 mg per single dose",
          "Volume = (200 mg / 250 mg) x 5 mL = 4 mL"
        ],
        daSteps: ["(30 mg/kg/day) x 20 kg x (1 day / 3 doses) x (5 mL / 250 mg) = 4 mL/dose"],
        sourceIds: ["M-001", "M-002", "M-009"]
      }
    },
    {
      trapId: "wrong_drop_factor",
      bucketId: "iv_gtt",
      title: "Trap 4: Microdrip 60 Used Instead of Macrodrip 20",
      prompt: "Order: Infuse 500 mL 0.9% NaCl over 10 hr using a 20 gtt/mL macrodrip tubing set (V14). Tap the broken step!",
      steps: [
        "Step 1: Hourly rate = 500 mL / 10 hr = 50 mL/hr.",
        "Step 2: Total minutes = 10 hr x 60 min/hr = 600 min.",
        "Step 3: Using microdrip shortcut (gtt/min = mL/hr), set roller clamp to 50 gtt/min.",
        "Step 4: Verify patent IV site and label IV bag with start time."
      ],
      errorStepIndex: 2,
      domain: "Conceptual",
      expectedDisplay: "Step 3 (20 gtt/mL tubing -> (500 x 20) / 600 = 17 gtt/min)",
      explanation: "The shortcut gtt/min = mL/hr ONLY works for 60 gtt/mL microdrip tubing! Running a 20 gtt/mL macrodrip set at 50 gtt/min infuses 150 mL/hr (3x fluid overload!).",
      proof: {
        formulaSteps: [
          "gtt/min = (500 mL x 20 gtt/mL) / 600 min = 16.666... -> 17 gtt/min"
        ],
        daSteps: ["(500 mL / 10 hr) x (1 hr / 60 min) x (20 gtt / 1 mL) = 16.67 -> 17 gtt/min"],
        sourceIds: ["M-001", "M-002"]
      }
    },
    {
      trapId: "tjc_banned_abbrev",
      bucketId: "oral",
      title: "Trap 5: Joint Commission Banned Abbreviations",
      prompt: "Inspect the handwritten chart note below. Tap the action/step that violates Joint Commission Do-Not-Use safety rules!",
      trapDisplay: "Chart Order: Regular Insulin 10 U subcut QD; MgSO4 2 g/hr IV; Digoxin .5 mg PO.",
      steps: [
        "Step 1: Verify patient allergies and baseline labs before preparing medications.",
        "Step 2: Transcribe and administer '10 U QD', 'MgSO4', and '.5 mg' exactly as written without clarification.",
        "Step 3: HOLD and contact prescriber to clarify using 'units', 'daily', 'magnesium sulfate', and '0.5 mg'.",
        "Step 4: Perform independent 2-nurse double-check on High-Alert insulin and magnesium sulfate."
      ],
      errorStepIndex: 1,
      domain: "Conceptual",
      expectedDisplay: "Step 2 (Never transcribe or execute TJC banned abbreviations without clarification)",
      explanation: "TJC IM.02.02.01 prohibits shorthand for units, daily, magnesium sulfate, and naked decimals lacking a leading zero. Clarify and document full safe terms ('10 units', 'daily', 'magnesium sulfate', '0.5 mg').",
      proof: {
        formulaSteps: [
          "Always write 'units' (prevents 10x '100' error)",
          "Always write 'daily' and 'magnesium sulfate' in full",
          "Always write leading zero '0.5 mg' and never trailing zeros"
        ],
        daSteps: ["TJC Do-Not-Use audit: 4 banned symbols detected -> Hold and clarify with prescriber"],
        sourceIds: ["M-141", "M-017", "M-150"]
      }
    },
    {
      trapId: "pedia_sdr_hold",
      bucketId: "pedia",
      title: "Trap 6: Pediatric Order Exceeds Maximum SDR (V26)",
      prompt: "An 18 kg child is ordered Amoxicillin 250 mg PO every 8 hr. Verified Safe Dose Range (SDR) is 20 to 40 mg/kg/day. Tap the safest nursing action!",
      steps: [
        "Step 1: Safe daily range = 360 to 720 mg/day (120 to 240 mg per single dose).",
        "Step 2: Ordered daily total = 250 mg x 3 doses = 750 mg/day.",
        "Step 3: Give 250 mg now since 750 mg is close to 720 mg.",
        "Step 4: HOLD ORDER (Unsafe - Exceeds SDR_max 720 mg/day) and contact prescriber."
      ],
      errorStepIndex: 3,
      domain: "Conceptual",
      expectedDisplay: "Step 4: HOLD ORDER (750 mg/day exceeds SDR_max of 720 mg/day)",
      explanation: "750 mg/day exceeds the verified maximum safe daily dose of 720 mg/day for an 18 kg child (V26). Never administer an order above SDR_max without prescriber verification (e.g., high-dose otitis protocol confirmation).",
      proof: {
        formulaSteps: [
          "SDR_min = 20 x 18 = 360 mg/day; SDR_max = 40 x 18 = 720 mg/day",
          "Ordered = 250 mg x 3 = 750 mg/day > 720 mg/day -> HOLD and verify"
        ],
        daSteps: ["750 mg/day / 18 kg = 41.67 mg/kg/day > 40 mg/kg/day cap -> HOLD"],
        sourceIds: ["M-001", "M-002", "M-009"]
      }
    },
    {
      trapId: "premature_rounding",
      bucketId: "pedia",
      title: "Trap 7: Rounding Up Past SDR_max (V28 Lock)",
      prompt: "A 10 kg infant is ordered a narrow-therapeutic-index drug at its exact maximum safe dose of 5 mg. Stock vial concentration is 5.02 mg/mL. Tap the broken step!",
      steps: [
        "Step 1: Exact volume = 5 mg / 5.02 mg/mL = 0.996015... mL.",
        "Step 2: Round half-up to nearest 0.01 mL -> 1 mL, delivering 5.02 mg.",
        "Step 3: Check delivered dose against SDR_max = 5 mg -> 5.02 mg breaches SDR_max!",
        "Step 4: Apply Global Invariant #3: truncate conservatively to 0.99 mL (4.97 mg) and verify with pharmacist/CI."
      ],
      errorStepIndex: 1,
      domain: "Computational & Rounding",
      expectedDisplay: "Step 2 (Never round up past SDR_max -> truncate to 0.99 mL)",
      explanation: "Global Safety Invariant #3 (V28): Never round UP if rounding pushes a pediatric or narrow-TI dose above SDR_max! 1 mL gives 5.02 mg (> 5 mg); conservatively truncate to 0.99 mL (4.97 mg) and confirm with pharmacy.",
      proof: {
        formulaSteps: [
          "Exact = 5 / 5.02 = 0.9960... mL",
          "Standard half-up gives 1 mL = 5.02 mg > 5 mg SDR_max (UNSAFE)",
          "Truncate down to 0.99 mL = 4.97 mg <= 5 mg (SAFE)"
        ],
        daSteps: ["5 mg x (1 mL / 5.02 mg) = 0.996 mL -> truncate to 0.99 mL (SDR_max lock)"],
        sourceIds: ["M-001", "M-002", "M-018"]
      }
    },
    {
      trapId: "er_split_trap",
      bucketId: "oral",
      title: "Trap 8: Splitting Non-Splittable NIFEdipine ER (V04-REV)",
      prompt: "Order: NIFEdipine 30 mg PO daily. Ward stock on hand: NIFEdipine ER 60 mg extended-release tablets. Tap the required nursing action!",
      steps: [
        "Step 1: Arithmetic ratio = 30 mg / 60 mg = 0.5 tablet.",
        "Step 2: Cut the NIFEdipine ER 60 mg tablet cleanly in half with a pill splitter.",
        "Step 3: Crush the half tablet in applesauce for easier swallowing.",
        "Step 4: HOLD ORDER - DO NOT SPLIT OR CRUSH NIFEdipine ER; request 30 mg ER tablet from pharmacy."
      ],
      errorStepIndex: 3,
      domain: "Conceptual",
      expectedDisplay: "Step 4: HOLD ORDER (NIFEdipine ER must NEVER be split, divided, or crushed)",
      explanation: "Pass 2 V04-REV: Splitting or crushing NIFEdipine ER destroys the osmotic extended-release matrix, dumping the full 24-hour dose immediately and risking severe hypotension, MI, or stroke. Hold and obtain 30 mg ER tablets (contrast with scored Metoprolol succinate ER which FDA SPL permits dividing at score line only, never crushing).",
      proof: {
        formulaSteps: [
          "Dose check: 30 mg / 60 mg = 0.5 ER tablet",
          "Dosage-form safety gate: NIFEdipine ER = DO NOT SPLIT / DO NOT CRUSH -> HOLD"
        ],
        daSteps: ["30 mg / 60 mg = 0.5 tablet -> BLOCKED by FDA ER tablet splitting guardrail"],
        sourceIds: ["M-020", "M-032", "M-033"]
      }
    },
    {
      trapId: "reconstitution_displacement",
      bucketId: "parent",
      title: "Trap 9: Cefazolin Reconstitution Displacement Error (V09)",
      prompt: "Order: ceFAZolin 500 mg IM. Label: Add 2.5 mL SWFI to 1 g vial -> yields 3 mL final volume (330 mg/mL). Tap the broken step!",
      steps: [
        "Step 1: Read vial label: 1 g = 1,000 mg; diluent added = 2.5 mL; final volume = 3 mL (330 mg/mL).",
        "Step 2: Compute concentration using diluent added: 1,000 mg / 2.5 mL = 400 mg/mL.",
        "Step 3: Draw 500 mg / 400 mg/mL = 1.25 mL.",
        "Step 4: Administer deep IM into ventrogluteal site."
      ],
      errorStepIndex: 1,
      domain: "Conceptual",
      expectedDisplay: "Step 2 (Use final reconstituted concentration 330 mg/mL -> 1.5 mL)",
      explanation: "Powder displacement adds 0.5 mL to the 2.5 mL diluent (total 3 mL = 330 mg/mL). Dividing by 2.5 mL instead of 3 mL gives 1.25 mL (412.5 mg), causing a 17.5% antibiotic underdose! Correct volume: 500 / 330 = 1.52 -> 1.5 mL.",
      proof: {
        formulaSteps: [
          "Final concentration = 330 mg/mL (accounts for 0.5 mL powder displacement)",
          "Volume = 500 mg / 330 mg/mL = 1.515... -> 1.5 mL (3 mL syringe)"
        ],
        daSteps: ["500 mg x (1 mL / 330 mg) = 1.515 -> 1.5 mL"],
        sourceIds: ["M-030", "M-001", "M-008"]
      }
    },
    {
      trapId: "dka_k_hold",
      bucketId: "crit_ob",
      title: "Trap 10: ADA 2024 DKA Insulin K+ < 3.5 Hold Gate (V24-REV)",
      prompt: "68 kg adult in DKA: Order Regular Insulin 0.1 units/kg/hr IV (bag 1 unit/mL = 6.8 mL/hr). Current lab: Serum K+ = 3.4 mmol/L, BG = 420 mg/dL. Tap the required nursing action!",
      steps: [
        "Step 1: Verify IV infusion calculation: 0.1 units/kg/hr x 68 kg = 6.8 units/hr = 6.8 mL/hr.",
        "Step 2: Start insulin at 6.8 mL/hr immediately because K+ 3.4 is above the old 3.3 cutoff.",
        "Step 3: Double-check pump settings with a second RN.",
        "Step 4: HOLD INSULIN (ADA 2024 K+ < 3.5 mmol/L gate) - start KCl 10 mmol/hr first until K+ > 3.5 mmol/L!"
      ],
      errorStepIndex: 3,
      domain: "Conceptual",
      expectedDisplay: "Step 4: HOLD INSULIN (ADA 2024 hard gate is K+ < 3.5 mmol/L)",
      explanation: "ADA/EASD/JBDS 2024 DKA Consensus raised the hold threshold to K+ < 3.5 mmol/L (superseding older 3.3 cutoffs). Starting insulin at K+ 3.4 drives K+ intracellularly and can trigger fatal hypokalemic cardiac arrest! Replete KCl 10 mmol/hr first until K+ > 3.5 mmol/L.",
      proof: {
        formulaSteps: [
          "Calculated rate: 0.1 units/kg/hr x 68 kg = 6.8 mL/hr",
          "ADA 2024 Safety Gate: Serum K+ 3.4 mmol/L < 3.5 mmol/L -> HOLD INSULIN & replete K+"
        ],
        daSteps: ["Check K+ 3.4 < 3.5 mmol/L -> HARD HOLD before starting 6.8 mL/hr IV insulin"],
        sourceIds: ["M-016", "M-018", "M-040"]
      }
    },
    {
      trapId: "ca_salt_3x",
      bucketId: "conc",
      title: "Trap 11: Calcium Chloride vs Calcium Gluconate 3x Trap (V51)",
      prompt: "Order: Calcium gluconate 10% 1 g (4.65 mEq) slow IV for magnesium toxicity. Only Calcium chloride 10% 1 g vials are in the crash drawer. Tap the broken step!",
      steps: [
        "Step 1: Verify Magnesium toxicity signs (absent DTRs, RR 10/min) and stop magnesium sulfate drip.",
        "Step 2: Substitute 1 g Calcium chloride 10% directly 1:1 for 1 g Calcium gluconate 10% via peripheral IV.",
        "Step 3: Recognize Calcium chloride 1 g provides 13.6 mEq (272 mg elemental Ca) - 2.93x stronger than Calcium gluconate (4.65 mEq / 93 mg Ca)!",
        "Step 4: Hold substitution, obtain Calcium gluconate 10% 1 g (or verify adjusted central-line order with MD)."
      ],
      errorStepIndex: 1,
      domain: "Conceptual",
      expectedDisplay: "Step 2 (Never substitute CaCl2 1:1 for CaGluconate - 2.93x elemental Ca & vesicant!)",
      explanation: "1 g Calcium chloride dihydrate contains 13.6 mEq (272 mg elemental Ca) vs 4.65 mEq (93 mg elemental Ca) in 1 g Calcium gluconate - nearly a 3x calcium overdose plus severe peripheral vesicant tissue necrosis risk!",
      proof: {
        formulaSteps: [
          "Calcium gluconate 1,000 mg: (1,000 x 2) / 430.37 = 4.65 mEq (93 mg elemental Ca)",
          "Calcium chloride 1,000 mg: (1,000 x 2) / 147.01 = 13.6 mEq (272 mg elemental Ca)",
          "Potency ratio: 13.6 / 4.65 = 2.93x stronger -> DO NOT substitute 1:1"
        ],
        daSteps: ["Compare elemental mEq: 13.6 mEq vs 4.65 mEq -> 2.93x overdose trap"],
        sourceIds: ["M-029", "M-034", "M-018"]
      }
    }
  ];

  function generateTrap(index) {
    const idx = (typeof index === "number" && Number.isFinite(index))
      ? ((Math.floor(index) % TRAP_ARCHETYPES.length) + TRAP_ARCHETYPES.length) % TRAP_ARCHETYPES.length
      : Math.floor(Math.random() * TRAP_ARCHETYPES.length);
    const tpl = TRAP_ARCHETYPES[idx];
    const b = BUCKET_MAP[tpl.bucketId] || BUCKETS[0];
    return {
      id: uid("trap"),
      kind: "trap",
      trapId: tpl.trapId,
      bucketId: b.id,
      bucketTitle: b.title,
      title: tpl.title,
      prompt: tpl.prompt,
      trapDisplay: tpl.trapDisplay || "",
      steps: tpl.steps.slice(),
      errorStepIndex: tpl.errorStepIndex,
      expectedDisplay: tpl.expectedDisplay,
      correctLabel: tpl.expectedDisplay,
      explanation: tpl.explanation,
      domain: tpl.domain,
      proof: {
        formulaSteps: tpl.proof.formulaSteps.slice(),
        daSteps: tpl.proof.daSteps.slice(),
        cancellations: [],
        sourceIds: tpl.proof.sourceIds.slice()
      }
    };
  }

  // =========================================================================
  // OFFLINE MASTERY & LEITNER SPACED REPETITION STATE (psolv_drill_v1)
  // =========================================================================
  let memState = null;

  function freshState() {
    const bState = {};
    for (let i = 0; i < BUCKETS.length; i++) {
      bState[BUCKETS[i].id] = { attempts: 0, correct: 0, box: 1, nextDueAt: 0, lastSeenAt: 0 };
    }
    return {
      version: 1,
      buckets: bState,
      domains: { conceptual: 0, unitConversion: 0, computational: 0 },
      streak: 0,
      bestStreak: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      recentMisses: []
    };
  }

  function loadState() {
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.buckets && parsed.domains) {
            for (let i = 0; i < BUCKETS.length; i++) {
              const id = BUCKETS[i].id;
              if (!parsed.buckets[id]) parsed.buckets[id] = { attempts: 0, correct: 0, box: 1, nextDueAt: 0, lastSeenAt: 0 };
            }
            memState = parsed;
            return parsed;
          }
        }
      }
    } catch (_e) { /* sandboxed storage fallback */ }
    if (!memState) memState = freshState();
    return memState;
  }

  function saveState(st) {
    memState = st;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
      }
    } catch (_e) { /* ignore quota/sandbox errors */ }
  }

  function resetStats() {
    const st = freshState();
    saveState(st);
    return getStats();
  }

  function recordOutcome(bucketId, ok, domainKey, pattern) {
    const st = loadState();
    const now = Date.now();
    const bid = st.buckets[bucketId] ? bucketId : BUCKETS[0].id;
    const b = st.buckets[bid];

    st.totalAnswered++;
    b.attempts++;
    b.lastSeenAt = now;

    if (ok) {
      st.totalCorrect++;
      b.correct++;
      st.streak++;
      if (st.streak > st.bestStreak) st.bestStreak = st.streak;
      b.box = Math.min(5, (b.box || 1) + 1);
      b.nextDueAt = now + LEITNER_INTERVALS_MS[b.box];
    } else {
      st.streak = 0;
      b.box = 1;
      b.nextDueAt = now + LEITNER_INTERVALS_MS[1];
      if (domainKey && st.domains[domainKey] != null) {
        st.domains[domainKey]++;
      }
      st.recentMisses.unshift({ bucketId: bid, domain: domainKey || "computational", pattern: pattern || "other", at: now });
      if (st.recentMisses.length > 30) st.recentMisses.length = 30;
    }

    saveState(st);
  }

  function getStats() {
    const st = loadState();
    const now = Date.now();
    const buckets = BUCKETS.map(function (meta) {
      const b = st.buckets[meta.id] || { attempts: 0, correct: 0, box: 1, nextDueAt: 0 };
      const pct = b.attempts > 0 ? Math.round((b.correct / b.attempts) * 100) : 0;
      const due = b.attempts === 0 || (b.nextDueAt || 0) <= now;
      return {
        id: meta.id,
        title: meta.title,
        shortTitle: meta.shortTitle,
        pct: pct,
        attempts: b.attempts,
        correct: b.correct,
        box: b.box || 1,
        due: due
      };
    });
    const overallPct = st.totalAnswered > 0 ? Math.round((st.totalCorrect / st.totalAnswered) * 100) : 0;
    return {
      buckets: buckets,
      domains: {
        conceptual: st.domains.conceptual || 0,
        unitConversion: st.domains.unitConversion || 0,
        computational: st.domains.computational || 0
      },
      streak: st.streak || 0,
      bestStreak: st.bestStreak || 0,
      totalAnswered: st.totalAnswered || 0,
      totalCorrect: st.totalCorrect || 0,
      overallPct: overallPct
    };
  }

  // =========================================================================
  // 3-DOMAIN REVERSE-DISTRACTOR MISTAKE CLASSIFIER (7 ERROR PATTERNS)
  // =========================================================================
  function approxEqual(a, b, tolPct) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    if (b === 0) return Math.abs(a) < 1e-6;
    return Math.abs(a - b) / Math.abs(b) <= (tolPct || 0.03);
  }

  function domainLabel(key) {
    if (key === "conceptual") return "Conceptual";
    if (key === "unitConversion") return "Unit Conversion";
    return "Computational & Rounding";
  }

  function classifyCalcError(item, rawStr, userRat, expRat) {
    const uNum = userRat.toNumber();
    const eNum = expRat.toNumber();
    const dist = item.distractors || {};
    const ratio = (eNum !== 0 && uNum !== 0) ? (uNum / eNum) : 0;

    // 1. 1,000x metric prefix slip (mg <-> mcg or g <-> mg)
    if (approxEqual(ratio, 1000, 0.02) || approxEqual(ratio, 0.001, 0.02)) {
      return {
        domainKey: "unitConversion",
        domain: domainLabel("unitConversion"),
        pattern: "metric_1000x",
        diagnosis: "1,000x metric prefix conversion error (mg <-> mcg or g <-> mg). Check whether you should multiply or divide by 1,000 using Dimensional Analysis."
      };
    }

    // 2. 2.2x lb <-> kg weight conversion error
    if (
      approxEqual(ratio, 2.2, 0.03) ||
      approxEqual(ratio, 1 / 2.2, 0.03) ||
      (dist.lbKg22High && approxEqual(uNum, Number(dist.lbKg22High), 0.03)) ||
      (dist.lbKg22Low && approxEqual(uNum, Number(dist.lbKg22Low), 0.03))
    ) {
      return {
        domainKey: "unitConversion",
        domain: domainLabel("unitConversion"),
        pattern: "lb_kg_2_2x",
        diagnosis: "2.2x weight conversion error (lb <-> kg). Remember: kg is always smaller than lb (divide lb by 2.2; never use lb directly as kg)."
      };
    }

    // 3. 10x / 100x decimal place shift
    if (
      approxEqual(ratio, 10, 0.02) ||
      approxEqual(ratio, 0.1, 0.02) ||
      approxEqual(ratio, 100, 0.02) ||
      approxEqual(ratio, 0.01, 0.02)
    ) {
      return {
        domainKey: "computational",
        domain: domainLabel("computational"),
        pattern: "decimal_10x",
        diagnosis: "10x decimal-place shift error! A single misplaced decimal point causes a 10-fold overdose or underdose. Recheck decimal alignment step by step."
      };
    }

    // 4. IV tubing / drop factor confusion (10 / 15 / 20 / 60 gtt/mL)
    if (Array.isArray(dist.dropFactorWrong)) {
      for (let i = 0; i < dist.dropFactorWrong.length; i++) {
        if (approxEqual(uNum, Number(dist.dropFactorWrong[i]), 0.03)) {
          return {
            domainKey: "conceptual",
            domain: domainLabel("conceptual"),
            pattern: "drop_factor_confusion",
            diagnosis: "IV tubing drop-factor mismatch! Verify the exact drop factor printed on the tubing package (macro 10/15/20 vs micro 60 gtt/mL)."
          };
        }
      }
    }

    // 5. H/D formula inversion (Desired and Have swapped)
    if (dist.formulaInvert && approxEqual(uNum, Number(dist.formulaInvert), 0.03)) {
      return {
        domainKey: "conceptual",
        domain: domainLabel("conceptual"),
        pattern: "formula_inversion",
        diagnosis: "Formula inversion (H/D instead of D/H)! Always place Desired (ordered dose) in the numerator and Have (stock strength) in the denominator, or cancel units with Dimensional Analysis."
      };
    }

    // 6. Per-day vs per-dose frequency error
    if (
      (dist.freqPerDay && approxEqual(uNum, Number(dist.freqPerDay), 0.03)) ||
      (item.bucketId === "pedia" && (approxEqual(ratio, 2, 0.02) || approxEqual(ratio, 3, 0.02) || approxEqual(ratio, 4, 0.02) || approxEqual(ratio, 1 / 3, 0.02) || approxEqual(ratio, 0.25, 0.02)))
    ) {
      return {
        domainKey: "conceptual",
        domain: domainLabel("conceptual"),
        pattern: "day_vs_dose_freq",
        diagnosis: "Per-day vs per-dose frequency error! Always check whether the order or SDR is per single dose or per 24-hour day (q8h = 3 doses/day, q6h = 4 doses/day)."
      };
    }

    // 7. Premature / wrong rounding (within 6% of exact answer or matches prematureRound)
    if (
      (dist.prematureRound && approxEqual(uNum, Number(dist.prematureRound), 0.03)) ||
      (Math.abs(uNum - eNum) <= Math.max(0.05, Math.abs(eNum) * 0.06))
    ) {
      return {
        domainKey: "computational",
        domain: domainLabel("computational"),
        pattern: "rounding_error",
        diagnosis: "Rounding or premature intermediate rounding error! Keep full unrounded precision until the final clinical step (< 1 mL -> 0.01 mL TB; >= 1 mL -> 0.1 mL; gravity gtt/min -> whole drop)."
      };
    }

    // Fallback mapped cleanly to the bucket's primary cognitive domain
    const fallbackKey = item.bucketId === "conv" ? "unitConversion"
      : (item.bucketId === "crit_ob" || item.bucketId === "specialty" || item.bucketId === "iv_gtt") ? "conceptual"
      : "computational";
    return {
      domainKey: fallbackKey,
      domain: domainLabel(fallbackKey),
      pattern: "general_" + fallbackKey,
      diagnosis: "Review the Dual-Method Proof below: check setup, unit cancellation, and final clinical rounding."
    };
  }

  function grade(item, userAnswer) {
    if (!item) {
      return { ok: false, domain: "Conceptual", pattern: "missing_item", diagnosis: "No active drill item.", expectedDisplay: "" };
    }

    // Find-the-Error Trap grading
    if (item.kind === "trap") {
      const picked = Number(userAnswer);
      const ok = picked === Number(item.errorStepIndex);
      const domKey = item.domain === "Unit Conversion" ? "unitConversion"
        : item.domain === "Computational & Rounding" ? "computational"
        : "conceptual";
      recordOutcome(item.bucketId, ok, ok ? null : domKey, ok ? "trap_spotted" : ("trap_missed_" + item.trapId));
      return {
        ok: ok,
        domain: ok ? null : item.domain,
        pattern: ok ? "trap_spotted" : ("trap_missed_" + item.trapId),
        diagnosis: ok ? ("Trap spotted! " + item.explanation) : item.explanation,
        explanation: item.explanation,
        expectedDisplay: item.expectedDisplay
      };
    }

    // Calculation grading (exact Rat comparison + TJC formatting enforcement)
    const raw = String(userAnswer == null ? "" : userAnswer).trim();
    if (!raw) {
      return {
        ok: false,
        domain: "Computational & Rounding",
        pattern: "empty_input",
        diagnosis: "Enter a numeric answer before checking.",
        expectedDisplay: item.expectedDisplay
      };
    }
    if (raw.indexOf(",") !== -1) {
      recordOutcome(item.bucketId, false, "computational", "comma_blocked");
      return {
        ok: false,
        domain: "Computational & Rounding",
        pattern: "comma_blocked",
        diagnosis: "Commas are blocked to prevent 10x decimal-separator errors. Enter a clean decimal point.",
        expectedDisplay: item.expectedDisplay
      };
    }

    const pm = getPM();
    let userRat;
    let expRat;
    try {
      userRat = pm.Rat.fromString(raw);
      expRat = ratFrom(item.expectedDisplay);
    } catch (_err) {
      recordOutcome(item.bucketId, false, "computational", "invalid_number");
      return {
        ok: false,
        domain: "Computational & Rounding",
        pattern: "invalid_number",
        diagnosis: "Enter a valid number only (without text units or extra symbols).",
        expectedDisplay: item.expectedDisplay
      };
    }

    const numericallyEqual = userRat.eq(expRat);

    // TJC IM.02.02.01 Decimal Safety Checks (even when numerically equal!)
    const missingLeadingZero = /^-?\.\d+/.test(raw);
    const hasTrailingZero = /\.\d*0$/.test(raw);

    if (numericallyEqual) {
      if (missingLeadingZero) {
        recordOutcome(item.bucketId, false, "computational", "tjc_missing_leading_zero");
        return {
          ok: false,
          tjcWarning: true,
          domain: "Computational & Rounding",
          pattern: "tjc_missing_leading_zero",
          diagnosis: "Numerically right, but FAILED TJC Do-Not-Use formatting: a leading zero is mandatory before any decimal less than 1 (write '" + item.expectedDisplay + "').",
          expectedDisplay: item.expectedDisplay
        };
      }
      if (hasTrailingZero) {
        recordOutcome(item.bucketId, false, "computational", "tjc_trailing_zero");
        return {
          ok: false,
          tjcWarning: true,
          domain: "Computational & Rounding",
          pattern: "tjc_trailing_zero",
          diagnosis: "Numerically right, but FAILED TJC Do-Not-Use formatting: trailing zeros after a decimal point are prohibited to prevent 10x overdose (write '" + item.expectedDisplay + "').",
          expectedDisplay: item.expectedDisplay
        };
      }

      recordOutcome(item.bucketId, true, null, "exact_pass");
      return {
        ok: true,
        domain: null,
        pattern: "exact_pass",
        diagnosis: "Exact clinical value and TJC-safe decimal formatting verified!",
        expectedDisplay: item.expectedDisplay
      };
    }

    const err = classifyCalcError(item, raw, userRat, expRat);
    recordOutcome(item.bucketId, false, err.domainKey, err.pattern);
    return {
      ok: false,
      domain: err.domain,
      pattern: err.pattern,
      diagnosis: err.diagnosis,
      expectedDisplay: item.expectedDisplay
    };
  }

  // =========================================================================
  // DAILY 5 WARMUP & TIMED 20-ITEM RLE/PNLE MOCK EXAM BUILDERS
  // =========================================================================

  /**
   * Daily 5 Warmup: 2 weak buckets + 2 due Leitner review buckets + 1 Find-the-Error Trap.
   */
  function buildDaily5() {
    const st = getStats();
    const byWeak = st.buckets.slice().sort(function (a, b) {
      if (a.pct !== b.pct) return a.pct - b.pct;
      return a.attempts - b.attempts;
    });
    const weak2 = byWeak.slice(0, 2);
    const usedIds = {};
    weak2.forEach(function (b) { usedIds[b.id] = true; });

    const dueCandidates = st.buckets.filter(function (b) { return b.due && !usedIds[b.id]; });
    const restCandidates = st.buckets.filter(function (b) { return !usedIds[b.id]; });
    const review2 = (dueCandidates.length >= 2 ? dueCandidates : dueCandidates.concat(restCandidates)).slice(0, 2);

    const items = [];
    for (let i = 0; i < weak2.length; i++) items.push(generate(weak2[i].id, "daily5"));
    for (let i = 0; i < review2.length; i++) items.push(generate(review2[i].id, "daily5"));
    items.push(generateTrap());
    return items;
  }

  /**
   * Timed 20-Item RLE / PNLE Mock Exam (90% pass bar):
   * Covers all 9 skill buckets (17 live calculation orders) + 3 distinct Find-the-Error Traps.
   */
  function buildExam(count) {
    const total = Math.max(5, Math.min(40, Number(count) || 20));
    const trapCount = Math.min(3, Math.max(1, Math.floor(total * 0.15)));
    const calcCount = total - trapCount;

    const items = [];
    for (let i = 0; i < calcCount; i++) {
      const b = BUCKETS[i % BUCKETS.length];
      items.push(generate(b.id, "exam"));
    }

    // Pick distinct trap indices
    const trapPool = [];
    for (let i = 0; i < TRAP_ARCHETYPES.length; i++) trapPool.push(i);
    for (let i = trapPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = trapPool[i]; trapPool[i] = trapPool[j]; trapPool[j] = tmp;
    }
    for (let t = 0; t < trapCount; t++) {
      items.push(generateTrap(trapPool[t]));
    }

    // Shuffle exam order cleanly
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = items[i]; items[i] = items[j]; items[j] = tmp;
    }
    return items;
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    BUCKETS: BUCKETS,
    TRAP_COUNT: TRAP_ARCHETYPES.length,
    generate: generate,
    generateTrap: generateTrap,
    grade: grade,
    getStats: getStats,
    resetStats: resetStats,
    buildDaily5: buildDaily5,
    buildExam: buildExam
  };
})();

if (typeof globalThis !== "undefined") globalThis.PatoDrills = PatoDrills;
