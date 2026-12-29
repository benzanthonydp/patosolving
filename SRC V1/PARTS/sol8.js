/* sol8.js: Profile, settings, how-to, updates, Welcome back, moving between pages, every tap, start. */
const SRC = @@SRC@@; /* the 170 checked sources: id to [title, who, edition] */

/* ---------- Profile and settings, as in PatoCOPAR */
const PV = { text: ["Text size", [["s", "Small"], ["m", "Normal"], ["l", "Large"]]], anim: ["Animations", [["off", "Off"], ["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]]], waveSpeed: ["Theme wave", [["slow", "Slow (Default)"], ["normal", "Normal"], ["fast", "Fast"], ["off", "Off"]]], splitSide: ["List side on a tablet", [["left", "Left"], ["right", "Right"]]], startTab: ["Opens with", [["home", "Home"], ["dose", "Dose"], ["iv", "IV"], ["drills", "Drills"]]], proofMethod: ["Steps show", [["formula", "Formula"], ["da", "Units cancel"]]], adultPumpDecimals: ["Pump rate, adults", [["0", "Whole mL/hr"], ["1", "One decimal, 0.1 mL/hr"]]], pedsRounding: ["Rounding for children", [["halfUpSdrLock", "Never over the limit"], ["roundDown", "Always down"]]], morseHighCutoff: ["Morse, high risk from", [["45", "45 (AHRQ)"], ["51", "51 (original)"]]] };
const prow = (act, ic, l, sm) => `<button type="button" class="prow" data-do="${act}"><span class="pst">${ico(ic, 20)}</span><span><b>${esc(l)}</b>${sm ? `<small>${esc(sm)}</small>` : ""}</span>${ico(IC.chev, 18)}</button>`;
const vrow = (act, l, v) => `<button type="button" class="vrow" data-do="${act}"><span class="pvlab">${esc(l)}</span><span class="pvval">${v ? (v.startsWith("<") ? v : `<span>${esc(v)}</span>`) : ""}${ico(IC.chev, 16)}</span></button>`;
const pvVal = k => (PV[k][1].find(x => x[0] === String(settings[k])) || PV[k][1][0])[1];
const pvR = k => `<button type="button" class="vrow" data-pv="${k}" aria-haspopup="dialog"><span class="pvlab">${PV[k][0]}</span><span class="pvval"><span>${pvVal(k)}</span>${ico(IC.chev, 16)}</span></button>`;
function openPv(k) { openSheet(PV[k][0], `<div class="tpl pvl">${PV[k][1].map(([v, l]) => `<button type="button" class="pvo" data-pvv="${k}:${v}" aria-pressed="${v === String(settings[k])}"><span>${l}</span>${v === String(settings[k]) ? ico(IC.check, 18) : ""}</button>`).join("")}</div>`); }
const face = () => settings.photo ? `<img src="${esc(settings.photo)}" alt="">` : `<span data-buddy="id"></span>`;
function renderProfile() {
  childBar("Profile");
  V().innerHTML = `<div class="pcols"><div class="pcol"><section class="idc idc76" aria-label="Your ID"><div class="idc76-top"><div class="idc76-avw"><button type="button" class="idc76-av nx-av" data-do="editme" aria-label="Edit details">${face()}</button></div><div class="idc76-meta"><div class="idc76-head"><b class="idc76-nm">${esc(settings.name || "Student nurse")}</b><button type="button" class="idc76-edit" data-do="editme">${ico(IC.edit, 14)}<span>Edit</span></button></div></div></div></section>
    <h3 class="section-title">Solving</h3><section class="form pv-form">${vrow("pins", "Your groups", String(pins.length))}${vrow("log", "My log", logs.length ? n2(logs.length, "answer") : "Empty")}</section>
    <h3 class="section-title">Make it yours</h3><section class="form pv-form">${vrow("buddy", "Buddy Studio")}${vrow("theme", "Theme Studio", themeTriHTML(settings.accent, true) + `<span>${esc(themeObj(settings.accent).name)}</span>`)}${vrow("more", "More settings")}</section></div>
   <div class="pcol"><h3 class="section-title">Help and App</h3><section class="form pv-form">${prow("howto", IC.book, "How to and Tour", `${lesGet().done.length} of ${LESSONS.length} tutorials done`)}${prow("faq", IC.list, "Questions", "Safety, rounding, privacy")}${prow("refs", IC.shield, "Sources", `${Object.keys(SRC).length} checked sources`)}${prow("update", IC.dn, "PatoSolving " + APP_VERSION, upHas ? `Version ${upHas.version} is ready` : "Check for update")}${prow("patch", IC.note, "Patch notes", "What changed in " + APP_VERSION)}</section></div></div>
   <div class="foot"><div style="font-weight:700;color:var(--accent);margin-bottom:2px">Made by: Benz Dela Peña</div><div>© 2026 PatoCorps</div></div>`; paintBuddy(V());
}
const secOn = () => { try { return !!SHELL.isSecure(); } catch (_) { return !!settings.secure; } };
function renderMore() {
  childBar("More settings");
  V().innerHTML = `<div class="cm-wrap usp-88 more-grid889"><div class="usp-l"><h3 class="section-title">Appearance</h3><section class="form pv-form">${pvR("text")}${pvR("anim")}${pvR("waveSpeed")}${innerWidth >= 840 ? pvR("splitSide") : ""}${pvR("startTab")}</section>
    <h3 class="section-title">Phone</h3><section class="form pv-form">${swHTML("s-wake", "Keep screen on", "", settings.wake)}${swHTML("s-vib", "Vibrate", "", settings.vibrate)}${swHTML("s-swipe", "Swipe gestures", "", settings.swipe)}${SHELL && SHELL.setSecure ? swHTML("s-sec", "Block screenshots", "", secOn()) : ""}</section></div>
   <div class="usp-r"><h3 class="section-title">Solving</h3><section class="form pv-form">${pvR("proofMethod")}${pvR("adultPumpDecimals")}${pvR("pedsRounding")}${pvR("morseHighCutoff")}</section><p class="note">Follow what your hospital and your Clinical Instructor use.</p><button type="button" class="btn ghost nx-bad wide" data-do="resetall">Clear all data</button></div></div>`;
}

/* ---------- Edit details: photo and nickname. Back asks before it saves */
const ED = [["photo", "Photo"], ["name", "Nickname"]]; let edO = null;
const edDrop = () => { if (edO) Object.assign(settings, edO); edO = null; }, edSave = () => { settings.name = settings.name.trim(); edO = null; saveSet(); };
const edOut = () => { const p = trail.pop() || ["profile", 0]; go(p[0], "l", p[1]); };
function edAsk() {
  if (!edO) return false; const l = ED.filter(([k]) => (settings[k] || "").trim() !== (edO[k] || "")); if (!l.length) { edO = null; return false; }
  openSheet("Save changes?", `<div class="cal-chg-list ed-chg">${l.map(([k, n]) => `<div class="cal-chg-row"><span>${n}</span><span class="cal-chg-vals">${k === "photo" ? `<b>${settings.photo ? "New" : "Removed"}</b>` : `${edO[k] ? `<s>${esc(edO[k])}</s><span>&rarr;</span>` : ""}<b>${esc(settings[k] || "None")}</b>`}</span></div>`).join("")}</div><div class="nx-gap">${btn2("Discard", "Save", "edno", "edyes")}</div>`); return true;
}
function edPhotoUI() { const has = !!settings.photo; $("#ed-phc").innerHTML = face(); paintBuddy($("#ed-phc")); $("#ed-photo").setAttribute("aria-label", has ? "Change photo" : "Add photo"); $("#ed-ch").textContent = has ? "Change photo" : "Add photo"; $("#ed-rm").hidden = !has; }
function renderEdit() {
  childBar("Edit details"); if (!edO) edO = Object.fromEntries(ED.map(([k]) => [k, settings[k] || ""]));
  V().innerHTML = `<div class="sv-ed"><div class="usp-side-card"><div class="ed-av"><div class="phw"><button type="button" class="ph" id="ed-photo" data-do="edphoto"><span class="phc nx-av" id="ed-phc"></span><i>${ico(IC.edit, 14)}</i></button><div class="ed-ph-acts"><button type="button" class="ed-pill" id="ed-ch" data-do="edphoto"></button><button type="button" class="ed-pill rm" id="ed-rm" data-do="edrm">Remove</button></div></div><input type="file" id="ed-file" accept="image/*" hidden aria-label="Choose a photo"></div></div>
    <section class="card sm nar ed-grp"><div class="field"><label class="flabel" for="ed-name">Nickname</label><input type="text" id="ed-name" value="${esc(settings.name)}" maxlength="24" placeholder="e.g. Mika" autocomplete="off" autocorrect="off" spellcheck="false"></div></section><p class="note">Your photo and nickname stay on this phone.</p></div>`; edPhotoUI();
}

/* ---------- my log, questions, sources, patch notes */
const when = t => { const d = new Date(t), s = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); return (isoD(d) === today() ? "Today" : dayTx(isoD(d)).replace(/, \d{4}$/, "")) + ", " + s; };
function renderLog() { childBar("My log", logs.length ? `<button type="button" class="iconbtn" data-do="logclr" aria-label="Clear the log">${ico(IC.bin, 20)}</button>` : ""); V().innerHTML = logs.length ? `<section class="agroup sv-log">${logs.map(x => `<button type="button" class="arow-btn" ${F[x.calcId] ? `data-calc="${x.calcId}"` : "disabled"}><span class="pst">${ico(IC[F[x.calcId] ? F[x.calcId].ic : "solve"], 17)}</span><span class="am"><b>${esc(x.title)}</b><small>${esc(x.summary)}</small><small>${when(x.at)}</small></span></button>`).join("")}</section><p class="note">Only on this phone. No names are saved.</p>` : empty("Nothing saved yet", "Open the Steps of an answer and save it here."); paintBuddy(V()); }
const FAQ = [["Can I give a dose only from this app?", "No. It is for learning and for checking your own work. Follow the order, the hospital's policy and your Clinical Instructor or pharmacist."], ["What is a HOLD?", "The numbers are not safe, so the app shows no answer. It says why and what to do next. The steps are still there, so you can learn from them."], ["Why does the answer disappear when I change a number?", "So an old answer can never be read with new numbers. Press = again."], ["How do I know the answer is right?", "Every answer is solved in two ways, by the formula and by cancelling the units. If the two do not match, the app stops."], ["How does it round?", "Below 1 mL: 2 decimals. From 1 mL: 1 decimal. Drops: whole drops. Children: never up over the safe maximum."], ["Does it save patient names?", "No. Nothing has a name in it and nothing leaves your phone."]];
let faqO = -1;
const renderFaq = () => { childBar("Questions"); V().innerHTML = `<div class="ht-wrap"><div class="faq874-card">${FAQ.map(([q, a], i) => `<div class="faq874-item"><button type="button" class="faq874-q" data-faq="${i}" aria-expanded="${i === faqO}"><b>${esc(q)}</b>${ico(IC.down, 17)}</button>${i === faqO ? `<p class="faq874-a">${esc(a)}</p>` : ""}</div>`).join("")}</div></div>`; };
const SG = [["Dose, IV and children", 1, 48], ["ICU, OB and emergency", 49, 118], ["Philippine laws and standards", 119, 153], ["How nurses learn dose math", 154, 170]]; let srQ = "", srF = -1;
const srRows = () => { const q = srQ.toLowerCase().trim(); return SG.filter((g, i) => srF < 0 || i === srF).map(([t, a, b]) => { const l = Object.keys(SRC).filter(k => { const n = +k.slice(2); return n >= a && n <= b && (!q || SRC[k].join(" ").toLowerCase().includes(q)); }); return l.length ? `<h3 class="section-title">${t}</h3><section class="agroup">${l.map(k => `<div class="arow-btn sv-sr"><span class="am"><b>${esc(SRC[k][0])}</b><small>${esc([SRC[k][1], SRC[k][2]].filter(Boolean).join(", "))}</small></span></div>`).join("")}</section>` : ""; }).join("") || `<p class="nx-none">Nothing found</p>`; };
function renderRefs() { childBar("Sources"); V().innerHTML = `${searchRow("sr-q", srQ, "Search sources", filtBtn("src", srF < 0 ? "All" : SG[srF][0]))}<div id="sr-rows" class="nx-body">${srRows()}</div>`; }
const NOTES = [["2.0.2", "Dec 29, 2026", [["Changed", [["Lighter", "It loaded styles of pages it does not have.", "Only its own styles: a smaller download and less work on each page."]]]]],
["2.0.1", "Dec 29, 2026", [["Changed", [["First start", "It asked for your nickname first.", "After Welcome comes the tour. Not now leads to Home."], ["Small screens", "Sideways, the last keys could be cut.", "All keys fit, and long names too."], ["Logo", "It did not match the other Pato apps.", "The same duck and style, in orange."], ["Update notice", "A tap only opened the app.", "A tap opens the app with the Update button."]]]]],
["2.0.0", "Dec 29, 2026", [
  ["New", [["Home", "The app opened inside a calculator.", "Search in plain words, your own groups, the last ones you used, and five questions a day."], ["Tutorials", "Five text boxes.", "A tour and guided tutorials in the real app."], ["Font", "Each phone used its own.", "The same letters as PatoCOPAR."]]],
  ["Changed", [["Dose and IV", "Two rows of buttons hid the 35 formulas.", "One list with a plain question for each."], ["Calculator", "It opened with a made-up order and its answer.", "It starts empty. One tap gives an example."], ["HOLD", "The blocked number still showed.", "It says what to stop, why, and what to do next. The number is only in the Steps."], ["Drills", "One long page.", "Every mistake is explained, and you can try only your mistakes again."], ["Words", "Short codes for experts.", "Plain words."]]]]],
["1.0.0", "Dec 28, 2026", [["New", [["PatoSolving", "", "The first version: 35 formulas, drills and tools."]]]]]];
let pnQ = "", pnV = APP_VERSION;
const pnRows = () => PB.notes(NOTES.map(([v, date, c]) => ({ v, date, cats: c.map(([name, l]) => ({ name, items: l.map(([t, b, a]) => ({ t, b, a })) })) })), pnQ, pnV);
function renderPatch() { childBar("Patch notes"); V().innerHTML = `<label class="hsearch nx-alone">${ico(IC.search, 18)}<input type="search" id="pn-q" value="${esc(pnQ)}" placeholder="Search changes" aria-label="Search changes"></label><div class="pn-list" id="pn-rows">${pnRows()}</div>`; }

/* ---------- how to: the tour and the tutorials */
let lesN = 0; const pctOf = (a, b) => Math.round(a / Math.max(1, b) * 100), LES_NOTE = "You practice with made-up numbers. Your own log and scores stay as they are.";
const uqS = l => l.filter((s, k) => !k || s.p !== l[k - 1].p); /* typing 750 is three taps, but one step to read */
const lesRow = (l, i, d) => `<div class="cm-wkw"><button type="button" class="prow" data-les="${i}"><span class="ht874-num">${i + 1}</span><span><b>${esc(l.t)}</b><small>${uqS(l.steps).length} steps</small></span>${d ? `<span class="ht-done-ic" role="img" aria-label="Done">${ico(IC.check, 16)}</span>` : ""}${ico(IC.chev, 18)}</button></div>`;
function renderHow() {
  childBar("How to and Tour"); const o = lesGet(), n = o.done.length, all = LESSONS.length, at = o.at ? o.at.n : Math.max(0, LESSONS.findIndex(l => !o.done.includes(l.id))), more = o.at && o.at.k > 0;
  V().innerHTML = `<div class="ht-wrap usp-88"><div class="usp-l"><button type="button" class="ht-tour-card" data-les="-1"><span class="ht-tour-l"><span class="ht-tour-ic">${ico(IC.target, 20)}</span><span class="ht-tour-tx"><b>Quick tour</b><small>${uqS(TOUR).length} steps</small></span></span>${ico(IC.chev, 18)}</button>
    <section class="ht874-prog"><div class="ht874-ptop"><b>${n} of ${all} tutorials done</b><span>${pctOf(n, all)}%</span></div><div class="ht874-bar"><i style="width:${pctOf(n, all)}%"></i></div><button type="button" class="btn pop wide" data-do="lesgo" data-n="${at}">${n >= all && !o.at ? "Practice again" : `${more ? "Continue" : "Start"} · ${at + 1} ${esc(LESSONS[at].t)}`}</button></section>
    <p class="note">${LES_NOTE}</p></div><div class="usp-r"><h3 class="section-title">All tutorials</h3><div class="prows ht-prows">${LESSONS.map((l, i) => lesRow(l, i, o.done.includes(l.id))).join("")}</div><button type="button" class="btn ghost wide" data-do="welcome">See Welcome back</button></div></div>`;
}
function renderLesson() {
  const tour = lesN < 0, l = tour ? { id: "tour", t: "Quick tour", steps: TOUR } : LESSONS[lesN], o = lesGet(), more = !tour && o.at && o.at.n === lesN && o.at.k > 0; childBar(l.t);
  V().innerHTML = `<div class="ht-wrap usp-88"><div class="usp-l"><div class="vt lp" aria-hidden="true"><span class="vt-a"><span class="w5-st" style="display:block">${LP[l.id].a(false)}</span></span></div><button type="button" class="btn pop wide" data-do="lesgo" data-n="${lesN}">${more ? "Continue" : "Try it yourself"}</button>
    <p class="note ht-hint">${LES_NOTE}</p></div><div class="usp-r"><h3 class="section-title">${tour ? "" : `Tutorial ${lesN + 1} of ${LESSONS.length} · `}${uqS(l.steps).length} steps</h3><ol class="ht874-steps">${uqS(l.steps).map((s, k) => `<li><span class="ht874-num">${k + 1}</span><b>${esc(s.p.replace(/[{}]/g, ""))}</b></li>`).join("")}</ol></div></div>`; paintBuddy(V());
}

/* ---------- updates */
const verCmp = (a, b) => { const x = String(a).split("."), y = String(b).split("."); for (let i = 0; i < 3; i++) { const d = (+x[i] || 0) - (+y[i] || 0); if (d) return d; } return 0; };
let upHas = null, /* a newer version is out: a dot on Profile until it is installed */
  upNew = null; /* found while the Welcome page or the tour was still up: it shows when that is gone */
async function checkUpdate(quiet) {
  let m = null; if (!quiet) islandPush("Checking", { loading: true, key: "up" }); try { m = await (await fetchT((window.__psWeb ? "./version.json" : UPDATE_URL) + "?t=" + Date.now(), 9000)).json(); } catch (_) {}
  if (!m || !m.version) { if (!quiet) toast("No signal. Try again later.", "warn"); return; } if (verCmp(m.version, APP_VERSION) <= 0) { if (!quiet) toast("You have the latest version", "ok"); return; }
  upHas = m; const pb = $("#pill-btn"); if (pb) { pb.outerHTML = profileAvatarBtn(); paintBuddy($("#appbar")); } if (quiet && ($("#wel-back87") || T)) { upNew = m; return; } upTell(m);
}
const upTell = m => document.body.classList.contains("island-active") && islKey === `Version ${m.version} is ready` || islandPush(`Version ${m.version} is ready`, { act: "Update", onTap: () => runUpdate(m), sub: "Your log and scores stay.", dur: 9000, prio: 2 });

/* Home is free now: Android asks once if notices are allowed, and an update that was found shows */
function homeFree() { try { if (SHELL && SHELL.askNotifyOnce) SHELL.askNotifyOnce(); } catch (_) {} if (upNew) { const m = upNew; upNew = null; setTimeout(upTell, 500, m); } }

/* ---------- Welcome back: the shared PatoCOPAR page with solving words and pictures */
function showWelcome(n) {
  const root = $("#wel-root"), i = (k, z) => ico(IC[k], z || 17), first = (settings.name || "").trim().split(/\s+/)[0]; root.innerHTML = "";
  const w = PB.welcome(root, { brand: ["Pato", "Solving"], key: "psolv-wel5", label: "Welcome back", hi: esc(first ? `Welcome back, ${first}.` : settings.asked ? "Welcome back." : "Welcome."), go: "Get started", duck: petSVG("closet-svg"), look: settings.buddy, buzz, anim: animOn(), close, slides: [
    { t: ["One question,", "one answer."], y: ["Hi" + (first ? ", " + esc(first) : "") + "!", "How many tablets?", "How fast is the IV?"], c: [[i("pill"), "Tablets"], [i("drop"), "Drops"], [i("baby"), "Children"]] },
    { t: ["Fill the boxes,", "see the steps."], act: "live", tp: [[i("pill"), "Dose"], [i("drop"), "IV"], [i("steps"), "Steps"]], c: [[i("home"), "Ward", "Nurse station"], [i("clock"), "31 gtt/min"], ["", "Skills lab"]] },
    { t: ["It says HOLD", "when it is not safe."], cs: [{ n: "HOLD", l: () => [[i("shield"), "Potassium too low"], [i("shield"), "Do not cut ER"]] }, { n: "Your drills", b: [["Tablets", 92], ["Drops", 74], ["Children", 61], ["ICU", 48]] }, { n: "Before you give", v: i("check"), k: ["Right patient", "Right dose", "Right rate"] }], c: [[i("shield"), "Safe"], [i("steps"), "Steps"], [i("check"), "Checked"]] },
    { t: ["Double-check", "together."], ok: "Checked", y: ["Same answer!", "Check the units!", "Thank you!"], c: [[i("syringe"), "0.47 mL"], [i("pump"), "125 mL/hr"], [i("heart"), "ICU"]] },
    { t: ["Five questions", "every day."], y: ["Correct!", "Got it!"], m: ["3 capsules", "31 gtt/min", "0.5 tablet"], d: ["1", "2", "3", "4", "5"], c: [[i("target"), "Daily 5"], [i("redo"), "Mistakes"]] }] });
  if (n != null) w._w5(n);
  function close() { const e = $("#wel-back87"); if (!e || e.classList.contains("leaving")) return; if (!settings.asked && !settings.toured) { settings.asked = 1; saveSet(); tourStart(); return; } /* a new student: straight to the tour, so Home does not flash. "Not now" leads to Home */ e.classList.add("leaving"); setTimeout(() => { root.innerHTML = ""; waveRun(); homeFree(); }, animOn() ? 240 : 0); }
}

/* ---------- moving between pages */
let prevMain = "home";
const NTABS = [["home", IC.home, "Home"], ["dose", IC.syringe, "Dose"], ["iv", IC.bag, "IV"], ["drills", IC.target, "Drills"]], ROOTS = NTABS.map(x => x[0]);
const PAGES = { home: renderHome, dose: renderList, iv: renderList, check: renderList, drills: renderDrills, calc: renderCalc, run: renderRun, pins: renderPins, math: renderMath, conv: renderConv, taps: renderTaps, ref: renderRef, profile: renderProfile, more: renderMore, themestudio: renderThemeStudio, buddy: renderBuddyStudio, edit: renderEdit, howto: renderHow, lesson: renderLesson, patch: renderPatch, refs: renderRefs, faq: renderFaq, log: renderLog };
const PARENT = { more: "profile", edit: "profile", themestudio: "profile", buddy: "profile", howto: "profile", lesson: "howto", patch: "profile", refs: "profile", faq: "profile", log: "profile", check: "home", pins: "home", math: "home", conv: "home", taps: "home", ref: "home", run: "drills" };
function showScreen(an) {
  /* turned from a tablet's two columns to one: the open calculator gets its own page, with what was typed */
  if (isList(tab) && !isSplit() && C && TAB_OF[C.id] === tab) { trail = [[tab, 0]]; tab = "calc"; }
  PAGES[tab](); drawTabs(); drawPad(); wireSlides(V()); if (an) waveRun();
}
function go(t, d, y) { soonF = null; if (tab === "edit") edDrop(); if (tab === "run" && t !== "run") runLeave(); if (t !== tab && d !== "l") { if (ROOTS.includes(t)) trail = []; else trail.push([tab, scrollY]); } if (ROOTS.includes(tab)) prevMain = tab; if ((ROOTS.includes(t) || isList(t)) && !isSplit()) C = null; closeGooeyMenu(true); if ($("#sheet-root").firstChild) closeSheet(true); tab = t; scrollTo(0, 0); showScreen(); if (y) scrollTo(0, y); waveRun(); PB.pace(APP_VERSION); }
function back() {
  if ($("#wel-root").firstChild) { const b = $("#wel87-go"); if (b) b.click(); return true; } if (_gMenu) { closeGooeyMenu(); return true; } if ($("#sheet-root").firstChild) { closeSheet(); return true; }
  if (tab === "edit") { if (!edAsk()) edOut(); return true; } if (tab === "pins") savePins();
  if (ROOTS.includes(tab)) { if (tab !== "home") { go("home", "l"); return true; } return false; }
  let p = trail.pop(); while (p && (p[0] === tab || p[0] === "run" && (!R || R.done))) p = trail.pop(); const t = p ? p[0] : tab === "calc" ? TAB_OF[C.id] : PARENT[tab] || prevMain || "home"; go(t, "l", p && p[1]); return true;
}
const keyBack = () => { if ($("#tour-menu")) { tMenuOff(); return true; } if (T) { tourEnd(); return true; } return back(); }; /* the phone's own Back and Escape also close the tour */
window.__patoBack = window.patoBack;
/* the browser's own Back (web app, Safari's swipe). While something is open there is one extra step in the browser's history: Back uses it up, the app goes back one page, and the step is put back.
   On Home with nothing open, Back leaves, as on any page */
let histOn = false;
const deepNow = () => !!(T || tab !== "home" || _gMenu || $("#sheet-root").firstChild || $("#wel-root").firstChild), histSync = () => { if (histOn || window !== window.top || !deepNow()) return; try { history.pushState({ sv: 1 }, ""); histOn = true; } catch (_) {} };
addEventListener("click", () => setTimeout(histSync, 60), true);
addEventListener("popstate", () => { if (!histOn) return; histOn = false; if (!deepNow()) { history.back(); return; } keyBack(); setTimeout(histSync, 60); });
const litTab = t => [...$("#tabbar").querySelectorAll("[data-tab]")].forEach(b => b.dataset.tab === t ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
function drawTabs() {
  const tb = $("#tabbar"), on = ROOTS.includes(tab); tb.hidden = !on; document.body.classList.toggle("no-rail", !on); document.body.classList.toggle("child-pg", !on); document.body.classList.toggle("has-fab", on); HTML.dataset.pg = tab;
  const h = NTABS.map(([id, ic, l]) => `<button type="button" data-tab="${id}" aria-label="${l}">${ico(ic)}<span>${l}</span></button>`).join(""); if (tb._sig !== h) { tb._sig = h; tb.innerHTML = h; }
  litTab(tab); const f = $("#fab-add"); f.hidden = !on; f.setAttribute("aria-label", "Tools"); if (!f.firstChild) f.innerHTML = ico(IC.plus, 26);
}

/* ---------- every tap */
const DO = {
  close: () => closeSheet(), pins: () => go("pins"), pinnew: () => { pins.push(["New group", []]); savePins(); renderPins(); const l = V().querySelectorAll("[data-pinn]"), e = l[l.length - 1]; e.scrollIntoView({ block: "center" }); e.focus(); e.select(); },
  check: () => go("check"), pinnewin: () => { const id = C.id; closeSheet(true); pins.push(["New group", [id]]); savePins(); go("pins"); },
  example, homecal: homeCal, holdopen: () => { C.open = !C.open; buzz(8); $(".sv-ans").outerHTML = ansHTML(); const w = $(".sv-why"); if (w && animOn()) w.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.22,1,.36,1)" }); }, steps: stepsNow, copy: copyAns, savelog: saveLog, log: () => go("log"), logclr: () => { const o = logs; logs = []; wr("psolv_log_v1", logs); renderLog(); islandPush("Log cleared", { onUndo: () => { logs = o; wr("psolv_log_v1", logs); if (tab === "log") showScreen(); } }); },
  daily: () => daily(), trap: () => startRun("trap"), exam: () => openSheet("Exam", `<div class="acard-gap"><p class="note nx-0">20 questions from all topics in 20 minutes. You see the answers at the end.</p>${btn2("Not now", "Start", "", "examgo")}</div>`), examgo: () => { closeSheet(true); startRun("exam"); }, runback: resumeRun, runnext: runNext, runsteps: () => openSteps(Object.assign({}, cur().proof, { exactDisplay: cur().expectedExact, roundingRule: cur().roundingRule }), {}), runover: () => startRun(R.mode === "again" ? "again" : R.mode, R.b, R.mode === "again" ? R.items : null), runwrong: () => startRun("again", R.b, wrongs()),
  "tool-math": () => go("math"), "tool-conv": () => go("conv"), "tool-taps": () => go("taps"), "tool-ref": () => go("ref"), tapreset: () => { tps = []; tpB = 0; renderTaps(); },
  editme: () => go("edit"), edphoto: () => $("#ed-file").click(), edrm: () => { settings.photo = ""; edPhotoUI(); }, edno: () => { edDrop(); closeSheet(); edOut(); }, edyes: () => { edSave(); closeSheet(); edOut(); toast("Saved", "ok"); },
  howto: () => go("howto"), lesgo: b => { const n = +b.dataset.n, o = lesGet(); if (n < 0) tourStart(); else tOpen(n, o.at && o.at.n === n ? o.at.k : 0); }, faq: () => go("faq"), refs: () => go("refs"), patch: () => go("patch"), buddy: () => go("buddy"), theme: () => go("themestudio"), more: () => go("more"), welcome: () => showWelcome(), update: () => checkUpdate(),
  resetall: () => openSheet("Clear all data?", `<div class="acard-gap"><p class="note nx-0">Your groups, log, drill scores, name and look are cleared from this phone. This cannot be undone.</p>${btn2("Cancel", "Clear", "", "resetgo", 1)}</div>`), resetgo: () => { Object.keys(localStorage).filter(k => /^psolv[_-]/.test(k)).forEach(k => localStorage.removeItem(k)); loadAll(); applyLook(); C = R = null; closeSheet(true); go("home"); toast("Cleared"); }
};
let tabT = 0; /* two open tabs on the web: read what the other one saved */
addEventListener("storage", e => { if (PRAC || !e.key || !/^psolv/.test(e.key)) return; clearTimeout(tabT); tabT = setTimeout(() => { if (!PRAC) loadAll(); }, 60); });
/* a fast double tap: the second one must not hit what just came up under the finger. The keypad is typed on fast, so it is left out. A tutorial step has its own wait (T.busy) */
let tap0 = null;
addEventListener("click", e => {
  if (T && !T.page || !e.isTrusted || !e.detail || !(e.target instanceof Element) || e.target.matches("input,select,textarea") || e.target.closest(".sv-pad,#tap-go")) return; const b = e.target.closest("button,a,label"), n = { t: e.timeStamp, x: e.clientX, y: e.clientY, k: b ? b.id + JSON.stringify(b.dataset) : "" }, o = tap0;
  if (o && n.t - o.t < 350 && Math.abs(n.x - o.x) < 24 && Math.abs(n.y - o.y) < 24 && n.k !== o.k) { e.preventDefault(); e.stopImmediatePropagation(); return; } tap0 = n;
}, true);
/* an iPhone gives a tap only to a place that listens for one */
const hearTap = e => { if (e.nodeType === 1 && !e.onclick) e.onclick = () => {}; };
[...document.body.children].forEach(hearTap); new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(hearTap))).observe(document.body, { childList: true });
/* a tap that opens a page: the button answers in the next frame, the page is drawn right after */
let soonF = null;
function soon(f) { const g = soonF = () => { if (soonF === g) { soonF = null; f(); } }; requestAnimationFrame(() => { setTimeout(g, 0); requestAnimationFrame(() => requestAnimationFrame(g)); }); setTimeout(g, 120); }
const TABS_ = "#tabbar [data-tab],#pill-btn,#brand-btn", SOON = TABS_ + ",#ab-back,[data-calc],[data-topic],[data-les]," + "pins check daily trap runback log howto faq refs patch buddy theme more editme tool-math tool-conv tool-taps tool-ref".split(" ").map(x => `[data-do="${x}"]`).join();
document.addEventListener("click", e => {
  const t = e.target; if (!(t instanceof Element)) return; const nav = t.closest(TABS_); if (soonF && !nav) { soonF(); if (!t.isConnected) return; }
  if (!t.closest(SOON)) { onTap(e); return; } if (nav && nav.matches("#tabbar *")) litTab(nav.dataset.tab); soon(() => onTap(e));
}, true);
const key = k => tab === "math" ? mathKey(k) : tab === "conv" ? convKey(k) : tab === "run" ? runKey(k) : pressKey(k);
function onTap(e) {
  const t = e.target; if (!(t instanceof Element) || t.closest("#wel-root") || t.closest("#island-host")) return; const g = k => t.closest(`[data-${k}]`); let b;
  if ((b = g("k"))) { key(b.dataset.k); return; }
  if (t.closest("#theme-btn")) { buzz(16); WAVE.setTheme(isDark() ? "light" : "dark", e); return; } if (t.closest("#pill-btn")) { go("profile"); return; } if (t.closest("#brand-btn")) { if (tab !== "home") go("home", "l"); return; } if (t.closest("#ab-back")) { back(); return; } if (t.closest("#fab-add")) { buzz(18); openTools(); return; } if (t.classList.contains("sheet-bg")) { closeSheet(); return; }
  if ((b = g("tab"))) { if (b.dataset.tab === tab) scrollTo({ top: 0, behavior: animOn() ? "smooth" : "auto" }); else { buzz(14); go(b.dataset.tab, ROOTS.indexOf(b.dataset.tab) < ROOTS.indexOf(tab) ? "l" : ""); } return; }
  if ((b = t.closest("#cp-name"))) { nameSheet(); return; } if ((b = t.closest("#cp-pin"))) { pinSheet(C.id); return; } if (t.closest("#cp-again")) { startAgain(); return; } if (t.closest("#tap-go")) { tapDrop(); return; }
  if ((b = g("pick"))) { const f = pkF, n = +b.dataset.pick; buzz(10); closeSheet(); if (f) f(n); return; } if ((b = g("filt"))) { filtMenu(b); return; } if ((b = g("pinto"))) { pinTo(b); return; }
  if ((b = g("do")) && DO[b.dataset.do]) { DO[b.dataset.do](b, e); return; }
  if ((b = g("calc"))) { hQ = ""; openCalc(b.dataset.calc); return; } if ((b = g("topic"))) { startRun("topic", b.dataset.topic); return; } if ((b = g("trap"))) { pickTrap(+b.dataset.trap); return; } if ((b = g("rev"))) { revSheet(+b.dataset.rev); return; }
  if ((b = g("u"))) { const k = b.dataset.u; pickSheet("Unit", optsOf(C.id, k, C.i).map(v => [v, uTx(v)]), C.i[k], v => { if (C.i[k] === v) return; setIn(C.id, C.i, k, v); edited(); cpDraw(); picked(); }); return; }
  if ((b = g("b"))) { const k = b.dataset.b; setF(k); cpDraw(); seeBox(); buzz(6); if (kindOf(C.id, k, C.i) === "date") openDate(k); return; } if ((b = g("c"))) { chSheet(b.dataset.c); return; } if ((b = g("r"))) { rowSheet(b.dataset.r); return; }
  if ((b = g("hday"))) { calD = b.dataset.hday === today() ? "" : b.dataset.hday; calPut(); return; } if ((b = g("hwk"))) { calW += +b.dataset.hwk; calPut(); return; }
  if ((b = g("day")) && b.closest("#sheet-root")) { pickDay(b.dataset.day); return; } if ((b = g("mo"))) { mo += +b.dataset.mo; $("#sv-mon").innerHTML = dateK === "home" ? monHTML(calD || today(), 1) : monHTML(C.i[dateK]); waveEl($(".sv-cal")); return; }
  if ((b = g("chip"))) { const [k, v] = b.dataset.chip.split(":"); b.parentElement.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x === b))); b.scrollIntoView({ block: "nearest", inline: "nearest", behavior: animOn() ? "smooth" : "auto" }); buzz(8);
    if (k === "kc") { K = { c: v, v: v === "temp" ? "37" : "1", u: KC.find(x => x[0] === v)[3] }; kPut(); waveEl($("#k-rows")); } return; }
  if ((b = t.closest("[data-ku]"))) { pickSheet("Unit", KC.find(x => x[0] === K.c)[2].map(u => [u, uTx(u)]), K.u, v => { K.u = v; kPut(); }); return; } if ((b = g("mq"))) { mathKey(b.dataset.mq); return; }
  if ((b = g("pint"))) { const g1 = pins[pinE][1], id = b.dataset.pint, on = !g1.includes(id); if (on) g1.push(id); else g1.splice(g1.indexOf(id), 1); b.setAttribute("aria-pressed", String(on)); savePins(); buzz(10); return; } if ((b = g("pined"))) { pinPick(+b.dataset.pined); return; }
  if ((b = g("pinup"))) { const i = +b.dataset.pinup; [pins[i - 1], pins[i]] = [pins[i], pins[i - 1]]; savePins(); renderPins(); return; } if ((b = g("pinrm"))) { const i = +b.dataset.pinrm, o = pins[i]; pins.splice(i, 1); savePins(); renderPins(); islandPush(`${o[0]} deleted`, { onUndo: () => { pins.splice(i, 0, o); savePins(); if (tab === "pins" || tab === "home") showScreen(); } }); return; }
  if ((b = g("les"))) { lesN = +b.dataset.les; go("lesson"); return; } if ((b = g("faq"))) { const i = +b.dataset.faq; faqO = faqO === i ? -1 : i; renderFaq(); return; } if ((b = g("pnv"))) { pnV = b.dataset.pnv === pnV ? "" : b.dataset.pnv; $("#pn-rows").innerHTML = pnRows(); return; }
  if ((b = g("seg"))) { const [k, v] = b.dataset.seg.split(":"); segTo(b); if (k === "proof") proofSet(v); return; }
  if ((b = g("pv"))) { openPv(b.dataset.pv); return; } if ((b = g("pvv"))) { const [k, v] = b.dataset.pvv.split(":"); settings[k] = /Decimals|Cutoff/.test(k) ? +v : v; if (k === "anim") settings.animUser = 1; saveSet(); applyLook(); HTML.dataset.split = settings.splitSide; closeSheet(); showScreen(); return; }
  if ((b = g("ts"))) { settings.accent = b.dataset.ts; applyLook(); saveSet(); renderThemeStudio(); return; } if ((b = g("tsm"))) { if ((b.dataset.tsm === "dark") !== isDark()) WAVE.setTheme(b.dataset.tsm, e); return; }
  if ((b = g("ban"))) { const own = b.dataset.ban === "own"; settings.buddy.own = own; if (!own) settings.buddy.skin = clFirst(b.dataset.ban); saveSet(); renderBuddyStudio(); waveEl($("#view .usp-r")); return; } if ((b = g("dkv"))) { settings.buddy.v = +b.dataset.dkv; saveSet(); renderBuddyStudio(); return; }
  if ((b = g("bct"))) { clTab = b.dataset.bct; renderBuddyStudio(); waveEl($(".st88-grid4")); return; } if ((b = g("bid"))) { settings.buddy[clTab] = b.dataset.bid; saveSet(); const r = () => V().querySelector("[data-bct]").parentElement, x = r().scrollLeft; renderBuddyStudio(); r().scrollLeft = x; return; }
  if (t.closest("#cl-rand")) { const r = k => PB.dK[k][Math.floor(Math.random() * PB.dK[k].length)][0]; ["outfit", "hat", "glasses"].forEach(k => { settings.buddy[k] = r(k); }); saveSet(); renderBuddyStudio(); }
}
document.addEventListener("input", e => {
  const t = e.target; if (t.id === "home-q") { hQ = t.value; homePut(); } else if (t.id === "ed-name") settings.name = t.value; else if (t.id === "pn-q") { pnQ = t.value; $("#pn-rows").innerHTML = pnRows(); } else if (t.id === "sr-q") { srQ = t.value; $("#sr-rows").innerHTML = srRows(); }
  else if (t.id === "cp-drug") { C.i.drugName = t.value; if (C.r) { edited(); $(".sv-ans").outerHTML = ansHTML(); padLit(); } } else if (t.id === "tp-o") { t.value = tpGo = t.value.replace(/\D/g, ""); $("#tap-go") && tpPut(); } else if (t.dataset.pinn != null) { pins[+t.dataset.pinn][0] = t.value.trim() || "Group"; savePins(); }
});
document.addEventListener("change", async e => {
  if (e.target.id === "cp-drug") { if (C && !C.r && !C.f) picked(); return; }
  const t = e.target, on = t.checked;
  if (t.id === "ed-file") { const f = t.files[0]; t.value = ""; if (!f) return; try { const d = await photoFrom(f); if (d && tab === "edit") { settings.photo = d; edPhotoUI(); } } catch (_) { toast("This picture could not be opened", "warn"); } return; }
  if (t.id === "s-wake") { settings.wake = on; wakeSync(); } else if (t.id === "s-vib") settings.vibrate = on; else if (t.id === "s-swipe") settings.swipe = on; else if (t.id === "s-sec") { settings.secure = on; try { SHELL.setSecure(on); } catch (_) {} } else return; saveSet();
});
/* the medicine's name needs the phone's keyboard: the app's own keypad steps aside meanwhile */
document.addEventListener("focusin", e => { if (e.target.id === "cp-drug") HTML.classList.add("kb"); }); document.addEventListener("focusout", e => { if (e.target.id === "cp-drug") HTML.classList.remove("kb"); });
/* a small text field lets go of the phone's keyboard at Enter, or at a tap beside it (an iPhone keeps it otherwise), so the app's own keypad is back */
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); }); document.addEventListener("pointerdown", e => { const a = document.activeElement; if (a && a.matches("input") && !e.target.closest("input,label")) a.blur(); }, true);

/* ---------- swipe and keys */
let sw0 = null;
document.addEventListener("touchstart", e => { const t = e.target, q = e.touches[0]; sw0 = null; if (T || !(t instanceof Element) || e.touches.length !== 1 || !settings.swipe || ROOTS.includes(tab) || $("#sheet-root").firstChild || $("#wel-root").firstChild || _gMenu || t.closest("input,.slide")) return; if (q.clientX < 24 || q.clientX > innerWidth - 24) sw0 = { x: q.clientX, y: q.clientY, l: q.clientX < 24 }; }, { passive: true });
document.addEventListener("touchend", e => { const s = sw0, q = e.changedTouches[0]; sw0 = null; if (!s) return; const dx = q.clientX - s.x; if (Math.abs(dx) > 64 && Math.abs(q.clientY - s.y) < Math.abs(dx) * .7 && (s.l ? dx > 0 : dx < 0)) back(); }, { passive: true });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { keyBack(); return; } if (T || e.ctrlKey || e.metaKey || e.altKey || e.target instanceof Element && e.target.closest("input,textarea") || $("#sheet-root").firstChild || $("#wel-root").firstChild || _gMenu) return;
  const on = tab === "math" || tab === "conv" || tab === "run" && LIVE() || C && $(".sv-cp") && hasPad(); if (!on) return; const k = e.key;
  if (k === "Enter") { if (e.target instanceof Element && e.target.matches("button") && !e.target.closest(".sv-pad")) return; e.preventDefault(); key(tab === "run" ? "ok" : "="); } else if (/^[\d.]$/.test(k)) key(k); else if (k === "Backspace") { e.preventDefault(); key("del"); } else if (k === "=" ) key("="); else if (tab === "math" && "+-*/()".includes(k)) { e.preventDefault(); key({ "-": "−", "*": "×", "/": "÷" }[k] || k); }
});
addEventListener("scroll", () => { $("#appbar").classList.toggle("scrolled", scrollY > 4); }, { passive: true });

/* ---------- start */
drBack(); loadAll(); applyLook(); layApply(); booted = true; HTML.dataset.split = settings.splitSide; if (!window.__skipWelcome) tab = prevMain = settings.startTab; showScreen(window.__skipWelcome); if (!window.__skipWelcome) showWelcome(); if ($("#sk0")) $("#sk0").remove(); if (SHELL && SHELL.drawn) SHELL.drawn(); if (!window.__draft) setTimeout(() => checkUpdate(true), 2500);
if (!SHELL) { const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), h = Math.max(screen.width, screen.height); window.__patoSetInsets({ kind: ios ? (h >= 852 ? "di" : h >= 812 ? "notch" : "flat") : "flat", nav: "pill" }); }
if (SHELL) { try { const i = JSON.parse(SHELL.getInsets() || "null"); if (i) window.__patoSetInsets(i); } catch (_) {} setTimeout(() => { try { SHELL.bootOk(); } catch (_) {} }, 600); }
