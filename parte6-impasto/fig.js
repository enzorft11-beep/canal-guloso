// Procedural painted people, ribbons and weather: rebuilt each frame from fixed seeds (paint never boils).
import { KNIFE, BRUSH, DAB, LINE, hex, shade, mixc } from './engine/impasto.js';
import { hash, clamp, lerp, ss } from './common.js';

export const CAST = {
  abrao:  { robe: ['#a8512f', '#7c3a22'], sash: '#2c4f86', cloth: '#ece3cc', skin: '#8a583a', beard: 1, staff: 1 },
  sarai:  { robe: ['#d0a04a', '#a07426'], veil: ['#2f7480', '#1d4c5a'], sash: '#8c3a54', skin: '#98684a' },
  lo:     { robe: ['#6a8442', '#48602c'], cloth: '#6e4a2e', sash: '#d6b45a', skin: '#8e5e3e' },
  servo1: { robe: ['#8a6a4a', '#5e4630'], cloth: '#b89a6a', sash: '#4a3a2a', skin: '#7e5236' },
  servo2: { robe: ['#9a5a4a', '#6a3a30'], cloth: '#4a4a52', sash: '#c8a860', skin: '#86583c' },
  servo3: { robe: ['#5a6a7a', '#3c4a5a'], cloth: '#c8b890', sash: '#8a4a3a', skin: '#8a5a3e' },
  cana1:  { robe: ['#b8402e', '#7a2a22'], cloth: '#2a2a32', sash: '#e8c860', skin: '#7a4c34', stripe: '#f0d8a0' },
  cana2:  { robe: ['#2e6a74', '#1e4852'], cloth: '#c84a30', sash: '#e8c860', skin: '#84563a', stripe: '#e8d0a0' },
  cana3:  { robe: ['#c89a3a', '#8a6420'], cloth: '#3a2a2e', sash: '#6a2a2a', skin: '#7c4e36', stripe: '#6a2a2a' },
};
const R2 = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// feet at (x,y); h = height. o: {who, f=1 facing, phase, walk=0..1, raise=0..1 (arms up), rev, alpha, seed, sil (flat hex), rim (hex), tilt, bow}
export function person(out, x, y, h, o = {}) {
  const C = CAST[o.who || 'abrao'], f = o.f ?? 1, ph = o.phase || 0, wk = o.walk ?? 0, al = o.alpha ?? 1, rev = o.rev || 0, sd = (o.seed || 1) * 31;
  const sil = o.sil ? hex(o.sil) : null, col = (c, k = 1) => shade(sil || hex(c), sil ? 1 : k);
  const bob = wk * Math.abs(Math.sin(ph)) * h * .012, sw = wk * Math.sin(ph) * h * .01, bow = (o.bow || 0) * h;
  const sy = y - h * .79 - bob + bow * .15, hx = x + sw + f * bow * .35, hy = y - h * .895 - bob + bow * .35;
  const P = (o2) => out.push({ rev, alpha: al, ...o2 });
  // legs / feet
  for (const k of [-1, 1]) { const s = Math.sin(ph + (k > 0 ? Math.PI : 0)) * wk; P({ x: x + k * h * .055 + f * s * h * .07, y: y - h * .015 - Math.max(0, -s) * h * .03, ang: 0, len: h * .085, wid: h * .04, c: sil ? col('#000') : hex('#3a2a22'), seed: sd + 1 + k, type: DAB, hgt: .8 }); }
  // robe: tapered panels shoulder -> hem
  const n = 6;
  for (let k = 0; k < n; k++) {
    const u = (k + .5) / n - .5, xs = x + sw + u * h * .26 + f * bow * .25, xh = x + u * h * .4 + Math.sin(ph * 2 + u * 3) * wk * h * .012;
    const ys = sy + h * .02, yh = y - h * .045, ang = Math.atan2(yh - ys, xh - xs), L = Math.hypot(xh - xs, yh - ys);
    const lit = 1.12 - (u * f + .5) * .34;
    P({ x: (xs + xh) / 2, y: (ys + yh) / 2, ang, len: L * 1.04, wid: h * .088, c: col(C.robe[0], lit), c2: col(C.robe[1], lit), seed: sd + 10 + k, type: KNIFE, taper: .35, hgt: 1.0, skew: 0 });
  }
  // hem band + stripes (cananeus)
  P({ x: x + Math.sin(ph * 2) * wk * h * .01, y: y - h * .04, ang: 0, len: h * .4, wid: h * .045, c: col(C.robe[1], .8), seed: sd + 20, type: KNIFE, hgt: .9 });
  if (C.stripe && !sil) for (let k = 0; k < 3; k++) P({ x: x + (k - 1) * h * .1, y: y - h * .32, ang: Math.PI / 2, len: h * .5, wid: h * .018, c: hex(C.stripe), seed: sd + 22 + k, type: KNIFE, alpha: al * .8, hgt: 1.1 });
  // sash
  P({ x: x + sw * .6 + f * bow * .12, y: y - h * .47 + bow * .08, ang: -.04, len: h * .27, wid: h * .045, c: col(C.sash), seed: sd + 30, type: KNIFE, hgt: 1.1 });
  // arms
  const arm = (side, i) => {
    const shx = x + sw + side * h * .125 + f * bow * .28, shy = sy + h * .035;
    let hxp, hyp;
    if (o.raise > 0) { const r = ss(o.raise); hxp = shx + side * h * (.06 + .1 * r); hyp = lerp(y - h * .5, y - h * 1.0, r) + (side * f > 0 ? 0 : h * .02); }
    else if (o.hands === 'front') { hxp = x + f * h * (.14 + .02 * side); hyp = y - h * .5; }
    else { const s = Math.sin(ph + (side > 0 ? Math.PI : 0)) * wk; hxp = shx + side * h * .03 + f * s * h * .06; hyp = y - h * .46 + Math.abs(s) * h * .01; }
    if (o.staffHand === side) { hxp = x + f * h * .2 + sw; hyp = y - h * .52; }
    P({ x: (shx + hxp) / 2, y: (shy + hyp) / 2, ang: Math.atan2(hyp - shy, hxp - shx), len: Math.hypot(hxp - shx, hyp - shy) * 1.12, wid: h * .062, c: col(C.robe[0], 1 - i * .12), c2: col(C.robe[1]), seed: sd + 40 + i, type: KNIFE, taper: .3, hgt: 1.0 });
    P({ x: hxp, y: hyp, ang: 0, len: h * .05, wid: h * .045, c: col(C.skin), seed: sd + 44 + i, type: DAB, hgt: 1.1 });
    return [hxp, hyp];
  };
  const hl = arm(-1, 0), hr = arm(1, 1);
  if (C.staff && o.staff !== false) {
    const [gx, gy] = o.staffHand === -1 ? hl : hr, sx = gx + f * h * .03 + Math.sin(ph) * wk * h * .02;
    P({ x: (gx + sx) / 2, y: (gy - h * .18 + y) / 2 + h * .05, ang: Math.atan2(y - (gy - h * .2), sx - gx), len: (y - gy + h * .2) * 1.0, wid: h * .02, c: sil ? col('#000') : hex('#5a3a22'), c2: sil ? col('#000') : hex('#8a5a34'), seed: sd + 50, type: KNIFE, hgt: 1.0 });
    P({ x: gx - f * h * .01, y: gy - h * .21, ang: 0, len: h * .06, wid: h * .03, c: sil ? col('#000') : hex('#7a5030'), seed: sd + 51, type: DAB, hgt: 1.0 });
  }
  // neck/head
  P({ x: hx, y: hy + h * .075, ang: 0, len: h * .05, wid: h * .05, c: col(C.skin, .85), seed: sd + 55, type: DAB });
  P({ x: hx + f * h * .004, y: hy, ang: 0, len: h * .108, wid: h * .125, c: col(C.skin, 1.05), c2: col(C.skin, .85), seed: sd + 56, type: DAB, hgt: 1.0 });
  if (C.veil) {
    for (const [dx, k, ln] of [[0, 0, .2], [-.05, 1, .3], [.05, 2, .3]]) P({ x: hx + dx * h * f, y: hy - h * .01 + ln * h * .5 * (k ? 1 : 0), ang: k ? Math.PI / 2 : 0, len: h * (k ? ln : .15), wid: h * (k ? .06 : .15), c: col(C.veil[0], 1.05 - k * .08), c2: col(C.veil[1]), seed: sd + 60 + k, type: KNIFE, hgt: 1.2 });
    P({ x: hx + f * h * .03, y: hy + h * .01, ang: 0, len: h * .05, wid: h * .06, c: col(C.skin), seed: sd + 64, type: DAB });
  } else {
    P({ x: hx, y: hy - h * .035, ang: -.05 * f, len: h * .17, wid: h * .085, c: col(C.cloth, 1.05), c2: col(C.cloth, .85), seed: sd + 61, type: KNIFE, hgt: 1.25 });
    for (const s of [-1, 1]) P({ x: hx + s * h * .065, y: hy + h * .02, ang: Math.PI / 2, len: h * .11, wid: h * .04, c: col(C.cloth, .8), seed: sd + 62 + s, type: KNIFE, hgt: 1.1 });
    if (C.beard) {
      const wc = sil ? col('#000') : hex('#f4f0e8'), wc2 = sil ? col('#000') : hex('#cfc8be');
      P({ x: hx + f * h * .01, y: hy + h * .055, ang: Math.PI / 2, len: h * .085, wid: h * .075, c: wc, c2: wc2, seed: sd + 66, type: KNIFE, taper: .5, hgt: 1.2 });
      P({ x: hx - f * h * .02, y: hy + h * .075, ang: Math.PI / 2, len: h * .06, wid: h * .045, c: wc2, seed: sd + 67, type: DAB, hgt: 1.2 });
    }
  }
  if (!sil && h > 300) { P({ x: hx + f * h * .034, y: hy - h * .004, ang: 0, len: h * .016, wid: h * .012, c: hex('#241812'), seed: sd + 70, type: DAB }); }
  // rim light on the lit side (backlit sunrise etc.)
  if (o.rim) { const rc = hex(o.rim); for (const [yy, xx, ln] of [[.7, .12, .5], [.5, .15, .35], [.9, .045, .12]]) P({ x: x + f * h * xx + sw, y: y - h * yy, ang: Math.PI / 2, len: h * ln, wid: h * .018, c: rc, c2: shade(rc, .8), seed: sd + 80 + yy, type: KNIFE, alpha: al * .9, hgt: 1.2 }); }
  return { hand: [hl, hr], head: [hx, hy] };
}

// gold knife ribbon along path(u): laid progressively from t0 over dur, optional hold/fade
export function ribbon(out, path, t, t0, dur, { cols = ['#f8c850', '#f0a030', '#ffdf80'], wid = 40, n = 28, hold = 99, fade = .8, alpha = 1, seed = 1, drip = 0, type = BRUSH } = {}) {
  if (t < t0) return;
  for (let k = 0; k < n; k++) {
    const u0 = k / n, u1 = (k + 1) / n, ta = t0 + u0 * dur; if (t < ta) break;
    const age = t - ta, a = alpha * clamp(1 - (age - hold) / fade); if (a <= .01) continue;
    const g = clamp((t - ta) / (dur / n)), [xa, ya] = path(u0), [xb, yb] = path(u0 + (u1 - u0) * g);
    const w = wid * Math.sin(Math.PI * clamp(.06 + u0 * .94)) * .95 + 3;
    out.push({ x: (xa + xb) / 2, y: (ya + yb) / 2 + drip * age * age * 20, ang: Math.atan2(yb - ya, xb - xa), len: Math.hypot(xb - xa, yb - ya) * 1.9 + w * .6, wid: w, c: hex(cols[k % cols.length]), c2: hex(cols[(k + 1) % cols.length]), seed: seed * 50 + k, type, alpha: a, hgt: 1.3 });
  }
}
export const bez = (a, b, c, d, u) => { const v = 1 - u; return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]; };

// stars that light up one by one (plate coords); each pops with a small overshoot
export function stars(out, t, { x0, x1, y0, y1, n = 110, t0 = 0, dur = 4, seed = 5, size = 1, col = '#ffe9a8', all = 0 }) {
  for (let i = 0; i < n; i++) {
    const ta = t0 + hash(i * 3.7 + seed) * dur; const a = all ? 1 : clamp((t - ta) / .35); if (a <= 0) continue;
    const pop = a < 1 ? 1 + .9 * Math.sin(a * Math.PI) : 1, tw = .8 + .2 * Math.sin(t * 2 + i * 1.7);
    const x = lerp(x0, x1, hash(i * 5.1 + seed)), y = lerp(y0, y1, Math.pow(hash(i * 9.3 + seed), 1.15));
    const r = (5 + hash(i + seed) * 11) * size * pop, c = hex(col);
    out.push({ x, y, ang: 0, len: r * 2, wid: r * 2, c, c2: [1, 1, .9], seed: i + seed, type: DAB, alpha: tw, hgt: 1.5 });
    if (r > 9 * size) { out.push({ x, y, ang: 0, len: r * 4.4, wid: r * .7, c, seed: i + 200, type: KNIFE, alpha: .6 * tw, hgt: 1.2 }); out.push({ x, y, ang: Math.PI / 2, len: r * 4.4, wid: r * .7, c, seed: i + 300, type: KNIFE, alpha: .6 * tw, hgt: 1.2 }); }
  }
}
// dust puffs / motes in a rectangle (screen or plate coords)
export function motes(out, t, { x0, x1, y0, y1, n = 30, col = '#f6d890', alpha = .5, seed = 2, size = 6, rise = 18 }) {
  for (let i = 0; i < n; i++) {
    const ph = (t * .12 + hash(i * 1.9 + seed)) % 1, x = lerp(x0, x1, hash(i * 7.7 + seed)) + Math.sin(t * .8 + i) * 14, y = lerp(y1, y0, ph);
    out.push({ x, y, ang: 0, len: size * (.6 + hash(i) * .8), wid: size * (.6 + hash(i) * .8), c: hex(col), seed: i + seed, type: DAB, alpha: alpha * Math.sin(Math.PI * ph), hgt: .8 });
  }
}
