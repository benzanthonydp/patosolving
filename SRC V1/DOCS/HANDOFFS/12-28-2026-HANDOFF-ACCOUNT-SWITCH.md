# PatoSolving Account-Switch Handoff (12-28-2026)

> **Purpose:** Seamless handoff for Benz's next Antigravity or Claude account. Everything below is verified and saved permanently on disk inside `C:\Users\Eiko\Desktop\DEVELOPMENT\PATOSOLVING\`.

## Where We Stand Right Now

- **Stage:** **Research (Pass 1 + Pass 2 3-Loop Audit) COMPLETE & Master 1-to-1 Design Plan COMPLETE. ZERO app code written yet.**
- **App Name & Package ID:** **PatoSolving** (`com.benz.patosolving`)
- **Workspace Location:** `C:\Users\Eiko\Desktop\DEVELOPMENT\PATOSOLVING\` (100% offline, zero backend server; universal folder structure identical to `PATOCOPAR APK\` and `PATOADMIN\`).
- **Locked Pillars (v1.0.0):**
  1. **Clinical & Nursing Calculations (`Solve`):** All 6 verified BSN families (34+ calculators), Dual-Method Breakdown (Formula `D/H x Q` + Dimensional Analysis with live unit cancellation + Trap Check), Strict Clinical Safety Mode, 6-layer `BigInt` `Rat` + Dual-Engine Runtime Cross-Check.
  2. **Offline Drug Guide (`Drugs`):** 2-layer legal architecture (Layer 1 bundled open/public-domain PH core ~250-350 drugs from FDA NDA/ANDA/BLA DailyMed SPL + openFDA + DOH PNF 8th/9th + WHO 24th EML/10th EMLc + FDA Public-Domain Tall Man + original Philippine ADPIE bedside cards + INN/USAN/PH brand aliases + 1-tap `Calculate Dose ->` handoff; optional Layer 2 on-device streaming BYOPDF importer).
  3. **Smart Randomized Practice Drills (`Drills`):** 9 skill buckets, procedural orders, 10 "Find the Error" traps, 3-domain Mistake Diagnosis, Guided & Timed 20-Item RLE/PNLE Exam modes.
  4. **Converters & Clinical Reference (`Tools`):** Unit/Weight/Temp/Time/Concentration/PH-Lab-SI converter + bedside IV Drip-Rate Tap Counter + Syringe/Rounding/TJC/Tall-Man/High-Alert/Formula Reference.
- **Design Parity Mandate (Locked by Benz):** **1-to-1 copy of PatoCOPAR `9.5.6` and PatoAdmin `5.4.4`** from the Welcome Page (`PB.welcome` 5 interactive scenes via `welcome.py` so `pb.js` stays byte-identical) down to the Settings/Profile/Studios/Patch Notes pages — exact same frame, pixels, 17 themes, `#4 Spring Snap Cascade`, `Velvet Waterfall` sheets, `#pato-goo` menus, Dynamic Island, `wwDraw5LayerRing` ocean wave, `5/5` byte-identical shared files (`v87.css`, `pb.js`, `pet.css`, `ps-assets.json`, `web/lock-loader.js`), and `STANDARD DRAFT\` + `patocopar-draft-maker` draft workflow.

## Files Created on Disk So Far (Research & Plans Only)

1. `PATOSOLVING\CONTENTS\README.md`
2. `PATOSOLVING\CONTENTS\01-MASTER-VERIFIED-REFERENCE.md` (Definitive Pass 2 Truth + 54 Golden Test Vectors `V01`–`V54`)
3. `PATOSOLVING\CONTENTS\02-SOURCE-AUDIT-LOG-170-SOURCES.md` (`170` live-verified sources `M-001`–`M-170`, 3-loop audit trail)
4. `PATOSOLVING\CONTENTS\03-CALC-SOURCE-AUDIT.md`
5. `PATOSOLVING\CONTENTS\04-SPECIALTY-AND-PH-AUDIT.md`
6. `PATOSOLVING\CONTENTS\05-SAFETY-DRUGGUIDE-AUDIT.md`
7. `PATOSOLVING\SRC V1\DOCS\PLANS\12-28-2026-PLAN-1.0.0-PATOSOLVING.md` (Full 1-to-1 Design & Build Blueprint)
8. `PATOSOLVING\SRC V1\DOCS\HANDOFFS\12-28-2026-HANDOFF-ACCOUNT-SWITCH.md` (This file)

**Untouched local file (NEVER commit/bundle):** `PATOSOLVING\DAVIS DRUG GUIDE FOR NURSES 18TH EDITION.PDF` (`SHA-256 dd06f1bb...` — verified Uncorrected Page Proofs from 2022, 2 editions behind 20th Ed. 2026, with proof typos `Azilsartan` p.1532/1666 and broken Appendix E images).

## Critical Pass 2 Clinical Guardrails Never to Regress

- **ADA 2024 DKA Potassium Gate (`V24-REV`):** Hold insulin at **`K+ < 3.5 mmol/L`** (NOT old `< 3.3`); fixed `0.1 -> 0.05 units/kg/hr`.
- **ER Splitting (`V04-REV`):** Use **`NIFEdipine ER 60 mg`** for non-splittable ER trap (FDA SPL certifies `Metoprolol succinate ER` can be divided at score line, never crushed/chewed).
- **FDA Public-Domain Tall Man (`M-140`):** **`predniSONE` / `prednisoLONE`**, **`cloNIDine`**, **`cloBAZam`**, **`niCARdipine` / `NIFEdipine`**, **`glipiZIDE` / `glyBURIDE`**.
- **TJC Active Standard:** **`IM.02.02.01`** (never emit `U`/`IU`/`cc`/`ug`/`QD`/`QOD`/`MS`/`MSO4`/`MgSO4`, naked `.5`, or trailing `5.0`).
- **Math Kernel Safety (`V50`):** `Rat.fromString()` MUST reject all commas outright (`"1,5"` -> `SyntaxError`, preventing 10x overdose).
- **INS 9th Ed. (2024):** Peripheral IV osmolarity cap **`<= 900 mOsm/L`** (`V52`), intermittent tubing `24 hr` / continuous `96 hr` (`V54`).
- **Electrolyte `mEq <-> mg` (`V51`):** `CaCl2·2H2O` (`13.6 mEq/g`) vs. `CaGluconate` (`4.65 mEq/g`) 2.93x substitution alert.
- **RCP NEWS2 (`V48`):** Pulse `<= 40` (3), `41–50` (1), `51–90` (0), `91–110` (1), `111–130` (2), `>= 131` (3).
- **Licensing:** WHO 24th EML / 10th EMLc (2025) is **`CC BY-NC-SA 3.0 IGO`**; DOH PNF (RA 8293 § 176.1) is free for non-commercial educational use with attribution (`hta.dost.gov.ph` & `philhealth.gov.ph/advisories/`; `pnf.doh.gov.ph` fails DNS).

## Exact Next Step (For the New Account)

1. All 3 open policy decisions are now **CONFIRMED by Benz** (strictly free/non-commercial, Standard BSN/PNLE Safety Defaults, lean `v1.0.0` Layer 1 Open Drug Guide with BYOPDF deferred to `v1.1.0`).
2. Read `PATOSOLVING\SRC V1\DOCS\PLANS\12-28-2026-PLAN-1.0.0-PATOSOLVING.md` and `PATOSOLVING\CONTENTS\README.md`.
3. **Once Benz approves starting Phase 1:** build the **Real-App Standard Draft Studio (`DRAFT 1.0.0 PATOSOLVING.html` + 2x `IMAGES\`)** following `.agents\skills\patocopar-draft-maker\SKILL.md`, `STANDARD DRAFT\`, and `PATOWORKSPACE\PATOCOPAR APK\SRC V7\PARTS\` (`9.5.6`) + `PATOWORKSPACE\PATOADMIN\SRC V1\PARTS\` (`5.4.4`), and wait for Benz's visual approval before any release build.

## Rules That Always Apply
- Call him **Benz**, keep replies concise, **zero em dashes**, clickable `file://` links with forward slashes, Windows PowerShell 5.1 syntax (`;`, check `$LASTEXITCODE`).
- Active mode: `/ponytail` (`full` — end every reply with 1-2 lines naming what was skipped and any risk).
- Never read, print, copy, or commit signing keys, `*PASSWORD*` files, `ANDROID\`, or copyrighted Davis PDF content.

## Copy-Paste First Message for the New Account

```text
Continue planning PatoSolving (com.benz.patosolving). Do NOT build app code yet until I approve. Read "PATOSOLVING\SRC V1\DOCS\HANDOFFS\12-28-2026-HANDOFF-ACCOUNT-SWITCH.md", "PATOSOLVING\SRC V1\DOCS\PLANS\12-28-2026-PLAN-1.0.0-PATOSOLVING.md", and "PATOSOLVING\CONTENTS\README.md". Confirm you have full context in a few lines and ask me to confirm the 3 open items before we start Phase 1 (Standard Draft Studio).
```
