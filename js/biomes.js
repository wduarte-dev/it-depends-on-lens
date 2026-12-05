// ---------- Biomas e rota roguelike (21 profundidades) ----------
const BIOMES = {
  pedra:     { name: 'Nível de Pedra',       sub: 'túneis da mina',    layer: 1, amb: 'amb_pedra',     musFallback: 'pedra',     panelFallback: [1] },
  catacumba: { name: 'Catacumbas dos Doze',  sub: 'ossuários e nichos', layer: 2, amb: 'amb_catacumba', musFallback: 'catacumba', panelFallback: [2, 1] },
  inundado:  { name: 'Galerias Inundadas',   sub: 'água preta',        layer: 4, amb: 'amb_inundado',  ambFallback: 'amb_fungo',     musFallback: 'fungo',     panelFallback: [1, 3] },
  fungo:     { name: 'Grutas Fúngicas',      sub: 'esporos vivos',     layer: 3, amb: 'amb_fungo',     musFallback: 'fungo',     panelFallback: [3, 2] },
  magico:    { name: 'Veio da Lente',        sub: 'cristais e runas',  layer: 5, amb: 'amb_magico',    ambFallback: 'amb_catacumba', musFallback: 'catacumba', panelFallback: [2, 1] },
  infernal:  { name: 'Veio Infernal',        sub: 'calor do Ídolo',    layer: 6, amb: 'amb_infernal',  ambFallback: 'amb_trono',     musFallback: 'trono',     panelFallback: [2, 1] },
  trono:     { name: 'Câmara do Trono',      sub: 'o fim',             layer: 2, amb: 'amb_trono',     musFallback: 'trono',     panelFallback: [2] }
};

const Biome = {
  POOL: ['catacumba', 'inundado', 'fungo', 'magico', 'infernal'],
  _bannerT: null,
  rollRoute() {
    const td = (typeof CFG !== 'undefined' && CFG.throneDepth) || 21;
    const route = new Array(td + 1).fill('pedra');
    route[0] = route[1] = route[2] = route[3] = 'pedra';
    route[td] = 'trono';
    const sizes = (Math.random() < 0.25 ? [5, 6, 6] : [4, 4, 4, 5]).slice().sort(() => Math.random() - .5);
    const chosen = this.POOL.slice().sort(() => Math.random() - .5).slice(0, sizes.length);
    const infIdx = chosen.indexOf('infernal');
    if (infIdx >= 0 && infIdx < chosen.length - 1 && Math.random() < 0.65) {
      [chosen[infIdx], chosen[chosen.length - 1]] = [chosen[chosen.length - 1], chosen[infIdx]];
    }
    const magIdx = chosen.indexOf('magico');
    if (magIdx === 0 && chosen.length > 2 && Math.random() < 0.7) {
      const candidates = chosen.map((b, i) => (i > 0 && b !== 'infernal') ? i : -1).filter(i => i >= 0);
      if (candidates.length) {
        const j = candidates[Math.floor(Math.random() * candidates.length)];
        [chosen[0], chosen[j]] = [chosen[j], chosen[0]];
      }
    }
    let d = 4;
    for (let i = 0; i < chosen.length && d < td; i++) {
      for (let k = 0; k < sizes[i] && d < td; k++) route[d++] = chosen[i];
    }
    while (d < td) route[d++] = chosen[chosen.length - 1];
    return route;
  },
  current(depth) {
    if (P && P.devBiome) return P.devBiome;
    const d = depth != null ? depth : (P ? P.depth : 1);
    const td = (typeof CFG !== 'undefined' && CFG.throneDepth) || 21;
    if (d >= td) return 'trono';
    if (P && P.route && P.route[d]) return P.route[d];
    return d <= 3 ? 'pedra' : d <= 6 ? 'catacumba' : d <= 10 ? 'inundado' : d <= 14 ? 'fungo' : d <= 17 ? 'magico' : 'infernal';
  },
  apply(key) {
    const k = BIOMES[key] ? key : 'pedra';
    if (document.body) document.body.dataset.biome = k;
    const st = $('stage'); if (st) st.dataset.biome = k;
  },
  announce(key) {
    const k = BIOMES[key] ? key : 'pedra';
    this.apply(k);
    if (!P || P.lastBiome === k) return;
    P.lastBiome = k;
    if (typeof TURBO !== 'undefined' && TURBO > 1) return;
    const el = $('biome-banner'), info = BIOMES[k];
    if (!el || !info) return;
    el.innerHTML = `<small>PROFUNDIDADE ${P.depth}</small><b>${info.name}</b><i>${info.sub}</i>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(this._bannerT);
    this._bannerT = setTimeout(() => el.classList.remove('on'), 3200);
  },
  devSet(key) {
    if (!P) return;
    P.devBiome = key || null;
    this.apply(this.current());
    if (typeof Game !== 'undefined') Game.hud();
    if (typeof SFX !== 'undefined') SFX.forScene(V.scene || 'cross');
  }
};
