// Simulador de RUN COMPLETA: joga o jogo de verdade (turbo, file://) várias vezes em paralelo e mede o balanceamento.
// Uso: node tools/robo/run_stats.js [--runs=60] [--skill=0.8] [--workers=6] [--seg=600]
//   skill: chance de ler a pista do inimigo direito (0.8 = joga bem, 0.5 = joga mal)
// Saída: % de runs que chegam ao trono, profundidade onde morre, quem mais mata, HP médio ao entrar em cada luta.
const { chromium } = require('playwright'); const path = require('path');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const RUNS = +arg('runs', 60), SKILL = +arg('skill', .8), WORKERS = +arg('workers', 6), SEG = +arg('seg', 600);
const URL = 'file://' + path.resolve(__dirname, '../../index.html') + '?turbo';

async function worker(b, id, quota, out) {
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => out.errs.add(e.message));
  await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(400);
  // ganchos: registram cada luta e o fim de cada run
  await pg.evaluate(() => {
    window.__rec = { fights: [], runs: [] };
    const oS = Combat.start.bind(Combat);
    Combat.start = async function (def) {
      const f = { key: def.key || def.kind, boss: !!def.boss, d: P.depth, hp0: P.hp, hpmax: P.hpmax, w: P.weapon };
      const r = await oS(def); f.res = r; f.hp1 = P && P.hp; window.__rec.fights.push(f); return r;
    };
    const oN = Game.newRun.bind(Game);
    Game.newRun = function () {
      if (P) window.__rec.runs.push({ d: P.depth, dead: !!P.dead, w: P.weapon, hpmax: P.hpmax, perc: P.perception, cur: P.bag.curativo, xp: P.xp, st: P.st && { kills: P.st.kills }, end: (Memory.data.endings || []).length });
      return oN();
    };
    window.__skill = 0; window.__maxD = 0;
  });
  await pg.evaluate(s => { window.__skill = s; }, SKILL);
  const t0 = Date.now(); let last = '', tl = Date.now(), done = 0, stuck = 0;
  while (Date.now() - t0 < SEG * 1000) {
    const n = await pg.evaluate(() => window.__rec.runs.length); if (n >= quota) break;
    await pg.waitForTimeout(25);
    const st = await pg.evaluate(() => ({
      text: document.getElementById('text').innerText, ch: [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled).map(b => b.textContent),
      modal: document.getElementById('modal').classList.contains('open'), page: document.getElementById('page').classList.contains('open'),
      cut: document.getElementById('cutscene').classList.contains('open'), title: !document.getElementById('title').classList.contains('gone'),
      saves: !!document.querySelector('#saves.open'), name: !!document.getElementById('name-in'), qte: !!document.getElementById('qte') }));
    const sig = st.text + st.ch.join() + st.modal + st.qte; if (sig !== last) { last = sig; tl = Date.now(); }
    if (Date.now() - tl > 12000) { stuck++; out.stuck.push(await pg.evaluate(() => `d${P && P.depth} ${V.scene} ${document.getElementById('text').innerText.slice(0, 80)}`)); tl = Date.now(); await pg.evaluate(() => { Flow.bump(); Modal.close(); Game.newRun(); }); continue; }
    try {
      if (st.saves) { await pg.click('#saves .slot .go'); continue; }
      if (st.title) { await pg.click('#title'); continue; }
      if (st.page) { await pg.evaluate(() => Page.close()); continue; }
      if (st.cut) { await pg.evaluate(() => Cut.next()); continue; }
      if (st.qte) { await pg.evaluate(() => { const t = document.querySelector('#qte .tg') || document.getElementById('qte'); t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); continue; }
      if (st.name) { await pg.fill('#name-in', 'Sim' + id); await pg.press('#name-in', 'Enter'); continue; }
      if (st.modal) { await pg.evaluate(() => { const bs = [...document.querySelectorAll('#modal-grid .choice')].filter(b => !b.disabled), f = re => bs.find(b => re.test(b.textContent)); // compra como gente: coração, olho de vidro, curativo; senão fecha
        const b = f(/Coração de rato/) || f(/Olho de vidro/) || f(/Curativo/) || bs[bs.length - 1]; b.click(); }); continue; }
      if (st.ch.length) {
        await pg.evaluate(() => {
          const bs = [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled), L = bs.map(b => b.textContent), f = re => L.findIndex(t => re.test(t)), skill = window.__skill;
          const go = i => bs[i < 0 ? 0 : i].click();
          if (C && C.active) {
            if (P.hp < P.hpmax * .35 && f(/Curativo/) >= 0) return go(f(/Curativo/));
            // mecânicas únicas das lutas especiais (um humano aprende isso na primeira vez)
            if (f(/\[F\] Tomar/) >= 0 && C.air <= 1) return go(f(/\[F\] Tomar/));
            if (f(/\[L\] Apagar/) >= 0 && C.turn % 3 === 1 && Math.random() < skill) return go(f(/\[L\] Apagar/));
            if (f(/\[K\] Golpear/) >= 0 && Math.random() < skill) return go(f(/\[K\] Golpear/));
            if (C.charge >= 3 && f(/Imprevis/) >= 0 && Math.random() < skill) return go(f(/Imprevis/));
            const t = document.getElementById('text').innerText, D = DIALOGUES[C.kind] || DIALOGUES.rat, pri = C.state ? [35, 45, 20] : [65, 25, 10];
            let best = '1', bv = -1; const tx = t;
            const dk = C.special === 'lightfight' && C.dark ? (/corta o ar/.test(t) ? '1' : /tateiam/.test(t) ? '2' : /inclina/.test(t) ? '3' : null) : null; ['1', '2', '3'].forEach((e, k) => { const v = pri[k] * D[e].filter(x => t.includes(x)).length / D[e].length; if (v > bv) { bv = v; best = e; } });
            if (dk) best = dk;
            if (Math.random() > skill) best = ['1', '2', '3'][Math.floor(Math.random() * 3)];
            // botões: [1] Atacar [2] Esquivar [3] Provocar. Pista 1 (avança) -> esquiva; 2 (recua) -> provoca; 3 (debocha) -> ataca
            return go(f(best === '1' ? /Esquivar/ : best === '2' ? /Provocar/ : /Atacar/));
          }
          // fora da luta: cura se estiver ferido
          if (P && P.hp < P.hpmax * .5 && P.bag.curativo > 0 && !window.__noHeal) { P.bag.curativo--; P.hp = Math.min(P.hpmax, P.hp + 3); Game.hud(); }
          const pref = [/Elias/, /Quebrar a lente/, /Equipar a Lente|Abrir o baú|Abrir os olhos|Acender|Pegar o isqueiro/, /Descansar/, /Ler o caderno/, /Ouvir/, /Equipar/, /Ler as lápides/];
          for (const re of pref) { const k = f(re); if (k >= 0) return go(k); }
          // encruzilhada: com a Lente, evita entrada marcada de perigo (classe danger) na proporção da habilidade
          const safe = bs.map((b, i) => i).filter(i => !/Recusar|Subir|Profanar|Tocar|Pular|Matar|Comer/.test(L[i]) && !(bs[i].classList.contains('danger') && Math.random() < skill));
          go(safe.length ? safe[Math.floor(Math.random() * safe.length)] : 0);
        });
        continue;
      }
      await pg.evaluate(() => Text.advance());
    } catch (e) { /* página trocando de cena */ }
  }
  const rec = await pg.evaluate(() => window.__rec); out.fights.push(...rec.fights); out.runs.push(...rec.runs.slice(0, quota)); await pg.close();
}

(async () => {
  const b = await chromium.launch(), out = { fights: [], runs: [], errs: new Set(), stuck: [] }, t0 = Date.now();
  const per = Math.ceil(RUNS / WORKERS);
  await Promise.all(Array.from({ length: WORKERS }, (_, i) => worker(b, i, per, out)));
  await b.close();
  const R = out.runs, N = R.length, TD = 21, pct = x => (100 * x / Math.max(1, N)).toFixed(0) + '%';
  const reached = R.filter(r => !r.dead || r.d >= TD).length;
  console.log(`\n=== ${N} runs · skill ${SKILL} · ${((Date.now() - t0) / 1000).toFixed(0)}s ===`);
  console.log(`chegaram ao trono (morreram lá ou terminaram): ${R.filter(r => r.d >= TD - 1).length} (${pct(R.filter(r => r.d >= TD - 1).length)}) · terminaram vivos: ${R.filter(r => !r.dead).length}`);
  const hist = {}; R.filter(r => r.dead).forEach(r => { const k = Math.floor(r.d / 3) * 3; hist[k] = (hist[k] || 0) + 1; });
  console.log('mortes por faixa de profundidade:', Object.keys(hist).sort((a, c) => a - c).map(k => `${k}-${+k + 2}: ${hist[k]}`).join(' | '));
  const killers = {}; out.fights.filter(f => f.res === 'dead').forEach(f => killers[f.key] = (killers[f.key] || 0) + 1);
  console.log('quem mais mata:', Object.entries(killers).sort((a, c) => c[1] - a[1]).slice(0, 10).map(([k, v]) => `${k} ${v}`).join(', '));
  const byD = {}; out.fights.forEach(f => { const k = f.d; (byD[k] = byD[k] || []).push(f); });
  console.log('prof: lutas · HP médio na entrada (% do máx) · HP perdido médio · % mortes na luta');
  Object.keys(byD).sort((a, c) => a - c).forEach(d => { const a = byD[d]; console.log(`  ${String(d).padStart(2)}: ${String(a.length).padStart(3)} · ${(100 * a.reduce((s, f) => s + f.hp0 / f.hpmax, 0) / a.length).toFixed(0)}% · ${(a.reduce((s, f) => s + Math.max(0, f.hp0 - Math.max(0, f.hp1)), 0) / a.length).toFixed(1)} · ${(100 * a.filter(f => f.res === 'dead').length / a.length).toFixed(0)}%`); });
  const bk = {}; out.fights.forEach(f => { const e = bk[f.key] = bk[f.key] || { n: 0, d: 0, loss: 0 }; e.n++; e.d += f.res === 'dead' ? 1 : 0; e.loss += Math.max(0, f.hp0 - Math.max(0, f.hp1)); });
  console.log('por inimigo (lutas ≥ 8): mortes% · HP perdido médio'); Object.entries(bk).filter(([, e]) => e.n >= 8).sort((a, c) => c[1].d / c[1].n - a[1].d / a[1].n).slice(0, 14).forEach(([k, e]) => console.log(`  ${k.padEnd(16)} ${String(e.n).padStart(3)} lutas · ${(100 * e.d / e.n).toFixed(0)}% · -${(e.loss / e.n).toFixed(1)}`));
  const kd = {}; out.fights.forEach(f => { const k = f.key + '@' + f.d; const e = kd[k] = kd[k] || { n: 0, d: 0, w: f.w }; e.n++; e.d += f.res === 'dead' ? 1 : 0; });
  console.log('piores inimigo@prof (≥5 lutas):'); Object.entries(kd).filter(([, e]) => e.n >= 5).sort((a, c) => c[1].d / c[1].n - a[1].d / a[1].n).slice(0, 8).forEach(([k, e]) => console.log(`  ${k.padEnd(20)} ${e.n} lutas · ${(100 * e.d / e.n).toFixed(0)}% mortes`));
  console.log('travamentos:', out.stuck.length, out.stuck.slice(0, 3).join(' / ')); console.log('erros JS:', [...out.errs].slice(0, 5).join(' / ') || 'nenhum');
})();
