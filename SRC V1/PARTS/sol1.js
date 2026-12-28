/* sol1.js: core, the PatoCOPAR shell. Icons, themes, settings, phone bars, layout, liquid menu, sheets, top bar. */

const APP_VERSION = "@@APPVER@@";
const LOGO_URL = "@@LOGO_URI@@";
const UPDATE_URL = "https://benzanthonydp.github.io/patosolving/version.json";
const APK_URL = "https://benzanthonydp.github.io/patosolving/patosolving.apk";
const HTML = document.documentElement;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ico = (p, s) => `<svg class="ic" width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

/* Monochrome 24x24 inline SVG icons (zero emojis, zero search icon) */
const IC = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  dn: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.2M12 16.3h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3"/>',
  cal: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>',
  filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.8L12 16.9l-5.2 2.8 1-5.8-4.3-4.2 5.9-.9z"/>',
  cards: '<rect x="4" y="7" width="13" height="13" rx="3"/><path d="M8 7V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 8.5A2.4 2.4 0 0 0 7.1 21h9.8a2.4 2.4 0 0 0 2.1-3.5L14 9V3M7.5 15h9"/>',
  ecg: '<path d="M2.5 13H6l1.5-3 1.5 3h1.5l2-8 2.5 13 2-5h4"/>',
  puzzle: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9.5l1.5 1.5L12 8.5M8 15l1.5 1.5L12 14M15 10h2M15 15.5h2"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  mix: '<path d="M16 4h4v4M4 20L20 4M20 16v4h-4M14.5 14.5L20 20M4 4l5.5 5.5"/>',
  redo: '<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5"/>',
  slides: '<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M12 17v4M8 21h8"/>',
  bell: '<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 8-2.5 8h17S18 15 18 9M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  fire: '<path d="M12 3c.5 3 4.5 5 4.5 9.5A5 5 0 0 1 12 18a5 5 0 0 1-4.5-5.5c0-2 1-3 1.5-4.5 1 .5 1.5 1.5 1.5 2.5C12 9 12.5 6 12 3zM8 21h8"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  rows: '<rect x="5" y="3" width="14" height="7" rx="2"/><rect x="5" y="14" width="14" height="7" rx="2"/>', one: '<rect x="3" y="5" width="18" height="10" rx="2"/><path d="M5 20h3M10.5 20h3M16 20h3"/>', turn: '<rect x="3" y="11" width="13" height="9" rx="2"/><path d="M12 4a8 8 0 0 1 8 8M17 9.5l3 2.5 2-3.200"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M8 5v14M16 5v14"/>', unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.500-2M12 15v2"/>', chart: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  swap: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  paper: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7"/>',
  trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.5 4.5 3.5 4.5M16 6h3.5c0 3-1.5 4.5-3.5 4.5M12 14v4M8.5 21h7M9.5 18h5"/>',
  note: '<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8.5 9h7M8.5 12.5h4"/>',
  del: '<path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><path d="M12 10l4 4M16 10l-4 4"/>',
  steps: '<path d="M4 6h16M4 12h10M4 18h14"/>', pin: '<path d="M12 17v5M8 4h8l-1 6 3 3H6l3-3z"/>', cp: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  bin: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2"/><circle cx="14.5" cy="9.5" r="1.2"/><circle cx="15.5" cy="14" r="1.2"/>',
  solve: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11l5.200 1.200A2 2 0 0 1 18.700 14.500L18 21h-8l-4-5.500a1.500 1.500 0 0 1 2.300-1.900L9 14.300z"/><path d="M6.200 7.500a4.500 4.500 0 1 1 8.600 0"/>',
  pill: '<path d="M10.500 20.500a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7zM8.500 8.500l7 7"/>',
  bottle: '<path d="M9 3h6v4H9zM9 7c0 2-3 2.500-3 5v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7c0-2.500-3-3-3-5M6 13h12M6 17h12"/>',
  syringe: '<path d="M17.500 2.500l4 4M19.500 4.500L16 8M12.500 4.500l7 7M18 10l-8.500 8.500H5.500v-4L14 6M9 11l2.200 2.200M5.500 18.500L2.500 21.500"/>',
  vial: '<path d="M8 3h8v3H8zM9 6v2.500L7.500 11v8a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2v-8L15 8.500V6M7.500 14h9"/>',
  beaker: '<path d="M5 3h14M7 3v16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V3M7 11h4M7 15h4"/>',
  baby: '<circle cx="12" cy="9" r="5"/><path d="M10 8.500h.01M14 8.500h.01M10 11a3 3 0 0 0 4 0M5 21c1-3.500 3.600-5.500 7-5.500s6 2 7 5.500"/>',
  body: '<circle cx="12" cy="5" r="2.500"/><path d="M5 10h14M12 10v5M12 15l-4 6M12 15l4 6"/>',
  drop: '<path d="M12 3.500c3 4 6.500 7.300 6.500 10.700a6.500 6.500 0 0 1-13 0c0-3.400 3.500-6.700 6.500-10.700z"/><path d="M9 15a3 3 0 0 0 3 2.500"/>',
  belly: '<circle cx="10.500" cy="4.500" r="2.500"/><path d="M8.500 21v-5.500C7 13 7 10 9.500 9.500c3 0 7.500 2 7.500 5.500 0 2.500-2 3.500-4 3.500V21"/>',
  heart: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z"/>',
  kidney: '<path d="M10 3.500C5 3 3.500 8 4 12.500S7.500 21 10.500 20s2.500-3.500 1.500-5 .500-3 1.500-5.500S13.500 4 10 3.500zM12.500 12c3 0 5 1 5 4v5M17.500 16c0-3 .5-5 3-6"/>',
  pump: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.500 7h7v4h-7zM9 15h.01M12 15h.01M15 15h.01M9 18h.01M12 18h.01M15 18h.01"/>',
  bag: '<path d="M10 3h4M8 5h8a2 2 0 0 1 2 2v7a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V7a2 2 0 0 1 2-2zM12 18v4M6 11h12"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500.3 1.500 1 2.500 2 3 0-4 1-7 2-9.500z"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>'
};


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


{ /* headphones for the shared buddy, added here so pb.js stays the same in every app. snd1.js reads the hat list only at start */
  const h = ["headphones", "Headphones", [[0, 7, "........zzzzzzz......."], [0, 8, ".......zz............."], [0, 9, ".......bBb............"], [0, 10, ".......bBb............"], [0, 11, ".......bbb............"]], { z: "#eef1f4", b: "#e8412c", B: "#ffb3a6" }, { nb: "d" }];
  PB.dK.hat.splice(1, 0, h); PB.dS.hat.headphones = h;
}
const cleanBuddy = b => {
  const o = Object.assign({}, PB.dT, b && typeof b === "object" ? b : {});
  ["skin", "outfit", "hat", "glasses", "mask", "move", "skel", "arrow", "skmove"].forEach(k => { if (!PB.dK[k].some(x => x[0] === o[k])) o[k] = PB.dT[k]; });
  o.halo = !(b && b.halo === false);
  if (PB.de(o) === "punch") o.skin = "duck";
  o.own = !(b && b.own === false); o.v = [0, 1].includes(o.v) ? o.v : 0; /* own: the nurse duck of this app (duck.js), v: which drawing */
  return o;
};

const DEFAULT_SETTINGS = () => ({
  theme: "light", accent: "sorrel", text: "m", anim: "normal", waveSpeed: "slow", splitSide: "left", startTab: "home",
  proofMethod: "formula", adultPumpDecimals: 0, pedsRounding: "halfUpSdrLock", morseHighCutoff: 45, ivCatchupCapPct: 25,
  wake: true, vibrate: true, swipe: true, name: "", photo: "", buddy: cleanBuddy({ skin: "duck-white", outfit: "scrubs-green", hat: "none", glasses: "none", mask: "none", move: "bob", halo: true })
});

let settings = DEFAULT_SETTINGS();
const normAccent = a => { const k = String(a || "").trim().toLowerCase(); return THEMES_16.some(t => t.id === k) ? k : "sorrel"; };
const themeObj = id => THEMES_16.find(t => t.id === normAccent(id)) || THEMES_16[0];
const isDark = () => settings.theme === "dark";
const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const animOn = () => settings.anim !== "off" && !(reduced() && !settings.animUser); /* a phone that asks for less motion gets none, until the person picks a speed */
const RATE = { off: 1, slow: 0.7, normal: 1, fast: 1.45 };
let rate = 1;
const themeTriHTML = (id, sm) => {
  const t = themeObj(id), dk = isDark();
  return `<span class="th-tri${sm ? " sm" : ""}" aria-hidden="true"><i style="background:${dk ? t.dc : t.c}"></i><i style="background:${dk ? t.dp : t.p}"></i><i style="background:${dk ? t.dpop : t.pop}"></i></span>`;
};
const buzz = ms => { if (settings.vibrate && navigator.vibrate) try { navigator.vibrate(ms || 18); } catch (_) {} };

const fmtBytes = n => {
  const b = Number(n || 0);
  if (b >= 1048576) return (b / 1048576).toFixed(1) + " MB";
  if (b >= 1024) return Math.round(b / 1024) + " KB";
  return b + " B";
};

/* Native Android Shell bridge helpers */
function syncNativeBars() {
  const t = themeObj(settings.accent), dk = isDark(), bg = dk ? t.dc : t.c;
  const mt = document.querySelector('meta[name="theme-color"]');
  if (mt) mt.setAttribute("content", bg);
  try {
    if (window.PatoAndroid && window.PatoAndroid.bars) window.PatoAndroid.bars(bg, !dk);
  } catch (_) {}
  wakeSync();
}

/* the screen stays on while the setting is on */
let wakeL = null, wakeBusy = false;
async function wakeSync() {
  const on = !!settings.wake;
  if (window.PatoAndroid) { try { window.PatoAndroid.keepOn(on); } catch (_) {} return; }
  if (!navigator.wakeLock || wakeBusy) return;
  wakeBusy = true;
  try {
    if (on && !wakeL && !document.hidden) { wakeL = await navigator.wakeLock.request("screen"); wakeL.addEventListener("release", () => { wakeL = null; }); }
    else if (!on && wakeL) await wakeL.release();
  } catch (_) {}
  wakeBusy = false;
  if (!!settings.wake !== on) wakeSync();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) wakeSync(); });

window.__patoSetInsets = function (o) {
  if (!o || typeof o !== "object") return;
  [["sat", o.t], ["sab", o.b], ["sal", o.l], ["sar", o.r]].forEach(([k, v]) => {
    if (Number.isFinite(v)) HTML.style.setProperty("--" + k, v + "px");
  });
  if (o.kind) HTML.dataset.hw = o.kind;
  if (o.nav) HTML.dataset.osnav = o.nav;
  layApply();
};

/* Layout Engine (Portrait / Landscape DI / 32-68 Tablet Split) */
let layNow = "", booted = false;
const layCalc = () => { const w = innerWidth, h = innerHeight; return (w >= 840 && h >= 600) ? "split" : (w > h && h < 600) ? "side" : "one"; };
const tierCalc = w => w < 360 ? "xs" : w < 600 ? "sm" : w < 840 ? "md" : w < 1200 ? "lg" : "xl";
const isSplit = () => layNow === "split";

function layApply() {
  const w = innerWidth, h = innerHeight;
  const lay = layCalc();
  const chg = lay !== layNow;
  layNow = lay;
  HTML.setAttribute("data-lay", lay);
  HTML.setAttribute("data-tier", tierCalc(w));
  HTML.setAttribute("data-orient", w > h ? "land" : "port");
  if (chg && booted && typeof showScreen === "function") showScreen();
}
window.addEventListener("resize", layApply);

function applyLook() {
  const d = isDark();
  settings.accent = normAccent(settings.accent);
  HTML.dataset.theme = d ? "dark" : "light";
  HTML.dataset.accent = settings.accent;
  HTML.dataset.text = settings.text || "m";
  const on = animOn();
  HTML.classList.toggle("anim", on);
  rate = on ? (RATE[settings.anim] || 1) : 1;
  HTML.style.setProperty("--rate", String(rate));
  syncNativeBars();
}

/* Single-Layer Vertical Velvet Waterfall Sheets (zero X buttons, swipe down to close) */
let sheetBack = null, sheetClosing = false, sheetCloseT = 0, sheetEnd = null; /* sheetEnd: what a sheet that is still closing has to do */
/* while a sheet is open Pato and the live dots behind it rest: every move there made the phone work out the blur again, 60 times a second */
let shStill = [];
function shRest(on) {
  if (on) { if (!shStill.length && document.getAnimations) shStill = document.getAnimations().filter(a => a.animationName && a.playState === "running" && a.effect.getComputedTiming().endTime === Infinity && !a.effect.target.closest("#sheet-root,#wel-root,#tour-root")); shStill.forEach(a => a.pause()); return; }
  shStill.forEach(a => { try { if (a.effect.target.isConnected) a.play(); } catch (_) {} }); shStill = [];
}
function closeSheet(immediate) {
  const r = $("#sheet-root"); if (!r || !r.firstChild) return false;
  closeGooeyMenu(true);
  if (sheetCloseT) { clearTimeout(sheetCloseT); sheetCloseT = 0; }
  const sh = r.querySelector(".sheet"), bg = r.querySelector(".sheet-bg");
  const b = sheetBack || sheetEnd; sheetBack = null; sheetEnd = b;
  const finish = () => { sheetClosing = false; sheetEnd = null; r.innerHTML = ""; shRest(false); if (b) b(); };
  if (immediate || !animOn() || sheetClosing || !sh) { finish(); return true; }
  sheetClosing = true;
  sh.classList.remove("sh-on"); if (bg) bg.classList.remove("sh-on");
  sheetCloseT = setTimeout(finish, 260);
  return true;
}
function openSheet(title, bodyHtml) {
  const r = $("#sheet-root");
  if (sheetCloseT) { clearTimeout(sheetCloseT); sheetCloseT = 0; }
  sheetClosing = false;
  if (!sheetBack) sheetBack = sheetEnd; sheetEnd = null;
  if (sheetBack) { const oldBack = sheetBack; sheetBack = null; try { oldBack(); } catch (_) {} }
  const topMarkup = `<div class="sheet-top"><span class="sheet-grab" aria-hidden="true"></span>${title ? `<h2>${esc(title)}</h2>` : ""}</div>`;
  const curSh = r.querySelector(".sheet.sh-on");
  const an = animOn();
  if (curSh) {
    const stage = document.createElement("div");
    stage.className = "sh-stage"; stage.innerHTML = `${topMarkup}<div class="sheet-body">${bodyHtml}</div>`;
    curSh.replaceChildren(stage);
    wireSlides(stage); wfCascade(stage);
    return stage;
  }
  const n = an ? "" : " noan";
  r.innerHTML = `<div class="sheet-bg${n}"></div><div class="sheet${n}" role="dialog" aria-modal="true"><div class="sh-stage">${topMarkup}<div class="sheet-body">${bodyHtml}</div></div></div>`;
  shRest(true); const sh = r.querySelector(".sheet"), bg = r.querySelector(".sheet-bg"), stage = sh.querySelector(".sh-stage"), top = stage.querySelector(".sheet-top"), body = stage.querySelector(".sheet-body");
  if (!an) { bg.classList.add("sh-on"); sh.classList.add("sh-on"); }
  else { void sh.offsetHeight; bg.classList.add("sh-on"); sh.classList.add("sh-on"); wfCascade(stage); }
  wireSlides(body);
  let sy = 0, dy = 0, v = 0, at = 0, drag = false; /* v: how fast the finger goes down, px in a ms */
  top.addEventListener("pointerdown", e => { drag = true; sy = e.clientY; dy = v = 0; at = e.timeStamp; bg.classList.add("no-tr"); try { top.setPointerCapture(e.pointerId); } catch (_) {} });
  top.addEventListener("pointermove", e => { if (!drag) return; const y = Math.max(0, e.clientY - sy); v = (y - dy) / Math.max(1, e.timeStamp - at); at = e.timeStamp; dy = y; sh.style.translate = `0 ${dy}px`; bg.style.opacity = String(Math.max(0, 1 - dy / 300)); });
  /* it goes on from where the finger let go, down or back up; a quick flick closes it too */
  const endD = e => { if (!drag) return; drag = false; const out = e.type === "pointerup" && (dy > 78 || dy > 10 && v > .5 && e.timeStamp - at < 80); bg.classList.remove("no-tr"); bg.style.opacity = ""; if (out) return closeSheet(); sh.style.translate = ""; if (dy && animOn()) sh.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" }); };
  top.addEventListener("pointerup", endD); top.addEventListener("pointercancel", endD);
  return stage;
}

/* Sliding Chip Rows */
function wireSlides(root) {
  (root || document).querySelectorAll(".slide").forEach(w => {
    if (w._w) return; w._w = 1;
    const r = w.querySelector(".srow"), l = w.querySelector(".sa.l"), n = w.querySelector(".sa.r");
    const up = () => { const m = r.scrollWidth - r.clientWidth, x = r.scrollLeft; l.hidden = m <= 2 || x <= 2; n.hidden = m <= 2 || x >= m - 2; r.classList.toggle("fl", x > 2); r.classList.toggle("fr", x < m - 2); };
    w._up = up; r.addEventListener("scroll", up, { passive: true });
    l.addEventListener("click", () => r.scrollBy({ left: -r.clientWidth * 0.7, behavior: "smooth" }));
    n.addEventListener("click", () => r.scrollBy({ left: r.clientWidth * 0.7, behavior: "smooth" }));
    up(); setTimeout(up, 200);
  });
}

/* the buddy: the doctor duck with the calculator (duck.js), or one the student dresses up */
const petSVG = (cls, still, o) => { const b = Object.assign({}, settings.buddy, o || {}); return b.own ? duckSVG(b.v, cls, still) : PB.dV(cls, !!still, b, null, true); };

/* Buddy Brand Header + Exact PatoCOPAR 2-Button Appbar */
function paintBuddy(root) {
  (root || document).querySelectorAll("[data-buddy]").forEach(e => { e.innerHTML = petSVG("duck-svg", true); });
}
function brandHTML() {
  let l = ""; "PatoSolving".split("").forEach((c, k) => { l += `<i style="--i:${k}"${k < 4 ? ' class="a"' : ""}>${c}</i>`; });
  return `<button type="button" class="brand" id="brand-btn" aria-label="PatoSolving"><span class="duck" data-buddy="home"></span><span class="bn">${l}</span></button>`;
}
const bar = (left, right) => { closeGooeyMenu(true); $("#appbar").innerHTML = `<div class="ab-left">${left}</div><div class="apptop-r">${right}</div>`; paintBuddy($("#appbar")); };
const titleBar = t => `<div class="ab-txt"><h1 class="ab-title">${esc(t)}</h1></div>`;
const moonBtn = () => `<button type="button" class="iconbtn" id="theme-btn" aria-label="Switch to ${isDark() ? "light" : "dark"} mode">${ico(isDark() ? IC.sun : IC.moon)}</button>`;
const profileAvatarBtn = () => `<button type="button" class="avatar-btn" id="pill-btn" aria-label="Open profile${upHas ? ". A new version is ready" : ""}">${ico(IC.user)}${upHas ? '<i class="up-dot"></i>' : ""}</button>`;

