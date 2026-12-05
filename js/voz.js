// ---------- A VOZ QUE ASSISTE: fatos + regras (estilo "Response System" do Left 4 Dead / falas do Hades) ----------
// Qualquer parte do jogo avisa o que aconteceu:
//   await Voz.ev('conceito', {fatos})  -> pode falar na hora (só em momento que dá pra esperar)
//   Voz.note('conceito', {fatos})      -> guarda; ela comenta na próxima encruzilhada (Voz.flush)
// Ela junta esses fatos com o que sabe de você (Voz.F: run, mortes, recorde, obediência, grosserias...),
// testa as regras do conceito, e a MAIS ESPECÍFICA que passar ganha (peso w). Respeita "uma vez na vida",
// "uma vez por run" e intervalo mínimo, e não fala sempre (chance p).
// Bicho/item/sala/bioma novo cai nas regras genéricas com o NOME dele: ela comenta sem ninguém escrever fala nova.
// O robô (tools/robo/geral.js, fase voz) confere que todo bicho/item/sala/bioma tem nome pra ela usar.
const Voz = {
  m() { const d = Memory.data; return d.voz || (d.voz = { rude: 0, thx: 0, acc: 0, accOk: 0, why: 0, who: 0, diary: 0, met: {}, items: {}, rooms: {}, bios: {}, weap: {} }); },
  name(kind, k) { // nome legível de qualquer coisa do jogo (a Voz nunca fala "undefined")
    const en = typeof CFG !== 'undefined' && CFG.enemies[k], it = typeof ITEMS !== 'undefined' && ITEMS[k], sp = typeof SPECIAL !== 'undefined' && SPECIAL[k], bi = typeof BIOMES !== 'undefined' && BIOMES[k];
    if (kind === 'bicho') return en ? (en.nm || en.name || '').replace(/^(o|a|os|as) /i, '') : '';
    if (kind === 'item') return it ? it.name : '';
    if (kind === 'sala') return sp ? sp.name : '';
    if (kind === 'bioma') return bi ? bi.name : '';
    if (kind === 'arma') return typeof WEAPONS !== 'undefined' && WEAPONS[k] ? k : '';
    return '';
  },
  F(f = {}) { // tudo que ela "sabe" agora
    const d = Memory.data, v = this.m(), st = (P && P.st) || {}, deaths = d.deaths || [];
    const kn = x => (x && x.cause || '').split(',')[0], killers = {}; deaths.forEach(x => { if (x.cause) killers[kn(x)] = (killers[kn(x)] || 0) + 1; });
    return Object.assign({
      name: P ? P.name : '', depth: P ? P.depth : 0, hp: P ? P.hp / P.hpmax : 1, run: P ? P.run : 0, runs: d.runs || 0,
      deaths: deaths.length, last: deaths[deaths.length - 1] || null, lastK: kn(deaths[deaths.length - 1]), best: d.bestDepth || 0, killers,
      weapon: P ? P.weapon : '', obey: P ? P.obedience : 0, caught: P ? P.caught : 0, mood: P ? P.mood : null,
      kills: st.kills || 0, perfect: st.perfect || 0, brecha: st.brecha || 0, pages: (d.pages || []).length,
      t: typeof AI !== 'undefined' ? AI.tension() : .5, rude: v.rude, thx: v.thx, acid: !!(P && P.acid),
      bio: typeof Biome !== 'undefined' && P ? Biome.current() : 'pedra', trust: typeof Profile !== 'undefined' ? Profile.trust() : null
    }, f);
  },

  // ===== REGRAS =====  c: conceito · w: especificidade (maior ganha) · p: chance · once: 'vida' | 'run' · cd: encruzilhadas entre usos
  R: [
    // --- começo da run (veterano)
    { c: 'inicio', w: 9, p: .9, once: 'run', if: f => f.acid || (f.rude >= 2 && f.runs > 1), L: f => [`Vai mandar eu calar a boca de novo, ${f.name}? A caverna lembra. Eu também.`, 'Da última vez você foi grosso comigo. Hoje eu escolho não ajudar tanto.'] },
    { c: 'inicio', w: 6, p: .7, once: 'run', if: f => f.lastK && f.killers[f.lastK] >= 3, L: f => [`${cap(f.lastK)}. ${f.killers[f.lastK]} vezes já. Hoje vai ser diferente? Não vai.`] },
    { c: 'inicio', w: 5, p: .6, once: 'run', if: f => f.best >= 8, L: f => [`Profundidade ${f.best}. Foi o mais fundo que você chegou. Eu lembro do seu cheiro lá embaixo.`] },
    { c: 'inicio', w: 3, p: .5, once: 'run', if: f => f.runs >= 10, L: f => [`Tentativa ${f.run}. Eu parei de contar na décima. Mentira, eu conto todas.`, 'Você volta sempre. Isso é coragem ou é a coroa te chamando?'] },
    // --- luta
    { c: 'luta', w: 8, p: 1, if: f => f.gate, L: () => [] }, // portão já tem fala própria
    { c: 'luta', w: 7, p: .85, if: f => f.first && f.boss, L: f => [`${cap(f.nm)}. Esse eu nunca vi ninguém vencer.`, `Ah. ${cap(f.nm)}. Boa sorte. De verdade, dessa vez.`] },
    { c: 'luta', w: 6, p: .75, if: f => f.first, L: f => [`${cap(f.nm)}... esse eu ainda não tinha te visto enfrentar. Eu gosto de assistir a primeira vez.`, `Bicho novo. ${cap(f.nm)}. Olha como ele se mexe antes de bater.`, `Nunca te vi contra ${f.art}. Vamos descobrir juntos.`] },
    { c: 'luta', w: 6, p: .8, if: f => f.killedMe >= 2, L: f => [`${cap(f.nm)} de novo. Já te matou ${f.killedMe} vezes. Ele lembra do gosto.`, `Esse aí te conhece, ${f.name}. ${f.killedMe} vezes.`] },
    { c: 'luta', w: 4, p: .35, if: f => f.hp < .35, L: () => ['Com esse sangue todo pra fora? Que corajoso.', 'Você mal fica de pé. Ele percebe.'] },
    { c: 'luta', w: 3, p: .25, if: f => f.kSp >= 6, L: f => [`Você já derrubou ${f.kSp} desses. Ele sabe. Olha como treme.`] },
    { c: 'luta', w: 9, p: .9, if: f => f.k === 'carrasco' && f.first, L: () => ['Esse aí... era um de nós. Agora ele cuida de quem foge. Pode fugir, se quiser ver.', 'Não foge dele. Sério. Dessa vez eu tô falando sério.'] },
    // --- vitória
    { c: 'vitoria', w: 7, p: .8, if: f => f.first && f.hp > .7, L: f => [`Primeira vez contra ${f.art} e quase nem arranhou. Hm.`, 'Hm. Você aprende rápido. Isso me preocupa.'] },
    { c: 'vitoria', w: 6, p: .7, if: f => f.hp < .2, L: () => ['Por um fio. Literalmente.', 'Você ganhou. Mas olha o seu estado.', 'Vivo. Por pouco. Eu quase comemorei antes.'] },
    { c: 'vitoria', w: 5, p: .6, if: f => f.perfRun >= 3, L: () => ['Esquivando assim, até parece que você sabe o que vem.', 'Você dança bem no escuro.'] },
    { c: 'vitoria', w: 2, p: .12, if: () => true, L: () => ['Mais um no chão.', 'Hm.', 'Continua.'] },
    // --- arma nova equipada
    { c: 'arma', w: 6, p: .8, if: f => f.rar === 'lendario', L: f => [`${f.w}. Isso aí não é coisa de mineiro. Onde você achou?`, `${f.w}... eu conheci o dono disso. Ele também achou que ia sair.`] },
    { c: 'arma', w: 4, p: .5, if: f => f.first, L: f => [`${f.w}. Nunca te vi com uma dessas.`, `${f.w}? Vamos ver se combina com você.`] },
    { c: 'arma', w: 2, p: .15, if: () => true, L: f => [`Trocou de novo. ${f.w} agora.`] },
    // --- item novo
    { c: 'item', w: 6, p: .9, if: f => f.k === 'caco', L: () => ['Esse caco... joga isso fora. Espelho dá azar aqui embaixo.', 'Eu não gosto desse caco. Ele mente sobre mim.'] },
    { c: 'item', w: 4, p: .55, if: f => f.first && f.nm, L: f => [`${f.nm}? Guarda bem. Coisa que aparece aqui embaixo sempre tem dono.`, `${f.nm}. Nunca te vi carregando isso.`] },
    // --- sala especial (depois que sai)
    { c: 'sala', w: 5, p: .55, if: f => f.first && f.nm, L: f => [`${f.nm}... poucos voltam de lá falando. Você voltou.`, `Então você conheceu ${f.nm.toLowerCase()}. Eu avisaria. Se você perguntasse.`] },
    { c: 'sala', w: 2, p: .12, if: f => f.nm, L: f => [`${f.nm} de novo. Você gosta de lugar estranho.`] },
    // --- bioma
    { c: 'bioma', w: 7, p: .9, if: f => f.depth > f.best && f.best > 0, L: f => [`Você nunca desceu tanto. ${f.nm}. Daqui pra frente eu também não sei o que tem.`, `Mais fundo que da última vez. Ninguém aqui te conhece ainda.`] },
    { c: 'bioma', w: 5, p: .7, if: f => f.first, L: f => [`${f.nm}. Respira devagar.`, `Bem-vindo ${f.art2} ${f.nm}. Eu morava aqui perto. Antes.`] },
    // --- encruzilhada (fala solta sobre a sua trajetória)
    { c: 'cruz', w: 6, p: .5, cd: 4, if: f => f.hp < .25, L: f => [`Você está sangrando, ${f.name}. Escolhe uma fogueira, se eu deixar.`, 'Esse sangue no chão vai atrair coisa.', 'Respira. Eu escuto seu coração daqui. Tá rápido.'] },
    { c: 'cruz', w: 5, p: .35, cd: 6, if: f => f.kills >= 6 && f.hp > .6, L: f => [`${f.kills} bichos já. A caverna está ficando com medo de você.`, 'Você está gostando disso. Eu vejo.'] },
    { c: 'cruz', w: 5, p: .4, once: 'run', if: f => f.obey >= 3, L: () => ['Você me escuta direitinho hoje. Eu poderia me acostumar.'] },
    { c: 'cruz', w: 5, p: .4, once: 'run', if: f => f.obey <= -3, L: () => ['Você não ouve nada que eu falo. Então pra que eu falo?', 'Desobedecer virou hábito. Hábito é fácil de prever.'] },
    { c: 'cruz', w: 4, p: .3, once: 'run', if: f => f.weapon === 'Soco' && f.depth >= 4, L: () => ['Ainda no soco? Você é teimoso ou é pobre?'] },
    { c: 'cruz', w: 4, p: .3, once: 'run', if: f => f.brecha >= 6, L: () => ['Você enxerga as brechas rápido. Rápido demais.'] },
    { c: 'cruz', w: 3, p: .3, once: 'run', if: f => f.depth === f.best && f.best >= 4, L: f => [`Profundidade ${f.depth}. Igual ao seu recorde. Daqui você nunca passou.`] },
    // --- eventos da caverna
    { c: 'evento', w: 6, p: .8, if: f => f.k === 'pedras' && f.acid, L: () => ['Ouviu? A caverna também não gosta de você.', 'Eu disse que ela escuta.'] },
    { c: 'evento', w: 5, p: .7, if: f => f.k === 'pedras', L: f => ['Agora não tem pra onde correr. Que pena.', `Encurralado, ${f.name}. Mostra o que sabe.`] },
    { c: 'evento', w: 5, p: .6, if: f => f.k === 'apagao', L: () => ['Escuro, né? Agora você sabe como é aqui pra mim.', 'Sem a Lente você é só olhos. E olhos mentem.'] },
    { c: 'evento', w: 4, p: .5, if: f => f.k === 'morcegos', L: () => ['Eles levam o que brilha. E o que cura. Aprenderam com alguém.'] },
    { c: 'evento', w: 4, p: .5, if: f => f.k === 'gas', L: () => ['Respira pela boca não. Isso. Agora tosse.', 'Gás. Mata devagar. Meu jeito preferido.'] },
    { c: 'evento', w: 5, p: .8, if: f => f.k === 'alavanca', L: () => ['...Quem te mostrou essa alavanca? Eu não mostrei.', 'Olhos atentos. Eu não gosto de olhos atentos.', 'Hmpf. Sorte de quem olha pros cantos.'] },
    { c: 'evento', w: 4, p: .5, if: f => ['fonte', 'mochila', 'brisa', 'estalactite'].includes(f.k), L: () => ['Hm. Até a caverna fica com pena de você às vezes.', 'Não se acostuma.', 'Isso não fui eu.'] },
    { c: 'evento', w: 6, p: .9, if: f => f.k === 'cacado', L: f => ['Ah, não. Você fugiu *dele*? Ninguém foge dele duas vezes.', `Corre, ${f.name}. Corre bastante. Não vai adiantar.`, 'Ele cuidava de quem fugia da mina. Ainda cuida.'] },
    { c: 'evento', w: 6, p: .9, if: f => f.k === 'alcancado', L: () => ['Eu avisei. Ele sempre alcança.', 'Agora sim. Sem porta, sem corrida. Só vocês dois.'] },
    { c: 'evento', w: 6, p: .8, if: f => f.k === 'despiste', L: () => ['Comprou o carrasco com a caveira? Eu podia ter feito de graça. Se você pedisse com educação.', 'A caveira e os amigos dela. Ela vai te cobrar mais caro um dia.'] },
    { c: 'evento', w: 1, p: .35, if: () => true, L: () => ['A caverna está acordada hoje.', 'Ela mexe com você porque gosta. Igual eu.'] },
    // --- morte (ela comenta a SUA história, não uma frase solta)
    { c: 'morte', w: 8, p: .9, if: f => f.rec, L: f => [`Profundidade ${f.depth}. Seu recorde. Que pena terminar justo no melhor dia.`, 'Nunca você tinha chegado tão longe. Eu quase deixei.'] },
    { c: 'morte', w: 7, p: .9, if: f => f.same >= 3, L: f => [`${cap(f.kn)}. De novo. ${f.same} vezes. Você não aprende.`, `${f.same} vezes pelo mesmo bicho. Ele já tem seu nome riscado na parede.`] },
    { c: 'morte', w: 6, p: .8, if: f => f.acid, L: () => ['Agora você não manda eu calar a boca, né?', 'Silêncio. Do jeito que você queria.'] },
    { c: 'morte', w: 5, p: .7, if: f => f.depth <= 2 && f.runs > 3, L: () => ['Tão cedo? Nem deu tempo de eu me divertir.', 'Na entrada. Que vergonha.'] },
    { c: 'morte', w: 4, p: .6, if: f => f.obey <= -3, L: () => ['Se tivesse me ouvido... não, sério. Se tivesse me ouvido.'] },
    { c: 'morte', w: 4, p: .6, if: f => f.obey >= 3, L: () => ['Você fez tudo que eu mandei. E mesmo assim. Engraçado, né?'] },
    // --- volta do silêncio
    { c: 'volta', w: 5, p: 1, if: f => f.rude >= 3, L: f => ['Voltei. Não porque você pediu. Porque *ela* manda.', `Pode mandar calar de novo, ${f.name}. Eu volto sempre. É meu castigo e o seu.`] },
    { c: 'volta', w: 1, p: 1, if: () => true, L: () => ['Voltei. Sentiu minha falta? ...Não precisa responder. Eu lembro do que você disse.', 'Pronto, já passou o castigo? O meu ou o seu?', 'Tava quieto demais, né? Eu vi você hesitar.'] }
  ],

  pick(c, f) {
    const F = this.F(Object.assign({ c }, f)), cd = P ? (P.vozCd = P.vozCd || {}) : {}, onceR = P ? (P.vozOnce = P.vozOnce || {}) : {}, seen = Memory.data.seen || {};
    let best = null;
    this.R.forEach((r, i) => {
      if (r.c !== c) return; const id = c + i;
      if (r.once === 'run' && onceR[id]) return; if (r.once === 'vida' && seen['voz_' + id]) return;
      if (r.cd && cd[id] != null && F.depth - cd[id] < r.cd) return;
      let ok = false; try { ok = r.if(F); } catch (e) { ok = false; }
      if (ok && (!best || r.w > best.r.w)) best = { r, id };
    });
    if (!best || !chance(best.r.p)) return null;
    const lines = best.r.L(F).filter(l => l && !/undefined|NaN|null/.test(l)); if (!lines.length) return '';
    if (best.r.once === 'run') onceR[best.id] = 1; if (best.r.once === 'vida') Memory.once('voz_' + best.id);
    if (best.r.cd) cd[best.id] = F.depth;
    return Memory.fresh('voz_' + best.id, lines);
  },
  quiet() { return P && P.silent > 0; },
  async ev(c, f = {}) { if (this.quiet()) return false; const l = this.pick(c, f); if (!l) return false; await voice(l); return true; },
  note(c, f = {}) { if (!P) return; (P.vozQ = P.vozQ || []).push([c, f]); if (P.vozQ.length > 6) P.vozQ.shift(); },
  async flush() { // na encruzilhada: no máximo UMA fala sobre o que aconteceu desde a última
    if (!P || this.quiet()) return false; const q = P.vozQ || []; P.vozQ = [];
    if (!P.vozIni) { P.vozIni = 1; if (await this.ev('inicio')) return true; }
    for (const [c, f] of q.reverse()) { const l = this.pick(c, f); if (l) { await voice(l); return true; } }
    return this.ev('cruz');
  },
  // atalhos que já marcam "primeira vez" na memória
  async luta(def) {
    const v = this.m(), k = C.key || def.key, first = !v.met[k] && !(AI.sp(k).k + AI.sp(k).d); v.met[k] = 1; Memory.save();
    const nm = (C.nm || '').replace(/^(o|a) /, ''), art = (C.nm || '').replace(/^o /, 'um ').replace(/^a /, 'uma ');
    const base = (CFG.enemies[k] || {}).name || def.name || '', killedMe = base ? (Memory.data.deaths || []).filter(x => (x.cause || '').startsWith(base)).length : 0;
    return this.ev('luta', { k, nm, art, first, boss: !!C.boss, gate: !!def.gate, killedMe, kSp: AI.sp(k).k });
  },
  firstOf(bag, k) { const v = this.m(), b = v[bag] || (v[bag] = {}), first = !b[k]; b[k] = 1; Memory.save(); return first; },

  // ===== RESPONDER A VOZ =====  caixinha que some sozinha; ninguém é obrigado a responder
  REPLY: {
    cala: 'Cala sua boca.', valeu: 'Valeu.', mentira: 'Mentira.', porque: 'Por quê?', quem: 'Quem é você?', medo: 'Tá com medo?', diario: 'Eu li o diário.'
  },
  canReply(plan) {
    if (!P || TURBO > 1 && !/[?&]retruca/.test(location.search)) return false;
    if (Memory.once('voz_retruca1')) return true; // a 1ª vez sempre aparece (pra pessoa descobrir que dá)
    return chance(1 / 6);
  },
  opts(plan) {
    const ctx = [], pointing = plan && plan.voicePick >= 0, o = ['cala'];
    if (pointing) ctx.push('mentira', 'porque');
    if (!P.askedWho) ctx.push('quem');
    if (P.depth >= CFG.throneDepth - 4) ctx.push('medo');
    if (Memory.data.pages && Memory.data.pages.length >= 7 && !P.toldDiary) ctx.push('diario');
    ctx.push('valeu');
    const rest = ctx.sort(() => Math.random() - .5); if (pointing && chance(.6)) rest.sort((a, b) => ['mentira', 'porque'].includes(b) - ['mentira', 'porque'].includes(a));
    return o.concat(rest.slice(0, 2));
  },
  box(ids, ms) { // -> Promise(id | null). Clique fora, Espaço ou o tempo acabar fecham sem resposta.
    return new Promise(res => {
      const el = document.createElement('div'); el.id = 'retruca';
      el.innerHTML = ids.map(k => `<button data-k="${k}">${this.REPLY[k]}</button>`).join('') + `<i style="animation-duration:${ms}ms"></i>`;
      $('stage').appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
      let done = false; const end = k => { if (done) return; done = true; clearTimeout(t); document.removeEventListener('click', out, true); removeEventListener('keydown', key, true); el.classList.remove('on'); setTimeout(() => el.remove(), 300); res(k); };
      const out = e => { const b = e.target.closest('#retruca button'); if (b) { e.stopPropagation(); SFX && Audio2.tone(380, .08, 'square', .04); end(b.dataset.k); } else if (!e.target.closest('#retruca')) end(null); };
      const key = e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') end(null); };
      const t = setTimeout(() => end(null), ms);
      setTimeout(() => { document.addEventListener('click', out, true); addEventListener('keydown', key, true); }, 60);
    });
  },
  async retruca(plan, force) {
    if (!force && !this.canReply(plan)) return null;
    const k = await this.box(force || this.opts(plan), 3600);
    if (k) await this.answer(k, plan || {});
    return k;
  },
  async rage() { // a caverna se enfurece junto com ela
    shake(22); Audio2.noise(1.4, .35, 140, 1); flash('rgba(120,20,10,.28)', 700);
    if (typeof GFX !== 'undefined') GFX.pop('gfx_poeira', 'scr', { size: 80, x: 10, y: 0, hold: 1400, op: .7 });
    await narr(Memory.fresh('furia', ['A caverna treme. Pó cai do teto, como se a pedra tivesse ouvido.', 'Um ronco fundo sobe do chão. Lá embaixo, alguma coisa acordou de mau humor.', 'As paredes estalam. A escuridão fica mais perto.']));
  },
  async answer(k, plan) {
    const v = this.m(), lie = !!(plan.claim && plan.claim.lie), n = P.name; Memory.save();
    if (k === 'cala') {
      v.rude++; P.silent = 2; P.acid = true; AI.bump(.08); Memory.save();
      await voice(v.rude === 1 ? '...Tá.' : v.rude === 2 ? 'De novo isso. Tudo bem. Se vira sozinho.' : `${v.rude} vezes, ${n}. Você me manda calar a boca ${v.rude} vezes. A caverna escuta, sabia?`);
      await this.rage();
    } else if (k === 'valeu') {
      v.thx++; P.thx = (P.thx || 0) + 1; Memory.save(); // quem agradece confia, e quem confia ouve mais mentira (planCross)
      await voice(lie ? pick(['De nada. *De nada.*', 'Imagina. Hehe.']) : v.thx >= 5 ? 'Você é educado demais pra esse lugar.' : pick(['Viu? Não doeu.', 'Hm. De nada.']));
    } else if (k === 'mentira') {
      v.acc++;
      if (lie) { v.accOk++; plan.claim.known = true; P.caught++; Memory.save(); SFX.play('mentira', .6); await voice(pick(['...Como é que você...', 'Quem te contou?']));
        await voice(pick(['Tá. Talvez. Vai pelo outro, então, espertinho.', 'Hmpf. Sorte.'])); AI.bump(.03); }
      else if (plan.claim) { Memory.save(); await voice(pick(['Eu falei a verdade. Agora você vai ficar na dúvida. Isso é pior, né?', 'Pode ir conferir. Eu espero.'])); }
      else { Memory.save(); await voice(pick(['Mentira o quê? Eu só apontei.', 'Eu nem disse o que tem lá.'])); }
    } else if (k === 'porque') {
      v.why++; Memory.save(); const e = plan.ents && plan.ents[plan.voicePick];
      if (lie) await voice(pick(['Porque... porque sim. É seguro. *Confia.*', 'É que... eu sinto. Só isso. Vai.', 'Porque eu tô mandando. Precisa de outro motivo?'])); // a hesitação entrega
      else if (plan.claim && e) await voice({ campfire: 'Eu ouço a lenha estalando daqui.', chest: 'Cheiro de ferrugem e madeira velha. É baú.', empty: 'Silêncio total lá. Nem rato.' }[e.room] || 'Porque eu já vi o que tem lá.');
      else if (e && e.room === 'lens') await voice('Porque ela é a única coisa que *acha* a gente aqui embaixo.');
      else if (e && e.glow === 'red') await voice('O que tem lá te deixa mais forte. Ou morto. Os dois servem.');
      else await voice(pick(['Porque eu já vi gente demais escolher errado aqui.', 'Porque eu desci antes de você.']));
    } else if (k === 'quem') {
      P.askedWho = true; const i = v.who++, pg = (Memory.data.pages || []).length; Memory.save();
      const L = ['Ninguém. Uma voz. Isso não basta?', 'Alguém que desceu antes de você. Com a luz na mão. Como sempre.', 'Eu cuido de quem cai. É o que me resta.',
        'Eu tinha um nome. Ele ficou lá em cima, com o resto.', 'Pergunta pra Lente. Ela me conheceu antes de mim.'];
      await voice(pg >= 9 ? 'Para de ler aquilo. Eu sei que você leu. Não me chama por aquele nome.' : L[Math.min(i, L.length - 1)]);
    } else if (k === 'medo') {
      await voice(P.depth >= CFG.throneDepth - 2 ? 'Não. Sim. Não sei mais. Anda.' : 'Medo? Eu? ...Anda logo.');
    } else if (k === 'diario') {
      P.toldDiary = true; v.diary++; Memory.save(); await voice('Que diário? Não tem diário nenhum aqui embaixo. *Rasga.*');
      AI.bump(.03);
    }
  },
  // chamada no começo de cada encruzilhada: silêncio depois do "cala sua boca"
  async cross(plan) {
    if (!P) return;
    if (P.silent > 0) {
      plan.voicePick = -1; plan.claim = null; P.silent--;
      await narr(P.silent ? Memory.fresh('mudo', ['Silêncio. Pela primeira vez, só o seu isqueiro faz barulho.', 'Nenhuma voz. O escuro ficou maior sem ela.', 'Ela não diz nada. Você nunca percebeu como ela enchia o silêncio.']) : 'O silêncio pesa. Você quase sente falta dela. Quase.');
      if (!P.silent) P.vozBack = true; return true;
    }
    if (P.vozBack) { P.vozBack = false; await this.ev('volta'); }
    return false;
  }
};
