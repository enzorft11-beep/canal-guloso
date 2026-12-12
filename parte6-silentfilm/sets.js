// Landscape and set pieces for Abrão, in tonal grey (print densities: 0 black … 1 white)
import { form, stroke, ink, grey, catmull, ellipsePts, rectPts, mottle, H as hash, VN, S as IS } from './engine/ink.js';
import { FW, FH, clamp, lerp } from './util.js';
export const rnd = (i, s = 1) => hash(i * 12.9898 + s * 78.233);

export function sky(g, top, bot, y1 = 900) {
  const gr = g.createLinearGradient(0, 0, 0, y1); gr.addColorStop(0, grey(top)); gr.addColorStop(1, grey(bot));
  g.fillStyle = gr; g.fillRect(-300, -300, FW + 600, y1 + 300);
}
export function haze(g, y, h, v, a) {            // horizontal band of mist
  const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, grey(v, 0)); gr.addColorStop(.5, grey(v, a)); gr.addColorStop(1, grey(v, 0));
  g.fillStyle = gr; g.fillRect(-300, y - h, FW + 600, h * 2);
}
export function cloud(g, x, y, w, v = .8, a = .6) {
  for (let i = 0; i < 5; i++) {
    const cx = x + (i - 2) * w * .2, cy = y + Math.sin(i * 2.1) * w * .03, r = w * (.16 + .05 * rnd(i, 3));
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, grey(v, a)); gr.addColorStop(1, grey(v, 0));
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, r * 1.6, r * .7, 0, 0, 7); g.fill();
  }
}
// a ridge line made of value noise; fills down to the bottom of the frame
export function ridge(g, baseY, amp, seed, v, o = {}) {
  const x0 = o.x0 ?? -80, x1 = o.x1 ?? FW + 80, step = o.step ?? 28, pts = [];
  for (let x = x0; x <= x1; x += step) {
    const n = VN(x / (o.fx ?? 170) + seed * 7.3) * .7 + VN(x / 53 + seed * 3.1) * .3;
    pts.push([x, baseY - amp * n + (o.slope ?? 0) * (x - FW / 2)]);
  }
  const poly = [...pts, [x1, o.bottom ?? FH + 40], [x0, o.bottom ?? FH + 40]];
  form(g, poly, { v, line: o.line ?? 2.2, grad: o.grad ?? .12, seed, hatch: o.hatch, shade: o.shade ?? 0 });
  return pts;
}
export function ground(g, y, v, vb, line = 2) {
  const gr = g.createLinearGradient(0, y, 0, FH); gr.addColorStop(0, grey(v)); gr.addColorStop(1, grey(vb));
  g.fillStyle = gr; g.fillRect(-300, y, FW + 600, FH - y + 300);
  stroke(g, [[-100, y], [FW + 100, y]], line, { seed: 4, taper: 0 });
}
export function contactShadow(g, x, y, rx, ry = 8, a = .3) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(10,8,6,${a})`); gr.addColorStop(1, 'rgba(10,8,6,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
}
// four-pointed star: lit 0..1
export function star(g, x, y, r, lit = 1, v = .97) {
  if (lit <= 0) return;
  g.save(); g.globalAlpha = lit;
  const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.4); gr.addColorStop(0, grey(v, .95)); gr.addColorStop(.25, grey(v, .45)); gr.addColorStop(1, grey(v, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill();
  g.fillStyle = grey(v); g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * .22 : r * (1 + lit * .3); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.restore();
}
// a beam of light (God is only light): from (x0,y0) opening to width w1 at y1
export function beam(g, x0, y0, x1, y1, w0, w1, a = .8, v = .98) {
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, grey(v, a)); gr.addColorStop(.7, grey(v, a * .45)); gr.addColorStop(1, grey(v, a * .12));
  g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - w0, y0); g.lineTo(x0 + w0, y0); g.lineTo(x1 + w1, y1); g.lineTo(x1 - w1, y1); g.closePath(); g.fill();
  g.save(); g.globalAlpha = a * .4; g.strokeStyle = grey(v); g.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x0 + i * w0 * .45, y0); g.lineTo(x1 + i * w1 * .45, y1); g.stroke(); }
  g.restore();
}
// mud-brick house (flat roof, parapet, arched door, window)
export function house(g, x, yb, w, h, v = .7, seed = 1, o = {}) {
  const side = o.side ?? 0;
  form(g, rectPts(x, yb - h, w, h), { v, line: 2.4, grad: .12, seed, shade: 6 });
  if (side) form(g, [[x + w, yb - h], [x + w + side, yb - h + 14], [x + w + side, yb + 8], [x + w, yb]], { v: v - .22, line: 2, seed: seed + 1 });
  form(g, rectPts(x - 6, yb - h - 12, w + 12 + side, 14), { v: v + .06, line: 2, seed: seed + 2 });            // parapet
  // bricks courses
  for (let i = 1; i < 5; i++) stroke(g, [[x + 4, yb - h + i * h / 5], [x + w - 4, yb - h + i * h / 5 + (rnd(i, seed) - .5) * 3]], 1, { seed: seed + i, alpha: .35 });
  const dw = Math.min(w * .26, 56), dh = h * .5, dx = x + w * (o.door ?? .55);
  form(g, [[dx, yb], [dx, yb - dh], [dx + dw / 2, yb - dh - dw * .35], [dx + dw, yb - dh], [dx + dw, yb]], { v: .08, line: 2, seed: seed + 3 });
  if (o.window !== false) form(g, rectPts(x + w * .14, yb - h * .72, w * .14, h * .16), { v: .1, line: 1.6, seed: seed + 4 });
  if (o.ladder) { stroke(g, [[x + w * .85, yb - h - 12], [x + w * .85 + 20, yb]], 3, { seed: seed + 5 }); stroke(g, [[x + w * .85 + 14, yb - h - 12], [x + w * .85 + 34, yb]], 3, { seed: seed + 6 }); for (let i = 1; i < 6; i++) stroke(g, [[x + w * .85 + i * 4, yb - h + i * h / 6], [x + w * .85 + 14 + i * 4, yb - h + i * h / 6]], 2, { seed: seed + 7 + i }); }
}
export function well(g, x, yb, r = 60, v = .62) {
  form(g, [[x - r, yb], [x - r * .96, yb - r * .62], [x + r * .96, yb - r * .62], [x + r, yb]], { v, line: 2.4, seed: 91, shade: 5 });
  form(g, ellipsePts(x, yb - r * .62, r * .96, r * .22, 0, 28), { v: .08, line: 2, seed: 92 });
  stroke(g, [[x - r * .82, yb - r * .66], [x - r * .82, yb - r * 1.9]], 6, { seed: 93 }); stroke(g, [[x + r * .82, yb - r * .66], [x + r * .82, yb - r * 1.9]], 6, { seed: 94 });
  stroke(g, [[x - r * .95, yb - r * 1.9], [x + r * .95, yb - r * 1.9]], 7, { seed: 95 });
  stroke(g, [[x, yb - r * 1.88], [x, yb - r * 1.2]], 1.6, { seed: 96 });
}
export function tent(g, x, yb, w, h, v = .26, seed = 1) {
  form(g, [[x - w / 2, yb], [x - w * .06, yb - h], [x + w * .06, yb - h], [x + w / 2, yb]], { v, line: 2.2, seed, shade: 6, hatch: .3 });
  form(g, [[x - w * .09, yb], [x, yb - h * .55], [x + w * .09, yb]], { v: .05, line: 1.6, seed: seed + 1 });
  stroke(g, [[x - w * .06, yb - h], [x - w * .6, yb + 6]], 1.4, { seed: seed + 2 }); stroke(g, [[x + w * .06, yb - h], [x + w * .6, yb + 6]], 1.4, { seed: seed + 3 });
}
export function rock(g, x, yb, w, h, v = .3, seed = 1) {
  const p = [[x - w / 2, yb], [x - w * .46, yb - h * .55], [x - w * .2, yb - h], [x + w * .12, yb - h * .92], [x + w * .44, yb - h * .45], [x + w / 2, yb]];
  form(g, catmull(p, true, 4), { v, line: 2.4, grad: .14, seed, shade: w * .09, hatch: .3 });
}
// oak: trunk + layered canopy. k = leaf density (0 bare)
export function oak(g, x, yb, h, v = .3, seed = 1, leaf = 1, sway = 0) {
  const tw = h * .075;
  const trunk = catmull([[x - tw * 1.3, yb], [x - tw * .8, yb - h * .3], [x - tw * .5, yb - h * .55], [x - tw * .3, yb - h * .75], [x + tw * .3, yb - h * .75], [x + tw * .55, yb - h * .5], [x + tw * .9, yb - h * .28], [x + tw * 1.4, yb]], true, 4);
  form(g, trunk, { v: v + .12, line: 2.6, grad: .16, seed, shade: tw * .6, hatch: .45 });
  for (let i = 0; i < 6; i++) stroke(g, [[x - tw * .5 + i * tw * .2, yb - 4], [x - tw * .35 + i * tw * .17, yb - h * (.3 + .08 * i)]], 1.2, { seed: seed + i, alpha: .5 });
  const br = [[-1, .62, -.9, .98], [1, .6, .95, .95], [-.6, .72, -.3, 1.05], [.5, .7, .4, 1.07]];
  if (leaf > 0) {
    for (let i = 0; i < 11; i++) {
      const a = rnd(i, seed) * Math.PI * 2, rr = rnd(i, seed + 3) * h * .34, cx = x + Math.cos(a) * rr * 1.25 + sway * Math.sin(i), cy = yb - h * .86 + Math.sin(a) * rr * .55;
      const r = h * (.15 + rnd(i, seed + 5) * .09) * (.5 + .5 * leaf);
      form(g, catmull(ellipsePts(cx, cy, r * 1.15, r * .8, 0, 9).map((p, k) => [p[0] + (rnd(k + i, seed) - .5) * r * .24, p[1] + (rnd(k + i, seed + 1) - .5) * r * .2]), true, 4), { v: v + (i % 3) * .05, line: 2, grad: .2, seed: seed + i, shade: r * .22, hatch: .4 });
    }
  } else {
    for (const [dx, dy, ex, ey] of br) stroke(g, catmull([[x + dx * tw * .3, yb - h * .66], [x + dx * h * .13, yb - h * dy * 1.06], [x + ex * h * .26, yb - h * ey * .98]], false, 6), tw * .6, { seed: seed + 9, taper: .6, light: 0 });
    stroke(g, catmull([[x, yb - h * .72], [x + tw * .4, yb - h * .9], [x + tw * 1.6, yb - h * 1.05]], false, 6), tw * .4, { seed: seed + 10, taper: .6 });
    stroke(g, catmull([[x, yb - h * .7], [x - tw * 1.2, yb - h * .93], [x - tw * 3.2, yb - h * 1.0]], false, 6), tw * .4, { seed: seed + 11, taper: .6 });
  }
}
export function sheep(g, x, yb, s = 1, v = .84, walk = 0, facing = 1, seed = 1) {
  g.save(); g.translate(x, yb); g.scale(s * facing, s);
  const lg = (dx, ph) => { const sw = Math.sin(walk * 6.28 + ph) * 7; stroke(g, [[dx, -22], [dx + sw, 0]], 4, { seed: seed + dx, taper: .1, light: 0 }); };
  lg(-22, 0); lg(14, 3.14); form(g, ellipsePts(0, -34, 34, 22, 0, 18), { v, line: 2.2, grad: .2, seed, shade: 5, hatch: .35 });
  lg(-14, 3.14); lg(22, 0);
  for (let i = 0; i < 7; i++) { const a = i * .9; form(g, ellipsePts(Math.cos(a) * 18 - 2, -36 + Math.sin(a) * 9, 11, 9, 0, 8), { v: v + .04, line: 1, grad: .1, seed: seed + i, hatch: 0 }); }
  form(g, [[30, -44], [46, -42], [50, -30], [40, -26], [32, -32]], { v: .22, line: 1.8, seed: seed + 3 });
  form(g, [[34, -46], [30, -38], [38, -42]], { v: .2, line: 1.2, seed: seed + 4 });
  g.restore();
}
export function donkey(g, x, yb, s = 1, v = .5, walk = 0, facing = 1, load = true, seed = 1) {
  g.save(); g.translate(x, yb); g.scale(s * facing, s);
  const lg = (dx, ph, back) => { const sw = Math.sin(walk * 6.28 + ph) * 12; stroke(g, [[dx, -64], [dx + sw * .6, -30], [dx + sw, 0]], 7, { seed: seed + dx, taper: .1, light: 0 }); };
  lg(-48, 0); lg(46, 3.14);
  form(g, catmull([[-62, -102], [-40, -118], [30, -118], [58, -108], [60, -84], [30, -66], [-40, -64], [-64, -76]], true, 5), { v, line: 2.6, grad: .18, seed, shade: 9, hatch: .4 });
  lg(-30, 3.14); lg(32, 0);
  form(g, catmull([[50, -114], [78, -140], [96, -150], [112, -134], [108, -112], [90, -100], [66, -92]], true, 4), { v, line: 2.4, seed: seed + 1, shade: 5, hatch: .3 });
  form(g, [[82, -150], [88, -178], [98, -150]], { v: v - .1, line: 1.8, seed: seed + 2 }); form(g, [[92, -146], [104, -172], [108, -142]], { v: v - .1, line: 1.8, seed: seed + 3 });
  stroke(g, catmull([[-62, -98], [-84, -80], [-80, -52]], false, 5), 3, { seed: seed + 4 });
  if (load) { form(g, catmull([[-48, -118], [-52, -150], [-20, -168], [20, -166], [52, -148], [48, -118]], true, 5), { v: .72, line: 2.4, grad: .2, seed: seed + 5, shade: 8, hatch: .3 }); stroke(g, [[-40, -134], [40, -134]], 2, { seed: seed + 6 }); stroke(g, [[-10, -166], [-12, -118]], 1.6, { seed: seed + 7 }); }
  g.restore();
}
// stacked altar stones
export function altarStones(g, x, yb, n = 6, v = .5, seed = 1) {
  const rows = [[-60, 0, 62], [2, 0, 60], [-30, -34, 56], [28, -34, 48], [-6, -66, 52], [-10, -96, 38]];
  for (let i = 0; i < Math.min(n, rows.length); i++) {
    const [dx, dy, w] = rows[i], h = 34 + (i % 2) * 6;
    form(g, catmull([[x + dx - w / 2, yb + dy], [x + dx - w * .46, yb + dy - h * .8], [x + dx, yb + dy - h], [x + dx + w * .45, yb + dy - h * .78], [x + dx + w / 2, yb + dy]], true, 4), { v: v + (i % 3) * .06, line: 2.4, grad: .14, seed: seed + i, shade: 6, hatch: .35 });
  }
}
export function dust(g, x, y, r, a = .3) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(210,205,195,${a})`); gr.addColorStop(1, 'rgba(210,205,195,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.6, r * .5, 0, 0, 7); g.fill(); }
export { mottle };
