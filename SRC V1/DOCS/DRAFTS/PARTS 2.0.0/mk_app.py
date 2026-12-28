# -*- coding: utf-8 -*-
"""The draft app of PatoSolving 2.0.0. python -B mk_app.py OUT.html
The four math files and the shared files are read from SRC V1/PARTS and stay as they are."""
import base64, json, os, re, subprocess, sys
N = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(N, "..", "..", "..", "PARTS"); COPAR = r"C:/Users/Eiko/Desktop/DEVELOPMENT/PATOWORKSPACE/PATOCOPAR APK/SRC V7/PARTS"
CON = os.path.join(N, "..", "..", "..", "..", "CONTENTS", "02-SOURCE-AUDIT-LOG-170-SOURCES.md")
sys.dont_write_bytecode = True; sys.path.insert(0, P)
import welcome
VER = "2.0.0"
def rd(*p): return open(os.path.join(*p), encoding="utf-8", newline="").read().replace("\r\n", "\n")
MATH = ["math_core.js", "math_safety.js", "math_formulas.js", "drills.js"]
JS = ["sol0.js", "sol1.js", "duck.js", "copar.js", "sol2.js", "sol3.js", "sol4.js", "sol5.js", "sol6.js", "lessons.js", "tour.js", "sol8.js"]
def sources():
    out = {}
    for m in re.finditer(r"^\| \*\*(M-\d{3})\*\* \| [^|]* \| ([^|]*) \| ([^|]*) \| ([^|]*) \|", rd(CON), re.M):
        t = lambda s: re.sub(r"\s+", " ", re.sub(r"[*`]", "", s).replace("\u2014", ", ").replace(" ,", ",")).strip()
        out[m[1]] = [t(m[2]), t(m[3]), t(m[4])]
    assert len(out) == 170, len(out); return out
def page(draft=False):
    png = lambda f: "data:image/png;base64," + base64.b64encode(open(f, "rb").read()).decode()
    pb = welcome.patch(rd(P, "pb.js"))
    own = "\n".join(rd(N, f) for f in JS); assert "\u2014" not in own, "long dash"
    js = "\n".join(rd(P, f) for f in MATH) + "\n" + pb + "\n" + own
    for k, v in (("@@APPVER@@", VER), ("@@LOGO_URI@@", png(os.path.join(P, "web", "icon-192.png"))), ("@@SRC@@", json.dumps(sources(), ensure_ascii=False, separators=(",", ":")))):
        assert js.count(k) == 1, (k, js.count(k)); js = js.replace(k, v)
    if draft: js += "\n" + rd(N, "draft_api.js")
    js = '(function(){\n"use strict";\n' + js + "\n})();"; assert "</script" not in js.lower()
    r = subprocess.run(["node", "--check", "-"], input=js, encoding="utf-8", capture_output=True); assert not r.returncode, r.stderr[:400]
    css = "\n".join([rd(P, "style.css"), rd(P, "pet.css"), rd(COPAR, "int.css"), rd(COPAR, "tally.css"), rd(P, "prof.css"), rd(P, "upd30.css"), rd(P, "v87.css"), rd(N, "base.css"), rd(N, "solve.css")])
    css = re.sub(r"(?m)^\.waving tr\..*\n", "", css)
    font = "@font-face{font-family:'IBM Plex Sans';font-weight:400 700;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % base64.b64encode(open(os.path.join(N, "fonts", "IBMPLEXSANS-LATIN.woff2"), "rb").read()).decode()
    return f'''<!doctype html><html lang="en" data-theme="light" data-accent="sorrel"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><meta name="theme-color" content="#f7f5ef"><title>PatoSolving</title>
{'<script>window.__skipWelcome=1;window.__draft=1</script>' if draft else ''}<script>try{{var s=JSON.parse(localStorage.getItem("psolv_settings_v1"))||{{}},d=document.documentElement;d.dataset.theme=s.theme==="dark"?"dark":"light";if(/^[a-z0-9-]+$/.test(s.accent||""))d.dataset.accent=s.accent}}catch(e){{}}</script>
<style>#sk0{{position:fixed;inset:0;z-index:999;background:var(--cream,#f7f5ef)}}{font}
{css}</style></head><body><div id="sk0"></div>
<div class="wrap"><header id="appbar" class="appbar"></header><main id="view"></main></div>
<div id="pad" hidden></div><nav id="tabbar" aria-label="App"></nav><button type="button" id="fab-add" hidden aria-label="Tools"></button>
<div id="island-host" aria-live="polite"></div><div id="toast" role="status" aria-live="polite"></div>
<div id="sheet-root"></div><div id="gate-root"></div><div id="wel-root"></div>
<script>
{js}
</script></body></html>
'''
if __name__ == "__main__":
    subprocess.run([sys.executable, "-B", "-X", "utf8", os.path.join(N, "mk_base.py")], check=True, stdout=subprocess.DEVNULL)
    s = page("--draft" in sys.argv); open(sys.argv[1], "w", encoding="utf-8", newline="\n").write(s); print("built", len(s))
