// ---------- 15. Fantasma (você do passado) ----------
const SILH = 'grayscale(1) brightness(1.7) contrast(3.5) blur(18px) brightness(.55) sepia(.4) hue-rotate(170deg)'; // reserva (sem recorte): vulto borrado na tela toda
// vulto frio nítido: só o recorte do fantasma escurece (a caverna fica normal). Dá pra ver as poses, não quem é.
const SILH_CUT = 'grayscale(1) brightness(.13) sepia(.6) hue-rotate(170deg) saturate(2) blur(1.2px) drop-shadow(0 0 9px rgba(150,200,235,.55))';
const Ghost = {
  async run() {
    Mus.mood = 'fantasma'; setTimeout(() => GFX.pop('gfx_nevoa', 'scr', { size: 110, x: -5, y: 20, rot: 0, hold: 3500, op: .55 }), 900);
    const own = Memory.data.deaths.filter(d => d.run !== P.run);
    const isOwn = own.length > 0 && chance(.8);
    const g = isOwn ? pick(own) : pick(OTHERS);
    const who = isOwn ? `${(g.name || 'VOCÊ').toUpperCase()} · TENTATIVA #${g.run}` : g.name;
    // o sprite do fantasma é um velho mineiro: quem não bate com ele aparece só como silhueta (com uma pista de quem é)
    // sprite próprio (img/fantasma_<look>.jpg, ex.: fantasma_menina): se existir, aparece com rosto; senão continua silhueta
    const gsp = g.look && g.look !== 'mineiro' && SPR['fantasma_' + g.look] ? 'fantasma_' + g.look : null;
    const silh = !(g.look === 'mineiro' || gsp), pg = isOwn && typeof Profile !== 'undefined' ? (Profile.person(g.name) || {}).g : null;
    await goScene('room', () => {
      roomSet(gsp || 'fantasma', null, () => Draw.ghostFig());
      if (silh && SPR.fantasma) { setSrc($('room-img'), 'img/fantasma_fundo.jpg'); $('room-over').innerHTML = `<img class="layer-img" src="img/fantasma_cut.webp" alt="" style="filter:${SILH_CUT}" onerror="this.remove();document.getElementById('room-img').src=SPR.fantasma;document.getElementById('room-img').style.filter=SILH">`; }
      else if (silh) $('room-img').style.filter = SILH;
    });
    Audio2.tone(520, 2, 'sine', .03, true); Audio2.tone(523 * 1.5, 2, 'sine', .02, true);
    await narr('O ar fica gelado. A chama do isqueiro fica azul.');
    if (silh) await narr(isOwn ? pick([pg === 'f' ? 'Uma voz de mulher sussurra o seu nome. O seu nome antigo.' : pg === 'm' ? 'Uma voz de homem, rouca, conhece o seu jeito de respirar.' : 'Uma voz conhecida. Conhecida demais.', 'Você reconhece o jeito de andar. É o seu.', 'A silhueta tem a sua altura. Os seus ombros. As suas feridas.'])
      : pick(g.hint || ['Uma silhueta sem rosto se forma no escuro.']));
    if (isOwn) await ghostSay(who, `Você... eu *era* você. Caí na profundidade ${g.depth}.\n${g.cause}.`);
    else await ghostSay(who, g.intro);
    let heard = false;
    while (true) {
      const c = await choose([
        ...(heard ? [] : [{ label: '[ Ouvir ]', id: 'o', cls: 'ghostc' }]),
        { label: '[ Lutar ]', id: 'l', cls: 'danger' }, { label: '[ Deixar ir ]', id: 'd' }]);
      if (c === 'o') {
        heard = true;
        const extra = pick(HINTS.filter(h => h !== g.words));
        await ghostSay(who, `"${g.words}"`); Game.note(g.words);
        await ghostSay(who, extra); Game.note(extra);
        if (!P.knowsName && (P.depth >= 4 || chance(.35))) { P.knowsName = true; await ghostSay(who, `O nome dele... era *${CFG.manName}*. Antes de virar voz. Diga o nome dele quando chegar lá.`); Game.note(`O nome dele era ${CFG.manName}.`); }
        await voice(pick(['Não dê ouvidos aos mortos. Eles erraram. Por isso estão mortos.', 'Ele está confuso. A morte faz isso.']));
        const pi = Story.nextPage(); // às vezes o morto lembra onde deixou uma página do diário
        if (pi >= 0 && !P.ghostPage && chance(.35)) { P.ghostPage = true;
          await ghostSay(who, pick(['Debaixo daquela pedra solta. Eu nunca tive coragem de ler até o fim.', 'Eu guardei uma folha no forro do casaco. Pega. Eu não preciso mais.']));
          await narr(`Você acha uma folha amarelada, dobrada em quatro. (página ${pi + 1}/${DIARY.length})`); await Story.readPage(pi); }
        continue;
      }
      if (c === 'l') {
        const def = { name: isOwn ? 'Seu eco' : g.name[0] + g.name.slice(1).toLowerCase(), kind: 'ghost', hp: n2(CFG.ghost.hpBase + P.depth * CFG.ghost.hpPerDepth),
          weapon: g.weapon, dmg: n2(Math.max(.4, WEAPONS[ensureWeapon(g.weapon)].dmg * CFG.ghost.dmgScale)), xp: CFG.ghost.xp, firstMove: CFG.ghost.firstMove };
        if (gsp) def.sprite = { idle: gsp, attack: gsp + '_ataque', dodge: gsp + '_desvio', taunt: gsp + '_provoca' };
        if (silh) { def.silhouette = true; if (g.fight) await narr(g.fight); else if (isOwn) await narr(pick(['Ele luta igualzinho a você. Os mesmos vícios.', 'Cada golpe dele é um golpe que você já deu.'])); }
        const r = await Combat.start(def);
        if (r === 'dead') return;
        if (r === 'win') {
          await ghostSay(who, 'Obrigado... agora eu lembro do caminho.');
          P.echo = true; await narr('Você absorve a memória dele.\n(Eco: na próxima encruzilhada, uma entrada mostra a verdade.)');
        }
        return Game.next();
      }
      $('room-fig').style.transition = 'opacity 1.5s'; $('room-fig').style.opacity = 0;
      await narr(heard ? 'O eco se desfaz devagar, satisfeito por ter sido ouvido.' : 'Ele te olha um tempo... e some.');
      return Game.next();
    }
  }
};

// ---------- 16. NPC (no estilo "humano ou não?") ----------
const NPC = {
  // mímico revelado: o mesmo retrato do mendigo, distorcido por código (sem sprite extra)
  reveal() {
    const im = $('room-img'); if (im) { im.style.transition = 'filter .5s, transform .5s'; im.style.filter = 'contrast(1.6) saturate(.4) hue-rotate(-25deg) brightness(.8)'; im.style.transform = 'scale(1.08, 1.14) skewX(-3deg)';
      setTimeout(() => { im.style.filter = ''; im.style.transform = ''; }, 2600); }
    GFX.pop(pick(['gfx_olhos', 'gfx_maos', 'gfx_rosto'].filter(n => SPR[n])) || 'gfx_olhos', 'scr', { size: 62, rot: 0 });
  },
  async run() {
    Mus.mood = 'npc';
    const mimic = chance(.45);
    await goScene('room', () => roomSet(mimic && SPR.npc_imitador ? 'npc_imitador' : 'npc', null, () => Draw.npcFig(mimic)));
    await narr('Uma figura encolhida no canto. Ela fala antes de você:');
    await Text.say('DESCONHECIDO', pick(NPC_LINES));
    let looks = 0, voiced = false;
    while (true) {
      const c = await choose([
        { label: `[ Aproximar a luz (${2 - looks}) ]`, id: 'x', disabled: looks >= 2 },
        { label: '[ Ajudar ]', id: 'a' }, { label: '[ Matar ]', id: 'm', cls: 'danger' }, { label: '[ Ignorar ]', id: 'i' }]);
      if (c === 'x') {
        looks++; setLight(Game.lightR() + 10); setTimeout(() => setLight(Game.lightR()), 2500);
        const cat = chance(.72) ? (mimic ? 'mimic' : 'human') : 'vague';
        const clue = pick(NPC_CLUES[cat]);
        if (mimic && /olhos/i.test(clue)) ['npc-eye-l', 'npc-eye-r'].forEach(id => { const e = $(id); if (e) e.setAttribute('opacity', 1); });
        await narr(clue);
        if (!voiced && chance(.5)) { voiced = true; await voice(pick(['Esse aí já estava aqui quando eu cheguei.', 'Eu não perderia tempo com ele.', 'Quantos você acha que fingem?'])); }
        continue;
      }
      if (c === 'a') {
        if (mimic) {
          NPC.reveal(); shake(24); P.hp = n2(P.hp - 2.5); Game.hud(); flash('rgba(190,10,10,.7)', 400); Audio2.hit(1.4);
          await narr('A pele do rosto dele se abre como uma boca. Ele te morde e foge pela escuridão.');
          await voice('Hahaha. Gentileza mata, aqui embaixo.');
        } else {
          showImg('npc_grato'); P.bag.curativo++; Audio2.tone(330, .6, 'sine', .05);
          await Text.say('DESCONHECIDO', 'Obrigado... tome, achei isso perto do trono. Ninguém volta de lá.');
          await Text.say('DESCONHECIDO', 'Ele me disse a mesma coisa que diz pra você. Que ia me tirar daqui.'); Game.note('Ele promete a saída pra todo mundo.');
          if (!P.knowsName) { P.knowsName = true; await Text.say('DESCONHECIDO', `Uma vez ele deixou escapar o próprio nome. *${CFG.manName}*. Ficou furioso.`); Game.note(`O nome dele era ${CFG.manName}.`); }
          await narr('+1 curativo.');
        }
      } else if (c === 'm') {
        Audio2.hit(1); shake(14);
        if (mimic) {
          NPC.reveal(); await narr('Antes do golpe, o rosto dele se abre ao meio. Não era humano. E ele não vai morrer fácil.');
          const r = await Combat.start(Object.assign({}, CFG.enemies.imitador));
          if (r === 'dead') return;
          if (r === 'win') await narr('O corpo se desfaz em cera preta, quente, com cheiro de vela.');
        }
        else { P.xp = n2(P.xp + .3); P.guilt++; P.obedience++; Game.hud(); await narr('Ele não reage. Era só um homem.'); await voice('Agora sim. Você está *aprendendo*.'); }
      } else {
        await narr(mimic ? 'Você segue. Atrás de você, algo imita seus passos... e para.' : 'Você segue. Ele chama por você até a voz sumir.');
      }
      return Game.next();
    }
  }
};

// ---------- 17. Loja ----------
const SHOP = [
  { name: 'Dente de ouro (o barqueiro aceita)', icon: 9, cost: .6, buy() { addItem('dente'); } },
  { name: 'Vela preta (luz, revela sombras)', icon: 15, cost: .5, buy() { addItem('vela'); } },
  { name: 'Curativo (+3 HP)', icon: 2, cost: .5, buy() { P.bag.curativo++; } },
  { name: 'Coração de rato (+2 HP máx)', icon: 7, cost: .8, buy() { P.hpmax += 2; P.hp += 2; } },
  { name: 'Óleo de isqueiro (luz maior)', icon: 6, cost: .4, buy() { P.lightBonus += 7; } },
  { name: 'Página do diário (folha velha)', cost: 1.6, buy() { P.pageBuy = Story.nextPage(); }, ok: () => Story.nextPage() >= 0 && P.pageBuy == null }, // lida quando fecha a loja
  { name: 'Olho de vidro (+1 percepção)', icon: 5, cost: 1.2, buy() { P.perception = Math.min(4, P.perception + 1); }, ok: () => P.perception < 4 }
];
const Shop = {
  async run() {
    Mus.mood = 'loja';
    await goScene('room', () => roomSet('mercador', null, () => Draw.merchantFig()));
    Audio2.tone(392, .5, 'triangle', .04, true);
    if (P.hunted) await Carrasco.shop(); // fugiu do carrasco: o mercador conhece ele
    else await Text.say('MERCADOR', 'Ah. Alguém respirando. Eu aceito o que você aprendeu aqui embaixo. Experiência é a única moeda que não apodrece.');
    const act2 = Memory.data.deaths.length >= 2 || (Memory.data.pages || []).length >= 1;
    if (act2 && !P.brandt && chance(.55)) {
      P.brandt = true;
      await Text.say('MERCADOR', 'Essa lente no seu olho... eu conheço. Eu *fiz*.');
      await Text.say('MERCADOR', 'Aurélio Brandt, engenheiro. Eu fiz essa lente pra achar ouro. Ela achou *ele*. Que Deus me perdoe.');
      await Text.say('MERCADOR', 'Eu desci atrás do menino. Do lanterneiro. Nunca achei a saída. Fiquei vendendo. É o que eu sei fazer.');
      Game.note('O Mercador é Aurélio Brandt. Ele fez a Lente.');
    } else if (chance(.6)) { await Text.say('MERCADOR', 'Ele parou de falar comigo quando eu parei de obedecer. O silêncio foi o preço.'); Game.note('Quem desobedece, ele para de ouvir.'); }
    const c = await choose([{ label: '[ Ver mercadorias ]', id: 'v', cls: 'special' }, { label: '[ Seguir ]', id: 's' }]);
    if (c === 'v') {
      // estoque de armas muda a cada visita: 3 armas sorteadas, preço por raridade. A Lâmina de Brandt às vezes aparece (é dele)
      const stock = [...new Set([Game.rollLoot(), Game.rollLoot(1), Game.rollLoot(2), ...(chance(.25) ? [makeWeapon('Lâmina de Brandt', rollRarity())] : [])])].filter(w => w !== P.weapon).slice(0, 4)
        .map(w => ({ name: `${w} (dano ${WEAPONS[w].dmg}${weaponTraits(w) ? ' · ' + weaponTraits(w) : ''})`, icon: WEAPONS[w].icon, cls: WEAPONS[w].rarity ? RARITY[WEAPONS[w].rarity].cls : '',
          cost: n2([0, .7, 1.3, 2.4][WEAPONS[w].tier] * ({ raro: 1.6, lendario: 2.6 }[WEAPONS[w].rarity] || 1)), w, sold: false }));
      await Modal.open('-=-= MERCADOR =-=-', () => `Sua XP: ${n2(P.xp)} · Arma: ${P.weapon}`, () => [
        ...SHOP.map(it => ({ icon: it.icon, label: `${it.name} — ${it.cost} XP`, disabled: P.xp < it.cost || (it.ok && !it.ok()), fn: () => { P.xp = n2(P.xp - it.cost); it.buy(); Game.hud(); Audio2.tone(520, .2, 'triangle', .05); return `Comprado: ${it.name}.\nSua XP: ${n2(P.xp)}`; } })),
        ...stock.map(it => ({ icon: it.icon, cls: it.cls, label: `${it.name} — ${it.cost} XP`, disabled: it.sold || P.xp < it.cost, fn: () => { P.xp = n2(P.xp - it.cost); it.sold = true; Game.equip(it.w); Audio2.tone(520, .2, 'triangle', .05); return `Agora você usa: ${it.w}.\n"${WEAPONS[it.w].desc}"\nSua XP: ${n2(P.xp)}`; } })),
        { label: '[ Fechar ]', close: true }
      ]);
      if (P.pageBuy != null) { const pi = P.pageBuy; P.pageBuy = null; await Text.say('MERCADOR', 'Achei no bolso de um que não precisava mais. Letra bonita, história feia.'); await Story.readPage(pi); }
      await voice(pick(['Gastou? Coisas pesadas te deixam lento.', 'Ele te vendeu lixo. Mas tudo bem.']));
    }
    return Game.next();
  }
};

// ---------- 18. Sala vazia (paredes com recados dos mortos) ----------
const Empty = {
  async run() {
    const own = Memory.data.deaths.slice(-3);
    const lines = own.length ? own.map(d => `#${d.run}: ${d.words}`) : ['NÃO CONFIE NELE', 'CONTE OS PASSOS', 'ELE MENTE QUANDO AJUDA'];
    await goScene('room', () => { if (roomSet('sala_vazia', () => Draw.room((Math.random() * 1e9) | 0, Draw.wallText(lines)))) $('room-over').innerHTML = `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}<g transform="translate(0,140)">${Draw.wallText(lines)}</g></svg>`; });
    await narr('Uma câmara vazia. Na parede, riscos feitos com unha.');
    if (own.length) { own.forEach(d => Game.note(d.words)); await narr('Alguns têm a sua letra.'); }
    if (chance(.75)) await narr('Mais embaixo, riscos mais antigos, de outra mão: ' + Story.lore());
    if (chance(.12)) { P.bag.curativo++; await narr('Num canto, um pano limpo. +1 curativo.'); }
    if (P.obedience > 0) await voice('Viu? Nada aqui. Eu te disse que era seguro.');
    await choose([{ label: '[ Seguir ]', id: 1 }]);
    return Game.next();
  }
};
