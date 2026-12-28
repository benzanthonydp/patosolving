# Graph Report - SRC V1  (2026-12-28)

## Corpus Check
- 31 files · ~139,937 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: .webmanifest 1)

## Summary
- 612 nodes · 1169 edges · 35 communities (32 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- slv1.js
- pb.js
- Rat
- slv5.js
- math_core.js
- slv2.js
- lock.py
- verify_round.mjs
- w5Acts
- slv4.js
- cdp.mjs
- evalBasicExpr
- math_formulas.js
- math_audit.mjs
- PatoSolving (`com.benz.patosolving`) 1.0.0 Master Design & Implementation Plan
- CAPTURE_VERIFY_DRAFT_100.mjs
- math_safety.js
- lock-loader.js
- esc
- drills.js
- sw.js
- runThemeRipple
- animOn
- wwDraw5LayerRing
- showScreen
- 3. Complete Screen-by-Screen Blueprint (Welcome Page Down to Settings Page)
- upPaint
- sideLoad
- wvRun
- renderProfile
- wvExpand
- renderMore
- boot
- renderTourStep

## God Nodes (most connected - your core abstractions)
1. `Rat` - 34 edges
2. `showScreen()` - 19 edges
3. `w5Acts()` - 14 edges
4. `animOn()` - 13 edges
5. `runThemeRipple()` - 13 edges
6. `solve()` - 13 edges
7. `reduced()` - 12 edges
8. `renderVisualEquationHTML()` - 12 edges
9. `drawPunchScene()` - 12 edges
10. `wvRun()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `3.2 First-Launch Clinical Scope Gate (Shown Once Before First Use)` --references--> `wwDraw5LayerRing()`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-PATOSOLVING.md → SRC V1/PARTS/slv1.js
- `3.4 Inside `Solve`: Calculator & Dual-Method Proof Card (Strict Clinical Safety Mode)` --references--> `openGooeyMenu()`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-PATOSOLVING.md → SRC V1/PARTS/slv1.js
- `2. `+` Button (`#fab-add` -> Compact 4-Tile Tools Sheet)` --references--> `openSheet()`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-REDESIGN.md → SRC V1/PARTS/slv1.js
- `[MODIFY] `slv5.js` (or `slv4.js`)` --references--> `renderProfile()`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-REDESIGN.md → SRC V1/PARTS/slv5.js
- `Goal Description` --references--> `Rat`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-REDESIGN.md → SRC V1/PARTS/math_core.js

## Import Cycles
- None detected.

## Communities (35 total, 3 thin omitted)

### Community 0 - "slv1.js"
Cohesion: 0.07
Nodes (25): appState, IC, isTyp(), kbShort(), layApply(), lsSet(), PATO_SPRINGS, RATES (+17 more)

### Community 1 - "pb.js"
Cohesion: 0.07
Nodes (56): dB(), dC(), dD(), de(), dG(), dk(), dN(), dO() (+48 more)

### Community 2 - "Rat"
Cohesion: 0.07
Nodes (11): Copy-Paste First Message for the New Account, Critical Pass 2 Clinical Guardrails Never to Regress, Exact Next Step (For the New Account), Files Created on Disk So Far (Research & Plans Only), PatoSolving Account-Switch Handoff (12-28-2026), Rules That Always Apply, Where We Stand Right Now, addThousandsCommas() (+3 more)

### Community 3 - "slv5.js"
Cohesion: 0.09
Nodes (23): CL_AN, CL_CROP, CL_TABS, clearViewEdgeDrag(), clFirst(), clThumb(), endEdgeSwipe(), FAQ_ITEMS (+15 more)

### Community 4 - "math_core.js"
Cohesion: 0.16
Nodes (11): bigAbs(), bigGcd(), buildTokensFromDims(), canonicalToken(), DimensionMismatchError, dimsEqual(), dimsToString(), formatTokens() (+3 more)

### Community 5 - "slv2.js"
Cohesion: 0.09
Nodes (55): activeCalcInputs, activeCalcLint, bishopDilationBucket(), bishopEffBucket(), buildDefaultInputs(), CALC_ROUTE, CALC_TABS, clearStaleOnEdit() (+47 more)

### Community 6 - "lock.py"
Cohesion: 0.16
Nodes (11): build_sandboxed_app(), build_studio_html(), main(), web_folder(), _aesgcm(), check_origin(), derive(), lock_web() (+3 more)

### Community 7 - "verify_round.mjs"
Cohesion: 0.09
Nodes (17): boxySeen, BUILT_HTML, closeSeen, collectFiles(), DAVIS_PATTERNS, davisHits, emDashFiles, emDashScreens (+9 more)

### Community 8 - "w5Acts"
Cohesion: 0.16
Nodes (15): w5Acts(), an(), bits(), cyc(), deck(), go(), hop(), pop() (+7 more)

### Community 9 - "slv4.js"
Cohesion: 0.18
Nodes (18): computeQuickConvert(), CONV_CATS, drillsSkeletonFallbackHTML(), exitDrillSession(), fmtClock(), getDrillsEngine(), getDrillStats(), handleDrillKey() (+10 more)

### Community 10 - "cdp.mjs"
Cohesion: 0.16
Nodes (11): CHROME, FLAGS, open(), ROOT, sleep(), BUILT_HTML, PARTS, realClick() (+3 more)

### Community 11 - "evalBasicExpr"
Cohesion: 0.06
Nodes (35): 1. `Solve` Tab (Tactile Clinical Calculator — Zero Text Walls), 2. `+` Button (`#fab-add` -> Compact 4-Tile Tools Sheet), 3. `Drills` Tab (Minimal Hub + Keypad Drills), 4. Welcome Back (Replaces Scope Gate Completely), 5. Minimal Profile, Zero Medals, Zero Punch, Automated Tests, Complete UI Redesign (`PATOSOLVING\SRC V1\PARTS\`), [DELETE] `drugs_core.js` (+27 more)

### Community 12 - "math_formulas.js"
Cohesion: 0.23
Nodes (14): buildResult(), computeTextbookNaegele(), fmt(), formatEpochDay(), optPos(), optRat(), parseIsoDate(), parseWeightKg() (+6 more)

### Community 13 - "math_audit.mjs"
Cohesion: 0.12
Nodes (11): allResultsForTjc, badDimOps, badLintStrings, badNumericInputs, __dirname, dripPairs, failures, partFiles (+3 more)

### Community 14 - "PatoSolving (`com.benz.patosolving`) 1.0.0 Master Design & Implementation Plan"
Cohesion: 0.20
Nodes (9): 1. Universal Folder Structure (1-to-1 Parity With PatoCOPAR & PatoAdmin), 2.1 Color System & All 17 Themes (`v87.css` + `THEMES_16`), 2.2 Typography, Fluid Scaling, Spacing & Radii, 2.3 Responsive 3-Layout Engine & 4-Inset Cutout Safety (`layCalc`), 2. Exact 1-to-1 Visual, Pixel, Theme & Motion Spec (Copied From PatoCOPAR 9.5.6 & PatoAdmin 5.4.4), 4. Phased Build & Verification Roadmap (Draft-First Pato Law), 5. Locked Policy & Scope Decisions (All Confirmed by Benz, 2026-12-28), PatoSolving (`com.benz.patosolving`) 1.0.0 Master Design & Implementation Plan (+1 more)

### Community 15 - "CAPTURE_VERIFY_DRAFT_100.mjs"
Cohesion: 0.17
Nodes (8): HERE, IMG_DIR, innerHtml, mB64, outer, SHOTS, srv, STUDIO_HTML

### Community 16 - "math_safety.js"
Cohesion: 0.31
Nodes (8): assertSafeClinicalText(), checkOralSafety(), checkParenteralSafety(), formatTallMan(), lintClinicalInput(), makeAlert(), scanResultForTjc(), checkField()

### Community 17 - "lock-loader.js"
Cohesion: 0.31
Nodes (7): b64(), gunzip(), hex(), inflate(), bits(), dec(), run()

### Community 18 - "esc"
Cohesion: 0.14
Nodes (19): 3.3 Header (`#appbar`) & Floating Bottom Navigation (`#tabbar` + `#fab-add`), avBtn(), bar(), childBar(), cleanBuddy(), DEFAULT_SETTINGS(), ensureIslandHost(), esc() (+11 more)

### Community 22 - "runThemeRipple"
Cohesion: 0.18
Nodes (17): applyTheme(), isDark(), normAccent(), runThemeRipple(), setRate(), setTheme(), syncNativeBars(), syncThemeBtnInPlace() (+9 more)

### Community 23 - "animOn"
Cohesion: 0.41
Nodes (13): 2.4 Exact Motion Choreography & Performance Parity (`9.5.5` / `9.5.6`), animOn(), closeGooeyMenu(), closeSheet(), ensureGooFilter(), openGooeyMenu(), openSheet(), patoSpring() (+5 more)

### Community 24 - "wwDraw5LayerRing"
Cohesion: 0.29
Nodes (12): wwAccentRGB(), wwBandFast(), wwDraw5LayerRing(), wwDrawFrame(), wwEase(), wwEdge(), wwGetTrig(), wwMix() (+4 more)

### Community 25 - "showScreen"
Cohesion: 0.20
Nodes (11): back(), drawTabs(), go(), handleAvatarFile(), openEditDetails(), openPvSheet(), renderThemeStudio(), screenSpotKey() (+3 more)

### Community 26 - "3. Complete Screen-by-Screen Blueprint (Welcome Page Down to Settings Page)"
Cohesion: 0.22
Nodes (9): 3.1 Welcome Back Page (Exact 1-to-1 `PB.welcome` 5-Scene Interactive Architecture), 3.2 First-Launch Clinical Scope Gate (Shown Once Before First Use), 3.4 Inside `Solve`: Calculator & Dual-Method Proof Card (Strict Clinical Safety Mode), 3.5 Inside `Drugs`: 2-Layer Offline Drug Guide Monograph Card, 3. Complete Screen-by-Screen Blueprint (Welcome Page Down to Settings Page), buzz(), getOrangeLogoBadgeHTML(), openResetSheet() (+1 more)

### Community 27 - "upPaint"
Cohesion: 0.39
Nodes (9): startInAppUpdate(), upArmStall(), upBan(), upCanNative(), upInner(), upPaint(), upProgHTML(), upStartCreep() (+1 more)

### Community 28 - "sideLoad"
Cohesion: 0.36
Nodes (8): keepPlace(), restoreY(), sideEls(), sideId(), sideLoad(), sideSave(), spotLoad(), spotSave()

### Community 29 - "wvRun"
Cohesion: 0.43
Nodes (7): wvClean(), wvCleanOneClip(), wvCleanOneFrame(), wvIsTrans(), wvOpaqueBc(), wvRun(), wvStop()

### Community 30 - "renderProfile"
Cohesion: 0.29
Nodes (7): pfRow(), pvPlain(), renderCalcLog(), renderFaq(), renderPatchNotes(), renderProfile(), renderSources()

### Community 31 - "wvExpand"
Cohesion: 0.53
Nodes (6): isSplit(), wvCardUnits(), wvExpand(), wvFrameUnits(), wvIsContents(), wvVis()

### Community 32 - "renderMore"
Cohesion: 0.40
Nodes (5): 3.7 Profile, Studios, More Settings, Backup & Patch Notes (Exact 1-to-1 `app4.js` & `adm4.js` Parity), expSecureOn(), pvRow(), pvVal(), renderMore()

### Community 33 - "boot"
Cohesion: 0.50
Nodes (5): boot(), upAuto(), upCheck(), upCmp(), upFetch()

### Community 34 - "renderTourStep"
Cohesion: 0.50
Nodes (4): 3.6 Interactive Tour & Guided Practice Lessons (Exact `9.5.6` `startTour` Sandbox Engine), closeTour(), renderTourStep(), startTour()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Rat` connect `Rat` to `math_core.js`, `evalBasicExpr`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `Rat` (e.g. with `Where We Stand Right Now` and `Goal Description`) actually correct?**
  _`Rat` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `slv1.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07057057057057058 - nodes in this community are weakly interconnected._
- **Why does `Where We Stand Right Now` connect `Rat` to `wwDraw5LayerRing`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `showScreen()` (e.g. with `renderBuddyStudio()` and `renderProfile()`) actually correct?**
  _`showScreen()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `pb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06806526806526807 - nodes in this community are weakly interconnected._
- **Why does `wwDraw5LayerRing()` connect `wwDraw5LayerRing` to `slv1.js`, `Rat`, `animOn`, `3. Complete Screen-by-Screen Blueprint (Welcome Page Down to Settings Page)`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._