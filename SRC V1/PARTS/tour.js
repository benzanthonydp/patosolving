/* tour.js: plays the guided tour and the tutorials of lessons.js, made like PatoCOPAR's. The student does every tap in the real app; a step goes on after the right tap.
   While it runs, rd() and wr() use PRAC (sol4.js), a practice space: nothing saved is read or changed. */
let T = null; /* what is open. n: the tutorial (null: the tour), steps, i the step, hit: the right tap was done, busy: the next step is on its way, page: the first or the last page shows, run: it goes quickly to the step where it stopped */
const tWords = p => p.split(/\{\{|\}\}/).map((x, i) => i % 2 ? `<code class="pr-k">${esc(x)}</code>` : esc(x)).join("");
const tEl = () => { const s = T && T.steps[T.i]; if (!s) return null; try { return typeof s.q === "function" ? s.q() : see(s.q); } catch (_) { return null; } };
/* the first one below the top bar. It stays the same while its step shows */
function tNear(q) { if (T.near && T.near.isConnected && T.near.matches(q.split(" ").pop())) return T.near; const l = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length), y = $("#appbar").getBoundingClientRect().bottom; return T.near = l.find(e => e.getBoundingClientRect().top > y) || l.pop() || null; }

/* which tutorials are done, and where one stopped. Real storage: it is no part of the practice */
const LS_LES = "psolv_lessons_v2", lesGet = () => { try { const o = JSON.parse(localStorage.getItem(LS_LES)) || {}; return { done: (Array.isArray(o.done) ? o.done : []).filter(x => LESSONS.some(l => l.id === x)), at: o.at && LESSONS[o.at.n] && o.at.k < LESSONS[o.at.n].steps.length ? o.at : null }; } catch (_) { return { done: [], at: null }; } };
const lesSet = o => { try { localStorage.setItem(LS_LES, JSON.stringify(Object.assign(lesGet(), o))); } catch (_) {} };

/* a phone that was used a little: a few last calculators, so no page of the practice is empty */
function tSeed() {
  const o = { psolv_settings_v1: Object.assign({}, settings, { text: "m", proofMethod: "formula" }), psolv_state_v1: { recentCalcs: ["iv_gravity", "oral_dose", "pedia_sdr", "crit_drip"] }, psolv_pins_v2: PINS0, psolv_log_v1: [] };
  Object.keys(o).forEach(k => { o[k] = JSON.stringify(o[k]); }); return o;
}
const tourStart = () => tOpen(null);
function tOpen(n, k) {
  if (T && !T.page) return; closeGooeyMenu(true); if (!T) { closeSheet(true); if (tab === "edit") edDrop(); settings.toured = 1; saveSet(); drKeep(); }
  else { PRAC = null; loadAll(); }
  PRAC = tSeed(); T = { n, id: n == null ? "tour" : LESSONS[n].id, steps: n == null ? TOUR : LESSONS[n].steps, i: -1, was: { buddy: JSON.stringify(settings.buddy), accent: settings.accent } }; tReset(); HTML.classList.add("prac"); tFrame(); T.t = setInterval(tTick, 90);
  if (n != null) lesSet({ at: { n, k: k || 0 } }); if (k) tRun(k); else tourPage(false);
}
/* every screen forgets what it showed: the practice starts the same each time, and the real app comes back the same way */
function tReset() { C = R = null; hQ = ""; grpF.dose = grpF.iv = grpF.check = ""; pinN = 0; trail = []; mx = mAns = mErr = ""; K = { c: "mass", v: "1", u: "g", lab: "creatinine" }; tps = []; tpB = 0; tpGo = ""; loadAll(); applyLook(); go("home", "l"); }
/* the same questions each time, so the words of the tutorial fit */
const tSame = f => { const m = Math.random; let s = 15838; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; try { return f(); } finally { Math.random = m; } };
/* the X of before, now in the three dots; the phone's Back does the same. A tutorial that is not finished keeps its place */
function tourEnd() {
  if (!T) return; const les = T.n != null; clearInterval(T.t); T = null; PRAC = null; drBack(); closeGooeyMenu(true); const r = $("#tour-root"); if (r) r.remove(); $("#wel-root").innerHTML = ""; delete HTML.dataset.tut; HTML.classList.remove("prac"); closeSheet(true); tReset(); if (les) { trail = [["home", 0], ["profile", 0]]; tab = "howto"; showScreen(); scrollTo(0, 0); } homeFree();
}
/* "continue": the steps before it are done again quickly, and nothing can be tapped meanwhile */
async function tRun(k) {
  const me = T, till = async f => { for (let i = 0; i < 160 && T === me; i++) { try { const v = f(); if (v) return v; } catch (_) {} await new Promise(r => setTimeout(r, 16)); } return null; };
  me.run = 1; HTML.dataset.tut = "step";
  for (let j = 0; j < k; j++) { const s = me.steps[j]; if (s.ack || s.hit || s.no && s.no()) continue; me.i = j; me.near = null; const e = await till(tEl); if (T !== me) return; if (!e) { k = j; break; } tGuard(e); me.hit = 1; e.click(); const ok = await till(s.ok); if (T !== me) return; me.hit = 0; if (!ok) { k = j; break; } }
  me.run = 0; me.i = k - 1; tNext();
}
/* the frame: the shade that stops taps, the light, Pato and his words, and the three dots */
function tFrame() {
  let r = $("#tour-root"); if (!r) { r = document.createElement("div"); r.id = "tour-root"; document.body.append(r); }
  r.innerHTML = `<div class="tr-bl"></div><div id="tour-hole" class="hz"></div><div id="pr-say" class="tf" role="status"></div><span id="pr-pato" aria-hidden="true"><span data-buddy="tour"></span></span><button type="button" class="avatar-btn" id="tour-x" aria-label="Options" aria-haspopup="menu" aria-expanded="false">${ico(IC.more, 20)}</button>`; paintBuddy(r);
}
/* the voice is not recorded yet (scripts: DOCS/LESSON SCRIPTS), so the words always show */
/* the three dots: a sheet of its own, because a step may have the sheet of the app open under it */
function tMenu() {
  const m = document.createElement("div"); m.id = "tour-menu"; const an = animOn();
  m.innerHTML = `<div class="sheet-bg${an ? "" : " noan"}"></div><div class="sheet${an ? "" : " noan"}" role="dialog" aria-modal="true" aria-label="Options"><div class="sh-stage"><div class="sheet-top"><span class="sheet-grab" aria-hidden="true"></span><h2>${T.n == null ? "Tour" : "Tutorial"}</h2></div><div class="sheet-body"><div class="tpl pvl sv-pick">${[["Voice", "Soon"], ["Words", "On"], [T.n == null ? "Close tour" : "Close tutorial"]].map(([a, b], n) => `<button type="button" class="pvo" data-tm="${n}"><span>${a}</span>${b ? `<small>${b}</small>` : ""}</button>`).join("")}</div></div></div></div>`;
  $("#tour-root").append(m); void m.offsetHeight; [...m.children].forEach(e => e.classList.add("sh-on"));
}
function tMenuOff() { const m = $("#tour-menu"); if (!m) return; m.id = ""; [...m.children].forEach(e => e.classList.remove("sh-on")); setTimeout(() => m.remove(), animOn() ? 260 : 0); }
const tTwo = t => { const w = t.split(" "); return w.map((_, i) => [w.slice(0, i).join(" "), w.slice(i).join(" ")]).slice(1).sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length))[0] || [t]; }; /* two lines of about the same length */
/* the first and the last page (end) */
function tourPage(end) {
  T.page = 1; HTML.dataset.tut = "page"; const n = T.n, tour = n == null, l = tour ? null : LESSONS[n], last = !tour && n === LESSONS.length - 1, p = LP[T.id], t = end ? p.h.split("|") : tTwo(tour ? "Take the tour" : l.t).map((x, i, a) => i === a.length - 1 ? x + "." : x);
  if (end && !tour) { const o = lesGet(); lesSet({ done: [...new Set([...o.done, T.id])], at: last ? null : { n: n + 1, k: 0 } }); }
  $("#tour-hole").classList.add("hz"); $("#pr-say").classList.add("tf"); $("#pr-pato").style.opacity = 0; $("#pr-pato")._x = null; closeSheet(true);
  const sub = end ? tour ? "The tutorials are in Profile, How to and Tour." : last ? `All ${LESSONS.length} tutorials done.` : `Tutorial ${n + 1} done.` : tour ? "One short walk through the app." : `Tutorial ${n + 1} of ${LESSONS.length}`, b = !end ? "Start" : tour ? "Start solving" : last ? "Finish" : `${n + 2} · ${LESSONS[n + 1].t}`, two = !end && tour;
  $("#wel-root").innerHTML = `<div id="wel-back87" class="wel5 lp${p.up ? " up" : ""}${end ? " fin" : ""}${animOn() ? " mo" : ""}" role="dialog" aria-modal="true" aria-label="${esc(t.join(" "))}"><div class="w5-hd"><div class="w5-wm" role="img" aria-label="PatoSolving"><i class="a">Pato</i><i>Solving</i></div></div><div class="w5-body"><section class="w5-s"><div class="w5-art"><div class="w5-st">${p.a(!!end)}</div></div><div class="w5-tx"><h1>${t.map((x, j) => `<span><em style="--j:${j}">${esc(x)}</em></span>`).join(" ")}</h1><p>${esc(sub)}</p></div></section></div><div class="w5-ft${two ? " two" : ""}">${two ? '<button type="button" class="btn wel87-cta see" id="tr-no">Not now</button>' : ""}<button type="button" class="btn wel87-cta" id="wel87-go">${esc(b)}</button></div></div>`;
  paintBuddy($("#wel-root")); const w = $("#wel-back87"), off = f => { if (w._off) return; w._off = 1; w.classList.add("leaving"); buzz(14); setTimeout(() => { w.remove(); if (T) f(); }, animOn() ? 220 : 0); };
  $("#wel87-go").onclick = () => { if (!end) off(() => { T.page = 0; HTML.dataset.tut = "step"; tNext(); }); else if (tour || last) tourEnd(); else tOpen(n + 1); }; if (two) $("#tr-no").onclick = () => tourEnd();
}
/* a sheet, a full screen or a menu that the next step does not need closes by itself */
function tGuard(e) {
  if (!e) return; const sr = $("#sheet-root"); if (sr.firstChild && !sheetClosing && !sr.contains(e)) closeSheet(); if (_gMenu && !_gMenu.card.contains(e)) closeGooeyMenu();
}
function tNext() {
  do T.i++; while (T.steps[T.i] && T.steps[T.i].no && T.steps[T.i].no()); if (!T.steps[T.i]) { tourPage(true); return; } if (T.n != null) lesSet({ at: { n: T.n, k: T.i } });
  Object.assign(T, { near: null, hit: 0, busy: 1, at: performance.now(), key: "", same: 0, scr: 0, lost: 0, tidy: 0 }); $("#pr-say").classList.add("tf"); $(".tr-bl").style.clipPath = "";
}
/* eleven looks a second: wait until the page rests, place the light, follow the target, and see if the right thing happened */
function tTick() {
  if (!T || T.page || T.run) return; const s = T.steps[T.i], e = tEl(), now = performance.now();
  if (T.hit) { let ok = false; try { ok = s.ok(); } catch (_) {} if (ok) { tNext(); return; } if (now - T.hit > 1600) { T.hit = 0; tPlace(e); } return; }
  if (!e) { let ok = false; try { ok = !s.ack && s.ok(); } catch (_) {} if (ok) { tNext(); return; } /* a quick finger chose in the menu before the light was there */ T.lost = T.lost || now; const b = T.steps[T.i - 1]; if (now - T.lost > 900 && T.back !== T.i && b && !b.ack && !s.ack && see(typeof b.q === "string" ? b.q : "nothing")) { T.back = T.i; T.i -= 2; tNext(); return; } /* its menu closed: open it once more */ if (now - T.lost > 2500) { $("#tour-hole").classList.add("hz"); $(".tr-bl").style.clipPath = "inset(50%)"; } return; } /* never stuck: without its target the app is free */
  T.lost = 0; const r = e.getBoundingClientRect(), k = [r.left, r.top, r.width, r.height].map(Math.round).join();
  if (k === T.key) T.same++; else { T.key = k; T.same = 0; }
  if (T.busy) { if (sheetClosing || _gMenuClosing) return; if (!T.tidy) { T.tidy = 1; tGuard(e); } if (now - T.at < 260 || T.same < 2 && now - T.at < 2200) return; if (!T.scr && tShow(e)) { T.scr = 1; T.same = 0; T.at = now - 200; return; } T.busy = 0; $("#pr-say").innerHTML = `<p>${tWords(s.p)}</p>${s.ack ? "<small>Tap to go on</small>" : ""}<i><b style="transform:scaleX(${((T.i + 1) / T.steps.length).toFixed(3)})"></b></i>`; tPlace(e, 1); }
  else if (!T.same) tPlace(e);
}
/* the target is brought between the bars. True when something moved */
function tShow(e) {
  if (e.closest("#tabbar,#pad,#appbar,#fab-add")) return false; const r = e.getBoundingClientRect(), top = $("#appbar").getBoundingClientRect().bottom + 8, q = ["#tabbar", "#pad"].map(see).find(x => x && x.offsetWidth > x.offsetHeight), bot = (e.closest("#sheet-root") || !q ? innerHeight : q.getBoundingClientRect().top) - 8;
  if (r.top >= top && r.bottom <= bot) return false; const st = e.style.scrollMargin; e.style.scrollMargin = `${top + 60}px 0 ${innerHeight - bot + 8}px`; e.scrollIntoView({ block: r.height > bot - top - 60 ? "start" : "nearest", inline: "nearest", behavior: animOn() ? "smooth" : "auto" }); e.style.scrollMargin = st; return true;
}
/* the corners of the target, else the corners of the card or sheet it fills (PatoCOPAR's prShape) */
function tShape(el, pad) {
  const px = (v, m) => /%/.test(v) ? m * parseFloat(v) / 100 : parseFloat(v) || 0, C = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"], R0 = el.getBoundingClientRect(), of = (e, r) => { const cs = getComputedStyle(e), m = Math.min(r.width, r.height); return C.map(k => Math.min(px(cs["border" + k + "Radius"], m), m / 2)); }; let o = of(el, R0);
  for (let p = el.parentElement, n = 0; p && n < 6 && p !== document.body; p = p.parentElement, n++) { const q = p.getBoundingClientRect(), v = of(p, q), t = Math.abs(q.top - R0.top) < 5, b = Math.abs(q.bottom - R0.bottom) < 5, l = Math.abs(q.left - R0.left) < 5, r = Math.abs(q.right - R0.right) < 5; o = o.map((x, i) => x > 1 ? x : [t && l, t && r, b && r, b && l][i] ? v[i] : x); }
  const own = o.some(x => x > 1); return o.map(x => Math.min((own ? x : 12) + pad, Math.min(R0.width, R0.height) / 2 + pad).toFixed(1) + "px").join(" ");
}
/* the light in the shape of its target, Pato and his words above it, beside it or under it */
function tPlace(e, fresh) {
  if (!e) return; const s = T.steps[T.i], h = $("#tour-hole"), c = $("#pr-say"), d = $("#pr-pato"), vw = innerWidth, vh = innerHeight, m = 12, P = 46, r = e.getBoundingClientRect(), p = 5, l = Math.max(3, r.left - p), t = Math.max(3, r.top - p), x2 = Math.min(vw - 3, r.right + p), y2 = Math.min(vh - 3, r.bottom + p), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  c.style.maxWidth = Math.min(320, vw - 2 * m - P - 8) + "px"; const w = P + 8 + c.offsetWidth, H = Math.max(P, c.offsetHeight), X = $("#tour-x").getBoundingClientRect(), xl = X.left, top = X.bottom + 6; let x = cl((l + x2) / 2 - w / 2, m, vw - m - w), y;
  if (t - 12 - H >= top) y = t - 12 - H; else if (vw - x2 - 14 - m >= w) { x = x2 + 14; y = cl(t, top, vh - m - H); } else if (l - 14 - m >= w) { x = l - 14 - w; y = cl(t, top, vh - m - H); } else if (y2 + 12 + H <= vh - m) y = y2 + 12; else if (t - 12 - H >= 6 && xl - 6 - w >= m) { x = Math.min(x, xl - 6 - w); y = t - 12 - H; } /* a low screen: beside the three dots */ else y = (t + y2) / 2 > vh / 2 ? top : vh - m - H;
  h.classList.toggle("go", !!fresh && !h.classList.contains("hz")); h.style.cssText = `left:${l}px;top:${t}px;width:${x2 - l}px;height:${y2 - t}px;border-radius:${tShape(e, p)}`; h.classList.remove("hz");
  c.style.transform = `translate(${Math.round(x + P + 8)}px,${Math.round(y + H - c.offsetHeight)}px)`; c.classList.remove("tf");
  const a = d._x; d.style.opacity = 1; d.style.transform = `translate(${Math.round(x)}px,${Math.round(y + H - P)}px)`; d._x = x; if (a != null && fresh && animOn()) { const k = d.firstElementChild; k.style.scale = x < a - 8 ? "-1 1" : "1 1"; k.animate([0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: i % 6 ? i % 2 ? "translateY(-3px) rotate(-7deg)" : "rotate(6deg)" : "none" })), { duration: 560 }).onfinish = () => { k.style.scale = ""; }; }
  $(".tr-bl").style.clipPath = s.ack ? "" : `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${l}px ${t}px,${l}px ${y2}px,${x2}px ${y2}px,${x2}px ${t}px,${l}px ${t}px)`;
}
/* the phone was turned: the target is brought back into view */
let tW = innerWidth; addEventListener("resize", () => { if (innerWidth === tW) return; tW = innerWidth; if (T && !T.page && !T.hit) Object.assign(T, { busy: 1, at: performance.now(), key: "", same: 0, scr: 0 }); });
/* only the right tap reaches the app. Any other one makes the light nod */
document.addEventListener("click", e => {
  if (!T) return; const t = e.target, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (T.run) { if (e.isTrusted && !t.closest("#tour-x")) stop(); if (!e.isTrusted) return; }
  if ($("#tour-menu")) { stop(); const b = t.closest("[data-tm]"); if (!b && t.closest(".sheet") && !t.closest(".sheet-top")) return; tMenuOff(); if (b) { const n = +b.dataset.tm; if (n === 2) tourEnd(); else islandPush(n ? "The words stay on until the voice is here" : "Pato gets his voice later", { tour: 1 }); } return; }
  if (t.closest("#tour-x")) { e.stopImmediatePropagation(); buzz(8); tMenu(); return; }
  if (T.page || T.run) return; const s = T.steps[T.i], g = tEl(); if (T.lost && performance.now() - T.lost > 2500) return;
  if (T.busy || T.hit && !(g && g.contains(t))) { stop(); return; } if (s.ack) { stop(); buzz(8); tNext(); return; }
  if (g && g.contains(t)) { if (s.hit) { stop(); buzz(14); tNext(); } else T.hit = T.hit || performance.now(); return; }
  stop(); buzz(8); if (animOn()) $("#tour-hole").animate([{ transform: "scale(1)" }, { transform: "scale(1.05)" }, { transform: "scale(.985)" }, { transform: "scale(1)" }], { duration: 360, easing: "ease-out" });
}, true);
