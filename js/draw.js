// ---------- 7. Desenho procedural (SVG, traço de carvão) ----------
const SVG_DEFS = `<defs>
  <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
  <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.47  0 0 0 0 0.43  0 0 0 0.35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="smudge"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.1"/></filter>
  <filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="blur20"><feGaussianBlur stdDeviation="22"/></filter>
  <radialGradient id="hole" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#050403"/><stop offset="1" stop-color="#1a1714"/></radialGradient>
  <radialGradient id="gRed" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ff2a1f" stop-opacity=".95"/><stop offset=".6" stop-color="#8a0505" stop-opacity=".55"/><stop offset="1" stop-color="#300" stop-opacity="0"/></radialGradient>
  <radialGradient id="gYel" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ffe07a" stop-opacity=".9"/><stop offset=".6" stop-color="#9a9a2a" stop-opacity=".5"/><stop offset="1" stop-color="#330" stop-opacity="0"/></radialGradient>
  <radialGradient id="gBlue" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#9cc8ff" stop-opacity=".9"/><stop offset="1" stop-color="#123" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
  <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2724"/><stop offset=".55" stop-color="#4a443d"/><stop offset=".72" stop-color="#3a352f"/><stop offset="1" stop-color="#1c1916"/></linearGradient>
</defs>`;

const Draw = {
  skull(x, y, s = 1, glow = '') {
    return `<g transform="translate(${x},${y}) scale(${s})" class="${glow}" filter="url(#rough)">
      <ellipse cx="0" cy="0" rx="22" ry="20" fill="#d9d1c0" stroke="#111" stroke-width="2.4"/>
      <rect x="-12" y="12" width="24" height="12" rx="3" fill="#d9d1c0" stroke="#111" stroke-width="2.4"/>
      <ellipse cx="-8" cy="2" rx="6" ry="7" fill="#111"/><ellipse cx="8" cy="2" rx="6" ry="7" fill="#111"/>
      <path d="M-2 12 L0 7 L2 12 Z" fill="#111"/><path d="M-8 24 V18 M-3 24 V18 M3 24 V18 M8 24 V18" stroke="#111" stroke-width="1.6"/></g>`;
  },
  bone(x, y, len = 60, rot = 0) {
    return `<g transform="translate(${x},${y}) rotate(${rot})" filter="url(#rough)"><rect x="${-len / 2}" y="-4" width="${len}" height="8" fill="#d6cdbb" stroke="#111" stroke-width="2"/>
      <circle cx="${-len / 2}" cy="-5" r="6" fill="#d6cdbb" stroke="#111" stroke-width="2"/><circle cx="${-len / 2}" cy="5" r="6" fill="#d6cdbb" stroke="#111" stroke-width="2"/>
      <circle cx="${len / 2}" cy="-5" r="6" fill="#d6cdbb" stroke="#111" stroke-width="2"/><circle cx="${len / 2}" cy="5" r="6" fill="#d6cdbb" stroke="#111" stroke-width="2"/></g>`;
  },
  scratches(R, n, x0, x1, y0, y1, col = '#111', op = .55) {
    let s = ''; for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), l = 30 + R() * 120, a = (R() - .5) * 2.2;
      s += `<path d="M${x} ${y} q ${l * .5 * Math.cos(a) + (R() - .5) * 30} ${l * .5 * Math.sin(a) + (R() - .5) * 30} ${l * Math.cos(a)} ${l * Math.sin(a)}" stroke="${col}" stroke-width="${(1 + R() * 2.2).toFixed(1)}" fill="none" opacity="${op}"/>`; }
    return s;
  },
  background(R) { // parede de rocha + chão
    let s = `<rect width="1600" height="900" fill="url(#rock)"/>`;
    s += `<rect width="1600" height="900" fill="#000" filter="url(#smudge)" opacity=".75"/>`;
    s += this.scratches(R, 70, 0, 1600, 0, 620, '#0c0b0a', .55);
    s += `<path d="M0 640 Q 400 610 800 630 T 1600 630 V900 H0Z" fill="#2e2a26"/>`;
    s += `<path d="M0 640 Q 400 610 800 630 T 1600 630" stroke="#111" stroke-width="3" fill="none" filter="url(#rough)"/>`;
    s += this.scratches(R, 60, 0, 1600, 650, 900, '#0e0d0c', .6);
    return s;
  },
  finish() { return `<rect width="1600" height="900" filter="url(#paper)" opacity=".55"/><rect width="1600" height="900" fill="url(#vig)"/>`; },

  arch(cx, base, w, h) {
    const x0 = cx - w / 2, x1 = cx + w / 2, top = base - h;
    return `M ${x0} ${base} L ${x0 + w * .04} ${base - h * .55} Q ${x0 + w * .08} ${top} ${cx} ${top} Q ${x1 - w * .08} ${top} ${x1 - w * .04} ${base - h * .55} L ${x1} ${base} Z`;
  },
  // Cada entrada: buraco + glows + decoração do tipo
  entrance(type, cx, base, w, h, R) {
    const path = this.arch(cx, base, w, h), top = base - h;
    let deco = '', glowR = '', glowY = '';
    const gx = cx - w * .75, gw = w * 1.5;
    if (type === 'dentes') {
      for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8), rx = w * .5, ry = h * .55, x = cx - Math.cos(a) * rx * .92, y = base - h * .45 - Math.sin(a) * ry * .82;
        const ang = Math.atan2(base - h * .5 - y, cx - x), L = 26 + R() * 18;
        deco += `<path d="M ${x - 11 * Math.sin(ang)} ${y + 11 * Math.cos(ang)} L ${x + L * Math.cos(ang)} ${y + L * Math.sin(ang)} L ${x + 11 * Math.sin(ang)} ${y - 11 * Math.cos(ang)} Z" fill="#e2dccb" stroke="#111" stroke-width="2.5"/>`; }
      for (let i = 0; i < 6; i++) { const x = cx - w * .38 + i * w * .152; deco += `<path d="M ${x - 12} ${base} L ${x} ${base - 30 - R() * 14} L ${x + 12} ${base} Z" fill="#e2dccb" stroke="#111" stroke-width="2.5"/>`; }
      deco += `<path d="${this.arch(cx, base + 6, w * 1.16, h * 1.1)}" fill="none" stroke="#1d1a17" stroke-width="14" opacity=".55"/>`;
      glowR = `<path d="${this.arch(cx, base + 6, w * 1.16, h * 1.1)}" fill="none" stroke="#ff2a2a" stroke-width="10" filter="url(#blur8)"/>`;
      glowY = `<path d="${this.arch(cx, base + 6, w * 1.16, h * 1.1)}" fill="none" stroke="#ffd86a" stroke-width="10" filter="url(#blur8)"/>`;
    } else if (type === 'olhos') {
      const eyes = [[-.62, .25], [-.5, .62], [-.22, .9], [.22, .9], [.5, .62], [.62, .25], [-.7, -.05], [.7, -.05]];
      eyes.forEach(([ex, ey], i) => { const x = cx + ex * w * .62, y = base - h * .45 - ey * h * .5, s = .8 + R() * .5;
        deco += `<g transform="translate(${x},${y}) scale(${s})"><path d="M-22 0 Q 0 -16 22 0 Q 0 16 -22 0Z" fill="#d8d0bf" stroke="#111" stroke-width="2.6"/><circle r="7" fill="#111"/><circle cx="2" cy="-2" r="2" fill="#bbb"/></g>`;
        glowR += `<g transform="translate(${x},${y}) scale(${s})"><path d="M-22 0 Q 0 -16 22 0 Q 0 16 -22 0Z" fill="#ff1e1e"/><circle r="6" fill="#300"/><circle r="26" fill="#ff2020" opacity=".35" filter="url(#blur8)"/></g>`;
        glowY += `<g transform="translate(${x},${y}) scale(${s})"><path d="M-22 0 Q 0 -16 22 0 Q 0 16 -22 0Z" fill="#ffd34a"/><circle r="6" fill="#320"/><circle r="26" fill="#ffd34a" opacity=".35" filter="url(#blur8)"/></g>`; });
    } else if (type === 'runas') {
      const glyphs = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'; let rs = '';
      for (let i = 0; i < 11; i++) { const a = Math.PI * (i / 10), x = cx - Math.cos(a) * w * .6, y = base - h * .5 - Math.sin(a) * h * .58;
        rs += `<text x="${x}" y="${y}" font-size="34" text-anchor="middle" dominant-baseline="middle" font-family="serif">${glyphs[Math.floor(R() * glyphs.length)]}</text>`; }
      deco += `<path d="${this.arch(cx, base, w * 1.3, h * 1.18)}" fill="none" stroke="#5b544a" stroke-width="36" opacity=".8" filter="url(#rough)"/>`;
      deco += `<g fill="#151210">${rs}</g>` + this.bone(cx - w * .62, base - h * .4, 70, 80) + this.bone(cx + w * .62, base - h * .45, 70, -80);
      deco += this.skull(cx - w * .72, base - 26, 1.1) + this.skull(cx - w * .6, base - 60, .9) + this.skull(cx + w * .7, base - 30, 1.05);
      glowR = `<g fill="#ff3020" filter="url(#blur8)">${rs}</g><g fill="#ff8a70">${rs}</g>`;
      glowY = `<path d="${this.arch(cx, base, w * 1.3, h * 1.18)}" fill="none" stroke="#ffe48a" stroke-width="30" opacity=".35" filter="url(#blur20)"/><g fill="#ffd24a" filter="url(#blur8)">${rs}</g><g fill="#fff0b0">${rs}</g>`;
    } else if (type === 'raizes') {
      for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, sx = cx + side * (w * .3 + R() * w * .25), sy = base - R() * h * .9;
        deco += `<path d="M ${sx} ${sy} q ${side * (40 + R() * 60)} ${-30 - R() * 80} ${side * (60 + R() * 90)} ${-100 - R() * 140}" stroke="#1b1612" stroke-width="${5 + R() * 9}" fill="none" stroke-linecap="round" filter="url(#rough)"/>`; }
      deco += `<path d="${this.arch(cx, base, w * 1.1, h * 1.05)}" fill="none" stroke="#2a221b" stroke-width="22" filter="url(#rough)"/>`;
      glowR = `<path d="${path}" fill="none" stroke="#ff2a2a" stroke-width="14" filter="url(#blur8)"/>`;
      glowY = `<path d="${path}" fill="none" stroke="#ffd86a" stroke-width="14" filter="url(#blur8)"/>`;
    } else if (type === 'maos') {
      for (let i = 0; i < 7; i++) { const side = i % 2 ? 1 : -1, y = base - h * (.15 + R() * .7), x = cx + side * w * .5;
        let fingers = ''; for (let f = 0; f < 4; f++) fingers += `<path d="M ${x} ${y + f * 9 - 14} l ${-side * (26 + f * 4)} ${-6 + f * 3}" stroke="#d2c9b6" stroke-width="7" stroke-linecap="round"/>`;
        deco += `<g filter="url(#rough)"><ellipse cx="${x + side * 10}" cy="${y}" rx="22" ry="20" fill="#d2c9b6" stroke="#111" stroke-width="2"/>${fingers}</g>`; }
      glowR = `<path d="${path}" fill="none" stroke="#ff2a2a" stroke-width="14" filter="url(#blur8)"/>`;
      glowY = `<path d="${path}" fill="none" stroke="#ffd86a" stroke-width="14" filter="url(#blur8)"/>`;
    } else { // fenda
      deco += this.scratches(R, 14, cx - w * .7, cx + w * .7, top - 40, base, '#0d0c0b', .8);
      glowR = `<path d="${path}" fill="none" stroke="#ff2a2a" stroke-width="12" filter="url(#blur8)"/>`;
      glowY = `<path d="${path}" fill="none" stroke="#ffd86a" stroke-width="12" filter="url(#blur8)"/>`;
    }
    return `
      <path d="${path}" fill="url(#hole)" stroke="#0a0908" stroke-width="5" filter="url(#rough)"/>
      <ellipse class="glow glow-red"    cx="${cx}" cy="${base - h * .42}" rx="${w * .42}" ry="${h * .45}" fill="url(#gRed)"/>
      <ellipse class="glow glow-yellow" cx="${cx}" cy="${base - h * .42}" rx="${w * .42}" ry="${h * .45}" fill="url(#gYel)" opacity=".9"/>
      <ellipse class="glow glow-echo"   cx="${cx}" cy="${base - h * .42}" rx="${w * .36}" ry="${h * .4}" fill="url(#gBlue)"/>
      <path d="${path}" fill="none" stroke="#000" stroke-width="3"/>
      <g filter="url(#rough)">${deco}</g>
      <g class="glow glow-red">${glowR}</g>
      <g class="glow glow-yellow">${glowY}</g>`;
  },
  crossroads(ents, seed) { // ents: [{type, ...}] -> {svg, boxes}
    const R = rng(seed), k = ents.length, boxes = [];
    let s = `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}${this.background(R)}`;
    const w = k === 1 ? 360 : k === 2 ? 330 : k === 3 ? 290 : 240, h = k === 1 ? 470 : 400 - (k - 2) * 20;
    ents.forEach((e, i) => {
      const cx = k === 1 ? 800 : 1600 * ((i + .5) / k) + (R() - .5) * 40, base = 650 + (R() - .5) * 20;
      s += `<g class="ent" id="ent-${i}">${this.entrance(e.type, cx, base, w, h, R)}</g>`;
      boxes.push({ left: (cx - w * .55) / 16, top: (base - h - 20) / 9, width: w * 1.1 / 16, height: (h + 30) / 9 });
    });
    for (let i = 0; i < 5; i++) s += this.skull(80 + R() * 1440, 740 + R() * 130, .8 + R() * .5);
    for (let i = 0; i < 6; i++) s += this.bone(80 + R() * 1440, 720 + R() * 160, 40 + R() * 40, R() * 180);
    s += this.finish() + `</svg>`;
    return { svg: s, boxes };
  },
  room(seed, extra = '') {
    const R = rng(seed);
    let s = `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}${this.background(R)}`;
    s += `<path d="M0 0 H360 Q 250 300 300 640 L 0 700Z" fill="#141210" opacity=".9" filter="url(#rough)"/><path d="M1600 0 H1240 Q 1350 300 1300 640 L 1600 700Z" fill="#141210" opacity=".9" filter="url(#rough)"/>`;
    s += extra;
    for (let i = 0; i < 4; i++) s += this.skull(120 + R() * 1360, 760 + R() * 110, .7 + R() * .5);
    for (let i = 0; i < 5; i++) s += this.bone(100 + R() * 1400, 740 + R() * 140, 40 + R() * 40, R() * 180);
    return s + this.finish() + `</svg>`;
  },
  wallText(lines) { return lines.map((l, i) => `<text x="800" y="${220 + i * 62}" text-anchor="middle" font-size="40" font-family="Georgia,serif" fill="#120f0d" opacity=".82" filter="url(#rough)" transform="rotate(${(i % 2 ? 1 : -1) * 1.5} 800 ${220 + i * 62})">${l.replace(/</g, '')}</text>`).join(''); },

  // ---- figuras ----
  ghostFig() {
    return `<svg class="layer-svg ghost-float" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}
      <g opacity=".7"><ellipse cx="800" cy="430" rx="230" ry="320" fill="#6f92c0" opacity=".2" filter="url(#blur20)"/>
      <path d="M800 160 C 742 160 712 210 716 280 C 690 300 650 330 628 420 C 606 520 600 610 572 700 C 560 760 548 820 540 870 L 575 812 L 598 880 L 630 790 L 662 860 L 690 770 L 724 890 L 748 780 L 782 870 L 806 776 L 836 884 L 858 772 L 892 862 L 916 768 L 948 876 L 968 780 L 1000 846 L 1022 788 L 1056 868 C 1046 800 1030 740 1020 690 C 1000 600 990 520 972 420 C 950 330 910 300 884 280 C 888 210 858 160 800 160Z" fill="#b9cde6" opacity=".42" stroke="#0b1018" stroke-width="3" filter="url(#rough)"/>
      <path d="M 640 470 C 600 520 590 600 610 660 M 960 470 C 1000 520 1010 600 990 660" stroke="#c9dcf0" stroke-width="10" opacity=".35" fill="none" filter="url(#rough)"/>
      <path d="M760 228 C 744 236 742 268 752 286 C 762 300 784 298 788 276 C 790 252 778 222 760 228Z" fill="#020305"/>
      <path d="M840 228 C 856 236 858 268 848 286 C 838 300 816 298 812 276 C 810 252 822 222 840 228Z" fill="#020305"/>
      <path d="M 752 286 C 750 310 748 330 752 350 M 848 286 C 850 314 852 336 846 356" stroke="#020305" stroke-width="3" opacity=".7"/>
      <ellipse cx="800" cy="342" rx="18" ry="34" fill="#020305"/>
      <path d="M 790 376 C 792 400 790 420 794 440 M 810 374 C 808 392 812 410 808 424" stroke="#020305" stroke-width="3" opacity=".6"/></g></svg>`;
  },
  npcFig(isMimic) {
    return `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}
      <ellipse cx="800" cy="760" rx="260" ry="40" fill="#000" opacity=".55" filter="url(#blur8)"/>
      <g class="breathe" filter="url(#rough)">
      <path d="M 640 770 C 630 640 660 520 720 470 C 700 430 705 360 760 340 C 790 330 830 335 850 360 C 885 400 880 450 860 475 C 930 520 970 640 960 770 Z" fill="#14110f" stroke="#000" stroke-width="4"/>
      <path d="M 720 470 C 760 500 840 500 860 475" stroke="#2c2622" stroke-width="5" fill="none"/>
      <path d="M 700 600 C 760 640 840 640 900 600" stroke="#2c2622" stroke-width="4" fill="none"/>
      <path d="M 760 360 C 780 350 830 350 845 370 C 835 400 790 405 765 395Z" fill="#050404"/>
      <circle id="npc-eye-l" cx="788" cy="378" r="4" fill="${isMimic ? '#d9e8a0' : '#2a2420'}" opacity="0"/><circle id="npc-eye-r" cx="818" cy="378" r="4" fill="${isMimic ? '#d9e8a0' : '#2a2420'}" opacity="0"/>
      </g></svg>`;
  },
  batFig() {
    return `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}<g filter="url(#rough)">
      <path d="M800 330 C 700 250 560 230 400 300 C 470 320 500 360 500 400 C 560 380 600 400 620 440 C 660 410 720 420 760 460 Z" fill="#191513" stroke="#000" stroke-width="4"/>
      <path d="M800 330 C 900 250 1040 230 1200 300 C 1130 320 1100 360 1100 400 C 1040 380 1000 400 980 440 C 940 410 880 420 840 460 Z" fill="#191513" stroke="#000" stroke-width="4"/>
      <ellipse cx="800" cy="420" rx="70" ry="95" fill="#2a2420" stroke="#000" stroke-width="4"/><path d="M752 335 L 770 290 L 785 340 M848 335 L 830 290 L 815 340" stroke="#000" stroke-width="4" fill="#2a2420"/>
      <circle cx="778" cy="370" r="9" fill="#ff2a2a"/><circle cx="822" cy="370" r="9" fill="#ff2a2a"/><path d="M780 410 L 788 428 L 796 410 M804 410 L 812 428 L 820 410" stroke="#e8e0d0" stroke-width="3" fill="none"/></g>
      <circle cx="800" cy="370" r="60" fill="#ff2020" opacity=".12" filter="url(#blur20)"/></svg>`;
  },
  goblinFig() {
    return `<svg class="layer-svg breathe" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}<g filter="url(#rough)">
      <path d="M720 760 L 740 560 C 740 500 860 500 860 560 L 880 760 Z" fill="#2c2a26" stroke="#000" stroke-width="4"/>
      <ellipse cx="800" cy="470" rx="70" ry="64" fill="#5a5750" stroke="#000" stroke-width="4"/>
      <path d="M735 455 L 620 400 L 742 490 Z M865 455 L 980 400 L 858 490 Z" fill="#5a5750" stroke="#000" stroke-width="4"/>
      <path d="M800 470 L 790 520 L 815 515 Z" fill="#4a4740" stroke="#000" stroke-width="3"/>
      <circle cx="775" cy="460" r="9" fill="#ffd34a"/><circle cx="825" cy="460" r="9" fill="#ffd34a"/>
      <path d="M770 532 Q 800 548 830 532" stroke="#000" stroke-width="4" fill="none"/>
      <path d="M880 600 L 960 540 L 975 555 L 895 615 Z" fill="#8a6b4a" stroke="#000" stroke-width="3"/></g></svg>`;
  },
  orcFig() {
    return `<svg class="layer-svg breathe" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}<g filter="url(#rough)">
      <path d="M560 900 C 560 640 620 470 800 450 C 980 470 1040 640 1040 900 Z" fill="#3a3630" stroke="#000" stroke-width="5"/>
      <ellipse cx="800" cy="380" rx="120" ry="110" fill="#4c4840" stroke="#000" stroke-width="5"/>
      <path d="M745 450 L 735 395 L 760 440 M855 450 L 865 395 L 840 440" stroke="#e8e0d0" stroke-width="10" fill="none"/>
      <circle cx="760" cy="360" r="11" fill="#ff3020"/><circle cx="840" cy="360" r="11" fill="#ff3020"/><path d="M730 335 L 785 350 M870 335 L 815 350" stroke="#000" stroke-width="7"/>
      <path d="M1040 560 L 1180 250" stroke="#d6cdbb" stroke-width="40" stroke-linecap="round"/><circle cx="1180" cy="250" r="45" fill="#d6cdbb" stroke="#000" stroke-width="4"/></g></svg>`;
  },
  merchantFig() {
    let bottles = ''; [[620, 'f2c45a'], [690, '9c4ad8'], [760, 'c22a2a'], [840, '6ac2a0'], [910, 'e8e0c0'], [980, 'f2c45a']].forEach(([x, c], i) => {
      bottles += `<g filter="url(#rough)"><rect x="${x - 14}" y="${600 - (i % 2) * 18}" width="28" height="44" rx="6" fill="#${c}" opacity=".75" stroke="#111" stroke-width="2"/><rect x="${x - 6}" y="${588 - (i % 2) * 18}" width="12" height="14" fill="#3a2e22" stroke="#111" stroke-width="2"/></g>`; });
    return `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}
      <circle cx="1080" cy="430" r="160" fill="#ffd76a" opacity=".25" filter="url(#blur20)"/>
      <g filter="url(#rough)"><path d="M1060 330 h40 v30 h-40z" fill="#2a2018" stroke="#111" stroke-width="3"/><rect x="1050" y="360" width="60" height="80" rx="10" fill="#ffd76a" opacity=".85" stroke="#111" stroke-width="3"/></g>
      <g class="breathe" filter="url(#rough)"><path d="M 690 640 C 690 520 720 430 800 410 C 880 430 910 520 910 640Z" fill="#1d1712" stroke="#000" stroke-width="4"/>
      ${Draw.skull(800, 360, 2.4)}<path d="M760 300 Q 800 250 840 300 L 860 330 L 740 330Z" fill="#241c15" stroke="#000" stroke-width="3"/></g>
      <rect x="560" y="640" width="480" height="40" fill="#2a2118" stroke="#000" stroke-width="4" filter="url(#rough)"/>${bottles}</svg>`;
  },
  throneFig(lensPlaced) {
    let sk = ''; const R = rng(77);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 9 - r; c++) sk += this.skull(800 - (9 - r) * 30 + c * 60 + 30, 720 - r * 46, 1.1);
    for (let i = 0; i < 18; i++) sk += this.bone(560 + R() * 480, 200 + R() * 260, 60 + R() * 50, R() * 180);
    return `<svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}
      <path d="M 560 760 L 580 180 Q 800 90 1020 180 L 1040 760 Z" fill="#2a2520" stroke="#000" stroke-width="5" filter="url(#rough)"/>
      ${sk}
      <circle cx="800" cy="420" r="${lensPlaced ? 190 : 120}" fill="${lensPlaced ? '#b06aff' : '#e9c45a'}" opacity=".32" filter="url(#blur20)"/>
      <g filter="url(#rough)"><path d="M 760 440 L 770 395 L 785 420 L 800 380 L 815 420 L 830 395 L 840 440 Z" fill="#e8c25a" stroke="#111" stroke-width="3"/>
      <circle cx="800" cy="415" r="7" fill="#c0141a"/></g>
      ${lensPlaced ? `<g filter="url(#rough)"><circle cx="800" cy="500" r="26" fill="#b9a7e8" opacity=".8" stroke="#8b6b2a" stroke-width="7"/></g>` : ''}
    </svg>`;
  }
};

// ---------- 8. Transições ----------
async function goScene(id, setup) {
  V.busy = true; $('blackout').classList.add('on'); clearChoices(); Text.clear();
  await wait(430);
  if (setup) setup();
  document.querySelectorAll('.scene').forEach(s => s.classList.toggle('active', s.id === 'scene-' + id));
  V.scene = id; SFX.forScene(id);
  const cam = $('camera'); cam.style.transition = 'none'; cam.style.transformOrigin = '50% 50%'; cam.style.transform = 'scale(1.12)';
  await wait(60);
  $('blackout').classList.remove('on'); cam.style.transition = 'transform .7s ease-out'; cam.style.transform = 'scale(1.02)';
  await wait(720); cam.style.transition = ''; V.busy = false;
}
function runInto(ox, oy) { // corrida em primeira pessoa até a entrada
  const t = Flow.tok;
  return new Promise(res => {
    V.busy = true; clearChoices(); Text.clear();
    const cam = $('camera'); cam.style.transition = ''; cam.style.transformOrigin = `${ox}% ${oy}%`;
    const dur = 1100 / TURBO, st = performance.now(); let last = -1;
    function f(now) {
      if (t !== Flow.tok) return;
      const p = Math.min((now - st) / dur, 1), e = p * p * (2.2 - 1.2 * p);
      const sc = 1.02 + e * 2.85, bob = Math.abs(Math.sin(p * Math.PI * 5)) * 22 * (1 - p * .3), sw = Math.sin(p * Math.PI * 2.5) * 10;
      cam.style.transform = `translate3d(${sw.toFixed(1)}px,${bob.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
      const si = Math.floor(p * 5); if (si > last && si < 5) { last = si; Audio2.step(68 + si * 5); }
      if (p > .56) $('blackout').classList.add('on');
      if (p < 1) requestAnimationFrame(f); else res();
    }
    requestAnimationFrame(f);
  });
}
