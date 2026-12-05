/* IT DEPENDS ON LENS — as 22 salas especiais (INTEGRACAO.md §3). Cada uma: sprite sala_<chave>, mecânica própria, 1x por run.
   minD/maxD = faixa de profundidade, w = peso, glow = como a Lente tende a enxergar (red perigo, yellow troca), like = gosto da Voz */
const SPECIAL = {
  poco_desejos:   { name: 'Poço dos desejos',   minD: 2,  w: 8,  glow: 'yellow', like: 1 },
  altar:          { name: 'Altar',              minD: 4,  w: 7,  like: 4, biomes: ['infernal', 'catacumba'] },
  espelho:        { name: 'Espelho',            minD: 4,  w: 7,  like: -3, biomes: ['magico'] },
  diario:         { name: 'Diário',             minD: 2,  w: 9,  like: -4 },
  cela:           { name: 'Prisioneiro',        minD: 3,  w: 7,  like: 0 },
  cogumelos:      { name: 'Cogumelos',          minD: 4,  w: 8,  like: 1, biomes: ['fungo'] },
  estatua:        { name: 'Estátua',            minD: 2,  w: 7,  glow: 'yellow', like: -2 },
  rio:            { name: 'Barqueiro',          minD: 4,  maxD: 17, w: 6, glow: 'yellow', like: -1, biomes: ['inundado'] },
  ninho:          { name: 'Ninho',              minD: 5,  w: 6,  glow: 'red', like: 1, biomes: ['fungo'] },
  armadilha:      { name: 'Armadilha',          minD: 2,  w: 8,  glow: 'red', like: 2 },
  jogo:           { name: 'Mesa dos esqueletos', minD: 3, w: 7,  glow: 'yellow', like: 1 },
  cadaver:        { name: 'Cadáver',            minD: 2,  w: 8,  like: 1, biomes: ['catacumba'] },
  cemiterio:      { name: 'Cemitério',          minD: 4,  w: 6,  like: -3, biomes: ['catacumba'], need: () => Memory.data.deaths.length >= 1 },
  forja:          { name: 'Forja',              minD: 4,  w: 8,  glow: 'yellow', like: -1, biomes: ['infernal', 'catacumba'] },
  capela:         { name: 'Capela da Boca',     minD: 5,  w: 7,  like: 5, biomes: ['catacumba'] },
  acampamento:    { name: 'Acampamento',        minD: 2,  w: 7,  like: 4 },
  saida_falsa:    { name: 'Saída',              minD: 8,  maxD: 12, w: 0, like: 9 },   // só por evento (planCross)
  porta_selada:   { name: 'Porta selada',       minD: 10, maxD: 19, w: 5, like: -2, biomes: ['magico', 'catacumba'] },
  fonte:          { name: 'Fonte',              minD: 4,  w: 7,  like: 3, biomes: ['inundado'] },
  ponte:          { name: 'Ponte',              minD: 4,  maxD: 18, w: 6, glow: 'red', like: 2 },
  sino:           { name: 'Sino',               minD: 3,  w: 6,  glow: 'red', like: 0 },
  mimico:         { name: 'Baú',                minD: 3,  w: 0,  like: 2 },            // o mímico mora no Chest (16%)
  // 6 eventos dinâmicos novos (expansão v1.1)
  roleta_coronel: { name: 'Roleta do Coronel',  minD: 3,  w: 9,  glow: 'yellow', like: 0 },
  fenda_viva:     { name: 'Fenda Viva',         minD: 2,  w: 10, glow: 'yellow', like: 1 },
  mae_ouro:       { name: 'A Mãe do Ouro',      minD: 7,  w: 8,  glow: 'yellow', like: -3, biomes: ['magico', 'infernal'] },
  gas_grisu:      { name: 'Gás Grisu',          minD: 4,  w: 9,  glow: 'red', like: 1, biomes: ['pedra', 'inundado', 'infernal'] },
  mesa_brandt:    { name: 'Mesa de Brandt',     minD: 5,  w: 8,  glow: 'yellow', like: -4, biomes: ['magico', 'catacumba'] },
  fogueira_falsa: { name: 'Fogueira estranha',  minD: 3,  w: 9,  glow: 'red', like: 2 }
};
const PHYSICAL_SPECIAL = new Set(['armadilha', 'cadaver', 'acampamento', 'ponte', 'fenda_viva', 'gas_grisu', 'fogueira_falsa']);

function pickSpecial(taken = [], physicalOnly = false) {
  const used = P.usedSp || (P.usedSp = []);
  const bio = typeof Biome !== 'undefined' ? Biome.current() : 'pedra';
  let pool = Object.keys(SPECIAL).filter(k => { const s = SPECIAL[k];
    return s.w > 0 && (!used.includes(k) || (k === 'diario' && Story.nextPage() >= 0)) && !taken.includes(k) && (!physicalOnly || PHYSICAL_SPECIAL.has(k)) && P.depth >= s.minD && P.depth <= (s.maxD || 99) && (!s.need || s.need()); });
  if (!pool.length && physicalOnly) {
    pool = Object.keys(SPECIAL).filter(k => SPECIAL[k].w > 0 && PHYSICAL_SPECIAL.has(k) && !taken.includes(k) && P.depth >= SPECIAL[k].minD);
  }
  if (!pool.length) return null;
  return weighted(pool, pool.map(k => SPECIAL[k].w
    * ((SPECIAL[k].biomes || []).includes(bio) ? 2.8 : 1)
    * (k === 'diario' && Story.nextPage() < 0 ? 0.15 : k === 'diario' ? 2 : 1)
    * (k === 'porta_selada' && P.items.chave ? 4 : 1)));
}

const addItem = (k, n = 1) => { if (typeof Voz !== 'undefined' && !(P.items[k] > 0)) Voz.note('item', { k, nm: Voz.name('item', k), first: Voz.firstOf('items', k) }); P.items[k] = (P.items[k] || 0) + n; Audio2.tone(700, .12, 'triangle', .05); Game.hud(); };
const hasItem = k => (P.items[k] || 0) > 0;
const heal = h => { P.hp = Math.min(P.hpmax, n2(P.hp + h)); Game.hud(); };
const hurt = (h, why) => { P.hp = n2(P.hp - h); shake(16); flash('rgba(190,15,15,.6)', 350); Audio2.hit(1); Game.hud(); };
async function survive(cause) { // dano fora de combate pode matar (a Voz salva 1x se você obedece)
  if (P.hp > 0) return true;
  if (CFG.voiceSave && !P.saved && P.obedience >= 0) {
    P.saved = true; P.hp = 1; Game.hud(); flash('rgba(0,0,0,.9)', 900, .9);
    await voice('*Ainda não.* Você não morre antes de chegar lá.'); return true;
  }
  await Game.die(cause); return false;
}
function mushroomEffect() { // efeito aleatório do cogumelo (sala ou mochila); devolve o texto
  const r = weighted(['cura', 'veneno', 'visao', 'alucina'], [35, 25, 25, 15]);
  if (r === 'cura') { heal(4); flash('rgba(200,255,200,.3)', 500); return 'Gosto de terra e mel. As feridas fecham sozinhas. (+4 HP)'; }
  if (r === 'veneno') { hurt(2); return 'Amargo. O estômago vira do avesso. Você vomita algo preto. (-2 HP)'; }
  if (r === 'visao') { P.peek = true; flash('rgba(140,190,255,.35)', 700); return 'As paredes ficam transparentes por um segundo. Você vê através das entradas.\n(Na próxima encruzilhada, todas mostram a verdade.)'; }
  P.perception = Math.min(4, P.perception + 1); hurt(1); return 'Tudo gira. As cores ficam altas demais. Quando passa, a Lente parece mais nítida. (+1 percepção, -1 HP)';
}
const fight = key => Combat.start(Object.assign({}, CFG.enemies[key]));

const Special = {
  async run(key) {
    const s = SPECIAL[key] || {};
    Mus.mood = { capela: 'capela', cemiterio: 'cemiterio' }[key] || null;
    (P.usedSp || (P.usedSp = [])).push(key);
    if (key === 'mimico') { return Chest.run(true); }
    const imgKey = key === 'fogueira_falsa' && !SPR.sala_fogueira_falsa && SPR.fogueira ? 'fogueira' : 'sala_' + key;
    await goScene('room', () => roomSet(imgKey, () => Draw.room((Math.random() * 1e9) | 0)));
    if (key === 'cemiterio') this.tombs();
    const r = await this[key]();
    if (r === 'dead' || r === 'end') return;
    return Game.next();
  },

  // ---- 1. Poço dos desejos ----
  async poco_desejos() {
    await narr('Um poço antigo. Lá embaixo, moedas, dentes, anéis. Gente pediu coisa aqui.');
    let thrown = 0;
    while (true) {
      const c = await choose([
        { label: '[ Jogar experiência (0.6 XP) ]', id: 'x', disabled: P.xp < .6 || thrown >= 2 },
        { label: '[ Jogar sangue (-2 HP) ]', id: 's', cls: 'danger', disabled: P.perception >= 4 || thrown >= 2 },
        { label: '[ Seguir ]', id: 'n' }]);
      if (c === 'n') return;
      thrown++;
      if (c === 'x') {
        P.xp = n2(P.xp - .6); Game.hud(); if (!SFX.play('agua', .8)) Audio2.tone(900, .4, 'sine', .04, true);
        await narr('Você fecha os olhos e solta o que aprendeu lá dentro. Demora pra ouvir o fundo.');
        if (chance(.4)) { flash('rgba(255,215,120,.4)', 500); await Game.offerWeapon(makeWeapon(pick(LOOT(2).concat(LOOT(3))), weighted(['raro', 'lendario'], [3, 1])), 'O poço devolve'); }
        else if (chance(.4)) { addItem('dente'); await narr('O poço devolve... um dente. Alguém pediu isso também. (+1 dente)'); }
        else await narr('Nada. O poço só aceita.');
      } else {
        hurt(2); if (!(await survive('Sangrou no poço dos desejos'))) return 'dead';
        P.perception = Math.min(4, P.perception + 1); Game.hud(); flash('rgba(140,0,0,.5)', 600);
        await narr('O sangue pinga. A água lá embaixo fica vermelha... e acende. A Lente enxerga mais longe. (+1 percepção)');
        await voice('Isso. Mais *sintonia*. Você está aprendendo a ver como eu.');
      }
    }
  },

  // ---- 2. Altar ----
  async altar() {
    await narr('Um altar de pedra, manchado. Uma tigela de cobre. O sangue ainda não secou.');
    await voice('Um pouco de você em troca de força. Todos os bons fazem isso.');
    const c = await choose([{ label: '[ Oferecer 2 HP máximo: +25% de dano ]', id: 'o', cls: 'danger', disabled: P.hpmax <= 4 }, { label: '[ Cuspir no altar ]', id: 'c' }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'o') {
      P.hpmax -= 2; P.hp = Math.min(P.hp, P.hpmax); P.dmgMult = n2(P.dmgMult * 1.25); P.obedience++; Game.hud();
      flash('rgba(160,0,0,.7)', 700); Audio2.tone(55, 1.6, 'sawtooth', .1, true);
      await narr('Você corta a palma e deixa escorrer até a tigela encher. Seus braços ficam pesados... e fortes. (+25% dano, -2 HP máx)');
      await voice('*Bom.* Muito bom.');
    } else if (c === 'c') {
      P.obedience -= 1; Audio2.tone(90, .6, 'sawtooth', .08);
      await narr('Você cospe na tigela. Algo no escuro prende a respiração.');
      await voice('...Eu vou lembrar disso.');
      Game.note('Quem desobedece, ele para de ouvir.');
    }
  },

  // ---- 3. Espelho ----
  async espelho() {
    await narr('Um espelho sem reflexo. Quando a luz encosta nele, aparecem palavras.');
    const echoes = Memory.data.deaths.length, lies = P.caught;
    const ob = P.obedience > 1 ? 'Você obedece. Ele gosta de você. Isso não é bom.' : P.obedience < -1 ? 'Você não obedece. Ele está com medo de você.' : 'Você ainda não decidiu de quem é.';
    await narr(`VIDA: ${P.hp.toFixed(1)} de ${P.hpmax}\nMENTIRAS QUE VOCÊ PEGOU: ${lies}\nECOS SEUS NA MINA: ${echoes}\n${ob}`);
    if (P.knowsName) await narr(`Embaixo, como se alguém tivesse escrito com o dedo do lado de dentro: "${CFG.manName.toUpperCase()}".`);
    await voice(pick(['Espelhos mentem mais que eu.', 'Não fique olhando. Você não vai gostar do que tem atrás.']));
    const c = await choose([{ label: '[ Quebrar e levar um caco ]', id: 'q', cls: 'ghostc' }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'q') {
      if (!SFX.play('vidro', .8)) Audio2.noise(.6, .5, 3200, .7); shake(10); hurt(.5);
      addItem('caco', 3); await narr('O vidro corta seus dedos. O caco fica quente quando a Voz fala.\n(Caco de espelho: embaça quando ela mente. 3 usos)');
      await voice('Devolva isso.');
    }
  },

  // ---- 4. Diário de Elias ----
  async diario() {
    const i = Story.nextPage();
    await narr('Um esqueleto sentado contra a parede, com uma lamparina apagada do lado. No colo, um caderno de capa dura.');
    if (i < 0) { await narr(Story.pages().length >= DIARY.length ? 'As páginas que importam você já leu. O resto está ilegível de umidade.' : 'As páginas grudaram com a umidade. Talvez outro dia, com mais calma.'); await choose([{ label: '[ Seguir ]', id: 1 }]); return; }
    const c = await choose([{ label: '[ Ler o caderno ]', id: 'l', cls: 'ghostc' }, { label: '[ Deixar o morto em paz ]', id: 'n' }]);
    if (c !== 'l') return;
    if (i > 0) await voice(pick(['Isso não é pra você.', 'Não leia. Ele escrevia mal.', '*Pare.*']));
    await narr(`Quase tudo se desfez. Uma página ainda dá pra ler. (página ${i + 1}/${DIARY.length})`);
    await Story.readPage(i);
    const vr = ['Um mineiro qualquer. Morreu como todos.', 'Brandt. Sempre o Brandt.', '...', 'Riscos. Pedra é pedra.', 'Não existe câmara nenhuma.', '...', 'Bento era um ladrão.', '*Pare de ler.*', 'Mentira. Isso é mentira.', 'Chega.'];
    await voice(vr[i] || '...');
    if (i === DIARY.length - 1) await narr('Pela primeira vez, a Voz parece... com medo.');
  },

  // ---- 5. Prisioneiro na gaiola ----
  async cela() {
    const mimic = chance(.35);
    await narr('Uma gaiola pendurada por correntes. Dentro, alguém encolhido.');
    await Text.say('PRISIONEIRO', pick(['Me tira daqui. A chave quebrou na fechadura, mas dá pra forçar.', 'Eles me penduraram aqui pra eu não ouvir ele. Eu ouço mesmo assim.', 'Você também ouve ela? A voz?']));
    while (true) {
      const c = await choose([{ label: '[ Forçar a gaiola (-1.5 HP) ]', id: 'f' }, { label: '[ Perguntar quem prendeu ele ]', id: 'p', disabled: this._asked }, { label: '[ Deixar ]', id: 'n' }]);
      if (c === 'p') {
        this._asked = true;
        await Text.say('PRISIONEIRO', mimic ? 'Prendeu? Ninguém. Eu entrei sozinho. Pra *esperar*.' : 'A Congregação. Os da Boca. Disseram que eu falava demais do lanterneiro.');
        if (mimic && P.perception >= 3) await narr('A Lente treme: a sombra dele não segue a luz.');
        continue;
      }
      this._asked = false;
      if (c === 'n') { await narr(mimic ? 'Atrás de você, a gaiola range. Como se alguém saísse dela sem abrir.' : 'Ele chora baixinho até você não ouvir mais.'); return; }
      hurt(1.5); if (!(await survive('Rasgou as mãos na gaiola'))) return 'dead';
      await narr('O ferro corta suas mãos. A porta cede.');
      if (mimic) {
        shake(24); await narr('Ele sai rápido demais. A pele escorre como cera. Uma boca vertical se abre no rosto.');
        const r = await fight('imitador'); return r === 'dead' ? 'dead' : undefined;
      }
      addItem('dente'); P.bag.curativo++;
      await Text.say('PRISIONEIRO', `Obrigado. Toma: um curativo e um dente. O barqueiro aceita dentes, se você achar o rio.`);
      if (!P.knowsName) { P.knowsName = true; Memory.data.knowsName = true; Memory.save(); await Text.say('PRISIONEIRO', `O nome dele... o lanterneiro. *${CFG.manName}*. Eles rezam pra não dizer esse nome.`); Game.note(`O nome dele era ${CFG.manName}.`); }
      else await Text.say('PRISIONEIRO', 'Quando chegar no trono, não pega nada. Nada.');
      Game.note('No trono, não pegue nada.');
      return;
    }
  },

  // ---- 6. Cogumelos ----
  async cogumelos() {
    await narr('Cogumelos brancos do tamanho de homens crescem de dentro dos esqueletos. Brilham um pouco.');
    const c = await choose([{ label: '[ Comer um ]', id: 'c', cls: 'danger' }, { label: '[ Guardar um na mochila ]', id: 'g' }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'g') { addItem('cogumelo'); await narr('Você arranca um pedaço. Ele pulsa na sua mão. (+1 cogumelo pálido)'); return; }
    if (c === 'c') return this.eatMushroom();
  },
  async eatMushroom() {
    await narr(mushroomEffect());
    if (!(await survive('Cogumelo venenoso'))) return 'dead';
  },

  // ---- 7. Estátua ----
  async estatua() {
    await narr('Uma estátua encapuzada estende a mão aberta. Na tigela aos pés dela, dentes e moedas.');
    await Text.say('ESTÁTUA', 'Pague e eu digo o que existe atrás das próximas portas. Eu não minto. Eu não sou *ele*.');
    const c = await choose([{ label: '[ Pagar 0.8 XP: a verdade da próxima encruzilhada ]', id: 'p', disabled: P.xp < .8 }, { label: '[ Pagar 1 dente: um segredo ]', id: 'd', disabled: !hasItem('dente') }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'p') { P.xp = n2(P.xp - .8); P.peek = true; Game.hud(); await Text.say('ESTÁTUA', 'Feito. Quando chegar lá, vai ver.'); await voice('Pedra falante. Que original.'); }
    if (c === 'd') {
      P.items.dente--; Game.hud();
      const secrets = [`O lanterneiro se chamava ${CFG.manName}. Ele ainda responde pelo nome.`, 'A Lente e a coroa vieram do mesmo veio. Quanto mais você enxerga, mais a mina enxerga você.',
        'O Guardião são os Doze. Eles não querem te matar. Querem a coroa.', 'Três páginas. Ele escreveu três páginas antes de esquecer de escrever.', 'A saída que ele oferece é um poço. Todo poço desce.'];
      const sct = pick(secrets); await Text.say('ESTÁTUA', sct); Game.note(sct);
      if (/se chamava/.test(sct)) { P.knowsName = true; Memory.data.knowsName = true; Memory.save(); }
    }
  },

  // ---- 8. Barqueiro ----
  async rio() {
    await narr('Um rio preto corta a caverna. Um barqueiro sem rosto espera de pé no barco.');
    await Text.say('BARQUEIRO', 'Três níveis abaixo. Um dente. Ou o que você aprendeu.');
    const can = P.depth + 3 < CFG.throneDepth;
    const c = await choose([{ label: '[ Pagar 1 dente ]', id: 'd', disabled: !hasItem('dente') || !can }, { label: '[ Pagar 1.5 XP ]', id: 'x', disabled: P.xp < 1.5 || !can }, { label: '[ Não, obrigado ]', id: 'n' }]);
    if (c === 'n') { await Text.say('BARQUEIRO', '...'); return; }
    if (c === 'd') P.items.dente--; else P.xp = n2(P.xp - 1.5);
    await narr('O barco desliza sem remo. Embaixo da água, rostos olham pra cima. Você não sabe quanto tempo passou.');
    P.depth += 3; Game.hud();
    await narr(`Você desembarca muito mais fundo. (profundidade ${P.depth})`);
    await voice('Atalhos. Você está com pressa de chegar até mim?');
  },

  // ---- 9. Ninho ----
  async ninho() {
    await narr('Um ninho de galhos e ossos. Ovos enormes, quentes. Algo se mexe dentro de um deles.');
    const c = await choose([{ label: '[ Pegar um ovo ]', id: 'p' }, { label: '[ Destruir os ovos ]', id: 'd', cls: 'danger' }, { label: '[ Sair devagar ]', id: 'n' }]);
    if (c === 'p') { addItem('ovo'); P.tookEgg = true; await narr('Pesado e quente. Lá longe, no escuro, alguma coisa grande para de se mexer. E escuta.\n(+1 ovo de aranha)'); }
    if (c === 'd') {
      Audio2.noise(.5, .4, 600, 1); P.xp = n2(P.xp + .5); Game.hud();
      await narr('Gosma e casca. Os filhotes guincham. (+0.5 XP)');
      if (chance(.4)) { await narr('Um guincho responde do teto.'); const r = await fight('aranha'); if (r === 'dead') return 'dead'; }
    }
  },

  // ---- 10. Armadilha ----
  async armadilha() {
    await narr('Um corredor de pedra. Buracos no chão e nas paredes. Uma das placas está suja de sangue.');
    const opts = [{ label: '[ Atravessar devagar ]', id: 'd' }, { label: '[ Correr (+0.6 XP) ]', id: 'c', cls: 'danger' }];
    if (P.perception >= 3) opts.unshift({ label: '[ Usar a Lente nos gatilhos ]', id: 'l', cls: 'ghostc' });
    const c = await choose(opts);
    if (c === 'l') { await narr('As placas falsas brilham vermelho, fraquinho. Você pisa só nas outras.'); if (chance(.85)) { await narr('Passou limpo.'); return; } await narr('...quase. A Lente erra às vezes.'); hurt(1); }
    else if (c === 'd') { if (chance(.2)) { SFX.play('armadilha', .8) || Audio2.noise(.2, .6, 1500, 2); hurt(1.5); await narr('Clique. Uma ponta sai da parede e rasga seu braço. (-1.5 HP)'); } else await narr('Um passo de cada vez. Nada acontece. Nada.'); }
    else { if (chance(.5)) { SFX.play('armadilha', .8) || Audio2.noise(.2, .6, 1500, 2); hurt(2.5); await narr('Clique-clique-clique. Pontas por todo lado. Você passa, mas não inteiro. (-2.5 HP)'); } else await narr('Você corre sem pensar. As pontas saem atrás de você, tarde demais.'); P.xp = n2(P.xp + .6); Game.hud(); }
    if (!(await survive('Armadilha do corredor'))) return 'dead';
  },

  // ---- 11. Mesa dos esqueletos ----
  async jogo() {
    await narr('Três esqueletos em volta de uma mesa. Cartas, dados de osso. Um quarto banco, vazio. Esperando você.');
    await Text.say('ESQUELETO', 'Senta. Dados. Par ganha o dobro. Ímpar, a casa leva.');
    while (true) {
      const opts = [{ label: '[ Apostar 0.5 XP ]', id: .5, disabled: P.xp < .5 }, { label: '[ Apostar tudo ]', id: 'all', cls: 'danger', disabled: P.xp < .2 }, { label: '[ Levantar ]', id: 'n' }];
      const c = await choose(opts);
      if (c === 'n') { await Text.say('ESQUELETO', pick(['Volta quando tiver mais carne.', 'A casa agradece.', 'Covarde. Como o lanterneiro.'])); return; }
      const bet = c === 'all' ? P.xp : c, cheat = P.perception >= 3 && chance(.3);
      if (!SFX.play('dados', .8)) { Audio2.noise(.15, .3, 2000, 2); await wait(300); Audio2.noise(.12, .3, 2400, 2); } else await wait(700);
      const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6), win = (a + b) % 2 === 0 && !(chance(.12) && !cheat);
      if (cheat) await narr('A Lente mostra: o esqueleto da esquerda troca um dado na manga. Você segura o pulso dele.');
      if (win || cheat) {
        P.xp = n2(P.xp + bet); Game.hud();
        await narr(`${a} e ${b}. Par! (+${n2(bet)} XP)`);
        if (!hasItem('dados') && chance(.35)) { addItem('dados'); await Text.say('ESQUELETO', 'Leva os dados. Dão sorte. Pra fugir, principalmente.'); }
      } else { P.xp = n2(Math.max(0, P.xp - bet)); Game.hud(); await narr(`${a} e ${b}. ${(a + b) % 2 ? 'Ímpar.' : 'Par... mas o esqueleto vira um dos dados com o dedo.'} (-${n2(bet)} XP)`); }
    }
  },

  // ---- 12. Cadáver ----
  async cadaver() {
    await narr('Um corpo de bruços, ainda de mochila. Uma faca do lado da mão. Não faz tanto tempo assim.');
    const c = await choose([{ label: '[ Saquear ]', id: 's' }, { label: '[ Fechar os olhos dele ]', id: 'f', cls: 'ghostc' }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'f') {
      await narr('Você vira o corpo e fecha os olhos dele. No bolso, um papel dobrado.');
      const h = pick(HINTS); await narr(`"${h}"`); Game.note(h);
      if (chance(.3)) { P.bag.curativo++; await narr('Ele tinha um curativo guardado. Ele ia querer que fosse seu. (+1)'); }
      return;
    }
    if (c !== 's') return;
    if (chance(.3)) {
      shake(20); await narr('Os dedos dele se fecham no seu pulso. A pele fica azul e transparente.');
      await ghostSay('CADÁVER', 'É meu. Tudo aqui é *meu*.');
      const def = { name: 'Eco do saqueado', kind: 'ghost', hp: n2(CFG.ghost.hpBase + P.depth * .16), weapon: 'Faca enferrujada', dmg: 1, xp: 1.1, firstMove: .1 };
      const r = await Combat.start(def); if (r === 'dead') return 'dead';
      if (r !== 'win') return;
    }
    const roll = Math.random();
    if (roll < .55) await Game.offerWeapon(Game.rollLoot(1), 'Na mochila dele');
    else if (roll < .8) { addItem('dente', 2); P.bag.curativo++; await narr('Na mochila: um curativo e dois dentes de ouro, arrancados de alguém. (+1 curativo, +2 dentes)'); }
    else { addItem('vela'); await narr('Na mochila: só uma vela de cera preta. (+1 vela)'); }
  },

  // ---- 13. Cemitério: lápides com os nomes das tuas runs mortas ----
  tombs() {
    const spots = [[18.5, 60, -4], [30, 63.5, 2], [39.5, 63, -2], [69.5, 59, 3], [12.5, 58, -7], [76.5, 64.5, 4], [44, 57, -1], [48.5, 56, 2]];
    const ds = Memory.data.deaths.slice(-spots.length).reverse();
    $('room-over').innerHTML = `<div class="tomb-names">${ds.map((d, i) => { const [x, y, r] = spots[i];
      return `<span style="left:${x}%;top:${y}%;--r:${r}deg;${i >= 6 ? 'font-size:clamp(6px,.7vw,10px);' : ''}">${(d.name || '...').replace(/</g, '')}<br><small>#${d.run}</small></span>`; }).join('')}</div>`;
  },
  async cemiterio() {
    const ds = Memory.data.deaths;
    await narr('Um cemitério dentro da mina. Cruzes de madeira, lápides tortas. Alguém enterrou essa gente com cuidado.');
    await narr('Você aproxima a luz da lápide mais perto.\nO nome escrito nela é um nome seu.');
    const c = await choose([{ label: '[ Ler as lápides ]', id: 'l', cls: 'ghostc' }, { label: '[ Cavar uma cova ]', id: 'c', cls: 'danger' }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'l') {
      const lines = ds.slice(-4).map(d => `${d.name || '...'} · tentativa #${d.run} · prof. ${d.depth}\n"${d.words}"`);
      for (const l of lines) await narr(l);
      ds.slice(-4).forEach(d => Game.note(d.words));
      await voice(pick(['Eu enterro todos. É o mínimo.', 'Você gosta de ler o próprio nome?']));
      if (P.knowsName || (Memory.data.pages || []).length) await narr('Ele *enterra* todos. Como fez com os Doze.');
    } else if (c === 'c') {
      const d = pick(ds); P.guilt++; P.obedience--;
      await narr(`Você cava com as mãos a cova de "${d.name || '...'}". Lá embaixo, com os seus ossos, a sua arma da tentativa #${d.run}.`);
      if (d.weapon && d.weapon !== 'Soco' && WEAPONS[d.weapon]) await Game.offerWeapon(d.weapon, 'Dos seus próprios ossos');
      else { P.bag.curativo++; await narr('Só pano e osso. Você pega os panos. (+1 curativo)'); }
    }
  },

  // ---- 14. Forja ----
  async forja() {
    await narr('Uma forja antiga, de quando a mina era mina. As brasas ainda estão vivas. Uma bigorna, um martelo.');
    if (chance(.5)) await narr('No cabo do martelo alguém gravou: "A. BRANDT".');
    const cost = () => n2(.8 + P.wpnBonus * 2.5);
    await Modal.open('-=-= FORJA =-=-', () => `Arma: ${P.weapon} (dano ${Game.pDmg()})\nMelhoria atual: +${n2(P.wpnBonus)}\nSua XP: ${n2(P.xp)}`, () => {
      const a = WEAPONS[P.weapon] || {}, it = [
        { label: `[ Afiar: +0.2 de dano — ${cost()} XP ]`, disabled: P.weapon === 'Soco' || P.xp < cost() || P.wpnBonus >= .8, fn: () => { P.xp = n2(P.xp - cost()); P.wpnBonus = n2(P.wpnBonus + .2); Game.hud(); if (!SFX.play('forja', .8)) Audio2.noise(.15, .5, 3500, 4); return `Clang. Clang. ${P.weapon} sai mais afiada.`; } }];
      if (a.uses) it.push({ label: `[ Consertar (${P.wpnUses}/${a.uses} golpes) — 0.4 XP ]`, disabled: P.xp < .4 || P.wpnUses >= a.uses, fn: () => { P.xp = n2(P.xp - .4); P.wpnUses = a.uses; Game.hud(); return 'Remendada. Aguenta mais umas pancadas.'; } });
      if (a.ammo) it.push({ label: `[ Fundir balas (${P.ammo}/${a.ammo}) — 0.8 XP ]`, disabled: P.xp < .8 || P.ammo >= a.ammo, fn: () => { P.xp = n2(P.xp - .8); P.ammo = a.ammo; Game.hud(); return 'Chumbo derretido em forminhas de pedra. Três balas novas.'; } });
      if (ARSENAL[P.weapon] && P.weapon !== 'Soco' && !a.rarity && ARSENAL[P.weapon].tier < 3)
        it.push({ label: '[ Reforjar: vira RARA — 1.6 XP ]', cls: 'ghostc', disabled: P.xp < 1.6, fn: () => { P.xp = n2(P.xp - 1.6); const b = P.wpnBonus; Game.equip(makeWeapon(P.weapon, 'raro')); P.wpnBonus = b; Game.hud(); flash('rgba(255,170,80,.4)', 500); return `Fogo, martelo e água. Agora ela se chama:\n${P.weapon}\n${weaponTraits(P.weapon)}`; } });
      it.push({ label: '[ Sair ]', close: true }); return it;
    });
  },

  // ---- 15. Capela da Boca ----
  async capela() {
    await narr('Bancos de madeira virados pra uma boca enorme esculpida na rocha. Velas pretas. Cheiro de incenso e carne.');
    await voice('Aqui é onde eles me ouvem melhor. Ajoelhe.');
    const c = await choose([{ label: '[ Rezar ]', id: 'r' }, { label: '[ Profanar ]', id: 'p', cls: 'danger' }, { label: '[ Pegar uma vela e sair ]', id: 'v' }]);
    if (c === 'r') {
      P.obedience += 2; heal(3); Audio2.tone(110, 2.5, 'sine', .07, true);
      await narr('Você ajoelha. As palavras saem sozinhas, numa língua que você não conhece. O corpo esquenta. (+3 HP)');
      await voice('*Isso.* Eu sabia que você entendia.');
    } else if (c === 'p') {
      P.obedience -= 2; P.perception = Math.min(4, P.perception + 1); Game.hud();
      shake(22); Audio2.noise(.8, .5, 400, .6);
      await narr('Você chuta as velas e risca um X na boca de pedra. A Lente queima... e enxerga mais. (+1 percepção)');
      await voice('*VOCÊ VAI SE ARREPENDER.*');
      if (chance(.45)) { await narr('Passos. Capuzes. A Congregação veio defender a casa.'); const r = await fight(P.depth >= 6 && chance(.4) ? 'bispo' : 'cultista'); if (r === 'dead') return 'dead'; }
    } else { addItem('vela'); await narr('Cera preta, pavio de cabelo. Acende fácil. (+1 vela)'); }
  },

  // ---- 16. Acampamento ----
  async acampamento() {
    await narr('Um acampamento abandonado. Saco de dormir, latas, cinzas. Na parede, risquinhos contando dias. Muitos dias.');
    const notes = ['"Dia 40. A voz diz que falta pouco. Disse isso no dia 3."', '"Se você leu isso: o mercador é gente boa. Triste, mas gente boa."',
      '"Não durma perto do sino."', '"Eu peguei a coroa. Mentira. Eu quase peguei. Minhas mãos não deixaram."', '"Contei os passos. A mina muda de lugar quando a gente dorme."',
      '"A Lente enxerga o que tá lá. Mas também o que você *quer* que esteja."'];
    const n = pick(notes); await narr(`Num papel preso com uma pedra:\n${n}`); Game.note(n.replace(/"/g, ''));
    const c = await choose([{ label: '[ Descansar (seguro) ]', id: 'd' }, { label: '[ Revirar as coisas ]', id: 'r' }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'd') { const h = n2(P.hpmax * .4); heal(h); flash('rgba(255,175,75,.25)', 450); await narr(`Você dorme. Sem sonhos. Pela primeira vez, sem a voz. (+${h} HP)`); }
    if (c === 'r') { if (chance(.5)) { P.bag.curativo++; await narr('Uma lata com panos e iodo. (+1 curativo)'); } else await Game.offerWeapon(Game.rollLoot(), 'Debaixo do saco de dormir'); }
  },

  // ---- 17. Saída falsa (final secreto) ----
  async saida_falsa() {
    await narr('Um facho de luz desce do teto. Luz de verdade. Raízes descem junto, como uma escada.');
    await voice(`${P.name}. Escute. Você foi bem. Melhor que todos.`);
    await voice('Esqueça o trono. Esta é a saída. *Suba.* Eu te libero.');
    if (P.hints >= 2 || P.caught >= 1) await narr('Algo nos recados dos mortos te incomoda. Ele nunca libera ninguém.');
    const c = await choose([{ label: '[ Subir ]', id: 's', cls: 'special' }, { label: '[ Ficar ]', id: 'f', cls: 'ghostc' }]);
    if (c === 's') { await Story.exitEnding(); return 'end'; }
    P.obedience -= 1; Game.note('A saída que ele oferece é um poço.');
    await voice('...Como quiser. Ela não vai aparecer de novo.');
    await narr('A luz se apaga devagar. As raízes recolhem pro teto.');
  },

  // ---- 18. Porta selada ----
  async porta_selada() {
    await narr('Uma porta redonda de ferro, cruzada de correntes. No lugar da fechadura, um olho de metal. Ele te acompanha.');
    if (!hasItem('chave')) { await narr('Sem chave, não tem o que fazer. A fechadura tem formato de olho.'); if (!P.toldKey) { P.toldKey = true; Game.note('A chave da porta selada tem um olho.'); } await choose([{ label: '[ Seguir ]', id: 1 }]); return; }
    await narr('A chave do olho esquenta na sua mão. As duas pupilas se procuram.');
    const c = await choose([{ label: '[ Abrir: atalho pro trono ]', id: 'a', cls: 'special' }, { label: '[ Abrir: a câmara de Brandt ]', id: 'b', cls: 'ghostc' }, { label: '[ Não agora ]', id: 'n' }]);
    if (c === 'n') return;
    P.items.chave--; if (!SFX.play('correntes', .9)) Audio2.tone(70, 1.5, 'sawtooth', .09, true); shake(14);
    if (c === 'a') { P.depth = CFG.throneDepth - 1; Game.hud(); await narr('As correntes caem. Um túnel reto, descendo. Você sente o cheiro de osso velho.'); await voice('Você *achou* o caminho. Ninguém acha.'); return; }
    await narr('Uma oficina pequena. Mesas, lentes quebradas, desenhos. Num banco, um casaco de engenheiro dobrado.');
    await narr('Num caderno: "O vidro e a coroa vieram do mesmo veio. A lente não acha ouro. A lente acha *ele*. — A.B."');
    Game.note('A Lente e a coroa vieram do mesmo veio.');
    await Game.offerWeapon(makeWeapon('Lâmina de Brandt', 'lendario'), 'Pendurada na parede');
  },

  // ---- 19. Fonte ----
  async fonte() {
    await narr('Uma fonte com um rosto de pedra chorando água preta. A água é morna.');
    const c = await choose([{ label: '[ Beber ]', id: 'b', cls: 'special' }, { label: '[ Lavar o rosto ]', id: 'l' }, { label: '[ Seguir ]', id: 'n' }]);
    if (c === 'l') { heal(1); await narr('Você lava o sangue do rosto. Melhora um pouco. (+1 HP)'); return; }
    if (c !== 'b') return;
    P.hp = P.hpmax; Game.hud(); flash('rgba(40,0,60,.6)', 800);
    await narr('Gosto de ferro e de nada. As feridas fecham todas. (vida cheia)');
    if (chance(.5) && P.perception > 1) { P.perception--; Game.hud(); await narr('Mas a Lente embaça. Algo ficou turvo. (-1 percepção)'); }
    else { P.curse = (P.curse || 0) + 1; P.hpmax = Math.max(4, P.hpmax - 1); P.hp = Math.min(P.hp, P.hpmax); Game.hud(); await narr('Mas algo frio fica no seu peito. Uma maldição pequena. (-1 HP máx)'); }
    await voice('Água da mina. Agora você é um pouco mais *daqui*.');
  },

  // ---- 20. Ponte ----
  async ponte() {
    await narr('Uma ponte de corda sobre um abismo. Metade das tábuas sumiu. Lá embaixo, só escuro.');
    const c = await choose([{ label: '[ Atravessar ]', id: 'a' }, { label: '[ Atravessar com cuidado (−0.3 XP de tempo) ]', id: 'c', disabled: P.xp < .3 }, { label: '[ Pular no escuro ]', id: 'p', cls: 'danger' }]);
    if (c === 'c') { P.xp = n2(P.xp - .3); Game.hud(); if (chance(.9)) { await narr('Tábua por tábua. A corda geme, mas segura.'); return; } }
    if (c === 'p' || chance(.3)) {
      SFX.play('queda', .9) || Audio2.noise(1.2, .4, 300, .5); shake(30); $('blackout').classList.add('on');
      await narr(c === 'p' ? 'Você pula. O estômago sobe. O escuro não acaba.' : 'Uma tábua quebra. Você cai.');
      await wait(900); $('blackout').classList.remove('on');
      hurt(c === 'p' ? 3 : 2); if (!(await survive('Caiu da ponte'))) return 'dead';
      if (P.depth + 1 < CFG.throneDepth) { P.depth++; Game.hud(); }
      await narr(`Você bate na pedra muito mais embaixo. Dói. Mas é mais fundo. (profundidade ${P.depth})`);
      return;
    }
    await narr('Você atravessa sem olhar pra baixo. Do outro lado, as pernas tremem.');
  },

  // ---- 21. Sino ----
  async sino() {
    await narr('Um sino de bronze enorme pendurado sobre um buraco. A corda está ao alcance da mão.');
    await voice('Não toque. Ele chama coisas.');
    const c = await choose([{ label: '[ Tocar o sino ]', id: 't', cls: 'danger' }, { label: '[ Seguir em silêncio ]', id: 'n' }]);
    if (c !== 't') return;
    if (!SFX.play('sino', 1, { exact: true, echo: true })) { Audio2.tone(196, 4, 'triangle', .14, true); Audio2.tone(293, 3.5, 'sine', .06, true); } shake(10);
    await narr('BLÉÉÉÉM. O som desce pela mina inteira. E alguma coisa responde.');
    if (Memory.data.deaths.length && chance(.35)) { await narr('A chama fica azul.'); await Ghost.run(); return 'end'; }
    let pool = Object.entries(CFG.enemies).filter(([k, e]) => e.w > 0 && !e.boss && P.depth >= e.minDepth && P.depth <= (e.maxDepth || 99));
    if (!pool.length) pool = Object.entries(CFG.enemies).filter(([k, e]) => e.w > 0 && !e.boss);
    const key = weighted(pool.map(x => x[0]), pool.map(x => x[1].w)), def = Object.assign({}, CFG.enemies[key]); def.xp = n2(def.xp * 1.6);
    const r = await Combat.start(def); if (r === 'dead') return 'dead';
    if (r === 'win') await narr('Quem chama o perigo aprende mais com ele. (XP extra)');
  },

  // ---- 22. Roleta do Coronel (estilo Buckshot Roulette) ----
  async roleta_coronel() {
    await narr('Um esqueleto de farda de 1897 caído sobre uma mesa de caixotes. Entre vocês, um revólver de seis câmaras e cartuchos soltos.');
    await voice('Dois cartuchos vivos, quatro vazios. O velho jogava sozinho antes de morrer.');
    const chambers = [true, true, false, false, false, false].sort(() => Math.random() - .5);
    let peeked = false;
    while (chambers.length && chambers.some(Boolean)) {
      const live = chambers.filter(Boolean).length, blank = chambers.length - live;
      await narr(`Tambor: ${live} real${live > 1 ? 'is' : ''} · ${blank} vazia${blank !== 1 ? 's' : ''}.`);
      const opts = [
        { label: '[ Puxar o gatilho em você (+1.2 XP se vazio) ]', id: 's' },
        { label: '[ Atirar no oficial ]', id: 'o', cls: 'danger' },
        ...(P.hasLens && P.perception >= 3 && !peeked ? [{ label: '[ Espiar próxima câmara com a Lente ]', id: 'l', cls: 'ghostc' }] : []),
        { label: '[ Levantar e sair ]', id: 'n' }
      ];
      const c = await choose(opts);
      if (c === 'n') return;
      if (c === 'l') {
        peeked = true;
        await narr('A Lente brilha ' + (chambers[0] ? '*vermelho*. A próxima câmara está carregada.' : 'frio. A próxima câmara está vazia.'));
        continue;
      }
      peeked = false;
      const shot = chambers.shift();
      if (c === 's') {
        if (!shot) {
          if (!SFX.play('clique', .85)) Audio2.tone(820, .06, 'square', .04); P.xp = n2(P.xp + 1.2); Game.hud();
          await narr('Clique. Câmara vazia. Suas mãos param de tremer. (+1.2 XP)');
        } else {
          if (!SFX.play('tiro', .9)) Audio2.noise(.35, .7, 1800, .4);
          flash('rgba(255,150,80,.7)', 280, .7); hurt(3);
          await narr('ESTRÔNDOR! O tiro rasga seu ombro e ecoa pela galeria inteira. (-3 HP)');
          if (!(await survive('Roleta do Coronel'))) return 'dead';
        }
      } else {
        if (shot) {
          if (!SFX.play('tiro', .9)) Audio2.noise(.35, .7, 1800, .4);
          flash('rgba(255,225,150,.65)', 260, .6); shake(18);
          await narr('BOOM. A bala estilhaça a mesa e o oficial desaba de vez.');
          await Game.offerWeapon(Game.rollLoot(2), 'Sob a farda rasgada');
          return;
        } else {
          if (!SFX.play('clique', .85)) Audio2.tone(760, .06, 'square', .04); P.xp = n2(Math.max(0, P.xp - .4)); Game.hud();
          await narr('Clique. Vazio. O maxilar do esqueleto parece rir de você. (-0.4 XP)');
        }
      }
    }
    if (chance(.35)) await Game.offerWeapon(makeWeapon('Revólver do Coronel', rollRarity()), 'O oficial solta a arma');
    else { P.xp = n2(P.xp + 1); Game.hud(); await narr('Todas as balas reais já saíram. Você guarda a pólvora que sobrou. (+1 XP)'); }
  },

  // ---- 23. Fenda Viva (push-your-luck estilo Scrap Ooze) ----
  async fenda_viva() {
    const bio = typeof Biome !== 'undefined' ? Biome.current() : 'pedra';
    const tex = { pedra: 'poeira e cacos', catacumba: 'ossos úmidos', inundado: 'lodo preto e gelado', fungo: 'esporos quentes que respiram', magico: 'cacos de vidro e mercúrio', infernal: 'cinza e ferro quente' }[bio] || 'poeira e cacos';
    await narr(`Uma fenda estreita na parede, cheia de ${tex}. Lá no fundo, algo metálico reflete o isqueiro.`);
    let tries = 0, winChance = .35, dmg = 1.0;
    while (true) {
      const c = await choose([
        { label: `[ Enfiar a mão (${Math.round(winChance * 100)}% chance · risco -${dmg} HP) ]`, id: 'r', cls: tries ? 'danger' : '' },
        { label: '[ Puxar a mão e sair ]', id: 'n' }
      ]);
      if (c === 'n') return;
      if (chance(winChance)) {
        if (chance(.65)) await Game.offerWeapon(Game.rollLoot(2), 'Seus dedos fecham em algo duro no fundo da fenda');
        else { addItem('dente', 2); P.bag.curativo++; await narr('Você puxa um punhado do escuro: dois dentes de ouro e um curativo intacto! (+2 dentes, +1 curativo)'); }
        return;
      }
      hurt(dmg);
      await narr(`Algo se fecha e rasga seus dedos lá dentro! (-${dmg} HP) Mas você sentiu metal mais fundo...`);
      if (!(await survive('Algo mordeu na fenda viva'))) return 'dead';
      tries++; winChance = Math.min(.95, winChance + .2); dmg = n2(dmg + .5);
    }
  },

  // ---- 24. A Mãe do Ouro (folclore MG) ----
  async mae_ouro() {
    if (!SPR.sala_mae_ouro) $('room-fig').innerHTML = `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}<circle cx="800" cy="400" r="140" fill="#ffd966" opacity=".28" filter="url(#blur20)"/><circle cx="800" cy="400" r="34" fill="#ffe89c" stroke="#c97a16" stroke-width="4" filter="url(#rough)"/></svg>`;
    await narr('Numa abóbada silenciosa, uma esfera feita de fios de ouro e brasa flutua parada no ar.');
    await narr('Os mineiros antigos chamavam isso de *A Mãe do Ouro*. Ela não abre jazidas pra quem é ganancioso — ela fecha.');
    const canSkip = P.depth + 2 < CFG.throneDepth;
    const c = await choose([
      { label: '[ Pedir o ouro (arma lendária, mas a mina cobra) ]', id: 'g', cls: 'special' },
      { label: '[ Pedir passagem (+2 profundidades ileso) ]', id: 'p', disabled: !canSkip },
      { label: '[ Apagar o isqueiro em respeito ]', id: 'r', cls: 'ghostc' },
      { label: '[ Seguir em silêncio ]', id: 'n' }
    ]);
    if (c === 'g') {
      await Game.offerWeapon(makeWeapon(pick(LOOT(3)), 'lendario'), 'A esfera derrama ouro vivo');
      P.greedyCurse = true; Game.note('Quem rouba o ouro da Mãe do Ouro acorda a fúria da mina.');
      await voice('Você pegou o ouro dela? Que *burrice*. Agora tudo aqui embaixo bate com raiva.');
    } else if (c === 'p') {
      P.depth += 2; Game.hud(); flash('rgba(255,215,120,.45)', 700);
      await narr(`A esfera desliza até uma fenda oculta e abre caminho limpo pra baixo. (profundidade ${P.depth})`);
    } else if (c === 'r') {
      setLight(2); await wait(500);
      P.hp = P.hpmax; P.peekTurns = 2; Game.hud(); setLight(Game.lightR()); flash('rgba(255,220,140,.4)', 600);
      await narr('Você apaga a chama e abaixa a cabeça. A esfera passa por você sem queimar, fechando suas feridas e iluminando os dois próximos caminhos. (Vida cheia + visão por 2 andares)');
    }
  },

  // ---- 25. Gás Grisu / Escuro Total ----
  async gas_grisu() {
    await narr('O ar pesa e tem cheiro de enxofre doce. A chama do seu isqueiro fica alta e azul. Na gaiola pendurada, o canário está morto.');
    await narr('Gás grisu. Qualquer faísca aqui dentro vira incêndio.');
    const opts = [
      { label: '[ Apagar o isqueiro e seguir no breu ]', id: 'd' },
      { label: '[ Correr com a chama acesa ]', id: 'c', cls: 'danger' },
      ...(P.hasLens ? [{ label: '[ Usar a Lente no breu ]', id: 'l', cls: 'ghostc' }] : [])
    ];
    const c = await choose(opts);
    if (c === 'd') {
      setLight(2); $('blackout').classList.add('on');
      await narr('Você fecha o isqueiro. Escuridão absoluta. Só os ouvidos guiam você.');
      await choose([{ label: '[ Seguir o pinga-pinga da água ]', id: 'a' }, { label: '[ Seguir o fio de vento frio ]', id: 'v' }]);
      $('blackout').classList.remove('on'); setLight(Game.lightR());
      P.xp = n2(P.xp + .6); Game.hud();
      await narr('Passo por passo, você sai do bolsão de gás sem uma faísca. (+0.6 XP)');
    } else if (c === 'c') {
      if (chance(.55)) {
        flash('rgba(255,110,20,.85)', 650, .7); shake(26); if (!SFX.play('explosao', .9)) Audio2.noise(.6, .7, 450, .8); hurt(2.5);
        await narr('O grisu explode num clarão azul! O calor derruba você contra a rocha. (-2.5 HP)');
        if (!(await survive('Explosão de gás grisu'))) return 'dead';
      } else {
        P.bag.curativo++; P.xp = n2(P.xp + .8); Game.hud();
        await narr('Você dispara antes do gás pegar fogo e ainda agarra um estojo caído na saída! (+1 curativo, +0.8 XP)');
      }
    } else {
      setLight(2); await wait(450); setLight(Game.lightR());
      P.xp = n2(P.xp + .9); P.bag.curativo++; Game.hud();
      await narr('Você apaga o fogo e segue apenas o risco violeta da Lente. Passa limpo e encontra um curativo intacto junto à gaiola. (+0.9 XP, +1 curativo)');
    }
  },

  // ---- 26. Mesa de Brandt (estilo Inscryption) ----
  async mesa_brandt() {
    await narr('Uma bancada de engenheiro escondida num nicho. Lentes lascadas, compassos finos de osso, panos manchados e desenhos de olhos humanos.');
    await voice('O velho Brandt operava os mineiros aqui quando ficava sem dinheiro. Não toque nisso.');
    const c = await choose([
      { label: '[ Cravar o foco no osso (Percepção 4 + vê todo blefe · -luz) ]', id: 'f', cls: 'ghostc', disabled: P.perfectLens },
      { label: '[ Temperar arma no sangue (+35% dano · -2 HP máx) ]', id: 'b', cls: 'danger', disabled: P.hpmax <= 5 },
      { label: '[ Polir a Lente (1.2 XP: limpa maldições +1 percepção) ]', id: 'p', cls: 'special', disabled: P.xp < 1.2 },
      { label: '[ Não mexer nas ferramentas ]', id: 'n' }
    ]);
    if (c === 'f') {
      hurt(1); if (!(await survive('Cirurgia na mesa de Brandt'))) return 'dead';
      P.perception = 4; P.perfectLens = true; P.lightBonus -= 14; Game.hud();
      await narr('As pinças encaixam o aro direto no osso da órbita. Sua chama parece menor, mas nenhuma criatura consegue mais mentir pra você. (Percepção 4, detecta todo blefe, -luz)');
    } else if (c === 'b') {
      P.hpmax -= 2; P.hp = Math.min(P.hp, P.hpmax); P.dmgMult = n2(P.dmgMult * 1.35); Game.hud();
      flash('rgba(160,0,0,.6)', 500); Audio2.hit(1.1);
      await narr('Você banha a arma na mistura química de Brandt com o próprio sangue. (+35% dano, -2 HP máx)');
    } else if (c === 'p') {
      P.xp = n2(P.xp - 1.2); P.curse = 0; P.greedyCurse = false; P.perception = Math.min(4, P.perception + 1); Game.hud();
      flash('rgba(190,150,255,.45)', 550);
      await narr('Você limpa o vidro nos panos de cera. A névoa pesada da mina sai dos ombros. (+1 percepção, maldições limpas)');
    }
  },

  // ---- 27. Fogueira Falsa ----
  async fogueira_falsa() {
    if (!SPR.sala_fogueira_falsa && SPR.fogueira) { const im = $('room-img'); if (im) im.style.filter = 'hue-rotate(180deg) brightness(.85) contrast(1.12)'; }
    await narr('Uma fogueira acesa no meio da galeria. Só que a fumaça não sobe: ela escorre pelo chão. E há pegadas molhadas sumindo atrás das pedras.');
    const c = await choose([
      { label: '[ Descansar mesmo assim ]', id: 'd' },
      { label: '[ Atiçar o fogo pra revelar as sombras ]', id: 'a', cls: 'special' },
      { label: '[ Roubar uma brasa (+luz permanente) ]', id: 'r', cls: 'ghostc' },
      { label: '[ Afastar-se devagar ]', id: 'n' }
    ]);
    if (c === 'd') {
      if (chance(.5)) {
        const h = n2(P.hpmax * .5); heal(h); flash('rgba(255,175,75,.3)', 450);
        await narr(`Dessa vez não havia ninguém. Você descansa junto às brasas frias. (+${h} HP)`);
      } else {
        hurt(1.5); await narr('Quando você fecha os olhos, dedos gelados agarram seu tornozelo! (-1.5 HP)');
        if (!(await survive('Emboscada na fogueira falsa'))) return 'dead';
        const r = await Combat.start(Object.assign({}, CFG.enemies[chance(.5) ? 'cego_lamparina' : 'imitador']));
        if (r === 'dead') return 'dead';
      }
    } else if (c === 'a') {
      flash('rgba(255,210,120,.7)', 550); Audio2.lighter();
      await narr('Você joga óleo nas brasas! O clarão cega o que estava agachado atrás das pedras.');
      const r = await Combat.start(Object.assign({}, CFG.enemies[chance(.5) ? 'cego_lamparina' : 'imitador'], { preStun: true }));
      if (r === 'dead') return 'dead';
      if (r === 'win') await Game.offerWeapon(Game.rollLoot(1), 'Caído junto às cinzas');
    } else if (c === 'r') {
      P.lightBonus += 8; P.obedience -= 1; Game.hud(); Audio2.lighter();
      await narr('Você guarda uma brasa estranha numa lata furada. A chama quase não aquece, mas clareia muito longe. (+luz permanente)');
      await voice('Apague isso. Essa brasa não é sua.');
    }
  }
};
