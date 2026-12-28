# PatoSolving (`com.benz.patosolving`)

100% offline-first nursing & medical calculations + practice drills app built 1-to-1 with PatoCOPAR `9.5.6` and PatoAdmin `5.4.4`.

## Folder Layout (Universal Pato Structure)
- `PATOSOLVING APP V1.html`: compiled standalone app (`python -B "SRC V1\PARTS\build.py" --install`)
- `CONTENTS\`: Pass 2 verified research archive (170 live sources `M-001` to `M-170`, 54 golden vectors)
- `SRC V1\PARTS\`: source modules (edit ONLY here):
  - `math_core.js`, `math_safety.js`, `math_formulas.js`: exact `BigInt Rat` + Dimensional Analysis engine (`evalBasicExpr` + 35 dual-verified formulas)
  - `drills.js`: 9-bucket procedural drill generator, 11 Find-the-Error traps, 3-domain mistake classifier
  - `solve.css`, `upd30.css`: 1:1 PatoCOPAR 9.5.6 margins, 3-tab rail/FAB, right-side split mirror, Live Visual Formula `.slv-eq-box`/`.eq-slot` layouts, `.idc.idc76` Profile, 20px `#up-ban`, skeleton helpers, compact 360x740 keypad, pointer/view-transition/sheet fixes (100% theme tokens, zero hardcoded hexes in `solve.css`)
  - `slv1.js`: state (`psolv_*`), Orange logo helpers (`ORANGE_LOGO_IMG`, `orangeLogoHTML`), `renderSkeleton()`, 16 clean themes (no Punch), 5-layer ocean wave + mid-wave pointer skip (`wwSkipActive`), Dynamic Island, 120Hz sheet drag, `vvSheet`, scroll memory (`spotSave`/`spotLoad`), `wvRun`
  - `slv2.js`: Dedicated `Dose` (18) & `IV` (17) tabs, 2-row zero-confusion selector, 32/68 split 3-group rail, 7 Live Visual Formula templates with tappable `.eq-slot` boxes, focus-safe `[data-cf-txt]`, Basic Math tool, 1-tap `Steps` proof sheet, Formula Picker sheet, `+` 4-tile Tools sheet
  - `slv4.js`: Distilled Drills hub with skeleton fallback, built-in tactile keypad drills, focused `<` Tool sub-pages (`Basic Math`, `Converter` w/ PH SI, `Drip Tapper`, `Reference`)
  - `slv5.js`: 3-tab bar (`Dose`, `IV`, `Drills`) + `+` FAB, 5-scene `PB.welcome` Welcome Back w/ Orange logo (no Scope Gate), 1:1 PatoCOPAR Profile (`.idc.idc76` Avatar + Nickname + Edit only; 0 Backup & Data, 0 Medals), Update Notification (`#up-card`, `#up-ban`, red dot), 3-animal Buddy Studio (no Punch), 16-theme Studio, clean More Settings (no Dark Mode prank), `window.patoBack === window.__patoBack`, iOS left-edge swipe-back, `__draftApi`
  - `web\icon-*.png`, `logo_orange.svg`: Orange pixel-art Duck-holding-Calculator logo icons
  - `v87.css`, `pb.js`, `pet.css`, `ps-assets.json`, `web/lock-loader.js`: **5/5 SHA-256 byte-identical** to `PATOWORKSPACE\PATOCOPAR APK\SRC V7\PARTS\`
- `SRC V1\TESTS\`: `math_audit.mjs` (263 checks), `verify_round.mjs` (17 checks), `verify_100.mjs` (34 checks incl. real CDP pointer clicks & direct `file:///` test), `cdp.mjs`
- `SRC V1\DOCS\DRAFTS\`: `DRAFT 1.0.0 PATOSOLVING.html`, `DRAFT 1.0.0 PATOSOLVING IMAGES\` (24 2x PNGs), `GEN_DRAFT_100.py`, `CAPTURE_VERIFY_DRAFT_100.mjs` (31 checks)
- `SRC V1\graphify-out\`: AST code knowledge graph (`graphify query "<question>"` from `PATOSOLVING\SRC V1\`)

## Live & Repo
- Live PWA + APK + OTA: `https://benzanthonydp.github.io/patosolving/`
- Single Repo: `https://github.com/benzanthonydp/patosolving` (`main` = source, `gh-pages` = locked `WEB RELEASE/` deployed to GitHub Pages)
- Local-Only Secrets (STRICTLY `.gitignore`d, NEVER commit): `ANDROID\PATOSOLVING_KEY.p12`, `ANDROID\KEY_PASSWORD.txt`, `DAVIS DRUG GUIDE FOR NURSES 18TH EDITION.PDF`

## Build & Verify Commands
- Build standalone: `python -B "SRC V1\PARTS\build.py" --install`
- Build & sign native Android APK + encrypted `pato.bin`: `python -B "SRC V1\SHELL\SOLVING_SHELL78\SIGN_SOLVING_SHELL78.py" 1.0.0 1`
- Regenerate Android mipmap icons: `python -B "SRC V1\SHELL\MAKE_ICONS.py"`
- Build locked PWA (+ APK & OTA in `version.json`): `python -B "SRC V1\PARTS\build.py" --web "WEB RELEASE"`
- Math audit: `node "SRC V1\TESTS\math_audit.mjs"`
- Roundness & purity gate: `node "SRC V1\TESTS\verify_round.mjs"`
- Full 9-viewport + Real-Pointer + `file:///` + PWA E2E suite: `node "SRC V1\TESTS\verify_100.mjs"`
- Regenerate Draft Studio & 24 2x PNGs: `node "SRC V1\DOCS\DRAFTS\CAPTURE_VERIFY_DRAFT_100.mjs"`
- Update code map: `graphify update "SRC V1"` (from `PATOSOLVING\`)

## Hard Rules
- Never bundle or copy any bytes from the local Davis 18th proof PDF (`DAVIS DRUG GUIDE FOR NURSES 18TH EDITION.PDF`, `.gitignore`d).
- Keep `5/5` shared files byte-identical to PatoCOPAR `9.5.6`.
- Zero Backup & Data, zero Drugs section, zero Scope Gate, zero Medals, zero Punch / Dark Mode prank, zero em dashes, zero emojis, zero boxy cards, zero OS pickers, zero X buttons on sheets/studios.
- Never sign APKs or push/publish without Benz's explicit OK.
