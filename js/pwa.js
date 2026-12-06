// ---------- PWA: instalar no celular, tela cheia, baixar tudo pra jogar offline ----------
const PWA = {
  deferred: null,
  standalone: matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true,
  ios: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  sw: null,
  ver: (document.getElementById('title-ver') || {}).textContent || '', // versão escrita no título (index.html)
  build: (document.getElementById('title-ver') || { dataset: {} }).dataset.build || '',
  async checkBuild() { // compara a versão carregada com a publicada: ✓ ATUALIZADO ou aviso pra recarregar
    const el = $('title-ver'); if (!el || !this.build || !location.protocol.startsWith('http')) return;
    try {
      const j = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json();
      if (j.build === this.build) { el.textContent = 'v' + this.build + ' ✓ ATUALIZADO'; el.title = 'Você está na versão mais nova publicada.'; el.classList.add('ok'); }
      else { el.textContent = 'v' + this.build + ' ⚠ há versão nova (v' + j.build + '): recarregue (Ctrl+F5)'; el.title = 'Recarregue a página sem cache.'; el.classList.add('old'); }
    } catch (e) { el.textContent = 'v' + this.build + ' (offline)'; }
  },
  init() {
    this.checkBuild();
    if (location.protocol.startsWith('http') && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').then(r => { this.sw = r; $('off-btn').style.display = ''; }).catch(() => {});
      // versão nova publicada: o service worker novo assume -> recarrega (se ainda está no título) e o selo mostra "atualizado"
      const had = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!had || this.swapped) return; this.swapped = true;
        if (!$('title').classList.contains('gone')) { sessionStorage.setItem('idol_upd', 1); location.reload(); }
        else $('title-ver').textContent = this.ver + ' · versão nova ao recomeçar';
      });
      if (sessionStorage.getItem('idol_upd')) { sessionStorage.removeItem('idol_upd'); $('title-ver').textContent = this.ver + ' ✓ atualizado'; }
    }
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.deferred = e; this.refresh(); });
    addEventListener('appinstalled', () => { this.deferred = null; this.standalone = true; this.refresh(); });
    this.refresh();
  },
  refresh() {
    // instalar: só aparece se o navegador deixa (Android/PC) ou no iPhone (instruções). Dentro do app instalado some.
    $('inst-btn').style.display = !this.standalone && (this.deferred || this.ios) && location.protocol.startsWith('http') ? '' : 'none';
    Fs.sync();
  },
  async install() {
    if (this.deferred) { this.deferred.prompt(); try { await this.deferred.userChoice; } catch (e) {} this.deferred = null; this.refresh(); return; }
    this.help();
  },
  help() {
    $('install-text').innerHTML = this.ios
      ? 'No iPhone/iPad (Safari):<br>1. Toque em <b>Compartilhar</b> (o quadrado com a seta pra cima)<br>2. Role e toque em <b>Adicionar à Tela de Início</b><br>3. Abra pelo ícone: o jogo abre em tela cheia.'
      : 'No menu do navegador (⋮), toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>. Depois abra pelo ícone: o jogo abre em tela cheia.';
    $('install-help').classList.add('open');
  },
  async offline() { // baixa tudo (imagens, sons, músicas) pro cache; depois funciona sem internet
    const b = $('off-btn'); if (b.dataset.busy) return; b.dataset.busy = 1;
    try {
      const list = (await (await fetch('assets.json', { cache: 'no-store' })).json()).filter(u => !(u.startsWith('sfx/') && !u.endsWith('.' + SFX_EXT))), c = await caches.open((await caches.keys()).find(k => k.startsWith('idol-media-')) || 'idol-media-idol-v1.1-expansao');
      let done = 0; const q = list.slice(), work = async () => { while (q.length) { const u = q.shift(); try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); } } catch (e) {} b.textContent = `BAIXANDO ${Math.round(++done / list.length * 100)}%`; } };
      await Promise.all([work(), work(), work(), work()]); b.textContent = 'OFFLINE ✓';
    } catch (e) { b.textContent = 'FALHOU, TENTE DE NOVO'; }
    delete b.dataset.busy;
  }
};
const Fs = {
  can() { const el = document.documentElement; return !!(el.requestFullscreen || el.webkitRequestFullscreen); },
  on() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
  toggle() {
    const d = document, el = d.documentElement;
    if (this.on()) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
    const f = el.requestFullscreen || el.webkitRequestFullscreen; if (!f) return PWA.help();
    Promise.resolve(f.call(el)).then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); }).catch(() => PWA.help());
  },
  sync() { // iPhone não tem tela cheia no navegador: o botão some e o caminho é instalar o app
    const b = $('fs-btn'); if (!b) return;
    b.style.display = this.can() && !PWA.standalone ? '' : 'none';
    b.textContent = this.on() ? 'SAIR DA TELA CHEIA' : 'TELA CHEIA'; fitFrame();
  }
};
document.addEventListener('fullscreenchange', () => Fs.sync()); document.addEventListener('webkitfullscreenchange', () => Fs.sync());
PWA.init();
