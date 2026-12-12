// Painted background plates (airbrushed gradients) + matching emissive plates. Painted once at load, then only slid.
import { canvas, airbrush, vgrad, rng, mix, rgba, TAU, path, cel, poly, line } from './cel.js';

export function plate(w, h) { const [c, g] = canvas(w, h), [ce, e] = canvas(w, h); e.fillStyle = '#000'; e.fillRect(0, 0, w, h); return { c, g, ce, e, w, h }; }

// sky gradient + airbrushed clouds with lit undersides
export function sky(P, stops, clouds = [], seed = 1) {
  vgrad(P.g, 0, 0, P.w, P.h, stops);
  const r = rng(seed);
  for (const [cy, n, col, lit, a] of clouds) for (let i = 0; i < n; i++) {
    const x = r() * P.w, y = cy + (r() - .5) * 120, rx = 120 + r() * 220, ry = 30 + r() * 40;
    airbrush(P.g, x, y, rx, ry, col, a, .8); airbrush(P.g, x + 10, y + ry * .5, rx * .8, ry * .45, lit, a * .8, .7);
  }
}
export function stars(P, n, y0, y1, seed = 3, bright = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * P.w, y = y0 + Math.pow(r(), 1.4) * (y1 - y0), s = r(), a = (.35 + s * .65) * bright;
    P.g.fillStyle = rgba('#fff6e0', a); P.g.fillRect(x, y, s > .9 ? 3 : 2, s > .9 ? 3 : 2);
    if (s > .82) airbrush(P.e, x, y, 6 + s * 8, 6 + s * 8, '#fff2d0', a * .9, 1);
  }
}
// ridge line of hills; fill with vertical gradient
export function hills(P, y, amp, freq, seed, top, bot, rim = null) {
  const r = rng(seed), pts = [[0, P.h + 10, 1]], ph = r() * 10, ph2 = r() * 10;
  for (let x = 0; x <= P.w; x += 40) pts.push([x, y + Math.sin(x * freq + ph) * amp + Math.sin(x * freq * 2.7 + ph2) * amp * .35]);
  pts.push([P.w, P.h + 10, 1]);
  const pa = path(pts);
  const gr = P.g.createLinearGradient(0, y - amp, 0, P.h); gr.addColorStop(0, top); gr.addColorStop(1, bot);
  P.g.fillStyle = gr; P.g.fill(pa);
  if (rim) { P.g.save(); P.g.clip(pa); P.g.strokeStyle = rim; P.g.lineWidth = 6; P.g.stroke(pa); P.g.restore(); }
  P.e.fillStyle = '#000'; P.e.fill(pa);
}
export function sun(P, x, y, r, col, glowA = 1) {
  airbrush(P.g, x, y, r * 3.2, r * 3.2, col, .35, 1); airbrush(P.g, x, y, r, r, '#fffaf0', 1, .15);
  airbrush(P.e, x, y, r * 2.2, r * 2.2, col, .9 * glowA, 1); airbrush(P.e, x, y, r * 1.05, r * 1.05, '#fff6e0', glowA, .2);
}
// mud-brick houses with glowing windows (Harã)
export function town(P, y, seed, wall, shade, lineC, win) {
  const r = rng(seed);
  for (let i = 0; i < 16; i++) {
    const x = -40 + i * (P.w / 14) + r() * 30, w = 110 + r() * 90, h = 90 + r() * 120, yy = y + r() * 40;
    P.g.fillStyle = wall; P.g.fillRect(x, yy - h, w, h + 400);
    P.g.fillStyle = shade; P.g.fillRect(x + w * .72, yy - h, w * .28, h + 400);
    P.g.fillStyle = mix(wall, '#ffffff', .12); P.g.fillRect(x - 6, yy - h - 10, w + 12, 12);
    P.g.strokeStyle = lineC; P.g.lineWidth = 2; P.g.strokeRect(x, yy - h, w, h + 400);
    for (let k = 0; k < 2; k++) if (r() > .35) {
      const wx = x + 18 + k * w * .45, wy = yy - h + 30 + r() * 30;
      P.g.fillStyle = win; P.g.fillRect(wx, wy, 22, 28); airbrush(P.e, wx + 11, wy + 14, 34, 34, win, .7, 1);
    }
  }
}
export function wall(P, y, col, shade, lineC) {
  P.g.fillStyle = col; P.g.fillRect(0, y, P.w, 140);
  for (let x = 0; x < P.w; x += 60) { P.g.fillStyle = col; P.g.fillRect(x, y - 30, 34, 32); P.g.fillStyle = shade; P.g.fillRect(x + 24, y - 30, 10, 32); }
  P.g.fillStyle = shade; P.g.fillRect(0, y + 100, P.w, 40);
  P.g.strokeStyle = lineC; P.g.lineWidth = 2; P.g.beginPath(); P.g.moveTo(0, y); P.g.lineTo(P.w, y); P.g.stroke();
}
export function palm(g, x, y, s, trunk, leaf, lineC) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = lineC; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(20, -200, -10, -420); g.stroke();
  g.strokeStyle = trunk; g.lineWidth = 16; g.stroke();
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .5; const ex = -10 + Math.cos(a) * 200, ey = -420 + Math.sin(a) * 90 + 60;
    cel(g, [[-10, -425, 1], [(-10 + ex) / 2, -470 + (ey + 420) * .2], [ex, ey, 1], [(-10 + ex) / 2, -440 + (ey + 420) * .4]], { f: leaf, l: lineC, lw: 2 }); }
  g.restore();
}
// big oak (Moré). leaves: 0..1 how full the crown is; dry: palette shift
export function oak(g, x, y, s, C, leaves = 1, seed = 7) {
  const r = rng(seed);
  g.save(); g.translate(x, y); g.scale(s, s);
  cel(g, [[-60, 0], [-40, -200], [-90, -360], [-30, -330], [0, -420], [30, -340], [100, -380], [50, -200], [70, 0]], { f: C.trunk, s: C.trunkS, so: [-18, 0], l: C.line, lw: 3 });
  for (const [bx, by, ex, ey] of [[-20, -300, -260, -470], [20, -320, 260, -500], [0, -400, -40, -620], [10, -380, 160, -620]]) { g.strokeStyle = C.line; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2, by - 60, ex, ey); g.stroke(); g.strokeStyle = C.trunk; g.lineWidth = 22; g.stroke(); }
  const n = Math.round(22 * leaves);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), cx = Math.cos(a) * d * 330, cy = -560 + Math.sin(a) * d * 170, rr = 80 + r() * 70;
    const B = []; for (let k = 0; k < 10; k++) { const aa = k / 10 * TAU; B.push([cx + Math.cos(aa) * rr * (1 + (k % 2) * .12), cy + Math.sin(aa) * rr * .75]); }
    cel(g, B, { f: C.leaf, s: C.leafS, so: [-26, -22], h: C.leafH, ho: [10, 10], l: C.line, lw: 2.6 });
  }
  g.restore();
}
export function cracks(g, x0, y0, x1, y1, col, seed) {
  const r = rng(seed); g.strokeStyle = col; g.lineCap = 'round';
  for (let i = 0; i < 40; i++) {
    let x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); const sc = .4 + (y - y0) / (y1 - y0);
    g.lineWidth = 2 + sc * 2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - .5) * 120 * sc; y += (r() - .3) * 30 * sc; g.lineTo(x, y); }
    g.stroke();
  }
}
// draw a plate slid by (ox, oy) at scale s into scene and glow
export function blit(g, e, P, ox, oy, s = 1) {
  g.drawImage(P.c, ox, oy, P.w * s, P.h * s);
  if (e) { e.globalCompositeOperation = 'lighter'; e.drawImage(P.ce, ox, oy, P.w * s, P.h * s); e.globalCompositeOperation = 'source-over'; }
}
