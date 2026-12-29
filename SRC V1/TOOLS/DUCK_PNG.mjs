// The doctor duck of PARTS/duck.js as TOOLS/DUCK.png, for the app icons: node DUCK_PNG.mjs, then MAKE_WEB_ICONS.py, then SHELL/MAKE_ICONS.py
import path from 'node:path'; import { serve, launch, phone, sl } from '../TESTS/pw.mjs';
const b = await launch('chromium'), g = await phone(b, await serve(), 1100, 1100), svg = await g.ev('duckSVG(0,"",1)');
await g.evaluate(s => { document.documentElement.className = ''; document.body.innerHTML = `<div id="d" style="position:fixed;left:0;top:0;width:960px;height:1000px">${s}</div>`; const e = document.querySelector('#d svg'); e.style.cssText = 'width:960px;height:1000px;display:block;filter:none'; document.documentElement.style.background = document.body.style.background = 'transparent'; }, svg);
await sl(600); await g.locator('#d').screenshot({ path: path.join(import.meta.dirname, 'DUCK.png'), omitBackground: true, animations: 'disabled' }); await b.close(); console.log('DUCK.png'); process.exit(0);
