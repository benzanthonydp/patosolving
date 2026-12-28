# -*- coding: utf-8 -*-
"""DRAFT 2.0.0 PATOSOLVING.html: the real new app (PARTS 2.0.0) in the shared Draft Studio of PATOWORKSPACE (read only).
python -B -X utf8 GEN_DRAFT_200.py          writes the Studio
python -B -X utf8 GEN_DRAFT_200.py list     prints the pictures for CAPTURE_VERIFY_DRAFT_200.mjs
python -B -X utf8 GEN_DRAFT_200.py app OUT  writes only the app"""
import html, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); N = os.path.join(HERE, "PARTS 2.0.0"); sys.path.insert(0, N)
import mk_app
NAME = "DRAFT 2.0.0 PATOSOLVING"; IMG, OLD = NAME + " IMAGES", "DRAFT 1.0.0 PATOSOLVING IMAGES"
PH, SM, TAB, SIDE = (393, 852, "di", 54, 24, 0, 0), (320, 568, "flat", 20, 0, 0, 0), (1024, 768, "flat", 20, 16, 0, 0), (852, 393, "di", 10, 18, 56, 24)
A, B, C, D, E, F, G = "Home and lists", "Calculators", "When it says HOLD", "Drills and Tools", "Profile, the duck, Welcome back", "Tour and tutorial", "Dark, tablet, sideways, small phone"
# state, screen, dark, title, words, group, picture of 1.0.0 ("" for a new screen, None for no before and after card)
L = [
    ("home2", PH, 0, "Home", "Search in plain words, your groups, the last 4 used and Daily 5.", A, "02_dose_live_formula.png"), ("search", PH, 0, "Search", "Type drops, syrup, kg or gtt.", A, "10_formula_picker_sheet.png"), ("dose", PH, 0, "Dose is a list", "One plain question for each of the 18.", A, "02_dose_live_formula.png"), ("iv", PH, 0, "IV is a list", "17 questions in 4 groups.", A, "03_iv_live_formula.png"), ("pins", PH, 0, "Your groups", "Rename, move, delete, or add your own.", A, ""),
    ("empty", PH, 0, "A new calculator is empty", "The box to fill is lit. Before, it opened with a made-up order.", B, "02_dose_live_formula.png"), ("typing", PH, 0, "While you type", "", B, None), ("units", PH, 0, "Change a unit", "", B, None), ("tablets", PH, 0, "Tablets", "Answer on top, keypad always in reach.", B, "02_dose_live_formula.png"), ("drops", PH, 0, "Drops per minute", "The formula stays, the page is calmer.", B, "03_iv_live_formula.png"), ("steps", PH, 0, "Steps", "One way at a time. Sources in words, not M-001.", B, "04_steps_proof_sheet.png"), ("drip", PH, 0, "ICU drip", "", B, None), ("apgar", PH, 0, "Apgar", "Choose, no typing.", B, ""), ("scores", PH, 0, "Coma scale", "", B, None), ("due", PH, 0, "Due date", "", B, None), ("date", PH, 0, "Pick a date", "The app's own calendar.", B, ""), ("blood", PH, 0, "Blood transfusion", "", B, None),
    ("dka", PH, 0, "Insulin in DKA", "The number is gone. It says what to stop, why, and what to do.", C, "05_high_alert_hold_dka.png"), ("er", PH, 0, "ER tablet", "No half tablet shown anymore.", C, "06_er_split_hold_v04.png"), ("child", PH, 0, "Too much for a child", "", C, ""), ("stepshold", PH, 0, "Steps of a HOLD", "The only place with the number, marked Do not give.", C, ""), ("dkaok", PH, 0, "DKA, potassium is safe", "", C, None),
    ("drills", PH, 0, "Drills", "Today's five on top, then three clear choices.", D, "14_drills_hub.png"), ("question", PH, 0, "A question", "", D, "15_drill_keypad_active.png"), ("wrong", PH, 0, "A wrong answer", "Says at once if it is concept, units or rounding.", D, ""), ("trap", PH, 0, "Find the mistake", "Same traps, larger words.", D, "16_drills_trap_diagnosis.png"), ("exam", PH, 0, "Exam", "Answers show at the end.", D, "17_drills_timed_exam.png"), ("result", PH, 0, "Result", "Your mistakes, try them again, and what to practice next.", D, ""),
    ("tools", PH, 0, "Tools", "Each one says when to use it.", D, "08_plus_tools_sheet.png"), ("math", PH, 0, "Basic math", "", D, "09_basic_math_tool.png"), ("conv", PH, 0, "Converter", "All units at once, with the exact math.", D, "11_tool_converter.png"), ("taps", PH, 0, "Drop counter", "Says faster or slower.", D, "12_tool_drip_tapper.png"), ("ref", PH, 0, "Reference", "Plain rows, no table to scroll.", D, "13_tool_reference.png"),
    ("profile", PH, 0, "Profile", "", E, "18_profile_copar_1to1.png"), ("more", PH, 0, "More settings", "", E, None), ("edit", PH, 0, "Edit details", "", E, None), ("log", PH, 0, "My log", "", E, None), ("faq", PH, 0, "Questions", "", E, None), ("refs", PH, 0, "Sources", "All 170, with search.", E, None), ("patch", PH, 0, "Patch notes", "", E, None), ("theme", PH, 0, "Theme Studio", "The same 16 themes.", E, "20_theme_studio.png"),
    ("duck1", PH, 0, "Duck 1: Front", "Looks at you, calculator in the wings.", E, "19_buddy_studio.png"), ("duck2", PH, 0, "Duck 2: Side", "Walks, calculator in front.", E, "19_buddy_studio.png"), ("duck3", PH, 0, "Duck 3: Big head", "Rounder, easy to see when small.", E, "19_buddy_studio.png"),
    ("welcome", PH, 0, "Welcome back", "No more Hi, Benz for every student.", E, "01_welcome_orange_logo.png"), ("welcome2", PH, 0, "Fill the boxes", "", E, None), ("welcome3", PH, 0, "HOLD", "", E, None), ("welcome4", PH, 0, "Double-check", "", E, None), ("welcome5", PH, 0, "Five questions", "", E, None),
    ("tour", PH, 0, "The tour begins", "Real taps in the real app. Before, it was 5 boxes of text.", F, ""), ("tourgo", PH, 0, "A step of the tour", "", F, None), ("howto", PH, 0, "How to and Tour", "", F, None), ("lesson", PH, 0, "Page of a tutorial", "", F, None), ("tut", PH, 0, "The tutorial begins", "Solve a tablet dose. The other 9 come after your OK.", F, ""), ("tutgo", PH, 0, "A step of the tutorial", "", F, None), ("dots", PH, 0, "Three dots", "Voice Soon, Words, Close.", F, ""),
    ("home2", PH, 1, "Home, dark", "", G, None), ("tablets", PH, 1, "Tablets, dark", "", G, None), ("dka", PH, 1, "HOLD, dark", "", G, None), ("wrong", PH, 1, "A wrong answer, dark", "", G, None), ("welcome", PH, 1, "Welcome back, dark", "", G, None),
    ("home2", TAB, 0, "Home, tablet", "", G, None), ("drops", TAB, 0, "Calculator, tablet 32 / 68", "", G, None), ("dka", TAB, 1, "HOLD, tablet, dark", "", G, None), ("result", TAB, 0, "Result, tablet", "", G, None),
    ("home2", SIDE, 0, "Home, sideways", "", G, None), ("drops", SIDE, 0, "Calculator, sideways", "", G, None), ("dka", SIDE, 0, "HOLD, sideways", "", G, None), ("question", SIDE, 1, "A question, sideways, dark", "", G, None),
    ("home2", SM, 0, "Home, small phone", "", G, None), ("tablets", SM, 0, "Tablets, small phone", "", G, None), ("dka", SM, 0, "HOLD, small phone", "", G, None),
]
DEV = {SM: "small", TAB: "tablet", SIDE: "side"}
SHOTS = [(f"{i:02d}_{x[0]}{'_' + DEV[x[1]] if x[1] in DEV else ''}{'_dark' if x[2] else ''}.png", *x) for i, x in enumerate(L, 1)]
SHIM = """<script>(function(){function M(){var m=new Map();return {getItem:function(k){k=String(k);return m.has(k)?m.get(k):null},setItem:function(k,v){m.set(String(k),String(v))},removeItem:function(k){m.delete(String(k))},clear:function(){m.clear()},key:function(i){return Array.from(m.keys())[i]||null},get length(){return m.size}}}
["localStorage","sessionStorage"].forEach(function(n){Object.defineProperty(window,n,{value:M(),configurable:true})});window.fetch=function(){return Promise.reject(new Error("offline draft"))}})()</script>"""


def app():
    subprocess.run([sys.executable, "-B", "-X", "utf8", os.path.join(N, "mk_base.py")], check=True, stdout=subprocess.DEVNULL)
    s = mk_app.page(True); a = "<title>PatoSolving</title>"; assert s.count(a) == 1
    return s.replace(a, a + SHIM)


def table(title, intro, head, rows):
    e = lambda c: html.escape(str(c), quote=False)
    return f'<div class="audit-sec"><h2>{e(title)}</h2><p>{e(intro)}</p><table class="audit-tbl"><thead><tr>' + "".join(f"<th>{e(h)}</th>" for h in head) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{e(c)}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table></div>"


def words():
    js = """const fs=require("fs"),vm=require("vm"),W={console,localStorage:{getItem:()=>null,setItem(){}}};W.window=W.globalThis=W;vm.createContext(W);for(const f of process.argv.slice(1))vm.runInContext(fs.readFileSync(f,"utf8")+(f.endsWith("sol3.js")?";this.X={GROUPS,F,HOLDS,TYPED,NOTES_}":""),W);const X=W.X;console.log(JSON.stringify({l:["dose","iv"].flatMap(t=>X.GROUPS[t].flatMap(g=>g[2].map(i=>[t==="iv"?"IV":"Dose",g[1],X.F[i].q,X.F[i].t,X.F[i].n]))),h:Object.values(X.HOLDS),t:Object.values(X.TYPED),n:Object.values(X.NOTES_)}))"""
    r = subprocess.run(["node", "-e", js] + [os.path.join(mk_app.P, f) for f in mk_app.MATH[:3]] + [os.path.join(N, "sol3.js")], capture_output=True, encoding="utf-8", check=True)
    return json.loads(r.stdout)


def tabs():
    w = words(); assert len(w["l"]) == 35 and len(w["h"]) == 15, (len(w["l"]), len(w["h"]))
    find = table("Please check first", "Three things only you, or a nurse, can decide.", ["What", "Where"], [
        ("Which duck?", "Press Duck 1, Duck 2 or Duck 3 above the phone. It then stays the same on every screen. It also becomes the app icon."),
        ("The 15 HOLD texts", "Below. A nurse or Clinical Instructor should read them before we publish."),
        ("The 35 names", "Below. Tell me every name that you would say in another way."),
    ]) + table("What was wrong in 1.0.0", "Found by using the live app.", ["Found", "In this draft"], [
        ("It opened inside a calculator", "It opens on Home."), ("Two rows of buttons hid 35 formulas", "Dose and IV are lists. One plain question for each formula."),
        ("A calculator opened with a made-up order and its answer", "It starts empty. Try an example is one tap."), ("A HOLD still showed the blocked number, sometimes in the title", "The number is gone from the page, from Copy, from the log, from the island and from the screen reader. It is only in Steps, marked Do not give."),
        ("A HOLD pushed the keypad behind the bar", "A calculator has its own page without the bar. The keypad stays in reach."), ("Words for experts, and codes like M-001", "Plain words. Sources are written out."), ("A button said MgSO4, which the Reference says never to write", "It says magnesium sulfate."),
        ("The tour was 5 text boxes, no tutorials", "The PatoCOPAR tour with real taps, and tutorials."), ("Every new student was greeted as Benz", "It uses the student's own nickname, or no name."), ("The PatoCOPAR font was missing", "It is inside the app and works offline."),
        ("Find the Error said 10 traps, but there are 11", "The number is gone."), ("The converter used normal computer numbers", "It uses the same exact math as the calculators."), ("Empty boxes were filled in silently", "It says what is missing. What it fills in for you, you can see, such as Per 1."),
    ]) + table("The 35 calculators", "Nothing was removed: 18 in Dose, 17 in IV.", ["Question on the list", "Name on the page", "Full name", "Where"], [(q, t, n, f"{tab}, {g}") for tab, g, q, t, n in w["l"]]) + table("Every HOLD", "The card shows these words in place of the answer.", ["Title", "Why", "What to do"], w["h"]) + table("When something is typed wrong", "", ["Words"], [(x,) for x in w["t"]]) + table("Quiet notes under an answer", "These do not stop the answer.", ["Words"], [(x,) for x in w["n"]]) + table("Good to know", "", ["Topic", "Detail"], [
        ("The math", "The four math files are not changed by one letter. The old check still gives 263 of 263. All 77 examples give the same result on the new pages as in the math itself."),
        ("Titles of drill questions and Steps", "They come from the math files, so some are still expert words, such as Pediatric Microdrip. I did not change them, because you said the clinical part stays. Tell me if you want plain words there too."),
        ("Odd words in the math files", "The oxytocin alert says resting tone < 60 sec. That reads wrong. I report it and did not change it. The new page shows my own words for it."),
        ("Only in this draft", "One tutorial of 10. The other 9, the texts for Chris and the new app icon come after your OK."), ("Not checked", "A real phone, a real iPhone, and a nurse's reading of the words."),
    ])
    plan = table("After you approve", "Nothing in the app itself is changed until then. 1.0.0 is still live.", ["Step", "Detail"], [
        ("1. Build", "This draft becomes the app, on this laptop only. Nickname, theme, drill scores and log of 1.0.0 stay."), ("2. The duck and the icon", "The one you pick."), ("3. The other 9 tutorials", "Steps and HOLD, liquids and injections, drops, pumps and ICU, children, scores and OB, drills, tools and groups. Plus one text file each for Chris."),
        ("4. Full test", "Every screen size, light and dark, 3 text sizes, Chrome's and Safari's engine, the update from 1.0.0, and offline."), ("5. Android", "Google Play Protect scans the signed app on my test phone first. If it is blocked, nothing goes live."), ("6. Your OK", "I sign and publish only when you say so."),
    ])
    return find, plan


def main():
    sys.path.insert(1, os.path.join(HERE, "..", "..", "..", "..", "PATOWORKSPACE", "AI_MEMORY", "TOOLS"))
    import draft_before_after as BA
    import gen_draft_51_admin as GA
    find, plan = tabs(); meta = "The real new 2.0.0 app, offline"
    imgs = [(f, t, x, g, d in (TAB, SIDE)) for f, _s, d, _k, t, x, g, _b in SHOTS]
    s = GA.build_studio_html(title="DRAFT 2.0.0 - PatoSolving", badge="PatoSolving 2.0.0, waiting for Benz", subtitle=meta, img_rel=IMG, img_list=imgs, quick_btns=[(st, t) for st, d, k, t, *_ in L if d == PH and not k], findings_html=find, plan_html=plan, embedded_app_html=app(), default_state="home2")
    s = s.replace("Real compiled PatoAdmin 5.0 + 5.1 preview overlays", meta).replace("Test Island + Toast", "Test Island")
    s = s.replace("</style>", ".ctrl-row{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin}.ctrl-row>*{flex:none}.audit-sec{overflow-x:auto}.audit-tbl{min-width:640px}.audit-tbl td:first-child{width:32%;font-weight:600}</style>", 1)
    assert "\u2014" not in s.split('<script type="text/plain" id="real-app-b64">')[0]
    out = os.path.join(HERE, NAME + ".html"); open(out, "w", encoding="utf-8", newline="\n").write(s)
    BA.add(out, [(st, t, x or "New look.", f"{OLD}/{b}" if b else "", f"{IMG}/{f}") for f, st, _d, _k, t, x, _g, b in SHOTS if b is not None])
    miss = [p for f, *_, b in SHOTS for p in [f"{IMG}/{f}"] + ([f"{OLD}/{b}"] if b else []) if not os.path.exists(os.path.join(HERE, p))]; assert not miss, miss[:5]
    print("wrote", os.path.getsize(out), len(imgs), "pictures")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["list"]: print(json.dumps([[f, s, *d, k] for f, s, d, k, *_ in SHOTS]))
    elif a[:1] == ["app"]: open(a[1], "w", encoding="utf-8", newline="\n").write(app())
    else: main()
