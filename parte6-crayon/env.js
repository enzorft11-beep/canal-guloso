// Scenery helpers (world coords). BG = {f,l} layers. Everything takes draw/colour progress so pages draw themselves.
import { line, fill, handCircle, ellipse, smooth, CAM, sx, sy, ws } from './crayon.js';
import { part } from './rig.js';
import { PAL } from './pal.js';
import { hash, clamp } from '/core/lib.js';
export const K = PAL.crayon;
export const pr = (t, a, b) => clamp((t - a) / (b - a));

export function sky(BG, x0, y0, x1, y1, col, p, df = 1, seed = 1, o = {}) {
  fill(BG.f, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { col, p, gap: o.gap ?? 15, w: o.w ?? 17, over: 6, seed, boil: 0, draw: df, ang: o.ang ?? 0.08, cross: o.cross });
}
// ridge = polyline (world), filled down to yb
export function land(BG, ridge, yb, col, seed, o = {}) {
  const poly = [...ridge, [ridge[ridge.length - 1][0], yb], [ridge[0][0], yb]];
  fill(BG.f, poly, { col, p: o.p ?? .7, gap: o.gap ?? 14, w: o.w ?? 16, over: 8, seed, boil: 0, draw: o.df ?? 1, ang: o.ang ?? .35, cross: o.cross });
  if (o.line !== false) line(BG.l, ridge, { col: o.lcol ?? K.ink, w: o.lw ?? 6, p: .75, seed: seed + 5, boil: .5, draw: o.dl ?? 1, wob: 1.4 });
}
export function wavy(x0, x1, y, amp, n, seed) { const o = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; o.push([x, y + amp * Math.sin(i * 1.3 + seed) + amp * .6 * Math.sin(i * .55 + seed * 2)]); } return smooth(o, 5, false); }
export function sun(BG, x, y, r, col, seed, o = {}) {
  const dl = o.dl ?? 1, df = o.df ?? 1;
  fill(BG.f, handCircle(x, y, r, seed, 0, 30), { col, p: o.p ?? .9, gap: 9, w: 12, over: 3, seed, boil: 0, draw: df });
  line(BG.l, handCircle(x, y, r, seed, .1, 30), { col: o.lcol ?? K.orange, w: 7, p: .9, seed: seed + 1, boil: .6, draw: dl });
  if (o.rays) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2; line(BG.l, [[x + Math.cos(a) * (r + 22), y + Math.sin(a) * (r + 22)], [x + Math.cos(a) * (r + 62 + (i % 2) * 24), y + Math.sin(a) * (r + 62 + (i % 2) * 24)]], { col: o.rcol ?? K.orange, w: 8, p: .9, seed: seed + i, boil: .8, draw: dl }); }
}
export function star5(L, x, y, r, seed, o = {}) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  fill(L, pts, { col: o.col ?? K.white, p: o.p ?? 1.1, gap: Math.max(3, r * .22), w: Math.max(5, r * .34), over: 1.5, seed, boil: 0, draw: o.df ?? 1 });
}
export function cloud(BG, x, y, s, col, seed, o = {}) {
  const poly = smooth([[-80, 0], [-62, -34], [-24, -44], [8, -62], [48, -40], [84, -30], [100, 0], [60, 14], [-40, 14]].map(([a, b]) => [x + a * s, y + b * s]), 4, true);
  fill(BG.f, poly, { col, p: o.p ?? .35, gap: 11, w: 14, over: 4, seed, boil: 0, draw: o.df ?? 1 });
  line(BG.l, poly, { col: o.lcol ?? K.ink, w: 5, p: .6, seed: seed + 1, boil: .5, draw: o.dl ?? 1, closed: true });
}
export function oak(BG, x, y, s, seed, o = {}) {   // trunk at (x,y) ground
  const dl = o.dl ?? 1, df = o.df ?? 1;
  const trunk = smooth([[-26, 0], [-18, -120], [-32, -230], [-8, -300], [14, -300], [34, -230], [20, -120], [34, 0]].map(([a, b]) => [x + a * s, y + b * s]), 4, true);
  part(BG, trunk, { col: K.brown, p: .8, gap: 10, w: 12, over: 3, seed, draw: df, boil: 0 }, { w: 7, seed: seed + 1, draw: dl, boil: .6, p: .85 }, { kn: false });
  const crown = [[-250, -250], [-290, -350], [-210, -470], [-100, -520], [-20, -600], [100, -540], [210, -480], [300, -360], [250, -250], [100, -200], [-100, -210]].map(([a, b]) => [x + a * s, y + b * s]);
  part(BG, smooth(crown, 5, true), { col: K.green, p: .85, gap: 12, w: 15, over: 6, seed: seed + 2, draw: df, boil: 0, cross: true }, { w: 8, seed: seed + 3, draw: dl, boil: .6, p: .85 }, { kn: false });
  for (let i = 0; i < 9; i++) { const a = hash(seed + i * 3) * 6.28, d = hash(seed + i * 7) * 170 * s; if (df > i / 10) fill(BG.l, handCircle(x + Math.cos(a) * d * 1.3, y - 400 * s + Math.sin(a) * d * .7, 15 * s, seed + i, 0, 12), { col: '#3f7a35', p: .9, gap: 5, w: 7, over: 1, seed: seed + i, boil: 0 }); }
}
export function tree(BG, x, y, s, seed, o = {}) {   // small round tree (or bare when o.bare)
  const dl = o.dl ?? 1, df = o.df ?? 1;
  line(BG.l, [[x, y], [x + 4 * s, y - 80 * s], [x - 2 * s, y - 150 * s]], { col: K.brown, w: 13 * s, p: .9, seed, boil: .6, draw: dl });
  if (o.bare) { for (const [a, b, c, d] of [[-2, -110, -52, -170], [0, -120, 46, -190], [-2, -150, -24, -226], [-2, -150, 22, -230], [-30, -140, -64, -150]]) line(BG.l, [[x + a * s, y + b * s], [x + c * s, y + d * s]], { col: K.brown, w: 7 * s, p: .85, seed: seed + c, boil: .6, draw: dl }); return; }
  fill(BG.f, handCircle(x, y - 190 * s, 70 * s, seed, 0, 20), { col: K.green, p: .8, gap: 10, w: 13, over: 4, seed, boil: 0, draw: df });
  line(BG.l, handCircle(x, y - 190 * s, 70 * s, seed, .1, 20), { col: K.ink, w: 6, p: .8, seed: seed + 3, boil: .6, draw: dl });
}
export function house(BG, x, y, s, seed, o = {}) {   // child perspective: gable front + slanted side wall
  const dl = o.dl ?? 1, df = o.df ?? 1, X = a => x + a * s, Y = b => y + b * s;
  const P = (poly, col, k, p = .8) => part(BG, poly.map(([a, b]) => [X(a), Y(b)]), { col, p, gap: 11, w: 13, over: 4, seed: seed + k, draw: df, boil: 0 }, { w: 7, seed: seed + k * 3, draw: dl, boil: .6, p: .88 }, { kn: false });
  P([[150, -10], [330, -40], [330, -250], [150, -270]], K.ochre, 1, .55);               // side wall
  P([[-150, -10], [150, -10], [150, -270], [-150, -270]], K.ochre, 2, .8);                // front
  P([[-190, -262], [0, -440], [190, -262]], K.red, 3, .85);                              // gable roof
  P([[150, -272], [190, -262], [380, -250], [330, -300], [190, -440], [0, -440]].slice(0, 4), K.red, 4, .75);
  P([[-44, -10], [44, -10], [44, -150], [0, -184], [-44, -150]], K.brown, 5, .9);        // door
  P([[-120, -190], [-70, -190], [-70, -140], [-120, -140]], K.sky, 6, .7);
  P([[196, -150], [250, -158], [250, -110], [196, -102]], K.sky, 7, .7);
}
export function tent(BG, x, y, s, seed, col = K.red, o = {}) {
  const dl = o.dl ?? 1, df = o.df ?? 1;
  const poly = [[-110, 0], [-14, -150], [14, -150], [120, 0]].map(([a, b]) => [x + a * s, y + b * s]);
  part(BG, poly, { col, p: .8, gap: 10, w: 13, over: 3, seed, draw: df, boil: 0 }, { w: 7, seed: seed + 1, draw: dl, boil: .6, p: .88 }, { kn: false });
  part(BG, [[-30, 0], [0, -90], [30, 0]].map(([a, b]) => [x + a * s, y + b * s]), { col: K.brown, p: .85, gap: 8, w: 10, over: 2, seed: seed + 2, draw: df, boil: 0 }, { w: 5, seed: seed + 3, draw: dl, boil: .6, p: .8 }, { kn: false });
}
export function altar(M, x, y, s, seed, o = {}) {   // stacked rounded stones
  const dl = o.dl ?? 1, df = o.df ?? 1, n = o.n ?? 6;
  const rows = [[-90, 0, 90, 0], [-50, -52, 50, -52], [-80, 0, 0, 0]];
  const stones = [[-86, -34, 70, 34], [0, -34, 80, 34], [-120, -34, 52, 30], [-40, -92, 80, 34], [30, -92, 66, 32], [-4, -148, 76, 32], [-60, -148, 30, 28]];
  stones.slice(0, n).forEach(([a, b, w, h], i) => {
    const poly = smooth([[a - w, b + h * .4], [a - w * .6, b - h], [a + w * .5, b - h * 1.05], [a + w, b + h * .3], [a + w * .6, b + h * 1.1], [a - w * .6, b + h * 1.05]].map(([p, q]) => [x + p * s, y + q * s]), 4, true);
    part(M, poly, { col: i % 2 ? K.violet : K.ochre, p: .5, gap: 9, w: 11, over: 3, seed: seed + i, draw: o.dfs ? o.dfs[i] ?? 1 : df, boil: .9 }, { w: 7, seed: seed + i * 5, draw: o.dfs ? o.dfs[i] ?? 1 : dl, boil: 1, p: .9 });
  });
}
// night / dusk watercolour: a brush band from y0 to y1 sweeping down, drawn into the density canvas in world coords
export function washBand(L, y0, y1, prog, dens = 1, o = {}) {
  if (prog <= 0) return;
  const g = L.g, X0 = o.x0 ?? -900, X1 = o.x1 ?? 2000, yE = y0 + (y1 - y0) * prog, seed = o.seed ?? 3;
  const edge = x => yE + 14 * Math.sin(x / 70 + seed) + 8 * Math.sin(x / 23 + seed * 2);
  g.save(); g.fillStyle = '#000';
  const path = (dy = 0) => { g.beginPath(); g.moveTo(sx(X0), sy(y0)); g.lineTo(sx(X1), sy(y0)); for (let x = X1; x >= X0; x -= 40) g.lineTo(sx(x), sy(edge(x) + dy)); g.closePath(); };
  g.globalAlpha = dens * (o.grad ? 1 : .9);
  if (o.grad) { const gr = g.createLinearGradient(0, sy(y0), 0, sy(yE)); gr.addColorStop(0, `rgba(0,0,0,${o.grad[0]})`); gr.addColorStop(1, `rgba(0,0,0,${o.grad[1]})`); g.fillStyle = gr; g.globalAlpha = 1; }
  path(); g.fill();
  if (prog < 1) {   // wet leading edge: darker
    g.fillStyle = '#000'; g.globalAlpha = .35 * dens; g.beginPath(); g.moveTo(sx(X0), sy(yE - 40)); for (let x = X0; x <= X1; x += 40) g.lineTo(sx(x), sy(edge(x) - 36)); for (let x = X1; x >= X0; x -= 40) g.lineTo(sx(x), sy(edge(x) + 4)); g.closePath(); g.fill();
  }
  g.globalAlpha = .1; g.lineWidth = ws(3);
  for (let i = 0; i < 26; i++) { const yy = y0 + (yE - y0) * hash(seed + i * 2.3), xa = X0 + (X1 - X0) * hash(seed + i), xb = xa + 400 * hash(seed + i * 5); g.strokeStyle = '#000'; g.beginPath(); g.moveTo(sx(xa), sy(yy)); g.lineTo(sx(xb), sy(yy)); g.stroke(); }
  g.restore();
}
export function ray(BG, pts, df, seed, col = K.yellow, p = 1.05) {
  fill(BG.f, pts, { col, p, gap: 8, w: 11, over: 6, seed, boil: 0, draw: df, ang: .9 });
}
