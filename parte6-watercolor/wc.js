// wc.js: helpers on top of engine.js (adapted from the Lemo-Opuscar watercolor demo): washes, skies, reveals, mist, notes
const VX0 = 34, VY0 = 120, VX1 = 1046, VY1 = 1290;           // the painted window on the sheet
const GOLD = '#d9902f', PGOLD = '#e8bf6a';                   // the one recurring accent: the light
const mkcv = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); return [cv, cv.getContext('2d')]; };
const mix2 = (a, b, t) => mixc(a, b, clamp(t));
let PAPER_IMG = null;
// two-point strokes need interior points, or the width taper makes them thin wedges
{ const _mk = mk; mk = (pts, w, col, o) => _mk(pts.length === 2 ? Array.from({ length: 9 }, (_, i) => [lerp(pts[0][0], pts[1][0], i / 8), lerp(pts[0][1], pts[1][1], i / 8)]) : pts, w, col, o); }

// polygon wash: 3 passes with jittered vertices, edges pool where passes disagree
function washPoly(c, pts, fill, a, passes = 3, jit = 5) {
  for (let p = 0; p < passes; p++) {
    c.beginPath(); pts.forEach(([x, y], i) => { const yy = y + (i % 3 === 0 ? rnd(-jit, jit) : 0), xx = x + (i % 4 === 1 ? rnd(-jit, jit) * .5 : 0); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); });
    c.closePath(); c.globalAlpha = a / passes * 1.6; c.fillStyle = fill; c.fill();
  }
  c.globalAlpha = 1;
}
// graded sky/ground wash with blooms and granulation (cached canvas)
function skyCV(w, h, stops, seed, o = {}) {
  return withSeed(seed, () => {
    const [cv, c] = mkcv(w, h);
    for (let k = 0; k < 3; k++) {
      const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([p, col]) => g.addColorStop(p, col));
      c.globalAlpha = k ? .4 : .88; c.fillStyle = g; c.fillRect(0, k * -5, w, h + 10);
    }
    for (let i = 0; i < (o.blooms ?? 16); i++) {
      const x = rnd(0, w), y = rnd(0, h), r = rnd(90, 300), dark = rnd() < (o.dark ?? .5);
      const g = c.createRadialGradient(x, y, 0, x, y, r), col = dark ? (o.bd || '#2a2036') : (o.bl || '#fbf3e0'), a = rnd(.04, .1) * (o.bs ?? 1);
      g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    c.globalAlpha = 1; c.fillStyle = '#2a2230';
    for (let i = 0; i < (o.grain ?? 700); i++) { c.globalAlpha = rnd(.03, .09); c.fillRect(rnd(0, w), rnd(0, h), rnd(1, 2.6), rnd(1, 2.6)); }
    c.globalAlpha = 1; return cv;
  });
}
// ridge points across [x0,x1] for hills
function ridge(x0, x1, base, amp, f, seed, step = 14) {
  const pts = []; for (let x = x0; x <= x1; x += step) pts.push([x, base - amp * (fbm(x * f + seed) - .5) * 2 - amp * .5 * Math.sin(x * f * .7 + seed)]); return pts;
}
// hills: wash polygon below a ridge, fading toward the bottom with a gradient (cached into a canvas of size w x h)
function hillCV(w, h, rp, col, a, o = {}) {
  return withSeed(o.seed ?? 3, () => {
    const [cv, c] = mkcv(w, h), pts = rp.slice(); pts.push([w + 40, h + 40], [-40, h + 40]);
    washPoly(c, pts, col, a, 3, o.jit ?? 4);
    if (o.shade) { const p2 = rp.map(([x, y]) => [x, y + o.shade]); p2.push([w + 40, h + 40], [-40, h + 40]); washPoly(c, p2, o.shadeCol || INK, .09, 2, 4); }
    if (o.fade) { c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, h * (1 - o.fade), 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; }
    // dry-brush texture along the ridge line
    if (o.edge !== false) for (let k = 0; k < 4; k++) { const e = rp.map(([x, y]) => [x, y + k * 2]); c.lineWidth = 2; c.strokeStyle = rgba(o.edgeCol || INK2, .1); c.beginPath(); e.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    return cv;
  });
}
// brush-edge wipe: draw cached canvas cv at (x,y) up to progress p, with a wavy leading edge
function revealCV(c, cv, x, y, p, dir = 'down', seed = 1, amp = 46) {
  if (p <= 0) return; if (p >= 1) { c.drawImage(cv, x, y); return; }
  const w = cv.width, h = cv.height, N = 36, vert = dir === 'down' || dir === 'up', span = vert ? h : w, len = vert ? w : h;
  const L = (span + 2 * amp) * p - amp, ed = [];
  for (let i = 0; i <= N; i++) { const q = len * i / N, o = (vnoise(i * .6 + seed) - .5) * 2 * amp; ed.push([q, L + o]); }
  c.save(); c.beginPath();
  const P = (a, b) => dir === 'down' ? [x + a, y + b] : dir === 'up' ? [x + a, y + h - b] : dir === 'right' ? [x + b, y + a] : [x + w - b, y + a];
  let q = P(-20, -80); c.moveTo(q[0], q[1]);
  for (const [a, b] of ed) { q = P(a, b); c.lineTo(q[0], q[1]); }
  q = P(len + 20, -80); c.lineTo(q[0], q[1]); c.closePath(); c.clip(); c.drawImage(cv, x, y); c.restore();
}
// paper-coloured mist rising across the window: p 0..1 (erases)
function mistUp(c, p) {
  if (p <= 0) return; const e = eio(p);
  for (const [lift, a] of [[170, .6], [0, 1]]) {
    const top = VY1 + 120 - e * (VY1 - VY0 + 420) - lift;
    c.save(); c.beginPath(); c.moveTo(-10, VY1 + 140);
    for (let x = -10; x <= W + 40; x += 36) c.lineTo(x, top + (vnoise(x * .006 + lift) - .5) * 190 + Math.sin(x * .011 + lift) * 14);
    c.lineTo(W + 10, VY1 + 140); c.closePath(); c.clip(); c.globalAlpha = a; c.drawImage(PAPER_IMG, 0, 0); c.restore();
  }
}
// horizontal paper mist band (soft) for depth
function mistBand(c, y0, y1, a, col = PAPER, x0 = 0, x1 = W) {
  if (a <= 0) return; const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, rgba(col, 0)); g.addColorStop(.5, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
}
// soft light bloom of unpainted paper / warm tint
function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(.5, rgba(col, a * .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
// a stroke list, drawn at (x,y) with optional scale/rotation, painting-in progress p, or sprite when p>=1
function place(c, o, x, y, p = 1, k = {}) {
  if (p <= 0) return; c.save(); c.translate(x, y); if (k.rot) c.rotate(k.rot); if (k.skew) c.transform(1, 0, k.skew, 1, 0, 0); if (k.sx || k.sy) c.scale(k.sx ?? 1, k.sy ?? 1);
  if (k.a !== undefined) c.globalAlpha = k.a;
  if (p >= 1 && o.spr) c.drawImage(o.spr.cv, o.spr.x0, o.spr.y0); else drawList(c, o.S, p, k.col || null, k.am ?? 1);
  c.restore();
}
function mkObj(S) { return { S, spr: sprite(S) }; }

// ---------- sparkle / star dabs ----------
function sparkle(S, x, y, r, col, a = .9) {
  S.push(mk([[x - r, y], [x + r, y]], Math.max(1.4, r * .16), col, { prof: 'leaf', nb: 0, a }));
  S.push(mk([[x, y - r * 1.2], [x, y + r * 1.2]], Math.max(1.4, r * .16), col, { prof: 'leaf', nb: 0, a }));
  S.push(mk([[x - 1, y], [x + 1, y]], r * .55, col, { prof: 'even', nb: 0, a: a * .8 }));
}

// ---------- handwriting (hand notes, pen leader lines) ----------
function hand(c, txt, x, y, p, o = {}) {
  if (p <= 0) return; c.save(); c.font = `${o.w || 500} ${o.size || 40}px Caveat`; c.textAlign = o.align || 'left'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width, x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  c.beginPath(); c.rect(x0 - 8, y - (o.size || 40) * 1.1, (w + 16) * eo(p), (o.size || 40) * 2.2); c.clip();
  c.shadowColor = rgba(o.halo || PAPER, .95); c.shadowBlur = 14; c.fillStyle = rgba(o.col || INK, o.a ?? .92); c.fillText(txt, x, y); c.fillText(txt, x, y); c.restore();
  return [x0, y - (o.size || 40) * .6, x0 + w, y + (o.size || 40) * .6];
}
function leader(c, x0, y0, x1, y1, p, bend = 20, col = INK, a = .75) {
  if (p <= 0) return; const pts = qcurve(x0, y0, x1, y1, bend, 16), m = Math.max(1, Math.round(16 * clamp(p)));
  c.beginPath(); for (let i = 0; i <= m; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]);
  c.strokeStyle = rgba(col, a); c.lineWidth = 2; c.lineCap = 'round'; c.stroke();
  if (p >= 1) { c.beginPath(); c.arc(x1, y1, 3.5, 0, 7); c.fillStyle = rgba(col, a); c.fill(); }
}
