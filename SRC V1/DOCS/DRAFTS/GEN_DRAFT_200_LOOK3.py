# -*- coding: utf-8 -*-
"""DRAFT 2.0.0 LOOK 3 PATOSOLVING.html: the newest look beside look 2 (commit 7395fac), made with the generator of look 2.
python -B -X utf8 GEN_DRAFT_200_LOOK3.py          writes the Studio     (list, before: the pictures for CAPTURE_VERIFY_DRAFT_200.mjs)"""
import os, sys
import GEN_DRAFT_200_LOOK2 as K
from GEN_DRAFT_200 import HERE, PH, SM, TAB, SIDE, DEV, table
UP, LAP, BIG = (768, 1024, "flat", 24, 20, 0, 0), (1280, 720, "flat", 0, 0, 0, 0), (1920, 1080, "flat", 0, 0, 0, 0)
DEV.update({UP: "upright", LAP: "laptop", BIG: "big"})
K.NAME = "DRAFT 2.0.0 LOOK 3 PATOSOLVING"; K.IMG = K.NAME + " IMAGES"
A, B, C, D, E = "What you asked", "Tablet, laptop, sideways", "Every other screen", "Dark", "Smallest phone"
K.L = [
    ("empty", PH, 0, "Calculator", "The formula has its own block on top. Try an example is only a small line now. Next is in the third color.", A, "empty"),
    ("typing", PH, 0, "While you type", "Your numbers go into the formula. No green line on the side.", A, "typing"),
    ("tablets", PH, 0, "The answer", "Formula first, then the answer.", A, "tablets"),
    ("er", PH, 0, "HOLD, closed", "One small line. It still says what not to do, and there is no number.", A, "er"),
    ("eropen", PH, 0, "HOLD, opened", "One tap shows why, and what to do.", A, "er"),
    ("home2", PH, 0, "Home", "PatoCOPAR's calendar with today's five in it. Search is beside Filter.", A, "home2"),
    ("homecal", PH, 0, "Home, the month", "The Calendar button slides this up. A ring is a day you practiced.", A, ""),
    ("refsf", PH, 0, "Sources", "Search, and a Filter with four groups.", A, "refs"),
    ("conv", PH, 0, "Converter", "A new Amount block, with the unit as a button. No green line.", A, "conv"),
    ("taps", PH, 0, "Drop counter", "The circle is at the bottom, near your thumb.", A, "taps"),
    ("dose", PH, 0, "Dose Computation", "Computation is in the title.", A, "dose"), ("iv", PH, 0, "IV Computation", "", A, "iv"), ("checks", PH, 0, "Patient Computation", "", A, "checks"),
    ("typing", TAB, 0, "Split, tablet", "The keypad slides up under the calculator, on its own ground. No loose third column.", B, "typing"),
    ("tablets", TAB, 0, "Split, the answer", "The keypad goes away.", B, "tablets"), ("home2", TAB, 0, "Home, tablet", "", B, "home2"),
    ("typing", LAP, 0, "Split, laptop", "", B, "typing"), ("typing", BIG, 0, "Big screen", "The bar stays with the page.", B, "typing"), ("typing", UP, 0, "Tablet upright", "Rows and keypad have the same width.", B, "typing"),
    ("typing", SIDE, 0, "Phone sideways", "A low screen has no room under it, so the keypad is beside it, on its own ground.", B, "typing"),
    ("taps", SIDE, 0, "Drop counter, sideways", "The circle is under your right thumb.", B, "taps"), ("home2", SIDE, 0, "Home, sideways", "", B, "home2"),
    ("drip", PH, 0, "ICU drip rate", "", C, None), ("apgar", PH, 0, "Apgar", "A score shows the points it adds.", C, None), ("dka", PH, 0, "HOLD, insulin in DKA", "", C, None), ("steps", PH, 0, "Steps", "", C, None), ("units", PH, 0, "Change a unit", "", C, None), ("filter", PH, 0, "Filter", "", C, None), ("search", PH, 0, "Search", "", C, None),
    ("drills", PH, 0, "Drills", "", C, None), ("question", PH, 0, "A question", "", C, None), ("result", PH, 0, "Result", "", C, None), ("tools", PH, 0, "Tools", "", C, None), ("math", PH, 0, "Basic math", "", C, None), ("profile", PH, 0, "Profile", "", C, None), ("welcome", PH, 0, "Welcome back", "", C, None),
    ("home2", PH, 1, "Home, dark", "", D, None), ("typing", PH, 1, "Calculator, dark", "", D, None), ("er", PH, 1, "HOLD, dark", "", D, None), ("typing", TAB, 1, "Split, dark", "", D, None),
    ("home2", SM, 0, "Home, smallest phone", "", E, None), ("typing", SM, 0, "Calculator, smallest phone", "", E, None), ("er", SM, 0, "HOLD, smallest phone", "", E, None),
]
K.SHOTS = [(f"{i:02d}_{x[0]}{'_' + DEV[x[1]] if x[1] in DEV else ''}{'_dark' if x[2] else ''}.png", *x) for i, x in enumerate(K.L, 1)]


def tabs():
    return table("What you said", "Each point, and what the draft does.", ["You said", "In this draft"], [
        ("The formula must have its own block on top", "It is the first and biggest thing on every calculator, and your numbers go into it."), ("Remove the green design on the side", "Gone everywhere. The row you are on has a soft tint."), ("Next in the third color", "Done, the same as =."),
        ("A filter for the Sources page", "All, and four groups."), ("The split mode does not look good", "The keypad was a loose third column. Now it slides up under the calculator on its own ground. In a low window and on a phone sideways it is beside the calculator, also on its own ground."),
        ("Make the warning smaller and hidden at first", "One line that opens when you tap it. The line still says what not to do, so nobody misses it."), ("The calendar from PatoCOPAR on Home, search beside Filter", "Done. A dot is a day you finished your five questions."),
        ("A better Amount block", "A big number and the unit as a button."), ("The drop counter is hard to click", "The circle is at the bottom."), ("The title must contain Computation", "Dose Computation, IV Computation, Patient Computation. On a calculator it is the small line above the name, because Tablets or capsules to give Computation is too long for a phone."),
    ]) + table("What the size critique found", "An agent looked at 220 pictures in 18 sizes, 280 to 2560 wide.", ["Found", "In this draft"], [
        ("Three columns on tablets and laptops, keypad with no ground", "Two columns."), ("A tablet held upright had wide rows and a small keypad", "The same width, in the middle."), ("On a big screen the bar was far from the page", "It stays beside the page."), ("A HOLD filled a whole phone held sideways", "One line."),
        ("Small phones cut some words", "They go to a second line."), ("The Check word did not fit its key sideways", "It fits."),
    ]) + table("What to know", "", ["What", "Detail"], [
        ("The math", "Not changed by one letter. 263 of 263 checks pass, and all 77 examples typed by touch give the right answer on phone, tablet, sideways and the smallest phone."), ("Not checked", "A real phone, a real iPhone, and a nurse's reading of the 35 titles and the 15 HOLD texts."),
    ]), table("After you approve", "1.0.0 stays live until you say publish.", ["Step", "Detail"], [
        ("1. Keep it", "This look becomes 2.0.0, on this laptop only."), ("2. App icon", "Made from the duck, for Android and the web app."), ("3. Full test", "All sizes, light and dark, Chrome's and Safari's engine, and the update from 1.0.0."), ("4. Ask again", "Signing and publishing only after a second OK from you."),
    ])


K.tabs = tabs
if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["list"]: print(K.json.dumps([[f, s, *d, k] for f, s, d, k, *_ in K.SHOTS]))
    elif a[:1] == ["before"]: print(K.json.dumps([["BEFORE/" + f, b, *d, k] for f, _s, d, k, _t, _x, _g, b in K.SHOTS if b]))
    else:
        K.main(); f = os.path.join(HERE, K.NAME + ".html"); s = open(f, encoding="utf-8").read(); s = s.replace("DRAFT 2.0.0 LOOK 2 - PatoSolving", "DRAFT 2.0.0 LOOK 3 - PatoSolving"); open(f, "w", encoding="utf-8", newline="\n").write(s)
