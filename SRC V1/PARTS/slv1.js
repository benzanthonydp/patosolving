/* PatoSolving 1.0.0 slv1.js: core state, storage (psolv_*), scroll memory, keyboard-stable layout engine, 16 themes, 5-layer wave, dynamic island, 120Hz sheets, gooey menu, block-slice wvRun, skeletons, icons, and Orange brand logo. */

const APP_VERSION = "@@APPVER@@";
const LOGO_URL = "@@LOGO_URI@@";
const UPDATE_URL = "https://benzanthonydp.github.io/patosolving/version.json";
const APK_URL = "https://benzanthonydp.github.io/patosolving/patosolving.apk";

const HTML = document.documentElement;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ico = (p, s) => `<svg class="ic" width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

const ORANGE_LOGO_IMG = `<img src="${LOGO_URL}" alt="PatoSolving" class="brand-logo-img" decoding="async">`;
const orangeLogoHTML = (cls, alt) => `<img src="${LOGO_URL}" alt="${esc(alt || "PatoSolving")}" class="${esc(cls || "brand-logo-img")}" decoding="async">`;

const LS_SET = "psolv_settings_v1";
const LS_STATE = "psolv_state_v1";
const LS_DRAFT = "psolv_draft_v1";
const LS_LOG = "psolv_log_v1";
const LS_DRILL = "psolv_drill_v1";

/* Monochrome 24x24 inline SVG icons (zero emojis) */
const IC = {
  solve: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  drills: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  del: '<path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><path d="M12 10l4 4M16 10l-4 4"/>',
  steps: '<path d="M4 6h16M4 12h10M4 18h14"/>',
  tools: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5 5 0 0 1-6.9 6.9l-6.6 6.6a2.1 2.1 0 0 1-3-3l6.6-6.6a5 5 0 0 1 6.9-6.9l-3.1 3.1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  filter: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/>',
  pin: '<path d="M12 17v5M8 4h8l-1 6 3 3H6l3-3z"/>',
  star: '<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.2M12 16.3h.01"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  drop: '<path d="M12 3.5c3 4 6.5 7.3 6.5 10.7a6.5 6.5 0 0 1-13 0c0-3.4 3.5-6.7 6.5-10.7z"/><path d="M9.5 15a2.6 2.6 0 0 0 2.5 2.5"/>',
  syringe: '<path d="M18 2l4 4M17 7l3-3M19 9L8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  baby: '<circle cx="12" cy="9" r="5"/><path d="M10 8.5h.01M14 8.5h.01M9.5 11.5a3 3 0 0 0 5 0M5 21c1-3.5 3.6-5.5 7-5.5s6 2 7 5.5"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5.3 1.5 1 2.5 2 3 0-4 1-7 2-9.5z"/>',
  scale: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 10a4 4 0 0 1 8 0M12 10l2-2M7 16h10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3M8 7.5h7M8 11h5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  bin: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  dn: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  cp: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  swap: '<path d="M7 16V4M7 4L3 8M7 4l4 4M17 8v12M17 20l4-4M17 20l-4-4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2"/><circle cx="14.5" cy="9.5" r="1.2"/><circle cx="15.5" cy="14" r="1.2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};

/* 16 Clean Themes synced with PatoCOPAR 9.5.6 & PatoAdmin 5.4.4 (Punch removed) */
const THEMES_16 = [
  { id: "sorrel", name: "Sorrel", desc: "Off-White · Tomato", c: "#f7f5ef", p: "#5f7d56", pop: "#e8412c", dc: "#111512", dp: "#9dbb90", dpop: "#f46550" },
  { id: "tab", name: "Tab Navy", desc: "Navy · Hot Pink", c: "#f3f6fc", p: "#0f1b3d", pop: "#ff3d8b", dc: "#0c1326", dp: "#94c0f5", dpop: "#ff4d94" },
  { id: "pace", name: "Pace", desc: "Charcoal · Yellow", c: "#f2f3f5", p: "#2b2d31", pop: "#f5b81d", dc: "#17191c", dp: "#d9dadc", dpop: "#ffc93c" },
  { id: "cobalt", name: "Cobalt", desc: "Cobalt · Tangerine", c: "#f3f6fc", p: "#1e40af", pop: "#f97316", dc: "#0c1324", dp: "#79a8f8", dpop: "#fb923c" },
  { id: "espresso", name: "Espresso", desc: "Roast · Emerald", c: "#f8f4ee", p: "#4a2b1d", pop: "#0f966b", dc: "#15110e", dp: "#dfa97d", dpop: "#34d399" },
  { id: "forest", name: "Forest", desc: "Pine · Marigold", c: "#f3f7f4", p: "#144d36", pop: "#e09f1b", dc: "#0d1612", dp: "#6ac49f", dpop: "#f5c249" },
  { id: "burgundy", name: "Burgundy", desc: "Wine · Cerulean", c: "#faf4f5", p: "#731d37", pop: "#2185ba", dc: "#170e12", dp: "#e68da6", dpop: "#62b8e8" },
  { id: "teal", name: "Nordic Teal", desc: "Teal · Vivid Coral", c: "#f1f7f7", p: "#125257", pop: "#f25c43", dc: "#0c1617", dp: "#6bcac4", dpop: "#ff7b63" },
  { id: "obsidian", name: "Obsidian", desc: "Carbon · Crimson", c: "#f4f4f6", p: "#1e1f24", pop: "#dc2626", dc: "#111215", dp: "#d5d8df", dpop: "#f85149" },
  { id: "indigo", name: "Indigo", desc: "Indigo · Acid Lime", c: "#f4f5fc", p: "#2e328f", pop: "#7ca312", dc: "#0f1120", dp: "#9fa8f8", dpop: "#b5e042" },
  { id: "terracotta", name: "Terracotta", desc: "Clay · Deep Teal", c: "#faf4ee", p: "#b84522", pop: "#0f766e", dc: "#17110e", dp: "#ec8f68", dpop: "#4fd1c5" },
  { id: "plum", name: "Royal Plum", desc: "Plum · Warm Amber", c: "#f9f4f8", p: "#5e2256", pop: "#ea8c15", dc: "#160f16", dp: "#de96d4", dpop: "#f7b146" },
  { id: "slate", name: "Storm Slate", desc: "Slate · Fresh Mint", c: "#f3f6f8", p: "#334155", pop: "#12b082", dc: "#10151c", dp: "#a8b8cc", dpop: "#3ae0b0" },
  { id: "matcha", name: "Matcha", desc: "Matcha · Wild Berry", c: "#f6f7f1", p: "#4f6427", pop: "#cc2b66", dc: "#13160f", dp: "#b4cc7a", dpop: "#f05b91" },
  { id: "violet", name: "Deep Violet", desc: "Violet · Peach", c: "#f6f4fc", p: "#4d2b99", pop: "#f06449", dc: "#120f1d", dp: "#b8a3f8", dpop: "#ff856d" },
  { id: "mocha", name: "Mocha", desc: "Mocha · Cobalt", c: "#f7f4f0", p: "#6b4b3a", pop: "#2b5ce6", dc: "#161210", dp: "#d8b69c", dpop: "#6d96ff" }
];

const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };

const cleanBuddy = b => {
  const base = typeof PB !== "undefined" && PB.dT ? PB.dT : { skin: "duck", outfit: "coat", hat: "nurse", glasses: "round", mask: "none", move: "natural" };
  const o = Object.assign({}, base, b && typeof b === "object" ? b : {});
  if (typeof PB !== "undefined" && PB.dK) {
    ["skin", "outfit", "hat", "glasses", "mask", "move"].forEach(k => {
      if (PB.dK[k] && !PB.dK[k].some(x => x[0] === o[k])) o[k] = base[k];
    });
  }
  if (o.skin === "punch" || (typeof PB !== "undefined" && PB.de && PB.de(o) === "punch")) o.skin = base.skin;
  o.halo = !(b && b.halo === false);
  return o;
};

const DEFAULT_SETTINGS = () => ({
  theme: "light",
  accent: "sorrel",
  text: "m",
  anim: "normal",
  animUser: false,
  waveSpeed: "slow",
  splitSide: "left",
  defaultTab: "dose",
  proofMethod: "both",
  adultPumpDecimals: 0,
  pedsRounding: "halfUpSdrLock",
  morseHighCutoff: 45,
  ivCatchupCapPct: 25,
  wake: true,
  vibrate: true,
  swipe: true,
  secure: false,
  name: "Benz",
  photo: "",
  upAt: 0,
  upNew: null,
  buddy: cleanBuddy({ skin: "duck", outfit: "coat", hat: "nurse", glasses: "round", mask: "none", move: "natural", halo: true })
});

const DEFAULT_STATE = () => ({
  lastCalcId: "oral_dose",
  lastDoseId: "oral_dose",
  lastIvId: "iv_gravity",
  doseGroup: "dose",
  ivGroup: "rates",
  calcMode: "formula",
  favorites: ["iv_gravity", "oral_dose", "pedia_sdr", "crit_drip", "dka_insulin"],
  recentCalcs: [],
  openFams: { oral_parent: true, iv_blood: true, pedia_crit: false, ob_mat: false, er_labs: false, convert: false },
  solveCount: 0,
  holdsCaught: 0,
  tapsDone: 0
});

let settings = Object.assign(DEFAULT_SETTINGS(), lsGet(LS_SET) || {});
if (settings.defaultTab === "solve") settings.defaultTab = "dose";
delete settings.lastBackupAt;
settings.buddy = cleanBuddy(settings.buddy);

let appState = Object.assign(DEFAULT_STATE(), lsGet(LS_STATE) || {});
if (!appState.lastDoseId) appState.lastDoseId = "oral_dose";
if (!appState.lastIvId) appState.lastIvId = "iv_gravity";
if (!appState.doseGroup) appState.doseGroup = "dose";
if (!appState.ivGroup) appState.ivGroup = "rates";
if (!Array.isArray(appState.favorites)) appState.favorites = DEFAULT_STATE().favorites;
if (!Array.isArray(appState.recentCalcs)) appState.recentCalcs = [];
if (!appState.openFams || typeof appState.openFams !== "object") appState.openFams = DEFAULT_STATE().openFams;
let calcLog = Array.isArray(lsGet(LS_LOG)) ? lsGet(LS_LOG) : [];
let calcDraft = lsGet(LS_DRAFT) || {};

const saveSet = () => lsSet(LS_SET, settings);
const saveState = () => lsSet(LS_STATE, appState);
const saveDraft = () => lsSet(LS_DRAFT, calcDraft);
const saveLog = () => lsSet(LS_LOG, calcLog.slice(0, 120));

const getClinicalPolicy = () => ({
  pedsRounding: settings.pedsRounding || "halfUpSdrLock",
  ivCatchupCapPct: Number(settings.ivCatchupCapPct) || 25,
  morseHighCutoff: Number(settings.morseHighCutoff) || 45,
  adultPumpDecimals: Number(settings.adultPumpDecimals) === 1 ? 1 : 0
});

const normAccent = a => {
  const k = String(a || "").trim().toLowerCase();
  return THEMES_16.some(t => t.id === k) ? k : "sorrel";
};
const themeObj = id => THEMES_16.find(t => t.id === normAccent(id)) || THEMES_16[0];
const sysDark = () => {
  try { if (window.PatoAndroid && typeof PatoAndroid.isDark === "function") return !!PatoAndroid.isDark(); } catch (_) {}
  return !!(window.matchMedia && matchMedia("(prefers-color-scheme:dark)").matches);
};
const isDark = () => settings.theme === "dark" || (settings.theme === "auto" && sysDark());
const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const animOn = () => settings.anim !== "off" && !(reduced() && !settings.animUser);
const RATES = { off: 1, slow: 0.45, normal: 1, fast: 2.2 };
let rate = 1;

const hasAndroidSecure = () => !!(window.PatoAndroid && typeof PatoAndroid.setSecure === "function");
function isSecureScreen() {
  try {
    if (window.PatoAndroid && typeof PatoAndroid.isSecure === "function") return !!PatoAndroid.isSecure();
  } catch (_) {}
  return !!settings.secure;
}
function applySecureScreen(on) {
  const flag = !!on;
  settings.secure = flag;
  try {
    if (window.PatoAndroid && typeof PatoAndroid.setSecure === "function") PatoAndroid.setSecure(flag);
  } catch (_) {}
  return flag;
}

const themeTriHTML = (id, sm) => {
  const t = themeObj(id), dk = isDark();
  return `<span class="th-tri${sm ? " sm" : ""}" aria-hidden="true"><i style="background:${dk ? t.dc : t.c}"></i><i style="background:${dk ? t.dp : t.p}"></i><i style="background:${dk ? t.dpop : t.pop}"></i></span>`;
};

const buzz = ms => { if (settings.vibrate && navigator.vibrate) try { navigator.vibrate(ms || 18); } catch (_) {} };
const swHTML = (id, t, s, on) => `<label class="switch-row" for="${id}"><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ""}</span><input class="switch" type="checkbox" id="${id}" ${on ? "checked" : ""}></label>`;

function syncNativeBars() {
  const t = themeObj(settings.accent), dk = isDark();
  const bg = getComputedStyle(HTML).getPropertyValue("--cream").trim() || (dk ? t.dc : t.c);
  let tc = document.querySelector('meta[name="theme-color"]');
  if (!tc) { tc = document.createElement("meta"); tc.name = "theme-color"; document.head.appendChild(tc); }
  tc.content = bg;
  try {
    if (window.PatoAndroid && typeof PatoAndroid.setBars === "function") PatoAndroid.setBars(bg, !dk);
    else if (window.PatoAndroid && typeof PatoAndroid.bars === "function") PatoAndroid.bars(bg, !dk);
  } catch (_) {}
  wakeSync();
}

let wakeLockObj = null, wakeBusy = false;
async function wakeSync() {
  const on = !!settings.wake;
  if (window.PatoAndroid && typeof PatoAndroid.keepOn === "function") {
    try { PatoAndroid.keepOn(on); } catch (_) {}
    return;
  }
  if (!navigator.wakeLock || wakeBusy) return;
  wakeBusy = true;
  try {
    if (on && !wakeLockObj && !document.hidden) {
      wakeLockObj = await navigator.wakeLock.request("screen");
      wakeLockObj.addEventListener("release", () => { wakeLockObj = null; });
    } else if (!on && wakeLockObj) {
      await wakeLockObj.release();
    }
  } catch (_) {}
  wakeBusy = false;
}
document.addEventListener("visibilitychange", () => {
  HTML.classList.toggle("app-hidden", document.hidden);
  if (!document.hidden) wakeSync();
});

/* Broken-Avatar Fallback (PatoCOPAR 9.5.6 parity) */
document.addEventListener("error", e => {
  const img = e.target;
  if (img && img.tagName === "IMG" && img.closest(".avatar-btn,.phc,.idc76-av,.slv-prof-av")) {
    img.outerHTML = ico(IC.user, img.closest(".avatar-btn") ? 22 : 42);
  }
}, true);

/* Scroll Memory: every screen keeps its vertical and horizontal strip place */
try { history.scrollRestoration = "manual"; } catch (_) {}
const spot = {};
const sideEls = r => [...document.querySelectorAll((r || "#view") + " .slv-strip," + (r || "#view") + " .slv-fstrip," + (r || "#view") + " .srow," + (r || "#view") + " .tw," + (r || "#view") + " .tbox")];
const sideId = (e, i) => e.id || e.dataset.k || String(i);
function sideSave(r) {
  const o = {};
  sideEls(r).forEach((e, i) => { if (e.scrollLeft > 1) o[sideId(e, i)] = e.scrollLeft; });
  return o;
}
function sideLoad(o, r) {
  if (!o) return;
  sideEls(r).forEach((e, i) => { const x = o[sideId(e, i)]; if (x) e.scrollLeft = x; });
}
function spotSave(k, r) { if (k) spot[k] = { y: Math.round(window.scrollY), x: sideSave(r) }; }
function restoreY(y) {
  window.scrollTo(0, y);
  const t = ++restoreY.t;
  if (y <= 0) return;
  let n = 0;
  const again = () => {
    if (t !== restoreY.t || Math.abs(window.scrollY - y) <= 1 || ++n > 8) return;
    window.scrollTo(0, y);
    requestAnimationFrame(again);
  };
  requestAnimationFrame(again);
}
restoreY.t = 0;
["touchstart", "wheel"].forEach(n => window.addEventListener(n, () => { restoreY.t++; }, { passive: true }));
function spotLoad(k, top) {
  const s = !top && spot[k];
  restoreY(s ? s.y : 0);
  if (s) sideLoad(s.x);
}
function keepPlace(fn) {
  const y = window.scrollY, x = sideSave();
  fn();
  sideLoad(x);
  restoreY(y);
}

/* 4-Inset Cutout & Hardware Detection Bridge */
window.__patoSetInsets = function (o) {
  if (!o || typeof o !== "object") return;
  const t = Number.isFinite(o.t) ? o.t : Number.isFinite(o.top) ? o.top : null;
  const b = Number.isFinite(o.b) ? o.b : Number.isFinite(o.bottom) ? o.bottom : null;
  const l = Number.isFinite(o.l) ? o.l : Number.isFinite(o.left) ? o.left : null;
  const r = Number.isFinite(o.r) ? o.r : Number.isFinite(o.right) ? o.right : null;
  if (t !== null) HTML.style.setProperty("--sat", t + "px");
  if (b !== null) HTML.style.setProperty("--sab", b + "px");
  if (l !== null) HTML.style.setProperty("--sal", l + "px");
  if (r !== null) HTML.style.setProperty("--sar", r + "px");
  if (o.kind) HTML.setAttribute("data-hw", o.kind);
  if (o.nav) HTML.setAttribute("data-osnav", o.nav);
  const ab = $("#appbar");
  if (ab && ab.style.paddingTop) ab.style.paddingTop = "";
  layApply();
};

(function initInsets() {
  try {
    if (window.PatoAndroid && typeof PatoAndroid.getInsets === "function") {
      const j = JSON.parse(PatoAndroid.getInsets() || "null");
      if (j) { window.__patoSetInsets(j); return; }
    }
  } catch (_) {}
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) {
    const sh = Math.max(screen.width, screen.height);
    HTML.setAttribute("data-hw", sh >= 852 ? "di" : sh >= 812 ? "notch" : "flat");
  } else {
    HTML.setAttribute("data-hw", "flat");
  }
  HTML.setAttribute("data-osnav", "pill");
})();

/* Layout Engine: one / side / split (exact 32/68 split on w >= 840 && h >= 600) + Keyboard Layout-Stability Lock */
let layNow = "", layW = 0, booted = false;
let kbHold = 0, kbHoldT = 0, kbFull = 0, kbFullW = 0;
const layCalc = () => {
  const w = innerWidth, h = innerHeight;
  return (w >= 840 && h >= 600) ? "split" : (w > h && h < 600) ? "side" : "one";
};
const tierCalc = w => w < 360 ? "xs" : w < 600 ? "sm" : w < 840 ? "md" : w < 1200 ? "lg" : "xl";
const isSplit = () => layNow === "split";
const isTyp = e => !!e && (e.tagName === "TEXTAREA" || (e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|range|file|image|reset)$/.test(e.type)));
const typingNow = () => isTyp(document.activeElement);
const vpH = () => { const v = window.visualViewport; return Math.round(v ? Math.min(innerHeight, v.height) : innerHeight); };
const kbShort = () => vpH() < kbFull - 24;

function layApply() {
  const w = innerWidth, h = innerHeight;
  const sd = settings.splitSide === "right" ? "right" : "left";
  let lay = layCalc();
  kbFull = w !== kbFullW || !(typingNow() || Date.now() < kbHold) ? vpH() : Math.max(kbFull, vpH());
  kbFullW = w;
  if (layNow && w === layW && (typingNow() || Date.now() < kbHold) && kbShort()) lay = layNow;
  const chg = lay !== layNow || sd !== HTML.getAttribute("data-side");
  layW = w;
  layNow = lay;
  HTML.setAttribute("data-lay", lay);
  HTML.setAttribute("data-side", sd);
  HTML.setAttribute("data-tier", tierCalc(w));
  HTML.setAttribute("data-orient", w > h ? "land" : "port");
  if (chg && booted && typeof showScreen === "function") showScreen();
}

function vvSheet() {
  const v = window.visualViewport;
  if (!v) return;
  const k = Math.max(0, Math.round(innerHeight - v.height - v.offsetTop));
  const s = HTML.style;
  s.setProperty("--kbd", k + "px");
  s.setProperty("--vvh", Math.round(v.height) + "px");
  HTML.classList.toggle("vvk", k > 120);
}

window.addEventListener("resize", layApply);
window.addEventListener("orientationchange", () => setTimeout(layApply, 150));
document.addEventListener("focusout", e => {
  if (!isTyp(e.target)) return;
  kbHold = Date.now() + 700;
  clearTimeout(kbHoldT);
  kbHoldT = setTimeout(layApply, 760);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener("scroll", vvSheet);
  window.visualViewport.addEventListener("resize", () => {
    layApply();
    vvSheet();
    const sh = $("#sheet-root .sheet");
    if (!sh) return;
    const ae = document.activeElement;
    if (!ae || !sh.contains(ae) || !ae.matches("input,textarea")) return;
    try { ae.scrollIntoView({ block: "nearest", behavior: animOn() ? "smooth" : "auto" }); } catch (_) { ae.scrollIntoView(false); }
  });
}

function setRate(v) {
  rate = v;
  try { document.getAnimations().forEach(a => { a.playbackRate = v; }); } catch (_) {}
}
["animationstart", "transitionrun"].forEach(n => document.addEventListener(n, e => {
  if (rate === 1 || !e.target || !e.target.getAnimations) return;
  try { e.target.getAnimations().forEach(a => { if (a.playbackRate !== rate) a.playbackRate = rate; }); } catch (_) {}
}, true));

function applyTheme(deferBars) {
  const d = isDark();
  settings.accent = normAccent(settings.accent);
  HTML.setAttribute("data-theme", d ? "dark" : "light");
  HTML.setAttribute("data-accent", settings.accent);
  HTML.setAttribute("data-text", settings.text || "m");
  const on = animOn();
  HTML.classList.toggle("anim", on);
  setRate(on ? (RATES[settings.anim] || 1) : 1);
  if (typeof PB !== "undefined" && PB.live) {
    document.querySelectorAll(".brand .duck").forEach(el => PB.live(el, rate));
  }
  if (!deferBars) syncNativeBars();
}
const applyLook = applyTheme;

/* 5-Layer Ocean Water Wave Engine (exact PatoCOPAR 9.5.6 wwDraw5LayerRing + runThemeRipple) */
let themeVT = null, themeVtFinish = null, themeVtSkipAt = 0, themeVtSkipPos = null;
let themeWaveRaf = 0, themeWaveCv = null, themeWaveHold = null, themeWaveEdge = null, themeWaveRule = null;
const WW_TRIG = new Map();
const WW_DUR = { slow: 1750, normal: 920, fast: 540, off: 0 };

function wwSkipActive(ev) {
  if (!themeVT) return false;
  const vt = themeVT, fin = themeVtFinish;
  themeVT = null;
  themeVtFinish = null;
  themeVtSkipAt = Date.now();
  themeVtSkipPos = ev && Number.isFinite(ev.clientX) ? { x: ev.clientX, y: ev.clientY } : null;
  try { if (typeof vt.skipTransition === "function") vt.skipTransition(); } catch (_) {}
  wwCleanup();
  syncNativeBars();
  if (typeof fin === "function") try { fin(); } catch (_) {}
  return true;
}
window.addEventListener("pointerdown", e => {
  if (themeVT) wwSkipActive(e);
}, true);
window.addEventListener("mousedown", e => {
  if (themeVT) wwSkipActive(e);
}, true);
window.addEventListener("click", e => {
  if (!themeVtSkipAt) return;
  const age = Date.now() - themeVtSkipAt;
  const pos = themeVtSkipPos;
  themeVtSkipAt = 0;
  themeVtSkipPos = null;
  if (age > 700) return;
  if (e.target !== HTML && e.target !== document.body) return;
  const cx = Number.isFinite(e.clientX) && (e.clientX || e.clientY) ? e.clientX : (pos ? pos.x : 0);
  const cy = Number.isFinite(e.clientY) && (e.clientX || e.clientY) ? e.clientY : (pos ? pos.y : 0);
  const real = document.elementFromPoint(cx, cy);
  if (!real || real === HTML || real === document.body) return;
  e.stopImmediatePropagation();
  const target = real.closest("button,a,label,input,select,[role=button],[data-tab],[data-do]") || real;
  if (typeof target.click === "function") target.click();
}, true);

function wwIsLowEnd() {
  try {
    const mem = Number(navigator.deviceMemory) || 0, cpu = Number(navigator.hardwareConcurrency) || 0;
    const sd = !!(navigator.connection && navigator.connection.saveData);
    return sd || (mem > 0 && mem <= 3) || (cpu > 0 && cpu <= 4);
  } catch (_) { return false; }
}
function wwGetTrig(pts) {
  let t = WW_TRIG.get(pts);
  if (!t) {
    const ca = new Float32Array(pts), sa = new Float32Array(pts), ang = new Float32Array(pts);
    for (let i = 0; i < pts; i++) { const a = (i / pts) * Math.PI * 2; ang[i] = a; ca[i] = Math.cos(a); sa[i] = Math.sin(a); }
    t = { ca, sa, ang, xs: new Float32Array(pts), ys: new Float32Array(pts), ixs: new Float32Array(pts), iys: new Float32Array(pts), rxs: new Float32Array(pts), rys: new Float32Array(pts) };
    WW_TRIG.set(pts, t);
  }
  return t;
}
function wwClipRule() {
  if (themeWaveRule) return themeWaveRule;
  const st = document.createElement("style"); st.id = "ww-dyn";
  st.textContent = "::view-transition-new(root){clip-path:none}";
  document.head.appendChild(st);
  themeWaveRule = (st.sheet && st.sheet.cssRules && st.sheet.cssRules[0]) || null;
  return themeWaveRule;
}
function wwSetClip(val) { const r = wwClipRule(); if (r) r.style.clipPath = val || "none"; }
const wwEase = p => { const t = p < 0 ? 0 : p > 1 ? 1 : p; return 0.5 - 0.5 * Math.cos(Math.PI * Math.pow(t, 0.88)); };
function wwRad(baseR, a, amp, f1, f2, ph1, ph2) {
  if (baseR <= 0) return 0;
  return Math.max(0, baseR + amp * (0.56 * Math.sin(f1 * a + ph1) + 0.28 * Math.sin(f2 * a - ph2) + 0.16 * Math.cos((f1 - 3) * a + ph1 * 0.65)));
}
function wwSpline(ctx, xs, ys, pts, low, open) {
  if (!open) ctx.beginPath();
  if (low) {
    ctx.moveTo(xs[0], ys[0]);
    for (let i = 1; i < pts; i++) ctx.lineTo(xs[i], ys[i]);
  } else {
    ctx.moveTo((xs[pts - 1] + xs[0]) * 0.5, (ys[pts - 1] + ys[0]) * 0.5);
    for (let i = 0; i < pts; i++) { const ni = (i + 1) % pts; ctx.quadraticCurveTo(xs[i], ys[i], (xs[i] + xs[ni]) * 0.5, (ys[i] + ys[ni]) * 0.5); }
  }
  ctx.closePath();
}
function wwBandFast(ctx, tr, cx, cy, rOut, ampOut, f1, f2, ph1, ph2, rIn, fill, stroke, sw, pts, low) {
  const xs = tr.xs, ys = tr.ys;
  for (let i = 0; i < pts; i++) { const r = wwRad(rOut, tr.ang[i], ampOut, f1, f2, ph1, ph2); xs[i] = cx + tr.ca[i] * r; ys[i] = cy + tr.sa[i] * r; }
  wwSpline(ctx, xs, ys, pts, low, false);
  if (rIn > 2) wwSpline(ctx, tr.rxs, tr.rys, pts, low, true);
  ctx.fillStyle = fill; ctx.fill("evenodd");
  wwSpline(ctx, xs, ys, pts, low, false);
  ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke();
}
function wwAccentRGB() {
  const raw = getComputedStyle(HTML).getPropertyValue("--accent").trim() || "#5f7d56";
  if (raw.startsWith("#")) {
    const h = raw.length === 4 ? raw[1] + raw[1] + raw[2] + raw[2] + raw[3] + raw[3] : raw.slice(1, 7);
    return [parseInt(h.slice(0, 2), 16) || 95, parseInt(h.slice(2, 4), 16) || 125, parseInt(h.slice(4, 6), 16) || 86];
  }
  const m = raw.match(/\d+/g);
  return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : [95, 125, 86];
}
const wwMix = (rgb, to, k) => [Math.round(rgb[0] + (to[0] - rgb[0]) * k), Math.round(rgb[1] + (to[1] - rgb[1]) * k), Math.round(rgb[2] + (to[2] - rgb[2]) * k)];
const wwRgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
let _wwPalCache = { k: "", v: null };
function wwPal(toDark) {
  const k = (HTML.getAttribute("data-accent") || "") + "|" + (toDark ? 1 : 0);
  if (_wwPalCache.k === k && _wwPalCache.v) return _wwPalCache.v;
  const acc = wwAccentRGB();
  const hi = wwMix(acc, [255, 253, 248], toDark ? 0.44 : 0.62);
  const mid = wwMix(acc, toDark ? [24, 28, 34] : [244, 238, 223], toDark ? 0.52 : 0.45);
  const deep = wwMix(acc, toDark ? [18, 20, 23] : [251, 248, 240], toDark ? 0.72 : 0.56);
  const v = toDark
    ? { l1f: wwRgba(acc, 0.22), l1s: wwRgba(hi, 0.38), l2f: wwRgba(mid, 0.38), l2s: wwRgba(hi, 0.46), l3f: wwRgba(deep, 0.54), l3s: "rgba(232,238,244,.38)", fh: wwRgba(acc, 0.32), fc: "rgba(248,245,238,.82)", tr: wwRgba(hi, 0.36), sp: wwRgba(acc, 0.58) }
    : { l1f: wwRgba(hi, 0.30), l1s: wwRgba(acc, 0.30), l2f: wwRgba(mid, 0.34), l2s: wwRgba(acc, 0.40), l3f: wwRgba(deep, 0.46), l3s: "rgba(255,253,248,.66)", fh: wwRgba(acc, 0.22), fc: "rgba(255,254,250,.92)", tr: wwRgba(acc, 0.30), sp: wwRgba(acc, 0.52) };
  _wwPalCache = { k, v };
  return v;
}
function wwDraw5LayerRing(ctx, W, H, p, isDarkFlag, rStart, rSpan, phOff) {
  const cx = W * 0.5, cy = H * 0.5, pts = 96, tr = wwGetTrig(pts), pal = wwPal(isDarkFlag);
  ctx.clearRect(0, 0, W, H);
  if (p <= 0.01 || p >= 0.99) return;
  const r0 = rStart || 66, sp = rSpan || 26, sc = r0 / 66;
  const e = wwEase(p), R = r0 + e * sp, bell = Math.sin(Math.min(1, p * 1.04) * Math.PI);
  const fi = p < 0.22 ? p / 0.22 : 1, fo = p > 0.58 ? Math.max(0, 1 - (p - 0.58) / 0.42) : 1;
  const alpha = fi * fo * 0.76; if (alpha <= 0.01) return;
  const ph = (phOff || 0) + p * 2.6;
  const ixs = tr.ixs, iys = tr.iys, rxs = tr.rxs, rys = tr.rys;
  for (let i = 0; i < pts; i++) {
    const a = tr.ang[i];
    const r = R + (1.2 + 2.1 * bell) * sc * (0.52 * Math.sin(5 * a + ph) + 0.30 * Math.sin(8 * a - ph * 1.2) + 0.18 * Math.cos(3 * a + ph * 0.7));
    const px = cx + tr.ca[i] * r, py = cy + tr.sa[i] * r;
    ixs[i] = px; iys[i] = py; const ri = pts - 1 - i; rxs[ri] = px; rys[ri] = py;
  }
  ctx.save(); ctx.globalAlpha = alpha;
  wwBandFast(ctx, tr, cx, cy, R + (8.5 * bell + 2.8) * sc, (1.8 + 2.8 * bell) * sc, 4, 7, ph * 0.75, ph * 1.05, R, pal.l1f, pal.l1s, 0.95, pts, false);
  wwBandFast(ctx, tr, cx, cy, R + (5.2 * bell + 1.7) * sc, (1.4 + 2.2 * bell) * sc, 6, 9, -ph * 0.95, ph * 0.8, R, pal.l2f, pal.l2s, 1.1, pts, false);
  wwBandFast(ctx, tr, cx, cy, R + (2.5 * bell + 0.8) * sc, (1.0 + 1.6 * bell) * sc, 7, 11, ph * 1.1, -ph * 0.85, R, pal.l3f, pal.l3s, 1.0, pts, false);
  wwSpline(ctx, ixs, iys, pts, false, false); ctx.strokeStyle = pal.fc; ctx.lineWidth = 1.5; ctx.stroke();
  const rt = R - 6.5 * sc;
  if (rt > r0 - 2) {
    const tpts = 64, ttr = wwGetTrig(tpts), tx = ttr.xs, ty = ttr.ys;
    for (let i = 0; i < tpts; i++) { const r = rt + (0.8 + 1.1 * bell) * sc * Math.sin(5 * ttr.ang[i] - ph * 0.7); tx[i] = cx + ttr.ca[i] * r; ty[i] = cy + ttr.sa[i] * r; }
    ctx.globalAlpha = alpha * Math.max(0, 0.75 - p * 0.45);
    wwSpline(ctx, tx, ty, tpts, false, false); ctx.strokeStyle = pal.tr; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}
function startRingCanvas(cv) {
  if (!cv) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  cv.width = Math.round(220 * dpr); cv.height = Math.round(220 * dpr);
  const ctx = cv.getContext("2d"); if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!animOn() || reduced()) { wwDraw5LayerRing(ctx, 220, 220, 0.42, isDark(), 66, 26, 0); return; }
  const t0 = performance.now(), ACTIVE = 4200, CYCLE = 6000;
  const loop = now => {
    if (!cv.isConnected) return;
    const el = now - t0, loc = el % CYCLE;
    if (loc < ACTIVE) wwDraw5LayerRing(ctx, 220, 220, loc / ACTIVE, isDark(), 66, 26, Math.floor(el / CYCLE) * 1.4);
    else ctx.clearRect(0, 0, 220, 220);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
function wwEdge(cx, cy, maxR, p, low) {
  if (p <= 0.001) p = 0.001;
  const R = wwEase(p) * (maxR + 115), bell = Math.sin(Math.min(1, p * 1.04) * Math.PI);
  const amp = (4 + 13 * bell) * Math.min(1.25, Math.max(0.75, maxR / 720)), ph = p * 6.4, pts = low ? 28 : 36, tr = wwGetTrig(pts), o = [];
  for (let i = 0; i < pts; i++) { const r = wwRad(R, tr.ang[i], amp, 8, 13, ph, ph * 1.35); o.push((cx + tr.ca[i] * r).toFixed(1) + "px " + (cy + tr.sa[i] * r).toFixed(1) + "px"); }
  return "polygon(" + o.join(",") + ")";
}
function wwDrawFrame(ctx, W, H, cx, cy, maxR, p, toDark, low) {
  ctx.clearRect(0, 0, W, H);
  if (p <= 0.001) return;
  const e = wwEase(p), R = e * (maxR + 115), bell = Math.sin(Math.min(1, p * 1.04) * Math.PI);
  const sc = Math.min(1.25, Math.max(0.75, maxR / 720));
  const ampM = (4 + 13 * bell) * sc, amp3 = (5 + 15 * bell) * sc, amp2 = (6 + 18 * bell) * sc, amp1 = (7 + 21 * bell) * sc, ph = p * 6.4;
  const pts = low ? 28 : 36, tr = wwGetTrig(pts), pal = wwPal(toDark);
  const ixs = tr.ixs, iys = tr.iys, rxs = tr.rxs, rys = tr.rys;
  for (let i = 0; i < pts; i++) {
    const r = wwRad(R, tr.ang[i], ampM, 8, 13, ph, ph * 1.35);
    const px = cx + tr.ca[i] * r, py = cy + tr.sa[i] * r;
    ixs[i] = px; iys[i] = py; const ri = pts - 1 - i; rxs[ri] = px; rys[ri] = py;
  }
  const fo = p > 0.84 ? Math.max(0, 1 - (p - 0.84) / 0.16) : 1;
  ctx.save(); ctx.globalAlpha = fo;
  wwBandFast(ctx, tr, cx, cy, R + (26 + 64 * bell) * sc, amp1, 6, 11, ph * 0.8, ph * 1.1, R, pal.l1f, pal.l1s, 1.5, pts, low);
  wwBandFast(ctx, tr, cx, cy, R + (16 + 40 * bell) * sc, amp2, 7, 13, -ph * 1.1, ph * 0.9, R, pal.l2f, pal.l2s, 1.7, pts, low);
  wwBandFast(ctx, tr, cx, cy, R + (9 + 19 * bell) * sc, amp3, 9, 15, ph * 1.2, -ph * 1.0, R, pal.l3f, pal.l3s, 1.5, pts, low);
  if (R > 3) { wwSpline(ctx, ixs, iys, pts, low, false); ctx.strokeStyle = pal.fh; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = pal.fc; ctx.lineWidth = 2.4; ctx.stroke(); }
  ctx.restore();
}
function wwCleanup() {
  if (themeWaveRaf) { cancelAnimationFrame(themeWaveRaf); themeWaveRaf = 0; }
  [themeWaveHold, themeWaveEdge].forEach(a => { if (a) try { a.cancel(); } catch (_) {} });
  themeWaveHold = themeWaveEdge = null;
  if (themeWaveCv) { themeWaveCv.remove(); themeWaveCv = null; }
  HTML.classList.remove("vt-run");
  wwSetClip("none");
}
function syncThemeBtnInPlace() {
  const b = $("#theme-btn"); if (!b) return;
  const d = isDark();
  b.innerHTML = ico(d ? IC.sun : IC.moon);
  b.setAttribute("aria-label", "Switch to " + (d ? "light" : "dark") + " mode");
}
function runThemeRipple(applyFast, ev, afterDone) {
  const spd = settings.waveSpeed || "slow";
  const dur = WW_DUR[spd] != null ? WW_DUR[spd] : 1750;
  if (!animOn() || reduced() || dur <= 0) {
    HTML.classList.add("theme-fade"); applyFast(); syncNativeBars(); if (afterDone) afterDone();
    setTimeout(() => HTML.classList.remove("theme-fade"), 240);
    return;
  }
  wwCleanup();
  let x = innerWidth - 76, y = 34;
  const btn = (ev && ev.target && ev.target.closest && ev.target.closest("#theme-btn")) || $("#theme-btn");
  if (btn) { const rc = btn.getBoundingClientRect(); x = Math.round(rc.left + rc.width / 2); y = Math.round(rc.top + rc.height / 2); }
  else if (ev && Number.isFinite(ev.clientX)) { x = Math.round(ev.clientX); y = Math.round(ev.clientY); }
  const W = innerWidth, H = innerHeight, maxR = Math.ceil(Math.hypot(Math.max(x, W - x), Math.max(y, H - y)));
  const low = wwIsLowEnd(), toDark = isDark();
  let cachedCream = toDark ? "#111512" : "#f7f5ef";
  const makeCv = () => {
    const cv = document.createElement("canvas");
    cv.className = "ww-canvas"; cv.width = W; cv.height = H;
    document.body.appendChild(cv); themeWaveCv = cv;
    return cv.getContext("2d");
  };
  if (document.startViewTransition) {
    try {
      wwSetClip(`circle(0px at ${x}px ${y}px)`);
      let ctx = null;
      const t = document.startViewTransition(() => {
        HTML.classList.add("vt-run");
        ctx = makeCv();
        applyFast();
        _wwPalCache = { k: "", v: null };
        wwPal(toDark);
        cachedCream = getComputedStyle(HTML).getPropertyValue("--cream").trim() || cachedCream;
      });
      themeVT = t;
      const finishAll = () => { if (themeVT !== t) return; themeVT = null; themeVtFinish = null; wwCleanup(); syncNativeBars(); if (afterDone) afterDone(); };
      themeVtFinish = () => { if (afterDone) afterDone(); };
      t.ready.then(() => {
        try { themeWaveHold = HTML.animate([{ opacity: 1 }, { opacity: 1 }], { duration: dur + 80, easing: "linear", pseudoElement: "::view-transition-old(root)" }); } catch (_) {}
        const t0 = performance.now();
        let edge = null;
        try {
          const kf = []; for (let i = 0; i <= 48; i++) kf.push({ clipPath: wwEdge(x, y, maxR, i / 48, low) });
          edge = HTML.animate(kf, { duration: dur, fill: "both", pseudoElement: "::view-transition-new(root)" });
          edge.startTime = t0; themeWaveEdge = edge;
        } catch (_) {}
        let barsSynced = false;
        const tick = now => {
          const p = Math.min(1, (now - t0) / dur);
          if (!barsSynced && p >= 0.04) {
            barsSynced = true;
            try { window.PatoAndroid && typeof PatoAndroid.setBarIcons === "function" && PatoAndroid.setBarIcons(!toDark); } catch (_) {}
            const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = cachedCream;
          }
          if (ctx) wwDrawFrame(ctx, W, H, x, y, maxR, p, toDark, low);
          if (!edge) wwSetClip(ctx && p < 0.995 ? wwEdge(x, y, maxR, p, low) : "none");
          if (p < 1) themeWaveRaf = requestAnimationFrame(tick);
          else { themeWaveRaf = 0; finishAll(); }
        };
        themeWaveRaf = requestAnimationFrame(tick);
      }).catch(() => { applyFast(); finishAll(); });
      t.finished.then(finishAll, finishAll);
      setTimeout(finishAll, dur + 500);
      return;
    } catch (_) { wwCleanup(); }
  }
  applyFast();
  const ctx = makeCv(), t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    if (ctx) wwDrawFrame(ctx, W, H, x, y, maxR, p, toDark, low);
    if (p < 1) themeWaveRaf = requestAnimationFrame(tick);
    else { wwCleanup(); syncNativeBars(); if (afterDone) afterDone(); }
  };
  themeWaveRaf = requestAnimationFrame(tick);
}

function setTheme(v, ev) {
  const was = isDark();
  settings.theme = v; saveSet();
  const applyFast = () => { applyTheme(true); syncThemeBtnInPlace(); };
  const afterDone = () => { if (typeof tab === "string" && (tab === "themestudio" || tab === "profile")) showScreen(); };
  if (was === isDark()) { applyTheme(false); syncThemeBtnInPlace(); afterDone(); return; }
  runThemeRipple(applyFast, ev, afterDone);
}

/* Pure #000000 Swipeable Dynamic Island (Zero Toast Cards) */
let islT = 0, islKey = "", islCnt = 0, islUndoFn = null, islGo = null;
function ensureIslandHost() {
  let h = $("#island-host");
  if (!h) { h = document.createElement("div"); h.id = "island-host"; document.body.appendChild(h); }
  return h;
}
function islandHide(dir) {
  islGo = null; clearTimeout(islT); islT = 0; islKey = ""; islCnt = 0; islUndoFn = null;
  const h = $("#island-host"), p = h && h.querySelector(".island-pill");
  if (p) {
    if (dir === "l" || dir === "r") {
      p.style.transition = "transform .24s cubic-bezier(.32,.72,0,1),opacity .18s ease";
      p.style.transform = `translate3d(${dir === "l" ? -130 : 130}px,0,0) scale(.72)`;
      p.style.opacity = "0";
    } else { p.style.transition = ""; p.style.transform = ""; p.style.opacity = ""; }
    p.classList.remove("show");
  }
  document.body.classList.remove("island-active");
}
function wireIslandSwipe(p) {
  if (!p || p._sw) return; p._sw = true;
  let x0 = 0, y0 = 0, dx = 0, dy = 0, t0 = 0, drag = false, pid = null;
  p.addEventListener("pointerdown", e => {
    if (e.target.closest("button")) return;
    x0 = e.clientX; y0 = e.clientY; dx = 0; dy = 0; t0 = Date.now(); drag = true; pid = e.pointerId;
    clearTimeout(islT); p.classList.add("isl-drag");
    try { p.setPointerCapture(pid); } catch (_) {}
  });
  p.addEventListener("pointermove", e => {
    if (!drag) return;
    dx = e.clientX - x0; dy = e.clientY - y0;
    const ay = dy > 0 ? Math.min(12, dy * 0.24) : dy;
    const sc = ay < 0 ? Math.max(0.74, 1 + ay / 140) : 1;
    p.style.transform = `translate3d(${Math.round(dx)}px,${Math.round(ay)}px,0) scale(${sc.toFixed(3)})`;
    p.style.opacity = String(Math.max(0.35, 1 - Math.max(Math.abs(dx) / 160, ay < 0 ? Math.abs(ay) / 72 : 0) * 0.65));
  });
  const end = () => {
    if (!drag) return; drag = false; p.classList.remove("isl-drag");
    try { if (pid != null) p.releasePointerCapture(pid); } catch (_) {}
    const dt = Math.max(1, Date.now() - t0), vx = dx / dt, vy = dy / dt;
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      p.style.transform = ""; p.style.opacity = "";
      const on = p.classList.toggle("open"); p.setAttribute("aria-expanded", String(on));
      islT = setTimeout(() => islandHide(), on ? 9000 : 2600);
      return;
    }
    if (dy < -24 || vy < -0.32) { islandHide("u"); return; }
    if (dx < -48 || vx < -0.42) { islandHide("l"); return; }
    if (dx > 48 || vx > 0.42) { islandHide("r"); return; }
    p.style.transform = ""; p.style.opacity = "";
    islT = setTimeout(() => islandHide(), 2200);
  };
  p.addEventListener("pointerup", end);
  p.addEventListener("pointercancel", end);
}
function islandPush(title, opts) {
  const h = ensureIslandHost();
  opts = opts || {};
  const key = String(opts.key || title), up = document.body.classList.contains("island-active");
  if (key === islKey && up) islCnt++; else { islKey = key; islCnt = 1; }
  islGo = typeof opts.onTap === "function" ? opts.onTap : null;
  islUndoFn = typeof opts.onUndo === "function" ? opts.onUndo : null;
  const tone = opts.tone === "warn" ? "warn" : (opts.tone === "err" || opts.tone === "bad") ? "bad" : "";
  const icHtml = ico(tone === "warn" || tone === "bad" ? IC.alert : IC.check, 14);
  const sub = opts.sub ? `<small>${esc(opts.sub)}</small>` : "";
  const cnt = `<span class="isl-cnt"${islCnt > 1 ? "" : " hidden"}>x${islCnt}</span>`;
  const act = islUndoFn ? `<button type="button" class="isl-act" id="isl-undo">${esc(opts.undoLbl || "Undo")}</button>` : "";
  const chev = islGo || opts.sub || String(title).length > 34 ? `<span class="isl-chev" aria-hidden="true">${ico(IC.down, 14)}</span>` : "";
  const more = islGo ? `<div class="isl-more"><div><button type="button" class="btn" id="isl-go">${esc(opts.act || "Open")}</button></div></div>` : "";
  h.innerHTML = `<div class="island-pill" role="status"><span class="isl-ic${tone ? " " + tone : ""}">${icHtml}</span><span class="isl-tx"><b>${esc(title)}</b>${sub}</span>${cnt}${act}${chev}${more}</div>`;
  const gb = $("#isl-go"); if (gb) gb.addEventListener("click", () => { const fn = islGo; islandHide(); if (fn) fn(); });
  const ub = $("#isl-undo"); if (ub) ub.addEventListener("click", () => { const fn = islUndoFn; islandHide(); if (fn) fn(); });
  const p = h.querySelector(".island-pill");
  if (p) { void p.offsetWidth; p.classList.add("show"); wireIslandSwipe(p); }
  document.body.classList.add("island-active");
  clearTimeout(islT);
  const dur = Number(opts.dur) > 0 ? Number(opts.dur) : (tone === "bad" ? 8000 : tone === "warn" ? 5000 : islUndoFn ? 4200 : 2600);
  islT = setTimeout(() => islandHide(), dur);
  return true;
}
const toast = (msg, tone, opts) => islandPush(msg, Object.assign({ tone: typeof tone === "string" ? tone : (tone ? "bad" : "ok") }, opts || {}));

/* Real Spring Physics + #pato-goo Liquid Gooey Menus (Solid --paper, stayOpen filters) */
const PATO_SPRINGS = { snappy: { k: 380, c: 28, m: 0.9 }, tile: { k: 300, c: 20, m: 1 }, buoyant: { k: 260, c: 22, m: 1 }, search: { k: 340, c: 26, m: 1 } };
function patoSpring(o) {
  const cfg = typeof o.preset === "string" && PATO_SPRINGS[o.preset] ? PATO_SPRINGS[o.preset] : { k: o.stiffness || 320, c: o.damping || 24, m: o.mass || 1 };
  let x = o.from ?? 0, v = o.v0 ?? 0, to = o.to ?? 1, raf = 0, last = 0, dead = false;
  if (!animOn() || reduced()) {
    if (o.onUpdate) o.onUpdate(to, 0);
    if (o.onDone) o.onDone(to);
    return { stop() {}, setTo(nt) { to = nt; if (o.onUpdate) o.onUpdate(nt, 0); } };
  }
  const step = ts => {
    if (dead) return; if (!last) last = ts;
    const dt = Math.min(0.032, (ts - last) / 1000); last = ts;
    v += ((-cfg.k * (x - to) - cfg.c * v) / cfg.m) * dt; x += v * dt;
    if (o.onUpdate) o.onUpdate(x, v);
    if (Math.abs(v) < 0.015 && Math.abs(x - to) < 0.008) { x = to; if (o.onUpdate) o.onUpdate(to, 0); dead = true; if (o.onDone) o.onDone(to); return; }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return { stop() { dead = true; cancelAnimationFrame(raf); } };
}
function ensureGooFilter() {
  if (!$("#pato-goo-defs")) {
    const s = document.createElement("div"); s.id = "pato-goo-defs"; s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<svg width="0" height="0"><defs><filter id="pato-goo" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -9" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="atop"/></filter></defs></svg>';
    document.body.appendChild(s);
  }
}
let _gMenu = null, _gMenuTrig = null, _gMenuClosing = false;
function closeGooeyMenu(instant) {
  if (!_gMenu) return false;
  const st = _gMenu;
  if (instant || !animOn() || reduced()) {
    if (st.sp) st.sp.stop();
    if (st.trig) st.trig.setAttribute("aria-expanded", "false");
    if (st.card && st.card.isConnected) st.card.remove();
    _gMenu = null; _gMenuTrig = null; _gMenuClosing = false;
    return true;
  }
  if (_gMenuClosing) return true;
  _gMenuClosing = true;
  st.sp = patoSpring({
    stiffness: 250, damping: 26, from: 1, to: 0,
    onUpdate(val) { const c = Math.max(0, val); st.card.style.opacity = String(c); st.card.style.transform = `scale(${(0.86 + 0.14 * c).toFixed(3)})`; },
    onDone() { if (st.card && st.card.isConnected) st.card.remove(); if (st.trig) st.trig.setAttribute("aria-expanded", "false"); if (_gMenu === st) { _gMenu = null; _gMenuTrig = null; _gMenuClosing = false; } }
  });
  return true;
}
function openGooeyMenu(trigger, items, opts) {
  if (!trigger || !Array.isArray(items) || !items.length) return;
  if (_gMenu && _gMenuTrig === trigger && !_gMenuClosing) { closeGooeyMenu(); return; }
  if (_gMenu) closeGooeyMenu(true);
  ensureGooFilter();
  opts = opts || {};
  const r1 = trigger.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  const card = document.createElement("div");
  card.className = "gmenu-single"; card.setAttribute("role", "menu");
  card.innerHTML = items.map((it, i) => {
    if (it.sep) return '<div class="gm-sep" role="separator"></div>';
    if (it.hdr) return `<div class="gm-sec">${esc(it.hdr)}</div>`;
    return `<button type="button" role="menuitem" class="gmenu88-it${it.bad ? " bad" : ""}${it.sel || it.on ? " on" : ""}" data-i="${i}"><span>${esc(it.label)}</span>${it.meta ? `<small class="gm-st">${esc(it.meta)}</small>` : ""}</button>`;
  }).join("");
  card.style.visibility = "hidden"; document.body.appendChild(card);
  const pn = trigger.closest(".sp-l,.sp-r,.usp-l,.usp-r"), pr = pn && pn.getBoundingClientRect(), inP = !!pr && pr.width > 120 && pr.width < vw - 24;
  const minL = inP ? Math.max(10, pr.left + 8) : 10, maxR = inP ? Math.min(vw - 10, pr.right - 8) : vw - 10;
  if (inP) card.style.maxWidth = Math.floor(maxR - minL) + "px";
  const mw = Math.min(maxR - minL, Math.max(186, card.offsetWidth || 196));
  const availDown = Math.max(160, vh - r1.bottom - 20);
  const need = card.offsetHeight || 120, above = r1.top - 20;
  const openUp = opts.preferUp && !opts.preferDown ? above >= Math.min(vh - 24, need) : need > availDown && above > availDown;
  const room = Math.min(Math.round(vh * 0.72), 460, openUp ? above : availDown);
  card.style.maxHeight = room + "px";
  if (need > room) card.style.overflowY = "auto";
  const mh = Math.min(vh - 24, card.offsetHeight || 120);
  const openRight = (r1.left + r1.width / 2) < minL + (maxR - minL) * 0.42;
  const fLeft = Math.max(minL, Math.min(maxR - mw, openRight ? r1.left : (r1.right - mw)));
  const fTop = openUp ? Math.max(10, r1.top - mh - 10) : Math.max(10, Math.min(vh - mh - 10, r1.bottom + 10));
  card.style.left = Math.round(fLeft) + "px"; card.style.top = Math.round(fTop) + "px"; card.style.visibility = "";
  card.style.transformOrigin = openUp ? "bottom center" : "top center";
  trigger.setAttribute("aria-expanded", "true");
  const st = { card, trig: trigger, sp: null };
  _gMenu = st; _gMenuTrig = trigger; _gMenuClosing = false;
  card.addEventListener("click", e => {
    const b = e.target.closest("[role=menuitem]"); if (!b) return;
    const it = items[+b.dataset.i];
    if (opts.stayOpen) {
      if (it && it.grp) {
        card.querySelectorAll("[role=menuitem]").forEach(btn => {
          const bi = items[+btn.dataset.i];
          if (bi && bi.grp === it.grp) btn.classList.toggle("on", btn === b);
        });
      } else {
        card.querySelectorAll("[role=menuitem]").forEach(btn => btn.classList.toggle("on", btn === b));
      }
      if (it && typeof it.fn === "function") it.fn();
      return;
    }
    closeGooeyMenu(true);
    if (it && typeof it.fn === "function") it.fn();
  });
  if (animOn() && !reduced()) {
    card.style.opacity = "0"; card.style.transform = "scale(.88)";
    st.sp = patoSpring({
      stiffness: 205, damping: 22, from: 0, to: 1,
      onUpdate(val) { card.style.opacity = String(Math.min(1, Math.max(0, val * 1.4))); card.style.transform = `scale(${(0.88 + 0.12 * val).toFixed(3)})`; },
      onDone() { card.style.transform = ""; card.style.opacity = "1"; st.sp = null; }
    });
  }
}
document.addEventListener("pointerdown", e => {
  if (_gMenu && !_gMenuClosing && !(e.target instanceof Element && (_gMenu.card.contains(e.target) || (_gMenuTrig && _gMenuTrig.contains(e.target))))) closeGooeyMenu();
}, true);

/* Single-Layer Vertical Velvet Waterfall Bottom Sheets (zero X button, 260ms initial tap guard, 120Hz pull-down from scrolled-top body, upward rubber-band, 0.998 momentum projection, .snap-bounce) */
let sheetBack = null, sheetClosing = false, sheetCloseT = 0, sheetEnd = null, sheetOpenedAt = 0;
function wfCascade(root) {
  if (!root || !animOn() || reduced()) return;
  const boxes = [...root.children].filter(el => !el.hidden).slice(0, 12);
  boxes.forEach((c, i) => { c.style.animationDelay = Math.round(Math.min(i * 16, 110) / (rate || 1)) + "ms"; c.classList.add("wf-go"); });
}
function closeSheet(immediate) {
  const r = $("#sheet-root"); if (!r || !r.firstChild) return false;
  closeGooeyMenu(true);
  if (sheetCloseT) { clearTimeout(sheetCloseT); sheetCloseT = 0; }
  const sh = r.querySelector(".sheet"), bg = r.querySelector(".sheet-bg");
  const b = sheetBack || sheetEnd; sheetBack = null; sheetEnd = b;
  const finish = () => { sheetClosing = false; sheetEnd = null; document.body.classList.remove("sh-open"); r.innerHTML = ""; if (b) b(); };
  if (immediate || !animOn() || reduced() || sheetClosing || !sh) { finish(); return true; }
  sheetClosing = true;
  document.body.classList.remove("sh-open");
  sh.classList.remove("sh-on"); if (bg) bg.classList.remove("sh-on");
  sheetCloseT = setTimeout(finish, 250);
  return true;
}
function wireSheetDrag(sh, bg) {
  let st = null;
  const canStartBody = (tg, dy) => {
    if (tg.closest("input,textarea,select,.cr-box")) return false;
    if (tg.closest(".sheet-top,.sheet-grab,.sheet-head")) return true;
    if (dy <= 0) return false;
    for (let n = tg; n && n !== sh.parentNode; n = n.parentElement) {
      if (n.scrollTop > 0 && n.scrollHeight > n.clientHeight + 1) return false;
    }
    return true;
  };
  const applyY = dy => {
    const y = dy < 0 ? (dy * 260 * 0.28) / (260 + 0.28 * Math.abs(dy)) : dy;
    const prog = Math.max(0, Math.min(1, y / (st.h || 300)));
    st.sy = y;
    sh.style.transition = "none";
    sh.style.translate = "0 " + y.toFixed(1) + "px";
    if (bg) { bg.style.transition = "none"; bg.style.setProperty("opacity", String((1 - prog * 0.85).toFixed(3)), "important"); }
  };
  const finishDrag = cancel => {
    if (!st) return;
    const g = st; st = null;
    if (!g.on) return;
    const sy = g.sy || 0, vyPxSec = (g.vy || 0) * 1000, h = g.h || sh.offsetHeight || 300;
    const proj = sy + (vyPxSec / 1000) * 0.998 / (1 - 0.998);
    const cl = !cancel && (proj > h * 0.44 || sy > h * 0.36);
    const an = animOn() && !reduced();
    if (bg) bg.style.transition = "";
    if (cl) {
      sh.style.transition = an ? "translate 200ms cubic-bezier(0.23, 1, 0.32, 1)" : "none";
      sh.style.translate = "0 " + h + "px";
      if (bg) bg.style.setProperty("opacity", "0", "important");
      document.body.classList.remove("sh-open");
      setTimeout(() => { if (sh.isConnected) closeSheet(true); }, an ? 200 : 0);
    } else {
      if (an) sh.classList.add("snap-bounce");
      sh.style.transition = an ? "translate 420ms var(--spring-bouncy)" : "none";
      sh.style.translate = "0 0";
      if (bg) bg.style.removeProperty("opacity");
      setTimeout(() => {
        if (!sh.isConnected) return;
        sh.classList.remove("snap-bounce");
        sh.style.transition = "";
        sh.style.translate = "";
      }, an ? 440 : 0);
    }
  };
  const catchMidClose = () => {
    if (sheetCloseT) {
      clearTimeout(sheetCloseT); sheetCloseT = 0; sheetClosing = false;
      sh.classList.add("sh-on"); if (bg) bg.classList.add("sh-on");
      document.body.classList.add("sh-open");
    }
    sh.classList.remove("snap-bounce");
  };

  /* Touch drag anywhere on sheet (header or scrolled-top body) */
  sh.addEventListener("touchstart", e => {
    if (e.touches.length !== 1) return;
    const tg = e.target;
    if (!(tg instanceof Element) || tg.closest("input,textarea,select")) return;
    const t = e.touches[0];
    st = { x: t.clientX, y: t.clientY, ly: t.clientY, lt: Date.now(), vy: 0, tg, dir: "", on: false, h: sh.offsetHeight || 300, sy: 0 };
  }, { passive: true });
  sh.addEventListener("touchmove", e => {
    if (!st) return;
    if (e.touches.length !== 1) { finishDrag(true); return; }
    const t = e.touches[0], dx = t.clientX - st.x, dy = t.clientY - st.y;
    const now = Date.now(), dt = Math.max(1, now - st.lt);
    st.vy = 0.7 * ((t.clientY - st.ly) / dt) + 0.3 * st.vy;
    st.ly = t.clientY; st.lt = now;
    if (!st.dir) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      st.dir = Math.abs(dy) >= Math.abs(dx) ? "v" : "h";
      if (st.dir !== "v" || !canStartBody(st.tg, dy)) { st = null; return; }
      catchMidClose();
      st.h = sh.offsetHeight || 300;
      st.on = true;
    }
    if (!st.on) return;
    if (e.cancelable) e.preventDefault();
    applyY(dy);
  }, { passive: false });
  sh.addEventListener("touchend", () => finishDrag(false));
  sh.addEventListener("touchcancel", () => finishDrag(true));

  /* Mouse drag on .sheet-top for desktop verification */
  const top = sh.querySelector(".sheet-top");
  if (top) {
    top.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse") return;
      catchMidClose();
      st = { x: e.clientX, y: e.clientY, ly: e.clientY, lt: Date.now(), vy: 0, tg: top, dir: "v", on: true, h: sh.offsetHeight || 300, sy: 0, pid: e.pointerId };
      try { top.setPointerCapture(e.pointerId); } catch (_) {}
    });
    top.addEventListener("pointermove", e => {
      if (!st || e.pointerType !== "mouse") return;
      const dy = e.clientY - st.y, now = Date.now(), dt = Math.max(1, now - st.lt);
      st.vy = 0.7 * ((e.clientY - st.ly) / dt) + 0.3 * st.vy;
      st.ly = e.clientY; st.lt = now;
      applyY(dy);
    });
    const endM = e => {
      if (!st || e.pointerType !== "mouse") return;
      try { if (st.pid != null) top.releasePointerCapture(st.pid); } catch (_) {}
      finishDrag(e.type === "pointercancel");
    };
    top.addEventListener("pointerup", endM);
    top.addEventListener("pointercancel", endM);
  }
}
function openSheet(title, bodyHtml) {
  const r = $("#sheet-root");
  if (sheetCloseT) { clearTimeout(sheetCloseT); sheetCloseT = 0; }
  sheetClosing = false;
  if (!sheetBack) sheetBack = sheetEnd; sheetEnd = null;
  if (sheetBack) { const oldBack = sheetBack; sheetBack = null; try { oldBack(); } catch (_) {} }
  const topMarkup = `<div class="sheet-top"><span class="sheet-grab" aria-hidden="true"></span>${title ? `<h2>${esc(title)}</h2>` : ""}</div>`;
  const curSh = r.querySelector(".sheet.sh-on");
  const an = animOn() && !reduced();
  sheetOpenedAt = Date.now();
  if (curSh) {
    const stage = document.createElement("div");
    stage.className = "sh-stage"; stage.innerHTML = `${topMarkup}<div class="sheet-body">${bodyHtml}</div>`;
    curSh.replaceChildren(stage);
    const body = stage.querySelector(".sheet-body"); wireSlides(body); if (an) wfCascade(body);
    return stage;
  }
  const n = an ? "" : " noan";
  r.innerHTML = `<div class="sheet-bg${n}"></div><div class="sheet${n}" role="dialog" aria-modal="true"><div class="sh-stage">${topMarkup}<div class="sheet-body">${bodyHtml}</div></div></div>`;
  const sh = r.querySelector(".sheet"), bg = r.querySelector(".sheet-bg"), stage = sh.querySelector(".sh-stage"), body = stage.querySelector(".sheet-body");
  document.body.classList.add("sh-open");
  if (!an) { bg.classList.add("sh-on"); sh.classList.add("sh-on"); }
  else { void sh.offsetHeight; bg.classList.add("sh-on"); sh.classList.add("sh-on"); wfCascade(body); }
  wireSlides(body);
  wireSheetDrag(sh, bg);
  bg.addEventListener("click", () => { if (Date.now() - sheetOpenedAt >= 260) closeSheet(); });
  return stage;
}

/* #4 Spring Snap Cascade (wvRun: PatoCOPAR 9.5.6 Zero-Pop Per-Card Block-Slice Wave, opts.railSteady, WV_MAX=44, always R->L) */
let waveA = [], wvT = 0, wvF = [], wvC = [];
const WV_MAX = 44;
const WV_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const WV_WRAP = ".sp-l,.sp-r,.usp-l,.usp-r,.pcol,.cm-wrap,.ht-wrap,.cg-wrap,.slv-calc-shell,.slv-in-grid,.slv-pick-list,.slv-fam-list,.slv-fields-grid,.slv-mode-grid,.acard-gap,.slv-tools-grid,.slv-dom-pills,.slv-guards,.ts-grid,.ed-grid889,.more-grid889";
const WV_FRAME = ".agroup,.slv-fam-card,.slv-tbl-wrap,.slv-adpie,.form.pv-form,.prows,.card.flush,.faq874-card";
const WV_CARD = ".slv-eq-box,.form,.slv-radar,.slv-drl-hero,.slv-drl-card,.slv-disp";
const WV_SOLID = ".idc,.idc76,.slv-prof-card,.slv-grp-row,.slv-fstrip,.slv-pad,.slv-mode-bar,.card,.vlist,.slv-trap-step,.slv-tapper";

const wvIsContents = e => { try { return getComputedStyle(e).display === "contents"; } catch (_) { return false; } };
const wvVis = e => !e.hidden && (e.offsetParent !== null || e.getClientRects().length > 0 || wvIsContents(e));
const wvIsTrans = bg => !bg || bg === "transparent" || bg === "rgba(0, 0, 0, 0)";
function wvOpaqueBc(bc, bg) {
  const p = s => {
    const str = String(s || ""), m = str.match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    const sc = /^color\(/i.test(str) ? 255 : 1;
    return [+m[0] * sc, +m[1] * sc, +m[2] * sc, m.length >= 4 ? +m[3] : 1];
  };
  const c = p(bc), b = p(bg);
  if (!c || !b || c[3] >= 0.999) return bc || "";
  const a = c[3];
  return `rgb(${Math.round(c[0] * a + b[0] * (1 - a))}, ${Math.round(c[1] * a + b[1] * (1 - a))}, ${Math.round(c[2] * a + b[2] * (1 - a))})`;
}
function wvFrameUnits(box) {
  const u = [];
  const pushKids = node => {
    [...node.children].forEach(c => {
      if (!wvVis(c)) return;
      if (c.tagName === "TABLE") {
        let firstTr = true;
        c.querySelectorAll("thead tr, tbody tr, tfoot tr").forEach(tr => {
          if (!wvVis(tr)) return;
          u.push({ el: tr, ln: firstTr && u.length > 0 });
          firstTr = false;
        });
      } else if (c.matches(".tw")) {
        const tb = c.querySelector("table");
        if (tb) {
          let firstTr = true;
          tb.querySelectorAll("thead tr, tbody tr, tfoot tr").forEach(tr => {
            if (!wvVis(tr)) return;
            u.push({ el: tr, ln: firstTr && u.length > 0 });
            firstTr = false;
          });
        }
      } else {
        u.push({ el: c, ln: false });
      }
    });
  };
  pushKids(box);
  return u;
}
function wvCardUnits(box) {
  const u = [];
  [...box.children].forEach(c => {
    if (!wvVis(c)) return;
    if (c.tagName === "TABLE") {
      c.querySelectorAll("thead tr, tbody tr, tfoot tr").forEach(tr => { if (wvVis(tr)) u.push({ el: tr }); });
      return;
    }
    u.push({ el: c });
  });
  return u;
}
function wvExpand(el, out, frames, railSteady, clips) {
  if (!wvVis(el)) return;
  if (wvIsContents(el)) { [...el.children].forEach(c => wvExpand(c, out, frames, railSteady, clips)); return; }
  if (isSplit() && el.matches(".sp,.usp-88,.pcols")) {
    const kids = [...el.children];
    const lp = kids.find(k => k.matches(".sp-l,.usp-l")) || (el.matches(".pcols") ? kids[0] : null);
    kids.forEach(k => { if (railSteady && k === lp) return; wvExpand(k, out, frames, false, clips); });
    return;
  }
  if (el.matches(WV_FRAME)) {
    const u = wvFrameUnits(el);
    if (u.length >= 2) {
      frames.push({ box: el, units: u });
      u.forEach(x => out.push({ el: x.el, frame: el }));
      return;
    }
  }
  if (el.matches(WV_CARD)) {
    const u = wvCardUnits(el);
    if (u.length >= 2) {
      clips.push({ box: el, units: u });
      u.forEach(x => out.push({ el: x.el, host: el }));
      return;
    }
  }
  if (el.tagName === "TABLE") {
    const rows = [...el.querySelectorAll("thead tr, tbody tr, tfoot tr")].filter(wvVis);
    if (rows.length >= 2) { rows.forEach(tr => out.push({ el: tr })); return; }
  }
  if (el.matches(WV_SOLID)) { out.push({ el }); return; }
  if (el.matches(WV_WRAP)) { [...el.children].forEach(c => wvExpand(c, out, frames, false, clips)); return; }
  out.push({ el });
}
function wvCleanOneFrame(f) {
  if (!f || f._done) return;
  f._done = true;
  try {
    f.box.classList.remove("waving");
    ["--wv-r", "--wv-bc", "--wv-bg", "--wv-pl", "--wv-pr", "--wv-pt", "--wv-pb", "--wv-twb", "--wv-twbg"].forEach(k => f.box.style.removeProperty(k));
  } catch (_) {}
  f.units.forEach(x => {
    try {
      x.el.classList.remove("wv-u", "wv-t", "wv-b", "wv-ln", "wv-bg", "wv-pad", "wv-ibt", "wv-ibb", "wv-mh");
      ["--wv-pl0", "--wv-pr0", "--wv-pt0", "--wv-pb0", "--wv-btc", "--wv-bbc", "--wv-mh"].forEach(k => x.el.style.removeProperty(k));
    } catch (_) {}
  });
}
function wvCleanOneClip(c) {
  if (!c || c._done) return;
  c._done = true;
  try { c.box.classList.remove("wv-clip"); } catch (_) {}
}
function wvClean() {
  wvF.forEach(wvCleanOneFrame);
  wvC.forEach(wvCleanOneClip);
  wvF = []; wvC = [];
}
function wvStop() {
  waveA.forEach(a => { try { a.cancel(); } catch (_) {} });
  waveA = [];
  clearTimeout(wvT);
  wvClean();
}
function wvRun(root, dir, opts) {
  wvStop();
  if (!animOn() || reduced()) return;
  const host = root || $("#view");
  if (!host) return;
  opts = opts || {};
  const railSteady = !!opts.railSteady;
  const nocap = !!opts.nocap;
  const gs = [], frames = [], clips = [];
  [...host.children].forEach(c => wvExpand(c, gs, frames, railSteady, clips));
  if (!gs.length) return;

  const vh = window.innerHeight || 900;
  const rectMap = new Map();
  const vis = [], visSet = new Set(), hitFrames = new Set();
  for (const item of gs) {
    const el = item.el;
    if (!el || !el.animate || rectMap.has(el)) continue;
    const rc = el.getBoundingClientRect();
    if (rc.width <= 0 || rc.height <= 0) continue;
    rectMap.set(el, rc);
    if (rc.top <= vh + 180 && rc.bottom >= -20) {
      visSet.add(el);
      vis.push({ el, top: rc.top, left: rc.left, host: item.host || null, frame: item.frame || null });
      if (item.frame) hitFrames.add(item.frame);
    }
  }
  if (hitFrames.size) {
    frames.forEach(f => {
      if (!hitFrames.has(f.box)) return;
      f.units.forEach(x => {
        if (visSet.has(x.el)) return;
        const rc = rectMap.get(x.el);
        if (!rc || rc.bottom < -20) return;
        visSet.add(x.el);
        vis.push({ el: x.el, top: rc.top, left: rc.left, host: null, frame: f.box });
      });
    });
  }
  if (!vis.length) return;
  vis.sort((a, b) => Math.round(a.top / 16) - Math.round(b.top / 16) || a.left - b.left);
  const list = nocap ? vis : vis.slice(0, WV_MAX);
  const activeSet = new Set(list.map(x => x.el));
  const firstBand = Math.round(list[0].top / 16);

  const frameSpecs = [], demotedClips = [];
  frames.forEach(f => {
    const hit = f.units.filter(x => activeSet.has(x.el));
    if (hit.length < 2) return;
    const cs = getComputedStyle(f.box);
    const rg = parseFloat(cs.rowGap) || 0;
    const btw = parseFloat(cs.borderTopWidth) || 0;
    if (rg > 0.5 || btw <= 0) { demotedClips.push(f); return; }
    const r = Math.max(0, parseFloat(cs.borderTopLeftRadius) || 20);
    const bg = cs.backgroundColor || "";
    const bc = wvOpaqueBc(cs.borderTopColor || "", bg);
    const pl = Math.round(parseFloat(cs.paddingLeft) || 0);
    const pr = Math.round(parseFloat(cs.paddingRight) || 0);
    const pt = Math.round(parseFloat(cs.paddingTop) || 0);
    const pb = Math.round(parseFloat(cs.paddingBottom) || 0);
    const hasPad = pl > 0 || pr > 0 || pt > 0 || pb > 0;
    const brc = f.box.getBoundingClientRect();
    let hasGap = false;
    const uSpecs = f.units.map((x, idx) => {
      const isTr = x.el.tagName === "TR";
      const ucs = !isTr ? getComputedStyle(x.el) : null;
      const isFirstU = idx === 0, isLastU = idx === f.units.length - 1;
      if (!isTr && ucs) {
        const mt = parseFloat(ucs.marginTop) || 0, mb = parseFloat(ucs.marginBottom) || 0;
        if ((!isFirstU && mt > 0.5) || (!isLastU && mb > 0.5)) hasGap = true;
        const urc = rectMap.get(x.el);
        if (urc && Math.abs(urc.left - (brc.left + btw + pl)) > 2.5) hasGap = true;
      }
      const btW = !isTr && ucs ? (parseFloat(ucs.borderTopWidth) || 0) : 0;
      const bbW = !isTr && ucs ? (parseFloat(ucs.borderBottomWidth) || 0) : 0;
      const noImg = !isTr && ucs && ucs.backgroundImage === "none";
      const ibt = !isTr && !isFirstU && btW > 0 && noImg;
      const ibb = !isTr && !isLastU && bbW > 0 && noImg;
      const mh0 = !isTr && ucs ? (parseFloat(ucs.minHeight) || 0) : 0;
      const dTop = isFirstU ? 1 + (hasPad ? pt : 0) : 0;
      const dBot = isLastU ? 1 + (hasPad ? pb : 0) : 0;
      const mh = mh0 > 0 && (dTop > 0 || dBot > 0) ? Math.round(mh0 + dTop + dBot) : 0;
      const usePad = (hasPad || (isFirstU && btW > 0) || (isLastU && bbW > 0)) && !isTr;
      return {
        u: x, idx, isTr,
        needBg: !isTr && wvIsTrans(ucs.backgroundColor),
        pad: usePad,
        pl0: usePad ? Math.round(parseFloat(ucs.paddingLeft) || 0) : 0,
        pr0: usePad ? Math.round(parseFloat(ucs.paddingRight) || 0) : 0,
        pt0: !isTr && (ibt || isFirstU) ? Math.round((parseFloat(ucs.paddingTop) || 0) + (isFirstU ? btW : 0)) : 0,
        pb0: !isTr && (ibb || isLastU) ? Math.round((parseFloat(ucs.paddingBottom) || 0) + (isLastU ? bbW : 0)) : 0,
        ibt, ibb,
        btc: ibt ? ucs.borderTopColor : "",
        bbc: ibb ? ucs.borderBottomColor : "",
        mh
      };
    });
    if (hasGap) { demotedClips.push(f); return; }
    frameSpecs.push({ f, r, bc, bg, pl, pr, pt, pb, hasPad, uSpecs });
  });

  const activeFrames = [], frameByBox = new Map();
  frameSpecs.forEach(sp => {
    const { f, r, bc, bg, pl, pr, pt, pb, hasPad, uSpecs } = sp;
    f._done = false;
    f.box.style.setProperty("--wv-r", r + "px");
    if (bc) f.box.style.setProperty("--wv-bc", bc);
    if (bg && !wvIsTrans(bg)) f.box.style.setProperty("--wv-bg", bg);
    if (hasPad) {
      f.box.style.setProperty("--wv-pl", pl + "px");
      f.box.style.setProperty("--wv-pr", pr + "px");
      f.box.style.setProperty("--wv-pt", pt + "px");
      f.box.style.setProperty("--wv-pb", pb + "px");
    }
    f.box.classList.add("waving");
    uSpecs.forEach(us => {
      const el = us.u.el;
      el.classList.add("wv-u");
      if (us.idx === 0) el.classList.add("wv-t");
      if (us.idx === uSpecs.length - 1) el.classList.add("wv-b");
      if (us.u.ln) el.classList.add("wv-ln");
      if (us.needBg) el.classList.add("wv-bg");
      if (us.ibt) { el.classList.add("wv-ibt"); el.style.setProperty("--wv-pt0", us.pt0 + "px"); if (us.btc) el.style.setProperty("--wv-btc", us.btc); }
      if (us.ibb) { el.classList.add("wv-ibb"); el.style.setProperty("--wv-pb0", us.pb0 + "px"); if (us.bbc) el.style.setProperty("--wv-bbc", us.bbc); }
      if (us.mh) { el.classList.add("wv-mh"); el.style.setProperty("--wv-mh", us.mh + "px"); }
      if (us.pad) {
        el.classList.add("wv-pad");
        el.style.setProperty("--wv-pl0", us.pl0 + "px");
        el.style.setProperty("--wv-pr0", us.pr0 + "px");
        if (us.idx === 0) el.style.setProperty("--wv-pt0", us.pt0 + "px");
        if (us.idx === uSpecs.length - 1) el.style.setProperty("--wv-pb0", us.pb0 + "px");
      }
    });
    activeFrames.push(f);
    frameByBox.set(f.box, f);
  });

  const activeClips = [], clipByBox = new Map(), hostMinDly = new Map();
  [...clips, ...demotedClips].forEach(c => {
    const hit = c.units.filter(x => activeSet.has(x.el));
    if (hit.length >= 2) {
      c._done = false;
      c.box.classList.add("wv-clip");
      activeClips.push(c);
      clipByBox.set(c.box, c);
    }
  });
  wvF = activeFrames; wvC = activeClips;

  let maxEnd = 0;
  const frameLastAnim = new Map(), clipLastAnim = new Map();
  const step = list.length > 1 ? Math.min(22, 260 / Math.pow(list.length - 1, 0.9)) : 22;
  list.forEach((m, i) => {
    const isFirst = Math.round(m.top / 16) === firstBand && m.el.tagName !== "TR" && !m.el.classList.contains("wv-u");
    const dly = Math.round(18 + Math.pow(i, 0.9) * step);
    const dur = isFirst ? 380 : 340;
    const end = dly + dur;
    if (end > maxEnd) maxEnd = end;
    const clipHost = m.host || (m.frame && clipByBox.has(m.frame) ? m.frame : null);
    if (clipHost && (!hostMinDly.has(clipHost) || dly < hostMinDly.get(clipHost))) hostMinDly.set(clipHost, dly);
    const dx = isFirst ? 30 : 26;
    const a = m.el.animate(
      [{ opacity: 0, transform: `translate3d(${dx}px,0,0)` }, { opacity: 1, transform: "translate3d(0,0,0)" }],
      { duration: dur, delay: dly, easing: WV_EASE, fill: "backwards" }
    );
    a.playbackRate = rate || 1;
    waveA.push(a);
    if (m.frame && frameByBox.has(m.frame)) {
      const prev = frameLastAnim.get(m.frame);
      if (!prev || end >= prev.end) frameLastAnim.set(m.frame, { end, a });
    }
    if (clipHost && clipByBox.has(clipHost)) {
      const prev = clipLastAnim.get(clipHost);
      if (!prev || end >= prev.end) clipLastAnim.set(clipHost, { end, a });
    }
  });
  activeClips.forEach(c => {
    const hd = hostMinDly.get(c.box);
    if (hd != null && c.box.animate) {
      const ha = c.box.animate([{ opacity: 0, transform: "translate3d(14px,0,0)" }, { opacity: 1, transform: "translate3d(0,0,0)" }], { duration: 220, delay: hd, easing: WV_EASE, fill: "backwards" });
      ha.playbackRate = rate || 1;
      waveA.push(ha);
    }
  });
  frameLastAnim.forEach(({ a }, box) => { const f = frameByBox.get(box); if (f && a && a.finished) a.finished.then(() => wvCleanOneFrame(f), () => {}); });
  clipLastAnim.forEach(({ a }, box) => { const c = clipByBox.get(box); if (c && a && a.finished) a.finished.then(() => wvCleanOneClip(c), () => {}); });
  if (activeFrames.length || activeClips.length) {
    wvT = setTimeout(wvClean, Math.round((maxEnd + 80) / (rate || 1)));
  }
  if (typeof PB !== "undefined" && typeof PB.pace === "function") PB.pace(APP_VERSION);
}

/* Pure Zero-Text Skeleton Loaders (reusing v87.css .sk/.sk.pill/.sk.circ) */
function renderSkeleton(kind) {
  if (kind === "update") {
    return `<span class="sk pill" style="width:55%;height:12px" aria-hidden="true"></span>`;
  }
  if (kind === "rail") {
    return `<div class="agroup" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(() => `<div class="slv-sk-row"><span class="sk circ" style="width:34px;height:34px;flex:none"></span><span class="sk pill" style="width:65%;height:13px"></span></div>`).join("")}</div>`;
  }
  if (kind === "drills") {
    return `<div class="slv-calc-shell" aria-hidden="true">
      <div class="slv-sk-card">
        <span class="sk pill" style="width:44%;height:28px"></span>
        <div class="slv-dom-pills">${[0, 1, 2].map(() => `<span class="sk" style="height:44px;border-radius:16px"></span>`).join("")}</div>
      </div>
      <div class="agroup">${[0, 1, 2].map(() => `<div class="slv-sk-row"><span class="sk circ" style="width:34px;height:34px;flex:none"></span><div style="flex:1;display:grid;gap:6px"><span class="sk pill" style="width:58%;height:13px"></span><span class="sk pill" style="width:38%;height:10px"></span></div></div>`).join("")}</div>
    </div>`;
  }
  return `<div class="slv-calc-shell" aria-hidden="true">
    <div style="display:flex;gap:6px"><span class="sk pill" style="flex:1;height:40px"></span><span class="sk pill" style="flex:1;height:40px"></span><span class="sk pill" style="flex:1;height:40px"></span><span class="sk circ" style="width:40px;height:40px;flex:none"></span></div>
    <div style="display:flex;gap:6px"><span class="sk pill" style="width:78px;height:36px"></span><span class="sk pill" style="width:70px;height:36px"></span><span class="sk pill" style="width:84px;height:36px"></span><span class="sk pill" style="width:74px;height:36px"></span></div>
    <div class="slv-sk-card">
      <span class="sk pill" style="width:48%;height:34px"></span>
      <span class="sk pill" style="width:68%;height:12px"></span>
      <div class="slv-sk-slots"><span class="sk" style="height:64px;border-radius:16px"></span><span class="sk" style="height:64px;border-radius:16px"></span></div>
    </div>
    <div class="slv-sk-pad">${Array.from({ length: 16 }, () => `<span class="sk pill" style="height:46px"></span>`).join("")}</div>
  </div>`;
}

/* Sliding chip row arrow wiring */
function wireSlides(root) {
  (root || document).querySelectorAll(".slide").forEach(w => {
    if (w._w) return; w._w = 1;
    const r = w.querySelector(".srow"), l = w.querySelector(".sa.l"), n = w.querySelector(".sa.r");
    if (!r || !l || !n) return;
    const up = () => { const m = r.scrollWidth - r.clientWidth, x = r.scrollLeft; l.hidden = m <= 2 || x <= 2; n.hidden = m <= 2 || x >= m - 2; };
    r.addEventListener("scroll", up, { passive: true });
    l.addEventListener("click", () => r.scrollBy({ left: -r.clientWidth * 0.7, behavior: "smooth" }));
    n.addEventListener("click", () => r.scrollBy({ left: r.clientWidth * 0.7, behavior: "smooth" }));
    up();
  });
}

/* Buddy Rendering & Header Builders */
function renderBuddyMini(cls, liveFlag) {
  const c = cleanBuddy(settings.buddy);
  if (typeof PB !== "undefined" && typeof PB.dV === "function") return PB.dV(cls || "duck-svg", !!liveFlag, c, null, true);
  return ico(IC.solve, 28);
}
function paintBuddy(root) {
  (root || document).querySelectorAll("[data-buddy]").forEach(el => {
    el.innerHTML = renderBuddyMini("duck-svg", true);
    if (typeof PB !== "undefined" && PB.live) PB.live(el, rate);
  });
}
function brandHTML() {
  let l = "";
  "PatoSolving".split("").forEach((c, k) => { l += `<i style="--i:${k}"${k < 4 ? ' class="a"' : ""}>${c}</i>`; });
  return `<button type="button" class="brand" id="brand-btn" aria-label="PatoSolving"><span class="brand-logo" aria-hidden="true">${ORANGE_LOGO_IMG}</span><span class="bn">${l}</span></button>`;
}
const bar = (left, right) => {
  closeGooeyMenu(true);
  $("#appbar").innerHTML = `<div class="ab-left">${left}</div><div class="apptop-r">${right}</div>`;
  paintBuddy($("#appbar"));
};
const titleBar = (t, sm) => `<div class="ab-txt"><h1 class="ab-title${sm ? " sm" : ""}">${esc(t)}</h1></div>`;
const moonBtn = () => `<button type="button" class="iconbtn" id="theme-btn" aria-label="Switch to ${isDark() ? "light" : "dark"} mode">${ico(isDark() ? IC.sun : IC.moon)}</button>`;
const avBtn = dot => `<button type="button" class="avatar-btn" id="pill-btn" aria-label="Open profile">${settings.photo ? `<img src="${esc(settings.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block">` : ico(IC.user)}${dot != null ? dot : (typeof updateDotHTML === "function" ? updateDotHTML() : "")}</button>`;
const childBar = (t, right) => bar(`<button type="button" class="iconbtn" id="ab-back" aria-label="Back">${ico(IC.back)}</button>${titleBar(t, true)}`, (right || "") + moonBtn());

async function copyText(str) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(str); return true; }
  } catch (_) {}
  try {
    const ta = document.createElement("textarea"); ta.value = str; ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch (_) { return false; }
}
function saveFile(name, text) {
  const b = new Blob([text], { type: "application/json" });
  const a = document.createElement("a"), u = URL.createObjectURL(b);
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function recordCalcLog(calcId, title, family, summary, initials) {
  /* Strict RA 10173 privacy: initials only (max 4 chars A-Z.), never full names */
  const cleanInit = String(initials || "").toUpperCase().replace(/[^A-Z.]/g, "").slice(0, 6);
  calcLog.unshift({
    id: "cl-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    at: new Date().toISOString(),
    calcId, title, family, summary, initials: cleanInit
  });
  saveLog();
}
