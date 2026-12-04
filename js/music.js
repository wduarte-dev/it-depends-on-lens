// ---------- Música: trilhas em loop que ALTERNAM por camada da mina; luta e chefe cortam por cima ----------
// Arquivos em mus/ (mp3 ou ogg). Nome = contexto, ou contexto_1, contexto_2... (várias = alternam sozinhas, com crossfade). Ver docs/musica.md.
// Se a pasta mus/ estiver vazia, não acontece nada: o ambiente gravado + o drone procedural continuam.
const Mus = {
  ONESHOT: ['morte', 'final_eco', 'final_silencio', 'final_nome', 'final_saida', 'creditos'], // tocam uma vez e acabam
  LEVEL: { luta: .5, chefe: .55, titulo: .45 },
  ctx: null, a: null, mood: null, idx: null, dead: new Set(), last: {},
  canOgg: !!new Audio().canPlayType('audio/ogg; codecs="vorbis"'),
  init() {
    if (!location.protocol.startsWith('http')) return; // do disco (file://) vai no escuro: tenta pelos nomes
    fetch('mus/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j) this.idx = j; }).catch(() => {});
  },
  file(n) { // devolve a url tocável deste nome, ou null
    if (this.idx) { const fs = this.idx.filter(f => f.replace(/\.\w+$/, '') === n).sort(f => /\.mp3$/.test(f) ? -1 : 1); const f = fs.find(f => this.canOgg || !/\.ogg$/.test(f)); return f ? 'mus/' + f : null; }
    return 'mus/' + n + '.mp3';
  },
  cands(ctx) { return [ctx, ...[1, 2, 3, 4, 5, 6].map(i => ctx + '_' + i)].filter(n => !this.dead.has(n) && this.file(n)); },
  want() { // que música deveria estar tocando agora?
    if (!Audio2.ctx) return null;
    if (!P) return 'titulo';
    if (this.mood) return this.mood;
    if (P.dead) return 'morte';
    if (C && C.active) return C.boss ? 'chefe' : 'luta';
    if (!P.depth) return 'titulo';
    if (V.scene === 'campfire') return 'fogueira';
    return P.depth >= CFG.throneDepth ? 'trono' : P.depth <= 3 ? 'pedra' : P.depth <= 5 ? 'catacumba' : 'fungo';
  },
  tick() { const w = this.want(); if (w && w !== this.ctx) { this.ctx = w; this.start(w); } },
  start(ctx) {
    const old = this.a, c = this.cands(ctx), one = this.ONESHOT.includes(ctx);
    if (old) SFX.fade(old, 0, one ? 1200 : 3500);
    if (!c.length) { this.a = null; this.duck(false); return; }
    const pool = c.filter(n => n !== this.last[ctx]), n = pick(pool.length ? pool : c); this.last[ctx] = n;
    const a = new Audio(this.file(n)); a.loop = c.length === 1 && !one; a.volume = 0; a.dataset.v = 0; this.a = a;
    a.addEventListener('error', () => { this.dead.add(n); if (this.a === a) { this.a = null; if (this.ctx === ctx) this.start(ctx); } });
    a.addEventListener('playing', () => { if (this.a !== a) return; SFX.fade(a, this.LEVEL[ctx] || (one ? .6 : .4), one ? 1200 : 3500); this.duck(true); }, { once: true });
    a.addEventListener('timeupdate', () => { // perto do fim, emenda a próxima trilha do mesmo contexto
      if (!a.loop && !one && a.duration && a.duration - a.currentTime < 6 && !a.dataset.nx && this.a === a && this.ctx === ctx) { a.dataset.nx = 1; this.start(ctx); }
    });
    a.play().catch(() => {});
  },
  duck(on) { if (SFX.amb.a) SFX.fade(SFX.amb.a, on ? .3 : .55, 2500); }, // com música, o ambiente gravado fica mais baixo
  now() { return this.a && !this.a.paused ? this.a.dataset.name || this.ctx : null; }
};
Mus.init(); setInterval(() => Mus.tick(), 600);
