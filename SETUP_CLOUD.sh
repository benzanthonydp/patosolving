#!/usr/bin/env bash
# Prepares a fresh cloud machine (Linux) to build and test PatoSolving. Safe to run again. No keys, nothing is published.
set -e
cd "$(dirname "$0")"
command -v python >/dev/null || ln -s "$(command -v python3)" /usr/local/bin/python
python -c 'import cryptography' 2>/dev/null || python -m pip install -q --break-system-packages cryptography
if [ "$(git rev-parse --is-shallow-repository)" = true ]; then git fetch -q --unshallow; fi   # verify_200 builds the old 1.0.0 from the history
npm i --no-audit --no-fund --silent --prefix "$HOME/.pato" playwright@1.67.0-alpha-2026-12-17
( cd "$HOME/.pato" && npx playwright install --with-deps webkit >/dev/null ) || echo "NO SAFARI ENGINE: allow cdn.playwright.dev in the cloud environment, then run this again. Chrome tests work without it."
python -B "SRC V1/PARTS/build.py" --install
node "SRC V1/TESTS/math_audit.mjs" | tail -1
