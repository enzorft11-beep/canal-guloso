// Parte 9 (Gn 14): quatro reis, 318 homens, Melquisedeque. Xilogravura: black block, white cuts, one colour plate per print.
import { begin, end, m, c } from './stage.js';
import { WC, ease, lerp, T2, LT, blob, terrain, skySlab, stars, glint, person, drawPerson, animal, drawAnimal, stone, hand } from './art.js';
import { clamp, mulberry } from '/core/lib.js';
const { shape, cutAlong, flecks, rays, drawStrokes, spline, plate: plateFill, ellipse } = WC;
const store = {}, once = (k, f) => store[k] || (store[k] = f());
const PI = Math.PI;
const wholePlate = () => plateFill(c, [[[-1600, -1600], [2800, -1600], [2800, 2800], [-1600, 2800]]], 1);
const sky = (x0, y0, x1, y1, o) => { const S = skySlab(m, x0, y0, x1, y1, o); drawStrokes(m, S, { t: 1e9, color: '#fff' }); };
const W_ = '#fff', K_ = '#000';

// ---- little helpers drawn straight on the block (white = cut)
function house(g, x, y, w, h, o = {}) {
  g.save(); g.translate(x, y); g.fillStyle = W_; g.fillRect(-w / 2 - 3, -h - 3, w + 6, h + 3); g.fillStyle = K_; g.fillRect(-w / 2, -h, w, h);
  g.strokeStyle = W_; g.lineCap = 'round'; g.lineWidth = Math.max(1.3, w * .022); const r = mulberry(o.seed ?? 1);
  for (let k = 0; k < (o.hatch ?? 6); k++) { const yy = -h + 6 + r() * (h - 14); g.beginPath(); g.moveTo(w / 2 - 6 - r() * w * .3, yy); g.lineTo(w / 2 - 4, yy + r() * 3); g.stroke(); }
  g.beginPath(); g.moveTo(-w / 2 + 3, -h + 4); g.lineTo(w / 2 - 3, -h + 3); g.stroke();
  if (o.door !== false) { g.fillStyle = W_; g.beginPath(); g.moveTo(-w * .14, 0); g.lineTo(-w * .14, -h * .45); g.quadraticCurveTo(0, -h * .62, w * .14, -h * .45); g.lineTo(w * .14, 0); g.fill(); g.fillStyle = K_; g.beginPath(); g.moveTo(-w * .09, 0); g.lineTo(-w * .09, -h * .42); g.quadraticCurveTo(0, -h * .56, w * .09, -h * .42); g.lineTo(w * .09, 0); g.fill(); }
  g.restore();
}
function banner(g, x, y, h, k = 0, t = 0) {   // pole + flag, white cut on black, flag ripples on twos
  const f = Math.sin(T2(t) * 5 + k) * 6;
  g.save(); g.strokeStyle = W_; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
  g.fillStyle = W_; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + 50, y - h + 14 + f, x + 100, y - h + 6 - f); g.lineTo(x + 92, y - h + 50 - f); g.quadraticCurveTo(x + 48, y - h + 58 + f, x, y - h + 64); g.fill();
  g.strokeStyle = K_; g.lineWidth = 4; for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(x + 14, y - h + 18 + q * 13); g.lineTo(x + 70 - q * 8, y - h + 20 + q * 12 + f * .3); g.stroke(); }
  g.beginPath(); g.arc(x, y - h - 6, 7, 0, 6.3); g.fillStyle = W_; g.fill(); g.restore();
}
function mini(g, x, y, s, k = 0) {   // a tiny soldier-servant: white halo, black body, headcloth
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = W_; g.beginPath(); g.moveTo(-15, 2); g.lineTo(-11, -52); g.quadraticCurveTo(0, -66, 11, -52); g.lineTo(15, 2); g.fill();
  g.fillStyle = K_; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-8, -48); g.quadraticCurveTo(0, -58, 8, -48); g.lineTo(11, 0); g.fill();
  g.fillStyle = W_; g.beginPath(); g.arc(0, -50, 7.5, 0, 6.3); g.fill(); g.fillStyle = K_; g.beginPath(); g.arc(0, -49, 5, 0, 6.3); g.fill();
  g.strokeStyle = W_; g.lineWidth = 3.4; g.beginPath(); g.moveTo(14 + (k % 3), 0); g.lineTo(14 + (k % 3), -70); g.stroke(); g.restore();
}
function crown(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = K_; g.strokeStyle = W_; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-20, -22); g.lineTo(-10, -12); g.lineTo(0, -28); g.lineTo(10, -12); g.lineTo(20, -22); g.lineTo(18, 0); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = W_; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -6); g.lineTo(14, -6); g.stroke(); g.restore(); }
function tentW(g, x, y, w, h) { g.save(); g.translate(x, y); g.fillStyle = W_; g.beginPath(); g.moveTo(-w / 2 - 4, 3); g.lineTo(0, -h - 5); g.lineTo(w / 2 + 4, 3); g.fill(); g.fillStyle = K_; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(0, -h); g.lineTo(w / 2, 0); g.fill(); g.fillStyle = W_; g.beginPath(); g.moveTo(-w * .1, 0); g.lineTo(0, -h * .5); g.lineTo(w * .1, 0); g.fill(); g.restore(); }
function oakTree(B, key, cx, base, sc) {
  const r = mulberry(7), cr = []; for (let k = 0; k < 56; k++) { const a = k / 56 * 6.283, rr = 1 + .2 * Math.sin(5 * a + 1) + .1 * Math.sin(9 * a) + (r() - .5) * .05; cr.push([cx + Math.cos(a) * 260 * sc * rr, base - 330 * sc + Math.sin(a) * 170 * sc * rr]); }
  B[key + 'c'] = shape([cr], { sp: 11, wmax: 9.5, lo: .08, hi: .95, tone: () => (x, y) => clamp(.9 - (y - (base - 520 * sc)) / (330 * sc) + .22 * Math.sin(x * .05 + y * .045)), dir: (x, y) => Math.sin(x * .035) * 1.3 + Math.cos(y * .04) * 1.1, halo: 6, seg: [20, 70], gap: [1, 6], seed: 6, res: 3, jit: .4 });
  B[key + 't'] = shape([[[cx - 40 * sc, base], [cx - 22 * sc, base - 150 * sc], [cx - 30 * sc, base - 230 * sc], [cx + 24 * sc, base - 230 * sc], [cx + 18 * sc, base - 150 * sc], [cx + 44 * sc, base]]], { light: LT, R: 30, k: 1, amb: .06, sp: 8, wmax: 6.5, lo: .2, dir: WC.dirAngle(1.5), halo: 5, seg: [40, 140], seed: 8, res: 2 });
  B[key + 'p'] = cr;
}

// ---------------------------------------------------------------- 0 / 14: night, four banners on the horizon, Abrão from behind
function nightBanners() {
  return once('nb', () => {
    const B = {};
    B.ray1 = rays(500, -170, { n: 26, r0: 60, r1: [1200, 1700], w: 30, jit: .85, bend: .025, a0: .5, a1: PI - .5, seed: 14, kind: 'u', reveal: { t0: -.7, t1: 1.7, jit: .6 } });
    B.ray2 = rays(500, -170, { n: 70, r0: 60, r1: [700, 1400], w: 8, jit: .9, bend: .02, a0: .42, a1: PI - .42, seed: 19, kind: 'v', reveal: { t0: -.4, t1: 2.2, jit: .7 } });
    B.stars = stars(120, [0, 0, 1000, 760], 3, { t0: -.3, span: 2.4, r1: 5 });
    B.far = terrain([[-300, 900], [0, 880], [220, 900], [420, 880], [650, 895], [880, 878], [1300, 905]], 1100, { base: .5, sp: 8, depth: 70, halo: 4, seed: 5, angle: -.03 });
    B.hill = terrain([[-300, 1020], [0, 1010], [300, 1020], [520, 1032], [760, 1015], [1000, 1022], [1300, 1030]], 1500, { base: .5, sp: 9, depth: 90, halo: 6, seed: 6 });
    B.fig = person('abrao'); return B;
  });
}
function drawNB(tau, cam, t, count) {
  const B = nightBanners(); begin(cam);
  drawStrokes(m, B.ray1, { t: tau, color: W_ }); drawStrokes(m, B.ray2, { t: tau, color: W_ }); drawStrokes(m, B.stars, { t: tau, color: W_ });
  B.far.draw(m, 1e9);
  [150, 390, 640, 880].forEach((x, k) => { const a = clamp((tau - .3 - k * .35) / .5); if (a > 0) banner(m, x, 890, 260 * a, k, t); });
  B.hill.draw(m, 1e9);
  drawPerson(m, B.fig, 1e9, { x: 300, y: 1085, s: 1.1, back: true, breathe: true, staff: true, staffX: 52 });
  if (count != null) { const n = String(Math.round(318 * count)); m.save(); m.font = '400 210px "IM Fell English SC"'; m.textAlign = 'center'; m.lineJoin = 'round'; m.strokeStyle = W_; m.lineWidth = 26; m.strokeText(n, 500, 560); m.fillStyle = K_; m.fillText(n, 500, 560); m.restore(); }
  wholePlate(); end();
}
export function s0({ lt, t, poster }) { const u = ease(lt / 5.45); drawNB(lt + .9, { x: 500, y: lerp(760, 590, u), z: lerp(1.25, 1.0, u) }, t, poster ? null : ease(clamp((lt - .15) / 2.1))); }
export function s14({ lt, t }) { const u = ease(lt / 3.4); drawNB(lerp(2.6, .9, u), { x: lerp(560, 500, u), y: lerp(600, 760, u), z: lerp(1.0, 1.25, u) }, t); }

// ---------------------------------------------------------------- 1: Sodoma falls to the kings; smoke; captives led away to the right
export function s1({ lt, t }) {
  const B = once('s1', () => {
    const B = {}; const r = mulberry(3);
    B.far = terrain([[-400, 780], [100, 770], [480, 790], [860, 760], [1500, 775]], 1500, { base: .7, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 });
    B.gnd = terrain([[-400, 1010], [200, 1000], [600, 1020], [1000, 1005], [1500, 1015]], 1600, { base: .55, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 });
    B.smoke = [0, 1, 2, 3].map(k => cutAlong(spline([[300 + k * 110, 700], [292 + k * 110, 620], [318 + k * 110, 540], [296 + k * 110, 450], [322 + k * 110, 380]], 4), { w: u => 18 * (1 - u) + 2, kind: 'u', seg: [60, 120], gap: [3, 10], seed: k }));
    B.dust = Array.from({ length: 70 }, () => [380 + r() * 900, 800 + r() * 120, 2 + r() * 3.5]); B.dustS = flecks(B.dust, { seed: 4 });
    return B;
  });
  const u = ease(lt / 5.45), cx = lerp(380, 640, u);
  begin({ x: cx, y: 600, z: 1.0 });
  sky(-500, -300, 2000, 800, { top: .55, bot: .97, sp: 14, seed: 5 });
  B.far.draw(m, 1e9);
  B.smoke.forEach((S, k) => { m.save(); m.translate(Math.sin(T2(t) * 1.7 + k) * 7, 0); drawStrokes(m, S, { t: 1e9, color: W_ }); m.restore(); });
  [[200, 790, 100, 80], [320, 780, 80, 110], [420, 790, 110, 70], [540, 780, 90, 96], [660, 770, 80, 60]].forEach(([x, y, w, h], k) => house(m, x, y + 6, w, h, { seed: k, hatch: 7 }));
  drawStrokes(m, B.dustS, { t: 1e9, color: W_ });
  [820, 900, 980, 1060].forEach((x, k) => banner(m, x, 800 + k * 4, 170, k, t));
  B.gnd.draw(m, 1e9);
  const lo = person('lo'), sv = person('servo');
  [[340, 1060, sv, .95], [470, 1070, sv, 1.0], [600, 1065, lo, 1.0], [730, 1075, sv, 1.05], [860, 1070, sv, 1.0]].forEach(([x, y, f, s], k) => drawPerson(m, f, t, { x, y, s, walk: true, ph: k * .27 }));
  m.save(); m.strokeStyle = W_; m.lineWidth = 4; m.beginPath(); m.moveTo(340, 960); for (const x of [470, 600, 730, 860]) m.lineTo(x, 960 + Math.sin(x) * 6); m.stroke(); m.restore();
  wholePlate(); end();
}

// ---------------------------------------------------------------- 2: the runner reaches Abrão under the oak; the camera pulls back to 318 men
export function s2({ lt, t }) {
  const B = once('s2', () => {
    const B = {}; oakTree(B, 'o', 250, 1040, 1.0);
    B.gnd = terrain([[-600, 1030], [100, 1020], [500, 1045], [900, 1025], [1700, 1035]], 1700, { base: .55, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 });
    B.hill = terrain([[-600, 780], [200, 760], [600, 790], [1000, 750], [1700, 770]], 1700, { base: .75, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 });
    return B;
  });
  const u = ease(clamp((lt - 3.4) / 3.8)), cam = { x: lerp(360, 560, u), y: lerp(780, 650, u), z: lerp(1.5, .78, u) };
  begin(cam);
  sky(-800, -500, 2200, 790, { top: .45, bot: .96, sp: 14, seed: 6 });
  B.hill.draw(m, 1e9);
  // ranks of men on the plain behind (they appear as the camera backs away)
  const rows = [[1010, .48, 26], [990, .42, 28], [972, .37, 30], [956, .33, 32]];
  rows.forEach(([y, s, n], q) => { for (let k = 0; k < n; k++) { const x = 330 + k * 30 * (1 + q * .02) + (q % 2) * 12; if (lt > 3.0 + q * .15 + k * .01) mini(m, x, y, s * 1.05, k + q); } });
  B.gnd.draw(m, 1e9);
  B.ot.draw(m, 1e9); B.oc.draw(m, 1e9);
  tentW(m, 90, 1040, 160, 110);
  const run = Math.min(1, lt / 2.2), rx = lerp(760, 470, ease(run));
  drawPerson(m, person('servo'), t, { x: rx, y: 1075, s: 1.1, flip: true, walk: run < 1, breathe: true });
  drawPerson(m, person('abrao'), t, { x: 380, y: 1090, s: 1.35, staff: true, staffX: 62, breathe: true });
  if (lt > 5.2) { m.save(); m.font = '400 170px "IM Fell English SC"'; m.textAlign = 'center'; m.lineJoin = 'round'; m.globalAlpha = clamp((lt - 5.2) / .8); m.strokeStyle = W_; m.lineWidth = 22; m.strokeText('318', 620, 440); m.fillStyle = K_; m.fillText('318', 620, 440); m.restore(); }
  wholePlate(); end();
}

// ---------------------------------------------------------------- 3: the night: three columns close on the camp from three sides
export function s3({ lt, t }) {
  const B = once('s3', () => {
    const B = {};
    B.stars = stars(150, [0, 0, 1000, 700], 7, { t0: -.3, span: 1.5, r1: 5 });
    B.gnd = terrain([[-400, 840], [200, 830], [600, 850], [1000, 835], [1500, 845]], 1700, { base: .5, sp: 10, depth: 120, halo: 6, seed: 3, res: 5, angle: -.03 });
    return B;
  });
  const cam = { x: 500, y: lerp(430, 880, ease(lt / DURS3)), z: lerp(1.0, 1.25, ease(lt / DURS3)) };
  begin(cam);
  sky(-500, -400, 1600, 840, { top: .8, bot: .98, sp: 14, seed: 9 });
  drawStrokes(m, B.stars, { t: lt, color: W_ });
  m.save(); m.fillStyle = W_; m.beginPath(); m.arc(790, 170, 62, 0, 6.3); m.fill(); m.fillStyle = K_; m.beginPath(); m.arc(815, 158, 54, 0, 6.3); m.fill(); m.restore();
  B.gnd.draw(m, 1e9);
  [[420, 940, 120, 90], [500, 960, 150, 110], [590, 940, 110, 80]].forEach(([x, y, w, h]) => tentW(m, x, y, w, h));
  m.save(); m.fillStyle = W_; const ft = T2(t); m.beginPath(); m.moveTo(500, 1000); m.quadraticCurveTo(512 + Math.sin(ft * 9) * 3, 970, 500, 940 - Math.abs(Math.sin(ft * 7)) * 8); m.quadraticCurveTo(488, 970, 500, 1000); m.fill(); m.restore();
  const cols = [[-1, 120, 880, 5.0], [0, 500, 1180, 4.2], [1, 880, 880, 5.0]];
  const p = ease(clamp((lt - .5) / 5.5));
  cols.forEach(([sd, sx, sy], q) => { for (let k = 0; k < 14; k++) { const f = clamp(p * 1.05 - k * .012), x = lerp(sx, 500 + sd * 190, f) + (k % 2) * 8, y = lerp(sy + k * 18, 1010 + (k % 3) * 8, f); mini(m, x, y, .68 - k * .005, k + q); } });
  m.save(); m.strokeStyle = W_; m.lineWidth = 3.4; m.setLineDash([6, 12]); cols.forEach(([sd, sx, sy]) => { m.beginPath(); m.moveTo(sx, sy); m.quadraticCurveTo((sx + 500) / 2, 1010, 500 + sd * 190, 1010); m.stroke(); }); m.restore();
  wholePlate(); end();
}
const DURS3 = 8.07;

// ---------------------------------------------------------------- 4: Ló free, with his flock; dawn
export function s4({ lt, t }) {
  const B = once('s4', () => ({ gnd: terrain([[-400, 1000], [200, 990], [600, 1010], [1000, 995], [1500, 1005]], 1700, { base: .5, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 }), hill: terrain([[-400, 780], [300, 760], [700, 790], [1500, 770]], 1700, { base: .7, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 }) }));
  begin({ x: lerp(480, 520, ease(lt / 4.14)), y: lerp(700, 640, ease(lt / 4.14)), z: lerp(1.0, 1.2, ease(lt / 4.14)) });
  sky(-500, -300, 1600, 780, { top: .4, bot: .95, sp: 14, seed: 11 });
  m.save(); m.fillStyle = W_; m.beginPath(); m.arc(800, 640, 70, 0, 6.3); m.fill(); m.strokeStyle = W_; m.lineWidth = 5; for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28; m.beginPath(); m.moveTo(800 + Math.cos(a) * 90, 640 + Math.sin(a) * 90); m.lineTo(800 + Math.cos(a) * (115 + (k % 2) * 30), 640 + Math.sin(a) * (115 + (k % 2) * 30)); m.stroke(); } m.restore();
  B.hill.draw(m, 1e9); B.gnd.draw(m, 1e9);
  [[150, 1060, 1.0], [250, 1090, 1.1], [820, 1070, 1.0], [900, 1100, 1.15], [700, 1110, 1.2]].forEach(([x, y, s], k) => drawAnimal(m, animal('sheep'), t, { x, y, s, flip: k % 2 === 0 }));
  drawPerson(m, person('lo'), t, { x: 520, y: 1090, s: 1.65, breathe: true });
  drawPerson(m, person('abrao'), t, { x: 360, y: 1080, s: 1.3, staff: true, staffX: 62, breathe: true, flip: false });
  wholePlate(); end();
}

// ---------------------------------------------------------------- 5: the king of Sodom meets Abrão in a valley
export function s5({ lt, t }) {
  const B = once('s5', () => ({ gnd: terrain([[-400, 1020], [300, 1040], [620, 1010], [1000, 1035], [1500, 1020]], 1700, { base: .5, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 }), hill: terrain([[-400, 760], [250, 700], [520, 780], [800, 690], [1500, 740]], 1700, { base: .75, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 }) }));
  const u = ease(lt / 7.19); begin({ x: lerp(500, 520, u), y: 640, z: lerp(.95, 1.28, u) });
  sky(-500, -300, 1600, 780, { top: .5, bot: .96, sp: 14, seed: 13 });
  B.hill.draw(m, 1e9); B.gnd.draw(m, 1e9);
  const w = ease(clamp(lt / 5.2));
  const sv = person('servo'), lo = person('lo');
  [[70, 1050, sv, 1.0], [160, 1070, lo, 1.0], [250, 1090, sv, 1.1]].forEach(([x, y, f, s], k) => drawPerson(m, f, t, { x: lerp(x - 260, x, w), y, s, walk: w < 1, ph: k * .3 }));
  drawPerson(m, person('abrao'), t, { x: lerp(120, 360, w), y: 1110, s: 1.45, walk: w < 1, staff: true, staffX: 62 });
  [[950, 1050, sv, 1.0], [880, 1070, sv, 1.05]].forEach(([x, y, f, s], k) => drawPerson(m, f, t, { x: lerp(x + 260, x, w), y, s, flip: true, walk: w < 1, ph: k * .4 }));
  drawPerson(m, person('canaanite'), t, { x: lerp(1120, 700, w), y: 1110, s: 1.45, flip: true, walk: w < 1 });
  crown(m, lerp(1120, 700, w), 1110 - 205 * 1.45, 1.6);
  wholePlate(); end();
}

// ---------------------------------------------------------------- 6: another king arrives first: a low shot, light behind him
export function s6({ lt, t }) {
  const B = once('s6', () => ({ ray: rays(500, 560, { n: 60, r0: 90, r1: [500, 1100], w: 14, jit: .8, bend: .02, a0: PI + .15, a1: 2 * PI - .15, seed: 8, kind: 'u', reveal: { t0: 0, t1: 1.2, jit: .5 } }), gnd: terrain([[-400, 1010], [300, 960], [500, 930], [700, 960], [1500, 1010]], 1700, { base: .55, sp: 10, depth: 90, halo: 6, seed: 3, res: 5 }) }));
  const u = ease(lt / 3.71); begin({ x: 500, y: lerp(900, 760, u), z: lerp(1.4, 1.0, u) });
  m.fillStyle = K_; m.fillRect(-2000, -2000, 5000, 5000);
  drawStrokes(m, B.ray, { t: lt, color: W_ });
  B.gnd.draw(m, 1e9);
  const k = ease(clamp(lt / 2.6));
  drawPerson(m, person('abrao'), t, { x: lerp(1000, 520, k), y: lerp(1200, 1010, k), s: lerp(1.2, 1.9, k), flip: true, walk: k < 1, staff: true, staffX: 62, breathe: true });
  crown(m, lerp(1000, 520, k), lerp(1200, 1010, k) - 205 * lerp(1.2, 1.9, k) - 8, lerp(1.2, 2.0, k));
  wholePlate(); end();
}

// ---------------------------------------------------------------- 7: bread and wine: a table, two hands
export function s7({ lt, t }) {
  const B = once('s7', () => {
    const loaf = shape([blob(0, 0, 150, 75, 40, .06, 4)], { light: LT, R: 90, k: 1, amb: .05, sp: 9, wmax: 7, lo: .15, halo: 5, seg: [30, 110], gap: [1, 5], seed: 4, res: 2 });
    const jar = shape([spline([[-40, -170], [40, -170], [58, -120], [90, -40], [60, 20], [-60, 20], [-90, -40], [-58, -120]], 4, true)], { light: LT, R: 70, k: 1, amb: .05, sp: 8, wmax: 6, lo: .15, halo: 5, seg: [30, 110], gap: [1, 5], seed: 6, res: 2 });
    return { loaf, jar };
  });
  const u = ease(lt / 7.19); begin({ x: lerp(560, 470, u), y: lerp(720, 600, u), z: lerp(1.0, 1.4, u) });
  m.fillStyle = K_; m.fillRect(-2000, -2000, 5000, 5000);
  m.save(); m.strokeStyle = W_; m.lineWidth = 3; for (let k = 0; k < 24; k++) { m.beginPath(); m.moveTo(-200, 820 + k * 24); m.lineTo(1300, 820 + k * 24 + (k % 3)); m.stroke(); } m.restore();
  m.save(); m.translate(360, 770); B.loaf.draw(m, 1e9); m.restore();
  m.save(); m.translate(720, 790); B.jar.draw(m, 1e9); m.restore();
  m.save(); m.fillStyle = W_; m.beginPath(); m.ellipse(560, 805, 54, 14, 0, 0, 6.3); m.fill(); m.fillStyle = K_; m.beginPath(); m.ellipse(560, 805, 40, 9, 0, 0, 6.3); m.fill(); m.restore();
  const h = ease(clamp(lt / 2.5)); hand(m, lerp(1150, 560, h), lerp(560, 640, h), -PI / 2 - .35, .9, { curl: .2 });
  hand(m, lerp(-150, 330, ease(clamp((lt - 1.2) / 2.5))), lerp(520, 600, ease(clamp((lt - 1.2) / 2.5))), -PI / 2 + .45, .85, { curl: .25 });
  wholePlate(); end();
}

// ---------------------------------------------------------------- 8: the blessing: his raised hand, rays, Abrão bowed
export function s8({ lt, t }) {
  const B = once('s8', () => ({ ray: rays(520, 330, { n: 70, r0: 80, r1: [500, 1200], w: 16, jit: .85, bend: .02, a0: .25, a1: PI - .25, seed: 21, kind: 'u', reveal: { t0: 0, t1: 1.6, jit: .6 } }), gnd: terrain([[-400, 1000], [400, 990], [800, 1010], [1500, 1000]], 1700, { base: .55, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 }) }));
  const u = ease(lt / 4.58); begin({ x: 520, y: lerp(520, 600, u), z: lerp(1.3, 1.0, u) });
  m.fillStyle = K_; m.fillRect(-2000, -2000, 5000, 5000);
  drawStrokes(m, B.ray, { t: lt, color: W_ });
  B.gnd.draw(m, 1e9);
  hand(m, 520, 330, 0, 1.35 + Math.sin(T2(t) * 3) * .01, { curl: 0 });
  drawPerson(m, person('abrao'), t, { x: 520, y: 1110, s: 1.6, pose: 'kneel', staff: false, back: true, breathe: true });
  wholePlate(); end();
}

// ---------------------------------------------------------------- 9: the tenth part: ten stones in a row, one is set apart
export function s9({ lt, t }) {
  const B = once('s9', () => ({ st: Array.from({ length: 10 }, (_, k) => stone(0, 0, 38, 32, 30 + k, { sp: 6 })) }));
  const u = ease(lt / 4.14); begin({ x: lerp(450, 520, u), y: 600, z: lerp(1.0, 1.1, u) });
  m.fillStyle = K_; m.fillRect(-2000, -2000, 5000, 5000);
  m.save(); m.strokeStyle = W_; m.lineWidth = 3; for (let k = 0; k < 14; k++) { m.beginPath(); m.moveTo(-200, 760 + k * 26); m.lineTo(1300, 760 + k * 26); m.stroke(); } m.restore();
  const lift = ease(clamp((lt - 1.6) / 1.2));
  for (let k = 0; k < 10; k++) { const sel = k === 9; m.save(); m.translate(80 + k * 90 + (sel ? lift * 80 : 0), sel ? 700 - lift * 190 : 700); m.scale(1.4, 1.4); B.st[k].draw(m, 1e9); m.restore(); }
  if (lift > 0) { m.save(); m.strokeStyle = W_; m.lineWidth = 5; const cx = 80 + 9 * 90 + 80 * lift, cy = 700 - lift * 190; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; m.beginPath(); m.moveTo(cx + Math.cos(a) * 80, cy + Math.sin(a) * 70); m.lineTo(cx + Math.cos(a) * (110 + (k % 2) * 28), cy + Math.sin(a) * (100 + (k % 2) * 24)); m.stroke(); } m.restore(); }
  wholePlate(); end();
}

// ---------------------------------------------------------------- 10: the king offers the goods; Abrão's open palm says no
export function s10({ lt, t }) {
  const B = once('s10', () => ({ gnd: terrain([[-400, 1010], [300, 1000], [700, 1020], [1500, 1005]], 1700, { base: .5, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 }), hill: terrain([[-400, 780], [300, 740], [700, 790], [1500, 760]], 1700, { base: .75, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 }) }));
  const u = ease(lt / 5.89); begin({ x: lerp(500, 520, u), y: 640, z: lerp(1.0, 1.3, u) });
  sky(-500, -300, 1600, 790, { top: .5, bot: .96, sp: 14, seed: 15 });
  B.hill.draw(m, 1e9); B.gnd.draw(m, 1e9);
  m.save(); m.fillStyle = W_; [[500, 1040, 60], [560, 1055, 48], [440, 1052, 44]].forEach(([x, y, r]) => { m.beginPath(); m.ellipse(x, y, r, r * .8, 0, 0, 6.3); m.fill(); m.fillStyle = K_; m.beginPath(); m.ellipse(x + 6, y + 4, r * .7, r * .55, 0, 0, 6.3); m.fill(); m.fillStyle = W_; }); m.restore();
  drawPerson(m, person('canaanite'), t, { x: 800, y: 1120, s: 1.55, flip: true, breathe: true }); crown(m, 800, 1120 - 205 * 1.55 - 8, 1.7);
  drawPerson(m, person('abrao'), t, { x: 240, y: 1120, s: 1.55, staff: true, staffX: 62, breathe: true });
  const p = ease(clamp((lt - 2.8) / .6)); hand(m, 360, lerp(1010, 880, p), 0, .5 + .1 * p, { curl: 0 });
  wholePlate(); end();
}

// ---------------------------------------------------------------- 11: not even a thread: one white line across a black block
export function s11({ lt, t }) {
  const B = once('s11', () => { const pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60; pts.push([-100 + u * 1200, 600 + Math.sin(u * 7) * 90 + (u - .5) * 120]); } return { th: cutAlong(spline(pts, 4), { w: u => 8 + 4 * Math.sin(u * 20), kind: 'u', seg: [120, 240], gap: [0, 1], seed: 4, reveal: { t0: 0, t1: 1.8 } }) }; });
  const u = ease(lt / 3.71); begin({ x: lerp(380, 640, u), y: 590, z: lerp(1.5, 1.2, u) });
  m.fillStyle = K_; m.fillRect(-2000, -2000, 5000, 5000);
  drawStrokes(m, B.th, { t: lt, color: W_ });
  m.save(); m.strokeStyle = W_; m.lineWidth = 3; m.globalAlpha = .6; for (let k = 0; k < 12; k++) { m.beginPath(); m.moveTo(-200, 1000 + k * 22); m.lineTo(1400, 1000 + k * 22); m.stroke(); } m.restore();
  wholePlate(); end();
}

// ---------------------------------------------------------------- 12: Abrão walks away, small, along a ridge at dusk
export function s12({ lt, t }) {
  const B = once('s12', () => ({ gnd: terrain([[-400, 930], [200, 900], [600, 930], [1000, 910], [1500, 930]], 1700, { base: .55, sp: 10, depth: 120, halo: 6, seed: 3, res: 5 }), hill: terrain([[-400, 780], [300, 740], [700, 790], [1500, 760]], 1700, { base: .75, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 }) }));
  begin({ x: 520, y: 620, z: 1.0 });
  sky(-500, -300, 1600, 790, { top: .3, bot: .9, sp: 14, seed: 17 });
  B.hill.draw(m, 1e9); B.gnd.draw(m, 1e9);
  const u = ease(lt / 3.27); drawPerson(m, person('abrao'), t, { x: lerp(260, 640, u), y: 1030, s: .9, back: true, walk: true, staff: true, staffX: 52 });
  drawPerson(m, person('servo'), t, { x: lerp(160, 540, u), y: 1050, s: .8, back: true, walk: true, ph: .5 });
  wholePlate(); end();
}

// ---------------------------------------------------------------- 13: the hook: a thousand stars over a small man
export function s13({ lt, t }) {
  const B = once('s13', () => ({ stars: stars(300, [-200, -100, 1200, 820], 5, { t0: 0, span: 3.4, r1: 7 }), big: stars(26, [0, 0, 1000, 600], 9, { t0: 1, span: 2.4, r0: 4, r1: 10 }), gl: [...glint(220, 180, 24, 2.6, 1), ...glint(780, 120, 20, 3.0, 2), ...glint(640, 380, 16, 3.4, 3)], gnd: terrain([[-400, 960], [200, 940], [600, 970], [1000, 950], [1500, 965]], 1700, { base: .55, sp: 10, depth: 120, halo: 6, seed: 3, res: 5 }) }));
  const u = ease(lt / 5.45); begin({ x: 500, y: lerp(900, 560, u), z: lerp(1.5, 1.0, u) });
  m.fillStyle = K_; m.fillRect(-2000, -2000, 5000, 5000);
  drawStrokes(m, B.stars, { t: lt, color: W_ }); drawStrokes(m, B.big, { t: lt, color: W_ }); drawStrokes(m, B.gl, { t: lt, color: W_ });
  B.gnd.draw(m, 1e9);
  drawPerson(m, person('abrao'), t, { x: 480, y: 1070, s: 1.15, back: true, staff: true, staffX: 52, breathe: true });
  wholePlate(); end();
}

export const SHOTS = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14];
export const TITLE_AT = [.3, .6, .5, .5, .5, .6, .3, .5, .5, .3, .6, .4, .5, .5, .4];
export const PLATE = ['#4A82B2', '#C2562B', '#4A82B2', '#4A82B2', '#8FA24C', '#E0AE4E', '#E0AE4E', '#E0AE4E', '#E0AE4E', '#E0AE4E', '#8FA24C', '#C7A24A', '#8FA24C', '#4A82B2', '#4A82B2'];
