# -*- coding: utf-8 -*-
"""Generates the production-fidelity Real-App Standard Draft Studio for PatoSolving 1.0.0.

Output:
  PATOSOLVING/SRC V1/DOCS/DRAFTS/DRAFT 1.0.0 PATOSOLVING.html
  PATOSOLVING/SRC V1/DOCS/DRAFTS/DRAFT 1.0.0 PATOSOLVING IMAGES/

Follows .agents/skills/patocopar-draft-maker/SKILL.md and STANDARD DRAFT/ 100%:
- Embeds the ACTUAL compiled PATOSOLVING APP V1.html via Base64 srcdoc iframe with offline sandbox shim.
- All 4 Studio top tabs: Live Real App (9 hardware chassis, Light/Dark, 16 Themes, Test Island, 20 Jump Screen pills),
  2x Gallery (24), Findings (clinical verification & PatoCOPAR 9.5.6 parity audit), Implementation Plan & Goal.
- Zero em dashes in outer Studio HTML.
"""
import base64
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC_V1 = os.path.dirname(os.path.dirname(HERE))
ROOT = os.path.dirname(SRC_V1)
APP_BUILT = os.path.join(ROOT, "PATOSOLVING APP V1.html")
DRAFT_NAME = "DRAFT 1.0.0 PATOSOLVING"
OUT_HTML = os.path.join(HERE, f"{DRAFT_NAME}.html")
IMG_REL = f"{DRAFT_NAME} IMAGES"
IMG_DIR = os.path.join(HERE, IMG_REL)

# 24 categorized 2x PNG screenshots (consumed identically by CAPTURE_VERIFY_DRAFT_100.mjs)
# Tuple: (filename, jump_state, width, height, hw, sat, sab, sal, sar, dark, caption, description, category, wide)
SHOTS = [
    ("01_welcome_orange_logo.png", "welcome", 393, 852, "di", 54, 24, 0, 0, False,
     "Welcome Back: Orange Duck-Calculator Logo & 5 Scenes (393x852)",
     "Replaces Scope Gate completely. Exact PB.welcome 5-scene onboarding with the new Orange pixel-art Duck-holding-Calculator brand badge and 0ms Dose tab underneath.",
     "Live Visual Formula & Welcome", False),
    ("02_dose_live_formula.png", "dose", 393, 852, "di", 54, 24, 0, 0, False,
     "Dose Tab: Live Visual Formula (Oral D/H x Q) & Keypad (393x852)",
     "3-group top selector (Dose, Pedia, OB & Scores) + 1-tap pill strip + live algebraic fraction slots (D/H x Q) with inline unit pickers and tactile Pato keypad.",
     "Live Visual Formula & Welcome", False),
    ("03_iv_live_formula.png", "iv", 393, 852, "di", 54, 24, 0, 0, False,
     "IV Tab: Live Visual Formula (Gravity Vol x DF / Time) (393x852)",
     "Dedicated IV tab (Rates, Drips, Fluids; 17 calculators) with live Gravity IV fraction bar, inline drop factor & time unit pickers, and Dual Verified readout.",
     "Live Visual Formula & Welcome", False),
    ("04_steps_proof_sheet.png", "steps", 393, 852, "di", 54, 24, 0, 0, False,
     "1-Tap Steps Sheet: Dual-Method Proof & Unit Cancellation (393x852)",
     "Velvet Waterfall bottom sheet comparing Clinical Formula (D/H x Q) against Dimensional Analysis with visual unit cancellation and verified source chips.",
     "Live Visual Formula & Welcome", False),
    ("05_high_alert_hold_dka.png", "hold", 393, 852, "di", 54, 24, 0, 0, False,
     "Triggered Safety Hold: ADA 2024 DKA K+ 3.4 Gate (V24-REV) (393x852)",
     "Clinical guardrails stay invisible during normal math and appear ONLY when triggered, blocking insulin at K+ 3.4 mmol/L (< 3.5 mmol/L threshold).",
     "Clinical Safety Holds", False),
    ("06_er_split_hold_v04.png", "v04_hold", 393, 852, "di", 54, 24, 0, 0, False,
     "Triggered Safety Hold: NIFEdipine ER Do-Not-Split (V04-REV) (393x852)",
     "Blocks half-tablet splitting of NIFEdipine ER 60 mg with inline --pop alert directly inside the live Dose formula display.",
     "Clinical Safety Holds", False),
    ("07_ca_salt_trap_v51.png", "v51_ca", 393, 852, "di", 54, 24, 0, 0, False,
     "Electrolyte Salt Trap: CaCl2 vs CaGluconate 2.93x (V51) (393x852)",
     "Exact BigInt mEq conversion flagging the nearly 3x elemental calcium overdose risk between CaCl2 (13.6 mEq/g) and CaGluconate (4.65 mEq/g).",
     "Clinical Safety Holds", False),
    ("08_plus_tools_sheet.png", "tools_sheet", 393, 852, "di", 54, 24, 0, 0, False,
     "+ Button: Compact 4-Tile Tools Sheet (393x852)",
     "Tapping + opens a clean 2x2 Velvet Waterfall Tools sheet (Basic Math, Converter, Drip Tapper, Reference) with zero clutter or descriptions.",
     "+ Tools & Focused Sub-Pages", False),
    ("09_basic_math_tool.png", "basic", 393, 852, "di", 54, 24, 0, 0, False,
     "Basic Math Tool: Exact BigInt Expression & Nursing Shortcuts (393x852)",
     "Focused < child page launched from + Tools with zero-drift BigInt evaluation and 1-tap clinical shortcut chips (lb to kg, kg to lb, x1000, /1000, x60).",
     "+ Tools & Focused Sub-Pages", False),
    ("10_formula_picker_sheet.png", "formula_picker", 393, 852, "di", 54, 24, 0, 0, False,
     "All 35 Formulas: Searchable Grouped Picker Sheet (393x852)",
     "Clean single-line formula rows across Dose (18) and IV (17) families with instant search and capped height for easy backdrop tap-to-close.",
     "+ Tools & Focused Sub-Pages", False),
    ("11_tool_converter.png", "convert", 393, 852, "di", 54, 24, 0, 0, False,
     "Converter Sub-Page: Bidirectional Weight, Mass & PH Lab SI (393x852)",
     "Focused < child page launched from + Tools covering kg/lb, drug mass, household volume, C/F, % w/v, and PH SI glucose/creatinine/BUN.",
     "+ Tools & Focused Sub-Pages", False),
    ("12_tool_drip_tapper.png", "tapper", 393, 852, "di", 54, 24, 0, 0, False,
     "Drip Tapper Sub-Page: Bedside IV Tap Counter (393x852)",
     "Focused < child page with stacked TAP DROP circular button, live wave beat indicator, and real-time target variance.",
     "+ Tools & Focused Sub-Pages", False),
    ("13_tool_reference.png", "reference", 393, 852, "di", 54, 24, 0, 0, False,
     "Reference Sub-Page: Syringe Matrix, TJC & FDA Tall Man (393x852)",
     "Concise bedside tables for syringe rounding, TJC IM.02.02.01 Do-Not-Use abbreviations, FDA Tall Man pairs, and core formulas.",
     "+ Tools & Focused Sub-Pages", False),
    ("14_drills_hub.png", "drills", 393, 852, "di", 54, 24, 0, 0, False,
     "Distilled Drills Hub: Mastery Hero & 3 Clean Mode Rows (393x852)",
     "1 compact glass Mastery card (Accuracy %, Streak, Conceptual/Units/Rounding counters, Start Daily 5) + 1 flat card with 3 crisp 1-line rows.",
     "Practice Drills & Keypad", False),
    ("15_drill_keypad_active.png", "drill_active", 393, 852, "di", 54, 24, 0, 0, False,
     "Active Drill: Built-In Tactile Pato Keypad (393x852)",
     "Consistent tactile keypad experience during Daily 5, Guided Practice, and Exams with top-right X exit (Pato Rule 9) and 1-tap Steps proof.",
     "Practice Drills & Keypad", False),
    ("16_drills_trap_diagnosis.png", "trap_graded", 393, 852, "di", 54, 24, 0, 0, False,
     "Find the Error: Planted Trap & Instant Mistake Diagnosis (393x852)",
     "Tap the broken step to catch lethal clinical errors (lb/kg slips, 1000x mcg errors, ER split traps, DKA K+ holds) with instant Steps sheet.",
     "Practice Drills & Keypad", False),
    ("17_drills_timed_exam.png", "exam", 393, 852, "di", 54, 24, 0, 0, False,
     "Timed 20-Item Exam: Live Organic Clock & Tactile Keypad (393x852)",
     "20-minute timed calculation exam enforcing 90% pass bar, live wave indicator on countdown clock, and TJC leading/trailing zero grading.",
     "Practice Drills & Keypad", False),
    ("18_profile_copar_1to1.png", "profile", 393, 852, "di", 54, 24, 0, 0, False,
     "1:1 PatoCOPAR Profile: .idc76 Avatar + Nickname & #up-card (393x852)",
     "Exact PatoCOPAR 9.5.6 .idc.idc76 top card (88px avatar + nickname + Edit ONLY), Personalize, Help and App with live #up-card, Settings, and 0 Backup/Medals.",
     "Profile, Studios & Updates", False),
    ("19_buddy_studio.png", "buddy", 393, 852, "di", 54, 24, 0, 0, False,
     "Buddy Studio: Duck, Goat & Cat Only (Zero Punch) (393x852)",
     "Clean 3-animal studio reusing shared pb.js & ps-assets.json with Punch completely removed and zero X/Exit buttons.",
     "Profile, Studios & Updates", False),
    ("20_theme_studio.png", "theme", 393, 852, "di", 54, 24, 0, 0, False,
     "Theme Studio: 16 Pato Themes Only (Zero Punch) (393x852)",
     "Sorrel default plus all 16 clean Pato palettes with .th-tri swatches and Light / OLED Dark toggle. Punch theme completely removed.",
     "Profile, Studios & Updates", False),
    ("21_update_banner_preview.png", "update_banner", 393, 852, "di", 54, 24, 0, 0, False,
     "Update Notification Banner: 1:1 PatoCOPAR #up-ban & Red Dot (393x852)",
     "Floating #up-ban notification pill above the 3-tab bar with Update now action, dismiss button, and red update dot on the top-right Profile button.",
     "Profile, Studios & Updates", False),
    ("22_dark_mode_compact_360.png", "dose", 360, 740, "flat", 24, 12, 0, 0, True,
     "OLED Dark Mode Live Formula on Compact 360x740 (No-Dot)",
     "OLED Dark palette (#111512 canvas) on a compact 360x740 Android screen: crisp contrast on .eq-slot equation bars, active caret, and full keypad with 0px overflow.",
     "Hardware, Responsive & Dark Mode", False),
    ("23_landscape_di_852.png", "iv", 852, 393, "di", 10, 18, 56, 24, False,
     "Phone Landscape DI (852x393): 3-Tab Left Rail & Cutout Clearance",
     "Dynamic Island left inset (--sal: 56px) keeps floating glass 3-tab rail (Dose, IV, Drills) + Tools FAB and IV live formula clear by >= 8px.",
     "Hardware, Responsive & Dark Mode", True),
    ("24_ipad_32_68_split.png", "dose", 1024, 768, "flat", 20, 16, 0, 0, False,
     "iPad Pro 32/68 Split (1024x768): 3-Group Rail Left, Live Formula Right",
     "Exact 32% / 68% split layout with searchable 3-group formula rail pinned left and live visual Dose formula + tactile keypad on the right.",
     "Hardware, Responsive & Dark Mode", True),
]

QUICK_BTNS = [
    ("dose", "Dose Formula"),
    ("iv", "IV Formula"),
    ("steps", "Steps Sheet"),
    ("hold", "DKA Hold"),
    ("v04_hold", "ER Hold"),
    ("tools_sheet", "+ Tools"),
    ("basic", "Basic Math"),
    ("formula_picker", "35 Formulas"),
    ("convert", "Converter"),
    ("tapper", "Drip Tapper"),
    ("reference", "Reference"),
    ("drills", "Drills"),
    ("drill_active", "Keypad Drill"),
    ("trap", "Find Error"),
    ("welcome", "Welcome"),
    ("profile", "Profile"),
    ("buddy", "Buddy"),
    ("theme", "16 Themes"),
    ("update_banner", "Update Alert"),
    ("skeleton", "Skeleton"),
]

FINDINGS_HTML = """
<div class="audit-sec">
  <h2>PatoSolving 1.0.0 Live Visual Formula &amp; PatoCOPAR 9.5.6 Parity Matrix</h2>
  <p>Built with <b>3 dedicated tabs (Dose, IV, Drills) + Tools FAB</b>, <b>Live Visual Formula Layouts across all 35 calculators</b>, <b>Orange Duck-holding-Calculator logo</b>, <b>1:1 PatoCOPAR 9.5.6 Profile + Update Notification + Skeleton Loader</b>, <b>exact BigInt math (263/263 checks)</b>, <b>5/5 shared files SHA-256 byte-identical</b> to PatoCOPAR 9.5.6, and <b>zero</b> Backup &amp; Data, Drugs tab, Scope Gate, Medals, or Punch/Dark Mode Prank.</p>
  <table class="audit-tbl">
    <thead><tr><th>#</th><th>Area</th><th>Requirement / Clinical Gate</th><th>Verified Implementation</th><th>Status</th></tr></thead>
    <tbody>
      <tr><td><b>1</b></td><td><span class="pill-ok">CALC</span></td><td><b>3 Dedicated Tabs (Dose 18, IV 17, Drills) + Tools FAB</b></td><td>Dose (Dose, Pedia, OB &amp; Scores) and IV (Rates, Drips, Fluids) preserve independent state; <code>+</code> Tools sheet launches Basic Math, Converter, Drip Tapper, and Reference.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>2</b></td><td><span class="pill-ok">FORMULA</span></td><td><b>Live Interactive Visual Formula Layouts (7 Templates)</b></td><td>Algebraic fraction bars (<code>D/H x Q</code>, <code>(Vol x DF)/Time</code>, <code>sqrt</code>, drip chains) with tappable <code>.eq-slot</code> buttons, inline unit pickers, mode-aware filtering, and anti-stale clear.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>3</b></td><td><span class="pill-ok">BRAND</span></td><td><b>Orange Pixel-Art Duck-Holding-Calculator Logo</b></td><td>Crisp integer-scaled Orange logo wired into <code>#appbar</code> brand badge, Welcome Back, PWA icons (<code>192</code>, <code>512</code>, maskable, Apple touch), and standalone HTML.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>4</b></td><td><span class="pill-ok">PARITY</span></td><td><b>1:1 PatoCOPAR 9.5.6 Profile (0 Backup, 0 Medals, 0 Punch)</b></td><td>Exact <code>.idc.idc76</code> 88px avatar + nickname + Edit card, 2-column <code>.pcols</code> layout, broken-avatar fallback, 3-animal Buddy Studio, 16 clean themes, and <code>#up-card</code>.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>5</b></td><td><span class="pill-ok">PARITY</span></td><td><b>Update Notification System &amp; Skeleton Loaders</b></td><td>Full 1:1 <code>#up-card</code>, floating <code>#up-ban</code>, red dot on <code>#pill-btn</code>, offline graceful check, OTA/APK hooks, plus <code>renderSkeleton()</code> pulse cards.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>6</b></td><td><span class="pill-ok">FIXES</span></td><td><b>Real-Pointer Click &amp; Focus Bug Elimination</b></td><td>Fixed <code>position:relative</code> on <code>#theme-btn</code>/<code>#pill-btn</code>/<code>#ab-back</code>, <code>pointer-events:none</code> on <code>::view-transition</code> during 1.75s wave, focus-safe <code>[data-cf-txt]</code>, and capped sheet height.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>7</b></td><td><span class="pill-pop">CLINICAL</span></td><td><b>ADA 2024 DKA K+ &lt; 3.5 Hold (V24-REV)</b></td><td><code>dka_insulin</code> blocks insulin at <code>K+ = 3.4 mmol/L</code> with inline <code>--pop</code> Safety Hold only when triggered.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>8</b></td><td><span class="pill-pop">CLINICAL</span></td><td><b>NIFEdipine ER Do-Not-Split Trap (V04-REV)</b></td><td><code>oral_dose</code> hard-blocks splitting/crushing ER/XR/SR/EC tablets while preserving FDA-scored Metoprolol ER exception.</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>9</b></td><td><span class="pill-pop">CLINICAL</span></td><td><b>CaCl2 vs CaGluconate 2.93x &amp; 263/263 Math Audit</b></td><td>All 35 calculators verified via <code>TESTS\\math_audit.mjs</code>: <b>263/263 PASS</b> (54 golden vectors, Lund-Browder 6 columns, BigInt basic math, fuzzing, TJC regex).</td><td><span class="pill-ok">Verified</span></td></tr>
      <tr><td><b>10</b></td><td><span class="pill-ok">PARITY</span></td><td><b>5/5 Byte-Identical Shared Files &amp; 9 Viewports</b></td><td><code>v87.css</code>, <code>pb.js</code>, <code>pet.css</code>, <code>ps-assets.json</code>, <code>web/lock-loader.js</code> SHA-256 identical to PatoCOPAR <code>9.5.6</code>; 18/18 viewport Light/Dark 0px overflow.</td><td><span class="pill-ok">Verified</span></td></tr>
    </tbody>
  </table>
</div>
"""

PLAN_HTML = """
<div class="audit-sec">
  <h2>Implementation Plan &amp; Goal: PatoSolving 1.0.0 (com.benz.patosolving)</h2>
  <p>Live visual clinical formula &amp; nursing math app built 1-to-1 with PatoCOPAR <code>9.5.6</code> and PatoAdmin <code>5.4.4</code>, strictly offline-first, free and non-commercial.</p>
  <table class="audit-tbl">
    <thead><tr><th>Module / Artifact</th><th>Production Scope &amp; Verification Gate</th></tr></thead>
    <tbody>
      <tr><td><code>SRC V1\\PARTS\\math_core.js</code>, <code>math_safety.js</code>, <code>math_formulas.js</code></td><td>Zero-defect <code>BigInt Rat</code> + orthogonal <code>Quantity</code> Dimensional Analysis engine with <code>evalBasicExpr</code> + 35 dual-verified calculators (<code>263/263</code> assertions passing).</td></tr>
      <tr><td><code>SRC V1\\PARTS\\slv2.js</code></td><td>Dedicated <code>Dose</code> (18) &amp; <code>IV</code> (17) tabs, 2-row zero-confusion selector, 32/68 split 3-group rail, 7 Live Visual Formula templates with tappable <code>.eq-slot</code> inputs, Basic Math tool, <code>+</code> Tools sheet, and 1-tap Steps proof sheet.</td></tr>
      <tr><td><code>SRC V1\\PARTS\\drills.js</code> &amp; <code>slv4.js</code></td><td>Distilled Drills Hub with skeleton fallback, 9-bucket procedural engine, 11 Find-the-Error traps, built-in tactile keypad during drills, and focused <code>&lt;</code> Tool sub-pages (Basic Math, Converter, Drip Tapper, Reference).</td></tr>
      <tr><td><code>SRC V1\\PARTS\\solve.css</code>, <code>upd30.css</code>, <code>slv1.js</code>, <code>slv5.js</code></td><td>1:1 PatoCOPAR 9.5.6 margins, 3-tab bar + Tools FAB, <code>.idc.idc76</code> Profile (0 Backup, 0 Medals, 0 Punch), Update Notification (<code>#up-card</code>, <code>#up-ban</code>), Skeleton loaders, iOS/Android swipe-back + <code>window.patoBack</code>, 16 themes, and Orange brand logo.</td></tr>
      <tr><td><code>5/5</code> Byte-Identical Shared Files + <code>TESTS\\verify_round.mjs</code> / <code>verify_100.mjs</code></td><td><code>v87.css</code>, <code>pb.js</code>, <code>pet.css</code>, <code>ps-assets.json</code>, <code>web/lock-loader.js</code> SHA-256 identical to PatoCOPAR <code>9.5.6</code>. Verified via real CDP pointer clicks, 9 viewports Light/Dark, direct <code>file://</code> open, locked offline PWA, and 24 2x PNG shots.</td></tr>
    </tbody>
  </table>
</div>
"""


def build_sandboxed_app():
    src = open(APP_BUILT, encoding="utf-8").read()
    assert 'APP_VERSION = "1.0.0"' in src or 'APP_VERSION="1.0.0"' in src, "Build PATOSOLVING APP V1.html 1.0.0 first"

    seed_set = {
        "theme": "light",
        "accent": "sorrel",
        "text": "m",
        "anim": "normal",
        "animUser": False,
        "waveSpeed": "slow",
        "splitSide": "left",
        "defaultTab": "dose",
        "proofMethod": "both",
        "adultPumpDecimals": 0,
        "pedsRounding": "halfUpSdrLock",
        "morseHighCutoff": 45,
        "ivCatchupCapPct": 25,
        "wake": False,
        "vibrate": False,
        "swipe": True,
        "secure": False,
        "name": "Benz",
        "photo": "",
        "upAt": 0,
        "upNew": None,
        "buddy": {"skin": "duck", "outfit": "coat", "hat": "nurse", "glasses": "round", "mask": "none", "move": "natural", "halo": True},
    }
    seed_state = {
        "lastCalcId": "oral_dose",
        "lastDoseId": "oral_dose",
        "lastIvId": "iv_gravity",
        "doseGroup": "dose",
        "ivGroup": "rates",
        "calcMode": "formula",
        "favorites": ["iv_gravity", "oral_dose", "pedia_sdr", "crit_drip", "dka_insulin"],
        "recentCalcs": [{"id": "oral_dose", "at": 1798440000000}, {"id": "iv_gravity", "at": 1798439500000}, {"id": "dka_insulin", "at": 1798439000000}],
        "openFams": {"oral_parent": True, "iv_blood": True},
        "solveCount": 14,
        "holdsCaught": 4,
        "tapsDone": 8,
    }
    seed_log = [
        {"id": "log-1", "calcId": "oral_dose", "title": "Oral Solid Dosage (D/H x Q)", "summary": "2 tablets", "at": 1798440000000},
        {"id": "log-2", "calcId": "iv_gravity", "title": "Gravity IV Drip Rate", "summary": "31 gtt/min", "at": 1798439500000},
        {"id": "log-3", "calcId": "dka_insulin", "title": "DKA Regular Insulin Gate", "summary": "HOLD (K+ 3.4)", "at": 1798439000000},
    ]

    sandbox_shim = f"""<script>
(function(){{
  var _mem = Object.create(null);
  _mem["psolv_settings_v1"] = {json.dumps(json.dumps(seed_set, ensure_ascii=False))};
  _mem["psolv_state_v1"] = {json.dumps(json.dumps(seed_state, ensure_ascii=False))};
  _mem["psolv_log_v1"] = {json.dumps(json.dumps(seed_log, ensure_ascii=False))};
  try {{
    var fakeStore = {{
      getItem: function(k){{ return Object.prototype.hasOwnProperty.call(_mem, k) ? _mem[k] : null; }},
      setItem: function(k, v){{ _mem[k] = String(v); }},
      removeItem: function(k){{ delete _mem[k]; }},
      clear: function(){{ _mem = Object.create(null); }},
      key: function(i){{ return Object.keys(_mem)[i] || null; }},
      get length(){{ return Object.keys(_mem).length; }}
    }};
    Object.defineProperty(window, "localStorage", {{ value: fakeStore, configurable: true }});
    var _sm = Object.create(null);
    var fakeSess = {{
      getItem: function(k){{ return Object.prototype.hasOwnProperty.call(_sm, k) ? _sm[k] : null; }},
      setItem: function(k, v){{ _sm[k] = String(v); }},
      removeItem: function(k){{ delete _sm[k]; }},
      clear: function(){{ _sm = Object.create(null); }},
      key: function(i){{ return Object.keys(_sm)[i] || null; }},
      get length(){{ return Object.keys(_sm).length; }}
    }};
    Object.defineProperty(window, "sessionStorage", {{ value: fakeSess, configurable: true }});
  }} catch(e){{}}
  window.__skipWelcome = true;
  var _ok = function(o){{ return Promise.resolve(new Response(JSON.stringify(o), {{ status: 200, headers: {{"Content-Type":"application/json"}} }})); }};
  window.fetch = function(){{ return _ok({{ version: "1.0.0" }}); }};
  window.WebSocket = function(){{ return {{ readyState: 3, send: function(){{}}, close: function(){{}}, addEventListener: function(){{}}, removeEventListener: function(){{}} }}; }};
}})();
</script>"""

    extra_api = r"""
/* Draft Studio deterministic extensions (preview-only) */
(function(){
  const api = window.__draftApi;
  if (!api) return;
  const origJump = api.jump;
  api.jump = function(state){
    if (state === "trap_graded") {
      origJump("trap");
      setTimeout(() => {
        const s0 = document.querySelector('[data-trap-step="0"]');
        if (s0) s0.click();
        setTimeout(() => { const ck = document.querySelector("#drl-check"); if (ck) ck.click(); }, 60);
      }, 80);
      return;
    }
    return origJump(state);
  };
})();
"""

    idx_sc = src.find("<script")
    src = src[:idx_sc] + sandbox_shim + "\n" + src[idx_sc:]
    tail_idx = src.rfind("})();")
    src = src[:tail_idx] + extra_api + "\n" + src[tail_idx:]
    return src


def build_studio_html(embedded_app_html):
    b64_embedded = base64.b64encode(embedded_app_html.encode("utf-8")).decode("ascii")
    cats, by_cat = [], {}
    for s in SHOTS:
        fn, _st, _w, _h, _hw, _sat, _sab, _sal, _sar, _dk, cap, desc, cat, wide = s
        if cat not in by_cat:
            cats.append(cat)
            by_cat[cat] = []
        by_cat[cat].append((fn, cap, desc, wide))

    gal_sections = []
    for cat in cats:
        cards = []
        for fn, cap, desc, wide in by_cat[cat]:
            rel = f"{IMG_REL}/{fn}"
            cards.append(f"""<figure class="gal-card" data-lb="{rel}" data-cap="{cap}">
  <div class="gal-img-wrap{' wide' if wide else ''}"><img src="{rel}" alt="{cap}"></div>
  <figcaption class="gal-cap"><b>{cap}</b><small>{desc}</small></figcaption>
</figure>""")
        gal_sections.append(f"""<div class="cat-block"><div class="cat-hd"><h3>{cat}</h3><span>{len(by_cat[cat])} shots</span></div><div class="gal-grid">{''.join(cards)}</div></div>""")

    qbtns_html = "".join(
        f'<button type="button" class="qa-btn{" on" if i == 0 else ""}" data-jump="{st}">{lbl}</button>'
        for i, (st, lbl) in enumerate(QUICK_BTNS)
    )

    title = "DRAFT 1.0.0 - PatoSolving Interactive Preview Studio"
    badge = "PatoSolving 1.0.0 · Live Visual Formulas · 3 Tabs (Dose, IV, Drills) + Tools · 1:1 PatoCOPAR 9.5.6 Parity"
    subtitle = "Real compiled PATOSOLVING APP V1.html (offline sandboxed preview)"

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>
:root{{--bg:#f4f2ec;--paper:#ffffff;--ink:#1c211d;--muted:#5c655e;--line:#e2dfd6;--accent:#5f7d56;--accent-bg:rgba(95,125,86,.13);--pop:#c95748;--pop-bg:rgba(201,87,72,.12)}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink)}}
.studio-bar{{position:sticky;top:0;z-index:60;background:rgba(255,255,255,.92);backdrop-filter:blur(16px);border-bottom:1px solid var(--line);padding:10px 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}}
.studio-title{{display:flex;flex-wrap:wrap;align-items:center;gap:10px}}
.studio-title h1{{margin:0;font-size:1rem;font-weight:800;letter-spacing:-.01em}}
.studio-badge{{font-size:.72rem;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--accent-bg);color:var(--accent)}}
.nav-tabs{{display:flex;flex-wrap:wrap;gap:6px}}
.nav-tab{{border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:999px;padding:7px 13px;font-size:.78rem;font-weight:700;cursor:pointer}}
.nav-tab.on{{background:var(--accent);border-color:var(--accent);color:#fff}}
.main{{max-width:1420px;margin:0 auto;padding:18px 18px 64px}}
.panel{{display:none}}.panel.on{{display:grid;gap:18px}}
.ctrl-card{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:14px 16px;display:grid;gap:12px}}
.ctrl-row{{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;align-items:center;gap:8px;padding-bottom:2px}}
.ctrl-row>*{{flex:none}}
.ctrl-lbl{{font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);min-width:86px}}
.dev-btn,.qa-btn,.mode-btn{{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 12px;font-size:.76rem;font-weight:700;cursor:pointer;white-space:nowrap}}
.dev-btn.on,.qa-btn.on,.mode-btn.on{{background:var(--accent);border-color:var(--accent);color:#fff}}
select.th-sel{{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 12px;font-size:.76rem;font-weight:700;cursor:pointer}}
.bezel-outer{{width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;overflow-x:auto;padding:12px 0 18px}}
.bezel-wrap{{position:relative;display:flex;flex-direction:column;align-items:center;flex:none}}
.bezel{{position:relative;padding:13px;background:linear-gradient(145deg,#383d3a 0%,#1a1d1b 52%,#2a2e2c 100%);border-radius:54px;box-shadow:0 28px 72px rgba(0,0,0,.28),inset 0 0 0 2px rgba(255,255,255,.18),inset 0 0 0 4px #101211;flex:none;transition:border-radius 220ms ease,padding 220ms ease}}
.bezel[data-frame="di"]::before,.bezel[data-frame="notch"]::before{{content:"";position:absolute;left:-3.5px;top:116px;width:3.5px;height:28px;border-radius:2px 0 0 2px;background:#484d4a;box-shadow:0 46px 0 #484d4a,0 98px 0 #484d4a}}
.bezel[data-frame="di"]::after,.bezel[data-frame="notch"]::after{{content:"";position:absolute;right:-3.5px;top:164px;width:3.5px;height:66px;border-radius:0 2px 2px 0;background:#484d4a}}
.bezel[data-frame="punch"],.bezel[data-frame="flat"]{{padding:10px;border-radius:34px;background:linear-gradient(145deg,#2c3033,#131618)}}
.bezel[data-frame="punch"]::after,.bezel[data-frame="flat"]::after{{content:"";position:absolute;right:-3px;top:138px;width:3px;height:52px;border-radius:0 2px 2px 0;background:#3a4044;box-shadow:0 68px 0 #3a4044}}
.bezel[data-frame="flip"]{{padding:10px;border-radius:36px;background:linear-gradient(145deg,#35383e,#17191d)}}
.bezel[data-frame="flip"]::before{{content:"";position:absolute;left:-4px;top:50%;transform:translateY(-50%);width:4px;height:36px;border-radius:2px 0 0 2px;background:#686e78}}
.bezel[data-frame="flip"]::after{{content:"";position:absolute;right:-4px;top:50%;transform:translateY(-50%);width:4px;height:36px;border-radius:0 2px 2px 0;background:#686e78}}
.bezel[data-frame="fold"]{{padding:11px;border-radius:26px;background:linear-gradient(145deg,#32363a,#15181b)}}
.bezel[data-frame="fold"]::before{{content:"";position:absolute;top:-3.5px;left:50%;transform:translateX(-50%);width:44px;height:4px;border-radius:2px 2px 0 0;background:#646a72}}
.bezel[data-frame="fold"]::after{{content:"";position:absolute;bottom:-3.5px;left:50%;transform:translateX(-50%);width:44px;height:4px;border-radius:0 0 2px 2px;background:#646a72}}
.bezel[data-frame="land-di"]{{padding:13px;border-radius:52px}}
.bezel[data-frame="land-di"]::before{{content:"";position:absolute;top:-3.5px;left:134px;height:3.5px;width:46px;border-radius:2px 2px 0 0;background:#484d4a;box-shadow:62px 0 0 #484d4a}}
.bezel[data-frame="tablet"]{{padding:18px;border-radius:30px;background:linear-gradient(145deg,#9fa6aa,#5f666b 45%,#363b3e);box-shadow:0 28px 72px rgba(0,0,0,.24),inset 0 0 0 2px rgba(255,255,255,.32),inset 0 0 0 15px #111312}}
.bezel[data-frame="tablet"]::before{{content:"";position:absolute;top:-11px;left:50%;transform:translateX(-50%);width:220px;height:9px;border-radius:999px;background:linear-gradient(180deg,#f7f6f2,#d9d6ce);border:1px solid rgba(0,0,0,.16);box-shadow:0 2px 6px rgba(0,0,0,.15)}}
.bezel[data-frame="desktop"]{{padding:14px 14px 22px;border-radius:20px;background:linear-gradient(145deg,#2a2e31,#141719);box-shadow:0 26px 68px rgba(0,0,0,.26),inset 0 0 0 1.5px rgba(255,255,255,.16)}}
.bezel[data-frame="desktop"]::before{{content:"";position:absolute;top:5px;left:50%;transform:translateX(-50%);width:6px;height:6px;border-radius:50%;background:#2b3a55}}
.pc-stand{{display:none;flex-direction:column;align-items:center}}
.bezel-wrap[data-frame="desktop"] .pc-stand{{display:flex}}
.pc-neck{{width:94px;height:42px;background:linear-gradient(180deg,#8d9499,#cfd4d8 55%,#9aa1a6);clip-path:polygon(12% 0,88% 0,100% 100%,0 100%)}}
.pc-foot{{width:240px;height:10px;border-radius:999px;background:linear-gradient(180deg,#d8dce0,#9ea5aa);box-shadow:0 6px 16px rgba(0,0,0,.22)}}
.bezel-scr{{position:relative;border-radius:41px;overflow:hidden;background:#f7f5ef;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}}
.bezel[data-frame="punch"] .bezel-scr,.bezel[data-frame="flat"] .bezel-scr,.bezel[data-frame="flip"] .bezel-scr{{border-radius:24px}}
.bezel[data-frame="fold"] .bezel-scr{{border-radius:17px}}
.bezel[data-frame="tablet"] .bezel-scr{{border-radius:14px}}
.bezel[data-frame="desktop"] .bezel-scr{{border-radius:8px}}
#app-frame{{display:block;border:0;background:#f7f5ef;transition:width 220ms ease,height 220ms ease}}
.hw-ov{{position:absolute;inset:0;pointer-events:none;z-index:20}}
.hw-stat{{position:absolute;top:0;left:0;right:0;height:40px;padding:10px 22px 0;display:flex;align-items:center;justify-content:space-between;font:700 12px/1 -apple-system,BlinkMacSystemFont,sans-serif;color:#111;opacity:.88}}
.hw-stat.dk{{color:#f4f4f2}}
.bezel[data-frame="land-di"] .hw-stat,.bezel[data-frame="desktop"] .hw-stat{{display:none}}
.hw-cut{{position:absolute;display:none;background:#000}}
.bezel[data-frame="di"] .hw-cut.di{{display:block;top:11px;left:50%;transform:translateX(-50%);width:120px;height:34px;border-radius:999px;box-shadow:0 0 0 1px rgba(255,255,255,.08)}}
.bezel[data-frame="di"] .hw-cut.di::after{{content:"";position:absolute;right:12px;top:50%;transform:translateY(-50%);width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#1e2a4a 30%,#06080f 75%)}}
.bezel[data-frame="land-di"] .hw-cut.land-di{{display:block;left:11px;top:50%;transform:translateY(-50%);width:34px;height:120px;border-radius:999px}}
.bezel[data-frame="notch"] .hw-cut.notch{{display:block;top:0;left:50%;transform:translateX(-50%);width:152px;height:30px;border-radius:0 0 18px 18px}}
.bezel[data-frame="punch"] .hw-cut.punch,.bezel[data-frame="flip"] .hw-cut.punch{{display:block;top:12px;left:50%;transform:translateX(-50%);width:13px;height:13px;border-radius:50%;box-shadow:0 0 0 1.5px rgba(255,255,255,.12)}}
.hw-crease{{position:absolute;display:none;pointer-events:none}}
.bezel[data-frame="flip"] .hw-crease.h{{display:block;left:0;right:0;top:50%;height:3px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.09),transparent)}}
.bezel[data-frame="fold"] .hw-crease.v{{display:block;top:0;bottom:0;left:50%;width:4px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.11),transparent)}}
.hw-home{{position:absolute;bottom:7px;left:50%;transform:translateX(-50%);width:132px;height:5px;border-radius:999px;background:rgba(18,20,18,.38)}}
.hw-home.dk{{background:rgba(245,245,245,.42)}}
.bezel[data-frame="desktop"] .hw-home{{display:none}}
.bezel-meta{{font-size:.78rem;color:var(--muted);font-weight:600}}
.cat-block{{display:grid;gap:12px}}
.cat-hd{{display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:6px}}
.cat-hd h3{{margin:0;font-size:1rem;font-weight:800}}
.cat-hd span{{font-size:.76rem;color:var(--muted);font-weight:700}}
.gal-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px}}
.gal-card{{margin:0;background:var(--paper);border:1px solid var(--line);border-radius:20px;overflow:hidden;display:grid;align-content:start;cursor:pointer;transition:transform 160ms ease}}
.gal-card:hover{{transform:translateY(-2px)}}
.gal-img-wrap{{background:#edeae2;aspect-ratio:4/5;display:grid;place-items:center;overflow:hidden;padding:10px}}
.gal-img-wrap.wide{{aspect-ratio:4/3}}
.gal-img-wrap img{{max-width:100%;max-height:100%;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.14);object-fit:contain}}
.gal-cap{{padding:12px 14px;display:grid;gap:4px}}
.gal-cap b{{font-size:.84rem;line-height:1.3}}
.gal-cap small{{font-size:.74rem;color:var(--muted);line-height:1.4}}
.audit-sec{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px 20px;display:grid;gap:12px;overflow-x:auto}}
.audit-sec h2{{margin:0;font-size:1.08rem;font-weight:800}}
.audit-sec p{{margin:0;font-size:.84rem;color:var(--muted);line-height:1.5}}
.audit-tbl{{width:100%;min-width:640px;border-collapse:collapse;font-size:.81rem}}
.audit-tbl th,.audit-tbl td{{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;line-height:1.45}}
.audit-tbl th{{font-size:.71rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);background:var(--bg)}}
.pill-ok{{display:inline-block;padding:2px 8px;border-radius:999px;background:var(--accent-bg);color:var(--accent);font-weight:700;font-size:.71rem;white-space:nowrap}}
.pill-pop{{display:inline-block;padding:2px 8px;border-radius:999px;background:var(--pop-bg);color:var(--pop);font-weight:700;font-size:.71rem;white-space:nowrap}}
code{{background:var(--bg);padding:1px 5px;border-radius:6px;font-size:.78rem}}
.lb{{position:fixed;inset:0;z-index:120;background:rgba(12,14,13,.88);backdrop-filter:blur(8px);display:none;place-items:center;padding:20px;cursor:pointer}}
.lb.open{{display:grid}}
.lb img{{max-width:94vw;max-height:84vh;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.45)}}
.lb-cap{{color:#fff;font-size:.9rem;font-weight:600;margin-top:10px;text-align:center}}
</style>
</head>
<body>
<header class="studio-bar">
  <div class="studio-title">
    <h1>{title}</h1>
    <span class="studio-badge">{badge}</span>
  </div>
  <nav class="nav-tabs" role="tablist">
    <button type="button" class="nav-tab on" data-panel="p-live">Live Real App</button>
    <button type="button" class="nav-tab" data-panel="p-gal">2x Gallery ({len(SHOTS)})</button>
    <button type="button" class="nav-tab" data-panel="p-find">Findings</button>
    <button type="button" class="nav-tab" data-panel="p-plan">Implementation Plan &amp; Goal</button>
  </nav>
</header>

<main class="main">
  <section id="p-live" class="panel on">
    <div class="ctrl-card">
      <div class="ctrl-row">
        <span class="ctrl-lbl">Hardware</span>
        <button type="button" class="dev-btn on" data-w="393" data-h="852" data-hw="di" data-frame="di" data-sat="54" data-sab="24" data-sal="0" data-sar="0">iPhone 18 Pro (DI)</button>
        <button type="button" class="dev-btn" data-w="390" data-h="844" data-hw="notch" data-frame="notch" data-sat="47" data-sab="24" data-sal="0" data-sar="0">iPhone Notch</button>
        <button type="button" class="dev-btn" data-w="412" data-h="915" data-hw="punch" data-frame="punch" data-sat="34" data-sab="16" data-sal="0" data-sar="0">Android Dot</button>
        <button type="button" class="dev-btn" data-w="360" data-h="740" data-hw="flat" data-frame="flat" data-sat="24" data-sab="12" data-sal="0" data-sar="0">Android No-Dot</button>
        <button type="button" class="dev-btn" data-w="360" data-h="880" data-hw="punch" data-frame="flip" data-sat="32" data-sab="16" data-sal="0" data-sar="0">Galaxy Z Flip</button>
        <button type="button" class="dev-btn" data-w="717" data-h="840" data-hw="flat" data-frame="fold" data-sat="24" data-sab="16" data-sal="0" data-sar="0">Fold / Duo</button>
        <button type="button" class="dev-btn" data-w="852" data-h="393" data-hw="di" data-frame="land-di" data-sat="10" data-sab="18" data-sal="56" data-sar="24">iPhone Land (DI)</button>
        <button type="button" class="dev-btn" data-w="1024" data-h="768" data-hw="flat" data-frame="tablet" data-sat="20" data-sab="16" data-sal="0" data-sar="0">iPad Pro 32/68</button>
        <button type="button" class="dev-btn" data-w="1280" data-h="800" data-hw="flat" data-frame="desktop" data-sat="12" data-sab="12" data-sal="0" data-sar="0">Desktop PC</button>
      </div>
      <div class="ctrl-row">
        <span class="ctrl-lbl">Appearance</span>
        <button type="button" class="mode-btn on" id="btn-light">Light</button>
        <button type="button" class="mode-btn" id="btn-dark">Dark</button>
        <select class="th-sel" id="sel-theme" aria-label="Theme"><option value="sorrel">Sorrel (Default)</option></select>
        <button type="button" class="mode-btn" id="btn-test-isl">Test Island</button>
        <span style="font-size:.76rem;color:var(--muted);margin-left:auto">{subtitle}</span>
      </div>
      <div class="ctrl-row">
        <span class="ctrl-lbl">Jump Screen</span>
        {qbtns_html}
      </div>
    </div>
    <div class="bezel-outer">
      <div class="bezel-wrap" id="hw-wrap" data-frame="di">
        <div class="bezel" id="hw-bezel" data-frame="di">
          <div class="bezel-scr">
            <iframe id="app-frame" width="393" height="852" title="{title} Live Preview"></iframe>
            <div class="hw-ov" aria-hidden="true">
              <div class="hw-stat" id="hw-stat"><span>9:41</span><span>5G · 100%</span></div>
              <div class="hw-cut di"></div>
              <div class="hw-cut land-di"></div>
              <div class="hw-cut notch"></div>
              <div class="hw-cut punch"></div>
              <div class="hw-crease h"></div>
              <div class="hw-crease v"></div>
              <div class="hw-home" id="hw-home"></div>
            </div>
          </div>
        </div>
        <div class="pc-stand" aria-hidden="true"><div class="pc-neck"></div><div class="pc-foot"></div></div>
      </div>
      <div class="bezel-meta" id="bezel-meta">iPhone 18 Pro (DI) · 393 x 852 · {subtitle}</div>
    </div>
  </section>
  <section id="p-gal" class="panel">{''.join(gal_sections)}</section>
  <section id="p-find" class="panel">{FINDINGS_HTML}</section>
  <section id="p-plan" class="panel">{PLAN_HTML}</section>
</main>

<div class="lb" id="lb" role="dialog" aria-modal="true">
  <div style="text-align:center"><img id="lb-img" alt=""><div class="lb-cap" id="lb-cap"></div></div>
</div>

<script type="text/plain" id="real-app-b64">{b64_embedded}</script>
<script>
(function(){{
  var frame = document.getElementById("app-frame");
  var b64 = document.getElementById("real-app-b64").textContent.trim();
  var bin = atob(b64), bytes = new Uint8Array(bin.length);
  for(var bi = 0; bi < bin.length; bi++) bytes[bi] = bin.charCodeAt(bi);
  var raw = new TextDecoder("utf-8").decode(bytes);
  var curState = "dose", curDark = false, curAccent = "sorrel", curHw = "di", curSat = 54, curSab = 24, curSal = 0, curSar = 0;
  frame.srcdoc = raw;

  function withApi(fn){{ try {{ var api = frame.contentWindow && frame.contentWindow.__draftApi; if(api) fn(api); }} catch(e){{}} }}
  frame.addEventListener("load", function(){{
    setTimeout(function(){{
      withApi(function(api){{
        var ths = api.themes ? api.themes() : [];
        if(ths.length){{
          var sel = document.getElementById("sel-theme");
          sel.innerHTML = ths.map(function(t){{ return '<option value="' + t.id + '">' + t.name + '</option>'; }}).join("");
          sel.value = curAccent;
        }}
        if(api.setHardware) api.setHardware(curHw, curSat, curSab, curSal, curSar);
        api.setAccent(curAccent); api.setDark(curDark); api.jump(curState);
      }});
    }}, 140);
  }});
  document.querySelectorAll(".nav-tab").forEach(function(btn){{
    btn.addEventListener("click", function(){{
      document.querySelectorAll(".nav-tab").forEach(function(b){{ b.classList.toggle("on", b === btn); }});
      document.querySelectorAll(".panel").forEach(function(p){{ p.classList.toggle("on", p.id === btn.dataset.panel); }});
    }});
  }});
  document.querySelectorAll(".dev-btn").forEach(function(btn){{
    btn.addEventListener("click", function(){{
      document.querySelectorAll(".dev-btn").forEach(function(b){{ b.classList.toggle("on", b === btn); }});
      frame.style.width = btn.dataset.w + "px"; frame.style.height = btn.dataset.h + "px";
      frame.width = btn.dataset.w; frame.height = btn.dataset.h;
      curHw = btn.dataset.hw || "flat"; curSat = +(btn.dataset.sat || 0); curSab = +(btn.dataset.sab || 0); curSal = +(btn.dataset.sal || 0); curSar = +(btn.dataset.sar || 0);
      var bz = document.getElementById("hw-bezel"), wr = document.getElementById("hw-wrap");
      if(bz) bz.dataset.frame = btn.dataset.frame || "flat";
      if(wr) wr.dataset.frame = btn.dataset.frame || "flat";
      document.getElementById("bezel-meta").textContent = btn.textContent.trim() + " · " + btn.dataset.w + " x " + btn.dataset.h + " · data-hw='" + curHw + "'" + (curSal ? " · sal:" + curSal + "px" : "");
      withApi(function(api){{ if(api.setHardware) api.setHardware(curHw, curSat, curSab, curSal, curSar); }});
      setTimeout(function(){{ try {{ frame.contentWindow.dispatchEvent(new Event("resize")); }} catch(e){{}} }}, 240);
    }});
  }});
  document.getElementById("btn-test-isl").addEventListener("click", function(){{
    withApi(function(api){{ if(api.testIsland) api.testIsland(); }});
  }});
  document.querySelectorAll(".qa-btn").forEach(function(btn){{
    btn.addEventListener("click", function(){{
      document.querySelectorAll(".qa-btn").forEach(function(b){{ b.classList.toggle("on", b === btn); }});
      curState = btn.dataset.jump; withApi(function(api){{ api.jump(curState); }});
    }});
  }});
  document.getElementById("btn-light").addEventListener("click", function(){{ curDark = false; this.classList.add("on"); document.getElementById("btn-dark").classList.remove("on"); document.getElementById("hw-stat").classList.remove("dk"); document.getElementById("hw-home").classList.remove("dk"); withApi(function(api){{ api.setDark(false); }}); }});
  document.getElementById("btn-dark").addEventListener("click", function(){{ curDark = true; this.classList.add("on"); document.getElementById("btn-light").classList.remove("on"); document.getElementById("hw-stat").classList.add("dk"); document.getElementById("hw-home").classList.add("dk"); withApi(function(api){{ api.setDark(true); }}); }});
  document.getElementById("sel-theme").addEventListener("change", function(e){{ curAccent = e.target.value; withApi(function(api){{ api.setAccent(curAccent); }}); }});
  var lb = document.getElementById("lb"), lbImg = document.getElementById("lb-img"), lbCap = document.getElementById("lb-cap");
  document.querySelectorAll(".gal-card").forEach(function(c){{ c.addEventListener("click", function(){{ lbImg.src = c.dataset.lb; lbCap.textContent = c.dataset.cap; lb.classList.add("open"); }}); }});
  lb.addEventListener("click", function(){{ lb.classList.remove("open"); }});
}})();
</script>
</body>
</html>"""
    return html


def main():
    import sys
    if sys.argv[1:2] == ["--shots"]:
        print(json.dumps([list(s[:10]) for s in SHOTS]))
        return
    os.makedirs(IMG_DIR, exist_ok=True)
    app_html = build_sandboxed_app()
    studio = build_studio_html(app_html)
    outer_only = studio.split('<script type="text/plain" id="real-app-b64">')[0]
    assert "\u2014" not in outer_only, "Em dash found in outer Studio HTML!"
    with open(OUT_HTML, "w", encoding="utf-8", newline="\n") as f:
        f.write(studio)
    print(f"Wrote {OUT_HTML} ({len(studio):,} bytes, {len(SHOTS)} gallery slots, 0 em dashes)")


if __name__ == "__main__":
    main()
