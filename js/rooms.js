// ---------- 12. Baú ----------
const Chest = {
  open() { const b = document.querySelector('#choices .choice'); if (b && /Abrir/.test(b.textContent)) b.click(); },
  async run() {
    await goScene('chest', () => { const s = $('scene-chest'); s.classList.remove('opened'); s.classList.toggle('plain', P.hasLens); s.classList.toggle('hasclosed', !!SPR.bau); $('img-bau').src = SPR.bau || 'img/bau_aberto.jpg'; });
    Audio2.tone(115, .9, 'sine', .06);
    if (!P.hasLens) {
      await narr('Você achou um baú! Algo brilha pela fresta...');
      while (true) {
        const c = await choose([{ label: '[ Abrir o baú ]', id: 'o' }, { label: '[ Recusar ]', id: 'r', cls: 'struck' }]);
        if (c === 'o') break; if (await this.refuse()) return;
      }
      $('scene-chest').classList.add('opened'); $('img-bau').src = 'img/bau_aberto.jpg'; if (!SFX.play('bau', .8)) Audio2.tone(320, .8, 'triangle', .08); flash('rgba(170,90,255,.35)', 500, .4);
      await narr('Item encontrado: LENTE!');
      await voice('Coloque a lente e siga as regras.');
      while (true) {
        const c = await choose([{ label: '[ Equipar a Lente ]', id: 'e', cls: 'special' }, { label: '[ Recusar ]', id: 'r', cls: 'struck' }]);
        if (c === 'e') break; if (await this.refuse()) return;
      }
      P.hasLens = true; P.perception = Math.max(P.perception, 1); Game.hud();
      flash('rgba(165,70,235,.7)', 650, .65); if (!SFX.play('lente', .8, { exact: true })) Audio2.tone(440, 1.2, 'sine', .09, true);
      await narr('Você coloca a lente nos seus olhos...');
      await narr('Sua percepção do local melhora...\nEscolhas com possíveis riscos agora são destacadas em *VERMELHO*.');
      await voice('Agora você vê o que *pode* estar lá. Pode. Não confunda com o que *está*.');
    } else {
      const mimic = P.depth >= 3 && chance(.16);
      await narr(mimic ? pick(['Um baú esquecido repousa entre os ossos. A madeira parece... úmida.', 'Um baú. Você podia jurar que ele estava um pouco mais à esquerda.']) : 'Um baú esquecido repousa entre os ossos.');
      if (mimic && P.perception >= 3 && chance(.6)) await narr('A Lente treme. A fechadura do baú respira.');
      const c = await choose([{ label: '[ Abrir o baú ]', id: 'o' }, { label: '[ Ignorar e seguir ]', id: 'i' }]);
      if (c === 'o' && mimic) {
        shake(26); Audio2.hit(1.4); flash('rgba(150,0,0,.6)', 400);
        $('img-bau').src = SPR.bau_mimico || $('img-bau').src; $('scene-chest').classList.add('opened');
        await narr('A tampa abre sozinha. Por dentro, dentes. Fileiras de dentes.');
        const r = await Combat.start(Object.assign({}, CFG.enemies.mimico));
        if (r === 'dead') return;
        if (r === 'win') await Game.offerWeapon(Game.rollLoot(2), 'Na barriga do baú, entre ossos');
      } else if (c === 'o') {
        $('scene-chest').classList.add('opened'); $('img-bau').src = 'img/bau_aberto.jpg'; if (!SFX.play('bau', .8)) Audio2.tone(320, .7, 'triangle', .08);
        if (chance(.3)) {
          const q = chance(.3) ? 2 : 1; P.bag.curativo += q;
          await narr(`Dentro, panos limpos e ervas. +${q} curativo${q > 1 ? 's' : ''}.`);
        } else await Game.offerWeapon(Game.rollLoot());
      }
    }
    return Game.next();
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
    Audio2.tone(165, 1, 'sine', .05);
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
