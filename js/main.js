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
  wipe() { Memory.wipe(); location.reload(); },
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
$('title-run').textContent = Memory.data.runs ? `tentativas anteriores: ${Memory.data.runs} · ecos na caverna: ${Memory.data.deaths.length} · finais: ${new Set(Memory.data.endings).size}/4 · páginas: ${(Memory.data.pages || []).length}/3` : 'use fones · o mouse é a sua luz';
Dev.fill();
$('title').addEventListener('click', () => { Audio2.init(); $('title').classList.add('gone'); Game.newRun(); }, { once: true });
