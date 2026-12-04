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
    this.startDrone(); this.drips();
  },
  toggle() { this.on = !this.on; if (this.master) this.master.gain.value = this.on ? .9 : 0; $('snd-btn').textContent = 'SOM: ' + (this.on ? 'ON' : 'OFF'); },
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
  step(p = 70) { this.tone(p + Math.random() * 18, .14, 'triangle', .16, false, 26); this.noise(.06, .06, 400, 2); },
  hit(heavy = 1) { this.noise(.22 * heavy, .32, 300, .8); this.tone(70, .35, 'sawtooth', .1 * heavy, false, 30); },
  blip(kind) { // "fala" do personagem
    if (kind === 'voice') this.tone(95 + Math.random() * 30, .09, 'sawtooth', .025, true, 70);
    else if (kind === 'ghost') this.tone(620 + Math.random() * 90, .12, 'sine', .018, true, 560);
    else this.tone(180 + Math.random() * 40, .03, 'square', .008);
  },
  lighter() { this.noise(.05, .5, 3500, 3); setTimeout(() => this.noise(.05, .4, 3000, 3), 140); setTimeout(() => { this.noise(.8, .18, 700, .5); this.tone(220, .6, 'sine', .03); }, 300); },
  heartbeat(rateHz) {
    clearTimeout(this.hbTimer); if (!rateHz) return;
    const beat = () => { this.tone(55, .16, 'sine', .22, false, 40); setTimeout(() => this.tone(48, .14, 'sine', .16, false, 36), 170); this.hbTimer = setTimeout(beat, 1000 / rateHz); };
    beat();
  }
};
