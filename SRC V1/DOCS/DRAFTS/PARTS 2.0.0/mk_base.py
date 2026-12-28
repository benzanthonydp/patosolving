# -*- coding: utf-8 -*-
"""The base of 2.0.0: PatoStudy's cleaned-up PatoCOPAR code, with only the changes PatoSolving needs. Every change is checked: a text that is not there once stops the script.
python -B -X utf8 mk_base.py   makes sol0.js sol1.js sol2.js copar.js tour.js base.css"""
import os, re
N = os.path.dirname(os.path.abspath(__file__))
P = os.path.normpath(os.path.join(N, "../../../../../PATOSTUDY APK/SRC/PARTS"))
rd = lambda f, d=P: open(os.path.join(d, f), encoding="utf-8").read()


def put(name, s):
    s = s.replace("PatoStudy's cleaned", "")
    left = [m for m in re.findall(r"PatoStudy|patostudy|msq-\w+|\"ps-[\w-]+|TOPICS|homeQ", s)]
    assert not left, (name, sorted(set(left)))
    open(os.path.join(N, name), "w", encoding="utf-8", newline="\n").write(s)
    print(name, len(s))


def swap(s, *pairs):
    for a, b, *n in pairs:
        k = s.count(a)
        assert k == (n[0] if n else 1), (k, a[:90])
        s = s.replace(a, b)
    return s


def cut(s, a, b, new=""):
    i = s.index(a)
    j = s.index(b, i + len(a))
    return s[:i] + new + s[j:]


# --- the phone shell
s = rd("std0.js")
s = cut(s, "/* once, and again after an old backup", "/* a slow signal must not wait forever")
s = swap(s, ("/* PatoStudy std0.js: the phone shell (STUDY_SHELL67) and the saves of 7.1.4 and older. It runs before everything else. */", "/* sol0.js: the phone shell. It runs before everything else. */"),
         ('if (p === "plan") go("plan"); else if (p === "update")', 'if (p === "update")'),
         ('window.patoNotify = on => { toast(on ? "Notifications are on" : "Notifications are off for PatoStudy", on ? "ok" : "warn"); if (on) remSync(); };\n', ""),
         ("PatoStudy closes now", "PatoSolving closes now"))
s = cut(s, "/* a file for the student:", "window.patoBack")
put("sol0.js", s)

# --- core
IC = r'''  del: '<path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><path d="M12 10l4 4M16 10l-4 4"/>',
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
  x: '''
s = rd("std1.js")
s = swap(s, ("/* PatoStudy std1.js: core, from PatoStudy snd1.js (the PatoCOPAR shell). Icons,", "/* sol1.js: core, the PatoCOPAR shell. Icons,"),
         ("benzanthonydp.github.io/patostudy/version.json", "benzanthonydp.github.io/patosolving/version.json"), ("benzanthonydp.github.io/patostudy/patostudy.apk", "benzanthonydp.github.io/patosolving/patosolving.apk"),
         ("\n  x: ", "\n" + IC),
         ('  if (!o.punchPose) o.punchPose = "sit";\n', '  if (PB.de(o) === "punch") o.skin = "duck";\n  o.own = !(b && b.own === false); o.v = [0, 1, 2].includes(o.v) ? o.v : 0; /* own: the nurse duck of this app (duck.js), v: which drawing */\n'),
         ("; if (document.querySelector(\".ecg-cv\")) ecgRun();", ";"),
         ("PatoStudy", "PatoSolving", 2))
s = re.sub(r",\n  \{ id: \"punch\".*?\}\n\];", "\n];", s, count=1, flags=re.S)
s = cut(s, "const DEFAULT_SETTINGS = () => ({", "let settings =", '''const DEFAULT_SETTINGS = () => ({
  theme: "light", accent: "sorrel", text: "m", anim: "normal", waveSpeed: "slow", splitSide: "left", startTab: "home",
  proofMethod: "formula", adultPumpDecimals: 0, pedsRounding: "halfUpSdrLock", morseHighCutoff: 45, ivCatchupCapPct: 25,
  wake: true, vibrate: true, swipe: true, name: "", photo: "", buddy: cleanBuddy({ skin: "duck-white", outfit: "scrubs-green", hat: "none", glasses: "none", mask: "none", move: "bob", halo: true })
});

''')
s = cut(s, "  const c = settings.buddy;\n  const isP", "}\nfunction brandHTML", "  (root || document).querySelectorAll(\"[data-buddy]\").forEach(e => { e.innerHTML = petSVG(\"duck-svg\", true); });\n")
s = s.replace("/* Buddy Brand Header", "/* the buddy: this app's own nurse duck, or the dressed-up one of PatoCOPAR */\nconst petSVG = (cls, still, o) => { const b = Object.assign({}, settings.buddy, o || {}); return b.own ? duckSVG(b.v, cls) : PB.dV(cls, !!still, b, null, true); };\n\n/* Buddy Brand Header", 1)
assert "punch" not in s.replace('"punch"', "", 1).lower(), "punch"
put("sol1.js", s)

# --- motion
s = rd("copar.js")
s = swap(s, ("/* PatoStudy copar.js:", "/* copar.js:"), ("are PatoStudy's. */", "are PatoSolving's. */"),
         ('.nx-bdg,.cal-chg-list,', '.nx-bdg,.cal-chg-list,.sv-steps,'), ('const WV_FRAME="', 'const WV_FRAME=".sv-rowsb,'), ('const WV_CARD="', 'const WV_CARD=".sv-ans,.sv-eq,.sv-q,'), ('WV_WRAP="', 'WV_WRAP=".sv-cp,.sv-l,.sv-rec,.sv-key,'))
s = swap(s, ('if(!root&&!steady&&!$("#side").hidden)go($("#side"));', ""))
put("copar.js", s)

# --- themes, buddy, dark mode wave, island
s = rd("std2.js")
s = swap(s, ("/* PatoStudy std2.js: Theme Studio, Pato Buddy and the dark mode wave, from PatoSound snd4.js. */", "/* sol2.js: Theme Studio, Buddy Studio, the dark mode wave and the island. */"),
         ('let clTab = "outfit", clWho = "pet", skTab = "skel";', 'let clTab = "outfit";'),
         ('const dkLbl = cur.id === "punch" ? "Warm Espresso" : "Soft Dark";', 'const dkLbl = "Soft Dark";'),
         ('${t.tribute ? " trib" : ""}', ""), ("${t.tribute ? ' <span class=\"pt88-trib\">Tribute</span>' : \"\"}", ""),
         ("<b>Anemias</b><span>42 of 60</span>", "<b>Drops per minute</b><span>31 gtt/min</span>"), ('<span class="st88-mini-b">Next</span><span class="st88-mini-b pop">Mistakes</span>', '<span class="st88-mini-b">Steps</span><span class="st88-mini-b pop">HOLD</span>'),
         ('["cat", "Cat"], ["punch", "Punch"]]', '["cat", "Cat"]]'), ('const CL_AN = [', 'const CL_AN = [["own", "Nurse"], '), ("<em>PatoStudy</em>", "<em>PatoSolving</em>"))
s = cut(s, '  if (t === "animal" && id === "punch")', "  const c = Object", '  if (t === "animal" && id === "own") return `<span class="st88-ic">${duckSVG(settings.buddy.v, "cts")}</span>`;\n')
s = cut(s, 'const SK_TABS = ', "/* the dark mode water wave", r'''function renderBuddyStudio() {
  bar(`<button type="button" class="iconbtn" id="ab-back" aria-label="Back">${ico(IC.back)}</button><div class="ab-txt"><h1 class="ab-title sm">Buddy Studio</h1></div>`, moonBtn());
  const b = settings.buddy, an = b.own ? "own" : PB.de(b), l = PB.dK[clTab] || PB.dK.outfit;
  $("#view").innerHTML = `<div class="st88-wrap nar usp-88">
    <div class="usp-l">
      <section class="st88-hero"><button type="button" class="st88-stage" id="cl-stage" aria-label="Your buddy">${petSVG("closet-svg")}</button><h2 class="st88-hero-t">Your buddy</h2></section>
      ${b.own ? "" : `<button type="button" class="st88-surprise" id="cl-rand">${ico(IC.mix, 16)}<span>Surprise me</span></button>`}
    </div>
    <div class="usp-r">
      <section class="st88-sec"><div class="st88-row-hd"><b>Animal</b><span>${esc((CL_AN.find(x => x[0] === an) || ["", "Duck"])[1])}</span></div>
        <div class="st88-animals">${CL_AN.map(([id, nm]) => `<button type="button" class="st88-tile${id === an ? " on" : ""}" data-ban="${id}" aria-pressed="${id === an}">${clThumb("animal", id)}<span>${esc(nm)}</span></button>`).join("")}</div>
      </section>
      <section class="st88-sec">${b.own ? `<div class="st88-row-hd"><b>Look</b><span>${DUCKS.length} drawings</span></div><div class="st88-grid4 sv-g3">${DUCKS.map((d, i) => `<button type="button" class="st88-tile${i === b.v ? " on" : ""}" data-dkv="${i}" aria-pressed="${i === b.v}"><span class="st88-ic">${duckSVG(i, "cts")}</span><span>${esc(d[0])}</span></button>`).join("")}</div>`
      : `<div class="st88-row-hd"><b>${esc((CL_TABS.find(x => x[1] === clTab) || ["Outfit"])[0])}</b><span>${l.length} choices</span></div>
        <div class="st88-pills">${CL_TABS.map(([lbl, k]) => `<button type="button" class="st88-pill${k === clTab ? " on" : ""}" data-bct="${k}"><i></i>${esc(lbl)}</button>`).join("")}</div>
        <div class="st88-grid4">${l.map(o => `<button type="button" class="st88-tile${o[0] === b[clTab] ? " on" : ""}" data-bid="${esc(o[0])}" aria-pressed="${o[0] === b[clTab]}">${clThumb(clTab, o[0])}<span>${esc(o[1])}</span></button>`).join("")}</div>`}</section>
    </div>
  </div>`;
}

''')
s = s.replace("made-up student", "practice")
assert "punch" not in s.lower() and "skel" not in s.lower(), re.findall(r".{30}(?:punch|skel).{20}", s, re.I)[:3]
put("sol2.js", s)

# --- the tour engine
s = rd("tour.js")
s = swap(s, ("/* PatoStudy tour.js: plays the guided tour and the tutorials of lessons.js, made like PatoCOPAR's.", "/* tour.js: plays the guided tour and the tutorials of lessons.js, made like PatoCOPAR's."), ("use PRAC (std3.js), the practice space of a made-up student", "use PRAC (sol4.js), a practice space"),
         ('LS_LES = "ps-lessons"', 'LS_LES = "psolv_lessons_v2"'), ('if (tab === "edit") edDrop(); settings.toured = 1; saveSet(); wr("ps-places", places); } /* the last place is saved before the practice space opens */', 'if (tab === "edit") edDrop(); settings.toured = 1; saveSet(); drKeep(); }'),
         ('T = null; PRAC = null;', 'T = null; PRAC = null; drBack();'),
         ("Start studying", "Start solving"), ('aria-label="PatoStudy"><i class="a">Pato</i><i>Study</i>', 'aria-label="PatoSolving"><i class="a">Pato</i><i>Solving</i>'), ("#tabbar,#qbar,#appbar,#fab-add,.nx-fb", "#tabbar,#pad,#appbar,#fab-add"), ('["#tabbar", "#qbar"]', '["#tabbar", "#pad"]'),
         (", f = document.querySelector(\".nx-full\")", ""), ("if (f && !f.contains(e) && !sr.contains(e)) closeFull(); ", ""))
s = s.replace(" closeFull();", "")
s = cut(s, "/* a made-up student, so no page", "const tourStart", r'''/* a phone that was used a little: a few last calculators, so no page of the practice is empty */
function tSeed() {
  const o = { psolv_settings_v1: Object.assign({}, settings, { text: "m", proofMethod: "formula" }), psolv_state_v1: { recentCalcs: ["iv_gravity", "oral_dose", "pedia_sdr", "crit_drip"] }, psolv_pins_v2: PINS0, psolv_log_v1: [] };
  Object.keys(o).forEach(k => { o[k] = JSON.stringify(o[k]); }); return o;
}
''')
s = cut(s, "function tReset() {", "\n", 'function tReset() { C = R = null; hQ = ""; grpF.dose = grpF.iv = ""; pinN = 0; trail = []; loadAll(); applyLook(); go("home", "l"); }')
s = swap(s, ("closeFull()", "0", s.count("closeFull()"))) if "closeFull()" in s else s
put("tour.js", s)

# --- the general styles: study.css without the rules whose classes this app does not have
JS = "\n".join(open(os.path.join(N, f), encoding="utf-8").read() for f in os.listdir(N) if f.endswith(".js") and f != "duck.js") + rd("pb.js")
PAGE = "wrap appbar side view qbar tabbar fab-add island-host toast sheet-root gate-root wel-root pad in-client"
words = set(re.findall(r"[A-Za-z][\w-]*", JS + " " + PAGE))
css = re.sub(r"/\*.*?\*/", "", rd("study.css"), flags=re.S)


def keep(sel):
    return all(x in words for x in re.findall(r"[.#]([A-Za-z][\w-]*)", re.sub(r":not\([^)]*\)", "", sel)))


def split_sel(s):
    out, d, cur = [], 0, ""
    for c in s:
        d += c in "([" ; d -= c in ")]"
        if c == "," and not d:
            out.append(cur); cur = ""
        else:
            cur += c
    return out + [cur]


def purge(css):
    out, i = [], 0
    while i < len(css):
        j = css.find("{", i)
        if j < 0:
            break
        head, d, k = css[i:j].strip(), 1, j + 1
        while d:
            d += {"{": 1, "}": -1}.get(css[k], 0); k += 1
        body = css[j + 1:k - 1]
        if head.startswith(("@media", "@supports")):
            b = purge(body)
            if b: out.append(head + "{" + b + "}")
        elif head.startswith("@"):
            if head.split()[-1] in words or head.split()[-1] in css.replace(head, ""): out.append(head + "{" + body + "}")
        else:
            ks = [x.strip() for x in split_sel(head) if keep(x)]
            if ks: out.append(",".join(ks) + "{" + body.strip() + "}")
        i = k
    return "\n".join(out)


b = "/* base.css: made by mk_base.py from the study.css of PatoStudy (page margins, sheets, rows, small screens). Do not edit: solve.css has this app's own styles. */\n" + purge(css) + "\n"
open(os.path.join(N, "base.css"), "w", encoding="utf-8", newline="\n").write(b)
print("base.css", len(b), "of", len(css))
