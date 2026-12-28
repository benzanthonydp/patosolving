/* PatoSolving 1.0.0 - Layer 4 & Layer 5 Safety & Policy Engine (math_safety.js)
 * Clinical Policy Defaults, TJC IM.02.02.01 & ISMP Linter/Validator,
 * FDA Public-Domain Tall Man (M-140), LASA Watch Registry, and Tiered Guardrails.
 * Pure ES2020 vanilla JS. Zero em dashes. Zero emojis.
 */
(function (PM) {
  "use strict";

  const Rat = PM.Rat;

  // =========================================================================
  // 1. Locked Standard BSN/PNLE Clinical Policy Defaults (Configurable)
  // =========================================================================
  const DEFAULT_POLICY = Object.freeze({
    pedsRounding: "halfUpSdrLock", // "halfUpSdrLock" | "roundDown"
    ivCatchupCapPct: 25,           // 25% hard ceiling for adult IV catch-up
    morseHighCutoff: 45,           // 45 (AHRQ Tool 3H default) | 51 (Original Morse)
    adultPumpDecimals: 0,          // 0 (whole mL/hr primary) | 1 (0.1 mL/hr primary)
    weightStandard: "nursing",     // "nursing" (2.2 lb/kg) | "nist" (2.20462262 lb/kg)
    normalAlbumin: "4"             // 4 g/dL clinical default (Figge 1998 used 4.4 g/dL)
  });

  function resolvePolicy(overrides) {
    if (!overrides || typeof overrides !== "object") return Object.assign({}, DEFAULT_POLICY);
    return Object.assign({}, DEFAULT_POLICY, overrides);
  }

  const FOOTER_DISCLAIMER =
    "Educational double-check aid only (FDA CDS / RA 9173). Verify every order and dose against physician orders, institutional policy, and a licensed pharmacist or Clinical Instructor.";

  // =========================================================================
  // 2. Structured Alert Builder (Tiered ISMP 2020 DERS Guardrails)
  // =========================================================================
  function makeAlert(tier, code, title, detail, action, sourceIds) {
    const validTiers = { block: 1, critical: 1, advisory: 1 };
    const cleanTier = validTiers[tier] ? tier : "advisory";
    return Object.freeze({
      tier: cleanTier,
      code: String(code || "CLINICAL_NOTICE"),
      title: String(title || "Clinical Notice"),
      detail: String(detail || ""),
      action: String(action || "Verify with physician order and Clinical Instructor."),
      sourceIds: Object.freeze(Array.isArray(sourceIds) ? sourceIds.slice() : [])
    });
  }

  // =========================================================================
  // 3. TJC IM.02.02.01 & ISMP Error-Prone Output Validator + Input Linter
  // =========================================================================
  const TJC_OUTPUT_PATTERNS = Object.freeze([
    {
      code: "TJC_TRAILING_ZERO",
      re: /\b\d+\.0+(?!\d)/g,
      guidance: "Never write a trailing zero after a decimal point on whole numbers (write 5 mg, never 5.0 mg) per TJC IM.02.02.01."
    },
    {
      code: "TJC_MISSING_LEADING_ZERO",
      re: /(?:^|[^\d.])\.\d+\b/g,
      guidance: "Always write a leading zero before decimals less than 1 (write 0.5 mL, never .5 mL) per TJC IM.02.02.01."
    },
    {
      code: "TJC_MGSO4",
      re: /\bMgSO4\b/gi,
      guidance: "Never abbreviate MgSO4 (confused with morphine sulfate). Spell out magnesium sulfate."
    },
    {
      code: "TJC_MSO4",
      re: /\bMSO4\b/gi,
      guidance: "Never abbreviate MSO4 (confused with magnesium sulfate). Spell out morphine sulfate."
    },
    {
      code: "TJC_MS",
      re: /\bMS\b/g,
      guidance: "Never abbreviate MS (ambiguous morphine vs magnesium sulfate). Spell out full drug name."
    },
    {
      code: "TJC_UNIT_U",
      re: /(?:^|[\s(])(?:\d+(?:,\d{3})*(?:\.\d+)?\s*)?[Uu](?:\/(?:mL|L|kg|hr|min)|(?=\s|$|[),.;:]))/g,
      guidance: "Never write U or u for units (mistaken for 0, 4, or cc). Spell out units."
    },
    {
      code: "TJC_IU",
      re: /\bIU\b/g,
      guidance: "Never write IU (mistaken for IV or 10). Spell out International Units."
    },
    {
      code: "TJC_QD_QOD",
      re: /\bQ\.?O?\.?D\.?\b/gi,
      guidance: "Never write QD or QOD (mistaken for each other or QID). Write daily or every other day."
    },
    {
      code: "ISMP_CC",
      re: /\bcc\b/gi,
      guidance: "Never write cc (mistaken for u/units). Always write mL."
    },
    {
      code: "ISMP_UG",
      re: /(?:^|[\s\d(])(?:ug|\u00b5g|\u03bcg)(?=\s|$|[),.;:/])/gi,
      guidance: "Never write ug or microgram Greek symbol (mistaken for mg: 1000x overdose). Always write mcg."
    },
    {
      code: "NO_EM_DASH",
      re: /\u2014/g,
      guidance: "Em dash is forbidden in PatoSolving output."
    }
  ]);

  function assertSafeClinicalText(text) {
    const str = String(text === undefined || text === null ? "" : text);
    const violations = [];
    for (const rule of TJC_OUTPUT_PATTERNS) {
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(str)) !== null) {
        violations.push({
          code: rule.code,
          match: m[0].trim(),
          index: m.index,
          guidance: rule.guidance
        });
      }
    }
    return {
      safe: violations.length === 0,
      violations
    };
  }

  function scanResultForTjc(res) {
    const allViolations = [];
    function checkField(path, val) {
      if (typeof val !== "string" || !val) return;
      const r = assertSafeClinicalText(val);
      if (!r.safe) {
        for (const v of r.violations) {
          allViolations.push(Object.assign({ field: path, text: val }, v));
        }
      }
    }
    if (!res || typeof res !== "object") return { safe: true, violations: [] };
    checkField("primaryDisplay", res.primaryDisplay);
    checkField("unit", res.unit);
    checkField("exactDisplay", res.exactDisplay);
    checkField("roundingRule", res.roundingRule);
    checkField("secondaryDisplay", res.secondaryDisplay);
    checkField("footerDisclaimer", res.footerDisclaimer);
    if (Array.isArray(res.formulaSteps)) {
      res.formulaSteps.forEach((s, i) => checkField("formulaSteps[" + i + "]", s));
    }
    if (Array.isArray(res.daSteps)) {
      res.daSteps.forEach((s, i) => checkField("daSteps[" + i + "]", s));
    }
    if (Array.isArray(res.alerts)) {
      res.alerts.forEach((a, i) => {
        if (!a) return;
        checkField("alerts[" + i + "].title", a.title);
        checkField("alerts[" + i + "].detail", a.detail);
        checkField("alerts[" + i + "].action", a.action);
      });
    }
    return {
      safe: allViolations.length === 0,
      violations: allViolations
    };
  }

  function lintClinicalInput(rawStr) {
    const s = String(rawStr === undefined || rawStr === null ? "" : rawStr);
    const issues = [];
    if (s.indexOf(",") !== -1) {
      issues.push(makeAlert(
        "block",
        "COMMA_INPUT",
        "Comma Not Allowed in Numeric Input",
        "Input \"" + s + "\" contains a comma. European decimal commas (1,5) or grouping commas are blocked to prevent 10x overdose misparses.",
        "Enter digits with a period (.) for decimals only (example: 1.5 or 1000).",
        ["M-147", "M-149"]
      ));
    }
    const trimmed = s.trim();
    if (/(?:^|[^\d.])\.\d+\b/.test(trimmed)) {
      issues.push(makeAlert(
        "advisory",
        "MISSING_LEADING_ZERO",
        "Missing Leading Zero",
        "Detected naked decimal in \"" + trimmed + "\". Missing leading zeros cause 10x overdose misreads.",
        "Write a leading zero before decimals less than 1 (example: 0.5 instead of .5).",
        ["M-141", "M-017"]
      ));
    }
    if (/\b\d+\.0+(?!\d)/.test(trimmed)) {
      issues.push(makeAlert(
        "advisory",
        "TRAILING_ZERO",
        "Trailing Zero Detected",
        "Detected trailing zero in \"" + trimmed + "\". Trailing zeros cause 10x overdose misreads.",
        "Remove trailing zeros after decimal points on whole numbers (example: 5 instead of 5.0).",
        ["M-141", "M-017"]
      ));
    }
    const abbrevChecks = [
      { re: /\bMgSO4\b/i, code: "BANNED_MGSO4", msg: "Never write MgSO4. Spell out magnesium sulfate." },
      { re: /\bMSO4\b/i, code: "BANNED_MSO4", msg: "Never write MSO4. Spell out morphine sulfate." },
      { re: /\bMS\b/, code: "BANNED_MS", msg: "Never write MS. Spell out morphine sulfate or magnesium sulfate." },
      { re: /(?:^|[\s(])(?:\d+(?:\.\d+)?\s*)?[Uu](?:\/|$|\s)/, code: "BANNED_U", msg: "Never write U or u. Spell out units." },
      { re: /\bIU\b/, code: "BANNED_IU", msg: "Never write IU. Spell out International Units." },
      { re: /\bcc\b/i, code: "BANNED_CC", msg: "Never write cc. Use mL." },
      { re: /(?:^|[\s\d(])(?:ug|\u00b5g|\u03bcg)(?=\s|$|[),.;:/])/i, code: "BANNED_UG", msg: "Never write ug or microgram Greek symbol. Use mcg." },
      { re: /\bQ\.?O?\.?D\.?\b/i, code: "BANNED_QD_QOD", msg: "Never write QD or QOD. Write daily or every other day." }
    ];
    for (const c of abbrevChecks) {
      if (c.re.test(trimmed)) {
        issues.push(makeAlert(
          "critical",
          c.code,
          "TJC / ISMP Error-Prone Abbreviation",
          c.msg,
          "Replace with full safe clinical wording per TJC IM.02.02.01 and ISMP.",
          ["M-141", "M-017", "M-150"]
        ));
      }
    }
    return {
      ok: issues.every(x => x.tier !== "block"),
      hasWarnings: issues.length > 0,
      issues
    };
  }

  // =========================================================================
  // 4. Verified Official Tall Man Lettering & LASA Watch Registry
  // =========================================================================
  // Public-Domain FDA Name Differentiation Project (M-140, 06/12/2026)
  const FDA_TALL_MAN_MAP = Object.freeze({
    acetohexamide: "acetoHEXAMIDE",
    acetazolamide: "acetaZOLAMIDE",
    bupropion: "buPROPion",
    buspirone: "busPIRone",
    carboplatin: "CARBOplatin",
    cisplatin: "CISplatin",
    chlorpromazine: "chlorproMAZINE",
    chlorpropamide: "chlorproPAMIDE",
    clomiphene: "clomiPHENE",
    clomipramine: "clomiPRAMINE",
    cyclosporine: "cycloSPORINE",
    cycloserine: "cycloSERINE",
    daunorubicin: "DAUNOrubicin",
    doxorubicin: "DOXOrubicin",
    dimenhydrinate: "dimenhyDRINATE",
    diphenhydramine: "diphenhydrAMINE",
    dobutamine: "DOBUTamine",
    dopamine: "DOPamine",
    glipizide: "glipiZIDE",
    glyburide: "glyBURIDE",
    hydralazine: "hydrALAZINE",
    hydromorphone: "HYDROmorphone",
    hydroxyzine: "hydrOXYzine",
    medroxyprogesterone: "medroxyPROGESTERone",
    methylprednisolone: "methylPREDNISolone",
    methyltestosterone: "methylTESTOSTERone",
    migalastat: "migALAstat",
    miglustat: "migLUstat",
    mitoxantrone: "mitoXANTRONE",
    nicardipine: "niCARdipine",
    nifedipine: "NIFEdipine",
    prednisone: "predniSONE",
    prednisolone: "prednisoLONE",
    risperidone: "risperiDONE",
    ropinirole: "rOPINIRole",
    sulfadiazine: "sulfADIAZINE",
    sulfisoxazole: "sulfiSOXAZOLE",
    tolazamide: "TOLAZamide",
    tolbutamide: "TOLBUTamide",
    tramadol: "traMADol",
    trazodone: "traZODone",
    vinblastine: "vinBLAStine",
    vincristine: "vinCRIStine"
  });

  // ISMP Additional Tall Man Reference (M-138, attributed to ISMP 2023)
  const ISMP_TALL_MAN_MAP = Object.freeze({
    alfentanil: "ALfentanil",
    alprazolam: "ALPRAZolam",
    amlodipine: "amLODIPine",
    azathioprine: "azaTHIOprine",
    bupivacaine: "BUPivacaine",
    carbamazepine: "carBAMazepine",
    cefazolin: "ceFAZolin",
    ceftazidime: "cefTAZidime",
    ceftriaxone: "cefTRIAXone",
    clobazam: "cloBAZam",
    clonazepam: "clonazePAM",
    clonidine: "cloNIDine",
    cyclophosphamide: "cycloPHOSphamide",
    dexamethasone: "dexAMETHasone",
    dexmedetomidine: "dexmedeTOMIDine",
    dronabinol: "droNABinol",
    droperidol: "droPERidol",
    ephedrine: "ePHEDrine",
    epinephrine: "EPINEPHrine",
    fentanyl: "fentaNYL",
    humalog: "HumaLOG",
    humulin: "HumuLIN",
    hydrocodone: "HYDROcodone",
    idarubicin: "IDArubicin",
    lamivudine: "lamiVUDine",
    metformin: "metFORMIN",
    nimodipine: "niMODipine",
    novolog: "NovoLOG",
    novolin: "NovoLIN",
    oxybutynin: "oxyBUTYnin",
    oxycodone: "oxyCODONE",
    oxycontin: "OxyCONTIN",
    oxymorphone: "oxyMORphone",
    physostigmine: "PHYSostigmine",
    pyridostigmine: "pyRIDostigmine",
    ropivacaine: "ROPivacaine",
    sufentanil: "SUFentanil"
  });

  const LASA_WATCH_REGISTRY = Object.freeze([
    { pair: ["DOBUTamine", "DOPamine"], type: "FDA Tall Man", note: "Both are high-alert vasoactive infusions with different hemodynamic profiles.", sourceIds: ["M-140", "M-018"] },
    { pair: ["predniSONE", "prednisoLONE"], type: "FDA Tall Man", note: "Oral corticosteroids; prednisolone is the active metabolite used in hepatic impairment and pediatric liquids.", sourceIds: ["M-140"] },
    { pair: ["niCARdipine", "NIFEdipine"], type: "FDA Tall Man", note: "Calcium channel blockers; NIFEdipine ER must never be split or crushed.", sourceIds: ["M-140", "M-020"] },
    { pair: ["hydrALAZINE", "hydrOXYzine"], type: "FDA Tall Man", note: "Antihypertensive vs antihistamine/anxiolytic.", sourceIds: ["M-140"] },
    { pair: ["glipiZIDE", "glyBURIDE"], type: "FDA Tall Man", note: "Sulfonylurea high-alert community hypoglycemics.", sourceIds: ["M-140", "M-137"] },
    { pair: ["dimenhyDRINATE", "diphenhydrAMINE"], type: "FDA Tall Man", note: "Antiemetic vs antihistamine.", sourceIds: ["M-140"] },
    { pair: ["traZODone", "traMADol"], type: "FDA Tall Man", note: "Antidepressant vs opioid analgesic.", sourceIds: ["M-140"] },
    { pair: ["heparin", "Hespan"], type: "LASA (Non-Tall-Man)", note: "Anticoagulant vs hetastarch volume expander; confirm IV bag label.", sourceIds: ["M-139", "M-018"] },
    { pair: ["Ambien", "ambrisentan"], type: "LASA (Non-Tall-Man)", note: "Sedative hypnotic vs pulmonary hypertension endothelin antagonist (teratogenic).", sourceIds: ["M-139", "M-137"] },
    { pair: ["morphine sulfate", "magnesium sulfate"], type: "LASA + TJC Ban", note: "Never abbreviate MS, MSO4, or MgSO4; high-alert lethal mix-up.", sourceIds: ["M-141", "M-018"] },
    { pair: ["calcium chloride", "calcium gluconate"], type: "Salt Trap (2.93x)", note: "1 g calcium chloride delivers 272 mg (13.6 mEq) elemental Ca vs 93 mg (4.65 mEq) in calcium gluconate.", sourceIds: ["M-029", "M-034"] },
    { pair: ["metoprolol tartrate", "metoprolol succinate"], type: "Salt/Release Trap", note: "IR tartrate vs ER succinate; scored succinate ER may be divided at score line per FDA SPL but NEVER crushed or chewed.", sourceIds: ["M-032", "M-033"] },
    { pair: ["tranexamic acid", "bupivacaine"], type: "Vial Mix-Up (ISMP 2024)", note: "Tranexamic acid is IV-only; accidental intrathecal injection is fatal.", sourceIds: ["M-018"] }
  ]);

  function formatTallMan(drugName) {
    if (!drugName || typeof drugName !== "string") {
      return { display: "", isTallMan: false, authority: null, lasaPeers: [] };
    }
    const clean = drugName.trim();
    const key = clean.toLowerCase();
    let display = clean;
    let isTallMan = false;
    let authority = null;
    if (FDA_TALL_MAN_MAP[key]) {
      display = FDA_TALL_MAN_MAP[key];
      isTallMan = true;
      authority = "FDA Public Domain (M-140)";
    } else if (ISMP_TALL_MAN_MAP[key]) {
      display = ISMP_TALL_MAN_MAP[key];
      isTallMan = true;
      authority = "ISMP 2023 Reference (M-138)";
    }
    const lasaPeers = LASA_WATCH_REGISTRY.filter(item =>
      item.pair.some(p => p.toLowerCase() === key || p.toLowerCase() === display.toLowerCase())
    );
    return { display, isTallMan, authority, lasaPeers };
  }

  // =========================================================================
  // 5. Clinical Plausibility & Safety Guardrail Checks
  // =========================================================================
  function checkOralSafety({ qtyRat, dosageForm, releaseType, drugName, scored }) {
    const alerts = [];
    const form = String(dosageForm || "tablet").toLowerCase();
    const rel = String(releaseType || "IR").toUpperCase();
    const nameLower = String(drugName || "").toLowerCase();

    // Tall Man & LASA check
    const tm = formatTallMan(drugName);
    if (tm.lasaPeers.length > 0) {
      alerts.push(makeAlert(
        "advisory",
        "LASA_WATCH",
        "LASA Watch: " + tm.display,
        tm.lasaPeers[0].pair.join(" / ") + " - " + tm.lasaPeers[0].note,
        "Verify generic name, clinical indication, and exact strength before administering.",
        tm.lasaPeers[0].sourceIds
      ));
    }

    // Fractional tablet/capsule splitting check (V04-REV)
    const isWhole = qtyRat.d === 1n;
    const isHalfStep = qtyRat.mul(Rat.TWO).d === 1n;
    const isModifiedRelease = ["ER", "XR", "SR", "CR", "EC", "DR", "SL", "BUCCAL"].indexOf(rel) !== -1;

    if (!isWhole) {
      if (form === "capsule") {
        alerts.push(makeAlert(
          "block",
          "NO_SPLIT_CAPSULE",
          "HOLD: Cannot Split Capsule",
          "Calculated dose requires a fractional capsule (" + qtyRat.formatSafe(2) + " capsule).",
          "Contact prescriber or pharmacist for an alternative strength or oral liquid formulation.",
          ["M-020", "M-001"]
        ));
      } else if (isModifiedRelease) {
        // Explicit FDA SPL check: scored multiparticulate Metoprolol succinate ER vs NIFEdipine ER
        const isMetoprololEr = nameLower.indexOf("metoprolol") !== -1 && nameLower.indexOf("succinate") !== -1 && scored === true;
        if (isMetoprololEr) {
          alerts.push(makeAlert(
            "critical",
            "SCORED_ER_EXCEPTION",
            "FDA SPL Exception: Scored Multiparticulate ER Tablet",
            "Metoprolol succinate ER has an FDA-labeled functional score line permitting division at the score line ONLY.",
            "Divide strictly along score line. NEVER crush or chew the half tablet.",
            ["M-032", "M-033"]
          ));
        } else {
          alerts.push(makeAlert(
            "block",
            "DO_NOT_SPLIT_ER",
            "HOLD: DO NOT SPLIT OR CRUSH " + rel + " TABLET",
            "Calculated " + qtyRat.formatSafe(2) + " " + rel + " tablet" + (tm.display ? (" of " + tm.display) : "") + ". Dividing modified-release or enteric-coated tablets causes dose dumping, toxicity, or drug inactivation.",
            "HOLD dose and contact prescriber or pharmacist for an intact lower-strength or immediate-release alternative.",
            ["M-020", "M-032", "M-033", "M-142"]
          ));
        }
      } else if (!scored) {
        alerts.push(makeAlert(
          "critical",
          "UNSCORED_TAB_SPLIT",
          "Verify Functional Score Line Before Splitting",
          "Calculated fractional tablet (" + qtyRat.formatSafe(2) + " tablet). Split ONLY physically scored immediate-release tablets.",
          "Inspect tablet for a functional score line or consult pharmacist for alternative strength.",
          ["M-020", "M-001"]
        ));
      } else if (!isHalfStep) {
        alerts.push(makeAlert(
          "critical",
          "NON_HALF_TABLET",
          "Fractional Tablet Not a Standard Half Increment",
          "Calculated " + qtyRat.formatSafe(2) + " tablet cannot be accurately divided with standard tablet splitting.",
          "Verify order and request an alternative strength or liquid formulation.",
          ["M-001", "M-020"]
        ));
      }
    }

    // Rule of 3 plausibility warning (V05)
    if (qtyRat.gt(new Rat(3n, 1n))) {
      alerts.push(makeAlert(
        "critical",
        "RULE_OF_THREE",
        "Rule of 3 Plausibility Alert (> 3 " + form + "s)",
        "Calculated dose is " + qtyRat.formatSafe(2) + " " + form + "s in a single administration.",
        "Pause and double-check the physician order, unit conversions, and whether a higher tablet strength is available.",
        ["M-001", "M-002"]
      ));
    }
    return alerts;
  }

  function checkParenteralSafety({ volRat, route, site, patientAgeGroup, drugName }) {
    const alerts = [];
    const rt = String(route || "IVP").toUpperCase();
    const st = String(site || "").toLowerCase();
    const age = String(patientAgeGroup || "adult").toLowerCase();

    // Syringe selection advisory (C04)
    if (volRat.lt(Rat.ONE)) {
      alerts.push(makeAlert(
        "advisory",
        "SYRINGE_TB_1ML",
        "Use 1 mL Tuberculin Syringe (0.01 mL Calibration)",
        "Volumes less than 1 mL require a 1 mL tuberculin syringe rounded to the nearest hundredth (0.01 mL).",
        "Draw up in a 1 mL TB syringe; verify exact meniscus at eye level.",
        ["M-001", "M-002", "M-005"]
      ));
    } else if (volRat.lte(new Rat(3n, 1n))) {
      alerts.push(makeAlert(
        "advisory",
        "SYRINGE_3ML",
        "Use 3 mL Syringe (0.1 mL Calibration)",
        "Volumes from 1 mL to 3 mL are measured in a 3 mL syringe rounded to the nearest tenth (0.1 mL).",
        "Verify meniscus alignment on a 3 mL syringe.",
        ["M-001", "M-003", "M-005"]
      ));
    } else {
      alerts.push(makeAlert(
        "advisory",
        "SYRINGE_5_10ML",
        "Use 5 mL or 10 mL Syringe (0.2 mL Calibration)",
        "Volumes greater than 3 mL require a 5 mL or 10 mL syringe.",
        "Confirm route and site volume limit before administering.",
        ["M-001", "M-005"]
      ));
    }

    // IM site limits (C03)
    if (rt === "IM") {
      if (age === "infant" && volRat.gt(Rat.ONE)) {
        alerts.push(makeAlert(
          "block",
          "IM_INFANT_LIMIT",
          "Exceeds Infant IM Site Limit (> 1 mL)",
          "Calculated IM volume (" + volRat.formatSafe(2) + " mL) exceeds 1 mL vastus lateralis maximum for infants.",
          "HOLD and verify dose or split sites / consult prescriber.",
          ["M-003", "M-010"]
        ));
      } else if (age === "child" && volRat.gt(Rat.TWO)) {
        alerts.push(makeAlert(
          "block",
          "IM_CHILD_LIMIT",
          "Exceeds Pediatric IM Site Limit (> 2 mL)",
          "Calculated IM volume (" + volRat.formatSafe(2) + " mL) exceeds 2 mL pediatric IM site maximum.",
          "HOLD and verify dose or consult prescriber.",
          ["M-003", "M-010"]
        ));
      } else if (st === "deltoid") {
        if (volRat.gt(Rat.TWO)) {
          alerts.push(makeAlert(
            "block",
            "IM_DELTOID_HARD_CAP",
            "Exceeds Adult Deltoid Hard Cap (> 2 mL)",
            "Volume (" + volRat.formatSafe(2) + " mL) exceeds the 2 mL maximum for deltoid injection.",
            "Switch to ventrogluteal or vastus lateralis site (up to 3 mL) or split dose per order.",
            ["M-003", "M-010", "M-038"]
          ));
        } else if (volRat.gt(Rat.ONE)) {
          alerts.push(makeAlert(
            "critical",
            "IM_DELTOID_CONSERVATIVE",
            "Deltoid Volume > 1 mL (Prefer Ventrogluteal / Vastus Lateralis)",
            "Volume (" + volRat.formatSafe(2) + " mL) exceeds conservative 1 mL deltoid guideline (up to 2 mL only in well-developed adult deltoid if monograph permits).",
            "Prefer ventrogluteal or vastus lateralis site (up to 3 mL).",
            ["M-003", "M-010", "M-038"]
          ));
        }
      } else if (volRat.gt(new Rat(3n, 1n))) {
        alerts.push(makeAlert(
          "block",
          "IM_ADULT_MAX",
          "Exceeds Adult IM Site Limit (> 3 mL)",
          "Volume (" + volRat.formatSafe(2) + " mL) exceeds 3 mL maximum for adult ventrogluteal/vastus lateralis injection.",
          "Divide into two separate IM sites or clarify route with prescriber.",
          ["M-003", "M-010"]
        ));
      }
    } else if (rt === "SUBCUT" || rt === "SC") {
      if (volRat.gt(new Rat(15n, 10n))) {
        alerts.push(makeAlert(
          "critical",
          "SUBCUT_VOLUME_HIGH",
          "Exceeds Typical Subcutaneous Limit (> 1.5 mL)",
          "Subcutaneous injections typically range from 0.5 to 1.5 mL per site.",
          "Verify dose and drug monograph; consider splitting sites if ordered.",
          ["M-003", "M-005"]
        ));
      }
    }

    // High-alert opioid/sedative/heparin keywords
    const dn = String(drugName || "").toLowerCase();
    if (/morphine|hydromorphone|fentanyl|midazolam|insulin|heparin|tranexamic/.test(dn)) {
      alerts.push(makeAlert(
        "critical",
        "HIGH_ALERT_DOUBLE_CHECK",
        "ISMP High-Alert Medication: Independent Double-Check Required",
        "High-alert injectable detected (" + (drugName || rt) + "). Verify drug, concentration, dose, route, and patient parameters with a second licensed nurse.",
        "Complete independent double-check and check hold parameters (e.g., RR < 10/min for opioids; IV-only for tranexamic acid).",
        ["M-018", "M-151"]
      ));
    }
    return alerts;
  }

  PM.DEFAULT_POLICY = DEFAULT_POLICY;
  PM.resolvePolicy = resolvePolicy;
  PM.FOOTER_DISCLAIMER = FOOTER_DISCLAIMER;
  PM.makeAlert = makeAlert;
  PM.TJC_OUTPUT_PATTERNS = TJC_OUTPUT_PATTERNS;
  PM.assertSafeClinicalText = assertSafeClinicalText;
  PM.scanResultForTjc = scanResultForTjc;
  PM.lintClinicalInput = lintClinicalInput;
  PM.FDA_TALL_MAN_MAP = FDA_TALL_MAN_MAP;
  PM.ISMP_TALL_MAN_MAP = ISMP_TALL_MAN_MAP;
  PM.LASA_WATCH_REGISTRY = LASA_WATCH_REGISTRY;
  PM.formatTallMan = formatTallMan;
  PM.checkOralSafety = checkOralSafety;
  PM.checkParenteralSafety = checkParenteralSafety;
})(typeof PatoMath !== "undefined" ? PatoMath : (globalThis.PatoMath = globalThis.PatoMath || {}));
