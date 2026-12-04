// Testa cada sala especial + inimigo + cenas pelo menu DEV, jogando aleatório até voltar pra uma encruzilhada.
// Uso: node tools/test_rooms.js [porta=8765] [filtro]
const { chromium } = require('playwright');
const port = process.argv[2] || 8765, filt = process.argv[3] || '';
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  let errs = [];
  pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  pg.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await pg.goto(`http://localhost:${port}/index.html?turbo`);
  await pg.evaluate(() => { localStorage.clear(); });
  await pg.reload(); await pg.waitForTimeout(400);
  // memória fake: 3 mortes (cemitério, eco faminto)
  await pg.evaluate(() => { Memory.data.deaths = [1, 2, 3, 4].map(i => ({ run: i, name: 'Teste' + i, depth: 3 + i, weapon: i % 2 ? 'Navalha' : 'Soco', cause: 'Rato', words: 'Não confie nele.' })); Memory.save(); });
  await pg.click('#title'); await pg.waitForTimeout(300);
  const keys = await pg.evaluate(() => [...Object.keys(SPECIAL).map(k => 'sp:' + k), ...Object.keys(CFG.enemies), 'chest', 'campfire', 'shop', 'npc', 'ghost', 'empty', 'throne']);
  const report = [];
  for (const k of keys.filter(k => k.includes(filt))) {
    errs = [];
    await pg.evaluate(k => { P.xp = 5; P.hp = P.hpmax = 30; P.depth = 5; P.items = { dente: 2, chave: 1, caco: 1, cogumelo: 1, ovo: 1, vela: 1 }; Dev.go(k); }, k);
    const t0 = Date.now(); let ended = '', last = '', lines = [];
    await pg.waitForTimeout(300);
    while (Date.now() - t0 < 25000) {
      await pg.waitForTimeout(40);
      const st = await pg.evaluate(() => ({ scene: V.scene, busy: V.busy, text: document.getElementById('text').innerText, ch: [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled).map(b => b.textContent),
        modal: document.getElementById('modal').classList.contains('open'), mch: [...document.querySelectorAll('#modal-grid .choice')].filter(b => !b.disabled).length,
        page: document.getElementById('page').classList.contains('open'), cut: document.getElementById('cutscene').classList.contains('open'),
        title: !document.getElementById('title').classList.contains('gone'), name: !!document.getElementById('name-in') }));
      if (st.text !== last) { last = st.text; lines.push(st.text.slice(0, 90).replace(/\n/g, ' / ')); }
      if ((st.scene === 'cross' || st.scene === 'fork') && st.ch.length && !st.busy) { ended = 'cross'; break; }
      if (st.title) { ended = 'title'; break; }
      if (st.name) { ended = 'newrun'; break; }
      if (st.page) { await pg.click('#page'); continue; }
      if (st.cut) { await pg.click('#cutscene'); continue; }
      if (st.modal) { await pg.evaluate(n => { const bs = [...document.querySelectorAll('#modal-grid .choice')].filter(b => !b.disabled); bs[Math.random() < .5 ? 0 : bs.length - 1].click(); }, st.mch); continue; }
      if (st.ch.length) { const opts = st.ch.map((c, i) => i).filter(i => !/Subir|Cair/.test(st.ch[i])); const i = opts.length ? opts[Math.floor(Math.random() * opts.length)] : 0;
        await pg.evaluate(i => [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled)[i].click(), i); }
    }
    report.push(`${ended ? 'OK ' : 'TIMEOUT'} ${k.padEnd(18)} -> ${ended} ${errs.length ? '\n   ERROS: ' + [...new Set(errs)].join('\n   ') : ''}${ended ? '' : '\n   ' + lines.slice(-4).join('\n   ')}`);
    if (ended === 'title' || ended === 'newrun') { // reinicia uma run limpa
      await pg.evaluate(() => { document.getElementById('title').classList.add('gone'); Game.newRun(); }); await pg.waitForTimeout(400);
    }
  }
  console.log(report.join('\n'));
  await b.close();
})();
