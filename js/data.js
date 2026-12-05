// ---------- 9. Textos fixos ----------
const ENT_INFO = {
  dentes: { label: 'Boca',   desc: 'a boca' },
  olhos:  { label: 'Olhos',  desc: 'a dos olhos' },
  runas:  { label: 'Runas',  desc: 'a das runas' },
  raizes: { label: 'Raízes', desc: 'a das raízes' },
  fenda:  { label: 'Fenda',  desc: 'a fenda' },
  maos:   { label: 'Mãos',   desc: 'a das mãos' },
  poco:   { label: 'Poço',   desc: 'o poço' },
  escada: { label: 'Escada', desc: 'a escada' },
  porta:  { label: 'Porta',  desc: 'a porta' },
  desabado: { label: 'Desabamento', desc: 'o desabamento' },
  teias:  { label: 'Teias',  desc: 'a das teias' },
  velas:  { label: 'Velas',  desc: 'a das velas' },
  idolo:  { label: 'Ídolo',  desc: 'a do ídolo' },
  agua: { label: 'Água', desc: 'a da água' }, boca: { label: 'Boca', desc: 'a boca' }, costelas: { label: 'Costelas', desc: 'a das costelas' },
  grade: { label: 'Grade', desc: 'a grade' }, rosto: { label: 'Rosto', desc: 'a do rosto' },
  ossario: { label: 'Ossuário', desc: 'o ossuário' }, tumba: { label: 'Tumba', desc: 'a tumba' }, cripta: { label: 'Cripta', desc: 'a cripta' },
  sarcofago: { label: 'Sarcófago', desc: 'o sarcófago' }, buraco: { label: 'Buraco', desc: 'o buraco' }, capela: { label: 'Capela', desc: 'a capela' },
  cogumelos: { label: 'Cogumelos', desc: 'a dos cogumelos' }, casulo: { label: 'Casulo', desc: 'o casulo' }, lago: { label: 'Lago', desc: 'o lago' },
  raiz: { label: 'Raiz oca', desc: 'a raiz oca' }, esporos: { label: 'Esporos', desc: 'a dos esporos' }, garganta: { label: 'Garganta', desc: 'a garganta' },
  trilho: { label: 'Trilho', desc: 'o trilho' }, elevador: { label: 'Elevador', desc: 'o elevador' }, cordas: { label: 'Cordas', desc: 'a das cordas' },
  nicho: { label: 'Nichos', desc: 'a dos nichos' }, estatuas: { label: 'Estátuas', desc: 'a das estátuas' }, velario: { label: 'Candelabro', desc: 'o candelabro' },
  ninhofungo: { label: 'Ninho', desc: 'o ninho' }, olhosfungo: { label: 'Olhos', desc: 'a dos olhos vivos' }, cachoeira: { label: 'Cachoeira', desc: 'a cachoeira' },
  comporta: { label: 'Comporta', desc: 'a comporta' }, poco_cheio: { label: 'Poço cheio', desc: 'o poço cheio' }, galeria_submersa: { label: 'Galeria', desc: 'a galeria alagada' },
  cristais: { label: 'Cristais', desc: 'a dos cristais' }, arco_runas: { label: 'Arco antigo', desc: 'o arco antigo' }, lentes: { label: 'Lentes', desc: 'a das lentes quebradas' },
  fornalha: { label: 'Fornalha', desc: 'a fornalha' }, fenda_brasa: { label: 'Fenda quente', desc: 'a fenda quente' }, correntes_fogo: { label: 'Correntes', desc: 'a das correntes' }, veio_vermelho: { label: 'Veio vivo', desc: 'o veio vermelho' }
};
// Entradas que estão fechadas no desenho: o jogo narra como você passa (e às vezes cobra)
const BLOCKED = {
  desabado: { risk: .45, dmg: .5, cause: 'desabamento por cima', t: ['Você cava entre as pedras soltas até abrir um vão. Entra rastejando, de barriga.', 'Tem uma brecha no alto do entulho. Você escala e se espreme por ela.', 'Você puxa uma pedra. O monte inteiro range. Passa antes que ele decida cair.'], hurt: ['Uma pedra desce e acerta seu ombro.', 'O vão fecha um pouco enquanto você passa. Rala as costelas inteiras.'] },
  grade: { risk: .3, dmg: .5, cause: 'uma grade enferrujada que não abriu', t: ['A grade está podre embaixo. Você chuta até uma barra ceder e passa por baixo.', 'Duas barras estão tortas o bastante. Você tira o ar do peito e se espreme.'], hurt: ['A ferrugem abre um corte no seu braço.', 'Uma ponta de ferro rasga sua perna.'] },
  cripta: { risk: .3, dmg: .5, cause: 'a grade de uma cripta', t: ['O cadeado é mais velho que você. Duas pancadas e ele cai.', 'Você levanta a grade pelos dentes do chão. Range alto demais.'], hurt: ['A grade escapa e desce no seu pé.'] },
  porta: { risk: .2, dmg: .5, cause: 'uma porta que fechou na hora errada', t: ['A porta está emperrada. Você põe o ombro e empurra até abrir um palmo. Dá.', 'A tranca está do outro lado. Você enfia os dedos no vão e força até a madeira podre ceder.'], hurt: ['A madeira lasca e uma farpa entra na sua mão.'] },
  tumba: { risk: .25, dmg: .5, cause: 'uma tumba que fechou por dentro', t: ['A laje da tumba está mal assentada. Você empurra até abrir espaço pra um corpo. O seu.'], hurt: ['A laje volta e prende seus dedos.'] },
  sarcofago: { risk: .25, dmg: .5, cause: 'a tampa de pedra de um sarcófago', t: ['Você arrasta a tampa do sarcófago. Embaixo dele não tem chão: tem degraus.'], hurt: ['A tampa escorrega e esmaga sua mão.'] },
  teias: { risk: .3, dmg: .5, cause: 'veneno no meio das teias', t: ['Você queima as teias com o isqueiro. Elas chiam e encolhem.', 'Você rasga as teias com as mãos. Gruda em tudo.'], hurt: ['Algo pequeno morde seu pescoço no meio das teias.'] },
  poco: { risk: .35, dmg: .5, cause: 'queda no fundo de um poço', t: ['Você desce pelo poço apoiando pés e costas nas paredes.', 'Tem uma corda podre no poço. Você desce por ela, rezando.'], hurt: ['A corda arrebenta no último metro. Você cai.', 'O pé escorrega e você desce raspando a pedra.'] },
  cordas: { risk: .3, dmg: .5, cause: 'queda das cordas', t: ['Você testa as cordas, escolhe a menos podre e desce.', 'Você se pendura nas cordas e desce de mão em mão.'], hurt: ['Uma corda arrebenta. Você cai os últimos metros.'] },
  elevador: { risk: .4, dmg: .5, cause: 'queda no poço do elevador', t: ['O elevador está quebrado. Você desce pelo cabo, devagar, sentindo cada fio solto na palma.', 'Você pula pra dentro da gaiola. Ela desce meio metro de uma vez e trava.'], hurt: ['A gaiola despenca o resto do caminho com você dentro.', 'O cabo queima suas mãos na descida.'] },
  costelas: { risk: .15, dmg: .5, cause: 'uma ponta de costela no peito', t: ['Você passa de lado entre as costelas gigantes. Elas parecem respirar.'], hurt: ['Uma ponta de osso abre sua pele.'] },
  raizes: { risk: .15, dmg: .5, cause: 'raízes que não soltaram', t: ['Você arranca as raízes que fecham a passagem. Elas sangram seiva escura.'], hurt: ['Uma raiz se aperta no seu tornozelo antes de soltar.'] },
  casulo: { risk: .25, dmg: .5, cause: 'o ácido de um casulo', t: ['Você abre o casulo com as unhas e entra pelo rasgo. É quente lá dentro.'], hurt: ['O líquido do casulo queima sua pele.'] },
  cachoeira: { risk: .2, dmg: .5, cause: 'a água preta da cachoeira', t: ['Você atravessa a cachoeira negra prendendo a respiração. A água tem gosto de ferro.'], hurt: ['A força da água te joga contra a pedra.'] },
  comporta: { risk: .25, dmg: .5, cause: 'a comporta enferrujada', t: ['Você gira a roda enferrujada da comporta até abrir passagem. A água escorre pelos seus joelhos.'], hurt: ['A comporta escapa e prensa seu ombro contra o ferro.'] },
  galeria_submersa: { risk: .2, dmg: .5, cause: 'água gelada na galeria submersa', t: ['Você prende o fôlego e passa pela parte baixa com água até o pescoço.'], hurt: ['Algo gelado puxa seu tornozelo debaixo d’água antes de você sair.'] },
  correntes_fogo: { risk: .25, dmg: .5, cause: 'ferro quente das correntes', t: ['Você empurra as correntes pesadas com o antebraço enrolado no pano. Estão quentes.'], hurt: ['Uma corrente queima sua palma.'] }
};
const por = d => d.startsWith('a ') ? 'pela ' + d.slice(2) : d.startsWith('o ') ? 'pelo ' + d.slice(2) : 'por ' + d;
// Painéis verticais (sem brilho pintado: o brilho da Lente é sempre código).
// layer 1 = pedra, 2 = catacumba, 3 = fungo, 4 = inundado, 5 = magico, 6 = infernal
const PANELS = {};
['agua', 'boca', 'costelas', 'escada', 'fenda', 'grade', 'maos', 'olhos', 'poco', 'porta', 'raizes', 'rosto', 'runas', 'teias', 'velas'].forEach(t => PANELS[t] = { file: 'entrada_' + t, layer: 1 });
PANELS.desabado = { file: 'entrada_desabada', layer: 1 }; PANELS.boca.dim = PANELS.olhos.dim = true;
PANELS.cripta = { file: 'cat_grade', layer: 2 };
['ossario', 'tumba', 'sarcofago', 'buraco', 'capela'].forEach(t => PANELS[t] = { file: 'cat_' + t, layer: 2 });
['cogumelos', 'casulo', 'lago', 'raiz', 'esporos', 'garganta'].forEach(t => PANELS[t] = { file: 'fun_' + t, layer: 3 });
// painéis extras (prompts em docs/PROMPTS.md): entram sozinhos quando o .jpg existir
['trilho', 'elevador', 'cordas'].forEach(t => PANELS[t] = { file: 'entrada_' + t, layer: 1 });
['nicho', 'estatuas', 'velario'].forEach(t => PANELS[t] = { file: 'cat_' + t, layer: 2 });
PANELS.ninhofungo = { file: 'fun_ninho', layer: 3 }; PANELS.olhosfungo = { file: 'fun_olhos', layer: 3 }; PANELS.cachoeira = { file: 'fun_cachoeira', layer: 3 };
['comporta', 'poco_cheio', 'galeria_submersa'].forEach(t => PANELS[t] = { file: 'inu_' + t, layer: 4 });
['cristais', 'arco_runas', 'lentes'].forEach(t => PANELS[t] = { file: 'mag_' + t, layer: 5 });
['fornalha', 'fenda_brasa', 'correntes_fogo', 'veio_vermelho'].forEach(t => PANELS[t] = { file: 'inf_' + t, layer: 6 });
function pickPanels(k, depth) {
  const bio = typeof Biome !== 'undefined' && BIOMES[Biome.current(depth)] ? BIOMES[Biome.current(depth)] : BIOMES.pedra;
  const own = Object.keys(PANELS).filter(t => PANELS[t].layer === bio.layer && SPR[PANELS[t].file]);
  const fbLayers = bio.panelFallback || [1];
  const out = [];
  for (let i = 0; i < k; i++) {
    const useOwn = own.filter(t => !out.includes(t));
    let pool = [];
    if (useOwn.length && (fbLayers[0] === bio.layer || chance(.8))) pool = useOwn;
    if (!pool.length) {
      for (const fl of fbLayers) {
        pool = Object.keys(PANELS).filter(t => PANELS[t].layer === fl && SPR[PANELS[t].file] && !out.includes(t));
        if (pool.length) break;
      }
    }
    const any = Object.keys(PANELS).filter(t => SPR[PANELS[t].file] && !out.includes(t));
    out.push(pick(pool.length ? pool : any));
  }
  return out;
}
const panelsOK = () => Object.values(PANELS).filter(p => SPR[p.file]).length >= 8;
// Encruzilhadas desenhadas: caixas em % (left, top, width, height) de cada entrada
const B2 = [[12, 24, 26, 54], [62, 24, 26, 54]], B3 = [[5, 26, 24, 52], [38, 26, 24, 52], [71, 26, 24, 52]];
const IMG_CROSS = [
  { file: 'caverna_bifurcacao', ents: [['raizes', [7, 24, 29, 52]], ['runas', [65, 20, 28, 58]]] },
  { file: 'caverna_0', ents: [['dentes', [4, 25, 25, 50]], ['olhos', [34, 22, 28, 55]], ['runas', [64, 26, 20, 50]]] },
  { file: 'caverna_maos', ents: [['fenda', [22, 18, 16, 52]], ['maos', [46, 20, 28, 56]]] },
  { file: 'caverna_poco', ents: [['poco', [12, 52, 28, 32]], ['escada', [52, 22, 20, 52]]] },
  { file: 'caverna_porta', ents: [['porta', [5, 15, 26, 62]], ['desabado', [35, 18, 28, 58]], ['teias', [65, 15, 27, 60]]] },
  { file: 'caverna_altar', ents: [['velas', [14, 52, 26, 30]], ['idolo', [48, 12, 16, 66]]] }
];
const ROOM_TRUTH_CLAIMS = ['uma fogueira', 'um baú', 'nada', 'um atalho'];
const ROOM_TRUTH = { lens: 'algo que é seu', boss: 'o guardião da passagem', combat: 'perigo', chest: 'um baú', campfire: 'fogueira', shop: 'loja', npc: 'alguém', ghost: 'um eco', empty: 'nada' };
const VOICE_LIKES = { lens: 7, boss: 0, empty: 5, campfire: 4, chest: 2, combat: 1, npc: 0, shop: -1, ghost: -6 }; // ela te quer vivo, não forte
const HINTS = ['Não confie nele.', 'Escolha os piores caminhos. Ele costuma ajudar.', 'Ele precisa que você respire. Não que seja forte.',
  'A Lente não mente. Mas também não diz a verdade.', 'No trono, não pegue nada.', 'Ele também caiu um dia. Igual a você.'];
const LAST_WORDS = ['Não confie nele.', 'Escolha os piores caminhos. Ele costuma ajudar.', 'A Lente erra.', 'Fique perto do fogo.', 'Não pegue nada no trono.'];
const OTHERS = [ // fantasmas de outras pessoas, enquanto você ainda não tem os seus
  { name: 'O MINERADOR', intro: 'Mais um... ele também te prometeu a saída?', words: 'Ele precisa que você respire. Não que seja forte.', weapon: 'Bastão de madeira', depth: 6, look: 'mineiro' }, // o sprite do fantasma é ele: só ele aparece com rosto
  { name: 'A MENINA DA LANTERNA', look: 'menina', intro: 'Você tem luz. Eu tinha luz também.', words: 'Escolha os piores caminhos. Ele costuma ajudar.', weapon: 'Soco', depth: 3, hint: ['Gritos de uma menina ecoam pelas paredes.', 'Uma lanterna apagada balança sozinha no escuro.', 'Passos pequenos, descalços, andando em volta de você.'], fight: 'Ela não sabe lutar. Bate como criança assustada.' },
  { name: 'O HOMEM SEM OLHOS', look: 'cego', intro: 'Eu tirei a lente. Tarde demais.', words: 'A Lente não mente. Mas também não diz a verdade.', weapon: 'Espada quebrada', depth: 7, hint: ['Um homem alto, de órbitas vazias, vira o rosto na sua direção.', 'Alguém tateia a parede, procurando um olho que não tem mais.'], fight: 'A forma de lutar dele lembra a de um velho espadachim. Mesmo cego.' }
];
const NPC_LINES = ['Por favor... eu caí também. Me ajuda a sair?', 'Você tem luz? Faz dias que eu não vejo nada.', 'Não deixa ele me pegar. A voz... você ouve a voz?', 'Eu conheço você. Você já passou por aqui.'];
const NPC_CLUES = {
  human: ['Ele treme de frio. Os lábios estão roxos.', 'Há sangue seco nas unhas, de quem tentou escalar.', 'A sombra dele dança junto com a chama.', 'Ele pisca e vira o rosto quando a luz chega perto.', 'Sai vapor da boca dele a cada respiração.'],
  mimic: ['A sombra dele não se mexe quando a chama tremula.', 'Ele não pisca. Nem uma vez.', 'Os olhos refletem a luz, como os de um bicho.', 'Ele repete, palavra por palavra, o que você pensou em dizer.', 'Não sai vapor da boca dele. E está frio aqui.'],
  vague: ['Ele não olha pra você.', 'As roupas são antigas demais.', 'Ele sabe o seu nome.', 'Ele sorri quando você se aproxima.']
};
