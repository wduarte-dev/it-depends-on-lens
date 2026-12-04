// ---------- 2. Estado + memória (localStorage) ----------
const MEM_KEY = 'idol_memory_v3';
const Memory = {
  data: { runs: 0, deaths: [], endings: [], echoOf: null, seen: {} },
  load() { try { const d = JSON.parse(localStorage.getItem(MEM_KEY)); if (d) this.data = Object.assign(this.data, d); } catch (e) {} },
  save() { try { localStorage.setItem(MEM_KEY, JSON.stringify(this.data)); } catch (e) {} },
  wipe() { this.data = { runs: 0, deaths: [], endings: [], echoOf: null, seen: {} }; this.save(); },
  once(k) { const s = this.data.seen || (this.data.seen = {}); if (s[k]) return false; s[k] = 1; this.save(); return true; }, // dica/fala que só aparece uma vez na vida
  fresh(k, pool) { // escolhe uma fala que ainda não saiu (roda o baralho inteiro antes de repetir)
    const s = this.data.seen || (this.data.seen = {}), used = s['f_' + k] || [], left = pool.map((_, i) => i).filter(i => !used.includes(i));
    const i = pick(left.length ? left : pool.map((_, i) => i)); s['f_' + k] = left.length ? [...used, i] : [i]; this.save(); return pool[i];
  }
};
Memory.load();

let P = null;      // jogador da run atual
let C = null;      // combate atual
const V = { scene: null, busy: false, mx: .5, my: .5, cx: .5, cy: .5, shake: 0, t: 0, lightR: 0, lightTarget: 0 };

// ---------- 3. Utilidades ----------
const $ = id => document.getElementById(id);
const n2 = x => Math.round(x * 100) / 100;
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
function weighted(items, weights) {
  const tot = weights.reduce((a, b) => a + b, 0); let r = Math.random() * tot;
  for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Fluxo: toda await-helper morre em silêncio se a cena trocar no meio (evita texto atropelado)
const Flow = { tok: 0, bump() { this.tok++; } };
// ?turbo na URL: tudo 30x mais rápido (usado pelo robô de teste em tools/)
const TURBO = /[?&]turbo/.test(location.search) ? 30 : 1;
function wait(ms) { const t = Flow.tok; return new Promise(res => setTimeout(() => { if (t === Flow.tok) res(); }, ms / TURBO)); }

// Troca a imagem sem mostrar a anterior: esconde até a nova carregar (evita o sprite velho piscando por uns segundos)
function setSrc(el, url) {
  if (!el || !url) return;
  const abs = new URL(url, location.href).href; if (el.src === abs && el.complete) return;
  el.style.visibility = 'hidden'; const show = () => { el.style.visibility = ''; };
  el.onload = show; el.onerror = show; el.src = url; if (el.complete && el.naturalWidth) show();
}
