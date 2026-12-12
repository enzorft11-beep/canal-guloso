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


const COL = { abrao: '#8a6a3d', sarai: '#a64a45', lo: '#6f7a45', skin: '#b98558', night: '#33507c', dusk: '#d8a384', water: '#8bb0a4', gold: '#e8b84a', green: '#7f9a5a', buff: '#d2b98a' };
const SKY = (P, o) => P.lines(rect(70, o.y0 ?? 168, P.plate[2] - 26, o.y1).polys, { id: o.id || 'sky', t: o.t, tone: skyTone(o.top, o.bot, o.y0 ?? 168, o.y1), spacing: o.sp || 6, excl: o.excl || [], conc: 30, wMax: o.wMax || 1.5, seed: o.seed || 7, cross: o.cross ?? false });
const groundLines = (P, y0, y1, t, o = {}) => P.lines(rect(70, y0, (o.x1 ?? 1010), y1).polys, { id: o.id || 'gr', t, tone: (x, y) => clamp(.18 + .55 * clamp((y - y0) / (y1 - y0)) + (noise1(x * .02, y * .03, 4) - .5) * .25), spacing: o.sp || 7, excl: o.excl || [], dash: o.dash ?? .035, wMax: o.wMax || 1.8, seed: o.seed || 3, conc: 25, angle: o.angle ?? 0 });

// ---- Parte 8 (Gn 13): Abrão e Ló. Eleven new plates + a daylight bust for the hook/loop. Same light (upper left), same hand-colouring.
const tent = (P, x, y, w, h, o = {}) => {
  const t = B.ring([[x - w / 2, y], [x, y - h], [x + w / 2, y]]), door = B.ring([[x - w * .1, y], [x, y - h * .55], [x + w * .1, y]]);
  P.eng(t, { id: o.id || ('tn' + (P.n++)), t: o.t || [0, 1], tone: () => .38, spacing: 3.4, angle: .9, wMax: 1.4, outW: 1.7, run: 0, cross: false, third: false, excl: o.excl });
  P.eng(door, { id: (o.id || 'tn') + 'd', t: o.t || [0, 1], tone: () => .92, spacing: 2.4, angle: 1.4, wMax: 1.6, outW: 1.2, run: 0, third: false, excl: o.excl });
  return t;
};
const flock = (P, list, id, t0, flip) => list.forEach(([x, y, s], k) => sheep(P, x, y, s, { t: [t0 + k * .05, t0 + .9 + k * .05], id: id + k, flip: flip ? (k % 3 !== 0) : (k % 3 === 0) }));

function dayBust(done) {
  const D = done ? -10 : 0, T = (a, b) => [a + D, b + D];
  const P = new Plate(), cx = 540, cy = 790, s = 2.0;
  const b = bust(P, cx, cy, s, { t: T(-0.9, 3.6), eyeT: T(-0.9, 1.0), look: [.55, .35], tilt: -.03 });
  const sn = sun(P, 860, 330, 66, { t: T(.5, 2.0), id: 'sun', rays: 26 });
  const beam = rays(P, [900, 400], [560, 760], 170, { t: T(.8, 2.6), n: 26, id: 'beam', w: 1.0 });
  const sky = rect(70, 168, 1010, 1830);
  P.lines(sky.polys, { id: 'sky', t: T(.4, 3.2), tone: skyTone(.5, .1, 150, 1500), spacing: 5.8, excl: [...b.polys, beam, sn.halo], conc: 30, wMax: 1.6, seed: 7, cross: .62 });
  P.washFor(sky, '#e8c58a', { t0: 2.0 + D, dur: 1.6, alpha: .55, origin: [860, 330], backruns: 0, cut: [b.hood, { polys: [beam] }, { polys: [sn.disc] }] });
  P.washFor(b.face, COL.skin, { t0: 3.0 + D, dur: 1.1, alpha: .6, origin: [470, 700], cut: [b.beard] });
  P.washFor(b.hood, COL.abrao, { t0: 3.2 + D, dur: 1.3, alpha: .55, origin: [540, 1200], backruns: 1, cut: [b.face, b.beard] });
  P.washFor({ path: holePath(beam, []), polys: [beam] }, '#f0cf84', { t0: 3.6 + D, dur: 1.2, alpha: .4, origin: [900, 400], backruns: 0 });
  P.cam = done ? track([[0, 540, 960, 1.0, 0], [1.6, 540, 900, 1.2, 0], [DURS[14], 464, 752, 4.6, .05]]) : track([[0, 464, 752, 4.6, .05], [1.0, 470, 760, 4.2, .03], [2.8, 540, 930, 1.18, 0], [DURS[0], 540, 960, 1.0, 0]]);
  return P;
}
// ---- 0 / 14: hook as an image. Two roads fork; the left one washes green, the right one stays dry; a big engraved "?" hangs over the fork.
// done=true is the same plate fully inked, ending on the camera where the opening starts (loop).
function forkOpen(done) {
  const D = done ? -10 : -1.6, T = (a, b) => [a + D, b + D];
  const P = new Plate(), sn = sun(P, 540, 470, 56, { t: T(-.7, .5), id: 'sun', rays: 26 });
  SKY(P, { y1: 880, t: T(-.9, 1.4), top: .4, bot: .06, excl: [sn.halo] });
  const rg = ridgePts(70, 1010, 880, 30, 31), rgp = ridgePoly(rg, 1000);
  P.eng(rgp, { id: 'rg', t: T(-.6, 1.0), tone: hillTone(rg, { base: .2, depth: .3, h: 150 }), spacing: 4.6, angle: -.25, wMax: 1.4, outW: 1.6, run: 90, third: false });
  groundLines(P, 900, 1830, T(-.6, 1.8), { sp: 7.5 });
  P.ink.group('fk'); [[[520, 905], [380, 1150], [200, 1500], [90, 1830]], [[500, 905], [330, 1150], [130, 1500]], [[560, 905], [700, 1150], [880, 1500], [990, 1830]], [[580, 905], [730, 1150], [950, 1500]]].forEach(pts => B.stroke(P.ink, pts, 2.2, { taper: 30 })); P.ink.schedule('fk', -.3 + D, 1.6 + D, { conc: 4 });
  const ab = person(P, 'abrao', 400, 1640, 470, { t: T(1.3, 2.6), id: 'ab' }), lo = person(P, 'lo', 690, 1650, 410, { t: T(1.5, 2.8), id: 'lo', flip: true });
  P.washFor(rect(70, 168, 1010, 880), COL.gold, { t0: .6 + D, dur: 1.4, alpha: .45, origin: [540, 470], backruns: 0, cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 900, 540, 1830), '#6f9a4a', { t0: .3 + D, dur: 1.5, alpha: .62, origin: [260, 1300], backruns: 0 });
  P.washFor(rect(540, 900, 1010, 1830), '#c9a763', { t0: .9 + D, dur: 1.3, alpha: .5, origin: [800, 1300], backruns: 0 });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 2.4 + D, dur: .8, alpha: .55, backruns: 0, cut: [ab.parts.head] }); P.washFor(lo.parts.robe, COL.lo, { t0: 2.6 + D, dur: .8, alpha: .55, backruns: 0, cut: [lo.parts.head] });
  P.after = (g, lt) => { engraveText(g, '?', 540, 760, { size: 250, weight: 700, italic: true, track: 0, p: clamp((lt - (.9 + D)) / .9) }); };
  P.cam = done ? track([[0, 540, 1200, 1.2], [DURS[14], 540, 1250, 1.0]]) : track([[0, 540, 1250, 1.0], [3.0, 540, 1200, 1.2], [DURS[0], 540, 1200, 1.2]]);
  return P;
}
const s0 = () => forkOpen(false), s14 = () => forkOpen(true);

// ---- 1: the herds grow: two flocks, two camps, one hill country that is too small for both
function s1() {
  const P = new Plate(), sn = sun(P, 780, 520, 52, { t: [.3, 1.2], id: 'sun', rays: 22 });
  SKY(P, { y1: 760, t: [.3, 2.0], top: .42, bot: .06, excl: [sn.halo] });
  const r1 = ridgePts(70, 1010, 770, 36, 5), r2 = ridgePts(70, 1010, 850, 44, 9);
  [[r1, .12, 'r1', 140], [r2, .24, 'r2', 200]].forEach(([r, b, id, h], k) => P.eng(ridgePoly(r, 1000 + k * 100), { id, t: [.8 + k * .4, 2.2 + k * .4], tone: hillTone(r, { base: b, depth: .25, h }), spacing: 4.6 - k, angle: -.3 + k * .2, wMax: 1.4, outW: 1.6, run: 90, third: false }));
  groundLines(P, 900, 1830, [1.4, 3.2], { sp: 7.5 });
  tent(P, 190, 1010, 150, 110, { t: [2.0, 2.8], id: 'ta1' }); tent(P, 330, 1030, 130, 96, { t: [2.2, 3.0], id: 'ta2' });
  tent(P, 770, 1020, 150, 110, { t: [2.4, 3.2], id: 'tl1' }); tent(P, 910, 1040, 130, 96, { t: [2.6, 3.4], id: 'tl2' });
  flock(P, [[230, 1210, 1.0], [330, 1250, 1.1], [150, 1290, 1.1], [420, 1320, 1.25], [260, 1380, 1.3], [160, 1450, 1.4], [370, 1470, 1.45]], 'fa', 3.0, false);
  flock(P, [[760, 1210, 1.0], [860, 1240, 1.1], [680, 1290, 1.15], [930, 1310, 1.2], [780, 1370, 1.3], [880, 1450, 1.4], [690, 1470, 1.45]], 'fl', 3.4, true);
  person(P, 'abrao', 450, 1680, 250, { t: [3.6, 4.6], id: 'ab' }); person(P, 'lo', 640, 1690, 220, { t: [3.8, 4.8], id: 'lo', flip: true });
  P.washFor(rect(70, 168, 1010, 770), '#a9c6cf', { t0: 3.0, dur: 1.4, alpha: .5, origin: [540, 300], backruns: 0, cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 900, 1010, 1830), '#b9ae72', { t0: 3.6, dur: 1.6, alpha: .42, origin: [540, 1300], backruns: 0 });
  P.cam = track([[0, 540, 640, 1.2], [2.6, 540, 1000, 1.05], [DURS[1], 540, 1250, 1.2]]);
  return P;
}

// ---- 2: the herdsmen quarrel; Abrão steps between them
function s2() {
  const P = new Plate();
  SKY(P, { y1: 820, t: [0, 1.6], top: .4, bot: .1 });
  const r1 = ridgePts(70, 1010, 790, 34, 12); P.eng(ridgePoly(r1, 1000), { id: 'r1', t: [.4, 1.8], tone: hillTone(r1, { base: .18, depth: .3, h: 160 }), spacing: 4.6, angle: -.3, wMax: 1.4, outW: 1.6, run: 90, third: false });
  groundLines(P, 900, 1830, [.8, 2.6], { sp: 7.5 });
  flock(P, [[470, 1010, .8], [560, 1030, .85], [650, 1005, .8]], 'bs', 2.0, false);
  const a = person(P, 'servo', 190, 1500, 390, { t: [1.6, 3.0], id: 'a1', seed: 3, staff: true, armsUp: true }), b = person(P, 'servo', 330, 1520, 360, { t: [1.8, 3.2], id: 'a2', seed: 5, staff: true });
  const c = person(P, 'servo', 890, 1500, 390, { t: [2.0, 3.4], id: 'b1', seed: 8, staff: true, armsUp: true, flip: true }), d = person(P, 'servo', 750, 1520, 360, { t: [2.2, 3.6], id: 'b2', seed: 9, staff: true, flip: true });
  const ab = person(P, 'abrao', 540, 1600, 520, { t: [3.6, 5.4], id: 'ab' });
  P.washFor(rect(70, 168, 1010, 820), '#d9b07a', { t0: 3.0, dur: 1.6, alpha: .5, origin: [540, 300], backruns: 0 });
  P.washFor(rect(70, 900, 1010, 1830), '#b9a46e', { t0: 3.6, dur: 1.6, alpha: .38, origin: [540, 1300], backruns: 0 });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 5.2, dur: .9, alpha: .6, backruns: 0, cut: [ab.parts.head] });
  P.washFor(a.parts.robe, '#8a7a5a', { t0: 4.4, dur: .8, alpha: .45, backruns: 0, cut: [a.parts.head] }); P.washFor(c.parts.robe, '#7a7a5a', { t0: 4.6, dur: .8, alpha: .45, backruns: 0, cut: [c.parts.head] });
  P.cam = track([[0, 540, 1250, 1.05], [3.4, 540, 1300, 1.1], [DURS[2], 540, 1380, 1.55]]);
  return P;
}

// ---- 3: "choose first": two forking roads cut across the plain; left and right engraved as map words
function s3() {
  const P = new Plate(), sn = sun(P, 540, 470, 56, { t: [.3, 1.3], id: 'sun', rays: 26 });
  SKY(P, { y1: 880, t: [.2, 2.2], top: .4, bot: .06, excl: [sn.halo] });
  const rg = ridgePts(70, 1010, 880, 30, 31), rgp = ridgePoly(rg, 1000);
  P.eng(rgp, { id: 'rg', t: [.8, 2.2], tone: hillTone(rg, { base: .2, depth: .3, h: 150 }), spacing: 4.6, angle: -.25, wMax: 1.4, outW: 1.6, run: 90, third: false });
  groundLines(P, 900, 1830, [1.2, 3.2], { sp: 7.5 });
  P.ink.group('fk'); [[[520, 905], [380, 1150], [200, 1500], [90, 1830]], [[500, 905], [330, 1150], [130, 1500]], [[560, 905], [700, 1150], [880, 1500], [990, 1830]], [[580, 905], [730, 1150], [950, 1500]]].forEach(pts => B.stroke(P.ink, pts, 2.2, { taper: 30 })); P.ink.schedule('fk', 1.4, 3.4, { conc: 4 });
  const ab = person(P, 'abrao', 400, 1640, 470, { t: [3.2, 4.8], id: 'ab' }), lo = person(P, 'lo', 690, 1650, 410, { t: [3.6, 5.2], id: 'lo', flip: true });
  P.washFor(rect(70, 168, 1010, 880), COL.gold, { t0: 3.6, dur: 1.6, alpha: .45, origin: [540, 470], backruns: 0, cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 900, 1010, 1830), '#b9ae72', { t0: 4.2, dur: 1.6, alpha: .4, origin: [540, 1300], backruns: 0 });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 5.2, dur: .8, alpha: .55, backruns: 0, cut: [ab.parts.head] }); P.washFor(lo.parts.robe, COL.lo, { t0: 5.4, dur: .8, alpha: .55, backruns: 0, cut: [lo.parts.head] });
  P.after = (g, lt) => { engraveText(g, 'ESQUERDA', 250, 1060, { size: 34, weight: 600, italic: true, track: .12, p: clamp((lt - 2.2) / .8) }); engraveText(g, 'DIREITA', 830, 1060, { size: 34, weight: 600, italic: true, track: .12, p: clamp((lt - 3.0) / .8) }); };
  P.cam = track([[0, 540, 1450, 1.6], [3.0, 540, 1200, 1.1], [5.5, 540, 1180, 1.0], [DURS[3], 540, 1250, 1.12]]);
  return P;
}

// ---- 4: Ló looks; the green valley flies out in a roundel
function s4() {
  const P = new Plate(), lo = person(P, 'lo', 330, 1700, 900, { t: [0, 1.6], id: 'lo', flip: true, seed: 9 });
  SKY(P, { y1: 1100, t: [0, 1.6], top: .4, bot: .1, excl: [...lo.polys] });
  groundLines(P, 1100, 1830, [.6, 2.0], { excl: lo.polys, sp: 8 });
  const R = new Roundel(Q => {
    const r1 = ridgePts(0, 1000, 480, 40, 21), r2 = ridgePts(0, 1000, 600, 50, 25);
    Q.lines(rect(0, 200, 1000, 480).polys, { id: 'sk', t: [0, .5], tone: skyTone(.25, .04, 200, 480), spacing: 9 });
    [[r1, .2, 780], [r2, .32, 900]].forEach(([r, b2, yb], k) => Q.eng(ridgePoly(r, yb), { id: 'v' + k, t: [.2 + k * .4, 1.0 + k * .5], tone: hillTone(r, { base: b2, depth: .3, h: 150 }), spacing: 9 - k, angle: -.3 + k * .4, wMax: 2.6, outW: 3, run: 120, third: false }));
    Q.lines(rect(0, 700, 1000, 1000).polys, { id: 'fd', t: [1.0, 1.8], tone: () => .35, spacing: 11, angle: .1, wMax: 3 });
    Q.ink.group('rv'); const pts = []; for (let u = 0; u <= 1; u += .04) pts.push([120 + u * 760 + 60 * Math.sin(u * 9), 720 + u * 260]); [0, 14, 28].forEach(o => B.stroke(Q.ink, pts.map(([x, y]) => [x, y + o]), 3.4, { taper: 20 })); Q.ink.schedule('rv', 1.4, 2.4, { conc: 3 });
    oak(Q, 220, 800, .7, { t: [1.4, 2.2], id: 'o1' }); oak(Q, 800, 860, .8, { t: [1.6, 2.4], id: 'o2' });
    Q.washFor(rect(0, 480, 1000, 1000), '#8fa862', { t0: 2.0, dur: 1.0, alpha: .6, backruns: 0 });
  });
  const A = [480, 700], tgt = [700, 520];
  P.after = (g, lt) => {
    if (lt < .9) return; const fl = easeIO(clamp((lt - 1.1) / 1.2)), f = clamp((lt - .9) / .7);
    const r0 = 60, r1 = 270, rr = r0 * Math.pow(r1 / r0, fl), x = mix(A[0], tgt[0], fl), y = mix(A[1], tgt[1], fl) - 40 * Math.sin(Math.PI * fl);
    leaderLine(g, [440, 780], [x - rr * .7, y + rr * .7], clamp((lt - 1.2) / .6));
    R.draw(g, x, y, rr, lt - 1.2); frameRing(g, x, y, rr, f * 1.1);
  };
  P.washFor(rect(70, 168, 1010, 1100), '#d9c08a', { t0: 1.6, dur: 1.4, alpha: .45, origin: [700, 400], backruns: 0, cut: [lo.parts.head] });
  P.washFor(lo.parts.robe, COL.lo, { t0: 2.4, dur: .9, alpha: .6, backruns: 0, cut: [lo.parts.head] });
  P.cam = track([[0, 440, 1220, 1.3, .02], [2.4, 520, 980, 1.1, 0], [DURS[4], 540, 940, 1.0, 0]]);
  return P;
}

// ---- 5: the valley itself: rows of fields, a river that bends, trees like a garden
function s5() {
  const P = new Plate(), sn = sun(P, 250, 430, 54, { t: [.2, 1.1], id: 'sun', rays: 22 });
  SKY(P, { y1: 700, t: [.2, 1.8], top: .36, bot: .05, excl: [sn.halo] });
  const rg = ridgePts(70, 1010, 700, 30, 41); P.eng(ridgePoly(rg, 820), { id: 'rg', t: [.6, 1.8], tone: hillTone(rg, { base: .2, depth: .3, h: 120 }), spacing: 4.6, angle: -.25, wMax: 1.3, outW: 1.6, run: 90, third: false });
  const bands = []; for (let k = 0; k < 7; k++) { const y0 = 820 + k * 140, y1 = y0 + 128; P.lines(rect(70, y0, 1010, y1).polys, { id: 'fb' + k, t: [1.0 + k * .25, 1.8 + k * .25], tone: () => .25 + .06 * k, spacing: 6 + k * .6, angle: .05 * (k % 2 ? 1 : -1), wMax: 1.2 + k * .1 }); bands.push(y0); }
  P.ink.group('rv'); const pts = []; for (let u = 0; u <= 1; u += .03) pts.push([220 + 160 * Math.sin(u * 7) + u * 520, 780 + u * 1000]); [0, 22, 44].forEach(o => B.stroke(P.ink, pts.map(([x, y]) => [x + o, y]), 4.5, { taper: 30 })); P.ink.schedule('rv', 1.6, 3.6, { conc: 3 });
  [[130, 1010, .5], [900, 1090, .55], [180, 1300, .65], [880, 1420, .7], [120, 1620, .8], [920, 1700, .85], [700, 960, .45]].forEach(([x, y, s], k) => oak(P, x, y, s, { t: [2.4 + k * .3, 3.4 + k * .3], id: 'ok' + k }));
  const lo = person(P, 'lo', 560, 1520, 300, { t: [4.2, 5.4], id: 'lo' });
  P.washFor(rect(70, 168, 1010, 700), '#e8c58a', { t0: 2.4, dur: 1.4, alpha: .45, origin: [250, 430], backruns: 0, cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 700, 1010, 1830), '#7f9a5a', { t0: 3.2, dur: 2.2, alpha: .55, origin: [540, 1200], backruns: 1 });
  P.washFor(B.ring(pts.map(([x, y]) => [x - 10, y]).concat(pts.slice().reverse().map(([x, y]) => [x + 54, y]))), '#8bb0a4', { t0: 4.0, dur: 1.6, alpha: .6, origin: [300, 900], backruns: 0 });
  P.after = (g, lt) => engraveText(g, 'JORDÃO', 760, 1180, { size: 44, weight: 600, italic: true, track: .2, p: clamp((lt - 3.6) / 1.0) });
  P.cam = track([[0, 540, 520, 1.15], [DURS[5], 540, 1380, 1.2]]);
  return P;
}

// ---- 6: Ló leaves: a long panoramic plate; Abrão stays at the left edge as the caravan walks away east
function s6() {
  const W = 2700, P = new Plate({ W, H: 1920, plate: [44, 64, W - 44, 1856] }), D = DURS[6], camx = lt => mix(620, 1650, ease(lt / D));
  const sn = sun(P, 2250, 760, 80, { t: [.1, 1.0], id: 'sun', rays: 34 });
  SKY(P, { y1: 980, t: [.1, 2.2], top: .4, bot: .06, excl: [sn.halo] });
  const rg = ridgePts(70, W - 70, 960, 36, 8), rgp = ridgePoly(rg, 1100);
  P.eng(rgp, { id: 'far', t: [.3, 1.8], tone: hillTone(rg, { base: .2, depth: .4, h: 120 }), spacing: 5, angle: -.2, wMax: 1.3, outW: 1.5, run: 90, third: false });
  groundLines(P, 980, 1830, [.6, 2.6], { x1: W - 70, sp: 7.5 });
  const ab = person(P, 'abrao', 330, 1400, 420, { t: [.4, 1.6], id: 'ab' });
  const cast = [['lo', 1780, 1340, 360, 'lo'], ['servo', 1620, 1345, 340, 's1'], ['servo', 1470, 1350, 330, 's2']];
  cast.forEach(([k, x, y, h, id], j) => person(P, k, x, y, h, { t: [.8 + j * .2, 2.0 + j * .2], id, seed: j + 4, bundle: k === 'servo', staff: k === 'servo' }));
  donkey(P, 1330, 1350, 1.3, { t: [1.0, 2.0], id: 'd1', flip: true });
  for (let k = 0; k < 7; k++) { const x = 1900 + k * 95 + (k % 2) * 30, y = 1480 + (k % 3) * 70; sheep(P, x, y, 1.4 - (k % 3) * .1, { t: [1.0 + k * .05, 1.8], id: 'sh' + k, flip: true }); }
  P.washFor(rect(70, 168, W - 70, 980), '#e8a64a', { t0: 1.6, dur: 1.4, alpha: .5, origin: [2250, 760], cut: [{ polys: [sn.disc] }], backruns: 0 });
  P.washFor(rect(70, 980, W - 70, 1830), '#b89a64', { t0: 2.0, dur: 1.4, alpha: .38, origin: [1500, 1200], backruns: 0 });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 2.4, dur: .8, alpha: .55, backruns: 0, cut: [ab.parts.head] });
  P.cam = lt => ({ x: camx(lt), y: 1090, z: 1.0, r: 0 });
  return P;
}

// ---- 7: near Sodoma: Ló's tents in the foreground; the city beyond, under a heavier sky
function s7() {
  const P = new Plate();
  SKY(P, { y1: 900, t: [0, 1.8], top: .74, bot: .22, wMax: 1.8 });
  const rg = ridgePts(70, 1010, 880, 30, 51); P.eng(ridgePoly(rg, 1000), { id: 'rg', t: [.4, 1.6], tone: hillTone(rg, { base: .3, depth: .3, h: 140 }), spacing: 4.4, angle: -.25, wMax: 1.5, outW: 1.7, run: 90, third: false });
  const wall = B.ring([[560, 930], [560, 800], [600, 800], [600, 770], [660, 770], [660, 800], [820, 800], [820, 760], [880, 760], [880, 800], [960, 800], [960, 930]]);
  P.eng(wall, { id: 'wall', t: [1.2, 2.6], tone: () => .62, spacing: 3.6, angle: 0, wMax: 1.6, outW: 1.8, run: 0, cross: true, third: false });
  const hp = []; [[600, 930, 70, 90], [690, 930, 80, 120], [790, 930, 60, 80], [860, 930, 80, 110]].forEach(([x, y, w, h], k) => { const hh = house(P, x, y, w, h, { id: 'hc' + k, t: [1.8 + k * .2, 2.8 + k * .2], doorAt: .3, excl: hp.slice() }); hp.push(...hh.polys); });
  groundLines(P, 930, 1830, [1.0, 3.0], { excl: hp, sp: 7.5 });
  tent(P, 250, 1360, 330, 250, { t: [2.6, 3.8], id: 't1' }); tent(P, 600, 1450, 280, 210, { t: [2.9, 4.0], id: 't2' });
  flock(P, [[760, 1540, 1.3], [880, 1580, 1.4], [320, 1620, 1.5], [490, 1680, 1.6]], 'fs', 3.4, true);
  const lo = person(P, 'lo', 820, 1380, 360, { t: [4.2, 5.6], id: 'lo', flip: true });
  P.washFor(rect(70, 168, 1010, 930), '#6f6a82', { t0: 2.6, dur: 1.8, alpha: .55, origin: [540, 300], backruns: 0 });
  P.washFor(rect(560, 760, 960, 930), '#8a6a5a', { t0: 3.4, dur: 1.2, alpha: .45, backruns: 0 });
  P.washFor(rect(70, 930, 1010, 1830), '#a89a6a', { t0: 3.2, dur: 1.6, alpha: .38, origin: [540, 1300], backruns: 0 });
  P.washFor(lo.parts.robe, COL.lo, { t0: 5.2, dur: .8, alpha: .55, backruns: 0, cut: [lo.parts.head] });
  P.cam = track([[0, 540, 1000, 1.05], [DURS[7], 700, 940, 1.55]]);
  return P;
}

// ---- 8: Abrão alone: a tiny man under a huge, empty sky
function s8() {
  const P = new Plate(), sn = sun(P, 760, 700, 70, { t: [.2, 1.2], id: 'sun', rays: 18 });
  SKY(P, { y1: 1100, t: [.2, 2.4], top: .35, bot: .04, wMax: 1.2, sp: 7, excl: [sn.halo] });
  const rg = ridgePts(70, 1010, 1080, 26, 61); P.eng(ridgePoly(rg, 1200), { id: 'rg', t: [.8, 2.2], tone: hillTone(rg, { base: .26, depth: .3, h: 120 }), spacing: 5, angle: -.2, wMax: 1.3, outW: 1.6, run: 90, third: false });
  groundLines(P, 1120, 1830, [1.4, 3.2], { sp: 9, wMax: 1.3 });
  const ab = person(P, 'abrao', 320, 1560, 230, { t: [3.0, 4.2], id: 'ab' });
  tent(P, 540, 1470, 120, 90, { t: [2.6, 3.4], id: 'tt' });
  flock(P, [[760, 1500, .8], [850, 1540, .85]], 'fo', 3.4, true);
  P.washFor(rect(70, 168, 1010, 1100), '#d8b88a', { t0: 3.0, dur: 1.6, alpha: .42, origin: [760, 700], backruns: 0, cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 1100, 1010, 1830), '#cdbb8c', { t0: 3.6, dur: 1.4, alpha: .34, backruns: 0 });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 4.0, dur: .8, alpha: .55, backruns: 0, cut: [ab.parts.head] });
  P.cam = track([[0, 540, 1120, 1.0], [DURS[8], 400, 1400, 1.6]]);
  return P;
}

// ---- 9: God speaks: Abrão's face turned up, light from the upper left
function s9() {
  const P = new Plate(), b = bust(P, 440, 1020, 1.55, { t: [0, 1.6], eyeT: [0, .5], lids: 0, tilt: -.1, look: [.5, -.85], noStaff: true });
  const beam = rays(P, [90, 170], [440, 800], 320, { t: [.1, 1.5], n: 36, id: 'beam', w: 1.0 });
  const sky = rect(70, 168, 1010, 1830);
  P.lines(sky.polys, { id: 'sky', t: [0, 2], tone: skyTone(.66, .2, 168, 1500), spacing: 5.8, excl: [...b.polys, beam], conc: 40, seed: 12, cross: .6 });
  P.washFor(sky, '#caa357', { t0: 1.2, dur: 1.2, alpha: .5, origin: [200, 300], backruns: 0, cut: [b.hood, { polys: [beam] }] });
  P.washFor(b.face, COL.skin, { t0: 1.7, dur: .8, alpha: .6, cut: [b.beard] }); P.washFor(b.hood, COL.abrao, { t0: 1.9, dur: .8, alpha: .55, cut: [b.face, b.beard], backruns: 1 });
  P.washFor({ path: holePath(beam, []), polys: [beam] }, '#f4d88c', { t0: 1.5, dur: 1.4, alpha: .5, backruns: 0, origin: [100, 180] });
  P.cam = track([[0, 440, 1100, 1.5, .03], [DURS[9], 520, 940, 1.05, 0]]);
  return P;
}

// ---- 10: "lift your eyes": the hill, four fans of light to the four directions, the loupe pulls back
function s10() {
  const P = new Plate();
  SKY(P, { y1: 980, t: [0, 1.8], top: .42, bot: .06 });
  const rg = ridgePts(70, 1010, 960, 40, 71), rgp = ridgePoly(rg, 1100); P.eng(rgp, { id: 'rg', t: [.4, 1.8], tone: hillTone(rg, { base: .24, depth: .3, h: 150 }), spacing: 4.6, angle: -.3, wMax: 1.4, outW: 1.7, run: 90, third: false });
  groundLines(P, 1000, 1830, [1.0, 3.0], { sp: 7.5 });
  const fans = [[[540, 1130], [90, 700], 150, 'up1'], [[540, 1130], [990, 700], 150, 'up2'], [[540, 1130], [70, 1100], 100, 'lf'], [[540, 1130], [1010, 1100], 100, 'rt'], [[540, 1130], [540, 260], 200, 'nn']];
  const polys = fans.map(([A, B2, sp, id], k) => rays(P, A, B2, sp, { t: [1.4 + k * .25, 2.8 + k * .25], n: 20, id, w: 1.0, seed: 3 + k }));
  const ab = person(P, 'abrao', 540, 1330, 420, { t: [2.8, 4.4], id: 'ab' });
  P.washFor(rect(70, 168, 1010, 980), '#e8c27a', { t0: 3.0, dur: 2.0, alpha: .5, origin: [540, 600], backruns: 0 });
  P.washFor(rect(70, 1000, 1010, 1830), '#b9ae72', { t0: 3.6, dur: 1.6, alpha: .38, origin: [540, 1300], backruns: 0 });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 4.6, dur: .8, alpha: .55, backruns: 0, cut: [ab.parts.head] });
  P.after = (g, lt) => { [['NORTE', 540, 330, 0], ['SUL', 540, 1860, 0], ['LESTE', 960, 1180, .3], ['OESTE', 120, 1180, .5]].forEach(([n, x, y, d]) => engraveText(g, n, x, y, { size: 30, weight: 600, italic: true, track: .2, p: clamp((lt - 2.8 - d) / .7) })); };
  P.cam = track([[0, 540, 1450, 1.9], [2.4, 540, 1280, 1.4], [DURS[10], 540, 1000, 1.0]]);
  return P;
}

// ---- 11: dust of the earth: a thousand grains lifted into the light
function s11() {
  const P = new Plate(), R = RNG(11), list = [];
  for (let i = 0; i < 150; i++) { const x = 100 + R() * 880, y = 260 + Math.pow(R(), .8) * 1250, r = 3 + R() * R() * 8; list.push([x, y, r, R() * .6]); }
  list.sort((a, b) => a[1] - b[1]);
  const st = stars(P, list, { t: [.5, 2.8], w: 1.0 });
  const beam = rays(P, [100, 180], [620, 1100], 330, { t: [.1, 1.4], n: 30, id: 'beam', w: 1.0, len: [.4, 1] });
  const sky = rect(70, 168, 1010, 1330);
  P.lines(sky.polys, { id: 'sky', t: [0, 2], tone: skyTone(.5, .1, 150, 1330), spacing: 5.6, excl: [beam, ...st], conc: 40, wMax: 1.5, cross: .6, seed: 4 });
  const rg = ridgePts(70, 1010, 1330, 30, 5), rgp = ridgePoly(rg, 1830);
  P.eng(rgp, { id: 'rg', t: [.8, 2.2], tone: hillTone(rg, { base: .45, depth: .3, h: 250 }), spacing: 4.2, angle: -.2, wMax: 1.7, outW: 2, run: 100, third: true });
  const ab = person(P, 'abrao', 540, 1720, 300, { t: [1.8, 2.8], id: 'ab' });
  P.washFor(sky, '#e6c58a', { t0: 1.4, dur: 1.4, alpha: .5, origin: [200, 300], backruns: 0, cut: [{ polys: [beam] }] });
  const paths = list.map(([x, y, r, rot]) => place(starShape(r * 1.5), x, y, 1, rot)), comb = new Path2D(); paths.forEach(s => comb.addPath(s.path));
  P.wash.add({ path: comb, polys: paths.flatMap(s => s.polys), color: '#d9a53a', alpha: .95, origin: [540, 700], t0: 1.8, dur: 1.4, spill: 2, pool: .2, lift: .1, backruns: 0, seed: 3 });
  P.washFor(rgp, '#a8905a', { t0: 2.2, dur: 1.0, alpha: .42, origin: [540, 1500], backruns: 0, cut: [ab.parts.robe] });
  P.cam = track([[0, 540, 1500, 1.9], [DURS[11], 540, 760, 1.1]]);
  return P;
}

// ---- 12: Hebron: the great oak, a small altar of stones, a quiet tent
function s12() {
  const P = new Plate(), sn = sun(P, 250, 560, 54, { t: [.2, 1.0], id: 'sun', rays: 24 });
  SKY(P, { y1: 900, t: [.1, 1.6], top: .4, bot: .06, excl: [sn.halo] });
  const rg = ridgePts(70, 1010, 880, 34, 81); P.eng(ridgePoly(rg, 1000), { id: 'rg', t: [.5, 1.7], tone: hillTone(rg, { base: .2, depth: .3, h: 150 }), spacing: 4.6, angle: -.3, wMax: 1.4, outW: 1.6, run: 90, third: false });
  groundLines(P, 920, 1830, [.9, 2.2], { sp: 7.5 });
  oak(P, 770, 1330, 1.5, { t: [1.2, 2.8], id: 'oak' });
  tent(P, 160, 1230, 200, 150, { t: [2.2, 3.0], id: 'tt' });
  const sp = []; [[420, 1500, 230, 95], [560, 1495, 190, 85], [490, 1425, 170, 75]].forEach(([x, y, w, h], k) => { const s = stone(P, x, y, w, h, { id: 'al' + k, t: [2.0 + k * .25, 2.7 + k * .25], excl: sp.slice() }); sp.push(...s.polys); });
  const ab = person(P, 'abrao', 300, 1560, 330, { t: [2.6, 3.8], id: 'ab' });
  P.washFor(rect(70, 168, 1010, 900), '#e8c27a', { t0: 2.6, dur: 1.6, alpha: .5, origin: [250, 560], backruns: 0, cut: [{ polys: [sn.disc] }] });
  P.washFor(rect(70, 920, 1010, 1830), '#b9ae72', { t0: 3.0, dur: 1.6, alpha: .4, origin: [540, 1300], backruns: 0 });
  P.washFor(circ(490, 1360, 80, 20), '#f0cf84', { t0: 3.8, dur: 1.0, alpha: .5, backruns: 0, spill: 8, pool: 0 });
  P.washFor(ab.parts.robe, COL.abrao, { t0: 3.6, dur: .7, alpha: .55, backruns: 0, cut: [ab.parts.head] });
  P.cam = track([[0, 540, 1100, 1.0], [DURS[12], 540, 1190, 1.12]]);
  return P;
}

// ---- 13: the hook: dust and banners at the edge of the plain, beyond Ló's tents
function s13() {
  const P = new Plate();
  SKY(P, { y1: 940, t: [.1, 2.0], top: .62, bot: .12, wMax: 1.7 });
  const rg = ridgePts(70, 1010, 920, 24, 91); P.eng(ridgePoly(rg, 1020), { id: 'rg', t: [.5, 1.8], tone: hillTone(rg, { base: .3, depth: .3, h: 130 }), spacing: 4.4, angle: -.25, wMax: 1.5, outW: 1.7, run: 90, third: false });
  groundLines(P, 960, 1830, [1.0, 3.0], { sp: 7.5 });
  P.ink.group('sm'); [[300, 930], [380, 925], [470, 935]].forEach(([x, y], k) => { const pts = []; for (let u = 0; u <= 1; u += .08) pts.push([x + 26 * Math.sin(u * 5 + k) + u * 70, y - u * (420 + k * 60)]); B.stroke(P.ink, pts, 7 - k, { taper: 40 }); B.stroke(P.ink, pts.map(([a, b]) => [a + 16, b]), 3.4, { taper: 40 }); }); P.ink.schedule('sm', 1.2, 3.0, { conc: 3 });
  P.ink.group('bn'); [[650, 920], [730, 912], [810, 920], [890, 914]].forEach(([x, y], k) => { B.stroke(P.ink, [[x, y], [x, y - 190]], 3, { taper: 6 }); const f = [[x, y - 190], [x + 58, y - 175], [x, y - 148]]; B.outline(P.ink, f, { w: 2, closed: true, run: 0 }); B.stroke(P.ink, [[x + 6, y - 180], [x + 40, y - 172]], 1.6, { taper: 4 }); }); P.ink.schedule('bn', 1.8, 3.6, { conc: 4 });
  tent(P, 220, 1500, 340, 260, { t: [2.4, 3.6], id: 't1' });
  const lo = person(P, 'lo', 640, 1560, 480, { t: [3.0, 4.6], id: 'lo', flip: true });
  P.washFor(rect(70, 168, 1010, 940), '#a8584a', { t0: 3.2, dur: 1.8, alpha: .5, origin: [800, 900], backruns: 0 });
  P.washFor(rect(70, 940, 1010, 1830), '#a89a6a', { t0: 3.6, dur: 1.6, alpha: .36, backruns: 0 });
  P.washFor(lo.parts.robe, COL.lo, { t0: 4.6, dur: .7, alpha: .55, backruns: 0, cut: [lo.parts.head] });
  P.cam = track([[0, 540, 900, 1.0], [DURS[13], 640, 1240, 1.5]]);
  return P;
}
export const BUILD = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14];
