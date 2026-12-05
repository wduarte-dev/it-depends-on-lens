// ---------- 19. Trono de ossos ----------
Game.throneApproach = async function () {
  P.depth = CFG.throneDepth; this.hud();
  if (!P.guardianDown) { // chefe obrigatório: os Doze fundidos guardam a última passagem
    await goScene('room', () => roomSet('sala_porta_selada'));
    await narr('O túnel se alarga. O cheiro de osso velho fica mais forte. Alguma coisa range na frente da última passagem.');
    if (!P.lastFire) { // a última fogueira: quem acendeu?
      P.lastFire = true;
      await narr('No chão, um círculo de pedras com brasas ainda vivas. Alguém sabia que você ia precisar.');
      const c = await choose([{ label: '[ Aquecer as mãos (+30% HP) ]', id: 'a' }, { label: '[ Seguir ]', id: 's' }]);
      if (c === 'a') { const h = n2(P.hpmax * .3); P.hp = Math.min(P.hpmax, n2(P.hp + h)); this.hud(); flash('rgba(255,175,75,.3)', 450); await narr(`O calor volta pros dedos. (+${h} HP)`); }
    }
    const key = P.finalBoss = P.finalBoss || Game.pickFinalBoss(); // fixa na run (save no meio não sorteia outro)
    const fd = CFG.enemies[key], r = await Combat.start(Object.assign({}, fd, { key, boss: true, hp: n2(Math.max(fd.hp, 10) * 1.1) }));
    if (r === 'dead') return;
    P.guardianDown = true; if (key === 'eco_faminto') P.metEcho = true;
    const kl = Memory.data.bossKills = Memory.data.bossKills || {}; kl[key] = P.run; Memory.save();
    Saves.checkpoint(); // chefe final não se luta duas vezes
    await voice({ guardiao: '...Eles nunca souberam perder.', eco_faminto: 'Você matou os seus próprios ecos. Que *eficiente*.', capataz: 'O último dos Doze. Ele esperou cem anos pra perder pra você.' }[key] || '...');
  }
  const useP = !!SPR.entrada_costelas;
  const plan = { img: null, panels: useP, ents: [{ type: useP ? 'costelas' : 'runas', room: 'throne', glow: 'red' }], voicePick: -1, seed: 1234 };
  await goScene('cross', () => this.renderCross(plan));
  await voice('Só há um caminho agora. Sempre houve.');
  const idx = await this.pickEntrance(plan); const b = plan.boxes[idx];
  await runInto(b.left + b.width / 2, b.top + b.height / 2);
  return Throne.run();
};
// quem guarda a última passagem varia: o guardião (os Doze fundidos), o Eco Faminto (se você já morreu o bastante) ou Bento Ferraz, o último dos Doze.
// Evita repetir quem você matou na run anterior.
Game.pickFinalBoss = function () {
  const deaths = (Memory.data.deaths || []).length, kl = Memory.data.bossKills || {};
  const pool = ['guardiao', deaths >= 2 && !P.metEcho && 'eco_faminto', !(P.bossesMet || []).includes('capataz') && 'capataz'].filter(k => k && CFG.enemies[k]);
  const fresh = pool.filter(k => kl[k] == null || P.run - kl[k] > 1);
  return pick(fresh.length ? fresh : pool);
};
const Throne = {
  async run() {
    P.atThrone = true; P.depth = CFG.throneDepth; Saves.checkpoint();
    await goScene('room', () => roomSet('trono', () => Draw.room(99), () => Draw.throneFig(false)));
    Audio2.tone(65, 3, 'sawtooth', .06, true);
    await narr('Um trono feito de ossos. Centenas.\nSobre o assento, algo pequeno pulsa.');
    await voice('Chegamos.');
    await voice('Deixe a lente no trono... e pegue o que está nele. É assim que a saída se abre.');
    if (P.hasLens) { // antes de ver: dá pra simplesmente obedecer (final direto) ou olhar pela Lente (gancho pra mecânicas futuras, tipo a Lente rachar)
      const lk = await choose([{ label: '[ Ver através da lente ]', id: 'v', cls: 'special' }, { label: '[ Obedecer ]', id: 'o' }]);
      if (lk === 'o') { Saves.clear(); P.obedience++; await narr('Você não olha. Só obedece.'); return this.take(); }
      P.lookedThrone = true;
      if (P.hints >= 2 || P.caught >= 1) {
        if (showImg('trono_homem')) await narr('Com a Lente, você vê o que estava sentado ali o tempo todo.\nUm homem. O que sobrou dele. A boca ainda aberta, como se falasse.');
        await ghostSay('ECOS', 'Não pegue. Foi assim que *ele* ficou preso.');
      } else await narr('Pela Lente, o trono continua sendo só um trono. A coisa pequena pulsa mais forte quando você olha.');
    }
    const canBreak = P.hasLens && (P.hints >= 2 || P.obedience <= -2 || P.caught >= 2);
    const opts = [{ label: '[ Colocar a lente e pegar o objeto ]', id: 't', cls: 'special' }, { label: '[ Recusar ]', id: 'r', cls: 'danger' }];
    if (canBreak) opts.push({ label: '[ Quebrar a lente ]', id: 'b', cls: 'ghostc' });
    if (P.knowsName) opts.push({ label: `[ Chamar: "${CFG.manName}" ]`, id: 'n', cls: 'ghostc' });
    let c = await choose(opts);
    if (c === 'n' && (Memory.data.pages || []).length < Story.NEED) { // sabe o nome, mas não sabe quem ele era: não basta
      await narr(`Você diz: "${CFG.manName}."`);
      await voice('...');
      await voice('Quem te disse esse nome? Eu não conheço nenhum Elias. *Nenhum.*');
      await narr(`Ele não lembra. Um nome sozinho não basta: falta a história dele. (páginas do diário: ${(Memory.data.pages || []).length}/${DIARY.length})`);
      Game.note('Só o nome não basta. Ele precisa lembrar da própria história.');
      c = await choose(opts.filter(o => o.id !== 'n'));
    }
    Saves.clear(); // decisão tomada: sair agora não desfaz a escolha
    if (c === 't') return this.take();
    if (c === 'b') return this.breakLens();
    if (c === 'n') return this.sayName();
    await voice('Depois de tudo isso?');
    await voice('*Eu te avisei.*');
    shake(28); flash('rgba(200,10,10,.85)', 800);
    await narr('Os ossos do trono se mexem. Uma lança de costela atravessa seu peito.');
    return Game.die('Recusou o trono', 'lanca');
  },
  async take() {
    Mus.mood = 'final_eco';
    const fe = P.g === 'm' ? 'final_eco' : SPR['final_eco_' + P.g] ? 'final_eco_' + P.g : SPR.final_eco_n ? 'final_eco_n' : 'trono'; // a imagem é VOCÊ no trono
    if (!showImg(fe)) $('room-fig').innerHTML = Draw.throneFig(true); flash('rgba(170,90,255,.6)', 700, .6); Audio2.tone(440, 2, 'sine', .08, true);
    await narr('Seus dedos fecham em volta do objeto. Está quente. Pulsando.');
    await voice('Obrigado.');
    await wait(600); setLight(14);
    await voice('Finalmente... eu posso ir.');
    await narr('A voz se afasta, subindo. Você tenta gritar. O que sai é um *eco*.');
    P.voiceName = 'VOCÊ';
    await voice('Bem-vindo novamente ao jogo.');
    Memory.data.endings.push('eco'); Memory.data.echoOf = P.run; Memory.save();
    return this.end('FINAL: O ECO', 'A maldição passou pra você. Agora é a sua voz que ecoa pela caverna.\nAlguém vai cair. Sempre cai.');
  },
  async breakLens() {
    Mus.mood = 'final_silencio';
    showImg('final_silencio');
    GFX.pop('gfx_rachadura', 'mul', { size: 100, x: 0, y: -10, rot: 0, hold: 2500, op: .85 });
    await narr('Você arranca a lente do olho e esmaga contra os ossos.');
    shake(34); Audio2.hit(2); Audio2.noise(1.5, .4, 2000, .5);
    await voice('*NÃO NÃO NÃO NÃO*');
    setLight(3); await wait(1200);
    await narr('Pela primeira vez desde que você caiu: silêncio. Nenhum eco.');
    setLight(30); await narr('...e lá em cima, bem longe, um fio de luz.');
    Memory.data.endings.push('silencio'); Memory.data.echoOf = null; Memory.save();
    return this.end('FINAL: SILÊNCIO', `Você ouviu os mortos (${P.hints} recados) e quebrou o ciclo.\nPor enquanto.`);
  },
  async sayName() {
    Mus.mood = 'final_nome';
    await narr(`Você diz, baixinho: "${CFG.manName}."`);
    Audio2.tone(70, 3, 'sine', .1, true);
    await voice('...');
    await voice('Faz tanto tempo que ninguém... me chama assim.');
    await narr('Você conta pra ele. O desabamento. A lente de Brandt. A coroa. Os Doze. Tudo que estava nas três páginas.');
    await Cut.play('elias_voz', ['A voz para de ecoar.', 'Pela primeira vez em mais de cem anos, ela volta pra dentro de um corpo.', `"Elias Vidal. Lanterneiro. Vinte e três anos."`]);
    showImg('final_nome'); flash('rgba(255,240,200,.5)', 1200, .5);
    await voice(`Eu era ${CFG.manName}. Eu tinha medo do escuro. Por isso eu carregava a luz.`);
    await voice('Eu achei esse... *objeto*. E esqueci quem eu era.');
    await narr('O homem no trono começa a se desfazer em pó. O objeto racha ao meio.');
    await voice(`Obrigado, ${P.name}. Não pegue nada. Suba.`);
    setLight(55);
    Memory.data.endings.push('nome'); Memory.data.echoOf = null; Memory.save();
    return this.end('FINAL: O NOME', `Você lembrou a ele quem ele era.\nA maldição não passou pra ninguém. Pela primeira vez.`, true);
  },
  async end(title, text, post) {
    Profile.over((Memory.data.endings || []).slice(-1)[0] || 'fim');
    Audio2.heartbeat(0);
    await narr(`${title}\n\n${text}`);
    await narr(`Finais encontrados: ${[...new Set(Memory.data.endings)].length}/4 · Tentativas: ${Memory.data.runs}`);
    if (post) { await choose([{ label: '[ ... ]', id: 1 }]); await Story.postCredits(); }
    await choose([{ label: '[ Cair de novo ]', id: 1, cls: 'danger' }]);
    Game.newRun();
  }
};
