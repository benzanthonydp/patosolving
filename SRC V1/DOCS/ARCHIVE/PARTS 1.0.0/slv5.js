/* PatoSolving 1.0.0 slv5.js: 3-Tab Nav (Dose, IV, Drills) + Tools FAB, 1:1 PatoCOPAR 9.5.6 Profile (Avatar + Nickname ONLY, 0 Backup, 0 Punch), Update Notification System, iOS & Android Gestures + History Stack, 5-Scene Welcome Back, Tour, Boot, and __draftApi. */

const MAIN_TABS = [
  ["dose", IC.syringe, "Dose"],
  ["iv", IC.drop, "IV"],
  ["drills", IC.drills, "Drills"]
];
const ROOT_TABS = MAIN_TABS.map(x => x[0]);

let tab = "dose";
let prevMain = "dose";
let pfSub = null;
let navDir = "";
let clTab = "outfit";
let pnVer = "1.0.0";
let pnQ = "";
let faqQ = "";
let faqOpen = {};
let shownSpotKey = null;

/* Categorized Before/After Patch Notes for 1.0.0 */
const PATCH_NOTES = [
  {
    v: "1.0.0",
    date: "Dec 28, 2026",
    cats: [
      {
        name: "Live Visual Formula & Dual Tabs",
        items: [
          {
            t: "Dedicated Dose & IV Tabs + Live Formula Slots",
            b: "All 35 formulas lived inside one picker with flat input boxes.",
            a: "Dose (18) and IV (17) each have 3 crisp pill groups and live algebraic formula slots where every variable is tappable."
          },
          {
            t: "Dual-Method Proof & Safety Holds",
            b: "Dangerous orders like DKA insulin with K+ < 3.5 mmol/L or NIFEdipine ER splitting could slip past.",
            a: "All 35 BSN/PNLE calculators verify Formula (D/H x Q) against Dimensional Analysis with triggered-only HOLD guardrails."
          }
        ]
      },
      {
        name: "Drills, + Tools Sheet & 16 Themes",
        items: [
          {
            t: "3 Focused Tabs + Tools Sheet",
            b: "Utility tools cluttered the primary clinical workspace.",
            a: "Dose, IV, and Drills stay front and center, while Basic Math, Converter, Drip Tapper, and Reference launch cleanly from +."
          },
          {
            t: "PatoCOPAR 9.5.6 Parity & 16 Themes",
            b: "Update alerts, skeleton loading, and swipe-back gestures varied across platforms.",
            a: "Full PatoCOPAR 9.5.6 parity: 16 themes, 5-layer theme wave, OTA update banner, skeleton loaders, and iOS/Android swipe-back."
          }
        ]
      }
    ]
  }
];

const FAQ_ITEMS = [
  { cat: "Safety", q: "Is PatoSolving a replacement for a physician order or pharmacist?", a: "No. Under FDA Jan 2026 CDS Guidance and RA 9173, PatoSolving is an offline educational and double-check aid. Verify every dose against the chart, hospital policy, and your Clinical Instructor or pharmacist." },
  { cat: "Safety", q: "Why does the answer clear when I edit an input?", a: "Clearing stale answers immediately prevents misreading a prior calculation after changing weight, concentration, or time." },
  { cat: "Math", q: "How does Dual-Method Verification work?", a: "Every formula runs exact BigInt fractions through both Clinical Formula (D/H x Q) and Dimensional Analysis. Tap Steps on any result to inspect both proofs." },
  { cat: "Math", q: "How are syringe volumes and pediatric doses rounded?", a: "Volumes under 1 mL round to 0.01 mL (TB syringe), volumes 1 mL and above round to 0.1 mL, gravity drips round to whole gtt/min, and pediatric doses enforce an automatic SDR_max truncation lock." },
  { cat: "Privacy", q: "Does PatoSolving store patient names?", a: "Never. Under RA 10173, all calculations and drill history stay 100% on this device with anonymous initials only." }
];

const VERIFIED_GROUPS = [
  { name: "Dosage, IV & Pediatric Math (M-001 to M-048)", desc: "Curren 12th Ed., Ogden & Fluharty, INS 9th Ed. 2024, AAP 2018 Maintenance IV Fluids, ISMP High-Alert & DERS Guidelines, USP <7> Labeling." },
  { name: "Critical Care, OB & Emergency (M-049 to M-118)", desc: "ADA 2024 Hyperglycemic Crises (K+ < 3.5 mmol/L DKA gate), ABA 2024 Burn Resuscitation, ATLS 11th Ed., RCP NEWS2, AHRQ Morse Fall Scale, WHO/DOH Magnesium Sulfate, WHO IMCI." },
  { name: "Philippine Statutes & Clinical Standards (M-119 to M-153)", desc: "RA 9173, RA 10173, RA 8293 Sec 176.1, DOH PNF, FDA Public-Domain Tall Man Lettering, WHO 24th EML, FDA Jan 2026 CDS Guidance." },
  { name: "Nursing Pedagogy & Error Diagnostics (M-154 to M-170)", desc: "Joint Commission IM.02.02.01 Do-Not-Use List, 3-Domain Medication Calculation Error Taxonomy (Conceptual, Units, Rounding), Leitner spaced retrieval." }
];

/* ---------- Broken-Avatar Capture Fallback (PatoCOPAR 9.5.6 app2.js:1253) ---------- */
document.addEventListener("error", e => {
  const img = e.target;
  if (img && img.tagName === "IMG" && img.closest(".avatar-btn,.phc,.idc76-av")) {
    img.outerHTML = ico(IC.user, img.closest(".avatar-btn") ? undefined : 42);
  }
}, true);

/* ---------- 1:1 PatoCOPAR 9.5.6 Update Notification System ---------- */
let upSt = { k: "idle" }; /* idle | checking | new | same | fail */
let upProg = null, upCreepT = 0, upStallT = 0;
let upDis = false, upBooted = false, upGoT = 0;

const upCmp = (a, b) => {
  const x = String(a).split(".").map(Number);
  const y = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d < 0 ? -1 : 1;
  }
  return 0;
};

const upCanNative = () => !!(window.PatoAndroid && (typeof PatoAndroid.otaUpdate === "function" || typeof PatoAndroid.installApk === "function"));

function upStopCreep() {
  if (upCreepT) { clearInterval(upCreepT); upCreepT = 0; }
  if (upStallT) { clearTimeout(upStallT); upStallT = 0; }
}

function upArmStall() {
  clearTimeout(upStallT);
  upStallT = setTimeout(() => {
    if (!upProg || upProg.state === "installer" || upProg.state === "reloading") return;
    upStopCreep(); upProg = null; upPaint();
    islandPush("Update timed out", { sub: "Check your internet and tap Update now to retry.", tone: "bad" });
  }, 25000);
}

function upStartCreep(kind) {
  upStopCreep();
  upProg = { kind, pct: 4, state: "connecting", real: false };
  upPaint(); upArmStall();
  upCreepT = setInterval(() => {
    if (!upProg || upProg.real || (upProg.state !== "connecting" && upProg.state !== "downloading")) {
      clearInterval(upCreepT); upCreepT = 0; return;
    }
    const step = upProg.pct < 20 ? 3 : upProg.pct < 45 ? 2 : 1;
    if (upProg.pct < 72) { upProg.pct = Math.min(72, upProg.pct + step); upPaint(); }
  }, 420);
}

function upProgHTML() {
  if (!upProg) return "";
  const isOta = upProg.kind === "ota" || upProg.kind === "web";
  const map = {
    connecting: "Connecting to update server...",
    downloading: isOta ? "Downloading in-app update..." : "Downloading update...",
    verifying: "Verifying signature...",
    reloading: "Applying update inside app...",
    permission: "Allow install permission, then return",
    installer: "Opening installer...",
    error: "Update failed. Try again."
  };
  const tx = map[upProg.state] || "Updating...";
  const pct = Math.max(0, Math.min(100, Math.round(upProg.pct || 0)));
  const kb = isOta && upProg.state === "downloading" && pct > 0 && pct < 100 ? ` (${Math.round(pct * 1.9)} / 190 KB)` : "";
  return `<div class="up-prog"><div class="up-bar live"><i style="width:${pct}%"></i></div><div class="up-ptx"><span>${esc(tx + kb)}</span><span>${pct}%</span></div></div>`;
}

function startInAppUpdate() {
  if (window.__patoWeb) {
    upStopCreep();
    upProg = { kind: "web", pct: 60, state: "reloading" };
    upPaint();
    try {
      if (typeof window.__patoApplyUpdate === "function") window.__patoApplyUpdate();
      else location.reload();
    } catch (_) { location.reload(); }
    return true;
  }
  if (window.PatoAndroid && upCanNative()) {
    const sc = typeof PatoAndroid.shellCode === "function" ? Number(PatoAndroid.shellCode()) || 0 : 0;
    const needShell = Number(upSt.shellMin) || 0;
    if (upSt.ota && typeof PatoAndroid.otaUpdate === "function" && (!needShell || sc >= needShell)) {
      upStartCreep("ota");
      if (PatoAndroid.otaUpdate(upSt.ota, upSt.otaSha || "", upSt.v || "")) return true;
      upStopCreep(); upProg = null; upPaint();
    }
    if (upSt.apk && typeof PatoAndroid.installApk === "function") {
      upStartCreep("apk");
      if (PatoAndroid.installApk(upSt.apk, upSt.apkSha || "")) return true;
      upStopCreep(); upProg = null; upPaint();
    }
  }
  if (upSt.apk) window.open(upSt.apk, "_blank", "noopener");
  return false;
}

window.patoUpProg = function (kind, pct, state) {
  const n = Number(pct) || 0, st = String(state || "downloading");
  if (st === "error") {
    upStopCreep(); upProg = null; upPaint();
    islandPush("Update failed", { sub: "Check your connection and try again.", tone: "bad" });
    return;
  }
  if (st === "downloading" && n <= 3 && upProg && upProg.state === "connecting") return;
  if (upCreepT) { clearInterval(upCreepT); upCreepT = 0; }
  upArmStall();
  const prevPct = upProg && st === "downloading" && upProg.real ? (upProg.pct || 0) : 0;
  upProg = { kind, pct: st === "downloading" ? Math.max(prevPct, n) : n, state: st, real: true };
  upPaint();
  if (st === "installer" || st === "reloading") {
    clearTimeout(upStallT); upStallT = 0;
    if (st === "installer") setTimeout(() => { upProg = null; upPaint(); }, 3500);
  }
};

function upInner() {
  const web = !!window.__patoWeb;
  const nat = upCanNative();
  const kind = web ? "iPhone / web" : /Android/i.test(navigator.userAgent || "") ? "Android app" : "App file";
  const s = upSt;
  let note = "";
  if (s.k === "checking") {
    note = typeof renderSkeleton === "function"
      ? renderSkeleton("update")
      : '<div class="up-n" aria-hidden="true"><span class="sk pill" style="height:12px;width:55%"></span></div>';
  } else if (s.k === "new") {
    const extra = s.notes ? ` ${esc(s.notes)}` : "";
    if (web || nat) {
      note = `<div class="up-n"><span><b>${esc(s.v)} is ready.</b> Updates directly inside the app. Your data stays safe.${extra}</span></div>${upProgHTML()}<div class="up-act"><button type="button" class="btn sm" id="up-apply"${upProg ? " disabled" : ""}>${upProg ? "Updating..." : "Update now"}</button></div>`;
    } else {
      const apkHref = s.apk || (typeof APK_URL === "string" ? APK_URL : "");
      note = `<div class="up-n"><span><b>${esc(s.v)} is out.</b> Install the new APK to get the latest clinical build.${extra}</span></div>${apkHref ? `<div class="up-act"><a class="btn sm" id="up-get" href="${esc(apkHref)}" target="_blank" rel="noopener">Download the APK</a><button type="button" class="btn ghost sm" id="up-copy">Copy link</button></div>${s.show ? `<input class="up-link" id="up-link" type="text" readonly value="${esc(apkHref)}" aria-label="Link">` : ""}` : ""}`;
    }
  } else if (s.k === "same" && s.tap) {
    note = '<div class="up-n ok"><span>You have the latest version.</span></div>';
  } else if (s.k === "fail") {
    note = `<div class="up-n warn"><span>${s.why === "offline" ? "No internet. Connect to the internet and try again." : "Can't reach the update site. Your internet works, but GitHub did not answer. Try again in a minute."}</span></div>`;
  }
  return `<button type="button" class="prow" id="up-check" aria-label="PatoSolving ${esc(APP_VERSION)}, ${kind}. ${s.k === "checking" ? "Checking" : "Check for update"}"${s.k === "checking" ? " disabled" : ""}><span class="pst">${ico(IC.dn, 18)}</span><span><b>PatoSolving ${esc(APP_VERSION)}</b><small>${s.k === "checking" ? "Checking..." : "Check for update"}</small></span>${ico(IC.chev, 18)}</button>${note}<button type="button" class="prow" id="up-notes"><span class="pst">${ico(IC.list, 18)}</span><span><b>Patch notes</b><small>What changed in ${esc(APP_VERSION)}</small></span>${ico(IC.chev, 18)}</button>`;
}

function upBan() {
  let b = $("#up-ban");
  const on = upSt.k === "new";
  const pb = $("#pill-btn");
  const d = pb && pb.querySelector('.cm-dot[data-up="1"]');
  if (pb && on && !d) pb.insertAdjacentHTML("beforeend", '<i class="cm-dot" data-up="1" aria-hidden="true"></i>');
  else if (d && !on) d.remove();
  if (!on || upDis) { if (b) b.remove(); return; }
  const web = !!window.__patoWeb, nat = upCanNative();
  const go = web || nat || !upSt.apk
    ? `<button type="button" class="btn sm" id="up-ban-go"${upProg ? " disabled" : ""}>${upProg ? Math.round(upProg.pct || 0) + "%" : "Update"}</button>`
    : `<a class="btn sm" href="${esc(upSt.apk)}" target="_blank" rel="noopener">Update</a>`;
  const tb = $("#tabbar");
  if (!b && tb) {
    b = document.createElement("div");
    b.id = "up-ban";
    b.setAttribute("role", "status");
    tb.insertAdjacentElement("afterend", b);
  }
  if (!b) return;
  const sub = upSt.notes ? `<small>v${esc(upSt.v)} · ${esc(upSt.notes)}</small>` : (upSt.v ? `<small>Version ${esc(upSt.v)}</small>` : "");
  b.innerHTML = `<span class="ub-i">${ico(IC.dn, 22)}</span><span class="ub-t"><b>${upProg ? "Updating..." : "Update available"}</b>${sub}</span>${go}<button type="button" class="ub-x" id="up-ban-x" aria-label="Close">${ico(IC.close, 16)}</button>`;
}

function upPaint() {
  const c = $("#up-card");
  if (c) c.innerHTML = upInner();
  upBan();
}

async function upFetch(url) {
  const ac = new AbortController();
  const tm = setTimeout(() => ac.abort(), 12000);
  try {
    const r = await fetch(url + "?t=" + Date.now(), { cache: "no-store", signal: ac.signal });
    if (!r.ok) throw Object.assign(new Error("status"), { site: true });
    const j = await r.json();
    const v = j && typeof j.version === "string" ? j.version.trim() : "";
    if (!/^\d+(\.\d+)*$/.test(v)) throw Object.assign(new Error("version"), { site: true });
    return { j, v };
  } catch (e) {
    if (e && (e.name === "AbortError" || e.name === "SyntaxError")) e.site = true;
    throw e;
  } finally {
    clearTimeout(tm);
  }
}

async function upCheck(auto) {
  if (upSt.k === "checking") return;
  const was = upSt;
  if (!auto) { upSt = { k: "checking" }; upPaint(); }
  const url = window.__patoWeb ? "./version.json" : (typeof UPDATE_URL === "string" ? UPDATE_URL : "https://benzanthonydp.github.io/patosolving/version.json");
  let res = null, err = null;
  for (let n = 0; n < 2 && !res; n++) {
    if (navigator.onLine === false) { err = { off: true }; break; }
    try { res = await upFetch(url); } catch (e) {
      err = e;
      if (navigator.onLine === false) { err = { off: true }; break; }
      if (n === 0) await new Promise(r => setTimeout(r, 800));
    }
  }
  if (auto && !res) { upSt = was; return; }
  if (res) {
    settings.upAt = Date.now();
    saveSet();
    if (typeof PB !== "undefined" && typeof PB.speed === "function") PB.speed(upCmp(APP_VERSION, res.v) > 0);
    const { j, v } = res;
    upSt = upCmp(v, APP_VERSION) > 0
      ? {
          k: "new",
          v,
          apk: typeof j.apk === "string" && /^https:\/\//.test(j.apk) ? j.apk : "",
          apkSha: typeof j.apkSha === "string" ? j.apkSha : "",
          ota: typeof j.ota === "string" && /^https:\/\//.test(j.ota) ? j.ota : "",
          otaSha: typeof j.otaSha === "string" ? j.otaSha : "",
          shellMin: Number(j.shellMin) || 0,
          notes: typeof j.notes === "string" ? j.notes : ""
        }
      : { k: "same", tap: !auto || (was.k === "same" && !!was.tap) };
    settings.upNew = upSt.k === "new"
      ? { v: upSt.v, apk: upSt.apk, apkSha: upSt.apkSha, ota: upSt.ota, otaSha: upSt.otaSha, shellMin: upSt.shellMin, notes: upSt.notes }
      : null;
    saveSet();
  } else {
    upSt = { k: "fail", why: err && err.off ? "offline" : "site" };
  }
  upPaint();
}

const upAuto = force => {
  if (window.__skipAutoUpdate) return;
  if (force || !upBooted || Date.now() - (settings.upAt || 0) >= 300000) {
    upBooted = true;
    upCheck(true);
  }
};

function upReset() {
  clearTimeout(upGoT); upGoT = 0;
  const b = $("#up-apply");
  if (b && b.disabled && !upProg) { b.disabled = false; b.textContent = "Update now"; }
}

document.addEventListener("visibilitychange", () => { if (!document.hidden) { upReset(); upAuto(false); } });
window.addEventListener("online", () => upAuto(true));
window.addEventListener("pageshow", upReset);
window.addEventListener("focus", upReset);

/* ---------- 5-Scene Interactive Welcome Back (No Scope Gate) ---------- */
function getOrangeLogoBadgeHTML() {
  const isUrl = s => typeof s === "string" && /^(data:|https?:|\.|\/)/.test(s.trim());
  if (typeof orangeLogoHTML === "function") {
    const out = orangeLogoHTML("brand-logo-img", "PatoSolving");
    if (typeof out === "string" && out) return out;
  }
  if (typeof ORANGE_LOGO_IMG === "function") {
    const out = ORANGE_LOGO_IMG(34);
    if (typeof out === "string" && out) return out;
  } else if (typeof ORANGE_LOGO_IMG === "string" && ORANGE_LOGO_IMG) {
    if (ORANGE_LOGO_IMG.trim().startsWith("<")) return ORANGE_LOGO_IMG;
    if (isUrl(ORANGE_LOGO_IMG)) {
      return `<img class="brand-logo-img" src="${esc(ORANGE_LOGO_IMG)}" alt="PatoSolving" style="width:34px;height:34px;border-radius:10px;object-fit:cover;display:block;flex:none;box-shadow:0 2px 8px rgba(0,0,0,.14)">`;
    }
  }
  if (typeof LOGO_URL === "string" && isUrl(LOGO_URL)) {
    return `<img class="brand-logo-img" src="${esc(LOGO_URL)}" alt="PatoSolving" style="width:34px;height:34px;border-radius:10px;object-fit:cover;display:block;flex:none;box-shadow:0 2px 8px rgba(0,0,0,.14)">`;
  }
  return "";
}

function showWelcomeBack87(sceneIdx) {
  const root = $("#wel-root"); if (!root) return;
  if (typeof PB === "undefined" || typeof PB.welcome !== "function") return;
  root.innerHTML = "";
  const first = (settings.name || "Benz").trim().split(/\s+/)[0];
  const i = (k, z) => ico(IC[k] || IC.solve, z || 17);
  const duck = renderBuddyMini("closet-svg", false);
  const close = () => {
    const w = $("#wel-back87"); if (!w || w.classList.contains("leaving")) return;
    if (!$("#view").children.length) showScreen();
    w.classList.add("leaving");
    setTimeout(() => { root.innerHTML = ""; }, animOn() ? 220 : 0);
  };
  const w = PB.welcome(root, {
    brand: ["Pato", "Solving"],
    key: "psolv-wel5",
    label: "Welcome back",
    hi: esc(first ? `Welcome back, ${first}.` : "Welcome back."),
    go: "Get started",
    duck,
    look: settings.buddy,
    buzz,
    anim: animOn() && !reduced(),
    close,
    slides: [
      {
        t: ["Solve with", "confidence."],
        y: [`Hi, ${esc(first)}!`, "Tap any formula slot", "Exact BigInt math"],
        c: [[i("syringe"), "Dose (18)"], [i("drop"), "IV (17)"], [i("drills"), "Drills"]]
      },
      {
        t: ["Dose & IV", "in one tap."],
        act: "bp",
        tp: [[i("solve"), "D/H x Q"], [i("swap"), "Dim. Analysis"], [i("drop"), "gtt/min"]],
        c: [[i("syringe"), "0.47 mL TB", "Exact & Rounded"], [i("drop"), "31 gtt/min"], ["", "1-tap Steps"]]
      },
      {
        t: ["Live formula", "slots."],
        cs: [
          { n: "Safety Holds", l: () => [[i("alert"), "DKA K+ < 3.5 Hold"], [i("shield"), "SDR_max Cap"]] },
          { n: "Mastery", b: [["Dose", 88], ["IV", 76], ["Peds", 82], ["ICU", 70]] },
          { n: "Tools in +", v: i("plus"), k: ["Basic Math", "SI Converter", "Drip Tapper"] }
        ],
        c: [[i("shield"), "Dual Proof"], [i("swap"), "Converter"], [i("drop"), "Tapper"]]
      },
      {
        t: ["Spot the trap", "first."],
        ok: "Trap caught",
        y: ["lb to kg first!", "K+ < 3.5 Hold!", "Never split ER!"],
        c: [[i("alert"), "lb -> kg"], [i("refresh"), "K+ < 3.5 Hold"], [i("drills"), "10 Traps"]]
      },
      {
        t: ["Ready for", "the ward?"],
        y: ["Ready for duty!", "Double-check every dose!"],
        m: ["Double-checked", "Safe dose", "Ward ready"],
        d: ["S", "O", "L", "V", "E"],
        c: [[i("syringe"), "Dose & Pedia"], [i("drop"), "IV & ICU"]]
      }
    ]
  });
  const logoBadge = getOrangeLogoBadgeHTML();
  if (w && logoBadge) {
    const hd = w.querySelector(".w5-hd");
    if (hd) {
      const wrap = document.createElement("span");
      wrap.className = "w5-logo-badge";
      wrap.style.cssText = "margin-left:auto;display:inline-flex;align-items:center";
      wrap.innerHTML = logoBadge;
      hd.appendChild(wrap);
    }
  }
  if (sceneIdx != null && w && typeof w._w5 === "function") w._w5(sceneIdx);
}

/* ---------- 1:1 PatoCOPAR 9.5.6 Profile (Avatar + Nickname ONLY), Studios (0 Punch), More Settings ---------- */
const PV_OPTS = {
  text: ["Text size", [["s", "Small"], ["m", "Normal"], ["l", "Large"]]],
  anim: ["Animations", [["off", "Off"], ["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]]],
  waveSpeed: ["Theme wave", [["slow", "Slow (Default)"], ["normal", "Normal"], ["fast", "Fast"], ["off", "Off"]]],
  splitSide: ["Split pane side", [["left", "Left"], ["right", "Right"]]],
  defaultTab: ["Default tab", [["dose", "Dose"], ["iv", "IV"], ["drills", "Drills"]]],
  proofMethod: ["Default proof method", [["both", "Compare"], ["formula", "Formula D/H x Q"], ["da", "Dim. Analysis"]]],
  adultPumpDecimals: ["Adult pump rounding", [["0", "Whole mL/hr"], ["1", "0.1 mL/hr"]]],
  pedsRounding: ["Pediatric narrow-TI", [["halfUpSdrLock", "Half-up w/ SDR lock"], ["roundDown", "Round-down"]]],
  morseHighCutoff: ["Morse High-Risk cutoff", [["45", ">= 45 (AHRQ)"], ["51", ">= 51 (Original)"]]]
};
const pvVal = k => {
  const pair = PV_OPTS[k][1].find(x => x[0] === String(settings[k]));
  return (pair || PV_OPTS[k][1][0])[1];
};
const pvRow = k => `<button type="button" class="vrow" data-pv="${k}" aria-haspopup="dialog"><span class="pvlab">${esc(PV_OPTS[k][0])}</span><span class="pvval"><span>${esc(pvVal(k))}</span>${ico(IC.chev, 16)}</span></button>`;
const pvPlain = (id, label, val, extra) => `<button type="button" class="vrow" id="${id}"${extra || ""}><span class="pvlab">${esc(label)}</span><span class="pvval"><span>${esc(val)}</span>${ico(IC.chev, 16)}</span></button>`;
const pfRow = (act, ic, title, sub, right) => `<button type="button" class="prow" data-do="${act}"><span class="pst">${ico(ic, 18)}</span><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${right || ""}${ico(IC.chev, 18)}</button>`;

function expSecureOn() {
  try {
    if (window.PatoAndroid && typeof PatoAndroid.isSecure === "function") return !!PatoAndroid.isSecure();
  } catch (_) {}
  return !!settings.secure;
}

function openPvSheet(k) {
  const [title, opts] = PV_OPTS[k];
  const cur = String(settings[k]);
  const s = openSheet(title, `<div class="tpl pvl">${opts.map(([v, l]) => `<button type="button" class="pvo" data-pvv="${k}:${v}" aria-pressed="${v === cur}"><span>${esc(l)}</span>${v === cur ? ico(IC.check, 18) : ""}</button>`).join("")}</div>`);
  s.addEventListener("click", e => {
    const b = e.target.closest("[data-pvv]"); if (!b) return;
    const [key, val] = b.dataset.pvv.split(":");
    if (key === "adultPumpDecimals" || key === "morseHighCutoff") settings[key] = Number(val);
    else settings[key] = val;
    if (key === "anim") settings.animUser = true;
    saveSet(); applyTheme(); layApply(); closeSheet(); showScreen();
  });
}

function openEditDetails() {
  const s = openSheet("Edit Profile", `<div class="acard-gap">
    <div style="display:flex;align-items:center;gap:14px">
      <button type="button" class="idc76-av" id="ed-av-pick" aria-label="Change profile photo">${settings.photo ? `<img src="${esc(settings.photo)}" alt="">` : renderBuddyMini("duck-svg", false)}</button>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn ghost sm" id="ed-photo-btn">Change Photo</button>
        ${settings.photo ? '<button type="button" class="btn ghost sm" id="ed-photo-rm">Use Buddy</button>' : ""}
      </div>
    </div>
    <div class="slv-field"><label class="slv-flab" for="ed-nm">Nickname</label><input class="slv-in" id="ed-nm" type="text" maxlength="32" value="${esc(settings.name || "Benz")}" autocomplete="off"></div>
    <div class="slv-btn-side"><button type="button" class="btn ghost" data-do="close">Cancel</button><button type="button" class="btn" id="ed-save">Save</button></div>
  </div>`);
  const pickPhoto = () => { const f = $("#file-avatar"); if (f) f.click(); };
  s.querySelector("#ed-av-pick").addEventListener("click", pickPhoto);
  s.querySelector("#ed-photo-btn").addEventListener("click", pickPhoto);
  const rm = s.querySelector("#ed-photo-rm");
  if (rm) rm.addEventListener("click", () => {
    settings.photo = ""; saveSet(); closeSheet(true); showScreen();
    islandPush("Using buddy avatar", { tone: "ok" });
  });
  s.querySelector("#ed-save").addEventListener("click", () => {
    settings.name = ($("#ed-nm").value.trim() || "Benz");
    saveSet(); closeSheet(); showScreen();
    islandPush("Profile updated", { tone: "ok" });
  });
}

function renderProfile() {
  if (pfSub === "more") return renderMore();
  if (pfSub === "patch") return renderPatchNotes();
  if (pfSub === "faq") return renderFaq();
  if (pfSub === "sources") return renderSources();
  if (pfSub === "log") return renderCalcLog();
  pfSub = null;
  childBar("Profile");
  const curTh = themeObj(settings.accent);
  const avInner = settings.photo ? `<img src="${esc(settings.photo)}" alt="">` : renderBuddyMini("duck-svg", false);

  $("#view").innerHTML = `<div class="pcols">
    <div class="pcol">
      <section class="idc idc76" aria-label="Profile">
        <div class="idc76-top">
          <div class="idc76-avw">
            <button type="button" class="idc76-av" data-do="editprofile" aria-label="Change profile picture">${avInner}</button>
          </div>
          <div class="idc76-meta">
            <div class="idc76-head">
              <b class="idc76-nm">${esc(settings.name || "Benz")}</b>
              <button type="button" class="idc76-edit" id="pf-edit" data-do="editprofile">${ico(IC.edit, 14)}<span>Edit</span></button>
            </div>
          </div>
        </div>
      </section>
      <h3 class="section-title">Personalize</h3>
      <section class="form pv-form">
        ${pfRow("gobuddy", IC.spark, "Buddy Studio", "Duck, Goat & Cat outfits")}
        ${pfRow("gotheme", IC.palette, "Theme Studio", `${curTh.name} · ${curTh.desc}`, themeTriHTML(curTh.id, true))}
      </section>
      <h3 class="section-title">Help and App</h3>
      <section class="form pv-form">
        ${pfRow("starttour", IC.book, "How to & Tour", "Quick tour & Welcome back")}
        ${pfRow("gofaq", IC.list, "Questions", "Safety & rounding FAQ")}
        ${pfRow("gosources", IC.shield, "Verified Sources (170)", "M-001 to M-170 audit")}
        ${pfRow("golog", IC.clock, `Calculation log (${calcLog.length})`, "100% on-device")}
        <div class="up-card" id="up-card">${upInner()}</div>
      </section>
    </div>
    <div class="pcol">
      <h3 class="section-title">Settings</h3>
      <section class="form pv-form">${pvPlain("pf-more", "More settings", "", ' data-do="gomore"')}</section>
      <section class="form" id="exp-card">
        <p class="note">Calculations, drills, and settings stay 100% on this device (RA 10173).</p>
        <button type="button" class="btn exp-del ico-btn" id="btn-rmall" data-do="askreset">${ico(IC.bin, 18)}<span>Clear all data</span></button>
      </section>
    </div>
  </div>
  <div class="foot"><div style="font-weight:700;color:var(--accent);margin-bottom:2px">Made by: Benz Dela Peña</div><div>© 2026 PatoCorps</div></div>`;
}

function renderMore() {
  childBar("More settings");
  const hasSecure = !!(window.PatoAndroid && typeof PatoAndroid.setSecure === "function");
  $("#view").innerHTML = `<div class="cm-wrap usp-88 more-grid889">
    <div class="usp-l">
      <h3 class="section-title">Appearance</h3>
      <section class="form pv-form">
        ${pvRow("text")}
        ${pvRow("anim")}
        ${pvRow("waveSpeed")}
        ${isSplit() || innerWidth >= 840 ? pvRow("splitSide") : ""}
      </section>
    </div>
    <div class="usp-r">
      <h3 class="section-title">Clinical &amp; Rounding</h3>
      <section class="form pv-form">
        ${pvRow("defaultTab")}
        ${pvRow("proofMethod")}
        ${pvRow("adultPumpDecimals")}
        ${pvRow("pedsRounding")}
        ${pvRow("morseHighCutoff")}
      </section>
      <h3 class="section-title">Device &amp; Privacy</h3>
      <section class="form pv-form">
        ${swHTML("s-wake", "Keep screen on", "Helpful during bedside IV drip checks", settings.wake)}
        ${swHTML("s-vib", "Vibrate on actions", "Light haptic tap on keypad & drip beat", settings.vibrate)}
        ${swHTML("s-swipe", "Swipe gestures", "Swipe from edge to go back", settings.swipe)}
        ${hasSecure ? swHTML("s-secure", "Hide from recent apps and block screenshots", "Android FLAG_SECURE privacy protection", expSecureOn()) : ""}
      </section>
    </div>
  </div>`;
}

function renderThemeStudio() {
  childBar("Theme Studio");
  const cur = themeObj(settings.accent), dk = isDark(), idx = THEMES_16.findIndex(t => t.id === cur.id) + 1;
  const grid = THEMES_16.map(t => `<button type="button" class="st88-th-tile${t.id === cur.id ? " on" : ""}" data-ts="${t.id}" aria-pressed="${t.id === cur.id}">${themeTriHTML(t.id)}<span class="st88-th-meta"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small></span></button>`).join("");
  $("#view").innerHTML = `<div class="st88-wrap nar usp-88">
    <div class="usp-l">
      <section class="st88-hero">
        <div class="st88-stage wide" id="ts-stage" aria-label="Theme live preview">
          <div class="st88-mini">
            <div class="st88-mini-top"><b>31 gtt/min</b><span>IV Gravity</span></div>
            <div class="st88-mini-bar"><i></i><i></i></div>
            <div class="st88-mini-btns"><span class="st88-mini-b">Steps</span><span class="st88-mini-b pop">HOLD</span></div>
          </div>
        </div>
        <h2 class="st88-hero-t">${esc(cur.name)} · ${dk ? "OLED Dark" : "Light"}</h2>
        <p class="st88-hero-s">${esc(cur.desc)}</p>
      </section>
      <section class="st88-sec">
        <div class="st88-row-hd"><b>Appearance</b><span>${dk ? "OLED Dark" : "Light"}</span></div>
        <div class="st88-pills">
          <button type="button" class="st88-pill${!dk ? " on" : ""}" data-tsm="light" aria-pressed="${!dk}"><i></i>Light</button>
          <button type="button" class="st88-pill${dk ? " on" : ""}" data-tsm="dark" aria-pressed="${dk}"><i></i>OLED Dark</button>
        </div>
      </section>
    </div>
    <div class="usp-r">
      <section class="st88-sec">
        <div class="st88-row-hd"><b>Color Palette</b><span>${esc(cur.name)} · ${idx} / ${THEMES_16.length}</span></div>
        <div class="st88-grid2" id="ts-grid">${grid}</div>
      </section>
    </div>
  </div>`;
}

const CL_TABS = [["Outfit", "outfit"], ["Hat & hair", "hat"], ["Glasses", "glasses"], ["Mask", "mask"], ["Animation", "move"]];
const CL_CROP = { hat: "3 0 21 16", glasses: "8 6 13 9", mask: "5 4 17 13" };
const CL_AN = [["duck", "Duck"], ["goat", "Goat"], ["cat", "Cat"]];
const clFirst = a => {
  if (typeof PB === "undefined" || !PB.dK) return "duck";
  const s = PB.dK.skin.find(x => x[4] && x[4].animal === a);
  return s ? s[0] : PB.dT.skin;
};
function clThumb(t, id) {
  const c = Object.assign({}, settings.buddy);
  if (t === "animal") c.skin = clFirst(id); else c[t] = id;
  return `<span class="st88-ic">${PB.dV("cts", false, c, CL_CROP[t] || null, false)}</span>`;
}
function renderBuddyStudio() {
  childBar("Buddy Studio");
  const b = cleanBuddy(settings.buddy);
  settings.buddy = b;
  const an = (typeof PB !== "undefined" && PB.de) ? PB.de(b) : "duck";
  const l = (typeof PB !== "undefined" && PB.dK && PB.dK[clTab]) ? PB.dK[clTab] : [];
  const tiles = l.map(o => `<button type="button" class="st88-tile${o[0] === b[clTab] ? " on" : ""}" data-bid="${esc(o[0])}">${clThumb(clTab, o[0])}<span>${esc(o[1])}</span></button>`).join("");
  $("#view").innerHTML = `<div class="st88-wrap nar usp-88">
    <div class="usp-l">
      <section class="st88-hero">
        <button type="button" class="st88-stage" id="cl-stage" aria-label="Your clinical buddy">${renderBuddyMini("closet-svg", false)}</button>
        <h2 class="st88-hero-t">PatoSolving Buddy</h2>
        <p class="st88-hero-s">Customize your bedside companion</p>
      </section>
      <button type="button" class="st88-surprise" id="cl-rand">${ico(IC.spark, 16)}<span>Surprise me</span></button>
    </div>
    <div class="usp-r">
      <section class="st88-sec"><div class="st88-row-hd"><b>Animal</b><span>${esc((CL_AN.find(x => x[0] === an) || ["", "Duck"])[1])}</span></div>
        <div class="st88-animals" style="grid-template-columns:repeat(3,minmax(0,1fr))">${CL_AN.map(([id, nm]) => `<button type="button" class="st88-tile${id === an ? " on" : ""}" data-ban="${id}">${clThumb("animal", id)}<span>${esc(nm)}</span></button>`).join("")}</div>
      </section>
      <section class="st88-sec">
        <div class="st88-row-hd"><b>${esc((CL_TABS.find(x => x[1] === clTab) || ["Outfit"])[0])}</b><span>${l.length} choices</span></div>
        <div class="st88-pills">${CL_TABS.map(([lbl, k]) => `<button type="button" class="st88-pill${k === clTab ? " on" : ""}" data-bct="${k}"><i></i>${esc(lbl)}</button>`).join("")}</div>
        <div class="st88-grid4">${tiles}</div>
      </section>
    </div>
  </div>`;
}

function renderPatchNotes() {
  childBar("Patch notes");
  $("#view").innerHTML = `<div class="cm-wrap">
    <div class="sbar-row"><label class="hsearch">${ico(IC.search, 18)}<input type="search" id="pn-q" value="${esc(pnQ)}" placeholder="Search all versions" autocomplete="off" aria-label="Search patch notes"></label></div>
    <div class="pn-list" id="pn-list">${typeof PB !== "undefined" && PB.notes ? PB.notes(PATCH_NOTES, pnQ, pnVer) : ""}</div>
  </div>`;
}

function renderFaq() {
  childBar("Questions");
  const q = faqQ.trim().toLowerCase();
  const list = FAQ_ITEMS.filter(x => !q || (x.q + " " + x.a + " " + x.cat).toLowerCase().includes(q));
  $("#view").innerHTML = `<div class="ht-wrap">
    <div class="sbar-row"><label class="hsearch">${ico(IC.search, 18)}<input type="search" id="faq-q" value="${esc(faqQ)}" placeholder="Search FAQ" autocomplete="off" aria-label="Search FAQ"></label></div>
    <div class="faq874-card" id="faq-list">${list.length ? list.map((it, idx) => {
      const open = !!faqOpen[idx] || !!q;
      return `<div class="faq874-item"><button type="button" class="faq874-q" data-faq="${idx}" aria-expanded="${open}"><b>${esc(it.q)}</b>${ico(IC.down, 17)}</button>${open ? `<p class="faq874-a">${esc(it.a)}</p>` : ""}</div>`;
    }).join("") : '<div class="empty">No matching questions.</div>'}</div>
    <button type="button" class="btn ghost wide" data-do="showwelcome">${ico(IC.spark, 16)}<span>Replay Welcome Back</span></button>
  </div>`;
}

function renderSources() {
  childBar("Verified Sources (170)");
  $("#view").innerHTML = `<div class="cm-wrap">
    <section class="gl-card">
      <div class="slv-disp-top" style="min-height:auto"><b>Pass 2 Verified Audit</b><span class="slv-tag ac">170 Sources</span></div>
      <p class="slv-disp-sub">Every formula, rounding threshold, and clinical guardrail is verified across M-001 through M-170 with 54/54 golden vectors.</p>
    </section>
    <div class="agroup">${VERIFIED_GROUPS.map(g => `<div class="arow-btn" style="cursor:default"><span class="slv-pst">${ico(IC.book, 17)}</span><span class="am"><b>${esc(g.name)}</b><small style="white-space:normal">${esc(g.desc)}</small></span></div>`).join("")}</div>
  </div>`;
}

function renderCalcLog() {
  childBar("Calculation log");
  $("#view").innerHTML = `<div class="cm-wrap">
    <p class="note" style="margin:0 4px">Stored strictly on this device (RA 10173).</p>
    ${calcLog.length
      ? `<div class="agroup">${calcLog.map(item => `<div class="arow-btn" style="cursor:default"><span class="slv-pst">${ico(IC.solve, 17)}</span><span class="am"><b>${esc(item.title)}</b><small>${esc(item.summary)} · ${new Date(item.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small></span></div>`).join("")}</div>`
      : '<div class="empty">No saved calculations yet. Tap Steps on any answer to save.</div>'}
  </div>`;
}

function openResetSheet() {
  const s = openSheet("Clear all data?", `<div class="nd-sh">
    <div class="nd-ic">${ico(IC.bin, 22)}</div>
    <h3 class="nd-t">Reset means zero</h3>
    <p class="nd-p">Clears your profile, preferences, calculation log, and drill mastery. Type <b>RESET</b> to confirm.</p>
    <input type="text" class="slv-in nd-in" id="rst-in" placeholder="RESET" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10" aria-label="Type RESET to confirm">
    <div class="slv-btn-side"><button type="button" class="btn ghost" data-do="close">Cancel</button><button type="button" class="btn pop" id="rst-go" disabled>Clear all data</button></div>
  </div>`);
  const inp = s.querySelector("#rst-in"), goBtn = s.querySelector("#rst-go");
  inp.addEventListener("input", () => { goBtn.disabled = inp.value.trim().toUpperCase() !== "RESET"; });
  goBtn.addEventListener("click", () => {
    if (goBtn.disabled) return;
    [LS_SET, LS_STATE, LS_DRAFT, LS_LOG, LS_DRILL, "psolv-wel5"].forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
    settings = DEFAULT_SETTINGS();
    appState = DEFAULT_STATE();
    calcLog = [];
    calcDraft = {};
    upSt = { k: "idle" };
    upDis = false;
    applyTheme(); layApply(); closeSheet(true);
    pfSub = null; toolPage = null; tab = "dose"; showScreen();
    showWelcomeBack87(0);
    islandPush("All local data cleared", { tone: "ok" });
  });
}

function handleAvatarFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const sz = 220;
      const cv = document.createElement("canvas"); cv.width = sz; cv.height = sz;
      const ctx = cv.getContext("2d");
      const m = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, sz, sz);
      settings.photo = cv.toDataURL("image/jpeg", 0.84);
      saveSet(); closeSheet(true); showScreen();
      islandPush("Profile photo updated", { tone: "ok" });
    };
    img.src = r.result;
  };
  r.readAsDataURL(file);
}

/* ---------- Interactive Sandbox Tour (5 Steps, Top-Right X) ---------- */
const TOUR_STEPS = [
  { tab: "dose", sel: ".slv-grp-row", title: "1. Pick a Dose or IV Group", body: "Switch across 18 Dose and 17 IV calculators in 1 tap using the group and formula pills." },
  { tab: "dose", sel: "#slv-disp", title: "2. Live Formula & 1-Tap Steps", body: "Tap any formula slot to edit, press = to solve, and open Steps for Dual-Method proof." },
  { tab: "dose", sel: "#fab-add", title: "3. Utility Tools in +", body: "Open Basic Math, SI Converter, Bedside Drip Tapper, and Reference tables from +." },
  { tab: "drills", sel: "#drl-daily", title: "4. Practice Drills", body: "Run Daily 5, Guided Practice, Find the Error traps, or the 20-Item Exam with the built-in keypad." },
  { tab: "dose", sel: "#pill-btn", title: "5. Profile & 16 Themes", body: "Update your photo, nickname, Buddy, 16 themes, updates, and clinical rounding policies." }
];
let tourIdx = -1;
function closeTour() { tourIdx = -1; const r = $("#tour-root"); if (r) r.innerHTML = ""; }
function renderTourStep() {
  const r = $("#tour-root"); if (!r) return;
  if (tourIdx < 0 || tourIdx >= TOUR_STEPS.length) { closeTour(); return; }
  const st = TOUR_STEPS[tourIdx];
  toolPage = null; pfSub = null;
  if (tab !== st.tab) { tab = st.tab; showScreen(); }
  requestAnimationFrame(() => {
    const tgt = $(st.sel) || $("#appbar");
    const rc = tgt ? tgt.getBoundingClientRect() : { left: 16, top: 80, width: 280, height: 48 };
    const pad = 6;
    const pct = Math.round(((tourIdx + 1) / TOUR_STEPS.length) * 100);
    r.innerHTML = `<div class="slv-tour-ov" role="dialog" aria-modal="true" aria-label="PatoSolving Tour">
      <div class="slv-tour-hole" style="left:${Math.max(4, rc.left - pad)}px;top:${Math.max(4, rc.top - pad)}px;width:${Math.min(innerWidth - 8, rc.width + pad * 2)}px;height:${rc.height + pad * 2}px"></div>
      <button type="button" class="slv-tour-x" id="tour-x" aria-label="Close tour">${ico(IC.close, 18)}</button>
      <div class="slv-tour-card">
        <div class="pr-top"><span>Step ${tourIdx + 1} of ${TOUR_STEPS.length}</span><span class="pr-bar"><b style="width:${pct}%"></b></span></div>
        <div class="slv-tour-pato"><span class="duck">${renderBuddyMini("duck-svg", false)}</span><div><b style="font-size:.94rem;display:block">${esc(st.title)}</b><p class="pr-t" style="font-size:.82rem;color:var(--muted);margin-top:2px">${esc(st.body)}</p></div></div>
        <div class="slv-btn-side">
          <button type="button" class="btn ghost sm" id="tour-prev"${tourIdx === 0 ? " disabled" : ""}>Back</button>
          <button type="button" class="btn sm" id="tour-next">${tourIdx === TOUR_STEPS.length - 1 ? "Done" : "Next"}</button>
        </div>
      </div>
    </div>`;
    $("#tour-x").addEventListener("click", closeTour);
    $("#tour-prev").addEventListener("click", () => { if (tourIdx > 0) { tourIdx--; renderTourStep(); } });
    $("#tour-next").addEventListener("click", () => { if (tourIdx < TOUR_STEPS.length - 1) { tourIdx++; renderTourStep(); } else closeTour(); });
  });
}
function startTour() { pfSub = null; toolPage = null; tourIdx = 0; renderTourStep(); }

/* ---------- Scroll Spot & History Stack (1:1 PatoCOPAR 9.5.6) ---------- */
const _localSpot = {};
function _spotSave(k) {
  if (!k) return;
  if (typeof spotSave === "function") { spotSave(k); return; }
  _localSpot[k] = Math.round(window.scrollY);
}
function _spotLoad(k, top) {
  if (typeof spotLoad === "function") { spotLoad(k, top); return; }
  window.scrollTo(0, !top && _localSpot[k] ? _localSpot[k] : 0);
}
function screenSpotKey() {
  if (toolPage) return "tool:" + toolPage;
  if (tab === "profile") return "profile:" + (pfSub || "root");
  if (tab === "drills" && typeof activeDrillSession === "object" && activeDrillSession) return "drill:active";
  return tab;
}

const navStack = [], NAV_MAX = 30;
let navBase = 0, navSkip = 0, navIgn = 0, navIgnT = 0;
function navNow() {
  if (!booted) return null;
  if (toolPage) return { sig: "tool:" + toolPage, tab, toolPage, pfSub: null };
  if (tab === "drills" && typeof activeDrillSession === "object" && activeDrillSession) return { sig: "drill:active", tab: "drills", toolPage: null, pfSub: null };
  if (tab === "profile") return { sig: "profile:" + (pfSub || ""), tab: "profile", pfSub, toolPage: null };
  return { sig: tab, tab, pfSub: null, toolPage: null };
}
function navHist(d) {
  try {
    if (d > 0) history.pushState({ pb: navBase + navStack.length - 1 }, "");
    else if (navSkip > 0) navSkip--;
    else { navIgn++; clearTimeout(navIgnT); navIgnT = setTimeout(() => { navIgn = 0; }, 1500); history.back(); }
  } catch (_) {}
}
function navSync() {
  let n;
  try { n = navNow(); } catch (_) { return; }
  if (!n) return;
  const top = navStack[navStack.length - 1];
  if (!top) { navStack.push({ sig: n.sig, snap: n }); return; }
  if (top.sig === n.sig) { top.snap = n; return; }
  const prev = navStack[navStack.length - 2];
  const isBack = !!prev && prev.sig === n.sig;
  if (isBack) { navStack.pop(); prev.snap = n; navHist(-1); }
  else {
    navStack.push({ sig: n.sig, snap: n });
    if (navStack.length > NAV_MAX) { navStack.shift(); navBase++; }
    navHist(1);
  }
}
window.addEventListener("popstate", e => {
  if (navIgn > 0) { navIgn--; return; }
  const t = e.state && typeof e.state.pb === "number" ? e.state.pb : null;
  if (t === null || t >= navBase + navStack.length - 1) return;
  navSkip++;
  back();
  setTimeout(() => {
    if (navSkip > 0) {
      navSkip--;
      try { history.pushState({ pb: navBase + navStack.length - 1 }, ""); } catch (_) {}
    }
  }, 600);
});
try { history.replaceState({ pb: 0 }, ""); } catch (_) {}

/* ---------- Navigation & 3-Tab Bar + Tools FAB ---------- */
function drawTabs() {
  const tb = $("#tabbar"), fab = $("#fab-add");
  const isChild = !ROOT_TABS.includes(tab) || !!pfSub || !!toolPage || (tab === "drills" && typeof activeDrillSession === "object" && !!activeDrillSession);
  const on = !isChild;
  tb.hidden = !on;
  fab.hidden = !on;
  document.body.classList.toggle("no-rail", !on);
  document.body.classList.toggle("child-pg", !on);
  document.body.classList.toggle("has-fab", on);
  const h = MAIN_TABS.map(([id, ic, l]) => `<button type="button" data-tab="${id}" aria-label="${esc(l)}">${ico(ic)}<span>${esc(l)}</span></button>`).join("");
  if (tb._sig !== h) { tb._sig = h; tb.innerHTML = h; }
  tb.querySelectorAll("[data-tab]").forEach(b => b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (!fab.firstChild) fab.innerHTML = ico(IC.plus, 24);
}

function fallbackCalcScreen() {
  bar(brandHTML(), moonBtn() + avBtn());
  $("#view").innerHTML = typeof renderSkeleton === "function" ? renderSkeleton("calc") : "";
}

function showScreen(animate, opts) {
  const prevKey = shownSpotKey;
  const nextKey = screenSpotKey();
  if (prevKey && prevKey !== nextKey) _spotSave(prevKey);

  if (toolPage && typeof renderToolPage === "function") {
    renderToolPage();
  } else {
    const pages = {
      dose: typeof renderDose === "function" ? renderDose : (typeof renderSolve === "function" ? renderSolve : fallbackCalcScreen),
      iv: typeof renderIV === "function" ? renderIV : (typeof renderSolve === "function" ? renderSolve : fallbackCalcScreen),
      drills: typeof renderDrills === "function" ? renderDrills : () => {},
      profile: renderProfile,
      themestudio: renderThemeStudio,
      buddy: renderBuddyStudio
    };
    (pages[tab] || pages.dose)();
  }
  drawTabs();
  upBan();
  if (prevKey !== nextKey) _spotLoad(nextKey, navDir === "r");
  shownSpotKey = nextKey;
  if (animate) wvRun($("#view"), navDir, opts);
  navDir = "";
  navSync();
}

function go(nextTab, dir) {
  if (ROOT_TABS.includes(tab)) prevMain = tab;
  closeGooeyMenu(true);
  navDir = dir || "";
  toolPage = null;
  if (nextTab !== "profile") pfSub = null;
  tab = nextTab;
  showScreen(true);
}

function canBack() {
  if ($("#tour-root") && $("#tour-root").firstChild) return true;
  if ($("#wel-root") && $("#wel-root").firstChild) return true;
  if (typeof _gMenu !== "undefined" && _gMenu) return true;
  if ($("#sheet-root") && $("#sheet-root").firstChild) return true;
  if (toolPage) return true;
  if (tab === "drills" && typeof activeDrillSession === "object" && activeDrillSession) return true;
  if (tab === "themestudio" || tab === "buddy") return true;
  if (tab === "profile") return true;
  if (tab !== "dose") return true;
  return false;
}

function back() {
  if ($("#tour-root") && $("#tour-root").firstChild) { closeTour(); return true; }
  if ($("#wel-root") && $("#wel-root").firstChild) { const b = $("#wel87-go"); if (b) b.click(); return true; }
  if (typeof _gMenu !== "undefined" && _gMenu) { closeGooeyMenu(); return true; }
  if ($("#sheet-root") && $("#sheet-root").firstChild) { closeSheet(); return true; }
  if (toolPage) { closeToolPage(); return true; }
  if (tab === "drills" && typeof activeDrillSession === "object" && activeDrillSession) {
    if (typeof exitDrillSession === "function") exitDrillSession();
    return true;
  }
  if (tab === "themestudio" || tab === "buddy") { go("profile", "l"); return true; }
  if (tab === "profile" && pfSub) { pfSub = null; navDir = "l"; showScreen(true); return true; }
  if (tab === "profile") { go(ROOT_TABS.includes(prevMain) ? prevMain : "dose", "l"); return true; }
  if (tab !== "dose") { go("dose", "l"); return true; }
  return false;
}
window.patoBack = back;
window.__patoBack = back;

/* ---------- Global Click / Input / Change Listeners ---------- */
document.addEventListener("click", e => {
  const t = e.target; if (!(t instanceof Element)) return;
  if (t.closest("#wel-root,#tour-root")) return;

  /* Floating Update Banner & Update Card buttons */
  if (t.closest("#up-ban-x")) { upDis = true; upBan(); return; }
  if (t.closest("#up-ban-go")) {
    if (window.__patoWeb || upCanNative()) startInAppUpdate();
    else go("profile", "r");
    return;
  }
  if (t.closest("#up-check")) { upCheck(false); return; }
  if (t.closest("#up-apply")) { startInAppUpdate(); return; }
  if (t.closest("#up-notes")) { pnVer = PATCH_NOTES[0].v; pnQ = ""; pfSub = "patch"; navDir = "r"; showScreen(true); return; }
  if (t.closest("#up-copy")) {
    const href = upSt.apk || (typeof APK_URL === "string" ? APK_URL : "");
    copyText(href).then(ok => {
      if (ok) islandPush("Link copied", { tone: "ok" });
      else {
        upSt.show = true; upPaint();
        const l = $("#up-link"); if (l) { l.focus(); l.select(); }
        islandPush("Select the link to copy", { tone: "warn" });
      }
    });
    return;
  }

  if (t.closest("#theme-btn")) { buzz(16); setTheme(isDark() ? "light" : "dark", e); return; }
  if (t.closest("#pill-btn")) { buzz(14); go("profile", "r"); return; }
  if (t.closest("#ab-back")) { buzz(12); back(); return; }
  if (t.closest("#fab-add")) { buzz(18); if (typeof openToolsSheet === "function") openToolsSheet(); return; }
  const tb = t.closest("[data-tab]");
  if (tb) {
    const dest = tb.dataset.tab;
    if (dest === tab && !toolPage) { scrollTo({ top: 0, behavior: animOn() ? "smooth" : "auto" }); return; }
    buzz(14);
    go(dest, ROOT_TABS.indexOf(dest) < ROOT_TABS.indexOf(tab) ? "l" : "r");
    return;
  }
  const pv = t.closest("[data-pv]"); if (pv) { openPvSheet(pv.dataset.pv); return; }
  const ts = t.closest("[data-ts]"); if (ts) { settings.accent = normAccent(ts.dataset.ts); saveSet(); applyTheme(); renderThemeStudio(); return; }
  const tsm = t.closest("[data-tsm]"); if (tsm) { if ((tsm.dataset.tsm === "dark") !== isDark()) setTheme(tsm.dataset.tsm, e); return; }
  const ban = t.closest("[data-ban]"); if (ban) { settings.buddy.skin = clFirst(ban.dataset.ban); saveSet(); renderBuddyStudio(); return; }
  const bct = t.closest("[data-bct]"); if (bct) { clTab = bct.dataset.bct; renderBuddyStudio(); return; }
  const bid = t.closest("[data-bid]"); if (bid) { settings.buddy[clTab] = bid.dataset.bid; saveSet(); renderBuddyStudio(); return; }
  if (t.closest("#cl-rand") && typeof PB !== "undefined" && PB.dK) {
    const allowedSkins = PB.dK.skin.filter(x => x[4] && ["duck", "goat", "cat"].includes(x[4].animal));
    if (allowedSkins.length) settings.buddy.skin = allowedSkins[Math.floor(Math.random() * allowedSkins.length)][0];
    ["outfit", "hat", "glasses"].forEach(k => {
      const list = PB.dK[k] || [];
      if (list.length) settings.buddy[k] = list[Math.floor(Math.random() * list.length)][0];
    });
    saveSet(); renderBuddyStudio(); buzz(16); return;
  }
  const pnv = t.closest("[data-pnv]");
  if (pnv && tab === "profile" && pfSub === "patch") {
    if (!pnQ.trim()) pnVer = pnVer === pnv.dataset.pnv ? "" : pnv.dataset.pnv;
    const list = $("#pn-list"); if (list && PB && PB.notes) list.innerHTML = PB.notes(PATCH_NOTES, pnQ, pnVer);
    return;
  }
  const fq = t.closest("[data-faq]");
  if (fq && tab === "profile" && pfSub === "faq") {
    const k = fq.dataset.faq; faqOpen[k] = !faqOpen[k]; renderFaq(); return;
  }
  const act = t.closest("[data-do]");
  if (act) {
    const a = act.dataset.do;
    if (a === "close") closeSheet();
    else if (a === "editprofile") openEditDetails();
    else if (a === "gobuddy") go("buddy", "r");
    else if (a === "gotheme") go("themestudio", "r");
    else if (a === "gomore") { pfSub = "more"; navDir = "r"; showScreen(true); }
    else if (a === "gopatch") { pnVer = PATCH_NOTES[0].v; pnQ = ""; pfSub = "patch"; navDir = "r"; showScreen(true); }
    else if (a === "gofaq") { pfSub = "faq"; navDir = "r"; showScreen(true); }
    else if (a === "gosources") { pfSub = "sources"; navDir = "r"; showScreen(true); }
    else if (a === "golog") { pfSub = "log"; navDir = "r"; showScreen(true); }
    else if (a === "starttour") startTour();
    else if (a === "showwelcome") showWelcomeBack87(0);
    else if (a === "askreset") openResetSheet();
  }
});

document.addEventListener("input", e => {
  const t = e.target; if (!(t instanceof Element)) return;
  if (t.id === "pn-q") {
    pnQ = t.value;
    const list = $("#pn-list"); if (list && PB && PB.notes) list.innerHTML = PB.notes(PATCH_NOTES, pnQ, pnVer);
  } else if (t.id === "faq-q") {
    faqQ = t.value; renderFaq();
    const el = $("#faq-q"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
});

document.addEventListener("change", e => {
  const t = e.target; if (!(t instanceof Element)) return;
  if (t.id === "file-avatar") { handleAvatarFile(t.files && t.files[0]); t.value = ""; return; }
  const map = { "s-wake": "wake", "s-vib": "vibrate", "s-swipe": "swipe", "s-secure": "secure" };
  if (map[t.id]) {
    settings[map[t.id]] = !!t.checked; saveSet();
    if (t.id === "s-wake") wakeSync();
    if (t.id === "s-secure" && window.PatoAndroid && typeof PatoAndroid.setSecure === "function") {
      try { PatoAndroid.setSecure(!!t.checked); } catch (_) {}
    }
  }
});

/* ---------- 1:1 iOS Interactive Left-Edge Swipe-Back + supClick + inHScroll ---------- */
function inHScroll(tg) {
  if (!tg || !tg.closest) return false;
  if (tg.closest(".slv-strip,.slv-fstrip,.srow,.slide,.slv-src-row")) return true;
  const w = tg.closest(".tw,.slv-tbl-wrap");
  return !!(w && w.scrollWidth > w.clientWidth + 2);
}

let supClick = 0;
const supNow = ms => { supClick = Date.now() + (ms || 350); };
window.addEventListener("click", e => {
  if (Date.now() < supClick) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);

let _edgeG = null, _edgeSnapT = 0;
function clearViewEdgeDrag() {
  const v = $("#view");
  if (!v) return;
  v.style.transition = "";
  v.style.transform = "";
  v.style.boxShadow = "";
  v.style.willChange = "";
}

document.addEventListener("touchstart", e => {
  _edgeG = null;
  if (settings.swipe === false || e.touches.length !== 1) return;
  if (window.PatoAndroid) return; /* Android uses native predictive back -> window.patoBack() */
  if ($("#sheet-root").firstChild || $("#wel-root").firstChild || $("#tour-root").firstChild || (typeof _gMenu !== "undefined" && _gMenu)) return;
  const tg = e.target;
  if (!(tg instanceof Element) || inHScroll(tg)) return;
  const x = e.touches[0].clientX, y = e.touches[0].clientY;
  if (x <= 26 && canBack()) {
    if (_edgeSnapT) { clearTimeout(_edgeSnapT); _edgeSnapT = 0; clearViewEdgeDrag(); }
    _edgeG = { x, y, lx: x, ly: y, lt: Date.now(), vx: 0, dir: "", on: false };
  }
}, { passive: true, capture: true });

document.addEventListener("touchmove", e => {
  const g = _edgeG;
  if (!g || e.touches.length !== 1) return;
  const t = e.touches[0];
  const dx = t.clientX - g.x, dy = t.clientY - g.y;
  const now = Date.now(), dt = Math.max(1, now - g.lt);
  g.vx = 0.7 * ((t.clientX - g.lx) / dt) + 0.3 * g.vx;
  g.lx = t.clientX; g.ly = t.clientY; g.lt = now;
  if (!g.dir) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    g.dir = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
    if (g.dir !== "h" || dx <= 0) { _edgeG = null; return; }
    g.on = true;
    const v = $("#view");
    if (v) { v.style.transition = "none"; v.style.willChange = "transform"; }
  }
  if (!g.on) return;
  if (e.cancelable) e.preventDefault();
  const v = $("#view");
  if (v) {
    const tx = Math.max(0, Math.min(innerWidth, dx * 0.55));
    const shA = Math.min(0.18, (tx / 220) * 0.18);
    v.style.transform = `translate3d(${tx.toFixed(1)}px,0,0)`;
    v.style.boxShadow = tx > 2 ? `-10px 0 26px rgba(0,0,0,${shA.toFixed(3)})` : "";
  }
}, { passive: false, capture: true });

function endEdgeSwipe(cancelled) {
  const g = _edgeG;
  _edgeG = null;
  if (!g || !g.on) return;
  const dx = g.lx - g.x;
  const v = $("#view");
  const commit = !cancelled && (dx >= 76 || g.vx > 0.45);
  supNow(360);
  if (commit) {
    clearViewEdgeDrag();
    back();
  } else if (v) {
    v.style.transition = "transform 300ms var(--ease-ios,cubic-bezier(.32,.72,0,1)),box-shadow 300ms ease";
    v.style.transform = "translate3d(0,0,0)";
    v.style.boxShadow = "";
    clearTimeout(_edgeSnapT);
    _edgeSnapT = setTimeout(() => { _edgeSnapT = 0; clearViewEdgeDrag(); }, 320);
  }
}
document.addEventListener("touchend", () => endEdgeSwipe(false), { passive: true, capture: true });
document.addEventListener("touchcancel", () => endEdgeSwipe(true), { passive: true, capture: true });

addEventListener("scroll", () => { const ab = $("#appbar"); if (ab) ab.classList.toggle("scrolled", scrollY > 4); }, { passive: true });
document.addEventListener("keydown", e => { if (e.key === "Escape") back(); });

/* ---------- Deterministic Draft Studio & QA API (window.__draftApi) ---------- */
window.__draftApi = {
  themes: () => THEMES_16.map(t => ({ id: t.id, name: t.name, desc: t.desc })),
  getState: () => ({
    tab, pfSub, toolPage, lay: layNow, theme: settings.theme, accent: settings.accent,
    activeCalcId: typeof activeCalcId === "string" ? activeCalcId : (tab === "iv" ? appState.lastIvId : appState.lastDoseId),
    upState: upSt.k
  }),
  setDark: on => { settings.theme = on ? "dark" : "light"; saveSet(); applyTheme(); showScreen(); },
  setAccent: id => { settings.accent = normAccent(id); saveSet(); applyTheme(); showScreen(); },
  setHardware: (hw, sat, sab, sal, sar) => {
    window.__patoSetInsets({ kind: hw || "flat", t: sat ?? 0, b: sab ?? 0, l: sal ?? 0, r: sar ?? 0 });
  },
  testIsland: (msg, tone) => {
    islandPush(msg || "Dual Verified: 31 gtt/min", { sub: "Formula & Dimensional Analysis matched", tone: tone || "ok" });
  },
  jump: state => {
    closeTour(); closeSheet(true); closeGooeyMenu(true);
    const wr = $("#wel-root"); if (wr) wr.innerHTML = "";
    toolPage = null; pfSub = null;
    if (typeof exitDrillSession === "function") exitDrillSession(true);
    if (state !== "update_banner") { upSt = { k: "idle" }; upDis = false; upBan(); }

    if (state === "welcome" || state === "welcome_0") { tab = "dose"; showScreen(); showWelcomeBack87(0); return; }
    if (state === "welcome_1") { tab = "dose"; showScreen(); showWelcomeBack87(1); return; }
    if (state === "welcome_2") { tab = "dose"; showScreen(); showWelcomeBack87(2); return; }
    if (state === "welcome_3") { tab = "dose"; showScreen(); showWelcomeBack87(3); return; }
    if (state === "welcome_4") { tab = "dose"; showScreen(); showWelcomeBack87(4); return; }

    if (state === "dose") {
      tab = "dose";
      if (typeof openCalculator === "function") openCalculator("oral_dose", { desired: "500", desiredUnit: "mg", have: "250", haveUnit: "mg", qty: "1" }, true);
      else showScreen();
      return;
    }
    if (state === "iv" || state === "solve") {
      tab = "iv";
      if (typeof openCalculator === "function") openCalculator("iv_gravity", { volumeMl: "1000", time: "8", timeUnit: "hr", dropFactor: "15" }, true);
      else showScreen();
      return;
    }
    if (state === "basic") {
      tab = "dose";
      openToolPage("basic");
      if (typeof handleBasicKey === "function") {
        handleBasicKey("C");
        "1250÷25×2".split("").forEach(k => handleBasicKey(k));
      }
      return;
    }
    if (state === "steps" || state === "proof" || state === "calc_proof") {
      tab = "iv";
      if (typeof openCalculator === "function") openCalculator("iv_gravity", { volumeMl: "1000", time: "8", timeUnit: "hr", dropFactor: "15" }, true);
      if (typeof openProofSheet === "function") openProofSheet();
      return;
    }
    if (state === "hold" || state === "high_alert_hold") {
      tab = "iv";
      if (typeof openCalculator === "function") openCalculator("dka_insulin", { weight: "68", weightUnit: "kg", serumK: "3.4", bloodGlucose: "420", concUnitsPerMl: "1" }, true);
      return;
    }
    if (state === "v04_hold") {
      tab = "dose";
      if (typeof openCalculator === "function") openCalculator("oral_dose", { drugName: "NIFEdipine", desired: "30", desiredUnit: "mg", have: "60", haveUnit: "mg", qty: "1", form: "tablet", releaseType: "ER", scored: false }, true);
      return;
    }
    if (state === "v51_ca") {
      tab = "dose";
      if (typeof openCalculator === "function") openCalculator("electrolyte_meq", { salt: "cacl2", direction: "mg_to_meq", amount: "1000" }, true);
      return;
    }
    if (state === "tools_sheet") {
      tab = "dose"; showScreen();
      if (typeof openToolsSheet === "function") openToolsSheet();
      return;
    }
    if (state === "formula_picker") {
      tab = "dose"; showScreen();
      if (typeof openFormulaPickerSheet === "function") openFormulaPickerSheet();
      return;
    }
    if (state === "convert") { tab = "dose"; openToolPage("convert"); return; }
    if (state === "tapper" || state === "drip_tapper") { tab = "iv"; openToolPage("tapper"); return; }
    if (state === "reference") { tab = "dose"; openToolPage("reference"); return; }
    if (state === "drills") { tab = "drills"; showScreen(); return; }
    if (state === "drill_active") { tab = "drills"; if (typeof startDrillMode === "function") startDrillMode("daily5"); return; }
    if (state === "trap" || state === "mistake_trap") { tab = "drills"; if (typeof startDrillMode === "function") startDrillMode("trap"); return; }
    if (state === "exam") { tab = "drills"; if (typeof startDrillMode === "function") startDrillMode("exam"); return; }
    if (state === "profile") { tab = "profile"; showScreen(); return; }
    if (state === "buddy" || state === "buddy_studio") { tab = "buddy"; showScreen(); return; }
    if (state === "theme" || state === "theme_studio") { tab = "themestudio"; showScreen(); return; }
    if (state === "more" || state === "more_settings") { tab = "profile"; pfSub = "more"; showScreen(); return; }
    if (state === "patch" || state === "patch_notes") { tab = "profile"; pfSub = "patch"; showScreen(); return; }
    if (state === "tour") { startTour(); return; }
    if (state === "update_banner") {
      upDis = false;
      upSt = { k: "new", v: "1.1.0", apk: "", notes: "Sample update preview" };
      tab = "dose";
      if (typeof openCalculator === "function") openCalculator("oral_dose", { desired: "500", desiredUnit: "mg", have: "250", haveUnit: "mg", qty: "1" }, true);
      else showScreen();
      upBan();
      return;
    }
    if (state === "skeleton") {
      tab = "dose";
      bar(brandHTML(), moonBtn() + avBtn());
      $("#view").innerHTML = typeof renderSkeleton === "function"
        ? renderSkeleton("calc")
        : '<div class="slv-calc-shell" aria-hidden="true"><section class="slv-disp"><span class="sk pill" style="height:34px;width:48%"></span><span class="sk pill" style="height:12px;width:68%"></span></section></div>';
      drawTabs();
      return;
    }
  }
};

/* ---------- Boot ---------- */
function boot() {
  ensureIslandHost();
  applyTheme();
  layApply();
  /* Re-apply Android FLAG_SECURE privacy setting on boot */
  try {
    if (window.PatoAndroid && typeof PatoAndroid.setSecure === "function") {
      PatoAndroid.setSecure(!!settings.secure);
    }
  } catch (_) {}
  /* Restore pending update banner if a newer version was cached */
  if (settings.upNew && upCmp(settings.upNew.v, APP_VERSION) > 0) {
    upSt = {
      k: "new",
      v: settings.upNew.v,
      apk: settings.upNew.apk || "",
      apkSha: settings.upNew.apkSha || "",
      ota: settings.upNew.ota || "",
      otaSha: settings.upNew.otaSha || "",
      shellMin: Number(settings.upNew.shellMin) || 0,
      notes: settings.upNew.notes || ""
    };
  }
  tab = ROOT_TABS.includes(settings.defaultTab) ? settings.defaultTab : "dose";
  booted = true;
  showScreen();
  if (!window.__skipWelcome) showWelcomeBack87();
  /* Notify Android shell that JS booted cleanly + schedule silent update check */
  try {
    if (window.PatoAndroid && typeof PatoAndroid.bootOk === "function") {
      setTimeout(() => { try { PatoAndroid.bootOk(); } catch (_) {} }, 600);
    }
  } catch (_) {}
  setTimeout(() => upAuto(true), 2200);
}
boot();
