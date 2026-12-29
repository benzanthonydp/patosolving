# -*- coding: utf-8 -*-
"""Generates all Android icons (legacy, round, adaptive foreground, update notice) from the art in TOOLS/MAKE_WEB_ICONS.py."""
import os
import sys
from PIL import Image, ImageDraw

S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(S, "TOOLS"))
from MAKE_WEB_ICONS import G, logo, safe

RES = os.path.join(S, "SHELL", "SOLVING_SHELL78", "app", "src", "main", "res")


def put(im, *parts):
    p = os.path.join(*parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, optimize=True)


def cut(n, r):
    """the icon with round corners, r of its width (.5: a circle)"""
    im, m = logo(n, fill=.70 if r < .5 else safe() * 1.5), Image.new("L", (n * 4, n * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), int(n * 4 * r), fill=255)
    im.putalpha(m.resize((n, n), Image.LANCZOS))
    return im


for dpi, k in (("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)):
    d, n = "mipmap-" + dpi, int(48 * k)
    put(cut(n, .22), RES, d, "ic_launcher.png")
    put(cut(n, .5), RES, d, "ic_launcher_round.png")
    put(logo(int(108 * k), (0, 0, 0, 0), safe()), RES, d, "ic_launcher_fg.png")  # the color behind it is ic_bg in values.xml

# The update notice: the white parts of the duck as a shape (Android uses only that), and the icon in color
ys = [y for _, y in G]
top, tall = min(ys), max(ys) + 1 - min(ys)
shape = Image.new("L", (tall, tall), 0)
for (x, y), c in G.items():
    if c not in "AFKR": shape.putpixel((x + (tall - 28) // 2, y - top), 255)  # the dark lines and the cross stay open, so it still reads as a duck
big = shape.resize((tall * 16, tall * 16), Image.NEAREST)
for dpi, px in (("mdpi", 24), ("hdpi", 36), ("xhdpi", 48), ("xxhdpi", 72), ("xxxhdpi", 96)):
    im = Image.new("RGBA", (px, px), (255, 255, 255, 0))
    im.putalpha(big.resize((px, px), Image.LANCZOS))
    put(im, RES, "drawable-" + dpi, "ic_notif.png")
put(cut(256, .22), RES, "drawable-nodpi", "notif_duck.png")

print("Android icons ok")
