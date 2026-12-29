# -*- coding: utf-8 -*-
"""Web lock for PatoSolving GitHub Pages PWA (same AES-256-GCM + gzip loader protocol as sister apps).

payload = salt(16) | iv(12) | AES-256-GCM( gzip(plain page) )
key     = SHA-256( DOMAIN | 0x00 | salt | 0x00 | origin )
Fails loudly via SystemExit if self-check fails.
"""
import base64
import gzip
import hashlib
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DOMAIN = "PatoSolving/1.0/web-lock/1"
WEB_ORIGIN = "https://benzanthonydp.github.io"
MUST_HIDE = ["psolv_", "PatoMath", "CALC_CATALOG", "PatoDrills", "assertSafeClinicalText"]


def _aesgcm():
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        return AESGCM
    except ImportError:
        libs = os.path.join(HERE, "..", "..", "..", "PATOSTUDY APK", "SRC", "libs")
        if os.path.isdir(libs):
            sys.path.insert(0, libs)
            try:
                from cryptography.hazmat.primitives.ciphers.aead import AESGCM
                return AESGCM
            except ImportError:
                pass
        raise SystemExit("LOCK FAILED: cryptography package not available. Nothing was written.")


def derive(origin, salt):
    return hashlib.sha256(DOMAIN.encode() + b"\0" + salt + b"\0" + origin.encode("utf-8")).digest()


def check_origin(origin):
    if not re.fullmatch(r"https?://[A-Za-z0-9.\-]+(:\d+)?", origin):
        raise SystemExit("LOCK FAILED: bad origin %r" % origin)


def lock_web(plain, origin, head_tags):
    check_origin(origin)
    AESGCM = _aesgcm()
    data = plain.encode("utf-8")
    salt, iv = os.urandom(16), os.urandom(12)
    blob = salt + iv + AESGCM(derive(origin, salt)).encrypt(iv, gzip.compress(data, 9, mtime=0), None)
    loader = open(os.path.join(HERE, "web", "lock-loader.js"), encoding="utf-8", newline="").read()
    assert "@@DOMAIN@@" in loader and "@@HASH@@" in loader and "</script" not in loader.lower()
    loader = loader.replace("@@DOMAIN@@", DOMAIN).replace("@@HASH@@", hashlib.sha256(data).hexdigest())
    css = (
        "html,body{margin:0;background:#f7f5ef}#pc-lock-msg{min-height:100vh;display:grid;place-items:center;"
        "box-sizing:border-box;padding:24px;text-align:center;font:16px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;color:#1f241e}"
        "@media(prefers-color-scheme:dark){html,body{background:#111512}#pc-lock-msg{color:#e6ebf1}}"
    )
    out = (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        + head_tags
        + "<title>PatoSolving</title><style>"
        + css
        + "</style></head><body>\n"
        '<script id="pk" type="text/plain">'
        + base64.b64encode(blob).decode("ascii")
        + "</script>\n<script>\n"
        + loader.rstrip("\n")
        + "\n</script>\n</body></html>\n"
    )
    verify(out, data, origin)
    return out


def verify(out, plain_bytes, origin):
    AESGCM = _aesgcm()
    raw = out.encode("utf-8")
    for s in MUST_HIDE:
        if s.encode("utf-8") in raw:
            raise SystemExit("LOCK FAILED: %r is readable in locked file." % s)
    m = re.search(r'<script id="pk" type="text/plain">([A-Za-z0-9+/=]+)</script>', out)
    if not m or out.count('<script id="pk"') != 1:
        raise SystemExit("LOCK FAILED: payload not found.")
    blob = base64.b64decode(m.group(1))
    salt, iv, ct = blob[:16], blob[16:28], blob[28:]
    try:
        back = gzip.decompress(AESGCM(derive(origin, salt)).decrypt(iv, ct, None))
    except Exception:
        raise SystemExit("LOCK FAILED: locked file does not decrypt with its own origin.")
    if back != plain_bytes or hashlib.sha256(back).hexdigest() not in out:
        raise SystemExit("LOCK FAILED: decrypted page differs from built page.")
    other = "https://example.invalid" if origin != "https://example.invalid" else "https://example.test"
    flipped = bytearray(ct)
    flipped[len(flipped) // 2] ^= 1
    for label, k, c in (("another origin", derive(other, salt), ct), ("a flipped byte", derive(origin, salt), bytes(flipped))):
        try:
            AESGCM(k).decrypt(iv, c, None)
        except Exception:
            continue
        raise SystemExit("LOCK FAILED: %s still decrypts." % label)
