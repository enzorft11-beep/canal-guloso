// scenes.js — the 15 plates. Each builder returns a Plate with .cam(lt) (the loupe) and ink/wash timed in scene seconds.
import { B, Plate, PAL, rect, circ, holePath, place, ease, easeOut, easeIO, clamp, mix, noise1, RNG, ridgePts, ridgePoly, ridgeY, ridgeSlope, hillTone, stars, rays, sun, person, donkey, sheep, oak, house, stone, LIGHT2, starShape, Roundel, frameRing, leaderLine, handWithStone } from './art.js';
import { engraveText, writeScript } from './engine/plate.js';
import { bust } from './bust.js';
import { DURS } from './story.js';

// camera: keyframes [t, x, y, z, rot] ; z interpolated in log space, others smoothstep per segment
export function track(keys) {
  return lt => {
    if (lt <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], z: keys[0][3], r: keys[0][4] || 0 };
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (lt <= b[0]) { const u = ease((lt - a[0]) / (b[0] - a[0])); return { x: mix(a[1], b[1], u), y: mix(a[2], b[2], u), z: Math.exp(mix(Math.log(a[3]), Math.log(b[3]), u)), r: mix(a[4] || 0, b[4] || 0, u) }; }
    }
    const k = keys[keys.length - 1]; return { x: k[1], y: k[2], z: k[3], r: k[4] || 0 };
  };
}
const skyTone = (top, bot, y0, y1) => (x, y) => clamp(mix(top, bot, clamp((y - y0) / (y1 - y0))) + (noise1(x * .01 + y * .004, 2) - .5) * .06);
export const TRANS = ['lay', 'lay', 'peel', 'lay', 'lay', 'peel', 'lay', 'lay', 'peel', 'lay', 'lay', 'lay', 'lay', 'lay', 'lay'];


const COL = { abrao: '#8a6a3d', sarai: '#a64a45', lo: '#6f7a45', skin: '#b98558', night: '#33507c', dusk: '#d8a384', gold: '#e8b84a', green: '#7f9a5a', buff: '#d2b98a' };
const SKY = (P, o) => P.lines(rect(70, o.y0 ?? 168, P.plate[2] - 26, o.y1).polys, { id: o.id || 'sky', t: o.t, tone: skyTone(o.top, o.bot, o.y0 ?? 168, o.y1), spacing: o.sp || 6, excl: o.excl || [], conc: 30, wMax: o.wMax || 1.5, seed: o.seed || 7, cross: o.cross ?? false });
const groundLines = (P, y0, y1, t, o = {}) => P.lines(rect(70, y0, (o.x1 ?? 1010), y1).polys, { id: o.id || 'gr', t, tone: (x, y) => clamp(.18 + .55 * clamp((y - y0) / (y1 - y0)) + (noise1(x * .02, y * .03, 4) - .5) * .25), spacing: o.sp || 7, excl: o.excl || [], dash: o.dash ?? .035, wMax: o.wMax || 1.8, seed: o.seed || 3, conc: 25, angle: o.angle ?? 0 });

// ---- 0 / 14: the call at night. 14 is the same plate, already printed (state of the plate), pushing back into the eye.
function nightBust(done) {
  const D = done ? -10 : 0, T = (a, b) => [a + D, b + D];
  const P = new Plate(), cx = 540, cy = 790, s = 2.0;
  const b = bust(P, cx, cy, s, { t: T(-0.9, 3.6), eyeT: T(-0.9, 1.0), look: [-.45, -.7] });
  const beam = rays(P, [70, 80], [500, 660], 200, { t: T(.8, 2.6), n: 30, id: 'beam', w: 1.1 });
  const st = stars(P, [[860, 270, 14], [720, 420, 9], [930, 520, 11], [640, 250, 8], [330, 360, 8, .2], [150, 640, 10], [960, 760, 8], [880, 920, 7], [190, 920, 7]], { t: T(1.2, 2.6) });
  const sky = rect(70, 168, 1010, 1830);
  P.lines(sky.polys, { id: 'sky', t: T(.4, 3.2), tone: skyTone(.78, .22, 150, 1500), spacing: 5.8, excl: [...b.polys, beam, ...st], conc: 30, wMax: 1.7, seed: 7, cross: .62 });
  P.washFor(sky, COL.night, { t0: 2.0 + D, dur: 1.6, alpha: .62, origin: [900, 300], backruns: 0, cut: [b.hood, { polys: [beam] }] });
  P.washFor(b.face, COL.skin, { t0: 3.0 + D, dur: 1.1, alpha: .6, origin: [470, 700], cut: [b.beard] });
  P.washFor(b.hood, COL.abrao, { t0: 3.2 + D, dur: 1.3, alpha: .55, origin: [540, 1200], backruns: 1, cut: [b.face, b.beard] });
  P.washFor({ path: holePath(beam, []), polys: [beam] }, '#e8c36a', { t0: 3.6 + D, dur: 1.2, alpha: .35, origin: [90, 100], backruns: 0 });
  if (done) { const g = [[860, 270, 14], [720, 420, 9], [930, 520, 11], [640, 250, 8]].map(([x, y, r]) => place(starShape(r * 1.5), x, y)); g.forEach((sh, k) => P.washFor(sh, '#e0a82e', { t0: .2 + k * .4, dur: .9, alpha: .95, spill: 2, pool: .2, backruns: 0 })); }
  P.cam = done ? track([[0, 540, 960, 1.0, 0], [1.6, 540, 900, 1.2, 0], [DURS[14], 464, 752, 4.6, .05]]) : track([[0, 464, 752, 4.6, .05], [1.0, 470, 760, 4.2, .03], [2.8, 540, 930, 1.18, 0], [DURS[0], 540, 960, 1.0, 0]]);
  return P;
}
const s0 = () => nightBust(false), s14 = () => nightBust(true);

// ---- 1: Harã at dusk; the couple by the well; children play far away (none are theirs)
function s1() {
  const P = new Plate(), sunC = sun(P, 250, 560, 60, { t: [.3, 1.4], id: 'sun', rays: 22 });
  SKY(P, { y1: 760, t: [.3, 2.2], top: .5, bot: .08, excl: [sunC.halo] });
  const hs = [[90, 930, 190, 160], [330, 930, 150, 250], [520, 930, 200, 190], [770, 930, 150, 310], [900, 930, 130, 170]], hp = [];
  hs.forEach(([x, y, w, h], k) => { const hh = house(P, x, y, w, h, { id: 'hs' + k, t: [.8 + k * .22, 1.9 + k * .22], doorAt: .3 + (k % 2) * .25, excl: hp.slice() }); hp.push(...hh.polys); });
  groundLines(P, 930, 1830, [1.6, 3.3], { excl: hp });
  // the well
  const wall = place('M -70,0 C -72,-50 -66,-90 -64,-120 L 64,-120 C 66,-90 72,-50 70,0 C 40,14 -40,14 -70,0 Z', 840, 1150, 1.1), top = B.ring(B.ellipsePts(840, 1035, 71, 20, 0, 36));
  P.eng(wall, { id: 'wl', t: [2, 3], spacing: 3.2, angle: -.1, base: .35, wMax: 1.5, outW: 1.8, run: 60 }); P.eng(top, { id: 'wt', t: [2.4, 3.1], tone: () => .85, spacing: 2.6, angle: .2, wMax: 1.7, cross: false });
  const kids = [[170, 1020], [225, 1032], [280, 1018]].map(([x, y], k) => person(P, 'servo', x, y, 74, { t: [3, 3.8], id: 'k' + k, seed: k + 20 }));
  const ab = person(P, 'abrao', 575, 1250, 340, { t: [1.6, 3.4], id: 'ab', flip: true });
  const sa = person(P, 'sarai', 700, 1262, 318, { t: [2.0, 3.6], id: 'sa' });
  P.washFor(rect(70, 168, 1010, 930), COL.dusk, { t0: 2.6, dur: 1.4, alpha: .55, origin: [250, 560], cut: hs.map(([x, y, w, h]) => rect(x, y - h - 30, w + 60, h + 30)) });
  hs.forEach(([x, y, w, h], k) => P.washFor(rect(x, y - h, w, h), COL.buff, { t0: 3 + k * .15, dur: .9, alpha: .5, backruns: 0 }));
  P.washFor(sa.parts.cover, COL.sarai, { t0: 4, dur: .8, alpha: .7, backruns: 0 }); P.washFor(sa.parts.robe, '#b79a78', { t0: 4.1, dur: .8, alpha: .5, backruns: 0, cut: [sa.parts.head] });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 3.8, dur: .8, alpha: .6, backruns: 0, cut: [ab.parts.head] });
  P.cam = track([[0, 540, 560, 1.28], [2.4, 540, 900, 1.2], [DURS[1], 640, 1130, 1.5]]);
  return P;
}

// ---- 2: "deixa a casa do teu pai": the road to a land not seen. Roundel lifts Abrão out of the plate.
function s2() {
  const P = new Plate(), sn = sun(P, 700, 560, 52, { t: [.5, 1.6], id: 'sun', rays: 26 });
  SKY(P, { y1: 700, t: [.4, 2.6], top: .45, bot: .06, excl: [sn.halo, B.ellipsePts(700, 560, 52, 52, 0, 20)] });
  const r1 = ridgePts(70, 1010, 690, 40, 3), r2 = ridgePts(70, 1010, 760, 50, 8), r3 = ridgePts(70, 1010, 860, 70, 12, { freq: .006 });
  [[r1, .08, 'r1', 140], [r2, .16, 'r2', 200], [r3, .26, 'r3', 300]].forEach(([r, b, id, h], k) => P.eng(ridgePoly(r, 1000 + k * 120), { id, t: [1 + k * .5, 2.6 + k * .5], tone: hillTone(r, { base: b, depth: .22, h }), spacing: 4.6 - k * .6, angle: -.3 + k * .15, wMax: 1.4, outW: 1.6, run: 90, cross: k > 0, third: false, excl: k ? [] : [] }));
  // the road: narrowing toward the horizon
  const road = B.ring([[690, 880], [720, 880], [980, 1830], [200, 1830], [420, 1300]]);
  const road2 = B.ring([[690, 870], [715, 870], [900, 1830], [330, 1830], [440, 1300], [560, 1060]]);
  P.lines(road2.polys, { id: 'rd', t: [2.2, 3.8], tone: (x, y) => .12 + .1 * clamp((y - 900) / 900), spacing: 9, wMax: .9, dash: .05, seed: 9 });
  groundLines(P, 880, 1830, [2.4, 4.2], { excl: road2.polys, sp: 7.5 });
  const house0 = house(P, 90, 1620, 230, 190, { id: 'fh', t: [3, 4.4], doorAt: .55 });
  const ab = person(P, 'abrao', 400, 1640, 170, { t: [3.8, 4.6], id: 'ab' });
  P.washFor(rect(70, 168, 1010, 700), COL.gold, { t0: 5.0, dur: 1.5, alpha: .45, origin: [700, 560], cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 700, 1010, 1830), '#cdb98a', { t0: 5.6, dur: 1.5, alpha: .4, origin: [700, 900], cut: [road2] });
  const R = new Roundel(Q => {
    Q.lines(rect(0, 560, 1000, 700).polys, { id: 'hz', t: [0, .8], tone: () => .2, spacing: 8 });
    const ab2 = person(Q, 'abrao', 480, 940, 700, { t: [.1, 1.9], id: 'rab', seed: 5 });
    Q.washFor(ab2.parts.robe, COL.abrao, { t0: 1.7, dur: .8, alpha: .6, backruns: 0, cut: [ab2.parts.head] });
  });
  const A = [400, 1555], tgt = [540, 440];
  P.after = (g, lt) => {
    const f = clamp((lt - 4.7) / 1.0), fl = easeIO(clamp((lt - 5.0) / 1.5));
    if (lt < 4.7) return;
    const r0 = 62, r1 = 250, rr = r0 * Math.pow(r1 / r0, fl), x = mix(A[0], tgt[0], fl), y = mix(A[1], tgt[1], fl) - 40 * Math.sin(Math.PI * fl);
    leaderLine(g, [A[0], A[1] - 120], [x, y + rr * .98], clamp((lt - 4.9) / .6));
    R.draw(g, x, y, rr, lt - 5.4); frameRing(g, x, y, rr, f * 1.1);
  };
  P.cam = track([[0, 400, 1560, 2.5], [1.6, 540, 1300, 1.5], [3.8, 540, 960, 1.05], [5.2, 480, 1540, 2.0], [6.6, 540, 700, 1.15], [DURS[2], 540, 760, 1.05]]);
  return P;
}

// ---- 3: the promise: nation, name, blessing. The sky is cut star by star; light falls from the upper left.
function s3() {
  const P = new Plate(), R = RNG(31), list = [];
  for (let i = 0; i < 70; i++) { const x = 110 + R() * 860, y = 190 + R() * 1000, r = 5 + R() * R() * 22; if (Math.hypot(x - 280, y - 330) < 230 && R() < .7) continue; list.push([x, y, r, R() * .6]); }
  list.sort((a, b) => a[1] - b[1]);
  const st = stars(P, list, { t: [1.6, 5.2], w: 1.3 });
  const beam = rays(P, [100, 180], [620, 1140], 330, { t: [.5, 2.4], n: 36, id: 'beam', w: 1.0, len: [.4, 1] });
  const sky = rect(70, 168, 1010, 1330);
  P.lines(sky.polys, { id: 'sky', t: [.3, 3.2], tone: skyTone(.8, .35, 150, 1330), spacing: 5.4, excl: [beam, ...st], conc: 40, wMax: 1.7, cross: .6, seed: 4 });
  const rg = ridgePts(70, 1010, 1190, 36, 5), rgp = ridgePoly(rg, 1830);
  P.eng(rgp, { id: 'rg', t: [2, 3.6], tone: hillTone(rg, { base: .55, depth: .3, h: 250 }), spacing: 4, angle: -.2, wMax: 1.8, outW: 2, run: 100, third: true });
  const ab = person(P, 'abrao', 480, 1205, 300, { t: [4.4, 5.8], id: 'ab' }), sa = person(P, 'sarai', 600, 1215, 280, { t: [4.6, 6.0], id: 'sa' });
  P.washFor(sky, COL.night, { t0: 2.6, dur: 1.8, alpha: .65, origin: [540, 200], backruns: 0, cut: [{ polys: [beam] }] });
  const starPaths = list.filter((_, k) => k % 1 === 0).map(([x, y, r, rot]) => place(starShape(r * 1.35), x, y, 1, rot));
  const comb = new Path2D(); starPaths.forEach(s => comb.addPath(s.path));
  P.wash.add({ path: comb, polys: starPaths.flatMap(s => s.polys), color: '#e0a82e', alpha: .95, origin: [540, 600], t0: 4.4, dur: 2.6, spill: 2, pool: .2, lift: .1, backruns: 0, seed: 3 });
  P.washFor({ path: holePath(beam, []), polys: [beam] }, '#eec777', { t0: 4.2, dur: 1.5, alpha: .3, backruns: 0, origin: [110, 190] });
  P.washFor(rgp, '#6b5a3c', { t0: 5, dur: 1.2, alpha: .45, origin: [540, 1300], backruns: 0, cut: [ab.parts.robe, sa.parts.robe] });
  P.cam = track([[0, 440, 480, 1.7, -.02], [3.2, 540, 700, 1.12, 0], [5.6, 540, 900, 1.05], [7.0, 540, 1090, 1.75, 0], [DURS[3], 540, 1095, 1.8]]);
  return P;
}

// ---- 4: seventy-five years: the plate numeral, Abrão with eyes closed, "yes" before knowing where
function s4() {
  const P = new Plate(), b = bust(P, 540, 960, 2.45, { t: [.0, 2.4], eyeT: [.0, .6], lids: 1, tilt: .07, look: [0, .6], noStaff: false });
  const fan = rays(P, [540, 1000], [540, 150], 520, { t: [.2, 1.8], n: 40, id: 'fan', w: 1.0, len: [.6, 1], seed: 8 });
  const sky = rect(70, 168, 1010, 1830), lbl = rect(220, 270, 860, 440);
  P.lines(sky.polys, { id: 'sky', t: [0, 1.8], tone: skyTone(.2, .5, 168, 1000), spacing: 6.4, excl: [...b.polys, fan, lbl.polys[0]], conc: 40, seed: 6 });
  P.washFor(sky, '#e6b98a', { t0: 1.6, dur: 1.2, alpha: .55, origin: [540, 700], backruns: 0, cut: [b.hood, { polys: [fan] }] });
  P.washFor(b.face, COL.skin, { t0: 2.0, dur: .9, alpha: .6, origin: [540, 900], cut: [b.beard] }); P.washFor(b.hood, COL.abrao, { t0: 2.2, dur: .9, alpha: .55, cut: [b.face, b.beard], backruns: 1 });
  P.washFor({ path: holePath(fan, []), polys: [fan] }, '#f0cf84', { t0: 2.4, dur: 1.1, alpha: .35, backruns: 0, origin: [540, 900] });
  P.after = (g, lt) => engraveText(g, 'LXXV', 540, 420, { size: 150, weight: 700, track: .12, p: clamp((lt - .5) / 1.4) });
  P.cam = track([[0, 540, 1000, 1.0, -.02], [DURS[4], 540, 930, 1.12, .01]]);
  return P;
}

// ---- 5: the departure: a long panoramic plate, the camera tracks the caravan out of the city gate (contre-jour)
function s5() {
  const W = 2700, P = new Plate({ W, H: 1920, plate: [44, 64, W - 44, 1856] }), D = DURS[5], camx = lt => mix(560, 2100, ease(lt / D));
  const vis = X => { for (let lt = 0; lt < D; lt += .05) if (camx(lt) > X - 650) return Math.max(0, lt - .1); return D - 1; };
  const sn = sun(P, 2300, 780, 80, { t: [.2, 1.4], id: 'sun', rays: 34 });
  SKY(P, { y1: 980, t: [.2, 3], top: .42, bot: .06, excl: [sn.halo] });
  // wall + gate (left), cut into a long ridge of towers
  const wallP = B.ring([[70, 980], [70, 700], [140, 700], [140, 660], [220, 660], [220, 700], [420, 700], [420, 560], [520, 560], [520, 640], [980, 640], [980, 980]]);
  P.eng(wallP, { id: 'wall', t: [.3, 2.2], tone: (x, y) => .25 + .45 * clamp((x - 70) / 900) + (noise1(x * .05, y * .05, 2) - .5) * .2, spacing: 5, angle: 0, wMax: 1.5, outW: 2, run: 0, cross: true, third: false });
  const gate = B.ring([[560, 980], [560, 800], [600, 740], [680, 720], [760, 740], [800, 800], [800, 980]]);
  P.eng(gate, { id: 'gate', t: [.6, 2.4], tone: () => .88, spacing: 3, angle: 1.4, wMax: 1.8, outW: 2, run: 0, cross: true });
  const rg = ridgePts(1000, W - 70, 960, 30, 6), rgp = ridgePoly(rg, 1100);
  P.eng(rgp, { id: 'far', t: [1, 2.8], tone: hillTone(rg, { base: .2, depth: .4, h: 120 }), spacing: 5, angle: -.2, wMax: 1.3, outW: 1.5, run: 90, third: false });
  groundLines(P, 980, 1830, [1.4, 3.4], { x1: W - 70, sp: 7.5 });
  const cast = [['abrao', 1500, 1330, 380, 'ab'], ['sarai', 1290, 1335, 350, 'sa'], ['lo', 1110, 1345, 320, 'lo'], ['servo', 930, 1340, 335, 's1'], ['servo', 770, 1350, 345, 's2']];
  const polys = [];
  cast.forEach(([k, x, y, h, id], j) => { const p = person(P, k, x, y, h, { t: [vis(x), vis(x) + 1.3], id, seed: j + 4, bundle: k === 'servo', staff: k === 'servo' }); polys.push(...p.polys); });
  [[1020, 1340, 1.3, 'd1', 1], [660, 1350, 1.3, 'd2', 1]].forEach(([x, y, s, id, fl], j) => { const d = donkey(P, x, y, s, { t: [vis(x), vis(x) + 1.2], id, flip: !!fl }); polys.push(...d.polys); });
  for (let k = 0; k < 7; k++) { const x = 1700 + k * 105 + (k % 2) * 30, y = 1560 + (k % 3) * 70; sheep(P, x, y, 1.4 - (k % 3) * .1, { t: [vis(x), vis(x) + .8], id: 'sh' + k, flip: true }); }
  P.washFor(rect(70, 168, W - 70, 980), '#e8a64a', { t0: 3.0, dur: 2, alpha: .55, origin: [2300, 780], cut: [{ polys: [sn.disc] }], backruns: 0 });
  P.washFor(rect(70, 980, W - 70, 1830), '#b89a64', { t0: 3.6, dur: 2, alpha: .4, origin: [1500, 1200], backruns: 0 });
  P.cam = lt => ({ x: camx(lt), y: 1090 + 20 * Math.sin(lt * .6), z: 1.0, r: 0 });
  return P;
}

// ---- 6: the road to Canaan: three days = three arcs of the sun, a dotted route and a tiny line of travellers
function s6() {
  const P = new Plate(), arcs = [[560, 300], [470, 255], [380, 210]], suns = [.22, .5, .78];
  SKY(P, { y1: 1100, t: [.2, 1.6], top: .3, bot: .05, excl: [] });
  P.ink.group('arcs');
  arcs.forEach(([R0, , ], k) => { const R = R0 - 10 - k * 60 + 60, pts = []; for (let a = Math.PI * 1.02; a <= Math.PI * 1.98; a += .03) pts.push([540 + Math.cos(a) * (R + 40) , 1000 + Math.sin(a) * (R * 1.15 + 60)]); P.ink.add(pts.filter((_, i) => i % 3 < 2), .9); });
  P.ink.schedule('arcs', .1, 1.4, { conc: 3 });
  const sp = [];
  arcs.forEach(([R0], k) => { const R = R0 - 10 - k * 60 + 60, a = Math.PI * (1 + suns[k]); const x = 540 + Math.cos(a) * (R + 40), y = 1000 + Math.sin(a) * (R * 1.15 + 60); const sn = sun(P, x, y, 36, { t: [.5 + k * .45, 1.1 + k * .45], id: 'sun' + k, rays: 18 }); sp.push(sn);  });
  const rg = ridgePts(70, 1010, 1060, 26, 9), rgp = ridgePoly(rg, 1830);
  P.eng(rgp, { id: 'rg', t: [1, 2.6], tone: hillTone(rg, { base: .3, depth: .4, h: 260 }), spacing: 4.2, angle: -.25, wMax: 1.6, outW: 1.8, run: 100 });
  const trav = []; for (let k = 0; k < 7; k++) person(P, k === 0 ? 'abrao' : k === 1 ? 'sarai' : k === 2 ? 'lo' : 'servo', 220 + k * 85, 1180 + (k % 2) * 20, 105, { t: [1.8 + k * .08, 2.6], id: 't' + k, seed: k });
  P.washFor(rect(70, 168, 1010, 1060), COL.gold, { lift: .15, t0: 2.0, dur: 1.2, alpha: .45, origin: [300, 700], backruns: 0, cut: sp.map(s => ({ polys: [s.disc] })) });
  P.washFor(rgp, '#c8ab6c', { t0: 2.5, dur: 1, alpha: .45, backruns: 0 });
  P.after = (g, lt) => { ['I', 'II', 'III'].forEach((n, k) => { const R = arcs[k][0] - 10 - k * 60 + 60, a = Math.PI * (1 + suns[k]); const x = 540 + Math.cos(a) * (R + 40), y = 1000 + Math.sin(a) * (R * 1.15 + 60); engraveText(g, n, x, y + 86, { size: 26, weight: 600, italic: true, p: clamp((lt - 1.2 - k * .4) / .5) }); }); };
  P.cam = track([[0, 330, 760, 1.9, -.03], [DURS[6], 540, 960, 1.0, 0]]);
  return P;
}

// ---- 7: Siquém, the oak of Moré: the land already has people
function s7() {
  const P = new Plate(), D = 0;
  SKY(P, { y1: 880, t: [.2, 1.6], top: .28, bot: .04 });
  const rg = ridgePts(70, 1010, 840, 40, 4), rgp = ridgePoly(rg, 1100);
  P.eng(rgp, { id: 'rg', t: [.8, 2.2], tone: hillTone(rg, { base: .22, depth: .4, h: 200 }), spacing: 4.6, angle: -.3, wMax: 1.4, outW: 1.6, run: 90, third: false });
  groundLines(P, 900, 1830, [1.3, 3.2], { sp: 7.5 });
  const cana = [[400, 1290, 'servo', 300, 's1'], [510, 1315, 'servo', 270, 's2'], [820, 1300, 'servo', 290, 's3']], cp = [];
  const tr = oak(P, 640, 1250, 1.6, { t: [1.5, 3.8], id: 'oak' });
  cana.forEach(([x, y, k, h, id], j) => { const p = person(P, k, x, y, h, { t: [3.4 + j * .35, 4.6 + j * .35], id, seed: j + 30, flip: j % 2 === 1 }); cp.push(...p.polys); });
  const jar = place('M -16,-40 C -26,-34 -26,-10 -14,0 L 14,0 C 26,-10 26,-34 16,-40 L 12,-54 L -12,-54 Z', 710, 1320, 1.5); P.eng(jar, { id: 'jar', t: [4.6, 5.2], spacing: 3, angle: .2, base: .35, wMax: 1.4, outW: 1.6, run: 0 });
  const lo = person(P, 'servo', 150, 1330, 210, { t: [5.0, 6.0], id: 'lo0', seed: 44, staff: true });
  const ab = person(P, 'abrao', 230, 1350, 250, { t: [5.2, 6.2], id: 'ab' }), sa = person(P, 'sarai', 310, 1360, 235, { t: [5.4, 6.3], id: 'sa' });
  P.washFor(rect(70, 168, 1010, 880), '#a9c6cf', { t0: 3.0, dur: 1.6, alpha: .5, origin: [540, 300], backruns: 0 });
  P.washFor(rect(70, 900, 1010, 1830), '#b9ae72', { t0: 3.6, dur: 1.6, alpha: .45, origin: [640, 1300], backruns: 0 });
  P.cam = track([[0, 540, 940, 1.0], [3.4, 560, 1000, 1.08], [5.2, 480, 1180, 1.5], [DURS[7], 360, 1230, 1.9]]);
  return P;
}

// ---- 8: "to your descendants I will give this land": Abrão looks up; the land flies out in a roundel
function s8() {
  const P = new Plate(), b = bust(P, 400, 1020, 1.5, { t: [0, 1.8], eyeT: [0, .6], lids: 0, tilt: -.12, look: [.5, -.8], noStaff: true });
  const beam = rays(P, [90, 170], [420, 760], 300, { t: [.2, 1.4], n: 34, id: 'beam', w: 1.0 });
  const sky = rect(70, 168, 1010, 1830);
  P.lines(sky.polys, { id: 'sky', t: [0, 2], tone: skyTone(.7, .2, 168, 1500), spacing: 5.8, excl: [...b.polys, beam], conc: 40, seed: 12, cross: .6 });
  P.washFor(sky, '#caa357', { t0: 1.4, dur: 1.4, alpha: .55, origin: [200, 300], backruns: 0, cut: [b.hood, { polys: [beam] }] });
  P.washFor(b.face, COL.skin, { t0: 2, dur: .9, alpha: .6, cut: [b.beard] }); P.washFor(b.hood, COL.abrao, { t0: 2.2, dur: .9, alpha: .55, cut: [b.face, b.beard], backruns: 1 });
  P.washFor({ path: holePath(beam, []), polys: [beam] }, '#f0cf84', { t0: 2.2, dur: 1.2, alpha: .4, backruns: 0, origin: [100, 180] });
  const R = new Roundel(Q => {
    const r1 = ridgePts(0, 1000, 520, 50, 21), r2 = ridgePts(0, 1000, 640, 60, 25), r3 = ridgePts(0, 1000, 760, 40, 29);
    Q.lines(rect(0, 200, 1000, 520).polys, { id: 'sk', t: [0, .5], tone: skyTone(.3, .05, 200, 520), spacing: 9 });
    [[r1, .2, 840], [r2, .35, 960], [r3, .5, 1000]].forEach(([r, b2, yb], k) => Q.eng(ridgePoly(r, yb), { id: 'v' + k, t: [.2 + k * .4, 1.0 + k * .5], tone: hillTone(r, { base: b2, depth: .35, h: 160 }), spacing: 9 - k, angle: -.3 + k * .4, wMax: 2.6, outW: 3, run: 120, third: false }));
    Q.lines(rect(0, 800, 1000, 1000).polys, { id: 'fd', t: [1.2, 2], tone: () => .4, spacing: 11, angle: .15, wMax: 3 });
    oak(Q, 700, 770, 1.0, { t: [1.2, 2.2], id: 'ok' });
    Q.washFor(rect(0, 520, 1000, 1000), '#8fa862', { t0: 2, dur: .9, alpha: .55, backruns: 0 });
  });
  const A = [490, 960], tgt = [700, 520];
  P.after = (g, lt) => {
    if (lt < 1.6) return; const fl = easeIO(clamp((lt - 1.9) / 1.2)), f = clamp((lt - 1.6) / .8);
    const r0 = 60, r1 = 255, rr = r0 * Math.pow(r1 / r0, fl), x = mix(A[0], tgt[0], fl), y = mix(A[1], tgt[1], fl) - 40 * Math.sin(Math.PI * fl);
    leaderLine(g, [455, 930], [x - rr * .7, y + rr * .7], clamp((lt - 2.0) / .6));
    R.draw(g, x, y, rr, lt - 2.0); frameRing(g, x, y, rr, f * 1.1);
  };
  P.cam = track([[0, 440, 1060, 1.5, .03], [2, 520, 900, 1.15, 0], [DURS[8], 560, 840, 1.05, -.01]]);
  return P;
}

// ---- 9: altar, not tower: hands stack stones; the tower in the roundel is burnished out
function s9() {
  const P = new Plate();
  SKY(P, { y1: 900, t: [0, 1.4], top: .35, bot: .05 });
  groundLines(P, 900, 1830, [.4, 1.8], { sp: 7 });
  const st = [[420, 1180, 330, 150], [700, 1170, 300, 140], [560, 1050, 300, 130], [440, 945, 250, 120], [680, 945, 220, 110]], sp = [];
  st.forEach(([x, y, w, h], k) => { const s = stone(P, x, y, w, h, { id: 'sn' + k, t: [.3 + k * .3, 1.0 + k * .3], excl: sp.slice() }); sp.push(...s.polys); });
  const top = stone(P, 560, 850, 190, 100, { id: 'top', t: [2.2, 3.0], excl: sp });
  const hand = handWithStone(P, 560, 790, 1.15, { t: [1.7, 3.0], id: 'hand', excl: [...top.polys] });
  const T = new Roundel(Q => {
    Q.lines(rect(0, 640, 1000, 1000).polys, { id: 'g', t: [0, .4], tone: () => .35, spacing: 12 });
    [[300, 800, 700, 120], [330, 690, 640, 120], [370, 580, 560, 120], [410, 470, 480, 120], [450, 360, 400, 110], [480, 260, 340, 100]].forEach(([x0, y0, x1, h], k) => Q.eng(B.ring([[x0 + 40, y0 + h], [x0 + 40, y0], [x1 - 40 + 300, y0], [x1 - 40 + 300, y0 + h]].map(([x, y]) => [x - 70, y + 90])), { id: 'z' + k, t: [.05 + k * .12, .45 + k * .12], tone: () => .5, spacing: 7, angle: 0, wMax: 2.4, outW: 3, run: 0, third: false }));
  });
  const pos = [300, 520], rr = 190;
  P.after = (g, lt) => {
    if (lt < .4) return; const f = clamp((lt - .4) / .6), bp = clamp((lt - 2.0) / 1.0), clipX = pos[0] - rr + 2 * rr * (bp) * 1.0 + 0;
    T.draw(g, pos[0], pos[1], rr, lt - .6, { clipX: bp > 0 ? 1000 * (pos[0] - rr + 2 * rr * bp - (pos[0] - rr)) / (2 * rr) : null }); frameRing(g, pos[0], pos[1], rr, f * 1.1);
    if (bp > 0 && bp < 1) { g.save(); g.strokeStyle = 'rgba(255,248,230,.9)'; g.lineWidth = 3; const x = pos[0] - rr + 2 * rr * bp; g.beginPath(); g.moveTo(x, pos[1] - rr); g.lineTo(x + 20, pos[1] + rr); g.stroke(); g.restore(); }
  };
  P.washFor(rect(70, 168, 1010, 900), '#d9b878', { t0: 1.6, dur: 1.3, alpha: .4, origin: [540, 500], backruns: 0, cut: [{ polys: [B.ellipsePts(300, 520, 190, 190, 0, 30)] }] });
  P.washFor(B.ring(st.flatMap(([x, y, w, h]) => B.ellipsePts(x, y, w / 2, h / 2, 0, 20)).slice(0, 0).concat([[300, 1000], [820, 1000], [820, 1400], [300, 1400]])), '#a89880', { t0: 1.8, dur: 1.2, alpha: .32, backruns: 0, origin: [560, 1200] });
  P.cam = track([[0, 560, 1000, 1.5, .03], [2.2, 520, 960, 1.3, -.015], [DURS[9], 560, 900, 1.2, 0]]);
  return P;
}

// ---- 10: Bethel at sunset: arms raised, a stone altar, a soft glow (no fire)
function s10() {
  const P = new Plate(), sn = sun(P, 720, 700, 105, { t: [.3, 1.6], id: 'sun', rays: 36 });
  SKY(P, { y1: 1000, t: [.2, 2.4], top: .5, bot: .08, excl: [sn.halo] });
  const rg = ridgePts(70, 1010, 900, 36, 14), rg2 = ridgePts(70, 1010, 960, 40, 17);
  P.eng(ridgePoly(rg, 1100), { id: 'rg', t: [1, 2.6], tone: hillTone(rg, { base: .3, depth: .4, h: 160 }), spacing: 4.6, angle: -.3, wMax: 1.5, outW: 1.7, run: 90, third: false });
  groundLines(P, 990, 1830, [1.6, 3.4], { sp: 7 });
  for (let k = 0; k < 5; k++) { const x = 700 + k * 62, y = 960 + (k % 2) * 18; P.eng(B.ring([[x, y], [x + 26, y - 40], [x + 52, y]]), { id: 'tn' + k, t: [2.6 + k * .1, 3.2 + k * .1], tone: () => .7, spacing: 3, angle: 1.2, wMax: 1.4, outW: 1.4, run: 0, cross: false }); }
  const sp = []; [[560, 1205, 220, 90], [680, 1200, 180, 80], [610, 1140, 160, 70]].forEach(([x, y, w, h], k) => { const s = stone(P, x, y, w, h, { id: 'al' + k, t: [2 + k * .3, 2.7 + k * .3], excl: sp.slice() }); sp.push(...s.polys); });
  const ab = person(P, 'abrao', 380, 1290, 430, { t: [3.0, 4.6], id: 'ab', armsUp: true });
  P.washFor(rect(70, 168, 1010, 1000), '#d9803f', { t0: 3.4, dur: 2.0, alpha: .6, origin: [720, 700], backruns: 1, cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 990, 1010, 1830), '#b0764a', { t0: 4.0, dur: 1.6, alpha: .2, origin: [700, 1200], backruns: 0 });
  P.washFor(circ(630, 1150, 90, 20), '#f0cf84', { t0: 4.6, dur: 1.2, alpha: .5, backruns: 0, spill: 8, pool: 0 });
  P.cam = track([[0, 540, 1230, 1.7], [2.8, 540, 1100, 1.3], [DURS[10], 560, 1000, 1.1]]);
  return P;
}

// ---- 11: southward: the route is cut across an old map, the loupe rides the burin
function s11() {
  const P = new Plate(), coast = [[70, 168], [330, 168], [310, 330], [260, 470], [300, 600], [250, 760], [310, 900], [280, 1050], [330, 1200], [300, 1400], [350, 1560], [330, 1830], [70, 1830]];
  const sea = B.ring(coast);
  P.lines(sea.polys, { id: 'sea', t: [.1, 1.5], tone: (x, y) => .3 + .12 * Math.sin(y * .05 + x * .02) + (noise1(x * .02, y * .02, 6) - .5) * .2, spacing: 8, angle: .0, wMax: 1.3, bend: .0004, seed: 5 });
  P.ink.group('coast'); B.outline(P.ink, coast.slice(1, -2), { closed: false, w: 2.4, run: 0, taper: 10 }); B.outline(P.ink, coast.slice(1, -2).map(([x, y]) => [x + 14, y]), { closed: false, w: .8, run: 0, taper: 10 }); P.ink.schedule('coast', .2, 1.2, { conc: 2 });
  // hills as little engraved mounds
  const R = RNG(5); const mounds = [];
  for (let k = 0; k < 26; k++) { const x = 420 + R() * 560, y = 300 + R() * 1400, w = 50 + R() * 50; if (Math.abs(x - (560 + Math.sin(y * .004) * 80)) < 70) continue; mounds.push([x, y, w]); }
  mounds.sort((a, b) => a[1] - b[1]).forEach(([x, y, w], k) => { const m = place(`M ${-w},0 C ${-w * .6},${-w * .8} ${w * .5},${-w * .9} ${w},0 Z`, x, y); P.eng(m, { id: 'm' + k, t: [1 + k * .03, 1.6 + k * .03], spacing: 3.2, angle: -.5, base: .15, third: false, wMax: 1.3, outW: 1.4, run: 0 }); });
  // the route: Siquém, Betel, then south
  const route = []; for (let u = 0; u <= 1; u += .02) route.push([560 + 110 * Math.sin(u * 5) - 40 * u, 380 + u * 1220]);
  P.ink.group('rt'); for (let i = 0; i < route.length - 1; i += 2) P.ink.add([route[i], route[i + 1]], 3.6); P.ink.schedule('rt', .3, 2.9, { conc: 1 });
  [[0, 'SIQUÉM'], [.28, 'BETEL'], [.9, 'NEGUEBE']].forEach(([u, n], k) => { const p = route[Math.round(u * 50)]; P.ink.group('pl' + k); P.ink.dot(p[0], p[1], 7); P.ink.dot(p[0], p[1], 14); P.ink.schedule('pl' + k, .3 + u * 2.6, .5 + u * 2.6, { conc: 1 }); });
  P.washFor(sea, '#8bb0a4', { t0: 1.4, dur: 1.4, alpha: .55, origin: [150, 800], backruns: 1 });
  P.washFor(B.ring([[330, 168], [1010, 168], [1010, 1830], [330, 1830], [350, 1560], [300, 1400], [330, 1200], [280, 1050], [310, 900], [250, 760], [300, 600], [260, 470], [310, 330]]), '#d9c79a', { t0: 1.8, dur: 1.4, alpha: .5, origin: [600, 800], backruns: 1 });
  P.after = (g, lt) => { [[0, 'SIQUÉM', 1], [.28, 'BETEL', 1], [.9, 'NEGUEBE', 1]].forEach(([u, n]) => { const p = route[Math.round(u * 50)]; engraveText(g, n, p[0] + 34, p[1] + 8, { size: 28, weight: 600, track: .16, align: 'left', p: clamp((lt - .5 - u * 2.6) / .7) }); }); engraveText(g, 'S', 905, 1640, { size: 40, weight: 600, italic: true, p: clamp((lt - 1.5) / .5) }); engraveText(g, 'N', 905, 330, { size: 40, weight: 600, italic: true, p: clamp((lt - 1.5) / .5) }); };
  P.cam = track([[0, 560, 460, 1.7], [DURS[11], 600, 1500, 1.35]]);
  return P;
}

// ---- 12: famine: the same oak, bare; cracked ground; a white sun. One breath of silence before.
function s12() {
  const P = new Plate(), sn = sun(P, 780, 480, 130, { t: [.1, .9], id: 'sun', rays: 0 });
  SKY(P, { y1: 880, t: [0, 1.0], top: .12, bot: .02, sp: 9, excl: [sn.halo], wMax: 1 });
  const rg = ridgePts(70, 1010, 850, 22, 40); P.eng(ridgePoly(rg, 1000), { id: 'rg', t: [.3, 1.2], tone: hillTone(rg, { base: .25, depth: .2, h: 120 }), spacing: 6, angle: -.2, wMax: 1.2, outW: 1.6, run: 90, third: false, cross: false });
  groundLines(P, 900, 1830, [.4, 1.6], { sp: 9, dash: .05, wMax: 1.3 });
  oak(P, 600, 1250, 1.6, { t: [.5, 1.9], id: 'oak', bare: true });
  // cracks in the earth
  const R = RNG(77); P.ink.group('cr');
  for (let k = 0; k < 34; k++) { let x = 120 + R() * 840, y = 1290 + R() * 520, a = R() * 6.28; const pts = [[x, y]]; for (let j = 0; j < 8; j++) { a += (R() - .5) * 1.1; x += Math.cos(a) * (18 + R() * 26); y += Math.sin(a) * (8 + R() * 14); pts.push([x, y]); } P.ink.add(pts, pts.map((_, j) => 2.2 * (1 - j / 9) + .3)); }
  P.ink.schedule('cr', 1.3, 2.7, { conc: 6 });
  P.washFor(rect(70, 900, 1010, 1830), '#cdbb8c', { t0: 1.6, dur: 1.2, alpha: .3, backruns: 0, origin: [600, 1300] });
  P.cam = track([[0, 540, 960, 1.0], [DURS[12], 540, 975, 1.035]]);
  return P;
}

// ---- 13: the hook, a fork in the road at dusk; seen from behind, the couple, first stars
function s13() {
  const P = new Plate();
  const st = stars(P, [[220, 330, 10], [440, 260, 7], [700, 380, 9], [880, 300, 12, .3], [120, 520, 7], [560, 520, 6], [960, 560, 8]], { t: [2.2, 3.6] });
  SKY(P, { y1: 940, t: [.2, 2.2], top: .6, bot: .1, excl: st });
  const rg = ridgePts(70, 1010, 910, 50, 61), rg2 = ridgePts(70, 1010, 970, 40, 64);
  P.eng(ridgePoly(rg, 1000), { id: 'r1', t: [.6, 2], tone: hillTone(rg, { base: .3, depth: .3, h: 160 }), spacing: 4.4, angle: -.25, wMax: 1.5, outW: 1.7, run: 90, third: false });
  const left = B.ring([[470, 960], [500, 960], [330, 1300], [70, 1830], [-30, 1830], [160, 1300]].map(([x, y]) => [Math.max(70, x), y]));
  groundLines(P, 960, 1830, [1.0, 3.0], { sp: 7 });
  P.ink.group('fk'); [[[500, 965], [380, 1250], [250, 1830]], [[470, 965], [330, 1250], [120, 1830]], [[530, 965], [640, 1250], [860, 1830]], [[560, 965], [700, 1250], [1000, 1830]]].forEach(pts => B.stroke(P.ink, pts, 2.2, { taper: 30 })); P.ink.schedule('fk', 1.0, 2.8, { conc: 4 });
  const ab = person(P, 'abrao', 450, 1270, 360, { t: [2.8, 4.2], id: 'ab', flip: true }), sa = person(P, 'sarai', 580, 1280, 335, { t: [3.0, 4.4], id: 'sa' });
  P.washFor(rect(70, 168, 1010, 960), '#5a6b94', { t0: 3.4, dur: 1.6, alpha: .58, origin: [540, 300], backruns: 0 });
  P.washFor(rect(70, 880, 1010, 960), '#d99a5a', { t0: 3.8, dur: 1.2, alpha: .35, origin: [540, 920], backruns: 0 });
  P.washFor(sa.parts.cover, COL.sarai, { t0: 4.6, dur: .7, alpha: .6, backruns: 0 });
  P.cam = track([[0, 540, 850, 1.0], [DURS[13], 540, 1060, 1.45]]);
  return P;
}
const blank = () => { const P = new Plate(); P.cam = track([[0, 540, 960, 1]]); return P; };
export const BUILD = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14];
