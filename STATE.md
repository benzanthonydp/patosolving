# PatoSolving State (`STATE.md`)

Updated: 2026-12-28 (1.0.0 LIVE on GitHub Pages + Private Source Repo Created)
Active version: `1.0.0` (`com.benz.patosolving`)
Status: **LIVE ON GITHUB PAGES (`https://benzanthonydp.github.io/patosolving/`)**
- Public Live PWA Repo: `https://github.com/benzanthonydp/patosolving` (locked `WEB RELEASE/` only, HTTPS enforced)
- Private Source Repo: `https://github.com/benzanthonydp/PATOSOLVING-SRC` (clean source, zero PDFs/keys)

## What Changed (100% Verified)
- **3 Bottom Tabs (`Dose`, `IV`, `Drills`) + `+` Tools Sheet:** Dedicated `Dose` tab (18 formulas across `Dose`, `Pedia`, `OB & Scores`) and `IV` tab (17 formulas across `Rates`, `Drips`, `Fluids`) with independent persisted state, plus `+` FAB launching a clean 2x2 Velvet Waterfall Tools sheet (`Basic Math`, `Converter`, `Drip Tapper`, `Reference`). Drugs section stays completely deleted (`drugs_core.js` & `slv3.js` absent).
- **Live Interactive Visual Formula Layouts (7 Templates across all 35 Calculators):** Real algebraic fraction bars (`D/H x Q`, `(Vol x DF)/Time`, `sqrt`, drip chains, weight range bars) with tappable `.eq-slot` variable boxes, inline unit pickers, mode-aware conditional slots, collapsible `+ Drug` focus-safe text input, anti-stale answer clear, triggered-only `--pop` Safety Holds, 1-tap `Steps` proof sheet, and compact tactile keypad (fits cleanly above bottom bar even at `360x740`).
- **Orange Duck-Holding-Calculator Logo:** Pixel-art nurse duck holding a portrait calculator on vibrant Orange gradient wired into `#appbar`, Welcome Back `.w5-hd`, PWA icons (`192`, `512`, maskable, Apple touch), and compiled `PATOSOLVING APP V1.html`.
- **1:1 PatoCOPAR 9.5.6 Profile, Update Notification, Skeleton Loader & Gestures:** Exact `.idc.idc76` top card (88px avatar + nickname + Edit ONLY; zero medals/rows/dots), 2-column `.pcols` layout, broken-avatar fallback, `#up-card` + floating 20px `#up-ban` + red dot on `#pill-btn`, `renderSkeleton()` shimmer loaders, `window.patoBack === window.__patoBack`, iOS interactive left-edge swipe-back + Android `history.pushState`/`popstate`, `PatoAndroid.setSecure()`, and 120Hz sheet drag physics.
- **Strict Removals Enforced:** Zero Backup & Data (`#file-restore`, `#bk-sec`, `lastBackupAt` removed), zero Drugs tab, zero Scope Gate (replaced by 5-scene Welcome Back), zero Medals, zero Punch / Dark Mode Prank (3 animals: `Duck`, `Goat`, `Cat`; 16 clean themes).
- **Real-Pointer Bug Fixes Verified:** Fixed header `::after` hit boxes (`position:relative` on `#theme-btn`/`#pill-btn`/`#ab-back`), mid-wave `document.startViewTransition` click bypass (`wwSkipActive`), focus-safe `[data-cf-txt]` updates, and capped tall sheet height.

## Verification Results (All Green)
- `python -B "SRC V1\PARTS\build.py" --install`: `PATOSOLVING APP V1.html` (1,377,251 bytes).
- `node "SRC V1\TESTS\math_audit.mjs"`: **263/263 PASS** (54/54 golden vectors, `evalBasicExpr`, Lund-Browder 6 columns, IEEE-754, fuzzing, 166 TJC scans).
- `node "SRC V1\TESTS\verify_round.mjs"`: **17/17 PASS** (5/5 shared files SHA-256 identical to PatoCOPAR `9.5.6`, 3 tabs, `.idc76` Profile, `#up-card`/`#up-ban`, `.sk` skeleton, `window.patoBack === window.__patoBack`, 0 Backup/Drugs/Scope Gate/Medals/Punch, 0 boxy cards, 0 OS pickers, 0 X buttons on sheets/studios, 0 em dashes, 0 emojis across 33 screens).
- `node "SRC V1\TESTS\verify_100.mjs"`: **34/34 PASS** (locked PWA offline SW reload + zero source leak, 18/18 viewport Light/Dark 0px overflow, hostile CDP real-pointer clicks on `#theme-btn`, 350ms mid-wave tab switch, `#pill-btn -> Profile -> #ab-back`, Dose/IV `.eq-slot` + keypad + Steps, 4-char `[data-cf-txt]` focus test, `+` Tools -> Basic Math -> `#ab-back`, plus direct `file:///` Chrome open with 0 console errors).
- `node "SRC V1\DOCS\DRAFTS\CAPTURE_VERIFY_DRAFT_100.mjs"`: **31/31 PASS** (24/24 refreshed 2x PNGs visually inspected and verified in `DRAFT 1.0.0 PATOSOLVING.html`).
- `graphify update "SRC V1"`: **612 nodes, 1169 edges, 35 communities** written to `SRC V1\graphify-out\`.

## Exact Next Step
1. Open the live app on phone/tablet/desktop at `https://benzanthonydp.github.io/patosolving/` (Add to Home Screen on iOS/Android for full offline PWA).
2. Optional later: build Android Shell 78 (`com.benz.patosolving`) with an isolated signing key if Benz wants a native `.apk` + OTA `pato.bin` alongside the live PWA.
