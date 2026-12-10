// Parte 6 · Abrão — woodcut art kit: terrain, people, heads, hands, sky. Everything is carved by code (Lemo-Opuscar engine, MIT).
import * as WC from './engine/index.js';
import { mulberry, clamp } from '/core/lib.js';
const { shape, cutAlong, hatch, flecks, rays, drawStrokes, spline, Region, light, dirAngle, dirContour, mkStroke, offsetPoly, ellipse } = WC;
export { WC };

export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const T2 = t => Math.floor(t * 12 + 1e-6) / 12;       // characters live on twos
export const LT = light(.6, -.55, .22);                       // grazing light (z≈.2: flat areas stay black)
export const LTOP = light(0, -1, .25);

export function blob(cx, cy, rx, ry, n = 36, j = .07, seed = 1) {
  const r = mulberry(seed), out = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (r() - .5) * 2 * j; out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return out;
}
// polyline y at x (x increasing)
export function yAt(P, x) {
  let lo = 0, hi = P.length - 1; if (x <= P[0][0]) return P[0][1]; if (x >= P[hi][0]) return P[hi][1];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] <= x) lo = m; else hi = m; }
  const f = (x - P[lo][0]) / Math.max(1e-6, P[hi][0] - P[lo][0]); return P[lo][1] + (P[hi][1] - P[lo][1]) * f;
}
// carved terrain: ridge control points (x increasing) down to `bottom`. Light from the right-top; tone fades with depth below the ridge.
export function terrain(ctrl, bottom, o = {}) {
  const P = spline(ctrl, 5), poly = [...P, [P[P.length - 1][0], bottom], [P[0][0], bottom]];
  const depth = o.depth ?? 130, base = o.base ?? .95, sunDir = o.sun ?? 1;
  const tone = () => (x, y) => {
    const ry = yAt(P, x), d = y - ry, sl = (yAt(P, x + 10) - yAt(P, x - 10)) / 20;
    const lit = clamp(.55 - sunDir * sl * 1.4, .1, 1);
    return clamp(base * Math.exp(-Math.max(0, d) / depth) * (.55 + .7 * lit) + (o.floor ?? 0));
  };
  const S = shape([poly], { sp: o.sp ?? 10, wmax: o.wmax ?? (o.sp ?? 10) * .9, lo: o.lo ?? .12, hi: o.hi ?? .92, tone, dir: o.dir ?? dirAngle(o.angle ?? -.06), halo: o.halo ?? 5, seg: o.seg ?? [70, 220], gap: o.gap ?? [2, 9], reveal: o.reveal, seed: o.seed ?? 1, res: o.res ?? 4, jit: o.jit ?? .25 });
  S.ridge = P; S.poly = poly; return S;
}
// a white (carved) region with black cuts left standing: sky, light columns
export function brightRegion(polys, o = {}) {
  return shape(polys, { white: true, sp: o.sp ?? 12, wmax: o.wmax ?? 6, lo: o.lo ?? .2, hi: o.hi ?? .9, tone: o.tone || (() => () => .35), dir: o.dir ?? dirAngle(o.angle ?? 0), halo: 0, seg: o.seg ?? [90, 300], gap: o.gap ?? [2, 12], seed: o.seed ?? 2, res: o.res ?? 5, reveal: o.reveal, fill: true, jit: .3 });
}
// day sky: black block carved with long wide cuts that almost merge near the horizon, thin black streaks where wood stays
export function skySlab(g, x0, y0, x1, y1, o = {}) {
  if (!skySlab.c) skySlab.c = new Map();
  const key = [x0, y0, x1, y1, o.sp, o.seed, o.top, o.bot].join(',');
  let S = skySlab.c.get(key);
  if (!S) {
    const reg = new Region([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], { res: 6 });
    const top = o.top ?? .5, bot = o.bot ?? .98;
    S = hatch(reg, { dir: dirAngle(o.angle ?? .02), tone: (x, y) => lerp(top, bot, clamp((y - y0) / (y1 - y0))) + (Math.sin(x * .004 + y * .01) * .04), sp: o.sp ?? 13, wmax: (o.sp ?? 13) * .96, lo: .1, hi: .95, seg: [180, 520], gap: [2, 14], seed: o.seed ?? 4, jit: .35, reveal: o.reveal });
    skySlab.c.set(key, S);
  }
  g.fillStyle = '#000'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  return S;
}
export function stars(n, box, seed = 3, o = {}) {
  const r = mulberry(seed), [x0, y0, x1, y1] = box, pts = [];
  for (let i = 0; i < n; i++) pts.push([x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), (o.r0 ?? 2.2) + r() * r() * (o.r1 ?? 6)]);
  const S = flecks(pts, { seed: seed + 1, angle: 1.2 });
  S.forEach((s, i) => { s.t0 = (o.t0 ?? 0) + (o.span ?? 1) * (o.order ? o.order(pts[i]) : r()); s.dur = .1 + r() * .12; });
  return S;
}
// glinting 4-point star made of two knife cuts
export function glint(x, y, r, t0 = 0, seed = 1) {
  const a = mkStroke([[x - r, y], [x, y], [x + r, y]], [1, 4.5, 1], { kind: 'k', seed }), b = mkStroke([[x, y - r * 1.3], [x, y], [x, y + r * 1.3]], [1, 4.5, 1], { kind: 'k', seed: seed + 3 });
  a.t0 = b.t0 = t0; a.dur = b.dur = .14; return [a, b];
}

// ------------------------------------------------------------------ heads (skin carved white, features left black)
// kind: abrao (white hair + long beard) · sarai (veil) · lo (young, dark hair) · servo (headcloth) · canaanite (bare head, short beard)
export function buildHead(kind, R, seed = 1) {
  const sp = clamp(R * .17, 2.4, 13), part = {};
  const face = ellipse(0, 0, R * .78, R * .98, 36, .1).map(([x, y], i) => [x * (y > 0 ? 1 - .12 * (y / R) : 1), y]);
  part.face = shape([face], { white: true, light: light(.55, -.5, .65), R: R * .9, k: 1.1, amb: .12, sp: sp * 1.1, wmax: sp * .8, lo: .25, hi: .95, halo: 0, dir: dirAngle(1.1), seg: [R * .3, R * .8], seed: seed + 1, res: R > 90 ? 3 : 1, fill: true, jit: .2 });
  const hairBlack = (poly, dirA, extra = {}) => shape([poly], { sp: sp * 1.05, wmax: sp * .85, lo: .1, hi: .95, tone: () => () => extra.tone ?? .75, dir: dirAngle(dirA), halo: Math.max(1.6, R * .06), seg: [R * .5, R * 1.6], gap: [1, 4], seed: seed + 5, res: R > 90 ? 3 : 1, jit: .2, fill: true });
  if (kind === 'abrao') {
    part.hair = hairBlack(spline([[-R * .95, R * .1], [-R * 1.0, -R * .5], [-R * .6, -R * 1.12], [0, -R * 1.22], [R * .6, -R * 1.12], [R * 1.0, -R * .5], [R * .95, R * .1], [R * .72, -R * .35], [R * .3, -R * .66], [-R * .3, -R * .68], [-R * .72, -R * .35]], 3 * (R / 30 + .5), true), 1.57, { tone: .8 });
    part.beard = hairBlack(spline([[-R * .8, R * .2], [-R * .78, R * .75], [-R * .45, R * 1.5], [0, R * 2.0], [R * .45, R * 1.5], [R * .78, R * .75], [R * .8, R * .2], [R * .42, R * .52], [R * .15, R * .42], [-R * .15, R * .42], [-R * .42, R * .52]], 3 * (R / 30 + .5), true), 1.57, { tone: .85 });
  } else if (kind === 'sarai') {
    part.veil = hairBlack(spline([[-R * 1.05, R * .3], [-R * 1.1, -R * .5], [-R * .55, -R * 1.2], [0, -R * 1.3], [R * .55, -R * 1.2], [R * 1.1, -R * .5], [R * 1.05, R * .3], [R * 1.35, R * 1.7], [0, R * 1.85], [-R * 1.35, R * 1.7]], 3 * (R / 30 + .5), true), 1.4, { tone: .6 });
  } else if (kind === 'lo') {
    part.hair = hairBlack(spline([[-R * .86, R * .05], [-R * .92, -R * .55], [-R * .5, -R * 1.05], [0, -R * 1.1], [R * .5, -R * 1.05], [R * .92, -R * .55], [R * .86, R * .05], [R * .66, -R * .45], [R * .2, -R * .6], [-R * .2, -R * .62], [-R * .66, -R * .45]], 3 * (R / 30 + .5), true), .2, { tone: .5 });
  } else if (kind === 'servo' || kind === 'serva') {
    part.hair = hairBlack(spline([[-R * .98, R * .55], [-R * 1.02, -R * .45], [-R * .55, -R * 1.1], [0, -R * 1.2], [R * .55, -R * 1.1], [R * 1.02, -R * .45], [R * .98, R * .55], [R * .6, R * .1], [R * .62, -R * .38], [0, -R * .5], [-R * .62, -R * .38], [-R * .6, R * .1]], 3 * (R / 30 + .5), true), 1.2, { tone: .45 });
  } else {  // canaanite: bare head, short dark hair and beard
    part.hair = hairBlack(spline([[-R * .86, 0], [-R * .9, -R * .6], [-R * .4, -R * 1.02], [R * .4, -R * 1.02], [R * .9, -R * .6], [R * .86, 0], [R * .5, -R * .5], [-R * .5, -R * .5]], 3 * (R / 30 + .5), true), .3, { tone: .3 });
    part.beard = hairBlack(spline([[-R * .78, R * .3], [-R * .6, R * .9], [0, R * 1.12], [R * .6, R * .9], [R * .78, R * .3], [R * .4, R * .55], [-R * .4, R * .55]], 3 * (R / 30 + .5), true), 1.57, { tone: .4 });
  }
  const eyeW = Math.max(1.4, R * .085);
  // g: mask ctx, t: reveal time, (x,y): head centre, o: {look:-1..1, blink:0..1, down:0..1, tilt}
  part.draw = (g, t, x, y, o = {}) => {
    g.save(); g.translate(x, y); if (o.tilt) g.rotate(o.tilt);
    if (part.veil) part.veil.draw(g, t);
    // keep-line behind the skin so the white face never melts into black parts
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, R * .78 + R * .08 + 1, R * .98 + R * .08 + 1, 0, 0, 6.3); g.fill();
    part.face.draw(g, t);
    // features
    const lk = (o.look ?? 0) * R * .08, dy = (o.down ?? 0) * R * .05, bl = o.blink ?? 0;
    g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineCap = 'round';
    for (const sx of [-1, 1]) {
      const ex = sx * R * .33 + lk * .6, ey = -R * .12 + dy;
      if (bl > .5) { g.lineWidth = eyeW * .9; g.beginPath(); g.moveTo(ex - R * .15, ey + 1); g.quadraticCurveTo(ex, ey + R * .06, ex + R * .15, ey + 1); g.stroke(); }
      else { g.beginPath(); g.ellipse(ex + lk * .3, ey, R * .115, R * .062, 0, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk * .3 - R * .035, ey - R * .018, Math.max(.7, R * .018), 0, 6.3); g.fill(); g.fillStyle = '#000'; }
      g.lineWidth = Math.max(1.5, R * .075); g.beginPath(); g.moveTo(sx * R * .62, -R * .32 + dy * .4); g.quadraticCurveTo(sx * R * .35, -R * .43 + dy * .4 - (o.brow ?? 0) * R * .06, sx * R * .1, -R * .3 + dy * .4); g.stroke();
    }
    g.lineWidth = Math.max(1.3, R * .06); g.beginPath(); g.moveTo(R * .03, -R * .12); g.quadraticCurveTo(R * .14, R * .18, -R * .02, R * .3); g.stroke();   // nose
    if (kind !== 'abrao' || o.mouth) { g.lineWidth = Math.max(1.3, R * .06); g.beginPath(); g.moveTo(-R * .2, R * .56); g.quadraticCurveTo(0, R * (.6 + (o.smile ?? 0) * .06), R * .2, R * .56); g.stroke(); }
    if (part.hair) part.hair.draw(g, t);
    if (part.beard) { part.beard.draw(g, t); }
    g.restore();
  };
  return part;
}

// ------------------------------------------------------------------ people (full figure, feet at (0,0), height 300 up)
const HH = 300, FIG = {};
const PARAM = {
  abrao: { hw: 68, sw: 38, hd: 27, cloak: 1 }, sarai: { hw: 64, sw: 33, hd: 25, cloak: 1 }, lo: { hw: 54, sw: 35, hd: 25, cloak: 0 },
  servo: { hw: 54, sw: 34, hd: 25, cloak: 0 }, serva: { hw: 58, sw: 31, hd: 24, cloak: 0 }, canaanite: { hw: 48, sw: 36, hd: 25, cloak: 0 },
};
export function person(kind) {
  if (FIG[kind]) return FIG[kind];
  const p = PARAM[kind], H = HH, sd = { abrao: 11, sarai: 21, lo: 31, servo: 41, serva: 51, canaanite: 61 }[kind];
  const sh = kind === 'canaanite' ? .82 : 1;   // shorter tunic
  const pts = [[-p.sw * .45, -H * .80], [-p.sw * 1.0, -H * .73], [-p.sw * 1.18, -H * .55], [-p.hw * .92, -H * .27 * sh], [-p.hw, -4], [-p.hw * .4, 3], [p.hw * .4, 3], [p.hw, -4], [p.hw * .92, -H * .27 * sh], [p.sw * 1.18, -H * .55], [p.sw * 1.0, -H * .73], [p.sw * .45, -H * .80]];
  const poly = spline(pts, 4, true);
  const robe = shape([poly], { light: LT, R: 24, k: .95, amb: .04, sp: 6.5, wmax: 5.5, lo: .22, hi: .95, dir: dirAngle(1.45), halo: 5.5, seg: [34, 120], gap: [1, 5], seed: sd, res: 1.5, jit: .18 });
  // cloak (Abrão/Sarai): a heavier mantle over the shoulders, its edge cut as a long diagonal
  let mant = null;
  if (p.cloak) { const mp = spline([[-p.sw * 1.05, -H * .76], [p.sw * 1.05, -H * .76], [p.sw * 1.25, -H * .5], [p.hw * .7, -H * .16], [-p.hw * .3, -H * .12], [-p.sw * 1.25, -H * .5]], 4, true); mant = shape([mp], { light: LT, R: 22, k: 1, amb: .04, sp: 6, wmax: 5, lo: .22, hi: .95, dir: dirAngle(1.2), halo: 3, seg: [30, 100], gap: [1, 5], seed: sd + 3, res: 1.5 }); }
  const head = buildHead(kind, p.hd, sd);
  // belt line (knife) for servants and Ló
  const belt = (kind === 'lo' || kind === 'servo' || kind === 'canaanite') ? cutAlong([[-p.sw * 1.08, -H * .46], [0, -H * .43], [p.sw * 1.08, -H * .46]], { w: 3, kind: 'k', seg: [60, 80], gap: [0, 1], seed: sd }) : null;
  // feet
  const foot = shape([ellipse(0, 0, 13, 6, 14)], { sp: 20, lo: 2, halo: 2.4, seed: 2, res: 1 });
  FIG[kind] = { kind, robe, mant, head, belt, foot, p, H };
  return FIG[kind];
}
// draw a figure. o: {x,y,s,flip,walk(0|1),ph,sway,pose:'stand'|'sit'|'kneel',back,look,staff,arms,load,t}
export function drawPerson(g, f, t, o) {
  const s = o.s ?? 1, fl = o.flip ? -1 : 1, ph = o.ph ?? 0, wk = o.walk ? 1 : 0, tt = T2(t);
  const bob = wk ? Math.abs(Math.sin((tt * 2.3 + ph) * Math.PI)) * 5 : (o.breathe ? Math.sin(tt * 3 + ph) * 1.3 : 0);
  const sw = wk ? Math.sin((tt * 2.3 + ph) * Math.PI) * .035 : (o.sway ?? 0);
  const pose = o.pose || 'stand', ky = pose === 'sit' ? .56 : pose === 'kneel' ? .66 : 1;
  g.save(); g.translate(o.x, o.y); g.scale(fl * s, s);
  if (wk) { g.translate(0, -bob); }
  // legs / feet
  if (wk) { const k = Math.sin((tt * 2.3 + ph) * Math.PI); for (const d of [-1, 1]) { g.save(); g.translate(d * 15 + d * k * 14, -2 + (d * k > 0 ? -5 : 0)); f.foot.draw(g, 1e9); g.restore(); } }
  g.save(); g.transform(1, 0, sw + (o.lean ?? 0), ky, 0, 0);
  f.robe.draw(g, 1e9); if (f.mant) f.mant.draw(g, 1e9); if (f.belt) drawStrokes(g, f.belt, { t: 1e9, color: '#fff' });
  g.restore();
  const hx = (o.lean ?? 0) * -H_(f, ky) * 0 + sw * -H_(f, ky), hy = -f.H * .86 * ky - (pose === 'kneel' ? 0 : 0);
  if (o.back) { // seen from behind: dark head mass, hair carved in curved white cuts
    g.save(); g.translate(hx, hy); const hr = f.p.hd, white = f.kind === 'abrao' || f.kind === 'sarai' && false; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, hr * 1.1 + 3.4, 0, 6.3); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, hr * 1.1, 0, 6.3); g.fill();
    g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = f.kind === 'abrao' ? 2.6 : 2; const n = f.kind === 'abrao' ? 8 : 4;
    for (let k = 0; k < n; k++) { const xx = (-.7 + 1.4 * (k + .5) / n) * hr; g.beginPath(); g.moveTo(xx, -hr * .55 + Math.abs(xx) * .3); g.lineTo(xx * 1.05, hr * (.45 + (k % 2) * .25)); g.stroke(); }
    g.beginPath(); g.moveTo(-hr * .9, -hr * .1); g.lineTo(hr * .9, -hr * .1); g.lineWidth = 1.5; if (f.kind !== 'abrao') g.stroke();
    g.restore();
  } else f.head.draw(g, 1e9, hx, hy, { look: (o.look ?? 0) * fl, blink: o.blink, down: o.down, tilt: o.tilt });
  if (o.staff) {  // white (cut) staff with a crook, planted at the hand
    const sx = (o.staffX ?? f.p.sw * 1.2) , top = -f.H * (o.staffH ?? .86) * ky;
    const lean = wk ? Math.sin((tt * 2.3 + ph) * Math.PI) * 5 : 0;
    g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 6.5; g.beginPath(); g.moveTo(sx + lean, 2); g.lineTo(sx + 2, top + 12); g.quadraticCurveTo(sx + 2, top - 6, sx + 14, top - 2); g.stroke();
    g.strokeStyle = '#000'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(sx + lean + 1, -10); g.lineTo(sx + 3, top + 14); g.stroke();
  }
  if (o.arms) {   // raised arms: two sleeves with white keep-lines, hands carved white
    const a = o.arms; g.lineCap = 'round';
    for (const d of [-1, 1]) {
      const sx0 = d * f.p.sw * .95, sy0 = -f.H * .72 * ky, ex = d * (f.p.sw * 1.0 + 34 * a), ey = sy0 - 74 * a - 8;
      g.strokeStyle = '#fff'; g.lineWidth = 19; g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(ex, ey); g.stroke();
      g.strokeStyle = '#000'; g.lineWidth = 14; g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(ex, ey); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey - 4, 6.2, 0, 6.3); g.fill();
    }
  }
  if (o.load) { // bundle on the back
    g.save(); g.translate(-f.p.sw * 1.1, -f.H * .66 * ky); const b = shape([blob(0, 0, 38, 30, 20, .12, 5)], { light: LT, sp: 6, wmax: 4.5, halo: 3, seed: 8, res: 1.5, lo: .2 }); b.draw(g, 1e9); g.restore();
  }
  g.restore();
}
const H_ = (f, ky) => f.H * ky;

// ------------------------------------------------------------------ animals
const ANI = {};
export function animal(kind) {
  if (ANI[kind]) return ANI[kind];
  if (kind === 'sheep') {
    const body = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283; body.push([Math.cos(a) * (40 + (k % 2) * 5), -42 + Math.sin(a) * (27 + (k % 2) * 4)]); }
    const wool = shape([body], { white: true, sp: 5.5, wmax: 3.6, lo: .2, hi: .95, tone: () => (x, y) => clamp(.35 + (x + 40) / 160 + (y + 42) / 150), dir: dirContour, halo: 0, seg: [14, 40], gap: [1, 3], seed: 5, res: 1.5, fill: true });
    const head = shape([spline([[38, -62], [58, -66], [72, -52], [74, -36], [60, -30], [44, -38]], 3, true)], { sp: 20, lo: 2, halo: 3, seed: 2, res: 1 });
    const legs = shape([[[-28, -18], [-22, -18], [-22, 0], [-28, 0]], [[-12, -18], [-6, -18], [-6, 0], [-12, 0]], [[14, -18], [20, -18], [20, 0], [14, 0]], [[28, -18], [34, -18], [34, 0], [28, 0]]], { sp: 20, lo: 2, halo: 2.4, seed: 3, res: 1 });
    ANI[kind] = { draw(g) { legs.draw(g, 1e9); wool.draw(g, 1e9); g.fillStyle = '#000'; g.beginPath(); g.ellipse(46, -62, 9, 5, 0.9, 0, 6.3); g.fill(); head.draw(g, 1e9); } };
    return ANI[kind];
  }
  const poly = spline([[-70, -84], [-60, -98], [-20, -102], [30, -100], [52, -110], [66, -134], [72, -152], [70, -176], [79, -154], [87, -178], [93, -150], [102, -128], [114, -112], [112, -98], [94, -94], [80, -96], [70, -80], [62, -60], [58, -4], [46, -4], [44, -60], [-2, -60], [-4, -4], [-18, -4], [-22, -60], [-44, -60], [-50, -4], [-64, -4], [-68, -62], [-80, -76]], 3, true);
  ANI[kind] = shape([poly], { light: LT, R: 20, k: 1, amb: .05, sp: 6, wmax: 5, lo: .22, hi: .95, dir: dirAngle(1.35), halo: 4.5, seg: [20, 70], gap: [1, 4], seed: 77, res: 1.5, jit: .3 });
  return ANI[kind];
}
export function drawAnimal(g, A, t, o) {
  const tt = T2(t), bob = o.walk ? Math.abs(Math.sin((tt * 2 + (o.ph || 0)) * Math.PI)) * 3 : 0;
  g.save(); g.translate(o.x, o.y - bob); g.scale((o.flip ? -1 : 1) * (o.s ?? 1), o.s ?? 1); A.draw(g, 1e9); g.restore();
}

// ------------------------------------------------------------------ hands (close-up): skin carved white, fingers kept by black lines
export function hand(g, x, y, ang, s, o = {}) {
  // palm + 4 fingers + thumb as thick capsules; black underlay gives the keep-lines between white parts
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  const curl = o.curl ?? 0;   // 0 open .. 1 closed
  const fingers = [[-34, -30, 74], [-12, -44, 90], [12, -44, 86], [34, -30, 68]];
  const draw = (col, add) => {
    g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = 62 + add; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -8); g.stroke();        // palm
    g.beginPath(); g.ellipse(0, 6, 40 + add / 2, 44 + add / 2, 0, 0, 6.3); g.fill();
    for (const [fx, fy, L] of fingers) { g.lineWidth = 21 + add; g.beginPath(); g.moveTo(fx, fy + 20); g.quadraticCurveTo(fx + curl * 6, fy - L * (1 - curl * .5), fx + curl * 24, fy - L * (1 - curl * .72) + curl * 40); g.stroke(); }
    g.lineWidth = 23 + add; g.beginPath(); g.moveTo(-34, 14); g.quadraticCurveTo(-64, -4, -66 + curl * 22, -32 + curl * 12); g.stroke();   // thumb
  };
  draw('#000', 8); draw('#fff', 0);
  // knife lines: knuckles and palm creases carved black
  g.strokeStyle = '#000'; g.lineWidth = 2.6;
  for (const [fx, fy] of fingers) { g.beginPath(); g.moveTo(fx - 8, fy + 18); g.quadraticCurveTo(fx, fy + 15, fx + 8, fy + 18); g.stroke(); }
  g.beginPath(); g.moveTo(-24, 22); g.quadraticCurveTo(0, 36, 26, 18); g.stroke();
  g.beginPath(); g.moveTo(-34, 4); g.quadraticCurveTo(-14, 18, -6, 34); g.stroke();
  g.restore();
}
// carved stone: rounded blob lit from the top right, form-following cuts
export function stone(cx, cy, rx, ry, seed, o = {}) {
  return shape([blob(cx, cy, rx, ry, 30, .1, seed)], { light: light(.5, -.7, .6), R: Math.min(rx, ry) * 1.1, k: 1.05, amb: .05, sp: o.sp ?? 9, wmax: (o.sp ?? 9) * .9, lo: .15, hi: .95, halo: o.halo ?? 5, seg: [30, 120], gap: [1, 4], seed, res: 2, reveal: o.reveal });
}
