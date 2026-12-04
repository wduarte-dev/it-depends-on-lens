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

// ---------- Diário de Elias (HISTORIA.md §1). Persistente entre runs ----------
const DIARY = [
  { title: '14 DE AGOSTO DE 1897', img: 'elias_queda', text:
`O Nível 9 desabou às onze da noite. Doze homens do lado de lá, Seu Bento entre eles. Ainda ouço eles batendo na pedra.

O senhor Brandt me emprestou a lente dele. Diz que ela mostra onde as coisas *provavelmente* estão.

Eu perguntei: e a saída?
Ela brilhou pra baixo.`,
    cut: ['1897. Mina de São Lázaro.', 'Elias Vidal, 23 anos, o lanterneiro.', 'Ele desceu na frente com a luz. Como sempre.', 'Dessa vez, a luz não voltou.'] },
  { title: 'SEM DATA', img: 'elias_idolo', text:
`Desci três dias. Ou um. A lamparina apagou e a lente continuou brilhando.

Achei uma câmara que não está em mapa nenhum. No meio, uma coroa pequena, com uma pedra vermelha que bate como um coração.

Quando segurei, a fome passou. O frio passou. O medo passou.
Não sei se isso é bom.`,
    cut: ['Uma câmara que não estava em mapa nenhum.', 'Uma coroa pequena. Uma pedra que batia como coração.', 'Ele segurou.', 'E parou de sentir fome, frio e medo.'] },
  { title: '(A LETRA TREME)', img: 'elias_trono', text:
`Voltei pro Nível 9 com a coroa. Seu Bento disse que o ouro era deles, que eles cavaram a vida inteira por ele.

Eles queriam a coroa. Eu disse que não.

Faz muito tempo que não durmo. Empilhei eles com cuidado. É o mínimo.
Se alguém achar isto: meu nome é Elias Vidal.`,
    cut: ['Os Doze esperaram o lanterneiro voltar com ajuda.', 'Ele voltou sem ajuda. E com a coroa.', 'O Ídolo não mata. Ele *mantém*.', 'Elias não morreu. Não envelheceu. Não saiu.'] }
];

const Page = {
  res: null,
  show(i) { // abre a página i (0-2) no papel desenhado; promessa resolve ao fechar
    const d = DIARY[i];
    $('page-paper').style.backgroundImage = SPR['pagina_' + (i + 1)] ? `url(${SPR['pagina_' + (i + 1)]})` : 'linear-gradient(#d8ccb0,#b9a982)';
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
  pages() { return Memory.data.pages || (Memory.data.pages = []); },
  nextPage() { const p = this.pages(); return p.length < 3 ? p.length : -1; },
  async readPage(i) { // achou a página i: lê, depois flashback
    const p = this.pages(); if (!p.includes(i)) { p.push(i); Memory.save(); }
    await Page.show(i);
    await Cut.play(DIARY[i].img, DIARY[i].cut);
    if (i === 2) { Game.note(`O lanterneiro se chamava ${CFG.manName} Vidal.`); P.knowsName = true; Memory.data.knowsName = true; Memory.save(); }
  },
  // Final secreto: a saída que a Voz oferece na profundidade 4
  async exitEnding() {
    Mus.mood = 'final_saida';
    setLight(70); flash('rgba(255,250,230,.5)', 900, .5);
    await narr('Você agarra as raízes e sobe. As unhas quebram. A luz fica maior.');
    await voice('Isso. Suba. Lá em cima tem ar. Tem sol. Tem *nome*.');
    await narr('O ar fica frio e limpo. Você sente vento no rosto pela primeira vez.');
    await Cut.play('titulo', ['Você chega ao topo.', 'Olha pra baixo.', 'É o mesmo poço. *Sempre foi.*', 'Lá embaixo, uma figura cai na escuridão.', 'Ela tem o seu rosto.'], { sepia: false });
    Memory.data.endings.push('saida'); Memory.save();
    await narr('FINAL SECRETO: A SAÍDA\n\nNão existe saída que ele ofereça. Existe só outra queda.');
    await this.toTitle('FINAL SECRETO: A SAÍDA');
  },
  async postCredits() { Mus.mood = 'creditos'; // depois do O Nome: a pedra rachada pulsa uma vez
    $('blackout').classList.add('on'); setLight(0); await wait(2200);
    const p = $('stone'); p.classList.add('on'); if (!SFX.play('pedra', 1, { exact: true })) Audio2.tone(40, 3, 'sine', .25); Audio2.heartbeat(0); SFX.ambient(null); SFX.spot(null);
    setTimeout(() => Audio2.tone(36, 2, 'sine', .2), 900);
    await wait(2600);
    await Text.say('???', 'Bem-vindo novamente ao jogo.', 'thing', 70);
    await wait(1600); p.classList.remove('on');
    Memory.data.post = true; Memory.save();
  },
  toTitle(sub) { // volta pra tela de título (loop); clicar começa outra run
    return new Promise(() => {
      Flow.bump(); clearChoices(); Text.clear(); Modal.close();
      const t = $('title'); $('title-run').textContent = sub + ' · finais: ' + new Set(Memory.data.endings).size + '/4';
      t.classList.remove('gone');
      t.addEventListener('click', () => { t.classList.add('gone'); Game.newRun(); }, { once: true });
    });
  }
};
