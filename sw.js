// Service worker do jogo.
// - Casca (html/css/js): rede primeiro, cache de reserva (atualiza sozinho quando há internet, funciona sem).
// - Imagens e sons: cache primeiro; entram no cache conforme você joga, ou todos de uma vez pelo botão OFFLINE.
const VER = 'idol-v1.2.11', SHELL = 'idol-shell-' + VER, MEDIA = 'idol-media-' + VER; // mídia troca junto com a versão (sprite substituído com o mesmo nome)
const CORE = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/config.js', 'js/core.js', 'js/biomes.js', 'js/names.js', 'js/gender.js', 'js/profile.js', 'js/ai.js', 'js/voz.js', 'js/eventos.js', 'js/carrasco.js', 'js/audio.js', 'js/music.js', 'js/visual.js', 'js/draw.js', 'js/data.js', 'js/game.js', 'js/rooms.js', 'js/qte.js', 'js/combat.js',
  'js/encounters.js', 'js/throne.js', 'js/story.js', 'js/special.js', 'js/pwa.js', 'js/saves.js', 'js/morcegos.js', 'js/debug.js', 'js/main.js'];

self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('idol-shell-') && k !== SHELL) || (k.startsWith('idol-media') && k !== MEDIA)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

// <audio> pede pedaços (Range). Do cache, a resposta tem que ser 206 com o pedaço certo; devolver o arquivo inteiro (200) trava a música.
async function partial(r, hit) {
  const m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || ''); if (!m || (!m[1] && !m[2])) return hit;
  const buf = await hit.arrayBuffer(), n = buf.byteLength, s = m[1] ? +m[1] : Math.max(0, n - +m[2]), e = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (s >= n) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(buf.slice(s, e + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${s}-${e}/${n}`, 'Content-Length': String(e - s + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const media = /\/(img|sfx|mus|icons)\//.test(u.pathname);
  if (media) {
    e.respondWith(caches.open(MEDIA).then(async c => {
      const hit = await c.match(r, { ignoreSearch: true }); if (hit) return r.headers.has('range') ? partial(r, hit) : hit;
      const res = await fetch(r); if (res.ok && res.status === 200) c.put(r, res.clone()); return res;
    }));
  } else {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(SHELL).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
  }
});
