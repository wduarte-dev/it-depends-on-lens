/* IT DEPENDS ON LENS — história: diário de Elias (páginas), flashbacks, itens de história, final secreto A Saída, pós-créditos */

// ---------- Itens de história (folha itens_2: 8 dados, 9 dente, 10 caco, 11 página, 12 cogumelo, 13 chave do olho, 14 ovo, 15 vela) ----------
const ITEMS = {
  dados:    { icon: 8,  name: 'Dados de osso',    desc: 'Ganhos na mesa dos esqueletos. Fugir fica mais fácil (+20%).' },
  dente:    { icon: 9,  name: 'Dente',            desc: 'O barqueiro aceita dentes.' },
  caco:     { icon: 10, name: 'Caco de espelho',  desc: 'Embaça quando a Voz mente. (usos)' },
  cogumelo: { icon: 12, name: 'Cogumelo pálido',  desc: 'Comer: efeito incerto.', use: true },
  chave:    { icon: 13, name: 'Chave do olho',    desc: 'A fechadura de uma porta selada tem um olho igual.' },
  ovo:      { icon: 14, name: 'Ovo de aranha',    desc: 'Quente. Algo se mexe dentro. Comer: +2 HP máx.', use: true },
  vela:     { icon: 15, name: 'Vela da capela',   desc: 'Acender: mais luz, e sombras não se escondem.', use: true }
};

// ---------- Diário de Elias (HISTORIA.md §1). 10 páginas, em ordem, no máximo 3 por run (sala do diário, que pode repetir; fantasma; mercador). Persistente entre runs ----------
// Flashback (cut) só nas páginas-chave. Entre uma página e outra, riscos nas paredes (WALL_LORE) completam a história.
const DIARY = [
  { title: '14 DE AGOSTO DE 1897', text:
`O Nível 9 desabou às onze da noite.

Doze homens do lado de lá. Seu Bento entre eles. Ainda ouço eles batendo na pedra.` },
  { title: '15 DE AGOSTO', text:
`O senhor Brandt, o engenheiro, me emprestou uma lente de latão. Diz que ela mostra onde as coisas *provavelmente* estão.

Eu perguntei: e a saída?
Ela brilhou pra baixo.` },
  { title: '16 DE AGOSTO', img: 'elias_queda', text:
`Desci na frente com a lamparina. Como sempre.

As batidas pararam ontem. A lente não. Ela acende as passagens: vermelho onde tem bicho, amarelo onde tem gente.
Quase nunca amarelo.`,
    cut: ['1897. Mina de São Lázaro.', 'Elias Vidal, 23 anos, o lanterneiro.', 'Ele desceu na frente com a luz. Como sempre.', 'Dessa vez, a luz não voltou.'] },
  { title: 'SEM DATA', text:
`A lamparina apagou. Conto os dias pelas vezes que durmo, e durmo pouco.

Achei riscos na pedra que não são nossos. Mais velhos que a mina. Alguém cavou aqui antes de nós.
Os riscos apontam pra baixo também.` },
  { title: 'SEM DATA', text:
`Uma câmara que não está em mapa nenhum.

No meio, uma coroa pequena. Uma pedra vermelha no centro, que bate. Igual coração.
Não toquei. Juro que não toquei.` },
  { title: 'SEM DATA', text:
`Toquei.

A fome passou. O frio passou. O medo passou.
Não sei se isso é bom. Sei que não quero soltar.` },
  { title: 'NÍVEL 9', img: 'elias_idolo', text:
`Voltei pro Nível 9 com a coroa na mão. Eles estavam vivos. Magros, mas vivos.

Seu Bento olhou pra coroa antes de olhar pra mim.
"Isso é nosso. A gente cavou a vida inteira por isso."`,
    cut: ['Os Doze esperaram o lanterneiro voltar com ajuda.', 'Ele voltou sem ajuda.', 'E com a coroa.', 'Seu Bento olhou pra ela antes de olhar pra ele.'] },
  { title: '(A LETRA TREME)', text:
`Eles queriam a coroa. Eu disse que não.

Faz muito tempo que não durmo. Empilhei eles com cuidado. É o mínimo.
A coroa ficou quente o dia inteiro.` },
  { title: '(QUASE ILEGÍVEL)', text:
`A coroa fala. Com a *minha* voz.

Ela me faz falar no escuro com quem cai. Mandar eles buscarem a lente, porque a lente é a única coisa que acha a gente aqui embaixo.
Eu não quero que achem. Ela quer.` },
  { title: 'A ÚLTIMA', img: 'elias_trono', text:
`Se alguém achar isto: meu nome é Elias Vidal.

Quando ouvir a voz, não obedeça.
*Me chame pelo nome.* Talvez eu lembre quem eu era.`,
    cut: ['O Ídolo não mata. Ele *mantém*.', 'Elias não morreu. Não envelheceu. Não saiu.', 'Virou a voz que manda os outros descerem.', 'E esqueceu o próprio nome.'] }
];
// riscos nas paredes, liberados conforme as páginas lidas (o índice é quantas páginas você já tem)
const WALL_LORE = [
  ['"NÍVEL 9 — 12 HOMENS — ESPEREM"', '"O LANTERNEIRO VEM"'],
  ['"A LENTE MENTE PRA BAIXO"', '"BRANDT SABIA"'],
  ['"PAROU DE BATER"', '"NÃO SIGA O VERMELHO"'],
  ['Riscos antigos, de outra mão: um círculo com uma pedra no meio.', '"ANTES DE NÓS"'],
  ['"A CÂMARA NÃO TEM MAPA"', '"ELA BATE"'],
  ['"ELE NÃO SENTE MAIS FOME"', '"NÃO TOQUE NA COROA"'],
  ['"BENTO — VALDIR — ZÉ — ..."  doze nomes, o último pela metade.', '"ELE VOLTOU SOZINHO"'],
  ['"ELE EMPILHA"', '"COM CUIDADO"'],
  ['"A VOZ É DELE"', '"A VOZ NÃO É DELE"'],
  ['"E   L   I   A   S"', '"CHAME"']
];
const Page = {
  res: null,
  show(i) { // abre a página i no papel desenhado (pagina_N.jpg se existir; senão alterna as 3 primeiras); promessa resolve ao fechar
    const d = DIARY[i], pp = SPR['pagina_' + (i + 1)] || SPR['pagina_' + (i % 3 + 1)];
    $('page-paper').style.backgroundImage = pp ? `url(${pp})` : 'linear-gradient(#d8ccb0,#b9a982)';
    $('page-ink').innerHTML = `<b>${d.title}</b>` + Text.render(d.text);
    $('page').classList.add('open'); if (!SFX.play('pagina', .8)) Audio2.noise(.4, .12, 2500, .6);
    return new Promise(res => { this.res = res; });
  },
  close() { $('page').classList.remove('open'); Audio2.noise(.3, .1, 2200, .6); if (this.res) { const r = this.res; this.res = null; r(); } }
};

// Flashback: imagem em tela cheia + legendas, uma por clique
const Cut = {
  res: null, lines: [], i: 0,
  play(img, lines, opt = {}) {
    const el = $('cutscene'), im = $('cut-img');
    im.style.backgroundImage = SPR[img] ? `url(${SPR[img]})` : 'none';
    im.classList.remove('kb'); void im.offsetWidth; im.classList.add('kb');
    el.classList.toggle('sepia', opt.sepia !== false); el.classList.add('open');
    this.lines = lines; this.i = 0; this.next();
    Audio2.tone(98, 2.5, 'sine', .05, true);
    return new Promise(res => { this.res = res; });
  },
  next() {
    const t = $('cut-text');
    if (this.i >= this.lines.length) { $('cutscene').classList.remove('open'); if (this.res) { const r = this.res; this.res = null; setTimeout(r, 500 / TURBO); } return; }
    t.classList.remove('in'); void t.offsetWidth; t.innerHTML = Text.render(this.lines[this.i++]); t.classList.add('in');
    Audio2.blip('voice');
  }
};

const Story = {
  NEED: 10, PER_RUN: 3, // nome + história inteira pra o nome funcionar no trono
  pages() { return Memory.data.pages || (Memory.data.pages = []); },
  nextPage() { const p = this.pages(); if (p.length >= DIARY.length || (P && (P.pagesRun || 0) >= this.PER_RUN)) return -1; return p.length; },
  lore() { const n = this.pages().length; return pick(WALL_LORE[Math.min(n, WALL_LORE.length - 1)]); },
  async readPage(i) { // achou a página i: lê; nas páginas-chave, flashback
    const p = this.pages(); if (!p.includes(i)) { p.push(i); Memory.save(); }
    if (P) P.pagesRun = (P.pagesRun || 0) + 1;
    await Page.show(i);
    if (DIARY[i].cut) await Cut.play(DIARY[i].img, DIARY[i].cut);
    if (i === DIARY.length - 1) { Game.note(`O lanterneiro se chamava ${CFG.manName} Vidal.`); P.knowsName = true; Memory.data.knowsName = true; Memory.save(); }
  },
  // Final secreto: a saída que a Voz oferece na profundidade 4
  async exitEnding() {
    Mus.mood = 'final_saida';
    setLight(70); flash('rgba(255,250,230,.5)', 900, .5);
    await narr('Você agarra as raízes e sobe. As unhas quebram. A luz fica maior.');
    await voice('Isso. Suba. Lá em cima tem ar. Tem sol. Tem *nome*.');
    await narr('O ar fica frio e limpo. Você sente vento no rosto pela primeira vez.');
    await Cut.play('titulo', ['Você chega ao topo.', 'Olha pra baixo.', 'É o mesmo poço. *Sempre foi.*', 'Lá embaixo, uma figura cai na escuridão.', 'Ela tem o seu rosto.'], { sepia: false });
    Memory.data.endings.push('saida'); Profile.over('saida'); Memory.save();
    await narr('FINAL SECRETO: A SAÍDA\n\nNão existe saída que ele ofereça. Existe só outra queda.');
    await this.toTitle('FINAL SECRETO: A SAÍDA');
  },
  async postCredits() { Mus.mood = 'creditos'; // depois do O Nome: a pedra rachada pulsa uma vez
    $('blackout').classList.add('on'); setLight(0); await wait(2200);
    const p = $('stone'); p.classList.add('on'); if (!SFX.play('pedra', 1, { exact: true })) Audio2.tone(40, 3, 'sine', .25); Audio2.heartbeat(0); SFX.ambient(null); SFX.spot(null);
    setTimeout(() => Audio2.tone(36, 2, 'sine', .2), 900);
    await wait(2600);
    await Text.say('???', G('Bem-vindo', 'Bem-vinda', 'Boas-vindas') + ' novamente ao jogo.', 'thing', 70);
    await wait(1600); p.classList.remove('on');
    Memory.data.post = true; Memory.save();
  },
  toTitle(sub) { // volta pra tela de título (loop); clicar começa outra run
    return new Promise(() => {
      Flow.bump(); clearChoices(); Text.clear(); Modal.close();
      const t = $('title'); $('title-run').textContent = sub + ' · finais: ' + new Set(Memory.data.endings).size + '/4';
      t.classList.remove('gone');
      // o clique no título (main.js) já abre os saves
    });
  }
};
