// ---------- 2. Estado + memória (localStorage) ----------
// 3 slots de save (js/saves.js faz a tela). Cada slot é uma "pessoa" inteira: runs, ecos, finais, páginas, a ficha da Voz e a run em andamento.
// O save antigo (idol_memory_v3, de antes dos slots) vira o slot 1 sozinho.
const MEM_KEY = 'idol_memory_v3', SLOT_N = 3;
const slotKey = i => 'idol_slot_' + i;
let SLOT = 1;
try {
  SLOT = Math.min(SLOT_N, Math.max(1, +localStorage.getItem('idol_slot') || 1));
  const old = localStorage.getItem(MEM_KEY);
  if (old && !localStorage.getItem(slotKey(1))) localStorage.setItem(slotKey(1), old);
  if (old) localStorage.removeItem(MEM_KEY);
} catch (e) {}
const Memory = {
  data: { runs: 0, deaths: [], endings: [], echoOf: null, seen: {} },
  blank() { return { runs: 0, deaths: [], endings: [], echoOf: null, seen: {} }; },
  peek(i) { try { return JSON.parse(localStorage.getItem(slotKey(i))); } catch (e) { return null; } },
  load() { this.data = Object.assign(this.blank(), this.peek(SLOT) || {}); },
  use(i) { SLOT = i; try { localStorage.setItem('idol_slot', i); } catch (e) {} this.load(); }, // troca de slot
  save() { try { localStorage.setItem(slotKey(SLOT), JSON.stringify(this.data)); } catch (e) {} },
  wipe() { this.data = this.blank(); this.save(); },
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
// vibração no celular (Android; o iPhone ignora). Nunca nos robôs.
const vib = p => { try { if (TURBO === 1 && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
// estatísticas da run (pro resumo na morte): P.st = { kills, perfect, brecha, obey, dis, tPlay, tMark }
const stat = (k, n = 1) => { if (P) { P.st = P.st || {}; P.st[k] = (P.st[k] || 0) + n; } };
function wait(ms) { const t = Flow.tok; return new Promise(res => setTimeout(() => { if (t === Flow.tok) res(); }, ms / TURBO)); }

// Troca a imagem sem mostrar a anterior: esconde até a nova carregar (evita o sprite velho piscando por uns segundos)
function setSrc(el, url) {
  if (!el || !url) return;
  const abs = new URL(url, location.href).href; if (el.src === abs && el.complete) return;
  el.style.visibility = 'hidden'; const show = () => { el.style.visibility = ''; };
  el.onload = show; el.onerror = show; el.src = url; if (el.complete && el.naturalWidth) show();
}
