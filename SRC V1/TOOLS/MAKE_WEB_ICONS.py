# -*- coding: utf-8 -*-
"""The app icon: the doctor duck (TOOLS/DUCK.png, made by DUCK_PNG.mjs) on the app's soft sage. Then run SHELL/MAKE_ICONS.py for Android.
python -B MAKE_WEB_ICONS.py"""
import os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.join(os.path.dirname(HERE), "PARTS", "web")
BG, RING = (0xD9, 0xE3, 0xD3), (0xC6, 0xD4, 0xBF)  # the light sage of Welcome back
DUCK = Image.open(os.path.join(HERE, "DUCK.png")).convert("RGBA").resize((24, 25), Image.NEAREST).crop((0, 0, 24, 24))  # without the line of ground
w, h = DUCK.size


def duck(k): return DUCK.resize((w * k, h * k), Image.NEAREST)


def icon(px, part):
    """part: how much of the height the duck takes. The pixels stay whole, then the picture is made smaller once"""
    S = 1024; im = Image.new("RGBA", (S, S), BG + (255,)); d = ImageDraw.Draw(im); r = int(S * .43 * min(1, part / .74)); d.ellipse((S // 2 - r, S // 2 - r, S // 2 + r, S // 2 + r), fill=RING + (255,))
    k = int(S * part / h); a = duck(k); box = a.getbbox(); a = a.crop(box); im.alpha_composite(a, ((S - a.width) // 2, (S - a.height) // 2))
    return im.convert("RGB").resize((px, px), Image.LANCZOS)


for f, px, part in (("icon-192", 192, .88), ("icon-512", 512, .88), ("apple-touch-icon", 180, .88), ("icon-maskable-512", 512, .62)): icon(px, part).save(os.path.join(WEB, f + ".png"), optimize=True)
print("web icons ok")
