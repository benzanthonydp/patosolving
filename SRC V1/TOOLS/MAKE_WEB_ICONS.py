# -*- coding: utf-8 -*-
"""The app icon: the nurse duck of PARTS/duck.js on the app's soft beige. Then run SHELL/MAKE_ICONS.py for Android.
python -B MAKE_WEB_ICONS.py [0 Front, 1 Side, 2 Big head]"""
import json, os, re, sys
from PIL import Image, ImageDraw
PARTS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "PARTS"); WEB = os.path.join(PARTS, "web")
BG, RING = (0xD9, 0xE3, 0xD3), (0xC6, 0xD4, 0xBF)  # the light sage of Welcome back
name, w, h, paths = json.loads(re.search(r"const DUCKS = (\[.*?\]);", open(os.path.join(PARTS, "duck.js"), encoding="utf-8").read(), re.S)[1])[int(sys.argv[1]) if len(sys.argv) > 1 else 0]


def duck(k, rows=None):
    im = Image.new("RGBA", (w * k, h * k), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for color, p in paths:
        for x, y, n in re.findall(r"M(\d+) (\d+)h(\d+)", p): d.rectangle((int(x) * k, int(y) * k, (int(x) + int(n)) * k - 1, (int(y) + 1) * k - 1), fill=color)
    return im


def icon(px, part):
    """part: how much of the height the duck takes. The pixels stay whole, then the picture is made smaller once"""
    S = 1024; im = Image.new("RGBA", (S, S), BG + (255,)); d = ImageDraw.Draw(im); r = int(S * .43 * min(1, part / .74)); d.ellipse((S // 2 - r, S // 2 - r, S // 2 + r, S // 2 + r), fill=RING + (255,))
    k = int(S * part / h); a = duck(k); box = a.getbbox(); a = a.crop(box); im.alpha_composite(a, ((S - a.width) // 2, (S - a.height) // 2))
    return im.convert("RGB").resize((px, px), Image.LANCZOS)


for f, px, part in (("icon-192", 192, .88), ("icon-512", 512, .88), ("apple-touch-icon", 180, .88), ("icon-maskable-512", 512, .62)): icon(px, part).save(os.path.join(WEB, f + ".png"), optimize=True)
print("web icons:", name)
