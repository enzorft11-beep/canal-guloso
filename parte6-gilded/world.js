'use strict';
// World of the painting: one tall miniature (2400 x 5600). Four terraces float in the ultramarine ground, joined by rock causeways:
// Harã (bottom, night), Siquém (day), Betel (sunset), Negueb (dry). Everything is code; gold is leaf laid in squares.
const WW = 2400, WH = 5600;
const T = {   // terrace face ranges
  N: { a: 520, b: 1300 }, B: { a: 1950, b: 2650 }, S: { a: 3250, b: 3850 }, H: { a: 4500, b: 5600 } };
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mx = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + [0, 1, 2].map(i => Math.round(lerp(A[i], B[i], t)).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t = .34) => mx(c, '#0c0620', t);
const NIGHT = '#101a5e';
const nt = (c, k) => k ? mx(c, NIGHT, k) : c;           // night pull toward deep lapis (Harã only)
const vis = (v, x0, y0, x1, y1) => !(x1 < v[0] || x0 > v[2] || y1 < v[1] || y0 > v[3]);

// ---------------------------------------------------------------- flat-paint recipe: fill + rim band + ink + (optional) white-lead edge/dots
let STG = { fill: 1, rim: 1, ink: 1, hi: 1 };   // painted-in-layers reveal: each stage fades in (portrait, plaque)
function pg(g, path, fill, o = {}) {
  maskErase(g, path);
  g.globalAlpha = STG.fill; g.fillStyle = fill; g.fill(path);
  if (o.rim !== false && STG.rim > 0) { g.globalAlpha = STG.rim; rimShade(g, path, o.rimC || dk(fill), (o.rimW || 7) * LWK ** .5); }
  if (o.lw !== 0 && STG.ink > 0) { g.globalAlpha = STG.ink; ink(g, path, o.lw || 2.4, o.ink || INK); }
  g.globalAlpha = 1;
}
const wl = (g, pts, w = 1.6, a = .8) => { if (STG.hi > 0) { g.globalAlpha = STG.hi; hiLine(g, pts, w, a); g.globalAlpha = 1; } };
const wdots = (g, f) => { if (STG.hi > 0) { g.globalAlpha = STG.hi; f(); g.globalAlpha = 1; } };

// ---------------------------------------------------------------- init: textures and fixed geometry
let GROUNDP = null, WSTARS = [], STARPATH = {}, CLOUDS = [], GOLDBOX = [-3000, -300, 8000, 8000];
function initWorld() {
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain();
  // ultramarine: coarse grains between a dark and a light tone of the hue
  const s = 512, c = cnv(s, s), g = c.getContext('2d'), src = GRAINC.getContext('2d').getImageData(0, 0, s, s), im = g.createImageData(s, s);
  const A = hx('#1a2a82'), B = hx('#3350b4');
  for (let i = 0; i < s * s; i++) { const v = src.data[i * 4] / 255; for (let k = 0; k < 3; k++) im.data[i * 4 + k] = A[k] + (B[k] - A[k]) * clamp((v - .15) * 1.4); im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); GROUNDP = c;
  const R = mulberry(2024);
  // stars: three sky bands (Harã, Siquém and Betel skies, Negueb sky) – stars are gold leaf, 8-point or 4-point
  const bands = { H: [3860, 4490], S: [2660, 3240], B: [1310, 1940], N: [20, 510] };
  for (const k in bands) {
    const [y0, y1] = bands[k], list = [], n = k === 'N' ? 12 : 46;
    for (let i = 0; i < n; i++) { const x = 40 + R() * 2320, y = y0 + 30 + R() * (y1 - y0 - 60), r = 7 + R() * R() * 26, pts = R() < .55 ? 8 : 4; list.push({ x, y, r, pts, rot: R() * .5 }); }
    WSTARS[k] = list;
    STARPATH[k] = P2(q => { for (const s of list) star8(q, s.x, s.y, s.r, s.pts === 8 ? .42 : .3, s.rot, s.pts); });
    CLOUDS[k] = []; for (let i = 0; i < (k === 'N' ? 3 : 5); i++) CLOUDS[k].push({ x: 150 + R() * 2100, y: y0 + 60 + R() * (y1 - y0 - 120), w: 170 + R() * 150, c: R() < .5 ? 0 : 1 });
  }
}
// stars as batched gold; `skip` lets a scene keep them dark by using dim
function drawStars(g, v, k, dim, extra) {
  const [y0, y1] = { H: [3860, 4490], S: [2660, 3240], B: [1310, 1940], N: [20, 510] }[k]; if (v[3] < y0 || v[1] > y1) return;
  leaf(g, STARPATH[k], [Math.max(v[0], 0), Math.max(v[1], y0 - 40), Math.min(v[2], WW) - Math.max(v[0], 0), Math.min(v[3], y1 + 40) - Math.max(v[1], y0 - 40)], { dim, lw: 1.6, rimW: 2 });
  // punched dots beside each star
  g.fillStyle = 'rgba(255,248,225,.85)';
  for (const s of WSTARS[k]) { if (s.x < v[0] || s.x > v[2] || s.y < v[1] || s.y > v[3]) continue; if (s.r > 12) { g.beginPath(); g.arc(s.x + s.r * 1.5, s.y - s.r * .9, 2.3 * LWH, 0, TAU); g.fill(); } }
}
function cloudPath(x, y, w) {   // scalloped cloud: a row of arcs under a flat base
  return P2(q => { const n = 5, r = w / n / 1.3; q.moveTo(x - w / 2, y); for (let i = 0; i < n; i++) { const cx = x - w / 2 + (i + .5) * w / n, rr = r * (1 + .35 * Math.sin(i * 2.3 + x)); q.arc(cx, y - rr * .25, rr, Math.PI, 0); } q.lineTo(x + w / 2, y); q.closePath(); });
}
function drawClouds(g, v, k, tintk = 0) {
  for (const c of CLOUDS[k]) { if (!vis(v, c.x - c.w, c.y - c.w, c.x + c.w, c.y + 30)) continue; const p = cloudPath(c.x, c.y, c.w);
    pg(g, p, nt(c.c ? LILAC_L : '#e6e9f6', tintk), { rimC: nt(c.c ? LILAC : '#b8c2e6', tintk), rimW: 9 });
    wl(g, [[c.x - c.w * .3, c.y - c.w * .14], [c.x + c.w * .1, c.y - c.w * .2]], 2); }
}
function drawGround(g, v) {
  const gp = g.createPattern(GROUNDP, 'repeat'); gp.setTransform(new DOMMatrix().scale(2.2));
  g.fillStyle = gp; g.fillRect(v[0] - 4, v[1] - 4, v[2] - v[0] + 8, v[3] - v[1] + 8);
  const gr = g.createLinearGradient(0, 0, 0, WH); gr.addColorStop(0, 'rgba(30,50,150,.10)'); gr.addColorStop(.7, 'rgba(10,20,90,.12)'); gr.addColorStop(1, 'rgba(8,14,80,.38)');
  g.fillStyle = gr; g.fillRect(v[0] - 4, v[1] - 4, v[2] - v[0] + 8, v[3] - v[1] + 8);
}

// ---------------------------------------------------------------- terraces: a flat mound with a scalloped crest and a cliff of stepped, leaning spires beneath
function crest(a, seed, amp = 55) { const R = mulberry(seed), pts = []; for (let x = -200; x <= WW + 200; x += 80) pts.push([x, a + amp * Math.sin(x / 260 + seed) + amp * .5 * Math.sin(x / 97 + seed * 2) + (R() - .5) * 14]); return pts; }
const TERR = {};
function buildTerr() {
  const mk = (k, a, b, seed, col, colD, topc) => {
    const c = crest(a, seed), R = mulberry(seed + 5), pts = c.slice(); const bot = [];
    for (let x = WW + 200; x >= -200; x -= 90) bot.push([x, b + (k === 'H' ? 400 : 0) + (R() - .5) * 40]);
    TERR[k] = { a, b, c, col, colD, topc, seed, path: polyPath(catmull(c, 4).concat(bot), true), crestPath: polyPath(catmull(c, 4)),
      cliffs: [] };
    if (k !== 'H') { const nsp = 14; for (let i = 0; i < nsp; i++) { const bx = -100 + i * 190 + (R() - .5) * 90, w = 150 + R() * 120, h = 150 + R() * 260; TERR[k].cliffs.push({ pts: spirePts(bx, b - 10, w, -h, (R() - .5) * .3, R), bx, w, h }); } }
  };
  mk('N', T.N.a, T.N.b, 3, '#b9ad94', '#7d7360', '#d8cfb8'); mk('B', T.B.a, T.B.b, 7, '#4b8a5c', '#2f5e3d', '#7cb28a');
  mk('S', T.S.a, T.S.b, 11, VERD_L, VERD, '#8fc07a'); mk('H', T.H.a, T.H.b, 17, '#2f6b52', '#1c4636', '#4a8a6e');
}
// the rock cliff hanging under a terrace (spires drawn pointing down, leaning, in lilac/ash)
function drawCliff(g, v, k) {
  const tr = TERR[k]; if (!vis(v, 0, tr.b - 40, WW, tr.b + 460)) return;
  const nk = k === 'H' ? .4 : 0, cols = [[LILAC, LILAC_D], [ASH, ASH_D], ['#9a8fb8', '#6c5d92']];
  tr.cliffs.forEach((s, i) => { const [c0, c1] = cols[i % 3]; const p = polyPath(s.pts, true);
    if (!vis(v, s.bx - s.w, tr.b, s.bx + s.w, tr.b + s.h)) return;
    pg(g, p, nt(c0, nk), { rimC: nt(c1, nk), rimW: 9, lw: 2.8 });
    wl(g, [[s.bx - s.w * .34, tr.b + s.h * .12], [s.bx - s.w * .28, tr.b + s.h * .5], [s.bx - s.w * .16, tr.b + s.h * .75]], 2.2, .7);
    wdots(g, () => triad(g, s.bx + s.w * .1, tr.b + s.h * .3, 2.2, .85, i)); });
}
function drawTerraceBody(g, v, k, nk = 0) {
  const tr = TERR[k]; if (!vis(v, 0, tr.a - 80, WW, Math.min(tr.b + 20, tr.b))) return;
  maskErase(g, tr.path); g.save(); g.fillStyle = nt(tr.col, nk); g.fill(tr.path);
  g.clip(tr.path);
  // darker lower band and pigment mottling (flat bands, no gradient)
  g.fillStyle = nt(tr.colD, nk); g.globalAlpha = .55; g.beginPath(); g.rect(-300, tr.b - 260, WW + 600, 400); g.fill(); g.globalAlpha = 1;
  // curved stripes of ground (flat bands following the crest)
  g.strokeStyle = nt(tr.colD, nk); g.globalAlpha = .45; g.lineWidth = 5; const R = mulberry(tr.seed * 3);
  for (let i = 0; i < 9; i++) { const y = tr.a + 90 + i * (tr.b - tr.a) / 9; g.beginPath(); for (let x = -100; x <= WW + 100; x += 80) { const yy = y + 18 * Math.sin(x / 190 + i * 1.7); x < -99 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
  g.globalAlpha = 1;
  // white-lead triads sprinkled on the grass
  g.fillStyle = k === 'N' ? 'rgba(255,250,230,.55)' : 'rgba(255,252,240,.8)';
  for (let i = 0; i < 70; i++) { const x = R() * WW, y = tr.a + 60 + R() * (Math.min(tr.b, tr.a + 900) - tr.a - 80); if (!vis(v, x - 20, y - 20, x + 20, y + 20)) continue; triad(g, x, y, 2.4, k === 'N' ? .5 : .85, R() * 3); }
  g.restore();
  rimShade(g, tr.crestPath, nt(tr.topc, nk), 14); ink(g, tr.crestPath, 3.2);
  g.save(); g.strokeStyle = nt(tr.topc, nk); g.lineWidth = 9; g.stroke(tr.crestPath); g.restore(); ink(g, tr.crestPath, 3.2);
}

// ---------------------------------------------------------------- road: a pale ribbon with white-lead edge dots, on the terraces and across the causeways
const ROAD = [[1250, 5130], [1520, 5160], [1800, 5060], [1930, 4900], [1800, 4730], [1580, 4620], [1560, 4450], [1560, 4200], [1570, 3980], [1580, 3860],
  [1560, 3760], [1330, 3720], [1040, 3700], [760, 3640], [700, 3540], [880, 3450], [1250, 3470], [1620, 3470], [1850, 3420], [1700, 3330], [1280, 3280], [800, 3190], [640, 3050], [640, 2880], [640, 2700], [650, 2560],
  [760, 2500], [980, 2440], [1100, 2330], [820, 2260], [680, 2240], [900, 2190], [1350, 2100], [1650, 2020], [1740, 1900], [1740, 1700], [1720, 1500], [1700, 1380],
  [1650, 1250], [1500, 1150], [1250, 1100], [1250, 980], [1500, 880], [1700, 760]];
let RD, RDL;
function buildRoad() { RD = catmull(ROAD, 10); RDL = arclen(RD); }
const roadAt = s => alongPath(RD, RDL, s);
const sNearRoad = (x, y) => { let bi = 0, bd = 1e18; for (let i = 0; i < RD.length; i++) { const d = (RD[i][0] - x) ** 2 + (RD[i][1] - y) ** 2; if (d < bd) { bd = d; bi = i; } } return RDL[bi]; };
function drawRoad(g, v, key) {
  // causeways first: a rock isthmus under the road across each sky band
  const seams = [[4440, 3830, 1568, 'H'], [3250, 2640, 640, 'S'], [1950, 1300, 1730, 'B']];
  for (const [yb, yt, cx, k] of seams) { if (!vis(v, cx - 260, yt, cx + 260, yb)) continue;
    const R = mulberry(yb), L = [], Rr = [], n = 7;
    for (let i = 0; i <= n; i++) { const y = lerp(yb + 30, yt - 30, i / n), w = 150 + 60 * Math.sin(i * 1.6 + 1) + (R() - .5) * 30; L.push([cx - w - (i > 0 && i < n ? 30 : 0), y + 22]); L.push([cx - w, y]); Rr.push([cx + w + (i > 0 && i < n ? 30 : 0), y + 22]); Rr.push([cx + w, y]); }
    const p = polyPath(L.concat(Rr.reverse()), true), nk = k === 'H' ? .4 : 0;
    pg(g, p, nt(LILAC, nk), { rimC: nt(LILAC_D, nk), rimW: 11, lw: 2.8 });
    wl(g, [[cx - 150, yb - 30], [cx - 160, (yb + yt) / 2], [cx - 130, yt + 30]], 2.4, .7);
    const gp = P2(q => { q.moveTo(cx - 70, yb + 30); q.bezierCurveTo(cx - 40, (yb + yt) / 2 + 80, cx + 40, (yb + yt) / 2 - 80, cx + 70, yt - 30); });
    g.save(); g.strokeStyle = nt('#d9c9b6', nk); g.lineWidth = 78; g.lineCap = 'round'; g.stroke(gp); g.restore();
  }
  const ribbon = (ws) => { const pts = RD, p = tubePath(pts.filter((_, i) => i % 2 === 0), pts.filter((_, i) => i % 2 === 0).map(() => ws), false, false); return p; };
  const p = ribbon(80), p2 = ribbon(92);
  g.save();
  for (const k of ['N', 'B', 'S', 'H']) { const tr = TERR[k]; if (!vis(v, 0, tr.a - 60, WW, tr.b)) continue; g.save();
    const nk = k === 'H' ? .4 : 0; g.clip(tr.path);
    g.fillStyle = nt(k === 'N' ? '#8a7f68' : '#cdb9a2', nk); g.fill(p2); g.fillStyle = nt(k === 'N' ? '#c9bea4' : '#e4d6c0', nk); g.fill(p);
    g.restore(); }
  g.restore();
  // white-lead pearls along both road edges
  g.fillStyle = 'rgba(255,252,240,.7)';
  for (let i = 0; i < RD.length; i += 3) { const q = RD[i]; if (!vis(v, q[0] - 60, q[1] - 60, q[0] + 60, q[1] + 60)) continue; if (q[1] > 3860 && q[1] < 4500) continue; g.beginPath(); g.arc(q[0] - 3, q[1] + 2, 2 * LWH, 0, TAU); g.fill(); }
}

// ---------------------------------------------------------------- people: fixed silhouette and palette per character
const PEOPLE = {
  abrao: { robe: VERM, robeD: VERM_D, under: '#efe2c4', skin: '#a9693a', hair: '#f4efe6', hairD: '#9aa0b0', beard: true, trim: true, h: 1.0, staff: true },
  sarai: { robe: VERDI, robeD: VERDI_D, under: '#efe2c4', skin: '#b07444', hair: '#2a1a10', veil: LILAC_L, veilD: LILAC_D, h: .93 },
  lo:    { robe: AZUR, robeD: AZUR_D, under: ROSE, skin: '#a9693a', hair: '#2a1a10', h: .96, sash: ROSE },
  servo: { robe: '#b8884a', robeD: '#7d5a2a', under: '#efe2c4', skin: '#9c5e34', hair: '#2a1a10', h: .92, wrap: '#d9d0b8' },
  servo2: { robe: ROSE_D, robeD: '#7a3040', under: '#efe2c4', skin: '#b07444', hair: '#2a1a10', h: .9, wrap: '#efe2c4' },
  cana1: { robe: LILAC_D, robeD: '#443a66', under: ROSE, skin: '#a06236', hair: '#1c1008', h: 1, wrap: ROSE }, cana2: { robe: '#2d7a6a', robeD: '#1c4f46', under: '#efe2c4', skin: '#b07444', hair: '#1c1008', h: .95, wrap: VERM },
};
// o: {x,y,s,dir,ph (walk phase),arms:0 rest|1 raised|2 staff|3 hands folded|4 reach, lean,bob,k (night),bowed, face (-1..1 head turn)}
function person(g, key, o) {
  const P = PEOPLE[key], s = (o.s || 1) * P.h, dir = o.dir || 1, ph = o.ph || 0, nk = o.k || 0, walk = o.walk ? 1 : 0;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 5 : (o.breath ? Math.sin(o.breath) * 1.4 : 0), lean = (o.lean || 0) + walk * .035;
  const robe = nt(P.robe, nk), robeD = nt(P.robeD, nk), skin = nt(P.skin, nk * .7), under = nt(P.under, nk * .8);
  g.save(); g.translate(o.x, o.y); g.scale(s * dir, s);
  const sway = walk ? Math.sin(ph - .9) * 6 : 0, hemW = 46, shY = -150 + bob, hY = -176 + bob;
  const arms = o.arms || 0, up = o.raise ?? (arms === 1 ? 1 : 0);
  g.rotate(lean * .6);
  // feet
  if (walk) for (const sd of [-1, 1]) { const f = Math.sin(ph + (sd > 0 ? 0 : Math.PI)); const fp = P2(q => { q.ellipse(sd * 14 + f * 18, -6 - Math.max(0, f) * 9, 15, 7, 0, 0, TAU); }); pg(g, fp, nt('#6e4424', nk), { rimW: 4, lw: 2 }); }
  else for (const sd of [-1, 1]) { const fp = P2(q => { q.ellipse(sd * 18, -5, 15, 7, 0, 0, TAU); }); pg(g, fp, nt('#6e4424', nk), { rimW: 4, lw: 2 }); }
  // staff behind (planted when walking)
  const hand = [30 + (walk ? Math.sin(ph) * 6 : 0), -96 + bob];
  if (P.staff && arms !== 1 && o.staff !== false) { const sp = P2(q => { q.moveTo(hand[0] + 3, -4); q.lineTo(hand[0] + 3 + (walk ? -Math.sin(ph) * 5 : 0), -202 + bob * .5); }); g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9 * LWK ** .4; g.stroke(sp); g.strokeStyle = nt(WOOD, nk); g.lineWidth = 5.4 * LWK ** .4; g.stroke(sp); g.restore(); }
  // back arm (for raised/praying poses drawn after robe)
  // robe: a long tapering shape with a flared, swaying hem
  const robeP = P2(q => { q.moveTo(-27, shY); q.bezierCurveTo(-32, shY + 40, -hemW - 10 + sway, -50, -hemW - 14 + sway * 1.5, -14); q.quadraticCurveTo(0, -4 + (walk ? Math.sin(ph * 2) * 1.5 : 0), hemW + 14 + sway * 1.5, -14);
    q.bezierCurveTo(hemW + 10 + sway, -50, 32, shY + 40, 27, shY); q.quadraticCurveTo(0, shY - 12, -27, shY); q.closePath(); });
  pg(g, robeP, robe, { rimC: robeD, rimW: 11, lw: 2.6 });
  // under-tunic hem and fold lines
  const hem = P2(q => { q.moveTo(-hemW - 12 + sway * 1.5, -22); q.quadraticCurveTo(0, -12, hemW + 12 + sway * 1.5, -22); q.lineTo(hemW + 14 + sway * 1.5, -14); q.quadraticCurveTo(0, -4, -hemW - 14 + sway * 1.5, -14); q.closePath(); });
  pg(g, hem, under, { rim: false, lw: 1.8 });
  wl(g, [[-14, shY + 24], [-20 + sway * .3, -70], [-26 + sway * .5, -40]], 2, .55);
  if (P.sash || P.trim) { const sash = P2(q => { q.moveTo(-31, -106 + bob); q.quadraticCurveTo(0, -98 + bob, 31, -106 + bob); q.lineTo(30, -92 + bob); q.quadraticCurveTo(0, -84 + bob, -30, -92 + bob); q.closePath(); }); pg(g, sash, P.sash ? nt(P.sash, nk) : nt(VERM_D, nk), { rim: false, lw: 1.8 }); }
  if (P.trim) { // a gilded border down the front opening of the mantle
    const tp = P2(q => { q.moveTo(-5, shY + 4); q.lineTo(5, shY + 4); q.lineTo(9 + sway * .8, -16); q.lineTo(-9 + sway * .8, -16); q.closePath(); });
    leaf(g, tp, [-12, shY, 24, 140], { dim: o.gdim ?? .55, lw: 1.6, rimW: 2, scale: .22 }); }
  // arms
  const shoulderY = shY + 6;
  const arm = (sd, ang1, ang2) => { const s0 = [sd * 26, shoulderY], e = [s0[0] + Math.sin(ang1) * 48 * sd, s0[1] + Math.cos(ang1) * 48], hnd = [e[0] + Math.sin(ang2) * 46 * sd, e[1] + Math.cos(ang2) * 46];
    const p = tubePath([s0, [(s0[0] + e[0]) / 2 + sd * 2, (s0[1] + e[1]) / 2], e, hnd], [28, 24, 20, 17]); pg(g, p, robe, { rimC: robeD, rimW: 7, lw: 2.2 });
    const hd = P2(q => q.arc(hnd[0], hnd[1], 9.5, 0, TAU)); pg(g, hd, skin, { rimC: dk(skin), rimW: 4, lw: 1.8 }); return hnd; };
  if (arms === 1) { const a = lerp(.2, Math.PI * .86, clamp(up)); arm(-1, a, a + .12); arm(1, a, a + .12); }
  else if (arms === 3) { arm(-1, .55, 2.0); arm(1, .55, 2.0); }
  else if (arms === 4) { arm(-1, 1.0, 1.9); arm(1, 1.1, 1.8); }
  else if (arms === 2 || P.staff) { arm(-1, .2 + (walk ? Math.sin(ph) * .25 : 0), .25); const sw = walk ? Math.sin(ph) : 0; arm(1, .85 - sw * .12, 1.55); }
  else { arm(-1, .18 + (walk ? Math.sin(ph) * .3 : 0), .2); arm(1, .18 - (walk ? Math.sin(ph) * .3 : 0), .2); }
  // head
  const hh = o.face || 0, hx0 = hh * 3, hbob = bob * .6;
  const head = P2(q => q.ellipse(hx0, hY + hbob, 21, 24, 0, 0, TAU));
  // hair behind (and veil)
  if (P.veil) { const vp = P2(q => { q.moveTo(hx0 - 27, hY - 6 + hbob); q.bezierCurveTo(hx0 - 30, hY - 40, hx0 + 30, hY - 40, hx0 + 27, hY - 6 + hbob); q.bezierCurveTo(hx0 + 34, hY + 30, hx0 + 38, shY + 40, hx0 + 30, shY + 60); q.lineTo(hx0 - 36, shY + 60); q.bezierCurveTo(hx0 - 40, shY + 30, hx0 - 33, hY + 20, hx0 - 27, hY - 6 + hbob); q.closePath(); });
    pg(g, vp, nt(P.veil, nk), { rimC: nt(P.veilD, nk), rimW: 8, lw: 2.4 }); }
  pg(g, head, skin, { rimC: dk(skin), rimW: 6, lw: 2.2 });
  if (P.veil) { const fr = P2(q => { q.moveTo(hx0 - 22, hY - 8 + hbob); q.quadraticCurveTo(hx0, hY - 36 + hbob, hx0 + 22, hY - 8 + hbob); q.quadraticCurveTo(hx0 + 14, hY - 14 + hbob, hx0, hY - 14 + hbob); q.quadraticCurveTo(hx0 - 14, hY - 14 + hbob, hx0 - 22, hY - 8 + hbob); }); pg(g, fr, nt(P.veil, nk), { rim: false, lw: 2 });
    const tr = P2(q => { q.moveTo(hx0 - 24, hY - 4 + hbob); q.quadraticCurveTo(hx0, hY - 36 + hbob, hx0 + 24, hY - 4 + hbob); }); g.save(); g.strokeStyle = nt(VERM, nk); g.lineWidth = 3.6; g.stroke(tr); g.restore(); wdots(g, () => pearls(g, hx0, hY + 10 + hbob, 30, 7, 1.7, .9, Math.PI * 1.06, Math.PI * 1.94)); }
  else if (key === 'abrao') { const hp = P2(q => { q.moveTo(hx0 - 22, hY + 2 + hbob); q.bezierCurveTo(hx0 - 26, hY - 34 + hbob, hx0 + 26, hY - 34 + hbob, hx0 + 22, hY + 2 + hbob); q.quadraticCurveTo(hx0 + 12, hY - 18 + hbob, hx0, hY - 16 + hbob); q.quadraticCurveTo(hx0 - 12, hY - 18 + hbob, hx0 - 22, hY + 2 + hbob); });
    pg(g, hp, nt(P.hair, nk * .6), { rimC: P.hairD, rimW: 5, lw: 2.2 });
    const bp = P2(q => { q.moveTo(hx0 - 22, hY + 4 + hbob); q.bezierCurveTo(hx0 - 26, hY + 40 + hbob, hx0 - 6, hY + 56 + hbob, hx0 + 4, hY + 62 + hbob); q.bezierCurveTo(hx0 + 8, hY + 54 + hbob, hx0 + 28, hY + 40 + hbob, hx0 + 22, hY + 4 + hbob); q.quadraticCurveTo(hx0 + 8, hY + 18 + hbob, hx0, hY + 16 + hbob); q.quadraticCurveTo(hx0 - 8, hY + 18 + hbob, hx0 - 22, hY + 4 + hbob); });
    pg(g, bp, nt(P.hair, nk * .6), { rimC: P.hairD, rimW: 5, lw: 2.2 }); wl(g, [[hx0 - 10, hY + 24 + hbob], [hx0 - 6, hY + 44 + hbob]], 1.8, .7); }
  else { const hp = P2(q => { q.moveTo(hx0 - 22, hY - 2 + hbob); q.bezierCurveTo(hx0 - 26, hY - 34 + hbob, hx0 + 26, hY - 34 + hbob, hx0 + 22, hY - 2 + hbob); q.quadraticCurveTo(hx0 + 10, hY - 20 + hbob, hx0 - 22, hY - 2 + hbob); }); pg(g, hp, nt(P.hair, nk), { rimC: '#000', rimW: 4, lw: 2 });
    if (P.wrap) { const wp = P2(q => { q.moveTo(hx0 - 23, hY - 10 + hbob); q.quadraticCurveTo(hx0, hY - 20 + hbob, hx0 + 23, hY - 10 + hbob); q.lineTo(hx0 + 22, hY - 20 + hbob); q.quadraticCurveTo(hx0, hY - 40 + hbob, hx0 - 22, hY - 20 + hbob); q.closePath(); }); pg(g, wp, nt(P.wrap, nk), { rimW: 4, lw: 2 }); } }
  // face: two ink eyes, brow, small nose, mouth
  g.fillStyle = INK; const ey = hY - 3 + hbob, blink = o.blink ? .2 : 1;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(hx0 + sd * 8 + hh * 4, ey, 2.4, 3 * blink, 0, 0, TAU); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx0 - 12 + hh * 4, ey - 8); g.lineTo(hx0 - 4 + hh * 4, ey - 8 - (o.brow || 0)); g.moveTo(hx0 + 12 + hh * 4, ey - 8); g.lineTo(hx0 + 4 + hh * 4, ey - 8 - (o.brow || 0)); g.stroke();
  g.beginPath(); g.moveTo(hx0 + hh * 4 + 1, ey + 3); g.lineTo(hx0 + hh * 4 + 3, ey + 9); g.stroke();
  g.beginPath(); g.moveTo(hx0 - 4 + hh * 3, ey + 14); g.quadraticCurveTo(hx0 + hh * 3, ey + 14 + (o.smile ?? 1), hx0 + 4 + hh * 3, ey + 14); g.stroke();
  g.restore();
}
function sheep(g, x, y, s, ph, k) {
  g.save(); g.translate(x, y); g.scale(s, s); const bob = -Math.abs(Math.sin(ph)) * 3;
  for (const lx of [-20, -8, 10, 22]) { g.fillStyle = nt('#4a2c15', k); g.fillRect(lx - 2, -18, 4, 17 + Math.sin(ph + lx) * 3); }
  const body = P2(q => { q.ellipse(0, -34 + bob, 32, 21, 0, 0, TAU); }); pg(g, body, nt('#f4eee0', k * .5), { rimC: nt('#b8b2a4', k), rimW: 6, lw: 2.2 });
  const head = P2(q => { q.ellipse(34, -42 + bob, 11, 10, .2, 0, TAU); }); pg(g, head, nt('#3a2a1a', k), { rim: false, lw: 2 });
  wdots(g, () => { triad(g, -10, -42 + bob, 2, .9); triad(g, 8, -30 + bob, 2, .9, 1); triad(g, -22, -30 + bob, 1.8, .8, 2); }); g.restore();
}
