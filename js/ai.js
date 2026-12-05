// ---------- IA entre runs: a Voz e os bichos aprendem com VOCÊ (plano em docs/IA.md) ----------
// Tudo mora no localStorage via Memory.data: species, nemesis, log, lies, reads, dir.
// Voz: mentira estratégica (bandit), humor, lembranças específicas, diretor invisível.
// Inimigos: nêmesis, memória da espécie, temperamento individual, blefe adaptativo.
const AI = {
  // false = matar/morrer NÃO deixa os bichos mais fortes (nêmesis x1.25 por morte; diretor puxando bichos de profundidade acima). true = comportamento antigo.
  SCALE: false,
  // false = sem nêmesis (quem te matou não volta caçando você) e a espécie que te matou não fica mais agressiva. Desligado até o balanceamento
  NEMESIS: false,
  d() {
    const m = Memory.data;
    m.species = m.species || {}; m.log = m.log || []; m.reads = m.reads || { hit: 0, miss: 0 }; m.dir = m.dir || { t: .5 };
    m.lies = m.lies || { conteudo: { n: 0, w: 0 }, perigo: { n: 0, w: 0 }, reversa: { n: 0, w: 0 } };
    if (P) P.trail = P.trail || [];
    return m;
  },
  clamp: (x, a, b) => Math.max(a, Math.min(b, x)),
  COUNTER: { 1: '2', 2: '3', 3: '1' }, // quem avança → desvia; quem recua → provoca; quem debocha → bate

  // ================= DIRETOR INVISÍVEL =================
  // tensão 0..1: sobe com vitórias fáceis, desce com mortes seguidas. Nunca aparece na tela.
  tension() { return this.d().dir.t; },
  bump(x) { const d = this.d().dir; d.t = this.clamp(d.t + x, .05, .95); Memory.save(); },
  roomW(w) {
    const t = this.tension();
    if (t < .38) { w.campfire *= 1.5; w.chest *= 1.4; w.shop *= 1.2; w.combat *= .8; w.special *= .85; }
    else if (t > .62) { w.combat *= 1.25; w.special *= 1.2; w.campfire *= .7; w.chest *= .85; }
    return w;
  },
  depthShift() { const t = this.tension(); return t > .78 && this.SCALE ? 1 : t < .2 ? -1 : 0; }, // bichos de uma profundidade acima (só com SCALE) / abaixo

  // ================= HUMOR DA VOZ =================
  MOODS: {
    carinhosa: { end: [' Muito bem.', ' Isso. Assim.', ' Eu gosto quando você me ouve.'], shift: 'Você está me ouvindo. Isso é... bom. Muito bom.' },
    irritada: { end: [' Anda.', ' De novo, não.', ' Eu estou perdendo a paciência.'], shift: 'Chega. Eu cansei de ser gentil com você.' },
    desesperada: { end: [' Por favor.', ' Não faz isso comigo.', ' Escuta, só dessa vez.'], shift: 'Espera. Espera. Você está perto demais. Me escuta.' },
    debochada: { end: [' Hehe.', ' Que divertido.', ' Vai cair de novo, né?'], shift: 'Ah, você de novo. Eu já até separei um lugar na parede.' }
  },
  mood() {
    if (!P || !P.name) return null;
    if (P.acid) return 'irritada'; // mandou ela calar a boca nessa run
    const pv = (typeof Profile !== 'undefined' && Profile.prev) || {}, deep = P.depth >= CFG.throneDepth - 2;
    if (deep && P.obedience < 0) return 'desesperada';
    if (P.obedience <= -2 || P.caught >= 2) return 'irritada';
    if (P.obedience >= 2) return 'carinhosa';
    if ((pv.streak || 0) >= 3 || (Memory.data.streak || 0) >= 3) return 'debochada';
    return null;
  },
  moody(t) { // chamado por voice(): às vezes ela deixa escapar o humor no fim da frase
    if (!P || !P.mood || typeof t !== 'string' || t.length > 140 || /[?…]$|\.\.\.$/.test(t) || !chance(.2)) return t;
    return t + pick(this.MOODS[P.mood].end);
  },

  // ================= ENCRUZILHADA =================
  // Mentira estratégica: escolhe a tática que mais funcionou com VOCÊ (epsilon-greedy, 15% explora)
  tactic(plan) {
    const L = this.d().lies, tr = Profile.trust(), ok = ['conteudo'];
    if (plan.ents.some(e => e.glow === 'red' && (e.room === 'combat' || e.room === 'ghost'))) ok.push('perigo');
    if (tr != null && tr < .35 && plan.ents.some(e => ['campfire', 'chest', 'shop'].includes(e.room))) ok.push('reversa');
    if (chance(.15)) return pick(ok);
    return ok.sort((a, b) => (L[b].w + 1) / (L[b].n + 2) - (L[a].w + 1) / (L[a].n + 2))[0];
  },
  strategy(plan) {
    if (plan.voicePick < 0 || P.depth < CFG.voiceLieStart || (plan.claim && plan.claim.exit)) return;
    const t = this.tactic(plan); plan.tac = t;
    if (t === 'perigo') { plan.voicePick = plan.ents.findIndex(e => e.glow === 'red' && (e.room === 'combat' || e.room === 'ghost')); plan.claim = null; }
    else if (t === 'reversa') { // fala a verdade, apontando o caminho bom, sabendo que você vai pro outro
      const i = plan.ents.findIndex(e => ['campfire', 'chest', 'shop'].includes(e.room)), e = plan.ents[i];
      plan.voicePick = i; plan.reverse = true;
      plan.claim = { text: { campfire: 'uma fogueira', chest: 'um baú', shop: 'um mercador' }[e.room], lie: false };
    }
  },
  async crossLines(plan) {
    const m = this.d(); P.mood = this.mood();
    if (P.mood && P.mood !== P.moodSaid && P.depth >= 2) { P.moodSaid = P.mood; await voice(this.MOODS[P.mood].shift); return; }
    // profundidade onde você sempre morre
    const cnt = {}; (m.deaths || []).forEach(x => cnt[x.depth] = (cnt[x.depth] || 0) + 1);
    if (P.depth >= 3 && (cnt[P.depth] || 0) >= 3 && !P.toldDoom) { P.toldDoom = true; await voice(pick([`Profundidade ${P.depth}. Você *sempre* morre aqui.`, `Profundidade ${P.depth}. Conhece esse lugar? Você já morreu ${cnt[P.depth]} vezes nele.`, `Daqui pra baixo você nunca passou muito. Profundidade ${P.depth} é a sua parede.`])); return; }
    // lembrança específica de uma run antiga
    if (P.depth >= 2 && !P.toldLog && m.log.length >= 3 && chance(.14)) {
      const here = plan.ents.map(e => e.type), cand = [];
      m.log.forEach(r => r.trail.forEach(s => { if (here.includes(s.ent) && s.what && !/Lente|^algo$/.test(s.what)) cand.push([r, s]); }));
      if (cand.length) {
        P.toldLog = true; const [r, s] = pick(cand), d = ENT_INFO[s.ent].desc;
        await voice(pick([`Na tentativa #${r.run} você entrou ${por(d)}. Tinha ${s.what} lá.`, `Lembra da tentativa #${r.run}? Você foi ${por(d)}. Tinha ${s.what} lá.${r.killer ? ' Depois veio: ' + r.killer.toLowerCase() + '.' : ''}`,
          `${cap(d)}... ${r.name !== P.name ? r.name + ' entrou' : 'Você entrou'} aí uma vez. Encontrou ${s.what}.`]));
      }
    }
  },
  async afterPick(plan, idx, e) {
    this.d(); P.trail.push({ d: P.depth, ent: e.type, what: this.what(e) });
    if (e.room !== 'lens' && plan.ents.some(x => x.room === 'lens') && !P.toldSkipLens && chance(.7)) { P.toldSkipLens = true; await voice(pick(['Você passou reto pela Lente. Ela não esquece desfeita.', 'Deixou a Lente pra trás? Corajoso. Ou burro.', 'Ela vai te achar de novo. Coisas assim sempre acham.'])); }
    if (plan.voicePick < 0 || !plan.tac) return;
    const obeyed = idx === plan.voicePick, L = Memory.data.lies[plan.tac];
    L.n++; if (plan.reverse ? !obeyed : obeyed) L.w++; Memory.save();
    if (plan.reverse && !obeyed && chance(.6)) await voice(pick(['Eu sabia que você não ia. Era verdade, dessa vez.', 'Tinha uma fogueira lá. De verdade. Mas você não confia em mim, né?', 'Viu? É tão fácil mandar em quem desobedece.']));
  },
  what(e) {
    if (e.sp) return 'algo estranho';
    return { combat: 'uma luta', chest: 'um baú', campfire: 'uma fogueira', shop: 'o mercador', npc: 'alguém', ghost: 'um fantasma', empty: 'nada', lens: 'a Lente' }[e.room] || 'algo';
  },

  // ================= INIMIGOS =================
  TEMPERS: {
    covarde: ['Ele não para de olhar pras saídas.', 'Ele treme. Não de frio.'],
    berserker: ['Ele já chega espumando. Não vai parar.', 'Os olhos dele estão vermelhos de raiva, não de fome.'],
    ardiloso: ['Ele sorri. Bicho não devia sorrir.', 'Ele finge que manca. Você quase acredita.'],
    paciente: ['Ele espera. E espera. E espera.', 'Ele te rodeia devagar, sem pressa nenhuma.']
  },
  EPITHETS: ['Dente-Torto', 'o que Ri', 'Cicatriz', 'Olho-Branco', 'o Paciente', 'Unha-Preta', 'Meia-Orelha', 'o Que Lembra', 'Boca-Rasgada', 'o Seu Coveiro'],
  sp(key) { const s = this.d().species; return s[key] || (s[key] = { k: 0, d: 0 }); },

  // nêmesis aparece na sala de luta (game.js room)
  pickNemesis() {
    if (!this.NEMESIS) return null;
    const n = this.d().nemesis; if (!n || !P.metRat || P.metNem || P.depth < (n.depth || 1) - 1 || !chance(.3) || !CFG.enemies[n.key] || !(CFG.enemies[n.key].w > 0) || CFG.enemies[n.key].boss) { if (n && CFG.enemies[n.key] && CFG.enemies[n.key].boss) { this.d().nemesis = null; Memory.save(); } return null; } // save antigo com chefe de nêmesis: limpa
    P.metNem = true; return n.key;
  },
  start(def) { // logo depois de criar C
    C.gateFight = !!def.gate; C.defName = def.name;
    const m = this.d(), s = this.sp(C.key || C.name);
    // temperamento (bosses nunca covardes)
    C.temper = weighted(['covarde', 'berserker', 'ardiloso', 'paciente'], C.boss ? [0, 3, 3, 3] : [2, 3, 3, 2]);
    // memória da espécie
    C.attitude = s.k >= 6 && s.k >= 3 * (s.d + 1) ? 'medo' : this.NEMESIS && s.d >= 2 && s.d * 2 >= s.k ? 'confiante' : null;
    // diário: a luta vira "um cultista" na lembrança
    const tr = P.trail || [], last = tr[tr.length - 1]; if (last && last.d === P.depth && last.what === 'uma luta') last.what = C.nm.replace(/^o /, 'um ').replace(/^a /, 'uma ');
    // nêmesis
    const n = m.nemesis;
    if (def.nemesis && n && n.key === C.key) {
      const mul = this.SCALE ? 1 + .25 * n.kills : 1; C.nemesis = n; // sem SCALE, a nêmesis volta com o mesmo HP/dano (só o nome e a jogada que te matou)
      C.hp = C.maxHp = n2(C.hp * mul); C.dmg = C.baseDmg = n2(C.dmg * mul);
      C.name = `${def.name} "${n.name}"`; C.temper = n.temper || C.temper; C.nemMove = n.move;
    }
  },
  async intro() {
    if (C.nemesis) {
      const n = C.nemesis;
      await narr(pick([`${cap(C.nm)} tem ${n.scar}. Ele te encara como quem reconhece.`, `É ${C.nm}. *O mesmo.* Ainda tem ${n.scar}.`]));
      await voice(pick([`Olha quem voltou. Ele te matou na tentativa #${n.run}. Chamam ele de ${n.name}.`, `${cap(n.name)}. ${n.kills > 1 ? n.kills + ' vezes' : 'Uma vez'} ele já te mandou de volta pra mim.`, `Ah, ${n.name}. Ele lembra de você. Lembra *exatamente* do que fez.`]));
      return;
    }
    const L = [];
    if (chance(.6)) L.push(pick(this.TEMPERS[C.temper]));
    if (C.attitude === 'medo') L.push(pick(['Ele já viu muitos da espécie dele caírem nas suas mãos. Está com medo.', 'O cheiro dos irmãos mortos está em você. Ele sente.']));
    else if (C.attitude === 'confiante') L.push(pick(['Ele já viu muitos dos seus caírem. Está tranquilo.', 'Os da espécie dele já te mataram antes. Ele sabe disso.']));
    for (const l of L.slice(0, 2)) await narr(l);
    await Voz.luta({ key: C.key, name: C.defName, gate: C.gateFight });
  },
  tweak(w) { // pesos [ataque, recuo, provocação] do think()
    const add = (i, x) => w[i] += x, hp = C.hp / C.maxHp;
    ({ covarde: () => { add(1, 20); add(0, -10); if (hp < .35) add(1, 20); },
      berserker: () => { add(0, 25); add(1, -12); if (C.eHist[C.eHist.length - 1] === '1') add(0, 15); },
      ardiloso: () => { add(2, 20); add(0, -5); },
      paciente: () => { add(1, 12); add(2, 10); add(0, -12); } })[C.temper]?.();
    if (C.attitude === 'medo') { add(1, 15); add(0, -8); } else if (C.attitude === 'confiante') { add(0, 15); add(2, -5); }
    return w;
  },
  first() { if (C.nemMove && C.turn <= 1) return C.nemMove; return null; }, // nêmesis abre com a jogada que te matou
  timing(t) {
    const k = { paciente: [1.3, 1.15], berserker: [.85, .9], covarde: [1, 1.1] }[C.temper] || [1, 1];
    return { wind: Math.round(t.wind * k[0]), win: Math.round(t.win * k[1]) };
  },
  // Blefe adaptativo: quem lê bem as pistas encontra bichos mais mentirosos
  bluffMul() {
    const r = this.d().reads, n = r.hit + r.miss, rate = n >= 12 ? r.hit / n : .5;
    let m = rate > .65 ? 1.5 : rate < .4 ? .6 : 1;
    if (C.temper === 'ardiloso') m *= 1.6; if (C.attitude === 'medo') m *= 1.3; if (C.attitude === 'confiante') m *= .6;
    return m;
  },
  read(pa) { if (!/^[123]$/.test(pa)) return; const r = this.d().reads; pa === this.COUNTER[C.ea] ? r.hit++ : r.miss++; if (r.hit + r.miss > 200) { r.hit *= .5; r.miss *= .5; } },
  async flee() { // covarde ou com medo, ferido: some na escuridão (meio XP, sem drop)
    if (C.boss || C.nemesis || !P.metRat || C.kind === 'ghost' || C.fled || C.hp / C.maxHp >= .45) return false;
    if (!((C.temper === 'covarde' && chance(.55)) || (C.attitude === 'medo' && chance(.4)))) return false;
    C.fled = true; C.active = false; Text.auto = false; Mem.hide(); P.xp = n2(P.xp + C.xp * .5); Game.hud();
    await narr(pick([`${cap(C.nm)} guincha e se joga num buraco. Fugiu. (+${n2(C.xp * .5)} XP)`, `${cap(C.nm)} dá meia-volta e some na escuridão. Covarde. (+${n2(C.xp * .5)} XP)`]));
    this.bump(.02); return true;
  },
  killed() { // o bicho te matou
    const m = this.d(), key = C.key; if (!key) return;
    this.sp(key).d++;
    const n = m.nemesis;
    if (n && n.key === key && C.nemesis) { n.kills++; n.run = P.run; n.move = C.ea; }
    else if (this.NEMESIS && (CFG.enemies[key] || {}).w > 0 && !C.boss) m.nemesis = { key, name: pick(this.EPITHETS), scar: pick(['o seu sangue seco na boca', 'um pedaço da sua roupa preso nos dentes', 'a marca da sua arma no rosto', 'um olho fechado pela sua última pancada']), move: C.ea, kills: 1, run: P.run, depth: P.depth, temper: C.temper };
    Memory.save();
  },
  // bicho morto some do sorteio na mesma run e nas 2 seguintes; volta a partir da 3ª (bosses fora: o portão depende deles)
  cooled(key) { const r = (this.d().cool || {})[key]; return r != null && P.run - r <= 2; },
  async won() {
    const m = this.d(); if (C.key) this.sp(C.key).k++;
    if (C.key && !C.gate && (CFG.enemies[C.key] || {}).w > 0) { m.cool = m.cool || {}; m.cool[C.key] = P.run; Memory.save(); } // chefe que anda solto (capataz, rainha...) também esfria; o chefe do portão não
    const sk = C.key ? this.sp(C.key).k : 9;
    this.bump(P.hp / P.hpmax > .7 ? .06 : P.hp / P.hpmax < .3 ? -.03 : .01);
    if (C.nemesis) {
      m.nemesis = null; m.nemSlain = (m.nemSlain || 0) + 1; Memory.save();
      await voice(pick([`${cap(C.nemesis.name)} caiu. Eu... não esperava isso.`, 'Vingança. Que coisa mais humana.', 'Hm. Você aprendeu com ele. Eu vou ter que aprender com você.']));
      await Game.offerWeapon(Game.rollLoot(3), 'O corpo dele deixa algo raro');
    } else if (!C.gateFight) await Voz.ev('vitoria', { first: sk === 1, hp: P.hp / P.hpmax, art: (C.nm || '').replace(/^o /, 'um ').replace(/^a /, 'uma '), perfRun: C.perfects || 0 });
    Memory.save();
  },

  // ================= FIM DA RUN =================
  over(kind, cause) {
    const m = this.d();
    m.dir.t += (.5 - m.dir.t) * .3; // a tensão esquece aos poucos
    if (kind === 'dead') this.bump((m.streak || 0) >= 3 ? -.08 : -.03); else this.bump(.05);
    m.log.push({ run: P.run, name: P.name, depth: P.depth, trail: (P.trail || []).slice(-12), killer: kind === 'dead' ? cause : null });
    m.log = m.log.slice(-40); Memory.save();
  }
};
