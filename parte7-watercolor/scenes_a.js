// scenes_a.js (Parte 7): scenes 0-7. Each scene: { tcol, halo, build() -> state, draw(c, lt, u, st) }. Built lazily under fixed seeds.
const SCN = [];
const cam = (c, z, fx, fy, tx = 0, ty = 0) => { c.translate(fx + tx, fy + ty); c.scale(z, z); c.translate(-fx, -fy); return (x, y) => [fx + tx + (x - fx) * z, fy + ty + (y - fy) * z]; };
const gait = (t, ph = 0, k = 1) => ({ bob: Math.abs(Math.sin(t * 5.2 + ph)) * 5 * k, rot: Math.sin(t * 5.2 + ph) * .026 });
const NIGHT_STOPS = [[0, '#141a48'], [.5, '#28326f'], [.85, '#4b4584'], [1, '#2a2548']];
const nightSky = () => skyCV(W, H, NIGHT_STOPS, 11, { blooms: 22, bd: '#0a0e30', bl: '#7878b8', dark: .6, bs: 1.5 });
const DRY_STOPS = [[0, '#efe6d0'], [.45, '#f3e0b0'], [.8, '#eecb8c'], [1, '#e6c286']];
const drySky = () => skyCV(W, H, DRY_STOPS, 301, { blooms: 14, dark: .3 });
function starField(seed, n, x0, y0, x1, y1, cols = ['#f6eccb', '#f0c868', '#fff6dc']) {
  return withSeed(seed, () => {
    const S = [];
    for (let i = 0; i < n; i++) { const x = rnd(x0, x1), y = rnd(y0, y1), r = rnd(2, 5.5); S.push(mk([[x - r, y], [x + r, y + .5]], r * 1.3, pick(cols), { prof: 'even', nb: 0, a: rnd(.6, .95) })); }
    for (let i = 0; i < Math.round(n / 9); i++) sparkle(S, rnd(x0, x1), rnd(y0, y1), rnd(8, 16), pick(cols), .92);
    return S;
  });
}
// Egypt props -------------------------------------------------------------------------------------------------
function pyrCV(w, h, list, seed) {
  return withSeed(seed, () => {
    const [cv, c] = mkcv(w, h);
    for (const [x, b, hw, ht, col] of list) { washPoly(c, [[x - hw, b], [x, b - ht], [x + hw, b]], col, .8, 3, 3); washPoly(c, [[x, b - ht], [x + hw, b], [x + hw * .12, b]], mixc(col, '#5a3a2a', .42), .42, 2, 2); }
    return cv;
  });
}
function palace(w, h) {   // columned front: steps, six columns with gold capitals and blue bands, lintel, a dark doorway
  const S = [], n = 6, cw = w / (n * 1.75);
  S.push(mk([[0, -h * .1], [w, -h * .1]], h * .2, '#cdbb98', { prof: 'even', nb: 3, a: .75 }), mk([[w * .04, -h * .24], [w * .96, -h * .24]], h * .06, '#b9a982', { prof: 'even', nb: 2, a: .7 }));
  S.push(mk([[w / 2, -h * .3], [w / 2, -h * .8]], cw * 1.5, '#2e2228', { prof: 'even', nb: 0, a: .85 }));
  for (let i = 0; i < n; i++) {
    const x = cw * .9 + i * (w - cw * 1.8) / (n - 1);
    S.push(mk([[x, -h * .27], [x, -h * .86]], cw, '#eadfc4', { prof: 'even', nb: 3, a: .88 }), mk([[x + cw * .3, -h * .27], [x + cw * .3, -h * .86]], cw * .32, '#b9a982', { prof: 'even', nb: 0, a: .5 }));
    S.push(mk([[x - cw * .72, -h * .885], [x + cw * .72, -h * .885]], h * .05, '#d9902f', { prof: 'even', nb: 2, a: .9 }), mk([[x - cw * .55, -h * .36], [x + cw * .55, -h * .36]], h * .022, '#2f5f8f', { prof: 'even', nb: 0, a: .85 }), mk([[x - cw * .55, -h * .75], [x + cw * .55, -h * .75]], h * .02, '#2f5f8f', { prof: 'even', nb: 0, a: .8 }));
  }
  S.push(mk([[-w * .02, -h * .96], [w * 1.02, -h * .96]], h * .1, '#d8c8a2', { prof: 'even', nb: 3, a: .88 }), mk([[0, -h * 1.02], [w, -h * 1.02]], h * .03, '#d9902f', { prof: 'even', nb: 0, a: .95 }), mk([[0, -h * .985], [w, -h * .985]], h * .022, '#2f5f8f', { prof: 'even', nb: 0, a: .9 }));
  return { S };
}
function palmObj(seed, sc = 1) { return withSeed(seed, () => { const S = []; S.push(mk(qcurve(0, 0, 18 * sc, -170 * sc, 14, 8), 9 * sc, '#6a4a3a', { prof: 'tip', nb: 2, a: .9 })); for (let i = 0; i < 7; i++) S.push(mk(polar(18 * sc, -170 * sc, -Math.PI / 2 + (i - 3) * .52, rnd(70, 100) * sc, rnd(10, 26), 8), 5 * sc, pick(['#6a8a52', '#557a48']), { prof: 'tip', nb: 0, a: .85 })); return { S }; }); }
function fireObj(seed) { return withSeed(seed, () => { const S = []; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .22; S.push(mk(polar((i - 4) * 5, 0, a, rnd(40, 78), rnd(-8, 8), 6), rnd(8, 15), pick(['#e0693a', '#f09a3a', '#f4c861']), { prof: 'tip', nb: 0, a: .85 })); } for (let i = 0; i < 4; i++) S.push(mk([[-40 + i * 26, 6], [-30 + i * 26, 10]], 12, '#5a4026', { prof: 'even', nb: 0, a: .9 })); return { S }; }); }

// ---- 0 hunger sends him south: a gaunt face in the white light of a dry land, pyramids rising on the far horizon
SCN[0] = {
  tcol: INK, halo: '#f6ecd6',
  build() {
    const sky = drySky(), pyr = pyrCV(W, 420, [[820, 360, 110, 150, '#cfa474'], [960, 380, 78, 104, '#d8b080'], [700, 392, 50, 66, '#d6ae80']], 302);
    const ground = skyCV(W, 560, [[0, '#d9bf86'], [1, '#a98c58']], 303, { blooms: 8, grain: 1400 });
    const face = withSeed(21, () => bigFace(1.42)), mant = withSeed(22, () => {
      const S = []; for (const [x0, x1, y0, y1, w, col] of [[-560, 30, 470, 600, 300, '#46557a'], [560, -30, 470, 600, 300, '#3c4a6e'], [0, 0, 520, 640, 190, '#d6bd8f']]) S.push(mk(qctrl(x0, y0, (x0 + x1) / 2, y0 + 30, x1, y1, 8), w, col, { prof: 'even', nb: 3, a: .78 }));
      S.push(mk(qcurve(-150, 330, 0, 470, 6, 6), 6, INK, { prof: 'tip', nb: 0, a: .45 }), mk(qcurve(150, 330, 0, 470, -6, 6), 6, INK, { prof: 'tip', nb: 0, a: .45 })); return S;
    });
    const cracks = mkObj(withSeed(304, () => { const S = []; for (let i = 0; i < 12; i++) { let x = rnd(40, 1040), y = rnd(1120, 1280); const pts = [[x, y]]; for (let k = 0; k < 6; k++) { x += rnd(-36, 36); y += rnd(6, 24); pts.push([x, y]); } S.push(mk(pts, rnd(2.4, 4), '#5a4430', { prof: 'tip', nb: 0, a: .6 })); } return S; }));
    const dust = withSeed(23, () => Array.from({ length: 60 }, () => ({ x: rnd(0, 1), y: rnd(150, 1200), s: rnd(1.6, 3.6), v: rnd(30, 90), a: rnd(.3, .7) })));
    return { sky, pyr, ground, face, mant, cracks, dust };
  },
  draw(c, lt, u, st) {
    const ps = ss((lt + .75) / .8); revealCV(c, st.sky, 0, 0, ps, 'down', 3);
    const z = 1 + .09 * eio(u), fx = 540, fy = 800; c.save(); cam(c, z, fx, fy, 0, -10 * eio(u));
    c.save(); glow(c, 250, 380, 380, '#fff6dc', .7 * ps); c.fillStyle = rgba('#fffdf2', .96); c.beginPath(); c.arc(250, 380, 76, 0, 7); c.fill(); c.strokeStyle = rgba(INK, .16); c.lineWidth = 2; c.stroke(); c.restore();
    revealCV(c, st.pyr, 0, 700, ss((lt - 1.3) / 1.8), 'right', 8, 30);
    revealCV(c, st.ground, 0, 1090, ss((lt - .1) / .9), 'up', 7); place(c, st.cracks, 0, 0, clamp((lt - .3) / 1.2));
    mistBand(c, 1040, 1130, .5 * ss((lt - 1) / 1.5), '#f3e0b0');
    c.save(); c.fillStyle = '#f6ecd6'; for (const d of st.dust) { c.globalAlpha = d.a * ps * .6; c.beginPath(); c.arc((d.x * W + lt * d.v) % W, d.y, d.s, 0, 7); c.fill(); } c.restore();
    const pf = .82 + .18 * ss(lt / 1.2); c.save(); c.translate(540, 770); c.rotate(-.03 + .03 * ss(lt / 2.2));
    place(c, { S: st.mant }, 0, 0, pf);
    revealCV(c, st.face.cv, -st.face.ox, -st.face.oy, pf, 'down', 9, 30); place(c, { S: st.face.Bd }, 0, 0, clamp(lt / 1.3)); place(c, { S: st.face.D }, 0, 0, clamp((lt - .3) / 1.3));
    const blink = lt > 3.1 && lt < 3.35 ? Math.abs(lt - 3.225) / .125 : 1, op = ss((lt - .25) / .6) * blink, lk = ss((lt - 1.6) / 1.0);
    drawEyes(c, st.face.sc, op, [-6 + 16 * lk, 4 - 6 * lk]);
    c.restore(); c.restore();
  },
};

// ---- 1 the border: two stone pylons, the pyramids behind, and a man who is afraid
SCN[1] = {
  tcol: INK, halo: '#f6e6cf',
  build() {
    const sky = skyCV(W, H, [[0, '#a9a0cc'], [.35, '#e2a6a0'], [.62, '#f4c08a'], [1, '#f6dca4']], 311, { blooms: 14, dark: .3 });
    const pyr = pyrCV(W, 520, [[300, 470, 150, 200, '#c7a07a'], [520, 480, 100, 130, '#cfa77e'], [700, 470, 60, 80, '#c9a27c']], 312);
    const ground = skyCV(W, 600, [[0, '#d7b07a'], [.5, '#c19a62'], [1, '#98744a']], 313, { blooms: 8, grain: 1500 });
    const gate = mkObj(withSeed(314, () => { const S = []; for (const [x, w] of [[600, 120], [860, 120]]) { S.push(mk([[x, -10], [x + 4, -330]], w, '#d9c196', { prof: 'even', nb: 4, a: .85 }), mk([[x + w * .3, -10], [x + w * .3 + 3, -330]], w * .34, '#a98a5c', { prof: 'even', nb: 0, a: .5 }), mk([[x - w * .55, -336], [x + w * .55, -336]], 18, '#2f5f8f', { prof: 'even', nb: 2, a: .85 }), mk([[x - w * .5, -352], [x + w * .5, -352]], 8, '#d9902f', { prof: 'even', nb: 0, a: .95 })); } return S; }));
    const grp = withSeed(315, () => ({ ab: bakeFig(figure('abrao', 1.45)), sa: bakeFig(figure('sarai', 1.36)), g1: bakeFig(figure('guard', .5)), g2: bakeFig(figure('guard', .5)) }));
    const palm = mkObj(palmObj(316, 1.1).S);
    return { sky, pyr, ground, gate, grp, palm };
  },
  draw(c, lt, u, st) {
    const z = 1 + .16 * eio(u); const P = (c.save(), cam(c, z, 480, 1000, -30 * eio(u), 20 * eio(u)));
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .9), 'down', 3); revealCV(c, st.pyr, 380, 520, ss((lt - .1) / 1.1), 'right', 5);
    revealCV(c, st.ground, 0, 960, ss((lt - .2) / 1.0), 'up', 7);
    place(c, st.gate, 0, 1000, clamp((lt - .4) / 1.2)); place(c, st.palm, 130, 1010, clamp((lt - .6) / 1.2));
    drawFig(c, st.grp.g1, 690, 1000, clamp((lt - 1.0) / 1), { bob: Math.sin(lt * 2) * .5 }); drawFig(c, st.grp.g2, 800, 1004, clamp((lt - 1.1) / 1), { bob: Math.sin(lt * 2 + 1) * .5 });
    const fear = ss((lt - 1.6) / .8);
    drawFig(c, st.grp.ab, 380, 1285, clamp((lt - .2) / 1.0), { bob: Math.sin(lt * 2) * .6, hr: -.1 * fear + .03 * Math.sin(lt * 4.5) * fear, hdy: 6 * fear });
    drawFig(c, st.grp.sa, 620, 1290, clamp((lt - .5) / 1.0), { bob: Math.sin(lt * 2 + 1) * .6, hr: -.03 });
    c.restore();
    const [gx, gy] = P(730, 640), a1 = ss((lt - 1.3) / .9), a2 = ss((lt - 3.1) / .9), [sx, sy] = P(620, 940);
    leader(c, 800, 410, gx, gy, a1, -20); hand(c, 'fronteira', 690, 380, a1, { size: 58, halo: '#f6dca4' });
    leader(c, 800, 1000, sx + 60, sy - 80, a2, 22); hand(c, 'bonita', 760, 980, a2, { size: 54, halo: '#f6dca4' });
  },
};

// ---- 2 the plan, whispered by a fire at dusk: two figures close together
SCN[2] = {
  tcol: '#f6edd6', halo: '#1a1840',
  build() {
    const sky = skyCV(W, H, [[0, '#1c2258'], [.4, '#3a3a86'], [.7, '#7a5a8a'], [1, '#b5707a']], 321, { blooms: 18, bd: '#0c1034', bl: '#9a90c8', dark: .5 });
    const hill = hillCV(W, H, ridge(0, W, 1040, 26, .005, 4), '#2a2448', .9, { seed: 5, edge: false });
    const ground = skyCV(W, 700, [[0, '#4a3a4a'], [1, '#2a2030']], 322, { blooms: 6, grain: 1200 });
    const stars = mkObj(starField(323, 90, 60, 130, 1020, 820));
    const fire = mkObj(fireObj(324).S);
    const grp = withSeed(325, () => ({ ab: bakeFig(figure('abrao', 1.5)), sa: bakeFig(figure('sarai', 1.4)) }));
    const tents = mkObj((() => { const S = []; for (const [x, y, w, h, col] of [[130, 1090, 160, 120, '#6a4a5a'], [920, 1100, 150, 110, '#5a4a62']]) { const o = tent(w, h, col, '#2a1a2a'); for (const m of o.S) m.pts.forEach(p => { p[0] += x; p[1] += y; }); S.push(...o.S); } return S; })());
    return { sky, hill, ground, stars, fire, grp, tents };
  },
  draw(c, lt, u, st) {
    c.save(); cam(c, 1 + .1 * eio(u), 540, 1100, 0, -20 * eio(u));
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .9), 'down', 3); place(c, st.stars, 0, 0, clamp((lt - .1) / 1.4)); revealCV(c, st.hill, 0, 0, ss((lt) / 1.0), 'right', 5); revealCV(c, st.ground, 0, 1040, ss((lt - .1) / 1.0), 'up', 7);
    place(c, st.tents, 0, 0, clamp((lt - .5) / 1.2));
    const fl = .9 + .1 * Math.sin(lt * 11) * Math.sin(lt * 7.3);
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 1190, 520 * fl, '#f09a3a', .42 * ss((lt - .4) / .9)); c.restore();
    place(c, st.fire, 540, 1255, clamp((lt - .3) / 1.0), { sx: fl, sy: fl });
    const k = { col: '#2a1c2e' };
    drawFig(c, st.grp.ab, 360, 1330, clamp((lt - .1) / 1.0), { bob: Math.sin(lt * 2) * .6, hr: .06 * Math.sin(lt * 3) + .03, hdy: 4 * Math.abs(Math.sin(lt * 3.2)) });
    drawFig(c, st.grp.sa, 730, 1336, clamp((lt - .3) / 1.0), { bob: Math.sin(lt * 2 + 1) * .6, hr: .1 * ss((lt - 1.5) / 1) - .06, hdy: 6 * ss((lt - 5.2) / 1) });
    c.save(); c.globalCompositeOperation = 'source-atop'; c.restore();
    c.restore();
    const a1 = ss((lt - 4.2) / 1.0); leader(c, 740, 700, 760, 1030, a1, 20, '#f6edd6', .8); hand(c, 'irmã', 700, 660, a1, { size: 64, col: '#f6edd6', halo: '#1a1840' });
  },
};

// ---- 3 Sarai is taken to the palace; Abrão stays behind (lateral track)
SCN[3] = {
  tcol: INK, halo: '#f4ecd8',
  build() {
    const WW = 2700;
    const sky = skyCV(1500, 1300, [[0, '#9fd0d8'], [.5, '#d6e8dc'], [1, '#f6ecd0']], 331, { blooms: 12, dark: .25 });
    const hills = hillCV(WW, 1300, ridge(0, WW, 880, 26, .003, 3), '#cdb48a', .55, { seed: 3, fade: .3 });
    const pyr = pyrCV(WW, 700, [[700, 600, 160, 220, '#cfa474'], [1000, 610, 100, 140, '#d8b080']], 332);
    const nile = withSeed(333, () => { const [cv, c] = mkcv(WW, 220); washPoly(c, [[0, 40], [WW, 36], [WW, 96], [0, 100]], '#6fa9bd', .7, 3, 4); for (let i = 0; i < 30; i++) { c.strokeStyle = rgba('#f4fbff', .5); c.lineWidth = 2; c.beginPath(); const x = rnd(0, WW), y = rnd(60, 170); c.moveTo(x, y); c.lineTo(x + rnd(40, 110), y + rnd(-3, 3)); c.stroke(); } return cv; });
    const ground = skyCV(WW, 520, [[0, '#d9bd88'], [.5, '#c4a068'], [1, '#98744a']], 334, { blooms: 10, grain: 2200 });
    const town = mkObj(withSeed(335, () => { const S = []; for (let i = 0; i < 9; i++) { const o = hut(rnd(110, 160), rnd(90, 130), pick(['#ecdcb8', '#e2cc9c', '#f0e4c8']), '#b09a70'); const x = 120 + i * 175, y = 1075 + rnd(-8, 8) - (i % 2) * 22; for (const m of o.S) m.pts.forEach(p => { p[0] += x; p[1] += y; }); S.push(...o.S); } return S; }));
    const pal = mkObj(palace(520, 420).S);
    const palms = [0, 1, 2, 3].map(i => mkObj(palmObj(340 + i, .9 + (i % 2) * .3).S));
    const fg = withSeed(336, () => ({ ab: bakeFig(figure('abrao', .98)), sa: bakeFig(figure('sarai', .92)), g1: bakeFig(figure('guard', .88)), g2: bakeFig(figure('guard', .86)), e1: bakeFig(figure('eg1', .8)), e2: bakeFig(figure('eg2', .78)), e3: bakeFig(figure('eg1', .82)) }));
    return { WW, sky, hills, pyr, nile, ground, town, pal, palms, fg };
  },
  draw(c, lt, u, st) {
    const camX = 760 * eio((lt - .8) / 6.4), f = st.fg;
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .9), 'down', 3);
    c.save(); c.translate(-camX * .25, 0); revealCV(c, st.hills, 0, 0, ss((lt) / 1.0), 'right', 5); revealCV(c, st.pyr, 0, 330, ss((lt - .1) / 1.2), 'right', 6); c.restore();
    c.save(); c.translate(-camX * .5, 0); revealCV(c, st.nile, 0, 950, ss((lt - .2) / 1.0), 'right', 8); c.restore();
    c.save(); c.translate(-camX, 1020); revealCV(c, st.ground, 0, 0, ss((lt - .2) / 1.0), 'up', 7); c.restore();
    c.save(); c.translate(-camX, 0); place(c, st.town, 0, 0, clamp((lt - .5) / 1.4)); place(c, st.pal, 1560, 1090, clamp((lt - .6) / 1.6));
    st.palms.forEach((p, i) => place(c, p, 480 + i * 560, 1090, clamp((lt - .8) / 1.2)));
    // Abrão stays where he is
    const sd = ss((lt - 2.2) / .8); drawFig(c, f.ab, 420, 1250, clamp((lt + .3) / .6), { bob: Math.sin(lt * 2) * .5, hr: .08 * sd * Math.sin(lt * 1.5), hdy: 8 * ss((lt - 4.5) / 1.5) });
    // Sarai walks right between two guards
    const wk = eio(clamp((lt - 1.4) / 5.6)), sx = 540 + 1080 * wk, moving = wk > 0 && wk < 1, g = gait(lt, 0, moving ? 1 : 0);
    drawFig(c, f.sa, sx, 1262, clamp((lt + .2) / .6), { bob: g.bob, rot: g.rot, hr: -.05 }); drawFig(c, f.g1, sx - 130, 1252, clamp((lt) / .6), { bob: gait(lt, 1, moving ? 1 : 0).bob }); drawFig(c, f.g2, sx + 120, 1270, clamp((lt) / .6), { bob: gait(lt, 2, moving ? 1 : 0).bob });
    drawFig(c, f.e1, 760, 1130, clamp((lt - 1) / 1), { bob: Math.sin(lt * 2) * .4 }); drawFig(c, f.e2, 1180, 1150, clamp((lt - 1.2) / 1), { bob: Math.sin(lt * 2 + 2) * .4 }); drawFig(c, f.e3, 1330, 1140, clamp((lt - 1.4) / 1), { bob: Math.sin(lt * 2 + 4) * .4 });
    c.restore();
  },
};

// ---- 4 gifts arrive, and the place beside him stays empty (Sarai, a ghost that fades)
SCN[4] = {
  tcol: INK, halo: '#f6ead0',
  build() {
    const sky = skyCV(W, H, [[0, '#cfe0d4'], [.5, '#f1e4c0'], [1, '#f4d6a0']], 341, { blooms: 12, dark: .25 });
    const hills = hillCV(W, H, ridge(0, W, 900, 24, .005, 4), '#d2b88c', .5, { seed: 4, fade: .3 });
    const ground = skyCV(W, 620, [[0, '#d6b87e'], [1, '#9a7a4c']], 342, { blooms: 8, grain: 1400 });
    const pal = mkObj(palace(460, 360).S);
    const grp = withSeed(343, () => ({ ab: bakeFig(figure('abrao', 1.45)), sa: bakeFig(figure('sarai', 1.38)), s1: bakeFig(figure('eg1', 1.0, { basket: true })) }));
    const beasts = withSeed(344, () => ({ ox: mkObj(beast('ox', 1.15).S), dk: mkObj(beast('donkey', 1.1).S), sh: [0, 1].map(() => mkObj(sheep(1.1).S)) }));
    return { sky, hills, ground, pal, grp, beasts };
  },
  draw(c, lt, u, st) {
    c.save(); cam(c, 1 + .08 * eio(u), 540, 1200, 0, 0);
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .8), 'down', 3); revealCV(c, st.hills, 0, 0, ss((lt) / .9), 'right', 5); place(c, st.pal, 20, 1000, clamp((lt - .1) / 1.0), { a: .9 }); revealCV(c, st.ground, 0, 1000, ss((lt - .1) / .8), 'up', 7);
    const b = st.beasts, e = eio(clamp((lt - .4) / 1.6));
    place(c, b.ox, 1160 - 420 * e, 1270, clamp((lt) / .6)); place(c, b.dk, 1320 - 420 * e, 1236, clamp((lt) / .6)); b.sh.forEach((s, i) => place(c, s, 1470 - 440 * e + i * 90, 1215 + i * 8, clamp((lt) / .6)));
    drawFig(c, st.grp.ab, 520, 1290, clamp((lt - .1) / .7), { bob: Math.sin(lt * 2) * .6, hdy: 8 * ss((lt - 1) / 1.2) });
    const ghost = (1 - ss((lt - .6) / 2.8)) * .42; if (ghost > .01) drawFig(c, st.grp.sa, 300, 1300, 1, { a: ghost, hr: .06 });
    c.restore();
  },
};

// ---- 5 the parade of animals: a lateral track, one man standing still, the place at his side empty
SCN[5] = {
  tcol: INK, halo: '#f4ecd6',
  build() {
    const sky = skyCV(W, H, [[0, '#a9d4d8'], [.5, '#e4eedc'], [1, '#f6ecd2']], 351, { blooms: 12, dark: .25 });
    const hills = hillCV(W, H, ridge(0, W, 860, 22, .005, 5), '#d8c298', .5, { seed: 4, fade: .3 });
    const ground = skyCV(W, 700, [[0, '#d9bd88'], [1, '#9a7a4c']], 352, { blooms: 8, grain: 1600 });
    const wall = mkObj(withSeed(353, () => { const S = []; S.push(mk(qcurve(-20, 1000, 1100, 996, 0, 20), 60, '#e0d0a8', { prof: 'even', nb: 4, a: .8 }), mk(qcurve(-20, 968, 1100, 964, 0, 20), 8, '#2f5f8f', { prof: 'even', nb: 0, a: .7 })); return S; }));
    const ab = bakeFig(withSeed(354, () => figure('abrao', 1.25)));
    const mkB = (k, s, n) => Array.from({ length: n }, () => mkObj(beast(k, s).S));
    const sheeps = Array.from({ length: 3 }, () => mkObj(sheep(1.0).S));
    const row = withSeed(355, () => [
      { o: sheeps[0], d: 0, y: 1190, k: 'sh' }, { o: sheeps[1], d: 90, y: 1200, k: 'sh' }, { o: sheeps[2], d: 180, y: 1186, k: 'sh' },
      ...mkB('ox', 1.1, 2).map((o, i) => ({ o, d: 340 + i * 190, y: 1230, k: 'ox' })),
      ...mkB('donkey', 1.05, 2).map((o, i) => ({ o, d: 780 + i * 170, y: 1200, k: 'dk' })),
      { f: bakeFig(figure('s1', .98, { basket: true })), d: 1130, y: 1232, k: 'f' }, { f: bakeFig(figure('s2', .95)), d: 1250, y: 1226, k: 'f' }, { f: bakeFig(figure('s3', .92)), d: 1360, y: 1240, k: 'f' },
      ...mkB('camel', 1.0, 2).map((o, i) => ({ o, d: 1560 + i * 230, y: 1260, k: 'cm' }))]);
    return { sky, hills, ground, wall, ab, row };
  },
  draw(c, lt, u, st) {
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .8), 'down', 3); revealCV(c, st.hills, 0, 0, ss((lt) / .9), 'right', 5); place(c, st.wall, 0, 0, clamp((lt - .1) / 1.0)); revealCV(c, st.ground, 0, 1000, ss((lt - .1) / .9), 'up', 7);
    for (const a of st.row) { const x = 280 * lt - .75 * a.d - 300, y = a.y, g = gait(lt, a.d * .05, .6); if (x < -320 || x > 1400) continue; if (a.f) drawFig(c, a.f, x, y, 1, { bob: g.bob, rot: g.rot }); else place(c, a.o, x, y - g.bob, 1); }
    drawFig(c, st.ab, 760, 1310, clamp((lt - .3) / .8), { bob: Math.sin(lt * 2) * .5, hr: -.06, hdy: 5 * ss((lt - 4) / 1.5) });
    c.save(); c.globalAlpha = .12 * ss((lt - 3) / 1.5); c.fillStyle = '#8a7a9a'; c.fillRect(0, 120, W, 1170); c.restore();
  },
};

// ---- 6 the promise at risk: a night sky, and the one great star flickers low
SCN[6] = {
  tcol: '#f6edd6', halo: '#0e1236',
  build() {
    const big = mkObj(withSeed(53, () => { const S = []; sparkle(S, 0, 0, 96, '#f4c861', .95); for (let i = 0; i < 12; i++) { const a = i / 12 * 7; S.push(mk([[Math.cos(a) * 40, Math.sin(a) * 40], [Math.cos(a) * 86, Math.sin(a) * 86]], 4, '#f0c868', { prof: 'tip', nb: 0, a: .7 })); } return S; }));
    return { sky: nightSky(), stars: mkObj(starField(5, 150, 60, 130, 1020, 1100)), hill: hillCV(W, H, ridge(0, W, 1210, 22, .006, 4), '#171532', .95, { seed: 5, edge: false }), ab: bakeFig(withSeed(201, () => figure('abrao', .8))), big, dark: skyCV(W, H, [[0, '#0a0c26'], [1, '#161432']], 361, { blooms: 6, dark: .7 }) };
  },
  draw(c, lt, u, st) {
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .6), 'down', 3);
    c.save(); c.translate(0, 0); place(c, st.stars, 0, 0, 1); c.restore();
    const dim = ss((lt - .6) / 2.4); c.save(); c.globalAlpha = .55 * dim; c.drawImage(st.dark, 0, 0); c.restore();
    const fl = .55 + .45 * (1 - dim) + .12 * Math.sin(lt * 14) * dim; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 480, 300 * fl, PGOLD, .38 * fl); c.restore();
    place(c, st.big, 540, 480, 1, { sx: .5 + .5 * fl, sy: .5 + .5 * fl, a: .25 + .75 * fl });
    c.drawImage(st.hill, 0, 0); drawFig(c, st.ab, 520, 1210, 1, { col: '#171532' });
  },
};

// ---- 7 God acts: dark cloud over the palace, a thin shaft of bare paper, nothing graphic
SCN[7] = {
  tcol: '#f6edd6', halo: '#1a1840',
  build() {
    const sky = skyCV(W, H, [[0, '#262a52'], [.4, '#4a4a78'], [.7, '#8a7a94'], [1, '#b99a8a']], 371, { blooms: 18, bd: '#10143a', bl: '#b8a8c8', dark: .5 });
    const ground = skyCV(W, 520, [[0, '#6a5a58'], [1, '#2e2428']], 372, { blooms: 8, grain: 1500 });
    const pal = mkObj(palace(780, 560).S);
    const clouds = withSeed(373, () => { const [cv, c] = mkcv(W, 800); for (let k = 0; k < 9; k++) { const cx = rnd(0, W), cy = rnd(80, 560), r = rnd(160, 300), pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; pts.push([cx + Math.cos(a) * r * rnd(.7, 1.15), cy + Math.sin(a) * r * rnd(.45, .7)]); } washPoly(c, pts, pick(['#2a2640', '#3a3250', '#1e1c34']), .55, 3, 8); } return cv; });
    const specks = withSeed(374, () => Array.from({ length: 90 }, () => ({ r: rnd(60, 420), a: rnd(0, 7), v: rnd(.3, 1.1), s: rnd(1.6, 3.4) })));
    const farao = bakeFig(withSeed(375, () => figure('farao', 1.0, { up: true })));
    const guards = [0, 1].map(i => bakeFig(withSeed(376 + i, () => figure('guard', .7))));
    return { sky, ground, pal, clouds, specks, farao, guards };
  },
  draw(c, lt, u, st) {
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .8), 'down', 3); revealCV(c, st.ground, 0, 1130, ss((lt - .1) / .9), 'up', 7);
    c.save(); cam(c, 1 + .1 * eio(u), 540, 1100, 0, 0);
    place(c, st.pal, 150, 1180, clamp((lt - .1) / 1.0), { col: '#3a3048' });
    const k = { col: '#241c34' }; drawFig(c, st.farao, 540, 1210, clamp((lt - .4) / .8), { ...k, hdy: 6 * ss((lt - 3) / 1.2), bob: Math.sin(lt * 8) * 1.2 * ss((lt - 2) / 1) }); drawFig(c, st.guards[0], 330, 1226, clamp((lt - .5) / .8), k); drawFig(c, st.guards[1], 760, 1230, clamp((lt - .5) / .8), k);
    // the shaft of light: bare paper cut out of the dark, falling on the palace
    const ba = ss((lt - 1.4) / 1.0); c.save(); c.globalCompositeOperation = 'destination-out'; for (const [kk, al] of [[1.3, .2], [1.0, .28], [.7, .34]]) { c.fillStyle = `rgba(0,0,0,${al * ba})`; c.beginPath(); c.moveTo(540 - 40 * kk, 120); c.lineTo(540 + 40 * kk, 120); c.lineTo(540 + 330 * kk, 1250); c.lineTo(540 - 330 * kk, 1250); c.closePath(); c.fill(); } c.restore();
    c.restore();
    // cloud mass rolls down over the top, dark specks swirl round the roof
    const cq = ss((lt - .3) / 2.4); c.save(); c.globalAlpha = cq; c.drawImage(st.clouds, 0, 100 - 420 * (1 - cq)); c.restore();
    c.save(); c.fillStyle = '#14122a'; for (const s of st.specks) { const a = s.a + lt * s.v, x = 540 + Math.cos(a) * s.r * 1.4, y = 900 + Math.sin(a * 1.3) * s.r * .55; c.globalAlpha = .7 * ss((lt - 2.2) / .8); c.beginPath(); c.arc(x, y, s.s, 0, 7); c.fill(); } c.restore();
  },
};
