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

// chegada em cada bioma: o corpo sente antes, depois o nome (centro da tela)
const BIOME_IN = {
  pedra: ['ao', ['O ar fica seco. Pó de rocha gruda na garganta.']],
  catacumba: ['às', ['O cheiro muda: cal, vela velha e osso.', 'Seus pés esmagam algo que não é pedra.', 'Nichos nas paredes. Alguns ainda ocupados.']],
  inundado: ['às', ['Você sente a água inundando suas botas.', 'A água preta sobe até os tornozelos. Está gelada.', 'O eco dos seus passos vira um chape-chape.']],
  fungo: ['às', ['O ar fica doce e grosso. Algo floresce no escuro.', 'Esporos brilham quando você respira.', 'O chão cede, macio como carne.']],
  magico: ['ao', ['A chama do isqueiro fica roxa por um segundo.', 'A Lente esquenta. Ela reconhece este lugar.', 'Cristais zumbem num tom que só você ouve.']],
  infernal: ['ao', ['O calor bate no rosto como um forno aberto.', 'O suor seca antes de escorrer.', 'As paredes pulsam vermelho, como veias.']],
  trono: ['à', ['O silêncio pesa. Alguém está sentado lá na frente.']]
};
// chefe que guarda a saída de cada bioma (luta na última encruzilhada antes da troca)
const BIOME_BOSS = { pedra: ['cego_lamparina', 'capataz'], catacumba: ['capataz', 'cego_lamparina'], inundado: ['afogado_mare'], fungo: ['gigante_fungo', 'rainha_aranha'], magico: ['espelho_vivo', 'cego_lamparina'], infernal: ['sino_brasa'] };

const Biome = {
  POOL: ['catacumba', 'inundado', 'fungo', 'magico', 'infernal'],
  _bannerT: null,
  rollRoute() {
    const td = (typeof CFG !== 'undefined' && CFG.throneDepth) || 21;
    const route = new Array(td + 1).fill('pedra');
    route[0] = route[1] = route[2] = route[3] = route[4] = 'pedra'; // Nível de Pedra: 0-4 (1º portão na prof. 4)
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
    let d = 5;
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
    return d <= 4 ? 'pedra' : d <= 6 ? 'catacumba' : d <= 10 ? 'inundado' : d <= 14 ? 'fungo' : d <= 17 ? 'magico' : 'infernal';
  },
  apply(key) {
    const k = BIOMES[key] ? key : 'pedra';
    if (document.body) document.body.dataset.biome = k;
    const st = $('stage'); if (!st) return;
    const prev = st.dataset.biome, tint = $('biome-tint');
    if (prev && prev !== k && tint && TURBO === 1) { // a cor velha some devagar por cima da nova (degradê não interpola sozinho)
      const cs = getComputedStyle(tint), old = document.createElement('div'); old.className = 'biome-old';
      old.style.cssText = `background:${cs.backgroundImage};mix-blend-mode:${cs.mixBlendMode};opacity:${cs.opacity};transition:none`;
      tint.parentNode.insertBefore(old, tint); void old.offsetWidth; old.style.transition = ''; old.style.opacity = 0; setTimeout(() => old.remove(), 3800);
    }
    st.dataset.biome = k;
  },
  announce(key) {
    const k = BIOMES[key] ? key : 'pedra';
    this.apply(k);
    if (!P || P.lastBiome === k) return;
    P.lastBiome = k;
    if (typeof TURBO !== 'undefined' && TURBO > 1) return;
    if (P.depth > 1 && typeof SFX !== 'undefined') SFX.play('stinger_descer', .6, { exact: true }); // troca de bioma: queda
    const el = $('biome-banner'), info = BIOMES[k], bi = BIOME_IN[k] || ['a', ['']];
    if (!el || !info) return;
    el.innerHTML = `<em></em><small>PROFUNDIDADE ${P.depth}</small><b></b>`;
    el.querySelector('em').textContent = typeof Memory !== 'undefined' ? Memory.fresh('bioma_' + k, bi[1]) : bi[1][0];
    el.querySelector('b').textContent = `Você chega ${bi[0]} ${info.name}`;
    if (typeof Voz !== 'undefined' && P) Voz.note('bioma', { b: k, nm: info.name, art2: bi[0], first: Voz.firstOf('bios', k) });
    el.classList.remove('on'); void el.offsetWidth; setTimeout(() => el.classList.add('on'), 500); // entra depois do escuro da transição
    clearTimeout(this._bannerT);
    this._bannerT = setTimeout(() => el.classList.remove('on'), 4600);
  },
  devSet(key) {
    if (!P) return;
    P.devBiome = key || null;
    this.apply(this.current());
    if (typeof Game !== 'undefined') Game.hud();
    if (typeof SFX !== 'undefined') SFX.forScene(V.scene || 'cross');
  }
};
