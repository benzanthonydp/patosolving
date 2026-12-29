# Graph Report - SRC V1  (2026-12-29)

## Corpus Check
- 91 files · ~255,907 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .xml 7, .woff2 2, .webmanifest 1)

## Summary
- 1509 nodes · 3073 edges · 59 communities (47 shown, 12 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 108 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6d77a65`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- PARTS 2.0.0/sol5.js
- slv5.js
- PARTS 2.0.0/sol8.js
- PARTS/sol5.js
- slv2.js
- PARTS 2.0.0/sol6.js
- SIGN_SOLVING_SHELL78.py
- verify_round.mjs
- PARTS 2.0.0/sol4.js
- slv1.js
- PARTS 2.0.0/sol1.js
- PARTS 2.0.0/tour.js
- PARTS 2.0.0/copar.js
- PARTS/copar.js
- MainActivity
- ducks.py
- PARTS 2.0.0/sol2.js
- PARTS 2.0.0/sol3.js
- slv4.js
- Bridge
- runThemeRipple
- PARTS/sol8.js
- esc
- PARTS/sol4.js
- PARTS/tour.js
- android.webkit.WebView
- UpdateJob
- PARTS/sol1.js
- animOn
- wwDrawFrame
- sideLoad
- PARTS 2.0.0/draft_api.js
- PARTS/sol6.js
- wvRun
- .onShowFileChooser
- wvExpand
- PARTS/sol2.js
- PARTS 2.0.0/sol0.js
- PARTS/sol0.js
- PARTS/sol3.js
- pw.mjs
- android.annotation.TargetApi
- PARTS 2.0.0/duck.js
- verify_200.mjs
- PARTS/lessons.js
- README.md
- PARTS 2.0.0/calc.test.mjs
- exam
- styles.mjs
- sl
- renderRun
- renderProfile
- PARTS/draft_api.js
- CAPTURE_VERIFY_DRAFT_200.mjs
- PARTS/duck.js

## God Nodes (most connected - your core abstractions)
1. `MainActivity` - 46 edges
2. `Bridge` - 20 edges
3. `showScreen()` - 19 edges
4. `boxesOf()` - 17 edges
5. `close()` - 15 edges
6. `front()` - 15 edges
7. `cpHTML()` - 15 edges
8. `ansHTML()` - 14 edges
9. `cpDraw()` - 14 edges
10. `side()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `WAVE` --indirect_call--> `setTheme()`  [INFERRED]
  PARTS/sol2.js → DOCS/ARCHIVE/PARTS 1.0.0/slv1.js
- `sources()` --calls--> `rd()`  [INFERRED]
  PARTS/build.py → DOCS/DRAFTS/PARTS 2.0.0/mk_app.py
- `web_folder()` --calls--> `rd()`  [INFERRED]
  PARTS/build.py → DOCS/DRAFTS/PARTS 2.0.0/mk_app.py
- `WAVE` --indirect_call--> `setTheme()`  [INFERRED]
  DOCS/DRAFTS/PARTS 2.0.0/sol2.js → DOCS/ARCHIVE/PARTS 1.0.0/slv1.js
- `cut()` --calls--> `logo()`  [INFERRED]
  SHELL/MAKE_ICONS.py → TOOLS/MAKE_WEB_ICONS.py

## Import Cycles
- None detected.

## Communities (59 total, 12 thin omitted)

### Community 0 - "PARTS 2.0.0/sol5.js"
Cohesion: 0.08
Nodes (82): ansHTML(), answerText(), boxesOf(), boxHTML(), canSkip(), chHTML(), chMenu(), chOf() (+74 more)

### Community 1 - "slv5.js"
Cohesion: 0.05
Nodes (66): buzz(), back(), boot(), CL_AN, CL_CROP, CL_TABS, clearViewEdgeDrag(), clFirst() (+58 more)

### Community 2 - "PARTS 2.0.0/sol8.js"
Cohesion: 0.06
Nodes (48): buzz(), renderDrills(), renderRef(), back(), checkUpdate(), deepNow(), DO, drawTabs() (+40 more)

### Community 3 - "PARTS/sol5.js"
Cohesion: 0.07
Nodes (95): ansHTML(), answerText(), boxesOf(), boxHTML(), calcOn(), canSkip(), chHTML(), chOf() (+87 more)

### Community 4 - "slv2.js"
Cohesion: 0.09
Nodes (55): activeCalcInputs, activeCalcLint, bishopDilationBucket(), bishopEffBucket(), buildDefaultInputs(), CALC_ROUTE, CALC_TABS, clearStaleOnEdit() (+47 more)

### Community 5 - "PARTS 2.0.0/sol6.js"
Cohesion: 0.10
Nodes (31): BN, clkTx(), clock(), convKey(), convPad(), daily(), K, kBox() (+23 more)

### Community 6 - "SIGN_SOLVING_SHELL78.py"
Cohesion: 0.05
Nodes (36): app(), app(), main(), names(), tabs(), tabs(), tabs(), main() (+28 more)

### Community 7 - "verify_round.mjs"
Cohesion: 0.13
Nodes (11): all, COPAR, hit(), look(), { ok, end }, own, PARTS, rd() (+3 more)

### Community 9 - "PARTS 2.0.0/sol4.js"
Cohesion: 0.08
Nodes (38): appSt, backBtn(), childBar(), chips(), crow(), crows(), dayRow(), empty() (+30 more)

### Community 10 - "slv1.js"
Cohesion: 0.07
Nodes (26): appState, IC, isTyp(), kbShort(), layApply(), layCalc(), lsSet(), PATO_SPRINGS (+18 more)

### Community 11 - "PARTS 2.0.0/sol1.js"
Cohesion: 0.10
Nodes (31): animOn(), applyLook(), bar(), cleanBuddy(), closeSheet(), DEFAULT_SETTINGS(), esc(), IC (+23 more)

### Community 12 - "PARTS 2.0.0/tour.js"
Cohesion: 0.11
Nodes (28): LESSONS, LP, see(), tKey(), tNum(), TOUR, tp(), tpNext() (+20 more)

### Community 13 - "PARTS 2.0.0/copar.js"
Cohesion: 0.12
Nodes (29): closeGooeyMenu(), ensureGooFilter(), _gMenuApplyFrame(), _gMenuDestroy(), _gMenuEnsureGoo(), _gMenuKillGoo(), loadPic(), openGooeyMenu() (+21 more)

### Community 14 - "PARTS/copar.js"
Cohesion: 0.12
Nodes (29): closeGooeyMenu(), ensureGooFilter(), _gMenuApplyFrame(), _gMenuDestroy(), _gMenuEnsureGoo(), _gMenuKillGoo(), loadPic(), openGooeyMenu() (+21 more)

### Community 16 - "ducks.py"
Cohesion: 0.18
Nodes (11): Art, badge(), calc(), cap(), close(), eye(), feet(), front() (+3 more)

### Community 17 - "PARTS 2.0.0/sol2.js"
Cohesion: 0.14
Nodes (24): CL_AN, CL_CROP, CL_TABS, clFirst(), clThumb(), ISL_CAP, ISL_DI, ISL_IN (+16 more)

### Community 18 - "PARTS 2.0.0/sol3.js"
Cohesion: 0.08
Nodes (22): CALC_IDS, CONV_UNITS, F, findCalcs(), GROUPS, GRP_OF, HAY, HOLDS (+14 more)

### Community 19 - "slv4.js"
Cohesion: 0.18
Nodes (18): computeQuickConvert(), CONV_CATS, drillsSkeletonFallbackHTML(), exitDrillSession(), fmtClock(), getDrillsEngine(), getDrillStats(), handleDrillKey() (+10 more)

### Community 21 - "runThemeRipple"
Cohesion: 0.18
Nodes (17): applyTheme(), isDark(), normAccent(), runThemeRipple(), setRate(), setTheme(), syncNativeBars(), syncThemeBtnInPlace() (+9 more)

### Community 22 - "PARTS/sol8.js"
Cohesion: 0.06
Nodes (52): back(), checkUpdate(), deepNow(), DO, drawTabs(), ED, edAsk(), edDrop() (+44 more)

### Community 23 - "esc"
Cohesion: 0.14
Nodes (18): avBtn(), bar(), childBar(), cleanBuddy(), DEFAULT_SETTINGS(), ensureIslandHost(), esc(), ico() (+10 more)

### Community 24 - "PARTS/sol4.js"
Cohesion: 0.07
Nodes (46): appSt, backBtn(), calCard(), calPut(), calTo(), childBar(), crow(), crows() (+38 more)

### Community 25 - "PARTS/tour.js"
Cohesion: 0.18
Nodes (19): lesGet(), lesSet(), tEl(), tFrame(), tGuard(), tNext(), tOpen(), tourEnd() (+11 more)

### Community 28 - "PARTS/sol1.js"
Cohesion: 0.10
Nodes (31): animOn(), applyLook(), bar(), cleanBuddy(), closeSheet(), DEFAULT_SETTINGS(), esc(), IC (+23 more)

### Community 29 - "animOn"
Cohesion: 0.41
Nodes (12): animOn(), closeGooeyMenu(), closeSheet(), ensureGooFilter(), openGooeyMenu(), openSheet(), patoSpring(), reduced() (+4 more)

### Community 30 - "wwDrawFrame"
Cohesion: 0.29
Nodes (12): wwAccentRGB(), wwBandFast(), wwDraw5LayerRing(), wwDrawFrame(), wwEase(), wwEdge(), wwGetTrig(), wwMix() (+4 more)

### Community 31 - "sideLoad"
Cohesion: 0.36
Nodes (8): keepPlace(), restoreY(), sideEls(), sideId(), sideLoad(), sideSave(), spotLoad(), spotSave()

### Community 32 - "PARTS 2.0.0/draft_api.js"
Cohesion: 0.29
Nodes (3): fillC(), jCalc(), STATES

### Community 33 - "PARTS/sol6.js"
Cohesion: 0.07
Nodes (54): ansOf(), BN, check(), clkTx(), clock(), convKey(), convPad(), cur() (+46 more)

### Community 34 - "wvRun"
Cohesion: 0.43
Nodes (7): wvClean(), wvCleanOneClip(), wvCleanOneFrame(), wvIsTrans(), wvOpaqueBc(), wvRun(), wvStop()

### Community 36 - "wvExpand"
Cohesion: 0.53
Nodes (6): isSplit(), wvCardUnits(), wvExpand(), wvFrameUnits(), wvIsContents(), wvVis()

### Community 37 - "PARTS/sol2.js"
Cohesion: 0.14
Nodes (23): CL_AN, CL_CROP, CL_TABS, clFirst(), clThumb(), ISL_CAP, ISL_DI, ISL_IN (+15 more)

### Community 38 - "PARTS 2.0.0/sol0.js"
Cohesion: 0.50
Nodes (3): runUpdate(), UPT, webUpdate()

### Community 39 - "PARTS/sol0.js"
Cohesion: 0.50
Nodes (3): runUpdate(), UPT, webUpdate()

### Community 40 - "PARTS/sol3.js"
Cohesion: 0.08
Nodes (22): CALC_IDS, CONV_UNITS, F, findCalcs(), GROUPS, GRP_OF, HAY, HOLDS (+14 more)

### Community 41 - "pw.mjs"
Cohesion: 0.10
Nodes (21): A, { ok, end }, sizes, A, D, dark, f, { ok, end } (+13 more)

### Community 44 - "verify_200.mjs"
Cohesion: 0.10
Nodes (19): APP, build(), engs, leak, locked, mf, node(), { ok, end } (+11 more)

### Community 45 - "PARTS/lessons.js"
Cohesion: 0.20
Nodes (15): LESSONS, LP, see(), tBack(), tDrill(), tKey(), tMenuIt(), tNum() (+7 more)

### Community 49 - "PARTS 2.0.0/calc.test.mjs"
Cohesion: 0.15
Nodes (10): all, bad, codes, src, W, all, bad, codes (+2 more)

### Community 50 - "exam"
Cohesion: 0.31
Nodes (13): check(), cur(), exam(), finishRun(), gradeOf(), pickTrap(), RKEYS(), runDraw() (+5 more)

### Community 51 - "styles.mjs"
Cohesion: 0.20
Nodes (8): bad, D, F, gone, J, L, { ok, end }, seen

### Community 53 - "sl"
Cohesion: 0.31
Nodes (7): phone(), sl(), met(), ot, step(), t00, jump()

### Community 54 - "renderRun"
Cohesion: 0.32
Nodes (8): ansOf(), fbHTML(), renderResult(), renderRun(), revSheet(), trapT(), whyOf(), wrongs()

### Community 55 - "renderProfile"
Cohesion: 0.33
Nodes (6): edPhotoUI(), face(), prow(), renderEdit(), renderProfile(), vrow()

### Community 61 - "PARTS/draft_api.js"
Cohesion: 0.29
Nodes (3): fillC(), jCalc(), STATES

### Community 65 - "CAPTURE_VERIFY_DRAFT_200.mjs"
Cohesion: 0.10
Nodes (15): [k, of], [mode, arg, part = '0/1', L2, LK = '3'], SHOTS, bad, js, N, out, P (+7 more)

### Community 74 - "PARTS/duck.js"
Cohesion: 0.40
Nodes (3): CPX, DOC, DUCKS

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `setTheme()` connect `runThemeRipple` to `slv1.js`, `PARTS 2.0.0/sol2.js`, `PARTS/sol2.js`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `showScreen()` (e.g. with `renderBuddyStudio()` and `renderProfile()`) actually correct?**
  _`showScreen()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PARTS 2.0.0/sol5.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07552159858947988 - nodes in this community are weakly interconnected._
- **Why does `WAVE` connect `PARTS 2.0.0/sol2.js` to `runThemeRipple`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `slv5.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05352112676056338 - nodes in this community are weakly interconnected._
- **Why does `buzz()` connect `slv5.js` to `slv1.js`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `PARTS 2.0.0/sol8.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06259426847662142 - nodes in this community are weakly interconnected._