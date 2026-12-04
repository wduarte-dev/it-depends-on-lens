// ---------- 4. Áudio procedural ----------
const Audio2 = {
  ctx: null, master: null, echo: null, on: true, drone: null, hbTimer: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = .9; this.master.connect(c.destination);
    // Eco da caverna: a Voz passa por aqui
    const d = c.createDelay(1.5); d.delayTime.value = .31;
    const fb = c.createGain(); fb.gain.value = .48;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.master);
    this.echo = d;
    this.startDrone(); this.drips(); SFX.load();
  },
  toggle() { this.on = !this.on; if (this.master) this.master.gain.value = this.on ? .9 : 0; $('snd-btn').textContent = 'SOM: ' + (this.on ? 'ON' : 'OFF'); SFX.volAll(); },
  noiseBuf(sec = 2) {
    const c = this.ctx, b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } // ruído marrom
    return b;
  },
  startDrone() {
    const c = this.ctx, g = c.createGain(); g.gain.value = .0; g.connect(this.master);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180; lp.connect(g);
    [43.6, 44.1, 65.4].forEach(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const og = c.createGain(); og.gain.value = .05; o.connect(og).connect(lp); o.start(); });
    const ns = c.createBufferSource(); ns.buffer = this.noiseBuf(4); ns.loop = true; const ng = c.createGain(); ng.gain.value = .12; ns.connect(ng).connect(lp); ns.start();
    const lfo = c.createOscillator(); lfo.frequency.value = .07; const lg = c.createGain(); lg.gain.value = 70; lfo.connect(lg).connect(lp.frequency); lfo.start();
    g.gain.linearRampToValueAtTime(.55, c.currentTime + 4);
    this.drone = g;
  },
  drips() {
    const go = () => { if (this.ctx) this.tone(1200 + Math.random() * 1400, .12, 'sine', .03, true, 380); setTimeout(go, 2500 + Math.random() * 6000); };
    setTimeout(go, 3000);
  },
  tone(freq, dur, type = 'sine', vol = .08, echo = false, endFreq = null) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(this.master); if (echo) g.connect(this.echo);
    o.start(t); o.stop(t + dur + .02);
  },
  noise(dur = .2, vol = .25, freq = 900, q = 1) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf(dur + .1);
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + dur + .05);
  },
  step(p = 70) { if (SFX.play('passo', .55)) return; this.tone(p + Math.random() * 18, .14, 'triangle', .16, false, 26); this.noise(.06, .06, 400, 2); },
  hit(heavy = 1) { if (SFX.play(heavy > 1.5 ? 'critico' : 'dano', Math.min(1, .7 * heavy))) return; this.noise(.22 * heavy, .32, 300, .8); this.tone(70, .35, 'sawtooth', .1 * heavy, false, 30); },
  blip(kind) { // "fala" do personagem
    if (kind === 'voice') this.tone(95 + Math.random() * 30, .09, 'sawtooth', .025, true, 70);
    else if (kind === 'ghost') this.tone(620 + Math.random() * 90, .12, 'sine', .018, true, 560);
    else this.tone(180 + Math.random() * 40, .03, 'square', .008);
  },
  lighter() { if (SFX.play('isqueiro', .9)) return; this.noise(.05, .5, 3500, 3); setTimeout(() => this.noise(.05, .4, 3000, 3), 140); setTimeout(() => { this.noise(.8, .18, 700, .5); this.tone(220, .6, 'sine', .03); }, 300); },
  heartbeat(rateHz) {
    clearTimeout(this.hbTimer); if (!rateHz) return;
    const beat = () => { if (!SFX.play('batida', .8)) { this.tone(55, .16, 'sine', .22, false, 40); setTimeout(() => this.tone(48, .14, 'sine', .16, false, 36), 170); } this.hbTimer = setTimeout(beat, 1000 / rateHz); };
    beat();
  }
};

// ---------- 4b. Sons gravados (sfx/*.ogg, gerados no ElevenLabs: ver docs/audio.md). Se faltar o arquivo, o procedural acima responde ----------
const SFX_EXT = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3'; // iPhone antigo não toca ogg: usa a cópia .mp3
const SFX = {
  files: ['isqueiro', 'passo_1', 'passo_2', 'passo_3', 'golpe_1', 'golpe_2', 'acerto_1', 'acerto_2', 'acerto_3', 'dano_1', 'dano_2', 'critico', 'tiro', 'esquiva',
    'morte', 'batida', 'cura', 'bau', 'lente', 'pagina', 'sino', 'correntes', 'vidro', 'dados', 'forja', 'agua', 'armadilha', 'queda', 'pedra', 'vitoria', 'mentira',
    'rato', 'besta_1', 'besta_2', 'inseto', 'morto', 'coisa', 'chefe', 'fantasma', 'sussurro_1', 'sussurro_2', 'sussurro_3'],
  buf: {}, el: {}, last: {}, amb: { cur: null, a: null, spot: null },
  load() { // fetch+decode (servidor) ou <audio> (abrindo o index.html direto do disco)
    this.files.forEach(f => {
      const url = 'sfx/' + f + '.' + SFX_EXT;
      const viaEl = () => { const a = new Audio(); a.preload = 'auto'; a.src = url; a.addEventListener('canplaythrough', () => this.el[f] = a, { once: true }); };
      if (location.protocol === 'file:') return viaEl();
      fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => Audio2.ctx.decodeAudioData(b)).then(d => this.buf[f] = d).catch(() => {});
    });
  },
  has(n) { return !!(this.buf[n] || this.el[n]); },
  variants(name) { if (this.has(name)) return [name]; const v = []; for (let i = 1; i < 6; i++) if (this.has(name + '_' + i)) v.push(name + '_' + i); return v; },
  play(name, vol = 1, o = {}) { // devolve true se tocou (senão quem chamou usa o som procedural)
    const v = this.variants(name); if (!v.length || !Audio2.ctx) return false;
    const f = pick(v), now = performance.now(); if (this.last[f] && now - this.last[f] < 40) return true; this.last[f] = now;
    const rate = (o.rate || 1) * (o.exact ? 1 : .94 + Math.random() * .12);
    if (this.buf[f]) {
      const c = Audio2.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[f]; s.playbackRate.value = rate; g.gain.value = vol;
      s.connect(g).connect(Audio2.master); if (o.echo) g.connect(Audio2.echo); s.start(); return true;
    }
    const a = this.el[f].cloneNode(); a.volume = Audio2.on ? Math.min(1, vol * .9) : 0; a.playbackRate = rate; a.play().catch(() => {}); return true;
  },
  // Ambiente em loop por camada da mina, com crossfade. spot = segundo canal (fogueira)
  ambEl(name) { const a = new Audio('sfx/' + name + '.' + SFX_EXT); a.loop = true; a.volume = 0; a.dataset.v = 0; return a; },
  fade(a, to, ms = 2500) {
    if (!a) return; a.dataset.v = to; const from = a.volume, st = performance.now();
    if (to > 0 && a.paused) a.play().catch(() => {});
    const step = () => { const k = Math.min(1, (performance.now() - st) / ms); a.volume = Math.max(0, Math.min(1, (from + (to * (Audio2.on ? 1 : 0) - from) * k)));
      if (k < 1) requestAnimationFrame(step); else if (to === 0) a.pause(); };
    step();
  },
  ambient(name, vol = (typeof Mus !== 'undefined' && Mus.a ? .3 : .55)) {
    if (!Audio2.ctx || this.amb.cur === name) return;
    const old = this.amb.a; this.amb.cur = name;
    if (old) this.fade(old, 0, 3000);
    if (!name) { this.amb.a = null; return; }
    const a = this.ambEl(name); a.addEventListener('error', () => { if (this.amb.a === a) Audio2.drone && Audio2.drone.gain.setTargetAtTime(.55, Audio2.ctx.currentTime, 1); });
    a.addEventListener('canplay', () => { if (Audio2.drone) Audio2.drone.gain.setTargetAtTime(.18, Audio2.ctx.currentTime, 1.5); }, { once: true });
    this.amb.a = a; this.fade(a, vol, 3000);
  },
  spot(name, vol = .5) {
    if (this.amb.spotName === name) return; this.amb.spotName = name;
    if (this.amb.spot) this.fade(this.amb.spot, 0, 1500);
    this.amb.spot = name ? this.ambEl(name) : null; if (name) this.fade(this.amb.spot, vol, 1500);
  },
  volAll() { [this.amb.a, this.amb.spot, typeof Mus !== 'undefined' ? Mus.a : null].forEach(a => { if (a) a.volume = Audio2.on ? +a.dataset.v : 0; }); },
  forScene(id) { // chamado a cada troca de cena
    if (!P) return;
    const d = P.depth, layer = id === 'throne' || d >= CFG.throneDepth ? 'amb_trono' : d <= 3 ? 'amb_pedra' : d <= 5 ? 'amb_catacumba' : 'amb_fungo';
    this.ambient(layer); this.spot(id === 'campfire' ? 'amb_fogo' : null);
  },
  creature(def) { // grito da criatura no começo da luta
    const k = def.key, n = def.boss ? 'chefe' : def.kind === 'ghost' ? 'fantasma' : def.kind === 'rat' ? 'rato' : ['aranha', 'centopeia', 'enxame', 'rainha_aranha', 'caranguejo'].includes(k) ? 'inseto'
      : def.kind === 'beast' || def.kind === 'bat' || def.kind === 'orc' || def.kind === 'goblin' ? 'besta' : def.kind === 'human' ? 'morto' : 'coisa';
    return this.play(n, .75);
  }
};
