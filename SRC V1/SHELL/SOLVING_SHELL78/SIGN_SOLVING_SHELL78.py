# -*- coding: utf-8 -*-
"""Builds encrypted assets/pato.bin, compiles SOLVING_SHELL78 native Android APK using
Android SDK (aapt2 + javac + d8 + zipalign + apksigner), and signs with PatoSolving's
own isolated release keystore (PATOSOLVING/ANDROID/PATOSOLVING_KEY.p12).

Never prints passwords or private key material, and never makes a new release key: phones would refuse the update.
Usage: python -B SIGN_SOLVING_SHELL78.py VERSION_NAME VERSION_CODE
       python -B SIGN_SOLVING_SHELL78.py VERSION_NAME VERSION_CODE --test FOLDER   (a throwaway key in that folder. The real key is not touched)
"""
import glob
import gzip
import hashlib
import os
import secrets
import shutil
import subprocess
import sys
import tempfile
import zipfile

SHELL_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.dirname(os.path.dirname(SHELL_DIR))
ROOT = os.path.dirname(SRC_DIR)
ANDROID_DIR = os.path.join(ROOT, "ANDROID")
KEYSTORE = os.path.join(ANDROID_DIR, "PATOSOLVING_KEY.p12")
PASS_FILE = os.path.join(ANDROID_DIR, "KEY_PASSWORD.txt")
APP_HTML = os.path.join(ROOT, "PATOSOLVING APP V1.html")
MAIN_DIR = os.path.join(SHELL_DIR, "app", "src", "main")
ASSETS_DIR = os.path.join(MAIN_DIR, "assets")
ASSETS_BIN = os.path.join(ASSETS_DIR, "pato.bin")
LATEST_DIR = os.path.join(ROOT, "APK VERSIONS", "LATEST")

SDK_DIR = os.environ.get("ANDROID_HOME") or os.path.join(os.environ.get("LOCALAPPDATA", ""), "Android", "Sdk")
BUILD_TOOLS = os.path.join(SDK_DIR, "build-tools", "36.1.0")
ANDROID_JAR = os.path.join(SDK_DIR, "platforms", "android-36", "android.jar")
AAPT2 = os.path.join(BUILD_TOOLS, "aapt2.exe")
D8 = os.path.join(BUILD_TOOLS, "d8.bat")
ZIPALIGN = os.path.join(BUILD_TOOLS, "zipalign.exe")
APKSIGNER = os.path.join(BUILD_TOOLS, "apksigner.bat")
ALIAS = "patosolving"
TEST = "--test" in sys.argv
if TEST:
    LATEST_DIR = os.path.abspath(sys.argv[sys.argv.index("--test") + 1])
    ANDROID_DIR, ASSETS_DIR = os.path.join(LATEST_DIR, "KEY"), os.path.join(LATEST_DIR, "ASSETS")
    KEYSTORE, PASS_FILE, ASSETS_BIN = os.path.join(ANDROID_DIR, "TEST.p12"), os.path.join(ANDROID_DIR, "TEST.txt"), os.path.join(ASSETS_DIR, "pato.bin")

# Must match MainActivity.secret() byte-for-byte
SEC_A = bytes([
    0x7a, 0xc3, 0x19, 0xe4, 0x52, 0x8b, 0x0f, 0xd6,
    0x41, 0x9e, 0xb7, 0x2c, 0x65, 0xf0, 0x38, 0xa9,
    0xd1, 0x47, 0x83, 0x5e, 0xc9, 0x12, 0xfa, 0x64,
    0x0b, 0xb8, 0x76, 0xe2, 0x3d, 0x95, 0x4c, 0xab,
])
SEC_B = bytes([
    0x33, 0x56, 0x8d, 0x21, 0xc4, 0x1f, 0x98, 0x42,
    0xd5, 0x0a, 0x63, 0xb8, 0xf1, 0x27, 0x84, 0x5e,
    0x19, 0xa2, 0x4f, 0xc7, 0x30, 0x86, 0x5b, 0xd3,
    0x9e, 0x24, 0xe1, 0x17, 0x68, 0x4b, 0xc9, 0x32,
])
SECRET = bytes(a ^ b for a, b in zip(SEC_A, SEC_B))


def find_jdk():
    candidates = []
    if os.environ.get("JAVA_HOME"):
        candidates.append(os.environ["JAVA_HOME"])
    local_jdk = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Android", "jdk17")
    if os.path.isdir(local_jdk):
        for hit in glob.glob(os.path.join(local_jdk, "**", "javac.exe"), recursive=True):
            candidates.append(os.path.dirname(os.path.dirname(hit)))
    for root in (r"C:\Program Files\Eclipse Adoptium", r"C:\Program Files\Java", r"C:\Program Files\Android\Android Studio\jbr"):
        if os.path.isdir(root):
            for hit in glob.glob(os.path.join(root, "**", "javac.exe"), recursive=True):
                candidates.append(os.path.dirname(os.path.dirname(hit)))
    for c in candidates:
        if os.path.isfile(os.path.join(c, "bin", "javac.exe")) and os.path.isfile(os.path.join(c, "bin", "keytool.exe")):
            return c
    raise SystemExit("JDK 17 (javac.exe + keytool.exe) not found. Install into %LOCALAPPDATA%\\Android\\jdk17.")


def _load_crypto():
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        return AESGCM
    except ImportError:
        libs = os.path.join(os.path.dirname(os.path.abspath(__file__)), *[".."] * 4, "PATOSTUDY APK", "SRC", "libs")
        if os.path.isdir(libs):
            sys.path.insert(0, libs)
            from cryptography.hazmat.primitives.ciphers.aead import AESGCM
            return AESGCM
        raise SystemExit("cryptography package not available")


def ensure_keystore(jdk_home):
    os.makedirs(ANDROID_DIR, exist_ok=True)
    if os.path.isfile(KEYSTORE) and os.path.isfile(PASS_FILE):
        return
    if not TEST:
        raise SystemExit("The release key is not in PATOSOLVING/ANDROID. Put it back from the backup. A new key would be refused by every phone.")
    pw = secrets.token_urlsafe(24)
    open(PASS_FILE, "w", encoding="ascii", newline="\n").write(pw + "\n")
    keytool = os.path.join(jdk_home, "bin", "keytool.exe")
    cmd = [
        keytool, "-genkeypair", "-v",
        "-keystore", KEYSTORE,
        "-storetype", "PKCS12",
        "-alias", ALIAS,
        "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
        "-dname", "CN=PatoSolving, OU=PatoCorps, O=Benz Dela Pena, L=Ozamiz, C=PH",
        "-storepass:file", PASS_FILE,
    ]
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        raise SystemExit("keytool failed: " + r.stdout)
    print("throwaway test key made")


def export_cert_der(jdk_home):
    keytool = os.path.join(jdk_home, "bin", "keytool.exe")
    r = subprocess.run(
        [keytool, "-exportcert", "-keystore", KEYSTORE, "-storetype", "PKCS12", "-alias", ALIAS, "-storepass:file", PASS_FILE],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE,
    )
    if r.returncode != 0 or len(r.stdout) < 100:
        raise SystemExit("Failed to read certificate DER from keystore")
    return r.stdout


def build_pato_bin(cert_der):
    if not os.path.isfile(APP_HTML):
        raise SystemExit("Missing " + APP_HTML + " (run build.py --install first)")
    AESGCM = _load_crypto()
    plain = open(APP_HTML, "rb").read().replace(b"\r\n", b"\n")
    key = hashlib.sha256(cert_der + SECRET).digest()
    iv = os.urandom(12)
    gz = gzip.compress(plain, 9, mtime=0)
    blob = iv + AESGCM(key).encrypt(iv, gz, None)
    # Self-verify decryption matches exact bytes and wrong cert fails
    back = gzip.decompress(AESGCM(key).decrypt(blob[:12], blob[12:], None))
    assert back == plain, "LOCK FAILED: pato.bin roundtrip mismatch"
    try:
        bad_key = hashlib.sha256(cert_der[:-1] + b"x" + SECRET).digest()
        AESGCM(bad_key).decrypt(blob[:12], blob[12:], None)
        raise SystemExit("LOCK FAILED: wrong cert decrypted pato.bin")
    except SystemExit:
        raise
    except Exception:
        pass
    assert len(plain) > 100000 and not any(t in blob for t in (b"PatoMath", b"CALC_CATALOG", b"psolv_", b"<html")), "LOCK FAILED: readable text in pato.bin"
    os.makedirs(ASSETS_DIR, exist_ok=True)
    open(ASSETS_BIN, "wb").write(blob)
    print(f"Wrote {ASSETS_BIN} ({len(blob):,} bytes, sha256={hashlib.sha256(blob).hexdigest()[:12]}...)")
    return blob


def compile_apk(jdk_home, ver_name, ver_code, blob, cert_der):
    env = os.environ.copy()
    env["JAVA_HOME"] = jdk_home
    env["ANDROID_HOME"] = SDK_DIR
    env["PATH"] = os.path.join(jdk_home, "bin") + os.pathsep + env.get("PATH", "")

    work = tempfile.mkdtemp(prefix="psolv-apk-")
    try:
        res_zip = os.path.join(work, "res.zip")
        gen_dir = os.path.join(work, "gen")
        cls_dir = os.path.join(work, "classes")
        dex_dir = os.path.join(work, "dex")
        os.makedirs(gen_dir, exist_ok=True)
        os.makedirs(cls_dir, exist_ok=True)
        os.makedirs(dex_dir, exist_ok=True)

        # 1. Compile resources with aapt2
        r1 = subprocess.run([AAPT2, "compile", "--dir", os.path.join(MAIN_DIR, "res"), "-o", res_zip], env=env, capture_output=True, text=True)
        if r1.returncode != 0:
            raise SystemExit("aapt2 compile failed:\n" + r1.stdout + r1.stderr)

        # 2. Link resources + manifest + assets (keep .bin uncompressed)
        base_apk = os.path.join(work, "base.apk")
        r2 = subprocess.run([
            AAPT2, "link",
            "-I", ANDROID_JAR,
            "--manifest", os.path.join(MAIN_DIR, "AndroidManifest.xml"),
            "-A", ASSETS_DIR,
            "-0", ".bin",
            "--min-sdk-version", "24",
            "--target-sdk-version", "35",
            "--replace-version", "--version-code", str(ver_code),
            "--version-name", ver_name,
            "--java", gen_dir,
            "-o", base_apk,
            res_zip,
        ], env=env, capture_output=True, text=True)
        if r2.returncode != 0:
            raise SystemExit("aapt2 link failed:\n" + r2.stdout + r2.stderr)

        # 3. Compile Java sources (MainActivity.java, Files.java, generated R.java)
        java_files = glob.glob(os.path.join(MAIN_DIR, "java", "**", "*.java"), recursive=True) + glob.glob(os.path.join(gen_dir, "**", "*.java"), recursive=True)
        javac = os.path.join(jdk_home, "bin", "javac.exe")
        r3 = subprocess.run([
            javac, "-source", "1.8", "-target", "1.8",
            "-Xlint:-options",
            "-classpath", ANDROID_JAR,
            "-d", cls_dir,
            *java_files,
        ], env=env, capture_output=True, text=True)
        if r3.returncode != 0:
            raise SystemExit("javac failed:\n" + r3.stdout + r3.stderr)

        # 4. Dex with d8
        class_files = glob.glob(os.path.join(cls_dir, "**", "*.class"), recursive=True)
        r4 = subprocess.run([
            D8, "--release", "--min-api", "24",
            "--lib", ANDROID_JAR,
            "--output", dex_dir,
            *class_files,
        ], env=env, capture_output=True, text=True)
        if r4.returncode != 0:
            raise SystemExit("d8 failed:\n" + r4.stdout + r4.stderr)

        # 5. Merge classes.dex into unsigned APK (preserving stored resources.arsc and assets/pato.bin)
        unsigned = os.path.join(work, "unsigned.apk")
        with zipfile.ZipFile(base_apk, "r") as zin, zipfile.ZipFile(unsigned, "w") as zout:
            for info in zin.infolist():
                zout.writestr(info, zin.read(info.filename))
            for dex in sorted(glob.glob(os.path.join(dex_dir, "*.dex"))):
                zout.write(dex, os.path.basename(dex), compress_type=zipfile.ZIP_DEFLATED)

        # 6. Zipalign + Sign with apksigner
        aligned = os.path.join(work, "aligned.apk")
        r5 = subprocess.run([ZIPALIGN, "-f", "-p", "4", unsigned, aligned], env=env, capture_output=True, text=True)
        if r5.returncode != 0:
            raise SystemExit("zipalign failed:\n" + r5.stdout + r5.stderr)

        os.makedirs(LATEST_DIR, exist_ok=True)
        final_apk = os.path.join(LATEST_DIR, f"PATOSOLVING VER {ver_name}.apk")
        r6 = subprocess.run([
            APKSIGNER, "sign",
            "--ks", KEYSTORE,
            "--ks-type", "PKCS12",
            "--ks-key-alias", ALIAS,
            "--ks-pass", "file:" + PASS_FILE,
            "--min-sdk-version", "24",
            "--out", final_apk,
            aligned,
        ], env=env, capture_output=True, text=True)
        if r6.returncode != 0:
            raise SystemExit("apksigner sign failed:\n" + r6.stdout + r6.stderr)

        idsig = final_apk + ".idsig"
        if os.path.exists(idsig):
            os.remove(idsig)

        # 7. Self-check signed APK: signature matches our cert, pato.bin matches blob, zero plain app text
        r7 = subprocess.run([APKSIGNER, "verify", "--print-certs", final_apk], env=env, capture_output=True, text=True)
        cert_sha = hashlib.sha256(cert_der).hexdigest()
        if r7.returncode != 0 or cert_sha not in r7.stdout.replace(":", "").lower():
            os.remove(final_apk)
            raise SystemExit("LOCK FAILED: signed APK failed apksigner verify:\n" + r7.stdout + r7.stderr)

        with zipfile.ZipFile(final_apk, "r") as zf:
            if zf.read("assets/pato.bin") != blob:
                os.remove(final_apk)
                raise SystemExit("LOCK FAILED: assets/pato.bin mismatch inside APK")
            for n in zf.namelist():
                if n.endswith((".html", ".htm")):
                    os.remove(final_apk)
                    raise SystemExit("LOCK FAILED: HTML file found inside APK: " + n)
                raw = zf.read(n)
                if any(t in raw for t in (b"PatoMath", b"CALC_CATALOG", b"PatoDrills", b"psolv_settings_v1")):
                    os.remove(final_apk)
                    raise SystemExit("LOCK FAILED: readable app source found in APK entry: " + n)

        apk_sha = hashlib.sha256(open(final_apk, "rb").read()).hexdigest()
        print(f"Signed & verified {final_apk} ({os.path.getsize(final_apk):,} bytes, sha256={apk_sha[:12]}...)")
        print(f"Certificate SHA-256: {cert_sha}")
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    ver, code = sys.argv[1], int(sys.argv[2])
    jdk = find_jdk()
    ensure_keystore(jdk)
    cert = export_cert_der(jdk)
    blob = build_pato_bin(cert)
    compile_apk(jdk, ver, code, blob, cert)
