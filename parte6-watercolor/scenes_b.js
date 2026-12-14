// scenes_b.js: scenes 7-14
let VALLEY = null;   // shared by Siquém (7), the light (8) and the famine (12): the same valley, repainted
function valley() {
  if (VALLEY) return VALLEY;
  const mkV = dry => withSeed(dry ? 120 : 110, () => {
    const sky = skyCV(1400, 1300, dry ? [[0, '#e6dfcd'], [.6, '#f1e8d0'], [1, '#f3e7c8']] : [[0, '#bcd8dc'], [.5, '#dcead8'], [1, '#f4efcc']], dry ? 122 : 121, { blooms: 12, dark: .3 });
    const far = hillCV(1400, 1300, ridge(0, 1400, 720, 34, .004, 2), dry ? '#cdbf9e' : '#8fb0a6', .5, { seed: 3, fade: .35 });
    const mid = hillCV(1400, 1300, ridge(0, 1400, 860, 26, .005, 6), dry ? '#d2bd8a' : '#8fae72', .62, { seed: 4 });
    const grd = skyCV(1400, 520, dry ? [[0, '#d0b97e'], [1, '#a98c58']] : [[0, '#a9bf78'], [1, '#7f9a5a']], dry ? 124 : 123, { blooms: 8, grain: 1500 });
    const oak = mkObj(bigOak(1.15, { dry }).S);
    const tents = mkObj((() => { const S = []; for (const [x, y, w, h, col] of [[820, 960, 150, 108, '#8a5a3c'], [990, 975, 120, 90, '#7a4e36'], [1130, 962, 130, 96, '#9a6a44']]) { const o = tent(w, h, dry ? mixc(col, '#c9b98a', .35) : col, '#4a2e20'); for (const m of o.S) m.pts.forEach(p => { p[0] += x; p[1] += y; }); S.push(...o.S); } return S; })());
    const folk = [['s1', 880, 1000, .42], ['s2', 960, 1010, .4], ['s3', 1060, 1006, .42]].map(([k, x, y, s]) => ({ f: bakeFig(figure(k, s)), x, y }));
    const tufts = Array.from({ length: 14 }, () => ({ o: mkObj(tuft(rnd(.8, 1.3), dry ? ['#b8a468', '#a08c52', '#c9b478'] : ['#7c9a5a', '#6a8a4c', '#8fab68']).S), x: rnd(50, 1350), y: rnd(1000, 1260) }));
    const cracks = dry ? mkObj((() => { const S = []; for (let i = 0; i < 9; i++) { let x = rnd(80, 1300), y = rnd(1010, 1250); const pts = [[x, y]]; for (let k = 0; k < 6; k++) { x += rnd(-40, 40); y += rnd(8, 34) * (rnd() < .8 ? 1 : -.5); pts.push([x, y]); } S.push(mk(pts, rnd(2.4, 4), '#5a4430', { prof: 'tip', nb: 0, a: .7 })); } return S; })()) : null;
    return { sky, far, mid, grd, oak, tents, folk, tufts, cracks };
  });
  VALLEY = { fresh: mkV(false), dry: mkV(true) }; return VALLEY;
}
function drawValley(c, v, lt, o = {}) {   // v: one variant; coordinates inside a 1400-wide sheet
  const k = o.k ?? 1, a = o.a ?? 1; c.save(); c.globalAlpha = a;
  revealCV(c, v.sky, -150, 0, ss((lt * k + .4) / 1.0), 'down', 4); revealCV(c, v.far, -150, 0, ss((lt * k) / 1.0), 'right', 5); revealCV(c, v.mid, -150, 0, ss((lt * k - .2) / 1.0), 'right', 6);
  c.save(); c.translate(-150, 0); revealCV(c, v.grd, 0, 790, ss((lt * k - .3) / 1.0), 'up', 7); place(c, v.tents, 0, 0, clamp((lt * k - 1.2) / 1.4)); for (const f of v.folk) drawFig(c, f.f, f.x, f.y, clamp((lt * k - 1.6) / 1.2), { bob: Math.sin(lt * 2 + f.x) * .6 });
  place(c, v.oak, 560, 1000, clamp((lt * k - .6) / (o.oakT ?? 2.4))); for (const t of v.tufts) place(c, t.o, t.x, t.y, clamp((lt * k - 1.0) / 1.0)); if (v.cracks) place(c, v.cracks, 0, 0, clamp((lt * k - .3) / 1.2)); c.restore(); c.restore();
}

// ---- 7 Siquém: the oak of Moré, and people already there
SCN[7] = {
  tcol: INK, halo: '#eef0dc',
  build() { valley(); return { grp: withSeed(130, () => ({ ab: bakeFig(figure('abrao', .82)), sa: bakeFig(figure('sarai', .74)), lo: bakeFig(figure('lo', .68)) })) }; },
  draw(c, lt, u, st) {
    const v = VALLEY.fresh, z = 1 + .13 * eio(u), P = (c.save(), cam(c, z, 330, 900, -40 * eio(u), 0)); drawValley(c, v, lt);
    c.save(); c.translate(-150, 0); const arrive = eio(clamp((lt - .6) / 2.8)), x = -80 + 400 * arrive, g = gait(lt, 0, 1 - ss((lt - 3.2) / .4));
    const moving = lt < 3.4; const sy = 1130;
    drawFig(c, st.grp.ab, x + 150, sy, clamp((lt + .2) / .6), { bob: moving ? g.bob : Math.sin(lt * 2) * .6, rot: moving ? g.rot : 0, hr: lt > 3.6 ? -.1 * Math.sin((lt - 3.6) * 1.7) : 0, hdy: lt > 4.8 ? 4 * ss((lt - 4.8) / .6) : 0 });
    drawFig(c, st.grp.sa, x + 52, sy + 8, clamp((lt + .3) / .6), { bob: moving ? gait(lt, 1).bob : 0, rot: moving ? gait(lt, 1).rot : 0 });
    drawFig(c, st.grp.lo, x - 40, sy + 14, clamp((lt + .4) / .6), { bob: moving ? gait(lt, 2).bob : 0, rot: moving ? gait(lt, 2).rot : 0 });
    c.restore(); c.restore();
    const [ox, oy] = P(560 - 150 + 40, 700), [tx, ty] = P(900 - 150, 960); const a1 = ss((lt - 1.4) / .9), a2 = ss((lt - 3.4) / .9);
    leader(c, 700, 470, ox + 10, oy, a1, -24); hand(c, 'carvalho de Moré', 560, 440, a1, { size: 54, halo: '#eef0dc' });
    leader(c, 800, 770, tx, ty - 90, a2, 22); hand(c, 'cananeus', 760, 740, a2, { size: 54, halo: '#eef0dc' });
  },
};

// ---- 8 the second promise: light crosses the valley and the colour warms
SCN[8] = {
  tcol: INK, halo: '#f8e6b6',
  build() { valley(); return { rays: mkObj(withSeed(140, () => { const S = []; for (let i = 0; i < 16; i++) { const a = -Math.PI * (.05 + .9 * i / 15) + rnd(-.04, .04); S.push(mk([[0, 0], [Math.cos(a) * rnd(700, 1300), Math.sin(a) * -rnd(700, 1300) * -1]], rnd(8, 22), pick(['#f4d58a', '#f0c868', '#fff0c0']), { prof: 'tip', nb: 0, a: rnd(.3, .55) })); } return S; })), grp: withSeed(141, () => ({ ab: bakeFig(figure('abrao', 1.15)), sa: bakeFig(figure('sarai', 1.05)) })) }; },
  draw(c, lt, u, st) {
    c.save(); cam(c, 1.55 - .1 * eio(u), 620, 840, -90 * eio(u), 40); drawValley(c, VALLEY.fresh, lt + 3, { k: 3 }); c.restore();
    const R = 1500 * eio(clamp((lt - .1) / 2.9)), cx = 640, cy = 470;
    c.save(); c.globalAlpha = 1; const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 7.0; pts.push([cx + Math.cos(a) * R * (1 + .06 * Math.sin(a * 5)), cy + Math.sin(a) * R * (.8 + .05 * Math.cos(a * 4))]); }
    withSeed(142, () => washPoly(c, pts, GOLD, .34, 3, 10)); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, cx, cy, 560 * ss(lt / 2), '#fff3cc', .55 * ss(lt / 1.2)); c.restore();
    c.save(); c.translate(cx, cy); drawList(c, st.rays.S, clamp((lt - .2) / 1.6)); c.restore();
    const k = { col: '#3a2a1e' }, g = ss((lt) / .8);
    drawFig(c, st.grp.ab, 420, 1330, g, { ...k, hr: -.06 * ss((lt - .6) / 1) }); drawFig(c, st.grp.sa, 600, 1340, g, { ...k, hr: -.05 * ss((lt - 1) / 1) });
  },
};

// ---- 9 an altar instead of a tower: hands stacking stones
SCN[9] = {
  tcol: INK, halo: '#ecd9b0',
  build() {
    const bg = skyCV(W, H, [[0, '#e0c79a'], [.5, '#cfae7e'], [1, '#a68458']], 150, { blooms: 14, dark: .35, grain: 1800 });
    const babel = mkObj(withSeed(151, () => { const S = []; [[330, 120, 12], [270, 80, 14], [210, 52, 14], [150, 34, 14], [90, 20, 12]].forEach(([w, y, h], i) => S.push(mk([[-w / 2, -y - 20], [w / 2, -y - 20]], h + 8, mixc('#8a93a8', '#4a5068', i * .12), { prof: 'even', nb: 3, a: .6 }))); return S; }));
    const spec = [[470, 1086, 78, '#9a8a78'], [622, 1092, 70, '#a89684'], [545, 1012, 60, '#8d7d6c'], [488, 950, 48, '#b3a28c'], [596, 948, 46, '#7f7062']];
    const stones = withSeed(152, () => spec.map(([x, y, r, col]) => ({ x, y, r, o: mkObj(stoneShape(r, col)) })));
    const hand = mkObj(withSeed(153, () => { const S = []; S.push(mk([[220, -250], [40, -30]], 74, '#e6d6b0', { prof: 'even', nb: 3, a: .88 }), mk([[40, -30], [8, -6]], 42, SKIN, { prof: 'even', nb: 0, a: .95 })); S.push(mk(qcurve(-26, 20, 30, 24, 4, 5), 54, SKIN, { prof: 'even', nb: 0, a: .96 })); for (let i = 0; i < 4; i++) S.push(mk(qcurve(-30 + i * 20, 24, -34 + i * 22, 80, 8, 5), 17, SKIN2, { prof: 'tip', nb: 0, a: .95 })); S.push(mk(qcurve(30, 10, 6, 54, -10, 5), 18, SKIN, { prof: 'tip', nb: 0, a: .95 })); return S; }));
    return { bg, babel, stones, hand, T: [.5, 1.35, 2.2, 2.9, 3.4] };
  },
  draw(c, lt, u, st) {
    revealCV(c, st.bg, 0, 0, ss((lt + .4) / .8), 'down', 3);
    c.save(); cam(c, 1.3 + .1 * eio(u), 545, 1000, 0, -20 * eio(u)); c.rotate(.012 * (1 - u));
    place(c, st.babel, 260, 520, 1, { a: .75 * (1 - ss((lt - 1.2) / 1.2)) }); mistBand(c, 330, 560, .8 * ss((lt - .6) / 1.6), '#e0c79a', 40, 520);
    c.save(); c.globalAlpha = .3; c.strokeStyle = '#6a4a30'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(250, 1150); c.quadraticCurveTo(540, 1180, 880, 1146); c.stroke(); c.restore();
    for (let i = 0; i < st.stones.length; i++) {
      const s = st.stones[i], t0 = st.T[i], d = .65, q = (lt - t0) / d, sx = 900, sy = 360, tx = s.x, ty = s.y;
      if (q >= 1) { const sq = Math.max(0, 1 - (lt - t0 - d) * 5) * .08; place(c, s.o, tx, ty, 1, { sx: 1 + sq, sy: 1 - sq }); }
      let hx, hy, hs = 0;   // hand path: enter, wind up (anticipation), place, withdraw
      if (q > -.5 && q < 1.5) {
        if (q < 0) { const w = ss((q + .5) / .5); hx = sx - 40 * w * 0 + (sx - 60) * (1 - w) * .15 + 820 * (1 - w) * 0 + sx; hx = sx + 120 * (1 - w); hy = sy - 60 + 20 * w; hs = ss(q + .5 > 0 ? (q + .5) * 2 : 0) }
        else if (q < 1) { const e = eio(q), back = Math.sin(Math.PI * Math.min(1, q * 4)) * -.05; hx = sx + (tx + 20 - sx) * (e + back); hy = sy + (ty - s.r * .6 - 70 - sy) * (e + back) - Math.sin(Math.PI * q) * 90; hs = 1; }
        else { const w = ss((q - 1) / .5); hx = tx + 20 + 240 * w; hy = ty - s.r * .6 - 70 - 200 * w; hs = 1 - w; }
        c.save(); c.globalAlpha = Math.max(0, hs); if (q < 1) place(c, s.o, hx - 20, hy + 84, 1, { sx: .9, sy: .9, rot: .1 });
        place(c, st.hand, hx, hy, 1, { rot: -.08, sx: 1.5, sy: 1.5 }); c.restore();
        if (q >= 1 && q < 1.4) { c.save(); c.fillStyle = rgba('#7a5a3c', .5 * (1 - (q - 1) / .4)); for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(tx + (k - 3) * 22, ty + s.r * .6 - (q - 1) * 40 * (1 + k % 3), 4 + k % 3, 0, 7); c.fill(); } c.restore(); }
      }
    }
    c.restore();
  },
};

// ---- 10 Bethel at sunset: arms raised at the stones; the camera pulls back
SCN[10] = {
  tcol: INK, halo: '#f6d8a8',
  build() {
    const sky = skyCV(W, H, [[0, '#6f5a9a'], [.32, '#cf6e8a'], [.58, '#f09c60'], [.8, '#f7d28a'], [1, '#f2d9a0']], 160, { blooms: 14, dark: .3 });
    const far = hillCV(W, H, ridge(0, W, 900, 28, .005, 3), '#8a6a9a', .55, { seed: 3 });
    const hill = hillCV(W, H, (() => { const p = []; for (let x = 0; x <= W; x += 14) p.push([x, 1010 - 230 * Math.exp(-Math.pow((x - 780) / 320, 2)) - 30 * (fbm(x * .006) - .5)]); return p; })(), '#7a4e3a', .85, { seed: 4, shade: 40, shadeCol: '#2a1a30' });
    const rays = mkObj(withSeed(161, () => { const S = []; for (let i = 0; i < 14; i++) { const a = -Math.PI * (.02 + .5 * i / 13); S.push(mk([[0, 0], [Math.cos(a) * 1500, Math.sin(a) * 1500]], rnd(14, 36), '#fff0c8', { prof: 'tip', nb: 0, a: rnd(.18, .34) })); } return S; }));
    const altar = mkObj(withSeed(162, () => { const S = []; [[-30, 0, 24, '#8d7d6c'], [26, 2, 22, '#a08e7a'], [-2, -26, 20, '#7f7062'], [0, -50, 14, '#b3a28c']].forEach(([x, y, r, col]) => { for (const m of stoneShape(r, col)) { m.pts.forEach(p => { p[0] += x; p[1] += y; }); S.push(m); } }); return S; }));
    const ab = bakeFig(withSeed(163, () => figure('abrao', 1.0, { up: true })));
    const camp = withSeed(164, () => ({ t: mkObj(tent(120, 86, '#8a5a3c', '#4a2e20').S), sh: [0, 1, 2, 3].map(() => mkObj(sheep(.5).S)) }));
    return { sky, far, hill, rays, altar, ab, camp };
  },
  draw(c, lt, u, st) {
    const z = 2.3 - 1.3 * eio(clamp(lt / 5.2)); c.save(); cam(c, z, 780, 780, 0, 0);
    revealCV(c, st.sky, 0, 0, ss((lt + .5) / .9), 'down', 3);
    c.save(); glow(c, 260, 900, 520, PGOLD, .6); c.fillStyle = rgba('#fff3d0', .95); c.beginPath(); c.arc(260, 900, 76, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(260, 900); drawList(c, st.rays.S, clamp((lt) / 1.6)); c.restore();
    revealCV(c, st.far, 0, 0, ss((lt - .1) / 1.0), 'right', 5); revealCV(c, st.hill, 0, 0, ss((lt - .2) / 1.0), 'right', 6);
    place(c, st.camp.t, 220, 1150, clamp((lt - .5) / 1.2)); st.camp.sh.forEach((s, i) => place(c, s, 340 + i * 70, 1186 + (i % 2) * 14, clamp((lt - .8) / 1.2)));
    place(c, st.altar, 820, 790, clamp((lt) / .8)); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 820, 730, 90 + 14 * Math.sin(lt * 2), PGOLD, .35 * ss((lt - .8) / 1.2)); c.restore();
    const rise = ss((lt - .6) / .9); drawFig(c, st.ab, 700, 802, clamp((lt + .3) / .8), { bob: Math.sin(lt * 1.8) * 1.2, hr: -.08 * rise });
    c.restore();
  },
};

// ---- 11 south: colour drains from the land (palette as data), caravan on a long lateral track
SCN[11] = {
  tcol: INK, halo: '#eeeadb',
  build() {
    const WW = 2600, gr = (c, x0, x1, a, b) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const [skyc, sc] = mkcv(1400, 1300); const gs = sc.createLinearGradient(0, 0, 0, 1300); [[0, '#d5e3dd'], [.5, '#ebe9d2'], [1, '#f1e6c6']].forEach(([p, col]) => gs.addColorStop(p, col)); sc.fillStyle = gs; sc.fillRect(0, 0, 1400, 1300);
    const mkL = (base, amp, f, sd, a1, a2, al, seed) => withSeed(seed, () => { const [cv, c] = mkcv(WW, 1300), pts = ridge(0, WW, base, amp, f, sd); pts.push([WW + 40, 1340], [-40, 1340]); washPoly(c, pts, gr(c, 0, WW, a1, a2), al, 3, 4); return cv; });
    const far = mkL(780, 36, .004, 3, '#8fb0a0', '#cdbf9e', .55, 171), mid = mkL(900, 26, .005, 8, '#86a868', '#d0b87c', .7, 172);
    const grd = withSeed(173, () => { const [cv, c] = mkcv(WW, 500); c.fillStyle = gr(c, 0, WW, '#96b06a', '#cfb676'); c.globalAlpha = .88; c.fillRect(0, 0, WW, 500); c.globalAlpha = 1; for (let i = 0; i < 1800; i++) { c.fillStyle = rgba('#2a2230', rnd(.03, .09)); c.fillRect(rnd(0, WW), rnd(0, 500), rnd(1, 2.6), rnd(1, 2.6)); } return cv; });
    const tufts = withSeed(174, () => Array.from({ length: 40 }, () => { const x = rnd(100, WW), k = x / WW; return { o: mkObj(tuft(rnd(.8, 1.5), [mixc('#7c9a5a', '#c9b478', k), mixc('#6a8a4c', '#b8a468', k), mixc('#8fab68', '#d4c080', k)]).S), x, y: rnd(1040, 1280) }; }));
    const fg = withSeed(175, () => ({ ab: bakeFig(figure('abrao', .74)), sa: bakeFig(figure('sarai', .68)), lo: bakeFig(figure('lo', .64)), s1: bakeFig(figure('s1', .62, { basket: true })), s2: bakeFig(figure('s2', .6)), sh: [0, 1, 2].map(() => mkObj(sheep(.6).S)) }));
    return { WW, skyc, far, mid, grd, tufts, fg };
  },
  draw(c, lt, u, st) {
    const camX = 120 + 1000 * eio(u), f = st.fg;
    revealCV(c, st.skyc, 0, 0, ss((lt + .4) / .8), 'down', 3);
    c.save(); glow(c, 760, 360, 360, '#fff6dc', .5); c.fillStyle = rgba('#fffaf0', .96); c.beginPath(); c.arc(760, 360, 54, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(-camX * .3, 0); revealCV(c, st.far, 0, 0, ss((lt) / .9), 'right', 5); c.restore();
    c.save(); c.translate(-camX * .6, 0); revealCV(c, st.mid, 0, 0, ss((lt - .1) / .9), 'right', 6); c.restore();
    c.save(); c.translate(-camX, 800); revealCV(c, st.grd, 0, 0, ss((lt - .2) / .9), 'up', 7); c.restore();
    c.save(); c.translate(-camX, 0); for (const t of st.tufts) place(c, t.o, t.x, t.y, clamp((lt - .5) / .8));
    const gx = camX + 700, crew = [[f.ab, 0], [f.sa, -120], [f.lo, -230], [f.s1, -330], [f.s2, -420]];
    crew.forEach(([fg, dx], i) => { const g = gait(lt, i * 1.3, .9); drawFig(c, fg, gx + dx, 1150 + i * 5, clamp((lt) / .6), { bob: g.bob, rot: g.rot }); });
    f.sh.forEach((s, i) => place(c, s, gx - 420 - i * 70, 1170 + i * 10, 1));
    c.restore();
  },
};

// ---- 12 famine: the same valley, repainted dry (pigment lifts in the first second)
SCN[12] = {
  tcol: INK, halo: '#f1ead6',
  build() { valley(); return { grp: withSeed(180, () => ({ ab: bakeFig(figure('abrao', .8)), sa: bakeFig(figure('sarai', .72)) })), leaves: mkObj(withSeed(181, () => { const S = []; for (let i = 0; i < 40; i++) S.push(mk(polar(rnd(160, 520), rnd(600, 800), 1.4 + rnd(-.5, .5), 22, 3, 4), 8, '#b59a55', { prof: 'leaf', nb: 0, a: .8 })); return S; })) }; },
  draw(c, lt, u, st) {
    const q = ss((lt - .25) / 1.0);
    if (q < 1) drawValley(c, VALLEY.fresh, lt + 2.5, { k: 4, oakT: .4 }); c.save(); c.globalAlpha = q; drawValley(c, VALLEY.dry, lt + 2.5, { k: 4, oakT: .4 }); c.restore();
    c.save(); cam(c, 1, 540, 900, 0, 0); c.save(); c.globalAlpha = 1 - q; c.restore();
    for (let i = 0; i < st.leaves.S.length; i++) { const L = st.leaves.S[i], ph = (lt * .5 + i * .17) % 1; if (q > .1 && q < 1.0 + 1) { c.save(); c.translate(0, ph * 380 * q); c.globalAlpha = (1 - ph) * .7 * (1 - ss((lt - 1.8) / .6)) * ss((lt - .3) / .3); drawS(c, L, 1); c.restore(); } }
    c.save(); c.translate(-150, 0); const sag = ss((lt - 1.0) / 1.2); drawFig(c, st.grp.ab, 400, 1130, 1, { hdy: 7 * sag, hr: .08 * sag, rot: .02 * sag }); drawFig(c, st.grp.sa, 490, 1138, 1, { hdy: 8 * sag, hr: .1 * sag }); c.restore();
    c.restore();
    // a white sun: just paper, one thin ring
    c.save(); c.strokeStyle = rgba(INK, .22); c.lineWidth = 2; c.beginPath(); c.arc(790, 470, 74, 0, 7); c.stroke(); c.fillStyle = rgba('#fffdf4', .92 * q); c.beginPath(); c.arc(790, 470, 72, 0, 7); c.fill(); c.restore();
    c.save(); c.globalAlpha = .18 * q; c.fillStyle = '#f3ead2'; c.fillRect(0, 120, W, 1170); c.restore();
  },
};

// ---- 13 crossroads at dusk
SCN[13] = {
  tcol: '#f6edd6', halo: '#1a1840',
  build() {
    const sky = skyCV(W, H, [[0, '#262a60'], [.34, '#5a4e92'], [.58, '#c9788c'], [.74, '#f0b080'], [1, '#e8b890']], 190, { blooms: 18, bd: '#10143a', bl: '#d8a0b0', dark: .45 });
    const far = hillCV(W, H, ridge(0, W, 850, 24, .005, 3), '#7a6a9a', .55, { seed: 3 }), mid = hillCV(W, H, ridge(0, W, 940, 18, .006, 8), '#5e5078', .65, { seed: 4 });
    const ground = skyCV(W, 560, [[0, '#6e5a60'], [1, '#3e3040']], 191, { blooms: 8, grain: 1600 });
    const paths = withSeed(192, () => { const [cv, c] = mkcv(W, H); for (const [pts, al] of [[[[380, 1340], [700, 1340], [585, 1012], [498, 1012]], .6], [[[498, 1012], [588, 1004], [330, 884], [196, 890], [262, 912]], .55], [[[498, 1012], [588, 1004], [790, 884], [900, 890], [840, 914]], .55]]) washPoly(c, pts, '#c9ae86', al, 3, 4); return cv; });
    const ab = bakeFig(withSeed(193, () => figure('abrao', 1.1))), sa = bakeFig(withSeed(194, () => figure('sarai', 1.02)));
    return { sky, far, mid, ground, paths, ab, sa };
  },
  draw(c, lt, u, st) {
    c.save(); cam(c, 1 + .22 * eio(u), 540, 1000, 0, 0);
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .9), 'down', 3); revealCV(c, st.far, 0, 0, ss((lt) / 1.0), 'right', 5); revealCV(c, st.mid, 0, 0, ss((lt - .1) / 1.0), 'right', 6);
    revealCV(c, st.ground, 0, 900, ss((lt - .2) / 1.0), 'up', 7); revealCV(c, st.paths, 0, 0, ss((lt - .3) / 1.4), 'up', 11);
    mistBand(c, 780, 960, .6 * ss(lt / 1.5), '#e8b890'); const k = { col: '#241c34' };
    drawFig(c, st.ab, 500, 1210, ss((lt - .5) / .8), { ...k, bob: Math.sin(lt * 1.6) * .8 }); drawFig(c, st.sa, 588, 1218, ss((lt - .7) / .8), { ...k, hr: .05 * Math.sin(lt * 1.2) });
    c.restore();
    const q = clamp((lt - 2.0) / 1.4); hand(c, '?', 540, 680, q, { size: 250, w: 600, align: 'center', col: '#f6edd6', halo: '#2a2860', a: .8 });
  },
};

// ---- 14 loop: one man under the stars; the sheet turns back into the first night
SCN[14] = {
  tcol: '#f6edd6', halo: '#0e1236',
  build() { return { sky: nightSky(), stars: mkObj(starField(5, 150, 60, 130, 1020, 1100)), hill: hillCV(W, H, ridge(0, W, 1210, 22, .006, 4), '#171532', .95, { seed: 5, edge: false }), ab: bakeFig(withSeed(201, () => figure('abrao', .8))) }; },
  draw(c, lt, u, st) {
    const t = eio(u); revealCV(c, st.sky, 0, 0, ss((lt + .3) / .7), 'down', 3);
    c.save(); c.translate(0, 250 * t); place(c, st.stars, 0, 0, clamp((lt + .3) / 1.4)); c.restore();
    c.save(); c.translate(0, 330 * t); c.drawImage(st.hill, 0, 0); drawFig(c, st.ab, 520, 1210, 1, { col: '#171532', hr: -.1 * ss(lt / 1.4) * 0 }); c.restore();
    const f = ss((lt - 2.9) / .8); if (f > 0) { c.save(); c.globalAlpha = f; SCN[0].draw(c, 0, 0, SCN[0].st || (SCN[0].st = SCN[0].build())); c.restore(); }
  },
};
