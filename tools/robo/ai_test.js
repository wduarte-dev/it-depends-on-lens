const { chromium } = require('playwright');
const MODE = process.argv[2] || 'obediente', DUR = +(process.argv[3] || 240000);
const PAT = { humor: /Isso é\.\.\. bom|cansei de ser gentil|perto demais\. Me escuta|separei um lugar na parede/, log: /Na tentativa #\d+ você entrou|Lembra da tentativa|entrou aí uma vez/, doom: /sempre\* morre aqui|já morreu \d+ vezes nele|é a sua parede/,
  nemesis: /Chamam ele de|vezes ele já te mandou|Lembra \*exatamente\*/, nemSlain: /caiu\. Eu\.\.\. não esperava|Vingança\. Que coisa|vou ter que aprender com você/, temper: /olhar pras saídas|treme\. Não de frio|espumando|vermelhos de raiva|Bicho não devia sorrir|finge que manca|espera\. E espera|rodeia devagar/,
  especie: /Está com medo|irmãos mortos|Está tranquilo|já te mataram antes/, fuga: /Fugiu\.|Covarde\. \(/, reversa: /Era verdade, dessa vez|De verdade\. Mas você não confia|fácil mandar em quem desobedece/, perigo: /a Lente \*exagera\*|Vermelho é só uma cor|mais medo de você/ };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), pg = await ctx.newPage();
  const errs = new Set(); pg.on('pageerror', e => errs.add(e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  await pg.goto('file://' + require('path').resolve(__dirname, '../../index.html') + '?turbo'); await pg.waitForTimeout(500);
  await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(600);
  await pg.evaluate(() => { const o = Game.planCross; Game.planCross = function () { const p = o.call(this); window.__plan = p; window.__inCross = true; return p; }; });
  await pg.click('#title'); const names = ['Maria', 'João', 'Ariel', 'Maria', 'Ana', 'Pedro', 'Luiza', 'Kaique'];
  let ni = 0, last = '', t0 = Date.now(); const hits = {}; Object.keys(PAT).forEach(k => hits[k] = []);
  while (Date.now() - t0 < DUR) {
    await pg.waitForTimeout(25);
    const st = await pg.evaluate(() => ({ text: document.getElementById('speaker').innerText + ': ' + document.getElementById('text').innerText, ch: [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled).map(b => b.textContent), name: !!document.getElementById('name-in'),
      modal: document.getElementById('modal').classList.contains('open'), page: document.getElementById('page').classList.contains('open'), cut: document.getElementById('cutscene').classList.contains('open'), title: !document.getElementById('title').classList.contains('gone') }));
    if (st.text !== last) { last = st.text; for (const k in PAT) if (PAT[k].test(st.text) && hits[k].length < 3) hits[k].push(st.text.replace(/\n/g, ' ').slice(0, 150)); }
    if (st.title) { await pg.click('#title').catch(() => {}); continue; }
    if (st.name) { await pg.fill('#name-in', names[ni++ % names.length]); await pg.click('#name-ok'); continue; }
    if (st.page) { await pg.click('#page').catch(() => {}); continue; }
    if (st.cut) { await pg.click('#cutscene').catch(() => {}); continue; }
    if (st.modal) { await pg.evaluate(() => { const bs = [...document.querySelectorAll('#modal-grid .choice')].filter(b => !b.disabled); if (bs.length) bs[Math.floor(Math.random() * bs.length)].click(); }); continue; }
    if (st.ch.length) { await pg.evaluate(MODE => {
      const bs = [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled && !/Recusar/.test(b.textContent)), x = bs.length ? bs : [...document.querySelectorAll('#choices .choice')];
      const isCross = window.__plan && x.length === window.__plan.ents.length && x.every(b => /^\[ /.test(b.textContent)) && !(C && C.active);
      if (isCross && window.__plan.voicePick >= 0 && MODE !== 'leitor') { const vp = window.__plan.voicePick, i = MODE === 'obediente' ? vp : [...x.keys()].filter(i => i !== vp)[Math.floor(Math.random() * (x.length - 1))]; window.__plan = null; return x[i].click(); }
      if (C && C.active && MODE === 'leitor' && C.shown) { const want = { 1: '2', 2: '3', 3: '1' }[C.shown], btn = x.find(b => b.textContent.startsWith('[' + want + ']')); if (btn && Math.random() < .9) return btn.click(); }
      x[Math.floor(Math.random() * x.length)].click(); }, MODE); continue; }
    await pg.evaluate(() => Text.advance());
  }
  const mem = await pg.evaluate(() => { const m = Memory.data; return { runs: m.runs, deaths: m.deaths.length, lies: m.lies, reads: m.reads, tension: +m.dir.t.toFixed(2), nemesis: m.nemesis && { key: m.nemesis.key, name: m.nemesis.name, kills: m.nemesis.kills }, nemSlain: m.nemSlain || 0,
    species: Object.fromEntries(Object.entries(m.species).filter(([k, v]) => v.k + v.d >= 3)), log: m.log.length, trust: Profile.trust() && +Profile.trust().toFixed(2) }; });
  console.log(`=== ${MODE} ===`); console.log('ERRS', JSON.stringify([...errs]));
  for (const k in hits) console.log(`${k.padEnd(9)} ${hits[k].length ? '✔ ' + hits[k][0] : '—'}`);
  console.log(JSON.stringify(mem));
  await b.close();
})();
