/* sol4.js: what is saved, Home, your groups, and the Dose and IV lists. */

/* ---------- saves. PRAC is the practice space of the tutorials: nothing saved is read or changed there */
let PRAC = null, booted_ = 0, appSt = {}, pins = [], logs = [], tab = "home", trail = [];
const rd = (k, d) => { try { const o = JSON.parse(PRAC ? PRAC[k] || "null" : localStorage.getItem(k)); return o == null || Array.isArray(o) !== Array.isArray(d) ? d : o; } catch (_) { return d; } };
const wr = (k, v) => { const s = JSON.stringify(v); if (PRAC) { PRAC[k] = s; return; } try { localStorage.setItem(k, s); } catch (_) { toast("The phone is full. This was not saved.", "warn"); } };
const saveSet = () => wr("psolv_settings_v1", settings), saveSt = () => wr("psolv_state_v1", appSt), savePins = () => wr("psolv_pins_v2", pins);
function loadAll() {
  const b = DEFAULT_SETTINGS(), s = rd("psolv_settings_v1", {});
  Object.keys(b).forEach(k => { if (s[k] != null && typeof s[k] !== typeof b[k] && k !== "anim") delete s[k]; });
  if (typeof s.anim === "boolean") s.anim = s.anim ? "normal" : "off"; if (s.proofMethod !== "da") s.proofMethod = "formula";
  settings = Object.assign(b, s); settings.buddy = cleanBuddy(settings.buddy); if (!/^(home|dose|iv|drills)$/.test(settings.startTab)) settings.startTab = "home";
  appSt = rd("psolv_state_v1", {}); appSt.recentCalcs = (Array.isArray(appSt.recentCalcs) ? appSt.recentCalcs : []).filter(x => F[x]);
  pins = rd("psolv_pins_v2", PINS0).filter(g => Array.isArray(g) && typeof g[0] === "string" && Array.isArray(g[1])).map(g => [g[0], g[1].filter(x => F[x])]);
  logs = rd("psolv_log_v1", []).filter(x => x && typeof x === "object");
}
/* the drill scores live in the math part, which reads the phone itself: a tutorial puts them aside and brings them back, also after a crash */
const DR = "psolv_drill_v1", DR_K = "psolv_drill_keep", drKeep = () => { try { localStorage.setItem(DR_K, JSON.stringify([localStorage.getItem(DR)])); localStorage.removeItem(DR); } catch (_) {} };
const drBack = () => { try { const k = localStorage.getItem(DR_K); if (k == null) return; const v = JSON.parse(k)[0]; if (v == null) localStorage.removeItem(DR); else localStorage.setItem(DR, v); localStorage.removeItem(DR_K); } catch (_) {} };

/* ---------- small parts */
const V = () => $("#view"), n2 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const row = (act, ic, t, sm, right, cls) => `<button type="button" class="arow-btn${cls ? " " + cls : ""}" data-do="${act}"><span class="pst">${ico(ic, 17)}</span><span class="am"><b>${esc(t)}</b>${sm ? `<small>${esc(sm)}</small>` : ""}</span><span class="rval">${right || ""}${ico(IC.chev, 16)}</span></button>`;
const seg = (name, list, cur) => `<div class="nx-seg" role="tablist" style="--n:${list.length};--i:${Math.max(0, list.findIndex(x => x[0] === cur))}">${list.map(([v, l]) => `<button type="button" role="tab" data-seg="${name}:${v}" aria-selected="${v === cur}">${esc(l)}</button>`).join("")}</div>`;
function segTo(b) { const w = b.parentElement, l = [...w.children]; w.style.setProperty("--i", l.indexOf(b)); l.forEach(x => x.setAttribute("aria-selected", String(x === b))); }
const backBtn = () => `<button type="button" class="iconbtn" id="ab-back" aria-label="Back">${ico(IC.back)}</button>`;
const childBar = (t, right) => bar(backBtn() + (PARENT[tab] || tab === "profile" ? titleBar(t) : titleBar(t).replace("ab-title", "ab-title sm")), (right || "") + moonBtn());
const mainBar = t => bar(t ? titleBar(t) : brandHTML(), moonBtn() + profileAvatarBtn());
const btn2 = (no, yes, noAct, yesAct, bad) => `<div class="btn-side"><button type="button" class="btn ghost" data-do="${noAct || "close"}">${esc(no)}</button><button type="button" class="btn${bad ? " danger nx-bad" : ""}" data-do="${yesAct || "close"}">${esc(yes)}</button></div>`;
const chips = (name, list, on) => `<div class="slide nar"><button type="button" class="sa l" hidden aria-label="Scroll left">${ico(IC.back, 16)}</button><div class="srow">${list.map(([v, l]) => `<button type="button" class="chip" data-chip="${name}:${esc(v)}" aria-pressed="${on(v)}">${esc(l)}</button>`).join("")}</div><button type="button" class="sa r" hidden aria-label="Scroll right">${ico(IC.chev, 16)}</button></div>`;
const empty = (t, s, act) => `<section class="card nx-empty"><span class="nx-pet" data-buddy="empty"></span><b>${t}</b>${s ? `<small>${s}</small>` : ""}${act || ""}</section>`;
const toast = (msg, tone, o) => islandPush(msg, Object.assign({ tone: tone === "ok" ? "" : tone }, o && o.act ? { act: o.act, onTap: o.fn, dur: 7000 } : {}, o && o.sub ? { sub: o.sub } : {}));
const head = (t, act, lbl) => `<div class="hs-head-row sv-hh"><h3 class="section-title">${esc(t)}</h3>${act ? `<button type="button" class="nx-link" data-do="${act}">${esc(lbl)}</button>` : ""}</div>`;

/* ---------- a calculator in a list: the question, and its name in small letters */
const crow = (id, sel) => `<button type="button" class="arow-btn sv-cr${sel ? " sel" : ""}" data-calc="${id}"${sel ? ' aria-current="true"' : ""}><span class="pst">${ico(IC[F[id].ic], 18)}</span><span class="am"><b>${esc(F[id].q)}</b><small>${esc(F[id].t)}</small></span><span class="rval">${ico(IC.chev, 16)}</span></button>`;
const crows = (l, sel) => `<section class="agroup">${l.map(id => crow(id, id === sel)).join("")}</section>`;

/* ---------- Home */
let hQ = "", pinN = 0;
const homeList = () => { const l = findCalcs(hQ); return l.length ? `${crows(l.slice(0, 12))}` : empty("Nothing found", "Try another word, like drops, syrup or kg."); };
function homeMain() {
  if (!pins.length) return `${head("Your groups", "pins", "Add")}<p class="nx-none">No groups yet</p>`;
  pinN = Math.min(pinN, pins.length - 1); const g = pins[pinN];
  return `${head("Your groups", "pins", "Edit")}${pins.length > 1 ? chips("pin", pins.map((x, i) => [String(i), x[0]]), v => +v === pinN) : ""}<div id="pin-rows" class="nx-body">${pinRows(g)}</div>`;
}
const pinRows = g => g[1].length ? crows(g[1]) : `<p class="nx-none">This group is empty. The pin on a calculator adds it here.</p>`;
const lastUsed = () => { const l = appSt.recentCalcs.slice(0, 4); return l.length ? `${head("Last used")}<div class="sv-rec">${l.map(id => `<button type="button" class="tile sv-rt" data-calc="${id}"><span class="pst">${ico(IC[F[id].ic], 17)}</span><b>${esc(F[id].t)}</b></button>`).join("")}</div>` : ""; };
const dayRow = () => { const d = appSt.day && appSt.day.d === today() ? appSt.day : null, r = rd(RUN_K, {}), go = r.mode === "daily" && r.d === today() && r.at > 0; return `<section class="agroup">${row("daily", IC.target, "Daily 5", d ? `Done today, ${d.ok} of 5` : go ? `Continue at ${r.at + 1} of 5` : "Five short questions for today", d ? `<span class="crow-done" aria-hidden="true">${ico(IC.check, 13)}</span>` : "")}</section>`; };
const searchBox = () => `<label class="hsearch nx-alone sv-find">${ico(IC.search, 18)}<input type="search" id="home-q" value="${esc(hQ)}" placeholder="What do you need to solve?" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-label="What do you need to solve?"></label>`;
function renderHome() {
  mainBar(); const all = () => homeMain() + lastUsed();
  V().innerHTML = isSplit() ? `<div class="nx-split"><div class="nx-l">${searchBox()}<div id="home-in" class="nx-body">${hQ ? homeList() : dayRow() + lastUsed()}</div></div><div class="nx-r">${homeMain()}</div></div>`
    : `${searchBox()}<div id="home-in" class="nx-body">${hQ ? homeList() : all() + dayRow()}</div>`;
  paintBuddy(V());
}
function homePut() { const e = $("#home-in"); if (!e) return; e.innerHTML = hQ ? homeList() : isSplit() ? dayRow() + lastUsed() : homeMain() + lastUsed() + dayRow(); paintBuddy(e); wireSlides(e); }

/* ---------- Dose and IV: every calculator in plain questions */
const grpF = { dose: "", iv: "" }, TNAME = { dose: "Dose", iv: "IV" };
const listHTML = (t, sel) => `${chips("grp", [["", "All"], ...GROUPS[t].map(g => [g[0], g[1]])], v => v === grpF[t])}<div id="grp-rows" class="nx-body">${grpRows(t, sel)}</div>`;
const grpRows = (t, sel) => GROUPS[t].filter(g => !grpF[t] || g[0] === grpF[t]).map(g => `${grpF[t] ? "" : `<h3 class="section-title">${g[1]}</h3>`}${crows(g[2], sel)}`).join("");
function renderList() {
  const t = tab; mainBar(TNAME[t]); if (!isSplit()) { V().innerHTML = `<div class="nx-body">${listHTML(t)}</div>`; return; }
  if (C && TAB_OF[C.id] !== t) C = null;
  V().innerHTML = `<div class="nx-split"><div class="nx-l">${listHTML(t, C && C.id)}</div><div class="nx-r" id="cp-pane">${C ? cpHTML() : empty("Pick a calculator", "It opens here.")}</div></div>`; paintBuddy(V());
}

/* ---------- your groups: names, order, what is in them */
let pinE = -1;
function renderPins() {
  childBar("Your groups");
  V().innerHTML = `<div class="nx-body sv-pins">${pins.map((g, i) => `<section class="form sv-pg"><div class="sv-pt"><input type="text" data-pinn="${i}" value="${esc(g[0])}" maxlength="18" aria-label="Name of the group" autocomplete="off"><button type="button" class="iconbtn" data-pinup="${i}" aria-label="Move up"${i ? "" : " disabled"}>${ico(IC.down, 18).replace('<svg ', '<svg style="rotate:180deg" ')}</button><button type="button" class="iconbtn" data-pinrm="${i}" aria-label="Delete">${ico(IC.bin, 18)}</button></div><button type="button" class="arow-btn sv-pl" data-pined="${i}"><span class="am"><b>${n2(g[1].length, "calculator")}</b><small>${esc(g[1].map(x => F[x].t).join(", ") || "Nothing yet")}</small></span><span class="rval">${ico(IC.chev, 16)}</span></button></section>`).join("")}<button type="button" class="btn ghost wide" data-do="pinnew">${ico(IC.plus, 17)}<span>New group</span></button></div>`;
}
const pinPick = i => { pinE = i; const g = pins[i]; openSheet(g[0], `<div class="acard-gap sv-pk">${["dose", "iv"].flatMap(t => GROUPS[t]).map(q => `<h3 class="section-title">${q[1]}</h3><section class="agroup">${q[2].map(id => `<button type="button" class="arow-btn" data-pint="${id}" aria-pressed="${g[1].includes(id)}"><span class="pst">${ico(IC[F[id].ic], 17)}</span><span class="am"><b>${esc(F[id].t)}</b></span><span class="sv-ck">${ico(IC.check, 15)}</span></button>`).join("")}</section>`).join("")}</div>`); sheetBack = () => { if (tab === "pins" || tab === "home") showScreen(); }; };
/* the pin on a calculator page */
function pinMenu(b, id) {
  openGooeyMenu(b, [{ hdr: "Pin to" }, ...pins.map((g, i) => { const is = () => g[1].includes(id); return { grp: "", many: 1, label: g[0], on: is(), is, meta: " ", fn: () => { if (is()) g[1] = g[1].filter(x => x !== id); else g[1].push(id); savePins(); buzz(10); b.classList.toggle("on", pins.some(x => x[1].includes(id))); } }; }), { sep: true }, { label: "New group", fn: () => { closeGooeyMenu(); pins.push(["New group", [id]]); savePins(); go("pins"); } }], { preferDown: true, stayOpen: true });
}
