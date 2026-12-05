// ---------- A CAVERNA TE SACANEIA: eventos aleatórios que pioram a run ----------
// Chance sobe com a tensão do diretor (AI.tension) e quando você mandou a Voz calar a boca (P.acid: "a caverna se enfurece junto").
// Luta: no máximo 1 por luta, do 2º turno em diante. Encruzilhada: no máximo 1 a cada 3 profundidades.
// Também tem evento que AJUDA (mais provável quando a run está difícil: tensão baixa). Um evento por vez.
// A Voz fica sabendo de todos (conceito 'evento').
const Evento = {
  p(base) { return base + AI.tension() * .12 + (P.acid ? .12 : 0); },
  force: null, // dev/robô: Evento.force = 'pedras' faz o próximo sair
  LUTA: {
    pedras: { ok: () => !C.boss && !C.noFlee, async run() { // desabamento atrás de você: sem fuga
      C.noFlee = true; shake(26); Audio2.noise(1.3, .4, 110, 1); flash('rgba(90,70,50,.35)', 600);
      if (typeof GFX !== 'undefined') GFX.pop('gfx_poeira', 'scr', { size: 90, x: 5, y: 0, hold: 1600, op: .8 });
      await narr(Memory.fresh('ev_pedras', ['Um estalo no teto. Pedras despencam atrás de você e fecham o túnel. *Não tem mais fuga.*', 'O chão treme. Uma cortina de pedra desce às suas costas. Agora é você ou ele.', 'Poeira e rocha caem entre você e a saída. O caminho de volta sumiu.']));
    } },
    apagao: { ok: () => C.special !== 'lightfight' && P.hasLens, async run() { // isqueiro engasga: a Lente não vê blefe por 2 turnos
      C.blind = 2; setLight(Math.max(8, V.lightTarget * .45)); Audio2.noise(.25, .15, 2400, 2);
      await narr(Memory.fresh('ev_apagao', ['Uma gota cai bem na chama. O isqueiro engasga e quase apaga. A Lente fica cega no escuro.', 'Um sopro frio vem do nada. A chama encolhe a um pontinho. Você mal enxerga o bicho.']));
    } }
  },
  // ----- os que ajudam -----
  LUTA_BOA: {
    alavanca: { ok: () => !!SPR.gfx_alavanca && C.kind !== 'ghost', async run() { // escondida no escuro: só quem passa a luz por ela vê
      const st = $('camera') || $('stage'), lv = document.createElement('div'), x = pick([6 + Math.random() * 14, 80 + Math.random() * 12]), y = 18 + Math.random() * 40;
      lv.id = 'alavanca'; lv.style.cssText = `left:${x}%;top:${y}%;background-image:url(${SPR.gfx_alavanca})`; st.appendChild(lv);
      C.lever = 3; // some depois de 3 turnos se ninguém perceber
      lv.addEventListener('click', ev => { ev.stopPropagation(); if (!C || !C.lever) return; C.lever = 0; lv.classList.add('puxada'); C.leverPulled = true; Audio2.tone(180, .2, 'square', .05); }, { once: true });
      Audio2.noise(.15, .08, 900, 2); // um rangido de metal, só isso de pista
    } },
    estalactite: { ok: () => C.kind !== 'ghost' && !C.boss, async run() { const d = n2(C.maxHp * .18); C.hp = n2(Math.max(1, C.hp - d)); shake(14); Audio2.noise(.6, .3, 300, 1); Mem.draw();
      await narr(`Uma estalactite se solta lá de cima e crava em ${C.nm}! (-${d})`); } }
  },
  async alavancaTurno() { // chamado a cada turno da luta
    if (C.leverPulled) {
      C.leverPulled = false; const d = n2(C.maxHp * (C.boss ? .2 : .35)), lv = $('alavanca'); C.hp = n2(Math.max(0, C.hp - d));
      shake(28); Audio2.noise(1.4, .45, 100, 1); flash('rgba(90,70,50,.35)', 700); if (typeof GFX !== 'undefined') GFX.pop('gfx_poeira', 'scr', { size: 90, x: 5, y: 0, hold: 1600, op: .8 }); Mem.draw();
      await narr(`Você puxa a alavanca enferrujada. Um estrondo, e uma avalanche de pedra desaba em cima de ${C.nm}! (-${d})`); stat('alavanca');
      if (lv) setTimeout(() => lv.remove(), 800); await Voz.ev('evento', { k: 'alavanca', luta: true }); return;
    }
    if (C.lever && !--C.lever) { const lv = $('alavanca'); if (lv) lv.remove(); }
  },
  CRUZ_BOA: {
    fonte: { async run() { const h = n2(Math.max(2, P.hpmax * .2)); P.hp = Math.min(P.hpmax, n2(P.hp + h)); Game.hud(); await narr(`Um fio de água limpa escorre da pedra. Você bebe com as mãos. (+${h} HP)`); } },
    mochila: { async run() { P.bag.curativo++; Game.hud(); await narr('Encostada na parede, uma mochila de mineiro esquecida. Dentro, panos limpos e iodo. (+1 curativo)'); } },
    brisa: { ok: plan => plan.ents.some(e => !e.glow && ['empty', 'campfire', 'chest', 'shop'].includes(e.room)), async run(plan) {
      const i = plan.ents.findIndex(e => !e.glow && ['empty', 'campfire', 'chest', 'shop'].includes(e.room)), d = ENT_INFO[plan.ents[i].type].desc;
      await narr(`Ar fresco sai ${por(d)}. Cheira a nada vivo. *Lá não tem bicho.*`); } }
  },
  CRUZ: {
    morcegos: { async run() {
      shake(8); Audio2.noise(.8, .18, 3200, 4);
      if (P.bag.curativo > 0) { P.bag.curativo--; Game.hud(); await narr('Uma nuvem de morcegos passa rasgando. Quando acaba, falta um curativo na mochila.'); }
      else { this.dano(.08); await narr('Uma nuvem de morcegos passa rasgando. Arranhões no rosto, no pescoço, nas mãos.'); }
    } },
    gas: { async run() { flash('rgba(120,140,60,.25)', 900, .35); this.dano(.1); await narr('Cheiro doce. Gás de mina. Você tosse até ver estrelas e quase cai.'); } },
    tremor: { async run() { shake(20); Audio2.noise(1.1, .35, 120, 1); this.dano(.06); await narr('Um tremor sacode tudo. Uma pedra do tamanho de um punho acerta seu ombro.'); } }
  },
  dano(fr) { P.hp = Math.max(1, n2(P.hp - Math.max(1, P.hpmax * fr))); Game.hud(); vib([30, 30, 30]); }, // evento nunca mata sozinho
  boa() { return .06 + (1 - AI.tension()) * .1; }, // o diretor ajuda quem está apanhando
  roll(tab, base, arg, boa) {
    const ks = Object.keys(tab).filter(k => !tab[k].ok || tab[k].ok(arg));
    if (this.force) { if (ks.includes(this.force)) { const k = this.force; this.force = null; return k; } return null; }
    return ks.length && chance(boa ? base : this.p(base)) ? pick(ks) : null;
  },
  async luta() {
    if (!C || C.evDone || C.turn < 2 || C.kind === 'ghost' || !P.metRat) return;
    C.evDone = true; let k = this.roll(this.LUTA, .1), tab = this.LUTA;
    if (!k && (k = this.roll(this.LUTA_BOA, this.boa(), null, 1))) tab = this.LUTA_BOA; if (!k) return;
    Text.auto = false; await tab[k].run.call(this); stat('evento');
    if (k !== 'alavanca') await Voz.ev('evento', { k, luta: true });
  },
  async cruz(plan) {
    if (!P || plan.gate || P.depth < 2 || (P.evAt != null && P.depth - P.evAt < 3)) return;
    let k = this.roll(this.CRUZ, .06, plan), tab = this.CRUZ;
    if (!k && (k = this.roll(this.CRUZ_BOA, this.boa(), plan, 1))) tab = this.CRUZ_BOA; if (!k) return;
    P.evAt = P.depth; await tab[k].run.call(this, plan); stat('evento');
    Voz.note('evento', { k });
  }
};
