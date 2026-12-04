// ---------- 14. Combate (new_combat_model.py) ----------
const Combat = {
  spriteFiles(def) { // devolve {idle,attack,dodge,taunt} só se o idle existir; onlyIdle = poses feitas por código
    let sp = def.sprite; if (!sp) return null;
    if (typeof sp === 'string') sp = { idle: sp + '_idle', attack: sp + '_ataque', dodge: sp + '_desvio', taunt: sp + '_provoca' };
    if (!SPR[sp.idle]) return null;
    const out = {}; ['idle', 'attack', 'dodge', 'taunt'].forEach(k => out[k] = SPR[sp[k]] || SPR[sp.idle]);
    out.onlyIdle = !SPR[sp.attack] && !SPR[sp.dodge]; return out;
  },
  setPose(pose) {
    if (!C) return;
    if (C.useImgs && C.codeAnim) { // só tem idle: ataque = zoom + tremida, esquiva = desliza + borrão, provocação = balanço
      const el = $('pose-idle'), base = C.imgBase || 1;
      ['attack', 'dodge', 'taunt'].forEach(p => $('pose-' + p).classList.remove('visible'));
      el.classList.add('visible'); el.classList.remove('anim-attack', 'anim-taunt'); void el.offsetWidth;
      el.style.filter = C.imgFilter || ''; el.style.opacity = '';
      if (pose === 'attack') { el.classList.add('anim-attack'); el.style.transform = `scale(${(1.12 * base).toFixed(3)})`; }
      else if (pose === 'dodge') { C.side = -(C.side || 1); el.style.transform = `translateX(${10 * C.side}%) scale(${(.97 * base).toFixed(3)})`; el.style.filter = (C.imgFilter || '') + ' blur(2px)'; el.style.opacity = .6; }
      else if (pose === 'taunt') { el.classList.add('anim-taunt'); el.style.transform = `scale(${(1.03 * base).toFixed(3)})`; }
      else el.style.transform = `scale(${base})`;
      return;
    }
    if (C.useImgs) {
      const base = C.imgBase || 1;
      ['idle', 'attack', 'dodge', 'taunt'].forEach(p => {
        const el = $('pose-' + p); el.classList.toggle('visible', p === pose); el.style.filter = C.imgFilter || '';
        const sc = p !== pose ? 1 : pose === 'attack' ? 1.08 : pose === 'dodge' ? .98 : pose === 'taunt' ? 1.04 : 1;
        el.style.transform = `${p === pose && pose === 'dodge' ? 'translateX(14px) ' : ''}scale(${(sc * base).toFixed(3)})`;
      });
    } else {
      const f = $('room-fig'); f.style.transition = 'transform .25s ease, opacity .25s';
      f.style.transform = pose === 'attack' ? 'scale(1.28)' : pose === 'dodge' ? 'translateX(9%) scale(.94)' : pose === 'taunt' ? 'scale(1.05) skewX(-2deg)' : 'none';
      f.style.opacity = pose === 'dodge' ? .45 : 1;
    }
  },
  updateReaction() {
    const v = Math.pow(C.xp * (Math.max(0, C.hp) + 1), .5) / Math.pow(C.baseDmg, 1.25);
    C.reaction = Math.min(.95, Math.max(.05, n2(v)));
  },
  hurtPlayer(mult, heavy = 1) {
    const d = n2(mult * C.dmg);
    P.hp = n2(P.hp - d); shake(14 + 8 * heavy); flash('rgba(195,15,15,.65)', 340); Audio2.hit(heavy);
    GFX.pop(heavy > 1.15 || C.boss ? 'gfx_impacto' : 'gfx_garras', 'mul', { size: 56, op: .9 });
    if (C.special === 'leech') { C.hp = Math.min(C.maxHp, n2(C.hp + .5)); C.after.push(`${cap(C.nm)} incha com o seu sangue. (Ela se cura.)`); }
    if (C.special === 'eye' && P.perception > 1 && chance(.4)) { P.perception--; C.after.push('O olhar dele entra no seu. A Lente escurece. (-1 percepção)'); }
    Game.hud();
  },
  hurtEnemy(mult) {
    const a = WEAPONS[P.weapon]; let d = mult * C.plyrDmg;
    if (a.ammo && P.ammo <= 0) d *= .45 / a.dmg; // sem balas: coronhada
    if (a.vs && a.vs[C.kind]) d *= a.vs[C.kind];
    if (C.special === 'nofist' && P.weapon === 'Soco') { d *= .4; if (!C.toldFist) { C.toldFist = true; C.after.push('Seu punho afunda no piche. Quase não faz efeito.'); } }
    if (a.crit && chance(a.crit)) { d *= 2; SFX.play('critico', .8); C.after.push('*CRÍTICO!*'); GFX.pop('gfx_impacto', 'mul', { size: 64 }); }
    if (a.bleed && chance(a.bleed) && !C.bleed) { C.bleed = 3; C.after.push(`${cap(C.nm)} está sangrando.`); }
    if (a.stun && chance(a.stun)) { C.stunned = true; C.after.push(`${cap(C.nm)} cambaleia, atordoado.`); }
    if (a.leech) P.hp = Math.min(P.hpmax, n2(P.hp + d * a.leech));
    if (a.selfDmg) { P.hp = n2(P.hp - a.selfDmg); if (!C.toldGold) { C.toldGold = true; C.after.push('O ouro esquenta na sua mão. Ele cobra.'); } }
    C.hp = n2(C.hp - d); shake(12); flash('rgba(255,235,180,.32)', 240); if (!SFX.play('acerto', .8)) Audio2.tone(260, .3, 'triangle', .09);
    if (a.ammo && P.ammo > 0) { P.ammo--; if (!SFX.play('tiro', .9)) Audio2.noise(.35, .7, 1800, .4); flash('rgba(255,230,160,.6)', 120, .7); if (!P.ammo) C.after.push('Clique. Acabaram as balas. Agora é coronhada.'); }
    if (a.uses && P.wpnUses > 0 && --P.wpnUses === 0) { C.after.push(`${P.weapon} se despedaça na sua mão.`); Game.equip('Soco'); C.plyrDmg = Game.pDmg(); }
    GFX.pop(d >= 1.6 ? 'gfx_faiscas' : 'gfx_sangue_2', d >= 1.6 ? 'scr' : 'mul', { size: 40, hold: 200 });
    const vis = document.querySelector('#scene-rat .pose.visible'); if (vis) { vis.classList.remove('hit'); void vis.offsetWidth; vis.classList.add('hit'); }
    this.blood(); Game.hud();
  },
  blood() { const b = $('blood'); if (!SPR.gfx_sangue_2 || !C.useImgs) { b.style.opacity = 0; return; } b.style.backgroundImage = `url(${SPR.gfx_sangue_2})`; b.style.opacity = Math.min(.92, Math.max(0, 1 - C.hp / C.maxHp) * 1.1).toFixed(2); },
  pFM() { return P.firstMove + (WEAPONS[P.weapon].fm || 0); },
  pReact() { return Math.min(.9, P.reaction + (WEAPONS[P.weapon].react || 0)); },

  async start(def) {
    const kind = def.kind || 'rat';
    const baseDmg = def.dmg != null ? def.dmg : WEAPONS[def.weapon].dmg;
    C = { ...def, kind, active: true, useImgs: false, codeAnim: false, imgFilter: '', imgBase: 1, maxHp: def.hp, baseDmg, dmg: baseDmg, plyrDmg: Game.pDmg(), ea: '1', state: 0, reaction: 0,
      nm: def.nm || ({ rat: def.name === 'Ratazana' ? 'a ratazana' : 'o rato', bat: 'o morcego', goblin: 'o goblin', orc: 'o orc' }[kind] || 'o eco'), after: [], bleed: 0, stunned: false,
      antiDodge: 0, charge: 0, statusCount: 0, mem: { plyrHp: 'Não se lembra', plyrDmg: 'Não se lembra', enemyHp: ['XX', 'XX'], enemyDmg: ['XX', 'XX'] } };
    // Sprites reais se existirem; Ratazana sem sprite = rato escurecido e maior; o resto usa figura procedural
    let files = this.spriteFiles(def);
    if (!files && def.name === 'Ratazana') { files = this.spriteFiles(CFG.enemies.rat); C.imgFilter = 'sepia(.55) contrast(1.3) brightness(.78)'; C.imgBase = 1.14; }
    if (kind === 'ghost' && !files) files = this.spriteFiles({ sprite: { idle: 'fantasma', attack: 'fantasma_ataque', dodge: 'fantasma_desvio', taunt: 'fantasma_provoca' } });
    C.useImgs = !!files; C.codeAnim = !!(files && files.onlyIdle);
    GFX.clear();
    if (files) {
      await goScene('rat', () => { ['idle', 'attack', 'dodge', 'taunt'].forEach(p => { const el = $('pose-' + p); el.src = files[p]; el.classList.remove('dead', 'hit', 'shadowy', 'anim-attack', 'anim-taunt'); el.style.opacity = ''; }); $('scene-rat').classList.toggle('ghostly', false); $('blood').style.opacity = 0; });
    } else if (kind !== 'ghost') {
      const fig = { bat: Draw.batFig, goblin: Draw.goblinFig, orc: Draw.orcFig }[kind] || Draw.goblinFig;
      await goScene('room', () => roomSet(null, null, () => fig.call(Draw)));
    }
    this.setPose('idle');
    if (!SFX.creature(def)) Audio2.tone(58, 1, 'sawtooth', .08);
    const first = !P.metRat && def.name === 'Rato selvagem';
    if (first) { // story.py: rat_initial_combat_story
      await narr('E se depara com uma figura assustadora...');
      await narr('Isto te encara profundamente.\nOs olhos estão famintos.\nE a boca está suja de sangue...\nVocê permanece imóvel.');
      await voice(`Você já deve ter percebido, ${P.name}.\nNada aqui é normal.\nNem este rato gigante.`);
      if (Memory.data.runs <= 2) { await voice('Uma dica, de graça. Olhe o que ele faz *antes* de agir.'); await voice('Quem avança, você desvia. Quem recua, você provoca. Quem debocha... você bate.'); }
    } else if (kind !== 'ghost') await narr(pick({
      rat: [`Olhos vermelhos no escuro. ${def.name} bloqueia o caminho.`, 'Um guincho. Algo grande demais pra ser um rato... é um rato.'],
      bat: ['Um farfalhar no teto. Asas do tamanho de lençóis.', 'Um guincho agudo te arrepia a nuca.'],
      goblin: ['Uma risadinha na escuridão. Uma faca brilha.', 'Algo pequeno e cinza te observa de trás de uma pedra.'],
      orc: ['O chão treme. Algo enorme ocupa o túnel inteiro.', 'Um bafo quente. Um porrete de osso arrasta no chão.']
    }[kind] || [ENEMY_INTRO[def.key] || `${def.name} sai do escuro.`]));
    await this.specialIntro(def);
    if (P.voiceHelp) {
      P.voiceHelp = false; await voice(pick(['Hm. Não foi por aqui que eu mandei.', 'Teimoso. Tudo bem, eu ajudo.']));
      C.hp = n2(C.hp * .6); shake(10); flash('rgba(120,0,0,.4)', 300);
      await narr(`Algo invisível crava as unhas no ${C.name}. Ele sangra antes de você agir.`);
    }
    while (true) {
      for (const m of C.after.splice(0)) await narr(m);
      if (P.hp <= 0 && !(await this.voiceSave())) { C.active = false; Text.auto = false; await Game.die(`${C.name}, profundidade ${P.depth}`); return 'dead'; }
      if (C.hp > 0 && C.bleed > 0) { C.bleed--; C.hp = n2(C.hp - .35); this.blood(); GFX.pop('gfx_sangue_2', 'mul', { size: 30, hold: 160 }); await narr(`${cap(C.nm)} perde sangue. (-0.35)`); }
      if (C.hp <= 0) return this.win();
      this.updateReaction();
      if (C.hp < .2 * C.maxHp) C.state = 1;
      C.ea = weighted(['1', '2', '3'], { 0: [65, 25, 10], 1: [35, 45, 20], 2: [40, 40, 20] }[C.state]);
      this.setPose('idle');
      const hidden = C.special === 'shadow' && P.perception < 3 && !P.vela;
      document.querySelectorAll('#scene-rat .pose').forEach(e => e.classList.toggle('shadowy', hidden));
      if (C.stunned) { C.stunned = false; C.ea = '3'; await this.clue(`${cap(C.nm)} ainda está tonto. A guarda está aberta.`); }
      else if (hidden) await this.clue(pick(['Você não vê nada. Só sente o frio chegando mais perto.', 'A escuridão se mexe. Pra onde?', 'Sem a Lente afiada, ela é só um arrepio.']));
      else {
        const bl = CFG.bluff, bp = Math.min(.5, bl.base + bl.perDepth * P.depth + (C.boss ? bl.boss : 0)) * (Memory.data.runs <= 1 && P.depth <= 2 ? .3 : 1);
        const shown = chance(bp) ? pick(['1', '2', '3'].filter(x => x !== C.ea)) : C.ea;
        await this.clue(`${C.name} ${pick((DIALOGUES[kind] || DIALOGUES.rat)[shown])}` + (shown !== C.ea && P.perception >= 3 && chance(bl.lensSees) ? '\n(A Lente treme. Ele está *fingindo*.)' : ''));
      }
      const opts = [
        { label: '[1] Atacar', id: '1', cls: 'danger' }, { label: '[2] Esquivar', id: '2' }, { label: '[3] Provocar', id: '3' },
        { label: '[4] STATUS', id: '4' }, ...(C.boss ? [] : [{ label: '[5] Fugir', id: '5' }])
      ];
      if (P.bag.curativo) opts.push({ label: `[6] Curativo (${P.bag.curativo})`, id: '6' });
      if (C.charge >= 3) opts.push({ label: '[*] Ataque Imprevisível', id: '*', cls: 'special' });
      let pa = await choose(opts);
      while (pa === '4') { await this.status(); if (P.hp <= 0) break; pa = await choose(opts); }
      if (P.hp <= 0) continue;
      const r = await this.resolve(pa);
      if (r === 'flee') { C.active = false; Text.auto = false; return 'flee'; }
    }
  },
  async clue(t) { Text.auto = true; await narr(t); Text.auto = false; }, // a pista aparece junto com as opções (sem esperar clique); o resto da luta espera
  async voiceSave() {
    if (!CFG.voiceSave || P.saved || P.obedience < 0) return false;
    Text.auto = false;
    P.saved = true; P.hp = 1; Game.hud(); flash('rgba(0,0,0,.9)', 900, .9); Audio2.tone(70, 1.5, 'sine', .1, true);
    await voice('*Ainda não.* Você não morre antes de chegar lá.');
    await narr('Seu coração volta a bater. Alguém não quer que você morra... ainda.');
    return true;
  },
  async win() {
    C.active = false; Text.auto = false; P.xp = n2(P.xp + C.xp);
    if (C.useImgs) { this.setPose('idle'); const vis = document.querySelector('#scene-rat .pose.visible'); if (vis) vis.classList.add('dead'); GFX.pop('gfx_poeira', 'scr', { size: 70, y: 20, rot: 0, hold: 900, op: .8 }); }
    else this.setPose('dodge');
    flash('rgba(255,225,130,.3)', 400); if (!SFX.play('vitoria', .7)) Audio2.tone(300, .9, 'triangle', .08);
    if (P.hasLens && P.perception < 2) P.perception = 2;
    Game.hud();
    await narr(`VITÓRIA! (+${C.xp} XP)`);
    if (C.kind === 'rat' && !P.metRat) await Game.ratMission();
    for (const m of C.after.splice(0)) await narr(m);
    if (C.boss) await narr(pick(['O corpo enorme desaba. O chão demora a parar de tremer.', 'Silêncio. Por um momento, até a Voz fica quieta.']));
    if (C.drop && chance(C.boss ? 1 : .35)) await Game.offerWeapon(makeWeapon(C.drop, rollRarity(C.boss ? 3 : 0)), 'Ele deixa cair');
    else if (!C.drop && chance(C.boss ? 1 : .08)) await Game.offerWeapon(Game.rollLoot(C.boss ? 3 : 0), 'Entre os restos');
    if (C.key === 'olho' && !hasItem('chave') && chance(.6)) { addItem('chave'); await narr('Dentro do olho, onde devia ter pupila, uma chave de ferro com um olho gravado. (+chave do olho)'); }
    else if (C.kind === 'beast' && chance(.22)) { addItem('dente'); await narr(`Você arranca um dente ${C.nm.startsWith('a ') ? 'dela' : 'dele'}. Alguém lá embaixo aceita dentes. (+1 dente)`); }
    if (C.key === 'rainha_aranha') P.tookEgg = false;
    return 'win';
  },
  async resolve(pa) {
    const ea = C.ea; let msg = '';
    const nm = C.nm;
    if (pa === '1' || pa === '*') GFX.swing();
    if (pa === '2') SFX.play('esquiva', .5);
    if (ea === '1' && pa !== '2' && chance(.5)) SFX.creature(C);
    if (pa === '5') {
      if (chance(CFG.fleeChance + (hasItem('dados') ? .2 : 0))) { Audio2.step(85); await narr('Você desliza pelas sombras e escapa!'); return 'flee'; }
      this.setPose('attack'); this.hurtPlayer(1.5);
      msg = `Você tropeça nas rochas... ${nm} te acerta enquanto você tenta fugir!`;
    } else if (pa === '6') {
      P.bag.curativo--; P.hp = Math.min(P.hpmax, n2(P.hp + 3)); Game.hud(); if (!SFX.play('cura', .7)) Audio2.tone(330, .5, 'sine', .06);
      if (ea === '1') { this.setPose('attack'); this.hurtPlayer(1); msg = `Você enfaixa a ferida, mas ${nm} aproveita e te ataca!`; }
      else msg = 'Você enfaixa a ferida enquanto ele hesita.';
    } else if (pa === '*' && (ea === '2' || ea === '3')) {
      this.setPose('dodge'); C.hp = n2(C.hp - 2 * C.plyrDmg); shake(16); flash('rgba(255,215,90,.45)', 300); Audio2.tone(360, .35, 'triangle', .1);
      C.charge = 0; C.antiDodge = 0;
      msg = `Ataque imprevisível! Você lê o movimento e acerta em cheio!`;
    } else if ((pa === '1' || pa === '*') && ea === '1') {
      C.antiDodge = 0; this.setPose('attack');
      if (pa === '*') { this.hurtPlayer(2, 1.4); C.charge = 0; msg = `Você avança rápido, mas ${nm} também! Vulnerável, você leva em cheio!`; }
      else {
        C.charge = 0;
        if (chance(Math.min(.9, Math.max(.1, .5 + (this.pFM() - C.firstMove) * CFG.firstMoveSpread)))) { this.hurtEnemy(1); msg = 'Ambos atacam! Você é mais ágil e acerta primeiro!'; }
        else { this.hurtPlayer(1); msg = `Ambos atacam! Mas ${nm} é mais ágil e te acerta primeiro!`; }
      }
    } else if (pa === '1' && ea === '2') {
      C.antiDodge = 0; this.setPose('dodge');
      if (chance(C.reaction)) { setTimeout(() => this.setPose('attack'), 280); this.hurtPlayer(1.5); msg = `Você ataca, ${nm} se esquiva e contra-ataca antes de você se recompor!`; }
      else { Audio2.tone(180, .2, 'sine', .05); msg = `Você ataca, mas ${nm} se esquiva. Você se recompõe rápido.`; }
    } else if (pa === '1' && ea === '3') {
      C.antiDodge = 0; this.setPose('taunt'); this.hurtEnemy(1.25);
      msg = `${nm[0].toUpperCase() + nm.slice(1)} te provoca... você aproveita a brecha e acerta com toda força!`;
    } else if (pa === '2' && ea === '1') {
      C.antiDodge = 0; this.setPose('attack');
      if (chance(this.pReact())) { this.hurtEnemy(1.5); msg = `${nm[0].toUpperCase() + nm.slice(1)} avança! Você esquiva e acerta antes que ele se recomponha!`; }
      else { Audio2.tone(150, .25, 'sine', .06); msg = `${nm[0].toUpperCase() + nm.slice(1)} avança, mas você esquiva a tempo.`; }
    } else if (pa === '2' && ea === '2') {
      C.antiDodge++;
      if (C.antiDodge > 2) { this.setPose('attack'); this.hurtPlayer(2, 1.3); msg = `${nm[0].toUpperCase() + nm.slice(1)} prevê sua esquiva repetida e te acerta em cheio!`; }
      else { this.setPose('dodge'); msg = 'Ambos se esquivam. Vocês se encaram no escuro...'; }
    } else if (pa === '2' && ea === '3') {
      C.antiDodge++; C.dmg = n2(C.dmg * 1.025);
      if (C.antiDodge > 2) { this.setPose('attack'); this.hurtPlayer(2, 1.3); msg = `${nm[0].toUpperCase() + nm.slice(1)} prevê sua esquiva, te acerta e ainda provoca!`; }
      else { this.setPose('taunt'); Audio2.tone(110, .35, 'sawtooth', .07); msg = `Você esquiva, mas ${nm} te provoca e fica mais forte.`; }
    } else if (pa === '3' && ea === '1') {
      C.antiDodge = 0; C.charge = 0; this.setPose('attack'); this.hurtPlayer(1.25, 1.1);
      msg = `Você provoca, mas ${nm} parte pra cima e te acerta com toda força!`;
    } else if (pa === '3' && ea === '2') {
      C.antiDodge = 0; C.charge++; this.setPose('dodge'); C.plyrDmg = n2(C.plyrDmg * 1.025); Audio2.tone(220, .3, 'triangle', .07);
      msg = `Você provoca enquanto ${nm} recua! Seus ataques ficam mais fortes (${Math.min(C.charge, 3)}/3).`;
    } else if (pa === '3' && ea === '3') {
      C.antiDodge = 0; C.charge++; this.setPose('taunt'); C.plyrDmg = n2(C.plyrDmg * 1.025); C.dmg = n2(C.dmg * 1.025); Audio2.tone(190, .35, 'triangle', .07);
      msg = `Ambos se provocam e se fortalecem no calor da luta! (${Math.min(C.charge, 3)}/3)`;
    }
    await narr(msg);
    for (const m of C.after.splice(0)) await narr(m);
    return null;
  },
  async specialIntro(def) {
    const sp = def.special, key = def.key;
    if (sp === 'name' && chance(.4)) {
      await narr(`Ele murmura entre os dentes: "...${CFG.manName}... volta, ${CFG.manName}... traz a luz..."`);
      if (!P.knowsName) { P.knowsName = true; Memory.data.knowsName = true; Memory.save(); Game.note(`Os mineiros chamam por ${CFG.manName}.`); }
    }
    if (sp === 'sermon') await Text.say(def.name.toUpperCase(), pick(SERMONS));
    if (sp === 'shadow' && P.vela) await narr('A vela preta não deixa ela se esconder. Você vê a sombra inteira.');
    else if (sp === 'shadow' && P.perception < 3) await narr('Você sente que tem algo aqui. Mas a Lente ainda não é afiada o bastante pra ver. (percepção < 3)');
    if (sp === 'nofist' && P.weapon === 'Soco') await narr('Piche vivo. Bater nisso com a mão nua não vai dar certo.');
    if (key === 'capataz') { await Text.say('BENTO FERRAZ', 'O lanterneiro... cadê o lanterneiro? Ele desceu com a luz. Voltou com a *coroa*.'); Game.note('O capataz procura o lanterneiro que voltou com a coroa.'); }
    if (key === 'rainha_aranha' && P.tookEgg) await narr('Ela fareja o ovo na sua mochila. Ela veio buscar.');
    if (key === 'guardiao') { await narr('Doze crânios fundidos num corpo só. Fêmures como lanças. Os Doze, juntos de novo.'); await voice('Não ligue pra eles. Eles só querem a coroa. *Sempre quiseram.*'); }
    if (key === 'eco_faminto') {
      const ns = [...new Set(Memory.data.deaths.map(d => d.name).filter(n => n && n !== '...'))].slice(-5);
      await narr('Uma massa de braços azuis. Rostos que você reconhece. Todos os seus ecos, costurados.');
      if (ns.length) await ghostSay('ECOS', ns.map(n => `${n}...`).join(' ') + '\nNós também chegamos aqui.');
    }
  },
  status() { // STATUS: informação custa caro, e a memória envelhece
    return Modal.open('-=-=-=-= STATUS =-=-=-=-', () => 'O que deseja consultar?', () => {
      const it = [
        { label: '[1] Sua vida (ouvir batimentos)', fn: () => { C.statusCount++; C.mem.plyrHp = `${P.hp.toFixed(2)} HP`; return `Você põe a mão no peito...\nVida atual: ${P.hp.toFixed(2)} HP`; } },
        { label: '[2] Seu dano (ferir a si mesmo)', fn: () => { C.statusCount++; P.hp = n2(P.hp - C.plyrDmg); shake(10); flash('rgba(180,20,20,.45)', 250); Game.hud(); C.mem.plyrDmg = C.plyrDmg.toFixed(2); return `Você se machuca pra testar a letalidade...\nSeu dano: ${C.plyrDmg.toFixed(2)} (você perdeu HP)`; } },
        { label: '[3] Vida do inimigo (percepção)', fn: () => { C.statusCount++; const lo = n2(pick([.8, .85, .9, .95, 1]) * C.hp), hi = n2(pick([1.2, 1.15, 1.1, 1.05, 1]) * C.hp); C.mem.enemyHp = [lo, hi]; return `Você observa o físico do inimigo...\nEstimativa: ${lo} ~ ${hi} HP`; } },
        { label: '[4] Dano do inimigo (baixar a guarda)', fn: () => { C.statusCount++; this.setPose('attack'); P.hp = n2(P.hp - C.dmg); shake(18); flash('rgba(200,15,15,.6)', 320); Audio2.hit(1); Game.hud(); C.mem.enemyDmg = [C.weapon || 'Garras', C.dmg]; return `Você baixa a guarda por um momento...\nDano recebido (${C.weapon || 'Garras'}): ${C.dmg}`; } }
      ];
      if (C.statusCount >= 1) it.push({ label: '[*] Memória (valores anteriores)', cls: 'special', fn: () => `Sua vida: ${C.mem.plyrHp}\nSeu dano: ${C.mem.plyrDmg}\nInimigo HP: ${C.mem.enemyHp[0]} ~ ${C.mem.enemyHp[1]}\nInimigo dano: ${C.mem.enemyDmg[0]} (${C.mem.enemyDmg[1]})` });
      it.push({ label: '[5] Voltar à luta', close: true });
      return it;
    });
  }
};
