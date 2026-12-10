// bust.js — Abrão's face (bust), drawn for close-ups. Local units ≈ px at s=1; head centre (0,0).
// opts: look [ix,iy] (eyes), lids 0..1 (1 = closed), tilt (rad), t0..t1 timing; returns {polys, skin, hood, beard, eye}
import { B, place, LIGHT2, clamp, mix } from './art.js';
const FACE = 'M -88,-40 C -80,-92 -40,-110 0,-110 C 40,-110 80,-92 88,-40 C 92,30 68,96 22,136 C 10,148 -10,148 -22,136 C -68,96 -92,30 -88,-40 Z';
const HOOD = 'M -140,60 C -148,-90 -102,-206 0,-209 C 102,-206 148,-90 140,60 C 138,130 176,196 228,300 L 228,500 L -228,500 L -228,300 C -176,196 -138,130 -140,60 Z';
const BEARD = 'M -90,6 C -104,80 -84,170 -38,236 C -18,262 18,262 38,236 C 84,170 104,80 90,6 C 74,56 38,84 0,86 C -38,84 -74,56 -90,6 Z';
const MOUSTACHE = 'M -40,54 C -22,38 -6,44 0,50 C 6,44 22,38 40,54 C 26,72 8,66 0,62 C -8,66 -26,72 -40,54 Z';
const NOSEFACE = 'M 6,-24 C 20,6 28,26 22,42 L 8,40 C 12,20 10,0 6,-24 Z';
export function bust(P, cx, cy, s, o = {}) {
  const [t0, t1] = o.t || [0, 1], T = t1 - t0, tilt = o.tilt || 0, look = o.look || [0, 0], lids = o.lids || 0, id = o.id || 'bust', ex0 = o.excl || [];
  const at = (d, k = 1) => place(d, cx, cy, s * k, tilt);
  const R = ([x, y]) => { const c = Math.cos(tilt), sn = Math.sin(tilt); return [cx + (x * c - y * sn) * s, cy + (x * sn + y * c) * s]; };
  const face = at(FACE), hood = at(HOOD), beard = at(BEARD), mous = at(MOUSTACHE), noseF = at(NOSEFACE);
  const ink = P.ink;
  // --- eyes first (the hook): almond, lid, iris, pupil, brow
  const eyes = [], eyeRings = [];
  for (const sx of [-1, 1]) {
    const ex = sx * 37, ey = -22;
    const ol = B.shape(`M -19,1 C -10,-11 10,-11 19,0 C 10,7 -10,7 -19,1 Z`, B.xf(cx, cy, s, tilt)); // placeholder to get transform
    const E = p => R([ex + p[0], ey + p[1]]);
    const eyeShape = B.fromSubs([{ pts: [[-19, 1], [-14, -5], [-6, -9], [2, -9.5], [10, -7], [19, 0], [10, 5], [0, 7], [-10, 5]].map(E), closed: true }]);
    // smooth the almond
    const almond = B.ring(B.resample([...eyeShape.polys[0], eyeShape.polys[0][0]], 1.5));
    eyes.push(almond);
    const ix = ex + look[0] * 7, iy = ey - 1 + look[1] * 5;
    const iris = B.ring(B.ellipsePts(...R([ix, iy]), 7.4 * s, 7.4 * s * (1 - lids * .4), 0, 30));
    const pupil = B.ring(B.ellipsePts(...R([ix, iy]), 3.6 * s, 3.6 * s, 0, 20));
    const g = id + 'eye' + sx;
    ink.group(g);
    if (lids < .7) {
      // upper lid heavy, lower lid light, crease above
      B.stroke(ink, [[-21, 2], [-13, -6], [-4, -10.5], [6, -10.5], [14, -6], [21, 1]].map(E), 2.6 * s, { taper: 8 * s, run: 0 });
      B.stroke(ink, [[-17, 3], [-8, 7], [4, 7.5], [14, 4]].map(E), 1.1 * s, { taper: 6 * s, run: 0 });
      B.stroke(ink, [[-24, -3], [-13, -12], [0, -16], [12, -14], [22, -8]].map(E), 1.2 * s, { taper: 10 * s, run: 0 });
      // iris and pupil clipped to the almond by drawing arcs only inside
      B.outline(ink, iris.polys[0].filter(([x, y]) => B.inPoly(almond.polys, x, y)), { closed: false, w: 1.5 * s, run: 0, taper: 2 });
      B.hatch(ink, iris.polys, { angle: .3, spacing: 1.3 * s + .6, tone: () => .8, thr: .1, wMax: 1.2, excl: [], seed: 4, swell: .3, taper: 3 });
      ink.dot(...R([ix - 2.2 * (o.look ? 1 : 1), iy - 2.2]), .1);
      // pupil dot
      ink.dot(pupil.polys[0].reduce((a, p) => a + p[0], 0) / pupil.polys[0].length, pupil.polys[0].reduce((a, p) => a + p[1], 0) / pupil.polys[0].length, 3.4 * s);
    } else {
      B.stroke(ink, [[-20, 0], [-10, 5], [0, 7], [10, 5], [20, 0]].map(E), 3 * s, { taper: 8 * s, run: 0 });
      B.stroke(ink, [[-17, 6], [-6, 11], [8, 11], [17, 7]].map(E), .8 * s, { taper: 6 * s, run: 0 });
      for (let k = 0; k < 6; k++) B.stroke(ink, [[-14 + k * 5.6, 5.5], [-15 + k * 5.6, 10]].map(E), .9 * s, { taper: 3, run: 0, swell: false });
    }
    // brows: heavy near the nose, tapering to the temple, white tufts
    const bx = [[sx * 12, -45], [sx * 30, -52], [sx * 52, -52], [sx * 70, -42]];
    const brow = bx.map(p => R(p));
    B.stroke(ink, brow, 4 * s, { taper: 12 * s, run: 0, swell: false });
    B.stroke(ink, bx.map(([x, y]) => R([x, y - 3.5])), 1.8 * s, { taper: 10 * s, run: 0 });
    for (let k = 0; k < 9; k++) { const u = k / 8, X = mix(sx * 14, sx * 66, u), Y = -47 - 6 * Math.sin(u * 2.6) + u * 6; B.stroke(ink, [R([X, Y + 3]), R([X + sx * (3 + k % 3), Y - 6 - (k % 2) * 3])], .9 * s, { taper: 3, run: 0, swell: false }); }
    // crow's feet and under-eye creases
    for (let k = 0; k < 3; k++) B.stroke(ink, [R([ex + sx * 22, ey + (k - 1) * 5]), R([ex + sx * 38, ey + (k - 1) * 11 + 2]), R([ex + sx * 46, ey + (k - 1) * 12 + 6])], .9 * s, { taper: 8, run: 0 });
    B.stroke(ink, [[-18, 12], [-4, 17], [12, 14]].map(([x, y]) => R([ex + x, ey + y])), .8 * s, { taper: 8, run: 0 });
    ink.schedule(g, (o.eyeT ? o.eyeT[0] : t0), (o.eyeT ? o.eyeT[1] : t0 + T * .3), { conc: 3 });
    eyeRings.push(almond);
  }
  // --- nose, mouth, wrinkles
  const nose = id + 'nose'; ink.group(nose);
  B.stroke(ink, [[-8, -30], [-3, -10], [3, 12], [10, 30], [14, 36]].map(R), 1.8 * s, { taper: 10 * s, run: 0 });
  B.stroke(ink, [[-16, 36], [-10, 42], [0, 44], [10, 41], [18, 34]].map(R), 1.6 * s, { taper: 6 * s, run: 0 });
  B.stroke(ink, [[8, 38], [14, 41], [19, 36]].map(R), 2.2 * s, { taper: 3 * s, run: 0 });
  B.stroke(ink, [[-12, 39], [-16, 36]].map(R), 1.4 * s, { taper: 2, run: 0 });
  for (const sy of [-96, -84, -72]) B.stroke(ink, [[-64, sy + 6], [-34, sy - 2], [0, sy - 4], [34, sy - 1], [66, sy + 6]].map(R), (sy === -84 ? 1.6 : 1.1) * s, { taper: 28 * s, run: 0 });
  B.stroke(ink, [[-44, 24], [-34, 44], [-26, 62]].map(R), 1.1 * s, { taper: 8 * s, run: 0 }); B.stroke(ink, [[44, 22], [36, 44], [28, 64]].map(R), 1.1 * s, { taper: 8 * s, run: 0 });
  B.stroke(ink, [[-14, 70], [-5, 74], [5, 74], [14, 70]].map(R), 2.4 * s, { taper: 6 * s, run: 0 });
  ink.schedule(nose, t0 + T * .25, t0 + T * .5, { conc: 4 });
  // --- tone: face = pillow + eye sockets + right cheek + under brow
  const base = B.formTone(face.polys, { light: LIGHT2, base: .08, radius: 90 * s, rim: .35 });
  const sock = (x, y, rx, ry, v) => B.blobTone(...R([x, y]), rx * s, ry * s, v, .9);
  const tone = (x, y) => clamp(Math.max(base(x, y), sock(-37, -28, 34, 22, .5)(x, y), sock(37, -28, 34, 22, .42)(x, y), sock(62, 40, 30, 60, .5)(x, y), sock(-60, 40, 26, 50, .22)(x, y), sock(12, 38, 22, 14, .45)(x, y)) + (noise(x, y) - .5) * .08);
  const exBeard = [...beard.polys, ...mous.polys], eyeEx = []; // eyes are cut as lines; the face hatch stops at the almond
  P.eng(face, { id: id + 'face', t: [t0 + T * .08, t0 + T * .6], tone, spacing: 2.35 * s, angle: -.55, wMax: 1.45, outW: 1.7 * s ** .5, run: 70, excl: [...exBeard, ...eyeRings, ...ex0], thr: .16, t2: .5, t3: .8 });
  P.eng(noseF, { id: id + 'nf', t: [t0 + T * .3, t0 + T * .5], tone: () => .75, spacing: 2 * s, angle: -.9, wMax: 1.3, outW: .01, ol: false, cross: false, third: false, excl: [...ex0] });
  // moustache and beard: white hair, lines combed down and outward
  const flow = (x, y) => { const rx = (x - cx) / s, ry = (y - cy) / s; return Math.atan2(1, clamp(rx / 90, -1, 1) * .55) };
  const bt = (x, y) => clamp(.3 + .5 * clamp(((y - cy) / s - 60) / 200) + .35 * Math.abs((x - cx) / s) / 100 * .6 + (x > cx ? .12 : 0) + (noise(x * .6, y * .6) - .5) * .18);
  P.eng(beard, { id: id + 'beard', t: [t0 + T * .45, t0 + T * .95], tone: bt, spacing: 2.9 * s, angle: Math.PI / 2 + tilt, bend: .0006 / s, wMax: 1.25, outW: 1.7 * s ** .5, run: 80, excl: [...mous.polys, ...ex0], thr: .1, cross: false, third: false, wobble: .8 });
  P.eng(mous, { id: id + 'mou', t: [t0 + T * .5, t0 + T * .8], tone: () => .38, spacing: 2.3 * s, angle: .2 + tilt, wMax: 1.2, outW: 1.3, run: 40, cross: false, third: false, excl: ex0 });
  // hood: heavy folds, strongly modelled
  const hbb = B.bboxOf(hood.polys);
  const ht = (x, y) => clamp(.42 + .35 * clamp((y - cy) / s / 300) + .3 * clamp(1 - Math.hypot((x - cx) / s - 0, (y - cy) / s + 80) / 260) * 0 + (x > cx ? .2 : -.04) * clamp(Math.abs(x - cx) / (160 * s)) + (noise(x * .02, y * .02) - .5) * .25);
  P.eng(hood, { id: id + 'hood', t: [t0 + T * .35, t0 + T], tone: ht, spacing: 3.8 * s, angle: 1.15 + tilt * .5, bend: -.0008 / s, wMax: 1.9, outW: 2.2 * s ** .5, run: 120, excl: [...face.polys, ...beard.polys, ...mous.polys, ...ex0], thr: .1, t2: .45, t3: .72 });
  // head-rope (agal) across the hood, and the staff held beside him
  const hr = id + 'rope'; ink.group(hr);
  for (const dy of [-132, -144]) B.stroke(ink, [[-136, -50], [-100, dy + 14], [-50, dy - 4], [0, dy - 8], [50, dy - 4], [100, dy + 14], [136, -50]].map(R), (dy === -132 ? 3 : 1.6) * s, { taper: 30 * s, run: 0 });
  ink.schedule(hr, t0 + T * .5, t0 + T * .75, { conc: 2 });
  if (!o.noStaff) { const sg = id + 'staff'; ink.group(sg); const stf = k => [[212 + k * 9, -300 + k * 4], [214 + k * 9, 100], [212 + k * 9, 500]].map(R); B.stroke(ink, stf(0), 3.4 * s, { taper: 20, run: 0, swell: false }); B.stroke(ink, stf(1), 1.2 * s, { taper: 20, run: 0, swell: false }); B.stroke(ink, [[200, -296], [212, -318], [226, -300], [214, -286]].map(R), 2 * s, { taper: 4, run: 0 }); ink.schedule(sg, t0 + T * .7, t1, { conc: 2 }); }
  // drapery: heavy tapered fold lines falling from the hood to the shoulders
  const fg = id + 'folds'; ink.group(fg);
  for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { const x0 = sx * (132 + k * 3), y0 = 70 + k * 46, pts = []; for (let u = 0; u <= 1; u += .05) pts.push(R([x0 + sx * (u * u * (60 + k * 24) + u * 10), y0 + u * (330 - k * 30) + Math.sin(u * 5 + k) * 6])); B.outline(ink, pts.filter(([x, y]) => !B.inAny([...face.polys, ...beard.polys], x, y)), { closed: false, w: (2.2 - k * .2) * s ** .5, taper: 24, run: 0, excl: [...face.polys, ...beard.polys] }); }
  ink.schedule(fg, t0 + T * .6, t1, { conc: 6 });
  return { polys: [...face.polys, ...hood.polys, ...beard.polys], face, hood, beard, eyes, R };
}
const noise = (x, y) => B.noise2(x * .05, y * .05, 5);
