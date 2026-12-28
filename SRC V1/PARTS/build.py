# -*- coding: utf-8 -*-
"""Assembles PatoSolving standalone HTML and locked GitHub Pages PWA folder.

Usage:
  python -B build.py --install            -> writes PATOSOLVING/PATOSOLVING APP V1.html
  python -B build.py --web <DIR>          -> writes locked GitHub Pages PWA + version.json into <DIR>
  python -B build.py --web <DIR> --plain  -> writes unlocked local test PWA into <DIR>
  python -B build.py --web <DIR> --lock-origin <ORIGIN> -> locks PWA to custom origin for local tests
"""
import base64
import hashlib
import json
import os
import shutil
import sys
import zipfile

N = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(N)
ROOT = os.path.dirname(S)

rd = lambda p: open(p, encoding="utf-8", newline="").read()
wr = lambda p, s: open(p, "w", encoding="utf-8", newline="").write(s)

APP_VERSION = "1.0.0"
SHELL_MIN = 1
APK_LINK = "https://benzanthonydp.github.io/patosolving/patosolving.apk"
OTA_LINK = "https://benzanthonydp.github.io/patosolving/pato.bin"

CSS_FILES = ("style.css", "pet.css", "prof.css", "upd30.css", "v87.css", "solve.css")
JS_FILES = (
    "math_core.js",
    "math_safety.js",
    "math_formulas.js",
    "drills.js",
    "slv1.js",
    "slv2.js",
    "slv4.js",
    "slv5.js",
)

for f in ("solve.css", "upd30.css", "web/sw.js", "web/web.js") + JS_FILES:
    assert "\u2014" not in rd(os.path.join(N, f)), f"Em dash found in {f}"

sys.dont_write_bytecode = True
sys.path.insert(0, N)
import welcome

pb = welcome.patch(rd(os.path.join(N, "pb.js")))
assert "</script" not in pb.lower(), "Closing script tag found in pb.js"

logo_path = os.path.join(N, "web", "icon-192.png")
assert os.path.isfile(logo_path), "Missing web/icon-192.png"
logo_uri = "data:image/png;base64," + base64.b64encode(open(logo_path, "rb").read()).decode("ascii")

assets = json.load(open(os.path.join(N, "ps-assets.json"), encoding="utf-8"))
duck_svg = assets.get("logo", "").replace(' class="pxd wel-duck"', "")

js = pb + "\n" + "\n".join(rd(os.path.join(N, f)) for f in JS_FILES)
if "@@APPVER@@" in js:
    js = js.replace("@@APPVER@@", APP_VERSION)
if "@@LOGO_URI@@" in js:
    js = js.replace("@@LOGO_URI@@", logo_uri)
if "@@DUCK@@" in js:
    js = js.replace("@@DUCK@@", duck_svg)
assert "</script" not in js.lower(), "Closing script tag found in assembled JS"
assert "@@" not in js, "Unreplaced @@ placeholder found in assembled JS"

css = "\n".join(rd(os.path.join(N, f)) for f in CSS_FILES)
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

head = (
    '<!doctype html><html lang="en" data-theme="light" data-accent="sorrel"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">'
    + OLDWV
    + '<meta name="theme-color" content="#f7f5ef">'
    '<title>PatoSolving</title>'
    f'<style>\n{css}\n</style></head><body>\n'
)
body = f'''<aside id="side" hidden aria-label="Parts"></aside>
<div class="wrap"><header id="appbar" class="appbar"></header><main id="view"></main></div>
<div id="qbar" hidden></div>
<nav id="tabbar" aria-label="App"></nav>
<button type="button" id="fab-add" hidden aria-label="Tools"></button>
<div id="island-host" aria-live="polite"></div>
<div id="toast" role="status" aria-live="polite"></div>
<div id="edge-back" hidden></div>
<div id="sheet-root"></div><div id="wel-root"></div><div id="tour-root"></div>
<input type="file" id="file-avatar" accept="image/*" hidden aria-label="Upload profile photo">
<script>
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
    elif "--install" in sys.argv:
        wr(os.path.join(ROOT, "PATOSOLVING APP V1.html"), app)
        print("installed PATOSOLVING APP V1.html", len(app))
    else:
        wr(os.path.join(S, "vnew.html"), app)
        print("built", len(app))
