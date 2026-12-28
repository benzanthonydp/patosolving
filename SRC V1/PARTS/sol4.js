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

/* ---------- a calculator in a list: what it is, and what it is for in small letters */
const crow = (id, sel) => `<button type="button" class="arow-btn sv-cr${sel ? " sel" : ""}" data-calc="${id}"${sel ? ' aria-current="true"' : ""}><span class="pst">${ico(IC[F[id].ic], 18)}</span><span class="am"><b>${esc(F[id].t)}</b><small>${esc(F[id].n)}</small></span><span class="rval">${ico(IC.chev, 16)}</span></button>`;
const crows = (l, sel) => `<section class="agroup">${l.map(id => crow(id, id === sel)).join("")}</section>`;

/* ---------- a sheet to pick one thing from. l: [value, words, small words] */
let pkF = null;
function pickSheet(t, l, cur, fn) { pkF = n => fn(l[n][0]); openSheet(t, `<div class="tpl pvl sv-pick">${l.map(([v, w, m], n) => `<button type="button" class="pvo" data-pick="${n}" aria-pressed="${v === cur}"><span>${esc(w)}</span>${m ? `<small>${esc(m)}</small>` : ""}${v === cur ? ico(IC.check, 18) : ""}</button>`).join("")}</div>`); }
/* the one place for the gooey menu: a filter */
const filtBtn = (k, t) => `<button type="button" class="btn ghost sv-fl" data-filt="${k}" aria-haspopup="menu" aria-expanded="false" aria-label="Filter, ${esc(t)}">${ico(IC.filter, 17)}<span>Filter</span></button>`;
function filtMenu(b) {
  const k = b.dataset.filt, home = k === "home", src = k === "src", l = src ? [[-1, "All"], ...SG.map((g, i) => [i, g[0]])] : home ? [...(appSt.recentCalcs.length ? [[-1, "Last used"]] : []), ...pins.map((g, i) => [i, g[0]])] : [["", "All"], ...GROUPS[k].map(g => [g[0], g[1]])], cur = src ? srF : home ? pinAt() : grpF[k];
  openGooeyMenu(b, l.map(([v, t]) => ({ grp: "f", label: t, on: v === cur, fn: () => { closeGooeyMenu(); if (src) { srF = v; $("#sr-rows").innerHTML = srRows(); waveEl($("#sr-rows")); } else if (home) { pinN = v; if (hQ) { hQ = $("#home-q").value = ""; homePut(); } else $("#home-l").innerHTML = homeMain(); waveEl($("#pin-rows")); } else { grpF[k] = v; $("#grp-l").innerHTML = grpRows(k, C && C.id); waveEl($("#grp-rows")); } } })), { preferDown: true });
}

/* ---------- Home */
let hQ = "", pinN = -1;
const pinAt = () => pinN < 0 ? appSt.recentCalcs.length ? -1 : 0 : Math.min(pinN, pins.length - 1);
const homeList = () => { const l = findCalcs(hQ); return l.length ? `${crows(l.slice(0, 12))}` : empty("Nothing found", "Try another word, like drops, syrup or kg."); };
function homeMain() {
  const n = pinAt(), g = n < 0 ? ["Last used", appSt.recentCalcs.slice(0, 4)] : pins[n];
  return `<div class="hs-head-row sv-hh"><h3 class="section-title">${esc(g ? g[0] : "Your groups")}</h3><button type="button" class="nx-link" data-do="pins">Groups</button></div><div id="pin-rows" class="nx-body">${g ? pinRows(g) : `<p class="nx-none">No groups yet</p>`}</div>`;
}
const pinRows = g => g[1].length ? crows(g[1]) : `<p class="nx-none">This group is empty. The pin on a calculator adds it here.</p>`;
/* the five questions of today: green is right, the third color is still to do */
function dayCard() {
  const d = appSt.day && appSt.day.d === today() ? appSt.day : null, r = rd(RUN_K, {}), at = !d && r.mode === "daily" && r.d === today() ? r.at : 0, n = d ? 5 : at, st = PatoDrills.getStats();
  return `<section class="hero-duty sv-day"><div class="hd-top"><span class="hd-loc">${esc(new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }))}</span></div><div class="hd-mid"><div class="hd-big"><b>${n} / 5</b><span>questions today</span></div><span class="hd-sub">${d ? `${d.ok} right` : st.streak > 1 ? `${st.streak} right in a row` : ""}</span></div><div class="seg-bar" aria-hidden="true">${n ? `<i class="ok" style="flex:${n}"></i>` : ""}${n < 5 ? `<i class="bal" style="flex:${5 - n}"></i>` : ""}</div><div class="hd-acts one"><button type="button" class="btn ghost" data-do="daily">${d ? "" : '<i class="rdot bad pulse" aria-hidden="true"></i>'}<span>${d ? "Five more" : at ? `Continue at ${at + 1}` : "Start today's five"}</span></button></div></section>`;
}
const count = t => GROUPS[t].reduce((n, g) => n + g[2].length, 0);
const places = () => `<div class="sv-go">${[["dose", IC.syringe, "Dose", "Medicines"], ["iv", IC.bag, "IV", "Drips and fluids"], ["check", IC.heart, "Checks", "Scores, OB, labs"]].map(([t, i, a, b]) => `<button type="button" data-${t === "check" ? "do" : "tab"}="${t}" aria-label="${a}, ${b}, ${count(t)} calculators"><span class="pst">${ico(i, 20)}</span><b>${a}</b><small>${b}</small></button>`).join("")}</div>`;
/* a search and its filter are always one row */
const searchRow = (id, v, t, f, words) => `<div class="sv-sf"><label class="hsearch nx-alone sv-find">${ico(IC.search, 18)}<input type="search" id="${id}" value="${esc(v)}" placeholder="${words || "Search"}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-label="${t}"></label>${f}</div>`;
/* the week: PatoCOPAR's calendar. A dot is a day with today's five done */
let calD = "", calW = 0;
const SCAL = '<svg class="cal6-scallop" viewBox="0 0 60 6" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0,0 L60,0 L60,2 Q55,6 50,2 Q45,6 40,2 Q35,6 30,2 Q25,6 20,2 Q15,6 10,2 Q5,6 0,2 Z"/></svg>';
const dayOk = iso => appSt.day && appSt.day.d === iso ? appSt.day.ok : (appSt.days || {})[iso];
function calTo(iso) { calD = iso === today() ? "" : iso; const mon = d => { const x = new Date(d + "T12:00"); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }; calW = Math.round((mon(iso) - mon(today())) / 6048e5); calPut(); }
const calPut = () => { const e = $("#home-cal"); if (e) { e.outerHTML = calCard(); buzz(8); } };
function calCard() {
  const t = today(), on = calD || t, d0 = new Date(), l = []; d0.setHours(12, 0, 0, 0); d0.setDate(d0.getDate() - (d0.getDay() + 6) % 7 + calW * 7);
  for (let n = 0; n < 7; n++) { const d = new Date(d0); d.setDate(d0.getDate() + n); l.push(d); }
  const w = (d, o) => d.toLocaleDateString("en-US", o), cell = d => { const iso = isoD(d), ok = dayOk(iso), dow = w(d, { weekday: "short" }).toUpperCase(), dot = `<span class="cal6-dot${ok == null ? " none" : ""}"></span>`, a = ` data-hday="${iso}" aria-label="${w(d, { weekday: "long", month: "long", day: "numeric" })}${ok == null ? "" : `, ${ok} of 5 right`}"`; return iso === on ? `<button type="button" class="cal6-day sel"${a} aria-pressed="true"><div class="cal6-cap"><span>${dow}</span></div>${SCAL}<div class="cal6-body"><span class="cal6-num">${d.getDate()}</span>${dot}</div></button>` : `<button type="button" class="cal6-day"${a} aria-pressed="false"${iso > t ? " disabled" : ""}><span class="cal6-dow">${dow}</span><span class="cal6-num">${d.getDate()}</span>${dot}</button>`; };
  const m = o => w(o, { month: "short" }), a = l[0], z = l[6], ok = dayOk(on), r = rd(RUN_K, {}), at = r.mode === "daily" && r.d === t ? r.at : 0, now = on === t, n = ok != null ? 5 : now ? at : 0;
  const words = now ? ok != null ? `${ok} right today` : "questions today" : ok != null ? `${ok} right` : "No questions this day";
  return `<section class="cal6-card sv-cd" id="home-cal"><div class="cal6-head"><div class="cal6-hl"><b>${w(l[3], { month: "long", year: "numeric" })}</b><small>${m(a)} ${a.getDate()} - ${m(a) === m(z) ? "" : m(z) + " "}${z.getDate()}</small></div><div class="cal6-ctrls"><button type="button" class="cal6-nav" data-hwk="-1" aria-label="Week before">${ico(IC.back, 14)}</button><button type="button" class="cal6-nav" data-hwk="1"${calW >= 0 ? " disabled" : ""} aria-label="Next week">${ico(IC.chev, 14)}</button><button type="button" class="cal6-open" data-do="homecal">${ico(IC.cal, 14)}<span>Calendar</span></button></div></div><div class="cal6-strip">${l.map(cell).join("")}</div>
    <div class="sv-tdy"><div class="hd-big">${now || ok != null ? `<b>${n} / 5</b>` : ""}<span>${words}</span></div>${now ? `<button type="button" class="btn ghost" data-do="daily">${ok != null || at ? "" : '<i class="rdot bad pulse" aria-hidden="true"></i>'}<span>${ok != null ? "Five more" : at ? "Continue" : "Start"}</span></button>` : ""}</div><div class="seg-bar" aria-hidden="true">${n ? `<i class="ok" style="flex:${n}"></i>` : ""}${n < 5 ? `<i class="${now ? "bal" : "off"}" style="flex:${5 - n}"></i>` : ""}</div></section>`;
}
function homeCal() { dateK = "home"; const d = new Date((calD || today()) + "T12:00"); mo = d.getFullYear() * 12 + d.getMonth(); openSheet("Calendar", `<div id="sv-mon">${monHTML(calD || today(), 1)}</div>`); }
function renderHome() {
  mainBar(); const top = `<div id="home-top" class="nx-body"${hQ && !isSplit() ? " hidden" : ""}>${calCard()}${places()}</div>`, n = pinAt(), g = n < 0 ? "Last used" : (pins[n] || ["Your groups"])[0];
  const l = searchRow("home-q", hQ, "What do you need to solve?", filtBtn("home", g)) + `<div id="home-l" class="nx-body">${hQ ? homeList() : homeMain()}</div>`;
  V().innerHTML = isSplit() ? `<div class="nx-split"><div class="nx-l">${top}</div><div class="nx-r">${l}</div></div>` : `<div class="nx-body">${top}${l}</div>`; paintBuddy(V());
}
function homePut() { const e = $("#home-l"); if (!e) return; $("#home-top").hidden = !!hQ && !isSplit(); e.innerHTML = hQ ? homeList() : homeMain(); paintBuddy(e); if (hQ) scrollTo(0, 0); }

/* ---------- Dose, IV and the patient checks */
const grpF = { dose: "", iv: "", check: "" }, TNAME = { dose: "Dose Computation", iv: "IV Computation", check: "Patient Computation" }, isList = t => t in grpF;
const listHTML = (t, sel) => `<div id="grp-l" class="nx-body">${grpRows(t, sel)}</div>`;
const grpRows = (t, sel) => { const l = GROUPS[t].filter(g => !grpF[t] || g[0] === grpF[t]); return `<div id="grp-rows" class="nx-body">${l.map((g, n) => `${n ? `<h3 class="section-title">${g[1]}</h3>` : `<div class="hs-head-row sv-hh"><h3 class="section-title">${g[1]}</h3>${filtBtn(t, grpF[t] ? g[1] : "All")}</div>`}${crows(g[2], sel)}`).join("")}</div>`; };
function renderList() {
  const t = tab; if (t === "check") bar(backBtn() + titleBar(TNAME[t]).replace("ab-title", "ab-title sm"), moonBtn()); else mainBar(TNAME[t]); if (!isSplit()) { V().innerHTML = listHTML(t); return; }
  if (C && TAB_OF[C.id] !== t) C = null;
  V().innerHTML = `<div class="nx-split"><div class="nx-l">${listHTML(t, C && C.id)}</div><div class="nx-r" id="cp-pane">${C ? cpHTML() : empty("Pick a calculator", "It opens here.")}</div></div>`; paintBuddy(V());
}

/* ---------- your groups: names, order, what is in them */
let pinE = -1;
function renderPins() {
  childBar("Your groups");
  V().innerHTML = `<div class="nx-body sv-pins">${pins.map((g, i) => `<section class="form sv-pg"><div class="sv-pt"><input type="text" data-pinn="${i}" value="${esc(g[0])}" maxlength="18" aria-label="Name of the group" autocomplete="off"><button type="button" class="iconbtn" data-pinup="${i}" aria-label="Move up"${i ? "" : " disabled"}>${ico(IC.down, 18).replace('<svg ', '<svg style="rotate:180deg" ')}</button><button type="button" class="iconbtn" data-pinrm="${i}" aria-label="Delete">${ico(IC.bin, 18)}</button></div><button type="button" class="arow-btn sv-pl" data-pined="${i}"><span class="am"><b>${n2(g[1].length, "calculator")}</b><small>${esc(g[1].map(x => F[x].t).join(", ") || "Nothing yet")}</small></span><span class="rval">${ico(IC.chev, 16)}</span></button></section>`).join("")}<button type="button" class="btn ghost wide" data-do="pinnew">${ico(IC.plus, 17)}<span>New group</span></button></div>`;
}
const pinPick = i => { pinE = i; const g = pins[i]; openSheet(g[0], `<div class="acard-gap sv-pk">${Object.keys(GROUPS).flatMap(t => GROUPS[t]).map(q => `<h3 class="section-title">${q[1]}</h3><section class="agroup">${q[2].map(id => `<button type="button" class="arow-btn" data-pint="${id}" aria-pressed="${g[1].includes(id)}"><span class="pst">${ico(IC[F[id].ic], 17)}</span><span class="am"><b>${esc(F[id].t)}</b></span><span class="sv-ck">${ico(IC.check, 15)}</span></button>`).join("")}</section>`).join("")}</div>`); sheetBack = () => { if (tab === "pins" || tab === "home") showScreen(); }; };
/* the pin on a calculator page */
const pinIn = id => pins.some(g => g[1].includes(id));
function pinSheet(id) {
  openSheet("Pin to a group", `<div class="acard-gap sv-pk">${pins.length ? `<section class="agroup">${pins.map((g, i) => `<button type="button" class="arow-btn" data-pinto="${i}" aria-pressed="${g[1].includes(id)}"><span class="am"><b>${esc(g[0])}</b><small>${n2(g[1].length, "calculator")}</small></span><span class="sv-ck">${ico(IC.check, 15)}</span></button>`).join("")}</section>` : ""}<button type="button" class="btn ghost wide" data-do="pinnewin">${ico(IC.plus, 17)}<span>New group</span></button></div>`);
}
function pinTo(b) { const g = pins[+b.dataset.pinto], id = C.id, on = !g[1].includes(id); if (on) g[1].push(id); else g[1] = g[1].filter(x => x !== id); savePins(); buzz(10); b.setAttribute("aria-pressed", String(on)); b.querySelector("small").textContent = n2(g[1].length, "calculator"); $("#cp-pin").classList.toggle("on", pinIn(id)); }
