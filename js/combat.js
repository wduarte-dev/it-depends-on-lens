// ---------- 14. Combate (new_combat_model.py) ----------
const Combat = {
  spriteFiles(def) { // devolve {idle,attack,dodge,taunt} só se o idle existir; onlyIdle = poses feitas por código
    let sp = def.sprite; if (!sp) return null;
    if (typeof sp === 'string') sp = { idle: sp + '_idle', attack: sp + '_ataque', dodge: sp + '_desvio', taunt: sp + '_provoca' };
    if (!SPR[sp.idle]) return null;
    const out = {}; ['idle', 'attack', 'dodge', 'taunt'].forEach(k => out[k] = SPR[sp[k]] || SPR[sp.idle]);
    out.has = { idle: 1, attack: !!SPR[sp.attack], dodge: !!SPR[sp.dodge], taunt: !!SPR[sp.taunt] }; // pose que falta = feita por código
    out.onlyIdle = !out.has.attack && !out.has.dodge && !out.has.taunt; return out;
  },
  // esquiva estilo Sans: o corpo inteiro escorrega pro lado, rápido e nítido, e volta pro lugar
  // bichos só-idle com recorte (img/<k>_cut.webp + <k>_fundo.jpg, gerados por tools/sprites/separar.py): o fundo fica parado e só o bicho mexe
  CUTS: new Set('afogado aranha bispo cao capataz caranguejo carnical centopeia cultista eco_faminto enxame esqueleto faminto guardiao imitador lagarto limo mineiro olho rainha_aranha ratazana sanguessuga sapo sombra toupeira verme'.split(' ')),
  cleanupFx() {
    const lv = document.getElementById('alavanca'); if (lv) lv.remove();
    if (typeof Bats !== 'undefined') Bats.stop();
    ['scene-rat', 'scene-room'].forEach(id => { const s = $(id); if (s) s.classList.remove('dark-fight', 'ember-warm', 'ember-hot', 'ember-cracked'); });
    const to = $('tide-overlay'); if (to) to.style.height = '0%';
    const db = $('duo-badge'); if (db) db.classList.remove('on', 'stun', 'rage');
    // luz do Cego da Lamparina: 'apagar o isqueiro' põe a luz em 5. O teste era '> 5', então vencer/fugir no escuro deixava a luz presa em 5 pra run inteira
    if (P && V && (V.lightTarget >= 5 || (C && C.dark))) setLight(Game.lightR());
  },
  updateEmberCss() {
    if (!C) return;
    const cls = C.heat === 1 ? 'ember-warm' : C.heat === 2 ? 'ember-hot' : C.heat === -1 ? 'ember-cracked' : '';
    ['scene-rat', 'scene-room'].forEach(id => { const s = $(id); if (!s) return; s.classList.remove('ember-warm', 'ember-hot', 'ember-cracked'); if (cls) s.classList.add(cls); });
  },
  updateDuoBadge() {
    const db = $('duo-badge'); if (!db || !C || C.special !== 'duo') return;
    db.classList.add('on'); db.classList.remove('stun', 'rage');
    if (C.impHp <= 0) { db.classList.add('rage'); db.textContent = 'SININHO: MORTO · COLOSSO EM FÚRIA CEGA!'; }
    else if (C.impStun > 0) { db.classList.add('stun'); db.textContent = `SININHO: ATORDOADO (${C.impStun}t) · HP ${n2(C.impHp)}`; }
    else db.textContent = `SININHO: GUIANDO O COLOSSO · HP ${n2(C.impHp)}`;
  },
  // esquiva: o bicho fica transparente por um instante e volta (com recorte, o cenário fica firme atrás)
  fadeDodge(el, base) {
    // o escuro engole: o bicho fica bem transparente e o cenário escurece junto (disfarça o fundo remendado atrás dele)
    const bg = $('pose-bg'), f0 = C.imgFilter || '';
    el.classList.add('fade'); bg.classList.add('fade'); el.style.transform = `scale(${base})`; el.style.opacity = .35; bg.style.filter = f0 + ' brightness(.42)';
    clearTimeout(el._fade); el._fade = setTimeout(() => { el.style.opacity = ''; bg.style.filter = f0; setTimeout(() => { el.classList.remove('fade'); bg.classList.remove('fade'); }, 260); }, 560 / TURBO);
  },
  setPose(pose) {
    if (!C) return;
    if (C.useImgs && (C.codeAnim || (C.has && !C.has[pose]))) { // pose sem imagem (ou só tem idle): ataque = zoom + tremida, esquiva = desliza + borrão, provocação = balanço
      const el = $('pose-idle'), base = C.imgBase || 1;
      ['attack', 'dodge', 'taunt'].forEach(p => $('pose-' + p).classList.remove('visible'));
      el.classList.add('visible'); el.classList.remove('anim-attack', 'anim-taunt'); void el.offsetWidth;
      el.style.filter = C.imgFilter || ''; el.style.opacity = '';
      const bg = $('pose-bg'); bg.classList.remove('anim-attack'); bg.style.transform = ''; // ataque: cenário avança junto (zoom leve), como antes
      if (pose === 'attack') { el.classList.add('anim-attack'); el.style.transform = `scale(${(1.12 * base).toFixed(3)})`; if (C.cut) { void bg.offsetWidth; bg.classList.add('anim-attack'); bg.style.transform = `scale(${(1.12 * base).toFixed(3)})`; } }
      else if (pose === 'dodge') { if (C.cut) this.fadeDodge(el, base); else el.style.transform = `scale(${(.97 * base).toFixed(3)})`; }
      else if (pose === 'taunt') { el.classList.add('anim-taunt'); el.style.transform = `scale(${(1.03 * base).toFixed(3)})`; }
      else el.style.transform = `scale(${base})`;
      return;
    }
    if (C.useImgs) {
      const base = C.imgBase || 1;
      ['idle', 'attack', 'dodge', 'taunt'].forEach(p => {
        const el = $('pose-' + p); el.classList.toggle('visible', p === pose); el.classList.remove('anim-attack', 'anim-taunt'); el.style.opacity = ''; el.style.filter = C.imgFilter || '';
        const sc = p !== pose ? 1 : pose === 'attack' ? 1.08 : pose === 'dodge' ? .98 : pose === 'taunt' ? 1.04 : 1;
        el.style.transform = `scale(${(sc * base).toFixed(3)})`;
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
  hurtPlayer(mult, heavy = 1) { vib(heavy > 1.2 ? [60, 30, 90] : 45);
    if (C.special === 'lightfight' && !C.dark) mult *= 1.25;
    if (C.special === 'duo' && C.impHp > 0 && C.impStun === 0) mult *= 1.2;
    const d = n2(mult * C.dmg);
    P.hp = n2(P.hp - d); shake(14 + 8 * heavy); flash('rgba(195,15,15,.65)', 340); Audio2.hit(heavy);
    GFX.pop(heavy > 1.15 || C.boss ? 'gfx_impacto' : 'gfx_garras', 'mul', { size: 56, op: .9 });
    if (d >= 1.5 || P.hp <= 1) GFX.pop('gfx_rachadura', 'mul', { size: 100, x: 0, y: -10, rot: (Math.random() - .5) * 20, hold: 900, op: .75 }); // golpe pesado racha a visão
    if (C.special === 'leech') { C.hp = Math.min(C.maxHp, n2(C.hp + .5)); C.after.push(`${cap(C.nm)} incha com o seu sangue.`); }
    if (C.special === 'eye' && P.perception > 1 && chance(.4)) { P.perception--; C.after.push('O olhar dele entra no seu. A Lente escurece. (-1 percepção)'); }
    Game.hud();
  },
  hurtEnemy(mult) {
    const a = WEAPONS[P.weapon]; let d = mult * C.plyrDmg;
    if (a.ammo && P.ammo <= 0) d *= .45 / a.dmg; // sem balas: coronhada
    if (a.vs && a.vs[C.kind]) d *= a.vs[C.kind];
    if (C.special === 'nofist' && P.weapon === 'Soco') { d *= .4; if (!C.toldFist) { C.toldFist = true; C.after.push('Seu punho afunda no piche. Quase não faz efeito.'); } }
    if (C.special === 'lightfight') d *= C.dark ? 1.5 : .75;
    if (C.special === 'ember') {
      if (C.heat === 2) { d *= .5; P.hp = n2(P.hp - 1.2); flash('rgba(255,90,20,.5)', 300); C.after.push('O ferro incandescente queima suas mãos! (-1.2 HP)'); }
      else if (C.heat === -1) { d *= 3; C.heat = 0; C.heatTurns = 0; this.updateEmberCss(); C.after.push('Você acerta bem na rachadura do sino! (*3x DANO!*)'); }
    }
    if (a.crit && chance(a.crit)) { d *= 2; SFX.play('critico', .8); C.after.push('*CRÍTICO!*'); GFX.pop('gfx_impacto', 'mul', { size: 64 }); }
    if (a.bleed && chance(a.bleed) && !C.bleed) { C.bleed = 3; C.after.push(`${cap(C.nm)} está sangrando.`); }
    if (a.stun && chance(a.stun)) { C.stunned = true; C.after.push(`${cap(C.nm)} cambaleia, atordoado.`); }
    if (a.leech) P.hp = Math.min(P.hpmax, n2(P.hp + d * a.leech));
    if (a.selfDmg) { P.hp = n2(P.hp - a.selfDmg); if (!C.toldGold) { C.toldGold = true; C.after.push('O ouro esquenta na sua mão. Ele cobra.'); } }
    C.hp = n2(C.hp - d); shake(12); flash('rgba(255,235,180,.32)', 240); if (!SFX.play('acerto', .8)) Audio2.tone(260, .3, 'triangle', .09);
    if (a.ammo && P.ammo > 0) { P.ammo--; if (!SFX.play('tiro', .9)) Audio2.noise(.35, .7, 1800, .4); flash('rgba(255,230,160,.6)', 120, .7); if (!P.ammo) C.after.push('Clique. Acabaram as balas. Agora é coronhada.'); }
    if (a.uses && P.wpnUses > 0 && --P.wpnUses === 0) { C.after.push(`${P.weapon} se despedaça na sua mão.`); Game.equip('Soco'); C.plyrDmg = Game.pDmg(); }
    if (C.special === 'tide' && mult >= 1.5 && C.water > 0) { C.water--; const to = $('tide-overlay'); if (to) to.style.height = (C.water * 21) + '%'; C.after.push('O golpe forte faz a água recuar!'); }
    GFX.pop(d >= 1.6 ? 'gfx_faiscas' : 'gfx_sangue_2', d >= 1.6 ? 'scr' : 'mul', { size: 40, hold: 200 });
    const vis = document.querySelector('#scene-rat .pose.visible'); if (vis) { vis.classList.remove('hit'); void vis.offsetWidth; vis.classList.add('hit'); }
    this.blood(); Game.hud();
  },
  blood() { const b = $('blood'); if (!SPR.gfx_sangue_2 || !C.useImgs) { b.style.opacity = 0; return; } b.style.backgroundImage = `url(${SPR.gfx_sangue_2})`; b.style.opacity = Math.min(.92, Math.max(0, 1 - C.hp / C.maxHp) * 1.1).toFixed(2); },
  pFM() { return P.firstMove + (WEAPONS[P.weapon].fm || 0); },
  pReact() { return Math.min(.9, P.reaction + (WEAPONS[P.weapon].react || 0)); },

  async start(def) {
    this.cleanupFx();
    const kind = def.kind || 'rat';
    let baseDmg = def.dmg != null ? def.dmg : WEAPONS[def.weapon].dmg;
    if (P.greedyCurse) baseDmg = n2(baseDmg * 1.22);
    if (def.dmgMul) baseDmg = n2(baseDmg * def.dmgMul);
    C = { ...def, kind, active: true, useImgs: false, codeAnim: false, imgFilter: '', imgBase: 1, maxHp: def.hp, baseDmg, dmg: baseDmg, plyrDmg: Game.pDmg(), ea: '1', state: 0, reaction: 0, hist: Profile.seedHist(), eHist: [],
      nm: def.nm || ({ rat: def.name === 'Ratazana' ? 'a ratazana' : 'o rato', bat: 'o morcego', goblin: 'o goblin', orc: 'o orc' }[kind] || 'o eco'), after: [], bleed: 0, stunned: !!def.preStun,
      antiDodge: 0, charge: 0, statusCount: 0, mem: {}, turn: 0,
      dark: false, darkTurns: 0, lastPa: null, mirrorStat: false, water: 1, air: 3, heat: 0, heatTurns: 0, impHp: 2.5, impStun: 0, justStunned: -1, enraged: false };
    Mem.show();
    // Sprites reais se existirem; Ratazana sem sprite = rato escurecido e maior; o resto usa figura procedural
    let files = this.spriteFiles(def);
    if (!files && def.name === 'Ratazana') { files = this.spriteFiles(CFG.enemies.rat); C.imgFilter = 'sepia(.55) contrast(1.3) brightness(.78)'; C.imgBase = 1.14; }
    if (kind === 'ghost' && !files) files = this.spriteFiles({ sprite: { idle: 'fantasma', attack: 'fantasma_ataque', dodge: 'fantasma_desvio', taunt: 'fantasma_provoca' } });
    if (def.silhouette) { // fantasma que não bate com o sprite: só um vulto. Sem sprite próprio, o vulto borrado cobre a tela toda
      C.imgFilter = SILH;
    }
    AI.start(def);
    C.useImgs = !!files; C.codeAnim = !!(files && files.onlyIdle); C.has = files ? files.has : null;
    GFX.clear();
    if (files) {
      await goScene('rat', () => { ['idle', 'attack', 'dodge', 'taunt'].forEach(p => { const el = $('pose-' + p); setSrc(el, files[p]); el.classList.remove('dead', 'hit', 'shadowy', 'anim-attack', 'anim-taunt'); el.style.opacity = ''; }); $('scene-rat').classList.toggle('ghostly', false); $('blood').style.opacity = 0;
        const bg = $('pose-bg'), k = typeof def.sprite === 'string' ? def.sprite : '';
        C.cut = C.codeAnim || (C.has && !C.has.dodge) ? (this.CUTS.has(k) ? k : null) : null;
        if (C.cut) { setSrc(bg, `img/${k}_fundo.jpg`); bg.style.display = ''; bg.style.filter = C.imgFilter || ''; setSrc($('pose-idle'), `img/${k}_cut.webp`); } else bg.style.display = 'none';
      });
    } else if (kind !== 'ghost') {
      const fig = def.boss ? Draw.orcFig : ({ bat: Draw.batFig, goblin: Draw.goblinFig, orc: Draw.orcFig }[kind] || Draw.goblinFig);
      await goScene('room', () => roomSet(null, null, () => fig.call(Draw)));
    }
    this.setPose('idle');
    if (C.special === 'tide') { const to = $('tide-overlay'); if (to) to.style.height = '21%'; }
    if (C.special === 'duo') this.updateDuoBadge();
    if (!SFX.creature(def)) Audio2.tone(58, 1, 'sawtooth', .08);
    const first = !P.metRat && def.kind === 'rat';
    if (first && Memory.once('rato1')) { // story.py: rat_initial_combat_story
      await narr('E se depara com uma figura assustadora...');
      await narr('Isto te encara profundamente.\nOs olhos estão famintos.\nE a boca está suja de sangue...\nVocê permanece imóvel.');
      await voice(`Você já deve ter percebido, ${P.name}.\nNada aqui é normal.\nNem este rato gigante.`);
    } else if (first) {
      await narr(Memory.fresh('rato_volta', ['O rato de sempre. Ou outro igual. Os olhos são os mesmos.', 'Um guincho conhecido. Ele lembra de você? Parece que sim.', 'Ele já está esperando, sentado em cima de algo que um dia teve nome.', 'Um rato do tamanho de um cachorro. Você jura que ele sorri.']));
      await voice(Memory.fresh('rato_voz', ['Seu velho amigo.', 'Lembra da dica? Ótimo. Eu não vou repetir.', 'Esse aí já comeu um de vocês. Talvez você.', 'Mostre que aprendeu alguma coisa.']));
    }
    if (first) {
      if (Memory.once('dicaLuta')) { await voice('Uma dica, de graça. Olhe o que ele faz *antes* de agir.'); await voice('Quem avança, você desvia. Quem recua, você provoca. Quem debocha... você bate.'); }
    } else if (kind !== 'ghost') await narr(pick({
      rat: [`Olhos vermelhos no escuro. ${def.name} bloqueia o caminho.`, 'Um guincho. Algo grande demais pra ser um rato... é um rato.'],
      bat: ['Um farfalhar no teto. Asas do tamanho de lençóis.', 'Um guincho agudo te arrepia a nuca.'],
      goblin: ['Uma risadinha na escuridão. Uma faca brilha.', 'Algo pequeno e cinza te observa de trás de uma pedra.'],
      orc: ['O chão treme. Algo enorme ocupa o túnel inteiro.', 'Um bafo quente. Um porrete de osso arrasta no chão.']
    }[kind] || [ENEMY_INTRO[def.key] || `${def.name} sai do escuro.`]));
    await this.specialIntro(def);
    if (kind !== 'ghost' && !first) await AI.intro();
    if (!first && kind !== 'ghost') { const cl = Profile.combatLine(); if (cl) await voice(cl); }
    if (P.voiceHelp) {
      P.voiceHelp = false; await voice(pick(['Hm. Não foi por aqui que eu mandei.', G('Teimoso', 'Teimosa', 'Que teimosia') + '. Tudo bem, eu ajudo.']));
      C.hp = n2(C.hp * .6); shake(10); flash('rgba(120,0,0,.4)', 300);
      await narr(`Algo invisível crava as unhas no ${C.name}. Ele sangra antes de você agir.`);
    }
    while (true) {
      for (const m of C.after.splice(0)) await narr(m);
      if (P.hp <= 0 && !(await this.voiceSave())) { AI.killed(); C.active = false; Text.auto = false; Mem.hide(); this.cleanupFx(); await Game.die(`${C.name}, profundidade ${P.depth}`); return 'dead'; }
      if (C.hp > 0 && C.bleed > 0) { C.bleed--; C.hp = n2(C.hp - .35); this.blood(); GFX.pop('gfx_sangue_2', 'mul', { size: 30, hold: 160 }); await narr(`${cap(C.nm)} perde sangue. (-0.35)`); }
      if (C.hp <= 0) return this.win();
      if (await AI.flee()) { this.cleanupFx(); return 'win'; }
      await Evento.alavancaTurno(); if (C.hp <= 0) return this.win();
      await Evento.luta(); // a caverna às vezes atrapalha (pedras fecham a fuga, isqueiro engasga)
      if (C.blind && !--C.blind) { setLight(Game.lightR()); C.after.push('A chama do isqueiro volta a crescer.'); }
      this.updateReaction(); C.turn++; Mem.draw();
      if (C.special === 'lightfight' && C.dark) {
        C.darkTurns++;
        if (C.darkTurns > 2) {
          C.dark = false; C.darkTurns = 0;
          ['scene-rat', 'scene-room'].forEach(id => $(id).classList.remove('dark-fight'));
          setLight(Game.lightR());
          await narr('O cego risca a lamparina rachada! Uma faísca ilumina o túnel de volta.');
        }
      }
      if (C.special === 'tide') {
        if (C.turn > 1) {
          C.water = Math.min(4, C.water + 1);
          if (C.water >= 3) C.air = Math.max(0, C.air - 1);
        }
        const to = $('tide-overlay'); if (to) to.style.height = (C.water * 21) + '%';
        if (C.water >= 3 && C.air <= 0) {
          P.hp = n2(P.hp - 1.5); shake(12); flash('rgba(20,75,130,.55)', 360); Audio2.hit(.9); Game.hud();
          await narr('A água preta cobre sua boca! Falta ar! (-1.5 HP)');
          if (P.hp <= 0 && !(await this.voiceSave())) { AI.killed(); C.active = false; Text.auto = false; Mem.hide(); this.cleanupFx(); await Game.die(`${C.name}, profundidade ${P.depth}`); return 'dead'; }
        }
      }
      if (C.special === 'ember') {
        if (C.heat !== -1 && C.turn > 1) {
          C.heatTurns++;
          if (C.heatTurns > 0 && C.heatTurns % 2 === 0 && C.heat < 2) {
            C.heat++;
            await narr(C.heat === 1 ? 'O ferro do sino começa a avermelhar de brasa.' : 'O SINO FICA INCANDESCENTE! Tocar nele queima — e o calor distorce os sinais!');
          }
        }
        this.updateEmberCss();
        if (C.heat === -1) C.stunned = true;
      }
      if (C.special === 'duo') {
        if (C.impStun > 0 && C.justStunned !== C.turn) C.impStun--;
        this.updateDuoBadge();
      }
      if (C.hp < .2 * C.maxHp) C.state = 1;
      C.ea = this.think();
      if (C.special === 'mirror') C.ea = C.turn === 1 ? '2' : (C.lastPa || '2');
      if (C.special === 'duo' && C.enraged) C.ea = '1';
      if (C.read && !C.toldRead) { C.toldRead = true; C.after.push(pick([`${cap(C.nm)} inclina a cabeça. Está estudando seus movimentos.`, `${cap(C.nm)} parece estar se acostumando com o seu estilo...`, `Você repetiu demais. ${C.nm.startsWith('a ') ? 'Ela' : 'Ele'} percebeu.`])); }
      this.setPose('idle');
      const hidden = C.special === 'shadow' && P.perception < 3 && !P.vela;
      document.querySelectorAll('#scene-rat .pose').forEach(e => e.classList.toggle('shadowy', hidden));
      if (C.stunned) { C.stunned = false; C.ea = '3'; await this.clue(C.special === 'ember' && C.heat === -1 ? 'O sino está trincado e aberto!' : `${cap(C.nm)} ainda está tonto. A guarda está aberta.`); }
      else if (hidden) await this.clue(pick(['Você não vê nada. Só sente o frio chegando mais perto.', 'A escuridão se mexe. Pra onde?', 'Sem a Lente afiada, ela é só um arrepio.']));
      else if (C.special === 'lightfight' && C.dark) {
        await this.clue({ '1': 'No breu, o gancho corta o ar às cegas perto de você.', '2': 'Passos tateiam a pedra, perdidos no escuro.', '3': 'Ele inclina o rosto costurado tentando te ouvir respirar.' }[C.ea]);
      } else if (C.special === 'mirror') {
        C.shown = C.ea;
        const md = { '1': 'avançar, copiando a sua última investida', '2': 'recuar no mesmo ritmo da sua última esquiva', '3': 'abrir os braços exatamente como você provocou' }[C.ea];
        await this.clue(C.turn === 1 ? 'O Espelho Vivo permanece imóvel, guardando a forma.' : `O Espelho Vivo reflete o turno anterior e vai ${md}.`);
      } else if (C.special === 'duo' && C.enraged) {
        C.shown = '1';
        await this.clue('O Colosso bate às cegas, sem parar! Ele vai atacar com toda fúria!');
      } else {
        const bl = CFG.bluff, bp = Math.min(.5, bl.base + bl.perDepth * P.depth + (C.boss ? bl.boss : 0)) * (Memory.data.runs <= 1 && P.depth <= 2 ? .3 : 1) * AI.bluffMul();
        const shown = C.shown = (C.special === 'ember' && C.heat === 2) || chance(bp) ? pick(['1', '2', '3'].filter(x => x !== C.ea)) : C.ea;
        await this.clue(`${C.name} ${pick((DIALOGUES[kind] || DIALOGUES.rat)[shown])}`
          + (C.special === 'ember' && C.heat === 2 ? '\n(O sino está incandescente!)' : '')
          + (shown !== C.ea && !C.blind && (P.perfectLens || (P.perception >= 3 && chance(bl.lensSees))) ? `\n(A Lente treme. ${C.nm.startsWith('a ') ? 'Ela' : 'Ele'} pode estar *fingindo*.)` : ''));
      }
      const opts = [
        { label: '[1] Atacar', id: '1', cls: 'danger' }, { label: '[2] Esquivar', id: '2' }, { label: '[3] Provocar', id: '3' },
        { label: '[4] STATUS', id: '4' }, { label: '[5] Fugir', id: '5', disabled: !!(C.boss || C.noFlee), cls: C.boss || C.noFlee ? 'struck' : '' }
      ];
      if (P.bag.curativo) opts.push({ label: `[6] Curativo (${P.bag.curativo})`, id: '6' });
      if (C.charge >= 3) opts.push({ label: '[*] Ataque Imprevisível', id: '*', cls: 'special' });
      if (C.special === 'lightfight') opts.push({ label: C.dark ? '[L] Acender o isqueiro' : '[L] Apagar o isqueiro', id: 'L', cls: 'ghostc' });
      if (C.special === 'tide') opts.push({ label: `[F] Tomar fôlego (ar: ${C.air}/3)`, id: 'F', cls: C.air <= 1 ? 'danger' : 'ghostc' });
      if (C.special === 'duo' && C.impHp > 0) opts.push({ label: '[S] Atordoar o Sininho', id: 'S', cls: 'ghostc' }, { label: '[K] Golpear o Sininho', id: 'K', cls: 'danger' });
      let pa = await choose(opts);
      while (pa === '4' || (pa === '5' && C.special !== 'hunter')) {
        if (pa === '5') { // segunda tela: a Lente dá um palpite (certo na maioria das vezes) e a rolagem já fica decidida
          C.fleeRoll = chance(CFG.fleeChance + (hasItem('dados') ? .2 : 0));
          const open = chance(.75 + .05 * P.perception) ? C.fleeRoll : !C.fleeRoll;
          await this.clue(open ? 'O caminho parece estar aberto.' : 'Não parece seguro.');
          if (await choose([{ label: '[ Fugir ]', id: 'y', cls: open ? '' : 'danger' }, { label: '[ Voltar ]', id: 'n' }]) === 'y') break;
          C.fleeRoll = null; pa = await choose(opts); continue;
        }
        if (C.special === 'mirror' && !C.mirrorStat) { C.mirrorStat = true; C.dmg = n2(C.dmg * 1.08); C.after.push('Enquanto você mede a imagem, o Espelho lê você de volta. Ele sorri com o seu rosto.'); }
        await this.status(); if (P.hp <= 0) break; pa = await choose(opts);
      }
      AI.read(pa);
      if (P.hp <= 0) continue;
      const r = await this.resolve(pa);
      if (r === 'flee') { C.active = false; $('stage').classList.remove('patrol'); Text.auto = false; Mem.hide(); this.cleanupFx(); return 'flee'; }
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
    C.active = false; Text.auto = false; Mem.hide(); this.cleanupFx(); P.xp = n2(P.xp + C.xp);
    if (C.useImgs) { this.setPose('idle'); const vis = document.querySelector('#scene-rat .pose.visible'); if (vis) vis.classList.add('dead'); GFX.pop('gfx_poeira', 'scr', { size: 70, y: 20, rot: 0, hold: 900, op: .8 }); if (/esqueleto|guardiao|carnical|bispo/.test(C.key || '')) GFX.pop('gfx_ossos', 'mul', { size: 60, hold: 500 }); }
    else this.setPose('dodge');
    flash('rgba(255,225,130,.3)', 400); if (!SFX.play(C.boss ? 'stinger_chefe_morto' : 'stinger_vitoria', .7, { exact: true }) && !SFX.play('vitoria', .7)) Audio2.tone(300, .9, 'triangle', .08);
    if (P.hasLens && P.perception < 2) P.perception = 2;
    Game.hud();
    await narr(`VITÓRIA! (+${C.xp} XP)`);
    if (C.kind === 'rat' && !P.metRat && P.start === 'rato' && !P.hasLens) { // o rato tinha engolido a lente
      await narr(pick(['Na boca do rato, presa entre os dentes, algo brilha roxo. A lente.', 'A barriga do rato se mexe depois de morto. Você abre com os dedos. Lá dentro: a lente.']));
      if (await Chest.equip(true)) return 'dead';
    }
    if (C.kind === 'rat' && !P.metRat) await Game.ratMission();
    for (const m of C.after.splice(0)) await narr(m);
    if (C.boss) await narr(pick(['O corpo enorme desaba. O chão demora a parar de tremer.', 'Silêncio. Por um momento, até a Voz fica quieta.']));
    if (C.drop && chance(C.boss ? 1 : .35)) await Game.offerWeapon(makeWeapon(C.drop, rollRarity(C.boss ? 3 : 0)), 'Ele deixa cair');
    else if (!C.drop && chance(C.boss ? 1 : .08)) await Game.offerWeapon(Game.rollLoot(C.boss ? 3 : 0), 'Entre os restos');
    if (C.key === 'olho' && !hasItem('chave') && chance(.6)) addItem('chave');
    else if (C.kind === 'beast' && chance(.22)) { addItem('dente'); await narr(`Você arranca um dente ${C.nm.startsWith('a ') ? 'dela' : 'dele'}. Alguém lá embaixo aceita dentes. (+1 dente)`); }
    if (C.key === 'rainha_aranha') P.tookEgg = false;
    await AI.won(); stat('kills');
    if (P.hasLens && P.st.kills === 3) await narr('A Lente brilha, parece ter sido polida.');
    return 'win';
  },
  // IA: personalidade do bicho + leitura dos seus hábitos + vida baixa + medo do seu combo. Bosses e fundo da mina leem mais rápido.
  think() {
    const P0 = { beast: [55, 30, 15], rat: [60, 28, 12], bat: [45, 45, 10], goblin: [35, 30, 35], orc: [65, 15, 20], human: [45, 30, 25], undead: [55, 25, 20], thing: [40, 25, 35], ghost: [40, 40, 20] };
    let w = (P0[C.kind] || [55, 30, 15]).slice();
    const hp = C.hp / C.maxHp;
    if (C.state === 1 || hp < .35) { // ferido: bicho desespera e morde, gente esperta recua
      if (/beast|rat|orc|undead/.test(C.kind)) { w[0] += 20; w[2] -= 8; } else { w[1] += 25; w[0] -= 10; }
    }
    if (C.charge >= 2) { w[0] += 25; w[2] -= 10; }             // você carregou o imprevisível: ele parte pra cima pra quebrar
    const h = C.hist.slice(-5), smart = Math.min(.85, .25 + P.depth * .028 + (C.boss ? .25 : 0));
    if (h.length >= 3) {
      const cnt = { 1: 0, 2: 0, 3: 0 }; h.forEach(a => cnt[a]++);
      const fav = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], share = cnt[fav] / h.length;
      if (share >= .6 && chance(smart)) { // contra o seu hábito: ataque → esquiva; esquiva → provoca; provoca → ataca
        C.read = true; const ctr = { 1: 1, 2: 2, 3: 0 }[fav]; w[ctr] += 45 * share;
      }
      // ele também evita ser lido: não repete a mesma coisa 3x seguidas
      if (C.eHist.length >= 2 && C.eHist.slice(-2).every(x => x === C.eHist[C.eHist.length - 1])) w[+C.eHist[C.eHist.length - 1] - 1] *= .35;
    }
    AI.tweak(w);
    const ea = AI.first() || weighted(['1', '2', '3'], w.map(x => Math.max(3, x)));
    C.eHist.push(ea); return ea;
  },
  // Janela de esquiva: cada tipo de bicho tem um ritmo FIXO (dá pra aprender). wind = ms até o golpe, win = largura da janela.
  timing() {
    const T = { rat: [750, 420], bat: [560, 340], goblin: [900, 380], orc: [1400, 520], beast: [820, 400], human: [1050, 420], thing: [1250, 440], ghost: [1000, 400], undead: [1150, 440] };
    const O = { aranha: [600, 340], cao: [650, 360], sanguessuga: [1300, 500], limo: [1500, 560], capataz: [1250, 400], rainha_aranha: [700, 330], guardiao: [1600, 460], eco_faminto: [880, 330], mimico: [520, 360], enxame: [620, 380] };
    let [wind, win] = O[C.key] || T[C.kind] || [900, 400];
    win += ((WEAPONS[P.weapon] || {}).react || 0) * 500 + (P.reaction || 0) * 120; // armas defensivas alargam a janela
    if (C.boss) win *= .85;
    return AI.timing({ wind, win: Math.round(win) });
  },
  parry() {
    const { wind, win } = this.timing(), t = Flow.tok;
    if (TURBO > 1) return Promise.resolve(chance(.6) ? 'perfect' : 'late');
    return new Promise(res => {
      const ov = document.createElement('div'); ov.id = 'parry';
      ov.innerHTML = '<div class="ring"></div><div class="core"></div>';
      $('stage').appendChild(ov);
      const k = Math.max(90 / win, .55 * QTE.prec()), ring = ov.firstChild;
      const open = wind - win * .55 * k, close = open + Math.max(QTE.touch.matches ? 320 : 90, win * k);
      this.setPose('taunt'); if (!SFX.creature(C)) Audio2.tone(90, .4, 'sawtooth', .05); // ele arma o golpe
      let done = false, hot = false;
      const end = r => { if (done) return; done = true; stop(); window.removeEventListener('keydown', key, true);
        ov.classList.add(r); setTimeout(() => ov.remove(), 380); if (t === Flow.tok) res(r); };
      const hit = e => {
        e.preventDefault(); e.stopPropagation();
        if (done || t !== Flow.tok || QTE.rotate.matches) return;
        QTE.blockClick();
        end(hot ? 'perfect' : 'early');
      };
      const key = e => { if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) hit(e); };
      ov.addEventListener('pointerdown', e => { if (e.isPrimary) hit(e); });
      window.addEventListener('keydown', key, true);
      const stop = QTE.clock(ov, t, ms => {
        const progress = Math.min(1, ms / wind);
        ring.style.transform = `translate(-50%, -50%) scale(${1 + 3.3 * (1 - progress)})`;
        ring.style.opacity = .2 + .8 * progress;
        if (ms >= close) return end('late');
        if (!hot && ms >= open) {
          hot = true; ov.classList.add('hot'); this.setPose('attack'); Audio2.tone(620, .06, 'square', .03);
        }
      }, () => {
        window.removeEventListener('keydown', key, true);
        ov.remove();
      });
    });
  },
  ranged() { const h = (WEAPONS[P.weapon] || {}).hand; return (h === 'revolver' && P.ammo > 0) || h === 'estilingue'; },
  wasted() { const a = WEAPONS[P.weapon]; if (a.ammo && P.ammo > 0) { P.ammo--; if (!SFX.play('tiro', .9)) Audio2.noise(.35, .7, 1800, .4); flash('rgba(255,230,160,.5)', 120, .6); Game.hud(); if (!P.ammo) C.after.push('Clique. Acabaram as balas.'); } },
  // Mira: corpo e ponto fraco de cada criatura, em % da imagem [x0,y0,x1,y1] e [x,y,raio]. Fixos por espécie, sem dica.
  BODY: {
    rato: [[33, 8, 67, 85], [50, 23, 4]], ratazana_idle: [[25, 5, 78, 88], [52, 38, 5]], morcego_idle: [[43, 0, 57, 60], [50, 52, 4]], goblin_idle: [[38, 8, 62, 85], [50, 30, 3.5]],
    orc_idle: [[20, 5, 85, 88], [52, 20, 5]], fantasma: [[43, 15, 57, 85], [50, 22, 3.5]], aranha_idle: [[20, 15, 80, 80], [50, 48, 4.5]], verme_idle: [[55, 10, 82, 85], [63, 32, 6]],
    cao_idle: [[30, 20, 70, 85], [50, 52, 4.5]], esqueleto_idle: [[38, 10, 62, 88], [50, 45, 4]], mineiro_idle: [[40, 10, 60, 88], [50, 22, 3.5]], sanguessuga_idle: [[52, 25, 82, 80], [74, 35, 5]],
    toupeira_idle: [[28, 15, 75, 85], [48, 40, 4.5]], sapo_idle: [[28, 20, 75, 88], [48, 48, 5]], limo_idle: [[30, 15, 72, 88], [48, 50, 4.5]], cultista_idle: [[40, 8, 62, 88], [50, 18, 3.5]],
    centopeia_idle: [[30, 10, 70, 85], [44, 25, 4.5]], carnical_idle: [[33, 15, 70, 85], [50, 30, 4.5]], sombra_idle: [[44, 15, 56, 85], [50, 40, 3.5]], afogado_idle: [[38, 8, 64, 88], [50, 18, 4.5]],
    olho_idle: [[26, 18, 58, 70], [37, 40, 4.5]], imitador_idle: [[38, 8, 62, 88], [50, 40, 3.5]], lagarto_idle: [[15, 25, 85, 82], [76, 55, 4.5]], bispo_idle: [[38, 15, 64, 90], [50, 20, 3.5]],
    enxame_idle: [[38, 10, 62, 88], [50, 40, 4.5]], caranguejo_idle: [[12, 15, 88, 80], [50, 52, 4.5]], faminto_idle: [[28, 10, 74, 88], [50, 65, 5.5]], rainha_aranha_idle: [[25, 15, 78, 85], [50, 25, 4.5]],
    capataz_idle: [[30, 8, 70, 88], [50, 15, 4.5]], guardiao_idle: [[28, 10, 80, 88], [50, 45, 3.5]], eco_faminto_idle: [[35, 5, 68, 88], [50, 40, 4.5]], bau_mimico: [[38, 40, 64, 88], [47, 72, 4.5]],
    cego_lamparina_idle: [[38, 10, 62, 93], [50, 18, 4.5]], espelho_vivo_idle: [[36, 8, 64, 88], [50, 36, 4.5]], afogado_mare_idle: [[34, 6, 68, 88], [51, 19, 4.5]],
    sino_brasa_idle: [[26, 8, 74, 88], [50, 46, 5]], carrasco_idle: [[34, 6, 64, 94], [50, 12, 4.5]], gigante_fungo_idle: [[22, 6, 78, 92], [64, 20, 5]]
  },
  bodyBox() { // [corpo, ponto fraco] da criatura atual, em % da imagem
    const sp = C && C.useImgs && this.spriteFiles(C), base = sp ? sp.idle.split('/').pop().replace(/\.\w+$/, '') : '';
    return this.BODY[base] || [[35, 15, 65, 85], [50, 35, 4.5]];
  },
  aim(mode) { // devolve 'weak' | 'hit' | 'miss' | 'late'
    const rg = this.ranged(), baseWin = mode === 'race' ? this.timing().wind + 150 : mode === 'taunt' ? (rg ? 1300 : 1500) : (rg ? 650 : 780), t = Flow.tok;
    const touch = QTE.touch.matches, win = touch ? Math.max(1000, baseWin) : baseWin;
    if (TURBO > 1) return Promise.resolve(weighted(['weak', 'hit', 'miss', 'late'], [10, 50, 20, 20]));
    this.setPose('idle'); // mira sempre na pose parada (as coordenadas do corpo são dela)
    const vis = document.querySelector('#scene-rat.active .pose.visible');
    const [body, weak] = this.bodyBox();
    return new Promise(res => {
      const ov = document.createElement('div'); ov.id = 'aim'; ov.className = rg ? 'gun' : 'blade';
      ov.innerHTML = '<div class="ret"><i></i><b></b></div>'; $('stage').appendChild(ov);
      const ret = ov.firstChild, ring = ret.lastChild;
      const mv = (x, y) => { ret.style.left = x + 'px'; ret.style.top = y + 'px'; };
      if (!touch) mv(V.mx * innerWidth, V.my * innerHeight);
      const move = e => mv(e.clientX, e.clientY); ov.addEventListener('pointermove', move);
      let done = false; const end = r => { if (done) return; done = true; stop(); ov.classList.add(r); setTimeout(() => ov.remove(), 260); if (t === Flow.tok) res(r); };
      ov.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (done || t !== Flow.tok || !e.isPrimary) return;
        mv(e.clientX, e.clientY);
        QTE.blockClick();
        const R = (vis && C.useImgs ? vis : $('frame')).getBoundingClientRect(), x = (e.clientX - R.left) / R.width * 100, y = (e.clientY - R.top) / R.height * 100;
        const dw = Math.hypot((x - weak[0]) * R.width, (y - weak[1]) * R.height) / 100, inW = dw <= weak[2] * R.width / 100;
        end(inW ? 'weak' : x >= body[0] && x <= body[2] && y >= body[1] && y <= body[3] ? 'hit' : 'miss');
      });
      const stop = QTE.clock(ov, t, ms => {
        if (ms >= win) return end('late');
        ring.style.transform = `scale(${1 - .53 * ms / win})`;
        ring.style.opacity = .9 - .7 * ms / win;
      });
    });
  },
  async resolve(pa) {
    const ea = C.ea; let msg = '', r1;
    if ('123*'.includes(pa)) { const a = pa === '*' ? '1' : pa; C.hist.push(a); C.lastPa = a; Profile.act(a); }
    const nm = C.nm;
    if (pa === '1' || pa === '*') GFX.swing();
    if (pa === '2') SFX.play('esquiva', .5);
    if (ea === '1' && pa !== '2' && chance(.5)) SFX.creature(C);
    if (pa === 'L') {
      C.dark = !C.dark; C.darkTurns = 0;
      ['scene-rat', 'scene-room'].forEach(id => $(id).classList.toggle('dark-fight', C.dark));
      setLight(C.dark ? 5 : Game.lightR());
      if (C.dark) { msg = 'Você apaga o isqueiro. Escuridão total. O gancho dele corta o vazio onde a chama estava.'; }
      else {
        Audio2.lighter();
        if (ea === '1') { this.setPose('attack'); this.hurtPlayer(.75); msg = 'Você risca o isqueiro! Ele ouve o estalo e acerta na direção da faísca!'; }
        else msg = 'Você acende o isqueiro de volta. A chama denuncia onde você está.';
      }
    } else if (pa === 'F') {
      C.air = 3; C.water = Math.max(1, C.water - 1);
      const to = $('tide-overlay'); if (to) to.style.height = (C.water * 21) + '%';
      Audio2.tone(240, .25, 'sine', .05);
      if (ea === '1') { this.setPose('attack'); this.hurtPlayer(.6); msg = 'Você ergue a cabeça pra puxar o ar; as correntes raspam no seu ombro, mas o fôlego volta. (ar 3/3)'; }
      else msg = 'Você toma fôlego fundo acima da água preta. A maré recua um palmo. (ar 3/3)';
    } else if (pa === 'S') {
      C.impStun = 2; C.justStunned = C.turn; this.updateDuoBadge(); Audio2.tone(540, .18, 'triangle', .06);
      if (ea === '1') { this.setPose('attack'); this.hurtPlayer(.5); msg = 'Você acerta uma pedrada no Sininho! Sem guia, o Colosso erra quase todo o golpe.'; }
      else { this.setPose('dodge'); msg = 'Você atordoa o Sininho no ombro do gigante! O Colosso tateia o vazio por 2 turnos.'; }
    } else if (pa === 'K') {
      C.impHp = n2(C.impHp - C.plyrDmg); shake(14); Audio2.hit(1);
      if (C.impHp <= 0) {
        C.enraged = true; C.dmg = n2(C.baseDmg * 1.75); this.updateDuoBadge(); shake(28); flash('rgba(200,20,20,.65)', 500);
        msg = 'Você esmaga o Sininho! O sino cala... e o Colosso solta um urro cego. *FÚRIA CEGA!*';
      } else {
        this.updateDuoBadge();
        if (ea === '1') { this.setPose('attack'); this.hurtPlayer(1); msg = `Você fere o Sininho (-${C.plyrDmg}), mas o Colosso te acerta em troca!`; }
        else msg = `Você corta o Sininho no ombro do gigante! (HP dele: ${n2(C.impHp)})`;
      }
    } else if (pa === '5' && C.special === 'hunter') { // fugir do carrasco SEMPRE dá certo... e cobra depois
      Audio2.step(85); await Carrasco.fled(); return 'flee';
    } else if (pa === '5') {
      const fl = C.fleeRoll != null ? C.fleeRoll : chance(CFG.fleeChance + (hasItem('dados') ? .2 : 0)); C.fleeRoll = null;
      if (fl) { Audio2.step(85); await narr('Você desliza pelas sombras e escapa!'); return 'flee'; }
      this.setPose('attack'); this.hurtPlayer(1.5);
      msg = `Você tropeça nas rochas... ${nm} te acerta enquanto você tenta fugir!`;
    } else if (pa === '6') {
      P.bag.curativo--; P.hp = Math.min(P.hpmax, n2(P.hp + 3)); Game.hud(); if (!SFX.play('cura', .7)) Audio2.tone(330, .5, 'sine', .06);
      if (ea === '1') { this.setPose('attack'); this.hurtPlayer(1); msg = `Você enfaixa a ferida, mas ${nm} aproveita e te ataca!`; }
      else msg = 'Você enfaixa a ferida enquanto ele hesita.';
    } else if (pa === '*' && (ea === '2' || ea === '3')) {
      this.setPose('dodge'); C.hp = n2(C.hp - 2 * C.plyrDmg); shake(16); flash('rgba(255,215,90,.45)', 300); Audio2.tone(360, .35, 'triangle', .1);
      C.charge = 0; C.antiDodge = 0; await wait(520); shake(22); // hitstop: o golpe pesa
      msg = `Ataque imprevisível! Você lê o movimento e acerta em cheio!`;
    } else if (pa === '1' && ea === '1' && this.ranged()) { // arma de longe: atire antes de ele chegar em você
      C.antiDodge = 0; C.charge = 0; const r = await this.aim('race');
      if (r === 'weak' || r === 'hit') { this.setPose('dodge'); this.hurtEnemy(r === 'weak' ? 2 : 1.1); msg = r === 'weak' ? `Em cheio! ${cap(nm)} cai pra trás antes de te alcançar.` : `Você atira primeiro. ${cap(nm)} recua antes de te alcançar.`; }
      else { this.wasted(); this.setPose('attack'); this.hurtPlayer(1); msg = r === 'late' ? `Tarde demais. ${cap(nm)} chega antes do tiro.` : `O tiro passa longe. ${cap(nm)} não erra.`; }
    } else if ((pa === '1' || pa === '*') && ea === '1') {
      C.antiDodge = 0; this.setPose('attack');
      if (pa === '*') { this.hurtPlayer(2, 1.4); C.charge = 0; msg = `Você avança rápido, mas ${nm} também! Vulnerável, você leva em cheio!`; }
      else {
        C.charge = 0;
        const fmOff = C.special === 'lightfight' && !C.dark ? -.25 : 0;
        if (chance(Math.min(.9, Math.max(.1, .5 + (this.pFM() - C.firstMove + fmOff) * CFG.firstMoveSpread)))) { this.hurtEnemy(1); msg = 'Ambos atacam! Você é mais ágil e acerta primeiro!'; }
        else { this.hurtPlayer(1); msg = `Ambos atacam! Mas ${nm} é mais ágil e te acerta primeiro!`; }
      }
    } else if (pa === '1' && ea === '2' && C.special === 'lightfight' && C.dark) {
      C.antiDodge = 0; this.setPose('dodge'); this.hurtEnemy(1.5);
      msg = 'No escuro ele recua pro lado errado — você acerta sem dar chance de revide!';
    } else if (pa === '1' && ea === '2' && (r1 = await QTE.target(chance(.5) ? 2 : 3)) && r1 !== 'miss' && r1 !== 'late') { // mais rápido que a esquiva dele
      C.antiDodge = 0; this.setPose('dodge'); this.hurtEnemy(r1 === 'weak' ? 2 : 1);
      msg = r1 === 'weak' ? `Em cheio! Você pega ${nm} no meio da esquiva.` : `${cap(nm)} tenta esquivar, mas você ${G('é mais rápido', 'é mais rápida', 'chega antes')}.`;
    } else if (pa === '1' && ea === '2') {
      C.antiDodge = 0; this.setPose('dodge'); this.wasted();
      if (chance(C.reaction)) { setTimeout(() => this.setPose('attack'), 280); this.hurtPlayer(1.5); msg = `Você ataca, ${nm} se esquiva e contra-ataca antes de você se recompor!`; }
      else { Audio2.tone(180, .2, 'sine', .05); msg = `Você ataca, mas ${nm} se esquiva. Você se recompõe rápido.`; }
    } else if (pa === '1' && ea === '3') { // a provocação abre tempo; errar o tempo ou o alvo perde a brecha
      C.antiDodge = 0; if (Memory.once('dicaBrecha')) await voice('Todos têm seu ponto fraco. Um golpe certeiro pode fazê-lo sentir mais a dor.'); const r = await (chance(.6) ? this.aim('taunt') : QTE.target(2)); this.setPose('taunt');
      if (r === 'weak') { this.hurtEnemy(2.5); msg = `${cap(nm)} te provoca... e você acerta exatamente onde dói.`; }
      else if (r === 'hit') { this.hurtEnemy(1.25); msg = `${cap(nm)} te provoca... você aproveita a brecha e acerta com toda força!`; }
      else { this.wasted(); C.dmg = n2(C.dmg * 1.025); msg = r === 'late' ? `Você hesita. A brecha fecha, e ${nm} ri de você.` : `Você erra o golpe. ${cap(nm)} ri e fica mais confiante.`; }
    } else if (pa === '2' && ea === '1') { // esquiva com timing: o bicho arma o golpe, você toca na janela certa
      C.antiDodge = 0; const Nm = cap(nm);
      const r = await this.parry();
      if (r === 'perfect') {
        this.setPose('dodge'); stat('perfect'); C.perfects = (C.perfects || 0) + 1; vib([18, 40, 18]);
        if (C.special === 'ember' && C.heat === 2) { C.heat = -1; C.heatTurns = 0; this.updateEmberCss(); C.after.push('O sino racha com o choque térmico!'); }
        if (chance(Math.min(.95, this.pReact() + .35))) { this.hurtEnemy(1.5); msg = `*Esquiva perfeita!* ${Nm} acerta o vazio e você revida antes que ele se recomponha!`; }
        else { Audio2.tone(150, .25, 'sine', .06); msg = `*Esquiva perfeita!* ${Nm} passa raspando por você.`; }
      } else if (r === 'early') { this.setPose('attack'); this.hurtPlayer(1); msg = `Você se joga cedo demais. ${Nm} espera você cair e acerta.`; }
      else { this.setPose('attack'); this.hurtPlayer(1); msg = `Tarde demais! ${Nm} te acerta antes de você sair do lugar.`; }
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
      C.antiDodge = 0; C.charge++; if (C.charge === 3 && Memory.once('dicaImprev')) C.after.push('*Quem provoca se torna mais confiante. Blefe e sentirá o efeito.*'); this.setPose('dodge'); C.plyrDmg = n2(C.plyrDmg * 1.025); Audio2.tone(220, .3, 'triangle', .07);
      if (C.special === 'ember' && C.heat === 2) { C.heat = -1; C.heatTurns = 0; this.updateEmberCss(); C.after.push('O sino racha com o próprio badalo!'); }
      msg = `Você provoca enquanto ${nm} recua! Seus ataques ficam mais fortes (${Math.min(C.charge, 3)}/3).`;
    } else if (pa === '3' && ea === '3') {
      C.antiDodge = 0; C.charge++; this.setPose('taunt'); C.plyrDmg = n2(C.plyrDmg * 1.025); C.dmg = n2(C.dmg * 1.025); Audio2.tone(190, .35, 'triangle', .07);
      if (C.special === 'ember' && C.heat === 2) { C.heat = -1; C.heatTurns = 0; this.updateEmberCss(); C.after.push('O sino racha com o próprio badalo!'); }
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
    else if (sp === 'shadow' && P.perception < 3) await narr('Você sente que tem algo aqui. Mas a Lente ainda não é afiada o bastante pra ver.');
    if (sp === 'nofist' && P.weapon === 'Soco') await narr('Piche vivo. Bater nisso com a mão nua não vai dar certo.');
    if (sp === 'hunter') { const st = $('stage'); st.classList.add('patrol');
      await narr(def.hunt ? 'Ele não anda mais de um lado pro outro. Agora ele só olha pra você.' : 'Ele anda de um lado pro outro, sem pressa. Dizem que fugir dele é fácil. Mas não recomendo.');
      st.classList.remove('patrol'); }
    if (sp === 'lightfight') await narr('Ele é cego, mas escuta a chama e enxerga o calor do isqueiro.');
    if (sp === 'mirror') await narr('Ele não pensa antes de agir, te copia na cara dura.');
    if (key === 'capataz' && P.depth >= CFG.throneDepth) { await Text.say('BENTO FERRAZ', 'Onze foram pro trono. Eu fiquei. Alguém tinha que guardar a *coroa*.'); Game.note('Bento Ferraz guardava a última passagem: o último dos Doze.'); }
    else if (key === 'capataz') { await Text.say('BENTO FERRAZ', 'O lanterneiro... cadê o lanterneiro? Ele desceu com a luz. Voltou com a *coroa*.'); Game.note('O capataz procura o lanterneiro que voltou com a coroa.'); }
    if (key === 'rainha_aranha' && P.tookEgg) await narr('Ela fareja o ovo na sua mochila. Ela veio buscar.');
    if (key === 'guardiao') { await narr('Doze crânios fundidos num corpo só. Fêmures como lanças. Os Doze, juntos de novo.'); await voice('Não ligue pra eles. Eles só querem a coroa. *Sempre quiseram.*'); }
    if (key === 'eco_faminto') {
      const ns = [...new Set(Memory.data.deaths.map(d => d.name).filter(n => n && n !== '...'))].slice(-5);
      GFX.pop('gfx_maos', 'scr', { size: 100, x: 0, y: 0, rot: 0, hold: 1600, op: .8 });
      await narr('Uma massa de braços azuis. Rostos que você reconhece. Todos os seus ecos, costurados.');
      if (ns.length) await ghostSay('ECOS', ns.map(n => `${n}...`).join(' ') + '\nNós também chegamos aqui.');
    }
  },
  async status() { // STATUS: informação custa caro. O que você descobre fica gravado na HUD (a sua memória), e envelhece
    if (Memory.once('dicaStatus')) await voice('Serve para verificar o que está oculto, mas nada nessa caverna é de graça.');
    const bare = P.weapon === 'Soco'; // de mão vazia soca; com arma, testa a arma
    const ok = (m, ic) => { C.statusCount++; setTimeout(() => Mem.fly(ic), 60); return m; }; // o valor voa do texto até a memória
    return Modal.open('-=-=-=-= STATUS =-=-=-=-', () => 'O que deseja consultar?', () => [
      { icon: 'hp', label: '[1] Sua vida (ouvir batimentos)', fn: () => { C.mem.plyrHp = { v: P.hp.toFixed(2), t: C.turn }; return ok(`Você põe a mão no peito...\nVida atual: ${P.hp.toFixed(2)} HP`, 'hp'); } },
      { icon: 'dmg', label: `[2] Seu dano (${bare ? 'socar a pedra' : 'testar a arma'})`, fn: () => { GFX.swing(); GFX.pop('gfx_faiscas', 'scr', { size: 30, x: 60, y: 40, hold: 300 }); C.mem.plyrDmg = { v: C.plyrDmg.toFixed(2), t: C.turn }; // sem autolesão: mede a força na parede, e o barulho abre a guarda
        let m = `${bare ? 'Você soca a parede com força total e sente o quanto ela cede' : `Você testa ${P.weapon} na parede com força total e mede a lasca que sai`}...\nSeu dano: ${C.plyrDmg.toFixed(2)}`;
        if (chance(.5)) { const d = n2(C.dmg * .5); P.hp = n2(P.hp - d); this.setPose('attack'); shake(12); flash('rgba(200,15,15,.5)', 280); Audio2.hit(.8); Game.hud(); m += `\n${cap(C.nm)} aproveita o barulho e te acerta de lado. (-${d})`; }
        return ok(m, 'dmg'); } },
      { icon: 'eye', label: '[3] Vida do inimigo (percepção)', fn: () => { const lo = n2(pick([.8, .85, .9, .95, 1]) * C.hp), hi = n2(pick([1.2, 1.15, 1.1, 1.05, 1]) * C.hp); C.mem.enemyHp = { v: `${lo} ~ ${hi}`, t: C.turn }; return ok(`Você observa o físico do inimigo...\nEstimativa: ${lo} ~ ${hi} HP`, 'eye'); } },
      { icon: 'guard', label: '[4] Dano do inimigo (baixar a guarda)', fn: () => { this.setPose('attack'); P.hp = n2(P.hp - C.dmg); shake(18); flash('rgba(200,15,15,.6)', 320); Audio2.hit(1); Game.hud(); C.mem.enemyDmg = { v: C.dmg.toFixed(2), w: C.weapon || 'Garras', t: C.turn }; return ok(`Você baixa a guarda por um momento. ${cap(C.nm)} não perdoa.\nArma: ${C.weapon || 'Garras'} · Dano: ${C.dmg.toFixed(2)}`, 'guard'); } },
      { label: '[5] Voltar à luta', close: true }
    ]);
  }
};
