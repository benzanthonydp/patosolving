# PatoSolving state

Updated: 12-29-2026
**Live: 2.0.2** (web and Android, version code 4, shellMin 3), https://benzanthonydp.github.io/patosolving/. Benz said "push it live" on 12-29-2026. That OK was for this one release.

## What 2.0.2 is (a quick update)
- Speed (Benz, 12-29-2026). All of PatoStudy's smooth fixes that apply were already in 2.0.0 (button first, light cascade, wave as one animation, sheets that rest what is behind). New: `build.py` leaves out 3,214 shared rules that no page here can use, 315 of 685 KB. The shared files are unchanged.
- Measured with a 6 times slower processor: the first picture 0.96 to 0.80 seconds, a tap 76 to 74 ms on average.
- Looked at, nothing to fix: on the emulator the first drawing takes about 4 seconds. One word on an empty page takes 2.5, and PatoCOPAR and PatoStudy have the same: the emulator has no real graphics chip. Do not search there again.
- Release checks: Google Play Protect allows it; a real 2.0.1 on the emulator got the notice and updated itself with the Update button, dark mode kept; the live files are the same as the tested ones. All 60 sizes pass in both engines. Not tested: real phones.
- On a new install Google may ask "Send app for a security check?", because it does not know the app yet. It is not a block; with "Don't send" the install goes on. Benz decides if it is sent once.

## What 2.0.1 is (one full install, because the logo is in the Android part)
- First start: Welcome, then the tour page, "Not now" leads to Home. No Edit details any more (Benz, 12-29-2026).
- All screens checked on 60 sizes (30 devices, upright and sideways, 260x512 to 2560x1440) in both engines with the new `TESTS/sizes.mjs`. Fixed: keypad at the side was cut on low screens (Basic math on 480x320), flip phone covers, long names at 360 wide, the tour page on big screens. Patch notes said "Not out yet" for 2.0.0.
- New logo in the style of PatoCOPAR, PatoAdmin and PatoStudy, orange (Benz, 12-29-2026). Picture: `SRC V1/DOCS/DRAFTS/LOGO 2.0.1.png`.
- The update notice outside the app, tested on the Android 14 emulator with the app closed: it comes (checked every 6 hours by `UpdateJob`), one time per version, not while the app is open, and the job is still there after a restart. New: a tap leads to the Update button (`patoOpen`), and the permission is asked after the first tour, not at the second start. Phones with 2.0.0 already get the notice for 2.0.1, but there a tap only opens the app.
- Release checks: Google Play Protect allows it; update from 2.0.0 keeps nickname and dark mode; the live files are the same as the tested ones; a real 2.0.0 got the real notice for 2.0.1 on the emulator. Not tested: real phones.

## What 2.0.0 is
The total redesign, after four draft looks (`SRC V1/DOCS/DRAFTS/`): Home in PatoCOPAR's order, Dose, IV, Drills, Patient checks, 35 calculator pages, Steps, HOLD cards, Tools, Profile, Welcome back, tour, 10 tutorials, scripts for Chris, doctor duck icon. Last change: the keypad in the usual calculator order, with Delete, Next, Check and = in the third color; tour and tutorials match it. The math files are the same as in 1.0.0.

## Tested
- Math 263 of 263. All 77 examples and 6 holds typed by touch in Chrome's and Safari's engine. All screens from 280x653 to 2560x1440. Tour and tutorials played to the end in both engines.
- The signed app on the Android 14 emulator: Google Play Protect allows it; update from the live 1.0.0 keeps nickname and dark mode; starts offline. Web: update from 1.0.0 (the first open still shows the old version once) and offline start.
- The live files are the same as the tested ones.
- `calc_ui.mjs` runs 2 pages at once in Safari's engine: with 5 at once some taps are too slow on this laptop.
- Not tested: real phones; a nurse reading the 35 titles and the 15 HOLD texts.

## Open
- The three dots of the tour and tutorials open a sheet that slides up. Benz (12-29-2026) wants the gooey menu there, like PatoCOPAR. Draft first. Everything else stays a sheet.
- Reported, not changed: in the math files the oxytocin alert says "resting tone < 60 sec"; some drill titles and Steps use expert words.
- Tutorial voices are not recorded; the scripts are in `SRC V1/DOCS/LESSON SCRIPTS/`.
