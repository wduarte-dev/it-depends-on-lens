/* IT DEPENDS ON LENS — config: balanceamento, inimigos, armas, falas de combate */
// ---------- 1. CFG: mexa aqui pra balancear ----------
const CFG = {
  player: { hp: 12, firstMove: 0, reaction: 0.35, power: 1.35 },   // power: multiplica todo dano do jogador (lutas mais curtas)      // new_combat_model.py
  throneDepth: 21,                                       // profundidade do trono de ossos (expansão 20+)
  lensAcc:   [0, 0.62, 0.74, 0.84, 0.90],                // chance da Lente acertar, por percepção
  falseGlow: 0.35,                                       // quanto do erro vira brilho falso
  fleeChance: 0.5,
  // enemy.py só tem o rato; os outros foram recriados com as armas do items.py. w = peso, minDepth = profundidade mínima
  enemies: {
    rat:      { name: 'Rato selvagem',   hp: 3,   weapon: 'Mordida fraca',    xp: 0.5, firstMove: 0.1,  kind: 'rat',    w: 40, minDepth: 1, maxDepth: 5, biomes: ['pedra'],
                sprite: { idle: 'rato', attack: 'rato_ataque', dodge: 'rato_desvio', taunt: 'rato_provoca' } },
    morcego:  { name: 'Morcego gigante', hp: 2,   weapon: 'Mordida rápida',   xp: 0.6, firstMove: 0.35, kind: 'bat',    w: 22, minDepth: 2, maxDepth: 9, biomes: ['pedra', 'inundado'], sprite: 'morcego' },
    ratazana: { name: 'Ratazana',        hp: 5,   weapon: 'Mordida forte',    xp: 0.9, firstMove: 0.1,  kind: 'rat',    w: 22, minDepth: 3, maxDepth: 11, biomes: ['pedra', 'inundado'], sprite: 'ratazana' },
    goblin:   { name: 'Goblin',          hp: 4.5, weapon: 'Faca enferrujada', xp: 1.1, firstMove: 0.2,  kind: 'goblin', w: 18, minDepth: 4, maxDepth: 14, biomes: ['pedra', 'catacumba'], sprite: 'goblin' },
    orc:      { name: 'Orc',             hp: 8,   weapon: 'Testadora',        xp: 2.5, firstMove: 0,    kind: 'orc',    w: 10, minDepth: 9, maxDepth: 20, biomes: ['infernal', 'catacumba'], sprite: 'orc' },
    // Novos (só têm a pose idle: ataque/esquiva/provocação/sangue são feitos por código). nm = como o texto chama ele
    aranha:      { name: 'Aranha da caverna', nm: 'a aranha',      hp: 4,   weapon: 'Presas',          xp: 1.0, firstMove: .25, kind: 'beast', w: 14, minDepth: 4, maxDepth: 16, biomes: ['fungo', 'pedra'], sprite: 'aranha' },
    verme:       { name: 'Verme cego',        nm: 'o verme',       hp: 5,   weapon: 'Anéis de dentes', xp: 1.0, firstMove: .05, kind: 'thing', w: 12, minDepth: 5, maxDepth: 17, biomes: ['fungo', 'pedra'], sprite: 'verme' },
    cao:         { name: 'Cão sem pele',      nm: 'o cão',         hp: 3,   weapon: 'Mordida fraca',   xp: .9,  firstMove: .4,  kind: 'beast', w: 14, minDepth: 2, maxDepth: 8, biomes: ['pedra', 'catacumba'], sprite: 'cao' },
    esqueleto:   { name: 'Esqueleto',         nm: 'o esqueleto',   hp: 4.5, weapon: 'Espada lascada',  xp: 1.2, firstMove: .15, kind: 'human', w: 14, minDepth: 4, maxDepth: 18, biomes: ['catacumba'], sprite: 'esqueleto', drop: 'Espada quebrada' },
    mineiro:     { name: 'Mineiro dos Doze',  nm: 'o mineiro',     hp: 4.5, weapon: 'Picareta',        xp: 1.2, firstMove: .1,  kind: 'human', w: 14, minDepth: 4, maxDepth: 18, biomes: ['catacumba', 'pedra'], sprite: 'mineiro', drop: 'Picareta velha', special: 'name' },
    sanguessuga: { name: 'Sanguessuga',       nm: 'a sanguessuga', hp: 3.5, weapon: 'Sucção',          xp: .8,  firstMove: .1,  kind: 'thing', w: 10, minDepth: 4, maxDepth: 16, biomes: ['inundado', 'fungo'], sprite: 'sanguessuga', special: 'leech' },
    toupeira:    { name: 'Homem-toupeira',    nm: 'o homem-toupeira', hp: 5, weapon: 'Garras',         xp: 1.3, firstMove: .1,  kind: 'beast', w: 10, minDepth: 5, maxDepth: 17, biomes: ['pedra', 'infernal'], sprite: 'toupeira' },
    sapo:        { name: 'Sapo albino',       nm: 'o sapo',        hp: 5.5, weapon: 'Língua',          xp: 1.2, firstMove: .3,  kind: 'beast', w: 10, minDepth: 6, maxDepth: 18, biomes: ['inundado', 'fungo'], sprite: 'sapo' },
    limo:        { name: 'Limo de piche',     nm: 'o limo',        hp: 6,   weapon: 'Ácido',           xp: 1.4, firstMove: 0,   kind: 'thing', w: 9,  minDepth: 7, maxDepth: 19, biomes: ['inundado', 'fungo'], sprite: 'limo', special: 'nofist' },
    cultista:    { name: 'Cultista da Boca',  nm: 'o cultista',    hp: 4.5, weapon: 'Adaga curva',     xp: 1.4, firstMove: .2,  kind: 'human', w: 12, minDepth: 5, maxDepth: 19, biomes: ['catacumba', 'magico', 'infernal'], sprite: 'cultista', drop: 'Adaga de cultista', special: 'sermon' },
    centopeia:   { name: 'Centopeia',         nm: 'a centopeia',   hp: 4.5, weapon: 'Pinças',          xp: 1.4, firstMove: .3,  kind: 'beast', w: 10, minDepth: 8, maxDepth: 20, biomes: ['fungo'], sprite: 'centopeia' },
    carnical:    { name: 'Carniçal',          nm: 'o carniçal',    hp: 5,   weapon: 'Garras afiadas',  xp: 1.6, firstMove: .3,  kind: 'beast', w: 10, minDepth: 7, maxDepth: 20, biomes: ['catacumba', 'infernal'], sprite: 'carnical' },
    sombra:      { name: 'Sombra',            nm: 'a sombra',      hp: 3.5, weapon: 'Toque frio',      xp: 1.5, firstMove: .35, kind: 'thing', w: 9,  minDepth: 7, maxDepth: 20, biomes: ['magico', 'catacumba'], sprite: 'sombra', special: 'shadow' },
    afogado:     { name: 'Afogado',           nm: 'o afogado',     hp: 5,   weapon: 'Abraço',          xp: 1.3, firstMove: .05, kind: 'human', w: 10, minDepth: 6, maxDepth: 19, biomes: ['inundado'], sprite: 'afogado' },
    olho:        { name: 'Olho',              nm: 'o olho',        hp: 2.5, weapon: 'Olhar',           xp: 1.2, firstMove: .4,  kind: 'thing', w: 8,  minDepth: 8, maxDepth: 20, biomes: ['magico'], sprite: 'olho', special: 'eye' },
    lagarto:     { name: 'Lagarto cego',      nm: 'o lagarto',     hp: 5.5, weapon: 'Mordida cega',    xp: 1.5, firstMove: .2,  kind: 'beast', w: 10, minDepth: 9, maxDepth: 20, biomes: ['infernal', 'fungo'], sprite: 'lagarto' },
    bispo:       { name: 'Bispo da Boca',     nm: 'o bispo',       hp: 5.5, weapon: 'Incensário',      xp: 2.0, firstMove: .15, kind: 'human', w: 6,  minDepth: 9, maxDepth: 20, biomes: ['catacumba', 'infernal'], sprite: 'bispo', special: 'sermon' },
    enxame:      { name: 'Enxame',            nm: 'o enxame',      hp: 4,   weapon: 'Mil mordidas',    xp: 1.4, firstMove: .45, kind: 'thing', w: 9,  minDepth: 7, maxDepth: 19, biomes: ['fungo', 'inundado'], sprite: 'enxame' },
    caranguejo:  { name: 'Caranguejo de ossos', nm: 'o caranguejo', hp: 6,  weapon: 'Pinça de osso',   xp: 1.8, firstMove: .05, kind: 'beast', w: 8,  minDepth: 10, maxDepth: 20, biomes: ['infernal', 'catacumba'], sprite: 'caranguejo' },
    faminto:     { name: 'Faminto',           nm: 'o faminto',     hp: 7,   weapon: 'Soco brutal (x3)', xp: 2.2, firstMove: 0,  kind: 'human', w: 6,  minDepth: 11, maxDepth: 20, biomes: ['infernal'], sprite: 'faminto' },
    rainha_aranha: { name: 'Rainha-Aranha',   nm: 'a rainha',      hp: 9,   weapon: 'Veneno',          xp: 3.0, firstMove: .25, kind: 'beast', w: 4,  minDepth: 10, maxDepth: 20, biomes: ['fungo'], sprite: 'rainha_aranha', boss: true },
    capataz:     { name: 'Capataz Bento Ferraz', nm: 'o capataz',  hp: 9,   weapon: 'Marreta',         xp: 3.0, firstMove: .05, kind: 'human', w: 4,  minDepth: 10, maxDepth: 20, biomes: ['catacumba', 'pedra'], sprite: 'capataz', boss: true, drop: 'Marreta do capataz' },
    // Lutas diferentes da expansão (biomas novos + mecânicas únicas)
    carrasco:       { name: 'O Carrasco', nm: 'o carrasco',  hp: 8, weapon: 'Foice do carrasco', xp: 2.6, firstMove: .1, kind: 'human', w: 7, minDepth: 4, maxDepth: 20, biomes: ['pedra', 'catacumba', 'inundado'], sprite: 'carrasco', special: 'hunter', drop: 'Foice de picareta' },
    cego_lamparina: { name: 'Cego da Lamparina', nm: 'o cego',      hp: 6.5, weapon: 'Gancho de ferro',  xp: 2.0, firstMove: .25, kind: 'human', w: 12, minDepth: 3, maxDepth: 15, biomes: ['pedra', 'catacumba', 'inundado'], sprite: 'cego_lamparina', special: 'lightfight', drop: 'Lanterna cega' },
    afogado_mare:   { name: 'Afogado da Maré',   nm: 'o afogado da maré', hp: 7.5, weapon: 'Corrente submersa', xp: 2.4, firstMove: .15, kind: 'thing', w: 14, minDepth: 6, maxDepth: 20, biomes: ['inundado'], sprite: 'afogado_mare', special: 'tide' },
    espelho_vivo:   { name: 'Espelho Vivo',      nm: 'o espelho',   hp: 7.0, weapon: 'Reflexo cortante', xp: 2.6, firstMove: .2,  kind: 'thing', w: 14, minDepth: 8, maxDepth: 20, biomes: ['magico'], sprite: 'espelho_vivo', special: 'mirror' },
    gigante_fungo:  { name: 'Colosso de Esporos', nm: 'o colosso',  hp: 11.0, weapon: 'Punho de raiz',   xp: 3.5, firstMove: .05, kind: 'beast', w: 5,  minDepth: 9, maxDepth: 20, biomes: ['fungo'], sprite: 'gigante_fungo', boss: true, special: 'duo', drop: 'Foice de esporos' },
    sino_brasa:     { name: 'O Sino de Brasa',   nm: 'o sino',      hp: 11.5, weapon: 'Badalo incandescente', xp: 4.0, firstMove: .1, kind: 'thing', w: 5, minDepth: 13, maxDepth: 20, biomes: ['infernal'], sprite: 'sino_brasa', boss: true, special: 'ember', drop: 'Martelo de forja' },
    // Só aparecem por evento (w: 0)
    imitador:    { name: 'Imitador',          nm: 'o imitador',    hp: 5,   weapon: 'Boca vertical',   xp: 1.8, firstMove: .2,  kind: 'thing', w: 0, minDepth: 99, sprite: 'imitador' },
    mimico:      { name: 'Baú mímico',        nm: 'o baú',         hp: 5,   weapon: 'Dentes de baú',   xp: 1.6, firstMove: .3,  kind: 'thing', w: 0, minDepth: 99, sprite: { idle: 'bau_mimico', attack: 'bau_mimico_aberto', taunt: 'bau_mimico_aberto' } },
    guardiao:    { name: 'Guardião de Ossos', nm: 'o guardião',    hp: 10,  weapon: 'Lança de fêmures', xp: 4.0, firstMove: .1, kind: 'human', w: 0, minDepth: 99, sprite: 'guardiao', boss: true },
    eco_faminto: { name: 'Eco Faminto',       nm: 'o eco faminto', hp: 9,   weapon: 'Muitas mãos',     xp: 4.0, firstMove: .2,  kind: 'thing', w: 0, minDepth: 99, sprite: 'eco_faminto', boss: true }
  },
  bluff: { base: .1, perDepth: .015, boss: .04, lensSees: .45 }, // chance do inimigo fingir (pista de outra intenção); com percepção >= 3 a Lente às vezes denuncia
  firstMoveSpread: 2,   // chance de agir primeiro = 0.5 + (seu firstMove - o dele) * isto (antes era sempre o mais rápido)
  manName: 'Elias',     // o nome do homem preso no trono (ponta solta: troque à vontade)
  voiceLieStart: 4,     // a partir desta profundidade a Voz começa a mentir sobre o que tem nas entradas
  ghost: { hpBase: 2.4, hpPerDepth: 0.14, dmgScale: 0.6, xp: 1.0, firstMove: 0.05 }, // fantasma herda a arma, mas enfraquecida
  campHeal: { mults: [0.1, 0.2, 0.3, 0.4, 0.5], w: [55.4, 20.8, 11.1, 7.2, 5.5] }, // campfire.py
  roomWeights: { combat: 34, chest: 11, campfire: 11, shop: 9, npc: 9, ghost: 9, empty: 5, special: 28 },
  voiceSave: true,              // a Voz te salva da morte 1x por run (se você obedece)
  voiceHelpAgainstAdvice: 0.75  // chance da Voz ajudar quando você escolhe o caminho que ela desaconselhou
};

const WEAPONS = {
  'Soco':              { dmg: 0.50 },
  'Espada quebrada':   { dmg: 0.65 },
  'Bastão de madeira': { dmg: 0.80 },
  'Mordida fraca':     { dmg: 1.5 },
  'Mordida forte':     { dmg: 2.1 },    // items.py diz 0.30 (menor que a fraca?!): parece typo, conferir
  'Soco brutal':       { dmg: 0.65 },
  'Testadora':         { dmg: 3.4 },
  'Mordida rápida':    { dmg: 1.10 },   // novo
  'Faca enferrujada':  { dmg: 1.40 },   // novo
  // armas dos inimigos novos
  'Presas': { dmg: 1.6 }, 'Anéis de dentes': { dmg: 1.3 }, 'Espada lascada': { dmg: 1.2 }, 'Picareta': { dmg: 1.5 }, 'Sucção': { dmg: .9 },
  'Garras': { dmg: 1.4 }, 'Língua': { dmg: 1.1 }, 'Ácido': { dmg: .8 }, 'Adaga curva': { dmg: 1.5 }, 'Pinças': { dmg: 1.7 }, 'Garras afiadas': { dmg: 1.8 },
  'Toque frio': { dmg: 1.5 }, 'Abraço': { dmg: 1.4 }, 'Olhar': { dmg: 1.2 }, 'Boca vertical': { dmg: 2.0 }, 'Mordida cega': { dmg: 1.6 }, 'Incensário': { dmg: 1.4 },
  'Mil mordidas': { dmg: 1.0 }, 'Pinça de osso': { dmg: 1.6 }, 'Soco brutal (x3)': { dmg: 1.95 }, 'Veneno': { dmg: 2.2 }, 'Marreta': { dmg: 2.6 },
  'Lança de fêmures': { dmg: 2.6 }, 'Muitas mãos': { dmg: 2.4 }, 'Dentes de baú': { dmg: 1.7 },
  'Gancho de ferro': { dmg: 1.5 }, 'Foice do carrasco': { dmg: 1.9 }, 'Corrente submersa': { dmg: 1.7 }, 'Reflexo cortante': { dmg: 1.8 }, 'Punho de raiz': { dmg: 2.3 }, 'Badalo incandescente': { dmg: 2.5 }
};
// ---------- Arsenal do JOGADOR (roguelike: cada arma tem um traço) ----------
// tier: 1 raso, 2 meio, 3 raro. icon: 0-7 itens, 8-15 itens_2, 16-23 itens_3, 24-31 itens_4, 32-39 itens_5. hand: sprite mao_<hand>
// traços: fm (agir primeiro), react (contra-ataque na esquiva), bleed (chance de sangrar), crit (chance x2), stun (chance de atordoar),
//         leech (cura % do dano), uses (quebra), selfDmg (amaldiçoada), vs {kind: mult}, light (luz extra), ammo (balas, depois vira coronhada)
const ARSENAL = {
  'Soco':              { tier: 0, hand: 'punho', desc: 'Suas mãos. Sempre com você.' },
  'Espada quebrada':   { tier: 1, icon: 3,  hand: 'espada', crit: .1, desc: 'Metade de uma espada. A metade que corta.' },
  'Bastão de madeira': { tier: 1, icon: 4,  hand: 'porrete', stun: .1, desc: 'Pesado, honesto.' },
  'Faca de cozinha':   { tier: 1, dmg: .6,  icon: 16, hand: 'faca', bleed: .3, desc: 'Enferrujada. A ferrugem também machuca.' },
  'Pedra afiada':      { tier: 1, dmg: .75, icon: 17, hand: 'pedra', uses: 6, desc: 'Lasca na terceira pancada. Ou na sexta.' },
  'Soco-inglês de osso': { tier: 1, dmg: .6, icon: 18, hand: 'socoingles', fm: .15, desc: 'Leve. Você bate antes.' },
  'Tocha':             { tier: 1, dmg: .55, icon: 19, hand: 'tocha', vs: { beast: 1.7 }, light: 8, desc: 'Bichos odeiam fogo.' },
  'Corrente de mina':  { tier: 1, dmg: .75, icon: 20, hand: 'corrente', react: .12, desc: 'Gira e mantém tudo longe.' },
  'Picareta velha':    { tier: 2, dmg: .95, icon: 21, hand: 'picareta', crit: .15, desc: 'Ferramenta dos Doze.' },
  'Adaga de cultista': { tier: 2, dmg: .9,  icon: 22, hand: 'adaga', bleed: .35, desc: 'O cabo tem uma boca entalhada.' },
  'Lança de costela':  { tier: 2, dmg: .9,  icon: 23, hand: 'lanca', fm: .12, desc: 'Alcance. Você acerta de longe.' },
  'Fêmur afiado':      { tier: 2, dmg: 1.0, icon: 24, hand: 'femur', vs: { human: 1.5 }, desc: 'Osso contra osso.' },
  'Machadinha':        { tier: 2, dmg: 1.0, icon: 25, hand: 'machado', bleed: .2, desc: 'Racha lenha. Racha o resto.' },
  'Martelo de forja':  { tier: 2, dmg: 1.1, icon: 26, hand: 'marreta', stun: .2, fm: -.08, desc: 'Atordoa. Mas é lento.' },
  'Foice de esporos':  { tier: 2, dmg: .9,  icon: 27, hand: 'foice', bleed: .45, desc: 'Os esporos entram na ferida.' },
  'Estilingue de tendão': { tier: 2, dmg: .7, icon: 28, hand: 'estilingue', fm: .3, crit: .1, desc: 'Sempre primeiro.' },
  'Pá de mineiro':     { tier: 2, dmg: .9,  icon: 29, hand: 'haste', react: .18, desc: 'Escudo improvisado.' },
  'Incensário':        { tier: 2, dmg: .85, icon: 30, hand: 'incensario', leech: .3, vs: { thing: 1.3 }, desc: 'A fumaça te devolve o fôlego.' },
  'Navalha':           { tier: 2, dmg: .8,  icon: 31, hand: 'faca', crit: .3, desc: 'Ou nada, ou tudo.' },
  'Marreta do capataz': { tier: 3, dmg: 1.35, icon: 32, hand: 'marreta', stun: .3, fm: -.15, desc: 'De Bento Ferraz. Ainda tem sangue.' },
  'Presa da Rainha':   { tier: 3, dmg: 1.1, icon: 33, hand: 'adaga', bleed: .55, desc: 'O veneno não para.' },
  'Mão do Eco':        { tier: 3, dmg: 1.2, icon: 34, hand: 'eco', leech: .4, vs: { thing: 1.4 }, desc: 'Fria. Ela segura de volta.' },
  'Lâmina de Brandt':  { tier: 3, dmg: 1.2, icon: 35, hand: 'lamina', crit: .25, react: .1, desc: 'Latão gravado com lentes. O engenheiro fez duas coisas.' },
  'Revólver do Coronel': { tier: 3, dmg: 2.6, icon: 36, hand: 'revolver', ammo: 3, fm: .2, desc: '1897. Três balas. Depois, só coronhada.' },
  'Lanterna de Elias': { tier: 3, dmg: .7,  icon: 37, hand: 'lanterna', vs: { thing: 1.8, ghost: 2 }, light: 14, desc: 'A luz que ele carregava.' },
  'Dinamite':          { tier: 2, dmg: 4.5, icon: 38, hand: 'dinamite', uses: 1, desc: 'Um golpe só. Faz valer.' },
  'Picareta de ouro':  { tier: 3, dmg: 1.45, icon: 39, hand: 'picareta', selfDmg: .15, crit: .15, desc: 'O ouro da mina. Ele cobra.' },
  // folha itens_6
  'Picareta dos Doze':   { tier: 2, dmg: 1.0, icon: 40, hand: 'picareta', vs: { human: 1.3 }, desc: 'Tem doze riscos no cabo.' },
  'Adaga da Boca':       { tier: 2, dmg: .85, icon: 41, hand: 'adaga', leech: .2, bleed: .2, desc: 'A boca no cabo morde também.' },
  'Fêmur rachado':       { tier: 1, dmg: .7,  icon: 42, hand: 'femur', stun: .12, uses: 8, desc: 'Ainda aguenta umas pancadas.' },
  'Marreta ensanguentada': { tier: 2, dmg: 1.2, icon: 43, hand: 'marreta', stun: .15, fm: -.1, desc: 'O sangue não é de bicho.' },
  'Espada do esqueleto': { tier: 2, dmg: .95, icon: 44, hand: 'espada', crit: .12, react: .06, desc: 'O dono não precisa mais.' },
  'Lança de osso':       { tier: 1, dmg: .75, icon: 45, hand: 'haste', fm: .1, desc: 'Leve e comprida.' },
  'Faca do goblin':      { tier: 1, dmg: .65, icon: 46, hand: 'faca', bleed: .2, fm: .08, desc: 'Pequena, suja, rápida.' },
  'Soco-inglês de ferro': { tier: 2, dmg: .8, icon: 47, hand: 'socoingles', fm: .12, stun: .08, desc: 'Ferro frio nos nós dos dedos.' },
  'Foice de picareta':   { tier: 3, dmg: 1.3, icon: 27, hand: 'foice_grande', bleed: .35, crit: .1, desc: 'Do carrasco. Corta quem foge e quem fica.' },
  'Lanterna cega':       { tier: 2, dmg: .9, icon: 37, hand: 'lanterna', light: 10, vs: { thing: 1.4 }, desc: 'Quase apagada, mas enxerga o que foge da luz.' }
};
for (const k in ARSENAL) WEAPONS[k] = Object.assign({ dmg: (WEAPONS[k] || {}).dmg || .5 }, ARSENAL[k], ARSENAL[k].dmg ? { dmg: ARSENAL[k].dmg } : {});
const LOOT = t => Object.keys(ARSENAL).filter(k => ARSENAL[k].tier === t);
// ---------- Raridade: Comum / Raro (1 afixo) / Lendário (2 afixos, +15% dano). O nome carrega os afixos, então o mesmo nome = mesmos stats ----------
const RARITY = { comum: { label: 'Comum', cls: '' }, raro: { label: 'Raro', cls: 'ghostc' }, lendario: { label: 'Lendário', cls: 'special' } };
const AFFIX = {
  'do Corte':    a => { a.dmg = n2(a.dmg * 1.2); },
  'da Sede':     a => { a.leech = n2((a.leech || 0) + .15); },
  'do Vento':    a => { a.fm = n2((a.fm || 0) + .12); },
  'da Ruína':    a => { a.crit = n2((a.crit || 0) + .15); },
  'do Trovão':   a => { a.stun = n2((a.stun || 0) + .15); },
  'da Ferida':   a => { a.bleed = n2((a.bleed || 0) + .25); },
  'da Vigília':  a => { a.react = n2((a.react || 0) + .12); },
  'dos Doze':    a => { a.vs = Object.assign({}, a.vs, { human: Math.max(1.4, (a.vs || {}).human || 0) }); },
  'da Fogueira': a => { a.vs = Object.assign({}, a.vs, { beast: Math.max(1.4, (a.vs || {}).beast || 0) }); a.light = (a.light || 0) + 4; },
  'da Lente':    a => { a.vs = Object.assign({}, a.vs, { thing: Math.max(1.4, (a.vs || {}).thing || 0) }); },
  'do Eco':      a => { a.vs = Object.assign({}, a.vs, { ghost: Math.max(1.7, (a.vs || {}).ghost || 0) }); },
  'do Ouro':     a => { a.dmg = n2(a.dmg * 1.4); a.selfDmg = n2((a.selfDmg || 0) + .08); },
  'Eterna':      a => { delete a.uses; }   // só sorteia em arma frágil
};
function rollRarity(bonus = 0) { const d = (P ? P.depth : 1) + bonus; return weighted(['comum', 'raro', 'lendario'], [Math.max(25, 76 - d * 2.2), 20 + d * 1.4, 2 + d * .9]); }
function makeWeapon(base, rarity) {
  if (!rarity || rarity === 'comum' || !ARSENAL[base] || base === 'Soco') return base;
  const pool = Object.keys(AFFIX).filter(k => k !== 'Eterna' || ARSENAL[base].uses).sort(() => Math.random() - .5);
  const affs = pool.slice(0, rarity === 'lendario' ? 2 : 1).sort();
  const name = base + ' ' + affs.map(x => x === 'Eterna' ? 'eterna' : x).join(' e ') + (rarity === 'lendario' ? ' ★' : '');
  if (!WEAPONS[name]) {
    const a = JSON.parse(JSON.stringify(WEAPONS[base])); affs.forEach(x => AFFIX[x](a));
    if (rarity === 'lendario') a.dmg = n2(a.dmg * 1.15);
    WEAPONS[name] = Object.assign(a, { base, rarity });
  }
  return name;
}
// arma rara/lendária é criada na hora (makeWeapon) e só vive na memória: depois de recarregar (CONTINUAR, eco de outra run)
// ela não existe em WEAPONS e a luta quebrava. Reconstrói pelo nome ("Base afixo e afixo ★"), que já diz tudo.
function ensureWeapon(name) {
  if (!name || WEAPONS[name]) return name;
  const base = Object.keys(ARSENAL).filter(b => name.startsWith(b + ' ')).sort((a, b) => b.length - a.length)[0];
  if (!base) { WEAPONS[name] = Object.assign({}, WEAPONS.Soco); return name; }
  const leg = / ★$/.test(name), affs = name.slice(base.length + 1).replace(/ ★$/, '').split(' e ').map(x => x === 'eterna' ? 'Eterna' : x).filter(x => AFFIX[x]);
  const a = JSON.parse(JSON.stringify(WEAPONS[base])); affs.forEach(x => AFFIX[x](a)); if (leg) a.dmg = n2(a.dmg * 1.15);
  WEAPONS[name] = Object.assign(a, { base, rarity: leg ? 'lendario' : affs.length ? 'raro' : undefined });
  return name;
}
function weaponTraits(w) { // texto curto dos traços pra UI
  const a = WEAPONS[w] || {}, o = [];
  if (a.rarity) o.push(RARITY[a.rarity].label.toUpperCase());
  if (a.bleed) o.push(`sangra ${Math.round(a.bleed * 100)}%`); if (a.crit) o.push(`crítico ${Math.round(a.crit * 100)}%`);
  if (a.stun) o.push(`atordoa ${Math.round(a.stun * 100)}%`); if (a.fm > 0) o.push('rápida'); if (a.fm < 0) o.push('lenta');
  if (a.react) o.push('defensiva'); if (a.leech) o.push('vampira'); if (a.uses) o.push(`frágil (${a.uses})`);
  if (a.ammo) o.push(`${a.ammo} balas`); if (a.selfDmg) o.push('amaldiçoada');
  if (a.vs) o.push('forte contra ' + Object.keys(a.vs).map(k => ({ beast: 'bichos', human: 'mortos', thing: 'coisas', ghost: 'ecos' })[k]).join('/'));
  return o.join(' · ');
}
const isRare = w => (WEAPONS[w] || {}).rarity === 'raro', isLeg = w => (WEAPONS[w] || {}).rarity === 'lendario' || (WEAPONS[w] || {}).tier === 3;

for (const k in CFG.enemies) CFG.enemies[k].key = k;
Object.assign(CFG.enemies.rat, { maxDepth: 5 }); Object.assign(CFG.enemies.morcego, { maxDepth: 9 });
CFG.enemies.rainha_aranha.drop = 'Presa da Rainha'; CFG.enemies.eco_faminto.drop = 'Mão do Eco'; CFG.enemies.carnical.drop = 'Fêmur afiado';
CFG.enemies.faminto.drop = 'Martelo de forja'; CFG.enemies.guardiao.drop = null; CFG.enemies.esqueleto.drop = 'Espada do esqueleto';
CFG.enemies.goblin.drop = 'Faca do goblin'; CFG.enemies.mineiro.drop = 'Picareta dos Doze'; CFG.enemies.bispo.drop = 'Incensário';
const ENEMY_INTRO = {
  carrasco: 'Um vulto de capuz anda de um lado pro outro no fundo do túnel, arrastando uma foice feita de picareta. Era um homem. Ainda tem botas de mineiro.',
  aranha: 'Fios grudam no seu rosto. Oito olhos acendem no teto.', verme: 'O chão se abre. Uma boca redonda, cheia de anéis de dentes.',
  cao: 'Um cão sem pele, só músculo e dente, rosna baixinho.', esqueleto: 'Ossos se montam sozinhos. Uma espada lascada se ergue.',
  mineiro: 'Um mineiro de capacete, olhos brancos, picareta na mão. Um dos Doze.', sanguessuga: 'Algo úmido e gordo se arrasta na sua direção, faminto de sangue.',
  toupeira: 'Garras enormes rasgam a parede. Um homem que cavou demais.', sapo: 'Um sapo branco, do tamanho de um homem, infla a garganta.',
  limo: 'O piche no chão se levanta. Tem bolhas. Tem fome.', cultista: 'Um encapuzado com uma boca costurada no manto.',
  centopeia: 'Centenas de patas batem na pedra ao mesmo tempo.', carnical: 'Algo agachado come o que sobrou de alguém. Ele te vê.',
  sombra: 'A sua sombra... se separa de você.', afogado: 'Um homem inchado, pingando água preta, abre os braços.',
  olho: 'Um olho gigante flutua no escuro. Ele não pisca.', lagarto: 'Um lagarto cego prova o ar com a língua. Ele te sentiu.',
  bispo: 'Um sacerdote balança um incensário. A fumaça tem cheiro de carne.', enxame: 'Mil asinhas. O ar fica preto.',
  caranguejo: 'Uma carapaça feita de crânios se move de lado. Pinças de osso.', faminto: 'Uma coisa enorme e inchada. Ela só sabe uma palavra: fome.',
  rainha_aranha: 'A teia inteira treme. Ela tem um rosto. Quase humano.', capataz: 'Um gigante de colete de couro, com uma marreta. O capataz dos Doze.',
  cego_lamparina: 'Um mineiro de olhos costurados inclina a cabeça. Ele ouve a chama do seu isqueiro.',
  afogado_mare: 'Água preta brota pelas frestas do chão. Algo envolto em correntes ergue o rosto.',
  espelho_vivo: 'Um vulto feito de cacos de espelho e mercúrio imita a sua postura.',
  gigante_fungo: 'Raízes e ossos se levantam num colosso cego. No ombro dele, algo pequeno sacode um sininho.',
  sino_brasa: 'Um sino de ferro rachado respira calor. Cada batida faz a brasa subir pela pedra.',
  imitador: 'A pele dele escorre como cera. Uma boca vertical se abre no rosto.', mimico: 'O baú anda. O baú tem língua.',
  guardiao: 'Na frente da última passagem, algo feito de ossos se levanta.', eco_faminto: 'O ar gela. Um coro de vozes conhecidas.'
};
const SERMONS = ['A Voz é o Deus da Mina. Ela te escolheu. Ajoelhe.', 'Bem-aventurados os que obedecem, porque deles será o trono.',
  'A Boca fala. Nós ouvimos. Você não ouve. Então vamos te calar.', 'Ele promete a saída pra todos. Só os fiéis entendem que a saída é *ficar*.'];
const DIALOGUES = { // dialogues.py: o inimigo decide antes e dá uma pista ambígua
  rat: {
    '1': ['parece que irá avançar.', 'começa a se aproximar muito.', 'esboça um sorriso assustador.', 'esboça um sorriso presunçoso.', 'range os dentes de ira.'],
    '2': ['se afasta lentamente.', 'parece estar calmo.', 'espera alguma ação sua.', 'abre a guarda.', 'está despreocupado.', 'permanece parado.'],
    '3': ['espera alguma ação sua.', 'esboça um sorriso presunçoso.', 'esboça um sorriso de desafio.', 'permanece parado.', 'te olha de forma soberba.', 'abre a guarda.']
  },
  bat: {
    '1': ['abre as asas inteiras.', 'guincha num tom que dói os dentes.', 'solta do teto.', 'mostra as presas.'],
    '2': ['some na escuridão do teto.', 'bate as asas sem sair do lugar.', 'se enrola nas próprias asas.', 'espera.'],
    '3': ['balança de cabeça pra baixo, debochado.', 'guincha como se risse.', 'te olha de ponta-cabeça.', 'espera.']
  },
  goblin: {
    '1': ['aperta a faca com força.', 'agacha, pronto pra pular.', 'lambe a lâmina.', 'range os dentes tortos.'],
    '2': ['dá dois passos pra trás.', 'se esconde atrás de uma pedra.', 'espera alguma ação sua.', 'parece calmo demais.'],
    '3': ['mostra a língua.', 'gira a faca entre os dedos.', 'ri baixinho.', 'abre os braços, debochando.']
  },
  orc: {
    '1': ['ergue o porrete acima da cabeça.', 'bufa como um touro.', 'avança, fazendo o chão tremer.', 'abaixa a cabeça, mirando você.'],
    '2': ['recua um passo pesado.', 'cobre o rosto com o braço.', 'observa você, imóvel.', 'espera.'],
    '3': ['bate no próprio peito.', 'ruge na sua cara.', 'cospe no chão.', 'abre a guarda, debochando.']
  },
  beast: {
    '1': ['abaixa o corpo, pronto pra saltar.', 'mostra os dentes e avança um passo.', 'rosna, babando.', 'fixa os olhos no seu pescoço.'],
    '2': ['recua para a sombra.', 'anda em círculos ao seu redor.', 'se encolhe, desconfiado.', 'espera.'],
    '3': ['solta um guincho de desafio.', 'arranha o chão, se exibindo.', 'te encara sem medo.', 'abre a guarda, arrogante.']
  },
  human: {
    '1': ['ergue a arma acima da cabeça.', 'avança arrastando os pés.', 'aperta a arma com as duas mãos.', 'solta um grito sem voz.'],
    '2': ['dá um passo pra trás.', 'levanta o braço pra se proteger.', 'observa, imóvel.', 'espera alguma ação sua.'],
    '3': ['ri com a mandíbula frouxa.', 'bate a arma no chão.', 'aponta pra você, debochando.', 'abre os braços.']
  },
  thing: {
    '1': ['pulsa mais rápido.', 'se estica na sua direção.', 'se contrai, como quem vai dar o bote.', 'faz um som molhado e avança.'],
    '2': ['se encolhe.', 'escorre pra longe.', 'fica parado. Parado demais.', 'tremula.'],
    '3': ['imita o seu jeito de respirar.', 'se exibe, crescendo.', 'faz um barulho parecido com risada.', 'se abre inteiro, sem defesa.']
  },
  ghost: {
    '1': ['estende as mãos na sua direção.', 'grita sem som.', 'fica mais nítido, como se estivesse perto demais.', 'repete o seu último movimento.'],
    '2': ['some por um instante.', 'tremula como fumaça.', 'recua para a parede.', 'espera.', 'parece estar calmo.'],
    '3': ['imita a sua postura.', 'ri com a sua voz.', 'espera.', 'te olha como quem já sabe o fim.', 'abre os braços.']
  }
};
