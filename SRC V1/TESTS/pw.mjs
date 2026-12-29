// The test page in Chrome's and Safari's engine: build.py --test writes it, a small server gives it out. window.__ev(code) looks inside the app.
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import http from 'node:http'; import { execFileSync } from 'node:child_process';
import { CHROME } from './cdp.mjs';
const WIN = process.platform === 'win32', pw = createRequire(WIN ? path.join(process.env.APPDATA, 'npm/node_modules/@playwright/cli/package.json') : path.join(os.homedir(), '.pato/package.json'))('playwright-core'), PW = WIN && path.join(process.env.LOCALAPPDATA, 'ms-playwright'); // cloud: SETUP_CLOUD.sh
const exe = (d, f) => path.join(PW, fs.readdirSync(PW).filter(x => x.startsWith(d)).sort().pop(), f), EXE = { chromium: () => !WIN ? CHROME : exe('chromium_headless_shell-', 'chrome-headless-shell-win64/chrome-headless-shell.exe'), webkit: () => !WIN ? pw.webkit.executablePath() : exe('webkit-', 'Playwright.exe') };
export const sl = ms => new Promise(r => setTimeout(r, ms));
export function report() { let bad = 0; const ok = (n, c, v = '') => { if (!c) bad++; if (!c || v !== 'quiet') console.log((c ? 'ok   ' : 'FAIL ') + n, v); return c; }; return { ok, end: () => { console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); } }; }
let html = '';
export async function serve(file) {
  if (file) html = fs.readFileSync(file, 'utf8'); else { const t = path.join(os.tmpdir(), `psolv-test-${process.pid}.html`); execFileSync('python', ['-B', path.join(import.meta.dirname, '../PARTS/build.py'), '--test', t], { stdio: 'pipe' }); html = fs.readFileSync(t, 'utf8'); fs.unlinkSync(t); }
  const s = http.createServer((q, r) => { r.writeHead(q.url === '/' ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); r.end(q.url === '/' ? html : ''); }); await new Promise(r => s.listen(0, '127.0.0.1', r)); return `http://127.0.0.1:${s.address().port}/`;
}
export const launch = eng => pw[eng].launch({ executablePath: EXE[eng]() });
/* one fresh phone. seed: saved data from before, wel: show Welcome back too */
export async function phone(b, url, w, h, o = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, colorScheme: o.dark ? 'dark' : 'light', deviceScaleFactor: o.dpr || 1 }), g = await c.newPage(); g.errs = []; g.setDefaultTimeout(9000); g.on('pageerror', e => g.errs.push(String(e))); g.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|interactive-widget/.test(m.text())) g.errs.push(m.text()); });
  await c.route(/^https:/, r => r.abort()); if (!o.wel) await c.addInitScript(() => { window.__skipWelcome = true; }); if (o.seed) await c.addInitScript(s => { if (!localStorage.length) Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, o.seed);
  await g.goto(url); await g.waitForFunction(() => window.__ev && document.querySelector('#view')?.innerText.length > 20, null, { timeout: 30000 }); await sl(350); g.ev = x => g.evaluate(y => window.__ev(y), x); return g;
}
/* run many at the same time, but not too many */
export async function many(list, n, f) { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()); })); }
