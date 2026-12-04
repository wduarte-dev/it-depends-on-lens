// Robô de teste: joga sozinho clicando em escolhas aleatórias e registra erros.
// Uso: node tools/bot.js [segundos=60] [porta=8765]   (precisa do servidor: python3 -m http.server 8765)
const { chromium } = require('playwright');
const secs = +(process.argv[2] || 60), port = process.argv[3] || 8765;
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [], log = [];
  pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')));
  pg.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await pg.goto(`http://localhost:${port}/index.html?turbo`);
  await pg.evaluate(() => localStorage.clear());
  await pg.reload(); await pg.waitForTimeout(500);
  await pg.click('#title');
  const t0 = Date.now(); let lastText = '', stuck = 0, steps = 0;
  const seen = new Set();
  while (Date.now() - t0 < secs * 1000) {
    await pg.waitForTimeout(60);
    const st = await pg.evaluate(() => {
      const r = { text: document.getElementById('text').innerText, sp: document.getElementById('speaker').innerText,
        hud: document.getElementById('hud').innerText.replace(/\n/g, ' '), scene: V.scene, P: P && { hp: P.hp, depth: P.depth, run: P.run } };
      r.page = document.getElementById('page').classList.contains('open');
      r.modal = document.getElementById('modal').classList.contains('open');
      r.name = !!document.getElementById('name-in');
      r.choices = [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled).map(b => b.textContent);
      r.mchoices = [...document.querySelectorAll('#modal-grid .choice')].filter(b => !b.disabled).map(b => b.textContent);
      r.cut = !!document.querySelector('#cutscene.open');
      r.title = !document.getElementById('title').classList.contains('gone');
      return r;
    });
    if (st.text !== lastText) { lastText = st.text; stuck = 0; log.push(`[${st.P && st.P.run}|d${st.P && st.P.depth}|hp${st.P && st.P.hp}|${st.scene}] ${st.sp ? st.sp + ': ' : ''}${st.text.slice(0, 140).replace(/\n/g, ' / ')}`); } else stuck++;
    if (st.title) { await pg.click('#title'); continue; }
    if (st.page) { await pg.click('#page'); continue; }
    if (st.cut) { await pg.click('#cutscene'); continue; }
    if (st.modal) {
      const i = Math.random() < .6 && st.mchoices.length > 1 ? Math.floor(Math.random() * (st.mchoices.length - 1)) : st.mchoices.length - 1;
      await pg.evaluate(i => [...document.querySelectorAll('#modal-grid .choice')].filter(b => !b.disabled)[i].click(), i); continue;
    }
    if (st.name) { await pg.fill('#name-in', 'Robo' + Math.floor(Math.random() * 9)); await pg.press('#name-in', 'Enter'); continue; }
    if (st.choices.length) {
      // evita recusar a lente/trono (morte boba) na maioria das vezes
      let opts = st.choices.map((c, i) => i).filter(i => !/Recusar|Subir/.test(st.choices[i]) || Math.random() < .05);
      if (!opts.length) opts = [0];
      const i = opts[Math.floor(Math.random() * opts.length)];
      seen.add(st.choices[i].replace(/\(.*?\)|\d+(\.\d+)?/g, '').trim());
      await pg.evaluate(i => [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled)[i].click(), i);
      steps++; continue;
    }
    if (stuck > 250) { log.push('!!! TRAVOU em: ' + st.text.slice(0, 200) + ' | cena ' + st.scene); errs.push('STUCK ' + st.text.slice(0, 120)); stuck = 0;
      await pg.evaluate(() => Text.skip && Text.skip()); }
  }
  const mem = await pg.evaluate(() => Memory.data);
  console.log(log.slice(-400).join('\n'));
  console.log('\n==== ERROS (' + errs.length + ') ====\n' + [...new Set(errs)].join('\n'));
  console.log('\nruns', mem.runs, 'mortes', mem.deaths.length, 'finais', JSON.stringify(mem.endings), 'passos', steps);
  console.log('mortes:', mem.deaths.map(d => `#${d.run} d${d.depth} ${d.cause}`).join(' | '));
  await pg.screenshot({ path: process.env.SHOT || '/tmp/claude-0/s/561894585924/scratchpad/bot.png' });
  await b.close();
})();
