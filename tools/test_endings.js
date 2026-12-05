// Testa os finais pelo caminho certo: A Saída (volta ao título), O Nome (com pós-créditos), Silêncio e O Eco.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  await pg.goto('http://localhost:8765/index.html?turbo'); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.click('#title'); await pg.waitForTimeout(800);
  const clickRe = async (re, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) {
      const r = await pg.evaluate(src => { const re = new RegExp(src); if (document.getElementById('cutscene').classList.contains('open')) { Cut.next(); return 'cut'; }
        if (document.getElementById('page').classList.contains('open')) { Page.close(); return 'page'; }
        const b = [...document.querySelectorAll('#choices .choice')].find(b => re.test(b.textContent) && !b.disabled); if (b) { b.click(); return 'ok'; } return null; }, re.source);
      if (r === 'ok') return true; await pg.waitForTimeout(50); } return false; };
  const text = () => pg.evaluate(() => document.getElementById('text').innerText);
  const titleShown = () => pg.evaluate(() => !document.getElementById('title').classList.contains('gone'));
  const res = {};
  // 1. A Saída
  await pg.evaluate(() => { P.depth = 4; Dev.go('sp:saida_falsa'); });
  res.saida_click = await clickRe(/Subir/);
  for (let i = 0; i < 200 && !(await titleShown()); i++) { await pg.evaluate(() => { if (document.getElementById('cutscene').classList.contains('open')) Cut.next(); }); await pg.waitForTimeout(60); }
  res.saida_title = await titleShown();
  res.saida_sub = await pg.evaluate(() => document.getElementById('title-run').innerText);
  await pg.click('#title'); await pg.waitForTimeout(600);
  res.newrun_after_title = await pg.evaluate(() => !!document.getElementById('name-in') || /olhos|\.\.\./.test(document.getElementById('choices').innerText + document.getElementById('text').innerText));
  // 2. O Nome sem páginas: tem que recusar
  await pg.evaluate(() => { P.knowsName = true; Memory.data.pages = []; P.guardianDown = true; Dev.go('throne'); });
  await clickRe(/Costelas|Runas/); await clickRe(/Ver através/); await clickRe(/Elias/); await pg.waitForTimeout(1500);
  res.nome_sem_paginas = await pg.evaluate(() => document.getElementById('text').innerText + ' | ' + [...document.querySelectorAll('#choices .choice')].map(b => b.textContent).join(','));
  // 3. O Nome completo
  await pg.evaluate(() => { P.knowsName = true; Memory.data.pages = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; P.guardianDown = true; P.hints = 3; Dev.go('throne'); });
  await clickRe(/Costelas|Runas/); await clickRe(/Ver através/); res.nome_click = await clickRe(/Elias/);
  await clickRe(/\[ \.\.\. \]/, 30000);
  let sawThing = false;
  for (let i = 0; i < 300; i++) { const t = await pg.evaluate(() => document.getElementById('speaker').innerText); if (t === '???') sawThing = true; if (await clickRe(/Cair de novo/, 100)) break; }
  res.nome_post = sawThing; res.endings = await pg.evaluate(() => Memory.data.endings);
  // 4. Intro depois do pós-créditos
  await pg.waitForTimeout(2500); res.intro_post = await pg.evaluate(() => document.getElementById('speaker').innerText + ': ' + document.getElementById('text').innerText);
  console.log(JSON.stringify(res, null, 1)); console.log('ERROS', errs);
  await b.close();
})();
