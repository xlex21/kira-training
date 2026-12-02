/* KIRA — mascota: pastor alemán en estilo low-poly geométrico (SVG). */
'use strict';

const Kira = (() => {
  // Media cabeza derecha (x >= 100). Se refleja para la izquierda.
  const P = {
    T: [100, 50], F1: [117, 55], E0: [130, 10], E1: [152, 76], E2: [113, 58],
    Ei0: [130, 24], Ei1: [143, 70], Ei2: [119, 61],
    FT: [134, 72], BR: [100, 86], EY: [121, 86],
    S: [148, 98], J: [139, 126], C: [121, 147], M: [100, 156],
    Mu0: [100, 100], Mu1: [110, 101], MuS: [117, 97], Mu2: [116, 124],
    CK: [128, 108], JW: [122, 130], N1: [100, 122], N2: [111, 125], N3: [100, 138], NB: [108, 134],
    Mo: [107, 142], NK1: [150, 128], NK2: [160, 176], NK3: [100, 182]
  };
  const tris = [
    // orejas
    ['E0', 'E1', 'E2', '#141417'], ['E0', 'E2', 'F1', '#1b1b1f'],
    ['Ei0', 'Ei1', 'Ei2', '#5a3218'],
    // frente (silla negra)
    ['T', 'F1', 'BR', '#1e1e23'], ['F1', 'FT', 'EY', '#26262c'], ['F1', 'EY', 'BR', '#2b2b31'],
    ['F1', 'E1', 'FT', '#17171b'],
    // mejillas fuego
    ['FT', 'S', 'CK', '#b8763b'], ['FT', 'CK', 'EY', '#c98a4b'], ['E1', 'S', 'FT', '#a5652f'],
    ['S', 'J', 'CK', '#9c5c2a'], ['CK', 'J', 'JW', '#86491f'], ['J', 'C', 'JW', '#6e3a18'],
    // hocico (máscara negra)
    ['BR', 'EY', 'MuS', '#202025'], ['BR', 'MuS', 'Mu0', '#1a1a1e'], ['Mu0', 'MuS', 'Mu1', '#24242a'],
    ['MuS', 'CK', 'Mu2', '#121215'], ['MuS', 'EY', 'CK', '#2a1d14'],
    ['Mu1', 'MuS', 'Mu2', '#18181c'], ['Mu0', 'Mu1', 'N1', '#2c2c33'], ['Mu1', 'Mu2', 'N2', '#141417'],
    ['Mu1', 'N2', 'N1', '#1f1f24'],
    ['Mu2', 'JW', 'Mo', '#0e0e10'], ['Mu2', 'Mo', 'NB', '#111113'], ['JW', 'C', 'Mo', '#151517'],
    ['Mo', 'C', 'M', '#1c1c1f'], ['N3', 'Mo', 'M', '#18181a'], ['NB', 'Mo', 'N3', '#101012'],
    // nariz
    ['N1', 'N2', 'NB', '#050506'], ['N1', 'NB', 'N3', '#0a0a0b'],
    // cuello
    ['S', 'NK1', 'J', '#8a4d22'], ['NK1', 'NK2', 'J', '#a4622d'], ['J', 'NK2', 'C', '#7a4320'],
    ['C', 'NK2', 'NK3', '#b07040'], ['C', 'NK3', 'M', '#c4874f']
  ];
  const mir = ([x, y]) => [200 - x, y];
  const pts = (arr) => arr.map(p => p.join(',')).join(' ');

  let uid = 0;
  function head({ eyes = 'open', tongue = false, collar = true } = {}) {
    const id = 'k' + (++uid);
    let s = '';
    for (const [a, b, c, col] of tris) {
      const A = P[a], B = P[b], C = P[c];
      s += `<polygon points="${pts([A, B, C])}" fill="${col}" stroke="${col}" stroke-width=".6" stroke-linejoin="round"/>`;
      s += `<polygon points="${pts([mir(A), mir(B), mir(C)])}" fill="${shade(col, -6)}" stroke="${shade(col, -6)}" stroke-width=".6" stroke-linejoin="round"/>`;
    }
    // manchas de ceja
    s += `<polygon points="112,76 122,73 119,80" fill="#c98a4b"/><polygon points="88,76 78,73 81,80" fill="#b97b40"/>`;
    // ojos
    for (const sx of [1, -1]) {
      const cx = 100 + sx * 19, cy = 87;
      if (eyes === 'closed') {
        s += `<path d="M${cx - 6},${cy} q6,4 12,0" stroke="#e9e9ee" stroke-width="1.8" fill="none" stroke-linecap="round" transform="scale(${sx},1)" transform-origin="${cx} ${cy}"/>`;
      } else if (eyes === 'happy') {
        s += `<path d="M${cx - 6},${cy + 2} q6,-7 12,0" stroke="#f3c27a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      } else {
        s += `<path d="M${cx - 7},${cy} Q${cx},${cy - 6} ${cx + 7},${cy - 1} Q${cx},${cy + 5} ${cx - 7},${cy}Z" fill="#0b0705"/>`;
        s += `<circle cx="${cx + sx * 0.6}" cy="${cy - 0.5}" r="3.4" fill="url(#${id}iris)"/>`;
        s += `<circle cx="${cx + sx * 0.6}" cy="${cy - 0.5}" r="1.6" fill="#050302"/>`;
        s += `<circle cx="${cx + sx * 0.6 + 1.3}" cy="${cy - 1.9}" r=".9" fill="#fff"/>`;
      }
    }
    // brillo de la nariz
    s += `<path d="M96,125 L104,125 L102,128 L98,128Z" fill="#3a3a42" opacity=".9"/>`;
    if (tongue) s += `<path d="M100,141 q-6,2 -5,10 q5,6 10,0 q1,-8 -5,-10Z" fill="#e2566a"/><path d="M100,143 v8" stroke="#b33a4c" stroke-width=".8"/>`;
    if (collar) {
      s += `<path d="M47,150 Q100,182 153,150 L157,160 Q100,195 43,160Z" fill="url(#${id}col)" filter="url(#${id}glow)"/>`;
      s += `<circle cx="100" cy="183" r="7.5" fill="#15151a" stroke="#ff2a44" stroke-width="1.6"/>`;
      s += `<text x="100" y="186.5" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="10" fill="#ff2a44">K</text>`;
    }
    const defs = `<defs>
      <radialGradient id="${id}iris" cx=".4" cy=".35"><stop offset="0" stop-color="#e0a85c"/><stop offset="1" stop-color="#7a4a1c"/></radialGradient>
      <linearGradient id="${id}col" x1="0" x2="1"><stop offset="0" stop-color="#b3122a"/><stop offset=".5" stop-color="#ff2a44"/><stop offset="1" stop-color="#b3122a"/></linearGradient>
      <filter id="${id}glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>`;
    return { defs, body: s, id };
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, v + amt));
    return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  const ACC = {
    trophy: `<g transform="translate(166,136) scale(.82)" class="k-acc"><circle r="24" fill="#16161b" stroke="#ff2a44" stroke-width="1.5"/><path d="M-10,-11 h20 v6 a10,10 0 0 1 -20,0Z" fill="#ff2a44"/><path d="M-10,-9 h-5 a5,5 0 0 0 5,8 M10,-9 h5 a5,5 0 0 1 -5,8" stroke="#ff2a44" stroke-width="2" fill="none"/><rect x="-2" y="5" width="4" height="5" fill="#ff2a44"/><rect x="-7" y="10" width="14" height="3" rx="1" fill="#ff2a44"/></g>`,
    flame: `<g transform="translate(166,136) scale(.82)" class="k-acc"><circle r="24" fill="#16161b" stroke="#ff2a44" stroke-width="1.5"/><path d="M0,-15 C8,-6 12,0 9,8 A9,9 0 0 1 -9,8 C-11,1 -6,-3 -3,-8 C-2,-3 0,-1 2,0 C3,-5 2,-10 0,-15Z" fill="#ff2a44"/><path d="M0,0 C4,4 4,9 0,11 C-4,9 -4,4 0,0Z" fill="#ffd0d6"/></g>`,
    chart: `<g transform="translate(166,136) scale(.82)" class="k-acc"><circle r="24" fill="#16161b" stroke="#ff2a44" stroke-width="1.5"/><rect x="-12" y="0" width="5" height="10" rx="1" fill="#ff2a44" opacity=".55"/><rect x="-3" y="-6" width="5" height="16" rx="1" fill="#ff2a44" opacity=".8"/><rect x="6" y="-12" width="5" height="22" rx="1" fill="#ff2a44"/></g>`,
    zzz: `<g class="k-acc k-zzz" font-family="Barlow Condensed, sans-serif" font-weight="800" fill="#ff2a44"><text x="150" y="44" font-size="22">Z</text><text x="168" y="26" font-size="16" opacity=".75">z</text><text x="181" y="12" font-size="12" opacity=".5">z</text></g>`,
    heart: `<g transform="translate(166,136) scale(.82)" class="k-acc"><circle r="24" fill="#16161b" stroke="#ff2a44" stroke-width="1.5"/><path d="M0,10 C-14,0 -12,-12 -5,-12 C-2,-12 0,-9 0,-7 C0,-9 2,-12 5,-12 C12,-12 14,0 0,10Z" fill="#ff2a44"/></g>`,
    bolt: `<g transform="translate(166,136) scale(.82)" class="k-acc"><circle r="24" fill="#16161b" stroke="#ff2a44" stroke-width="1.5"/><path d="M3,-15 L-8,3 H0 L-3,15 L9,-4 H1Z" fill="#ff2a44"/></g>`,
    dumbbell: `<g transform="translate(166,136) scale(.82) rotate(-25)" class="k-acc"><circle r="24" fill="#16161b" stroke="#ff2a44" stroke-width="1.5" transform="rotate(25)"/><rect x="-13" y="-1.5" width="26" height="3" rx="1" fill="#ddd"/><rect x="-14" y="-8" width="5" height="16" rx="1.5" fill="#ff2a44"/><rect x="9" y="-8" width="5" height="16" rx="1.5" fill="#ff2a44"/></g>`
  };

  /* mood: welcome | congrats | stats | encourage | rest | motivate | streak | record */
  const MOODS = {
    welcome: { eyes: 'open', tongue: true, acc: null },
    congrats: { eyes: 'happy', tongue: true, acc: 'trophy' },
    stats: { eyes: 'open', tongue: false, acc: 'chart' },
    encourage: { eyes: 'open', tongue: false, acc: 'heart' },
    rest: { eyes: 'closed', tongue: false, acc: 'zzz' },
    motivate: { eyes: 'open', tongue: false, acc: 'bolt' },
    streak: { eyes: 'happy', tongue: true, acc: 'flame' },
    record: { eyes: 'happy', tongue: true, acc: 'trophy' },
    train: { eyes: 'open', tongue: true, acc: 'dumbbell' }
  };

  function svg(mood = 'welcome', size = 120, extraClass = '') {
    const m = MOODS[mood] || MOODS.welcome;
    const h = head({ eyes: m.eyes, tongue: m.tongue });
    const acc = m.acc ? ACC[m.acc] : '';
    return `<svg class="kira kira-${mood} ${extraClass}" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Kira">
      ${h.defs}<g class="k-head">${h.body}</g>${acc}</svg>`;
  }

  return { svg, P, tris };
})();
