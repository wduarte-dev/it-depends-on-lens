// ---------- 5. Visual ----------
const AR = 2752 / 1536;
function fitFrame() {
  const vw = innerWidth, vh = innerHeight; let w = Math.max(vw, vh * AR) * 1.06, h = w / AR;
  if (h < vh * 1.06) { h = vh * 1.06; w = h * AR; }
  const f = $('frame'); f.style.width = w + 'px'; f.style.height = h + 'px';
}
addEventListener('resize', fitFrame); fitFrame();
addEventListener('mousemove', e => { V.mx = e.clientX / innerWidth; V.my = e.clientY / innerHeight; });
addEventListener('touchmove', e => { const t = e.touches[0]; V.mx = t.clientX / innerWidth; V.my = t.clientY / innerHeight; }, { passive: true });

const dustC = $('dust'), dctx = dustC.getContext('2d'); let dust = [];
function sizeDust() { dustC.width = innerWidth; dustC.height = innerHeight; dust = Array.from({ length: 60 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.6 + .3, vx: (Math.random() - .5) * .15, vy: Math.random() * .2 + .03, a: Math.random() })); }
addEventListener('resize', sizeDust); sizeDust();

function loop() {
  V.t += .025;
  const stg = $('stage'); if (stg.scrollTop || stg.scrollLeft) { stg.scrollTop = 0; stg.scrollLeft = 0; }
  V.cx += (V.mx - V.cx) * .08; V.cy += (V.my - V.cy) * .08;
  V.lightR += (V.lightTarget - V.lightR) * .05;
  const flick = 1 + Math.sin(V.t * 7.1) * .012 + Math.sin(V.t * 13.7) * .008 + (Math.random() - .5) * .01;
  const m = $('lighter-mask');
  m.style.setProperty('--mx', (V.cx * 100 + Math.sin(V.t * 5.2) * .5).toFixed(2) + '%');
  m.style.setProperty('--my', (V.cy * 100 + Math.cos(V.t * 4.3) * .5).toFixed(2) + '%');
  m.style.setProperty('--r', Math.max(.5, V.lightR * flick).toFixed(2) + 'vmax');
  if (!V.busy) {
    let sx = 0, sy = 0;
    if (V.shake > .4) { sx = (Math.random() - .5) * V.shake; sy = (Math.random() - .5) * V.shake; V.shake *= .85; } else V.shake = 0;
    const px = (.5 - V.cx) * 26 + sx, py = (.5 - V.cy) * 16 + Math.sin(V.t * .9) * 3.5 + sy;
    $('camera').style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(1.02)`;
  }
  // poeira só aparece perto da luz
  dctx.clearRect(0, 0, dustC.width, dustC.height);
  const lx = V.cx * innerWidth, ly = V.cy * innerHeight, lr = V.lightR / 100 * Math.max(innerWidth, innerHeight) * .7;
  dust.forEach(p => {
    p.x += p.vx + Math.sin(V.t + p.a * 9) * .1; p.y += p.vy; if (p.y > innerHeight) { p.y = -4; p.x = Math.random() * innerWidth; }
    const dd = Math.hypot(p.x - lx, p.y - ly), al = Math.max(0, 1 - dd / (lr || 1)) * .55;
    if (al > .01) { dctx.fillStyle = `rgba(255,220,170,${al.toFixed(3)})`; dctx.beginPath(); dctx.arc(p.x, p.y, p.r, 0, 6.283); dctx.fill(); }
  });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function flash(color, ms = 360, op = .6) { const f = $('fx-flash'); f.style.background = color; f.style.opacity = op; setTimeout(() => f.style.opacity = 0, ms); }
function shake(a = 18) { V.shake = a; }
function setLight(r) { V.lightTarget = r; }

// GFX: overlays recebidos (gfx_*) e mão do jogador (mao_*). Sem o sprite, não faz nada (o flash continua)
const GFX = {
  pop(name, blend = 'mul', o = {}) {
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
    SFX.play('golpe', .55);
    let h = 'mao_' + ((WEAPONS[P.weapon] || {}).hand || 'punho'); if (SPR[h + '2'] && chance(.5)) h += '2'; if (!SPR[h]) return;
    const im = document.createElement('img'); im.src = SPR[h]; im.className = 'mul';
    Object.assign(im.style, { width: '100%', left: '0', top: '0', transform: 'translate(28%,34%) rotate(14deg)', transition: 'transform .16s ease-out, opacity .12s' });
    $('gfx').appendChild(im);
    requestAnimationFrame(() => requestAnimationFrame(() => { im.style.opacity = 1; im.style.transform = 'translate(-4%,-3%) rotate(-8deg) scale(1.04)'; }));
    setTimeout(() => { im.style.transition = 'transform .35s ease-in, opacity .35s'; im.style.transform = 'translate(20%,40%) rotate(10deg)'; im.style.opacity = 0; }, 230);
    setTimeout(() => im.remove(), 800);
  },
  clear() { $('gfx').innerHTML = ''; }
};
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

// imagens faltando: tenta fallback, senão avisa
const missing = new Set();
document.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
  const fb = img.dataset.fallback; if (fb && !img.dataset.tried) { img.dataset.tried = 1; img.src = fb; return; }
  missing.add(img.getAttribute('src')); $('missing').textContent = 'faltando: ' + [...missing].join(', ');
}));

// ---------- 5b. Sprites que entram sozinhos: se o .jpg existir na pasta, substitui o desenho procedural ----------
const SPR = {};
const SPRITE_LIST = ['caverna_0', 'caverna_1', 'caverna_2', 'caverna_maos', 'caverna_poco', 'caverna_porta', 'caverna_altar', 'caverna_bifurcacao',
  'bau', 'rato', 'rato_ataque', 'rato_desvio', 'rato_provoca', 'fantasma', 'fantasma_ataque', 'fantasma_desvio', 'fantasma_provoca',
  'npc', 'npc_imitador', 'npc_grato', 'npc_revela', 'mercador', 'trono', 'trono_homem', 'sala_vazia', 'isqueiro', 'lanca', 'morte',
  'titulo', 'itens', 'final_eco', 'final_silencio', 'final_nome',
  ...['ratazana', 'morcego', 'goblin', 'orc'].flatMap(e => ['idle', 'ataque', 'desvio', 'provoca'].map(p => e + '_' + p))];
// O resto (inimigos novos, painéis, salas, história, GFX, folhas de ícone futuras, mãos) carrega em segundo plano, sem travar o título
const SPRITE_EXTRA = [
  ...['aranha', 'verme', 'cao', 'esqueleto', 'mineiro', 'sanguessuga', 'toupeira', 'sapo', 'limo', 'cultista', 'centopeia', 'carnical', 'sombra', 'afogado', 'olho',
    'imitador', 'lagarto', 'bispo', 'enxame', 'caranguejo', 'faminto', 'rainha_aranha', 'capataz', 'guardiao', 'eco_faminto'].map(e => e + '_idle'),
  ...['agua', 'boca', 'costelas', 'desabada', 'escada', 'fenda', 'grade', 'maos', 'olhos', 'poco', 'porta', 'raizes', 'rosto', 'runas', 'teias', 'velas'].map(e => 'entrada_' + e),
  'cat_ossario', 'cat_tumba', 'cat_grade', 'cat_sarcofago', 'cat_buraco', 'cat_capela', 'fun_cogumelos', 'fun_casulo', 'fun_lago', 'fun_raiz', 'fun_esporos', 'fun_garganta',
  'gfx_impacto', 'gfx_garras', 'gfx_sangue_2', 'gfx_faiscas', 'gfx_poeira', 'bau_mimico',
  ...['poco_desejos', 'altar', 'espelho', 'diario', 'cela', 'cogumelos', 'estatua', 'rio', 'ninho', 'armadilha', 'jogo', 'cadaver', 'cemiterio', 'forja', 'capela',
    'acampamento', 'saida_falsa', 'porta_selada', 'fonte', 'ponte', 'sino'].map(e => 'sala_' + e),
  'elias_queda', 'elias_idolo', 'elias_trono', 'elias_voz', 'pagina_1', 'pagina_2', 'pagina_3', 'itens_2', 'itens_3', 'itens_4', 'itens_5', 'itens_6',
  ...['punho', 'punho2', 'faca', 'adaga', 'espada', 'lamina', 'porrete', 'porrete2', 'haste', 'picareta', 'marreta', 'femur', 'tocha', 'revolver', 'estilingue'].map(e => 'mao_' + e)];
const probe = name => new Promise(res => { const im = new Image(); im.onload = () => { SPR[name] = im.src; res(); }; im.onerror = () => res(); im.src = 'img/' + name + '.jpg'; });
const spritesReady = Promise.all(SPRITE_LIST.map(probe)).then(() => { if (SPR.titulo) $('title-bg').style.backgroundImage = `url(${SPR.titulo})`; });
const extrasReady = spritesReady.then(async () => { for (let i = 0; i < SPRITE_EXTRA.length; i += 6) await Promise.all(SPRITE_EXTRA.slice(i, i + 6).map(probe)); });

// ---------- 6. Texto e escolhas ----------
const Text = {
  timer: null, full: '', resolve: null, kind: null, auto: false, waiting: null, // auto = passa sozinho (luta); senão espera clique/espaço depois de escrever
  say(speaker, text, kind = null, speed = 24) {
    const t = Flow.tok; clearInterval(this.timer); this.waiting = null;
    const el = $('text'); el.className = kind || ''; $('speaker').textContent = speaker || '';
    this.kind = kind; this.full = text;
    if ((kind === 'voice' || kind === 'thing') && text.length > 3 && chance(.55)) SFX.play('sussurro', kind === 'thing' ? .6 : .32, { echo: true, rate: kind === 'thing' ? .7 : 1 });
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

// Tela cheia
const Fs = {
  on() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
  toggle() {
    const d = document, el = d.documentElement;
    if (this.on()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const f = el.requestFullscreen || el.webkitRequestFullscreen; if (f) f.call(el).catch(() => {}); }
  },
  sync() { const b = $('fs-btn'); if (b) b.textContent = this.on() ? 'SAIR DA TELA CHEIA' : 'TELA CHEIA'; fitFrame(); }
};
document.addEventListener('fullscreenchange', () => Fs.sync()); document.addEventListener('webkitfullscreenchange', () => Fs.sync());

const voice = (t) => Text.say(P && P.voiceName ? P.voiceName : 'A VOZ', t, 'voice');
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
