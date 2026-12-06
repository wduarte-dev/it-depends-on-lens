// ---------- Caixa-preta (debug) ----------
// Grava sempre, em silêncio, as últimas ~400 coisas que aconteceram (falas, escolhas, cenas, salas, lutas, saves, erros) no
// localStorage, então sobrevive a "salvar e sair"/recarregar. No modo dev (?dev): SALVAR DEBUG baixa um .json com o log,
// o P atual, o save do slot e as imagens que não carregaram; CARREGAR DEBUG abre um .json desses e continua daquela run.
const Dbg = {
  K: 'idol_dbg', KR: 'idol_dbg_runs', KN: 'idol_dbg_notes', notes: [], N: 1500, runs: [], cur: null, log: [], t: null,
  init() {
    try { this.log = JSON.parse(localStorage.getItem(this.K)) || []; } catch (e) { this.log = []; }
    try { this.runs = JSON.parse(localStorage.getItem(this.KR)) || []; } catch (e) { this.runs = []; }
    try { this.notes = JSON.parse(localStorage.getItem(this.KN)) || []; } catch (e) { this.notes = []; }
    this.add('boot', location.search || '-');
    if (/[?&]dev\b/.test(location.search)) this.box();
    addEventListener('error', e => this.add('ERRO', `${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}`));
    addEventListener('unhandledrejection', e => this.add('ERRO', 'promise: ' + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason)));
    const wrap = (obj, k, fn) => { const o = obj[k]; if (typeof o !== 'function') return; obj[k] = function (...a) { try { fn.apply(this, a); } catch (e) {} return o.apply(this, a); }; };
    wrap(Text, 'say', (sp, t) => this.add('fala', (sp ? sp + ': ' : '') + String(t).slice(0, 160)));
    const ch = window.choose; window.choose = list => { this.add('opções', list.map(o => o.label).join(' | ')); return ch(list).then(id => { this.add('escolheu', String(id)); return id; }); };
    const gs = window.goScene; window.goScene = (id, setup) => { this.add('cena', id); return gs(id, setup); };
    wrap(Game, 'room', (type, e) => this.add('sala', type + (e && e.sp ? ':' + e.sp : '') + (e && e.boss ? ':' + e.boss : '')));
    wrap(Combat, 'start', def => this.add('luta', `${def.key || def.name} hp ${def.hp}`));
    const cs = Combat.start, self = this; // resultado de cada luta (vitória/morte/fuga) e HP antes -> depois
    Combat.start = async function (def) { const h0 = P ? P.hp : 0, d0 = P ? P.depth : -1, t0 = Date.now(); let r; try { r = await cs.apply(this, arguments); } finally { self.fight(def, r, h0, d0, t0); } return r; };
    wrap(Saves, 'checkpoint', () => this.add('save', P ? `prof ${P.depth} hp ${P.hp}/${P.hpmax}` : '-'));
    wrap(Game, 'resume', s => this.add('continuar', s && s.P ? `prof ${s.P.depth}${s.P.atThrone ? ' (trono)' : ''}${s.fled ? ' (fugiu)' : ''}` : '-'));
    wrap(Game, 'newRun', () => { this.endRun(); this.add('run nova', String(Memory.data.runs + 1)); });
    wrap(Game, 'die', c => this.add('morte', c));
    wrap(Game, 'throneApproach', () => this.add('trono', 'aproximação'));
  },
  fight(def, r, h0, d0, t0) { // resumo compacto por run: fica mesmo quando o log de 1500 eventos já passou
    if (!this.cur) this.cur = { run: Memory.data.runs, t: Date.now(), fights: [] };
    this.cur.fights.push([d0, def.key || def.name, r, h0, P ? P.hp : null, P ? P.weapon : null, Math.round((Date.now() - t0) / 1000)]);
    this.add('luta fim', `${def.key || def.name} ${r} hp ${h0}->${P ? P.hp : '?'}`); this.keep();
  },
  endRun() { if (!P) return; const c = this.cur || { run: P.run, t: Date.now(), fights: [] }; Object.assign(c, { depth: P.depth, dead: !!P.dead, weapon: P.weapon, hpmax: P.hpmax, perc: P.perception, cur: P.bag && P.bag.curativo });
    this.runs.push(c); this.runs = this.runs.slice(-30); this.cur = null; this.keep(); },
  // Caixinha de comentário (só no ?dev): digita, Enter, e fica salvo com o momento exato (cena, texto na tela, HP, profundidade). Pra bug visual.
  box() {
    const b = document.createElement('div'); b.id = 'dbg-note';
    b.innerHTML = '<input id="dbg-note-in" type="text" maxlength="300" placeholder="digite mensagem (Enter anota este momento)" autocomplete="off"><span id="dbg-note-ok"></span>';
    document.body.appendChild(b); const inp = b.querySelector('input'), ok = b.querySelector('#dbg-note-ok');
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key !== 'Enter' || !inp.value.trim()) return; this.note(inp.value.trim()); inp.value = ''; ok.textContent = '✓ anotado'; setTimeout(() => ok.textContent = '', 1600); });
    ['click', 'pointerdown', 'pointermove'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation()));
  },
  note(msg) {
    const n = { t: Date.now(), hora: new Date().toLocaleTimeString(), msg, prof: P ? P.depth : -1, hp: P ? `${P.hp}/${P.hpmax}` : null, arma: P ? P.weapon : null, cena: V.scene,
      luz: V.lightTarget, texto: ($('text') || {}).innerText || '', opcoes: [...document.querySelectorAll('#choices .choice')].map(b => b.textContent), luta: C && C.active ? { key: C.key, hp: C.hp, turno: C.turn } : null };
    this.notes.push(n); this.notes = this.notes.slice(-60); this.add('COMENTÁRIO', msg);
    try { localStorage.setItem(this.KN, JSON.stringify(this.notes)); } catch (e) {}
  },
  keep() { try { localStorage.setItem(this.KR, JSON.stringify(this.cur ? [...this.runs, this.cur] : this.runs)); } catch (e) {} },
  add(k, v) {
    this.log.push([Date.now(), P ? P.depth : -1, k, v]); if (this.log.length > this.N) this.log.splice(0, this.log.length - this.N);
    clearTimeout(this.t); this.t = setTimeout(() => { try { localStorage.setItem(this.K, JSON.stringify(this.log)); } catch (e) {} }, k === 'ERRO' ? 0 : 400);
  },
  dump() {
    const all = [...SPRITE_LIST, ...SPRITE_EXTRA];
    return { build: (document.getElementById('title-ver') || { dataset: {} }).dataset.build, quando: new Date().toISOString(), url: location.href, ua: navigator.userAgent, slot: SLOT, cena: V.scene, flowTok: Flow.tok, busy: V.busy,
      texto: $('text').innerText, opcoes: [...document.querySelectorAll('#choices .choice')].map(b => b.textContent),
      spritesFaltando: all.filter(n => !SPR[n]), P, C: C && C.active ? { key: C.key, hp: C.hp, maxHp: C.maxHp, turn: C.turn } : null, memoria: Memory.data,
      comentarios: this.notes,
      runsResumo: this.cur ? [...this.runs, this.cur] : this.runs,
      log: this.log.map(([t, d, k, v]) => `${new Date(t).toLocaleTimeString()} p${d} ${k}: ${v}`) };
  },
  save() {
    const blob = new Blob([JSON.stringify(this.dump(), null, 1)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `debug_idol_${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  load() { // abre um debug_*.json e continua a run dele (pra reproduzir o bug)
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = async () => {
      try {
        const d = JSON.parse(await inp.files[0].text()); if (!d.P) return alert('Esse arquivo não tem run (P).');
        if (d.memoria) { Memory.data = Object.assign(Memory.blank(), d.memoria); Memory.save(); }
        $('title').classList.add('gone'); $('saves') && $('saves').classList.remove('open'); $('dev').classList.remove('open');
        Game.resume({ at: Date.now(), P: d.P });
      } catch (e) { alert('Não consegui ler: ' + e.message); }
    };
    inp.click();
  },
  clear() { this.log = []; this.runs = []; this.notes = []; this.cur = null; try { localStorage.removeItem(this.KN); localStorage.removeItem(this.K); localStorage.removeItem(this.KR); } catch (e) {} }
};
Dbg.init();
