package com.benz.patosolving;

import android.Manifest;
import android.annotation.TargetApi;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Rect;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.Display;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.GZIPInputStream;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.json.JSONObject;

/**
 * PatoSolving Native Android Shell 78 (com.benz.patosolving).
 * Matches PatoCOPAR / PatoSound battle-tested edge-to-edge lifecycle:
 * - AES-256-GCM(gzip(html)) encrypted assets/pato.bin bound to this app's signing certificate
 * - Automatic OTA update rollback if bootOk() is not called
 * - 120Hz display refresh rate, 4-inset display cutout bridge, FLAG_SECURE privacy toggle
 * - Predictive back (Android 13+ OnBackInvokedCallback) -> window.patoBack()
 * - In-app OTA (pato.bin) and APK updater with progress callbacks to window.patoUpProg(...)
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String HOME = "https://appassets.androidplatform.net/index.html";
    static final String OTA_BASE = "https://benzanthonydp.github.io/patosolving/";
    static final int PICK = 1, NOTIF = 3;
    static final long OTA_MAX = 15L << 20, APK_MAX = 60L << 20;

    WebView web;
    SharedPreferences prefs, store; // store: a second copy of everything the page saves
    boolean pendingApk;
    static volatile boolean visible;
    static long goneAt;
    final ExecutorService io = Executors.newSingleThreadExecutor();
    final ExecutorService updIo = Executors.newSingleThreadExecutor();
    volatile boolean updBusy;
    ValueCallback<Uri[]> picked;
    volatile String insetsJson = "{\"t\":0,\"b\":0,\"l\":0,\"r\":0,\"cw\":0,\"ch\":0,\"cx\":0,\"cy\":0,\"kind\":\"flat\",\"nav\":\"pill\"}";
    byte[] page;
    boolean pageTried, loaded, usingOta, openUpdate;
    int barColor = 0xfff7f5ef;
    Runnable unregisterBack;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        WebView.setWebContentsDebuggingEnabled(false);
        prefs = getSharedPreferences("patosolving", MODE_PRIVATE);
        store = getSharedPreferences("patostore", MODE_PRIVATE);
        if (prefs.getBoolean("secure", false)) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        }
        io.execute(this::page);

        enableEdgeToEdge();
        requestHighRefreshRate();
        setBars(parseColor(prefs.getString("barColor", "#f7f5ef"), 0xfff7f5ef), prefs.getBoolean("barLight", true));
        noContrast();

        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        if (Build.VERSION.SDK_INT >= 26) {
            try { web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false); } catch (Throwable ignore) {}
        }
        web.setBackgroundColor(Color.TRANSPARENT);
        root.setForeground(new ColorDrawable(prefs.getBoolean("barLight", true) ? 0xfff7f5ef : 0xff111512)); // the plain color until the page has drawn
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        root.setOnApplyWindowInsetsListener((v, in) -> {
            float d = getResources().getDisplayMetrics().density;
            if (d <= 0f) d = 1f;
            int topPx, botPx, leftPx, rightPx, imePadPx = 0;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets sb = in.getInsets(WindowInsets.Type.statusBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets nb = in.getInsets(WindowInsets.Type.navigationBars());
                android.graphics.Insets ime = in.getInsets(WindowInsets.Type.ime());
                topPx = sb.top;
                leftPx = Math.max(sb.left, nb.left);
                rightPx = Math.max(sb.right, nb.right);
                botPx = nb.bottom;
                imePadPx = Math.max(0, ime.bottom - nb.bottom);
            } else {
                topPx = in.getSystemWindowInsetTop();
                int rawBot = in.getSystemWindowInsetBottom();
                leftPx = in.getSystemWindowInsetLeft();
                rightPx = in.getSystemWindowInsetRight();
                if (Math.round(rawBot / d) > 120) { imePadPx = rawBot; botPx = 0; }
                else { botPx = rawBot; }
            }
            v.setPadding(0, 0, 0, imePadPx);
            int cw = 0, ch = 0, cx = 0, cy = 0;
            String kind = "flat";
            if (Build.VERSION.SDK_INT >= 28) {
                DisplayCutout c = in.getDisplayCutout();
                if (c != null) {
                    topPx = Math.max(topPx, c.getSafeInsetTop());
                    botPx = Math.max(botPx, c.getSafeInsetBottom());
                    leftPx = Math.max(leftPx, c.getSafeInsetLeft());
                    rightPx = Math.max(rightPx, c.getSafeInsetRight());
                    java.util.List<Rect> rects = c.getBoundingRects();
                    if (rects != null && !rects.isEmpty()) {
                        Rect rc = rects.get(0);
                        cw = Math.round(rc.width() / d); ch = Math.round(rc.height() / d);
                        cx = Math.round(rc.left / d); cy = Math.round(rc.top / d);
                        kind = Math.min(cw, ch) <= 56 ? "punch" : "notch";
                    }
                }
            }
            int tDp = Math.round(topPx / d), bDp = Math.round(botPx / d), lDp = Math.round(leftPx / d), rDp = Math.round(rightPx / d);
            int maxNavEdge = Math.max(bDp, Math.max(lDp, rDp));
            String navMode = (bDp >= 36 || (bDp == 0 && maxNavEdge >= 42)) ? "3btn" : "pill";
            insetsJson = "{\"t\":" + tDp + ",\"b\":" + bDp + ",\"l\":" + lDp + ",\"r\":" + rDp
                + ",\"cw\":" + cw + ",\"ch\":" + ch + ",\"cx\":" + cx + ",\"cy\":" + cy
                + ",\"kind\":\"" + kind + "\",\"nav\":\"" + navMode + "\"}";
            if (loaded) js("window.__patoSetInsets&&window.__patoSetInsets(" + insetsJson + ")");
            return in;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(100);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.addJavascriptInterface(new Bridge(), "PatoAndroid");

        UpdateJob.schedule(this);
        UpdateJob.clear(this);
        openUpdate = state == null && wantsUpdate(getIntent());
        if (state != null) web.restoreState(state);
        if (web.getUrl() == null) web.loadUrl(HOME);
        if (Build.VERSION.SDK_INT >= 33) {
            try { unregisterBack = Back33.register(this, this::handleBack); } catch (Throwable ignore) {}
        }
    }

    /** The plain color lies on top of the page until the page has really drawn. */
    static void drawn(final WebView v) {
        v.postVisualStateCallback(0, new WebView.VisualStateCallback() {
            @Override public void onComplete(long id) { uncover(v); }
        });
    }

    static void uncover(WebView v) {
        if (v.getParent() != null) ((View) v.getParent()).setForeground(null);
    }

    /** Unique PatoSolving 32-byte XOR secret (must match SIGN_SOLVING_SHELL78.py byte-for-byte). */
    static byte[] secret() {
        byte[] a = {
            (byte) 0x7a, (byte) 0xc3, 0x19, (byte) 0xe4, 0x52, (byte) 0x8b, 0x0f, (byte) 0xd6,
            0x41, (byte) 0x9e, (byte) 0xb7, 0x2c, 0x65, (byte) 0xf0, 0x38, (byte) 0xa9,
            (byte) 0xd1, 0x47, (byte) 0x83, 0x5e, (byte) 0xc9, 0x12, (byte) 0xfa, 0x64,
            0x0b, (byte) 0xb8, 0x76, (byte) 0xe2, 0x3d, (byte) 0x95, 0x4c, (byte) 0xab
        };
        byte[] b = {
            0x33, 0x56, (byte) 0x8d, 0x21, (byte) 0xc4, 0x1f, (byte) 0x98, 0x42,
            (byte) 0xd5, 0x0a, 0x63, (byte) 0xb8, (byte) 0xf1, 0x27, (byte) 0x84, 0x5e,
            0x19, (byte) 0xa2, 0x4f, (byte) 0xc7, 0x30, (byte) 0x86, 0x5b, (byte) 0xd3,
            (byte) 0x9e, 0x24, (byte) 0xe1, 0x17, (byte) 0x68, 0x4b, (byte) 0xc9, 0x32
        };
        byte[] o = new byte[a.length];
        for (int i = 0; i < a.length; i++) o[i] = (byte) (a[i] ^ b[i]);
        return o;
    }

    static byte[] readAll(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
            return o.toByteArray();
        } finally { in.close(); }
    }

    @SuppressWarnings("deprecation")
    int installedCode() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Throwable e) { return 0; }
    }

    File otaFile() {
        File d = new File(getFilesDir(), "ota");
        d.mkdirs();
        return new File(d, "pato.bin");
    }

    @SuppressWarnings("deprecation")
    byte[] decryptBlob(byte[] blob) throws Exception {
        if (blob == null || blob.length < 40) return null;
        android.content.pm.Signature[] sig = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_SIGNATURES).signatures;
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        md.update(sig[0].toByteArray());
        md.update(secret());
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(md.digest(), "AES"), new GCMParameterSpec(128, blob, 0, 12));
        byte[] out = readAll(new GZIPInputStream(new ByteArrayInputStream(c.doFinal(blob, 12, blob.length - 12))));
        return out != null && out.length >= 1000 ? out : null;
    }

    synchronized byte[] page() {
        if (page != null || pageTried) return page;
        pageTried = true;
        usingOta = false;
        try {
            File ota = otaFile();
            if (ota.isFile() && installedCode() > prefs.getInt("ota_base_code", 0)) {
                ota.delete();
                prefs.edit().remove("ota_pending").apply();
            }
            if (ota.isFile()) {
                int pending = prefs.getInt("ota_pending", 0);
                if (pending >= 2) {
                    // Rollback OTA that failed to call bootOk() twice
                    ota.delete();
                    prefs.edit().remove("ota_pending").apply();
                } else {
                    try {
                        byte[] ob = decryptBlob(readAll(new FileInputStream(ota)));
                        if (ob != null) {
                            if (pending > 0) prefs.edit().putInt("ota_pending", pending + 1).apply();
                            usingOta = true;
                            page = ob;
                            return page;
                        }
                    } catch (Throwable ignore) {
                        ota.delete();
                        prefs.edit().remove("ota_pending").apply();
                    }
                }
            }
            page = decryptBlob(readAll(getAssets().open("pato.bin")));
        } catch (Throwable e) {
            page = null;
        }
        return page;
    }

    static String sha256Hex(byte[] data) throws Exception {
        byte[] d = MessageDigest.getInstance("SHA-256").digest(data);
        StringBuilder sb = new StringBuilder(64);
        for (byte b : d) sb.append(String.format("%02x", b & 0xff));
        return sb.toString();
    }

    static boolean allowedUpdateUrl(String u) {
        return u != null && u.startsWith(OTA_BASE);
    }

    void reportProg(String kind, int pct, String state) {
        js("window.patoUpProg&&window.patoUpProg(\"" + kind + "\"," + pct + ",\"" + state + "\")");
    }

    static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.emptyMap(), new ByteArrayInputStream("Not found".getBytes()));
    }

    static final String BROKEN = "<!doctype html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f5ef;color:#1c211d;font:16px/1.5 sans-serif;text-align:center;padding:24px}</style></head><body><div><b>This copy of PatoSolving cannot start.</b><p>Please install the official app.</p></div></body></html>";

    class Client extends WebViewClient {
        /* the page's own process stopped (little memory): open it again, but not in a circle */
        @TargetApi(26)
        @Override public boolean onRenderProcessGone(final WebView v, RenderProcessGoneDetail d) {
            long now = SystemClock.elapsedRealtime();
            if (goneAt != 0 && now - goneAt < 20000) return false;
            goneAt = now;
            if (web == v) web = null;
            try { ViewGroup p = (ViewGroup) v.getParent(); if (p != null) p.removeView(v); } catch (Throwable ignore) {}
            try { v.destroy(); } catch (Throwable ignore) {}
            if (visible && !isFinishing()) recreate();
            return true;
        }

        @Override public void onPageFinished(WebView v, String url) {
            loaded = true;
            drawn(v);
            v.postDelayed(() -> uncover(v), 3000);
            js("window.__patoSetInsets&&window.__patoSetInsets(" + insetsJson + ")");
            if (openUpdate) { openUpdate = false; js("window.patoOpen&&window.patoOpen('update')"); }
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (u == null || !"https".equalsIgnoreCase(u.getScheme()) || !HOST.equals(u.getHost())) return null;
            String p = u.getPath();
            if (p == null || p.isEmpty() || p.equals("/") || p.equals("/index.html")) {
                byte[] b = page();
                Map<String, String> h = new HashMap<>();
                h.put("Cache-Control", "no-store");
                if (b == null) b = BROKEN.getBytes(java.nio.charset.StandardCharsets.UTF_8);
                return new WebResourceResponse("text/html", "utf-8", 200, "OK", h, new ByteArrayInputStream(b));
            }
            return notFound();
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (u != null && "https".equalsIgnoreCase(u.getScheme()) && HOST.equals(u.getHost())) return false;
            String sch = u == null ? "" : String.valueOf(u.getScheme()).toLowerCase(java.util.Locale.US);
            if ("https".equals(sch) || "http".equals(sch)) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignore) {}
            }
            return true;
        }
    }

    class Chrome extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (picked != null) picked.onReceiveValue(null);
            picked = cb;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            String[] types = p.getAcceptTypes();
            String mime = "image/*";
            if (types != null) {
                for (String t : types) {
                    if (t != null && !t.isEmpty()) { mime = t; break; }
                }
            }
            i.setType(mime);
            try {
                startActivityForResult(Intent.createChooser(i, "Select photo"), PICK);
            } catch (ActivityNotFoundException e) {
                picked = null;
                cb.onReceiveValue(null);
            }
            return true;
        }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == PICK && picked != null) {
            ValueCallback<Uri[]> cb = picked;
            picked = null;
            if (result != RESULT_OK || data == null) { cb.onReceiveValue(null); return; }
            if (data.getData() != null) cb.onReceiveValue(new Uri[]{data.getData()});
            else cb.onReceiveValue(null);
        }
    }

    byte[] downloadWithProgress(String urlStr, String kind, long max) throws Exception {
        reportProg(kind, 2, "connecting");
        HttpURLConnection c = (HttpURLConnection) new URL(urlStr).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setRequestProperty("Cache-Control", "no-cache");
        if (c.getResponseCode() < 200 || c.getResponseCode() >= 300) throw new IOException("http");
        if (!allowedUpdateUrl(String.valueOf(c.getURL()))) throw new IOException("origin");
        long total = c.getContentLengthLong();
        if (total > max) throw new IOException("too big");
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[32768];
        long got = 0;
        int lastPct = 2;
        try (InputStream in = c.getInputStream()) {
            int n;
            while ((n = in.read(buf)) > 0) {
                o.write(buf, 0, n);
                got += n;
                if (got > max) throw new IOException("too big");
                if (total > 0) {
                    int pct = Math.min(96, Math.max(5, (int) ((got * 96L) / total)));
                    if (pct >= lastPct + 4) { lastPct = pct; reportProg(kind, pct, "downloading"); }
                }
            }
        }
        return o.toByteArray();
    }

    class Bridge {
        @JavascriptInterface public void setBars(String hex, boolean light) {
            prefs.edit().putString("barColor", hex).putBoolean("barLight", light).apply();
            runOnUiThread(() -> MainActivity.this.setBars(parseColor(hex, barColor), light));
        }

        @JavascriptInterface public void bars(String hex, boolean light) { setBars(hex, light); }

        @JavascriptInterface public void setBarIcons(boolean light) {
            prefs.edit().putBoolean("barLight", light).apply();
            runOnUiThread(() -> MainActivity.this.light(light));
        }

        @JavascriptInterface public String getInsets() { return insetsJson; }

        @JavascriptInterface public boolean isDark() {
            int ui = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            return ui == Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface public boolean isSecure() { return prefs.getBoolean("secure", false); }

        @JavascriptInterface public void setSecure(boolean on) {
            prefs.edit().putBoolean("secure", on).apply();
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            });
        }

        @JavascriptInterface public void keepOn(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface public void drawn() { runOnUiThread(() -> { if (web != null) MainActivity.drawn(web); }); }

        /* one time only: Android 13 and newer shows no notice at all before the student says yes */
        @JavascriptInterface public void askNotifyOnce() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT < 33 || prefs.getBoolean("askedNotify", false) || UpdateJob.canNotify(MainActivity.this)) return;
                prefs.edit().putBoolean("askedNotify", true).apply();
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIF);
            });
        }

        @JavascriptInterface public void keep(String k, String v) { io.execute(() -> store.edit().putString(k, v).commit()); }

        @JavascriptInterface public void drop(String k) { io.execute(() -> store.edit().remove(k).commit()); }

        @JavascriptInterface public void dropAll() { io.execute(() -> store.edit().clear().commit()); }

        @JavascriptInterface public String dump() {
            JSONObject o = new JSONObject();
            try { for (Map.Entry<String, ?> e : store.getAll().entrySet()) o.put(e.getKey(), String.valueOf(e.getValue())); } catch (Exception ignore) {}
            return o.toString();
        }

        @JavascriptInterface public int shellCode() { return installedCode(); }

        @JavascriptInterface public void bootOk() {
            if (usingOta) prefs.edit().putInt("ota_pending", 0).apply();
        }

        @JavascriptInterface public boolean otaUpdate(String urlStr, String expectedSha, String ver) {
            if (updBusy || !allowedUpdateUrl(urlStr) || expectedSha == null || !expectedSha.matches("[0-9a-fA-F]{64}")) return false;
            updBusy = true;
            updIo.execute(() -> {
                try {
                    byte[] raw = downloadWithProgress(urlStr, "ota", OTA_MAX);
                    reportProg("ota", 98, "verifying");
                    if (!expectedSha.equalsIgnoreCase(sha256Hex(raw))) {
                        throw new IOException("sha");
                    }
                    if (decryptBlob(raw) == null) throw new IOException("decrypt");
                    File tmp = new File(getFilesDir(), "ota/pato.tmp");
                    tmp.getParentFile().mkdirs();
                    try (FileOutputStream os = new FileOutputStream(tmp)) { os.write(raw); }
                    if (!tmp.renameTo(otaFile())) throw new IOException("rename");
                    prefs.edit().putString("ota_ver", ver).putInt("ota_base_code", installedCode()).putInt("ota_pending", 1).apply();
                    reportProg("ota", 100, "reloading");
                    runOnUiThread(() -> { page = null; pageTried = false; web.loadUrl(HOME); });
                } catch (Throwable ignore) {
                    reportProg("ota", 0, "error");
                } finally { updBusy = false; }
            });
            return true;
        }

        @JavascriptInterface public boolean installApk(String urlStr, String expectedSha) {
            if (updBusy || !allowedUpdateUrl(urlStr) || expectedSha == null || !expectedSha.matches("[0-9a-fA-F]{64}")) return false;
            updBusy = true;
            updIo.execute(() -> {
                try {
                    byte[] raw = downloadWithProgress(urlStr, "apk", APK_MAX);
                    reportProg("apk", 98, "verifying");
                    if (!expectedSha.equalsIgnoreCase(sha256Hex(raw))) {
                        throw new IOException("sha");
                    }
                    File d = Files.dir(MainActivity.this);
                    d.mkdirs();
                    File apk = new File(d, "patosolving-update.apk");
                    try (FileOutputStream os = new FileOutputStream(apk)) { os.write(raw); }
                    runOnUiThread(() -> {
                        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                            pendingApk = true;
                            reportProg("apk", 98, "permission");
                            try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); }
                            catch (Throwable e) { pendingApk = false; reportProg("apk", 0, "error"); }
                        } else openInstaller();
                    });
                } catch (Throwable ignore) {
                    reportProg("apk", 0, "error");
                } finally { updBusy = false; }
            });
            return true;
        }
    }

    /** Android's own install window. The student always says yes there. */
    void openInstaller() {
        try {
            Uri u = new Uri.Builder().scheme("content").authority(getPackageName() + ".files").appendPath("patosolving-update.apk").build();
            Intent it = new Intent(Intent.ACTION_VIEW);
            it.setDataAndType(u, "application/vnd.android.package-archive");
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(it);
            reportProg("apk", 100, "installer");
        } catch (Throwable e) { reportProg("apk", 0, "error"); }
    }

    void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    void handleBack() {
        if (web == null || !loaded) { finish(); return; }
        web.evaluateJavascript("((window.patoBack&&window.patoBack())||(window.__patoBack&&window.__patoBack()))?'1':'0'", v -> {
            if ("\"1\"".equals(v)) return;
            finish();
        });
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        try { getWindow().getDecorView().requestApplyInsets(); } catch (Throwable ignore) {}
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) requestHighRefreshRate();
    }

    /* opened from the update notice, not from the list of recent apps, which would send the same intent again */
    static boolean wantsUpdate(Intent i) {
        return i != null && "update".equals(i.getStringExtra("open")) && (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0;
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (!wantsUpdate(i)) return;
        UpdateJob.clear(this);
        if (loaded) js("window.patoOpen&&window.patoOpen('update')"); else openUpdate = true;
    }

    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onResume() { super.onResume(); requestHighRefreshRate(); if (web != null) web.onResume();
        if (pendingApk && Build.VERSION.SDK_INT >= 26 && getPackageManager().canRequestPackageInstalls()) { pendingApk = false; openInstaller(); }
    }
    @Override protected void onStart() { super.onStart(); visible = true; }
    @Override protected void onStop() { visible = false; super.onStop(); }
    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); if (web != null) web.saveState(out); }

    @Override @SuppressWarnings("deprecation")
    public void onBackPressed() { handleBack(); }

    @Override
    protected void onDestroy() {
        if (unregisterBack != null) { unregisterBack.run(); unregisterBack = null; }
        if (web != null) {
            try { web.removeJavascriptInterface("PatoAndroid"); } catch (Throwable ignore) {}
            try {
                ViewGroup p = (ViewGroup) web.getParent();
                if (p != null) p.removeView(web);
            } catch (Throwable ignore) {}
            web.destroy(); web = null;
        }
        io.shutdown();
        updIo.shutdown();
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    void enableEdgeToEdge() {
        try {
            Window w = getWindow();
            w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            w.setStatusBarColor(Color.TRANSPARENT);
            w.setNavigationBarColor(Color.TRANSPARENT);
            if (Build.VERSION.SDK_INT >= 30) {
                w.setDecorFitsSystemWindows(false);
                WindowManager.LayoutParams lp = w.getAttributes();
                lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
                w.setAttributes(lp);
            } else {
                if (Build.VERSION.SDK_INT >= 28) {
                    WindowManager.LayoutParams lp = w.getAttributes();
                    lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                    w.setAttributes(lp);
                }
                View d = w.getDecorView();
                d.setSystemUiVisibility(d.getSystemUiVisibility() | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
            }
        } catch (Throwable ignore) {}
    }

    @SuppressWarnings("deprecation")
    void requestHighRefreshRate() {
        try {
            Window w = getWindow();
            if (w == null) return;
            Display d = (Build.VERSION.SDK_INT >= 30) ? getDisplay() : null;
            if (d == null) d = getWindowManager().getDefaultDisplay();
            if (d != null) {
                Display.Mode cur = d.getMode();
                Display.Mode[] modes = d.getSupportedModes();
                Display.Mode best = cur;
                if (cur != null && modes != null) {
                    int pw = cur.getPhysicalWidth(), ph = cur.getPhysicalHeight();
                    for (Display.Mode m : modes) {
                        if (m.getPhysicalWidth() == pw && m.getPhysicalHeight() == ph && m.getRefreshRate() > best.getRefreshRate()) best = m;
                    }
                }
                WindowManager.LayoutParams lp = w.getAttributes();
                if (best != null) {
                    lp.preferredDisplayModeId = best.getModeId();
                    lp.preferredRefreshRate = best.getRefreshRate();
                } else {
                    lp.preferredRefreshRate = 120f;
                }
                w.setAttributes(lp);
            }
            if (Build.VERSION.SDK_INT >= 35) {
                w.setFrameRateBoostOnTouchEnabled(true);
            }
        } catch (Throwable ignore) {}
    }

    @SuppressWarnings("deprecation")
    void paint(int c) {
        try {
            Window w = getWindow();
            w.setBackgroundDrawable(new ColorDrawable(c));
            w.setStatusBarColor(Color.TRANSPARENT);
            w.setNavigationBarColor(Color.TRANSPARENT);
            barColor = c;
        } catch (Throwable ignore) {}
    }

    @SuppressWarnings("deprecation")
    void light(boolean on) {
        try {
            Window w = getWindow();
            View d = w.getDecorView();
            int f = d.getSystemUiVisibility();
            f = on ? (f | 0x2010) : (f & ~0x2010);
            if (Build.VERSION.SDK_INT < 30) {
                f |= View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            }
            d.setSystemUiVisibility(f);
            if (Build.VERSION.SDK_INT >= 30 && w.getInsetsController() != null) {
                w.getInsetsController().setSystemBarsAppearance(on ? 24 : 0, 24);
            }
        } catch (Throwable ignore) {}
    }

    void setBars(int color, boolean lightIcons) {
        paint(color);
        light(lightIcons);
    }

    void noContrast() {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                getWindow().setNavigationBarContrastEnforced(false);
                getWindow().setStatusBarContrastEnforced(false);
            }
        } catch (Throwable ignore) {}
    }

    static int parseColor(String hex, int fallback) {
        try { return Color.parseColor(hex); } catch (Throwable e) { return fallback; }
    }

    @TargetApi(33)
    static final class Back33 {
        static Runnable register(Activity a, Runnable fn) {
            OnBackInvokedDispatcher d = a.getOnBackInvokedDispatcher();
            if (d == null) return null;
            OnBackInvokedCallback cb = fn::run;
            d.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, cb);
            return () -> d.unregisterOnBackInvokedCallback(cb);
        }
    }
}
