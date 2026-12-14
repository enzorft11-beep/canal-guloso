// art.js — primitives for the plates of "Abrão": sheets, skies, ridges, stars, rays, people, props.
// Everything is cut as ink (B.Ink) in world units; one light direction for the whole film: upper left.
import { B, Wash, PAL } from './engine/index.js';
const { clamp, mix, sstep, noise1, RNG } = B;
export { B, Wash, PAL, clamp, mix, sstep, noise1, RNG };

export const LIGHT2 = [-0.6, -0.7];
export const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
export const easeOut = u => 1 - Math.pow(1 - clamp(u), 2.4);
export const easeIO = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };

// ---------- a plate (one scene) ----------
export class Plate {
  constructor({ W = 1080, H = 1920, plate = null, ws = 1, bg = null, noBorder = false } = {}) {
    this.W = W; this.H = H; this.plate = plate || [44, 64, W - 44, H - 64];
    this.ink = new B.Ink(); this.wash = new Wash({ scale: ws }); this.n = 0; this.cam = null; this.after = null; this.before = null;
    if (!noBorder) { this.ink.group('bd'); B.outline(this.ink, [[this.plate[0] + 14, this.plate[1] + 14], [this.plate[2] - 14, this.plate[1] + 14], [this.plate[2] - 14, this.plate[3] - 14], [this.plate[0] + 14, this.plate[3] - 14]], { w: 2.2, vary: .1, grain: .04, step: 4, run: 0 });
    B.outline(this.ink, [[this.plate[0] + 22, this.plate[1] + 22], [this.plate[2] - 22, this.plate[1] + 22], [this.plate[2] - 22, this.plate[3] - 22], [this.plate[0] + 22, this.plate[3] - 22]], { w: .8, vary: .1, grain: .04, step: 4, run: 0 });
    this.ink.schedule('bd', -.2, .45, { conc: 8 }); }
  }
  // engrave a closed shape in the engraver's passes. o: t:[t0,t1], tone, excl, spacing, angle, wMax, outW, cross, third, id, bend
  eng(sh, o = {}) {
    const ink = this.ink, id = o.id || ('e' + (this.n++)), [t0, t1] = o.t || [0, 1], T = t1 - t0;
    let tone0 = o.tone; if (sh.crest) { const yb = sh.yb; tone0 = o.tone || (() => .3); const t00 = tone0; o = { ...o, tone: (x, y) => t00(x, y) * (1 - sstep(yb - 90, yb, y) * .95), ol: false };
      ink.group(id + 'cr'); B.outline(ink, sh.crest, { closed: false, w: 2, run: 0, taper: 30, swell: false, step: 3 }); ink.schedule(id + 'cr', o.t ? o.t[0] : 0, (o.t ? o.t[0] : 0) + (o.t ? (o.t[1] - o.t[0]) * .4 : .4), { conc: 2 }); }
    const tone = o.tone || B.formTone(sh.polys, { light: LIGHT2, base: o.base ?? .05, k: o.k ?? 1, radius: o.radius ?? null });
    const sp = o.spacing || 4, ang = o.angle ?? -0.6, wMax = o.wMax || 1.6, excl = o.excl || null, seed = o.seed || 1;
    if (o.ol !== false) { ink.group(id + 'ol'); for (const p of sh.polys) B.outline(ink, p, { w: o.outW || 1.8, light: [-.6, -.8], seed, excl, run: o.run ?? 110, pinch: o.pinch ?? .55, step: o.ostep || 2 }); for (const l of sh.lines || []) B.stroke(ink, l, (o.outW || 1.8) * .8, { excl }); }
    ink.group(id + 'h1'); B.hatch(ink, sh.polys, { angle: ang, spacing: sp, tone, thr: o.thr ?? .12, wMax, seed, excl, bend: o.bend || 0, wMin: o.wMin ?? .18 });
    if (o.cross !== false) { ink.group(id + 'h2'); B.hatch(ink, sh.polys, { angle: ang + (o.crossA ?? 1.05), spacing: sp * 1.1, tone, thr: o.t2 ?? .5, wMax: wMax * .8, seed: seed + 1, excl, bend: -(o.bend || 0) * .6 }); }
    if (o.third !== false) { ink.group(id + 'h3'); B.hatch(ink, sh.polys, { angle: ang - .5, spacing: sp * 1.25, tone, thr: o.t3 ?? .78, wMax: wMax * .6, seed: seed + 2, excl }); }
    ink.schedule(id + 'ol', t0, t0 + T * .32, { conc: 3 });
    ink.schedule(id + 'h1', t0 + T * .2, t0 + T * .72, { conc: o.conc || 30 });
    ink.schedule(id + 'h2', t0 + T * .5, t0 + T * .88, { conc: o.conc || 30 });
    ink.schedule(id + 'h3', t0 + T * .68, t1, { conc: o.conc || 30 });
    return { id, tone, sh };
  }
  // lines only (skies, ground): a tone field over some polygons, hatched at one angle
  lines(polys, o = {}) {
    const id = o.id || ('l' + (this.n++)), [t0, t1] = o.t || [0, 1];
    this.ink.group(id);
    B.hatch(this.ink, polys, { angle: o.angle ?? 0, spacing: o.spacing || 6, tone: o.tone || (() => .5), thr: o.thr ?? .1, wMax: o.wMax || 1.6, wMin: o.wMin ?? .2, excl: o.excl || null, seed: o.seed || 1, bend: o.bend || 0, swell: o.swell ?? .8, taper: o.taper ?? 12, dash: o.dash || 0, wobble: o.wobble ?? .4, jitter: o.jitter ?? .12 });
    if (o.cross) { this.ink.group(id + 'x'); B.hatch(this.ink, polys, { angle: (o.angle ?? 0) + (o.crossA ?? 1.1), spacing: (o.spacing || 6) * 1.15, tone: o.tone, thr: o.cross, wMax: (o.wMax || 1.6) * .75, wMin: .2, excl: o.excl || null, seed: (o.seed || 1) + 3 }); this.ink.schedule(id + 'x', t0 + (t1 - t0) * .4, t1, { conc: o.conc || 20 }); }
    this.ink.schedule(id, t0, o.cross ? t0 + (t1 - t0) * .75 : t1, { conc: o.conc || 20 });
    return id;
  }
  stroke(pts, o = {}) { const id = o.id || ('s' + (this.n++)), [t0, t1] = o.t || [0, 1]; this.ink.group(id); B.stroke(this.ink, pts, o.w || 1.4, { excl: o.excl, taper: o.taper ?? 14, run: 0, swell: o.swell ?? true }); this.ink.schedule(id, t0, t1, { conc: 1 }); return id; }
  washFor(sh, color, o = {}) { this.wash.add({ path: o.path || sh.path, polys: o.polys || sh.polys, color, alpha: o.alpha ?? .55, origin: o.origin || null, t0: o.t0 ?? 0, dur: o.dur ?? 1.3, spill: o.spill ?? 3.5, seed: o.seed ?? (this.n++ + 1), lift: o.lift ?? .3, pool: o.pool ?? .5, backruns: o.backruns, offset: o.offset, cut: o.cut ? o.cut.flatMap(c => (c.polys || [c]).map(p => holePath(p, []))) : null }); }
}

// rectangle / polygon helpers
export const rect = (x0, y0, x1, y1) => B.ring([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const circ = (cx, cy, r, n = 28) => B.ring(B.ellipsePts(cx, cy, r, r, 0, n));
// a Path2D with holes: outer ring clockwise, holes counter-clockwise (nonzero fill)
export function holePath(outer, holes = []) {
  const p = new Path2D(); const add = (pts, cw) => { const a = B.polyArea(pts) > 0; const P = a === cw ? pts : pts.slice().reverse(); P.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); };
  add(outer, true); for (const h of holes) add(h, false); return p;
}
export function withHoles(outerShape, holeShapes) { return { path: holePath(outerShape.polys[0], holeShapes.flatMap(h => h.polys)), polys: outerShape.polys }; }
export const place = (d, x, y, s = 1, rot = 0, flip = false) => B.shape(d, B.xf(x, y, s, rot, flip));

// ---------- the world sheet (any size, paper tiled) ----------
let tile = null;
export function drawSheet2(ctx, P) {
  const [x0, y0, x1, y1] = P.plate, W = P.W, H = P.H;
  if (!tile) tile = B.noise1 && PAL ? null : null;
  ctx.save();
  ctx.fillStyle = PAL.paper; ctx.fillRect(-1200, -1200, W + 2400, H + 2400);
  const t = (P.tex ||= texture());
  ctx.globalCompositeOperation = 'multiply';
  for (let ox = -1080 * Math.ceil(1200 / 1080); ox < W + 1200; ox += 1080) for (let oy = -1920; oy < H + 1200; oy += 1920) ctx.drawImage(t, ox, oy, 1080, 1920);
  ctx.globalAlpha = .3; ctx.fillStyle = PAL.plateTone; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const b = 5;
  ctx.fillStyle = PAL.bevelDark; ctx.beginPath(); ctx.moveTo(x0 - b, y0 - b); ctx.lineTo(x1 + b, y0 - b); ctx.lineTo(x1, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x0 - b, y1 + b); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.bevelLight; ctx.beginPath(); ctx.moveTo(x1 + b, y0 - b); ctx.lineTo(x1 + b, y1 + b); ctx.lineTo(x0 - b, y1 + b); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,36,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x0 - b, y0 - b, x1 - x0 + 2 * b, y1 - y0 + 2 * b);
  ctx.restore();
}
import { paperTexture } from './engine/plate.js';
function texture() { return paperTexture(1080, 1920, 53); }

// ---------- ridges, skies, stars, rays ----------
export function ridgePts(x0, x1, y, amp, seed, { freq = .004, step = 8, rough = .5 } = {}) {
  const pts = []; for (let x = x0; x <= x1 + 1; x += step) pts.push([x, y + amp * ((noise1(x * freq, seed) - .5) * 2 + (noise1(x * freq * 3.1, seed + 9) - .5) * 2 * rough)]);
  return pts;
}
export const ridgePoly = (pts, yBottom) => Object.assign(B.ring([...pts, [pts[pts.length - 1][0], yBottom], [pts[0][0], yBottom]]), { crest: pts, yb: yBottom });
export function ridgeSlope(pts) { return x => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] < x) i++; const a = pts[i], b = pts[i + 1]; return (b[1] - a[1]) / (b[0] - a[0] || 1); }; }
export function ridgeY(pts) { return x => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] < x) i++; const a = pts[i], b = pts[i + 1], u = clamp((x - a[0]) / (b[0] - a[0] || 1)); return a[1] + (b[1] - a[1]) * u; }; }
// tone for a hill: darker with depth below the crest and on slopes turned from the light (falling to the right)
export function hillTone(pts, { base = .15, depth = .5, slope = 1.4, h = 220 } = {}) {
  const ry = ridgeY(pts), sl = x => (ry(x + 40) - ry(x - 40)) / 80;
  return (x, y) => clamp(base + depth * clamp((y - ry(x)) / h) + .5 * slope * clamp(sl(x) * 2, -.3, .4) * .5 + .1 * (noise1(x * .012 + y * .02, 3) - .5));
}
export function starShape(r) { const q = r * .16; return `M0,${-r} C${q},${-q} ${q},${-q} ${r},0 C${q},${q} ${q},${q} 0,${r} C${-q},${q} ${-q},${q} ${-r},0 C${-q},${-q} ${-q},${-q} 0,${-r} Z`; }
// a field of stars: outlines + a dot; returns halos (rings) for excluding the sky lines around them
export function stars(P, list, { t = [0, 1], id = 'st', w = 1.2 } = {}) {
  const halos = []; P.ink.group(id);
  list.forEach(([x, y, r, rot]) => { const s = place(starShape(r), x, y, 1, rot || 0); for (const p of s.polys) B.outline(P.ink, p, { w, light: LIGHT2, run: 0, step: 1.5, seed: Math.floor(x + y) }); P.ink.dot(x, y, 1.1); P.ink.add([[x - r * 1.3, y], [x + r * 1.3, y]], [.2, .5]); halos.push(B.ellipsePts(x, y, r * 1.9 + 5, r * 1.9 + 5, 0, 12)); });
  P.ink.schedule(id, t[0], t[1], { conc: 16, key: s => s.bb[1] * .02 + noise1(s.bb[0] * .01, 3) });
  return halos;
}
// a bundle of rays (God is light only): from point A spreading toward B; returns the wedge ring
export function rays(P, A, B2, spread, { n = 22, t = [0, 1], id = 'ray', w = .8, len = [.5, 1], seed = 3 } = {}) {
  const dx = B2[0] - A[0], dy = B2[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, R = RNG(seed);
  const wedge = [[A[0] + nx * spread * .08, A[1] + ny * spread * .08], [B2[0] + nx * spread, B2[1] + ny * spread], [B2[0] - nx * spread, B2[1] - ny * spread], [A[0] - nx * spread * .08, A[1] - ny * spread * .08]];
  P.ink.group(id);
  for (let i = 0; i < n; i++) { const f = (i + .5) / n * 2 - 1, a = R() * .3, lenf = mix(len[0], len[1], R()); const p0 = [A[0] + nx * spread * .08 * f + ux * L * a * .2, A[1] + ny * spread * .08 * f + uy * L * a * .2], p1 = [A[0] + dx * lenf + nx * spread * f, A[1] + dy * lenf + ny * spread * f]; const pts = []; for (let k = 0; k <= 24; k++) pts.push([mix(p0[0], p1[0], k / 24), mix(p0[1], p1[1], k / 24)]); P.ink.add(pts, pts.map((_, k) => w * (0.25 + .75 * Math.sin(Math.PI * Math.min(1, (k / 24) ** .7))) * (1 - Math.abs(f) * .4))); }
  P.ink.schedule(id, t[0], t[1], { conc: 8 });
  return wedge;
}
// the sun: a bare disc with a double rule, short rays around it
export function sun(P, x, y, r, { t = [0, 1], id = 'sun', rays: n = 28 } = {}) {
  P.ink.group(id); const c = B.ellipsePts(x, y, r, r, 0, 40); B.outline(P.ink, c, { w: 2, light: LIGHT2, run: 0, vary: .4 }); B.outline(P.ink, B.ellipsePts(x, y, r + 7, r + 7, 0, 48), { w: .8, run: 0, vary: .2 });
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, l0 = r + 16, l1 = r + 30 + (i % 2) * 34 + (noise1(i * 3.3, 4) * 14); P.ink.add([[x + Math.cos(a) * l0, y + Math.sin(a) * l0], [x + Math.cos(a) * (l0 + l1) / 2, y + Math.sin(a) * (l0 + l1) / 2], [x + Math.cos(a) * l1, y + Math.sin(a) * l1]], [.4, 1.5, .3]); }
  P.ink.schedule(id, t[0], t[1], { conc: 8 });
  return { halo: B.ellipsePts(x, y, r + 46, r + 46, 0, 36), disc: c };
}

// ---------- people: feet at (x, y), local height 200 ----------
const D = {
  robe: 'M -20,-148 C -31,-140 -41,-110 -47,-70 C -53,-35 -59,-12 -63,0 L 63,0 C 59,-14 53,-36 49,-70 C 43,-110 31,-140 20,-148 C 10,-154 -10,-154 -20,-148 Z',
  robeS: 'M -16,-148 C -25,-136 -33,-105 -38,-68 C -43,-35 -47,-14 -50,0 L 50,0 C 46,-14 42,-36 38,-68 C 34,-105 24,-136 16,-148 C 8,-153 -8,-153 -16,-148 Z',
  head: 'M 0,-190 C 11,-190 16,-180 16,-170 C 16,-158 9,-148 0,-146 C -9,-148 -16,-158 -16,-170 C -16,-180 -11,-190 0,-190 Z',
  cover: 'M -20,-168 C -21,-196 -9,-207 1,-207 C 12,-207 21,-196 20,-168 C 24,-152 28,-142 33,-132 C 12,-126 -12,-126 -33,-132 C -28,-142 -24,-152 -20,-168 Z',
  veil: 'M -20,-168 C -21,-197 -8,-208 2,-208 C 14,-208 25,-197 23,-168 C 31,-140 36,-96 33,-48 C 26,-52 20,-96 17,-128 L -12,-128 C -18,-140 -21,-156 -20,-168 Z',
  beard: 'M -14,-168 C -16,-148 -10,-130 0,-123 C 10,-130 16,-148 14,-168 C 9,-156 -9,-156 -14,-168 Z',
  drape: 'M -24,-146 C 2,-122 30,-84 54,-34 L 42,-22 C 20,-66 -8,-98 -30,-124 Z',
  bundle: 'M 0,-120 C 22,-132 46,-112 44,-80 C 42,-52 18,-42 0,-52 C -14,-70 -14,-104 0,-120 Z',
  arm: 'M -6,0 C -8,-20 -4,-38 6,-52 C 12,-38 12,-14 8,0 Z',
};
// opts: kind 'abrao'|'sarai'|'lo'|'servo'|'cana', flip, t:[t0,t1], excl, seed, colors:{} ; returns {polys (all, for excl), parts}
export function person(P, kind, x, y, h, o = {}) {
  const s = h / 200, f = !!o.flip, [t0, t1] = o.t || [0, 1], T = t1 - t0, id = o.id || ('p' + (P.n++)), seed = o.seed || (P.n * 7 + 3);
  const at = (d, dx = 0, dy = 0, sx = 1) => place(d, x + (f ? -dx : dx) * s, y + dy * s, s * sx, 0, f);
  const out = { polys: [], parts: {} };
  const tall = kind === 'abrao' ? 1 : kind === 'sarai' ? .93 : kind === 'lo' ? .84 : 1;
  const sc = tall;
  const robeD = kind === 'sarai' || kind === 'lo' ? D.robeS : D.robe;
  const head = place(D.head, x, y, s * sc, 0, f), cover = place(kind === 'sarai' ? D.veil : D.cover, x, y, s * sc, 0, f), robe = place(robeD, x, y, s * sc, 0, f);
  const heads = [head.polys[0]];
  const parts = [];
  const mk = (name, sh, op) => { parts.push([name, sh, op]); out.parts[name] = sh; out.polys.push(...sh.polys); return sh; };
  // back to front: bundle, robe, drape, cover, head, beard
  if (kind === 'lo' || o.bundle) { mk('bundle', place(D.bundle, x + (f ? 1 : -1) * 22 * s, y + 8 * s, s * sc * .85, 0, f), { spacing: 3.6 * s + 1.4, angle: .9 }); }
  mk('robe', robe, { spacing: 3 * s + 1.4, angle: -.25, excl: [...heads], base: .3 });
  if (kind === 'abrao') mk('drape', place(D.drape, x, y, s, 0, f), { spacing: 3.2 * s + 1.5, angle: .7, base: .3 });
  mk('cover', cover, { spacing: 3 * s + 1.4, angle: .5, excl: heads, base: kind === 'sarai' ? .25 : .12 });
  mk('head', head, { spacing: 2 * s + 1.2, angle: -.6, base: -.02, cross: false, third: false, wMax: 1.1 });
  if (kind === 'abrao') mk('beard', place(D.beard, x, y, s, 0, f), { spacing: 2.4 * s + 1.1, angle: 1.45, base: -.05, cross: false, third: false, wMax: .9, noOutlineHeavy: true });
  const polysAll = out.polys;
  for (const [name, sh, op] of parts) {
    const ex = op.excl ? [...op.excl] : null;
    P.eng(sh, { id: id + name, t: [t0 + T * (name === 'head' || name === 'beard' ? .45 : name === 'cover' ? .3 : 0), t1], spacing: op.spacing, angle: op.angle, base: op.base, cross: op.cross, third: op.third, wMax: op.wMax || 1.9, excl: [...(ex || []), ...(o.excl || [])], outW: name === 'head' ? 1.1 : 1.5 * clamp(s * 1.2, .8, 2), seed: seed + name.length, run: 60, thr: name === 'beard' ? .3 : .12 });
  }
  if (o.armsUp) {
    const sc2 = s * sc; const arm = (sx) => place(`M ${sx * 16},-140 C ${sx * 30},-160 ${sx * 40},-196 ${sx * 46},-226 L ${sx * 56},-224 C ${sx * 54},-190 ${sx * 44},-152 ${sx * 30},-130 Z`, x, y, sc2, 0, f);
    const hand = sx => place(`M ${sx * 46},-224 C ${sx * 42},-236 ${sx * 50},-244 ${sx * 56},-238 C ${sx * 60},-232 ${sx * 58},-226 ${sx * 56},-222 Z`, x, y, sc2, 0, f);
    for (const sx of [-1, 1]) { const A = arm(sx), Hh = hand(sx); out.polys.push(...A.polys, ...Hh.polys); P.eng(A, { id: id + 'arm' + sx, t: [t0 + T * .4, t1], spacing: 3.2 * s + 1.4, angle: 1.2, base: .3, third: false, wMax: 1.4, outW: 1.5 * clamp(s * 1.2, .8, 2), run: 40, excl: o.excl }); P.eng(Hh, { id: id + 'hd' + sx, t: [t0 + T * .6, t1], spacing: 2 * s + 1, base: 0, cross: false, third: false, wMax: .9, outW: 1.2, run: 0, excl: o.excl }); }
  }
  // staff + hand
  if (kind === 'abrao' || o.staff) {
    const sx = x + (f ? -1 : 1) * 55 * s, pts = []; for (let k = 0; k <= 12; k++) pts.push([sx + (k % 2 ? .3 : -.3) * s, y - 218 * s * sc + k / 12 * 218 * s * sc]);
    P.ink.group(id + 'staff'); B.outline(P.ink, pts, { closed: false, w: 2.4 * clamp(s, .6, 2), taper: 6, run: 0, swell: false, excl: o.excl }); B.outline(P.ink, [[sx + 2.2 * s, y - 218 * s * sc], [sx + 2.2 * s, y]], { closed: false, w: .8 * clamp(s, .6, 1.6), taper: 4, run: 0, swell: false });
    P.ink.schedule(id + 'staff', t0 + T * .3, t0 + T * .6, { conc: 2 });
    out.staff = [sx, y - 218 * s * sc, y];
  }
  out.top = y - 208 * s * sc; out.head = [x, y - 168 * s * sc, 18 * s * sc];
  out.feet = y;
  return out;
}

// donkey (side view, faces left unless flip)
const DONKEY = 'M -62,-70 C -60,-92 -40,-100 -18,-98 C 4,-100 28,-98 44,-90 C 56,-98 66,-112 70,-132 C 74,-138 80,-134 82,-126 C 86,-112 86,-96 80,-82 C 78,-70 80,-50 78,-36 L 70,-4 L 62,-4 L 66,-34 L 62,-56 C 50,-44 36,-44 24,-52 L 22,-4 L 14,-4 L 12,-48 C -2,-46 -16,-48 -26,-52 L -34,-4 L -42,-4 L -44,-52 C -52,-56 -60,-62 -62,-70 Z';
export function donkey(P, x, y, s, o = {}) {
  const f = !!o.flip, id = o.id || ('d' + (P.n++)), [t0, t1] = o.t || [0, 1];
  const body = place(DONKEY, x, y, s, 0, f);
  const load = place('M -40,-98 C -44,-124 -10,-132 12,-124 C 30,-120 40,-110 38,-96 C 20,-90 -20,-90 -40,-98 Z', x, y, s, 0, f);
  const ex = o.excl || [];
  P.eng(body, { id: id + 'b', t: [t0, t1], spacing: 3 * s + 1.6, angle: .3, base: .2, third: false, wMax: 1.3, outW: 1.4 * clamp(s * 1.6, .8, 2), run: 50, excl: [...load.polys, ...ex] });
  P.eng(load, { id: id + 'l', t: [t0 + (t1 - t0) * .3, t1], spacing: 3 * s + 1.6, angle: -.5, base: .3, third: false, wMax: 1.3, outW: 1.4 * clamp(s * 1.6, .8, 2), run: 40, excl: ex });
  return { polys: [...body.polys, ...load.polys], body, load };
}
const SHEEP = 'M -24,-24 C -34,-38 -22,-54 -6,-50 C 2,-60 22,-58 26,-46 C 38,-46 42,-30 34,-22 C 36,-14 30,-6 24,-8 L 22,0 L 17,0 L 17,-8 L -10,-8 L -10,0 L -15,0 L -15,-8 C -24,-8 -28,-16 -24,-24 Z M 28,-44 C 40,-50 52,-42 50,-32 C 46,-28 38,-30 32,-34 Z';
export function sheep(P, x, y, s, o = {}) {
  const sh = place(SHEEP, x, y, s, 0, !!o.flip), id = o.id || ('sh' + (P.n++)), [t0, t1] = o.t || [0, 1];
  P.eng(sh, { id, t: [t0, t1], spacing: 2.6 * s + 1.4, angle: .8, base: .15, cross: false, third: false, wMax: 1.1, outW: 1.2 * clamp(s * 1.5, .8, 1.8), run: 40, excl: o.excl });
  return sh;
}
// a tree (oak): trunk, spreading canopy (lobes). Returns {trunk, canopy}
export function oak(P, x, y, s, o = {}) {
  const id = o.id || ('oak' + (P.n++)), [t0, t1] = o.t || [0, 1], T = t1 - t0, bare = !!o.bare;
  const trunk = place('M -22,0 C -18,-60 -26,-120 -14,-190 C -20,-230 -52,-250 -90,-262 L -84,-276 C -48,-266 -24,-252 -8,-236 C 0,-250 14,-262 40,-282 L 48,-270 C 24,-250 12,-236 10,-216 C 20,-170 18,-110 24,-50 C 28,-24 34,-8 44,0 Z', x, y, s, 0, !!o.flip);
  const out = { trunk, polys: [...trunk.polys] };
  if (!bare) {
    const lobes = [[-130, -300, 90], [-30, -350, 100], [84, -320, 96], [170, -280, 70], [-190, -250, 62], [10, -280, 86], [-90, -240, 60], [100, -240, 62]];
    let d = ''; // union by drawing separate rings and hatching each with excl of the previous
    const rings = lobes.map(([lx, ly, r], i) => B.ring(B.ellipsePts(x + lx * s * (o.flip ? -1 : 1), y + ly * s, r * s, r * s * .82, 0, 26).map(([px, py], k) => [px + (noise1(k * .7 + i * 3, 5) - .5) * 14 * s, py + (noise1(k * .9 + i, 7) - .5) * 14 * s])));
    out.canopy = rings; rings.forEach(r => out.polys.push(...r.polys));
    const ex = o.excl || [];
    P.eng(trunk, { id: id + 't', t: [t0, t0 + T * .6], spacing: 3.4 * s + 1.2, angle: 1.35, base: .35, third: false, wMax: 1.7, outW: 1.8, run: 70, excl: [...rings.flatMap(r => r.polys), ...ex] });
    rings.forEach((r, i) => { const later = rings.slice(i + 1).flatMap(q => q.polys); P.eng(r, { id: id + 'c' + i, t: [t0 + T * (.2 + .06 * i), t0 + T * (.5 + .06 * i)], spacing: 4 * s + 1.4, angle: .5 + i * .35, base: .25, radius: 70 * s, third: i % 2 === 0, wMax: 1.5, outW: 1.3, run: 40, pinch: .7, excl: [...later, ...ex], seed: 4 + i }); });
  } else {
    const ex = o.excl || [];
    P.eng(trunk, { id: id + 't', t: [t0, t0 + T * .7], spacing: 3.4 * s + 1.2, angle: 1.35, base: .35, third: false, wMax: 1.7, outW: 1.9, run: 70, excl: ex });
    // bare twigs
    P.ink.group(id + 'tw'); const R = RNG(11);
    const tw = (px, py, a, l, w, dep) => { if (dep > 4 || l < 10) return; const pts = [[px, py]]; let X = px, Y = py, A = a; for (let k = 0; k < 6; k++) { A += (R() - .5) * .35; X += Math.cos(A) * l / 6; Y += Math.sin(A) * l / 6; pts.push([X, Y]); } P.ink.add(pts, pts.map((_, k) => Math.max(.3, w * (1 - k / 6.5)))); tw(X, Y, A - .5 - R() * .3, l * .66, w * .65, dep + 1); tw(X, Y, A + .45 + R() * .3, l * .62, w * .6, dep + 1); if (dep < 2) tw(pts[3][0], pts[3][1], A + (R() < .5 ? -.9 : .9), l * .5, w * .5, dep + 2); };
    const f = o.flip ? -1 : 1;
    tw(x - 86 * s * f, y - 268 * s, -2.7 * f + (f < 0 ? Math.PI + .0 : 0), 110 * s, 4.2 * s, 0);
    tw(x + 42 * s * f, y - 276 * s, -.5 * f + (f < 0 ? Math.PI : 0) - (f < 0 ? 0 : 0), 120 * s, 4 * s, 0);
    tw(x - 8 * s * f, y - 236 * s, -1.57, 130 * s, 4.4 * s, 0);
    P.ink.schedule(id + 'tw', t0 + T * .4, t1, { conc: 5 });
  }
  return out;
}
// a flat-roofed house of mud brick (front + side face); returns polys
export function house(P, x, y, w, h, o = {}) {
  const id = o.id || ('h' + (P.n++)), [t0, t1] = o.t || [0, 1], dd = w * .28;
  const front = B.ring([[x, y - h], [x + w, y - h], [x + w, y], [x, y]]), side = B.ring([[x + w, y - h], [x + w + dd, y - h - dd * .5], [x + w + dd, y - dd * .5], [x + w, y]]), top = B.ring([[x, y - h], [x + dd, y - h - dd * .5], [x + w + dd, y - h - dd * .5], [x + w, y - h]]);
  const ex = o.excl || [];
  P.eng(front, { id: id + 'f', t: [t0, t1], spacing: 4.4, angle: 0, tone: () => .22, third: false, cross: false, wMax: 1.1, outW: 1.7, run: 0, excl: ex });
  P.eng(side, { id: id + 's', t: [t0, t1], spacing: 3.6, angle: -.15, tone: () => .62, thr: .12, wMax: 1.6, outW: 1.7, run: 0, excl: ex, t2: .55 });
  P.eng(top, { id: id + 't', t: [t0, t1], spacing: 6, angle: 0, tone: () => .08, thr: .05, third: false, cross: false, wMax: .8, outW: 1.5, run: 0, excl: ex });
  // door
  if (o.door !== false) { const dw = w * .22, dx = x + w * (o.doorAt ?? .36), door = B.ring([[dx, y], [dx, y - h * .5], [dx + dw, y - h * .5], [dx + dw, y]]); P.eng(door, { id: id + 'd', t: [t0, t1], spacing: 2.6, angle: 1.4, tone: () => .85, wMax: 1.8, outW: 1.4, run: 0, third: true, excl: ex }); }
  return { polys: [...front.polys, ...side.polys, ...top.polys], front, side, top };
}
// stones for the altar
export function stone(P, x, y, w, h, o = {}) {
  const R = RNG(Math.floor(x * 3 + y)), pts = []; const n = 9;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([x + Math.cos(a) * w / 2 * (.84 + R() * .3), y + Math.sin(a) * h / 2 * (.84 + R() * .3)]); }
  const sh = B.ring(B.resample([...pts, pts[0]], 3).slice(0, -1));
  const tone = B.formTone(sh.polys, { light: LIGHT2, base: .12, radius: Math.min(w, h) * .6 });
  P.eng(sh, { id: o.id || ('st' + (P.n++)), t: o.t || [0, 1], tone, spacing: o.spacing || 3.2, angle: o.angle ?? -.5, wMax: 1.6, outW: 2, run: 50, excl: o.excl, cross: true });
  return sh;
}
// small label text in world space (engraved caps), used for map/places
export function labelPos(ctx, P) { }

// ---------- roundel: a magnification in a double-ruled circle, authored at radius 500 and scaled in ----------
export class Roundel {
  constructor(build) { this.P = new Plate({ W: 1000, H: 1000, plate: [0, 0, 1000, 1000], noBorder: true }); build(this.P); }
  // x,y centre, r radius (screen/world units), lt: local cut time, flight: eased progress for the frame scribe 0..1
  draw(ctx, x, y, r, lt, { frame = 1, clipX = null } = {}) {
    if (frame <= 0) return;
    const k = r / 500;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r - 3, 0, 7); ctx.clip();
    ctx.fillStyle = '#f6efdc'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.strokeStyle = 'rgba(28,21,16,.16)'; ctx.lineWidth = .7; for (let yy = -500; yy < 500; yy += 11) { ctx.beginPath(); ctx.moveTo(x - r, y + yy * k); ctx.lineTo(x + r, y + yy * k); ctx.stroke(); }
    ctx.translate(x - 500 * k, y - 500 * k); ctx.scale(k, k);
    if (clipX != null) { ctx.beginPath(); ctx.rect(clipX, -50, 1100, 1100); ctx.clip(); }
    this.P.wash.draw(ctx, lt); this.P.ink.draw(ctx, lt);
    ctx.restore();
    B && 0;
  }
}
export function frameRing(ctx, x, y, r, p) {
  if (p <= 0) return; ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineCap = 'round';
  const a0 = -Math.PI / 2 - .4; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + Math.PI * 2 * clamp(p)); ctx.stroke();
  ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r - Math.max(4, r * .035), a0, a0 + Math.PI * 2 * clamp(p * 1.1 - .1)); ctx.stroke(); ctx.restore();
}
export function leaderLine(ctx, from, to, p, w = 1) {
  if (p <= 0) return; const x = mix(from[0], to[0], clamp(p)), y = mix(from[1], to[1], clamp(p));
  ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(from[0], from[1], 3, 0, 7); ctx.fill(); ctx.restore();
}
// a hand laying a stone: forearm in a sleeve from the right, fingers over the stone; returns polys
export function handWithStone(P, x, y, s, o = {}) {
  const [t0, t1] = o.t || [0, 1], id = o.id || 'hand', T = t1 - t0, ex = o.excl || [];
  const sleeve = place('M 40,-60 C 120,-70 220,-30 330,40 L 380,120 L 290,150 C 210,90 120,40 40,40 Z', x, y, s);
  const palm = place('M -34,-56 C -10,-78 40,-74 56,-52 C 66,-30 62,10 40,32 C 20,46 -14,40 -30,18 C -44,-6 -48,-36 -34,-56 Z', x, y, s);
  const fingers = [[-30, -54, -52, -20, -20], [-8, -70, -26, -34, -16], [18, -74, 6, -38, -14], [42, -62, 34, -28, -12]].map(([a, b, c, d]) => place(`M ${a},${b} C ${a - 6},${b - 8} ${a - 18},${b + 4} ${c},${d + 36} C ${c + 6},${d + 40} ${c + 20},${d + 28} ${a + 14},${b + 6} Z`, x, y, s));
  const thumb = place('M 52,-30 C 70,-44 92,-30 88,-14 C 84,-2 66,6 54,2 Z', x, y, s);
  P.eng(sleeve, { id: id + 'sl', t: [t0, t0 + T * .6], spacing: 3.4, angle: .4, base: .3, thr: .1, wMax: 1.5, outW: 1.8, run: 80, excl: [...palm.polys, ...ex] });
  P.eng(palm, { id: id + 'pa', t: [t0 + T * .3, t1], spacing: 2.4, angle: -.5, base: .12, wMax: 1.2, outW: 1.6, run: 50, excl: ex });
  fingers.forEach((f, k) => P.eng(f, { id: id + 'f' + k, t: [t0 + T * (.5 + .08 * k), t1], spacing: 2.2, angle: 1.1, base: .2, cross: false, third: false, wMax: 1, outW: 1.3, run: 0, excl: ex }));
  P.eng(thumb, { id: id + 'th', t: [t0 + T * .6, t1], spacing: 2.2, angle: -.3, base: .2, cross: false, third: false, wMax: 1, outW: 1.3, run: 0, excl: ex });
  return { polys: [...sleeve.polys, ...palm.polys, ...thumb.polys, ...fingers.flatMap(f => f.polys)], sleeve, palm };
}
