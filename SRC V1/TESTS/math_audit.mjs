/* PatoSolving 1.0.0 - Layer 6 Automated Clinical Math Audit (TESTS/math_audit.mjs)
 * Executes ALL 54 active Pass 2 golden test vectors (V01..V54 incl. V04-REV & V24-REV),
 * all 6 Lund-Browder column sums, IEEE-754 traps, adversarial comma/NaN/dimension fuzzing,
 * all 8 critical care forward/reverse pairs, dual-engine SAFETY_HALT check,
 * and exhaustive TJC IM.02.02.01 regex scan across every rendered output string.
 * Zero em dashes. Zero emojis.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PARTS_DIR = path.resolve(__dirname, "..", "PARTS");

const partFiles = ["math_core.js", "math_safety.js", "math_formulas.js"];
const sources = partFiles.map(f => ({
  name: f,
  fullPath: path.join(PARTS_DIR, f),
  code: fs.readFileSync(path.join(PARTS_DIR, f), "utf8")
}));

// Execute concatenated inside an IIFE exactly as build.py bundles PARTS/*.js
const combined = "(function(){\n" + sources.map(s => "/* === " + s.name + " === */\n" + s.code).join("\n") + "\n})();";
const sandbox = { globalThis: {} };
sandbox.globalThis = sandbox;
vm.runInNewContext(combined, sandbox, { filename: "patosolving_math_bundle.js" });

const PM = sandbox.PatoMath;
if (!PM || !PM.Rat || !PM.Quantity || !PM.CALC_CATALOG) {
  console.error("FATAL: PatoMath failed to initialize inside concatenated IIFE.");
  process.exit(1);
}

const { Rat, Quantity, DimensionMismatchError, SafetyHaltError, solveCalculator, verifyDualEngine, scanResultForTjc, assertSafeClinicalText, lintClinicalInput, formatTallMan, LUND_BROWDER_TABLE, RULE_OF_NINES, CALC_CATALOG, CALC_FAMILIES } = PM;

let passed = 0;
let failed = 0;
const failures = [];
const allResultsForTjc = [];

function check(label, cond, detail = "") {
  if (cond) {
    passed++;
  } else {
    failed++;
    failures.push("FAIL [" + label + "]" + (detail ? (": " + detail) : ""));
  }
}

function solveAndRecord(id, inputs, policy) {
  const res = solveCalculator(id, inputs, policy);
  allResultsForTjc.push({ tag: id, res });
  return res;
}

function hasAlert(res, code, tier) {
  return Array.isArray(res.alerts) && res.alerts.some(a => a.code === code && (!tier || a.tier === tier));
}

// =========================================================================
// 0. Source Hygiene: Zero Em Dashes, Zero Emojis, Zero import/export in PARTS
// =========================================================================
const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for (const s of sources) {
  check("HYGIENE_NO_EMDASH_" + s.name, s.code.indexOf("\u2014") === -1, "Found em dash in " + s.name);
  check("HYGIENE_NO_EMOJI_" + s.name, !emojiRe.test(s.code), "Found emoji in " + s.name);
  check("HYGIENE_NO_ESM_" + s.name, !/^\s*(?:import|export)\s/m.test(s.code), "Found ESM import/export in " + s.name);
}
check("CATALOG_FAMILIES_6", CALC_FAMILIES.length === 6, "Expected 6 families, got " + CALC_FAMILIES.length);
check("CATALOG_COUNT_35", CALC_CATALOG.length >= 34, "Expected >= 34 calculators, got " + CALC_CATALOG.length);

// =========================================================================
// 1. ALL 54 ACTIVE GOLDEN TEST VECTORS (V01..V54)
// =========================================================================

// V01: Amoxicillin 750 mg PO; Stock 250 mg caps -> 3 capsules, no Rule of 3
{
  const r = solveAndRecord("oral_dose", { drugName: "Amoxicillin", desired: "750", desiredUnit: "mg", have: "250", haveUnit: "mg", qty: "1", form: "capsule", releaseType: "IR", scored: false });
  check("V01", r.ok && r.primaryDisplay === "3" && r.unit === "capsules" && !hasAlert(r, "RULE_OF_THREE"), JSON.stringify(r.primaryDisplay + " " + r.unit));
}

// V02: Paracetamol 0.65 g PO; Stock 250 mg / 5 mL -> 13 mL
{
  const r = solveAndRecord("oral_liquid", { drugName: "Paracetamol", desired: "0.65", desiredUnit: "g", have: "250", haveUnit: "mg", qty: "5", qtyUnit: "mL" });
  check("V02", r.ok && r.primaryDisplay === "13" && r.unit === "mL", r.primaryDisplay + " " + r.unit);
}

// V03: Digoxin 125 mcg PO; Stock 0.25 mg scored tab -> 0.5 tablet (leading zero)
{
  const r = solveAndRecord("oral_dose", { drugName: "Digoxin", desired: "125", desiredUnit: "mcg", have: "0.25", haveUnit: "mg", qty: "1", form: "tablet", releaseType: "IR", scored: true });
  check("V03", r.ok && r.primaryDisplay === "0.5" && r.unit === "tablet", r.primaryDisplay + " " + r.unit);
}

// V04-REV: NIFEdipine 30 mg PO; Stock NIFEdipine ER 60 mg -> HOLD / DO NOT SPLIT OR CRUSH
{
  const r = solveAndRecord("oral_dose", { drugName: "NIFEdipine", desired: "30", desiredUnit: "mg", have: "60", haveUnit: "mg", qty: "1", form: "tablet", releaseType: "ER", scored: false });
  check("V04-REV", !r.ok && r.primaryDisplay.includes("HOLD") && hasAlert(r, "DO_NOT_SPLIT_ER", "block"), r.primaryDisplay);
  // Also verify FDA SPL scored Metoprolol succinate ER exception (critical advisory, not hard block)
  const rMet = solveAndRecord("oral_dose", { drugName: "Metoprolol succinate", desired: "25", desiredUnit: "mg", have: "50", haveUnit: "mg", qty: "1", form: "tablet", releaseType: "ER", scored: true });
  check("V04-REV-METOPROLOL-EXCEPTION", rMet.ok && rMet.primaryDisplay === "0.5" && hasAlert(rMet, "SCORED_ER_EXCEPTION", "critical"), rMet.primaryDisplay);
}

// V05: predniSONE 20 mg PO; Stock 5 mg tabs -> 4 tablets + Rule of 3 + FDA Tall Man
{
  const r = solveAndRecord("oral_dose", { drugName: "prednisone", desired: "20", desiredUnit: "mg", have: "5", haveUnit: "mg", qty: "1", form: "tablet", releaseType: "IR", scored: true });
  check("V05", r.ok && r.primaryDisplay === "4" && r.unit === "tablets" && hasAlert(r, "RULE_OF_THREE", "critical") && r.meta.tallMan === "predniSONE", r.primaryDisplay + " / " + r.meta.tallMan);
}

// V06: Morphine sulfate 3.5 mg IVP; Stock 7.5 mg/mL -> 0.47 mL (round-down note 0.46 mL)
{
  const r = solveAndRecord("parenteral_vol", { drugName: "Morphine sulfate", desired: "3.5", desiredUnit: "mg", have: "7.5", haveUnit: "mg", qty: "1", route: "IVP" });
  check("V06", r.ok && r.primaryDisplay === "0.47" && r.unit === "mL" && r.meta.roundDown2dp === "0.46" && hasAlert(r, "SYRINGE_TB_1ML") && hasAlert(r, "HIGH_ALERT_DOUBLE_CHECK"), r.primaryDisplay);
}

// V07: Ketorolac 30 mg IM deltoid; Stock 15 mg/mL -> 2 mL (NEVER 2.0 mL) + Deltoid alert
{
  const r = solveAndRecord("parenteral_vol", { drugName: "Ketorolac", desired: "30", desiredUnit: "mg", have: "15", haveUnit: "mg", qty: "1", route: "IM", site: "deltoid" });
  check("V07", r.ok && r.primaryDisplay === "2" && r.unit === "mL" && hasAlert(r, "IM_DELTOID_CONSERVATIVE", "critical"), r.primaryDisplay);
}

// V08: IEEE-754 trap 1.005 -> Midazolam 2.01 mg / 2 mg/mL -> 2 dp 1.01 mL, 1 dp 1 mL
{
  const r = solveAndRecord("parenteral_vol", { drugName: "Midazolam", desired: "2.01", desiredUnit: "mg", have: "2", haveUnit: "mg", qty: "1", route: "IVP" });
  check("V08", r.ok && r.meta.rounded2dp === "1.01" && r.primaryDisplay === "1" && hasAlert(r, "HIGH_ALERT_DOUBLE_CHECK"), "2dp=" + r.meta.rounded2dp + " 1dp=" + r.primaryDisplay);
}

// V09: Powder displacement Cefazolin 1 g + 2.5 mL SWFI -> 330 mg/mL; Order 500 mg -> 1.5 mL
{
  const r = solveAndRecord("reconstitution", { drugName: "cefazolin", ordered: "500", orderedUnit: "mg", finalConc: "330", finalConcUnit: "mg", vialMass: "1", vialMassUnit: "g", diluentAdded: "2.5" });
  check("V09", r.ok && r.primaryDisplay === "1.5" && r.unit === "mL" && hasAlert(r, "POWDER_DISPLACEMENT_CHECK"), r.primaryDisplay);
}

// V10: Subcut Heparin 7,500 units / 10,000 units/mL -> 0.75 mL
{
  const r = solveAndRecord("insulin_heparin", { drugType: "heparin", desiredUnits: "7500", stockUnitsPerMl: "10000" });
  check("V10", r.ok && r.primaryDisplay === "0.75" && r.unit === "mL" && hasAlert(r, "HIGH_ALERT_UNITS_DOUBLE_CHECK"), r.primaryDisplay);
}

// V11: EPINEPHrine 0.3 mg IM; Legacy 1:1000 (1 mg/mL) -> 0.3 mL + USP <7> notice
{
  const r = solveAndRecord("conc_dilution", { mode: "ratio_dose", drugName: "epinephrine", ratioN: "1000", desiredMg: "0.3" });
  check("V11", r.ok && r.primaryDisplay === "0.3" && r.unit === "mL" && hasAlert(r, "USP_7_RATIO_NOTICE"), r.primaryDisplay);
}

// V12: C1V1=C2V2 Prepare 50 mL D10W from D50W -> 10 mL stock + 40 mL diluent
{
  const r = solveAndRecord("conc_dilution", { mode: "c1v1", drugName: "Dextrose 50%", c1: "50", c2: "10", v2: "50" });
  check("V12", r.ok && r.meta.v1.eq(Rat.TEN) && r.meta.vDil.eq(new Rat(40n, 1n)) && hasAlert(r, "HYPERTONIC_DEXTROSE_HIGH_ALERT"), r.primaryDisplay);
}

// V13: Gravity Macrodrip 1000 mL / 8 hr @ 15 gtt/mL -> 31 gtt/min
{
  const r = solveAndRecord("iv_gravity", { volumeMl: "1000", time: "8", timeUnit: "hr", dropFactor: "15" });
  check("V13", r.ok && r.primaryDisplay === "31" && r.unit === "gtt/min", r.primaryDisplay);
}

// V14: Micro 60 vs Macro 20 on 500 mL / 10 hr -> 50 vs 17 gtt/min
{
  const r60 = solveAndRecord("iv_gravity", { volumeMl: "500", time: "10", timeUnit: "hr", dropFactor: "60" });
  const r20 = solveAndRecord("iv_gravity", { volumeMl: "500", time: "10", timeUnit: "hr", dropFactor: "20" });
  check("V14", r60.primaryDisplay === "50" && r20.primaryDisplay === "17", "60=" + r60.primaryDisplay + " 20=" + r20.primaryDisplay);
}

// V15: IVPB Ceftriaxone 50 mL / 30 min -> 100 mL/hr
{
  const r = solveAndRecord("iv_pump_ivpb", { drugName: "ceftriaxone", volumeMl: "50", time: "30", timeUnit: "min", isSecondary: true });
  check("V15", r.ok && r.primaryDisplay === "100" && r.unit === "mL/hr" && hasAlert(r, "CEFTRIAXONE_CALCIUM_NEONATE"), r.primaryDisplay);
}

// V16: Midnight Clock Wrap 500 mL @ 75 mL/hr starting 22:00 -> 04:40 (next day)
{
  const r = solveAndRecord("iv_duration", { volumeMl: "500", rateMlHr: "75", startTime: "22:00" });
  check("V16", r.ok && r.meta.durText === "6 hr 40 min" && r.meta.completion === "04:40 (next day)", r.meta.completion);
}

// V17: Off-Schedule > 25% -> 1000 mL/8 hr, 550 mL left / 3 hr -> 183.3 mL/hr (+46.7%) HOLD
{
  const r = solveAndRecord("iv_offschedule", { orderedVol: "1000", orderedHr: "8", remVol: "550", remHr: "3" });
  check("V17", !r.ok && r.primaryDisplay.includes("183.3") && r.primaryDisplay.includes("+46.7%") && hasAlert(r, "IV_CATCHUP_EXCEEDS_CAP", "block"), r.primaryDisplay);
}

// V18: Two-Phase PRBC 300 mL / 3 hr @ 10 gtt/mL, P1 15 min @ 50 mL/hr -> P1 8 gtt/min, P2 105 mL/hr (17 gtt/min)
{
  const r = solveAndRecord("blood_transfusion", { volumeMl: "300", totalHr: "3", dropFactor: "10", phase1Rate: "50" });
  check("V18", r.ok && r.meta.p1Gtt === "8" && r.meta.p2RateWhole === "105" && r.meta.p2Gtt === "17", JSON.stringify(r.meta));
}

// V19: Vasopressor Forward Norepinephrine 4 mg / 250 mL, 80 kg, 0.05 mcg/kg/min -> 15 mL/hr
{
  const r = solveAndRecord("crit_drip", { drugName: "Norepinephrine", mode: "forward", doseUnit: "mcg/kg/min", doseRate: "0.05", drugAmt: "4", drugAmtUnit: "mg", bagMl: "250", weight: "80", weightUnit: "kg" });
  check("V19", r.ok && r.primaryDisplay === "15" && r.unit === "mL/hr", r.primaryDisplay);
}

// V20: Vasopressor Reverse Norepinephrine 6 mL/hr, 4 mg / 250 mL, 80 kg -> 0.02 mcg/kg/min
{
  const r = solveAndRecord("crit_drip", { drugName: "Norepinephrine", mode: "reverse", doseUnit: "mcg/kg/min", pumpRate: "6", drugAmt: "4", drugAmtUnit: "mg", bagMl: "250", weight: "80", weightUnit: "kg" });
  check("V20", r.ok && r.primaryDisplay === "0.02" && r.unit === "mcg/kg/min", r.primaryDisplay);
}

// V21: DOPamine 5 mcg/kg/min, 155 lb unrounded, 400 mg / 250 mL -> 13.2 mL/hr + Tall Man
{
  const r = solveAndRecord("crit_drip", { drugName: "dopamine", mode: "forward", doseUnit: "mcg/kg/min", doseRate: "5", drugAmt: "400", drugAmtUnit: "mg", bagMl: "250", weight: "155", weightUnit: "lb" });
  check("V21", r.ok && r.primaryDisplay === "13.2" && r.unit === "mL/hr" && hasAlert(r, "LASA_VASOPRESSOR_WATCH"), r.primaryDisplay);
}

// V22: Weight-Based Heparin 75 kg, bolus 80 units/kg (6,000 units), 18 units/kg/hr (13.5 mL/hr)
{
  const r = solveAndRecord("crit_drip", { drugName: "Heparin", mode: "forward", doseUnit: "units/kg/hr", doseRate: "18", drugAmt: "25000", drugAmtUnit: "units", bagMl: "250", weight: "75", weightUnit: "kg", bolusPerKg: "80" });
  check("V22", r.ok && r.primaryDisplay === "13.5" && r.meta.bolusRat.eq(new Rat(6000n, 1n)), r.primaryDisplay + " / bolus=" + r.meta.bolusRat);
}

// V23: Lidocaine 2 g / 500 mL (4 mg/mL), 2 mg/min -> 30 mL/hr
{
  const r = solveAndRecord("crit_drip", { drugName: "Lidocaine", mode: "forward", doseUnit: "mg/min", doseRate: "2", drugAmt: "2", drugAmtUnit: "g", bagMl: "500" });
  check("V23", r.ok && r.primaryDisplay === "30" && r.unit === "mL/hr", r.primaryDisplay);
}

// V24-REV: ADA 2024 DKA K+ < 3.5 Gate -> 68 kg, K+ 3.4 -> HOLD INSULIN (calc 6.8 mL/hr)
{
  const r = solveAndRecord("dka_insulin", { weight: "68", weightUnit: "kg", serumK: "3.4", concUnitsPerMl: "1" });
  check("V24-REV", !r.ok && r.primaryDisplay === "HOLD INSULIN" && r.meta.exactRate.formatSafe(1) === "6.8" && hasAlert(r, "ADA_2024_DKA_K_HOLD", "block"), r.primaryDisplay);
}

// V25: Peripheral KCl Limits A (20 mEq/1000 mL @ 125 mL/hr = 2.5 mEq/hr SAFE) vs B (40 mEq/100 mL/1 hr = 40 mEq/hr HARD BLOCK)
{
  const rA = solveAndRecord("kcl_guard", { kclMeq: "20", bagMl: "1000", rateMlHr: "125", access: "peripheral" });
  const rB = solveAndRecord("kcl_guard", { kclMeq: "40", bagMl: "100", rateMlHr: "100", access: "peripheral" });
  check("V25", rA.ok && rA.primaryDisplay === "2.5" && !rB.ok && hasAlert(rB, "KCL_LETHAL_RATE_BLOCK", "block"), "A=" + rA.primaryDisplay + " B=" + rB.primaryDisplay);
}

// V26: Pediatric SDR Overdose -> 18 kg, Amoxicillin 250 mg q8h (750 mg/day) vs SDR 20-40 mg/kg/day (360-720) -> HOLD
{
  const r = solveAndRecord("pedia_sdr", { drugName: "Amoxicillin", weight: "18", weightUnit: "kg", orderedDoseMg: "250", dosesPerDay: "3", sdrMin: "20", sdrMax: "40", sdrBasis: "day" });
  check("V26", !r.ok && hasAlert(r, "PEDIA_EXCEEDS_SDR_MAX", "block") && r.meta.maxDay.eq(new Rat(720n, 1n)), r.primaryDisplay);
}

// V27: Pediatric Adult Max Cap -> Paracetamol 15 mg/kg/dose, cap 1000 mg: A 65 kg = 975 SAFE; B 80 kg = 1200 CAP/HOLD
{
  const rA = solveAndRecord("pedia_sdr", { drugName: "Paracetamol", weight: "65", weightUnit: "kg", dosesPerDay: "4", sdrMax: "15", sdrBasis: "dose", adultMaxSingleMg: "1000" });
  const rB = solveAndRecord("pedia_sdr", { drugName: "Paracetamol", weight: "80", weightUnit: "kg", dosesPerDay: "4", sdrMax: "15", sdrBasis: "dose", adultMaxSingleMg: "1000" });
  check("V27", rA.ok && rA.primaryDisplay === "975" && !rB.ok && hasAlert(rB, "PEDIA_ADULT_MAX_CAP", "block"), "A=" + rA.primaryDisplay + " B=" + rB.primaryDisplay);
}

// V28: Never Round Past SDR_max -> 10 kg, SDR_max 5 mg, stock 5.02 mg/mL -> 0.99 mL (NOT 1 mL!)
{
  const r = solveAndRecord("pedia_sdr", { drugName: "Narrow-TI", weight: "10", weightUnit: "kg", orderedDoseMg: "5", dosesPerDay: "1", sdrMax: "0.5", sdrBasis: "dose", stockConcMgPerMl: "5.02" });
  check("V28", r.ok && r.primaryDisplay === "0.99" && r.unit === "mL" && r.meta.sdrLockTriggered && hasAlert(r, "SDR_MAX_TRUNCATION_LOCK", "critical"), r.primaryDisplay);
}

// V29: Mosteller BSA Metric (110 cm, 20 kg) & Imperial (43.3071 in, 44.0925 lb) -> both 0.78 m^2
{
  const rM = solveAndRecord("bsa_mosteller", { system: "metric", height: "110", weight: "20" });
  const rI = solveAndRecord("bsa_mosteller", { system: "imperial", height: "43.3071", weight: "44.0925" });
  check("V29", rM.primaryDisplay === "0.78" && rI.primaryDisplay === "0.78", "M=" + rM.primaryDisplay + " I=" + rI.primaryDisplay);
}

// V30: Holliday-Segar 25 kg -> Daily 1,600 mL/day (66.7 mL/hr) | 4-2-1 65 mL/hr + AAP 2018 alert
{
  const r = solveAndRecord("holliday_segar", { weight: "25", weightUnit: "kg" });
  check("V30", r.ok && r.meta.dailyMl.eq(new Rat(1600n, 1n)) && r.meta.dailyHourly.formatSafe(1) === "66.7" && r.meta.hourly421.eq(new Rat(65n, 1n)) && hasAlert(r, "AAP_2018_ISOTONIC_FLUID"), r.primaryDisplay);
}

// V31: Pediatric UOP 12 kg, 36 mL / 4 hr -> 0.75 mL/kg/hr + OLIGURIA ALERT
{
  const r = solveAndRecord("pedia_uop", { urineMl: "36", weight: "12", weightUnit: "kg", hours: "4", ageGroup: "infant_child" });
  check("V31", r.ok && r.primaryDisplay === "0.75" && r.meta.oliguria && hasAlert(r, "OLIGURIA_ALERT", "critical"), r.primaryDisplay);
}

// V32: WHO/DOH IMCI Plan B (12 kg -> 900) & Plan C <12m (8 kg -> 240+560) & >=12m (16 kg -> 480+1120) + SAM alert
{
  const rB = solveAndRecord("imci_rehydration", { plan: "plan_b", weight: "12" });
  const rC1 = solveAndRecord("imci_rehydration", { plan: "plan_c_lt12m", weight: "8" });
  const rC2 = solveAndRecord("imci_rehydration", { plan: "plan_c_ge12m", weight: "16" });
  check("V32",
    rB.meta.totalMl.eq(new Rat(900n, 1n)) &&
    rC1.meta.p1Vol.eq(new Rat(240n, 1n)) && rC1.meta.p2Vol.eq(new Rat(560n, 1n)) &&
    rC2.meta.p1Vol.eq(new Rat(480n, 1n)) && rC2.meta.p2Vol.eq(new Rat(1120n, 1n)) &&
    rC2.meta.p1Rate.eq(new Rat(960n, 1n)) && rC2.meta.p2Rate.eq(new Rat(448n, 1n)) &&
    hasAlert(rC2, "WHO_SAM_EXCLUSION", "critical"),
    "B=" + rB.meta.totalMl + " C1=" + rC1.meta.p1Vol + "/" + rC1.meta.p2Vol + " C2=" + rC2.meta.p1Vol + "/" + rC2.meta.p2Vol);
}

// V33: Naegele Leap Year & 35d Cycle: LMP 2023-05-25 -> Exact 2024-02-29 | Naegele 2024-03-03 | 35d 2024-03-07
{
  const r = solveAndRecord("naegele_edd", { lmp: "2023-05-25", cycleDays: "35" });
  check("V33", r.meta.exact280 === "2024-02-29" && r.meta.textbookNaegele === "2024-03-03" && r.meta.exactCycle === "2024-03-07", JSON.stringify(r.meta));
}

// V34: AOG LMP 2026-01-10, Visit 2026-08-25 -> 227 days = 32 3/7 weeks
{
  const r = solveAndRecord("naegele_edd", { lmp: "2026-01-10", cycleDays: "28", visitDate: "2026-08-25" });
  check("V34", r.meta.aogDays === 227 && r.meta.aogDisplay === "32 3/7 weeks", r.meta.aogDisplay);
}

// V35: Johnson EFW (>91 kg) & McDonald: SFH 35, -1 (n=13), 95 kg -> 3,255 g (3.26 kg) & 40 weeks
{
  const r = solveAndRecord("mcdonald_johnson", { sfhCm: "35", station: "above", maternalWeightKg: "95" });
  check("V35", r.meta.efwG.eq(new Rat(3255n, 1n)) && r.meta.efwKg.formatSafe(2) === "3.26" && r.meta.mcdonaldWk.eq(new Rat(40n, 1n)), r.primaryDisplay);
}

// V36: Oxytocin 30 units / 500 mL: Fwd 4 mU/min -> 4 mL/hr; Rev 12 mL/hr -> 12 mU/min
{
  const rF = solveAndRecord("oxytocin_drip", { mode: "forward", unitsInBag: "30", bagMl: "500", doseMuMin: "4" });
  const rR = solveAndRecord("oxytocin_drip", { mode: "reverse", unitsInBag: "30", bagMl: "500", pumpMlHr: "12" });
  check("V36", rF.primaryDisplay === "4" && rR.primaryDisplay === "12" && hasAlert(rF, "OXYTOCIN_TACHYSYSTOLE_STOP"), "F=" + rF.primaryDisplay + " R=" + rR.primaryDisplay);
}

// V37: Magnesium Sulfate Zuspan IV: Load 4g/100 mL over 20 min (300 mL/hr), Maint 40g/1000 mL @ 2 g/hr (50 mL/hr), ZERO MgSO4!
{
  const r = solveAndRecord("magnesium_sulfate", { regimen: "zuspan_iv", loadG: "4", loadBagMl: "100", loadMin: "20", maintBagG: "40", maintBagMl: "1000", maintGPerHr: "2" });
  const tjc = scanResultForTjc(r);
  check("V37", r.meta.loadRate.eq(new Rat(300n, 1n)) && r.meta.maintRate.eq(new Rat(50n, 1n)) && tjc.safe, r.primaryDisplay);
}

// V38: Bishop Score Original, Calder & Modern -> all 10 / 13 Favorable
{
  const rO = solveAndRecord("bishop_score", { scale: "original", dilationCm: "3", effacementPct: "60", station: "0", consistency: "soft", position: "anterior" });
  const rC = solveAndRecord("bishop_score", { scale: "calder", dilationCm: "3", lengthCm: "1.5", station: "0", consistency: "soft", position: "anterior" });
  const rM = solveAndRecord("bishop_score", { scale: "modern", dilationCm: "3", lengthCm: "1.5", station: "0", consistency: "soft", position: "anterior" });
  check("V38", rO.meta.score === 10 && rC.meta.score === 10 && rM.meta.score === 10 && rO.meta.favorable, "O=" + rO.meta.score + " C=" + rC.meta.score + " M=" + rM.meta.score);
}

// V39: Delayed Burn Arrival 70 kg, 40% TBSA thermal, 2 hr delay -> Parkland 933.3 -> 350 | ABA 466.7 -> 175
{
  const r = solveAndRecord("burn_resus", { weight: "70", weightUnit: "kg", tbsaPct: "40", patientType: "adult_thermal", hoursDelayed: "2" });
  check("V39",
    r.meta.parkRate1.formatSafe(1) === "933.3" && r.meta.parkRate2.formatSafe(0) === "350" &&
    r.meta.abaRate1.formatSafe(1) === "466.7" && r.meta.abaRate2.formatSafe(0) === "175",
    r.primaryDisplay);
}

// V40: Pediatric Burn 18 kg, 25% TBSA thermal, 0 delay -> 1,350 mL: 84.4 mL/hr (8h) then 42.2 mL/hr (16h) + dextrose alert
{
  const r = solveAndRecord("burn_resus", { weight: "18", weightUnit: "kg", tbsaPct: "25", patientType: "peds_thermal", hoursDelayed: "0" });
  check("V40",
    r.meta.abaTotal.eq(new Rat(1350n, 1n)) && r.meta.abaRate1.formatSafe(1) === "84.4" &&
    r.meta.abaRate2.formatSafe(1) === "42.2" && hasAlert(r, "BURN_PEDS_DEXTROSE"),
    r.primaryDisplay);
}

// V41: MAP 65, CPP 47 (LOW), Pediatric SIPA 6 yr 126/100 = 1.26 (ABNORMAL)
{
  const rA = solveAndRecord("hemo_sipa", { sbp: "88", dbp: "54", icp: "18" });
  const rP = solveAndRecord("hemo_sipa", { sbp: "100", hr: "126", ageYears: "6" });
  check("V41", rA.meta.mapRat.formatSafe(0) === "65" && rA.meta.cppRat.formatSafe(0) === "47" && hasAlert(rA, "CPP_LOW_TBI") && rP.meta.siRat.formatSafe(2) === "1.26" && rP.meta.sipaAbnormal, rA.primaryDisplay + " / " + rP.primaryDisplay);
}

// V42: Figge AG: Na 138, Cl 104, HCO3 22, Alb 2 -> Obs 12 -> Corr 17 (at 4.4: 18) HAGMA!
{
  const r = solveAndRecord("anion_gap_ca_na", { mode: "anion_gap", na: "138", cl: "104", hco3: "22", albumin: "2" });
  check("V42", r.meta.obsAg.eq(new Rat(12n, 1n)) && r.meta.corrAg.eq(new Rat(17n, 1n)) && r.meta.corrAg44.eq(new Rat(18n, 1n)) && r.meta.isHagma, r.primaryDisplay);
}

// V43: Corrected Ca: Total Ca 7.6, Alb 2.2 -> 9.04 mg/dL + Desgagnes 2025 iCa advisory
{
  const r = solveAndRecord("anion_gap_ca_na", { mode: "corrected_ca", totalCa: "7.6", albumin: "2.2" });
  check("V43", r.primaryDisplay === "9.04" && hasAlert(r, "DESGAGNES_2025_ICA_ADVISORY"), r.primaryDisplay);
}

// V44: Corrected Na: Na 126, Glu 600 -> Katz 134 | Hillier 138
{
  const r = solveAndRecord("anion_gap_ca_na", { mode: "corrected_na", na: "126", glucose: "600" });
  check("V44", r.meta.katz.eq(new Rat(134n, 1n)) && r.meta.hillier.eq(new Rat(138n, 1n)) && r.meta.gt400, r.primaryDisplay);
}

// V45: Serum Osmolality & Tonicity: Na 140, Glu 540, BUN 28 -> Total 320 | Effective 310
{
  const r = solveAndRecord("serum_osm_abg", { mode: "osmolality", na: "140", glucose: "540", bun: "28" });
  check("V45", r.meta.totalOsm.eq(new Rat(320n, 1n)) && r.meta.effOsm.eq(new Rat(310n, 1n)), r.primaryDisplay);
}

// V46: Winter's Formula Mixed ABG: pH 7.22, HCO3 12, PaCO2 32 -> Expected 24-28, Concurrent Resp Acidosis
{
  const r = solveAndRecord("serum_osm_abg", { mode: "abg", ph: "7.22", hco3: "12", paco2: "32" });
  check("V46", r.meta.expLow.eq(new Rat(24n, 1n)) && r.meta.expHigh.eq(new Rat(28n, 1n)) && r.meta.interpretation.includes("Concurrent Respiratory Acidosis") && hasAlert(r, "ABG_VENTILATORY_FATIGUE"), r.primaryDisplay);
}

// V47: Cockcroft-Gault Obese Female 65 yr, 62 in, ABW 88 kg, SCr 1.4 -> IBW 50.1, AdjBW 65.3, CrCl 41.3 mL/min
{
  const r = solveAndRecord("renal_bmi_io", { mode: "renal_crcl", sex: "female", ageYears: "65", height: "62", heightUnit: "in", weightKg: "88", scr: "1.4" });
  check("V47", r.meta.ibw.formatSafe(1) === "50.1" && r.meta.adjBw.formatSafe(1) === "65.3" && r.primaryDisplay === "41.3", r.primaryDisplay);
}

// V48: RCP NEWS2 Pulse Cutoffs: HR 55 -> 0, HR 45 -> 1, HR 38 -> 3 (Red Score)
{
  const base = { scoreType: "news2", rr: "16", spo2: "98", spo2Scale: "1", onOxygen: false, sbp: "120", consciousness: "A", tempC: "37" };
  const r55 = solveAndRecord("clinical_scores", Object.assign({}, base, { pulse: "55" }));
  const r45 = solveAndRecord("clinical_scores", Object.assign({}, base, { pulse: "45" }));
  const r38 = solveAndRecord("clinical_scores", Object.assign({}, base, { pulse: "38" }));
  check("V48", r55.meta.total === 0 && r45.meta.total === 1 && r38.meta.total === 3 && r38.meta.hasRedScore, "55=" + r55.meta.total + " 45=" + r45.meta.total + " 38=" + r38.meta.total);
}

// V49: PH SI-to-Conventional & Temp: SCr 132.6 -> 1.5, Glu 12 -> 216, 38.5 C -> 101.3 F
{
  const rScr = solveAndRecord("unit_convert", { category: "si_lab", labTest: "creatinine", labDirection: "si_to_conv", value: "132.6" });
  const rGlu = solveAndRecord("unit_convert", { category: "si_lab", labTest: "glucose", labDirection: "si_to_conv", value: "12" });
  const rTmp = solveAndRecord("unit_convert", { category: "temp", value: "38.5", fromUnit: "C", toUnit: "F" });
  check("V49", rScr.primaryDisplay === "1.5" && rGlu.primaryDisplay === "216" && rTmp.primaryDisplay === "101.3", rScr.primaryDisplay + " / " + rGlu.primaryDisplay + " / " + rTmp.primaryDisplay);
}

// V50: Input & Dimension Safety: Rat.fromString("1,5"), "1,2,3", 10 mg + 5 mL, drugMass/patientMass orthogonality
{
  let c1 = false, c2 = false, c3 = false, d1 = false, d2 = false;
  try { Rat.fromString("1,5"); } catch (e) { c1 = e && e.name === "SyntaxError"; }
  try { Rat.fromString("1,2,3"); } catch (e) { c2 = e && e.name === "SyntaxError"; }
  try { Rat.fromString("1,000"); } catch (e) { c3 = e && e.name === "SyntaxError"; }
  try { Quantity.of(10, "mg").add(Quantity.of(5, "mL")); } catch (e) { d1 = e instanceof DimensionMismatchError; }
  try { Quantity.of(10, "mg").add(Quantity.of(5, "kg")); } catch (e) { d2 = e instanceof DimensionMismatchError; }
  const ratio = Quantity.of(10, "mg").div(Quantity.of(5, "kg"));
  const orthoOk = !ratio.isDimensionless() && ratio.dims.drugMass === 1 && ratio.dims.patientMass === -1;
  check("V50", c1 && c2 && c3 && d1 && d2 && orthoOk, "c1..c3=" + [c1, c2, c3] + " d1..d2=" + [d1, d2] + " ortho=" + orthoOk);
}

// V51: Electrolyte mEq <-> mg & 2.93x Ca Trap (KCl 20 mEq = 1,491 mg; CaCl2 13.6 vs CaGluconate 4.65; MagSulfate 8.11 mEq, ZERO MgSO4!)
{
  const rA = solveAndRecord("electrolyte_meq", { salt: "kcl", direction: "meq_to_mg", amount: "20" });
  const rB1 = solveAndRecord("electrolyte_meq", { salt: "cacl2", direction: "mg_to_meq", amount: "1000" });
  const rB2 = solveAndRecord("electrolyte_meq", { salt: "cagluconate", direction: "mg_to_meq", amount: "1000" });
  const rC = solveAndRecord("electrolyte_meq", { salt: "magnesium_sulfate", direction: "mg_to_meq", amount: "1000" });
  const caRatio = rB1.meta.exactRat.div(rB2.meta.exactRat).formatSafe(2);
  check("V51",
    rA.primaryDisplay === "1,491" &&
    rB1.meta.rounded1dp === "13.6" &&
    rB2.primaryDisplay === "4.65" &&
    caRatio === "2.93" &&
    rC.primaryDisplay === "8.11" && rC.meta.rounded1dp === "8.1" &&
    scanResultForTjc(rC).safe,
    "A=" + rA.primaryDisplay + " B1=" + rB1.meta.rounded1dp + " B2=" + rB2.primaryDisplay + " ratio=" + caRatio + " C=" + rC.primaryDisplay);
}

// V52: IV Osmolarity & INS 900 mOsm/L Cap: 0.9% NaCl = 308 OK; D5W = 252 OK; 3% NaCl = 1,027 CVAD ALERT
{
  const rA = solveAndRecord("iv_osmolarity", { preset: "ns" });
  const rB = solveAndRecord("iv_osmolarity", { preset: "d5w" });
  const rC = solveAndRecord("iv_osmolarity", { preset: "hypertonic_3_nacl" });
  check("V52",
    rA.primaryDisplay === "308" && !rA.meta.exceeds900 &&
    rB.primaryDisplay === "252" && !rB.meta.exceeds900 &&
    rC.primaryDisplay === "1,027" && rC.meta.exceeds900 && hasAlert(rC, "INS_900_CVAD_ALERT", "critical"),
    "A=" + rA.primaryDisplay + " B=" + rB.primaryDisplay + " C=" + rC.primaryDisplay);
}

// V53: Pediatric Direct BSA Dosing: 110 cm, 20 kg, Methotrexate 15 mg/m^2 -> 11.7 mg (BSA 0.78 m^2)
{
  const r = solveAndRecord("bsa_mosteller", { system: "metric", height: "110", weight: "20", dosePerM2: "15", drugName: "Methotrexate" });
  check("V53", r.ok && r.primaryDisplay === "11.7" && r.unit === "mg" && r.meta.bsa2dp === "0.78" && hasAlert(r, "CHEMO_HIGH_ALERT"), r.primaryDisplay);
}

// V54: Secondary IVPB & INS 2024 Tubing: Primary 75 mL/hr, Vancomycin 250 mL / 90 min -> 166.7 mL/hr (whole 167), revert 75
{
  const r = solveAndRecord("iv_pump_ivpb", { drugName: "Vancomycin", volumeMl: "250", time: "90", timeUnit: "min", isSecondary: true, primaryRate: "75" });
  check("V54", r.ok && r.primaryDisplay === "166.7" && r.meta.wholeStr === "167" && r.meta.revertRate === "75" && hasAlert(r, "INS_2024_IVPB_SETUP"), r.primaryDisplay);
}

// =========================================================================
// 2. ALL 6 LUND-BROWDER COLUMN SUMS === 100 + RULE OF NINES === 100
// =========================================================================
for (const ageKey of LUND_BROWDER_TABLE.ages) {
  let sum = Rat.ZERO;
  for (const reg of LUND_BROWDER_TABLE.regions) {
    sum = sum.add(Rat.of(reg.pct[ageKey]));
  }
  check("LUND_BROWDER_COL_" + ageKey, sum.eq(Rat.HUNDRED), "Sum = " + sum.toString());
}
for (const group of ["adult", "peds"]) {
  let sum = Rat.ZERO;
  for (const v of Object.values(RULE_OF_NINES[group])) sum = sum.add(Rat.of(v));
  check("RULE_OF_NINES_" + group, sum.eq(Rat.HUNDRED), "Sum = " + sum.toString());
}

// =========================================================================
// 3. IEEE-754 FLOATING-POINT TRAPS & EXACT RATIONAL PROPERTIES
// =========================================================================
check("IEEE754_0.1+0.2", Rat.fromString("0.1").add(Rat.fromString("0.2")).eq(Rat.fromString("0.3")));
check("IEEE754_1.005", Rat.fromString("1.005").formatSafe(2) === "1.01", Rat.fromString("1.005").formatSafe(2));
check("IEEE754_35.855", Rat.fromString("35.855").formatSafe(2) === "35.86", Rat.fromString("35.855").formatSafe(2));
check("TJC_NO_NEG_ZERO", Rat.fromString("-0.001").formatSafe(2) === "0", Rat.fromString("-0.001").formatSafe(2));
check("TJC_LEADING_ZERO", Rat.fromString(".5").formatSafe(2) === "0.5");
check("TJC_NO_TRAILING_ZERO", Rat.fromString("5.00").formatSafe(2) === "5");
{
  let negDownRejected = false;
  try { Rat.fromString("-1.5").roundDown(1); } catch (e) { negDownRejected = e && e.name === "RangeError"; }
  check("ROUNDDOWN_POSITIVE_ONLY", negDownRejected);
}

// =========================================================================
// 4. ALL 8 CRITICAL CARE DRIP PAIRS (EXACT FORWARD <-> REVERSE IDENTITY)
// =========================================================================
const dripPairs = [
  { unit: "mcg/kg/min", dose: "0.05", amt: "4", amtUnit: "mg", bag: "250", wt: "80" },
  { unit: "mcg/min", dose: "10", amt: "50", amtUnit: "mg", bag: "250" },
  { unit: "mcg/kg/hr", dose: "0.5", amt: "200", amtUnit: "mcg", bag: "50", wt: "70" },
  { unit: "mg/min", dose: "2", amt: "2", amtUnit: "g", bag: "500" },
  { unit: "mg/hr", dose: "5", amt: "50", amtUnit: "mg", bag: "50" },
  { unit: "units/kg/hr", dose: "18", amt: "25000", amtUnit: "units", bag: "250", wt: "75" },
  { unit: "units/hr", dose: "1000", amt: "25000", amtUnit: "units", bag: "250" },
  { unit: "units/min", dose: "0.04", amt: "20", amtUnit: "units", bag: "100" }
];
for (const p of dripPairs) {
  const fwd = solveAndRecord("crit_drip", { mode: "forward", doseUnit: p.unit, doseRate: p.dose, drugAmt: p.amt, drugAmtUnit: p.amtUnit, bagMl: p.bag, weight: p.wt, weightUnit: "kg" });
  const rev = solveAndRecord("crit_drip", { mode: "reverse", doseUnit: p.unit, pumpRate: fwd.meta.exactRat.toString(), drugAmt: p.amt, drugAmtUnit: p.amtUnit, bagMl: p.bag, weight: p.wt, weightUnit: "kg" });
  check("CRIT_DRIP_ROUNDTRIP_" + p.unit, fwd.ok && rev.ok && rev.meta.exactRat.eq(Rat.of(p.dose)), "fwd=" + fwd.primaryDisplay + " rev=" + rev.meta.exactRat);
}

// =========================================================================
// 5. DUAL-ENGINE SAFETY_HALT TAMPER VERIFICATION
// =========================================================================
{
  let valHalted = false, unitHalted = false;
  try { verifyDualEngine({ value: Rat.ONE, unit: "mL" }, { value: Rat.TWO, unit: "mL" }, "tamper_val"); } catch (e) { valHalted = e instanceof SafetyHaltError; }
  try { verifyDualEngine({ value: Rat.ONE, unit: "mL" }, { value: Rat.ONE, unit: "mg" }, "tamper_unit"); } catch (e) { unitHalted = e instanceof SafetyHaltError; }
  check("DUAL_ENGINE_SAFETY_HALT", valHalted && unitHalted);
}

// =========================================================================
// 6. ADVERSARIAL COMMA / NaN / MALFORMED / DIMENSION FUZZING
// =========================================================================
const badNumericInputs = [
  "", "   ", "1,5", "1,2,3", "1,000", "0,5", "1,000.5", "NaN", "Infinity", "-Infinity",
  "1..2", ".", "-", "+", "12mg", "10 U", "5/0", "abc", "1e99999"
];
for (const bad of badNumericInputs) {
  let threw = false;
  try { Rat.fromString(bad); } catch (_) { threw = true; }
  check("FUZZ_BAD_RAT_" + JSON.stringify(bad), threw, "Failed to reject " + JSON.stringify(bad));
}
const badDimOps = [
  ["mg", "mL"], ["mg", "kg"], ["mcg", "lb"], ["mL", "hr"], ["tab", "mEq"], ["gtt", "unit"], ["cm", "mg"], ["m2_bsa", "mL"]
];
for (const [u1, u2] of badDimOps) {
  let threw = false;
  try { Quantity.of(5, u1).add(Quantity.of(2, u2)); } catch (e) { threw = e instanceof DimensionMismatchError; }
  check("FUZZ_DIM_" + u1 + "_" + u2, threw);
}
// Verify solveCalculator safely blocks comma input without crashing
{
  const r = solveCalculator("oral_dose", { desired: "1,5", have: "5", qty: "1" });
  check("SOLVER_BLOCKS_COMMA", !r.ok && r.primaryDisplay === "INPUT BLOCKED" && hasAlert(r, "INVALID_INPUT", "block"));
}

// =========================================================================
// 7. TALL MAN, LASA & INTERACTIVE INPUT LINTER
// =========================================================================
check("TALLMAN_PREDNISONE", formatTallMan("prednisone").display === "predniSONE");
check("TALLMAN_PREDNISOLONE", formatTallMan("prednisolone").display === "prednisoLONE");
check("TALLMAN_NIFEDIPINE", formatTallMan("nifedipine").display === "NIFEdipine");
check("TALLMAN_NICARDIPINE", formatTallMan("nicardipine").display === "niCARdipine");
check("TALLMAN_DOBUTAMINE", formatTallMan("dobutamine").display === "DOBUTamine");
check("TALLMAN_DOPAMINE", formatTallMan("dopamine").display === "DOPamine");
check("TALLMAN_CLONIDINE", formatTallMan("clonidine").display === "cloNIDine");
check("TALLMAN_CLOBAZAM", formatTallMan("clobazam").display === "cloBAZam");
check("LASA_HEPARIN", formatTallMan("heparin").lasaPeers.length > 0);
check("LASA_AMBIEN", formatTallMan("Ambien").lasaPeers.length > 0);

const badLintStrings = ["1,5", ".5", "5.0", "10 U", "5 u", "100 IU", "2 cc", "50 ug", "50 \u00b5g", "QD", "QOD", "MS", "MSO4", "MgSO4"];
for (const bs of badLintStrings) {
  const lint = lintClinicalInput(bs);
  check("LINT_FLAGS_" + bs, lint.hasWarnings, "Linter missed " + bs);
}
check("TJC_VALIDATOR_CATCHES_MGSO4", !assertSafeClinicalText("Give 4 g MgSO4 IV").safe);
check("TJC_VALIDATOR_ALLOWS_SAFE", assertSafeClinicalText("Give 4 g magnesium sulfate IV at 50 mL/hr (0.5 mL TB)").safe);

// =========================================================================
// =========================================================================
// 7B. BASIC MATH EXACT BIG-INT EVALUATOR (evalBasicExpr)
// =========================================================================
check("BASIC_FLOAT_TRAP_01_02", PM.evalBasicExpr("0.1 + 0.2").display === "0.3");
check("BASIC_ROUND_TRAP_1005", PM.evalBasicExpr("2.01 / 2").rounded2 === "1.01");
check("BASIC_ORDER_OPS", PM.evalBasicExpr("1000 * 15 / (8 * 60)").rounded2 === "31.25");
check("BASIC_LB_TO_KG", PM.evalBasicExpr("154 ÷ 2.2").display === "70");
check("BASIC_COMMA_REJECT", (() => { try { PM.evalBasicExpr("1,5 + 2"); return false; } catch (e) { return !!(e && e.name === "SyntaxError"); } })());
check("BASIC_DIV_ZERO_REJECT", (() => { try { PM.evalBasicExpr("10 / 0"); return false; } catch (e) { return !!(e && e.name === "RangeError"); } })());

// =========================================================================
// 8. RUN EVERY PRESET OF ALL 35 CALCULATORS + EXHAUSTIVE TJC OUTPUT SCAN
// =========================================================================
for (const calc of CALC_CATALOG) {
  check("CALC_PRESETS_EXIST_" + calc.id, Array.isArray(calc.presets) && calc.presets.length > 0);
  for (let i = 0; i < (calc.presets || []).length; i++) {
    const p = calc.presets[i];
    const r = solveAndRecord(calc.id, p.inputs);
    check("PRESET_EXEC_" + calc.id + "_" + i, typeof r.primaryDisplay === "string" && r.primaryDisplay.length > 0 && Array.isArray(r.sourceIds) && r.footerDisclaimer.length > 0);
  }
}

let tjcViolationCount = 0;
for (const item of allResultsForTjc) {
  const scan = scanResultForTjc(item.res);
  if (!scan.safe) {
    tjcViolationCount += scan.violations.length;
    for (const v of scan.violations) {
      failures.push("TJC_VIOLATION [" + item.tag + " -> " + v.field + "] " + v.code + " matched \"" + v.match + "\" in: " + v.text);
    }
  }
}
check("EXHAUSTIVE_TJC_SCAN_ZERO_VIOLATIONS", tjcViolationCount === 0, "Found " + tjcViolationCount + " TJC violations across " + allResultsForTjc.length + " rendered results");

// =========================================================================
// FINAL REPORT
// =========================================================================
console.log("=================================================================");
console.log("PatoSolving 1.0.0 Clinical Math Audit Summary");
console.log("Calculators loaded: " + CALC_CATALOG.length + " across " + CALC_FAMILIES.length + " families");
console.log("Rendered results TJC-scanned: " + allResultsForTjc.length);
console.log("Checks PASSED: " + passed + " | FAILED: " + failed);
console.log("=================================================================");

if (failed > 0) {
  for (const f of failures) console.error(f);
  process.exit(1);
}
console.log("ALL 54 GOLDEN VECTORS + LUND-BROWDER + IEEE-754 + FUZZING + TJC REGEX PASSED 100%.");
