// ---------- 12. Baú ----------
const Chest = {
  open() { const b = document.querySelector('#choices .choice'); if (b && /Abrir/.test(b.textContent)) b.click(); },
  async run() {
    await goScene('chest', () => { const s = $('scene-chest'); s.classList.remove('opened'); s.classList.toggle('plain', P.hasLens); s.classList.toggle('hasclosed', !!SPR.bau); setSrc($('img-bau'), (P.hasLens && SPR.bau_comum) || SPR.bau || 'img/bau_aberto.jpg'); }); // bau.jpg vaza luz roxa: é o baú da Lente
    Audio2.tone(115, .9, 'sine', .06);
    if (!P.hasLens) {
      await narr('Você achou um baú! Algo brilha pela fresta...');
      while (true) {
        const c = await choose([{ label: '[ Abrir o baú ]', id: 'o' }, { label: '[ Recusar ]', id: 'r', cls: 'struck' }]);
        if (c === 'o') break; if (await this.refuse()) return;
      }
      $('scene-chest').classList.add('opened'); setSrc($('img-bau'), SPR.bau_aberto || 'img/bau_aberto.jpg'); if (!SFX.play('bau', .8)) Audio2.tone(320, .8, 'triangle', .08); flash('rgba(170,90,255,.35)', 500, .4);
      await narr('Item encontrado: LENTE!');
      if (await this.equip()) return;
    } else {
      const mimic = P.depth >= 3 && chance(.16);
      await narr(mimic ? pick(['Um baú esquecido repousa entre os ossos. A madeira parece... úmida.', 'Um baú. Você podia jurar que ele estava um pouco mais à esquerda.']) : 'Um baú esquecido repousa entre os ossos.');
      if (mimic && P.perception >= 3 && chance(.6)) await narr('A Lente treme. A fechadura do baú respira.');
      const c = await choose([{ label: '[ Abrir o baú ]', id: 'o' }, { label: '[ Ignorar e seguir ]', id: 'i' }]);
      if (c === 'o' && mimic) {
        shake(26); Audio2.hit(1.4); flash('rgba(150,0,0,.6)', 400);
        if (SPR.bau_mimico) setSrc($('img-bau'), SPR.bau_mimico); $('scene-chest').classList.add('opened');
        await narr('A tampa abre sozinha. Por dentro, dentes. Fileiras de dentes.');
        const r = await Combat.start(Object.assign({}, CFG.enemies.mimico));
        if (r === 'dead') return;
        if (r === 'win') await Game.offerWeapon(Game.rollLoot(2), 'Na barriga do baú, entre ossos');
      } else if (c === 'o') {
        $('scene-chest').classList.add('opened'); setSrc($('img-bau'), SPR.bau_vazio || SPR.bau || 'img/bau_aberto.jpg'); // baú comum aberto NÃO tem lente (bau_aberto.jpg é só o da lente) if (!SFX.play('bau', .8)) Audio2.tone(320, .7, 'triangle', .08);
        if (chance(.3)) {
          const q = chance(.3) ? 2 : 1; P.bag.curativo += q;
          await narr(`Dentro, panos limpos e ervas. +${q} curativo${q > 1 ? 's' : ''}.`);
        } else await Game.offerWeapon(Game.rollLoot());
      }
    }
    return Game.next();
  },
  // Equipar a Lente (vale pra qualquer lugar onde ela aparece). true = morreu recusando.
  async equip(quick) {
    await voice(quick ? pick(['Pegue. E coloque.', 'Isso é meu. Coloque e siga as regras.', 'Limpe o sangue e coloque.']) : 'Coloque a lente e siga as regras.');
    while (true) {
      const c = await choose([{ label: '[ Equipar a Lente ]', id: 'e', cls: 'special' }, { label: '[ Recusar ]', id: 'r', cls: 'struck' }]);
      if (c === 'e') break; if (await this.refuse()) return true;
    }
    P.hasLens = true; P.perception = Math.max(P.perception, 1); Game.hud();
    flash('rgba(165,70,235,.7)', 650, .65); if (!SFX.play('lente', .8, { exact: true })) Audio2.tone(440, 1.2, 'sine', .09, true);
    GFX.pop('gfx_lente', 'scr', { size: 60, x: 20, y: 5, rot: 0, hold: 900, op: .8 });
    await narr('Você coloca a lente nos seus olhos...');
    if (!Memory.once('lenteVermelho')) await narr(pick(['O mundo fica roxo por um segundo. Depois, vermelho nas bordas das coisas perigosas.', 'A lente gruda no olho como se lembrasse de você.']));
    else await narr('Sua percepção do local melhora...\nEscolhas com possíveis riscos agora são destacadas em *VERMELHO*.');
    await voice('Agora você vê o que *pode* estar lá. Pode. Não confunda com o que *está*.');
    return false;
  },
  async refuse() {
    P.lensRefusals++;
    if (P.lensRefusals >= 2) {
      shake(28); flash('rgba(200,10,10,.85)', 800); Audio2.tone(45, 1.4, 'sawtooth', .14);
      await narr('Um som estremece a caverna. Uma lança atravessa seu pescoço.');
      await voice(`...\n*Eu te avisei, ${P.name}.*`);
      await Game.die('Lança no pescoço (recusou a Lente)', 'lanca'); return true;
    }
    Audio2.tone(88, .5, 'sawtooth', .08);
    await voice(P.hasLens ? '...\nColoque a lente e siga as regras.\nVocê não quer morrer, quer?' : '...\nAbra o baú e siga as regras.\nVocê não quer morrer, quer?');
    return false;
  }
};

// ---------- 13. Fogueira (campfire.py) ----------
const Camp = {
  rest() { const b = document.querySelector('#choices .choice'); if (b && /Descansar/.test(b.textContent)) b.click(); },
  async run() {
    await goScene('campfire');
    Audio2.tone(165, 1, 'sine', .05); GFX.pop('gfx_fumaca', 'scr', { size: 70, x: 15, y: -10, rot: 0, hold: 2600, op: .5 });
    await narr('Uma fogueira ainda acesa no meio da escuridão.\nQuem acendeu?');
    const own = Memory.data.deaths;
    if (own.length && chance(.4)) { const d = pick(own); await narr(`Perto das brasas, alguém riscou com carvão:\n"${d.words}"  (tentativa #${d.run})`); Game.note(d.words); }
    const c = await choose([{ label: '[ Descansar ]', id: 'r' }, { label: '[ Seguir adiante ]', id: 's' }]);
    if (c === 'r') {
      const h = CFG.campHeal, rec = n2(weighted(h.mults, h.w) * P.hpmax);
      P.hp = Math.min(P.hpmax, n2(P.hp + rec)); Game.hud();
      flash('rgba(255,175,75,.32)', 450); Audio2.tone(260, .9, 'sine', .07);
      await narr(`O calor alivia suas feridas.\nHP recuperado: +${rec.toFixed(2)}`);
      if (P.obedience > 0) await voice('Descanse. Você vai precisar estar *inteiro* quando chegarmos.');
      await choose([{ label: '[ Levantar e seguir ]', id: 1 }]);
    }
    return Game.next();
  }
};

// ---------- 12b. A Lente fora do baú (runs de veterano): cadáver, poço, eco, rato, Voz ----------
const LensFind = {
  async run(kind) {
    const last = Memory.data.deaths[Memory.data.deaths.length - 1];
    if (kind === 'cadaver') {
      await goScene('room', () => roomSet('sala_cadaver'));
      if (last) { await narr(`Um corpo encostado na parede. As roupas... você conhece essas roupas.`); await narr(`É ${last.name}. ${last.cause[0].toUpperCase() + last.cause.slice(1)}. A lente ainda está no olho.`); }
      else await narr('Um corpo encostado na parede. A lente ainda está no olho dele.');
      await voice(pick(['Pegue. Ele não vai precisar.', 'Você reconhece? Não importa. Pegue.']));
      const c = await choose([{ label: '[ Tirar a lente do olho do corpo ]', id: 'p', cls: 'special' }, { label: '[ Fechar os olhos dele antes ]', id: 'f' }]);
      if (c === 'f') { P.guilt = Math.max(0, (P.guilt || 0) - 1); await narr('Você fecha as pálpebras com dois dedos. Uma delas não fecha: a da lente.'); }
      Audio2.noise(.25, .15, 1800, 2);
    } else if (kind === 'poco') {
      await goScene('room', () => roomSet(SPR.caverna_poco ? 'caverna_poco' : 'sala_poco_desejos'));
      await narr('Um poço. Lá no fundo, uma luz roxa pisca. Fraca, mas pisca.');
      await voice('Desça e pegue. Não me olhe assim.');
      const c = await choose([{ label: '[ Descer pelas paredes ]', id: 'd' }, { label: '[ Pular ]', id: 'p', cls: 'danger' }]);
      if (c === 'p' || chance(.35)) { const d = c === 'p' ? 1 : .5; hurt(d); shake(16); SFX.play('queda', .7); await narr(c === 'p' ? `Você pula. O fundo chega antes do esperado. (-${d})` : `A pedra cede no meio. Você cai o resto. (-${d})`); if (!(await survive('queda no poço, atrás da lente'))) return; }
      await narr('No fundo, entre ossos pequenos, a lente. Quente, como se alguém tivesse acabado de soltar.');
    } else if (kind === 'eco') {
      await goScene('room', () => roomSet('fantasma'));
      const nm = last ? last.name : 'alguém';
      SFX.play('fantasma', .6);
      await ghostSay('ECO DE ' + nm.toUpperCase(), pick(['Você demorou. Eu segurei pra você.', 'Toma. Eu não consegui. Talvez você consiga.', 'Ela vai mentir. Usa isso e vê com os seus olhos.']));
      await narr('O eco estende a mão. A lente está nela, e é a única coisa que não é transparente.');
      await voice('Não fale com ele. Pegue e ande.');
    }
    if (await Chest.equip(true)) return;
    return Game.next();
  },
  // A Voz joga a lente logo no começo (chamado na intro)
  async thrown() {
    Audio2.tone(900, .06, 'triangle', .05);
    await narr(pick(['Algo bate no seu peito e cai na sua mão. Pequeno. Redondo. Frio.', 'Uma coisinha rola no chão até o seu pé. Brilha roxo.']));
    await voice(pick(['Toma. Eu cansei de esperar você achar.', 'Vamos pular a parte do baú. Eu já sei como termina.', 'A lente. Hoje eu tô sem paciência.']));
    return Chest.equip(true);
  }
};
