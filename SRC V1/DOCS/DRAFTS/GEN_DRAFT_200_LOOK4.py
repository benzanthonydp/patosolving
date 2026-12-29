# -*- coding: utf-8 -*-
"""DRAFT 2.0.0 LOOK 4 PATOSOLVING.html: the newest look beside look 3 (commit f173a97), made with the generator of look 2.
python -B -X utf8 GEN_DRAFT_200_LOOK4.py          writes the Studio     (list, before: the pictures for CAPTURE_VERIFY_DRAFT_200.mjs)"""
import os, sys
import GEN_DRAFT_200_LOOK2 as K
from GEN_DRAFT_200 import HERE, PH, SM, TAB, SIDE, DEV, table
UP, LAP, BIG = (768, 1024, "flat", 24, 20, 0, 0), (1280, 720, "flat", 0, 0, 0, 0), (1920, 1080, "flat", 0, 0, 0, 0)
DEV.update({UP: "upright", LAP: "laptop", BIG: "big"})
K.NAME = "DRAFT 2.0.0 LOOK 4 PATOSOLVING"; K.IMG = K.NAME + " IMAGES"
A, B, C, D, E = "What you asked", "Tablet, laptop, sideways", "Every other screen", "Dark", "Smallest phone"
K.L = [
    ("home2", PH, 0, "Home", "The same order as PatoCOPAR: today's five, then the calendar in its own block, then the list. The Dose, IV and Checks blocks are gone.", A, "home2"),
    ("empty", PH, 0, "Calculator", "Name on top, a round field, and the unit in its own button, like the Interview. The formula block is soft white.", A, "empty"),
    ("typing", PH, 0, "Keypad", "Delete, C and Next look like PatoCOPAR's Next button, on the same soft white panel.", A, "typing"),
    ("tablets", PH, 0, "The answer", "", A, "tablets"),
    ("taps", PH, 0, "Drop counter", "The page is filled: a big number, a line that shows slow or fast, the order, and a bigger circle.", A, "taps"),
    ("drip", PH, 0, "ICU drip rate", "Two short choices stand side by side.", A, "drip"), ("apgar", PH, 0, "Apgar", "Each sign is a field too.", A, "apgar"),
    ("conv", PH, 0, "Converter", "The same field and unit button.", A, "conv"), ("question", PH, 0, "A question", "The same keys here.", A, "question"),
    ("home2", TAB, 0, "Home, tablet", "", B, "home2"), ("typing", TAB, 0, "Calculator, tablet", "Three fields in one row, so the keypad covers nothing you need.", B, "typing"), ("taps", TAB, 0, "Drop counter, tablet", "", B, "taps"),
    ("typing", LAP, 0, "Laptop", "", B, "typing"), ("typing", BIG, 0, "Big screen", "", B, "typing"), ("typing", UP, 0, "Tablet upright", "", B, "typing"), ("home2", UP, 0, "Home, tablet upright", "", B, "home2"),
    ("home2", SIDE, 0, "Home, sideways", "", B, "home2"), ("typing", SIDE, 0, "Phone sideways", "", B, "typing"), ("taps", SIDE, 0, "Drop counter, sideways", "", B, "taps"),
    ("dose", PH, 0, "Dose Computation", "", C, None), ("iv", PH, 0, "IV Computation", "", C, None), ("checks", PH, 0, "Patient Computation", "", C, None), ("er", PH, 0, "HOLD, closed", "", C, None), ("eropen", PH, 0, "HOLD, opened", "", C, None), ("dka", PH, 0, "HOLD, insulin in DKA", "", C, None),
    ("steps", PH, 0, "Steps", "", C, None), ("units", PH, 0, "Change a unit", "", C, None), ("homecal", PH, 0, "Home, the month", "", C, None), ("filter", PH, 0, "Filter", "", C, None), ("search", PH, 0, "Search", "", C, None), ("tools", PH, 0, "Tools", "Patient checks are the first row.", C, None),
    ("drills", PH, 0, "Drills", "", C, None), ("result", PH, 0, "Result", "", C, None), ("math", PH, 0, "Basic math", "", C, None), ("refsf", PH, 0, "Sources", "", C, None), ("profile", PH, 0, "Profile", "", C, None), ("welcome", PH, 0, "Welcome back", "", C, None),
    ("home2", PH, 1, "Home, dark", "", D, None), ("typing", PH, 1, "Calculator, dark", "", D, None), ("taps", PH, 1, "Drop counter, dark", "", D, None), ("er", PH, 1, "HOLD, dark", "", D, None), ("typing", TAB, 1, "Tablet, dark", "", D, None),
    ("home2", SM, 0, "Home, smallest phone", "", E, None), ("typing", SM, 0, "Calculator, smallest phone", "", E, None), ("taps", SM, 0, "Drop counter, smallest phone", "", E, None),
]
K.SHOTS = [(f"{i:02d}_{x[0]}{'_' + DEV[x[1]] if x[1] in DEV else ''}{'_dark' if x[2] else ''}.png", *x) for i, x in enumerate(K.L, 1)]


def tabs():
    return table("What you said", "Each point, and what the draft does.", ["You said", "In this draft"], [
        ("Do not mix the calendar and the Start block, copy PatoCOPAR's Home", "Two separate blocks, in PatoCOPAR's order: today, calendar, title, search and Filter, list."), ("Remove the Dose, IV and Checks blocks", "Gone. Dose and IV are in the bar. Patient checks are the first row of the round + button, and Search finds them."),
        ("Delete, C and Next must have PatoCOPAR's Next design", "The same soft color, border and round shape, in every theme. Also =, and Check in the drills."), ("A better drop counter page", "The number is on top where your thumb does not hide it, with a line from slow to fast. The circle is bigger, and its ring fills with your last ten taps."),
        ("Soft white for the formula block", "Done."), ("A better keypad background", "PatoCOPAR's soft white panel, the one under Previous and Next."), ("Fields like the Interview, better unit buttons", "The name is above a round field. The unit is its own round button beside it. Choices and scores use the same field."),
    ]) + table("What to know", "", ["What", "Detail"], [
        ("The math", "Not changed by one letter. 263 of 263 checks pass, and all 77 examples typed by touch give the right answer on phone, tablet, sideways and the smallest phone."), ("Tour and tutorials", "The Scores lesson now opens Patient checks with the round button. All lessons were played again."), ("Not checked", "A real phone, a real iPhone, and a nurse's reading of the 35 titles and the 15 HOLD texts."),
    ]), table("After you approve", "1.0.0 stays live until you say publish.", ["Step", "Detail"], [
        ("1. Keep it", "This look becomes 2.0.0, on this laptop only."), ("2. App icon", "Made from the duck, for Android and the web app."), ("3. Full test", "All sizes, light and dark, Chrome's and Safari's engine, and the update from 1.0.0."), ("4. Ask again", "Signing and publishing only after a second OK from you."),
    ])


K.tabs = tabs
if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["list"]: print(K.json.dumps([[f, s, *d, k] for f, s, d, k, *_ in K.SHOTS]))
    elif a[:1] == ["before"]: print(K.json.dumps([["BEFORE/" + f, b, *d, k] for f, _s, d, k, _t, _x, _g, b in K.SHOTS if b]))
    else:
        K.main(); f = os.path.join(HERE, K.NAME + ".html"); s = open(f, encoding="utf-8").read(); s = s.replace("DRAFT 2.0.0 LOOK 2 - PatoSolving", "DRAFT 2.0.0 LOOK 4 - PatoSolving"); open(f, "w", encoding="utf-8", newline="\n").write(s)
