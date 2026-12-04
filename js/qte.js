// ---------- QTEs variados (luta) ----------
// alvo que pula (target), barra de precisão (bar), martelar (mash). A precisão depende do bicho/chefe e varia a cada luta,
// pra ninguém decorar o ritmo. Resultados no mesmo formato do aim(): 'weak' (crítico) | 'hit' | 'miss' | 'late'.
const QTE = {
  css: `#qte{position:absolute;inset:0;z-index:60;touch-action:none;cursor:crosshair}
#qte .tg{position:absolute;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;border:3px solid #e8d9b0;background:radial-gradient(circle,#c33 0 22%,transparent 24% 46%,#e8d9b0 48% 52%,transparent 54%);box-shadow:0 0 18px #c33a;animation:qpop .18s ease-out}
#qte .tg i{position:absolute;inset:-9px;border-radius:50%;border:2px solid #e8d9b066;animation:qshrink linear forwards}
#qte .bar{position:absolute;left:18%;right:18%;bottom:24%;height:22px;border:2px solid #b8a888;background:#0009}
#qte .zone{position:absolute;top:0;bottom:0;background:#7a2a2a}#qte .crit{position:absolute;top:0;bottom:0;background:#e8c35a}
#qte .ndl{position:absolute;top:-8px;bottom:-8px;width:3px;margin-left:-1px;background:#fff;box-shadow:0 0 8px #fff}
#qte .lbl{position:absolute;left:0;right:0;bottom:calc(24% + 34px);text-align:center;color:#e8d9b0;font-size:15px;letter-spacing:3px;text-shadow:0 0 6px #000}
#qte .mash{position:absolute;left:50%;top:52%;width:150px;height:150px;margin:-75px;border-radius:50%;border:3px solid #e8d9b0;color:#e8d9b0;display:flex;align-items:center;justify-content:center;font-size:18px;letter-spacing:2px;background:#0008;user-select:none}
#qte .mash.tap{transform:scale(.93)}#qte .fill{position:absolute;left:30%;right:30%;top:calc(52% + 92px);height:10px;border:1px solid #b8a888}#qte .fill b{display:block;height:100%;width:0;background:#c33}
#qte.ok .lbl,#qte.weak .lbl{color:#e8c35a}#qte.miss .lbl,#qte.late .lbl{color:#c33}
@keyframes qpop{from{transform:scale(.4);opacity:0}}@keyframes qshrink{from{transform:scale(1.9)}to{transform:scale(1)}}`,
  // precisão do bicho: 1 = normal; menor = mais difícil. Chefe e bicho rápido apertam; cada luta sorteia uma variação.
  prec() {
    if (!C) return 1;
    if (C.qPrec == null) {
      const fast = { mimico: .7, rainha_aranha: .6, eco_faminto: .55, guardiao: .5, capataz: .65, enxame: .75, cao: .8, morcego: .8, olho: .75 };
      C.qPrec = (fast[C.key] || (C.boss ? .6 : 1)) * (.75 + Math.random() * .5) * (1 - Math.min(.3, P.depth * .02));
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
      const ov = this.open('target'); ov.innerHTML = '<div class="lbl">ACERTE!</div>';
      let left = n, t0 = performance.now(), timer, tg;
      const place = () => {
        if (tg) tg.remove(); tg = document.createElement('div'); tg.className = 'tg'; tg.innerHTML = `<i style="animation-duration:${per}ms"></i>`;
        tg.style.left = (14 + Math.random() * 72) + '%'; tg.style.top = (16 + Math.random() * 58) + '%'; ov.appendChild(tg);
        clearTimeout(timer); timer = setTimeout(() => this.close(ov, 'late', res, tok, 'LENTO DEMAIS'), per);
      };
      ov.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); if (ov.dataset.done) return;
        if (!e.target.closest('.tg')) { clearTimeout(timer); return this.close(ov, 'miss', res, tok, 'ERROU'); }
        Audio2.tone(700 + (n - left) * 120, .05, 'square', .03);
        if (--left > 0) return place();
        clearTimeout(timer); const fast = performance.now() - t0 < n * per * .55;
        this.close(ov, fast ? 'weak' : 'hit', res, tok, fast ? 'EM CHEIO!' : 'ACERTOU');
      });
      place();
    });
  },
  // Barra de precisão: o ponteiro vai e volta; pare dentro da zona (dourado = crítico). Zona do tamanho da precisão do bicho.
  bar(label = 'PARE NA ZONA') {
    if (TURBO > 1) return Promise.resolve(weighted(['weak', 'hit', 'miss', 'late'], [12, 40, 33, 15]));
    const tok = Flow.tok, p = this.prec(), zw = Math.max(5, 15 * p), cw = Math.max(1.6, zw * .28), zx = 12 + Math.random() * (76 - zw), sweep = Math.round(900 * (.7 + .3 * p));
    return new Promise(res => {
      const ov = this.open('bar');
      ov.innerHTML = `<div class="lbl">${label}</div><div class="bar"><div class="zone" style="left:${zx}%;width:${zw}%"></div><div class="crit" style="left:${zx + zw / 2 - cw / 2}%;width:${cw}%"></div><div class="ndl"></div></div>`;
      const ndl = ov.querySelector('.ndl'), t0 = performance.now(); let raf;
      const pos = () => { const ph = ((performance.now() - t0) / sweep) % 2; return (ph < 1 ? ph : 2 - ph) * 100; };
      const loop = () => { ndl.style.left = pos() + '%'; raf = requestAnimationFrame(loop); }; loop();
      const stop = e => {
        if (e) { e.preventDefault(); e.stopPropagation(); } if (ov.dataset.done) return;
        cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); clearTimeout(lt);
        const x = pos(), c = zx + zw / 2;
        if (Math.abs(x - c) <= cw / 2) this.close(ov, 'weak', res, tok, 'PERFEITO!');
        else if (x >= zx && x <= zx + zw) this.close(ov, 'hit', res, tok, 'NA ZONA');
        else this.close(ov, 'miss', res, tok, 'FORA');
      };
      const key = e => { if (e.code === 'Space' || e.code === 'Enter') stop(e); };
      ov.addEventListener('pointerdown', stop); window.addEventListener('keydown', key, true);
      const lt = setTimeout(() => { cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); this.close(ov, 'late', res, tok, 'TARDE DEMAIS'); }, sweep * 3);
    });
  },
  // Martelar: toque/aperte várias vezes antes do tempo acabar (bicho te agarrou).
  mash(label = 'SOLTE-SE!') {
    if (TURBO > 1) return Promise.resolve(chance(.6) ? 'hit' : 'late');
    const tok = Flow.tok, need = Math.round(9 / Math.max(.5, this.prec())), ms = 2200;
    return new Promise(res => {
      const ov = this.open('mash'); ov.innerHTML = `<div class="lbl">${label}</div><div class="mash">TOQUE!</div><div class="fill"><b></b></div>`;
      const btn = ov.querySelector('.mash'), fill = ov.querySelector('.fill b'); let n = 0;
      const tap = e => {
        if (e) { e.preventDefault(); e.stopPropagation(); } if (ov.dataset.done) return;
        n++; fill.style.width = Math.min(100, n / need * 100) + '%'; btn.classList.add('tap'); setTimeout(() => btn.classList.remove('tap'), 60);
        Audio2.tone(300 + n * 25, .03, 'square', .025);
        if (n >= need) { clearTimeout(lt); window.removeEventListener('keydown', key, true); this.close(ov, 'hit', res, tok, 'SOLTOU!'); }
      };
      const key = e => { if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) tap(e); };
      ov.addEventListener('pointerdown', tap); window.addEventListener('keydown', key, true);
      const lt = setTimeout(() => { window.removeEventListener('keydown', key, true); this.close(ov, 'late', res, tok, 'NÃO DEU'); }, ms);
    });
  }
};
