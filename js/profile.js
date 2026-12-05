// ---------- Memória da Voz: ela lembra de VOCÊ (quem joga), não do nome ----------
// O nome é uma máscara: nome novo = "outro nome, mesma respiração"; nome repetido = ela puxa a ficha daquele nome.
// Guarda hábitos entre runs (lado que você escolhe, se obedece, o que faz na luta), hora e intervalo entre partidas,
// e se você largou o jogo no meio. Tudo no localStorage, junto com o resto da Memory.
const Profile = {
  key: n => Gender.norm(n) || (n || '').toLowerCase(),
  d() { const m = Memory.data; m.people = m.people || {}; m.hab = m.hab || { side: { l: 0, m: 0, r: 0 }, obey: 0, dis: 0, act: { 1: 0, 2: 0, 3: 0 }, contra: 0 }; return m; },
  person(n) { return this.d().people[this.key(n)]; },

  // --- chamado no início da run (antes do nome) ---
  start() {
    const m = this.d(), now = Date.now();
    this.prev = { seen: m.lastSeen || 0, quit: m.inRun || null, streak: m.streak || 0, day: m.streakDay };
    const today = new Date().toDateString(); if (m.streakDay !== today) { m.streak = 0; m.streakDay = today; }
    m.lastSeen = now; m.inRun = { run: P.run, depth: 0, name: '...', at: now }; Memory.save();
  },
  progress() { const m = this.d(); if (m.inRun && P) { m.inRun.depth = P.depth; m.inRun.name = P.name; Memory.save(); } },
  over(kind, cause) { // morte ou final: fecha a run e atualiza a ficha do nome
    const m = this.d(); m.inRun = null; delete m.suspend; if (kind === 'dead') m.streak = (m.streak || 0) + 1;
    const p = this.person(P.name); if (p) { p.best = Math.max(p.best || 0, P.depth); if (kind === 'dead') p.deaths = (p.deaths || 0) + 1; else (p.endings = p.endings || []).push(kind); p.lastCause = cause || p.lastCause; }
    m.lastG = P.g; Memory.save();
    if (typeof AI !== 'undefined') AI.over(kind, cause);
  },

  // --- falas antes de pedir o nome: intervalo, hora, abandono ---
  timeLine() {
    const pv = this.prev || {}, gap = pv.seen ? (Date.now() - pv.seen) / 60000 : null, h = new Date().getHours(), L = [];
    if (pv.quit && pv.quit.depth > 0) L.push(pick([
      `Você sumiu no meio da última vez. Profundidade ${pv.quit.depth}. Eu fiquei falando sozinho.`,
      `Da última vez você simplesmente... foi embora. Na profundidade ${pv.quit.depth}. ${pv.quit.name !== '...' ? pv.quit.name + ' ainda está lá, parado no escuro.' : 'O corpo ficou lá, parado.'}`,
      `Fechar os olhos não sai do jogo. Você parou na profundidade ${pv.quit.depth}. Eu esperei.`]));
    else if (gap !== null && gap < 3) L.push(pick(['Já? O seu eco nem esfriou.', 'Nem deu tempo de sentir saudade.', 'Voltou rápido. Raiva é um bom combustível.']));
    else if (gap !== null && gap > 60 * 24 * 2) { const d = Math.round(gap / 1440); L.push(pick([`${d} dias. Achou que eu ia esquecer?`, `${d} dias sem ninguém cair. Foi um silêncio horrível.`, `Você ficou ${d} dias lá em cima. Contei cada um.`])); }
    else if (gap !== null && gap > 60 * 8) L.push(pick(['Você dormiu. Eu não durmo.', 'Lá fora passou um dia inteiro. Aqui, não.']));
    if (h >= 0 && h < 5) L.push(pick(['Essa hora? Nem os mortos estão acordados.', `${h === 0 ? 'Meia-noite' : h + ' da manhã'}. Você devia estar dormindo. Eu sei porque eu nunca durmo.`]));
    else if (h >= 5 && h < 7) L.push('Cedo. A caverna ainda nem acordou.');
    if ((pv.streak || 0) >= 3 && pv.day === new Date().toDateString()) L.push(`${pv.streak} mortes hoje. ${G('Teimoso', 'Teimosa', 'Persistência')}${P.g === 'n' ? ' não falta' : ''}. Eu gosto.`);
    return L.slice(0, 2);
  },

  // --- depois do nome: ela reconhece o nome (ou a falta dele) ---
  async afterName(name, vet) {
    const m = this.d(), k = this.key(name), p = m.people[k], all = Object.values(m.people), L = [];
    const low = name.toLowerCase(), man = CFG.manName.toLowerCase();
    if (low === man || low.startsWith(man + ' ')) {
      L.push('...'); L.push('*Não.*'); L.push('Esse nome não é seu. Esse nome é *meu*.'); L.push('Escolha outro. Ou eu escolho por você.');
    } else if (/^(a )?voz$/.test(low)) L.push('Engraçadinho. Só tem uma Voz aqui, e não é você. Ainda.');
    else if (/^(o )?rato$/.test(low)) L.push('O rato vai adorar. Ele come os xarás primeiro.');
    else if (/^(a )?lente$/.test(low)) L.push('Você não é a lente. Você é o que *carrega* ela.');
    else if (name === '...') { /* silêncio: fala própria na intro */ }
    else if (p) { // nome repetido: puxa a ficha
      const n = p.runs.length + 1, ago = Math.round((Date.now() - p.last) / 86400000);
      const opts = [`${name}. É a ${n}ª vez que você usa esse nome.`];
      if (p.lastCause) opts.push(`${name}... da última vez foi ${p.lastCause.toLowerCase()}. Profundidade ${p.best || 0}, no máximo.`);
      if (p.best) opts.push(`Como ${name}, você nunca passou da profundidade ${p.best}. Esse nome pesa.`);
      if (p.endings && p.endings.length) opts.push(`${name} já chegou no trono. Eu lembro do cheiro.`);
      if (p.words) opts.push(`${name} riscou "${p.words}" numa parede lá embaixo. Ainda está lá.`);
      if (ago >= 3) opts.push(`Fazia ${ago} dias que ninguém se chamava ${name} aqui embaixo.`);
      if (p.g && P.g !== 'n' && p.g !== P.g) opts.push(`${name} de novo. Mas não do mesmo jeito. Tudo bem, a pedra não liga.`);
      L.push(pick(opts));
    } else if (vet && all.length) { // nome novo: ela não finge que lembra do nome, lembra de VOCÊ
      const last = all.sort((a, b) => b.last - a.last)[0], names = all.map(x => x.name);
      const opts = ['Nome novo. A respiração é a mesma.', `${name}? Tá bom. Eu finjo que acredito.`, 'Trocar de nome não troca o cheiro.',
        `Da última vez você era ${last.name}. Agora é ${name}. Pra pedra, tanto faz.`];
      if (names.length >= 3) opts.push(`${names.length + 1}º nome. ${names.slice(-3).join(', ')}... Um por morte?`);
      L.push(pick(opts));
    } else if (!vet && all.length) L.push('Engraçado. Eu podia jurar que conhecia essa voz.');
    // registra
    if (name !== '...' && low !== man) {
      const q = m.people[k] || (m.people[k] = { name, runs: [], first: Date.now(), best: 0 });
      q.runs.push(P.run); q.last = Date.now(); q.g = P.g; q.name = name;
      if (q.runs.length > 30) q.runs = q.runs.slice(-30);
    }
    Memory.save();
    for (const l of L) await voice(l);
    return low === man;
  },
  wordsOf(name, w) { const p = this.person(name); if (p && w) { p.words = w; Memory.save(); } },

  // --- hábitos ---
  side(idx, k) { const h = this.d().hab; const s = k < 2 ? null : idx === 0 ? 'l' : idx === k - 1 ? 'r' : 'm'; if (s) h.side[s]++; Memory.save(); return s; },
  obey(yes) { const h = this.d().hab; yes ? h.obey++ : h.dis++; stat(yes ? 'obey' : 'dis'); },
  act(a) { const h = this.d().hab; if (h.act[a] != null) h.act[a]++; },
  trust() { const h = this.d().hab, t = h.obey + h.dis; return t >= 10 ? h.obey / t : null; }, // fração de vezes que você obedeceu
  favSide() { const s = this.d().hab.side, t = s.l + s.m + s.r; if (t < 12) return null; const f = ['l', 'r', 'm'].sort((a, b) => s[b] - s[a])[0]; return s[f] / t >= .55 ? f : null; },
  favAct() { const a = this.d().hab.act, t = a[1] + a[2] + a[3]; if (t < 30) return null; const f = ['1', '2', '3'].sort((x, y) => a[y] - a[x])[0]; return a[f] / t >= .5 ? f : null; },
  SIDE: { l: 'esquerda', r: 'direita', m: 'do meio' },
  ACT: { 1: 'ataca', 2: 'desvia', 3: 'provoca' },

  // Encruzilhada: às vezes ela "prevê" seu lado. Se você fugir do padrão, ela nota.
  predict(plan) {
    const f = this.favSide(), k = plan.ents.length; if (!f || k < 2 || (f === 'm' && k < 3) || P.depth < 2 || !chance(.16)) return null;
    plan.predicted = f;
    return pick([`Você vai pela ${this.SIDE[f]}. Você *sempre* vai pela ${this.SIDE[f]}.`, `Deixa eu adivinhar: ${this.SIDE[f]}.`, `${cap(this.SIDE[f])} de novo? Seus pés já sabem o caminho. Os meus também.`]).replace('pela do meio', 'pelo meio');
  },
  async afterPick(plan, s) {
    if (!plan.predicted || !s) return;
    if (s === plan.predicted) await voice(pick(['Previsível.', 'Eu disse.', 'Igualzinho às outras vezes.']));
    else { this.d().hab.contra++; Memory.save(); await voice(pick(['Ah. Mudou só pra me contrariar. Anotado.', 'Olha só. Escolhendo errado de propósito.', this.d().hab.contra > 2 ? 'De novo me contrariando. Isso também é um padrão, sabia?' : 'Hm. Essa eu não esperava.'])); }
  },
  // Começo da luta: os bichos "já ouviram falar" do seu jeito de lutar e chegam lendo
  combatLine() { const f = this.favAct(); if (!f || !chance(.22)) return null; return pick([`Ele já ouviu falar de você. Dizem que você sempre ${this.ACT[f]}.`, `Os bichos daqui conversam. Todo mundo sabe que você ${this.ACT[f]} demais.`]); },
  seedHist() { const f = this.favAct(); return f && chance(.5) ? [f, f] : []; } // a IA começa a luta já desconfiando do seu hábito
};
