# -*- coding: utf-8 -*-
"""The nurse duck with a calculator, three versions, drawn pixel by pixel: python -B DUCKS.py > makes PARTS/duck.js (DUCKS: name, size, and one path per color)."""
import json, math, os
INK, W1, W2, W3 = "#2a2420", "#ffffff", "#f4f1ea", "#d8d2c6"

class Art:
    def __init__(s, w, h): s.w, s.h, s.px = w, h, {}
    def ell(s, cx, cy, rx, ry): return {(x, y) for x in range(s.w) for y in range(s.h) if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}
    def box(s, x, y, w, h, r=0):
        m = {(i, j) for i in range(x, x + w) for j in range(y, y + h)}
        for k in range(r):
            for d in range(r - k): m -= {(x + d, y + k), (x + w - 1 - d, y + k), (x + d, y + h - 1 - k), (x + w - 1 - d, y + h - 1 - k)}
        return m
    def poly(s, pts):
        m = set()
        for y in range(s.h):
            xs = []; Y = y + .5
            for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
                if (y1 <= Y) != (y2 <= Y): xs.append(x1 + (Y - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]): m |= {(x, y) for x in range(s.w) if a <= x + .5 <= b}
        return m
    def put(s, m, c):
        for p in m:
            if 0 <= p[0] < s.w and 0 <= p[1] < s.h: s.px[p] = c
    def part(s, m, base, light=None, dark=None, ink=INK, rim=2, clip=None):
        """a filled shape with light from the top left and a dark line around it"""
        if clip: m = m & clip
        if ink: s.put({(x + a, y + b) for x, y in m for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))} - m, ink)
        s.put(m, base)
        if dark: s.put({(x, y) for x, y in m if (x + rim, y + rim) not in m or (x, y + rim + 1) not in m}, dark)
        if light: s.put({(x, y) for x, y in m if (x - 1, y - 1) not in m and (x + rim, y + rim) in m}, light)
        return m
    def paths(s):
        by = {}
        for (x, y), c in s.px.items(): by.setdefault(c, []).append((y, x))
        out = []
        for c, l in by.items():
            l.sort(); d = ""; i = 0
            while i < len(l):
                j = i
                while j + 1 < len(l) and l[j + 1] == (l[j][0], l[j][1] + 1): j += 1
                d += f"M{l[i][1]} {l[i][0]}h{j - i + 1}v1h-{j - i + 1}z"; i = j + 1
            out.append([c, d])
        return out

def calc(a, x, y, w=13, h=17, shell="#3b4656", hi="#55637a", lo="#2b3442"):
    """the calculator: screen with 750, keys, and the = key in the app's orange"""
    a.part(a.box(x, y, w, h, 1), shell, hi, lo, rim=1)
    a.put(a.box(x + 2, y + 2, w - 4, 4), "#bfe8c6"); a.put(a.box(x + 2, y + 2, w - 4, 1), "#d9f5dd")
    g = {"3": ["11", ".1", "11", ".1", "11"], "=": ["..", "11", "..", "11", ".."]}
    for i, xx in enumerate(range(x + w - 4, x + 3, -2)): a.put({(xx, y + 3), (xx, y + 4)}, "#2f6b45") if i < 3 else None
    n = (w - 3) // 3
    for r in range(3):
        for c in range(3):
            col = "#f28c28" if (r, c) == (2, 2) else "#e2574c" if (r, c) == (0, 2) else "#eef1f5"
            a.put(a.box(x + 2 + c * n, y + 8 + r * 3, n - 1, 2), col)
            a.put(a.box(x + 2 + c * n, y + 9 + r * 3, n - 1, 1), {"#f28c28": "#cf6f12", "#e2574c": "#b93c32"}.get(col, "#c3cad4"))

def cap(a, cx, y, w=16, h=8, tilt=0):
    m = a.poly([(cx - w / 2 + 1.5, y), (cx + w / 2 - 1.5, y), (cx + w / 2 + 1, y + h), (cx - w / 2 - 1, y + h)])
    a.part(m, W1, W1, "#e4e0d6", rim=1); band = {p for p in m if p[1] >= y + h - 2}; a.put(band, "#4d86c9"); a.put({p for p in band if p[1] == y + h - 1}, "#3a6da9")
    c = int(cx); a.put(a.box(c - 1, y + 1, 2, 4) | a.box(c - 2, y + 2, 4, 2), "#d9443a")

def eye(a, x, y, h=4, lash=False):
    a.put(a.box(x, y, 3, h), INK); a.put({(x + 1, y + 1)} | ({(x, y + 1)} if h > 4 else set()), W1); a.put({(x + 1, y + h - 1)}, "#6b5a4e")
    if lash: a.put({(x - 1, y - 1), (x + 3, y - 1)}, INK)

def steth(a, cx, y, r, drop):
    """the tube around the neck and the round end"""
    c = "#33404f"
    for x in range(-r, r + 1):
        yy = int(y + (1 - (x / r) ** 2) ** .5 * r * .55); a.put({(int(cx + x), yy), (int(cx + x), yy + 1)}, c)
    x0 = int(cx + r * .45); a.put(a.box(x0, y + 3, 1, drop), c); a.part(a.ell(x0 + .5, y + drop + 4.5, 2.2, 2.2), "#c9d2dc", W1, "#94a1af", rim=1)

def badge(a, x, y):
    a.put(a.box(x + 1, y - 2, 1, 2), "#4d86c9"); a.part(a.box(x - 1, y, 5, 6), W1, None, None); a.put(a.box(x, y + 1, 3, 2), "#f2b632"); a.put(a.box(x, y + 4, 3, 1), "#8fa1b5")

def penlight(a, x, y, up=True):
    a.part(a.box(x, y, 2, 7), "#6b7a8c", "#94a3b5", None); a.put(a.box(x, y, 2, 2), "#ffe27a" if up else "#c9d2dc")

def feet(a, cx, y, gap=5, c=("#f39a2d", "#ffb84d", "#cf7414")):
    for s in (-1, 1): a.part(a.ell(cx + s * gap, y, 4.2, 2.2), *c, rim=1)

def front():
    """1. from the front: scrubs, both wings hold the calculator"""
    a = Art(52, 56); cx = 26
    feet(a, cx, 53, 6)
    body = a.part(a.ell(cx, 40, 15.5, 13), W2, W1, W3)
    top = {p for p in body if p[1] >= 30}; a.put(top, "#2f9189"); a.put({p for p in top if (p[0] + 2, p[1] + 2) not in body or (p[0], p[1] + 3) not in body}, "#23716b"); a.put({p for p in top if (p[0] - 1, p[1]) not in body and p[1] < 44}, "#4bb0a7")
    head = a.part(a.ell(cx, 20.5, 11.5, 11), W2, W1, W3)
    a.put(a.poly([(cx - 5, 30), (cx + 5, 30), (cx, 36)]), W2); a.put(a.poly([(cx - 7, 30), (cx - 5, 30), (cx, 36), (cx, 38)]) | a.poly([(cx + 7, 30), (cx + 5, 30), (cx, 36), (cx, 38)]), "#23716b")
    eye(a, 18, 17, 5); eye(a, 31, 17, 5); a.put(a.box(15, 23, 3, 2) | a.box(34, 23, 3, 2), "#f7b7a6")
    a.part(a.ell(cx, 25, 5.4, 2.9), "#f39a2d", "#ffb84d", "#cf7414", rim=1); a.put(a.box(22, 25, 8, 1), "#b8650f")
    cap(a, cx, 4, 17, 8); steth(a, cx, 31, 9, 5); badge(a, 34, 34); penlight(a, 14, 32)
    calc(a, 20, 37, 13, 17)
    a.part(a.poly([(9, 40), (12, 39), (22, 45), (22, 49), (15, 50), (10, 46)]), W2, W1, W3); a.part(a.poly([(44, 40), (41, 40), (31, 45), (31, 49), (38, 50), (43, 46)]), W2, W1, W3)
    return a

def side():
    """2. from the side, as on the icon now, with everything a nurse carries"""
    a = Art(56, 56)
    feet(a, 33, 53, 5)
    a.part(a.poly([(44, 36), (52, 27), (54, 29), (52, 40), (46, 47)]), "#ffd34f", "#ffe48a", "#e3ab1f")
    body = a.part(a.ell(34, 41, 15, 11.5), "#ffd34f", "#ffe48a", "#e3ab1f")
    shirt = {p for p in body if p[0] < 45 and p[1] > 31}; a.put(shirt, W2); a.put({p for p in shirt if (p[0], p[1] + 3) not in body or p[0] == 44}, W3); a.put({p for p in shirt if p[0] == 43}, "#3f78c4")
    head = a.part(a.ell(26, 21, 11, 10.5) | a.box(21, 26, 11, 8), "#ffd34f", "#ffe48a", "#e3ab1f"); a.put(a.poly([(19, 32), (33, 32), (31, 36), (22, 36)]), "#3f78c4"); a.put(a.poly([(19, 34), (22, 34), (22, 36)]), "#2f5f9f")
    a.part(a.poly([(17, 21), (17, 28), (8, 27), (6, 25), (10, 22)]), "#f39a2d", "#ffb84d", "#cf7414", rim=1); a.put(a.box(8, 25, 9, 1), "#b8650f")
    eye(a, 21, 17, 5); a.put(a.box(22, 24, 4, 2), "#f7a38c")
    cap(a, 28, 4, 18, 8); badge(a, 36, 38); penlight(a, 40, 31)
    x0 = 30; a.put({(x0 + int(t * .4), 35 + t) for t in range(9)}, "#33404f"); a.part(a.ell(34, 46, 2.3, 2.3), "#c9d2dc", W1, "#94a1af", rim=1)
    calc(a, 6, 33, 14, 18)
    a.part(a.poly([(30, 38), (34, 43), (30, 48), (18, 48), (16, 44), (19, 42)]), "#ffd34f", "#ffe48a", "#e3ab1f")
    return a

def close():
    """3. big head and glasses, holds the calculator up: clear even when the icon is small"""
    a = Art(56, 56); cx = 28
    feet(a, cx, 53.5, 6)
    body = a.part(a.ell(cx, 45, 13, 9), W2, W1, W3); coat = {p for p in body if abs(p[0] + .5 - cx) > 3.2 + (p[1] - 38) * .15}; a.put(body - coat, "#5b9bd5"); a.put(coat, W1); a.put({p for p in coat if (p[0] + 2, p[1] + 2) not in body}, "#dcd8ce"); a.put({p for p in coat if abs(abs(p[0] + .5 - cx) - 4.2) < .8 and p[1] < 48}, "#c4beb2")
    a.part(a.ell(cx, 24, 18, 15.5), W2, W1, W3)
    for x in (16, 32): a.part(a.ell(x + 4, 24, 5.6, 5.6), "#e8f3fb", W1, None, ink="#c2571a", rim=1); eye(a, x + 3, 22, 5)
    a.put(a.box(26, 23, 4, 1), "#c2571a"); a.put(a.box(11, 29, 4, 2) | a.box(41, 29, 4, 2), "#f7b7a6")
    a.part(a.ell(cx, 32, 6.6, 3.3), "#f39a2d", "#ffb84d", "#cf7414", rim=1); a.put(a.box(23, 32, 10, 1), "#b8650f")
    cap(a, cx, 3, 20, 9); steth(a, cx, 38, 8, 4); badge(a, 18, 45)
    calc(a, 40, 31, 13, 17); a.part(a.poly([(38, 43), (47, 45), (47, 49), (39, 50), (36, 47)]), W2, W1, W3)
    penlight(a, 9, 33); a.part(a.poly([(17, 43), (8, 38), (7, 42), (13, 49), (18, 49)]), W2, W1, W3)
    return a

if __name__ == "__main__":
    out = [[n, a.w, a.h, a.paths()] for n, a in (("Front", front()), ("Side", side()), ("Big head", close()))]
    here = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "PARTS")
    open(os.path.join(here, "duck.js"), "w", encoding="utf-8", newline="\n").write('/* made by TOOLS/DUCKS.py: the nurse duck with a calculator. [name, width, height, [[color, path]]] */\nconst DUCKS = ' + json.dumps(out, separators=(",", ":")) + ';\nconst duckSVG = (n, cls) => { const d = DUCKS[n] || DUCKS[0]; return `<svg class="pxd ${cls || ""}" viewBox="0 0 ${d[1]} ${d[2]}" shape-rendering="crispEdges" aria-hidden="true">${d[3].map(([c, p]) => `<path fill="${c}" d="${p}"/>`).join("")}</svg>`; };\n')
