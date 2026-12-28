# -*- coding: utf-8 -*-
"""Generates all Android mipmap icons (legacy, round, adaptive foreground) from PatoSolving's Orange Duck-Calculator logo."""
import os
from PIL import Image, ImageDraw

S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(S, "PARTS", "web")
RES = os.path.join(S, "SHELL", "SOLVING_SHELL78", "app", "src", "main", "res")
LOGO = Image.open(os.path.join(WEB, "icon-512.png")).convert("RGB")
ORANGE = (0xF9, 0x73, 0x16)
size = lambda n: LOGO.resize((n, n), Image.LANCZOS)


def put(im, *parts):
    p = os.path.join(*parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, optimize=True)


for dpi, k in (("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)):
    d, n = "mipmap-" + dpi, int(48 * k)
    put(size(n), RES, d, "ic_launcher.png")
    mask = Image.new("L", (n * 4, n * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255)
    rnd = size(n).convert("RGBA")
    rnd.putalpha(mask.resize((n, n), Image.LANCZOS))
    put(rnd, RES, d, "ic_launcher_round.png")
    # Adaptive icon: 108dp canvas, safe 66-72dp center holds the Orange Duck-Calculator artwork cleanly
    f, a = int(108 * k), int(72 * k)
    fg = Image.new("RGB", (f, f), ORANGE)
    fg.paste(size(a), ((f - a) // 2, (f - a) // 2))
    put(fg, RES, d, "ic_launcher_fg.png")

print("Android mipmap icons ok")
