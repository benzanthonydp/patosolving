# Graph Report - SRC V1  (2026-12-29)

## Corpus Check
- 89 files · ~252,901 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .xml 7, .woff2 2, .webmanifest 1)

## Summary
- 516 nodes · 1038 edges · 17 communities
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2cdc0186`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lessons.js
- PARTS/sol5.js
- GEN_DRAFT_200_LOOK2.py
- verify_round.mjs
- PARTS/sol8.js
- PARTS/sol4.js
- PARTS/tour.js
- PARTS/sol1.js
- PARTS/sol6.js
- PARTS/sol2.js
- PARTS/sol3.js
- pw.mjs
- verify_200.mjs
- ref_node_fs
- PARTS/draft_api.js
- CAPTURE_VERIFY_DRAFT_200.mjs
- PARTS/duck.js

## God Nodes (most connected - your core abstractions)
1. `boxesOf()` - 17 edges
2. `cpHTML()` - 15 edges
3. `rowKeys()` - 14 edges
4. `cpDraw()` - 14 edges
5. `ansHTML()` - 14 edges
6. `kindOf()` - 12 edges
7. `renderHome()` - 12 edges
8. `lblOf()` - 11 edges
9. `solve()` - 11 edges
10. `typedText()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `tShow()` --indirect_call--> `see()`  [INFERRED]
  PARTS/tour.js → PARTS/lessons.js
- `ansHTML()` --indirect_call--> `esc()`  [INFERRED]
  PARTS/sol5.js → PARTS/sol1.js
- `showWelcome()` --indirect_call--> `buzz()`  [INFERRED]
  PARTS/sol8.js → PARTS/sol1.js

## Import Cycles
- None detected.

## Communities (17 total, 0 thin omitted)

### Community 0 - "lessons.js"
Cohesion: 0.20
Nodes (15): LESSONS, LP, see(), tBack(), tDrill(), tKey(), tMenuIt(), tNum() (+7 more)

### Community 3 - "PARTS/sol5.js"
Cohesion: 0.07
Nodes (95): ansHTML(), answerText(), boxesOf(), boxHTML(), calcOn(), canSkip(), chHTML(), chOf() (+87 more)

### Community 6 - "GEN_DRAFT_200_LOOK2.py"
Cohesion: 0.11
Nodes (7): app(), main(), names(), tabs(), put(), duck(), icon()

### Community 7 - "verify_round.mjs"
Cohesion: 0.12
Nodes (11): all, COPAR, hit(), look(), { ok, end }, own, PARTS, rd() (+3 more)

### Community 22 - "PARTS/sol8.js"
Cohesion: 0.06
Nodes (52): buzz(), back(), checkUpdate(), deepNow(), DO, drawTabs(), ED, edAsk() (+44 more)

### Community 24 - "PARTS/sol4.js"
Cohesion: 0.07
Nodes (46): appSt, backBtn(), calCard(), calPut(), calTo(), childBar(), crow(), crows() (+38 more)

### Community 25 - "PARTS/tour.js"
Cohesion: 0.18
Nodes (19): lesGet(), lesSet(), tEl(), tFrame(), tGuard(), tNext(), tOpen(), tourEnd() (+11 more)

### Community 28 - "PARTS/sol1.js"
Cohesion: 0.10
Nodes (31): animOn(), applyLook(), bar(), cleanBuddy(), closeSheet(), DEFAULT_SETTINGS(), esc(), IC (+23 more)

### Community 33 - "PARTS/sol6.js"
Cohesion: 0.07
Nodes (56): ansOf(), BN, check(), clkTx(), clock(), convKey(), convPad(), cur() (+48 more)

### Community 37 - "PARTS/sol2.js"
Cohesion: 0.14
Nodes (24): CL_AN, CL_CROP, CL_TABS, clFirst(), clThumb(), ISL_CAP, ISL_DI, ISL_IN (+16 more)

### Community 40 - "PARTS/sol3.js"
Cohesion: 0.08
Nodes (22): CALC_IDS, CONV_UNITS, F, findCalcs(), GROUPS, GRP_OF, HAY, HOLDS (+14 more)

### Community 41 - "pw.mjs"
Cohesion: 0.15
Nodes (10): A, { ok, end }, sizes, A, D, dark, f, { ok, end } (+2 more)

### Community 44 - "verify_200.mjs"
Cohesion: 0.09
Nodes (19): APP, build(), engs, leak, locked, mf, node(), { ok, end } (+11 more)

### Community 49 - "ref_node_fs"
Cohesion: 0.22
Nodes (5): all, bad, codes, src, W

### Community 61 - "PARTS/draft_api.js"
Cohesion: 0.29
Nodes (3): fillC(), jCalc(), STATES

### Community 65 - "CAPTURE_VERIFY_DRAFT_200.mjs"
Cohesion: 0.25
Nodes (3): [k, of], [mode, arg, part = '0/1', L2, LK = '3'], SHOTS

### Community 74 - "PARTS/duck.js"
Cohesion: 0.40
Nodes (3): CPX, DOC, DUCKS

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `buzz()` connect `PARTS/sol8.js` to `PARTS/sol1.js`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `PARTS/sol5.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06929824561403508 - nodes in this community are weakly interconnected._
- **Why does `renderHome()` connect `PARTS/sol4.js` to `PARTS/sol8.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `GEN_DRAFT_200_LOOK2.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10826210826210826 - nodes in this community are weakly interconnected._
- **Should `verify_round.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.12418300653594772 - nodes in this community are weakly interconnected._
- **Should `PARTS/sol8.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05974025974025974 - nodes in this community are weakly interconnected._
- **Should `PARTS/sol4.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06654567453115548 - nodes in this community are weakly interconnected._