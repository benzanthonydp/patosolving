/* sol0.js: the phone shell. It runs before everything else. */

/* the Android shell keeps a second copy of the progress. It wins at start, so a cleared browser store loses nothing */
const SHELL = window.PatoAndroid || null;
if (SHELL && SHELL.dump) try {
  const L = localStorage, kept = JSON.parse(SHELL.dump() || "{}"), P = Storage.prototype, set = P.setItem, del = P.removeItem, clr = P.clear;
  Object.keys(kept).forEach(k => { if (L.getItem(k) !== kept[k]) L.setItem(k, kept[k]); });
  for (let i = 0; i < L.length; i++) { const k = L.key(i); if (!(k in kept)) SHELL.keep(k, L.getItem(k)); }
  P.setItem = function (k, v) { set.call(this, k, v); if (this === L) try { SHELL.keep(String(k), String(v)); } catch (_) {} };
  P.removeItem = function (k) { del.call(this, k); if (this === L) try { SHELL.drop(String(k)); } catch (_) {} };
  P.clear = function () { clr.call(this); if (this === L) try { SHELL.dropAll(); } catch (_) {} };
} catch (_) {}

/* a slow signal must not wait forever: after ms it counts as no signal */
async function fetchT(u, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { cache: "no-store", signal: c.signal }); if (!r.ok) throw 0; return new Response(await r.blob()); } finally { clearTimeout(t); } }

window.patoBack = () => keyBack();
window.patoOpen = p => { tourEnd(); $("#wel-root").innerHTML = ""; if (p === "update") checkUpdate(); return true; };

/* ---------- update inside the app ---------- */
const UPT = { downloading: "Downloading", verifying: "Checking the file", reloading: "Opening the new version", permission: "Allow installing, then come back", installer: "Opening the installer", closing: "Installing. PatoSolving closes now. Open it again in a moment." };
window.patoUpProg = (kind, pct, st) => {
  if (st === "error") { closeSheet(true); toast("The update did not finish. Try again later.", "bad"); return; }
  let b = $("#up-bar"); if (!b) { openSheet("Updating", `<div class="acard-gap"><p class="note nx-0" id="up-tx" role="status"></p><div class="hd-q-bar"><i id="up-bar" style="--p:0"></i></div></div>`); b = $("#up-bar"); }
  b.style.setProperty("--p", Math.max(0, Math.min(100, +pct || 0)) / 100); $("#up-tx").textContent = UPT[st] || "Updating"; if (st === "installer") setTimeout(() => closeSheet(), 3500);
};
function runUpdate(m) {
  if (window.__psWeb) { webUpdate(); return; }
  try {
    if (SHELL && m.ota && m.otaSha && !(+m.shellMin > +SHELL.shellCode()) && SHELL.otaUpdate(m.ota, m.otaSha, m.version)) { window.patoUpProg("ota", 1, "downloading"); return; }
    if (SHELL && m.apk && m.apkSha && SHELL.installApk(m.apk, m.apkSha)) { window.patoUpProg("apk", 1, "downloading"); return; }
  } catch (_) {}
  location.href = APK_URL;
}
/* iPhone and browser: the service worker gets the new page, then the app opens it. Without this it is there at the next start */
async function webUpdate() {
  const sw = navigator.serviceWorker, reg = sw && await sw.getRegistration().catch(() => null); if (!reg) { location.reload(); return; }
  window.patoUpProg("web", 40, "downloading"); let did = 0; const again = () => { if (!did++) location.reload(); }; sw.addEventListener("controllerchange", again);
  try { await reg.update(); } catch (_) {}
  const w = reg.waiting || reg.installing; if (!w) { again(); return; } const go = () => { w.postMessage({ type: "SKIP_WAITING" }); setTimeout(again, 2500); };
  if (w.state === "installed") go(); else w.addEventListener("statechange", () => { if (w.state === "installed") go(); else if (w.state === "redundant") again(); });
}
