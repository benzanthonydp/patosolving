// Standalone headless Chrome CDP driver for PatoSolving tests and Draft Studio.
// Usage: import { open, sleep, ROOT, CHROME, FLAGS } from './cdp.mjs'
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url)).replaceAll('\\', '/');
const list = d => { try { return readdirSync(d); } catch { return []; } };
export const CHROME = process.env.CDP_CHROME || (process.platform === 'win32'
  ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync) || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  : ['google-chrome', 'google-chrome-stable', 'chrome', 'chromium', 'chromium-browser']
      .flatMap(n => (process.env.PATH || '').split(':').map(d => path.join(d, n)))
      .find(existsSync)
    || list(homedir() + '/.cache/ms-playwright')
      .filter(d => /^chromium-/.test(d))
      .flatMap(d => ['chrome-linux64', 'chrome-linux'].map(s => `${homedir()}/.cache/ms-playwright/${d}/${s}/chrome`))
      .find(existsSync)
    || 'google-chrome');
export const FLAGS = process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : [];

const sleep = ms => new Promise(r => setTimeout(r, ms));
export { sleep };

export async function open({ port = 9333, width = 375, height = 812, dpr = 2, dark = false, profile, mobile = true } = {}) {
  const dir = profile || mkdtempSync(path.join(tmpdir(), 'psolv-cdp-'));
  const proc = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${dir}`,
    '--no-first-run',
    '--disable-gpu',
    '--hide-scrollbars',
    ...FLAGS,
    'about:blank',
  ], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(250);
    try {
      const l = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = l.find(t => t.type === 'page');
    } catch {}
  }
  if (!target) {
    try { proc.kill(); } catch {}
    throw new Error('chrome did not start');
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const wait = new Map();
  const logs = [];
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && wait.has(m.id)) {
      const { res, rej } = wait.get(m.id);
      wait.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    }
    if (m.method === 'Runtime.exceptionThrown') {
      logs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      logs.push('ERR ' + m.params.args.map(a => a.value || a.description).join(' '));
    }
  });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const n = ++id;
    wait.set(n, { res, rej });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  // Offline isolation: block any external network call except localhost / 127.0.0.1 / [::1].
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(()=>{const loc=u=>{try{const h=new URL(String(u&&u.url||u),location.href).hostname;return h===''||h==='127.0.0.1'||h==='localhost'||h==='[::1]'}catch(e){return true}};
    const F=window.fetch;window.fetch=function(u){return loc(u)?F.apply(this,arguments):Promise.reject(new TypeError('blocked by test harness'))};
    const W=window.WebSocket;window.WebSocket=function(u,p){if(loc(u))return new W(u,p);const o={readyState:3,send(){},close(){},addEventListener(){},removeEventListener(){}};setTimeout(()=>{o.onerror&&o.onerror({});o.onclose&&o.onclose({code:1006})},0);return o};
    Object.assign(window.WebSocket,{CONNECTING:0,OPEN:1,CLOSING:2,CLOSED:3,prototype:W.prototype})})();`,
  });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
  if (dark) {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  }
  const api = {
    send,
    logs,
    async goto(url, waitMs = 1500) {
      await send('Page.navigate', { url });
      await sleep(waitMs);
      for (let i = 0; i < 40; i++) {
        const r = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
        if (r.result?.value === 'complete') {
          if (i) await sleep(waitMs);
          return;
        }
        await sleep(250);
      }
    },
    async seedGoto(url, seedJs, waitMs = 1800, want) {
      await this.goto(url, 600);
      for (let k = 0; k < 4; k++) {
        await this.js(seedJs);
        await this.goto(url, waitMs);
        if (want
          ? await this.js(`return !!document.querySelector(${JSON.stringify(want)})`)
          : !(await this.js(`return !!document.querySelector('#gate-root')&&!!document.querySelector('#gate-root').firstChild`))) {
          return;
        }
      }
    },
    async js(code) {
      const r = await send('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async shot(file, full = false) {
      const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full });
      writeFileSync(file, Buffer.from(r.data, 'base64'));
    },
    async size(w, h, d = 2, isMobile = true) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: d, mobile: isMobile });
      await send('Emulation.setTouchEmulationEnabled', { enabled: isMobile });
      await sleep(250);
    },
    async close() {
      try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch {}
      try { proc.kill(); } catch {}
    },
  };
  return api;
}
