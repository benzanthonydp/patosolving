# -*- coding: utf-8 -*-
"""Assembles PatoSolving standalone HTML and locked GitHub Pages PWA folder.

Usage:
  python -B build.py --install            -> writes PATOSOLVING/PATOSOLVING APP V1.html
  python -B build.py --web <DIR>          -> writes locked GitHub Pages PWA + version.json into <DIR>
  python -B build.py --web <DIR> --plain  -> writes unlocked local test PWA into <DIR>
  python -B build.py --web <DIR> --lock-origin <ORIGIN> -> locks PWA to custom origin for local tests
  python -B build.py --test <FILE>        -> writes the app with draft_api.js (jump to a screen) for tests and drafts. It is never in a release
"""
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

N = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(N)
ROOT = os.path.dirname(S)

rd = lambda p: open(p, encoding="utf-8", newline="").read()
wr = lambda p, s: open(p, "w", encoding="utf-8", newline="").write(s)

APP_VERSION = "2.0.2"
SHELL_MIN = 3  # 2.0.1 has a new icon: one full install
APK_LINK = "https://benzanthonydp.github.io/patosolving/patosolving.apk"
OTA_LINK = "https://benzanthonydp.github.io/patosolving/pato.bin"

CSS_FILES = ("style.css", "pet.css", "int.css", "tally.css", "prof.css", "upd30.css", "v87.css", "base.css", "solve.css")
MATH_FILES = ("math_core.js", "math_safety.js", "math_formulas.js", "drills.js")
JS_FILES = ("sol0.js", "sol1.js", "duck.js", "copar.js", "sol2.js", "sol3.js", "sol4.js", "sol5.js", "sol6.js", "lessons.js", "tour.js", "sol8.js")
SOURCES = os.path.join(ROOT, "CONTENTS", "02-SOURCE-AUDIT-LOG-170-SOURCES.md")

for f in ("solve.css", "base.css", "web/sw.js", "web/web.js", "draft_api.js") + JS_FILES + MATH_FILES:
    assert "\u2014" not in rd(os.path.join(N, f)), f"Em dash found in {f}"

sys.dont_write_bytecode = True
sys.path.insert(0, N)
import welcome


def b64(*path):
    return base64.b64encode(open(os.path.join(N, *path), "rb").read()).decode("ascii")


def sources():
    """The 170 sources of the audit log: id to [title, who, edition]."""
    t = lambda x: re.sub(r"\s+", " ", re.sub(r"[*`]", "", x).replace("\u2014", ", ").replace(" ,", ",")).strip()
    out = {m[1]: [t(m[2]), t(m[3]), t(m[4])] for m in re.finditer(r"^\| \*\*(M-\d{3})\*\* \| [^|]* \| ([^|]*) \| ([^|]*) \| ([^|]*) \|", rd(SOURCES).replace("\r\n", "\n"), re.M)}
    assert len(out) == 170, len(out)
    return json.dumps(out, ensure_ascii=False, separators=(",", ":"))


js = "\n".join(rd(os.path.join(N, f)) for f in MATH_FILES) + "\n" + welcome.patch(rd(os.path.join(N, "pb.js"))) + "\n" + "\n".join(rd(os.path.join(N, f)) for f in JS_FILES)
for key, value in (("@@APPVER@@", APP_VERSION), ("@@LOGO_URI@@", "data:image/png;base64," + b64("web", "icon-192.png")), ("@@SRC@@", sources())):
    assert js.count(key) == 1, (key, js.count(key))
    js = js.replace(key, value)
if "--test" in sys.argv:
    js += "\n" + rd(os.path.join(N, "draft_api.js"))
assert "</script" not in js.lower(), "Closing script tag found in assembled JS"
assert "@@" not in js, "Unreplaced @@ placeholder found in assembled JS"
chk = subprocess.run(["node", "--check", "-"], input='(function(){\n"use strict";\n' + js + "\n})();", encoding="utf-8", capture_output=True)
assert not chk.returncode, chk.stderr[:600]

css = "@font-face{font-family:'IBM Plex Sans';font-weight:400 700;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % b64("fonts", "IBMPLEXSANS-LATIN.woff2")
css += re.sub(r"(?m)^\.waving tr\..*\n", "", "\n".join(rd(os.path.join(N, f)) for f in CSS_FILES).replace("\r\n", "\n"))
assert "</style" not in css.lower(), "Closing style tag found in assembled CSS"

OLDWV = r"""<script>
!function(){
var K="patosolving_old_ok",ok=false;
try{ok=!!(window.CSS&&CSS.supports&&CSS.supports("color","color-mix(in srgb, red, blue)")&&CSS.supports("selector(:has(a))"))}catch(e){}
if(ok)return;
try{if(sessionStorage.getItem(K))return}catch(e){}
if(window.name===K)return;
try{window.stop()}catch(e){}
var d=document,b=d.body,an=/Android/i.test(navigator.userAgent)||!!window.PatoAndroid;
if(!b){b=d.createElement("body");d.documentElement.appendChild(b)}
b.style.cssText="margin:0;background:#f7f5ef";
function el(p,t,s,x){var e=d.createElement(t);e.style.cssText=s;if(x)e.textContent=x;p.appendChild(e);return e}
var c=el(b,"div","min-height:100vh;box-sizing:border-box;padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#1f241e;font:16px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif");
el(c,"h1","margin:0 0 12px;font-size:22px;line-height:1.3","Please update your phone's browser engine");
el(c,"p","margin:0 0 24px;max-width:420px",an?"PatoSolving needs a newer Android System WebView. Update it from the Play Store, then open the app again.":"PatoSolving needs iOS 16.2 or newer, or the latest Chrome. Update your phone or browser, then open it again.");
if(an){var u=el(c,"a","display:block;box-sizing:border-box;min-width:220px;padding:16px 28px;border-radius:14px;background:#1f241e;color:#fff;font-weight:600;text-decoration:none","Update");u.href="https://play.google.com/store/apps/details?id=com.google.android.webview";u.target="_blank";u.rel="noopener"}
var o=el(c,"button","margin-top:24px;padding:12px 16px;border:0;background:none;color:#636b60;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer","Open anyway");
o.onclick=function(){try{sessionStorage.setItem(K,"1")}catch(e){}window.name=K;location.reload()};
}();
</script>"""
assert "</script" not in OLDWV[:-9].lower()

def older_engine(t):
    """Android's engine before about Chrome 118 loses the color of `border: 1px solid color-mix(.. var() ..)` and of such a shadow: it turns black.
    The same line, with the color in a name of its own, is right everywhere. The shared files stay as they are."""
    out, names, i = [], {}, 0
    for m in re.finditer(r"(?<![\w-])(border(?:-top|-right|-bottom|-left)?|outline|box-shadow|text-shadow)(\s*:\s*)([^;{}]*color-mix\([^;{}]*)", t):
        v, made, k = m[3], "", 0
        if "var(" not in v:
            continue
        while (a := v.find("color-mix(", k)) >= 0:
            d, b = 0, a + 9
            while True:
                d += {"(": 1, ")": -1}.get(v[b], 0)
                b += 1
                if not d:
                    break
            mix = v[a:b]
            n = names.setdefault(mix, "--m%d" % len(names))
            made += "%s:%s;" % (n, mix) if n + ":" not in made else ""
            v = v[:a] + "var(%s)" % n + v[b:]
            k = a + len(n) + 5
        out += [t[i:m.start()], made, m[1], m[2], v]
        i = m.end()
    print("older engine:", len(names), "colors")
    return "".join(out) + t[i:]


BODY = '''<div class="wrap"><header id="appbar" class="appbar"></header><main id="view"></main></div>
<div id="pad" hidden></div><nav id="tabbar" aria-label="App"></nav>
<button type="button" id="fab-add" hidden aria-label="Tools"></button>
<div id="island-host" aria-live="polite"></div>
<div id="toast" role="status" aria-live="polite"></div>
<div id="sheet-root"></div><div id="gate-root"></div><div id="wel-root"></div>
'''


def used_only(t, code):
    """The styles shared with PatoCOPAR also dress pages that are not here (clients, tally, map ..). A rule goes when one of its class or id names is nowhere in the code,
    also not as the start or the end of a name that the code puts together. The shared files stay as they are. TESTS/styles.mjs looks for a rule that is missed."""
    # shortcut: names joined from three or more pieces are not seen, use styles.mjs after a new page
    starts = {m for m in re.findall(r"([A-Za-z_][\w-]*)(?=\$\{|[\"'`]\s*\+)", code)}
    ends = {m for m in re.findall(r"(?:\}|\+\s*[\"'`])([\w-]{3,})", code)}
    known = {}

    def used(n):
        if n not in known:
            known[n] = n in code or n.rstrip("0123456789") in starts or any(len(p) > 1 and n.startswith(p) for p in starts) or any(n.endswith(e) for e in ends)
        return known[n]

    def alive(sel):
        plain = re.sub(r":(?:not|is|where|has)\((?:[^()]|\([^()]*\))*\)", "", re.sub(r"/\*.*?\*/", "", sel, flags=re.S))
        return any(all(used(n) for n in re.findall(r"[.#]([A-Za-z_][\w-]*)", one)) for one in plain.split(","))

    def walk(x):
        out, i = [], 0
        while (j := x.find("{", i)) >= 0:
            d, k = 1, j + 1
            while d:
                d += {"{": 1, "}": -1}.get(x[k], 0)
                k += 1
            sel, inner = x[i:j], x[j + 1:k - 1]
            name = sel.strip()
            if name.startswith(("@media", "@supports")):
                inner = walk(inner)
                if inner.strip():
                    out.append(sel + "{" + inner + "}")
            elif name.startswith("@") or alive(sel):
                out.append(x[i:k])
            else:
                gone.append(name)
            i = k
        return "".join(out) + x[i:]

    gone = []
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
    small = walk(t)
    print("styles: %d of %d KB, %d rules left out" % (len(small) // 1024, len(t) // 1024, len(gone)))
    if "--gone" in sys.argv:
        with open(sys.argv[sys.argv.index("--gone") + 1], "w", encoding="utf-8") as f:
            json.dump(gone, f)
    return small


if "--all-styles" not in sys.argv:
    css = used_only(css, re.sub(r"base64,[\w+/=]+", "", js + "".join(rd(os.path.join(N, "web", f)) for f in ("web.js", "lock-loader.js"))) + BODY)
css = older_engine(css)
head = (
    '<!doctype html><html lang="en" data-theme="light" data-accent="sorrel"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">'
    + OLDWV
    + '<meta name="theme-color" content="#f7f5ef">'
    '<title>PatoSolving</title>'
    '<script>try{var s=JSON.parse(localStorage.getItem("psolv_settings_v1"))||{},d=document.documentElement;d.dataset.theme=s.theme==="dark"?"dark":"light";if(/^[a-z0-9-]+$/.test(s.accent||""))d.dataset.accent=s.accent}catch(e){}</script>'
    f'<style>#sk0{{position:fixed;inset:0;z-index:999;background:var(--cream,#f7f5ef)}}\n{css}\n</style></head><body><div id="sk0"></div>\n'
)
body = BODY + f'''<script>
(function(){{
"use strict";
{js}
}})();
</script>
'''
app = head + body + "\n</body></html>\n"


def web_folder(out, lock=True, origin=None):
    W = os.path.join(N, "web")
    webjs = rd(os.path.join(W, "web.js"))
    assert "</script" not in webjs.lower()
    marker = "\n})();\n</script>"
    assert app.count(marker) == 1
    page = app.replace(marker, "\n" + webjs + marker)
    tags = (
        '<meta name="apple-mobile-web-app-capable" content="yes">'
        '<meta name="mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
        '<meta name="apple-mobile-web-app-title" content="PatoSolving">'
        '<meta name="theme-color" content="#f7f5ef">'
        f'<link rel="apple-touch-icon" href="apple-touch-icon.png?v={APP_VERSION}">'
        f'<link rel="icon" type="image/png" href="icon-192.png?v={APP_VERSION}">'
        '<link rel="manifest" href="manifest.webmanifest">'
    )
    assert page.count('<meta name="theme-color" content="#f7f5ef">') == 1
    page = page.replace('<meta name="theme-color" content="#f7f5ef">', tags, 1)
    if lock:
        import lock as LK
        origin = origin or LK.WEB_ORIGIN
        page = LK.lock_web(page, origin, tags)
    cache = "patosolving-v%s-%s" % (APP_VERSION, hashlib.sha256(page.encode("utf-8")).hexdigest()[:10])
    manifest = {
        "name": "PatoSolving",
        "short_name": "PatoSolving",
        "description": "Offline nursing dosage and IV calculations, live visual formulas, clinical tools, and practice drills",
        "start_url": "./",
        "scope": "./",
        "display": "standalone",
        "theme_color": "#f7f5ef",
        "background_color": "#f7f5ef",
        "icons": [
            {"src": f"{name}.png?v={APP_VERSION}", "sizes": f"{px}x{px}", "type": "image/png", "purpose": use}
            for name, px, use in (("icon-192", 192, "any"), ("icon-512", 512, "any"), ("icon-maskable-512", 512, "maskable"))
        ],
    }
    os.makedirs(out, exist_ok=True)
    wr(os.path.join(out, "index.html"), page)
    wr(os.path.join(out, "manifest.webmanifest"), json.dumps(manifest, indent=2) + "\n")
    wr(os.path.join(out, "sw.js"), rd(os.path.join(W, "sw.js")).replace("@@CACHE@@", cache))
    wr(os.path.join(out, ".nojekyll"), "")
    for icon in ("apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"):
        shutil.copyfile(os.path.join(W, icon), os.path.join(out, icon))

    ver_meta = {"version": APP_VERSION, "shellMin": SHELL_MIN}
    apk = os.path.join(ROOT, "APK VERSIONS", "LATEST", "PATOSOLVING VER %s.apk" % APP_VERSION)
    if os.path.exists(apk):
        shutil.copyfile(apk, os.path.join(out, "patosolving.apk"))
        ver_meta["apk"] = APK_LINK
        ver_meta["apkSha"] = hashlib.sha256(open(apk, "rb").read()).hexdigest()
        with zipfile.ZipFile(apk) as zf:
            if "assets/pato.bin" in zf.namelist():
                ota_bytes = zf.read("assets/pato.bin")
                open(os.path.join(out, "pato.bin"), "wb").write(ota_bytes)
                ver_meta["ota"] = OTA_LINK
                ver_meta["otaSha"] = hashlib.sha256(ota_bytes).hexdigest()
    wr(os.path.join(out, "version.json"), json.dumps(ver_meta, indent=2) + "\n")
    print("web folder", out, cache, "LOCKED" if lock else "PLAIN")


def flag_value(name):
    i = sys.argv.index(name)
    return sys.argv[i + 1]


if __name__ == "__main__":
    if "--web" in sys.argv:
        web_folder(
            os.path.abspath(flag_value("--web")),
            lock=("--plain" not in sys.argv),
            origin=(flag_value("--lock-origin").rstrip("/") if "--lock-origin" in sys.argv else None),
        )
    elif "--test" in sys.argv:
        wr(os.path.abspath(flag_value("--test")), app)
        print("test page", len(app))
    elif "--install" in sys.argv:
        wr(os.path.join(ROOT, "PATOSOLVING APP V1.html"), app)
        print("installed PATOSOLVING APP V1.html", len(app))
    else:
        wr(os.path.join(S, "vnew.html"), app)
        print("built", len(app))
