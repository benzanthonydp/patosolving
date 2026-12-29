# -*- coding: utf-8 -*-
"""The app icon, in the family style of PatoCOPAR, PatoAdmin and PatoStudy: the same tall duck, a hat, something in front, a base, one flat color.
Here: a nurse cap, a big calculator, an oak desk, orange. The duck, the desk and the safe circle are PatoStudy's (SRC/tools/12-26-2026-make-study-icons.py).
Then run SHELL/MAKE_ICONS.py for Android.   python -B MAKE_WEB_ICONS.py"""
import os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.join(os.path.dirname(HERE), "PARTS", "web")
BG = "#f2954c"  # COPAR is tan, Admin sage, Study cream
PAL = {"A": "#111111", "B": "#ffffff", "C": "#d6d8de", "D": "#de5c26", "E": "#5ca0de", "F": "#22528c", "G": "#f0b642", "K": "#1b212c", "R": "#d8362c", "S": "#c4ead0", "V": "#7c4a27", "W": "#a8693a", "X": "#c98a55"}
DUCK = """
....................
....................
....................
....................
...ABBBBBBA.........
...ABBBBABA.........
...AGGBBABA.........
..AGGGGBBBA.........
.AGGGGGBBBA.........
..AAACBBBA..........
.....ABBBA..........
.....ABBBA..........
.....ABBBA..........
....ACBBBA..........
....ABBBBA..........
...ABBBBBBA....AAA..
..ABBBBBBBBAA.ABBA..
.ABBBBBBBBBBBAABBAA.
ABBBBBBBBBBBBBBAABCA
ABBBBBBBBBBBBBABBACA
ABBBBBBBBBBBBBBBCACA
ABBBBBBBBBBBBBBBACA.
"""
CAP = """
..AAAAAAAA..
.ABBBBBBBBA.
ABBBBRRBBBBA
ABBBRRRRBBBA
ABBBBRRBBBBA
.ABBBBBBBBA.
.ACCCCCCCCA.
..AAAAAAAA..
"""
CALC = """
.AAAAAAAAAAAAAAAA.
AEEEEEEEEEEEEEEEEA
AFSSSSSSKKKSKKKSFA
AFSSSSSSSSKSKSKSFA
AFSSSSSSSSKSKKKSFA
AFFFFFFFFFFFFFFFFA
AFBBFFBBFFBBFFGGFA
AFFFFFFFFFFFFFFFFA
AFBBFFBBFFBBFFDDFA
AFFFFFFFFFFFFFFFFA
"""
WING = """
..ABBBA
.ABBBBA
ABBBCA.
ABBCA..
.AAA...
"""
DESK = """
.AAAAAAAAAAAAAAAAAAAAAAAAAA.
AXXXXXXXXXXXXXXXXXXXXXXXXXXA
AWWWWWWWWWWWWWWWWWWWWWWWWWWA
AVVVVVVVVVVVVVVVVVVVVVVVVVVA
.AAAAAAAAAAAAAAAAAAAAAAAAAA.
"""


def art():
    g = {}
    for x0, y0, a in ((4, 0, DUCK), (5, -4, CAP), (0, 28, DESK), (4, 18, CALC), (1, 20, WING)):
        for y, row in enumerate(a.strip("\n").splitlines()):
            for x, c in enumerate(row):
                if c != ".": g[(x + x0, y + y0)] = c
    return g


G = art()


def safe():
    """the largest size at which every corner stays inside Android's safe circle (66 of 108)"""
    ys = [y for _, y in G]; mid = (min(ys) + max(ys) + 1) / 2
    return 33 / 108 / max(((abs(x - 13.5) + .5) ** 2 + (abs(y + .5 - mid) + .5) ** 2) ** .5 for x, y in G) * 31


def logo(size, bg=BG, fill=.70):
    big = size * 4; im = Image.new("RGBA", (big, big), bg); d = ImageDraw.Draw(im); ys = [y for _, y in G]; u = big * fill / 31; ox = (big - 28 * u) / 2; oy = (big - (max(ys) + 1 - min(ys)) * u) / 2 - min(ys) * u
    for (x, y), c in G.items(): d.rectangle([round(ox + x * u), round(oy + y * u), round(ox + (x + 1) * u) - 1, round(oy + (y + 1) * u) - 1], fill=PAL[c])
    return im.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    for f, px, fill in (("icon-192", 192, .70), ("icon-512", 512, .70), ("apple-touch-icon", 180, .70), ("icon-maskable-512", 512, .60)): logo(px, fill=fill).convert("RGB").save(os.path.join(WEB, f + ".png"), optimize=True)
    print("web icons ok, safe size %.3f" % safe())
