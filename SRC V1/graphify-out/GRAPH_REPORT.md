# Graph Report - SRC V1  (2026-12-29)

## Corpus Check
- 86 files · ~239,268 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .xml 7, .woff2 2, .webmanifest 1)

## Summary
- 1773 nodes · 3486 edges · 78 communities (61 shown, 17 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 120 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4ebe3120`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- PARTS 2.0.0/sol5.js
- pb.js
- Rat
- PARTS/sol5.js
- math_core.js
- slv5.js
- os
- verify_round.mjs
- slv2.js
- PARTS 2.0.0/calc.test.mjs
- Complete UI Redesign (`PATOSOLVING\SRC V1\PARTS\`)
- math_formulas.js
- math_audit.mjs
- 3. Complete Screen-by-Screen Blueprint (Welcome Page Down to Settings Page)
- CAPTURE_VERIFY_DRAFT_100.mjs
- math_safety.js
- lock-loader.js
- PARTS 2.0.0/sol8.js
- drills.js
- sw.js
- PARTS/sol8.js
- PARTS 2.0.0/sol4.js
- PARTS/sol4.js
- PARTS/tour.js
- slv1.js
- PARTS 2.0.0/sol1.js
- PARTS/sol1.js
- PARTS 2.0.0/tour.js
- PARTS 2.0.0/copar.js
- PARTS 2.0.0/sol6.js
- PARTS/copar.js
- PARTS/sol6.js
- MainActivity
- ducks.py
- PARTS 2.0.0/sol2.js
- PARTS/sol2.js
- DUCKS.py
- PARTS 2.0.0/sol3.js
- PARTS/sol3.js
- pw.mjs
- Files.java
- slv4.js
- verify_200.mjs
- Bridge
- esc
- runThemeRipple
- android.webkit.WebView
- ref_node_fs
- exam
- PatoSolving `1.0.0` Complete UI/UX Redesign Plan
- exam
- UpdateJob
- animOn
- wwDrawFrame
- PatoSolving Account-Switch Handoff (12-28-2026)
- bigPow10
- sideLoad
- PARTS 2.0.0/draft_api.js
- renderRun
- PARTS/draft_api.js
- renderRun
- wvRun
- wvExpand
- CAPTURE_VERIFY_DRAFT_200.mjs
- renderProfile
- evalBasicExpr
- renderProfile
- .onShowFileChooser
- PARTS 2.0.0/sol0.js
- PARTS/sol0.js
- android.annotation.TargetApi
- PARTS 2.0.0/duck.js
- PARTS/duck.js
- README.md

## God Nodes (most connected - your core abstractions)
1. `MainActivity` - 44 edges
2. `Rat` - 34 edges
3. `Bridge` - 20 edges
4. `showScreen()` - 19 edges
5. `cpDraw()` - 14 edges
6. `ansHTML()` - 14 edges
7. `cpDraw()` - 14 edges
8. `ansHTML()` - 14 edges
9. `w5Acts()` - 14 edges
10. `animOn()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Where We Stand Right Now` --references--> `Rat`  [INFERRED]
  SRC V1/DOCS/HANDOFFS/12-28-2026-HANDOFF-ACCOUNT-SWITCH.md → SRC V1/PARTS/math_core.js
- `Goal Description` --references--> `Rat`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-REDESIGN.md → SRC V1/PARTS/math_core.js
- `[MODIFY] `math_core.js` & `TESTS\math_audit.mjs`` --references--> `Rat`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-REDESIGN.md → SRC V1/PARTS/math_core.js
- `User Review Required` --references--> `Rat`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-REDESIGN.md → SRC V1/PARTS/math_core.js
- `User Review Required` --references--> `evalBasicExpr()`  [INFERRED]
  SRC V1/DOCS/PLANS/12-28-2026-PLAN-1.0.0-REDESIGN.md → SRC V1/PARTS/math_core.js

## Import Cycles
- None detected.

## Communities (78 total, 17 thin omitted)

### Community 0 - "PARTS 2.0.0/sol5.js"
Cohesion: 0.08
Nodes (82): ansHTML(), answerText(), boxesOf(), boxHTML(), canSkip(), chHTML(), chMenu(), chOf() (+74 more)

### Community 1 - "pb.js"
Cohesion: 0.05
Nodes (71): dB(), dC(), dD(), de(), dG(), dk(), dN(), dO() (+63 more)

### Community 3 - "PARTS/sol5.js"
Cohesion: 0.08
Nodes (82): ansHTML(), answerText(), boxesOf(), boxHTML(), canSkip(), chHTML(), chMenu(), chOf() (+74 more)

### Community 4 - "math_core.js"
Cohesion: 0.16
Nodes (11): bigAbs(), bigGcd(), buildTokensFromDims(), canonicalToken(), DimensionMismatchError, dimsEqual(), dimsToString(), formatTokens() (+3 more)

### Community 5 - "slv5.js"
Cohesion: 0.05
Nodes (66): buzz(), back(), boot(), CL_AN, CL_CROP, CL_TABS, clearViewEdgeDrag(), clFirst() (+58 more)

### Community 6 - "os"
Cohesion: 0.06
Nodes (35): build_sandboxed_app(), build_studio_html(), main(), app(), main(), table(), tabs(), words() (+27 more)

### Community 7 - "verify_round.mjs"
Cohesion: 0.13
Nodes (11): all, COPAR, hit(), look(), { ok, end }, own, PARTS, rd() (+3 more)

### Community 8 - "slv2.js"
Cohesion: 0.09
Nodes (55): activeCalcInputs, activeCalcLint, bishopDilationBucket(), bishopEffBucket(), buildDefaultInputs(), CALC_ROUTE, CALC_TABS, clearStaleOnEdit() (+47 more)

### Community 10 - "PARTS 2.0.0/calc.test.mjs"
Cohesion: 0.13
Nodes (12): bad, js, N, out, P, w, bad, js (+4 more)

### Community 11 - "Complete UI Redesign (`PATOSOLVING\SRC V1\PARTS\`)"
Cohesion: 0.12
Nodes (17): Complete UI Redesign (`PATOSOLVING\SRC V1\PARTS\`), [DELETE] `drugs_core.js`, [DELETE] `slv3.js`, Draft Studio, Tests & Graphify (`PATOSOLVING\SRC V1\`), Engine & Build (`PATOSOLVING\SRC V1\PARTS\`), [MODIFY] `build.py`, [MODIFY] `DOCS\DRAFTS\GEN_DRAFT_100.py` & `CAPTURE_VERIFY_DRAFT_100.mjs`, [MODIFY] `drills.js` (+9 more)

### Community 12 - "math_formulas.js"
Cohesion: 0.23
Nodes (14): buildResult(), computeTextbookNaegele(), fmt(), formatEpochDay(), optPos(), optRat(), parseIsoDate(), parseWeightKg() (+6 more)

### Community 13 - "math_audit.mjs"
Cohesion: 0.13
Nodes (11): allResultsForTjc, badDimOps, badLintStrings, badNumericInputs, __dirname, dripPairs, failures, partFiles (+3 more)

### Community 14 - "3. Complete Screen-by-Screen Blueprint (Welcome Page Down to Settings Page)"
Cohesion: 0.11
Nodes (17): 1. Universal Folder Structure (1-to-1 Parity With PatoCOPAR & PatoAdmin), 2.1 Color System & All 17 Themes (`v87.css` + `THEMES_16`), 2.2 Typography, Fluid Scaling, Spacing & Radii, 2.3 Responsive 3-Layout Engine & 4-Inset Cutout Safety (`layCalc`), 2.4 Exact Motion Choreography & Performance Parity (`9.5.5` / `9.5.6`), 2. Exact 1-to-1 Visual, Pixel, Theme & Motion Spec (Copied From PatoCOPAR 9.5.6 & PatoAdmin 5.4.4), 3.1 Welcome Back Page (Exact 1-to-1 `PB.welcome` 5-Scene Interactive Architecture), 3.2 First-Launch Clinical Scope Gate (Shown Once Before First Use) (+9 more)

### Community 15 - "CAPTURE_VERIFY_DRAFT_100.mjs"
Cohesion: 0.12
Nodes (13): HERE, IMG_DIR, innerHtml, mB64, outer, SHOTS, srv, STUDIO_HTML (+5 more)

### Community 16 - "math_safety.js"
Cohesion: 0.31
Nodes (8): assertSafeClinicalText(), checkOralSafety(), checkParenteralSafety(), formatTallMan(), lintClinicalInput(), makeAlert(), scanResultForTjc(), checkField()

### Community 17 - "lock-loader.js"
Cohesion: 0.31
Nodes (7): b64(), gunzip(), hex(), inflate(), bits(), dec(), run()

### Community 18 - "PARTS 2.0.0/sol8.js"
Cohesion: 0.06
Nodes (48): buzz(), renderDrills(), renderRef(), back(), checkUpdate(), deepNow(), DO, drawTabs() (+40 more)

### Community 22 - "PARTS/sol8.js"
Cohesion: 0.06
Nodes (48): buzz(), renderDrills(), renderRef(), back(), checkUpdate(), deepNow(), DO, drawTabs() (+40 more)

### Community 23 - "PARTS 2.0.0/sol4.js"
Cohesion: 0.08
Nodes (38): appSt, backBtn(), childBar(), chips(), crow(), crows(), dayRow(), empty() (+30 more)

### Community 24 - "PARTS/sol4.js"
Cohesion: 0.08
Nodes (38): appSt, backBtn(), childBar(), chips(), crow(), crows(), dayRow(), empty() (+30 more)

### Community 25 - "PARTS/tour.js"
Cohesion: 0.10
Nodes (35): LESSONS, LP, see(), tBack(), tDrill(), tKey(), tMenuIt(), tNum() (+27 more)

### Community 26 - "slv1.js"
Cohesion: 0.07
Nodes (26): appState, IC, isTyp(), kbShort(), layApply(), layCalc(), lsSet(), PATO_SPRINGS (+18 more)

### Community 27 - "PARTS 2.0.0/sol1.js"
Cohesion: 0.10
Nodes (31): animOn(), applyLook(), bar(), cleanBuddy(), closeSheet(), DEFAULT_SETTINGS(), esc(), IC (+23 more)

### Community 28 - "PARTS/sol1.js"
Cohesion: 0.10
Nodes (31): animOn(), applyLook(), bar(), cleanBuddy(), closeSheet(), DEFAULT_SETTINGS(), esc(), IC (+23 more)

### Community 29 - "PARTS 2.0.0/tour.js"
Cohesion: 0.11
Nodes (28): LESSONS, LP, see(), tKey(), tNum(), TOUR, tp(), tpNext() (+20 more)

### Community 30 - "PARTS 2.0.0/copar.js"
Cohesion: 0.12
Nodes (29): closeGooeyMenu(), ensureGooFilter(), _gMenuApplyFrame(), _gMenuDestroy(), _gMenuEnsureGoo(), _gMenuKillGoo(), loadPic(), openGooeyMenu() (+21 more)

### Community 31 - "PARTS 2.0.0/sol6.js"
Cohesion: 0.10
Nodes (31): BN, clkTx(), clock(), convKey(), convPad(), daily(), K, kBox() (+23 more)

### Community 32 - "PARTS/copar.js"
Cohesion: 0.12
Nodes (29): closeGooeyMenu(), ensureGooFilter(), _gMenuApplyFrame(), _gMenuDestroy(), _gMenuEnsureGoo(), _gMenuKillGoo(), loadPic(), openGooeyMenu() (+21 more)

### Community 33 - "PARTS/sol6.js"
Cohesion: 0.10
Nodes (31): BN, clkTx(), clock(), convKey(), convPad(), daily(), K, kBox() (+23 more)

### Community 35 - "ducks.py"
Cohesion: 0.14
Nodes (11): Art, badge(), calc(), cap(), close(), eye(), feet(), front() (+3 more)

### Community 36 - "PARTS 2.0.0/sol2.js"
Cohesion: 0.14
Nodes (24): CL_AN, CL_CROP, CL_TABS, clFirst(), clThumb(), ISL_CAP, ISL_DI, ISL_IN (+16 more)

### Community 37 - "PARTS/sol2.js"
Cohesion: 0.14
Nodes (24): CL_AN, CL_CROP, CL_TABS, clFirst(), clThumb(), ISL_CAP, ISL_DI, ISL_IN (+16 more)

### Community 38 - "DUCKS.py"
Cohesion: 0.15
Nodes (11): Art, badge(), calc(), cap(), close(), eye(), feet(), front() (+3 more)

### Community 39 - "PARTS 2.0.0/sol3.js"
Cohesion: 0.08
Nodes (22): CALC_IDS, CONV_UNITS, F, findCalcs(), GROUPS, GRP_OF, HAY, HOLDS (+14 more)

### Community 40 - "PARTS/sol3.js"
Cohesion: 0.08
Nodes (22): CALC_IDS, CONV_UNITS, F, findCalcs(), GROUPS, GRP_OF, HAY, HOLDS (+14 more)

### Community 41 - "pw.mjs"
Cohesion: 0.12
Nodes (19): A, { ok, end }, sizes, A, D, dark, f, { ok, end } (+11 more)

### Community 43 - "slv4.js"
Cohesion: 0.18
Nodes (18): computeQuickConvert(), CONV_CATS, drillsSkeletonFallbackHTML(), exitDrillSession(), fmtClock(), getDrillsEngine(), getDrillStats(), handleDrillKey() (+10 more)

### Community 44 - "verify_200.mjs"
Cohesion: 0.10
Nodes (19): APP, build(), engs, leak, locked, mf, node(), { ok, end } (+11 more)

### Community 46 - "esc"
Cohesion: 0.14
Nodes (18): avBtn(), bar(), childBar(), cleanBuddy(), DEFAULT_SETTINGS(), ensureIslandHost(), esc(), ico() (+10 more)

### Community 47 - "runThemeRipple"
Cohesion: 0.18
Nodes (17): applyTheme(), isDark(), normAccent(), runThemeRipple(), setRate(), setTheme(), syncNativeBars(), syncThemeBtnInPlace() (+9 more)

### Community 49 - "ref_node_fs"
Cohesion: 0.15
Nodes (10): all, bad, codes, src, W, all, bad, codes (+2 more)

### Community 50 - "exam"
Cohesion: 0.31
Nodes (13): check(), cur(), exam(), finishRun(), gradeOf(), pickTrap(), RKEYS(), runDraw() (+5 more)

### Community 51 - "PatoSolving `1.0.0` Complete UI/UX Redesign Plan"
Cohesion: 0.15
Nodes (12): 1. `Solve` Tab (Tactile Clinical Calculator — Zero Text Walls), 2. `+` Button (`#fab-add` -> Compact 4-Tile Tools Sheet), 3. `Drills` Tab (Minimal Hub + Keypad Drills), 4. Welcome Back (Replaces Scope Gate Completely), 5. Minimal Profile, Zero Medals, Zero Punch, Automated Tests, Goal Description, Mandatory Visual Audit (+4 more)

### Community 52 - "exam"
Cohesion: 0.31
Nodes (13): check(), cur(), exam(), finishRun(), gradeOf(), pickTrap(), RKEYS(), runDraw() (+5 more)

### Community 54 - "animOn"
Cohesion: 0.41
Nodes (12): animOn(), closeGooeyMenu(), closeSheet(), ensureGooFilter(), openGooeyMenu(), openSheet(), patoSpring(), reduced() (+4 more)

### Community 55 - "wwDrawFrame"
Cohesion: 0.29
Nodes (12): wwAccentRGB(), wwBandFast(), wwDraw5LayerRing(), wwDrawFrame(), wwEase(), wwEdge(), wwGetTrig(), wwMix() (+4 more)

### Community 56 - "PatoSolving Account-Switch Handoff (12-28-2026)"
Cohesion: 0.22
Nodes (7): Copy-Paste First Message for the New Account, Critical Pass 2 Clinical Guardrails Never to Regress, Exact Next Step (For the New Account), Files Created on Disk So Far (Research & Plans Only), PatoSolving Account-Switch Handoff (12-28-2026), Rules That Always Apply, Where We Stand Right Now

### Community 57 - "bigPow10"
Cohesion: 0.31
Nodes (3): addThousandsCommas(), bigIntSqrt(), bigPow10()

### Community 58 - "sideLoad"
Cohesion: 0.36
Nodes (8): keepPlace(), restoreY(), sideEls(), sideId(), sideLoad(), sideSave(), spotLoad(), spotSave()

### Community 59 - "PARTS 2.0.0/draft_api.js"
Cohesion: 0.29
Nodes (3): fillC(), jCalc(), STATES

### Community 60 - "renderRun"
Cohesion: 0.32
Nodes (8): ansOf(), fbHTML(), renderResult(), renderRun(), revSheet(), trapT(), whyOf(), wrongs()

### Community 61 - "PARTS/draft_api.js"
Cohesion: 0.29
Nodes (3): fillC(), jCalc(), STATES

### Community 62 - "renderRun"
Cohesion: 0.32
Nodes (8): ansOf(), fbHTML(), renderResult(), renderRun(), revSheet(), trapT(), whyOf(), wrongs()

### Community 63 - "wvRun"
Cohesion: 0.43
Nodes (7): wvClean(), wvCleanOneClip(), wvCleanOneFrame(), wvIsTrans(), wvOpaqueBc(), wvRun(), wvStop()

### Community 64 - "wvExpand"
Cohesion: 0.53
Nodes (6): isSplit(), wvCardUnits(), wvExpand(), wvFrameUnits(), wvIsContents(), wvVis()

### Community 65 - "CAPTURE_VERIFY_DRAFT_200.mjs"
Cohesion: 0.33
Nodes (3): [k, of], [mode, arg, part = '0/1'], SHOTS

### Community 66 - "renderProfile"
Cohesion: 0.33
Nodes (6): edPhotoUI(), face(), prow(), renderEdit(), renderProfile(), vrow()

### Community 67 - "evalBasicExpr"
Cohesion: 0.67
Nodes (6): evalBasicExpr(), parseExpr(), parsePostfix(), parsePrimary(), parseTerm(), parseUnary()

### Community 68 - "renderProfile"
Cohesion: 0.33
Nodes (6): edPhotoUI(), face(), prow(), renderEdit(), renderProfile(), vrow()

### Community 70 - "PARTS 2.0.0/sol0.js"
Cohesion: 0.50
Nodes (3): runUpdate(), UPT, webUpdate()

### Community 71 - "PARTS/sol0.js"
Cohesion: 0.50
Nodes (3): runUpdate(), UPT, webUpdate()

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `setTheme()` connect `runThemeRipple` to `slv1.js`, `PARTS 2.0.0/sol2.js`, `PARTS/sol2.js`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `Rat` (e.g. with `Where We Stand Right Now` and `Goal Description`) actually correct?**
  _`Rat` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `PARTS 2.0.0/sol5.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07552159858947988 - nodes in this community are weakly interconnected._
- **Why does `WAVE` connect `PARTS 2.0.0/sol2.js` to `runThemeRipple`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `showScreen()` (e.g. with `renderBuddyStudio()` and `renderProfile()`) actually correct?**
  _`showScreen()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `pb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05070028011204482 - nodes in this community are weakly interconnected._
- **Why does `WAVE` connect `PARTS/sol2.js` to `runThemeRipple`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._