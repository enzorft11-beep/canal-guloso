'use strict';
// Stations of the painting: Harã (night), Siquém (oak and tents), Betel (two hills, the altar), Negueb (dry), the sun, the star, the border.

// ---------------------------------------------------------------- Harã
const HOUSES = [
  { x: 120, w: 250, h: 200, base: 5240, col: '#e4d6c0', roof: ROSE, dome: 0, win: [[60, 90], [150, 90]] },
  { x: 410, w: 130, h: 330, base: 5180, col: LILAC_L, roof: AZUR, dome: 1, win: [[65, 130]] },
  { x: 560, w: 330, h: 250, base: 5150, col: '#efe2c4', roof: VERM, dome: 0, win: [], home: true },
  { x: 930, w: 230, h: 170, base: 5230, col: '#e4d6c0', roof: LILAC, dome: 0, win: [[50, 70], [150, 70]] },
  { x: 1190, w: 110, h: 380, base: 5110, col: AZUR_L, roof: VERDI, dome: 1, win: [[55, 130]], gate: true },
];
function drawHara(g, v, st) {
  if (!vis(v, -100, 4600, 1600, 5460)) return; const nk = .4;
  // city wall behind, with crenellations
  const wall = P2(q => { q.moveTo(-120, 5110); q.lineTo(-120, 4800); for (let x = -120; x < 1560; x += 70) { q.lineTo(x, 4800); q.lineTo(x, 4776); q.lineTo(x + 38, 4776); q.lineTo(x + 38, 4800); } q.lineTo(1560, 5110); q.closePath(); });
  pg(g, wall, nt('#d1c1ab', nk), { rimC: nt('#a8946e', nk), rimW: 12 });
  g.save(); g.clip(wall); g.strokeStyle = nt('#a8946e', nk); g.lineWidth = 3; g.beginPath(); for (let y = 4840; y < 5110; y += 46) { g.moveTo(-120, y); g.lineTo(1560, y); } g.stroke(); g.restore();
  const doors = [];
  for (const H of HOUSES) {
    if (!vis(v, H.x - 40, H.base - H.h - 160, H.x + H.w + 40, H.base + 10)) continue;
    const top = H.base - H.h;
    const body = P2(q => { q.rect(H.x, top, H.w, H.h); });
    pg(g, body, nt(H.col, nk), { rimC: nt(dk(H.col, .25), nk), rimW: 12, lw: 2.8 });
    // roof band / parapet
    const par = P2(q => { q.rect(H.x - 12, top - 22, H.w + 24, 30); }); pg(g, par, nt(H.roof, nk), { rimW: 8, lw: 2.6 });
    wdots(g, () => pearlLine(g, [[H.x, top - 7], [H.x + H.w, top - 7]], 22, 2.4, .85));
    if (H.dome) { const dm = P2(q => { q.ellipse(H.x + H.w / 2, top - 22, H.w * .42, H.w * .5, 0, Math.PI, TAU); q.closePath(); }); pg(g, dm, nt(H.roof, nk), { rimW: 9, lw: 2.8 }); wl(g, [[H.x + H.w * .25, top - 50], [H.x + H.w * .33, top - 70]], 2.4, .8);
      const fin = P2(q => { q.arc(H.x + H.w / 2, top - 22 - H.w * .5 - 8, 8, 0, TAU); }); doors.push(fin); }
    // stone courses and white-lead dots
    g.save(); g.clip(body); g.strokeStyle = nt('#8a785a', nk); g.globalAlpha = .35; g.lineWidth = 2; g.beginPath(); for (let y = top + 38; y < H.base; y += 38) { g.moveTo(H.x, y); g.lineTo(H.x + H.w, y); } g.stroke(); g.restore();
    for (const [wx, wy] of H.win) { const w = P2(q => { q.moveTo(H.x + wx - 17, top + wy + 52); q.lineTo(H.x + wx - 17, top + wy); q.arc(H.x + wx, top + wy, 17, Math.PI, 0); q.lineTo(H.x + wx + 17, top + wy + 52); q.closePath(); }); doors.push(w); }
    if (H.home) { // the arched opening of Abrão's house: gold ground inside, a floor of vermilion
      const aw = 210, ah = 290, ax = H.x + H.w / 2, ay = H.base;
      const arch = P2(q => { q.moveTo(ax - aw / 2, ay); q.lineTo(ax - aw / 2, ay - ah + aw / 2); q.arc(ax, ay - ah + aw / 2, aw / 2, Math.PI, 0); q.lineTo(ax + aw / 2, ay); q.closePath(); });
      st.arch = { path: arch, x: ax, y: ay, w: aw, h: ah }; doors.push(arch);
    }
    if (H.gate) { const gw = 110, gh = 190, ax = H.x + H.w / 2 - 6, ay = H.base; const gt = P2(q => { q.moveTo(ax - gw / 2, ay); q.lineTo(ax - gw / 2, ay - gh + gw / 2); q.arc(ax, ay - gh + gw / 2, gw / 2, Math.PI, 0); q.lineTo(ax + gw / 2, ay); q.closePath(); }); doors.push(gt); }
  }
  // gold-ground openings, all at once: dark leaf at night with punched dots
  if (doors.length) { const all = new Path2D(); for (const d of doors) all.addPath(d);
    leaf(g, all, [-100, 4700, 1700, 560], { dim: st.haraDim ?? .85, lw: 2.6, rimW: 6, scale: .45 });
    g.fillStyle = 'rgba(70,36,4,.55)'; for (let x = 0; x < 1500; x += 22) for (let y = 4760; y < 5140; y += 22) { if (!g.isPointInPath(all, x, y)) continue; g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); } }
}
function drawHaraInterior(g, st) {   // floor, hearth-less room: a vermilion carpet inside the arch
  const A = st.arch; if (!A) return;
  g.save(); g.clip(A.path); const fl = P2(q => q.rect(A.x - A.w, A.y - 44, A.w * 2, 60)); pg(g, fl, nt(VERM, .3), { rimW: 6, lw: 2 });
  wdots(g, () => pearlLine(g, [[A.x - A.w / 2, A.y - 26], [A.x + A.w / 2, A.y - 26]], 18, 2, .8)); g.restore();
}

// ---------------------------------------------------------------- Siquém: the oak of Moré, tents of the Canaanites
const OAK = { x: 1040, y: 3700, r: 230 };
const OAKCROWN = [[-160, -300, 150], [-60, -400, 170], [70, -410, 160], [170, -320, 150], [200, -200, 120], [-190, -190, 130], [0, -270, 190], [-80, -140, 110], [90, -130, 110]];
function drawOak(g, v, st) {
  const o = OAK; if (!vis(v, o.x - 360, o.y - 640, o.x + 360, o.y + 20)) return;
  // trunk: wide at the roots, two limbs
  const tr = P2(q => { q.moveTo(o.x - 70, o.y); q.bezierCurveTo(o.x - 40, o.y - 40, o.x - 34, o.y - 120, o.x - 44, o.y - 190); q.lineTo(o.x - 100, o.y - 270); q.lineTo(o.x - 60, o.y - 270); q.lineTo(o.x - 8, o.y - 210); q.lineTo(o.x + 56, o.y - 290); q.lineTo(o.x + 96, o.y - 276); q.lineTo(o.x + 40, o.y - 190);
    q.bezierCurveTo(o.x + 34, o.y - 120, o.x + 44, o.y - 40, o.x + 74, o.y); q.closePath(); });
  pg(g, tr, WOOD, { rimC: WOOD_D, rimW: 12 }); wl(g, [[o.x - 20, o.y - 30], [o.x - 22, o.y - 120], [o.x - 30, o.y - 180]], 2.4, .5);
  const R = mulberry(4), cs = OAKCROWN.slice().sort((p, q) => p[1] - q[1]);
  for (const [dx, dy, r] of cs) { const p = P2(q => q.arc(o.x + dx, o.y + dy, r, 0, TAU)); pg(g, p, VERD, { rimC: VERD_D, rimW: 22, lw: 3.4 });
    g.save(); g.clip(p); g.fillStyle = VERD_L; for (let i = 0; i < 4; i++) { const a = R() * TAU, d = R() * r * .55; g.beginPath(); g.arc(o.x + dx + Math.cos(a) * d - r * .15, o.y + dy + Math.sin(a) * d - r * .2, r * (.16 + R() * .12), 0, TAU); g.fill(); } g.restore(); }
  wdots(g, () => { const R2 = mulberry(9); for (let i = 0; i < 40; i++) { const a = R2() * TAU, d = R2() * 200; triad(g, o.x + Math.cos(a) * d * 1.05, o.y - 280 + Math.sin(a) * d * .75, 2.8, .9, R2() * 3); } });
  // gold acorns: gold fruit hanging in the crown
  const ac = new Path2D(); const R3 = mulberry(21); for (let i = 0; i < 14; i++) { const a = R3() * TAU, d = 80 + R3() * 150, x = o.x + Math.cos(a) * d * 1.05, y = o.y - 280 + Math.sin(a) * d * .75; ac.moveTo(x + 11, y); ac.ellipse(x, y, 11, 14, 0, 0, TAU); }
  leaf(g, ac, [o.x - 330, o.y - 560, 660, 560], { dim: st.oakDim ?? .55, lw: 1.8, rimW: 3, scale: .3 });
  // a pool of ground shadow at the roots
}
function tent(g, x, y, s, col, k = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const t = P2(q => { q.moveTo(-90, 0); q.lineTo(-18, -128); q.lineTo(18, -128); q.lineTo(90, 0); q.closePath(); });
  pg(g, t, nt(col, k), { rimW: 10, lw: 2.8 });
  g.save(); g.clip(t); g.strokeStyle = nt(dk(col, .35), k); g.lineWidth = 7; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 8, -128); g.lineTo(i * 36, 0); g.stroke(); } g.restore();
  const door = P2(q => { q.moveTo(-22, 0); q.lineTo(-10, -66); q.lineTo(10, -66); q.lineTo(22, 0); q.closePath(); }); pg(g, door, nt('#2a1a10', k), { rim: false, lw: 2.2 });
  wl(g, [[-60, -34], [-34, -86]], 2.2, .7);
  const fin = P2(q => { q.arc(0, -138, 8, 0, TAU); }); pg(g, fin, nt(VERM, k), { rim: false, lw: 2 });
  g.restore();
}
// ---------------------------------------------------------------- Betel: two hills; the altar of stones on the left one
const HILLB = { L: { x: 640, peak: 1790, hw: 470, base: 2400 }, R: { x: 1880, peak: 1860, hw: 520, base: 2440 } };
function hillPath(h) { return P2(q => { q.moveTo(h.x - h.hw, h.base); q.bezierCurveTo(h.x - h.hw * .62, h.base - (h.base - h.peak) * .5, h.x - h.hw * .3, h.peak + 40, h.x - 90, h.peak + 6); q.quadraticCurveTo(h.x, h.peak - 22, h.x + 90, h.peak + 6);
  q.bezierCurveTo(h.x + h.hw * .3, h.peak + 40, h.x + h.hw * .62, h.base - (h.base - h.peak) * .5, h.x + h.hw, h.base); q.closePath(); }); }
function drawBetelHills(g, v, st) {
  if (!vis(v, 0, 1700, WW, 2420)) return;
  for (const [k, h] of Object.entries(HILLB)) { const p = hillPath(h);
    pg(g, p, k === 'L' ? '#5aa070' : '#4b8a5c', { rimC: k === 'L' ? '#2f6b4a' : '#2f5e3d', rimW: 16, lw: 3 });
    const R = mulberry(k === 'L' ? 3 : 8); g.save(); g.clip(p); g.strokeStyle = 'rgba(30,70,45,.5)'; g.lineWidth = 5;
    for (let i = 0; i < 6; i++) { const y = h.peak + 90 + i * 85; g.beginPath(); g.moveTo(h.x - h.hw, y + 20); g.quadraticCurveTo(h.x, y - 30, h.x + h.hw, y + 20); g.stroke(); }
    g.restore(); wdots(g, () => { for (let i = 0; i < 24; i++) triad(g, h.x + (R() - .5) * h.hw * 1.1, h.peak + 80 + R() * (h.base - h.peak - 120), 2.6, .85, R() * 3); });
    // sunset side: a warm rose band along the right slope (pigment, not light)
    if (st.sunsetRim) { g.save(); g.clip(p); g.strokeStyle = 'rgba(217,122,138,.55)'; g.lineWidth = 26; g.beginPath(); g.moveTo(h.x + 80, h.peak + 4); g.bezierCurveTo(h.x + h.hw * .3, h.peak + 40, h.x + h.hw * .62, h.base - (h.base - h.peak) * .5, h.x + h.hw, h.base); g.stroke(); g.restore(); }
    ink(g, p, 3);
  }
}
function drawAltar(g, x, y, s, a) {   // a stack of rough stones, with only a soft glint of gold on the top one
  const st = [[-34, 0, 40, 26], [30, 2, 36, 24], [-6, -26, 36, 24], [-30, -46, 30, 20], [22, -48, 28, 18]], k = clamp(a);
  g.save(); g.translate(x, y); g.scale(s, s);
  st.forEach(([dx, dy, w, h], i) => { if (i >= Math.round(k * st.length)) return; const R = mulberry(i + 3), pts = []; for (let j = 0; j < 8; j++) { const an = j / 8 * TAU; pts.push([dx + Math.cos(an) * w * (.8 + R() * .3), dy - h + Math.sin(an) * h * (.8 + R() * .3)]); }
    const p = polyPath(catmull(pts.concat([pts[0], pts[1]]), 3), true); pg(g, p, i % 2 ? LILAC : ASH, { rimC: i % 2 ? LILAC_D : ASH_D, rimW: 8, lw: 2.6 }); wl(g, [[dx - w * .5, dy - h - 4], [dx, dy - h - h * .8]], 2, .75); wdots(g, () => triad(g, dx + w * .3, dy - h * .4, 2.2, .85, i)); });
  g.restore();
}
// ---------------------------------------------------------------- Negueb (hunger): cracked ground, bare tree
function drawNegueb(g, v, st) {
  if (!vis(v, 0, 520, WW, 1320)) return; const R = mulberry(31);
  g.save(); g.clip(TERR.N.path); g.strokeStyle = '#4d4434'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 38; i++) { let x = R() * WW, y = 620 + R() * 640, a = R() * TAU; g.lineWidth = 4 * LWH; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { a += (R() - .5) * 1.4; x += Math.cos(a) * 46; y += Math.sin(a) * 30; g.lineTo(x, y); } g.stroke();
    g.strokeStyle = 'rgba(255,250,230,.45)'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = '#4d4434'; }
  g.restore();
  // dry bushes and the bare tree
  const tx = 720, ty = 1010; const tree = P2(q => { q.moveTo(tx - 22, ty); q.quadraticCurveTo(tx - 12, ty - 120, tx - 30, ty - 230); q.lineTo(tx - 10, ty - 232); q.quadraticCurveTo(tx + 6, ty - 120, tx + 24, ty); q.closePath(); });
  const br = [[tx - 24, ty - 200, tx - 120, ty - 300], [tx - 24, ty - 180, tx - 80, ty - 250], [tx - 14, ty - 225, tx + 40, ty - 320], [tx - 14, ty - 200, tx + 100, ty - 270], [tx - 18, ty - 230, tx - 40, ty - 340], [tx + 40, ty - 320, tx + 90, ty - 360], [tx - 120, ty - 300, tx - 160, ty - 330]];
  g.save(); g.lineCap = 'round'; for (const [x0, y0, x1, y1] of br) { g.strokeStyle = INK; g.lineWidth = 11 * LWK ** .4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#5a4630'; g.lineWidth = 6 * LWK ** .4; g.stroke(); } g.restore();
  pg(g, tree, '#5a4630', { rimC: '#2e2418', rimW: 8 });
  for (const [bx, by, s] of [[420, 1120, 1], [1100, 1180, .8], [1900, 1090, 1.1], [1500, 1230, .9]]) { g.save(); g.translate(bx, by); g.scale(s, s); g.strokeStyle = INK; g.lineCap = 'round'; for (const [a, l] of [[-.6, 40], [-.2, 56], [.3, 50], [.7, 36]]) { g.lineWidth = 7 * LWK ** .4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.stroke(); g.strokeStyle = '#6a5a3a'; g.lineWidth = 3.4 * LWK ** .4; g.stroke(); g.strokeStyle = INK; } g.restore(); }
}
// ---------------------------------------------------------------- the sun (a gold disc inside a vermilion ring, rays), the star, the shaft of light
function drawSun(g, x, y, r, o = {}) {
  const dim = o.dim ?? .5, nr = o.rays || 16, ring = P2(q => { q.arc(x, y, r * 1.18, 0, TAU); q.arc(x, y, r * 1.0, 0, TAU, true); });
  const rays = P2(q => { for (let i = 0; i < nr; i++) { const a = i / nr * TAU + (o.rot || 0), long = i % 2 === 0, L = r * (long ? 2.1 : 1.6) * (o.rayK ?? 1), w = long ? .1 : .085; q.moveTo(x + Math.cos(a - w) * r * 1.22, y + Math.sin(a - w) * r * 1.22); q.lineTo(x + Math.cos(a) * (r * 1.22 + L * .72), y + Math.sin(a) * (r * 1.22 + L * .72)); q.lineTo(x + Math.cos(a + w) * r * 1.22, y + Math.sin(a + w) * r * 1.22); q.closePath(); } });
  leaf(g, rays, [x - r * 3.6, y - r * 3.6, r * 7.2, r * 7.2], { dim, lw: 2.4, rimW: 3, scale: .6 });
  pg(g, ring, VERM, { rimC: VERM_D, rimW: 8, lw: 2.6 }); wdots(g, () => pearls(g, x, y, r * 1.09, 28, 3.2, .92));
  const disc = P2(q => q.arc(x, y, r, 0, TAU)); leaf(g, disc, [x - r, y - r, r * 2, r * 2], { dim, lw: 3, rimW: 7, scale: .5 });
  g.fillStyle = 'rgba(100,54,6,.5)'; for (let a = 0; a < TAU; a += .21) { g.beginPath(); g.arc(x + Math.cos(a) * r * .84, y + Math.sin(a) * r * .84, 2.2 * LWH, 0, TAU); g.fill(); }
  const eye = P2(q => q.arc(x, y, r * .3, 0, TAU)); pg(g, eye, VERM, { rimC: VERM_D, rimW: 6, lw: 2.2 }); wdots(g, () => pearls(g, x, y, r * .2, 9, 2.4, .9));
}
function drawStar0(g, x, y, r, dim, rot = 0) {   // the star of the call: eight points, gold, a vermilion heart
  const q = P2(p => star8(p, x, y, r, .36, rot, 8)); leaf(g, q, [x - r, y - r, r * 2, r * 2], { dim, lw: 3, rimW: 5, scale: Math.max(.25, r / 220) });
  const q2 = P2(p => star8(p, x, y, r * .55, .5, rot + Math.PI / 8, 8)); ink(g, q2, 1.6, 'rgba(70,36,4,.7)');
  const c = P2(p => p.arc(x, y, r * .2, 0, TAU)); pg(g, c, VERM, { rimC: VERM_D, rimW: 5, lw: 2 }); wdots(g, () => pearls(g, x, y, r * .1, 6, 1.8, .9));
}
function drawShaft(g, x0, y0, x1, y1, w0, w1, dim) {   // a shaft of gold leaf falling from the star
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const p = P2(q => { q.moveTo(x0 + nx * w0, y0 + ny * w0); q.lineTo(x1 + nx * w1, y1 + ny * w1); q.lineTo(x1 - nx * w1, y1 - ny * w1); q.lineTo(x0 - nx * w0, y0 - ny * w0); q.closePath(); });
  g.save(); g.globalAlpha = .96; leaf(g, p, [Math.min(x0, x1) - w1 - 4, Math.min(y0, y1) - 4, Math.abs(dx) + 2 * w1 + 8, Math.abs(dy) + 8], { dim, lw: 2.4, rimW: 4, scale: .5 }); g.restore();
}
// ---------------------------------------------------------------- the border (grows from the four corners) and the quatrefoil roundel
function drawBorder(g, p) {
  if (p <= 0) return; const B = 120, ph = ease(p);
  g.save(); const cw = ph * (WW / 2 + 40), ch = ph * (WH / 2 + 40), clip = new Path2D();
  for (const [x, y, sx, sy] of [[-B, -B, 1, 1], [WW + B, -B, -1, 1], [-B, WH + B, 1, -1], [WW + B, WH + B, -1, -1]]) clip.rect(sx > 0 ? x : x - cw - B, sy > 0 ? y : y - ch - B, cw + B, ch + B);
  g.clip(clip);
  const out = P2(q => q.rect(-B, -B, WW + 2 * B, WH + 2 * B)), mid = P2(q => { q.rect(-B + 14, -B + 14, WW + 2 * B - 28, WH + 2 * B - 28); }), inn = P2(q => q.rect(-B + 56, -B + 56, WW + 2 * B - 112, WH + 2 * B - 112));
  const ring = (a, b) => { const r = new Path2D(); r.addPath(a); r.addPath(b); return r; };
  const gold1 = ring(out, mid), band = ring(mid, inn), gold2 = ring(inn, P2(q => q.rect(-B + 70, -B + 70, WW + 2 * B - 140, WH + 2 * B - 140)));
  leaf(g, gold1, [-B, -B, WW + 2 * B, WH + 2 * B], { dim: .3, lw: 3.4, rimW: 6, rule: 'evenodd', scale: .8 });
  g.fillStyle = LAPIS; g.fill(band, 'evenodd'); g.save(); g.clip(band, 'evenodd'); g.strokeStyle = LAPIS_D; g.lineWidth = 16; g.stroke(mid); g.stroke(inn); g.restore(); ink(g, band, 2.6);
  g.save(); g.clip(band, 'evenodd'); const R = mulberry(1); g.fillStyle = 'rgba(255,252,240,.9)';
  for (let x = -B + 70; x < WW + B - 60; x += 46) for (const y of [-B + 35, WH + B - 35]) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
  for (let y = -B + 70; y < WH + B - 60; y += 46) for (const x of [-B + 35, WW + B - 35]) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
  g.restore();
  leaf(g, gold2, [-B, -B, WW + 2 * B, WH + 2 * B], { dim: .3, lw: 2.4, rimW: 4, rule: 'evenodd', scale: .8 });
  for (const [x, y] of [[-B + 35, -B + 35], [WW + B - 35, -B + 35], [-B + 35, WH + B - 35], [WW + B - 35, WH + B - 35]]) { const r = P2(q => q.arc(x, y, 62, 0, TAU)); pg(g, r, VERM, { rimC: VERM_D, rimW: 10, lw: 3 }); wdots(g, () => pearls(g, x, y, 44, 12, 4, .92)); const c = P2(q => star8(q, x, y, 30, .45, .4, 8)); leaf(g, c, [x - 32, y - 32, 64, 64], { dim: .3, lw: 2, rimW: 3, scale: .3 }); }
  g.restore();
}
function quatrefoil(cx, cy, Lx, Ly, R) {
  const C = [[cx + Lx, cy], [cx, cy + Ly], [cx - Lx, cy], [cx, cy - Ly]], Pp = [];
  for (let i = 0; i < 4; i++) { const A = C[i], B = C[(i + 1) % 4], mx_ = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, R * R - d * d / 4));
    const p1 = [mx_ - dy / d * h, my + dx / d * h], p2 = [mx_ + dy / d * h, my - dx / d * h]; Pp.push(Math.hypot(p1[0] - cx, p1[1] - cy) > Math.hypot(p2[0] - cx, p2[1] - cy) ? p1 : p2); }
  return P2(q => { for (let i = 0; i < 4; i++) { const c = C[i], a0 = Math.atan2(Pp[(i + 3) % 4][1] - c[1], Pp[(i + 3) % 4][0] - c[0]), a1 = Math.atan2(Pp[i][1] - c[1], Pp[i][0] - c[0]); q.arc(c[0], c[1], R, a0, a1, false); } q.closePath(); });
}
const ease = t => eio(t);
// ---------------------------------------------------------------- small trees: round crowns of layered leaf clusters, and tall cypresses
const TREES = [['H', 1650, 5300, 1], ['H', 2100, 5200, 1.2, 'c'], ['H', 2260, 4930, 1], ['H', 1720, 4790, .9, 'c'], ['H', 2020, 4700, .8], ['H', 120, 4700, .9, 'c'],
  ['S', 300, 3620, 1.1], ['S', 560, 3790, .9, 'c'], ['S', 2230, 3420, 1], ['S', 1930, 3330, .9, 'c'], ['S', 330, 3430, .8],
  ['B', 1290, 2400, .9, 'c'], ['B', 1500, 2500, 1.1], ['B', 260, 2520, 1], ['B', 2110, 2570, 1, 'c'], ['B', 1000, 2560, .8]];
function drawTrees(g, v) {
  for (const [k, x, y, s, kind] of TREES) { if (!vis(v, x - 120 * s, y - 330 * s, x + 120 * s, y + 10)) continue; const nk = k === 'H' ? .4 : 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    const tr = P2(q => { q.moveTo(-9, 0); q.lineTo(-6, -70); q.lineTo(6, -70); q.lineTo(9, 0); q.closePath(); }); pg(g, tr, nt(WOOD, nk), { rimC: nt(WOOD_D, nk), rimW: 6, lw: 2.2 });
    if (kind === 'c') { const cy = P2(q => { q.moveTo(0, -300); q.bezierCurveTo(34, -230, 40, -140, 24, -64); q.lineTo(-24, -64); q.bezierCurveTo(-40, -140, -34, -230, 0, -300); q.closePath(); }); pg(g, cy, nt(VERDI_D, nk), { rimC: nt('#12332c', nk), rimW: 12, lw: 2.8 }); wl(g, [[-12, -240], [-18, -170], [-14, -100]], 2.2, .6); wdots(g, () => { triad(g, 6, -210, 2.2, .85); triad(g, -4, -130, 2.2, .85, 1); }); }
    else for (const [dx, dy, r] of [[0, -150, 42], [-26, -112, 36], [28, -110, 36], [0, -96, 36]]) { const c = P2(q => q.arc(dx, dy, r, 0, TAU)); pg(g, c, nt(k === 'B' ? '#4fa06a' : VERD_L, nk), { rimC: nt(VERD_D, nk), rimW: 12, lw: 2.6 }); wdots(g, () => triad(g, dx - 8, dy - 8, 2.2, .85, dx)); }
    g.restore(); }
}
