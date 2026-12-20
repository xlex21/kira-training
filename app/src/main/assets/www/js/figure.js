/* KIRA — animaciones de ejercicios: figura vectorial con cinemática (vista lateral / frontal). */
'use strict';

const Figure = (() => {
  const G = 184;                 // línea del suelo
  const L = { torso: 50, neck: 8, head: 10, ua: 29, fa: 26, th: 40, sh: 40, foot: 13 };
  const D2R = Math.PI / 180;
  const dir = (a, len) => [Math.sin(a * D2R) * len, Math.cos(a * D2R) * len];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const PREF = { f: [1, 0], b: [-1, 0], u: [0, -1], d: [0, 1], fu: [.7, -.7], bu: [-.7, -.7], fd: [.7, .7], bd: [-.7, .7] };

  function ik(P, T, l1, l2, pref) {
    let dx = T[0] - P[0], dy = T[1] - P[1];
    let d = Math.hypot(dx, dy);
    const max = l1 + l2 - 0.01;
    if (d > max) { const k = max / d; dx *= k; dy *= k; d = max; }
    if (d < 1e-3) d = 1e-3;
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const mx = P[0] + dx * a / d, my = P[1] + dy * a / d;
    const px = -dy / d, py = dx / d;
    const s1 = [mx + px * h, my + py * h], s2 = [mx - px * h, my - py * h];
    const pr = PREF[pref] || PREF.f;
    const sc = (s) => (s[0] - mx) * pr[0] + (s[1] - my) * pr[1];
    const mid = sc(s1) >= sc(s2) ? s1 : s2;
    // extremo efectivo (por si el objetivo estaba fuera de alcance)
    const ang = Math.atan2(T[0] - mid[0], T[1] - mid[1]);
    const end = [mid[0] + Math.sin(ang) * l2, mid[1] + Math.cos(ang) * l2];
    return [mid, end];
  }

  /* ---------- definiciones de animación ---------- */
  const STAND = { hx: 120, hy: 101, t: 180, f1x: 123, f1y: 180, f2x: 117, f2y: 180, kd: 'f', a1u: 0, a1f: 0, a2u: 0, a2f: 0, ft1: 90, ft2: 90 };
  const FSTAND = { hx: 120, hy: 104, t: 180, ua: 6, fa: 4, lt: 5, ls: 3, sua: 1, sfa: 1, tl: 0 };
  const LIE = { hx: 140, hy: 172, t: -90, f1x: 180, f1y: 180, f2x: 176, f2y: 180, kd: 'u', ft1: 90, ft2: 90 };
  const o = (base, ext) => Object.assign({}, base, ext);

  const ANIMS = {
    floor_press: { view: 'side', props: ['mat'], db: 'end', hl: ['a1u', 'torso'],
      A: o(LIE, { a1u: 70, a1f: 180, a2u: 66, a2f: 178 }), B: o(LIE, { a1u: 178, a1f: 180, a2u: 176, a2f: 178 }) },
    close_press: { view: 'side', props: ['mat'], db: 'end', hl: ['a1u', 'a1f'],
      A: o(LIE, { a1u: 62, a1f: 175, a2u: 60, a2f: 173 }), B: o(LIE, { a1u: 176, a1f: 178, a2u: 174, a2f: 176 }) },
    floor_fly: { view: 'front', label: 'Vista cenital', props: ['matTop'], db: 'end', hl: ['ua', 'torso'],
      A: o(FSTAND, { hy: 140, ua: 95, fa: 100, lt: 6, ls: 2, sleg: .72 }), B: o(FSTAND, { hy: 140, ua: 120, fa: 150, sua: .2, sfa: .14, lt: 6, ls: 2, sleg: .72 }) },
    tri_ext: { view: 'side', db: 'overhead', hl: ['a1u'],
      A: o(STAND, { a1u: 172, a1f: 180, a2u: 170, a2f: 180 }), B: o(STAND, { a1u: 168, a1f: 325, a2u: 166, a2f: 325 }) },
    bent_row: { view: 'side', db: 'end', hl: ['torso', 'a1u'],
      A: o(STAND, { hx: 110, hy: 106, t: 128, a1u: 2, a1f: 0, a2u: 0, a2f: 0 }), B: o(STAND, { hx: 110, hy: 106, t: 128, a1u: -80, a1f: -6, a2u: -78, a2f: -4 }) },
    one_arm_row: { view: 'side', props: ['bench'], db: 'end1', hl: ['torso', 'a1u'],
      A: o(STAND, { hx: 104, hy: 108, t: 100, f1x: 104, f2x: 98, a1u: 0, a1f: 0, a2u: 1, a2f: 0 }), B: o(STAND, { hx: 104, hy: 108, t: 100, f1x: 104, f2x: 98, a1u: -76, a1f: -6, a2u: 1, a2f: 0 }) },
    curl: { view: 'side', db: 'end', hl: ['a1u'],
      A: o(STAND, { a1u: -4, a1f: -4, a2u: -6, a2f: -6 }), B: o(STAND, { a1u: -8, a1f: 150, a2u: -10, a2f: 146 }) },
    hammer: { view: 'side', db: 'bar', hl: ['a1u', 'a1f'],
      A: o(STAND, { a1u: -4, a1f: -4, a2u: -6, a2f: -6 }), B: o(STAND, { a1u: -8, a1f: 150, a2u: -10, a2f: 146 }) },
    goblet: { view: 'side', db: 'goblet', hl: ['l1t'],
      A: o(STAND, { a1u: 22, a1f: 168, a2u: 18, a2f: 166 }), B: o(STAND, { hx: 99, hy: 141, t: 150, a1u: 52, a1f: 172, a2u: 48, a2f: 170 }) },
    rdl: { view: 'side', db: 'end', hl: ['l1t', 'torso'],
      A: o(STAND, { a1u: 2, a1f: 0, a2u: 0, a2f: 0 }), B: o(STAND, { hx: 104, hy: 104, t: 100, a1u: 0, a1f: 0, a2u: -2, a2f: 0 }) },
    lunge: { view: 'side', db: 'end', hl: ['l1t', 'l2t'],
      A: o(STAND, { hx: 118, hy: 106, f1x: 150, f1y: 180, f2x: 89, f2y: 175, ft2: 38 }), B: o(STAND, { hx: 119, hy: 138, f1x: 150, f1y: 180, f2x: 89, f2y: 175, ft2: 38 }) },
    calf: { view: 'side', db: 'end', hl: ['l1s'],
      A: o(STAND, {}), B: o(STAND, { hy: 92, f1y: 171, f2y: 171, ft1: 48, ft2: 48 }) },
    plank: { view: 'side', props: ['mat'], hold: true, hl: ['torso'],
      A: { hx: 122, hy: 160, t: -98, a1u: 0, a1f: -90, a2u: -2, a2f: -90, l1t: 82, l1s: 82, l2t: 81, l2s: 81, ft1: 0, ft2: 0, sfa: .95 },
      B: { hx: 122, hy: 162, t: -97, a1u: 0, a1f: -90, a2u: -2, a2f: -90, l1t: 82, l1s: 82, l2t: 81, l2s: 81, ft1: 0, ft2: 0, sfa: .95 } },
    side_plank: { view: 'side', props: ['mat'], hl: ['torso'],
      A: { hx: 122, hy: 168, t: -94, a1u: -6, a1f: -90, sfa: .35, a2u: 182, a2f: 180, l1t: 80, l1s: 80, l2t: 78, l2s: 79, ft1: 0, ft2: 0 },
      B: { hx: 122, hy: 158, t: -100, a1u: 2, a1f: -90, sfa: .35, a2u: 182, a2f: 180, l1t: 76, l1s: 76, l2t: 74, l2s: 75, ft1: 0, ft2: 0 } },
    dead_bug: { view: 'side', props: ['mat'], hl: ['torso', 'a1u', 'l2t'],
      A: { hx: 140, hy: 172, t: -90, a1u: 180, a1f: 180, a2u: 178, a2f: 178, l1t: 180, l1s: 90, l2t: 176, l2s: 88, ft1: 160, ft2: 160 },
      B: { hx: 140, hy: 172, t: -90, a1u: 260, a1f: 262, a2u: 178, a2f: 178, l1t: 180, l1s: 90, l2t: 98, l2s: 94, ft1: 160, ft2: 180 } },
    shoulder_press: { view: 'front', db: 'bar', hl: ['ua'],
      A: o(FSTAND, { ua: 95, fa: 178 }), B: o(FSTAND, { ua: 160, fa: 172 }) },
    lateral: { view: 'front', db: 'end', hl: ['ua'],
      A: o(FSTAND, { ua: 8, fa: 10 }), B: o(FSTAND, { ua: 86, fa: 92 }) },
    front_raise: { view: 'side', db: 'end', hl: ['a1u'],
      A: o(STAND, { a1u: 4, a1f: 6, a2u: 2, a2f: 4 }), B: o(STAND, { a1u: 90, a1f: 94, a2u: 88, a2f: 92 }) },
    reverse_fly: { view: 'front', db: 'end', label: 'Torso inclinado', hl: ['ua'],
      A: o(FSTAND, { st: .6, ua: 4, fa: 2 }), B: o(FSTAND, { st: .6, ua: 84, fa: 90 }) },
    shrug: { view: 'front', db: 'bar', hl: ['torso'],
      A: o(FSTAND, { ua: 4, fa: 2 }), B: o(FSTAND, { ua: 4, fa: 2, tl: 6 }) },
    glute_bridge: { view: 'side', props: ['mat'], db: 'hip', hl: ['l1t'],
      A: o(LIE, { f1x: 172, f2x: 168, a1u: 88, a1f: 90, a2u: 86, a2f: 88 }), B: o(LIE, { hy: 146, t: -66, f1x: 172, f2x: 168, a1u: 82, a1f: 86, a2u: 80, a2f: 84 }) },
    crunch: { view: 'side', props: ['mat'], hl: ['torso'],
      A: o(LIE, { f1x: 174, f2x: 170, a1u: 210, a1f: 330, a2u: 208, a2f: 328 }), B: o(LIE, { t: -118, f1x: 174, f2x: 170, a1u: 190, a1f: 300, a2u: 188, a2f: 298 }) },
    pushup: { view: 'side', hl: ['torso', 'a1u'],
      A: { hx: 130, hy: 141, t: -104, h1x: 82, h1y: 182, h2x: 85, h2y: 182, ed: 'fu', f1x: 205, f1y: 172, f2x: 202, f2y: 172, kd: 'd', ft1: 0, ft2: 0 },
      B: { hx: 130, hy: 160, t: -96, h1x: 82, h1y: 182, h2x: 85, h2y: 182, ed: 'fu', f1x: 205, f1y: 172, f2x: 202, f2y: 172, kd: 'd', ft1: 0, ft2: 0 } },
    mobility: { view: 'front', loop: true, dur: 3200, hl: ['ua'],
      fn: (p) => o(FSTAND, { ua: p * 360, fa: p * 360 + 4 }) },
    stretch: { view: 'front', hl: ['torso'],
      A: o(FSTAND, { ua: 6, fa: 4, ua2: -170, fa2: -172 }), B: o(FSTAND, { t: 164, ua: 10, fa: 8, ua2: -140, fa2: -128 }) },
    elliptical: { view: 'side', loop: true, dur: 1500, props: ['elliptical'], hl: ['l1t', 'l1s'],
      fn: (p) => {
        const a = p * Math.PI * 2;
        return {
          hx: 116, hy: 84, t: 176, kd: 'f',
          f1x: 118 + Math.cos(a) * 17, f1y: 154 + Math.sin(a) * 6,
          f2x: 118 + Math.cos(a + Math.PI) * 17, f2y: 154 + Math.sin(a + Math.PI) * 6,
          ft1: 90, ft2: 90,
          h1x: 150 + Math.cos(a + Math.PI) * 10, h1y: 62, h2x: 150 + Math.cos(a) * 10, h2y: 62, ed: 'd'
        };
      } }
  };

  /* --- plan de 4 sesiones --- */
  const HOLD = (base, ext, ext2) => ({ A: o(base, ext), B: o(base, Object.assign({}, ext, ext2 || { hy: (ext.hy ?? base.hy) + 1.5 })) });
  const NOIK1 = { f1x: undefined, f1y: undefined };
  Object.assign(ANIMS, {
    incline_press: { view: 'side', props: ['incline'], db: 'end', hl: ['a1u', 'torso'],
      A: { hx: 142, hy: 150, t: -122, f1x: 182, f1y: 180, f2x: 178, f2y: 180, kd: 'u', ft1: 90, ft2: 90, a1u: 62, a1f: 162, a2u: 58, a2f: 160 },
      B: { hx: 142, hy: 150, t: -122, f1x: 182, f1y: 180, f2x: 178, f2y: 180, kd: 'u', ft1: 90, ft2: 90, a1u: 150, a1f: 152, a2u: 148, a2f: 150 } },
    lying_tri: { view: 'side', props: ['mat'], db: 'end', hl: ['a1f'],
      A: o(LIE, { a1u: 172, a1f: 178, a2u: 170, a2f: 176 }), B: o(LIE, { a1u: 168, a1f: 252, a2u: 166, a2f: 250 }) },
    wrist: { view: 'side', props: ['chair'], db: 'end', hl: ['a1f'],
      A: { hx: 112, hy: 140, t: 176, l1t: 90, l1s: 2, l2t: 88, l2s: 0, ft1: 90, ft2: 90, a1u: 30, a1f: 92, a2u: 26, a2f: 92, wy: 7 },
      B: { hx: 112, hy: 140, t: 176, l1t: 90, l1s: 2, l2t: 88, l2s: 0, ft1: 90, ft2: 90, a1u: 30, a1f: 92, a2u: 26, a2f: 92, wy: -7 } },
    football: { view: 'side', props: ['ball'], dur: 1400, hl: ['l1t', 'l1s'],
      A: o(STAND, Object.assign({}, NOIK1, { l1t: -28, l1s: -60, ft1: 30, a1u: 25, a1f: 60, a2u: -25, a2f: 10, t: 176 })),
      B: o(STAND, Object.assign({}, NOIK1, { l1t: 45, l1s: 60, ft1: 120, a1u: -25, a1f: 10, a2u: 30, a2f: 70, t: 172 })) },
    st_quad: Object.assign({ view: 'side', hold: true, hl: ['l1t'] }, HOLD(STAND, Object.assign({}, NOIK1, { l1t: -24, l1s: 150, ft1: 230, a1u: -34, a1f: 10 }))),
    st_ham: Object.assign({ view: 'side', hold: true, hl: ['l1t', 'l1s'] }, HOLD(STAND, { hx: 110, hy: 106, t: 128, f1x: 152, f1y: 180, f2x: 104, f2y: 180, ft1: 150, a1u: 40, a1f: 36, a2u: 36, a2f: 32 }, { t: 124 })),
    st_hipflex: Object.assign({ view: 'side', props: ['mat'], hold: true, hl: ['l2t'] }, HOLD(STAND, { hx: 116, hy: 150, t: 186, f1x: 152, f1y: 180, f2x: 66, f2y: 176, ft2: 0, a1u: 20, a1f: 60, a2u: 14, a2f: 60 })),
    st_glute: Object.assign({ view: 'side', props: ['mat'], hold: true, hl: ['l1t'] }, HOLD(LIE, Object.assign({}, NOIK1, { l1t: 205, l1s: 125, ft1: 200, a1u: 150, a1f: 110, a2u: 146, a2f: 108 }))),
    st_calf: Object.assign({ view: 'side', props: ['wall'], hold: true, hl: ['l2s'] }, HOLD(STAND, { hx: 128, hy: 104, t: 160, f1x: 150, f1y: 180, f2x: 88, f2y: 180, a1u: 118, a1f: 100, a2u: 116, a2f: 98 }, { t: 157 })),
    st_adductor: Object.assign({ view: 'front', hold: true, hl: ['lt'] }, HOLD(FSTAND, { hy: 126, lt: 40, ls: 6, ua: 24, fa: 10 })),
    st_butterfly: Object.assign({ view: 'front', hold: true, hl: ['lt'] }, HOLD(FSTAND, { hy: 168, lt: 72, ls: -62, sleg: .75, ua: 18, fa: -14, t: 180 }, { t: 176 })),
    st_chest: Object.assign({ view: 'side', props: ['frame'], hold: true, hl: ['torso', 'a1u'] }, HOLD(STAND, { a1u: -92, a1f: -150, a2u: 2, a2f: 0 })),
    st_triceps: Object.assign({ view: 'side', hold: true, hl: ['a1u'] }, HOLD(STAND, { a1u: 172, a1f: 328, a2u: 150, a2f: 210 })),
    st_shoulder: Object.assign({ view: 'front', hold: true, hl: ['ua'] }, HOLD(FSTAND, { ua: -70, fa: -84, ua2: 30, fa2: -100 })),
    st_upperback: Object.assign({ view: 'side', hold: true, hl: ['torso'] }, HOLD(STAND, { t: 168, a1u: 98, a1f: 96, a2u: 96, a2f: 94 }, { t: 165 })),
    st_biceps: Object.assign({ view: 'side', hold: true, hl: ['a1u', 'a1f'] }, HOLD(STAND, { t: 182, a1u: -38, a1f: -42, a2u: -34, a2f: -38 })),
    st_forearm: Object.assign({ view: 'side', hold: true, hl: ['a1f'] }, HOLD(STAND, { a1u: 90, a1f: 90, a2u: 50, a2f: 110 }))
  });
  ANIMS.db_row = ANIMS.bent_row;

  /* ---------- render ---------- */
  function mix(A, B, t) {
    const r = {};
    for (const k in B) {
      if (typeof B[k] === 'number' && typeof A[k] === 'number') r[k] = lerp(A[k], B[k], t);
      else r[k] = (t < .5 && A[k] !== undefined) ? A[k] : B[k];
    }
    return r;
  }

  const seg = (a, b, w, col, cls = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" class="${cls}"/>`;

  function dumbbell(at, along, mode, col = '#ff2a44') {
    // along: ángulo del antebrazo
    if (mode === 'end') return `<circle cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="6" fill="#1c1c22" stroke="${col}" stroke-width="2.4"/><circle cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="1.8" fill="${col}"/>`;
    const ang = along + 90;
    const v = dir(ang, 9), p1 = add(at, v), p2 = add(at, [-v[0], -v[1]]);
    return seg(p1, p2, 2.6, '#bdbdc6') + seg(add(p1, dir(ang, -1.5)), add(p1, dir(ang, 2)), 8, col) + seg(add(p2, dir(ang, 1.5)), add(p2, dir(ang, -2)), 8, col);
  }

  function props(list) {
    let s = '';
    for (const p of list || []) {
      if (p === 'mat') s += `<rect x="30" y="${G - 3}" width="190" height="4" rx="2" fill="#ff2a44" opacity=".35"/>`;
      if (p === 'matTop') s += `<rect x="72" y="40" width="96" height="150" rx="10" fill="#ff2a44" opacity=".08" stroke="#ff2a44" stroke-opacity=".25"/>`;
      if (p === 'bench') s += `<rect x="134" y="155" width="56" height="7" rx="3" fill="#3a3a44"/><rect x="140" y="162" width="5" height="22" fill="#2a2a32"/><rect x="179" y="162" width="5" height="22" fill="#2a2a32"/>`;
      if (p === 'incline') s += `<path d="M150,160 L86,118 L80,126 L146,170 Z" fill="#3a3a44"/><rect x="132" y="160" width="24" height="7" rx="3" fill="#3a3a44"/><rect x="141" y="167" width="5" height="${G - 167}" fill="#2a2a32"/>`;
      if (p === 'chair') s += `<rect x="92" y="138" width="34" height="7" rx="3" fill="#3a3a44"/><rect x="95" y="145" width="5" height="${G - 145}" fill="#2a2a32"/><rect x="119" y="145" width="5" height="${G - 145}" fill="#2a2a32"/><rect x="88" y="86" width="6" height="58" rx="3" fill="#3a3a44"/>`;
      if (p === 'frame') s += `<rect x="80" y="20" width="8" height="${G - 20}" fill="#2a2a32"/>`;
      if (p === 'wall') s += `<rect x="196" y="20" width="10" height="${G - 20}" fill="#2a2a32"/>`;
      if (p === 'ball') s += `<g transform="translate(176,${G - 9})"><circle r="9" fill="#f2f2f5"/><path d="M0,-4 L3.8,-1.2 L2.4,3.2 L-2.4,3.2 L-3.8,-1.2Z" fill="#15151a"/><path d="M0,-4V-9M3.8,-1.2 8.6,-2.8M2.4,3.2 5.2,7.3M-2.4,3.2 -5.2,7.3M-3.8,-1.2 -8.6,-2.8" stroke="#15151a" stroke-width="1"/></g>`;
      if (p === 'elliptical') s += `<g opacity=".9"><path d="M84,${G} L196,${G}" stroke="#3a3a44" stroke-width="6" stroke-linecap="round"/><path d="M180,${G} L160,40" stroke="#4a4a55" stroke-width="7" stroke-linecap="round"/><rect x="150" y="30" width="26" height="14" rx="4" fill="#24242b" stroke="#ff2a44" stroke-opacity=".7"/><circle cx="118" cy="164" r="20" fill="none" stroke="#33333c" stroke-width="3"/><path d="M118,164 L118,${G}" stroke="#3a3a44" stroke-width="4"/></g>`;
    }
    return s;
  }

  function sideFigure(q, def) {
    const hip = [q.hx, q.hy];
    const sh = add(hip, dir(q.t, L.torso));
    const neck = add(sh, dir(q.t, L.neck));
    const head = add(neck, dir(q.t, L.head));
    const hl = new Set(def.hl || []);
    const C = (k, far) => hl.has(k) || hl.has(k.replace('2', '1')) ? (far ? '#a3172b' : '#ff2a44') : (far ? '#4c4c57' : '#d8d8e0');
    const arm = (u, f, n) => {
      let e, h;
      if (q['h' + n + 'x'] !== undefined) [e, h] = ik(sh, [q['h' + n + 'x'], q['h' + n + 'y']], L.ua, L.fa, q.ed || 'b');
      else { e = add(sh, dir(u, L.ua * (q.sua || 1))); h = add(e, dir(f, L.fa * (q.sfa || 1))); }
      return [e, h];
    };
    const leg = (n) => {
      let k, a;
      if (q['f' + n + 'x'] !== undefined) [k, a] = ik(hip, [q['f' + n + 'x'], q['f' + n + 'y']], L.th, L.sh, q.kd || 'f');
      else { k = add(hip, dir(q['l' + n + 't'], L.th)); a = add(k, dir(q['l' + n + 's'], L.sh)); }
      const toe = add(a, dir(q['ft' + n] ?? 90, L.foot));
      return [k, a, toe];
    };
    const [e2, h2] = arm(q.a2u, q.a2f, 2), [e1, h1] = arm(q.a1u, q.a1f, 1);
    const [k2, a2, t2] = leg(2), [k1, a1, t1] = leg(1);
    const fa1 = Math.atan2(h1[0] - e1[0], h1[1] - e1[1]) / D2R;
    let s = '';
    // extremidades lejanas
    s += seg(hip, k2, 10, C('l2t', 1)) + seg(k2, a2, 8.5, C('l2s', 1)) + seg(a2, t2, 5, C('l2s', 1));
    if (def.db === 'end') s += dumbbell(h2, 0, 'end', '#8e1426');
    s += seg(sh, e2, 8, C('a2u', 1)) + seg(e2, h2, 7, C('a2f', 1));
    // torso y cabeza
    s += seg(hip, sh, 15, C('torso')) + seg(sh, neck, 7, '#d8d8e0');
    s += `<circle cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}" r="${L.head}" fill="#d8d8e0"/>`;
    // extremidades cercanas
    s += seg(hip, k1, 11, C('l1t')) + seg(k1, a1, 9, C('l1s')) + seg(a1, t1, 5.5, C('l1s'));
    if (def.db === 'goblet') s += `<g>${dumbbell(add(h1, [3, -2]), 0, 'bar')}</g>`;
    s += seg(sh, e1, 9, C('a1u')) + seg(e1, h1, 8, C('a1f'));
    if (def.db === 'end' || def.db === 'end1') { if (q.wy !== undefined) { const w = add(h1, [4, q.wy]); s += seg(h1, w, 5, C('a1f')) + dumbbell(w, fa1, 'end'); } else s += dumbbell(h1, fa1, 'end'); }
    if (def.db === 'bar') s += dumbbell(h1, fa1, 'bar');
    if (def.db === 'overhead') s += dumbbell(add(h1, dir(fa1, 6)), fa1 + 90, 'bar');
    if (def.db === 'hip') s += dumbbell(add(hip, [0, -9]), 90, 'end');
    return s;
  }

  function frontFigure(q, def) {
    const pel = [q.hx, q.hy];
    const st = q.st || 1;
    const tl = (L.torso + (q.tl || 0)) * st;
    const neckB = add(pel, dir(q.t, tl));
    const hl = new Set(def.hl || []);
    const C = (k) => hl.has(k) ? '#ff2a44' : '#d8d8e0';
    const perp = q.t - 90;
    const shR = add(neckB, dir(perp, -17)), shL = add(neckB, dir(perp, 17));
    const hipR = add(pel, dir(perp, -9)), hipL = add(pel, dir(perp, 9));
    const head = add(neckB, dir(q.t, 8 + L.head));
    let s = '';
    const sl = q.sleg || 1;
    // piernas
    for (const [hp, sg] of [[hipR, 1], [hipL, -1]]) {
      const k = add(hp, dir(q.lt * sg, L.th * sl));
      const a = add(k, dir(q.ls * sg, L.sh * sl));
      s += seg(hp, k, 11, '#c9c9d2') + seg(k, a, 9, '#c9c9d2') + seg(a, add(a, [sg * 7, 1]), 5, '#c9c9d2');
    }
    // torso (trapecio)
    s += `<path d="M${shR.join(',')} L${shL.join(',')} L${hipL.join(',')} L${hipR.join(',')}Z" fill="${C('torso')}" stroke="${C('torso')}" stroke-width="6" stroke-linejoin="round"/>`;
    s += seg(neckB, add(neckB, dir(q.t, 6)), 7, '#d8d8e0');
    s += `<circle cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}" r="${L.head}" fill="#d8d8e0"/>`;
    // brazos (derecha de pantalla = ángulos positivos)
    const arms = [[shL, q.ua, q.fa], [shR, q.ua2 ?? -q.ua, q.fa2 ?? -q.fa]];
    for (const [shp, u, f] of arms) {
      const e = add(shp, dir(u, L.ua * (q.sua || 1)));
      const h = add(e, dir(f, L.fa * (q.sfa || 1)));
      s += seg(shp, e, 9, C('ua')) + seg(e, h, 8, C('fa'));
      if (def.db === 'end') s += dumbbell(h, f, 'end');
      if (def.db === 'bar') s += dumbbell(h, f, 'bar');
    }
    return s;
  }

  function frame(def, phase) {
    let q;
    if (def.fn) q = def.fn(phase);
    else {
      let t = phase < .5 ? ease(phase * 2) : ease(2 - phase * 2);
      q = mix(def.A, def.B, t);
    }
    return def.view === 'front' ? frontFigure(q, def) : sideFigure(q, def);
  }

  function svgShell(inner, def, cls) {
    return `<svg class="figure ${cls || ''}" viewBox="0 0 240 200" preserveAspectRatio="xMidYMid meet">
      <defs><radialGradient id="figbg" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#ff2a44" stop-opacity=".16"/><stop offset="1" stop-color="#ff2a44" stop-opacity="0"/></radialGradient>
      <filter id="figglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <rect width="240" height="200" fill="url(#figbg)"/>
      ${def.view === 'front' && !(def.props || []).includes('matTop') ? `<line x1="40" y1="${G}" x2="200" y2="${G}" stroke="#2c2c34" stroke-width="2"/>` : `<line x1="10" y1="${G}" x2="230" y2="${G}" stroke="#2c2c34" stroke-width="2"/>`}
      ${props(def.props)}
      <g class="fig-body" filter="url(#figglow)">${inner}</g>
      ${def.label ? `<text x="232" y="16" text-anchor="end" font-size="9" fill="#8b8b96" font-family="Inter,sans-serif">${def.label}</text>` : ''}
    </svg>`;
  }

  function getDef(key) { return ANIMS[key] || null; }

  /* Ilustración estática (miniatura) */
  function still(key, cls, phase) {
    const def = getDef(key);
    if (!def) return fallback(cls);
    return svgShell(frame(def, phase ?? (def.fn ? .15 : .5)), def, cls);
  }

  function fallback(cls) {
    return `<svg class="figure ${cls || ''}" viewBox="0 0 240 200"><rect width="240" height="200" fill="#121216"/>
      <g transform="translate(120,100)" stroke="#ff2a44" stroke-width="5" stroke-linecap="round" fill="none"><line x1="-34" y1="0" x2="34" y2="0"/><rect x="-46" y="-18" width="12" height="36" rx="3" fill="#ff2a44"/><rect x="34" y="-18" width="12" height="36" rx="3" fill="#ff2a44"/></g></svg>`;
  }

  /* Animación en bucle dentro de un contenedor. Devuelve función para detener. */
  const running = new Set();
  function play(container, key, opts = {}) {
    const def = getDef(key);
    if (!def) { container.innerHTML = fallback(); return () => {}; }
    container.innerHTML = svgShell('', def, opts.cls);
    const g = container.querySelector('.fig-body');
    const dur = (def.dur || 2600) / (opts.speed || 1);
    const t0 = performance.now();
    const job = { stop: false, paused: false, offset: 0 };
    running.add(job);
    const tick = (now) => {
      if (job.stop || !container.isConnected) { running.delete(job); return; }
      if (!job.paused) {
        const ph = ((now - t0) % dur) / dur;
        g.innerHTML = frame(def, ph);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { job.stop = true; };
  }

  return { still, play, fallback, has: (k) => !!ANIMS[k] };
})();
