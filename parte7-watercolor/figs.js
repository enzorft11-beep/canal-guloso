// figs.js: painted people, animals and props. Local coords: feet at (0,0), y up is negative. All built under a seed.
// Fixed character sheet (design-de-personagem): silhouettes read apart, palette per person never changes.
//  Abrão: tall, stooped, long white beard, indigo mantle over sand tunic, staff.   (skin #a9744c)
//  Sarai: slim, tall terracotta veil, rose dress, ochre sash.
//  Ló:    shorter, young, teal tunic, cream head wrap, round bundle on the back.
const SKIN = '#a9744c', SKIN2 = '#8a5a38', WHITE = '#d3dae4', WGREY = '#7f8a99';
const PAL = {
  abrao: { robe: '#d6bd8f', robe2: '#a88a5a', mant: '#46557a' }, sarai: { robe: '#d9a58a', robe2: '#b57a62', veil: '#b4563f', sash: '#c79a3a' },
  lo: { robe: '#5f8a6a', robe2: '#3f6a52', wrap: '#e6d6b0' }, s1: { robe: '#9a6b4a', robe2: '#6f4a33' }, s2: { robe: '#7a8aa0', robe2: '#56647a' }, s3: { robe: '#b08a52', robe2: '#7f6236' },
};
function robe(S, w, h, c1, c2, sc, top = 250) {
  for (const k of [-.3, 0, .3]) S.push(mk(qctrl(k * w * .7 * sc, -top * sc, k * w * .9 * sc + rnd(-4, 4) * sc, -top * .5 * sc, k * w * 1.1 * sc, -4 * sc, 8), w * .46 * sc, k ? c1 : mixc(c1, c2, .3), { prof: 'even', nb: 0, a: .62, rough: .16 }));
  S.push(mk(qcurve(-w * .6 * sc, -3 * sc, w * .6 * sc, -3 * sc, 0, 8), 11 * sc, c2, { prof: 'even', nb: 3, a: .6 }));
  for (const k of [-.18, .22]) S.push(mk(qcurve(k * w * .7 * sc, -top * .8 * sc, k * w * 1.1 * sc, -12 * sc, rnd(-5, 5) * sc, 8), 1.7 * sc, INK, { prof: 'tip', nb: 0, a: .3 }));
}
function hands(S, sc, x, y) { S.push(mk([[x - 1, y], [x + 1, y + 6 * sc]], 12 * sc, SKIN, { prof: 'even', nb: 0, a: .95 })); }
function figure(kind, sc = 1, o = {}) {
  const B = [], H = [], K = o.up ? 1 : 0;
  if (kind === 'abrao') {
    const p = PAL.abrao; robe(B, 92, 250, p.robe, p.robe2, sc);
    const m = mk(qctrl(-36 * sc, -258 * sc, -10 * sc, -190 * sc, -18 * sc, -40 * sc, 10), 54 * sc, p.mant, { prof: 'even', nb: 3, a: .8 }); B.push(m, edgeOf(m, 1, 2 * sc, INK, .55));
    B.push(mk(qctrl(36 * sc, -256 * sc, 46 * sc, -170 * sc, 30 * sc, -60 * sc, 10), 30 * sc, mixc(p.mant, '#2b3560', .3), { prof: 'even', nb: 0, a: .72 }));
    B.push(mk([[-44 * sc, -150 * sc], [44 * sc, -146 * sc]], 7 * sc, '#8a4a30', { prof: 'even', nb: 0, a: .7 }));
    if (!K) { B.push(mk(qcurve(54 * sc, -296 * sc, 56 * sc, 0, 2, 10), 6 * sc, '#6b4a2e', { prof: 'even', nb: 2, a: .95 })); hands(B, sc, 54 * sc, -196 * sc); }
    else { for (const s of [-1, 1]) { B.push(mk(qctrl(s * 30 * sc, -246 * sc, s * 62 * sc, -280 * sc, s * 66 * sc, -330 * sc, 8), 20 * sc, p.robe, { prof: 'tip', nb: 0, a: .8 })); hands(H, sc, s * 66 * sc, -336 * sc); } }
    // head: skin, white hair and long beard (paper shows through the pale wash)
    H.push(mk([[0, -288 * sc], [1, -262 * sc]], 33 * sc, SKIN, { prof: 'even', nb: 0, a: .95 }));
    H.push(mk(qcurve(-13 * sc, -296 * sc, -19 * sc, -262 * sc, -3, 6), 14 * sc, WHITE, { prof: 'even', nb: 0, a: .9 }), mk(qcurve(13 * sc, -296 * sc, 19 * sc, -262 * sc, 3, 6), 12 * sc, WHITE, { prof: 'even', nb: 0, a: .85 }), mk([[-14 * sc, -302 * sc], [14 * sc, -302 * sc]], 12 * sc, WHITE, { prof: 'even', nb: 0, a: .9 }));
    H.push(mk(qcurve(-10 * sc, -270 * sc, 0, -208 * sc, rnd(-3, 3), 8), 26 * sc, WHITE, { prof: 'tip', nb: 0, a: .92 }), mk(qcurve(8 * sc, -270 * sc, 6 * sc, -214 * sc, 2, 8), 18 * sc, '#bfc8d4', { prof: 'tip', nb: 0, a: .8 }), mk(qcurve(-6 * sc, -268 * sc, -2 * sc, -222 * sc, 2, 8), 1.6 * sc, WGREY, { prof: 'tip', nb: 0, a: .55 }));
    return { B, H, neck: [0, -252 * sc], sc, h: 304 * sc };
  }
  if (kind === 'sarai') {
    const p = PAL.sarai; robe(B, 78, 250, p.robe, p.robe2, sc, 240);
    B.push(mk([[-40 * sc, -158 * sc], [40 * sc, -156 * sc]], 9 * sc, p.sash, { prof: 'even', nb: 2, a: .85 }));
    B.push(mk(qctrl(-20 * sc, -250 * sc, -42 * sc, -150 * sc, -30 * sc, -30 * sc, 10), 30 * sc, p.veil, { prof: 'even', nb: 3, a: .78 }), mk(qctrl(24 * sc, -250 * sc, 40 * sc, -170 * sc, 28 * sc, -70 * sc, 10), 22 * sc, mixc(p.veil, p.robe2, .3), { prof: 'even', nb: 0, a: .7 }));
    H.push(mk([[1, -278 * sc], [2, -258 * sc]], 24 * sc, SKIN, { prof: 'even', nb: 0, a: .95 }));
    H.push(mk(qctrl(-16 * sc, -258 * sc, -24 * sc, -300 * sc, 4 * sc, -304 * sc, 8), 22 * sc, p.veil, { prof: 'even', nb: 0, a: .88 }), mk(qctrl(18 * sc, -258 * sc, 26 * sc, -298 * sc, 2 * sc, -306 * sc, 8), 18 * sc, mixc(p.veil, INK, .15), { prof: 'even', nb: 0, a: .85 }), mk(qcurve(-14 * sc, -250 * sc, -20 * sc, -200 * sc, -4, 8), 20 * sc, p.veil, { prof: 'tip', nb: 0, a: .8 }));
    return { B, H, neck: [0, -246 * sc], sc, h: 304 * sc };
  }
  if (kind === 'lo') {
    const p = PAL.lo; robe(B, 70, 210, p.robe, p.robe2, sc, 212);
    clump(B, -38 * sc, -170 * sc, 22 * sc, 18, ['#8a6a44', '#a58450', '#6e5233'], { sx: 1, sy: 1.1, l0: 14 * sc, l1: 28 * sc, w0: 9 * sc, w1: 15 * sc, a0: .8 });
    B.push(mk(qcurve(-46 * sc, -190 * sc, -14 * sc, -150 * sc, 4, 6), 4 * sc, '#5a4026', { prof: 'even', nb: 0, a: .8 }));
    B.push(mk(qcurve(46 * sc, -250 * sc, 48 * sc, 0, -2, 8), 5 * sc, '#6b4a2e', { prof: 'even', nb: 0, a: .9 }));
    H.push(mk([[0, -250 * sc], [1, -230 * sc]], 29 * sc, SKIN, { prof: 'even', nb: 0, a: .95 }), mk([[-1, -264 * sc], [1, -262 * sc]], 38 * sc, p.wrap, { prof: 'even', nb: 2, a: .9 }), mk(qcurve(-18 * sc, -252 * sc, -22 * sc, -224 * sc, 3, 5), 10 * sc, p.wrap, { prof: 'even', nb: 0, a: .8 }));
    return { B, H, neck: [0, -214 * sc], sc, h: 272 * sc };
  }
  if (kind === 'farao') {   // the pharaoh: white linen, gold collar, striped blue-and-gold headcloth that frames a visible face
    robe(B, 84, 250, '#efe6d2', '#c9bda4', sc, 250);
    B.push(mk([[-46 * sc, -150 * sc], [46 * sc, -148 * sc]], 8 * sc, '#d9902f', { prof: 'even', nb: 2, a: .85 }));
    B.push(mk(qctrl(-46 * sc, -236 * sc, 0, -178 * sc, 46 * sc, -236 * sc, 10), 16 * sc, '#d9902f', { prof: 'even', nb: 2, a: .9 }), mk(qctrl(-34 * sc, -232 * sc, 0, -196 * sc, 34 * sc, -232 * sc, 10), 8 * sc, '#2f5f8f', { prof: 'even', nb: 0, a: .85 }));
    if (o.up) for (const s of [-1, 1]) { B.push(mk(qcurve(s * 40 * sc, -224 * sc, s * 92 * sc, -262 * sc, 0, 8), 22 * sc, '#efe6d2', { prof: 'even', nb: 0, a: .88 })); hands(H, sc, s * 100 * sc, -272 * sc); }
    else for (const s of [-1, 1]) B.push(mk(qcurve(s * 44 * sc, -226 * sc, s * 54 * sc, -150 * sc, 0, 8), 20 * sc, '#efe6d2', { prof: 'even', nb: 0, a: .85 }));
    // headcloth behind the face: two blue wings with gold stripes, a dome on top
    for (const s of [-1, 1]) H.push(mk(qctrl(s * 44 * sc, -226 * sc, s * 50 * sc, -300 * sc, 0, -322 * sc, 10), 30 * sc, '#2f5f8f', { prof: 'even', nb: 2, a: .92 }));
    for (const y of [-246, -262, -278, -294]) H.push(mk([[-40 * sc, y * sc], [40 * sc, y * sc]], 3.4 * sc, '#d9902f', { prof: 'even', nb: 0, a: .85 }));
    H.push(mk([[0, -280 * sc], [1, -252 * sc]], 40 * sc, SKIN, { prof: 'even', nb: 0, a: .96 }));
    H.push(mk([[-22 * sc, -296 * sc], [22 * sc, -296 * sc]], 8 * sc, '#d9902f', { prof: 'even', nb: 0, a: .95 }), mk([[0, -300 * sc], [0, -322 * sc]], 8 * sc, '#d9902f', { prof: 'even', nb: 0, a: .95 }));
    H.push(mk([[0, -248 * sc], [1, -234 * sc]], 8 * sc, '#2b2520', { prof: 'tip', nb: 0, a: .8 }));
    return { B, H, neck: [0, -246 * sc], sc, h: 330 * sc };
  }
  if (kind === 'eg1' || kind === 'eg2' || kind === 'guard') {   // Egyptians: white linen, black wig; guards carry a spear
    const g = kind === 'guard', hh = (g ? 236 : 226) * sc;
    robe(B, g ? 64 : 70, hh / sc, kind === 'eg2' ? '#e9dcc0' : '#f1ead8', '#c4b898', sc, hh / sc);
    B.push(mk(qcurve(-34 * sc, -hh + 28 * sc, 34 * sc, -hh + 28 * sc, 10, 8), 16 * sc, g ? '#2f5f8f' : '#d9902f', { prof: 'even', nb: 2, a: .8 }));
    if (g) B.push(mk(qcurve(60 * sc, -330 * sc, 62 * sc, 0, 1, 10), 5 * sc, '#6b4a2e', { prof: 'even', nb: 0, a: .95 }), mk(qcurve(60 * sc, -352 * sc, 61 * sc, -318 * sc, 0, 4), 12 * sc, '#8f98a8', { prof: 'tip', nb: 0, a: .95 }));
    H.push(mk([[-15 * sc, -hh - 6 * sc], [-16 * sc, -hh + 28 * sc]], 9 * sc, '#1c1a22', { prof: 'even', nb: 0, a: .92 }), mk([[15 * sc, -hh - 6 * sc], [16 * sc, -hh + 28 * sc]], 9 * sc, '#1c1a22', { prof: 'even', nb: 0, a: .92 }));
    H.push(mk([[0, -hh - 4 * sc], [1, -hh + 14 * sc]], 26 * sc, SKIN2, { prof: 'even', nb: 0, a: .96 }), mk([[-1, -hh - 22 * sc], [1, -hh - 14 * sc]], 38 * sc, '#1c1a22', { prof: 'even', nb: 0, a: .95 }));
    return { B, H, neck: [0, -hh + 20 * sc], sc, h: hh + 24 * sc };
  }
  // servants: s1 s2 s3 (bundles, baskets) and children (kid)
  const p = PAL[kind] || PAL.s1, kid = kind === 'kid', hh = (kid ? 150 : 232) * sc;
  robe(B, kid ? 52 : 68, hh / sc, p.robe, p.robe2, sc, hh / sc);
  if (!kid) clump(B, o.basket ? 0 : -34 * sc, o.basket ? -hh - 30 * sc : -hh * .62, 20 * sc, 12, ['#8a6a44', '#b18f58', '#6e5233'], { sx: 1.1, sy: .8, l0: 10 * sc, l1: 22 * sc, w0: 8 * sc, w1: 13 * sc });
  H.push(mk([[0, -hh - 8 * sc], [1, -hh + 12 * sc]], 24 * sc, SKIN2, { prof: 'even', nb: 0, a: .95 }), mk([[0, -hh - 18 * sc], [1, -hh - 14 * sc]], 28 * sc, mixc(p.robe2, INK, .3), { prof: 'even', nb: 0, a: .9 }));
  return { B, H, neck: [0, -hh + 20 * sc], sc, h: hh + 24 * sc };
}
function bakeFig(f) { f.sb = sprite(f.B); f.sh = sprite(f.H); return f; }
// draw a figure: p<1 paints it in; o: rot (about the feet), bob, hr (head rotation), flip, a
function drawFig(c, f, x, y, p = 1, o = {}) {
  if (p <= 0) return; c.save(); c.translate(x, y - (o.bob || 0)); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1); if (o.a !== undefined) c.globalAlpha = o.a;
  let SB = f.sb, SH = f.sh; if (o.col) { const k = 'c' + o.col; f[k] = f[k] || { b: sprite(f.B, o.col), h: sprite(f.H, o.col) }; SB = f[k].b; SH = f[k].h; }
  const full = p >= 1 && SB; if (full) c.drawImage(SB.cv, SB.x0, SB.y0); else drawList(c, f.B, Math.min(1, p / .7), o.col || null);
  c.translate(f.neck[0], f.neck[1] + (o.hdy || 0)); if (o.hr) c.rotate(o.hr); c.translate(-f.neck[0], -f.neck[1]);
  if (full) c.drawImage(SH.cv, SH.x0, SH.y0); else drawList(c, f.H, clamp((p - .5) / .5), o.col || null);
  c.restore();
}
// contact shadow (a thin wash under the feet)
function shadowAt(S, x, y, w, a = .3) { S.push(mk([[x - w, y], [x + w, y + 1]], w * .22, '#3a2a2a', { prof: 'even', nb: 2, a })); }

function sheep(sc = 1) {
  const S = []; clump(S, 0, -26 * sc, 24 * sc, 22, ['#efe6cf', '#e0d4b6', '#d4c6a4'], { sx: 1.35, sy: .78, l0: 10 * sc, l1: 18 * sc, w0: 9 * sc, w1: 15 * sc, a0: .8, a1: .98 });
  S.push(mk(qcurve(30 * sc, -34 * sc, 46 * sc, -24 * sc, 3, 5), 12 * sc, '#4a3b30', { prof: 'even', nb: 0, a: .9 }));
  for (const x of [-18, -8, 14, 24]) S.push(mk([[x * sc, -12 * sc], [x * sc, 0]], 3.2 * sc, '#3a2e26', { prof: 'even', nb: 0, a: .85 }));
  return { S };
}
// round oak of Moré: a big spreading tree, woody and leaves kept apart so it can go dry
function bigOak(sc = 1, o = {}) {
  const woody = [], leaves = [], tips = [], tw = 46 * sc, Hh = 330 * sc;
  const tp = qcurve(0, 0, -10 * sc, -Hh * .5, 14 * sc, 12);
  const tr = mk(tp, tw, '#8b7358', { prof: 'trunk', nb: 3, a: .95, rib: .9, rough: .1 }); woody.push(tr, edgeOf(tr, 1, 3.2 * sc, INK, .8), edgeOf(tr, -1, 2 * sc, '#5a4a38', .6));
  function limb(x, y, ang, len, w, d) {
    const pts = polar(x, y, ang, len, rnd(-.22, .22) * len, 8), s = mk(pts, w, pick(['#7d6850', '#8b7358']), { prof: 'tip', nb: w > 12 ? 2 : 0, a: .95, rib: .92 });
    woody.push(s, edgeOf(s, 1, Math.max(1.2, w * .14), INK, .7)); const e = pts[pts.length - 1];
    if (d <= 0) { tips.push(e); return; }
    const n = rnd() < .45 ? 3 : 2; for (let k = 0; k < n; k++) limb(e[0], e[1], ang + (k - (n - 1) / 2) * .75 + rnd(-.2, .2), len * rnd(.62, .78), w * .62, d - 1);
  }
  const top = tp[tp.length - 1];
  for (const a of [-2.55, -2.05, -1.57, -1.1, -.65]) limb(top[0], top[1], a + rnd(-.1, .1), Hh * rnd(.3, .4), tw * .5, 2);
  if (!o.dry) for (const [x, y] of tips) clump(leaves, x, y, rnd(46, 66) * sc, 30, o.cols || ['#6f8f5a', '#5a7f4e', '#86a368', '#4c6f45'], { dir: Math.PI / 2, spread: 1.5, l0: 12 * sc, l1: 26 * sc, w0: 6 * sc, w1: 11 * sc, sx: 1.2, sy: .8 });
  return { S: woody.concat(leaves), woody, leaves, top };
}
function tuft(sc = 1, cols = ['#7c9a5a', '#6a8a4c', '#8fab68'], n = 9) {
  const S = []; for (let i = 0; i < n; i++) { const s = rnd(-1, 1), a = -Math.PI / 2 + s * .9, l = rnd(26, 52) * sc; S.push(mk(polar(s * 5 * sc, 0, a, l, s * l * .22, 6), rnd(2, 3.4) * sc, pick(cols), { prof: 'tip', nb: 0, a: rnd(.7, .92) })); } return { S };
}
function hut(w = 130, h = 90, col = '#d9bc8c', col2 = '#a98a5c') {
  const S = []; S.push(mk([[0, -h * .5], [0, -4]], w * .92, col, { prof: 'even', nb: 3, a: .78, rough: .1 }));
  S.push(mk([[w * .46, -h * .5], [w * .46, -4]], w * .26, col2, { prof: 'even', nb: 0, a: .55 }));
  S.push(mk([[-w * .55, -h - 2], [w * .55, -h - 2]], 12, mixc(col2, INK, .2), { prof: 'even', nb: 3, a: .75 }));
  S.push(mk([[-w * .1, -h * .42], [-w * .1, -3]], w * .2, '#4a3a30', { prof: 'even', nb: 0, a: .7 }));
  if (w > 100) S.push(mk([[w * .24, -h * .62], [w * .24 + 2, -h * .56]], 16, '#4a3a30', { prof: 'even', nb: 0, a: .6 }));
  return { S };
}
function tent(w = 130, h = 100, col = '#8a5a3c', col2 = '#5e3c28') {
  const S = []; S.push(mk(qcurve(-w * .5, -4, 0, -h, 5, 8), w * .42, col, { prof: 'even', nb: 3, a: .75 }), mk(qcurve(w * .5, -4, 0, -h, -5, 8), w * .42, mixc(col, col2, .5), { prof: 'even', nb: 3, a: .75 }));
  S.push(mk([[-2, -h * .38], [-2, -3]], w * .2, '#2e2018', { prof: 'even', nb: 0, a: .8 }), mk([[0, -h - 14], [0, -h + 6]], 4, '#5a4026', { prof: 'even', nb: 0, a: .9 })); return { S };
}
function stoneShape(r, col) {
  const S = [], n = 7, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([Math.cos(a) * r * rnd(.8, 1.1), Math.sin(a) * r * rnd(.62, .84)]); } pts.push(pts[0]);
  S.push(mk(qctrl(-r, 0, 0, -r * .2, r, 0, 8), r * 1.35, col, { prof: 'even', nb: 3, a: .82, rough: .12 }), mk(qcurve(-r * .8, r * .38, r * .8, r * .4, 0, 6), r * .38, mixc(col, INK, .35), { prof: 'even', nb: 0, a: .55 }), mk(qcurve(-r * .7, -r * .32, r * .3, -r * .38, 0, 6), 2.4, mixc(col, '#fff', .45), { prof: 'even', nb: 0, a: .55 }));
  return S;
}

// farm animals and pack animals, facing right, feet at (0,0)
function beast(kind, sc = 1) {
  const S = [];
  const legs = (xs, len, w, col) => { for (const x of xs) S.push(mk([[x * sc, -len * sc], [x * sc + 1, 0]], w * sc, col, { prof: 'even', nb: 0, a: .85 })); };
  if (kind === 'ox') {
    legs([-44, -30, 30, 44], 44, 11, '#5a3e2c');
    S.push(mk(qcurve(-62 * sc, -78 * sc, 56 * sc, -82 * sc, -4, 8), 62 * sc, '#8a5a3c', { prof: 'even', nb: 4, a: .85 }), mk(qcurve(-40 * sc, -52 * sc, 44 * sc, -54 * sc, 3, 6), 18 * sc, '#5a3e2c', { prof: 'even', nb: 0, a: .5 }));
    S.push(mk(qcurve(56 * sc, -90 * sc, 90 * sc, -80 * sc, 3, 6), 34 * sc, '#7a4e32', { prof: 'even', nb: 2, a: .9 }), mk(qcurve(80 * sc, -104 * sc, 98 * sc, -128 * sc, -4, 5), 5 * sc, '#efe6d2', { prof: 'tip', nb: 0, a: .9 }), mk([[-64 * sc, -96 * sc], [-78 * sc, -50 * sc]], 5 * sc, '#4a3226', { prof: 'tip', nb: 0, a: .8 }));
  } else if (kind === 'donkey') {
    legs([-34, -22, 22, 34], 40, 8, '#6a6a74');
    S.push(mk(qcurve(-48 * sc, -62 * sc, 40 * sc, -64 * sc, -3, 8), 38 * sc, '#8a8a96', { prof: 'even', nb: 3, a: .85 }), mk(qcurve(38 * sc, -74 * sc, 66 * sc, -86 * sc, 2, 6), 22 * sc, '#8a8a96', { prof: 'even', nb: 0, a: .9 }), mk(qcurve(62 * sc, -90 * sc, 80 * sc, -78 * sc, 2, 5), 16 * sc, '#b9b4ac', { prof: 'even', nb: 0, a: .9 }));
    S.push(mk(qcurve(56 * sc, -96 * sc, 54 * sc, -128 * sc, 2, 5), 6 * sc, '#6a6a74', { prof: 'leaf', nb: 0, a: .9 }), mk(qcurve(64 * sc, -96 * sc, 68 * sc, -126 * sc, -2, 5), 6 * sc, '#6a6a74', { prof: 'leaf', nb: 0, a: .9 }));
  } else {   // camel
    legs([-46, -32, 34, 48], 84, 9, '#8a6a44');
    S.push(mk(qcurve(-60 * sc, -108 * sc, 52 * sc, -110 * sc, -4, 8), 50 * sc, '#c29a5e', { prof: 'even', nb: 3, a: .88 }), mk(qcurve(-14 * sc, -140 * sc, 6 * sc, -150 * sc, 0, 4), 34 * sc, '#b58a50', { prof: 'leaf', nb: 0, a: .88 }));
    S.push(mk(qctrl(48 * sc, -118 * sc, 78 * sc, -150 * sc, 70 * sc, -196 * sc, 8), 17 * sc, '#c29a5e', { prof: 'even', nb: 2, a: .9 }), mk(qcurve(66 * sc, -198 * sc, 96 * sc, -190 * sc, 2, 5), 18 * sc, '#b58a50', { prof: 'even', nb: 0, a: .92 }));
  }
  return { S };
}
