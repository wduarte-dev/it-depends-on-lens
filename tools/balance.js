// Simulação do combate (mesma regra do js/combat.js) pra balancear. Uso: node tools/balance.js
// Política "boa": lê a pista do inimigo como um jogador experiente (bayes sobre as frases) e responde: 1->esquiva, 2->provoca, 3->ataca.
const fs = require('fs'), vm = require('vm');
const ctx = { console, Math, Object, JSON, P: null }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../js/config.js', 'utf8').replace(/\bconst (\w+) =/g, 'var $1 =') + ';var n2=x=>Math.round(x*100)/100;var pick=a=>a[Math.floor(Math.random()*a.length)];var chance=p=>Math.random()<p;function weighted(it,w){const t=w.reduce((a,b)=>a+b,0);let r=Math.random()*t;for(let i=0;i<it.length;i++){r-=w[i];if(r<=0)return it[i];}return it[it.length-1];}', ctx);
const { CFG, WEAPONS, DIALOGUES, weighted, chance, pick, n2 } = ctx;
const PRI = { 0: [65, 25, 10], 1: [35, 45, 20] };
function guess(kind, phrase, state, skill) {
  if (Math.random() > skill) return pick(['1', '2', '3']);
  const D = DIALOGUES[kind] || DIALOGUES.rat; let best = '1', bv = -1;
  ['1', '2', '3'].forEach((e, i) => { const l = D[e], v = PRI[state][i] * l.filter(x => x === phrase).length / l.length; if (v > bv) { bv = v; best = e; } });
  return best;
}
function fight(ekey, weapon = 'Soco', hp = 10, skill = 1, bonus = 0) {
  const def = CFG.enemies[ekey], a = WEAPONS[weapon];
  const C = { hp: def.hp, maxHp: def.hp, dmg: WEAPONS[def.weapon].dmg, base: WEAPONS[def.weapon].dmg, xp: def.xp, fm: def.firstMove, state: 0, charge: 0, anti: 0, bleed: 0, stun: false };
  let php = hp, pd = n2((a.dmg + bonus) * (CFG.player.power || 1)), turns = 0, ammo = a.ammo || 0, uses = a.uses || 0;
  const pFM = (a.fm || 0), pReact = Math.min(.9, CFG.player.reaction + (a.react || 0));
  const hitE = m => { let d = m * pd; if (a.ammo && ammo <= 0) d *= .45 / a.dmg; if (a.vs && a.vs[def.kind]) d *= a.vs[def.kind]; if (def.special === 'nofist' && weapon === 'Soco') d *= .4;
    if (a.crit && chance(a.crit)) d *= 2; if (a.bleed && chance(a.bleed) && !C.bleed) C.bleed = 3; if (a.stun && chance(a.stun)) C.stun = true; if (a.leech) php = Math.min(hp, php + d * a.leech); if (a.selfDmg) php -= a.selfDmg;
    if (ammo > 0) ammo--; C.hp -= d; };
  const hitP = m => { php -= m * C.dmg; if (def.special === 'leech') C.hp = Math.min(C.maxHp, C.hp + .5); };
  while (turns < 80) {
    turns++;
    if (C.bleed > 0 && C.hp > 0) { C.bleed--; C.hp -= .35; }
    if (C.hp <= 0) return { win: true, php, turns };
    if (php <= 0) return { win: false, php, turns };
    const react = Math.min(.95, Math.max(.05, Math.pow(C.xp * (Math.max(0, C.hp) + 1), .5) / Math.pow(C.base, 1.25)));
    if (C.hp < .2 * C.maxHp) C.state = 1;
    let ea = weighted(['1', '2', '3'], PRI[C.state]);
    let g;
    if (C.stun) { C.stun = false; ea = '3'; g = '3'; } else { const bl = CFG.bluff, bp = Math.min(.5, bl.base + bl.perDepth * DEPTH + (def.boss ? bl.boss : 0)); let shown = chance(bp) ? pick(['1','2','3'].filter(x => x !== ea)) : ea;
      if (shown !== ea && PERC >= 3 && chance(bl.lensSees)) shown = ea; g = guess(def.kind, pick((DIALOGUES[def.kind] || DIALOGUES.rat)[shown]), C.state, skill); }
    let pa = g === '1' ? '2' : g === '2' ? '3' : '1';
    if (C.charge >= 3 && g !== '1') pa = '*';
    if ((pa === '*') && (ea === '2' || ea === '3')) { C.hp -= 2 * pd; C.charge = 0; C.anti = 0; }
    else if ((pa === '1' || pa === '*') && ea === '1') { C.anti = 0; if (pa === '*') { hitP(2); C.charge = 0; } else { C.charge = 0; chance(Math.min(.9, Math.max(.1, .5 + (pFM - C.fm) * CFG.firstMoveSpread))) ? hitE(1) : hitP(1); } }
    else if (pa === '1' && ea === '2') { C.anti = 0; if (chance(react)) hitP(1.5); }
    else if (pa === '1' && ea === '3') { C.anti = 0; hitE(1.25); }
    else if (pa === '2' && ea === '1') { C.anti = 0; if (chance(pReact)) hitE(1.5); }
    else if (pa === '2' && ea === '2') { C.anti++; if (C.anti > 2) hitP(2); }
    else if (pa === '2' && ea === '3') { C.anti++; C.dmg *= 1.025; if (C.anti > 2) hitP(2); }
    else if (pa === '3' && ea === '1') { C.anti = 0; C.charge = 0; hitP(1.25); }
    else if (pa === '3' && ea === '2') { C.anti = 0; C.charge++; pd *= 1.025; }
    else if (pa === '3' && ea === '3') { C.anti = 0; C.charge++; pd *= 1.025; C.dmg *= 1.025; }
  }
  return { win: false, php, turns, timeout: true };
}
let DEPTH = 1, PERC = 1;
const N = 3000, skill = +(process.argv[2] || .8), HP0 = CFG.player.hp || 12;
const weaponFor = d => d <= 3 ? 'Soco' : d <= 7 ? 'Faca de cozinha' : d <= 13 ? 'Picareta velha' : 'Marreta do capataz';
console.log(`skill ${skill} | HP ${HP0} | inimigo (prof) arma: vitória% | HP perdido médio (vitórias) | turnos`);
for (const k in CFG.enemies) {
  const e = CFG.enemies[k], d = e.minDepth > 50 ? CFG.throneDepth : e.minDepth, w = weaponFor(d);
  DEPTH = d; PERC = d >= 9 ? 3 : 2; let wins = 0, lost = 0, t = 0;
  for (let i = 0; i < N; i++) { const r = fight(k, w, HP0, skill); if (r.win) { wins++; lost += HP0 - r.php; } t += r.turns; }
  console.log(`${k.padEnd(15)} d${String(d).padEnd(2)} ${w.padEnd(20)} ${(wins / N * 100).toFixed(0).padStart(3)}% | -${(lost / Math.max(1, wins)).toFixed(1)} HP | ${(t / N).toFixed(1)} t`);
}
