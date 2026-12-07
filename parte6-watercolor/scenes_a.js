// scenes_a.js: scenes 0-6. Each scene: { tcol, halo, build() -> state, draw(c, lt, u, st) }. Built lazily under fixed seeds.
const SCN = [];
const cam = (c, z, fx, fy, tx = 0, ty = 0) => { c.translate(fx + tx, fy + ty); c.scale(z, z); c.translate(-fx, -fy); return (x, y) => [fx + tx + (x - fx) * z, fy + ty + (y - fy) * z]; };
const gait = (t, ph = 0, k = 1) => ({ bob: Math.abs(Math.sin(t * 5.2 + ph)) * 5 * k, rot: Math.sin(t * 5.2 + ph) * .026 });
const NIGHT_STOPS = [[0, '#141a48'], [.5, '#28326f'], [.85, '#4b4584'], [1, '#2a2548']];
const nightSky = () => skyCV(W, H, NIGHT_STOPS, 11, { blooms: 22, bd: '#0a0e30', bl: '#7878b8', dark: .6, bs: 1.5 });
function starField(seed, n, x0, y0, x1, y1, cols = ['#f6eccb', '#f0c868', '#fff6dc']) {
  return withSeed(seed, () => {
    const S = [], pts = [];
    for (let i = 0; i < n; i++) { const x = rnd(x0, x1), y = rnd(y0, y1), r = rnd(2, 5.5); pts.push([x, y]); S.push(mk([[x - r, y], [x + r, y + .5]], r * 1.3, pick(cols), { prof: 'even', nb: 0, a: rnd(.6, .95) })); }
    for (let i = 0; i < Math.round(n / 9); i++) sparkle(S, rnd(x0, x1), rnd(y0, y1), rnd(8, 16), pick(cols), .92);
    return S;
  });
}
function walkers(list, t, lt, base) { for (const w of list) { const g = gait(t, w.ph, w.k ?? 1); drawFig(base, w.f, w.x, w.y, 1, { bob: g.bob, rot: g.rot, hr: Math.sin(t * 1.3 + w.ph) * .02 }); } }

// ---- 0 the call, at night: a shaft of bare paper falls on the old man's face
SCN[0] = {
  tcol: '#f6edd6', halo: '#0e1236',
  build() {
    const sky = nightSky(), stars = mkObj(starField(5, 150, 60, 130, 1020, 1100));
    const face = withSeed(21, () => bigFace(1.42)), mant = withSeed(22, () => {
      const S = []; for (const [x0, x1, y0, y1, w, col] of [[-560, 30, 470, 600, 300, '#46557a'], [560, -30, 470, 600, 300, '#3c4a6e'], [0, 0, 520, 640, 190, '#d6bd8f']]) S.push(mk(qctrl(x0, y0, (x0 + x1) / 2, y0 + 30, x1, y1, 8), w, col, { prof: 'even', nb: 3, a: .78 }));
      S.push(mk(qcurve(-150, 330, 0, 470, 6, 6), 6, INK, { prof: 'tip', nb: 0, a: .45 }), mk(qcurve(150, 330, 0, 470, -6, 6), 6, INK, { prof: 'tip', nb: 0, a: .45 })); return S;
    });
    const dust = withSeed(23, () => Array.from({ length: 46 }, () => ({ x: rnd(-1, 1), y: rnd(0, 1), s: rnd(1.6, 4), v: rnd(.02, .06), a: rnd(.4, .9) })));
    return { sky, stars, face, mant, dust };
  },
  draw(c, lt, u, st) {
    const ps = ss((lt + .75) / .8); revealCV(c, st.sky, 0, 0, ps, 'down', 3);
    const z = 1 + .1 * eio(u), fx = 540, fy = 800; c.save(); cam(c, z, fx, fy, 0, -12 * eio(u));
    place(c, st.stars, 0, 0, clamp((lt + .6) / 1.8));
    // the beam: bare paper cut out of the night, warm tint at its edges
    const bx = 540, topW = 60, botW = 450, by0 = 100, by1 = 1500, ba = ss((lt + .7) / .9);
    for (const [k, al] of [[1.35, .22], [1.1, .3], [.85, .34], [.6, .34]]) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = `rgba(0,0,0,${al * ba})`; c.beginPath(); c.moveTo(bx - topW * k, by0); c.lineTo(bx + topW * k, by0); c.lineTo(bx + botW * k, by1); c.lineTo(bx - botW * k, by1); c.closePath(); c.fill(); c.restore(); }
    c.save(); c.globalAlpha = .45 * ba; const g2 = c.createLinearGradient(0, by0, 0, by1); g2.addColorStop(0, rgba(PGOLD, .22)); g2.addColorStop(1, rgba(GOLD, .3)); c.fillStyle = g2; c.beginPath(); c.moveTo(bx - topW * .7, by0); c.lineTo(bx + topW * .7, by0); c.lineTo(bx + botW * .75, by1); c.lineTo(bx - botW * .75, by1); c.closePath(); c.fill(); c.restore();
    c.save(); c.fillStyle = '#fff6dc'; for (const d of st.dust) { const yy = by0 + ((d.y + lt * d.v) % 1) * (by1 - by0), hw = topW + (botW - topW) * (yy - by0) / (by1 - by0); c.globalAlpha = d.a * ba * .75; c.beginPath(); c.arc(bx + d.x * hw * .9, yy, d.s, 0, 7); c.fill(); } c.restore();
    // bust and face; the face is already half painted at the very first frame
    const pf = .82 + .18 * ss(lt / 1.2); c.save(); c.translate(540, 770); c.rotate(-.045 + .045 * ss(lt / 2.2));
    c.save(); c.translate(0, 0); place(c, { S: st.mant }, 0, 0, pf); c.restore();
    revealCV(c, st.face.cv, -st.face.ox, -st.face.oy, pf, 'down', 9, 30); place(c, { S: st.face.Bd }, 0, 0, clamp((lt) / 1.3)); place(c, { S: st.face.D }, 0, 0, clamp((lt - .3) / 1.3));
    const blink = lt > 3.35 && lt < 3.6 ? Math.abs(lt - 3.475) / .125 : 1, op = ss((lt - .25) / .6) * blink;
    drawEyes(c, st.face.sc, op, [0, -7 * ss(lt / 1.2)]);
    c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 560, 330, PGOLD, .14 * ba); c.restore(); c.restore();
  },
};

// ---- 1 Harã at dusk: two people by the well, and no children of their own
SCN[1] = {
  tcol: INK, halo: '#f6ecd6',
  build() {
    const sky = skyCV(1360, 1300, [[0, '#8a78b0'], [.35, '#d79a9a'], [.62, '#f2c58c'], [1, '#f7dca4']], 31, { blooms: 18, dark: .35 });
    const far = hillCV(1360, 1300, ridge(0, 1360, 800, 36, .004, 2), '#a58aa6', .55, { seed: 4, fade: .5 });
    const mid = hillCV(1360, 1300, ridge(0, 1360, 960, 20, .006, 7), '#c9946a', .7, { seed: 5 });
    const ground = skyCV(1360, 420, [[0, '#d8a874'], [.4, '#c4925e'], [1, '#9a6c46']], 32, { blooms: 8, grain: 1200 });
    const town = withSeed(33, () => { const S = [], P = []; const xs = [(560), 640, 720, 800, 880, 960, 1040, 1110, 1190, 1250];
      xs.forEach((x, i) => { const w = rnd(90, 140), h = rnd(70, 120), o = hut(w, h, pick(['#e0c294', '#d4b084', '#e6cda0', '#c9a074']), pick(['#a98a5c', '#8e6e48'])); P.push([x, 930 + rnd(-12, 14) - (i % 2) * 30, o.S]); });
      for (const [x, y, s] of P) { for (const m of s) m.pts.forEach(p => { p[0] += x; p[1] += y; }); S.push(...s); } return S; });
    const wall = withSeed(34, () => { const S = []; S.push(mk(qcurve(470, 990, 1330, 986, 0, 20), 46, '#b98d62', { prof: 'even', nb: 4, a: .8 }), mk(qcurve(470, 966, 1330, 962, 0, 20), 6, '#6a4a34', { prof: 'even', nb: 2, a: .7 }));
      S.push(mk([[610, 990], [610, 940]], 70, '#4a3a30', { prof: 'even', nb: 0, a: .6 })); return S; });
    const well = withSeed(35, () => { const S = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI, x = 440 - Math.cos(a) * 66, y = 1018 - Math.sin(a) * 18; S.push(...stoneShape(rnd(17, 21), pick(['#a89a86', '#b8aa94', '#8f8272']))); S[S.length - 1].pts.forEach(p => { p[0] += x; p[1] += y; }); S[S.length - 2].pts.forEach(p => { p[0] += x; p[1] += y; }); S[S.length - 3].pts.forEach(p => { p[0] += x; p[1] += y; }); }
      S.push(mk([[380, 1010], [380, 880]], 7, '#5a4026', { prof: 'even', nb: 2, a: .9 }), mk([[500, 1010], [500, 880]], 7, '#5a4026', { prof: 'even', nb: 2, a: .9 }), mk([[372, 884], [508, 884]], 7, '#5a4026', { prof: 'even', nb: 0, a: .9 }), mk([[440, 886], [440, 930]], 2, INK, { prof: 'even', nb: 0, a: .7 })); return S; });
    const ab = bakeFig(withSeed(36, () => figure('abrao', 1.0))), sa = bakeFig(withSeed(37, () => figure('sarai', .92)));
    const kids = withSeed(38, () => [0, 1, 2].map(i => ({ f: bakeFig(figure('kid', .62 + i * .05)), x: 960 + i * 60, y: 1052 + i * 6 })));
    const palm = withSeed(39, () => { const S = []; S.push(mk(qcurve(0, 0, 18, -170, 14, 8), 9, '#6a4a3a', { prof: 'tip', nb: 2, a: .9 })); for (let i = 0; i < 7; i++) S.push(mk(polar(18, -170, -Math.PI / 2 + (i - 3) * .52, rnd(70, 100), rnd(10, 26), 8), 5, pick(['#6a8a52', '#557a48']), { prof: 'tip', nb: 0, a: .85 })); return S; });
    return { sky, far, mid, ground, town: mkObj(town), wall: mkObj(wall), well: mkObj(well), ab, sa, kids, palm: mkObj(palm) };
  },
  draw(c, lt, u, st) {
    const z = 1 + .2 * eio(u), P = (c.save(), cam(c, z, 470, 980, -60 * eio(u), 20 * eio(u)));
    revealCV(c, st.sky, -150, 0, ss((lt + .4) / 1.1), 'down', 4); revealCV(c, st.far, -150, 0, ss((lt - .1) / 1.1), 'right', 5); revealCV(c, st.mid, -150, 0, ss((lt - .3) / 1.1), 'right', 6);
    c.save(); c.translate(-150, 0); place(c, st.town, 0, 0, clamp((lt - .5) / 1.5)); place(c, st.wall, 0, 0, clamp((lt - .6) / 1.0)); c.restore();
    revealCV(c, st.ground, -150, 975, ss((lt - .5) / 1.0), 'up', 7); c.save(); c.translate(-150, 0); c.globalAlpha = 1;
    c.save(); c.beginPath(); c.rect(0, 1010, 1400, 400); c.clip(); c.globalAlpha = 1; c.restore();
    place(c, st.well, 0, 0, clamp((lt - 1.0) / 1.2)); place(c, st.palm, 170, 1010, clamp((lt - 1.2) / 1.2)); place(c, st.palm, 1180, 1010, clamp((lt - 1.4) / 1.2), { sx: .8, sy: .8 });
    c.restore();
    const hrS = lt > 1.3 && lt < 2.7 ? .1 * ss((lt - 1.3) / .5) * (1 - ss((lt - 2.2) / .5)) : 0, low = ss((lt - 2.6) / .8), breathe = Math.sin(lt * 2) * 1.2;
    c.save(); c.translate(-150, 0);
    drawFig(c, st.ab, 360 + 150, 1130, clamp((lt - 1.0) / 1.2), { bob: breathe * .4, hr: .03 * Math.sin(lt * .9) });
    drawFig(c, st.sa, 520 + 150, 1136, clamp((lt - 1.3) / 1.2), { bob: breathe * .4, hr: hrS + .12 * low, hdy: 8 * low });
    for (const k of st.kids) drawFig(c, k.f, k.x + 150, k.y, clamp((lt - 1.6) / 1.0), { bob: Math.abs(Math.sin(lt * 6 + k.x)) * 6, hr: Math.sin(lt * 4 + k.x) * .05 });
    c.restore(); c.restore();
    // specimen + note
    const pr = (x, y) => P(x - 150, y);
    { const [ax, ay] = pr(515, 880), [bx, by] = pr(680, 880); const a1 = ss((lt - 1.9) / .8), a2 = ss((lt - 2.5) / .8);
      leader(c, 250, 700, ax - 40, ay, a1, -18); hand(c, 'Abrão', 190, 668, a1, { size: 54, halo: '#f6dca4' });
      leader(c, 860, 640, bx + 20, by - 10, a2, 18); hand(c, 'Sarai', 800, 610, a2, { size: 54, halo: '#f6dca4' }); }
  },
};

// ---- 2 "leave your father's house": the road that rises into mist (tall sheet, tilt up)
SCN[2] = {
  tcol: INK, halo: '#f4eadb',
  build() {
    const WH = 2560;
    const sky = skyCV(W, 2100, [[0, '#f1e9de'], [.3, '#dcd0dc'], [.62, '#c0bcdc'], [.85, '#ecb6a6'], [1, '#f5d49e']], 41, { blooms: 14, dark: .3 });
    const h1 = hillCV(W, WH, ridge(0, W, 1990, 30, .004, 3), '#b2a6c6', .55, { seed: 3 }), h2 = hillCV(W, WH, ridge(0, W, 2110, 36, .005, 8), '#bd9a8a', .62, { seed: 4 }), h3 = hillCV(W, WH, ridge(0, W, 2240, 30, .006, 12), '#9c8f6a', .7, { seed: 5 });
    const far = [hillCV(W, WH, ridge(0, W, 1500, 26, .004, 21), '#cfc8e2', .4, { seed: 6 }), hillCV(W, WH, ridge(0, W, 1020, 22, .004, 25), '#ddd8ea', .32, { seed: 7 }), hillCV(W, WH, ridge(0, W, 560, 20, .004, 29), '#e8e2ee', .26, { seed: 8 })];
    const ground = skyCV(W, 420, [[0, '#a78a58'], [1, '#7c6240']], 42, { blooms: 6, grain: 1100 });
    const wp = [[430, 2330], [600, 2200], [720, 2050], [540, 1860], [440, 1650], [570, 1440], [650, 1210], [520, 960], [560, 700], [610, 430], [560, 150]];
    const path = withSeed(43, () => { const pts = []; for (let i = 0; i < wp.length - 1; i++) { const p0 = wp[Math.max(0, i - 1)], p1 = wp[i], p2 = wp[i + 1], p3 = wp[Math.min(wp.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const q = k / 8, q2 = q * q, q3 = q2 * q; pts.push([0, 1].map(d => .5 * (2 * p1[d] + (-p0[d] + p2[d]) * q + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * q2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * q3))); } } pts.push(wp[wp.length - 1]);
      const S = [mk(pts, 44, '#e6cd96', { prof: 'even', nb: 3, a: .5, rough: .2 })]; const dots = [];
      for (let i = 0; i < pts.length; i += 2) { const p = pts[i], f = 1 - i / pts.length; dots.push({ x: p[0] + rnd(-6, 6), y: p[1], r: 3 + 9 * f, a: .35 + .6 * f, t: i / pts.length }); }
      return { S, dots, pts }; });
    const house = mkObj(withSeed(44, () => { const S = []; for (const [x, y, w, h] of [[120, 2300, 230, 150], [300, 2290, 150, 110]]) { const o = hut(w, h, '#e0c294', '#a98a5c'); for (const m of o.S) m.pts.forEach(p => { p[0] += x; p[1] += y; }); S.push(...o.S); } return S; }));
    const ab = bakeFig(withSeed(45, () => figure('abrao', 1.3)));
    const tufts = withSeed(46, () => Array.from({ length: 10 }, () => ({ o: mkObj(tuft(rnd(.7, 1.1), ['#a39a5a', '#8c8a50']).S), x: rnd(40, 1040), y: rnd(2330, 2520) })));
    return { WH, sky, h1, h2, h3, far, ground, path, house, ab, tufts };
  },
  draw(c, lt, u, st) {
    const camY = 1210 * (1 - eio((lt - 2.5) / 4.6)); c.save(); c.translate(0, -camY);
    revealCV(c, st.sky, 0, 0, ss((lt + .5) / 1.0), 'down', 5);
    for (let i = 0; i < 3; i++) revealCV(c, st.far[i], 0, 0, ss((lt) / 1.2), 'right', 20 + i);
    revealCV(c, st.h1, 0, 0, ss((lt - .1) / 1.1), 'right', 6); revealCV(c, st.h2, 0, 0, ss((lt - .25) / 1.1), 'right', 7); revealCV(c, st.h3, 0, 0, ss((lt - .4) / 1.1), 'right', 8);
    c.fillStyle = '#a78a58'; revealCV(c, st.ground, 0, 2140, ss((lt - .5) / 1.0), 'up', 9);
    place(c, st.path, 0, 0, clamp((lt - 1.0) / 1.5) * 0 + 1); place(c, st.house, 0, 0, clamp((lt - .6) / 1.2));
    // path: the broad pale band and the dots that light up one by one as the eye climbs
    c.save(); drawList(c, st.path.S, ss((lt - .7) / 2.0 + clamp((lt - 2.5) / 4) * 3)); c.restore();
    for (const d of st.path.dots) { const ts = 2.7 + d.t * 4.1, q = ss((lt - ts) / .5); if (q <= 0) continue; c.fillStyle = rgba(GOLD, d.a * q); c.beginPath(); c.arc(d.x, d.y, d.r * (.6 + .4 * q), 0, 7); c.fill(); c.fillStyle = rgba(PGOLD, d.a * q * .6); c.beginPath(); c.arc(d.x, d.y, d.r * 1.9, 0, 7); c.globalAlpha = .25 * q; c.fill(); c.globalAlpha = 1; }
    for (const t of st.tufts) place(c, t.o, t.x, t.y, clamp((lt - 1.2) / 1.2));
    drawFig(c, st.ab, 360, 2400, clamp((lt - .8) / 1.4), { bob: Math.sin(lt * 2) * .8, hr: -.07 * ss((lt - 1.4) / .8) });
    for (const [y0, y1, a] of [[1250, 1500, .45], [800, 1060, .62], [300, 620, .8]]) mistBand(c, y0, y1, a * ss((lt - .4) / 1.2));
    c.restore();
  },
};

// ---- 3 the promise: a sky full of lights, one great star, light falling on many tents
SCN[3] = {
  tcol: '#f6edd6', halo: '#0e1236',
  build() {
    const WH = 2300, sky = skyCV(W, WH, [[0, '#0f1440'], [.35, '#232a6c'], [.62, '#44408a'], [.82, '#7a5a98'], [1, '#9a6a98']], 51, { blooms: 26, bd: '#080c2e', bl: '#8a86c4', dark: .55, bs: 1.4 });
    const hill = hillCV(W, WH, ridge(0, W, 2010, 26, .005, 4), '#1d1a3c', .9, { seed: 5, edge: false });
    const hill2 = hillCV(W, WH, ridge(0, W, 2120, 22, .006, 9), '#14122c', .95, { seed: 6, edge: false });
    const stars = withSeed(52, () => Array.from({ length: 260 }, () => ({ x: rnd(30, 1050), y: rnd(120, 1560), r: rnd(1.8, 5.5) * (rnd() < .06 ? 2.2 : 1), t: rnd(2.0, 4.4), c: pick(['#f6eccb', '#f0c868', '#fff3d0']), sp: rnd() < .07 })));
    const big = mkObj(withSeed(53, () => { const S = []; sparkle(S, 0, 0, 96, '#f4c861', .95); for (let i = 0; i < 12; i++) { const a = i / 12 * 7; S.push(mk([[Math.cos(a) * 40, Math.sin(a) * 40], [Math.cos(a) * 86, Math.sin(a) * 86]], 4, '#f0c868', { prof: 'tip', nb: 0, a: .7 })); } return S; }));
    const tents = withSeed(54, () => [[160, 2090, '#c9703a', .9], [290, 2110, '#4f7f9a', .8], [430, 2100, '#b84a4a', 1], [590, 2115, '#d9a43a', .85], [730, 2105, '#5f8a6a', .95], [860, 2110, '#8a5a9a', .8], [980, 2095, '#c9703a', .7]].map(([x, y, col, s]) => ({ o: mkObj(tent(120 * s, 92 * s, col, mixc(col, '#1a1a30', .5)).S), x, y })));
    const dust = withSeed(55, () => Array.from({ length: 150 }, () => ({ x: rnd(20, 1060), y0: rnd(-300, 1900), s: rnd(2, 5.5), v: rnd(160, 300), a: rnd(.5, 1) })));
    const ab = bakeFig(withSeed(56, () => figure('abrao', .72))), sa = bakeFig(withSeed(57, () => figure('sarai', .92)));
    return { WH, sky, hill, hill2, stars, big, tents, dust, ab, sa };
  },
  draw(c, lt, u, st) {
    const camY = 1010 * (1 - eio((lt - 1.5) / 3.0)) + 700 * eio((lt - 6.0) / 2.0) * (1 - 0); c.save(); c.translate(0, -camY);
    revealCV(c, st.sky, 0, 0, ss((lt + .5) / 1.0), 'down', 3); revealCV(c, st.hill, 0, 0, ss((lt - .1) / 1.0), 'right', 5); revealCV(c, st.hill2, 0, 0, ss((lt - .2) / 1.0), 'right', 6);
    for (const s of st.stars) { const q = ss((lt - s.t) / .5); if (q <= 0) continue; c.fillStyle = rgba(s.c, .9 * q); c.beginPath(); c.arc(s.x, s.y, s.r * (.4 + .6 * q), 0, 7); c.fill(); if (s.sp) { c.strokeStyle = rgba(s.c, .85 * q); c.lineWidth = 1.8; c.beginPath(); c.moveTo(s.x - s.r * 3, s.y); c.lineTo(s.x + s.r * 3, s.y); c.moveTo(s.x, s.y - s.r * 3.4); c.lineTo(s.x, s.y + s.r * 3.4); c.stroke(); } }
    // the one great star (a name)
    const bq = ss((lt - 4.3) / 1.0); if (bq > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 380, 340 * bq, PGOLD, .38 * bq); c.restore(); place(c, st.big, 540, 380, bq, { sx: .8 + .2 * bq, sy: .8 + .2 * bq }); }
    // tents of many colours, painted in as the light arrives
    for (let i = 0; i < st.tents.length; i++) place(c, st.tents[i].o, st.tents[i].x, st.tents[i].y, clamp((lt - 5.7 - i * .12) / 1.2));
    // falling gold dust (blessing)
    if (lt > 5.1) for (const d of st.dust) { const tt = lt - 5.1, y = d.y0 + tt * d.v, a = ss(tt / .8) * (1 - ss((y - 2000) / 160)); if (y < 0 || a <= 0) continue; c.fillStyle = rgba(PGOLD, .85 * a * d.a); c.beginPath(); c.arc(d.x + Math.sin(y * .01 + d.x) * 6, y, d.s, 0, 7); c.fill(); }
    const g1 = ss((lt) / 1), bk = { col: '#1a1634' };
    drawFig(c, st.ab, 478, 2064, g1, { ...bk, bob: Math.sin(lt * 1.6) * .6 }); drawFig(c, st.sa, 570, 2072, g1, { ...bk, hr: -.04 * ss((lt - 1) / 1) });
    c.restore();
  },
};

// ---- 4 "75 years": a portrait, the colour turns from cold to warm as he decides
SCN[4] = {
  tcol: INK, halo: '#f4e8d2',
  build() {
    const sky = skyCV(W, H, [[0, '#9fb0d4'], [.5, '#c9c0d6'], [1, '#ecc0a4']], 61, { blooms: 14, dark: .3 });
    const warm = skyCV(W, H, [[0, '#f0c98a'], [.5, '#f2b27a'], [1, '#e8946a']], 62, { blooms: 8, dark: .2 });
    const face = withSeed(63, () => bigFace(1.95)), mant = withSeed(64, () => { const S = []; for (const [x0, x1, w, col] of [[-420, 40, 240, '#46557a'], [420, 0, 240, '#3c4a6e'], [0, 0, 190, '#d6bd8f']]) S.push(mk(qctrl(x0, 640, (x0 + x1) / 2, 700, x1, 860, 8), w, col, { prof: 'even', nb: 3, a: .78 })); return S; });
    const staff = mkObj(withSeed(65, () => [mk(qcurve(0, 0, 4, -1000, 3, 14), 16, '#6b4a2e', { prof: 'even', nb: 3, a: .95 }), mk(qcurve(10, 0, 14, -1000, 2, 14), 3, INK, { prof: 'even', nb: 0, a: .5 })]));
    return { sky, warm, face, mant, staff };
  },
  draw(c, lt, u, st) {
    revealCV(c, st.sky, 0, 0, ss((lt + .3) / .8), 'down', 3);
    const wq = ss((lt - 1.8) / 1.6); if (wq > 0) { c.save(); c.globalAlpha = .85 * wq; c.drawImage(st.warm, 0, 0); c.restore(); }
    const z = 1 + .12 * eio(u), lift = ss((lt - 1.3) / .9); c.save(); cam(c, z, 540, 760, 0, 20 * lift - 30 * eio(u));
    c.translate(500, 860 - 24 * lift); c.rotate(.05 - .05 * lift - .015);
    place(c, { S: st.mant }, 0, 0, clamp((lt + .2) / .8)); revealCV(c, st.face.cv, -st.face.ox, -st.face.oy, ss((lt + .3) / 1.0), 'down', 9, 30); place(c, { S: st.face.Bd }, 0, 0, clamp((lt) / 1.0)); place(c, { S: st.face.D }, 0, 0, clamp((lt) / 1.0));
    // eyes: look aside, close (he lets go), open on the horizon (he decides)
    const op = lt < .7 ? 1 : lt < 1.2 ? 1 - ss((lt - .7) / .5) : lt < 2.4 ? 0 : ss((lt - 2.4) / .35);
    drawEyes(c, st.face.sc, op, lt < 2.4 ? [8, 6] : [0 + 6 * ss((lt - 2.4) / .5), -4 * ss((lt - 2.4) / .5)]); c.restore();
    const sq = ss((lt - 3.0) / .9); if (sq > 0) { c.save(); c.globalAlpha = sq; c.translate(930, 1400 - 180 * sq); c.rotate(.03); drawList(c, st.staff.S, 1); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 760, 360, 520, PGOLD, .24 * wq); c.restore();
  },
};

// ---- 5 departure: lateral dolly behind a small caravan, low gold sun ahead
SCN[5] = {
  tcol: INK, halo: '#f8e6bc',
  build() {
    const WW = 3000, sky = skyCV(1500, 1300, [[0, '#f1cfa8'], [.45, '#f3b88a'], [.75, '#f6d894'], [1, '#f2e2b6']], 71, { blooms: 14, dark: .25 });
    const far = hillCV(WW, 1300, ridge(0, WW, 780, 40, .003, 2), '#c9a6a0', .5, { seed: 3, fade: .4 }), mid = hillCV(WW, 1300, ridge(0, WW, 900, 30, .004, 6), '#b79470', .62, { seed: 4 });
    const ground = skyCV(WW, 500, [[0, '#caa66e'], [.5, '#b48a54'], [1, '#8f6a42']], 72, { blooms: 10, grain: 2200 });
    const wall = mkObj(withSeed(73, () => { const S = []; S.push(mk(qcurve(80, 930, 760, 922, 0, 12), 80, '#c29a68', { prof: 'even', nb: 4, a: .8 }), mk(qcurve(80, 888, 760, 882, 0, 12), 8, '#6a4a34', { prof: 'even', nb: 2, a: .7 }), mk([[330, 930], [330, 870]], 90, '#4a3a30', { prof: 'even', nb: 0, a: .7 }), mk(qcurve(300, 856, 360, 856, 0, 4), 10, '#7a5a3c', { prof: 'even', nb: 0, a: .8 }));
      for (let i = 0; i < 6; i++) { const o = hut(rnd(70, 110), rnd(60, 100), pick(['#e0c294', '#d4b084']), '#a98a5c'); const x = 100 + i * 120, y = 820 - (i % 2) * 20; for (const m of o.S) m.pts.forEach(p => { p[0] += x; p[1] += y; }); S.push(...o.S); } return S; }));
    const tufts = withSeed(74, () => Array.from({ length: 26 }, () => ({ o: mkObj(tuft(rnd(.8, 1.4), ['#a39a5a', '#8c8a50', '#b8a860']).S), x: rnd(150, WW), y: rnd(1060, 1290) })));
    const fg = withSeed(75, () => ({ ab: bakeFig(figure('abrao', .95)), sa: bakeFig(figure('sarai', .86)), lo: bakeFig(figure('lo', .82)), s1: bakeFig(figure('s1', .8, { basket: true })), s2: bakeFig(figure('s2', .77)), s3: bakeFig(figure('s3', .74)), sh: [0, 1, 2].map(() => mkObj(sheep(.75).S)) }));
    return { WW, sky, far, mid, ground, wall, tufts, fg };
  },
  draw(c, lt, u, st) {
    const camX = 150 + 940 * eio(lt / 7.19 * .96 + .02), f = st.fg;
    revealCV(c, st.sky, 0, 0, ss((lt + .4) / .9), 'down', 3);
    c.save(); c.globalAlpha = 1; glow(c, 880, 790, 460, PGOLD, .55 * ss(lt / 1.2)); c.fillStyle = rgba('#fff3d0', .9); c.beginPath(); c.arc(880, 790, 70, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(-camX * .3, 0); revealCV(c, st.far, 0, 0, ss((lt - .1) / 1.0), 'right', 5); c.restore();
    c.save(); c.translate(-camX * .55, 0); place(c, st.wall, 0, 0, clamp((lt - .3) / 1.4)); c.restore();
    c.save(); c.translate(-camX * .7, 0); revealCV(c, st.mid, 0, 0, ss((lt - .2) / 1.0), 'right', 6); c.restore();
    c.save(); c.translate(-camX, 790); revealCV(c, st.ground, 0, 0, ss((lt - .4) / 1.0), 'up', 7); c.restore();
    c.save(); c.translate(-camX, 0);
    const gx = 520 + 160 * lt * 0 + (camX - 150) * .98 + 700 * 0 + 560; // group follows the camera, a little slower
    const crew = [[f.ab, 0, 0], [f.sa, -150, 4], [f.lo, -286, 6], [f.s1, -408, 10], [f.s2, -510, 12], [f.s3, -606, 14]];
    for (const [fg, dx, y] of crew) { const g = gait(lt, dx * .05, 1.1), X = gx + dx, Y = 1190 + y * 1.4; c.save(); c.globalAlpha = .22; c.strokeStyle = '#3a2a4a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(X - 120, Y + 3); c.lineTo(X + 10, Y + 3); c.stroke(); c.restore(); drawFig(c, fg, X, Y, clamp((lt - .6 - (6 - crew.indexOf(crew.find(q => q[0] === fg))) * .12) / 1.2), { bob: g.bob, rot: g.rot, hr: Math.sin(lt * 1.2 + dx) * .02 }); }
    st.fg.sh.forEach((s, i) => { const X = gx - 640 - i * 90, Y = 1190 + i * 12, g = gait(lt, i * 2, .7); place(c, s, X, Y - g.bob, clamp((lt - 1.2) / 1.2)); });
    for (const t of st.tufts) place(c, t.o, t.x, t.y, clamp((lt - .8) / 1.0));
    c.restore();
  },
};

// ---- 6 the road: three days in three seconds
SCN[6] = {
  tcol: INK, halo: '#f3e8d0',
  build() {
    const mk3 = (stops, s) => skyCV(W, H, stops, s, { blooms: 12, dark: .3 });
    const skies = [mk3([[0, '#d79ab0'], [.5, '#f4b998'], [1, '#f7dca4']], 81), mk3([[0, '#a9cbe0'], [.55, '#d8e6e2'], [1, '#f1ecd2']], 82), mk3([[0, '#4f4a8a'], [.5, '#c4708a'], [1, '#f09a6a']], 83)];
    const far = hillCV(W, H, ridge(0, W, 830, 34, .005, 5), '#9c9ab4', .5, { seed: 3, fade: .3 }), mid = hillCV(W, H, ridge(0, W, 960, 26, .006, 9), '#a79a6a', .62, { seed: 4 }), near = hillCV(W, H, ridge(0, W, 1110, 18, .007, 14), '#8e7a4e', .75, { seed: 5 });
    const road = mkObj(withSeed(84, () => [mk(qctrl(-40, 1180, 520, 1070, 1120, 1020, 18), 40, '#d9c08a', { prof: 'even', nb: 3, a: .6 })]));
    const walk = withSeed(85, () => [bakeFig(figure('abrao', .42)), bakeFig(figure('sarai', .39)), bakeFig(figure('lo', .36)), bakeFig(figure('s1', .36, { basket: true })), bakeFig(figure('s2', .35))]);
    const sh = mkObj(sheep(.26).S);
    return { skies, far, mid, near, road, walk, sh };
  },
  draw(c, lt, u, st) {
    const q = lt / 3.71, sx = 120 + 840 * q, sy = 1010 - 640 * Math.sin(Math.PI * q);   // sun on an arc
    const w0 = 1 - ss(q / .45), w1 = ss(q / .45) * (1 - ss((q - .5) / .4)), w2 = ss((q - .5) / .4);
    c.drawImage(st.skies[0], 0, 0); const rv = ss((lt + .3) / .6); if (rv < 1) { c.save(); c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1; c.restore(); }
    c.save(); c.globalAlpha = w1; c.drawImage(st.skies[1], 0, 0); c.restore(); c.save(); c.globalAlpha = w2; c.drawImage(st.skies[2], 0, 0); c.restore();
    // dotted arc of the sun and the disc
    c.save(); c.fillStyle = rgba(INK, .3); for (let i = 0; i <= 28; i++) { const k = i / 28; if (k > q) break; c.beginPath(); c.arc(120 + 840 * k, 1010 - 640 * Math.sin(Math.PI * k), 3.2, 0, 7); c.fill(); } c.restore();
    const sunCol = mixc('#fff1c0', '#e0693a', Math.max(0, 1 - w1) * .9); glow(c, sx, sy, 220, mixc(PGOLD, '#e0693a', w2 || w0 * .4), .45); c.fillStyle = rgba(sunCol, .95); c.beginPath(); c.arc(sx, sy, 58, 0, 7); c.fill(); c.strokeStyle = rgba(INK, .12); c.lineWidth = 2; c.stroke();
    c.drawImage(st.far, 0, 0); c.drawImage(st.mid, 0, 0);
    // light tint on the ground follows the hour
    c.save(); c.globalAlpha = .22 * w0; c.fillStyle = '#e29a6a'; c.fillRect(0, 800, W, 600); c.globalAlpha = .3 * w2; c.fillStyle = '#4a3a7a'; c.fillRect(0, 800, W, 600); c.restore();
    c.drawImage(st.near, 0, 0); place(c, st.road, 0, 0, 1);
    const x0 = -60 + 1180 * eio(q * .9 + .04);
    st.walk.forEach((f, i) => { const X = x0 - i * 96, Y = 1040 + Math.sin((X) * .004) * 6 + 40 * (1 - Math.min(1, (X + 60) / 600)) * 0, g = gait(lt, i, .6); drawFig(c, f, X, Y - 4, 1, { bob: g.bob * .4, rot: g.rot * .6 }); });
    place(c, st.sh, x0 - 5 * 74 - 20, 1046, 1); place(c, st.sh, x0 - 6 * 74 - 40, 1050, 1);
    if (lt < .6) { c.save(); c.globalAlpha = 1 - ss(lt / .6); c.restore(); }
  },
};
