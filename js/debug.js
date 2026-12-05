// ---------- Caixa-preta (debug) ----------
// Grava sempre, em silêncio, as últimas ~400 coisas que aconteceram (falas, escolhas, cenas, salas, lutas, saves, erros) no
// localStorage, então sobrevive a "salvar e sair"/recarregar. No modo dev (?dev): SALVAR DEBUG baixa um .json com o log,
// o P atual, o save do slot e as imagens que não carregaram; CARREGAR DEBUG abre um .json desses e continua daquela run.
const Dbg = {
  K: 'idol_dbg', N: 400, log: [], t: null,
  init() {
    try { this.log = JSON.parse(localStorage.getItem(this.K)) || []; } catch (e) { this.log = []; }
    this.add('boot', location.search || '-');
    addEventListener('error', e => this.add('ERRO', `${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}`));
    addEventListener('unhandledrejection', e => this.add('ERRO', 'promise: ' + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason)));
    const wrap = (obj, k, fn) => { const o = obj[k]; if (typeof o !== 'function') return; obj[k] = function (...a) { try { fn.apply(this, a); } catch (e) {} return o.apply(this, a); }; };
    wrap(Text, 'say', (sp, t) => this.add('fala', (sp ? sp + ': ' : '') + String(t).slice(0, 160)));
    const ch = window.choose; window.choose = list => { this.add('opções', list.map(o => o.label).join(' | ')); return ch(list).then(id => { this.add('escolheu', String(id)); return id; }); };
    const gs = window.goScene; window.goScene = (id, setup) => { this.add('cena', id); return gs(id, setup); };
    wrap(Game, 'room', (type, e) => this.add('sala', type + (e && e.sp ? ':' + e.sp : '') + (e && e.boss ? ':' + e.boss : '')));
    wrap(Combat, 'start', def => this.add('luta', `${def.key || def.name} hp ${def.hp}`));
    wrap(Saves, 'checkpoint', () => this.add('save', P ? `prof ${P.depth} hp ${P.hp}/${P.hpmax}` : '-'));
    wrap(Game, 'resume', s => this.add('continuar', s && s.P ? `prof ${s.P.depth}${s.P.atThrone ? ' (trono)' : ''}${s.fled ? ' (fugiu)' : ''}` : '-'));
    wrap(Game, 'newRun', () => this.add('run nova', String(Memory.data.runs + 1)));
    wrap(Game, 'die', c => this.add('morte', c));
    wrap(Game, 'throneApproach', () => this.add('trono', 'aproximação'));
  },
  add(k, v) {
    this.log.push([Date.now(), P ? P.depth : -1, k, v]); if (this.log.length > this.N) this.log.splice(0, this.log.length - this.N);
    clearTimeout(this.t); this.t = setTimeout(() => { try { localStorage.setItem(this.K, JSON.stringify(this.log)); } catch (e) {} }, k === 'ERRO' ? 0 : 400);
  },
  dump() {
    const all = [...SPRITE_LIST, ...SPRITE_EXTRA];
    return { quando: new Date().toISOString(), url: location.href, ua: navigator.userAgent, slot: SLOT, cena: V.scene, flowTok: Flow.tok, busy: V.busy,
      texto: $('text').innerText, opcoes: [...document.querySelectorAll('#choices .choice')].map(b => b.textContent),
      spritesFaltando: all.filter(n => !SPR[n]), P, C: C && C.active ? { key: C.key, hp: C.hp, maxHp: C.maxHp, turn: C.turn } : null, memoria: Memory.data,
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
  clear() { this.log = []; try { localStorage.removeItem(this.K); } catch (e) {} }
};
Dbg.init();
