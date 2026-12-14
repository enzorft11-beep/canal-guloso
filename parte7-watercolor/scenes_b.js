// scenes_b.js (Parte 7): scenes 8-14
// ---- 8 the throne room: the pharaoh calls Abrão (a small man in a tall hall)
SCN[8] = {
  tcol: INK, halo: '#f6e8cc',
  build() {
    const wall = skyCV(W, H, [[0, '#e8d6a8'], [.5, '#ddc48e'], [1, '#bb9a62']], 381, { blooms: 14, dark: .35, grain: 1600 });
    const floor = skyCV(W, 520, [[0, '#b8996a'], [1, '#7a5e3c']], 382, { blooms: 6, grain: 1400 });
    const cols = mkObj(withSeed(383, () => { const S = []; for (const [x, w] of [[130, 120], [950, 120], [300, 90], [780, 90]]) S.push(mk([[x, 1010], [x, 280]], w, '#efe3c6', { prof: 'even', nb: 3, a: .85 }), mk([[x + w * .3, 1010], [x + w * .3, 280]], w * .3, '#b9a982', { prof: 'even', nb: 0, a: .5 }), mk([[x - w * .7, 268], [x + w * .7, 268]], 34, '#d9902f', { prof: 'even', nb: 2, a: .9 }), mk([[x - w * .5, 900], [x + w * .5, 900]], 14, '#2f5f8f', { prof: 'even', nb: 0, a: .85 })); return S; }));
    const dais = mkObj(withSeed(384, () => [mk([[330, 1010], [750, 1010]], 60, '#cdb88a', { prof: 'even', nb: 3, a: .85 }), mk([[400, 960], [680, 960]], 50, '#d9c898', { prof: 'even', nb: 3, a: .85 })]));
    const grp = withSeed(385, () => ({ fa: bakeFig(figure('farao', 1.35)), ab: bakeFig(figure('abrao', .95)), g1: bakeFig(figure('guard', 1.0)), g2: bakeFig(figure('guard', 1.0)) }));
    return { wall, floor, cols, dais, grp };
  },
  draw(c, lt, u, st) {
    c.save(); cam(c, 1 + .12 * eio(u), 540, 1000, 0, 0);
    revealCV(c, st.wall, 0, 0, ss((lt + .4) / .8), 'down', 3); revealCV(c, st.floor, 0, 1000, ss((lt) / .8), 'up', 7); place(c, st.cols, 0, 0, clamp((lt - .1) / 1.0)); place(c, st.dais, 0, 0, clamp((lt - .3) / .9));
    drawFig(c, st.grp.g1, 230, 1060, clamp((lt) / .7), { bob: Math.sin(lt * 2) * .4 }); drawFig(c, st.grp.g2, 850, 1066, clamp((lt) / .7), { bob: Math.sin(lt * 2 + 1) * .4 });
    drawFig(c, st.grp.fa, 540, 960, clamp((lt + .1) / .8), { bob: Math.sin(lt * 1.8) * .8, hr: .04 * ss((lt - 1.8) / 1) });
    const ent = eio(clamp((lt - .8) / 2.4)); drawFig(c, st.grp.ab, 540, 1420 - 140 * ent, clamp((lt - .6) / .8), { bob: gaitBob(lt) * (1 - ss((lt - 3.2) / .5)), hdy: 14 * ss((lt - 3) / 1) });
    c.restore();
  },
};
function gaitBob(t) { return Math.abs(Math.sin(t * 5.2)) * 4; }

// ---- 9 close on the pharaoh: arms up, the question is shouted without a word of it invented
SCN[9] = {
  tcol: '#f6edd6', halo: '#3a1a1a',
  build() {
    const bg = skyCV(W, H, [[0, '#8a3a2a'], [.5, '#b5603a'], [1, '#6a2e22']], 391, { blooms: 16, dark: .4, bd: '#2a0e0e', bl: '#f0a860', grain: 1500 });
    const cols = mkObj(withSeed(392, () => { const S = []; for (const x of [90, 990]) S.push(mk([[x, 1500], [x, 120]], 150, '#c9a070', { prof: 'even', nb: 3, a: .55 }), mk([[x - 80, 130], [x + 80, 130]], 40, '#d9902f', { prof: 'even', nb: 2, a: .7 })); return S; }));
    const fa = bakeFig(withSeed(393, () => figure('farao', 2.25, { up: true })));
    return { bg, cols, fa };
  },
  draw(c, lt, u, st) {
    revealCV(c, st.bg, 0, 0, ss((lt + .4) / .6), 'down', 3); place(c, st.cols, 0, 0, clamp((lt) / .8));
    c.save(); cam(c, 1 + .1 * eio(u), 540, 800, 0, 0);
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 700, 520, '#f0a860', .3); c.restore();
    const shake = Math.sin(lt * 17) * 1.6 * ss((lt - .4) / .5);
    drawFig(c, st.fa, 540 + shake, 1540, clamp((lt) / .6), { hr: .05 * Math.sin(lt * 9) * ss((lt - .8) / .6), hdy: 6 * ss((lt - .5) / .4) });
    c.restore();
    const q = clamp((lt - 1.4) / 1.0); hand(c, '?', 540, 520, q, { size: 240, w: 600, align: 'center', col: '#f6edd6', halo: '#3a1a1a', a: .75 });
  },
};

// ---- 10 Sarai is given back: she walks to Abrão while the pharaoh points to the road
SCN[10] = {
  tcol: INK, halo: '#f8e8c4',
  build() {
    const sky = skyCV(W, H, [[0, '#e8d4a0'], [.5, '#f4d8a0'], [1, '#f6e4b4']], 401, { blooms: 12, dark: .2 });
    const pal = mkObj(palace(560, 440).S);
    const ground = skyCV(W, 600, [[0, '#dcc08c'], [1, '#9c7a4e']], 402, { blooms: 8, grain: 1500 });
    const grp = withSeed(403, () => ({ ab: bakeFig(figure('abrao', 1.28)), sa: bakeFig(figure('sarai', 1.2)), fa: bakeFig(figure('farao', 1.0, { up: true })), g1: bakeFig(figure('guard', .96)) }));
    return { sky, pal, ground, grp };
  },
  draw(c, lt, u, st) {
    c.save(); cam(c, 1 + .1 * eio(u), 540, 1100, 0, 0);
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .8), 'down', 3); place(c, st.pal, 500, 1010, clamp((lt) / 1.0)); revealCV(c, st.ground, 0, 1000, ss((lt) / .9), 'up', 7);
    drawFig(c, st.grp.fa, 860, 1090, clamp((lt) / .7), { bob: Math.sin(lt * 1.8) * .6 }); drawFig(c, st.grp.g1, 980, 1112, clamp((lt) / .7), {});
    const wk = eio(clamp((lt - .5) / 3.2)), sx = 780 - 340 * wk, moving = wk > 0 && wk < 1, g = gait(lt, 0, moving ? 1 : 0);
    drawFig(c, st.grp.sa, sx, 1340, clamp((lt) / .6), { bob: g.bob, rot: g.rot, hr: .03 });
    const glad = ss((lt - 3.4) / 1.0); drawFig(c, st.grp.ab, 330, 1340, clamp((lt - .1) / .6), { bob: Math.sin(lt * 2) * .5, hr: -.08 * glad });
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 900, 600, PGOLD, .28 * ss((lt - 3.4) / 1.5)); c.restore();
  },
};

// ---- 11 out of Egypt: caravan on the road, the pyramids small behind (lateral track to the right)
SCN[11] = {
  tcol: INK, halo: '#f6e9cc',
  build() {
    const WW = 2600;
    const sky = skyCV(1500, 1300, [[0, '#f1cfa8'], [.45, '#f3b88a'], [.75, '#f6d894'], [1, '#f2e2b6']], 411, { blooms: 14, dark: .25 });
    const pyr = pyrCV(WW, 700, [[500, 640, 150, 210, '#c9a07a'], [820, 650, 96, 130, '#d2aa80']], 412);
    const mid = hillCV(WW, 1300, ridge(0, WW, 900, 30, .004, 6), '#c4a470', .62, { seed: 4 });
    const ground = skyCV(WW, 500, [[0, '#caa66e'], [.5, '#b48a54'], [1, '#8f6a42']], 413, { blooms: 10, grain: 2200 });
    const tufts = withSeed(414, () => Array.from({ length: 24 }, () => ({ o: mkObj(tuft(rnd(.8, 1.4), ['#a39a5a', '#8c8a50', '#b8a860']).S), x: rnd(150, WW), y: rnd(1060, 1290) })));
    const fg = withSeed(415, () => ({ ab: bakeFig(figure('abrao', .95)), sa: bakeFig(figure('sarai', .88)), lo: bakeFig(figure('lo', .84)), s1: bakeFig(figure('s1', .8, { basket: true })), cm: [0, 1].map(() => mkObj(beast('camel', .9).S)), sh: [0, 1, 2].map(() => mkObj(sheep(.75).S)), dk: mkObj(beast('donkey', .9).S) }));
    return { WW, sky, pyr, mid, ground, tufts, fg };
  },
  draw(c, lt, u, st) {
    const camX = 100 + 620 * eio(u), f = st.fg;
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .8), 'down', 3);
    c.save(); glow(c, 860, 780, 440, PGOLD, .5 * ss(lt / 1.2)); c.fillStyle = rgba('#fff3d0', .9); c.beginPath(); c.arc(860, 780, 66, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(-camX * .15, 0); revealCV(c, st.pyr, 0, 560, ss((lt) / .9), 'right', 5); c.restore();
    c.save(); c.translate(-camX * .55, 0); revealCV(c, st.mid, 0, 0, ss((lt - .1) / .9), 'right', 6); c.restore();
    c.save(); c.translate(-camX, 800); revealCV(c, st.ground, 0, 0, ss((lt - .2) / .9), 'up', 7); c.restore();
    c.save(); c.translate(-camX, 0); for (const t of st.tufts) place(c, t.o, t.x, t.y, clamp((lt - .4) / .8));
    const gx = camX + 640, crew = [[f.ab, 0], [f.sa, -150], [f.lo, -280], [f.s1, -390]];
    crew.forEach(([fg, dx], i) => { const g = gait(lt, i * 1.3, 1.1); drawFig(c, fg, gx + dx, 1180 + i * 6, clamp(lt / .5), { bob: g.bob, rot: g.rot }); });
    place(c, f.dk, gx - 520, 1200, 1); f.cm.forEach((m, i) => place(c, m, gx - 650 - i * 200, 1214 + i * 6, 1)); f.sh.forEach((s, i) => place(c, s, gx - 1060 - i * 70, 1190 + i * 8, 1));
    c.restore();
  },
};

// ---- 12 dawn: the mistake and the mercy. A shaft of bare paper falls on the couple; the great star is back
SCN[12] = {
  tcol: INK, halo: '#f8ecd0',
  build() {
    const sky = skyCV(W, H, [[0, '#6a6aa8'], [.4, '#c49ab4'], [.7, '#f4c28e'], [1, '#f6dca4']], 421, { blooms: 14, dark: .3 });
    const hill = hillCV(W, H, ridge(0, W, 1150, 24, .005, 4), '#5a4a62', .85, { seed: 5 });
    const big = mkObj(withSeed(53, () => { const S = []; sparkle(S, 0, 0, 96, '#f4c861', .95); for (let i = 0; i < 12; i++) { const a = i / 12 * 7; S.push(mk([[Math.cos(a) * 40, Math.sin(a) * 40], [Math.cos(a) * 86, Math.sin(a) * 86]], 4, '#f0c868', { prof: 'tip', nb: 0, a: .7 })); } return S; }));
    const grp = withSeed(422, () => ({ ab: bakeFig(figure('abrao', 1.0)), sa: bakeFig(figure('sarai', .94)) }));
    return { sky, hill, big, grp };
  },
  draw(c, lt, u, st) {
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .6), 'down', 3);
    const bq = ss((lt - .1) / 1.0); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 400, 380 * bq, PGOLD, .45 * bq); c.restore(); place(c, st.big, 540, 400, bq, { sx: .7 + .3 * bq, sy: .7 + .3 * bq });
    c.save(); c.translate(540, 400); c.globalAlpha = .26 * bq; c.fillStyle = '#fff3cc'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(320, 840); c.lineTo(-320, 840); c.closePath(); c.fill(); c.restore();
    revealCV(c, st.hill, 0, 0, ss((lt) / .7), 'right', 5);
    c.save(); cam(c, 1 + .06 * eio(u), 540, 1000, 0, 0);
    drawFig(c, st.grp.ab, 480, 1270, clamp((lt) / .6), { bob: Math.sin(lt * 2) * .5, hdy: 8 * (1 - ss((lt - 1.2) / 1)), hr: .06 * (1 - ss((lt - 1.2) / 1)) }); drawFig(c, st.grp.sa, 600, 1276, clamp((lt) / .6), { bob: Math.sin(lt * 2 + 1) * .5 });
    c.restore();
  },
};

// ---- 13 the next question: a crossroads, Abrão and Ló, a green plain to one side
SCN[13] = {
  tcol: '#f6edd6', halo: '#1a1840',
  build() {
    const sky = skyCV(W, H, [[0, '#262a60'], [.34, '#5a4e92'], [.58, '#c9788c'], [.74, '#f0b080'], [1, '#e8b890']], 190, { blooms: 18, bd: '#10143a', bl: '#d8a0b0', dark: .45 });
    const far = hillCV(W, H, ridge(0, W, 850, 24, .005, 3), '#7a6a9a', .55, { seed: 3 }), mid = hillCV(W, H, ridge(0, W, 940, 18, .006, 8), '#5e5078', .65, { seed: 4 });
    const plain = withSeed(431, () => { const [cv, c] = mkcv(W, 300); washPoly(c, [[560, 140], [1080, 120], [1080, 280], [600, 290]], '#7fae66', .58, 3, 5); return cv; });
    const ground = skyCV(W, 560, [[0, '#6e5a60'], [1, '#3e3040']], 191, { blooms: 8, grain: 1600 });
    const paths = withSeed(192, () => { const [cv, c] = mkcv(W, H); for (const [pts, al] of [[[[380, 1340], [700, 1340], [585, 1012], [498, 1012]], .6], [[[498, 1012], [588, 1004], [330, 884], [196, 890], [262, 912]], .55], [[[498, 1012], [588, 1004], [790, 884], [900, 890], [840, 914]], .55]]) washPoly(c, pts, '#c9ae86', al, 3, 4); return cv; });
    const ab = bakeFig(withSeed(193, () => figure('abrao', 1.1))), lo = bakeFig(withSeed(194, () => figure('lo', 1.0)));
    return { sky, far, mid, plain, ground, paths, ab, lo };
  },
  draw(c, lt, u, st) {
    c.save(); cam(c, 1 + .22 * eio(u), 540, 1000, 0, 0);
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .9), 'down', 3); revealCV(c, st.far, 0, 0, ss((lt) / 1.0), 'right', 5); revealCV(c, st.mid, 0, 0, ss((lt - .1) / 1.0), 'right', 6);
    revealCV(c, st.plain, 0, 760, ss((lt - .2) / 1.2), 'right', 9);
    revealCV(c, st.ground, 0, 900, ss((lt - .2) / 1.0), 'up', 7); revealCV(c, st.paths, 0, 0, ss((lt - .3) / 1.4), 'up', 11);
    mistBand(c, 780, 960, .6 * ss(lt / 1.5), '#e8b890'); const k = { col: '#241c34' };
    drawFig(c, st.ab, 500, 1210, ss((lt - .5) / .8), { ...k, bob: Math.sin(lt * 1.6) * .8 }); drawFig(c, st.lo, 596, 1222, ss((lt - .7) / .8), { ...k, hr: .05 * Math.sin(lt * 1.2) });
    c.restore();
    const q = clamp((lt - 1.8) / 1.4); hand(c, '?', 540, 680, q, { size: 250, w: 600, align: 'center', col: '#f6edd6', halo: '#2a2860', a: .8 });
  },
};

// ---- 14 loop: the couple walks on in the dry light; the sheet turns back into the first portrait
SCN[14] = {
  tcol: INK, halo: '#f6ecd6',
  build() {
    const ground = skyCV(W, 560, [[0, '#d9bf86'], [1, '#a98c58']], 303, { blooms: 8, grain: 1400 });
    return { sky: drySky(), ground, hill: hillCV(W, H, ridge(0, W, 1210, 20, .006, 4), '#b8996a', .8, { seed: 5 }), grp: withSeed(441, () => ({ ab: bakeFig(figure('abrao', .8)), sa: bakeFig(figure('sarai', .74)) })) };
  },
  draw(c, lt, u, st) {
    const t = eio(u); revealCV(c, st.sky, 0, 0, ss((lt + .3) / .7), 'down', 3);
    c.save(); glow(c, 250, 380, 380, '#fff6dc', .7); c.fillStyle = rgba('#fffdf2', .96); c.beginPath(); c.arc(250, 380, 76, 0, 7); c.fill(); c.strokeStyle = rgba(INK, .16); c.lineWidth = 2; c.stroke(); c.restore();
    c.save(); c.translate(0, 60 * t); c.drawImage(st.hill, 0, 0); drawFig(c, st.grp.ab, 520, 1280, 1, { hr: -.06 }); drawFig(c, st.grp.sa, 660, 1286, 1, {}); c.restore();
    const f = ss((lt - 2.9) / .8); if (f > 0) { c.save(); c.globalAlpha = f; SCN[0].draw(c, 0, 0, SCN[0].st || (SCN[0].st = SCN[0].build())); c.restore(); }
  },
};
