# -*- coding: utf-8 -*-
"""Generates all Android mipmap icons (legacy, round, adaptive foreground) from the web icon (TOOLS/MAKE_WEB_ICONS.py)."""
import os
from PIL import Image, ImageDraw

S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(S, "PARTS", "web")
RES = os.path.join(S, "SHELL", "SOLVING_SHELL78", "app", "src", "main", "res")
LOGO = Image.open(os.path.join(WEB, "icon-512.png")).convert("RGB")
BG = (0xD9, 0xE3, 0xD3)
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
    # Adaptive icon: 108dp canvas, safe 66-72dp center holds the duck
    f, a = int(108 * k), int(72 * k)
    fg = Image.new("RGB", (f, f), BG)
    fg.paste(size(a), ((f - a) // 2, (f - a) // 2))
    put(fg, RES, d, "ic_launcher_fg.png")

# The update notice: a small white duck (Android uses only its shape) and the icon in color
duck = Image.open(os.path.join(S, "TOOLS", "DUCK.png")).convert("RGBA").resize((24, 25), Image.NEAREST).crop((0, 0, 24, 24))
shape = Image.new("L", (26, 26), 0)
for x in range(24):
    for y in range(24):
        r, g, b, a = duck.getpixel((x, y))
        if a > 200 and r + g + b > 240: shape.putpixel((x + 1, y + 1), 255)  # the dark lines stay open, so it still reads as a duck
big = shape.resize((shape.width * 16,) * 2, Image.NEAREST)
for dpi, px in (("mdpi", 24), ("hdpi", 36), ("xhdpi", 48), ("xxhdpi", 72), ("xxxhdpi", 96)):
    im = Image.new("RGBA", (px, px), (255, 255, 255, 0))
    im.putalpha(big.resize((px, px), Image.LANCZOS))
    put(im, RES, "drawable-" + dpi, "ic_notif.png")
put(size(256), RES, "drawable-nodpi", "notif_duck.png")

print("Android icons ok")
