// ---------- Gênero pelo nome: a Voz fala "cansado/cansada" certo ----------
// 1) Override do jogador no CONFIG (auto / ele / ela / neutro).  2) Base do Censo IBGE 2010 (js/names.js, ~17 mil nomes).
// 3) Heurística (termina em "a" = F, em o/r/u/l/s/n = M).  4) Sem certeza: texto neutro.  5) Online, nome desconhecido: pergunta pra API de nomes do IBGE
//    e guarda o resultado (a próxima vez já sabe). Só o primeiro nome vai pra API, nada mais.
const Gender = {
  sets: null,
  norm(s) { return (s || '').split(/\s+/)[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, ''); },
  db() { if (!this.sets) this.sets = Object.fromEntries(['F', 'M', 'A'].map(k => [k, new Set((typeof NAMES_DB !== 'undefined' ? NAMES_DB[k] : '').split(' '))])); return this.sets; },
  // -> { g: 'm' | 'f' | 'n', src: 'pref' | 'ibge' | 'regra' | 'cache' | '?' }
  guess(name) {
    const pref = Memory.data.genderPref; if (pref && pref !== 'auto') return { g: pref, src: 'pref' };
    const n = this.norm(name); if (n.length < 2) return { g: 'n', src: '?' };
    const cache = (Memory.data.gcache || {})[n]; if (cache) return { g: cache, src: 'cache' };
    const s = this.db();
    if (s.A.has(n)) return { g: 'n', src: 'ibge' };
    if (s.F.has(n)) return { g: 'f', src: 'ibge' };
    if (s.M.has(n)) return { g: 'm', src: 'ibge' };
    const known = n.length >= 3 && /^[a-z]+$/.test(n) && /[aeiou]/.test(n);
    if (known && /a$/.test(n)) return { g: 'f', src: 'regra' };
    if (known && /(o|r|u|l|s|n)$/.test(n)) return { g: 'm', src: 'regra' };
    return { g: 'n', src: '?' };
  },
  // pergunta pra API do IBGE (só quando a base não tem o nome). Nunca bloqueia o jogo.
  async ask(name) {
    const n = this.norm(name); if (n.length < 2 || !navigator.onLine || !location.protocol.startsWith('http')) return null;
    const sum = async sx => { const r = await fetch(`https://servicodados.ibge.gov.br/api/v2/censos/nomes/${n}?sexo=${sx}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined });
      const j = await r.json(); return (j[0] ? j[0].res : []).reduce((a, x) => a + x.frequencia, 0); };
    try {
      const [f, m] = await Promise.all([sum('F'), sum('M')]); if (f + m < 20) return null;
      const g = f / (f + m) >= .85 ? 'f' : f / (f + m) <= .15 ? 'm' : 'n';
      (Memory.data.gcache || (Memory.data.gcache = {}))[n] = g; Memory.save(); return g;
    } catch (e) { return null; }
  },
  // chamado depois que o jogador diz o nome
  async set(name) {
    const r = this.guess(name); P.g = r.g; P.gSrc = r.src;
    if (r.src === '?' || r.src === 'regra') { const g = await Promise.race([this.ask(name), new Promise(r => setTimeout(() => r(null), 1500))]); if (g && P) { P.g = g; P.gSrc = 'api'; } }
    return P.g;
  }
};
// G('cansado', 'cansada', 'sem forças'): escolhe pela pessoa da run. Sem o 3º, neutro cai no 1º.
function G(m, f, n) { const g = P && P.g; return g === 'f' ? f : g === 'm' ? m : (n !== undefined ? n : m); }
