// ---------- 5. Visual ----------
const AR = 2752 / 1536;
function fitFrame() {
  const vw = innerWidth, vh = innerHeight; let w = Math.max(vw, vh * AR) * 1.06, h = w / AR;
  if (h < vh * 1.06) { h = vh * 1.06; w = h * AR; }
  const f = $('frame'); f.style.width = w + 'px'; f.style.height = h + 'px';
}
addEventListener('resize', fitFrame); fitFrame();
function pointLight(e) {
  if (!e.isPrimary || e.target.closest('#ui, #qte, #parry, #aim, button, input, select, textarea, a, [role="button"]')) return;
  V.mx = e.clientX / innerWidth;
  V.my = e.clientY / innerHeight;
}
const lightStage = $('stage');
lightStage.addEventListener('pointerdown', pointLight, { passive: true });
lightStage.addEventListener('pointermove', pointLight, { passive: true });

const dustC = $('dust'), dctx = dustC.getContext('2d'), RUNES = ['◈', '◬', '☉', '⟐', '✧', '☍', '⌬'];
let dust = [], ripples = [];
function sizeDust() {
  dustC.width = innerWidth; dustC.height = innerHeight;
  dust = Array.from({ length: 76 }, (_, i) => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 1.8 + .4, vx: (Math.random() - .5) * .2, vy: Math.random() * .24 + .04,
    a: Math.random(), kind: i < 14 ? 'rune' : 'p', ch: RUNES[i % RUNES.length], phase: Math.random() * 6.283
  }));
  ripples = [];
}
addEventListener('resize', sizeDust); sizeDust();

// Luz do isqueiro sem repintar a tela: o gradiente é pintado UMA vez num quadrado bem maior que a tela (#lm) e só se move e escala
// por transform (trabalho do compositor, de graça). Só repinta quando o raio sai de 0,8x..1,25x do raio-base (transição de setLight),
// nunca pelo tremor da chama nem pelo mouse. Mesmo gradiente, mesmas paradas de cor que o CSS antigo.
const Light = {
  el: null, rb: 0, S: 0, W: 0, H: 0,
  init() {
    this.el = document.createElement('div'); this.el.id = 'lm'; $('lighter-mask').appendChild(this.el);
    this.size(); addEventListener('resize', () => this.size());
  },
  size() { // lado = 2,6x a diagonal: cobre a tela inteira com o centro em qualquer ponto, mesmo na escala mínima (0,8)
    this.W = innerWidth; this.H = innerHeight; this.S = Math.ceil(Math.hypot(this.W, this.H) * 2.6);
    this.el.style.width = this.el.style.height = this.S + 'px'; this.rb = 0;
  },
  update(mxPct, myPct, rVmax) {
    const r = rVmax * Math.max(this.W, this.H) / 100; let k = this.rb ? r / this.rb : 0;
    if (!this.rb || k < .8 || k > 1.25) { // repinta o gradiente com o raio novo (raro)
      this.rb = Math.max(1, r); k = r / this.rb;
      this.el.style.background = `radial-gradient(circle ${this.rb.toFixed(1)}px at 50% 50%, rgba(255,190,110,.05) 0%, rgba(10,8,6,.32) 46%, rgba(0,0,0,.9) 84%, rgba(0,0,0,.985) 100%)`;
    }
    const x = mxPct / 100 * this.W - this.S / 2, y = myPct / 100 * this.H - this.S / 2;
    this.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${k.toFixed(4)})`;
  }
};
Light.init();

function loop() {
  V.t += .025;
  const stg = $('stage'); if (stg.scrollTop || stg.scrollLeft) { stg.scrollTop = 0; stg.scrollLeft = 0; }
  V.cx += (V.mx - V.cx) * .08; V.cy += (V.my - V.cy) * .08;
  V.lightR += (V.lightTarget - V.lightR) * .05;
  const flick = 1 + Math.sin(V.t * 7.1) * .012 + Math.sin(V.t * 13.7) * .008 + (Math.random() - .5) * .01;
  Light.update(V.cx * 100 + Math.sin(V.t * 5.2) * .5, V.cy * 100 + Math.cos(V.t * 4.3) * .5, Math.max(.5, V.lightR * flick));
  if (!V.busy) {
    let sx = 0, sy = 0;
    if (V.shake > .4) { sx = (Math.random() - .5) * V.shake; sy = (Math.random() - .5) * V.shake; V.shake *= .85; } else V.shake = 0;
    // balanço de cabeça leve: respiração (sobe/desce) + oito lento de lado + inclinação mínima; em luta, mais tenso e rápido
    const tense = C && C.active ? 1.6 : 1, bt = V.t * tense;
    const bx = Math.sin(bt * .45) * 4, by = Math.sin(bt * .9) * 3.5 + Math.abs(Math.sin(bt * .45)) * 2.5, br = Math.sin(bt * .45 + .6) * .35;
    const px = (.5 - V.cx) * 26 + sx + bx, py = (.5 - V.cy) * 16 + by + sy;
    $('camera').style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${br.toFixed(3)}deg) scale(1.025)`;
  }
  // partículas por bioma
  dctx.clearRect(0, 0, dustC.width, dustC.height);
  const lx = V.cx * innerWidth, ly = V.cy * innerHeight, lr = V.lightR / 100 * Math.max(innerWidth, innerHeight) * .72;
  const bio = typeof Biome !== 'undefined' ? Biome.current() : 'pedra';
  if (bio === 'inundado') {
    if (ripples.length < 7 && Math.random() < .09) ripples.push({ x: Math.random() * innerWidth, y: innerHeight * (.72 + Math.random() * .25), r: 2, max: 18 + Math.random() * 24, op: .38 });
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]; rp.r += .45; rp.op *= .96;
      if (rp.r > rp.max || rp.op < .02) { ripples.splice(i, 1); continue; }
      dctx.strokeStyle = `rgba(155,215,250,${rp.op.toFixed(3)})`; dctx.lineWidth = 1;
      dctx.beginPath(); dctx.ellipse(rp.x, rp.y, rp.r, rp.r * .28, 0, 0, 6.283); dctx.stroke();
    }
  }
  dust.forEach(p => {
    const dd = Math.hypot(p.x - lx, p.y - ly), near = Math.max(0, 1 - dd / (lr || 1));
    if (bio === 'fungo') {
      p.x += Math.sin(V.t * .7 + p.phase) * .25; p.y -= (.18 + p.r * .14);
      if (p.y < -6) { p.y = innerHeight + 6; p.x = Math.random() * innerWidth; }
      const al = Math.min(.75, (.18 + near * .52) * (.65 + .35 * Math.sin(V.t * 1.8 + p.phase)));
      dctx.fillStyle = `rgba(145,255,115,${al.toFixed(3)})`; dctx.beginPath(); dctx.arc(p.x, p.y, p.r * 1.15, 0, 6.283); dctx.fill();
    } else if (bio === 'inundado') {
      p.x -= .25; p.y += 2.2 + p.r * 1.4;
      if (p.y > innerHeight + 12) { p.y = -12; p.x = Math.random() * innerWidth; }
      const al = .08 + near * .45;
      dctx.strokeStyle = `rgba(170,220,255,${al.toFixed(3)})`; dctx.lineWidth = Math.max(.8, p.r * .55);
      dctx.beginPath(); dctx.moveTo(p.x, p.y); dctx.lineTo(p.x + .8, p.y - 10 - p.r * 3); dctx.stroke();
    } else if (bio === 'magico') {
      p.x += Math.sin(V.t * .6 + p.phase) * .18; p.y -= (.15 + p.r * .1);
      if (p.y < -12) { p.y = innerHeight + 12; p.x = Math.random() * innerWidth; }
      if (p.kind === 'rune') {
        const pulse = .5 + .5 * Math.sin(V.t * 1.1 + p.phase), al = Math.min(.45, (.08 + near * .38) * pulse);
        if (al > .02) { dctx.font = `${12 + Math.round(p.r * 3)}px Georgia, serif`; dctx.fillStyle = `rgba(210,155,255,${al.toFixed(3)})`; dctx.fillText(p.ch, p.x, p.y); }
      } else {
        const al = Math.min(.7, .16 + near * .48);
        dctx.fillStyle = `rgba(195,130,255,${al.toFixed(3)})`; dctx.beginPath(); dctx.arc(p.x, p.y, p.r, 0, 6.283); dctx.fill();
      }
    } else if (bio === 'infernal') {
      p.x += .18 + Math.sin(V.t * 1.4 + p.phase) * .35; p.y -= (.7 + p.r * .55);
      if (p.y < -8) { p.y = innerHeight + 8; p.x = Math.random() * innerWidth; }
      const flickA = .55 + .45 * Math.sin(V.t * 4.5 + p.phase), al = Math.min(.88, (.28 + near * .55) * flickA);
      dctx.fillStyle = p.a > .5 ? `rgba(255,140,45,${al.toFixed(3)})` : `rgba(255,65,30,${al.toFixed(3)})`;
      dctx.beginPath(); dctx.arc(p.x, p.y, p.r * 1.1, 0, 6.283); dctx.fill();
    } else if (bio === 'catacumba') {
      p.x += Math.sin(V.t * .5 + p.phase) * .1; p.y += .18 + p.r * .06;
      if (p.y > innerHeight + 4) { p.y = -4; p.x = Math.random() * innerWidth; }
      const al = near * .46;
      if (al > .01) { dctx.fillStyle = `rgba(195,205,215,${al.toFixed(3)})`; dctx.beginPath(); dctx.arc(p.x, p.y, p.r, 0, 6.283); dctx.fill(); }
    } else {
      p.x += p.vx + Math.sin(V.t + p.a * 9) * .1; p.y += p.vy;
      if (p.y > innerHeight) { p.y = -4; p.x = Math.random() * innerWidth; }
      const al = near * .55;
      if (al > .01) { dctx.fillStyle = `rgba(255,220,170,${al.toFixed(3)})`; dctx.beginPath(); dctx.arc(p.x, p.y, p.r, 0, 6.283); dctx.fill(); }
    }
  });
  GFX.hand();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function flash(color, ms = 360, op = .6) { const f = $('fx-flash'); f.style.background = color; f.style.opacity = op; setTimeout(() => f.style.opacity = 0, ms); }
function shake(a = 18) { V.shake = a; }
function setLight(r) { V.lightTarget = r; }

// GFX: overlays recebidos (gfx_*) e mão do jogador (mao_*). Sem o sprite, não faz nada (o flash continua)
const GFX = {
  pop(name, blend = 'mul', o = {}) {
    if (name === 'gfx_sangue_2') name = pick(['gfx_sangue_1', 'gfx_sangue_2'].filter(n => SPR[n])) || name; // varia o respingo se houver mais de um
    if (!SPR[name]) return;
    const im = document.createElement('img'), s = o.size || 46, rot = o.rot != null ? o.rot : (Math.random() - .5) * 50;
    im.src = SPR[name]; im.className = blend; im.style.width = s + '%';
    im.style.left = (o.x != null ? o.x : 50 - s / 2 + (Math.random() - .5) * 10) + '%';
    im.style.top = (o.y != null ? o.y : 6 + (Math.random() - .5) * 8) + '%';
    im.style.transform = `rotate(${rot}deg) scale(.82)`; $('gfx').appendChild(im);
    requestAnimationFrame(() => requestAnimationFrame(() => { im.style.opacity = o.op || .95; im.style.transform = `rotate(${rot}deg) scale(1.06)`; }));
    const hold = o.hold || 280;
    setTimeout(() => { im.style.transition = 'opacity .55s'; im.style.opacity = 0; }, hold);
    setTimeout(() => im.remove(), hold + 700);
  },
  swing() { // mão em primeira pessoa entra pelo canto e golpeia
    this.swingT = Date.now();
    SFX.play('golpe', .55);
    let h = 'mao_' + ((WEAPONS[P.weapon] || {}).hand || 'punho'); if (SPR[h + '2'] && chance(.5)) h += '2'; if (!SPR[h]) h = 'mao_punho'; if (!SPR[h]) return;
    const im = document.createElement('img'); im.src = SPR[h]; im.className = 'mul';
    Object.assign(im.style, { width: '100%', left: '0', top: '0', transform: 'translate(28%,34%) rotate(14deg)', transition: 'transform .16s ease-out, opacity .12s' });
    $('gfx').appendChild(im);
    requestAnimationFrame(() => requestAnimationFrame(() => { im.style.opacity = 1; im.style.transform = 'translate(-4%,-3%) rotate(-8deg) scale(1.04)'; }));
    setTimeout(() => { im.style.transition = 'transform .35s ease-in, opacity .35s'; im.style.transform = 'translate(20%,40%) rotate(10deg)'; im.style.opacity = 0; }, 230);
    setTimeout(() => im.remove(), 800);
  },
  clear() { $('gfx').innerHTML = ''; },
  // Mão parada no canto durante a luta (estilo primeira pessoa): balança com a respiração, some no golpe
  hand() {
    let el = $('hand-idle'); if (!el) { el = document.createElement('img'); el.id = 'hand-idle'; $('gfx').parentNode.insertBefore(el, $('gfx')); }
    let h = P ? 'mao_' + ((WEAPONS[P.weapon] || {}).hand || 'punho') : null; if (h && !SPR[h]) h = 'mao_punho'; const on = !!(h && SPR[h] && C && C.active && Date.now() - (this.swingT || 0) > 650);
    if (on && el.dataset.h !== h) { el.src = SPR[h]; el.dataset.h = h; }
    el.classList.toggle('on', on);
    if (on) { const b = Math.sin(V.t * 1.6) * 6, s = Math.sin(V.t * .8) * 4; el.style.transform = `translate(${24 + s * .25}%, ${30 + b * .35}%) rotate(${-4 + s * .3}deg)`; }
  }
};
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

// HUD de memória da luta: esquerda = o que você sabe de você, direita = o que sabe do inimigo. "????" até checar no STATUS.
// É memória, não leitura ao vivo: mostra há quantos turnos você olhou (o valor real já pode ter mudado).
const ICO = { // ícones desenhados (traço de nanquim)
  hp: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.2-9C1.3 8.6 3.4 5 6.8 5c2 0 3.4 1.1 5.2 3 1.8-1.9 3.2-3 5.2-3 3.4 0 5.5 3.6 4 7-2.2 4.4-9.2 9-9.2 9z"/></svg>',
  dmg: '<svg viewBox="0 0 24 24"><path d="M4 20l9-9M13 11l6-6 1 1-6 6M7 15l2 2M5 19l-1 1"/><path d="M16 15c1 1 1 3 0 4M19 13c1.5 2 1.5 5 0 7"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  guard: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 5-3.4 8.3-7 10-3.6-1.7-7-5-7-10V6z"/><path d="M12 7l-2 4 3 2-2 4"/></svg>'
};
const Mem = {
  show() { $('mem-l').classList.add('on'); $('mem-r').classList.add('on'); this.draw(); },
  hide() { $('mem-l').classList.remove('on'); $('mem-r').classList.remove('on'); },
  row(ic, k, m, extra = '') { const age = m ? C.turn - m.t : 0;
    return `<div class="mrow${m ? '' : ' unk'}">${ICO[ic]}<b>${k}</b><span>${m ? m.v + extra : '????'}</span>${m ? `<i>${age ? 'há ' + age + ' turno' + (age > 1 ? 's' : '') : 'agora'}</i>` : ''}</div>`; },
  draw(flashIt) {
    if (!C || !$('mem-l')) return; const m = C.mem;
    const ch = Math.min(3, C.charge || 0), pips = [0, 1, 2].map(i => `<em class="${i < ch ? 'on' : ''}"></em>`).join(''); // provocações: 3 liberam o Ataque Imprevisível
    $('mem-l').innerHTML = `<h4>SUA MEMÓRIA</h4>${this.row('hp', 'HP', m.plyrHp)}${this.row('dmg', 'DANO', m.plyrDmg)}<div class="mrow charge${ch >= 3 ? ' full' : ''}"><b>IMPREVISÍVEL</b><span>${pips}</span></div>`;
    $('mem-r').innerHTML = `<h4>${(C.name || 'INIMIGO').toUpperCase()}</h4>${this.row('eye', 'HP', m.enemyHp)}${this.row('guard', 'DANO', m.enemyDmg, m.enemyDmg ? ' · ' + m.enemyDmg.w : '')}`;
    if (flashIt) ['mem-l', 'mem-r'].forEach(id => { const e = $(id); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); });
  },
  // STATUS: o valor descoberto sai do texto do STATUS e voa em arco até a linha da memória onde fica guardado; a linha só muda quando ele chega
  fly(ic) {
    const map = { hp: ['mem-l', 0, 'plyrHp'], dmg: ['mem-l', 1, 'plyrDmg'], eye: ['mem-r', 0, 'enemyHp'], guard: ['mem-r', 1, 'enemyDmg'] }[ic];
    const from = $('modal-out'), panel = map && $(map[0]), row = panel && panel.querySelectorAll('.mrow')[map[1]];
    if (!row || !from || TURBO > 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return this.draw(true);
    const m = C.mem[map[2]], txt = m.v + (ic === 'guard' ? ' · ' + m.w : ''), a = from.getBoundingClientRect(), b = row.querySelector('span').getBoundingClientRect();
    const el = document.createElement('div'); el.className = 'mem-fly'; el.innerHTML = ICO[ic] + '<span></span>'; el.querySelector('span').textContent = txt; document.body.appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight, x0 = a.left + a.width / 2 - w / 2, y0 = a.bottom - h - 6, x1 = (map[0] === 'mem-l' ? b.left : b.right - w), y1 = b.top + b.height / 2 - h / 2;
    const t0 = performance.now(), dur = 620, tok = Flow.tok;
    const step = now => {
      if (tok !== Flow.tok || !C) { el.remove(); return; }
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3), arc = Math.sin(p * Math.PI) * -70; // sobe e desce
      el.style.transform = `translate(${x0 + (x1 - x0) * e}px, ${y0 + (y1 - y0) * e + arc}px) scale(${1.25 - .45 * e})`; el.style.opacity = p < .9 ? 1 : (1 - p) * 10;
      if (p < 1) return requestAnimationFrame(step);
      el.remove(); this.draw(); const r2 = $(map[0]).querySelectorAll('.mrow')[map[1]]; if (r2) r2.classList.add('got');
      Audio2.tone(880, .06, 'triangle', .04); Audio2.tone(1320, .08, 'sine', .03);
    };
    el.style.transform = `translate(${x0}px, ${y0}px) scale(1.25)`; requestAnimationFrame(step);
  }
};

// imagens faltando: tenta fallback, senão avisa
const missing = new Set();
document.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
  const fb = img.dataset.fallback; if (fb && !img.dataset.tried) { img.dataset.tried = 1; img.src = fb; return; }
  // sprite que o cache dizia que existia mas sumiu (versão nova apagou o arquivo): esquece ele e a pose cai no idle + animação por código
  const src = img.getAttribute('src'); Object.keys(SPR).forEach(k => { if (SPR[k] === img.src || SPR[k] === src) delete SPR[k]; });
  const pose = (img.id || '').replace('pose-', '');
  if (img.id.startsWith('pose-') && pose !== 'idle' && C && C.has) {
    C.has[pose] = false; const idle = $('pose-idle'); if (idle && idle.src) img.src = idle.src;
    if (C.active && img.classList.contains('visible')) Combat.setPose(pose);
  }
  missing.add(src); if (/[?&]dev\b/.test(location.search)) $('missing').textContent = 'faltando: ' + [...missing].join(', '); // aviso só no modo dev
}));

// ---------- 5b. Sprites que entram sozinhos: se o .jpg existir na pasta, substitui o desenho procedural ----------
const SPR = {};
const SPRITE_LIST = ['caverna_0', 'caverna_1', 'caverna_2', 'caverna_maos', 'caverna_poco', 'caverna_porta', 'caverna_altar', 'caverna_bifurcacao',
  'bau', 'rato', 'rato_ataque', 'rato_desvio', 'rato_provoca', 'fantasma', 'fantasma_ataque', 'fantasma_desvio', 'fantasma_provoca',
  'npc', 'npc_imitador', 'npc_grato', 'npc_revela2', 'bau_vazio', 'bau_comum', 'mercador', 'trono', 'trono_homem', 'sala_vazia', 'isqueiro', 'lanca', 'morte',
  'titulo', 'itens', 'final_eco', 'final_silencio', 'final_nome',
  ...['ratazana', 'morcego', 'goblin', 'orc'].flatMap(e => ['idle', 'ataque', 'desvio', 'provoca'].map(p => e + '_' + p))];
// O resto (inimigos novos, painéis, salas, história, GFX, folhas de ícone futuras, mãos) carrega em segundo plano, sem travar o título
const SPRITE_EXTRA = [
  'morcego_noite', 'morcego_noite_alerta', 'morcego_noite_ataque', // sprite do morcego do escuro (js/morcegos.js); sem ele desenha por código
  ...['aranha', 'verme', 'cao', 'esqueleto', 'mineiro', 'sanguessuga', 'toupeira', 'sapo', 'limo', 'cultista', 'centopeia', 'carnical', 'sombra', 'afogado', 'olho',
    'imitador', 'lagarto', 'bispo', 'enxame', 'caranguejo', 'faminto', 'rainha_aranha', 'capataz', 'guardiao', 'eco_faminto'].map(e => e + '_idle'),
  ...['agua', 'boca', 'costelas', 'desabada', 'escada', 'fenda', 'grade', 'maos', 'olhos', 'poco', 'porta', 'raizes', 'rosto', 'runas', 'teias', 'velas'].map(e => 'entrada_' + e),
  'cat_ossario', 'cat_tumba', 'cat_grade', 'cat_sarcofago', 'cat_buraco', 'cat_capela', 'fun_cogumelos', 'fun_casulo', 'fun_lago', 'fun_raiz', 'fun_esporos', 'fun_garganta', 'entrada_trilho', 'entrada_elevador', 'entrada_cordas', 'cat_nicho', 'cat_estatuas', 'cat_velario', 'fun_ninho', 'fun_olhos', 'fun_cachoeira',
  'gfx_sangue_1', 'gfx_rachadura', 'gfx_tinta', 'gfx_maos', 'gfx_rosto', 'gfx_ossos', 'gfx_fumaca', 'gfx_nevoa', 'gfx_chama', 'gfx_olhos', 'gfx_lente',
  'gfx_alavanca', 'carrasco_caca', 'gfx_impacto', 'gfx_garras', 'gfx_sangue_2', 'gfx_faiscas', 'gfx_poeira', 'bau_mimico', 'bau_mimico_aberto',
  ...['poco_desejos', 'altar', 'espelho', 'diario', 'cela', 'cogumelos', 'estatua', 'rio', 'ninho', 'armadilha', 'jogo', 'cadaver', 'cemiterio', 'forja', 'capela',
    'acampamento', 'saida_falsa', 'porta_selada', 'fonte', 'ponte', 'sino', 'roleta_coronel', 'fenda_viva', 'mae_ouro', 'gas_grisu', 'mesa_brandt', 'fogueira_falsa'].map(e => 'sala_' + e),
  'inu_comporta', 'inu_poco_cheio', 'inu_galeria_submersa', 'mag_cristais', 'mag_arco_runas', 'mag_lentes', 'inf_fornalha', 'inf_fenda_brasa', 'inf_correntes_fogo', 'inf_veio_vermelho',
  'elias_queda', 'elias_idolo', 'elias_trono', 'elias_voz', 'pagina_1', 'pagina_2', 'pagina_3', 'itens_2', 'itens_3', 'itens_4', 'itens_5', 'itens_6',
  ...['punho', 'punho2', 'faca', 'adaga', 'espada', 'lamina', 'porrete', 'porrete2', 'haste', 'picareta', 'marreta', 'femur', 'tocha', 'revolver', 'estilingue', 'lanca', 'machado', 'foice', 'dinamite', 'pedra', 'socoingles', 'incensario', 'corrente', 'foice_grande', 'lanterna', 'eco'].map(e => 'mao_' + e),
  ...['guardiao', 'capataz', 'rainha_aranha', 'eco_faminto'].flatMap(e => ['ataque', 'desvio', 'provoca'].map(x => e + '_' + x)),
  ...['cego_lamparina', 'espelho_vivo', 'afogado_mare', 'sino_brasa', 'gigante_fungo', 'carrasco'].flatMap(e => ['idle', 'ataque', 'desvio', 'provoca'].map(x => e + '_' + x)),
  ...['cego', 'eco'].flatMap(k => ['', '_ataque', '_desvio', '_provoca'].map(x => 'fantasma_' + k + x)), 'fantasma_menina', 'fantasma_menina_ataque', 'fantasma_menina_desvio', 'fantasma_menina_provoca', 'final_eco_f', 'final_eco_n', 'status_vida', 'status_dano', 'status_olhar', 'status_guarda', ...[4, 5, 6, 7, 8, 9, 10].map(i => 'pagina_' + i)];
// efeitos (gfx_) e mãos (mao_) vêm em .webp com transparência de verdade (sem fundo branco/preto); o resto é .jpg
// BAD: arquivos com defeito (mao_lanca tem fundo bege, não transparente). Tirar daqui quando chegar o novo.
const BAD = new Set([]);
const probe = name => new Promise(res => { if (BAD.has(name)) return res(); const exts = /^(gfx|mao|status|morcego_noite)/.test(name) ? ['webp', 'jpg'] : ['jpg'];
  const tryExt = i => { if (i >= exts.length) return res(); const im = new Image(); im.onload = () => { SPR[name] = im.src; res(); }; im.onerror = () => tryExt(i + 1); im.src = 'img/' + name + '.' + exts[i]; }; tryExt(0); });
const spritesReady = Promise.all(SPRITE_LIST.map(probe)).then(() => { if (SPR.titulo) $('title-bg').style.backgroundImage = `url(${SPR.titulo})`; });
const extrasReady = spritesReady.then(async () => { for (let i = 0; i < SPRITE_EXTRA.length; i += 6) await Promise.all(SPRITE_EXTRA.slice(i, i + 6).map(probe)); });

// ---------- 6. Texto e escolhas ----------
const Text = {
  timer: null, full: '', resolve: null, kind: null, auto: false, waiting: null, // auto = passa sozinho (luta); senão espera clique/espaço depois de escrever
  say(speaker, text, kind = null, speed = 24) {
    const t = Flow.tok; clearInterval(this.timer); this.waiting = null;
    const el = $('text'); el.className = kind || ''; $('speaker').textContent = speaker || '';
    this.kind = kind; this.full = text;
    if ((kind === 'voice' || kind === 'thing') && text.length > 3 && chance(.55)) SFX.play('sussurro', kind === 'thing' ? .55 : .3, { echo: true, rate: kind === 'thing' ? .85 : 1 });
    const plain = text.replace(/\*/g, '');
    el.textContent = '';
    return new Promise(res => {
      let i = 0;
      const done = () => { clearInterval(this.timer); this.timer = null; el.innerHTML = this.render(text); this.skip = null;
        if (this.auto || TURBO > 1) { setTimeout(() => { if (t === Flow.tok) res(); }, 120 / TURBO); return; }
        el.insertAdjacentHTML('beforeend', ' <span class="more">▼</span>');
        this.waiting = () => { this.waiting = null; const m = el.querySelector('.more'); if (m) m.remove(); if (t === Flow.tok) res(); };
      };
      this.skip = done;
      this.timer = setInterval(() => {
        const ch = plain[i++]; if (ch === undefined) return done();
        el.textContent += ch;
        if (ch !== ' ' && i % 2 === 0) Audio2.blip(kind);
      }, (kind === 'voice' ? speed + 14 : speed) / TURBO);
      if (TURBO > 1) done();
    });
  },
  render(t) { const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); return esc(t).replace(/\*([^*]+)\*/g, (_, w) => w.split('').map(c => c === ' ' ? ' ' : `<span class="sh">${c}</span>`).join('')); },
  clear() { clearInterval(this.timer); this.waiting = null; $('text').textContent = ''; $('speaker').textContent = ''; },
  advance() { if (this.skip) this.skip(); else if (this.waiting) this.waiting(); } // 1º clique termina de escrever, 2º passa
};
// Clique em qualquer lugar da tela (fora de botões/menus) ou Espaço/Enter passa o diálogo
document.addEventListener('click', e => { if (!e.target.closest('#choices,#modal,.mini-btn,#title,#dev,#page,#cutscene,button,input,select')) Text.advance(); });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button,input,select') && (Text.skip || Text.waiting)) { e.preventDefault(); Text.advance(); } });
const voice = (t) => Text.say(P && P.voiceName ? P.voiceName : 'A VOZ', typeof AI !== 'undefined' ? AI.moody(t) : t, 'voice');
const ghostSay = (who, t) => Text.say(who, t, 'ghost');
const narr = (t) => Text.say('', t, null, 20);

function choose(list) { // list: [{label, id, cls, disabled}] -> Promise(id)
  const t = Flow.tok, box = $('choices'); box.innerHTML = '';
  return new Promise(res => {
    list.forEach((it, i) => {
      const b = document.createElement('button');
      b.className = 'choice' + (it.cls ? ' ' + it.cls : ''); b.textContent = it.label; b.disabled = !!it.disabled;
      b.style.animationDelay = (i * .06) + 's';
      b.onclick = () => { if (t !== Flow.tok) return; box.innerHTML = ''; Audio2.tone(240, .05, 'square', .02); res(it.id !== undefined ? it.id : it.label); };
      box.appendChild(b);
    });
  });
}
function clearChoices() { $('choices').innerHTML = ''; }
function askName() {
  const t = Flow.tok, box = $('choices');
  box.innerHTML = '<div id="name-row"><input id="name-in" maxlength="16" placeholder="seu nome" autocomplete="off"><button class="choice" id="name-ok">[ Responder ]</button></div>';
  const inp = $('name-in'); setTimeout(() => inp.focus(), 50);
  return new Promise(res => {
    const go = () => { if (t !== Flow.tok) return; const v = inp.value.trim().replace(/[<>*]/g, '') || '...'; box.innerHTML = ''; res(v); };
    $('name-ok').onclick = go; inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
  });
}
