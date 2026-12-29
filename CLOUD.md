# PatoSolving in the cloud

Repo: `benzanthonydp/patosolving` (public). `main` is the source, `gh-pages` is the live app: every phone updates from it.

## Start of every cloud chat
1. `bash SETUP_CLOUD.sh` (a few minutes on a new machine). It gets Safari's engine, builds the app and runs the math check.
2. Read `CLAUDE.md`, then `STATE.md`.
3. Work on a new branch, then a pull request. Only Benz merges.

## What works where
| Cloud | Only the laptop |
|---|---|
| Code, words, tutorials, research in `CONTENTS/` | The drug guide PDF: never uploaded |
| All tests in Chrome's and Safari's engine | Android build, emulator, Google Play Protect scan |
| Pull requests | Signing (`ANDROID/`) and publishing |

## Never in the cloud
- Never push to `gh-pages`: that publishes the app. Never make a signing key, never ask for the key or its password.
- This repo is public: nothing private in files, pull requests or comments.
- One place at a time: cloud or laptop, never both on the same thing.

## Good to know
- PatoCOPAR's 9 shared files are checked with the fingerprints in `SRC V1/TESTS/shared.json`. Change them only together with PatoCOPAR.
- Run at most 4 tests side by side. `speed.mjs` alone. `sizes.mjs` in parts: chromium `1/6` to `6/6`, webkit `1/10` to `10/10`.
- `calc_ui.mjs` and `lessons.mjs` in Safari's engine take minutes: run them in the background.

## Back on the laptop, for a release
`git pull`, then `CLAUDE.md`, Release. Each release needs Benz's word.
