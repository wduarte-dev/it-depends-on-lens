// ---------- Saves: 3 slots ----------
// Cada slot guarda uma "pessoa" inteira (Memory.data): runs, ecos, finais, páginas, a ficha da Voz e, se houver, a run em andamento.
// Run em andamento: salva sozinha em cada encruzilhada (Memory.data.suspend = cópia do P). CONTINUAR volta numa encruzilhada nova
// na mesma profundidade, com a mesma vida, arma, mochila e rota. Morte ou final apagam a run salva (roguelike: morreu, morreu).
// Quem sai no meio de uma sala volta da última encruzilhada; quem começa run nova por cima de uma salva "abandonou" (a Voz lembra).
const Saves = {
  css: `#saves{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.88);display:none;flex-direction:column;align-items:center;justify-content:center;gap:2.2vh;padding:3vh 3vw;font-family:'Courier New',monospace}
#saves.open{display:flex}
#saves h2{font:normal clamp(15px,2.6vw,24px) Georgia,serif;letter-spacing:5px;color:#d9cfb8}
#saves .row{display:flex;gap:1.6vw;width:min(980px,96vw);justify-content:center}
#saves .slot{flex:1;min-width:0;border:1px solid rgba(205,195,175,.22);background:rgba(14,12,10,.92);padding:1.6vh 1.2vw;display:flex;flex-direction:column;gap:1vh;color:#cfc6b2}
#saves .slot.cur{border-color:rgba(233,201,138,.55);box-shadow:0 0 18px rgba(233,180,90,.08)}
#saves .slot h4{font-size:12px;letter-spacing:3px;color:#e9c98a;font-weight:normal}
#saves .slot p{font-size:11px;line-height:1.55;color:#a99f8c;min-height:5.2em}
#saves .slot p b{color:#d9cfb8;font-weight:normal}
#saves .slot p .run{color:#e9c98a}
#saves .slot .mini-btn{width:100%;padding:7px 4px;font-size:11px}
#saves .slot .mini-btn.go{border-color:rgba(233,201,138,.5);color:#f0dfb5}
#saves .slot .mini-btn.armed{border-color:#c33;color:#f66}
#saves .slot .del{opacity:.55}
#saves small{font-size:10px;letter-spacing:2px;color:rgba(200,190,170,.4)}`,

  // --- resumo do slot (sem carregar) ---
  ago(t) {
    if (!t) return ''; const m = (Date.now() - t) / 60000;
    return m < 2 ? 'agora há pouco' : m < 60 ? `há ${Math.round(m)} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dia${m >= 2880 ? 's' : ''}`;
  },
  info(i) {
    const d = Memory.peek(i); if (!d || !d.runs) return { empty: true };
    const s = d.suspend, bio = s && typeof BIOMES !== 'undefined' && s.P.route ? (BIOMES[s.P.route[Math.max(1, s.P.depth)]] || {}).name : '';
    return { d, s, html: `<b>${d.runs}</b> tentativa${d.runs > 1 ? 's' : ''} · <b>${(d.deaths || []).length}</b> ecos<br>finais <b>${new Set(d.endings || []).size}/4</b> · páginas <b>${(d.pages || []).length}/${typeof DIARY !== 'undefined' ? DIARY.length : 10}</b><br>` +
      (s ? `<span class="run">em andamento: ${s.P.name !== '...' ? s.P.name + ', ' : ''}prof. ${s.P.depth}/${CFG.throneDepth}${bio ? ' · ' + bio : ''} · ${s.P.weapon}</span><br>` : '') +
      `<span>${this.ago(d.lastSeen || (s && s.at))}</span>` };
  },

  // --- tela ---
  open() {
    if (!document.getElementById('saves-css')) { const st = document.createElement('style'); st.id = 'saves-css'; st.textContent = this.css; document.head.appendChild(st); }
    let el = $('saves'); if (!el) { el = document.createElement('div'); el.id = 'saves'; document.body.appendChild(el); el.addEventListener('click', e => e.stopPropagation()); }
    this.render(); el.classList.add('open');
  },
  render() {
    const el = $('saves'); let h = '<h2>ESCOLHA UM SAVE</h2><div class="row">';
    for (let i = 1; i <= SLOT_N; i++) {
      const f = this.info(i);
      h += `<div class="slot${i === SLOT ? ' cur' : ''}"><h4>SLOT ${i}</h4><p>${f.empty ? 'vazio<br>ninguém caiu aqui ainda' : f.html}</p>`;
      if (f.s) h += `<button class="mini-btn go" onclick="Saves.cont(${i})">CONTINUAR</button><button class="mini-btn" data-k="new${i}" onclick="Saves.fresh(${i}, this)">NOVA RUN</button>`;
      else h += `<button class="mini-btn go" onclick="Saves.fresh(${i}, this)">${f.empty ? 'COMEÇAR' : 'CAIR DE NOVO'}</button>`;
      if (!f.empty) h += `<button class="mini-btn del" data-k="del${i}" onclick="Saves.del(${i}, this)">APAGAR</button>`;
      h += '</div>';
    }
    el.innerHTML = h + '</div><small>a run salva sozinha em cada encruzilhada · morreu, acabou</small>';
  },
  // 1º toque arma, 2º confirma (o mesmo esquema do RESETAR TUDO)
  armed(b, txt) {
    if (b.classList.contains('armed')) return true;
    this.render(); const nb = document.querySelector(`#saves [data-k="${b.dataset.k}"]`); if (!nb) return true;
    nb.classList.add('armed'); nb.textContent = txt; clearTimeout(this.t); this.t = setTimeout(() => this.render(), 4000); return false;
  },
  del(i, b) {
    if (!this.armed(b, 'APAGAR MESMO? TOQUE DE NOVO')) return;
    try { localStorage.removeItem(slotKey(i)); } catch (e) {}
    if (i === SLOT) Memory.load(); this.render();
  },
  fresh(i, b) {
    if (b.dataset.k && !this.armed(b, 'ABANDONAR A RUN? TOQUE DE NOVO')) return; // por cima de uma run salva: confirma
    this.enter(i); Game.newRun();
  },
  cont(i) { this.enter(i); const s = Memory.data.suspend; if (s) Game.resume(s); else Game.newRun(); },
  enter(i) {
    clearTimeout(this.t); Memory.use(i);
    $('saves').classList.remove('open'); $('title').classList.add('gone');
    const g = $('cfg-g'); if (g) g.value = Memory.data.genderPref || 'auto';
  },

  // --- salvar / apagar a run ---
  checkpoint() {
    if (!P || P.dead || TURBO > 1 && !/[?&]save/.test(location.search)) return;
    const st = P.st = P.st || {}, now = Date.now(); st.tPlay = (st.tPlay || 0) + (now - (st.tMark || now)); st.tMark = now;
    Memory.data.suspend = { at: now, P: JSON.parse(JSON.stringify(P)) }; Memory.save(); this.seal();
  },
  seal() { // isqueirinho no canto: "salvo"
    if (TURBO > 1) return; let el = $('save-seal');
    if (!el) { el = document.createElement('div'); el.id = 'save-seal'; el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 10h8v11H8z"/><path d="M10 10V7h4v3"/><path d="M12 5c-1.6-1.6.4-3 0-4 2 1.2 2.6 3 0 4z" class="fl"/></svg><span>salvo</span>'; $('stage').appendChild(el); }
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  },
  clear() { if (Memory.data.suspend) { delete Memory.data.suspend; Memory.save(); } },
  quit() { // CONFIG → SAIR PRO TÍTULO: a run fica salva na última encruzilhada
    if (P && !P.dead && !Memory.data.suspend) Saves.checkpoint();
    location.reload();
  }
};
