/* ===== PATOSOLVING WEB BUILD ONLY (iPhone, iPad & Desktop PWA) ===== */
(function(){
  window.__patoWeb = true;
  window.__patoApplyUpdate = () => location.reload();
  const sw = "serviceWorker" in navigator;
  const host = location.hostname;
  const secure = location.protocol === "https:" || (location.protocol === "http:" && (host === "localhost" || host === "127.0.0.1" || host === "[::1]"));
  const standalone = () => navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const inject = css => { const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); };
  inject(".wb{position:fixed;left:50%;transform:translateX(-50%);width:min(440px,calc(100% - 24px));z-index:70;user-select:none;-webkit-user-select:none;background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:12px 14px;display:grid;gap:10px;box-shadow:var(--shadow);color:var(--ink)}"
    + ".wb-up{bottom:calc(96px + env(safe-area-inset-bottom,0px));grid-template-columns:auto 1fr auto auto;align-items:center;gap:10px}body:has(.sheet) .wb-up,body:has(.wb-note) .wb-up{display:none}"
    + ".wb-note{bottom:calc(96px + env(safe-area-inset-bottom,0px))}"
    + ".wb .ic{color:var(--accent)}.wb b{display:block}.wb small{display:block;color:var(--muted);font-size:.86rem;line-height:1.35}"
    + ".wb-h{display:flex;gap:10px;align-items:flex-start}.wb-r{display:flex;gap:8px;justify-content:flex-end}"
    + ".wb .wb-b{min-height:42px;padding:8px 16px;border-radius:999px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-weight:600;cursor:pointer}"
    + ".wb .wb-s{background:color-mix(in srgb,var(--accent) 16%,var(--paper));border-color:var(--accent);color:var(--btn-ink,var(--accent))}");

  const getSet = () => (typeof settings === "object" && settings ? settings : null);
  const putSet = () => { try { if (typeof saveSet === "function") saveSet(); } catch (_) {} };
  const svgIcon = name => {
    try { if (typeof ico === "function" && typeof IC === "object" && IC && IC[name]) return ico(IC[name]); } catch (_) {}
    return '<svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>';
  };

  try {
    const st = getSet();
    if (st && !st.persistAsked && navigator.storage && navigator.storage.persist) {
      st.persistAsked = true;
      putSet();
      navigator.storage.persist().catch(() => {});
    }
  } catch (_) {}

  const ua = navigator.userAgent || "";
  const iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
  const safari = iOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  const st0 = getSet();
  if (safari && !standalone() && (!st0 || !st0.iosNoteSeen)) {
    let tries = 0;
    const tm = setInterval(() => {
      if (document.querySelector(".wb-up") || ++tries > 40) { if (tries > 40) clearInterval(tm); return; }
      const wr = document.getElementById("wel-root");
      const gr = document.getElementById("gate-root");
      if (document.querySelector(".wb-note") || (wr && wr.firstChild) || (gr && gr.firstChild) || document.querySelector(".sheet")) return;
      clearInterval(tm);
      const c = document.createElement("div");
      c.className = "wb wb-note"; c.setAttribute("role", "region"); c.setAttribute("aria-label", "Add to Home Screen");
      const done = () => { const st = getSet(); if (st) { st.iosNoteSeen = true; putSet(); } c.remove(); };
      const draw = hint => {
        c.innerHTML = '<div class="wb-h">' + svgIcon("shield") + '<div><b>Add to Home Screen</b><small>' + (hint ? "Tap Share, then Add to Home Screen" : "Opens like an app and keeps your calculations offline.") + '</small></div></div>'
          + '<div class="wb-r">' + (hint ? "" : '<button type="button" class="wb-b" data-a="later">Later</button>') + '<button type="button" class="wb-b wb-s" data-a="' + (hint ? "ok" : "show") + '">' + (hint ? "Got it" : "Show me") + "</button></div>";
      };
      draw(false);
      c.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; if (b.dataset.a === "show") draw(true); else done(); });
      document.body.appendChild(c);
    }, 1500);
  }

  if (sw && secure) {
    let ubar = null, reloading = false;
    const showBar = worker => {
      if (ubar || !worker) return;
      ubar = document.createElement("div"); ubar.className = "wb wb-up"; ubar.setAttribute("role", "status");
      ubar.innerHTML = svgIcon("dn") + '<b>New version ready</b><button type="button" class="wb-b" id="wb-later">Later</button><button type="button" class="wb-b wb-s" id="wb-update">Update</button>';
      document.body.appendChild(ubar);
      ubar.querySelector("#wb-later").addEventListener("click", () => ubar.remove());
      ubar.querySelector("#wb-update").addEventListener("click", () => {
        reloading = true; worker.postMessage({ type: "SKIP_WAITING" });
        setTimeout(() => { if (reloading) location.reload(); }, 2500);
      });
    };
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloading) { reloading = false; location.reload(); } });
    window.__patoApplyUpdate = () => {
      const reg = window.__patoSw;
      if (!reg) { location.reload(); return; }
      let done = false, timer = 0;
      const go = w => {
        if (done) return; done = true; clearTimeout(timer);
        if (!w) { location.reload(); return; }
        reloading = true; w.postMessage({ type: "SKIP_WAITING" });
        setTimeout(() => { if (reloading) location.reload(); }, 2500);
      };
      const watch = w => {
        const chk = () => { if (w.state === "installed") go(reg.waiting || w); else if (w.state === "redundant") go(null); };
        w.addEventListener("statechange", chk); chk();
      };
      if (reg.waiting) { go(reg.waiting); return; }
      timer = setTimeout(() => go(reg.waiting || null), 10000);
      reg.addEventListener("updatefound", () => { if (reg.installing) watch(reg.installing); });
      reg.update().then(() => { if (reg.waiting) go(reg.waiting); else if (reg.installing) watch(reg.installing); else go(null); }, () => go(null));
    };
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).then(reg => {
        const watch = w => { w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) showBar(reg.waiting || w); }); };
        if (reg.waiting && navigator.serviceWorker.controller) showBar(reg.waiting);
        reg.addEventListener("updatefound", () => { if (reg.installing) watch(reg.installing); });
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
        window.__patoSw = reg;
      }).catch(() => {});
    });
  }
})();
