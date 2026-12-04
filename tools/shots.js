// Screenshots de cenas específicas. Uso: node tools/shots.js saida_dir cena1 cena2 ...  (cena = chave do Dev.go, 'page0', 'cut0', 'cross')
const { chromium } = require('playwright');
const [out, ...scenes] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('PAGEERROR', e.message));
  await pg.goto('http://localhost:8765/index.html?turbo');
  await pg.evaluate(() => { localStorage.clear(); });
  await pg.reload(); await pg.waitForTimeout(300);
  await pg.evaluate(() => { Memory.data.deaths = ['Wellington', 'Ana', 'Zé', 'Robo', 'Maria', 'Elias?'].map((n, i) => ({ run: i + 1, name: n, depth: 3, weapon: 'Navalha', cause: 'Rato', words: 'Não confie nele.' })); Memory.save(); });
  await pg.click('#title'); await pg.waitForTimeout(1500);
  for (const s of scenes) {
    await pg.evaluate(s => {
      P.depth = 5; Page.close && $('page').classList.remove('open'); $('cutscene').classList.remove('open');
      if (s.startsWith('page')) { Page.show(+s.slice(4)); return; }
      if (s.startsWith('cut')) { Cut.play(DIARY[+s.slice(3)].img, DIARY[+s.slice(3)].cut); return; }
      Dev.go(s);
    }, s);
    await pg.waitForTimeout(s.startsWith('cut') ? 2500 : 1600);
    await pg.mouse.move(640, 330);
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: `${out}/${s.replace(':', '_')}.png` });
  }
  await b.close();
})();
