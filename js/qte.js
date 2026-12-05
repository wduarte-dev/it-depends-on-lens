// ---------- QTEs variados (luta) ----------
// brecha (target): um ponto do corpo do bicho brilha e você tem que tocar nele antes de fechar. A precisão depende do bicho/chefe e varia a cada luta,
// pra ninguém decorar o ritmo. Resultados no mesmo formato do aim(): 'weak' (crítico) | 'hit' | 'miss' | 'late'.
const QTE = {
  css: `#qte{position:absolute;inset:0;z-index:60;touch-action:none;cursor:crosshair}
#qte .tg{position:absolute;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:47% 53% 51% 49%;background:radial-gradient(circle,#fff6d8 0 9%,#e9c98a66 22%,#e9c98a1f 46%,transparent 66%);filter:drop-shadow(0 0 6px #e9c98a88);animation:qflick .32s steps(2) infinite alternate, qpop .2s ease-out}
#qte .tg i{position:absolute;inset:-14px;border-radius:52% 48% 46% 54%;border:1.5px solid #1a120c;box-shadow:0 0 0 1px #e9c98a55;animation:qshrink linear forwards}
#qte .lbl{position:absolute;left:0;right:0;bottom:18%;text-align:center;color:#cbb88f;font:italic 15px Georgia,serif;letter-spacing:2px;text-shadow:0 0 6px #000;opacity:.85}
#qte.ok .lbl,#qte.weak .lbl{color:#e8c35a}#qte.miss .lbl,#qte.late .lbl{color:#c33}
@keyframes qpop{from{transform:scale(.4);opacity:0}}@keyframes qflick{from{opacity:.75}to{opacity:1}}@keyframes qshrink{from{transform:scale(1.9)}to{transform:scale(1)}}`,
  // precisão do bicho: 1 = normal; menor = mais difícil. Chefe e bicho rápido apertam; cada luta sorteia uma variação.
  prec() {
    if (!C) return 1;
    if (C.qPrec == null) {
      const fast = { mimico: .7, rainha_aranha: .6, eco_faminto: .55, guardiao: .5, capataz: .65, enxame: .75, cao: .8, morcego: .8, olho: .75 };
      C.qPrec = (fast[C.key] || (C.boss ? .6 : 1)) * (.75 + Math.random() * .5) * (1 - Math.min(.3, P.depth * .012));
    }
    return C.qPrec;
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
    const blk = ev => { ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener('click', blk, true); setTimeout(() => window.removeEventListener('click', blk, true), 450);
    setTimeout(() => ov.remove(), 420); if (tok === Flow.tok) res(r);
  },
  // Alvo que pula: toque nele n vezes; cada toque ele muda de lugar. Tempo por toque encolhe com a precisão.
  target(n = 3) {
    if (TURBO > 1) return Promise.resolve(weighted(['weak', 'hit', 'miss', 'late'], [10, 45, 20, 25]));
    const tok = Flow.tok, per = Math.max(420, Math.round(820 * this.prec())); // piso: difícil, nunca impossível
    return new Promise(res => {
      const ov = this.open('target'); ov.innerHTML = '<div class="lbl">a brecha...</div>';
      let left = n, t0 = performance.now(), timer, tg;
      const place = () => {
        if (tg) tg.remove(); tg = document.createElement('div'); tg.className = 'tg'; tg.innerHTML = `<i style="animation-duration:${per}ms"></i>`;
        const [b] = Combat.bodyBox(), vis = document.querySelector('#scene-rat .pose.visible'), R = (vis || $('frame')).getBoundingClientRect(), S = $('stage').getBoundingClientRect();
        const px = R.left - S.left + R.width * (b[0] + Math.random() * (b[2] - b[0])) / 100, py = R.top - S.top + R.height * (b[1] + Math.random() * (b[3] - b[1])) / 100;
        tg.style.left = px + 'px'; tg.style.top = py + 'px'; ov.appendChild(tg);
        clearTimeout(timer); timer = setTimeout(() => this.close(ov, 'late', res, tok, 'a brecha fecha'), per);
      };
      ov.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); if (ov.dataset.done) return;
        if (!e.target.closest('.tg')) { clearTimeout(timer); return this.close(ov, 'miss', res, tok, 'errou'); }
        Audio2.tone(700 + (n - left) * 120, .05, 'square', .03);
        if (--left > 0) return place();
        clearTimeout(timer); const fast = performance.now() - t0 < n * per * .55;
        this.close(ov, fast ? 'weak' : 'hit', res, tok, fast ? 'em cheio' : 'acertou');
      });
      place();
    });
  }
};
