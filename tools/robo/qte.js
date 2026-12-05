// Robô dos QTEs, sem turbo: brecha no mouse, combate no toque e lanterna independente dos controles.
// Uso: node tools/robo/qte.js
const { chromium } = require('playwright');
const URL = process.env.IDOL_TEST_URL || 'file://' + require('path').resolve(__dirname, '../../index.html');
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
  const mobile = await b.newPage({ viewport: { width: 766, height: 320 }, isMobile: true, hasTouch: true });
  mobile.on('pageerror', e => errs.push(e.message));
  await mobile.goto(URL);
  await mobile.evaluate(() => {
    $('title').style.display = 'none';
    $('blackout').classList.remove('on');
    P = { depth: 3, weapon: 'Soco' };
    C = { key: 'rato', kind: 'rat', tPer: 1 };
    choose([{ label: 'Atacar', id: '1' }]).then(r => window.choice = r);
  });
  const light = () => mobile.evaluate(() => [V.mx, V.my]);
  await mobile.touchscreen.tap(160, 100);
  const before = await light();
  check(Math.abs(before[0] - 160 / 766) < .01 && Math.abs(before[1] - 100 / 320) < .01, 'toque no cenário direciona a lanterna');
  const lightStill = async msg => check((await light()).every((n, i) => n === before[i]), msg);
  await mobile.getByRole('button', { name: 'Atacar', exact: true }).tap();
  await mobile.waitForFunction(() => window.choice === '1');
  await lightStill('botão de combate responde sem deslocar a lanterna');

  const freeze = ms => mobile.evaluate(ms => {
    const end = performance.now() + ms;
    while (performance.now() < end) {}
  }, ms);
  const result = () => mobile.evaluate(() => window._r);
  await mobile.evaluate(() => { window._r = null; QTE.target(1).then(r => window._r = r); });
  await mobile.locator('#qte .tg').waitFor();
  await freeze(1450);
  check(await result() === null, 'brecha continua ativa após travamento maior que o prazo');
  const target = await mobile.locator('#qte .tg').boundingBox();
  await mobile.touchscreen.tap(target.x + target.width / 2, target.y + target.height / 2);
  check(['weak', 'hit'].includes(await result()), 'toque acerta a brecha após o travamento');
  await lightStill('brecha não desloca a lanterna');
  await mobile.locator('#qte').waitFor({ state: 'detached' });

  await mobile.evaluate(() => { window._r = null; Combat.parry().then(r => window._r = r); });
  await mobile.locator('#parry.hot').waitFor();
  await freeze(420);
  await mobile.touchscreen.tap(383, 134);
  check(await result() === 'perfect', 'esquiva aceita toque depois de um travamento durante o sinal');
  await lightStill('esquiva não desloca a lanterna');
  await mobile.locator('#parry').waitFor({ state: 'detached' });

  await mobile.evaluate(() => { window._r = null; Combat.aim().then(r => window._r = r); });
  const ret = await mobile.locator('#aim .ret').boundingBox();
  check(Math.abs(ret.x - 383) < 2 && Math.abs(ret.y - 160) < 2, 'mira de toque começa no centro');
  await mobile.setViewportSize({ width: 320, height: 766 });
  await mobile.waitForTimeout(1200);
  check(await result() === null, 'mira pausa enquanto o aviso de rotação cobre o jogo');
  await mobile.setViewportSize({ width: 766, height: 320 });
  await mobile.touchscreen.tap(383, 160);
  check(['weak', 'hit'].includes(await result()), 'mira aceita toque após voltar à horizontal');
  await lightStill('mira não desloca a lanterna');
  check(!errs.length, 'sem erro de JS ' + (errs.length ? JSON.stringify(errs) : ''));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
