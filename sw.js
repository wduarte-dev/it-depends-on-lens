// Service worker do jogo.
// - Casca (html/css/js): rede primeiro, cache de reserva (atualiza sozinho quando há internet, funciona sem).
// - Imagens e sons: cache primeiro; entram no cache conforme você joga, ou todos de uma vez pelo botão OFFLINE.
const VER = 'idol-v1.2-saves', SHELL = 'idol-shell-' + VER, MEDIA = 'idol-media-' + VER; // mídia troca junto com a versão (sprite substituído com o mesmo nome)
const CORE = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/config.js', 'js/core.js', 'js/biomes.js', 'js/names.js', 'js/gender.js', 'js/profile.js', 'js/ai.js', 'js/voz.js', 'js/eventos.js', 'js/carrasco.js', 'js/audio.js', 'js/music.js', 'js/visual.js', 'js/draw.js', 'js/data.js', 'js/game.js', 'js/rooms.js', 'js/qte.js', 'js/combat.js',
  'js/encounters.js', 'js/throne.js', 'js/story.js', 'js/special.js', 'js/pwa.js', 'js/saves.js', 'js/main.js'];

self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('idol-shell-') && k !== SHELL) || (k.startsWith('idol-media') && k !== MEDIA)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const media = /\/(img|sfx|mus|icons)\//.test(u.pathname);
  if (media) {
    e.respondWith(caches.open(MEDIA).then(async c => {
      const hit = await c.match(r, { ignoreSearch: true }); if (hit) return hit;
      const res = await fetch(r); if (res.ok && res.status === 200) c.put(r, res.clone()); return res;
    }));
  } else {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(SHELL).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
  }
});
