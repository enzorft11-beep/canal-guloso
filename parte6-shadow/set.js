// Scenery pieces (carved hide) for "Abrão": houses of Harã, oak, palm, well, ridges, ground strips, tower, sun, stones, plates.
import { piece, drawPiece, fill, cut, cutLine, ink, within, smooth, poly, scalesOpen, lattice, coin, cloud, beads, beadLine, plum, meander, waves, strata, flameTongue, cutTaper, rivet, DYE } from './carve.js';
import { D, mul, T, R, S, setM } from './figs.js';
import { hash } from '/core/lib.js';

export const place = (g, Cam, pc, x, y, sx = 1, sy = sx, rot = 0, alpha = 1) => {
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = alpha;
  setM(g, mul(Cam, mul(T(x, y), mul(R(rot), S(sx, sy))))); drawPiece(g, pc); g.restore(); setM(g, [1, 0, 0, 1, 0, 0]);
};
const ridgePts = (w, hgt, seed, n = 14) => { const p = [[0, 0]]; for (let i = 0; i <= n; i++) p.push([w * i / n, -hgt * (.35 + .65 * hash(seed + i * 3.1) * (.5 + .5 * Math.sin(i * .9 + seed)))]); p.push([w, 0]); return p; };

export function ridge(w, hgt, dye, seed, o = {}) {
  return piece([0, -hgt - 20, w, 4], g => {
    const pts = ridgePts(w, hgt, seed);
    const sh = q => smooth(q, pts);
    fill(g, dye, sh);
    within(g, sh, () => {
      for (let k = 1; k <= (o.strata ?? 4); k++) cutLine(g, o.sw ?? 2.6, q => { for (let x = 0; x <= w; x += 12) { const i = x / (w / 14), a = Math.floor(i), f = i - a; const y = (pts[1 + a][1] * (1 - f) + pts[Math.min(15, 2 + a)][1] * f) + k * (o.gap ?? 34); if (x === 0) q.moveTo(x, y); else q.lineTo(x, y); } });
      if (o.clouds !== false) for (let x = 40; x < w; x += 120 + hash(seed + x) * 90) { const y = -hgt * (.35 + .4 * hash(seed + x + 1)); cloud(g, x, Math.min(-30, y + 40), 10 + hash(x + seed) * 6, hash(x) * 6, 1.4, hash(x * 3) > .5 ? 1 : -1); }
      if (o.dots) for (let x = 20; x < w; x += 22) cut(g, q => { q.arc(x, -10 - hash(x + seed) * 20, 2.2, 0, 7); });
    });
    ink(g, 2.2, sh);
  }, { seed, ss: o.ss ?? 1.5 });
}
export function ground(w, dye, trim, o = {}) {   // carved ground strip, origin top-left
  const h = o.h ?? 130;
  return piece([0, -14, w, h], g => {
    const top = []; for (let x = 0; x <= w; x += 40) top.push([x, 6 * Math.sin(x * .021) + 5 * (hash(x * .1 + (o.seed || 0)) - .5)]);
    const sh = q => { q.moveTo(0, h); q.lineTo(0, top[0][1]); for (const p of top) q.lineTo(p[0], p[1]); q.lineTo(w, h); q.closePath(); };
    fill(g, dye, sh);
    within(g, sh, () => {
      const bd = q => poly(q, [[0, 50], [w, 50], [w, 74], [0, 74]]); fill(g, trim, bd); meander(g, 0, 68, w, 5.4, 1.4);
      for (let x = 20; x < w; x += 46) { cut(g, q => { q.arc(x, 24, 3.2, 0, 7); }); coin(g, x + 22, 98, 5); }
      for (let x = 10; x < w; x += 30) cutLine(g, 1.6, q => { q.moveTo(x, 10); q.lineTo(x + 6, 18); });
    });
    ink(g, 2, q => { q.moveTo(0, top[0][1]); for (const p of top) q.lineTo(p[0], p[1]); });
  }, { seed: o.seed || 1, ss: 1.3 });
}
export function crack(w, level, seed = 3) {   // tapered slits that widen with 'level' (0..3)
  return piece([0, -10, w, 140], g => {
    fill(g, D.hide2, q => poly(q, [[0, 0], [w, 0], [w, 130], [0, 130]]));
    for (let i = 0; i < 6 + level * 5; i++) {
      const x = hash(i + seed) * w, y = 10 + hash(i * 2 + seed) * 70, L = 50 + level * 36 + hash(i * 3) * 50, pts = [[x, y]];
      for (let k = 1; k <= 5; k++) pts.push([x + k * L / 5 * (hash(i + k) > .3 ? 1 : -.4), y + k * 10 + (hash(i * 7 + k) - .5) * 24]);
      cutTaper(g, pts, 5 + level * 5);
    }
  }, { seed: 44, ss: 1.2 });
}
export function house(wd, ht, dye, trim, seed, o = {}) {   // origin bottom-center
  return piece([-wd / 2 - 20, -ht - 70, wd / 2 + 20, 4], g => {
    const body = q => poly(q, [[-wd / 2, 0], [-wd / 2, -ht], [wd / 2, -ht], [wd / 2, 0]]);
    fill(g, dye, body);
    within(g, body, () => {
      for (let y = -ht + 40; y < -20; y += 28) cutLine(g, 1.3, q => { q.moveTo(-wd / 2, y); q.lineTo(wd / 2, y); });
      lattice(g, -wd / 2 + 10, -ht + 20, -wd / 2 + 10 + wd * .28, -ht + 20 + 70, 11, 2.2);
      lattice(g, wd / 2 - 10 - wd * .28, -ht + 20, wd / 2 - 10, -ht + 90, 11, 2.2);
      // door: arch hole (glows) with a lattice grille
      cut(g, q => { q.moveTo(-26, 0); q.lineTo(-26, -66); q.arc(0, -66, 26, Math.PI, 0); q.lineTo(26, 0); q.closePath(); });
      for (const x of [-12, 0, 12]) cutLine(g, 0, () => { });
    });
    ink(g, 2.2, body);
    // grille bars inside door (thin ink strips)
    ink(g, 3, q => { q.moveTo(-9, -4); q.lineTo(-9, -80); q.moveTo(9, -4); q.lineTo(9, -80); q.moveTo(-26, -40); q.lineTo(26, -40); }, D.ink);
    const roof = q => poly(q, [[-wd / 2 - 14, -ht], [wd / 2 + 14, -ht], [wd / 2 + 8, -ht - 22], [-wd / 2 - 8, -ht - 22]]);
    fill(g, trim, roof); within(g, roof, () => { for (let x = -wd / 2; x < wd / 2; x += 14) cut(g, q => { q.arc(x + 7, -ht - 10, 3.2, 0, 7); }); }); ink(g, 2, roof);
    if (o.tier) { const t2 = q => poly(q, [[-wd * .3, -ht - 22], [-wd * .3, -ht - 70], [wd * .3, -ht - 70], [wd * .3, -ht - 22]]); fill(g, dye, t2); within(g, t2, () => lattice(g, -wd * .3, -ht - 70, wd * .3, -ht - 22, 10, 2)); ink(g, 2, t2); }
  }, { seed, ss: 1.6 });
}
export function palm(ht, seed) {   // origin base
  return piece([-150, -ht - 70, 150, 4], g => {
    const tr = q => smooth(q, [[-9, 0], [-7, -ht * .5], [-5, -ht], [5, -ht], [8, -ht * .5], [10, 0]]);
    fill(g, D.brown, tr); within(g, tr, () => { for (let y = -8; y > -ht; y -= 14) cutLine(g, 1.5, q => { q.moveTo(-10, y); q.quadraticCurveTo(0, y + 5, 12, y); }); }); ink(g, 1.8, tr);
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI + (k + .5) * Math.PI / 8 + (k > 3 ? 0 : 0), L = 120 + hash(seed + k) * 30, ex = Math.cos(a) * L, ey = -ht + Math.sin(a) * L * .8 + 26;
      const lf = q => smooth(q, [[0, -ht], [ex * .5 + 6, -ht + (ey + ht) * .5 - 18], [ex, ey], [ex * .5 - 4, -ht + (ey + ht) * .5 + 6]]);
      fill(g, D.green, lf);
      within(g, lf, () => { for (let s = 0; s < 8; s++) { const u = .15 + s * .1; cutLine(g, 1.2, q => { q.moveTo(ex * u, -ht + (ey + ht) * u - 6); q.lineTo(ex * u + 5, -ht + (ey + ht) * u + 12); }); } });
      ink(g, 1.4, lf);
    }
  }, { seed, ss: 1.5 });
}
export function oak(bare, seed = 5) {   // origin base center; same trunk repainted dry for the famine
  return piece([-300, -600, 300, 6], g => {
    const tr = q => smooth(q, [[-46, 0], [-26, -80], [-18, -220], [-36, -300], [-8, -330], [24, -300], [14, -220], [24, -80], [52, 0]]);
    fill(g, bare ? D.hide2 : D.brown, tr);
    within(g, tr, () => { cutTaper(g, [[-10, -10], [-8, -120], [-4, -260]], 6); cutTaper(g, [[22, -20], [14, -100], [10, -200]], 5); });
    ink(g, 2.4, tr);
    const limbs = [[[-18, -280], [-110, -360], [-190, -400]], [[0, -310], [10, -420], [-20, -500]], [[18, -290], [110, -370], [200, -380]], [[-30, -300], [-140, -310], [-250, -350]], [[20, -300], [140, -320], [240, -350]]];
    for (const L of limbs) { ink(g, bare ? 9 : 13, q => { q.moveTo(...L[0]); q.quadraticCurveTo(L[1][0], L[1][1], L[2][0], L[2][1]); }, bare ? D.hide2 : D.brown); ink(g, bare ? 2 : 2.4, q => { q.moveTo(...L[0]); q.quadraticCurveTo(L[1][0], L[1][1], L[2][0], L[2][1]); }, D.ink); }
    if (bare) {
      for (const L of limbs) for (let k = 0; k < 3; k++) { const e = L[2], a = -1.2 + k * .8 + hash(seed + k + e[0]) * .3; ink(g, 4, q => { q.moveTo(e[0], e[1]); q.lineTo(e[0] + Math.cos(a) * 70, e[1] + Math.sin(a) * 70); }, D.hide2); ink(g, 1.4, q => { q.moveTo(e[0], e[1]); q.lineTo(e[0] + Math.cos(a) * 70, e[1] + Math.sin(a) * 70); }); }
    } else {
      const can = q => smooth(q, [[-260, -360], [-250, -450], [-190, -520], [-100, -560], [0, -590], [110, -565], [200, -520], [262, -450], [252, -370], [180, -330], [60, -350], [-70, -340], [-180, -330]]);
      fill(g, D.green, can);
      within(g, can, () => { for (let y = -580; y < -330; y += 17) for (let x = -270 + ((y / 17 & 1) ? 10 : 0); x < 270; x += 22) cut(g, q => { q.moveTo(x, y - 6); q.quadraticCurveTo(x + 6, y, x, y + 7); q.quadraticCurveTo(x - 6, y, x, y - 6); }); for (let k = 0; k < 7; k++) cloud(g, -200 + k * 66, -400 - (k % 3) * 48, 12, k, 1.4, k % 2 ? 1 : -1); });
      ink(g, 2.6, can);
    }
  }, { seed, ss: 1.4 });
}
export function well() {
  return piece([-90, -150, 90, 6], g => {
    const b = q => smooth(q, [[-52, 0], [-56, -50], [-50, -64], [50, -64], [56, -50], [52, 0]]);
    fill(g, D.hide2, b); within(g, b, () => { for (let y = -52; y < 0; y += 16) for (let x = -52 + ((y / 16 & 1) ? 12 : 0); x < 54; x += 24) cutLine(g, 1.5, q => { q.moveTo(x, y); q.lineTo(x + 18, y); }); }); ink(g, 2, b);
    ink(g, 5, q => { q.moveTo(-44, -64); q.lineTo(-44, -140); q.moveTo(44, -64); q.lineTo(44, -140); q.moveTo(-52, -140); q.lineTo(52, -140); }, D.brown); ink(g, 1.5, q => { q.moveTo(0, -140); q.lineTo(0, -100); });
    fill(g, D.rust, q => poly(q, [[-9, -100], [9, -100], [7, -80], [-7, -80]])); ink(g, 1.4, q => poly(q, [[-9, -100], [9, -100], [7, -80], [-7, -80]]));
  }, { seed: 7 });
}
export function tower() {   // a brick ziggurat: the thing he does NOT build
  return piece([-150, -470, 150, 6], g => {
    const tiers = [[-130, 0, 130, -90], [-104, -90, 104, -180], [-78, -180, 78, -270], [-52, -270, 52, -350], [-30, -350, 30, -420]];
    for (const [x0, y0, x1, y1] of tiers) {
      const t = q => poly(q, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); fill(g, D.rust, t);
      within(g, t, () => { for (let y = y1 + 10; y < y0; y += 14) for (let x = x0 + ((y / 14 & 1) ? 10 : 0); x < x1; x += 20) cutLine(g, 1.6, q => { q.moveTo(x, y); q.lineTo(x + 12, y); }); }); ink(g, 2.2, t);
    }
    cut(g, q => { q.moveTo(-8, 0); q.lineTo(-8, -60); q.lineTo(8, -60); q.lineTo(8, 0); });
    ink(g, 3, q => { q.moveTo(-30, -420); q.lineTo(-30, -450); q.moveTo(30, -420); q.lineTo(30, -450); q.moveTo(-34, -450); q.lineTo(34, -450); }, D.ink);
  }, { seed: 9, ss: 1.4 });
}
export function sun(r = 78) {
  return piece([-r * 1.6, -r * 1.6, r * 1.6, r * 1.6], g => {
    const n = 14;
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; g.save(); g.translate(Math.cos(a) * r * .8, Math.sin(a) * r * .8); g.rotate(a + Math.PI / 2); fill(g, D.orange, q => flameTongue(q, r * .7, r * .42, k % 2 ? 1 : -1)); ink(g, 1.4, q => flameTongue(q, r * .7, r * .42, k % 2 ? 1 : -1)); cut(g, q => { q.save && 0; q.ellipse(0, -r * .28, r * .06, r * .12, 0, 0, 7); }); g.restore(); }
    fill(g, D.yellow, q => q.arc(0, 0, r, 0, 7));
    cut(g, q => { q.arc(0, 0, r * .66, 0, 7); q.arc(0, 0, r * .5, 0, 7, true); }, 'nonzero');
    for (let k = 0; k < 12; k++) { const a = k / 12 * 7; cut(g, q => { q.arc(Math.cos(a) * r * .84, Math.sin(a) * r * .84, r * .06, 0, 7); }); }
    ink(g, 2, q => q.arc(0, 0, r, 0, 7)); ink(g, 1.4, q => q.arc(0, 0, r * .66, 0, 7));
  }, { seed: 13 });
}
export function stone(i) {
  const w = 40 + (i % 3) * 10, h = 22 + (i % 2) * 6;
  return piece([-w, -h - 4, w, 6], g => {
    const s = q => smooth(q, [[-w + 6, 0], [-w, -h * .6], [-w * .5, -h], [w * .5, -h * .95], [w, -h * .5], [w - 4, 0]]);
    fill(g, D.hide2, s); within(g, s, () => { cutLine(g, 1.4, q => { q.moveTo(-w * .5, -h * .6); q.quadraticCurveTo(0, -h * .2, w * .4, -h * .6); }); coin(g, w * .3, -h * .35, 3.4); }); ink(g, 2, s);
  }, { seed: 50 + i, ss: 3 });
}
export function cloudBand(w, seed) {
  return piece([0, -70, w, 40], g => {
    const pts = [[0, 30]]; for (let x = 0; x <= w; x += 60) pts.push([x, -30 - 22 * Math.sin(x * .02 + seed) - 18 * hash(x + seed)]); pts.push([w, 30]);
    const s = q => smooth(q, pts); fill(g, D.hide, s);
    within(g, s, () => { for (let x = 30; x < w; x += 110) cloud(g, x, -6 - 10 * hash(x), 17, x, 1.6, x % 2 ? 1 : -1); }); ink(g, 1.8, s);
  }, { seed, ss: 1.4 });
}
export function road(len, wd, seed) {   // road band as a long piece along +y (origin top center)
  return piece([-wd, 0, wd, len], g => {
    const p = q => poly(q, [[-wd * .5, 0], [wd * .5, 0], [wd * .5, len], [-wd * .5, len]]);
    fill(g, D.hide, p); for (let y = 12; y < len; y += 26) cut(g, q => { q.arc(((y / 26 & 1) ? 1 : -1) * wd * .16, y, 3.2, 0, 7); });
    ink(g, 2.4, q => { q.moveTo(-wd * .5, 0); q.lineTo(-wd * .5, len); q.moveTo(wd * .5, 0); q.lineTo(wd * .5, len); });
  }, { seed, ss: 1.5 });
}
export function starPoly(q, x, y, r, rot = 0) { for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * .32 : r; q.lineTo ? 0 : 0; i ? q.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : q.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } q.closePath(); }
// dark hide plate with a carved lace border and one window; origin = window center
export function plate() {
  const W = 1500, Hh = 2400, cx = W / 2, cy = Hh / 2 - 60;
  return piece([-cx, -cy, W - cx, Hh - cy], g => {
    g.translate(cx, cy);
    fill(g, '#2a1710', q => q.rect(-cx - 4, -cy - 4, W + 8, Hh + 8));
    // arched window (the hole of light) with a carved frame
    const win = q => { q.moveTo(-150, 230); q.lineTo(-150, -150); q.arc(0, -150, 150, Math.PI, 0); q.lineTo(150, 230); q.closePath(); };
    cut(g, win);
    within(g, win, () => { });
    // lace: concentric rows of coin / lattice holes round the window
    for (let r = 0; r < 4; r++) {
      const off = 200 + r * 90;
      for (let k = 0; k < 40 + r * 14; k++) { const a = k / (40 + r * 14) * Math.PI * 2, x = Math.cos(a) * off * .85, y = -40 + Math.sin(a) * off * 1.3; if (r % 2) coin(g, x, y, 11); else cut(g, q => { q.moveTo(x, y - 12); q.lineTo(x + 8, y); q.lineTo(x, y + 12); q.lineTo(x - 8, y); q.closePath(); }); }
    }
    for (let k = 0; k < 14; k++) cloud(g, -300 + (k % 7) * 100, -620 + Math.floor(k / 7) * 1200, 26, k, 1.8, k % 2 ? 1 : -1);
    ink(g, 5, win, D.gold);
  }, { seed: 60, ss: 1 });
}
let CACHE = null;
export function buildSet() {
  if (CACHE) return CACHE;
  const A = {};
  A.plate = plate();
  A.tower = tower(); A.well = well(); A.sun = sun(78); A.sunSmall = sun(46);
  A.oakLeaf = oak(false); A.oakBare = oak(true);
  A.palm1 = palm(300, 1); A.palm2 = palm(240, 5);
  A.stones = [0, 1, 2, 3, 4, 5].map(stone);
  A.hRidge = ridge(2600, 330, D.indigo, 2, { strata: 4 }); A.hRidge2 = ridge(2600, 230, D.teal, 7, { strata: 3, gap: 30 });
  A.gRidge = ridge(2600, 340, D.jade, 4, { strata: 4 }); A.gRidge2 = ridge(2600, 240, D.green, 11, { strata: 3, gap: 30 });
  A.oRidge = ridge(2600, 330, D.orange, 6, { strata: 4 }); A.oRidge2 = ridge(2600, 220, D.crim, 12, { strata: 3 });
  A.dRidge = ridge(2600, 330, D.hide2, 8, { strata: 4, clouds: false, dots: true }); A.dRidge2 = ridge(2600, 230, D.hide, 14, { strata: 3, clouds: false });
  A.gNight = ground(2600, D.indigo, D.wine, { seed: 2 }); A.gGold = ground(2600, D.gold, D.green, { seed: 3 }); A.gGreen = ground(2600, D.jade, D.gold, { seed: 4 });
  A.gDry = ground(2600, D.hide, D.hide2, { seed: 5 }); A.gSunset = ground(2600, D.crim, D.yellow, { seed: 6 });
  A.crack = [0, 1, 2, 3].map(l => crack(2600, l));
  A.houses = [house(220, 200, D.sand, D.indigo, 1, { tier: true }), house(180, 150, D.hide2, D.teal, 2), house(260, 240, D.cream, D.wine, 3, { tier: true }), house(200, 170, D.orange, D.indigo, 4), house(240, 190, D.rust, D.gold, 5)];
  A.road = road(900, 70, 3);
  A.cloudBand = cloudBand(1400, 2); A.cloudBand2 = cloudBand(1400, 5);
  return (CACHE = A);
}
