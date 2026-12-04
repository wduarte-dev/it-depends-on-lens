const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 560 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + require('path').resolve(__dirname, '../../index.html') + ''); await p.waitForTimeout(800);
await p.evaluate(() => { document.getElementById('title').style.display = 'none'; P = { depth: 4 }; C = { key: 'guardiao', boss: true }; });
// alvo: clica em todos
const tr = p.evaluate(() => QTE.target(3)); for (let i = 0; i < 3; i++) { const el = await p.waitForSelector('#qte .tg', { timeout: 1500 }).catch(() => null); if (!el) break; const bb = await (await p.$('#qte .tg')).boundingBox(); await p.mouse.click(bb.x + 37, bb.y + 37); }
console.log('target', await tr);
// barra: screenshot e espera timeout
const br = p.evaluate(() => QTE.bar()); await p.waitForTimeout(400); await p.screenshot({ path: '' + require('path').join(require('os').tmpdir(), 'bar.png') + '' }); await p.mouse.click(500, 280); console.log('bar', await br);
await p.waitForTimeout(500);
const mr = p.evaluate(() => QTE.mash()); await p.waitForSelector('#qte .mash', { timeout: 1500 }); for (let i = 0; i < 25; i++) { await p.mouse.click(500, 291); } console.log('mash', await mr);
console.log('prec guardião', await p.evaluate(() => C.qPrec.toFixed(2)), 'ERRS', errs); await b.close(); })();
