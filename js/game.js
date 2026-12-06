// ---------- 10. Jogo ----------
function roomSet(imgName, svgFn, figFn) { // usa o sprite se existir, senão o desenho procedural
  const im = $('room-img'), f = $('room-fig'), use = imgName && SPR[imgName];
  im.style.filter = ''; // limpa silhueta/efeito da sala anterior
  f.style.transition = 'none'; f.style.transform = 'none'; f.style.opacity = 1; $('room-over').innerHTML = '';
  if (use) { setSrc(im, SPR[imgName]); im.style.display = 'block'; $('room-svg').innerHTML = ''; f.innerHTML = ''; }
  else { im.style.display = 'none'; $('room-svg').innerHTML = svgFn ? svgFn() : Draw.room((Math.random() * 1e9) | 0); f.innerHTML = figFn ? figFn() : ''; }
  return !!use;
}
const truthOf = e => e.sp ? SPECIAL[e.sp].name.toLowerCase() : ROOM_TRUTH[e.room];
function showImg(name) { const im = $('room-img'); if (SPR[name]) { setSrc(im, SPR[name]); im.style.display = 'block'; $('room-fig').innerHTML = ''; return true; } return false; }
const Game = {
  pickRes: null,

  newRun() {
    Flow.bump(); V.busy = false; Text.auto = false; Mus.mood = null; Mem.hide();
    if (typeof Combat !== 'undefined' && Combat.cleanupFx) Combat.cleanupFx();
    Memory.data.runs++; delete Memory.data.suspend; Memory.save();
    const cp = CFG.player;
    P = { run: Memory.data.runs, hp: cp.hp, hpmax: cp.hp, weapon: 'Soco', xp: 0, hasLens: false, perception: 0, depth: 0,
      lensRefusals: 0, obedience: 0, hints: 0, notes: [], bag: { curativo: 0 }, saved: false, echo: false, metRat: false,
      toldGlow: false, voiceHelp: false, lightBonus: 0, guilt: 0, firstMove: cp.firstMove, reaction: cp.reaction,
      voiceName: Memory.data.echoOf ? 'VOCÊ?' : 'A VOZ', forceFork: false, name: '...', knowsName: !!Memory.data.knowsName, caught: 0, lieNote: null,
      wpnUses: 0, ammo: 0, wpnBonus: 0, dmgMult: 1, curse: 0, items: {}, tookEgg: false, peek: false, peekTurns: 0, guardianDown: false, usedSp: [], offeredExit: false,
      route: typeof Biome !== 'undefined' ? Biome.rollRoute() : null, lastBiome: null, devBiome: null, sinceEvent: 0, greedyCurse: false, perfectLens: false,
      g: Memory.data.lastG || 'm', st: { kills: 0, perfect: 0, brecha: 0, obey: 0, dis: 0, tPlay: 0, tMark: Date.now() } };
    if (typeof Biome !== 'undefined') Biome.apply('pedra');
    document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
    this.rollStart(); Profile.start(); this.hud(); this.intro();
  },
  // CONTINUAR (tela de saves): volta na profundidade salva, numa encruzilhada nova, com tudo que você tinha
  async resume(snap) {
    Flow.bump(); V.busy = false; Text.auto = false; Mus.mood = null; Mem.hide(); clearChoices(); Text.clear();
    if (typeof Combat !== 'undefined' && Combat.cleanupFx) Combat.cleanupFx();
    P = snap.P; P.dead = false; P.st = P.st || {}; P.st.tMark = Date.now(); P.depth = Math.max(0, P.depth); P.lastBiome = null; ensureWeapon(P.weapon); // banner do bioma aparece de novo
    if (typeof Biome !== 'undefined') Biome.apply(Biome.current());
    const m = Profile.d(), now = Date.now(); Profile.prev = { seen: m.lastSeen || 0, quit: null, streak: m.streak || 0, day: m.streakDay };
    m.lastSeen = now; m.inRun = { run: P.run, depth: P.depth, name: P.name, at: now }; Memory.save();
    document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
    $('blackout').classList.add('on'); setLight(0); this.hud();
    await spritesReady; await Promise.race([extrasReady, new Promise(r => setTimeout(r, 15000))]); await wait(700); // sem isso a sala/chefe caía no desenho procedural
    await narr(`Profundidade ${P.depth}. O isqueiro ainda está quente na sua mão.`);
    if (snap.fled) await voice(Memory.fresh('volta_fuga', ['Fechar os olhos não sai do jogo. Mas tudo bem, eu espero.', 'Você fugiu no meio. A sala ainda está lá. Outra sala, na verdade. Elas se mexem.', 'Sumiu de novo? Eu guardei o seu lugar. Não o que estava atrás da porta.']));
    else await voice(Memory.fresh('volta_save', [`De volta, ${P.name}. Eu não saí daqui.`, 'Ah. Você voltou. Continuamos de onde paramos.', 'O escuro guardou o seu lugar. Eu também.', `${P.name}. A caverna lembrou de você.`]));
    setLight(this.lightR());
    if (P.atThrone) return Throne.run(); // salvou na frente do trono: volta pra frente do trono (guardião já caiu)
    return this.next();
  },

  // Começo de cada run: lente + rato sempre, mas onde, quando e em que ordem muda. 1ª run = o clássico (baú, depois rato).
  rollStart() {
    const vet = !!(Memory.data.seen || {}).missao, deaths = Memory.data.deaths.length;
    P.start = 'bau'; P.lensAt = 1; P.ratFirst = false; P.ratKey = 'rat';
    if (!vet) return;
    // veterano: a luta forçada do rato é só da 1ª run (tutorial). Daqui pra frente a missão vem depois da lente, sem rato.
    const opts = { bau: 22, cadaver: deaths ? 16 : 0, poco: 12, eco: deaths ? 12 : 0, voz: 10, tarde: 12 };
    P.start = weighted(Object.keys(opts), Object.values(opts));
    if (P.start === 'tarde') { P.lensAt = chance(.6) ? 2 : 3; P.start = pick(['bau', 'cadaver', 'poco'].filter(k => k !== 'cadaver' || deaths)); P.late = true; }
  },
  hud() {
    if (!P) return;
    const eyes = [0, 1, 2, 3].map(i => `<span class="eye ${i < P.perception ? 'on' : ''}"></span>`).join('');
    const bName = typeof BIOMES !== 'undefined' && BIOMES[Biome.current()] ? BIOMES[Biome.current()].name : '';
    $('hud').innerHTML = `TENTATIVA <span class="v">#${P.run}</span> · PROF. <span class="v">${P.depth}/${CFG.throneDepth}</span>${bName ? ` · <span class="v biome-tag">${bName.toUpperCase()}</span>` : ''} · PERCEPÇÃO ${eyes}<br>` +
      `LENTE: <span class="v">${P.hasLens ? 'SIM' : '—'}</span> · ARMA: <span class="v">${P.weapon}</span> · XP: <span class="v">${n2(P.xp)}</span>` + (P.hunted ? ` <span id="hunted">CAÇADO ${'☠'.repeat(Math.max(1, 4 - P.hunted.n))}</span>` : '') + this.trail();
    const fr = Math.max(0, P.hp) / P.hpmax; // vida escondida: só o corpo avisa
    $('hurt-vignette').style.opacity = fr < .5 ? ((.5 - fr) * 1.8).toFixed(2) : 0;
    Audio2.heartbeat(fr < .4 && fr > 0 ? 1 + (.4 - fr) * 3 : 0);
    if (V.lightTarget > 5) setLight(this.lightR());
  },
  // trilha da rota: 21 marcas; o que já passou tem a cor do bioma, o resto fica apagado (não entrega o que vem)
  trail() {
    if (typeof Biome === 'undefined' || !P.depth) return '';
    const td = CFG.throneDepth; let h = '<div id="trail">';
    for (let d = 1; d <= td; d++) h += `<i class="${d < P.depth ? 'past' : d === P.depth ? 'now' : ''}" ${d <= P.depth ? `data-b="${Biome.current(d)}"` : ''}></i>`;
    return h + '</div>';
  },
  yellowOn() { return ((P.st && P.st.kills) || 0) >= 3; }, // a Lente só sinaliza amarelo depois de ~3 bichos mortos na run
  lightR() { return Math.max(18, 40 + P.perception * 2 + P.lightBonus + ((WEAPONS[P.weapon] || {}).light || 0)); },
  equip(w) { // troca de arma: zera melhorias da forja, recarrega usos/balas
    P.weapon = w; P.wpnBonus = 0; const a = WEAPONS[w] || {}; P.wpnUses = a.uses || 0; P.ammo = a.ammo || 0; this.hud();
  },
  pDmg() { return n2((WEAPONS[P.weapon].dmg + P.wpnBonus) * P.dmgMult * (CFG.player.power || 1)); },
  async offerWeapon(w, intro) { // mostra a arma achada e pergunta se troca
    const a = WEAPONS[w], cur = WEAPONS[P.weapon];
    await narr(`${intro || 'Você encontra'}: *${w}*! (dano ${a.dmg}${weaponTraits(w) ? ' · ' + weaponTraits(w) : ''})\n"${a.desc || ''}"\nAtual: ${P.weapon} (dano ${n2(cur.dmg + P.wpnBonus)})`);
    if (a.rarity && typeof SFX !== 'undefined') SFX.play('stinger_bau_raro', .6, { exact: true }); // item raro/lendário
    if (a.rarity === 'lendario') { flash('rgba(255,200,80,.35)', 600, .4); Audio2.tone(660, .9, 'triangle', .07, true); }
    const sh = typeof a.icon === 'number' && SPR[['itens', 'itens_2', 'itens_3', 'itens_4', 'itens_5', 'itens_6'][Math.floor(a.icon / 8)]]; // o ícone do item flutua na tela
    if (sh) { const ic = document.createElement('div'), k = a.icon % 8; ic.id = 'item-pop'; ic.style.backgroundImage = `url(${sh})`; ic.style.backgroundPosition = `${(k % 4) * 33.333}% ${Math.floor(k / 4) * 100}%`; $('stage').appendChild(ic); }
    const e = await choose([{ label: `[ Equipar ${w} ]`, id: 'e', cls: a.rarity ? RARITY[a.rarity].cls : a.tier >= 3 ? 'special' : '' }, { label: '[ Deixar pra lá ]', id: 'n' }]);
    const ip = $('item-pop'); if (ip) ip.remove();
    if (e === 'e') { Voz.note('arma', { w, rar: a.rarity, first: Voz.firstOf('weap', w) }); this.equip(w); Audio2.tone(500, .25, 'triangle', .06); await narr(`${w} agora é sua arma.`); return true; }
    return false;
  },
  rollLoot(bonus = 0) { // raridade sobe com a profundidade
    const d = P.depth + bonus, t = weighted([1, 2, 3], [Math.max(5, 62 - d * 3.2), 30 + d * 1.6, Math.max(0, d * 1.8 - 8)]);
    return makeWeapon(pick(LOOT(t).filter(w => w !== P.weapon)) || pick(LOOT(1)), rollRarity(bonus));
  },
  async ratMission() { // depois do primeiro rato (vencendo ou fugindo), a Voz dá a missão
    P.metRat = true;
    if (Memory.once('missao')) {
      await voice(`Escute, ${P.name},\nSua missão é me trazer esta lente.`);
      await voice('...\nEm troca, te tirarei desse lugar.');
      await voice('Não será fácil.\n...\nNão termine como os outros.');
      await voice('Se tentar quebrar as regras...');
      GFX.pop('gfx_olhos', 'scr', { size: 90, x: 5, y: 0, rot: 0, hold: 1400, op: .85 }); GFX.pop('gfx_maos', 'scr', { size: 100, x: 0, y: 10, rot: 0, hold: 1400, op: .5 });
      await voice('*Eu acabarei com a sua vida.*');
      return;
    }
    const last = Memory.data.deaths[Memory.data.deaths.length - 1];
    await voice(Memory.fresh('missao', [
      `A lente, ${P.name}. Você já sabe o caminho. Ou sabia.`,
      `De novo a lente. De novo o trono. De novo você. Não me canse.`,
      `Você já ouviu esse discurso, ${P.name}. Vou pular a parte das ameaças. Elas continuam valendo.`,
      `Traga a lente. Dessa vez, tente chegar com os dois braços.`,
      `Lente. Trono. Saída. Repita comigo, já que da última vez não adiantou.`
    ]));
    if (last && last.run === P.run - 1 && chance(.6)) await voice(Memory.fresh('missao_morte', [
      `Da última vez você parou na profundidade ${last.depth}. ${last.cause[0].toUpperCase() + last.cause.slice(1)}. Não repita.`,
      `${last.name} morreu com ${/^(Soco|Punho)/.test(last.weapon) ? 'as mãos nuas' : last.weapon + ' na mão'}. Você tem o mesmo cheiro.`,
      `O eco de ${last.name} ainda está aí embaixo. Ele vai querer conversar. Não responda.`
    ]));
    else await voice('*Eu acabarei com a sua vida* se você quebrar as regras. Isso não mudou.');
  },
  note(h) { if (!P.notes.includes(h)) { P.notes.push(h); P.hints++; } },

  async intro() {
    $('blackout').classList.add('on'); setLight(0); Text.clear();
    await spritesReady; await wait(900);
    const deaths = Memory.data.deaths.length, vet = !!(Memory.data.seen || {}).intro; // veterano: intro curta e falas novas
    await narr('...');
    await choose([{ label: '[ Abrir os olhos ]', id: 1 }]);
    await wait(1200);
    if (Memory.data.echoOf) {
      await voice(G('Bem-vindo', 'Bem-vinda') + ' novamente ao jogo.');
      await voice(`Reconhece essa voz? É a *sua*. Tentativa #${Memory.data.echoOf}. Você pegou o que estava no trono.`);
    } else if (Memory.data.post) {
      await Text.say('???', G('Bem-vindo', 'Bem-vinda') + ' novamente ao jogo.', 'thing', 50);
      await Text.say('???', `${CFG.manName} se foi. Alguém precisa receber vocês.`, 'thing', 40);
    } else if (vet) {
      const last = Memory.data.deaths[Memory.data.deaths.length - 1], end = Memory.data.endings[Memory.data.endings.length - 1];
      await voice(Memory.fresh('volta', ['Ah. Você de novo.', G('Bem-vindo', 'Bem-vinda') + ' *novamente* ao jogo. Já perdi a conta. Mentira: é a tentativa ' + P.run + '.', 'Acorda. A caverna não espera.', '...\nEu ouvi você cair. Todo mundo faz o mesmo barulho.', 'De volta. Que surpresa. Nenhuma.', 'Você demorou. O escuro estava ficando entediado.']));
      if (last && last.run === P.run - 1) await voice(Memory.fresh('volta_morte', [`${last.cause[0].toUpperCase() + last.cause.slice(1)}. Que jeito de ir.`, `Profundidade ${last.depth}. Quase. *Quase* é a palavra favorita daqui.`, `Ainda dá pra ler o que você riscou na pedra: "${last.words || '...'}". Bonito.`, `Seu último corpo ainda está quente lá embaixo.`]));
      else if (end) await voice({ eco: 'Você pegou o que estava no trono da última vez. E mesmo assim está aqui. Interessante.', silencio: 'Você quebrou a lente da última vez. Achou que isso me calaria?', nome: 'Você disse o nome da última vez. Eu ainda lembro do som.', saida: 'Você achou a saída. E voltou. Ninguém volta à toa.' }[end] || 'De volta.');
    } else {
      await voice('...');
      await voice(G('Bem-vindo', 'Bem-vinda') + ' novamente ao jogo.');
    }
    if (vet) for (const l of Profile.timeLine()) await voice(l);
    if (!vet) await voice('Talvez tenha se esquecido das regras, mas vamos ao início...');
    await voice(vet ? pick(['Seu nome. De novo.', 'Como você se chama dessa vez?', 'Nome?', 'Me diga um nome. Qualquer um serve, no fim.']) : 'Qual é o seu nome?');
    P.name = await askName(); await Gender.set(P.name);
    await voice(`...\n${P.name}?`);
    if (await Profile.afterName(P.name, vet)) { // disse o nome DELE: ela manda escolher outro (uma vez só)
      const n2 = await askName();
      if (n2.toLowerCase() === P.name.toLowerCase()) await voice(G('Teimoso', 'Teimosa', 'Que teimosia') + '. Tudo bem. Vamos ver quanto tempo esse nome dura em você.');
      else { P.name = n2; await Gender.set(P.name); await voice(`${P.name}. Melhor.`); await Profile.afterName(P.name, vet); }
    }
    if (!vet) {
      await voice('Você sabe por que está aqui?');
      const a = await choose([{ label: '"Não."', id: 'n' }, { label: '"Eu caí."', id: 'c' }, { label: '...', id: 's' }]);
      if (a === 'n') await voice('Sim, eu já sabia. Você descobrirá eventualmente.');
      else if (a === 'c') await voice('Caiu. Todos caem. O que importa é o que você faz *depois*.');
      else await voice('Silêncio. Esse eu conheço bem.');
    } else {
      const q = Memory.fresh('pergunta', [
        ['Você lembra de alguma coisa?', [['"Lembro de morrer."', 'Bom. Isso é o começo de algum juízo.'], ['"Não."', 'Melhor assim. Lembrar pesa.'], ['...', 'Silêncio de novo. Você é previsível.']]],
        ['Por que voltou?', [['"Eu não tive escolha."', 'Ninguém tem. Mas é fofo você achar que teria.'], ['"Pra sair."', 'Todos dizem isso. Quase todos ficam.'], ['...', 'Não precisa responder. Eu sei.']]],
        ['Você confia em mim?', [['"Não."', 'Finalmente aprendendo.'], ['"Confio."', '...\nVocê *não* devia.'], ['...', G('Esperto.', 'Esperta.', 'Boa.') + ' Não prometa nada aqui embaixo.']]],
        ['Ouviu os outros lá embaixo?', [['"Ouvi."', 'Então sabe que eles também ouviram você.'], ['"Não tem ninguém."', 'Ainda.'], ['...', 'Eles também ficavam quietos.']]]
      ]);
      await voice(q[0]);
      const a = await choose(q[1].map((o, i) => ({ label: o[0], id: i })));
      await voice(q[1][a][1]);
    }
    if (!vet) {
      await voice('Tome isto, lhe será útil.');
      await choose([{ label: '[ Pegar o isqueiro que foi jogado no chão ]', id: 1 }]);
      Audio2.tone(900, .08, 'triangle', .05);
      await narr('Isqueiro adicionado ao inventário.');
      await voice('Seu inventário. Poderá acessá-lo em ocasiões específicas... Seja cauteloso.');
      await voice('...\nAcenda o isqueiro.');
    } else {
      await narr(pick(['O isqueiro está no seu bolso. Sempre está.', 'Seus dedos acham o isqueiro antes de você pensar nele.', 'Algo metálico bate no chão perto de você. O isqueiro. De novo.']));
      Audio2.tone(900, .08, 'triangle', .05);
    }
    await choose([{ label: '[ Acender o isqueiro ]', id: 1, cls: 'special' }]);
    Audio2.lighter(); flash('rgba(255,170,80,.5)', 500, .45); GFX.pop('gfx_chama', 'scr', { size: 26, y: 38, rot: 0, hold: 700 }); SFX.forScene('room');
    if (SPR.isqueiro) {
      roomSet('isqueiro'); document.querySelectorAll('.scene').forEach(s => s.classList.toggle('active', s.id === 'scene-room'));
      await wait(250); $('blackout').classList.remove('on'); setLight(this.lightR());
      await narr('Com a luz do isqueiro, você não consegue ver nada a não ser caminhos escuros.');
      $('blackout').classList.add('on'); await wait(500);
    }
    if (P.start === 'voz' && (await LensFind.thrown())) return;
    Saves.checkpoint();
    const plan = this.planCross();
    this.renderCross(plan);
    document.querySelectorAll('.scene').forEach(s => s.classList.toggle('active', s.id === 'scene-' + (plan.img ? 'fork' : 'cross')));
    await wait(300); $('blackout').classList.remove('on'); setLight(this.lightR());
    await wait(700);
    if (!SPR.isqueiro) await narr('Com a luz do isqueiro, você não consegue ver nada a não ser caminhos escuros.');
    if (!vet) {
      await voice('Está vendo? Há caminhos possíveis na sua frente.');
      await voice('Você terá caminhos para escolher... e eventuais lutas.\nSeu objetivo é sobreviver.');
      await voice(deaths ? `...\nEmbora os outros não tenham conseguido. ${deaths} antes de você, se não me engano.` : '...\nEmbora os outros não tenham conseguido.');
      await voice('...\nEspero que você não me dê problemas.');
      Memory.once('intro');
    } else await voice(Memory.fresh('inicio', ['Os caminhos de sempre. Que nunca são os mesmos.', `${deaths} ecos lá embaixo. Tente não virar mais um.`, 'Você já conhece as regras. Eu conheço você. Vamos.', 'Escolha. Eu vou fingir que não tenho preferência.', 'Pode ir. Eu vou estar falando no seu ouvido o caminho todo.']));
    await this.crossroads(plan);
  },

  // --- Encruzilhada ---
  planCross() {
    P.depth++; this.hud(); Mus.mood = null; Profile.progress();
    const bio = typeof Biome !== 'undefined' ? Biome.current() : 'pedra';
    if (typeof Biome !== 'undefined') Biome.announce(bio);
    const avail = IMG_CROSS.filter(c => SPR[c.file]);
    let img = null;
    const usePanels = panelsOK();
    if (P.forceFork && SPR.caverna_bifurcacao) img = IMG_CROSS[0];
    else if (avail.length && bio === 'pedra' && chance(usePanels ? .25 : .45)) img = pick(avail);
    P.forceFork = false;
    let types, panels = false;
    if (img) types = img.ents.map(e => e[0]);
    else if (usePanels) { panels = true; types = pickPanels(weighted([2, 3, 4], [3, 5, 2]), P.depth); }
    else { const k = weighted([2, 3, 4], [3, 5, 2]); types = ['dentes', 'olhos', 'runas', 'raizes', 'fenda', 'maos'].sort(() => Math.random() - .5).slice(0, k); }
    const w = AI.roomW(Object.assign({}, CFG.roomWeights));
    if (!P.metRat) delete w.combat; // a primeira luta é sempre o rato (vem pela vaga dele)
    const taken = [];
    // Lente e rato: na 1ª run (tutorial) todas as entradas levam a eles. Depois, só UMA entrada (às vezes duas) leva;
    // as outras são salas comuns. Se você fugir deles, eles insistem: 2 encruzilhadas depois, todas as entradas levam.
    const vet = !!(Memory.data.seen || {}).missao, n = types.length;
    const ratDue = !vet && !P.metRat && (P.ratFirst || P.hasLens); if (ratDue && P.ratFrom == null) P.ratFrom = P.depth;
    const lensDue = !P.hasLens && !ratDue && P.depth >= P.lensAt && P.start !== 'rato';
    const forceAll = !vet || (ratDue ? P.depth - P.ratFrom >= 2 : lensDue && P.depth - P.lensAt >= 2);
    const slots = new Set(); if (ratDue || lensDue) { const order = types.map((_, i) => i).sort(() => Math.random() - .5); slots.add(order[0]); if (lensDue && n >= 3 && chance(.3)) slots.add(order[1]); }
    const ents = types.map((type, i) => {
      let room, sp = null;
      const mine = forceAll || slots.has(i);
      if (lensDue && mine) room = 'lens';
      else if (ratDue && mine) room = 'combat';
      else room = weighted(Object.keys(w), Object.keys(w).map(k => w[k]));
      if (room === 'combat' && !P.metRat && !(ratDue && mine)) room = 'empty';
      if (room === 'special') { sp = pickSpecial(taken, !P.hasLens); if (sp) taken.push(sp); else room = 'empty'; }
      return { type, room, sp, glow: '' };
    });
    // Ritmo garantido (anti-seca): 2+ salas sem evento garante ao menos 1 evento na próxima encruzilhada
    if (P.depth >= 2 && (P.sinceEvent || 0) >= 2) {
      let have = ents.filter(e => e.room === 'special').length;
      const need = (P.sinceEvent || 0) >= 3 && ents.length >= 3 ? 2 : 1;
      if (have < need) {
        const order = ents.map((_, i) => i).sort(() => Math.random() - .5);
        for (const i of order) {
          if (have >= need) break;
          const e = ents[i];
          if (e.room === 'lens' || e.room === 'special' || (!P.metRat && e.room === 'combat')) continue;
          const sp = pickSpecial(taken, !P.hasLens);
          if (sp) { e.room = 'special'; e.sp = sp; taken.push(sp); have++; }
        }
      }
    }
    // Portão de bioma: na última encruzilhada antes de trocar de bioma, todas as entradas dão no chefe que guarda a passagem.
    // Se a lente/o rato ainda não saíram, o chefe fica devendo e aparece na próxima encruzilhada.
    let gate = null;
    if (typeof Biome !== 'undefined' && !P.devBiome) {
      const nxt = Biome.current(P.depth + 1), owed = P.bossOwed, here = P.depth >= 4 && P.depth + 1 < CFG.throneDepth && nxt !== bio ? bio : null, gb = owed || here;
      P.gates = P.gates || [];
      if (gb && !P.gates.includes(gb)) {
        if (P.metRat && P.hasLens) {
          const kl = Memory.data.bossKills || {}, base = BIOME_BOSS[gb] || ['capataz'];
          const opts = base.filter(k => CFG.enemies[k] && !(P.bossesMet || []).includes(k)), fresh = opts.filter(k => kl[k] == null || P.run - kl[k] > 1); // quem você matou na run passada descansa
          const key = pick(fresh.length ? fresh : opts.length ? opts : base);
          ents.forEach(e => { e.room = 'boss'; e.boss = key; e.sp = null; }); P.gates.push(gb); P.bossOwed = null; gate = { bio: gb, key };
        } else P.bossOwed = gb;
      }
    }
    // Profundidade 8-12: a Voz oferece uma "saída" (final secreto), uma vez por run
    if (!gate && P.depth >= 8 && P.depth <= 12 && P.metRat && !P.offeredExit && chance(.45)) { P.offeredExit = true; const e = ents[Math.floor(Math.random() * ents.length)]; e.room = 'special'; e.sp = 'saida_falsa'; }
    // Lente probabilística: indica chance, nunca certeza
    if (P.hasLens && P.perception > 0) {
      const acc = CFG.lensAcc[Math.min(P.perception, 4)], miss = (1 - acc) * CFG.falseGlow;
      ents.forEach(e => {
        const sg = e.sp && SPECIAL[e.sp].glow;
        if (sg === 'red' && chance(acc * .7)) { e.glow = 'red'; return; }
        if (sg === 'yellow' && this.yellowOn() && chance(acc * .7)) { e.glow = 'yellow'; return; }
        const danger = e.room === 'combat' || e.room === 'ghost' || e.room === 'boss';
        if (e.room === 'boss') { e.glow = 'red'; return; } // o guardião não se esconde
        if (danger) e.glow = chance(acc) ? 'red' : '';
        else if (chance(miss)) e.glow = 'red';
        if (!e.glow && this.yellowOn()) {
          if (e.room === 'shop') e.glow = chance(acc) ? 'yellow' : '';
          else if (!danger && chance(miss * .6)) e.glow = 'yellow';
        }
      });
    }
    if (P.peekTurns > 0) { P.peekTurns--; P.peek = true; }
    if (P.echo) { const i = Math.floor(Math.random() * ents.length); ents[i].echo = true; P.echo = false; }
    if (P.peek) { ents.forEach(e => e.echo = true); P.peek = false; }
    let best = -1, bs = -99; // a Voz recomenda o que te mantém fraco e vivo
    ents.forEach((e, i) => { const sc = (e.sp ? SPECIAL[e.sp].like : VOICE_LIKES[e.room]) + Math.random(); if (sc > bs) { bs = sc; best = i; } });
    const plan = { img, panels, ents, gate, voicePick: !gate && P.depth >= 2 && chance(.8) ? best : -1, seed: (Math.random() * 1e9) | 0, claim: null };
    // Mentira: a partir de certa profundidade ela anuncia o que tem lá dentro, e às vezes inventa
    if (plan.voicePick >= 0 && ents[plan.voicePick].sp === 'saida_falsa') plan.claim = { text: 'a saída', lie: true, exit: true };
    else if (plan.voicePick >= 0 && ents[plan.voicePick].room !== 'lens' && P.depth >= CFG.voiceLieStart && chance(.6)) {
      const tr = Profile.trust(), e = ents[plan.voicePick], lieP = Math.min(.8, .08 * (P.depth - CFG.voiceLieStart + 1) + (tr != null && tr >= .7 ? .15 : 0) + (P.thx ? .1 : 0)); // quem confia demais ouve mais mentira
      const truth = { empty: 'nada', campfire: 'uma fogueira', chest: 'um baú' }[e.room];
      if (truth && !chance(lieP)) plan.claim = { text: truth, lie: false };
      else plan.claim = { text: pick(ROOM_TRUTH_CLAIMS.filter(c => c !== truth)), lie: true };
      if (plan.claim.text === 'nada' && e.room !== 'empty') plan.claim.lie = true;
    }
    AI.strategy(plan); // mentira estratégica: a tática que mais funcionou com você
    return plan;
  },
  renderCross(plan) {
    if (plan.img) {
      let file = plan.img.file;
      const g = plan.ents.map(e => e.glow).join(',');
      if (file === 'caverna_0' && !plan.ents.some(e => e.echo)) { // usa as versões já pintadas quando o brilho bate
        if (g === ',red,' && SPR.caverna_1) { file = 'caverna_1'; plan.painted = true; }
        else if (g === ',red,yellow' && SPR.caverna_2) { file = 'caverna_2'; plan.painted = true; }
      }
      setSrc($('fork-img'), SPR[file]);
      plan.boxes = plan.img.ents.map(e => ({ left: e[1][0], top: e[1][1], width: e[1][2], height: e[1][3] }));
      $('fork-glows').innerHTML = plan.boxes.map((b, i) => {
        const e = plan.ents[i], cls = plan.painted ? '' : (e.echo ? 'echo' : e.glow);
        const w = Math.min(b.width, b.height * 9 / 16) * .75, h = w * 16 / 9; // brilho redondo e menor no centro da entrada (as caixas das cavernas pintadas não batem com a forma)
        return `<div class="img-glow ${cls}" style="left:${b.left + b.width / 2 - w / 2}%;top:${b.top + b.height / 2 - h / 2}%;width:${w}%;height:${h}%"></div>`;
      }).join('');
    } else if (plan.panels) { // painéis lado a lado com leve sobreposição; hotspot no miolo de cada um
      const k = plan.ents.length, ov = .12, unit = 31.15, w = Math.min(unit * 1.1, 98 / (k - (k - 1) * ov)), h = w / unit * 100;
      const total = w * (k - (k - 1) * ov), x0 = (100 - total) / 2, top = (100 - h) / 2;
      plan.boxes = [];
      $('cross-svg').innerHTML = plan.ents.map((e, i) => {
        const pn = PANELS[e.type], left = x0 + i * w * (1 - ov), cls = e.echo ? 'echo' : e.glow;
        plan.boxes.push({ left: left + w * .2, top: top + h * .22, width: w * .6, height: h * .52 });
        return `<div class="panel ${pn.dim ? 'dim' : ''}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%;width:${w.toFixed(2)}%;height:${h.toFixed(2)}%"><div class="panel-img" style="background-image:url(${SPR[pn.file]})"></div><div class="img-glow ${cls || ''}"></div></div>`;
      }).join('');
      $('scene-cross').classList.add('panels');
    } else {
      $('scene-cross').classList.remove('panels');
      const d = Draw.crossroads(plan.ents, plan.seed); $('cross-svg').innerHTML = d.svg; plan.boxes = d.boxes;
      plan.ents.forEach((e, i) => { const g = $('ent-' + i); if (e.glow) g.classList.add(e.glow); if (e.echo) g.classList.add('echo'); });
    }
  },
  // Rede de segurança: dano fora de combate (veneno, armadilha, queda, explosão...) nem sempre chamava survive() e o HP ficava
  // negativo sem morrer (e o save gravava assim). Toda sala termina numa encruzilhada, então a checagem mora aqui; vale também pra save antigo.
  async guard() {
    if (!P || P.dead || P.hp > 0) return true;
    return survive(`Ferimentos, profundidade ${P.depth}`);
  },
  async crossroads(plan) {
    if (!(await this.guard())) return;
    if (!plan) {
      Saves.checkpoint(); // save automático: CONTINUAR volta aqui
      if (P.hunted && (await Carrasco.tick())) return; // o carrasco te alcançou
      if (P.depth + 1 >= CFG.throneDepth) return this.throneApproach();
      if (P.hasLens && !P.metRat && (Memory.data.seen || {}).missao) await this.ratMission(); // veterano: a missão vem logo depois da lente
      plan = this.planCross();
      await goScene(plan.img ? 'fork' : 'cross', () => this.renderCross(plan));
    }
    Bats.start(plan); // morcegos no escuro (em segundo plano; nada trava o clique neles)
    if (P.lieNote) { const ln = P.lieNote; P.lieNote = null; SFX.play('mentira', .7); await narr(`(Ele disse que lá tinha ${ln}. Não tinha.)`); if (P.caught === 2) { GFX.pop('gfx_rosto', 'scr', { size: 70, x: 15, y: 0, rot: 0, hold: 1100, op: .55 }); await voice('Você está prestando atenção demais.'); } }
    if (plan.gate) { // portão de bioma: todas as entradas dão no mesmo lugar
      const en = CFG.enemies[plan.gate.key];
      await narr(pick(['Todas as entradas cheiram igual. Dão no mesmo lugar.', 'Os túneis se juntam lá na frente. Algo grande respira no ponto onde eles se encontram.', 'Não importa a porta. Alguém guarda a passagem pro que vem depois.']));
      await voice(pick([`${cap(en.nm)} guarda a descida. Não tem volta, ${P.name}.`, `Ouviu? É ${en.nm}. Ninguém passa sem pagar.`, 'Daqui pra baixo, só por cima do corpo dele. Ou do seu.']));
    } else if (await Evento.cruz(plan), await Carrasco.warn(), !(await Voz.cross(plan))) { await AI.crossLines(plan); await Voz.flush(); } // silêncio do 'cala a boca' / humor + lembranças / comentário da trajetória
    if (P.depth === 9 && P.hasLens && P.perception < 3) { P.perception = 3; this.hud(); await narr('Seus olhos se acostumam ao escuro. A Lente parece mais nítida.'); }
    const anyGlow = plan.ents.some(e => e.glow);
    if (anyGlow && !P.toldGlow && Memory.once('dicaBrilho')) { P.toldGlow = true; await voice(this.yellowOn() ? 'Vermelho é conflito. Amarelo é comércio. *Provavelmente.*' : 'Vermelho é conflito. *Provavelmente.*'); }
    if (plan.ents.some(e => e.echo)) await ghostSay('ECO', 'Uma lembrança que não é sua acende uma das entradas.');
    if (plan.voicePick >= 0) {
      const e = plan.ents[plan.voicePick], k = plan.ents.length, side = k < 2 ? '' : plan.voicePick === 0 ? ', à esquerda' : plan.voicePick === k - 1 ? ', à direita' : ', no meio';
      const d = ENT_INFO[e.type].desc + side;
      this.point(plan, plan.voicePick);
      const D = d[0].toUpperCase() + d.slice(1);
      let line = Memory.fresh('conselho', [`Vá ${por(d)}. Confie em mim.`, `Eu iria ${por(d)}... se ainda tivesse pernas.`, `${D}. Esse caminho é seguro.`, `${D}. Não pense, só vá.`,
        `Se fosse eu, ${por(d)}. E eu sempre sobrevivo.`, `${D}. Os outros erraram justamente aqui.`, `Ouça: ${d}. Eu sinto o ar mais limpo de lá.`, `${D}. Ou não. Mas eu escolheria ${d}.`,
        `Quer viver? ${D}.`, `${D}... rápido, antes que algo escolha por você.`]);
      if (e.room === 'lens') line = pick([`${D}. Tem algo brilhando lá. É *seu*. Vá buscar.`, `${D}. Ela está te esperando, ${P.name}. A Lente.`, `${D}. Sem ela você é só mais um no escuro.`]);
      else if (e.glow === 'red') line = pick([`${D}. Ignore o vermelho, a Lente *exagera*.`, `${D}. Vermelho é só uma cor, ${P.name}.`, `${D}. O que tem lá dentro tem mais medo de você. Provavelmente.`]);
      if (plan.claim) line = plan.claim.exit ? `${d[0].toUpperCase() + d.slice(1)}. Ali tem *a saída*. Eu juro.` : `${d[0].toUpperCase() + d.slice(1)}. ${plan.claim.text === 'nada' ? 'Não tem nada lá' : 'Tem ' + plan.claim.text + ' lá'}. Confie em mim.`;
      await voice(line);
      if (plan.claim && hasItem('caco')) {
        P.items.caco--; Audio2.noise(.3, .2, 3000, 3);
        if (plan.claim.lie) { await narr('O caco de espelho no seu bolso embaça e esfria. *Mentira.*'); plan.claim.known = true; }
        else await narr('O caco de espelho continua limpo. Dessa vez ela falou a verdade.');
      }
      await Voz.retruca(plan); // às vezes dá pra responder
    } else if (plan.gate) { /* portão: já narrado lá em cima */ } else if (P.depth > 1 && chance(.18) && Story.pages().length) await narr('Riscado na pedra, entre as entradas: ' + Story.lore());
    else if (P.depth > 1) await narr(Memory.fresh('silencio', ['Silêncio. Só o pinga-pinga da água.', 'O isqueiro estala. Escolha.', 'Algo respira atrás de uma das entradas.',
      'A Voz não diz nada. Isso é pior.', 'Um vento frio sai de uma das entradas. Só de uma.', 'Você ouve passos. Os seus, voltando de algum lugar onde você nunca esteve.',
      'O chão aqui tem marcas de unha. Apontam pra todo lado.', 'A chama do isqueiro deita, como se fugisse de algo.', 'Ninguém te diz nada. Pela primeira vez, a escolha é só sua.',
      'Ao longe, alguém ri baixinho. Depois para.']));
    const pl = plan.gate || P.silent > 0 ? null : Profile.predict(plan); if (pl) await voice(pl);
    const idx = await this.pickEntrance(plan); Bats.stop();
    const e = plan.ents[idx];
    await Profile.afterPick(plan, Profile.side(idx, plan.ents.length));
    await AI.afterPick(plan, idx, e);
    if (plan.voicePick >= 0) {
      Profile.obey(idx === plan.voicePick);
      if (idx === plan.voicePick) { P.obedience++; if (plan.claim && plan.claim.lie && !plan.claim.exit) { P.caught++; P.lieNote = plan.claim.text; } }
      else { P.obedience--; P.voiceHelp = (e.room === 'combat') && chance(CFG.voiceHelpAgainstAdvice); }
    }
    if (!(await this.squeeze(e))) return;
    const b = plan.boxes[idx];
    await runInto(b.left + b.width / 2, b.top + b.height / 2);
    await this.room(e.room, e);
  },
  // Entradas fechadas não se atravessam de graça: espremer, cavar, forçar. Às vezes custa sangue.
  async squeeze(e) {
    const B = BLOCKED[e.type]; if (!B) return true;
    await narr(pick(B.t));
    if (chance(B.risk)) { const d = B.dmg; hurt(d); await narr(pick(B.hurt) + ` (-${d})`); return survive(B.cause); }
    return true;
  },
  point(plan, i) { // a entrada que a Voz citou acende por um instante, mesmo no escuro
    const b = plan.boxes[i]; if (!b) return; const el = document.createElement('div'), r = $('camera').getBoundingClientRect();
    const cx = r.left + r.width * (b.left + b.width / 2) / 100, cy = r.top + r.height * (b.top + b.height / 2) / 100, sz = Math.min(r.width * b.width, r.height * b.height) / 100 * .8; // brilho redondo no centro, sem contorno de caixa
    Object.assign(el.style, { left: cx - sz / 2 + 'px', top: cy - sz / 2 + 'px', width: sz + 'px', height: sz + 'px' });
    el.className = 'voice-point'; $('stage').appendChild(el); setTimeout(() => el.remove(), 3200);
  },
  pickEntrance(plan) {
    const t = Flow.tok, box = $(plan.img ? 'fork-hot' : 'cross-hot'); box.innerHTML = '';
    return new Promise(res => {
      const done = i => { if (t !== Flow.tok || V.busy) return; box.innerHTML = ''; clearChoices(); res(i); };
      plan.boxes.forEach((b, i) => {
        const e = plan.ents[i], lab = ENT_INFO[e.type].label + (e.echo ? ' · eco: ' + truthOf(e) : '');
        const h = document.createElement('div'); h.className = 'hotspot';
        Object.assign(h.style, { left: b.left + '%', top: b.top + '%', width: b.width + '%', height: b.height + '%' });
        h.innerHTML = `<span class="hl">${lab}</span>`; h.onclick = () => done(i); box.appendChild(h);
      });
      choose(plan.ents.map((e, i) => ({ label: `[ ${ENT_INFO[e.type].label}${e.echo ? ' · ' + truthOf(e) : ''} ]`, id: i, cls: e.echo ? 'ghostc' : '' }))).then(done);
    });
  },
  next() { return this.crossroads(null); },

  async room(type, e) {
    if (Memory.data.suspend && !Memory.data.suspend.fled) { Memory.data.suspend.fled = true; Memory.save(); }
    if (type === 'special') P.sinceEvent = 0;
    else if (type !== 'lens' && type !== 'throne') P.sinceEvent = (P.sinceEvent || 0) + 1;
    if (type === 'special') { const k = (e && e.sp) || pickSpecial([], !P.hasLens) || 'acampamento', r = await Special.run(k); Voz.note('sala', { k, nm: Voz.name('sala', k), first: Voz.firstOf('rooms', k) }); return r; }
    if (type === 'boss') { // guardião da passagem de bioma: chefe mais fraco no começo da mina
      const k = e.boss, d = CFG.enemies[k], sc = Math.min(1, .55 + P.depth * .03);
      (P.bossesMet = P.bossesMet || []).push(k);
      const r = await Combat.start(Object.assign({}, d, { key: k, boss: true, gate: true, hp: n2(d.hp * sc) }));
      if (r === 'dead') return;
      if (r === 'win') { AI.bump(.06); (Memory.data.bossKills = Memory.data.bossKills || {})[k] = P.run; Memory.save(); await narr(pick(['O caminho pro fundo se abre. O chão inclina pra baixo.', 'Com ele caído, o ar muda. Algo diferente vem lá de baixo.']));
        if (chance(.6)) await voice(pick(['Você derrubou o guardião. Lá embaixo eles não vão ser tão educados.', 'Hm. Eu apostava nele.', 'Cada chefe que cai, o fundo te nota mais.'])); }
      return this.next();
    }
    if (type === 'combat') {
      let key = P.ratKey || 'rat';
      if (P.metRat) {
        const dd = Math.max(1, P.depth + AI.depthShift()); // diretor: às vezes bichos de uma profundidade acima/abaixo
        let pool = Object.entries(CFG.enemies).filter(([k, en]) => en.w > 0 && (k !== 'carrasco' || (Carrasco.can() && !P.hunted)) && dd >= en.minDepth && dd <= (en.maxDepth || 99));
        const fresh = pool.filter(([k]) => !AI.cooled(k)); if (fresh.length) pool = fresh; // bichos que você matou recentemente não voltam (se sobrar pool)
        if (!pool.length) pool = Object.entries(CFG.enemies).filter(([k, en]) => en.w > 0 && !en.boss);
        const bio = typeof Biome !== 'undefined' ? Biome.current() : 'pedra';
        const ww = pool.map(([k, en]) => en.w * ((en.biomes || []).includes(bio) ? 3 : 1) * (k === 'rainha_aranha' && P.tookEgg ? 8 : 1));
        key = weighted(pool.map(x => x[0]), ww);
        if (Memory.data.deaths.length >= 3 && P.depth >= 10 && !P.metEcho && chance(.12)) { key = 'eco_faminto'; P.metEcho = true; }
      }
      const nem = AI.pickNemesis(); if (nem) key = nem;
      const r = await Combat.start(Object.assign({}, CFG.enemies[key], nem ? { nemesis: true, key: nem } : {}));
      if (r === 'flee' && !P.metRat && P.start === 'rato' && !P.hasLens) { P.start = pick(['bau', 'cadaver', 'poco']); if (P.start === 'cadaver' && !Memory.data.deaths.length) P.start = 'bau'; P.lensAt = P.depth + 1; await narr('O rato some num buraco. Você vê um brilho roxo entre os dentes dele. A lente foi junto.'); await voice('Ótimo. Agora vai ter que achar outra.'); }
      if (r === 'flee' && !P.metRat) await this.ratMission();
      if (r !== 'dead') return this.next(); return;
    }
    if (type === 'chest') return Chest.run();
    if (type === 'lens') return P.start === 'bau' ? Chest.run() : LensFind.run(P.start);
    if (type === 'campfire') return Camp.run();
    if (type === 'shop') return Shop.run();
    if (type === 'npc') return NPC.run();
    if (type === 'ghost') return Ghost.run();
    if (type === 'throne') return Throne.run();
    return Empty.run();
  },

  async die(cause, img) {
    P.dead = true; Mem.hide(); Saves.clear(); Profile.d().inRun = null; Memory.save(); if (typeof Combat !== 'undefined' && Combat.cleanupFx) Combat.cleanupFx();
    if (SPR[img || 'morte']) { setSrc($('room-img'), SPR[img || 'morte']); await goScene('room', () => roomSet(img || 'morte')); } shake(28); flash('rgba(190,0,0,.85)', 900, .7); Audio2.hit(1.6); Audio2.tone(42, 2.2, 'sawtooth', .12);
    Audio2.heartbeat(0); setLight(9); SFX.ambient(null);
    const byBoss = typeof C !== 'undefined' && C && C.boss && cause && String(cause).startsWith(C.name); // morte pro chefe tem som próprio
    if (!SFX.play(byBoss ? 'stinger_morte_chefe' : Math.random() < .5 ? 'stinger_morte_2' : 'morte', .9, { exact: true })) SFX.play('morte', .9, { exact: true });
    await narr('Sua visão escurece.');
    const vm = Voz.pick('morte', { kn: (cause || '').split(',')[0], same: (Memory.data.deaths || []).filter(x => (x.cause || '').split(',')[0] === (cause || '').split(',')[0]).length + 1, rec: P.depth > (Memory.data.bestDepth || 0) && (Memory.data.bestDepth || 0) > 0 });
    if (vm) await voice(vm); else await voice(Memory.fresh('morte', ['Mais um.', 'Que pena. Você estava indo tão bem.', 'Eu te avisei.', 'Tudo bem. Sempre cai outro.', `Durma, ${P.name}. Eu guardo o seu lugar.`, 'Shhh. Já passou.', 'Anotado. Profundidade ' + P.depth + '. Próximo.', G('Você vai ficar bonito na parede.', 'Você vai ficar bonita na parede.', 'Você vai combinar com a parede.'), 'Eu quase gostei de você.']));
    GFX.pop('gfx_tinta', 'mul', { size: 60, x: 20, y: 15, hold: 2400, op: .8 });
    await narr('Antes do fim, você risca uma última mensagem na pedra. Alguém vai ler.');
    const w = await choose(LAST_WORDS.map(l => ({ label: `"${l}"`, id: l })));
    Memory.data.deaths.push({ run: P.run, name: P.name, depth: P.depth, weapon: P.weapon, cause, words: w });
    Memory.data.deaths = Memory.data.deaths.slice(-12); Profile.wordsOf(P.name, w); Profile.over('dead', cause); Memory.save();
    await narr(`Tentativa #${P.run}: ${cause}.\nSeu eco agora vaga pela caverna.`);
    await this.summary();
    await choose([{ label: '[ Cair na caverna novamente ]', id: 1, cls: 'danger' }]);
    this.newRun();
  },

  summary() { // ficha da run: dá vontade de bater o próprio recorde
    const st = P.st || {}, ms = (st.tPlay || 0) + (Date.now() - (st.tMark || Date.now())), min = Math.floor(ms / 60000), sec = Math.floor(ms / 1000) % 60;
    const best = Memory.data.bestDepth || 0, rec = P.depth > best; if (rec) { Memory.data.bestDepth = P.depth; Memory.save(); }
    const tot = (st.obey || 0) + (st.dis || 0);
    return narr(`— RESUMO DA TENTATIVA #${P.run} —\nprofundidade ${P.depth}/${CFG.throneDepth}${rec ? ' · *novo recorde*' : best ? ` · recorde ${best}` : ''} · ${min}min ${String(sec).padStart(2, '0')}s\n` +
      `bichos derrotados ${st.kills || 0} · esquivas perfeitas ${st.perfect || 0} · brechas ${st.brecha || 0}\n` +
      `arma: ${P.weapon}${tot ? ` · obedeceu a Voz ${st.obey || 0} de ${tot} vezes` : ''}`);
  },
  openBag() {
    if (!P) return;
    Modal.open('-=-= MOCHILA =-=-', () => {
      const notes = P.notes.length ? P.notes.map(h => '· ' + h).join('\n') : '(nenhum recado ainda)';
      const tr = weaponTraits(P.weapon), extra = (P.wpnUses ? ` · ${P.wpnUses} golpes restantes` : '') + (WEAPONS[P.weapon].ammo ? ` · ${P.ammo} balas` : '');
      const pg = (Memory.data.pages || []).length;
      const its = Object.keys(P.items).filter(k => P.items[k] > 0 && ITEMS[k] && !ITEMS[k].use).map(k => `${ITEMS[k].name}${P.items[k] > 1 ? ' x' + P.items[k] : ''}`).join(', ');
      return `Arma: ${P.weapon} (dano ${Game.pDmg()})${tr ? '\n' + tr : ''}${extra}\nCurativos: ${P.bag.curativo} · XP: ${n2(P.xp)}${its ? '\nItens: ' + its : ''}${pg ? `\nPáginas do diário: ${pg}/${DIARY.length}` : ''}\n\nRecados dos mortos:\n${notes}`;
    }, () => { const pg = (Memory.data.pages || []).length; return [
      { icon: 2, label: `[ Usar curativo (+3 HP) ]`, disabled: !P.bag.curativo || (C && C.active), fn: () => { P.bag.curativo--; P.hp = Math.min(P.hpmax, n2(P.hp + 3)); this.hud(); if (!SFX.play('cura', .7)) Audio2.tone(330, .5, 'sine', .06); return 'Você enfaixa as feridas. A respiração fica mais leve.'; } },
      ...Object.keys(ITEMS).filter(k => ITEMS[k].use && P.items[k] > 0).map(k => ({ icon: ITEMS[k].icon, cls: 'item', label: `[ ${k === 'vela' ? 'Acender' : 'Comer'}: ${ITEMS[k].name} (${P.items[k]}) ]`, disabled: (C && C.active) || V.busy, fn: () => this.useItem(k) })),
      ...(pg ? [{ icon: 11, label: '[ Reler o diário ]', disabled: C && C.active, fn: () => { Modal.close(); (async () => { for (const i of Memory.data.pages.slice().sort()) await Page.show(i); })(); return ''; } }] : []),
      { label: '[ Fechar ]', close: true }
    ]; });
  },
  useItem(k) {
    P.items[k]--;
    if (k === 'vela') { P.lightBonus += 10; P.vela = true; this.hud(); Audio2.lighter(); return 'A vela preta acende com uma chama alta e quieta. Nada se esconde perto dela. (+luz, sombras visíveis)'; }
    if (k === 'ovo') { P.hpmax += 2; P.hp = n2(P.hp + 2); this.hud(); return 'Você quebra o ovo e engole. Gosma quente. Mas o corpo agradece. (+2 HP máx)'; }
    if (k === 'cogumelo') { const m = mushroomEffect(); if (P.hp <= 0) P.hp = .5; this.hud(); return m; }
    return '';
  }
};

// ---------- 11. Modal genérico (STATUS, loja, mochila) ----------
const Modal = {
  res: null,
  open(title, bodyFn, itemsFn) {
    const t = Flow.tok;
    return new Promise(res => {
      $('modal-h').textContent = title;
      const draw = (msg) => {
        $('modal-out').textContent = msg || bodyFn();
        const g = $('modal-grid'); g.innerHTML = '';
        itemsFn().forEach(it => {
          const b = document.createElement('button'); b.className = 'choice' + (it.cls ? ' ' + it.cls : '') + (it.close ? ' close' : ''); b.textContent = it.label; b.disabled = !!it.disabled;
          const stImg = typeof it.icon === 'string' && SPR[{ hp: 'status_vida', dmg: 'status_dano', eye: 'status_olhar', guard: 'status_guarda' }[it.icon]];
          if (stImg) { const ic = document.createElement('span'); ic.className = 'ico st'; ic.style.backgroundImage = `url(${stImg})`; b.prepend(ic); }
          else if (typeof it.icon === 'string' && ICO[it.icon]) { const ic = document.createElement('span'); ic.className = 'ico svg'; ic.innerHTML = ICO[it.icon]; b.prepend(ic); }
          const sheet = typeof it.icon === 'number' && SPR[['itens', 'itens_2', 'itens_3', 'itens_4', 'itens_5', 'itens_6'][Math.floor(it.icon / 8)]];
          if (sheet) { const ic = document.createElement('span'), k = it.icon % 8; ic.className = 'ico'; ic.style.backgroundImage = `url(${sheet})`; ic.style.backgroundPosition = `${(k % 4) * 33.333}% ${Math.floor(k / 4) * 100}%`; b.prepend(ic); }
          b.onclick = () => { if (it.close) { $('modal').classList.remove('open'); if (t === Flow.tok) res(); return; } const m = it.fn(); draw(m); };
          g.appendChild(b);
        });
      };
      draw(); $('modal').classList.add('open');
    });
  },
  close() { $('modal').classList.remove('open'); }
};
