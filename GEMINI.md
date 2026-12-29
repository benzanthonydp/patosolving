# PatoSolving (`com.benz.patosolving`)

Offline nursing calculator and practice app, for Android and as a web app. It looks and moves like PatoCOPAR `9.5.6`; the shell is PatoCOPAR's code as cleaned up in PatoStudy.
**Live: 2.0.2** since 12-29-2026 (version code 4, shellMin 3), web and Android. Branch `main` is the same. State: `STATE.md`. **In a cloud chat read `CLOUD.md` first.**

## Folders
- `PATOSOLVING APP V1.html`: the built app (`build.py --install`).
- `CONTENTS\`: the research (170 sources, 54 golden examples).
- `SRC V1\PARTS\`: the app. Edit only here. `build.py` puts it together; `APP_VERSION` and `SHELL_MIN` are there.
  - **Never changed by even one letter:** `math_core.js`, `math_safety.js`, `math_formulas.js`, `drills.js`. A clinical mistake is reported to Benz, not fixed silently.
  - **Byte-identical to PatoCOPAR 9.5.6, never edit:** `v87.css pb.js pet.css ps-assets.json web/lock-loader.js style.css prof.css int.css tally.css`.
  - `sol0.js` saves, phone shell. `sol1.js` layout, sheets, menus, island. `sol2.js` themes, buddies, wave. `sol3.js` the 35 names, search words, groups, HOLD words. `sol4.js` Home and lists. `sol5.js` calculator page and Steps. `sol6.js` Drills and Tools. `sol8.js` Profile, settings, updates, Welcome back, start. `lessons.js` tour and 10 tutorials (words, steps); `tour.js` plays them. `duck.js` the doctor duck with a calculator (2 drawings). `copar.js`, `upd30.css`, `base.css`, `solve.css`.
  - `draft_api.js` is only for tests (`--test`), never in a release. All js files run in one function: top-level names must be unique.
- `SRC V1\SHELL\SOLVING_SHELL78\`: the Android part. Icons: the art is in `TOOLS\MAKE_WEB_ICONS.py` (the family duck, nurse cap, calculator, desk, orange `#f2954c`, the same as `ic_bg` in `values.xml`); run it, then `SHELL\MAKE_ICONS.py`. The doctor duck inside the app (`duck.js`) is not the logo.
- `SRC V1\DOCS\`: `DRAFTS\`, `LESSON SCRIPTS\` (for Chris, text only), `ARCHIVE\PARTS 1.0.0\` (old source).
- Saved data: `psolv_*` keys. Never rename them, phones would lose their data.

## Commands (from `PATOSOLVING\`)
- Build: `python -B "SRC V1\PARTS\build.py" --install`
- Tests in `SRC V1\TESTS\`, run with `node`: `math_audit.mjs`, `calc.test.mjs`, `words.test.mjs`, `verify_round.mjs`, `verify_200.mjs`, `calc_ui.mjs [engines] [WxH,..] [calculators]` (77 examples typed by touch), `lessons.mjs [engines] [WxH,..] [ids|more]`, `sizes.mjs engine part/parts [WxH,..]` (every screen on 60 sizes; run it in 6 parts, about 3 minutes). `styles.mjs`: `build.py` leaves out the shared styles that no page here uses, this checks that none is missed; run it after every new page or name. `speed.mjs`: every touch with a 6 times slower processor, run it alone. Engines: `chromium`, `webkit` (Safari's). Independent ones can run at the same time, about 4 at once.
- Android with a throwaway key, for the emulator: `python -B "SRC V1\SHELL\SOLVING_SHELL78\SIGN_SOLVING_SHELL78.py" 2.0.2 4 --test FOLDER`
- Code map: `graphify update "SRC V1"`, then `graphify query "<question>"` from `SRC V1\`

## Release (only after Benz's OK for that one release)
1. All tests. 2. `SIGN_SOLVING_SHELL78.py VERSION CODE` (real key). 3. Google Play Protect scan of the signed app on the emulator: blocked means nothing goes live. 4. `build.py --web "WEB RELEASE"`. 5. Push `main` and `gh-pages` of `benzanthonydp/patosolving`; check the live site and `version.json`.
A change in `SHELL\` needs a new version code and `SHELL_MIN`; anything else is a quick update.

## Hard rules
- Never sign, push or publish without Benz's OK. Never read, print, copy or commit `ANDROID\` (key, password). Never make a new key: phones would refuse updates.
- Never bundle or copy anything from the Davis PDF. It stays out of git.
- A HOLD replaces the answer. The number is only in Steps, marked "Do not give", also out of Copy, log, island and screen reader.
- Look (Benz, 12-29-2026): Home in PatoCOPAR's order (today's five, calendar, search and list), no tiles. Keypad in the usual calculator order; Delete, Next, Check and = in the third color, C and the signs in PatoCOPAR's Next design. Fields like PatoCOPAR's Interview, the unit is its own button. The gooey menu is only for Filter, everything else is a sheet that slides up.
- No silent install in the Android part (suspect for Google blocking PatoStudy 7.2.1).
- None of these come back: Backup & Data, Drugs section, Scope Gate, Medals, Punch, prank. No em dashes, emojis, boxy cards, OS pickers or X buttons on sheets.
- The source stays public on GitHub (Benz decided, do not raise it again).
