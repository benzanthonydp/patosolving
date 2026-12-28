# -*- coding: utf-8 -*-
"""DRAFT 2.0.0 LOOK 2 PATOSOLVING.html: branch v200-look2 (new look) beside branch v200 (the look before), in the shared Draft Studio.
python -B -X utf8 GEN_DRAFT_200_LOOK2.py          writes the Studio
python -B -X utf8 GEN_DRAFT_200_LOOK2.py list     prints the pictures for CAPTURE_VERIFY_DRAFT_200.mjs"""
import json, os, subprocess, sys, tempfile
import GEN_DRAFT_200 as G
from GEN_DRAFT_200 import HERE, PH, SM, TAB, SIDE, DEV, table
NAME = "DRAFT 2.0.0 LOOK 2 PATOSOLVING"; IMG = NAME + " IMAGES"; P = os.path.join(HERE, "..", "..", "PARTS")
A, B, C, D, E, F = "Home and lists", "Calculator", "Sheets that slide up", "HOLD", "Drills, Tools, the duck", "Dark, tablet, sideways, small phone"
# state, screen, dark, title, words, group, state of the look before ("" for a new screen, None for no before and after card)
L = [
    ("home2", PH, 0, "Home", "Today's five on top, then three big places, then what you used last.", A, "home2"), ("dose", PH, 0, "Dose", "Only medicines now: 10, not 18. Every title says what it solves.", A, "dose"),
    ("iv", PH, 0, "IV", "Only IV: 15. The names of the old titles still work in Search.", A, "iv"), ("checks", PH, 0, "Patient checks", "The 10 that are not a medicine or an IV. Nothing was deleted.", A, ""), ("filter", PH, 0, "Filter", "The only gooey menu left.", A, None), ("search", PH, 0, "Search", "", A, None),
    ("empty", PH, 0, "Calculator, empty", "One row for each number. The formula is in words.", B, "empty"), ("typing", PH, 0, "Calculator, while you type", "The formula fills in as you type. The keypad slides up, and = is in the third color.", B, "typing"), ("tablets", PH, 0, "The answer", "The answer is on top and tinted. The keypad slides away.", B, "tablets"),
    ("drip", PH, 0, "ICU drip rate", "What changes the boxes is on top.", B, "drip"), ("drops", PH, 0, "IV drops per minute", "", B, None), ("apgar", PH, 0, "Apgar", "", B, "apgar"), ("steps", PH, 0, "Steps", "", B, None),
    ("units", PH, 0, "Change a unit", "Slides up. Before, it was a gooey menu.", C, "units"), ("form", PH, 0, "Pick the form", "", C, ""), ("others", PH, 0, "Go to another calculator", "", C, ""), ("pinto", PH, 0, "Put it in a group", "", C, ""), ("dots", PH, 0, "The three dots of a tutorial", "", C, None),
    ("dka", PH, 0, "HOLD, insulin in DKA", "Red in every theme.", D, "dka"), ("er", PH, 0, "HOLD, ER tablet", "", D, "er"), ("stepshold", PH, 0, "Steps at a HOLD", "", D, None),
    ("drills", PH, 0, "Drills", "The same card as on Home.", E, "drills"), ("question", PH, 0, "A question", "", E, "question"), ("wrong", PH, 0, "A wrong answer", "", E, None), ("result", PH, 0, "Result", "", E, None), ("tools", PH, 0, "Tools", "Patient checks come first.", E, "tools"), ("conv", PH, 0, "Converter", "", E, "conv"), ("math", PH, 0, "Basic math", "", E, None),
    ("buddy", PH, 0, "Buddy Studio", "The old duck in a white doctor's coat, with a calculator.", E, "buddy"), ("theme", PH, 0, "Theme Studio", "", E, None), ("profile", PH, 0, "Profile", "", E, None), ("welcome", PH, 0, "Welcome back", "", E, "welcome"), ("howto", PH, 0, "How to and Tour", "", E, None),
    ("home2", PH, 1, "Home, dark", "", F, None), ("typing", PH, 1, "Calculator, dark", "", F, None), ("dka", PH, 1, "HOLD, dark", "", F, None), ("home2", TAB, 0, "Home, tablet", "", F, None), ("drops", TAB, 0, "Calculator, tablet", "", F, None), ("home2", SIDE, 0, "Home, sideways", "", F, None), ("typing", SIDE, 0, "Calculator, sideways", "", F, None),
    ("home2", SM, 0, "Home, small phone", "", F, None), ("typing", SM, 0, "Calculator, small phone", "", F, None), ("dka", SM, 0, "HOLD, small phone", "", F, None),
]
SHOTS = [(f"{i:02d}_{x[0]}{'_' + DEV[x[1]] if x[1] in DEV else ''}{'_dark' if x[2] else ''}.png", *x) for i, x in enumerate(L, 1)]


def names():
    js = 'const fs=require("fs"),vm=require("vm"),W={console,localStorage:{getItem:()=>null,setItem(){}}};W.window=W.globalThis=W;vm.createContext(W);for(const f of process.argv.slice(1))vm.runInContext(fs.readFileSync(f,"utf8")+(f.endsWith("sol3.js")?";this.X={GROUPS,F}":""),W);const X=W.X;console.log(JSON.stringify(["dose","iv","check"].flatMap(t=>X.GROUPS[t].flatMap(g=>g[2].map(i=>[i,{dose:"Dose",iv:"IV",check:"Patient checks"}[t],g[1],X.F[i].t,X.F[i].n])))))'
    with tempfile.TemporaryDirectory() as d:
        old = os.path.join(d, "sol3.js"); open(old, "w", encoding="utf-8").write(subprocess.run(["git", "show", "v200:./../../PARTS/sol3.js"], cwd=HERE, capture_output=True, encoding="utf-8", check=True).stdout)
        run = lambda s3, q: json.loads(subprocess.run(["node", "-e", js.replace('["dose","iv","check"]', q)] + [os.path.join(P, f) for f in ("math_core.js", "math_safety.js", "math_formulas.js")] + [s3], capture_output=True, encoding="utf-8", check=True).stdout)
        new, was = run(os.path.join(P, "sol3.js"), '["dose","iv","check"]'), {r[0]: r[3] for r in run(old, '["dose","iv"]')}
    assert len(new) == len(was) == 35
    return [(t, was[i], n, f"{tab}, {g}") for i, tab, g, t, n in new]


def tabs():
    find = table("What you said", "Each point, and what the draft does.", ["You said", "In this draft"], [
        ("Use sliding up, gooey only as a filter", "Every choice, unit, group and the tutorial's three dots slide up. The Filter button is the only gooey menu."),
        ("Why is the logo not the old duck?", "It is the old PatoCOPAR duck again, now in a white doctor's coat with a calculator. In Buddy Studio you can also pick him from the front or the side, and take the coat off."),
        ("The choices are confusing, titles must say what it is", "All 35 titles are new. The list is below."), ("I thought only meds and IV", "Dose has only medicines, IV has only IV. The 10 others (Apgar, due date, scores, labs) moved to Patient checks. They came from 1.0.0. Nothing was deleted."),
        ("Not a fan of the calculator design", "One row for each number, the formula in words, round white keys, a tall = key. The keypad slides up when it is needed."),
        ("More of the third color, but not too much", "On +, the = key, the bar of today's five and its red dot, the typing line, and the main button in the tutorials. HOLD is red in every theme, so it never looks like a normal color."),
        ("Home does not feel like a home page", "Date and today's five, search, three big places, then what you used last."), ("An agent critiques every page", "Done. Its main points are in the next table."),
    ]) + table("What the critique found", "The points that changed the design.", ["Found", "In this draft"], [
        ("Boxes side by side were hard to read", "One row for each number."), ("A choice that changes the boxes came after them", "It comes first."), ("The keypad always took half of the screen", "It slides away after the answer."),
        ("Tapping = after only picking choices felt empty", "When everything is picked, the answer comes by itself. A typed number still waits for =."), ("HOLD had the color of the theme", "Always red."), ("Drills and Home showed today's five in two ways", "The same card."),
        ("Find the mistake gave the answer away in its title, and a code like V04 was seen", "It asks Which step is wrong? The name of the mistake comes after the answer. The codes are gone."),
    ]) + table("The 35 titles", "Tell me every one you would say in another way.", ["New title", "Before", "Small text", "Where"], names()) + table("What to know", "", ["What", "Detail"], [
        ("The math", "Not changed by one letter. 263 of 263 checks pass, and all 77 examples typed by touch give the same result."), ("Not checked", "A real phone, a real iPhone, and a nurse's reading of the titles and the 15 HOLD texts."),
    ])
    plan = table("After you approve", "1.0.0 stays live until you say publish.", ["Step", "Detail"], [
        ("1. Keep it", "This look becomes 2.0.0, on this laptop only."), ("2. App icon", "Made from this duck, for Android and the web app."), ("3. Full test", "Every screen size, light and dark, 3 text sizes, Chrome's and Safari's engine, and the update from 1.0.0."), ("4. Ask again", "Signing and publishing only after a second OK from you."),
    ])
    return find, plan


def app():
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "app.html"); subprocess.run([sys.executable, "-B", "-X", "utf8", os.path.join(P, "build.py"), "--test", f], check=True, stdout=subprocess.DEVNULL); s = open(f, encoding="utf-8").read()
    a = "<title>PatoSolving</title>"; assert s.count(a) == 1
    return s.replace(a, a + G.SHIM)


def main():
    sys.path.insert(1, os.path.join(HERE, "..", "..", "..", "..", "PATOWORKSPACE", "AI_MEMORY", "TOOLS"))
    import draft_before_after as BA
    import gen_draft_51_admin as GA
    find, plan = tabs(); meta = "The real new look, offline"
    s = GA.build_studio_html(title="DRAFT 2.0.0 LOOK 2 - PatoSolving", badge="PatoSolving 2.0.0 new look, waiting for Benz", subtitle=meta, img_rel=IMG, img_list=[(f, t, x, g, d in (TAB, SIDE)) for f, _s, d, _k, t, x, g, _b in SHOTS], quick_btns=[(st, t) for st, d, k, t, *_ in L if d == PH and not k], findings_html=find, plan_html=plan, embedded_app_html=app(), default_state="home2")
    s = s.replace("Real compiled PatoAdmin 5.0 + 5.1 preview overlays", meta).replace("Test Island + Toast", "Test Island")
    s = s.replace("</style>", ".ctrl-row{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin}.ctrl-row>*{flex:none}.audit-sec{overflow-x:auto}.audit-tbl{min-width:640px}.audit-tbl td:first-child{width:32%;font-weight:600}</style>", 1)
    assert "\u2014" not in s.split('<script type="text/plain" id="real-app-b64">')[0]
    out = os.path.join(HERE, NAME + ".html"); open(out, "w", encoding="utf-8", newline="\n").write(s)
    BA.add(out, [(st, t, x or "New look.", f"{IMG}/BEFORE/{f}" if b else "", f"{IMG}/{f}") for f, st, _d, _k, t, x, _g, b in SHOTS if b is not None])
    miss = [p for f, *_, b in SHOTS for p in [f"{IMG}/{f}"] + ([f"{IMG}/BEFORE/{f}"] if b else []) if not os.path.exists(os.path.join(HERE, p))]; assert not miss, miss[:5]
    print("wrote", os.path.getsize(out), len(SHOTS), "pictures")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["list"]: print(json.dumps([[f, s, *d, k] for f, s, d, k, *_ in SHOTS]))
    elif a[:1] == ["before"]: print(json.dumps([["BEFORE/" + f, b, *d, k] for f, _s, d, k, _t, _x, _g, b in SHOTS if b]))
    else: main()
