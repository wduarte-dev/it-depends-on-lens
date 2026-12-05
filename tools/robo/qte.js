// Robô da brecha (QTE.target), sem turbo e sem servidor: tempo por tela/bicho, acerto, errar fora, deixar fechar e bolinha sempre no miolo.
// Uso: node tools/robo/qte.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../../index.html');
(async () => {
  const b = await chromium.launch(), errs = [], fails = [];
  const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FALHA') + ' ' + msg); if (!ok) fails.push(msg); };
  for (const [w, h] of [[1367, 685], [766, 246]]) { // PC e celular deitado do Treino da brecha
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(500);
    await p.evaluate(() => { document.getElementById('title').style.display = 'none'; P = { depth: 3 }; });
    const ms = await p.evaluate(() => { const S = document.getElementById('stage').getBoundingClientRect(), r = { scr: Math.min(1.15, Math.max(.7, Math.pow(Math.hypot(S.width, S.height) / 1530, .47))) }; for (const [k, boss] of [['rato', 0], ['capataz', 1], ['eco_faminto', 1]]) { C = { key: k, boss }; r[k] = QTE.targetMs(); } return r; });
    const lo = Math.round(1000 * .92 * .982 * ms.scr) - 2, hi = Math.round(1000 * 1.08 * ms.scr) + 2, fl = Math.round(800 * ms.scr) - 2; // ±8% por luta, profundidade 3
    check(ms.rato >= lo && ms.rato <= hi, `${w}x${h} bicho normal ${ms.rato} ms (esperado ${lo}-${hi})`);
    check(ms.capataz >= fl && ms.capataz <= hi * .9, `${w}x${h} chefe ${ms.capataz} ms (piso ${fl}, abaixo do normal)`);
    check(ms.eco_faminto >= fl, `${w}x${h} chefe mais rápido ${ms.eco_faminto} ms (nunca abaixo do piso ${fl})`);
    // acerta todas
    await p.evaluate(() => { C = { key: 'rato' }; window._r = null; QTE.target(3).then(r => window._r = r); });
    for (let i = 0; i < 3; i++) {
      await p.waitForSelector('#qte .tg:not([data-x])'); await p.waitForTimeout(120);
      const bb = await p.$eval('#qte .tg', e => { e.dataset.x = 1; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      check(bb[0] >= w * .2 - 1 && bb[0] <= w * .8 + 1 && bb[1] >= Math.max(48, h * .18) - 1 && bb[1] <= Math.min(h - 48, h * .78) + 1, `${w}x${h} bolinha ${i + 1} no miolo (${bb.map(Math.round)})`);
      await p.mouse.click(bb[0], bb[1]);
    }
    await p.waitForTimeout(500); check(['weak', 'hit'].includes(await p.evaluate(() => window._r)), `${w}x${h} acertar tudo = acerto`);
    // toca fora
    await p.evaluate(() => { window._r = null; QTE.target(2).then(r => window._r = r); }); await p.waitForSelector('#qte .tg'); await p.waitForTimeout(450);
    await p.mouse.click(4, h - 4); await p.waitForTimeout(500); check(await p.evaluate(() => window._r) === 'miss', `${w}x${h} tocar fora = erro`);
    // deixa fechar
    await p.evaluate(() => { window._r = null; QTE.target(2).then(r => window._r = r); }); await p.waitForTimeout(ms.rato + 700);
    check(await p.evaluate(() => window._r) === 'late', `${w}x${h} deixar fechar = atrasado`);
    await p.close();
  }
  check(!errs.length, 'sem erro de JS ' + (errs.length ? JSON.stringify(errs) : ''));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
