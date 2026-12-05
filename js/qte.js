// ---------- QTEs variados (luta) ----------
// brecha (target): um ponto do corpo do bicho brilha e você tem que tocar nele antes de fechar. A precisão depende do bicho/chefe e varia a cada luta,
// pra ninguém decorar o ritmo. Resultados no mesmo formato do aim(): 'weak' (crítico) | 'hit' | 'miss' | 'late'.
const QTE = {
  css: `#qte{position:absolute;inset:0;z-index:60;touch-action:none;cursor:crosshair}
#qte .tg{position:absolute;width:72px;height:72px;margin:-36px 0 0 -36px;border-radius:47% 53% 51% 49%;background:radial-gradient(circle,#fff6d8 0 14%,#e9c98ab3 25%,#e9c98a38 46%,transparent 66%)}
#qte .tg:after{content:'';position:absolute;inset:-12px;border-radius:50%}
#qte .tg i{position:absolute;inset:-9px;border-radius:52% 48% 46% 54%;border:2px solid #e9c98a;box-shadow:0 0 0 1px #1a120c;transform:scale(1.45);pointer-events:none}
#qte[data-done] .tg{visibility:hidden}
#qte .lbl{position:absolute;left:0;right:0;bottom:18%;text-align:center;color:#cbb88f;font:italic 15px Georgia,serif;letter-spacing:2px;text-shadow:0 0 6px #000;opacity:.85}
#qte.ok .lbl,#qte.weak .lbl{color:#e8c35a}#qte.miss .lbl,#qte.late .lbl{color:#c33}
#qte .qb{position:absolute;pointer-events:none;border-radius:50%;border:2px solid #ffe7b0;width:72px;height:72px;margin:-36px 0 0 -36px;animation:qburst .38s ease-out forwards}
#qte .qs{position:absolute;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#ffd98a;box-shadow:0 0 6px #ffb84a;pointer-events:none;animation:qspark .42s ease-out forwards}
@keyframes qburst{from{transform:scale(.4);opacity:1}to{transform:scale(2.2);opacity:0}}@keyframes qspark{to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}`,
  touch: matchMedia('(pointer: coarse)'),
  rotate: matchMedia('(orientation: portrait) and (pointer: coarse)'),
  // O indicador e o prazo usam o mesmo relógio. Um quadro travado consome no máximo 50 ms.
  clock(ov, tok, update, onCancel = () => ov.remove()) {
    let elapsed = 0, last, frame;
    const tick = now => {
      if (tok !== Flow.tok || !ov.isConnected) return onCancel();
      frame = requestAnimationFrame(tick);
      if (document.hidden || this.rotate.matches) { last = undefined; return; }
      if (last !== undefined) elapsed += Math.min(now - last, 50);
      last = now;
      update(elapsed);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  },
  blockClick() {
    const block = ev => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener('click', block, true);
    setTimeout(() => window.removeEventListener('click', block, true), 450);
  },
  // precisão do bicho: 1 = normal; menor = mais difícil. Chefe e bicho rápido apertam; cada luta sorteia uma variação.
  prec() {
    if (!C) return 1;
    if (C.qPrec == null) {
      const fast = { mimico: .7, rainha_aranha: .6, eco_faminto: .55, guardiao: .5, capataz: .65, enxame: .75, cao: .8, morcego: .8, olho: .75 };
      C.qPrec = (fast[C.key] || (C.boss ? .6 : 1)) * (.75 + Math.random() * .5) * (1 - Math.min(.3, P.depth * .012));
    }
    return C.qPrec;
  },
  // No toque, a janela tem um piso próprio e não encolhe com a diagonal da tela.
  targetMs() {
    const S = $('stage').getBoundingClientRect(), scr = Math.min(1.15, Math.max(.7, Math.pow(Math.hypot(S.width, S.height) / 1530, .47)));
    if (C && C.tPer == null) {
      const fast = { mimico: .88, rainha_aranha: .84, eco_faminto: .82, guardiao: .8, capataz: .85, enxame: .9, cao: .92, morcego: .92, olho: .9 };
      C.tPer = (fast[C.key] || (C.boss ? .85 : 1)) * (.92 + Math.random() * .16) * (1 - Math.min(.12, P.depth * .006)); // variação por luta, sem o salto de antes
    }
    const speed = C ? C.tPer : 1;
    return Math.round(this.touch.matches ? Math.max(950, 1250 * speed) : Math.max(800, 1000 * speed) * scr);
  },
  spark(ov, x, y) { // clique gostoso: anel + faíscas (sem hitstop)
    const b = document.createElement('div'); b.className = 'qb'; b.style.left = x + 'px'; b.style.top = y + 'px'; ov.appendChild(b); setTimeout(() => b.remove(), 400);
    const count = this.touch.matches ? 4 : 9;
    for (let i = 0; i < count; i++) { const s = document.createElement('div'), an = Math.random() * 6.283, r = 45 + Math.random() * 50; s.className = 'qs';
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(an) * r}px;--dy:${Math.sin(an) * r}px`; ov.appendChild(s); setTimeout(() => s.remove(), 450); }
  },
  open(cls) {
    if (!document.getElementById('qte-css')) { const s = document.createElement('style'); s.id = 'qte-css'; s.textContent = this.css; document.head.appendChild(s); }
    document.querySelectorAll('#qte').forEach(o => o.remove()); // nunca empilha com o anterior
    const ov = document.createElement('div'); ov.id = 'qte'; ov.className = cls; $('stage').appendChild(ov);
    const blk = ev => { ev.stopPropagation(); ev.preventDefault(); };
    ov.addEventListener('click', blk); return ov;
  },
  close(ov, r, res, tok, label) {
    if (ov.dataset.done) return; ov.dataset.done = 1; ov.classList.add(r === 'hit' ? 'ok' : r);
    const l = ov.querySelector('.lbl'); if (l && label) l.textContent = label;
    this.blockClick();
    setTimeout(() => ov.remove(), 420); if (tok === Flow.tok) res(r);
  },
  // Alvo que pula: toque nele n vezes; cada toque ele muda de lugar. Tempo por toque encolhe com a precisão.
  target(n = 3) {
    if (TURBO > 1) return Promise.resolve(weighted(['weak', 'hit', 'miss', 'late'], [10, 45, 20, 25]));
    const tok = Flow.tok, per = this.targetMs(); // piso: difícil, nunca impossível
    return new Promise(res => {
      const ov = this.open('target'); ov.innerHTML = '<div class="lbl">a brecha...</div>';
      let left = n, elapsed = 0, total = 0, stop, tg;
      const place = () => {
        if (tg) tg.remove(); tg = document.createElement('div'); tg.className = 'tg'; tg.innerHTML = '<i></i>';
        const [b] = Combat.bodyBox(), vis = document.querySelector('#scene-rat.active .pose.visible'), R = (vis || $('frame')).getBoundingClientRect(), S = ov.getBoundingClientRect();
        const px = R.left - S.left + R.width * (b[0] + Math.random() * (b[2] - b[0])) / 100, py = R.top - S.top + R.height * (b[1] + Math.random() * (b[3] - b[1])) / 100;
        const m = 48, lo = (v, a, b) => Math.min(b, Math.max(a, v)); // sempre no miolo da tela: nunca na borda nem fora (celular deitado é baixinho)
        const cx = lo(px, Math.max(m, S.width * .2), Math.min(S.width - m, S.width * .8)), cy = lo(py, Math.max(m, S.height * .18), Math.min(S.height - m, S.height * .78));
        tg.style.left = cx / S.width * 100 + '%'; tg.style.top = cy / S.height * 100 + '%'; ov.appendChild(tg);
        const ring = tg.firstChild;
        elapsed = 0;
        stop = this.clock(ov, tok, ms => {
          elapsed = ms;
          if (ms >= per) {
            stop();
            return this.close(ov, 'late', res, tok, 'a brecha fecha');
          }
          ring.style.transform = `scale(${1.45 - .45 * ms / per})`;
        });
      };
      ov.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); if (ov.dataset.done || tok !== Flow.tok || !e.isPrimary) return;
        stop();
        if (!e.target.closest('.tg')) return this.close(ov, 'miss', res, tok, 'errou');
        Audio2.tone(700 + (n - left) * 120, .07, 'square', .045); Audio2.tone(1400 + (n - left) * 240, .05, 'sine', .035); Audio2.noise(.05, .12, 2400, 1);
        this.spark(ov, tg.offsetLeft, tg.offsetTop); vib(14);
        total += elapsed;
        if (--left > 0) return place();
        stat('brecha'); [660, 830, 990].forEach((f, i) => setTimeout(() => Audio2.tone(f, .3, 'triangle', .05), i * 50)); const fast = total < n * per * .55;
        this.close(ov, fast ? 'weak' : 'hit', res, tok, fast ? 'em cheio' : 'acertou');
      });
      place();
    });
  }
};
