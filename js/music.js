// ---------- Música: trilhas que ALTERNAM por camada da mina, sem buraco e sem corte seco ----------
// mus/<contexto>.mp3 ou mus/<contexto>_1.mp3, _2... (várias = rodízio). tools/audio/musica.py prepara os arquivos e grava mus/index.json com
// a "cauda" de cada faixa (xf): a próxima entra xf segundos ANTES do fim, num crossfade de potência constante.
// Uma faixa sozinha emenda nela mesma (loop sem costura). Luta/chefe cortam por cima; ao voltar, a música da caverna continua de onde parou.
// O volume passa por WebAudio (no iPhone o volume do <audio> é só leitura). Sem arquivos em mus/, nada acontece.
const Mus = {
  ONESHOT: ['morte', 'final_eco', 'final_silencio', 'final_nome', 'final_saida', 'creditos'],
  LAYER: ['pedra', 'catacumba', 'inundado', 'fungo', 'magico', 'infernal', 'trono'],
  LEVEL: { luta: .5, chefe: .55, titulo: .48, morte: .6 },
  ctx: null, cur: null, mood: null, meta: null, dead: new Set(), last: {}, parked: {}, vol: 1,
  cache: {}, inq: new Set(), q: [], busy: 0, bytes: 0, CAP: 90e6, warmed: false, // pré-carga em memória (blob)
  dbg: { waiting: 0, stalled: 0, long: 0 }, // contadores do painel ?audiodbg
  canOgg: !!new Audio().canPlayType('audio/ogg; codecs="vorbis"'),
  init() {
    if (location.protocol.startsWith('http')) fetch('mus/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null)
      .then(j => { if (j) this.meta = Array.isArray(j) ? Object.fromEntries(j.map(f => [f, {}])) : j; }).catch(() => {});
    setInterval(() => { this.tick(); this.watch(); }, 120);
    if (/[?&]audiodbg/.test(location.search)) this.debug();
  },
  // Painel de diagnóstico (abrir o jogo com ?audiodbg na URL): mostra se a música engasga (waiting/stalled) ou se a página trava (longtasks).
  debug() {
    try { new PerformanceObserver(l => { this.dbg.long += l.getEntries().length; }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
    const el = document.createElement('pre'); el.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99999;margin:0;padding:4px 6px;font:11px monospace;color:#9f9;background:#000a;pointer-events:none;white-space:pre';
    const add = () => document.body.appendChild(el); document.body ? add() : addEventListener('DOMContentLoaded', add);
    setInterval(() => { const c = Audio2.ctx, d = this.dbg;
      el.textContent = `audio ${c ? c.state : '-'} · latência ${c ? c.baseLatency.toFixed(3) : '-'}s · tocando: ${this.now() || '-'}\nwaiting ${d.waiting} · stalled ${d.stalled} · longtasks>50ms ${d.long}\ncache ${Object.keys(this.cache).length} faixas, ${(this.bytes / 1e6).toFixed(0)} MB`; }, 1000);
  },
  // Libera uma faixa que não vai mais tocar (senão cada música já tocada fica viva no grafo de áudio pra sempre)
  rel(t, sec = 0) {
    if (!t) return;
    setTimeout(() => { if (t.rel || this.cur === t) return; t.rel = true; try { t.a.pause(); t.a.removeAttribute('src'); t.a.load(); } catch (e) {} try { t.g && t.g.disconnect(); } catch (e) {} }, sec * 1000);
  },
  file(n) {
    if (this.meta) return Object.keys(this.meta).find(f => f.replace(/\.\w+$/, '') === n && (this.canOgg || !/\.ogg$/.test(f))) || null;
    return n + '.mp3'; // do disco (file://): tenta pelo nome
  },
  info(f) { return (this.meta && this.meta[f]) || {}; },
  // Pré-carga: baixa as faixas INTEIRAS pra memória antes de precisar (sem streaming/Range, que travava a música). Ordem: o que toca agora,
  // título, luta/chefe/fogueira, camadas a partir da atual; o resto por último. Até CAP bytes; o que não coube continua em streaming.
  url(f) { return this.cache[f] || 'mus/' + f; },
  warm() {
    if (!this.meta || !location.protocol.startsWith('http')) return;
    const bio = typeof Biome !== 'undefined' && P && P.depth ? Biome.current() : 'pedra', L = this.LAYER, i = Math.max(0, L.indexOf(bio));
    const ctxs = [this.ctx, 'titulo', 'luta_' + bio, 'luta', 'chefe', 'fogueira', ...L.slice(i).concat(L.slice(0, i)).flatMap(l => [l, 'luta_' + l])].filter(Boolean);
    const want = new Set(); ctxs.forEach(c => this.one(c).forEach(n => want.add(this.file(n)))); Object.keys(this.meta).forEach(f => want.add(f));
    this.q = [...want].filter(f => f && !this.cache[f] && !this.inq.has(f)); this.pump();
  },
  pump() {
    while (this.busy < 2 && this.q.length && this.bytes < this.CAP) {
      const f = this.q.shift(); this.inq.add(f); this.busy++;
      fetch('mus/' + f).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { this.cache[f] = URL.createObjectURL(b); this.bytes += b.size; })
        .catch(() => {}).finally(() => { this.busy--; this.pump(); });
    }
  },
  one(ctx) { return [ctx, ...[1, 2, 3, 4, 5, 6].map(i => ctx + '_' + i)].filter(n => !this.dead.has(n) && this.file(n)); },
  // luta da camada / tema do chefe EMPILHAM com as gerais: o específico entra 2x no baralho (aparece mais), as gerais continuam tocando
  cands(ctx) { const m = /^(luta|chefe)_[a-z]/.test(ctx) && ctx.split('_')[0]; if (!m) return this.one(ctx); const own = this.one(ctx); return own.length ? [...own, ...own.map(n => n + '#2'), ...this.one(m)] : this.one(m); },
  level(ctx) { return (this.LEVEL[ctx] || this.LEVEL[ctx.split('_')[0]] || .42) * this.vol; },
  want() {
    if (!Audio2.ctx) return null;
    if (!P) return 'titulo';
    if (this.mood) return this.mood;
    if (P.dead) return 'morte';
    const bio = typeof Biome !== 'undefined' ? Biome.current() : (P.depth <= 3 ? 'pedra' : P.depth <= 5 ? 'catacumba' : 'fungo');
    const fb = typeof BIOMES !== 'undefined' && BIOMES[bio] ? BIOMES[bio].musFallback : 'pedra';
    if (C && C.active) { // chefe com trilha própria (mus/chefe_guardiao.mp3...) e luta por bioma (mus/luta_inundado_1.mp3...), senão fallback
      if (C.boss) return this.one('chefe_' + C.key).length ? 'chefe_' + C.key : 'chefe';
      return this.one('luta_' + bio).length ? 'luta_' + bio : this.one('luta_' + fb).length ? 'luta_' + fb : 'luta';
    }
    if (!P.depth) return 'titulo';
    if (V.scene === 'campfire') return 'fogueira';
    if (P.depth >= CFG.throneDepth) return 'trono';
    return this.one(bio).length ? bio : fb;
  },
  // Baralho por contexto: toca TODAS as faixas antes de repetir (luta 1, 3, 2, 4...), e lembra entre sessões. Nunca a mesma duas vezes seguidas.
  next(ctx, c) {
    let D = {}; try { D = JSON.parse(localStorage.getItem('idol_musdeck')) || {}; } catch (e) {}
    let deck = (D[ctx] || []).filter(n => c.includes(n));
    const base = n => (n || '').replace('#2', '');
    if (!deck.length) {
      deck = c.slice().sort(() => Math.random() - .5);
      for (let i = 0; i < deck.length; i++) { // nunca a mesma faixa duas vezes seguidas (nem na virada do baralho)
        const prev = i ? deck[i - 1] : D['_' + ctx]; if (base(deck[i]) !== base(prev)) continue;
        const j = deck.findIndex((x, k) => k > i && base(x) !== base(prev) && base(x) !== base(deck[i + 1])); if (j > 0) [deck[i], deck[j]] = [deck[j], deck[i]];
      }
    }
    const n = deck.shift(); D[ctx] = deck; D['_' + ctx] = n;
    try { localStorage.setItem('idol_musdeck', JSON.stringify(D)); } catch (e) {}
    return n;
  },
  // --- uma faixa = <audio> + ganho WebAudio ---
  mk(ctx, same) { // same = repete essa faixa (luta: a música só troca ENTRE batalhas)
    const c = this.cands(ctx); if (!c.length) return null;
    const n = same || this.next(ctx, c).replace('#2', ''), f = this.file(n); this.last[ctx] = n;
    const a = new Audio(this.url(f)); a.preload = 'auto';
    const t = { a, f, n, ctx, one: this.ONESHOT.includes(ctx), g: null };
    if (Audio2.ctx && location.protocol.startsWith('http')) {
      try { const s = Audio2.ctx.createMediaElementSource(a); t.g = Audio2.ctx.createGain(); t.g.gain.value = 0; s.connect(t.g).connect(Audio2.master); } catch (e) { t.g = null; }
    }
    if (!t.g) a.volume = 0;
    a.addEventListener('error', () => { if (t.rel) return; this.dead.add(n); if (this.cur === t) { this.cur = null; this.ctx = null; } });
    ['waiting', 'stalled'].forEach(ev => a.addEventListener(ev, () => { this.dbg[ev]++; }));
    return t;
  },
  ramp(t, to, sec) { // crossfade de potência constante (seno/cosseno), sem buraco de volume no meio
    if (!t) return; clearTimeout(t.stopT); t.to = to; sec = Math.max(.05, sec);
    if (t.g) {
      const p = t.g.gain, now = Audio2.ctx.currentTime, from = p.value;
      p.cancelScheduledValues(now); p.setValueAtTime(from, now);
      for (let i = 1; i <= 12; i++) { const x = i / 12, v = to > from ? from + (to - from) * Math.sin(x * Math.PI / 2) : to + (from - to) * Math.cos(x * Math.PI / 2); p.linearRampToValueAtTime(v, now + x * sec); }
    } else { // abrindo do disco: sem WebAudio no elemento, vai no volume
      const a = t.a, from = a.volume, st = performance.now();
      const step = () => { if (t.to !== to) return; const x = Math.min(1, (performance.now() - st) / (sec * 1000));
        a.volume = Math.max(0, Math.min(1, (to > from ? from + (to - from) * Math.sin(x * Math.PI / 2) : to + (from - to) * Math.cos(x * Math.PI / 2)) * (Audio2.on ? 1 : 0)));
        if (x < 1) requestAnimationFrame(step); };
      step();
    }
    if (to === 0) t.stopT = setTimeout(() => t.a.pause(), sec * 1000 + 150);
    else if (t.a.paused) t.a.play().catch(() => {});
  },
  // --- troca de contexto (luta, loja, camada...) ---
  tick() { const w = this.want(); if (w && !this.warmed) { this.warmed = true; this.warm(); }
    for (const k of Object.keys(this.parked)) { const x = this.parked[k]; if (Date.now() - x.at > 160000) { delete this.parked[k]; this.rel(x.t); this.rel(x.t.pre); } } /* estacionada demais: solta */ if (w && w !== this.ctx) { const from = this.ctx; this.ctx = w; this.go(w, this.xfBetween(from, w)); } },
  xfBetween(a, b) { if (/^(luta|chefe)/.test(b)) return 1.2; if (this.ONESHOT.includes(b)) return 1.5; if (/^(luta|chefe)/.test(a || '')) return 3; return 3.5; },
  go(ctx, xf) {
    const old = this.cur;
    if (old) { this.ramp(old, 0, xf);
      if (!old.one && this.LAYER.includes(old.ctx) && old.ctx !== ctx) { const px = this.parked[old.ctx]; if (px && px.t !== old) { this.rel(px.t); this.rel(px.t.pre); } this.parked[old.ctx] = { t: old, at: Date.now() }; }
      else { this.rel(old.pre); old.pre = null; this.rel(old, xf + .5); } } // não vai voltar: solta a faixa e a pré-carregada
    let t = null; const pk = this.parked[ctx]; delete this.parked[ctx];
    const ok = pk && Date.now() - pk.at < 150000 && !pk.t.a.ended && pk.t.a.duration - pk.t.a.currentTime > 12; // volta de onde parou
    if (pk && !ok) { this.rel(pk.t); this.rel(pk.t.pre); }
    t = ok ? pk.t : this.mk(ctx);
    if (t) { t.nx = false; this.ramp(t, this.level(ctx), xf); }
    this.cur = t; this.duck(!!t); this.warm(); // contexto novo: reordena a pré-carga
  },
  // --- emenda: perto do fim, a próxima faixa do mesmo contexto entra por baixo da cauda desta ---
  watch() {
    const t = this.cur; if (!t || t.nx || t.a.paused) return;
    const a = t.a, d = a.duration; if (!d || !isFinite(d)) return;
    const left = d - a.currentTime, xf = Math.min(9, Math.max(3, this.info(t.f).xf || 4));
    const fight = /^(luta|chefe)/.test(t.ctx);
    if (!t.pre && !t.one && left < xf + 25) t.pre = this.mk(t.ctx, fight ? t.n : null);            // pré-carrega a próxima ~25 s antes
    if (t.one) { if (left < .3) { t.nx = true; this.duck(false); } return; }    // final/morte toca uma vez e acaba
    if (left <= xf) {
      t.nx = true; const n = t.pre || this.mk(t.ctx, fight ? t.n : null); t.pre = null;
      this.ramp(t, 0, Math.max(.3, left)); this.rel(t, Math.max(.3, left) + .5); // esta sai junto com a própria cauda, depois é solta
      if (n) { if (!n.g) n.a.volume = 0; n.a.currentTime = 0; this.ramp(n, this.level(t.ctx), xf); } // a próxima sobe no mesmo tempo
      this.cur = n || t;
    }
  },
  duck(on) { if (SFX.amb.a) SFX.fade(SFX.amb.a, on ? .3 : .55, 2500); }, // com música, o ambiente gravado abaixa
  setVol(v) { this.vol = v; if (this.cur) this.ramp(this.cur, this.level(this.cur.ctx), .3); },
  now() { return this.cur && !this.cur.a.paused ? this.cur.n : null; }
};
Mus.init();
