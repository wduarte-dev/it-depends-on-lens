// ---------- Morcegos no escuro (ideia do dono) ----------
// Em qualquer encruzilhada (com chance) aparecem morcegos escondidos no escuro: só o rosto, bem fraco. Se a luz do isqueiro não chega neles em ~5 s,
// eles voam e arrancam 1 HP. Com a luz em cima, o morcego fica CONTORNADO e o jogador tem ~3 s pra clicar nele (some). Luz em cima e nada = ataca igual.
// Roda em segundo plano (setInterval), então nenhum diálogo trava o clique: o morcego fica acima da caixa de texto e o clique nele não passa a fala.
// Sprite: img/morcego_noite.(webp|png) transparente (paradinho no ar, asas levantadas). Sem o arquivo, desenha um morcego por código.
const Bats = {
  CFG: { chance: .18, minDepth: 2, hideMs: 5000, litMs: 3000, firstMs: 8000, dmg: 1 }, // firstMs: a 1ª vez da vida do jogador é mais calma
  list: [], iv: null,
  count() { const d = P.depth; return d < 7 ? 1 : d < 14 ? (chance(.55) ? 2 : 1) : (chance(.4) ? 3 : chance(.6) ? 2 : 1); }, // 1 no começo, até 3 fundo
  start(plan) {
    if (!P || P.dead || plan.gate || P.depth < this.CFG.minDepth || !chance(this.CFG.chance)) return;
    this.stop(); const n = this.count(), first = !Memory.data.seen || !Memory.data.seen.morcegos;
    if (first) { (Memory.data.seen = Memory.data.seen || {}).morcegos = 1; Memory.save(); this.hint('algo bate asas no escuro: aponte a luz e clique'); }
    for (let i = 0; i < n; i++) setTimeout(() => { if (P && !P.dead && Flow) this.spawn(first ? this.CFG.firstMs : this.CFG.hideMs); }, 900 + i * 1100 + Math.random() * 500);
    if (!this.iv) this.iv = setInterval(() => this.tick(), 80);
    if (typeof Dbg !== 'undefined') Dbg.add('morcegos', 'n=' + n + (first ? ' (1ª vez)' : ''));
  },
  spawn(hideMs) {
    const el = document.createElement('div'); el.className = 'bat';
    const x = 12 + Math.random() * 76, y = 10 + Math.random() * 15; /* teto: faixa de cima da tela */ el.style.left = x + '%'; el.style.top = y + '%';
    el.innerHTML = SPR.morcego_noite ? `<img src="${SPR.morcego_noite}" alt="" draggable="false">` :
      `<svg viewBox="0 0 120 80"><g class="wings"><path d="M60 40 C40 10 15 12 2 28 C14 28 20 36 24 48 C34 40 44 44 60 56Z"/><path d="M60 40 C80 10 105 12 118 28 C106 28 100 36 96 48 C86 40 76 44 60 56Z"/></g>` +
      `<ellipse cx="60" cy="46" rx="12" ry="16"/><path d="M50 32 L47 18 L57 28Z M70 32 L73 18 L63 28Z"/><circle class="eye" cx="55" cy="40" r="2.6"/><circle class="eye" cx="65" cy="40" r="2.6"/></svg>`;
    const b = { el, x, y, born: Date.now(), hideMs, litAt: 0, dead: false, atk: false };
    el.addEventListener('click', e => { e.stopPropagation(); this.hit(b); });
    el.addEventListener('pointerdown', e => { // toque: a luz vai pro dedo na hora (no mouse ela já segue)
      if (e.pointerType === 'touch') { V.mx = V.cx = e.clientX / innerWidth; V.my = V.cy = e.clientY / innerHeight; }
    });
    $('stage').appendChild(el); this.list.push(b); Audio2.noise(.18, .06, 3200, 3);
  },
  lit(b) { // a luz (alvo do mouse) está em cima dele? raio = parte clara do gradiente da luz
    const r = V.lightR * Math.max(innerWidth, innerHeight) / 100 * .28, bx = b.x / 100 * innerWidth, by = b.y / 100 * innerHeight;
    return Math.hypot(V.mx * innerWidth - bx, V.my * innerHeight - by) < Math.max(r, 36);
  },
  tick() {
    if (!P || P.dead) return this.stop();
    const now = Date.now(); this.list.forEach(b => {
      if (b.dead || b.atk) return;
      if (this.lit(b)) { if (!b.litAt) { b.litAt = now; b.el.classList.add('lit'); } b.el.classList.add('on'); } else b.el.classList.remove('on');
      const due = b.litAt ? b.litAt + this.CFG.litMs : b.born + b.hideMs; if (now >= due) this.attack(b);
    });
  },
  hit(b) { // clicou: só vale com o morcego iluminado (contornado)
    if (b.dead || b.atk || !this.lit(b)) return;
    b.dead = true; b.el.classList.add('poof'); stat('morcego'); Audio2.tone(520, .12, 'square', .04); setTimeout(() => b.el.remove(), 350); this.log('clicou');
  },
  attack(b) {
    b.atk = true; const el = b.el; el.classList.add('atk', 'on'); el.style.left = '50%'; el.style.top = '64%'; Audio2.noise(.35, .12, 2000, 2);
    setTimeout(() => {
      if (!P || P.dead) return el.remove();
      P.hp = n2(P.hp - this.CFG.dmg); Game.hud(); shake(16); flash('rgba(160,0,0,.45)', 350, .45); Audio2.hit(.8); vib([40, 20, 60]); stat('morcego_dano'); this.log('mordeu');
      b.dead = true; el.classList.add('poof'); setTimeout(() => el.remove(), 300);
    }, 430);
  },
  hint(t) { const h = document.createElement('div'); h.className = 'bat-hint'; h.textContent = t; $('stage').appendChild(h); setTimeout(() => h.remove(), 6500); },
  log(r) { if (typeof Dbg !== 'undefined') Dbg.add('morcego', r + ' (hp ' + (P ? P.hp : '?') + ')'); },
  stop() { clearInterval(this.iv); this.iv = null; this.list.forEach(b => { if (b.atk && !b.dead && P && !P.dead) { /* já em voo: o dano cai sozinho */ } else b.el.remove(); }); this.list = []; document.querySelectorAll('.bat-hint').forEach(e => e.remove()); }
};
