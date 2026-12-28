# PatoSolving state

## New look, waiting for Benz (12-29-2026)
Benz did not approve publishing 2.0.0 and asked for a new look. It is on the local branch `v200-look2` (made from `v200`, not merged, not pushed).
- Draft: `SRC V1/DOCS/DRAFTS/DRAFT 2.0.0 LOOK 2 PATOSOLVING.html` (made by `GEN_DRAFT_200_LOOK2.py`, before pictures = branch `v200`).
- In it: sheets instead of gooey menus (gooey only for Filter), the old duck as a doctor with a calculator, 35 new titles, Dose 10 and IV 15, the 10 others on Patient checks, a new calculator page, a real Home, the third color in a few places, HOLD always red.
- Tests are changed for the new look and pass. The math files are unchanged.
- After Benz's OK: app icons (`TOOLS/DUCKS.py`, `TOOLS/MAKE_WEB_ICONS.py`, `SHELL/MAKE_ICONS.py` still read the old duck), `CLAUDE.md` and `GEMINI.md`, every size in both engines, the emulator update, merge to `v200`, then ask again before signing.
- Small, not fixed: at 280 and 320 px wide, "Never over the limit" in More settings and long theme names are cut with dots.

Updated: 12-29-2026
**Live:** 1.0.0 (web and Android, version code 1). **Ready, not published:** 2.0.0 (version code 2) on local branch `v200`. Nothing was signed with the real key or pushed.

## Done in 2.0.0
Total redesign after Benz's OK on `SRC V1/DOCS/DRAFTS/DRAFT 2.0.0 PATOSOLVING.html`: Home, Dose and IV lists, 35 calculator pages, Steps, HOLD cards, Drills, Tools, Profile, Welcome back, tour, 10 tutorials, scripts for Chris, nurse duck icon, Android part (update notice, second copy of saved data, no app icon at the start, no silent install). The math files are the same as in 1.0.0.

## Tested
- Math 263 of 263. All 77 examples and 6 holds typed by touch in Chrome's and Safari's engine. All screens from 280x653 to 2560x1440. Tour and tutorials played to the end in both engines. Update 1.0.0 to 2.0.0 and offline start, web and Android 14 emulator (old engine 113).
- Not tested: real phones, Google Play Protect (needs the really signed app), a nurse reading the HOLD words.

## Next
1. Benz: OK to sign and publish. Then `CLAUDE.md`, Release.
2. Open for Benz: which duck (Front is in now), the 35 names, the 15 HOLD texts.
3. Reported, not changed: in the math files the oxytocin alert says "resting tone < 60 sec"; some drill titles and Steps use expert words.
