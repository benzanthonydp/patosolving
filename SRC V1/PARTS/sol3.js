/* sol3.js: the words of PatoSolving. Names, search words, formula lines and choices of the 35 calculators, and what a HOLD or a note says. No math here: every number comes from PatoMath. */

/* tab > groups > calculators, in the order a student meets them */
const GROUPS = {
  dose: [["give", "Give", ["oral_dose", "oral_liquid", "parenteral_vol", "reconstitution", "insulin_heparin"]],
    ["child", "Children", ["pedia_sdr", "bsa_mosteller"]],
    ["mix", "Mix and change", ["conc_dilution", "electrolyte_meq", "unit_convert"]]],
  iv: [["rate", "Rates", ["iv_gravity", "iv_pump_ivpb", "iv_push_rate", "iv_duration", "iv_offschedule", "blood_transfusion"]],
    ["drip", "Drips", ["crit_drip", "dka_insulin", "kcl_guard", "oxytocin_drip", "magnesium_sulfate"]],
    ["fluid", "Fluids", ["holliday_segar", "burn_resus", "imci_rehydration", "iv_osmolarity"]]],
  /* no medicine and no IV: these live on their own page, so Dose and IV stay what they say */
  check: [["ob", "Pregnancy and newborn", ["naegele_edd", "mcdonald_johnson", "bishop_score", "apgar"]],
    ["score", "Scores and vital signs", ["clinical_scores", "hemo_sipa", "pedia_uop", "renal_bmi_io"]],
    ["lab", "Lab results", ["anion_gap_ca_na", "serum_osm_abg"]]]
};

/* q the question on the list, t the name on its page, n the small line, w search words, ic icon
   eq the formula: a word that is a field becomes a box, [a, b] is a over b, the rest is text
   ch the choices under it, lb the names of boxes, rows: choices as rows with points instead of boxes */
const F = {
  oral_dose: { ic: "pill", q: "How many tablets or capsules?", t: "Tablets or capsules to give", n: "By mouth, one dose", w: "tablet tab tabs capsule cap pill oral po solid d/h desired over have split er half",
    eq: [[["desired", "have"], "×", "qty"]], ch: ["form", "releaseType", "scored"], drug: 1 },
  oral_liquid: { ic: "bottle", q: "How many mL of syrup?", t: "Syrup in mL to give", n: "Syrup, suspension, drops by mouth", w: "oral liquid syrup suspension elixir liquid oral ml spoon teaspoon tsp po",
    eq: [[["desired", "have"], "×", "qty"]], ch: [], drug: 1 },
  parenteral_vol: { ic: "syringe", q: "How many mL to inject?", t: "Injection volume in mL", n: "IM, IV push and under the skin", w: "injection inject im iv ivp subcut sc sq subcutaneous intramuscular ampule vial shot syringe deltoid",
    eq: [[["desired", "have"], "×", "qty"]], ch: ["route", i => i.route === "IM" && "site", i => i.route === "IM" && "patientAgeGroup"], drug: 1 },
  reconstitution: { ic: "vial", q: "How many mL after mixing a powder?", t: "Powder vial after mixing", n: "Reconstitution", w: "powder reconstitute mix diluent vial antibiotic cefazolin displacement",
    eq: [["ordered", "÷", "finalConc"]], more: [["vialMass", "+", "diluentAdded"]], ch: [], drug: 1 },
  conc_dilution: { ic: "beaker", q: "How do I dilute this?", t: "Dilute a stock solution", n: "Percent, ratio and C1V1 = C2V2", w: "dilution dilute dilution percent % ratio 1:1000 epinephrine c1v1 stock concentration dextrose d50 d10",
    eq: i => i.mode === "ratio_dose" ? [["desiredMg", "from 1 :", "ratioN"]] : i.mode === "pct_to_mgml" ? [["pctVal", "× 10"]] : [[[["c2", "×", "v2"], "c1"]]], ch: ["mode"], drug: 1,
    hint: i => i.mode === "c1v1" ? "Use the same unit for both strengths: % or mg/mL" : "" },
  insulin_heparin: { ic: "syringe", q: "How much insulin or heparin?", t: "Insulin or heparin in mL", n: "Units under the skin", w: "insulin and heparin insulin heparin units u100 u-100 u500 sliding subcut anticoagulant diabetes",
    eq: [["desiredUnits", "÷", "stockUnitsPerMl"]], ch: ["drugType"] },
  electrolyte_meq: { ic: "swap", q: "How do I change mEq and mg?", t: "Change mEq and mg", n: "Electrolyte salts", w: "meq milliequivalent electrolyte potassium calcium gluconate chloride sodium bicarbonate magnesium",
    eq: [["amount"]], ch: ["salt", "direction"] },
  unit_convert: { ic: "swap", q: "How do I change the unit?", t: "Change a unit", n: "Weight, volume, temperature, time, lab units", w: "convert converter unit mg mcg g lb lbs kg pounds celsius fahrenheit temperature military time 24 hour lab si mmol umol creatinine glucose tsp cup",
    eq: i => i.category === "si_lab" ? [["value"]] : [["value", "to", "toUnit"]], ch: ["category", i => i.category === "si_lab" && "labTest", i => i.category === "si_lab" && "labDirection"] },
  pedia_sdr: { ic: "baby", q: "Is this dose safe for a child?", t: "Safe dose for a child", n: "Safe dose range by weight", w: "child's safe dose pedia pediatric child kid mg/kg safe dose range sdr weight based infant",
    eq: [["weight", "×", "sdrMin", "to", "sdrMax"], ["orderedDoseMg", "×", "dosesPerDay"]], more: [["adultMaxSingleMg", "stockConcMgPerMl"]], ch: ["sdrBasis"], drug: 1 },
  bsa_mosteller: { ic: "body", q: "What is the body surface area?", t: "Body surface area (BSA)", n: "Mosteller, for doses per m²", w: "bsa body surface area mosteller m2 chemo methotrexate height",
    eq: i => [["√", [["height", "×", "weight"], i.system === "imperial" ? "3131" : "3600"]], ["×", "dosePerM2"]], ch: ["system"], drug: 1 },
  imci_rehydration: { ic: "drop", q: "How much fluid for a child with diarrhea?", t: "Fluid for a dehydrated child", n: "IMCI Plan B and Plan C", w: "dehydration diarrhea dehydration ors oresol imci plan b c rehydration who doh loose stool",
    eq: i => [["weight", i.plan === "plan_b" ? "× 75 mL" : "× 100 mL"]], ch: ["plan"] },
  apgar: { ic: "baby", q: "How is the newborn doing?", t: "Apgar score of a newborn", n: "Color, pulse, response, tone, breathing", w: "apgar newborn baby birth delivery score nrp", rows: ["appearance", "pulse", "grimace", "activity", "respiration"] },
  naegele_edd: { ic: "cal", q: "When is the baby due?", t: "Due date of the baby", n: "Naegele's rule and age of gestation", w: "due date edd edc lmp naegele aog gestation pregnancy weeks pregnant ob",
    eq: [["lmp"], ["cycleDays"], ["visitDate"]], ch: [] },
  mcdonald_johnson: { ic: "belly", q: "How big is the baby in the womb?", t: "Baby's size by fundal height", n: "McDonald's rule and Johnson's rule", w: "fundal height fundal height fundic mcdonald johnson efw fetal weight sfh tape ob",
    eq: [["sfhCm", "maternalWeightKg"]], ch: ["station"] },
  bishop_score: { ic: "belly", q: "Is the cervix ready for labor?", t: "Bishop score before labor", n: "Before inducing labor", w: "bishop cervix induction dilation effacement station labor ob",
    rows: i => ["dilationCm", i.scale === "original" ? "effacementPct" : "lengthCm", "station", "consistency", "position"], ch: ["scale"] },
  clinical_scores: { ic: "list", q: "What is my patient's score?", t: "NEWS2, GCS, Braden, Morse", n: "Early warning, awake, bed sores, falls", w: "patient scores gcs glasgow coma news news2 braden morse fall risk pressure ulcer score early warning consciousness",
    eq: i => i.scoreType === "news2" ? [["rr", "spo2"], ["sbp", "pulse", "tempC"]] : [],
    rows: i => ({ gcs: ["gcsEye", "gcsVerbal", "gcsMotor"], braden: ["sensory", "moisture", "activity", "mobility", "nutrition", "friction"], morse: ["fallHx", "secondaryDx", "ambAid", "ivLock", "gait", "mental"] })[i.scoreType] || [],
    ch: ["scoreType", i => i.scoreType === "news2" && "onOxygen", i => i.scoreType === "news2" && "consciousness", i => i.scoreType === "news2" && "spo2Scale", i => i.scoreType === "gcs" && "gcsPeds"] },
  hemo_sipa: { ic: "heart", q: "Is there enough blood pressure?", t: "MAP and shock index", n: "Mean pressure, brain pressure, shock", w: "blood pressure map mean arterial pressure blood pressure bp shock index sipa cpp icp hemodynamic perfusion",
    eq: [["sbp", "/", "dbp"], ["hr", "icp", "ageYears"]], ch: [] },
  renal_bmi_io: { ic: "kidney", q: "How are the kidneys, weight and fluids?", t: "Kidney, BMI, intake and output", n: "Creatinine clearance, BMI, intake and output", w: "kidney, bmi, io crcl creatinine clearance kidney renal cockcroft bmi body mass index intake output i&o ibw ideal weight",
    eq: i => i.mode === "bmi" ? [[["weightKg", ["height", "²"]]]] : i.mode === "io_iwl" ? [["intakeMl", "−", "outputMl"], ["weightKg", "tempC"]] : [[[["( 140 −", "ageYears", ") ×", "weightKg"], ["72 ×", "scr"]]], ["height"]],
    ch: ["mode", i => i.mode === "renal_crcl" && "sex"] },
  iv_gravity: { ic: "drop", q: "How many drops per minute?", t: "IV drops per minute", n: "Gravity drip, gtt/min", w: "drops per minute drops drop gtt gtts gravity drip rate factor macrodrip microdrip soluset iv",
    eq: [[["volumeMl", "time"], "×", "dropFactor"]], ch: [] },
  iv_pump_ivpb: { ic: "pump", q: "What rate for the pump?", t: "IV pump rate in mL/hr", n: "mL/hr, also for a piggyback", w: "pump rate pump ml/hr rate infusion ivpb piggyback secondary vtbi antibiotic",
    eq: [[["volumeMl", "time"]]], more: [["primaryRate"]], ch: ["isSecondary"], drug: 1 },
  iv_push_rate: { ic: "clock", q: "How fast to push it?", t: "IV push speed", n: "mL for every 15, 30 or 60 seconds", w: "iv push bolus slow seconds minutes ivp furosemide",
    eq: [[["totalVol", "totalMin"]]], ch: ["intervalSec"] },
  iv_duration: { ic: "clock", q: "When will this IV finish?", t: "When the IV will finish", n: "How long an infusion runs", w: "iv end time finish end time how long duration completion consume hours iv",
    eq: [[["volumeMl", "rateMlHr"]], ["startTime"]], ch: [] },
  iv_offschedule: { ic: "alert", q: "The IV is late or early. What now?", t: "New rate for a late IV", n: "Behind or ahead, 25% rule", w: "iv off schedule late behind ahead schedule catch up recalculate off iv 25%",
    eq: [[["remVol", "remHr"], "now"], [["orderedVol", "orderedHr"], "ordered"]], ch: [] },
  blood_transfusion: { ic: "bag", q: "How fast to run blood?", t: "Blood transfusion rate", n: "First 15 minutes, then the rest", w: "blood transfusion prbc packed red cell bt platelet ffp",
    eq: [[["volumeMl", "totalHr"], "×", "dropFactor"], ["first 15 min at", "phase1Rate"]], ch: [] },
  crit_drip: { ic: "pump", q: "What rate for an ICU drip?", t: "ICU drip rate", n: "Norepinephrine, dopamine, heparin and others", w: "icu drip titrate mcg/kg/min norepinephrine levophed dopamine dobutamine heparin lidocaine nitroglycerin vasopressor inotrope critical",
    eq: i => { const kg = (i.doseUnit || "").includes("/kg/"), d = ["drugAmt", "in", "bagMl"]; return i.mode === "reverse" ? [["pumpRate", ...(kg ? ["÷", "weight"] : [])], d] : [["doseRate", ...(kg ? ["×", "weight"] : [])], d]; },
    more: i => i.mode !== "reverse" && (i.doseUnit || "").includes("/kg/") ? [["bolusPerKg"]] : [], ch: ["mode", "doseUnit"], drug: 1 },
  dka_insulin: { ic: "flame", q: "Can I start the insulin drip in DKA?", t: "Insulin drip for DKA", n: "Checks potassium first", w: "dka insulin dka insulin drip ketoacidosis potassium k+ diabetic hyperglycemia",
    eq: [["serumK"], ["weight", "× 0.1 ÷", "concUnitsPerMl"]], more: [["bloodGlucose"]], ch: [] },
  kcl_guard: { ic: "shield", q: "Is this potassium drip safe?", t: "Potassium drip check", n: "KCl per hour and per liter", w: "kcl potassium chloride k drip peripheral central rate safe iv",
    eq: [[["kclMeq", "bagMl"], "×", "rateMlHr"]], ch: ["access"] },
  oxytocin_drip: { ic: "belly", q: "What rate for oxytocin?", t: "Oxytocin drip rate", n: "mU/min and mL/hr", w: "oxytocin pitocin syntocinon labor induction augmentation mu/min ob",
    eq: i => [[i.mode === "reverse" ? "pumpMlHr" : "doseMuMin"], ["unitsInBag", "in", "bagMl"]], ch: ["mode"] },
  magnesium_sulfate: { ic: "belly", q: "How to give magnesium sulfate?", t: "Magnesium sulfate drip", n: "Preeclampsia, loading and maintenance", w: "magnesium sulfate preeclampsia eclampsia zuspan pritchard seizure ob hypertension pregnancy",
    eq: i => i.regimen === "pritchard_who" ? [] : [["loadG", "in", "loadBagMl", "over", "loadMin"], ["maintGPerHr", "from", "maintBagG", "in", "maintBagMl"]], ch: ["regimen"] },
  holliday_segar: { ic: "drop", q: "How much IV fluid for a child in a day?", t: "Daily IV fluid for a child", n: "Holliday-Segar, 100/50/20 and 4-2-1", w: "child's daily fluid maintenance fluid holliday segar 4-2-1 421 pedia child iv daily",
    eq: [["weight"]], ch: [] },
  burn_resus: { ic: "flame", q: "How much fluid for a burn?", t: "IV fluid for a burn", n: "ABA 2024 and Parkland", w: "burn fluids burn parkland tbsa rule of nines lund browder fluid resuscitation lactated",
    eq: i => [[({ adult_thermal: "2", peds_thermal: "3", electrical: "4" })[i.patientType] + " mL ×", "weight", "×", "tbsaPct"], ["hoursDelayed"]], ch: ["patientType"] },
  pedia_uop: { ic: "drop", q: "Is the urine output enough?", t: "Urine output per hour", n: "mL per kg per hour", w: "urine output uop oliguria foley catheter kidney ml/kg/hr aki",
    eq: [["urineMl", "÷", "weight", "÷", "hours"]], ch: ["ageGroup"] },
  iv_osmolarity: { ic: "beaker", q: "Is this fluid safe for a small vein?", t: "IV fluid strength", n: "Osmolarity, 900 mOsm/L limit", w: "fluid strength osmolarity osmolality tonicity hypertonic hypotonic isotonic d5w nss lr plr peripheral central tpn 3%",
    eq: i => i.preset === "custom" ? [[["gPerL", "mw"], "×", "nIons"]] : [], ch: ["preset"] },
  anion_gap_ca_na: { ic: "flask", q: "What do sodium, chloride and calcium say?", t: "Anion gap", n: "Also corrected calcium and sodium", w: "anion gap and corrections anion gap acidosis corrected calcium sodium albumin hagma na cl hco3 bicarbonate",
    eq: i => i.mode === "corrected_ca" ? [["totalCa", "albumin"]] : i.mode === "corrected_na" ? [["na", "glucose"]] : [["na", "− (", "cl", "+", "hco3", ")"], ["albumin"]], ch: ["mode"] },
  serum_osm_abg: { ic: "flask", q: "How do I read this ABG or osmolality?", t: "ABG and osmolality", n: "Is the body compensating?", w: "abg arterial blood gas ph paco2 hco3 winter compensation respiratory metabolic acidosis alkalosis serum osmolality",
    eq: i => i.mode === "abg" ? [["ph", "paco2", "hco3"]] : [["na", "glucose", "bun"]], more: i => i.mode === "abg" ? [] : [["ethanol", "measuredOsm"]], ch: ["mode", i => i.mode === "abg" && "chronic"] }
};
const CALC_IDS = Object.keys(F), TAB_OF = {}, GRP_OF = {};
for (const t in GROUPS) for (const g of GROUPS[t]) for (const id of g[2]) { TAB_OF[id] = t; GRP_OF[id] = g; }

/* names of the boxes and choices */
const LB = {
  desired: "Ordered", have: "In stock", qty: "Per", drugName: "Medicine name", form: "Form", releaseType: "Type", scored: "Score line", route: "Route", site: "Muscle", patientAgeGroup: "Age",
  totalVol: "Total volume", totalMin: "Push over", intervalSec: "Every", ordered: "Ordered", finalConc: "On the label", vialMass: "Whole vial", diluentAdded: "Diluent added", mode: "Find", c1: "Stock strength", c2: "Wanted strength", v2: "Final volume", ratioN: "Ratio", desiredMg: "Ordered", pctVal: "Percent",
  drugType: "Medicine", desiredUnits: "Ordered", stockUnitsPerMl: "In stock", salt: "Salt", direction: "Change", amount: "Amount", volumeMl: "Volume", time: "Time", dropFactor: "Drop factor", isSecondary: "Piggyback", primaryRate: "Main line rate", rateMlHr: "Rate", startTime: "Started at",
  orderedVol: "Whole bag", orderedHr: "Ordered time", remVol: "Volume left", remHr: "Time left", totalHr: "Time", phase1Rate: "Slow rate", preset: "Fluid", gPerL: "Solute", mw: "Molecular weight", nIons: "Particles",
  weight: "Weight", orderedDoseMg: "Ordered, one dose", dosesPerDay: "Doses a day", sdrMin: "Safe from", sdrMax: "Safe up to", sdrBasis: "Safe range is per", adultMaxSingleMg: "Adult maximum", stockConcMgPerMl: "In stock",
  doseUnit: "Dose unit", doseRate: "Ordered dose", pumpRate: "Pump now", drugAmt: "Medicine in bag", bagMl: "Bag", bolusPerKg: "Bolus first", serumK: "Potassium", bloodGlucose: "Glucose", concUnitsPerMl: "Bag strength", kclMeq: "KCl in bag", access: "IV line",
  system: "Measured in", height: "Height", dosePerM2: "Dose", urineMl: "Urine", hours: "Hours", ageGroup: "Patient", plan: "Plan", lmp: "First day of last period", cycleDays: "Cycle", visitDate: "Visit day", sfhCm: "Fundal height", station: "Station", maternalWeightKg: "Mother's weight",
  scale: "Scale", dilationCm: "Dilation", effacementPct: "Effacement", lengthCm: "Cervix length", consistency: "Firmness", position: "Position", doseMuMin: "Ordered dose", pumpMlHr: "Pump now", unitsInBag: "Oxytocin", regimen: "Way", loadG: "Loading", loadBagMl: "Bag", loadMin: "Over", maintBagG: "Bag has", maintBagMl: "Bag", maintGPerHr: "Then each hour",
  tbsaPct: "Burned skin", patientType: "Burn", hoursDelayed: "Hours since the burn", sbp: "Systolic", dbp: "Diastolic", icp: "Skull pressure (ICP)", hr: "Heart rate", ageYears: "Age", na: "Sodium", cl: "Chloride", hco3: "Bicarbonate", albumin: "Albumin", totalCa: "Calcium", glucose: "Glucose", bun: "BUN", ethanol: "Ethanol", measuredOsm: "Measured", ph: "pH", paco2: "PaCO₂", chronic: "How long",
  sex: "Sex", weightKg: "Weight", scr: "Creatinine", intakeMl: "Intake", outputMl: "Output", tempC: "Temperature", scoreType: "Score", rr: "Breaths", spo2: "Oxygen", onOxygen: "Air", spo2Scale: "Oxygen target", consciousness: "Awake", gcsPeds: "Patient", pulse: "Pulse",
  category: "What", value: "Value", toUnit: "To", labTest: "Test", labDirection: "Change",
  appearance: "Color", grimace: "Response", activity: "Muscle tone", respiration: "Breathing", gcsEye: "Eyes open", gcsVerbal: "Talks", gcsMotor: "Moves", sensory: "Feels pressure", moisture: "Skin moisture", mobility: "Changes position", nutrition: "Eats", friction: "Slides in bed", fallHx: "Fell in the last 3 months", secondaryDx: "More than one diagnosis", ambAid: "Walking aid", ivLock: "Has an IV", gait: "Walking", mental: "Knows own limits"
};
/* a box name that is different in one calculator */
const LB2 = { "pedia_uop.weight": "Weight", "clinical_scores.activity": "Activity", "insulin_heparin.stockUnitsPerMl": "In stock", "crit_drip.weight": "Weight", "serum_osm_abg.mode": "Read", "clinical_scores.pulse": "Pulse", "anion_gap_ca_na.albumin": "Albumin" };
/* unit beside a box: @x is a unit the student picks, a function looks at the inputs */
const UN = {
  desired: "@desiredUnit", have: "@haveUnit", ordered: "@orderedUnit", finalConc: "@finalConcUnit", vialMass: "@vialMassUnit", weight: (i, id) => id === "bsa_mosteller" ? (i.system === "imperial" ? "lb" : "kg") : "@weightUnit", time: "@timeUnit", drugAmt: "@drugAmtUnit", totalVol: "mL", totalMin: "min", diluentAdded: "mL", v2: "mL", ratioN: "", desiredMg: "mg", pctVal: "%", desiredUnits: "units", stockUnitsPerMl: "units/mL",
  volumeMl: "mL", dropFactor: "gtt/mL", primaryRate: "mL/hr", rateMlHr: "mL/hr", orderedVol: "mL", orderedHr: "hr", remVol: "mL", remHr: "hr", totalHr: "hr", phase1Rate: "mL/hr", gPerL: "g/L", mw: "g/mol", orderedDoseMg: "mg", dosesPerDay: "a day", adultMaxSingleMg: "mg", stockConcMgPerMl: "mg/mL",
  pumpRate: "mL/hr", bagMl: "mL", serumK: "mmol/L", bloodGlucose: "mg/dL", concUnitsPerMl: "units/mL", kclMeq: "mEq", dosePerM2: "mg/m²", urineMl: "mL", hours: "hr", cycleDays: "days", sfhCm: "cm", maternalWeightKg: "kg", doseMuMin: "mU/min", pumpMlHr: "mL/hr", unitsInBag: "units", loadG: "g", loadBagMl: "mL", loadMin: "min", maintBagG: "g", maintBagMl: "mL", maintGPerHr: "g/hr",
  tbsaPct: "%", hoursDelayed: "hr", sbp: "mmHg", dbp: "mmHg", icp: "mmHg", hr: "/min", ageYears: "years", na: "mEq/L", cl: "mEq/L", hco3: "mEq/L", albumin: "g/dL", totalCa: "mg/dL", glucose: "mg/dL", bun: "mg/dL", ethanol: "mg/dL", measuredOsm: "mOsm/kg", paco2: "mmHg", weightKg: "kg", scr: "mg/dL", intakeMl: "mL", outputMl: "mL", tempC: "°C", rr: "/min", spo2: "%", pulse: "/min",
  qty: (i, id) => id === "oral_dose" ? i.form || "tablet" : id === "oral_liquid" ? "@qtyUnit" : "mL", sdrMin: i => "mg/kg/" + (i.sdrBasis || "day"), sdrMax: i => "mg/kg/" + (i.sdrBasis || "day"), amount: i => i.direction === "mg_to_meq" ? "mg" : "mEq", doseRate: i => i.doseUnit, bolusPerKg: i => (i.doseUnit || "").startsWith("units") ? "units/kg" : "mg/kg",
  height: (i, id) => id === "bsa_mosteller" ? i.system === "imperial" ? "in" : "cm" : "@heightUnit", value: i => i.category === "si_lab" ? (l => i.labDirection === "si_to_conv" ? l[2] : l[1])(SI_LAB[i.labTest] || SI_LAB.creatinine) : i.category === "military_time" ? "" : "@fromUnit"
};
const SI_LAB = { creatinine: ["Creatinine", "mg/dL", "umol/L"], glucose: ["Glucose", "mg/dL", "mmol/L"], bun: ["BUN", "mg/dL", "mmol/L"], calcium: ["Calcium", "mg/dL", "mmol/L"], bilirubin: ["Bilirubin", "mg/dL", "umol/L"], albumin: ["Albumin", "g/dL", "g/L"], hemoglobin: ["Hemoglobin", "g/dL", "g/L"] };
const CONV_UNITS = { mass: ["mcg", "mg", "g", "kg"], volume: ["mL", "L", "tsp", "tbsp", "oz", "cup"], weight: ["kg", "lb", "g"], length: ["cm", "in", "m"], temp: ["C", "F"], concentration: ["%", "mg/mL", "1:N"] };
/* words for the values of a choice; what is missing shows as it is */
const OP = {
  form: { tablet: "Tablet", capsule: "Capsule" }, releaseType: { IR: "Regular", ER: "ER, extended release", XR: "XR, extended release", SR: "SR, slow release", CR: "CR, controlled release", EC: "EC, enteric coated", SL: "SL, under the tongue" }, scored: { true: "Yes", false: "No" },
  route: { IVP: "IV push", IM: "IM, in a muscle", SUBCUT: "Subcut, under the skin" }, site: { ventrogluteal: "Hip (ventrogluteal)", vastus_lateralis: "Thigh (vastus lateralis)", deltoid: "Arm (deltoid)" }, patientAgeGroup: { adult: "Adult", child: "Child", infant: "Infant" },
  intervalSec: { 15: "15 seconds", 30: "30 seconds", 60: "1 minute" }, drugType: { heparin: "Heparin", insulin_u100: "Insulin U-100", insulin_u500: "Insulin U-500" }, direction: { meq_to_mg: "mEq to mg", mg_to_meq: "mg to mEq" },
  salt: { kcl: "Potassium chloride", cacl2: "Calcium chloride", cagluconate: "Calcium gluconate", magnesium_sulfate: "Magnesium sulfate", nacl: "Sodium chloride", nahco3: "Sodium bicarbonate" },
  isSecondary: { true: "Yes", false: "No" }, preset: { ns: "0.9% sodium chloride", d5w: "D5W", lr: "Lactated Ringer's", half_ns: "0.45% sodium chloride", d5lr: "D5LR", d5ns: "D5NSS", hypertonic_3_nacl: "3% sodium chloride", custom: "Another fluid" }, sdrBasis: { day: "Day", dose: "Dose" },
  access: { peripheral: "Small vein (peripheral)", central: "Central line" }, system: { metric: "cm and kg", imperial: "inches and lb" }, ageGroup: { infant_child: "Infant or child", adolescent_adult: "Teen or adult" }, plan: { plan_b: "Plan B, some dehydration", plan_c_lt12m: "Plan C, under 12 months", plan_c_ge12m: "Plan C, 12 months and up" },
  station: { above: "Above the spines", at: "At the spines", below: "Below the spines" }, scale: { original: "Original, effacement %", calder: "Calder, cervix in cm", modern: "Modern, cervix in cm" }, regimen: { zuspan_iv: "All by IV (Zuspan)", pritchard_who: "IV and IM (Pritchard)" }, patientType: { adult_thermal: "Adult, fire or hot water", peds_thermal: "Child, fire or hot water", electrical: "Electrical" },
  chronic: { false: "New (acute)", true: "Long-term (chronic)" }, sex: { female: "Female", male: "Male" }, scoreType: { news2: "NEWS2, early warning", gcs: "GCS, coma scale", braden: "Braden, pressure injury", morse: "Morse, falls" }, onOxygen: { false: "Room air", true: "On oxygen" }, spo2Scale: { 1: "Normal", 2: "COPD, 88 to 92%" }, consciousness: { A: "Alert", C: "New confusion", V: "Answers voice", P: "Answers pain", U: "Does not answer" }, gcsPeds: { false: "2 years and up", true: "Under 2 years" },
  category: { si_lab: "Lab result", mass: "Medicine weight", volume: "Volume", weight: "Body weight", length: "Length", temp: "Temperature", concentration: "Strength", military_time: "24-hour time" }, labDirection: { si_to_conv: "From SI units", conv_to_si: "To SI units" }, labTest: Object.fromEntries(Object.entries(SI_LAB).map(([k, v]) => [k, v[0]])),
  "crit_drip.mode": { forward: "The pump rate", reverse: "The dose running now" }, "oxytocin_drip.mode": { forward: "The pump rate", reverse: "The dose running now" }, "conc_dilution.mode": { c1v1: "How to dilute a stock", ratio_dose: "mL from a ratio (1:1000)", pct_to_mgml: "mg/mL from a percent" }, "anion_gap_ca_na.mode": { anion_gap: "Anion gap", corrected_ca: "Corrected calcium", corrected_na: "Corrected sodium" }, "serum_osm_abg.mode": { osmolality: "Osmolality", abg: "ABG" }, "renal_bmi_io.mode": { renal_crcl: "Creatinine clearance", bmi: "BMI", io_iwl: "Intake and output" }
};
/* choices as rows: value, points, words. Only the words are new */
const RW = {
  appearance: [["0", 0, "Blue or pale all over"], ["1", 1, "Pink body, blue hands and feet"], ["2", 2, "Pink all over"]], pulse: [["0", 0, "No heartbeat"], ["1", 1, "Below 100"], ["2", 2, "100 or more"]], grimace: [["0", 0, "No response"], ["1", 1, "Makes a face"], ["2", 2, "Cries or pulls away"]], "apgar.activity": [["0", 0, "Limp"], ["1", 1, "Some bending"], ["2", 2, "Moves well"]], respiration: [["0", 0, "Not breathing"], ["1", 1, "Slow or weak"], ["2", 2, "Good cry"]],
  dilationCm: [["0", 0, "Closed"], ["2", 1, "1 to 2 cm"], ["3", 2, "3 to 4 cm"], ["5", 3, "5 cm or more"]], effacementPct: [["20", 0, "0 to 30%"], ["40", 1, "40 to 50%"], ["60", 2, "60 to 70%"], ["80", 3, "80% or more"]],
  "calder.lengthCm": [["4.5", 0, "Over 4 cm"], ["3", 1, "2 to 4 cm"], ["1.5", 2, "1 to 2 cm"], ["0.5", 3, "Below 1 cm"]], "modern.lengthCm": [["3", 0, "Over 2.5 cm"], ["2", 1, "1.6 to 2.5 cm"], ["1.5", 2, "0.6 to 1.5 cm"], ["0.5", 3, "0.5 cm or less"]],
  "bishop_score.station": [["-3", 0, "−3"], ["-2", 1, "−2"], ["-1", 2, "−1"], ["0", 2, "0"], ["+1", 3, "+1"], ["+2", 3, "+2"]], consistency: [["firm", 0, "Firm"], ["medium", 1, "Medium"], ["soft", 2, "Soft"]], position: [["posterior", 0, "Back"], ["mid", 1, "Middle"], ["anterior", 2, "Front"]],
  gcsEye: [["4", 4, "By themselves"], ["3", 3, "To voice"], ["2", 2, "To pressure"], ["1", 1, "Not at all"]], gcsVerbal: [["5", 5, "Oriented"], ["4", 4, "Confused"], ["3", 3, "Words only"], ["2", 2, "Sounds only"], ["1", 1, "Nothing"]], gcsMotor: [["6", 6, "Obeys"], ["5", 5, "Moves to the pain"], ["4", 4, "Pulls away"], ["3", 3, "Arms bend"], ["2", 2, "Arms stretch"], ["1", 1, "Nothing"]],
  "peds.gcsVerbal": [["5", 5, "Coos or babbles"], ["4", 4, "Cries but calms down"], ["3", 3, "Cries to pain"], ["2", 2, "Moans to pain"], ["1", 1, "Nothing"]], "peds.gcsMotor": [["6", 6, "Moves on their own"], ["5", 5, "Pulls away from touch"], ["4", 4, "Pulls away from pain"], ["3", 3, "Arms bend"], ["2", 2, "Arms stretch"], ["1", 1, "Nothing"]],
  sensory: [["1", 1, "Not at all"], ["2", 2, "Very little"], ["3", 3, "A little less"], ["4", 4, "Normal"]], moisture: [["1", 1, "Always wet"], ["2", 2, "Often wet"], ["3", 3, "Sometimes wet"], ["4", 4, "Rarely wet"]], "clinical_scores.activity": [["1", 1, "In bed"], ["2", 2, "In a chair"], ["3", 3, "Walks sometimes"], ["4", 4, "Walks often"]], mobility: [["1", 1, "Cannot"], ["2", 2, "Very little"], ["3", 3, "A little less"], ["4", 4, "Freely"]], nutrition: [["1", 1, "Very poor"], ["2", 2, "Probably not enough"], ["3", 3, "Enough"], ["4", 4, "Excellent"]], friction: [["1", 1, "A problem"], ["2", 2, "May be a problem"], ["3", 3, "No problem"]],
  fallHx: [["0", 0, "No"], ["25", 25, "Yes"]], secondaryDx: [["0", 0, "No"], ["15", 15, "Yes"]], ambAid: [["0", 0, "None, or a nurse helps"], ["15", 15, "Cane, crutches or walker"], ["30", 30, "Holds on to furniture"]], ivLock: [["0", 0, "No"], ["20", 20, "Yes"]], gait: [["0", 0, "Normal, or in bed"], ["10", 10, "Weak"], ["20", 20, "Impaired"]], mental: [["0", 0, "Yes"], ["15", 15, "Forgets them"]]
};
const rowsOf = (id, k, i) => RW[id + "." + k] || (k === "lengthCm" && RW[(i.scale === "calder" ? "calder." : "modern.") + k]) || (i.gcsPeds === "true" && RW["peds." + k]) || RW[k];
/* boxes that may stay empty */
const MAY = new Set(["vialMass", "diluentAdded", "primaryRate", "startTime", "orderedDoseMg", "adultMaxSingleMg", "stockConcMgPerMl", "bolusPerKg", "bloodGlucose", "dosePerM2", "visitDate", "maternalWeightKg", "icp", "hr", "ageYears@hemo_sipa", "ethanol", "measuredOsm", "weightKg@io", "albumin@gap", "tempC@io"]);
const maySkip = (id, k, i) => MAY.has(k) || (id === "hemo_sipa" && (k === "ageYears" || (k === "dbp" && !!i.hr))) || (id === "renal_bmi_io" && i.mode === "io_iwl" && (k === "weightKg" || k === "tempC")) || (id === "anion_gap_ca_na" && i.mode === "anion_gap" && k === "albumin") || (id === "conc_dilution" && k === "desiredMg");
/* a number that is already there when the page opens, because the rule itself says it. Every other box starts empty */
const KEEP = { oral_dose: ["qty"], naegele_edd: ["cycleDays"], dka_insulin: ["concUnitsPerMl"], burn_resus: ["hoursDelayed"], blood_transfusion: ["phase1Rate"], insulin_heparin: ["stockUnitsPerMl"], magnesium_sulfate: ["loadG", "loadMin", "maintGPerHr"], iv_osmolarity: ["nIons"], renal_bmi_io: ["tempC"] };

/* HOLD: what to stop, why, and what to do next. Never the number. */
const HOLDS = {
  NO_SPLIT_CAPSULE: ["Do not open or cut a capsule", "This order needs a part of a capsule. A part of a capsule cannot be measured.", "Ask the prescriber or pharmacist for another strength or a liquid."],
  DO_NOT_SPLIT_ER: ["Do not cut or crush this tablet", "It lets the medicine out slowly, or has a coating. Cut or crushed, the whole dose can come out at once, or it may not work.", "Hold the dose. Ask the prescriber or pharmacist for a whole tablet in a lower strength, or a regular one."],
  IM_INFANT_LIMIT: ["Too much for an infant's muscle", "An infant's thigh takes 1 mL at most.", "Hold. Check the dose again, then ask the prescriber about two sites or another way."],
  IM_CHILD_LIMIT: ["Too much for a child's muscle", "One site in a child takes 2 mL at most.", "Hold. Check the dose again, then ask the prescriber."],
  IM_DELTOID_HARD_CAP: ["Too much for the arm", "The deltoid takes 2 mL at most.", "Use the hip or the thigh, up to 3 mL, or split the dose if the order allows it."],
  IM_ADULT_MAX: ["Too much for one injection", "One muscle in an adult takes 3 mL at most.", "Use two sites, or ask the prescriber about another way to give it."],
  IV_CATCHUP_EXCEEDS_CAP: ["Do not speed up this IV", "The new rate would be more than {cap}% faster than the order. The patient could get too much fluid.", "Keep the ordered rate. Tell the prescriber and ask for a new order."],
  BLOOD_4HR_CAP: ["Do not run blood longer than 4 hours", "Bacteria can grow in blood that stays at room temperature.", "Finish within 4 hours, or ask the blood bank for smaller split units."],
  PEDIA_EXCEEDS_SDR_MAX: ["Do not give this dose", "The ordered dose is higher than the safe range for this child's weight.", "Hold the medicine. Check the order with the prescriber and the pharmacist."],
  PEDIA_ADULT_MAX_CAP: ["Do not go above the adult maximum", "By weight, this child would get more than an adult may get in one dose.", "Hold. The adult maximum is the limit. Confirm the dose with the prescriber."],
  ADA_2024_DKA_K_HOLD: ["Do not start insulin yet", "Potassium is below 3.5. Insulin pushes potassium into the cells, and it can drop so low that the heart stops.", "Tell the prescriber now. Potassium by IV comes first (ADA 2024: 10 mmol an hour, check urine output). Insulin waits until potassium is above 3.5."],
  KCL_LETHAL_RATE_BLOCK: ["Stop. This potassium rate can kill", "It is faster than 20 mEq an hour. Potassium this fast can stop the heart. Never give KCl as an IV push.", "Do not start it. Check the order with the prescriber and the pharmacist."],
  KCL_PERIPH_RATE_BLOCK: ["Too fast for a small vein", "In a small vein, potassium may not run faster than 10 mEq an hour.", "Do not start it. Faster, up to 20 mEq an hour, needs a central line and a heart monitor the whole time. Ask the prescriber."],
  KCL_PERIPH_CONC_BLOCK: ["Too strong for a small vein", "In a small vein, a potassium drip may not be stronger than 40 mEq in one liter.", "Do not start it. Ask for a weaker mix or a central line."],
  SAFETY_HALT: ["Do not use this answer", "The two ways of solving did not agree, so the app cannot promise the answer is right.", "Solve it by hand with your Clinical Instructor or the pharmacist."]
};
/* not a danger for the patient: something typed is missing or cannot be right */
const TYPED = { COMMA_INPUT: "Use a period, not a comma. 1,5 can be read as 15.", DIMENSION_MISMATCH: "These units do not go together. Check the unit of each box.", INVALID_INPUT: "One of these numbers cannot be right. Check each box." };
/* quiet notes under an answer */
const NOTES_ = {
  LASA_WATCH: "This name looks like another medicine. Read the label twice.", LASA_VASOPRESSOR_WATCH: "This name looks like another medicine. Read the bag label twice.", SCORED_ER_EXCEPTION: "This ER tablet may be split on its score line only. Never crush or chew it.", UNSCORED_TAB_SPLIT: "Split a tablet only if it has a score line. If not, ask the pharmacist.", NON_HALF_TABLET: "This part of a tablet cannot be cut exactly. Ask for another strength or a liquid.", RULE_OF_THREE: "More than 3 at once is unusual. Check the order and the units again.",
  SYRINGE_TB_1ML: "Use a 1 mL (tuberculin) syringe.", SYRINGE_3ML: "Use a 3 mL syringe.", SYRINGE_5_10ML: "Use a 5 mL or 10 mL syringe.", IM_DELTOID_CONSERVATIVE: "More than 1 mL in the arm. The hip or thigh is better.", SUBCUT_VOLUME_HIGH: "More than 1.5 mL under the skin is unusual. Check the dose.", HIGH_ALERT_DOUBLE_CHECK: "High-alert medicine. A second nurse checks it with you.", METRIC_ORAL_SYRINGE: "Measure in mL with an oral syringe or a dosing cup, never a kitchen spoon.", LARGE_ORAL_LIQUID: "More than 30 mL is a lot. Check the strength and the units again.", IVP_FLUSH_PACE: "Flush at the same slow speed. The flush pushes in the last of the medicine.",
  POWDER_DISPLACEMENT_CHECK: "The powder adds volume. Use the strength on the label, not the diluent you added.", HYPERTONIC_DEXTROSE_HIGH_ALERT: "Strong dextrose is high-alert. A second nurse checks it with you.", USP_7_RATIO_NOTICE: "New labels say mg/mL, not a ratio. Read the mg/mL on the ampule.", HIGH_ALERT_UNITS_DOUBLE_CHECK: "High-alert medicine. A second nurse checks it with you. Write units in full, never U.", INSULIN_U500_SYRINGE: "Only a U-500 syringe or pen. In a U-100 syringe it is 5 times too much.", CALCIUM_SALT_3X_TRAP: "Calcium chloride has about 3 times the calcium of calcium gluconate. Check which one is ordered.", ELECTROLYTE_HIGH_ALERT: "High-alert electrolyte. A second nurse checks salt, dose, dilution and rate.",
  MICRODRIP_IDENTITY: "With 60 gtt/mL tubing, drops per minute are the same as mL per hour. Check the package.", INS_2024_IVPB_SETUP: "Hang the piggyback higher than the main bag.", CEFTRIAXONE_CALCIUM_NEONATE: "Never with calcium fluids (LR, TPN) in a baby 28 days old or younger.", VANCOMYCIN_INFUSION_TIME: "Vancomycin must run slowly. Check the shortest time allowed.", NEVER_CATCHUP_VULNERABLE: "Never speed up fluids in children, older adults, heart or kidney disease without an order.", BLOOD_ADMIN_STANDARDS: "Two nurses check the patient and the blood. Stay for the first 15 minutes. Only 0.9% sodium chloride in the line. Done within 4 hours.",
  INS_900_CVAD_ALERT: "Stronger than 900 mOsm/L. Use a central line when possible.", PEDIA_BELOW_SDR_MIN: "This dose is below the safe range and may not work. Ask the prescriber.", SDR_MAX_TRUNCATION_LOCK: "Rounded down, because rounding up would go over the safe maximum.", ICU_DRIP_HIGH_ALERT: "High-alert drip. A second nurse checks the bag, the units and the pump.", DKA_INSULIN_MONITOR: "Check glucose every hour and potassium every 2 to 4 hours. Below 250 mg/dL, dextrose is added and insulin goes down.", KCL_LARGE_VEIN_RIDER: "Large vein only. Watch the site for pain and redness.", KCL_CENTRAL_ECG: "Needs a heart monitor the whole time.", KCL_NEVER_IVP: "Never as an IV push. Always on a pump. Check urine output first.",
  MOSTELLER_IMPERIAL_NOTE: "cm and kg are better when you have them.", CHEMO_HIGH_ALERT: "High-alert medicine. Check the body surface, the dose and daily or weekly with a second nurse.", AAP_2018_ISOTONIC_FLUID: "In hospital, children 28 days to 18 years get isotonic fluid, such as D5 0.9% sodium chloride.", OLIGURIA_ALERT: "This is too little urine. Check the catheter and the patient, and tell the doctor.", WHO_SAM_EXCLUSION: "Check for severe malnutrition first. Those children need a different, slower plan.", ACOG_CO700_CRL: "An early ultrasound is better than a calendar date.", JOHNSON_91KG_ADJUST: "The mother is above 91 kg, so the app took 1 cm off the fundal height.", ACOG_CPG9_BISHOP: "8 or more is ready. 6 or less may need ripening first.",
  OXYTOCIN_TACHYSYSTOLE_STOP: "Stop it if there are more than 5 contractions in 10 minutes, or the baby's heart rate is not normal.", MAGNESIUM_TOXICITY_CHECKLIST: "Before each dose check knee reflex, breathing and urine. Keep calcium gluconate at the bedside.", BURN_TITRATE_UOP: "This is only the start. Change the rate every hour by the urine output. Do not count red skin without blisters.", BURN_PEDS_DEXTROSE: "Children below 30 kg also need fluid with dextrose.", MAP_BELOW_65: "Below 65. Organs may not get enough blood. Tell the doctor.", CPP_LOW_TBI: "Below 60. The brain may not get enough blood. Tell the team now.", ELEVATED_SI_SIPA: "Higher than normal for this age. Think of hidden bleeding or shock. Tell the team now.",
  HIGH_ANION_GAP: "High. Look for a cause: lactate, ketones, kidney failure or poison.", DESGAGNES_2025_ICA_ADVISORY: "Albumin is below 3, so this correction is often wrong. Ask for ionized calcium.", CORRECTED_CA_ICA_NOTE: "Ionized calcium is the better test.", HILLIER_GT400_NOTICE: "Glucose is above 400, so both ways of correcting are shown.", ELEVATED_OSM_GAP: "The gap is high. Think of methanol or antifreeze poisoning.", PURSSELL_ETHANOL: "Alcohol is counted in this result.", ABG_VENTILATORY_FATIGUE: "The lungs are not keeping up. The patient may be getting tired. Tell the team now.",
  DEVINE_SHORT_STATURE: "In adults under 5 feet, the ideal weight can come out too low.", CKD_EPI_2021_KDIGO_2024: "Use the kidney number that the medicine's label asks for.", NEWS2_HIGH: "7 or more is an emergency. Call the emergency team now.", NEWS2_MEDIUM: "5 or 6 is urgent. Check at least every hour and call the doctor.", NEWS2_RED_SCORE: "One sign alone scores 3. Call the doctor now and check at least every hour.", GCS_AIRWAY_ALERT: "8 or less. Protect the airway and call the team now.", BRADEN_HIGH_RISK: "High risk. Turn every 2 hours, keep the skin dry, use a pressure mattress.", MORSE_HIGH_FALL: "High risk. Bed low and locked, call bell in reach, help with walking.", WEIGHT_NIST_DISCLOSURE: "A weight in kg is better than changing pounds.", NRP_NEVER_DELAY: "Never wait for the score to start helping a newborn.", MISSING_LEADING_ZERO: "Write 0.5, not .5", TRAILING_ZERO: "Write 5, not 5.0"
};
/* shorter labels in an answer that has parts */
const PART = { P1: "First", P2: "Then", Load: "Loading", Maint: "Each hour after", "IV Load": "By IV", IM: "By IM", "ABA 2024": "ABA 2024", Parkland: "Parkland", "Katz (1.6)": "Corrected", "Hillier (2.4)": "Corrected, high glucose", Total: "Total", Effective: "Effective", "Expected PaCO2 (Winter's)": "Expected PaCO₂" };

/* your groups on Home */
const PINS0 = [["Pedia", ["pedia_sdr", "holliday_segar", "bsa_mosteller", "pedia_uop"]], ["OB", ["naegele_edd", "oxytocin_drip", "magnesium_sulfate", "apgar"]], ["ER", ["clinical_scores", "hemo_sipa", "burn_resus", "dka_insulin"]], ["ICU", ["crit_drip", "iv_pump_ivpb", "kcl_guard", "serum_osm_abg"]]];

/* search: every word typed must be found; the start of a name counts more */
const HAY = {}, normQ = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/₂/g, "2");
function findCalcs(q) {
  const ws = normQ(q).split(/\s+/).filter(Boolean); if (!ws.length) return [];
  return CALC_IDS.map(id => {
    const f = F[id], h = HAY[id] || (HAY[id] = [normQ(f.q + " " + f.t).split(/[^a-z0-9%/&+-]+/), normQ(f.n + " " + f.w + " " + GRP_OF[id][1] + " " + TAB_OF[id]).split(/[^a-z0-9%/&+:.-]+/)]);
    let n = 0; for (const w of ws) { const a = h[0].includes(w) ? 5 : h[1].includes(w) ? 4 : h[0].some(x => x.startsWith(w)) ? 3 : h[1].some(x => x.startsWith(w)) ? 2 : w.length > 3 && h.some(l => l.some(x => x.includes(w))) ? 1 : 0; if (!a) return null; n += a; }
    return [n, id];
  }).filter(Boolean).sort((a, b) => b[0] - a[0] || CALC_IDS.indexOf(a[1]) - CALC_IDS.indexOf(b[1])).map(x => x[1]);
}
