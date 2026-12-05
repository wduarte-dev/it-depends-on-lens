// ROBÔ GERAL: um comando que procura qualquer erro de código, arquivo faltando ou travamento. Roda direto do disco (sem servidor).
// Uso: node tools/robo/geral.js [--rapido] [--so=fases] [--bot=segundos] [--filtro=texto]
//   fases: sintaxe, arquivos, dados, voz, telas, cenas, saves, finais, qte, bot   (ex.: --so=sintaxe,cenas)
//   --rapido: pula o bot longo e só testa as cenas com filtro, se houver. Sai com código 1 se algo falhar.
// O que ele pega:
//   sintaxe   erro de sintaxe em qualquer js/*.js e no sw.js (node --check)
//   arquivos  <script>/<img> do index.html, lista offline do sw.js (todo js do index tem que estar lá), assets.json desatualizado
//   dados     sprite idle de cada bicho, recorte+fundo de cada CUT, mão de cada arma, arma/drop de bicho e de fantasma existindo em WEAPONS
//   voz       a Voz sabe o nome de todo bicho/item/sala/bioma/arma; toda regra roda com fatos vazios sem quebrar; caixinha de resposta abre, responde e some
//   telas     título, saves e uma luta em PC, celular deitado e celular baixinho: erro de JS e botão saindo da tela
//   cenas     cada sala especial, bicho e cena do DEV jogada até voltar pra encruzilhada (erro de JS, travamento, arquivo faltando)
//   saves     migração do save antigo, save na encruzilhada, continuar, abandonar
//   finais    A Saída, O Nome (sem e com páginas) e pós-créditos
//   qte       tools/robo/qte.js (a brecha)
//   bot       joga sozinho em turbo por N segundos e acusa travamento (nada muda por 10 s)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), URL = 'file://' + path.join(ROOT, 'index.html');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const RAPIDO = process.argv.includes('--rapido'), SO = arg('so', ''), FILT = arg('filtro', ''), BOT_S = +arg('bot', RAPIDO ? 0 : 90);
const fases = SO ? SO.split(',') : ['sintaxe', 'arquivos', 'dados', 'voz', 'telas', 'cenas', 'saves', 'finais', 'qte', 'bot'];
const R = { ok: 0, falhas: [] }, t00 = Date.now();
const ok = (cond, msg, extra) => { if (cond) { R.ok++; return true; } R.falhas.push(msg + (extra ? '\n      ' + String(extra).split('\n').join('\n      ') : '')); console.log('  FALHA ' + msg + (extra ? '\n        ' + String(extra).slice(0, 600).split('\n').join('\n        ') : '')); return false; };
const head = t => console.log('\n== ' + t);
const exists = f => fs.existsSync(path.join(ROOT, f));

// ---------- páginas com sensores de erro ----------
async function abrir(b, { w = 1280, h = 720, q = '?turbo', limpar = true } = {}) {
  const pg = await b.newPage({ viewport: { width: w, height: h } }); const errs = [], falta = new Set();
  pg.on('pageerror', e => errs.push('JS: ' + e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim()));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('CONSOLE: ' + m.text()); });
  pg.on('requestfailed', r => falta.add(decodeURIComponent(r.url()).replace(/^.*?it-depends-on-lens\//, '').split('?')[0]));
  await pg.goto(URL + q); if (limpar) { await pg.evaluate(() => localStorage.clear()); await pg.reload(); }
  await pg.waitForTimeout(400);
  pg.errs = errs; pg.falta = falta;
  // arquivo que falhou e não é sondagem opcional (sprite que pode existir ou não; música que no disco é tentada pelo nome)
  pg.faltando = async () => { const opc = await pg.evaluate(() => [...SPRITE_LIST, ...SPRITE_EXTRA]);
    return [...falta].filter(f => !(/^img\//.test(f) && opc.includes(f.slice(4).replace(/\.\w+$/, ''))) && !/^mus\//.test(f) && !exists(f)); };
  return pg;
}
const estado = pg => pg.evaluate(() => ({ scene: V.scene, busy: V.busy, text: document.getElementById('text').innerText, sp: document.getElementById('speaker').innerText,
  ch: [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled).map(b => b.textContent),
  modal: document.getElementById('modal').classList.contains('open'), page: document.getElementById('page').classList.contains('open'),
  cut: document.getElementById('cutscene').classList.contains('open'), title: !document.getElementById('title').classList.contains('gone'),
  saves: !!document.querySelector('#saves.open'), name: !!document.getElementById('name-in'), qte: !!document.getElementById('qte'), P: P && { d: P.depth, hp: P.hp, run: P.run } }));
// um passo de jogo aleatório (o que um jogador apressado faria)
async function passo(pg, st, evita = /Subir|Cair/) {
  if (st.saves) return pg.click('#saves .slot .go');
  if (st.page) return pg.evaluate(() => Page.close());
  if (st.cut) return pg.evaluate(() => Cut.next());
  if (st.qte) return pg.evaluate(() => { const t = document.querySelector('#qte .tg'); const o = document.getElementById('qte'); if (t) t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); else if (o) o.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  if (st.modal) return pg.evaluate(() => { const bs = [...document.querySelectorAll('#modal-grid .choice')].filter(b => !b.disabled); (Math.random() < .5 ? bs[0] : bs[bs.length - 1]).click(); });
  if (st.name) { await pg.fill('#name-in', 'Robo' + Math.floor(Math.random() * 9)); return pg.press('#name-in', 'Enter'); }
  if (st.ch.length) return pg.evaluate(src => { const re = new RegExp(src), bs = [...document.querySelectorAll('#choices .choice')].filter(b => !b.disabled);
    const ok = bs.filter(b => !re.test(b.textContent)); (ok.length ? ok : bs)[Math.floor(Math.random() * (ok.length || bs.length))].click(); }, evita.source);
  return pg.keyboard.press('Space');
}

(async () => {
  const b = await chromium.launch();
  try {
    // ---------- 1. sintaxe ----------
    if (fases.includes('sintaxe')) {
      head('sintaxe (node --check)');
      for (const f of [...fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f), 'sw.js', ...fs.readdirSync(path.join(ROOT, 'tools/robo')).filter(f => f.endsWith('.js')).map(f => 'tools/robo/' + f)]) {
        try { execFileSync(process.execPath, ['--check', path.join(ROOT, f)], { stdio: 'pipe' }); R.ok++; } catch (e) { ok(false, 'sintaxe ' + f, String(e.stderr)); }
      }
    }
    // ---------- 2. arquivos ----------
    if (fases.includes('arquivos')) {
      head('arquivos');
      const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
      const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), imgs = [...html.matchAll(/src="(img\/[^"]+)"/g)].map(m => m[1]);
      scripts.forEach(s => ok(exists(s), 'index.html carrega ' + s + ' que não existe'));
      imgs.forEach(s => ok(exists(s), 'index.html usa ' + s + ' que não existe'));
      const core = [...(sw.match(/const CORE = \[([\s\S]*?)\];/) || [, ''])[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
      scripts.forEach(s => ok(core.includes(s), 'sw.js: ' + s + ' fora da lista offline (o app instalado quebra sem internet)'));
      core.filter(c => c !== './').forEach(c => ok(exists(c), 'sw.js lista ' + c + ' que não existe'));
      const disk = ['img', 'sfx', 'mus'].flatMap(d => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter(f => /\.(jpg|png|webp|ogg|mp3|json)$/i.test(f) && f !== 'index.json').sort().map(f => d + '/' + f) : []);
      const aj = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets.json'), 'utf8'));
      const sobra = aj.filter(f => !disk.includes(f)), novo = disk.filter(f => !aj.includes(f));
      ok(!sobra.length && !novo.length, 'assets.json desatualizado: rode python3 tools/pwa.py', [...sobra.map(f => '- ' + f), ...novo.map(f => '+ ' + f)].slice(0, 12).join('\n'));
    }
    // ---------- 3. dados ----------
    if (fases.includes('dados')) {
      head('dados do jogo x arquivos');
      const pg = await abrir(b);
      const D = await pg.evaluate(() => ({
        en: Object.entries(CFG.enemies).map(([k, e]) => ({ k, sp: typeof e.sprite === 'string' ? e.sprite : e.sprite && e.sprite.idle, weapon: e.weapon, drop: e.drop })),
        cuts: [...Combat.CUTS], wp: Object.entries(WEAPONS).map(([k, w]) => ({ k, hand: w.hand, icon: w.icon })), wnames: Object.keys(WEAPONS),
        others: (typeof OTHERS !== 'undefined' ? OTHERS : []).map(o => ({ n: o.name, w: o.weapon })), special: Object.keys(SPECIAL).map(k => ({ k, run: k === 'mimico' ? 'function' : typeof Special[k] })),
        loot: [1, 2, 3].map(t => LOOT(t).length), sheets: 6 }));
      D.en.filter(e => e.sp).forEach(e => ok(exists(`img/${e.sp.replace(/_idle$/, '')}_idle.jpg`) || exists(`img/${e.sp}.jpg`), `bicho ${e.k}: sprite ${e.sp} não existe`));
      D.cuts.forEach(k => { ok(exists(`img/${k}_cut.webp`), `CUTS ${k}: falta img/${k}_cut.webp`); ok(exists(`img/${k}_fundo.jpg`), `CUTS ${k}: falta img/${k}_fundo.jpg`); });
      D.wp.filter(w => w.hand).forEach(w => ok(exists(`img/mao_${w.hand}.webp`), `arma ${w.k}: mão mao_${w.hand}.webp não existe`));
      D.wp.filter(w => typeof w.icon === 'number').forEach(w => ok(w.icon < D.sheets * 8 && exists(`img/${['itens', 'itens_2', 'itens_3', 'itens_4', 'itens_5', 'itens_6'][Math.floor(w.icon / 8)]}.jpg`), `arma ${w.k}: ícone ${w.icon} fora das folhas de itens`));
      D.en.filter(e => e.drop).forEach(e => ok(D.wnames.includes(e.drop), `bicho ${e.k}: drop "${e.drop}" não existe em WEAPONS`));
      D.others.forEach(o => ok(D.wnames.includes(o.w), `fantasma ${o.n}: arma "${o.w}" não existe em WEAPONS (a luta quebra)`));
      D.special.forEach(s => ok(s.run === 'function', `sala especial ${s.k} sem Special.${s.k}() (a sala quebra quando sorteada)`));
      D.loot.forEach((n, i) => ok(n > 0, `LOOT(${i + 1}) vazio`));
      ok(!pg.errs.length, 'erro de JS ao carregar', pg.errs.join('\n')); await pg.close();
    }
    // ---------- 4. telas ----------
    if (fases.includes('voz')) {
      head('voz (o que ela sabe)');
      const pg = await abrir(b, { q: '?turbo&retruca' });
      const sem = await pg.evaluate(() => { const r = [];
        Object.keys(CFG.enemies).forEach(k => { if (!Voz.name('bicho', k)) r.push('bicho ' + k); });
        Object.keys(ITEMS).forEach(k => { if (!Voz.name('item', k)) r.push('item ' + k); });
        Object.keys(SPECIAL).forEach(k => { if (!Voz.name('sala', k)) r.push('sala ' + k); });
        Object.keys(BIOMES).forEach(k => { if (!Voz.name('bioma', k)) r.push('bioma ' + k); });
        Object.keys(WEAPONS).forEach(k => { if (!Voz.name('arma', k)) r.push('arma ' + k); }); return r; });
      ok(!sem.length, 'a Voz tem nome pra tudo', sem.join(', '));
      // toda regra, com fatos "quase vazios" e com fatos cheios, roda sem exceção e sem "undefined" na fala
      const ruins = await pg.evaluate(() => { Game.newRun(); P.name = 'Robo'; const bad = [], cheio = { k: 'rato', nm: 'rato', art: 'um rato', first: true, boss: true, killedMe: 3, kSp: 7, hp: .1, perfRun: 4, w: 'Soco', rar: 'lendario', b: 'pedra', art2: 'ao', kn: 'Rato', same: 4, rec: true, lastK: 'Rato', killers: { Rato: 4 }, best: 9, runs: 12, acid: true };
        Voz.R.forEach((r, i) => { [{}, cheio].forEach(f => { try { const F = Voz.F(f === cheio ? cheio : {}); if (r.if(F)) { const L = r.L(F); if (!Array.isArray(L)) bad.push(r.c + i + ' não devolve lista'); else if (f === cheio) L.forEach(l => { if (/undefined|NaN|\[object/.test(l)) bad.push(r.c + i + ': ' + l); }); } } catch (e) { bad.push(r.c + i + ' quebra: ' + e.message); } }); });
        return bad; });
      ok(!ruins.length, `${await pg.evaluate(() => Voz.R.length)} regras da Voz rodam limpas`, ruins.join('\n'));
      // conceito chamado no código precisa ter regra
      const usados = new Set(); fs.readdirSync(path.join(ROOT, 'js')).forEach(f => { const t = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'); for (const m of t.matchAll(/Voz\.(?:ev|note|pick)\('(\w+)'/g)) usados.add(m[1]); });
      const temRegra = await pg.evaluate(() => [...new Set(Voz.R.map(r => r.c))]); const orf = [...usados].filter(c => c !== 'conceito' && !temRegra.includes(c));
      ok(!orf.length, 'todo conceito que o jogo manda pra Voz tem regra', orf.join(', '));
      // caixinha: abre, responde "cala", silencia; depois some sozinha sem clique
      const cx = await pg.evaluate(async () => { Game.newRun(); P.name = 'Robo'; document.getElementById('title').classList.add('gone'); const plan = { voicePick: 0, ents: [{ room: 'empty' }], claim: { text: 'uma fogueira', lie: true } };
        const pr = Voz.retruca(plan, ['cala', 'mentira', 'porque']); await new Promise(r => setTimeout(r, 120)); const n = document.querySelectorAll('#retruca button').length;
        document.querySelector('#retruca button[data-k="cala"]').click(); const t0 = Date.now(); while (!(Text.waiting || Text.skip) && Date.now() - t0 < 2000) await new Promise(r => setTimeout(r, 20));
        for (let i = 0; i < 40 && Text.waiting !== undefined; i++) { Text.advance(); await new Promise(r => setTimeout(r, 30)); }
        await Promise.race([pr, new Promise(r => setTimeout(r, 3000))]); return { n, silent: P.silent, rude: Memory.data.voz.rude }; });
      ok(cx.n === 3 && cx.silent === 2 && cx.rude === 1, 'caixinha: 3 respostas, "cala" deixa ela muda 2 encruzilhadas', JSON.stringify(cx));
      const some = await pg.evaluate(async () => { const pr = Voz.box(['valeu'], 300); const r = await pr; await new Promise(x => setTimeout(x, 350)); return [r, !!document.getElementById('retruca')]; });
      ok(some[0] === null && !some[1], 'caixinha some sozinha sem resposta', JSON.stringify(some));
      ok(!pg.errs.length, 'voz sem erro de JS', pg.errs.join('\n')); await pg.close();
    }
    if (fases.includes('telas')) {
      head('telas (PC, celular deitado, celular baixinho)');
      for (const [w, h] of [[1280, 720], [844, 390], [766, 246]]) {
        const pg = await abrir(b, { w, h, q: '' });
        await pg.click('#title'); await pg.waitForTimeout(300);
        ok(await pg.evaluate(() => document.querySelectorAll('#saves .slot').length === 3), `${w}x${h}: tela de saves sem 3 slots`);
        const fora = await pg.evaluate(() => [...document.querySelectorAll('#saves button')].filter(b => { const r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1; }).length);
        ok(!fora, `${w}x${h}: ${fora} botão(ões) dos saves fora da tela`);
        await pg.click('#saves .slot .go'); await pg.waitForTimeout(500);
        await pg.evaluate(() => { Flow.bump(); P.name = 'Robo'; P.hasLens = true; P.metRat = true; P.depth = 6; setLight(60); Dev.go('mineiro'); });
        for (let i = 0; i < 40; i++) { await pg.waitForTimeout(250); if ((await estado(pg)).ch.some(c => /STATUS/.test(c))) break; await pg.keyboard.press('Space'); }
        const st = await estado(pg); ok(st.ch.some(c => /STATUS/.test(c)), `${w}x${h}: luta não chegou nas opções`, st.text);
        const cf = await pg.evaluate(() => [...document.querySelectorAll('#choices .choice')].filter(b => { const r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1; }).map(b => b.textContent));
        ok(!cf.length, `${w}x${h}: botões da luta fora da tela`, cf.join(', '));
        ok(!pg.errs.length, `${w}x${h}: erro de JS`, pg.errs.join('\n')); await pg.close();
      }
    }
    // ---------- 5. cenas ----------
    if (fases.includes('cenas')) {
      head('cenas (cada sala, bicho e cena do DEV)');
      const pg = await abrir(b);
      await pg.evaluate(() => { Memory.data.deaths = [1, 2, 3, 4].map(i => ({ run: i, name: 'Teste' + i, depth: 3 + i, weapon: i % 2 ? 'Navalha' : 'Soco', cause: 'Rato', words: 'Não confie nele.' })); Memory.save(); });
      await pg.click('#title'); await pg.waitForTimeout(300);
      const keys = (await pg.evaluate(() => [...Object.keys(SPECIAL).map(k => 'sp:' + k), ...Object.keys(CFG.enemies), 'chest', 'campfire', 'shop', 'npc', 'ghost', 'empty', 'throne'])).filter(k => k.includes(FILT));
      let n = 0;
      for (const k of keys) {
        pg.errs.length = 0;
        await pg.evaluate(k => { Modal.close(); P.xp = 5; P.hp = P.hpmax = 30; P.depth = 5; P.items = { dente: 2, chave: 1, caco: 1, cogumelo: 1, ovo: 1, vela: 1 }; Dev.go(k); }, k);
        const t0 = Date.now(); let fim = '', last = '', tl = Date.now(), linhas = [];
        await pg.waitForTimeout(250);
        while (Date.now() - t0 < 25000) {
          await pg.waitForTimeout(40); const st = await estado(pg);
          const sig = st.text + '|' + st.ch.join() + st.modal + st.qte; if (sig !== last) { last = sig; tl = Date.now(); linhas.push((st.sp ? st.sp + ': ' : '') + st.text.slice(0, 90).replace(/\n/g, ' / ')); }
          if ((st.scene === 'cross' || st.scene === 'fork') && st.ch.length && !st.busy) { fim = 'encruzilhada'; break; }
          if (st.title || st.saves) { fim = 'título'; break; }
          if (st.name) { fim = 'run nova'; break; }
          if (Date.now() - tl > 9000) break; // travou: nada muda
          await passo(pg, st);
        }
        n++; ok(!!fim, `cena ${k} travou (25 s sem voltar pra encruzilhada)`, linhas.slice(-4).join('\n'));
        ok(!pg.errs.length, `cena ${k}: erro de JS`, [...new Set(pg.errs)].join('\n'));
        if (fim === 'título' || fim === 'run nova') { await pg.evaluate(() => { document.getElementById('title').classList.add('gone'); const s = document.getElementById('saves'); if (s) s.classList.remove('open'); Game.newRun(); }); await pg.waitForTimeout(400); }
      }
      const fl = await pg.faltando(); ok(!fl.length, 'arquivos pedidos pelo jogo que não existem', fl.join('\n'));
      console.log(`  ${n} cenas jogadas`); await pg.close();
    }
    // ---------- 6. saves ----------
    if (fases.includes('saves')) {
      head('saves');
      const pg = await abrir(b, { q: '?turbo&save', limpar: false });
      await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('idol_memory_v3', JSON.stringify({ runs: 3, deaths: [{ run: 2 }], endings: ['saida'], seen: { intro: 1 } })); }); await pg.reload(); await pg.waitForTimeout(400);
      ok(await pg.evaluate(() => !!localStorage.getItem('idol_slot_1') && !localStorage.getItem('idol_memory_v3') && Memory.data.runs === 3), 'save antigo não migrou pro slot 1');
      await pg.evaluate(() => { Memory.use(2); Game.newRun(); document.getElementById('title').classList.add('gone'); }); await pg.waitForTimeout(500);
      await pg.evaluate(() => { Flow.bump(); P.name = 'Robo'; P.hasLens = true; P.metRat = true; P.depth = 7; P.weapon = 'Faca'; Game.next(); }); await pg.waitForTimeout(800);
      const s = await pg.evaluate(() => Memory.data.suspend && [Memory.data.suspend.P.depth, Memory.data.suspend.P.weapon]);
      ok(s && s[0] === 7 && s[1] === 'Faca', 'save na encruzilhada não gravou', JSON.stringify(s));
      ok(await pg.evaluate(() => !Memory.peek(1).suspend), 'save vazou pro slot errado');
      await pg.reload(); await pg.waitForTimeout(400);
      await pg.evaluate(() => { Saves.open(); Saves.cont(2); }); await pg.waitForTimeout(2500);
      const r = await pg.evaluate(() => [P.name, P.depth, P.weapon]); ok(r[0] === 'Robo' && r[1] >= 7 && r[2] === 'Faca', 'continuar não restaurou a run', JSON.stringify(r));
      await pg.evaluate(() => { Saves.open(); Saves.enter(2); Game.newRun(); }); await pg.waitForTimeout(400);
      ok(await pg.evaluate(() => !Memory.data.suspend && P.depth === 0), 'nova run não apagou a run salva');
      ok(!pg.errs.length, 'saves: erro de JS', pg.errs.join('\n')); await pg.close();
    }
    // ---------- 7. finais ----------
    if (fases.includes('finais')) {
      head('finais');
      const pg = await abrir(b); await pg.click('#title'); await pg.waitForTimeout(600);
      const clica = async (re, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) {
        const r = await pg.evaluate(src => { const re = new RegExp(src); if (document.getElementById('cutscene').classList.contains('open')) { Cut.next(); return 'cut'; }
          if (document.getElementById('page').classList.contains('open')) { Page.close(); return 'page'; }
          const b = [...document.querySelectorAll('#choices .choice')].find(b => re.test(b.textContent) && !b.disabled); if (b) { b.click(); return 'ok'; } return null; }, re.source);
        if (r === 'ok') return true; await pg.waitForTimeout(50); } return false; };
      const titulo = () => pg.evaluate(() => !document.getElementById('title').classList.contains('gone'));
      await pg.evaluate(() => { P.depth = 4; Dev.go('sp:saida_falsa'); });
      ok(await clica(/Subir/), 'A Saída: sem a opção Subir');
      for (let i = 0; i < 200 && !(await titulo()); i++) { await pg.evaluate(() => { if (document.getElementById('cutscene').classList.contains('open')) Cut.next(); }); await pg.waitForTimeout(60); }
      ok(await titulo(), 'A Saída: não voltou pro título');
      await pg.click('#title'); await pg.waitForTimeout(600);
      await pg.evaluate(() => { P.knowsName = true; Memory.data.pages = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; P.guardianDown = true; P.hints = 3; Dev.go('throne'); });
      await clica(/Costelas|Runas/); ok(await clica(/Elias/), 'O Nome: sem a opção Elias');
      await clica(/\[ \.\.\. \]/, 30000); let viu = false;
      for (let i = 0; i < 300; i++) { if ((await pg.evaluate(() => document.getElementById('speaker').innerText)) === '???') viu = true; if (await clica(/Cair de novo/, 100)) break; }
      ok(viu, 'O Nome: pós-créditos não apareceu'); ok((await pg.evaluate(() => Memory.data.endings)).includes('nome'), 'O Nome: final não foi gravado');
      ok(!pg.errs.length, 'finais: erro de JS', pg.errs.join('\n')); await pg.close();
    }
    // ---------- 8. qte ----------
    if (fases.includes('qte')) {
      head('qte (tools/robo/qte.js)');
      try { execFileSync(process.execPath, [path.join(__dirname, 'qte.js')], { stdio: 'pipe', timeout: 120000 }); R.ok++; console.log('  ok'); }
      catch (e) { ok(false, 'robô da brecha', String(e.stdout || '').split('\n').filter(l => /FALHA/.test(l)).join('\n') || String(e.stderr || e.message)); }
    }
    // ---------- 9. bot ----------
    if (fases.includes('bot') && BOT_S > 0) {
      head(`bot (joga ${BOT_S} s em turbo; trava = nada muda por 10 s)`);
      const pg = await abrir(b); const t0 = Date.now(); let last = '', tl = Date.now(), runs = new Set(), maxD = 0, travas = 0, log = [];
      while (Date.now() - t0 < BOT_S * 1000) {
        await pg.waitForTimeout(50); let st; try { st = await estado(pg); } catch (e) { ok(false, 'bot: página morreu', e.message); break; }
        if (st.P) { runs.add(st.P.run); maxD = Math.max(maxD, st.P.d); }
        const sig = st.text + '|' + st.ch.join() + st.modal + st.qte + st.title + st.saves; if (sig !== last) { last = sig; tl = Date.now(); log.push(`[r${st.P && st.P.run} d${st.P && st.P.d}] ${(st.sp ? st.sp + ': ' : '')}${st.text.slice(0, 80).replace(/\n/g, ' / ')}`); log = log.slice(-6); }
        if (Date.now() - tl > 10000) { travas++; ok(false, `bot: travou na profundidade ${st.P && st.P.d} (cena ${st.scene})`, log.join('\n')); tl = Date.now(); await pg.evaluate(() => { Flow.bump(); Modal.close(); Game.newRun(); }); continue; }
        if (st.title) { await pg.click('#title'); continue; }
        await passo(pg, st, /Recusar|Subir/).catch(() => {});
      }
      console.log(`  ${runs.size} runs, profundidade máxima ${maxD}, ${travas} travamentos`);
      ok(!pg.errs.length, 'bot: erro de JS', [...new Set(pg.errs)].slice(0, 8).join('\n'));
      const fl = await pg.faltando(); ok(!fl.length, 'bot: arquivos pedidos que não existem', fl.join('\n')); await pg.close();
    }
  } catch (e) { ok(false, 'o próprio robô quebrou', e.stack); }
  await b.close();
  console.log(`\n${R.falhas.length ? '✗' : '✓'} ${R.ok} checagens ok, ${R.falhas.length} falha(s) em ${Math.round((Date.now() - t00) / 1000)} s`);
  if (R.falhas.length) console.log(R.falhas.map(f => ' - ' + f.split('\n')[0]).join('\n'));
  process.exit(R.falhas.length ? 1 : 0);
})();
