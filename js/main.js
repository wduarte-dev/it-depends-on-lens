// ---------- 20. Dev ----------
const Dev = {
  perc() { if (!P) return; P.perception = Math.min(4, P.perception + 1); Game.hud(); },
  lens() { if (!P) return; P.hasLens = true; P.metRat = true; P.perception = Math.max(1, P.perception); Game.hud(); },
  hp() { if (P) narr(`[DEV] HP ${P.hp}/${P.hpmax} · obediência ${P.obedience} · recados ${P.hints}`); },
  xp() { if (!P) return; P.xp = n2(P.xp + 3); Game.hud(); },
  fill() { // preenche o seletor: inimigos + salas
    const sel = $('dev-sel'), add = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.appendChild(o); };
    Object.keys(CFG.enemies).forEach(k => add(k, '⚔ ' + CFG.enemies[k].name));
    ['chest', 'campfire', 'shop', 'npc', 'ghost', 'empty'].forEach(k => add(k, '◇ ' + k));
    if (typeof SPECIAL !== 'undefined') Object.keys(SPECIAL).forEach(k => add('sp:' + k, '★ ' + k));
  },
  wipe() { Cfg.reset(true); },
  go(x) {
    if (!P) return; Modal.close(); Flow.bump(); V.busy = false; setLight(Game.lightR()); $('blackout').classList.remove('on');
    if (x !== 'chest' && x !== 'cross' && x !== 'fork') { P.hasLens = true; P.metRat = true; P.perception = Math.max(1, P.perception); }
    if (x === 'cross') return Game.next();
    if (x === 'fork') { P.forceFork = true; return Game.next(); }
    if (x === 'rat') return Game.room('combat');
    if (CFG.enemies[x]) return Combat.start(Object.assign({}, CFG.enemies[x])).then(r => r !== 'dead' && Game.next());
    if (x === 'throne') { P.depth = CFG.throneDepth - 1; return Game.throneApproach(); }
    if (x.startsWith('sp:')) return Special.run(x.slice(3));
    return Game.room(x);
  }
};

// ---------- 21. Início ----------
$('title-run').textContent = Memory.data.runs ? `tentativas anteriores: ${Memory.data.runs} · ecos na caverna: ${Memory.data.deaths.length} · finais: ${new Set(Memory.data.endings).size}/4 · páginas: ${(Memory.data.pages || []).length}/${DIARY.length}` : 'use fones · o mouse é a sua luz';
Dev.fill();
// Modo dev só com ?dev no link (amigos jogando não veem os atalhos)
if (!/[?&]dev\b/.test(location.search)) ['dev-btn', 'dev'].forEach(id => { const e = $(id); if (e) e.style.display = 'none'; });
// clicar no título abre os 3 saves (no ?turbo dos robôs vai direto pro slot atual, sem tela)
$('title').addEventListener('click', () => { Audio2.init(); if (TURBO > 1) { $('title').classList.add('gone'); Game.newRun(); } else Saves.open(); });

// ---------- Configurações: volume, som, tela cheia, app, offline e reset total ----------
const Cfg = {
  K: 'idol_cfg', d: { mus: 100, sfx: 100 },
  init() { try { Object.assign(this.d, JSON.parse(localStorage.getItem(this.K)) || {}); } catch (e) {} $('cfg-mus').value = this.d.mus; $('cfg-sfx').value = this.d.sfx; $('cfg-g').value = Memory.data.genderPref || 'auto'; this.apply(); },
  toggle() { $('cfg').classList.toggle('open'); this.disarm(); },
  vol(k, v) { this.d[k] = +v; try { localStorage.setItem(this.K, JSON.stringify(this.d)); } catch (e) {} this.apply(); },
  apply() { Mus.setVol(this.d.mus / 100); SFX.gain = this.d.sfx / 100; },
  disarm() { const b = $('reset-btn'); b.classList.remove('armed'); b.textContent = 'RESETAR TUDO'; clearTimeout(this.t); },
  async reset(now) { // 1º toque arma, 2º toque (em 4 s) apaga: memória, ecos, finais, configurações, cache offline e service worker
    const b = $('reset-btn');
    if (!now && !b.classList.contains('armed')) { b.classList.add('armed'); b.textContent = 'TEM CERTEZA? TOQUE DE NOVO'; this.t = setTimeout(() => this.disarm(), 4000); return; }
    b.textContent = 'APAGANDO...';
    try { Memory.wipe(); Object.keys(localStorage).filter(k => k.startsWith('idol')).forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); } catch (e) {}
    try { if (window.caches) for (const k of await caches.keys()) if (k.startsWith('idol')) await caches.delete(k); } catch (e) {}
    try { if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) {}
    location.reload();
  }
};
Cfg.init();
