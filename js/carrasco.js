// ---------- O CARRASCO: "procurado" estilo GTA ----------
// Um homem que caiu na mina e virou o que caça quem foge. Na luta ele anda de um lado pro outro (patrulha).
// Fugir dele SEMPRE dá certo... mas aí você fica CAÇADO: o HUD avisa, cada encruzilhada ele chega mais perto,
// e em 2-3 encruzilhadas ele te alcança num túnel fechado por pedras: luta sem fuga, ele mais bravo e com a vida que tinha.
// Só aparece se img/carrasco_idle.jpg existir (sem sprite, o jogo ignora).
const Carrasco = {
  can() { return !!SPR.carrasco_idle; },
  async fled() { // chamado quando você foge dele
    P.hunted = { n: 2 + (chance(.4) ? 1 : 0), hp: C.hp, max: C.maxHp }; Game.hud(); vib([60, 40, 60]);
    SFX.play('mentira', .5); shake(6);
    await narr('Você corre. Ele não corre atrás. Só para de andar, vira a cabeça devagar... e começa a arrastar a foice na sua direção.');
    await narr('*VOCÊ ESTÁ SENDO CAÇADO.*');
    await Voz.ev('evento', { k: 'cacado' });
  },
  WARN: [['Lá atrás, bem longe, ferro raspando em pedra. Shhhk. Shhhk.', 'Você ouve passos que não têm pressa nenhuma. Eles não precisam ter.'],
    ['A foice arrastando está mais perto. Bem mais perto.', 'O isqueiro tremula com um vento que vem de trás. Ele está no túnel que você acabou de deixar.']],
  async warn() { // na encruzilhada, enquanto ele não chega
    if (!P.hunted) return; const n = P.hunted.n;
    await narr(Memory.fresh('caca_' + Math.min(n, 2), this.WARN[n <= 1 ? 1 : 0]));
  },
  async shop() { // o mercador (a caveira) despista o carrasco em troca de XP
    const cost = n2(1.2 + P.depth * .05);
    await Text.say('MERCADOR', 'Problemas aí, amigo? Ele não costuma perdoar ninguém. Mas o conheço, um velho amigo.');
    await Text.say('MERCADOR', `Eu mando ele pro túnel errado. Me custa uma conversa. Te custa ${cost} XP.`);
    const ok = P.xp >= cost, r = await choose([{ label: `[ Pagar ${cost} XP ]`, id: 'p', cls: 'special', disabled: !ok }, { label: '[ Me viro sozinho ]', id: 'n' }]);
    if (r !== 'p') { await Text.say('MERCADOR', ok ? 'Corajoso. Ou burro. Aqui embaixo é a mesma coisa.' : 'Sem experiência, sem favor. Nada pessoal.'); return; }
    P.xp = n2(P.xp - cost); P.hunted = null; Game.hud(); Audio2.tone(520, .2, 'triangle', .05); stat('despiste');
    await narr('A caveira assobia baixinho pro escuro. Lá longe, a foice para de arrastar... e começa de novo, pro outro lado.');
    await Text.say('MERCADOR', 'Pronto. Ele vai procurar você onde você nunca esteve. Da próxima vez, não foge.');
    await Voz.ev('evento', { k: 'despiste' });
  },
  async tick() { // começo da encruzilhada: ele chegou? -> true se a luta aconteceu (e o fluxo já seguiu)
    if (!P.hunted) return false;
    if (--P.hunted.n > 0) { Game.hud(); return false; }
    const h = P.hunted; P.hunted = null; Game.hud();
    if (SPR.carrasco_caca) { await goScene('room', () => roomSet('carrasco_caca')); setLight(Game.lightR()); }
    shake(24); Audio2.noise(1.3, .4, 110, 1); vib([80, 40, 80, 40, 120]);
    await narr('Você vira a curva e o túnel acaba em pedra. Atrás de você, a foice para de arrastar.');
    await narr('Ele te alcançou. *Não tem pra onde fugir.*');
    await Voz.ev('evento', { k: 'alcancado' });
    const d = CFG.enemies.carrasco, sc = Math.min(1.15, .7 + P.depth * .025);
    const r = await Combat.start(Object.assign({}, d, { key: 'carrasco', hunt: true, noFlee: true, hp: n2(Math.max(h.hp, d.hp * sc * .6)), dmgMul: 1.2 }));
    if (r === 'dead') return true;
    if (r === 'win') await narr('O capuz cai. Por baixo, um rosto de homem comum, cansado. Ele fecha os olhos como quem finalmente dorme.');
    Game.next(); return true;
  }
};
