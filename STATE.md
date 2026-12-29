# PatoSolving state

Updated: 12-29-2026
**Live: 2.0.0** (web and Android, version code 2, shellMin 2), https://benzanthonydp.github.io/patosolving/. Benz called the app final and said "build, test, and push it live". That OK was for this one release.

## What 2.0.0 is
The total redesign, after four draft looks (`SRC V1/DOCS/DRAFTS/`): Home in PatoCOPAR's order, Dose, IV, Drills, Patient checks, 35 calculator pages, Steps, HOLD cards, Tools, Profile, Welcome back, tour, 10 tutorials, scripts for Chris, doctor duck icon. Last change: the keypad in the usual calculator order, with Delete, Next, Check and = in the third color; tour and tutorials match it. The math files are the same as in 1.0.0.

## Tested
- Math 263 of 263. All 77 examples and 6 holds typed by touch in Chrome's and Safari's engine. All screens from 280x653 to 2560x1440. Tour and tutorials played to the end in both engines.
- The signed app on the Android 14 emulator: Google Play Protect allows it; update from the live 1.0.0 keeps nickname and dark mode; starts offline. Web: update from 1.0.0 (the first open still shows the old version once) and offline start.
- The live files are the same as the tested ones.
- `calc_ui.mjs` runs 2 pages at once in Safari's engine: with 5 at once some taps are too slow on this laptop.
- Not tested: real phones; a nurse reading the 35 titles and the 15 HOLD texts.

## Open
- Reported, not changed: in the math files the oxytocin alert says "resting tone < 60 sec"; some drill titles and Steps use expert words.
- Tutorial voices are not recorded; the scripts are in `SRC V1/DOCS/LESSON SCRIPTS/`.
