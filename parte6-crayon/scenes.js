// The 15 pages of the picture book. Each scene(c) draws one page at local time c.lt (seconds) into the layers and returns {wash, dark, boil}.
import { line, fill, dab, handCircle, ellipse, smooth, bez, CAM, BOIL, text, sx, sy } from './crayon.js';
import { part, tube } from './rig.js';
import { track, lerp, clamp, ss, eio, hash } from '/core/lib.js';
import { person, sheep, donkey } from './fig.js';
import { K, pr, sky, land, wavy, sun, star5, cloud, oak, tree, house, tent, altar, washBand, ray } from './env.js';
const setCam = ([x, y, s]) => { CAM.x = x; CAM.y = y; CAM.s = s; };
const walk = lt => Math.floor(lt * 6) % 2;
function at(poly, u) {   // point at fraction u along a polyline
  let L = 0; const d = []; for (let i = 1; i < poly.length; i++) { const l = Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]); d.push(l); L += l; }
  let t = clamp(u) * L; for (let i = 0; i < d.length; i++) { if (t <= d[i] || i === d.length - 1) { const k = clamp(t / d[i]); return [poly[i][0] + (poly[i + 1][0] - poly[i][0]) * k, poly[i][1] + (poly[i + 1][1] - poly[i][1]) * k]; } t -= d[i]; }
}
// night stars written in white wax (identical in pages 0, 3 and 14 so the book can loop)
const STARS = []; { for (let i = 0; i < 210; i++) { const x = -420 + hash(i * 1.7) * 1920, y = -900 + Math.pow(hash(i * 3.1), 1.35) * 2000; STARS.push({ x, y, r: i % 7 === 0 ? 14 + hash(i) * 14 : 4 + hash(i * 5) * 5, big: i % 7 === 0 }); } }
function nightStars(BG, upTo = 1, onlyBig = false) { STARS.forEach((s, i) => { if (i / STARS.length > upTo) return; if (s.big) star5(BG.f, s.x, s.y, s.r, 300 + i); else if (!onlyBig) fill(BG.f, handCircle(s.x, s.y, s.r, i, 0, 10), { col: K.white, p: 1.1, gap: 3, w: 5, over: 1, seed: 400 + i, boil: 0 }); }); }
function glints(FX, lt, t0, n = 10) {
  for (let k = 0; k < n; k++) { const s = STARS[(k * 29 + 3) % STARS.length]; if (!s.big) continue; const ph = (lt * .8 + hash(k) * 3) % 3; if (ph > .55 || lt < t0) continue; const a = Math.sin(ph / .55 * Math.PI), r = s.r * (1.8 + 1.4 * a);
    line(FX, [[s.x - r, s.y], [s.x + r, s.y]], { w: 4, col: K.yellow, p: a, seed: 800 + k, wob: .2, boil: .3 }); line(FX, [[s.x, s.y - r], [s.x, s.y + r]], { w: 4, col: K.yellow, p: a, seed: 820 + k, wob: .2, boil: .3 }); }
}
const stone = (BG, x, y, rx, ry, seed, col = K.violet) => { const p = smooth([[x - rx, y], [x - rx * .6, y - ry], [x + rx * .5, y - ry * 1.05], [x + rx, y - ry * .2], [x + rx * .5, y + ry * .5], [x - rx * .6, y + ry * .5]], 4, true); fill(BG.f, p, { col, p: .4, gap: 10, w: 12, over: 2, seed, boil: 0 }); line(BG.l, p, { col: K.ink, w: 5, p: .7, seed: seed + 1, boil: .5, closed: true }); };

// ───────────────────────── 0  the order in the night (hook)
function s0(c) {
  const { lt, BG, H, FX, WASH } = c;
  setCam(track([[0, [540, 960, 1.0]], [5.45, [540, 925, 1.1]]])(lt));
  washBand(WASH, -1500, 2800, 1, 1, { seed: 2 });
  nightStars(BG, 1);
  land(BG, wavy(-600, 1700, 1700, 16, 10, 4), 2800, K.green, 21, { p: .85, lcol: K.ink });
  ray(BG, [[860, -400], [1240, -400], [800, 900], [580, 720]], .3 + .7 * pr(lt, 0, 1.3), 11);
  const blink = (lt > 2.7 && lt < 2.9) ? 'closed' : 'wide';
  person(H, { x: 540, y: 1990, s: 6.2, kind: 'abrao', view: 'front', expr: lt < 3.6 ? blink : 'calm', look: [.55, -.95], dl: .9 + .1 * pr(lt, 0, .5), df: .45 + .55 * pr(lt, 0, 1.6), seed: 7, arms: 'down' });
  glints(FX, lt, 1.0);
  for (let k = 0; k < 5; k++) { const a = (lt * 2 + k * .37) % 1; if (lt > .5 && a < .5) { const px = 700 - k * 40 + Math.sin(k) * 20, py = 150 + k * 140 + a * 260, r = 10 + 14 * Math.sin(a / .5 * Math.PI); line(FX, [[px - r, py], [px + r, py]], { w: 4, col: K.yellow, p: .9, seed: 900 + k, wob: .2, boil: .3 }); line(FX, [[px, py - r], [px, py + r]], { w: 4, col: K.yellow, p: .9, seed: 910 + k, wob: .2, boil: .3 }); } }
  return { wash: true, dark: true };
}
// ───────────────────────── 1  Harã: a house, a well and no children
function s1(c) {
  const { lt, BG, M, H, FX } = c;
  setCam(track([[0, [440, 1010, 1.05]], [2.2, [560, 1010, 1.05]], [5.45, [1010, 1040, 1.0]]])(lt));
  sky(BG, -400, -500, 2300, 1150, K.yellow, .5, pr(lt, .2, 1.6), 31);
  sky(BG, -400, -500, 2300, 520, K.orange, .42, pr(lt, .5, 2.0), 32, { ang: -.1 });
  sun(BG, 1500, 1010, 150, K.orange, 33, { dl: pr(lt, .6, 1.4), df: pr(lt, .8, 1.8), p: .85 });
  land(BG, wavy(-400, 2300, 1060, 30, 12, 2), 1500, K.green, 34, { p: .55, df: pr(lt, .9, 2.2), dl: pr(lt, .6, 1.8) });
  land(BG, wavy(-400, 2300, 1255, 10, 10, 3), 2200, K.ochre, 35, { p: .6, df: pr(lt, 1.1, 2.4), dl: pr(lt, .8, 1.8), cross: true });
  house(BG, 380, 1262, 1.3, 40, { dl: pr(lt, .1, 1.2), df: pr(lt, .6, 1.9) });
  // well
  const wd = pr(lt, 1.2, 2.2);
  part(BG, [[1290, 1180], [1450, 1180], [1450, 1275], [1290, 1275]], { col: K.violet, p: .5, gap: 10, w: 12, over: 3, seed: 60, draw: wd, boil: 0 }, { w: 7, seed: 61, draw: wd, boil: .6 }, { kn: false });
  line(BG.l, [[1300, 1180], [1300, 1060], [1440, 1060], [1440, 1180]], { col: K.brown, w: 9, p: .9, seed: 62, boil: .6, draw: wd });
  line(BG.l, [[1290, 1050], [1370, 1010], [1450, 1050]], { col: K.red, w: 12, p: .9, seed: 63, boil: .6, draw: wd });
  // distant children playing (not hers)
  const kp = Math.floor(lt * 6) % 2;
  [[1050, 1120, 0], [1130, 1128, 1], [1210, 1118, 0]].forEach(([x, y, o], i) => person(M, { x, y: y - ((kp + o) % 2) * 14, s: .34, kind: 'kid', view: 'front', lod: 1, arms: (kp + o) % 2 ? 'up' : 'down', expr: 'smile', dl: pr(lt, 1.4, 2.0), df: pr(lt, 1.6, 2.2), seed: 70 + i }));
  const bx = 1090 + 90 * Math.abs(Math.sin(lt * 3)), by = 1040 - 50 * Math.abs(Math.sin(lt * 3)) * 1;
  if (lt > 2) fill(M.l, handCircle(bx, by, 10, 5, 0, 12), { col: K.red, p: .9, gap: 3.5, w: 5, over: 1, seed: 80, boil: .5 });
  person(H, { x: 720, y: 1272, s: 1.5, kind: 'sarai', view: 'side', expr: 'sad', arms: 'down', look: [1, .1], dl: pr(lt, .5, 1.6), df: pr(lt, 1.0, 2.2), seed: 90 });
  person(H, { x: 1420, y: 1300, s: 1.35, kind: 'abrao', view: 'side', flip: true, expr: 'sad', arms: 'staff', dl: pr(lt, 1.0, 2.0), df: pr(lt, 1.5, 2.6), seed: 91 });
  return { dark: false };
}
// ───────────────────────── 2  leave your father's house: the road draws itself uphill
const ROAD2 = [[560, 2950], [430, 2700], [640, 2450], [440, 2200], [650, 1950], [460, 1700], [640, 1450], [470, 1200], [620, 950], [480, 700], [600, 450], [540, 200], [540, -150]];
const RS2 = smooth(ROAD2, 8, false);
function s2(c) {
  const { lt, BG, M, H, FX } = c;
  const u = ss(pr(lt, 1.5, 7.6)) * .93; const ab = at(RS2, u);
  const cy = lerp(2300, ab[1] - 250, ss(pr(lt, 1.0, 3.2)));
  setCam([540, cy, lerp(1.0, .88, ss(pr(lt, 1.5, 7.8)))]);
  sky(BG, -300, -900, 1400, 1000, K.pink, .3, 1, 101); sky(BG, -300, -900, 1400, 300, K.yellow, .3, 1, 102);
  sun(BG, 870, 160, 90, K.yellow, 103, { rays: true, rcol: K.yellow });
  [[-200, 2820], [1280, 2700], [-160, 2300], [1240, 2150], [-200, 1800], [1250, 1600], [-180, 1300], [1200, 1100], [-150, 800], [1180, 600]].forEach(([x, y], i) => { const dd = pr(lt, .1, 1.0) * (i < 3 ? 1 : 1); fill(BG.f, smooth([[x - 420, y + 200], [x - 300, y - 40], [x, y - 140], [x + 300, y - 40], [x + 420, y + 200]], 5, false), { col: K.green, p: .65, gap: 14, w: 16, over: 6, seed: 110 + i, boil: 0, draw: 1 }); line(BG.l, smooth([[x - 420, y + 200], [x - 300, y - 40], [x, y - 140], [x + 300, y - 40], [x + 420, y + 200]], 5, false), { col: K.ink, w: 6, p: .7, seed: 140 + i, boil: .5 }); });
  fill(BG.f, [[-400, 2880], [1500, 2880], [1500, 3200], [-400, 3200]], { col: K.green, p: .6, gap: 14, w: 16, over: 4, seed: 99, boil: 0 });
  // the hazy land nobody has seen: violet scribble cloud in white wax and violet
  for (let i = 0; i < 6; i++) cloud(BG, 300 + i * 120, -60 + (i % 2) * 70, 1.7, K.violet, 160 + i, { p: .22, df: pr(lt, 1.5 + i * .3, 3 + i * .3) });
  const rd = u + .16 + pr(lt, 0, 1) * .0;
  const roadPts = RS2.slice(0, Math.max(2, Math.floor(RS2.length * clamp(Math.max(.06, ss(pr(lt, 1.0, 7.2)) * 1.02 + .07)))));
  line(BG.l, RS2, { col: K.ochre, w: 78, p: .9, seed: 170, boil: .3, draw: clamp(.06 + ss(pr(lt, .9, 7.4)) * 1.0), taper: .02, streak: 3 });
  line(BG.l, RS2, { col: K.brown, w: 6, p: .55, seed: 171, boil: .5, draw: clamp(.06 + ss(pr(lt, .9, 7.4)) * 1.0), taper: .02, wob: 2 });
  house(BG, 210, 2790, .85, 180, { dl: pr(lt, 0, 1.0), df: pr(lt, .3, 1.4) });
  const back = lt > 1.5; const sc = lerp(.8, .4, u);
  const tAb = lt < 1.5 ? { x: 560, y: 2760, view: 'side', flip: true, s: .8, expr: 'sad' } : { x: ab[0], y: ab[1], view: 'back', s: sc, ph: walk(lt), expr: 'calm' };
  person(H, { ...tAb, y: tAb.y - (back ? 4 * walk(lt) : 0), kind: 'abrao', arms: 'staff', staff: true, dl: pr(lt, .3, 1.3), df: pr(lt, .6, 1.6), seed: 120 });
  return { dark: false };
}
// ───────────────────────── 3  the promise: stars in white wax come out under the wash
function s3(c) {
  const { lt, BG, H, FX, WASH } = c;
  setCam(track([[0, [540, 520, .95]], [4.0, [540, 620, 1.0]], [8.07, [540, 1150, 1.3]]])(lt));
  nightStars(BG, 1);
  land(BG, wavy(-600, 1700, 1400, 20, 12, 8), 2600, K.green, 201, { p: .85 });
  washBand(WASH, -1200, 1250, ss(pr(lt, .4, 3.4)), 1, { seed: 3 });
  washBand(WASH, 1150, 2700, ss(pr(lt, 2.8, 4.8)), 1, { seed: 5 });
  person(H, { x: 460, y: 1395, s: 1.05, kind: 'abrao', view: 'back', arms: 'up', dl: pr(lt, 1.6, 2.6), df: pr(lt, 2.0, 3.4), seed: 210 });
  person(H, { x: 650, y: 1415, s: .98, kind: 'sarai', view: 'back', arms: 'down', dl: pr(lt, 2.0, 3.0), df: pr(lt, 2.3, 3.6), seed: 211 });
  glints(FX, lt, 3.6, 14);
  return { wash: true, dark: true };
}
// ───────────────────────── 4  seventy-five years old
function s4(c) {
  const { lt, BG, H, FX } = c;
  setCam(track([[0, [540, 960, 1.0]], [4.14, [560, 940, 1.1]]])(lt));
  sky(BG, -300, -300, 1400, 1700, K.yellow, .45, pr(lt, 0, .9), 301); sky(BG, -300, -300, 1400, 700, K.pink, .3, pr(lt, .2, 1.1), 302, { ang: -.12 });
  sun(BG, 860, 1180, 120, K.orange, 303, { dl: pr(lt, .2, .8), df: pr(lt, .3, 1.0), rays: true });
  land(BG, wavy(-400, 1500, 1300, 24, 10, 6), 2200, K.green, 304, { p: .65, df: pr(lt, .3, 1.2) });
  const nod = (lt > 2.55 && lt < 3.05) ? 14 : 0;
  const open = lt > 1.3, up = ss(pr(lt, 1.2, 1.9));
  person(H, { x: 400, y: 1415 + nod, s: 3.6, kind: 'abrao', view: 'front', expr: open ? 'calm' : 'closed', arms: 'staff', staff: true, staffTop: -292 - 38 * up, armR: [[38, -146], [58 - 0, -120 - 20 * up], [54, -96 - 40 * up]], look: [0, 0], dl: pr(lt, 0, .8), df: pr(lt, .1, 1.2), seed: 310 });
  const rv = pr(lt, .5, 1.5);
  text(FX, '75', 800, 700, { size: 380, font: 'Gaegu', weight: 700, reveal: rv, col: K.orange, p: .98, stroke: 6, seed: 12, boil: 1 });
  line(FX, [[690, 750], [930, 745]], { col: K.red, w: 12, p: .9, seed: 13, draw: pr(lt, 1.6, 2.2) });
  return { dark: false };
}
// ───────────────────────── 5  the caravan leaves Harã (truck left to right)
function s5(c) {
  const { lt, BG, M, H, FX } = c;
  setCam([lerp(560, 1750, ss(pr(lt, 0, 7.19))), 1010, 1.0]);
  sky(BG, -300, -500, 3300, 1200, K.yellow, .5, 1, 401); sky(BG, -300, -500, 3300, 500, K.orange, .4, 1, 402, { ang: -.1 });
  sun(BG, 1500, 800, 200, K.orange, 403, { df: 1, rays: true });
  land(BG, wavy(-400, 3400, 1120, 26, 22, 5), 1600, K.green, 404, { p: .5 });
  land(BG, wavy(-400, 3400, 1300, 8, 22, 6), 2200, K.ochre, 405, { p: .6, cross: true });
  part(BG, [[40, 1300], [40, 900], [140, 760], [320, 760], [420, 900], [420, 1300]], { col: K.ochre, p: .75, gap: 11, w: 13, over: 3, seed: 410, draw: pr(lt, 0, .6), boil: 0 }, { w: 8, seed: 411, boil: .6 }, { kn: false });
  part(BG, [[150, 1300], [150, 1000], [230, 930], [310, 1000], [310, 1300]], { col: K.brown, p: .85, gap: 10, w: 12, over: 3, seed: 412, boil: 0 }, { w: 7, seed: 413, boil: .6 }, { kn: false });
  const ph = walk(lt), v = 175, bob = ph * -5;
  const mk = (x0, yy) => x0 + v * lt;
  [[330, 1308, 'servo2', 1], [235, 1346, 'servo', 2]].forEach(([x0, y, k, i]) => person(M, { x: mk(x0), y: y + bob, s: 1.0, kind: k, view: 'side', ph, arms: 'down', lod: 1, seed: 420 + i }));
  donkey(M, { x: mk(480), y: 1352 + bob, s: 1.0, ph, seed: 430 }); donkey(M, { x: mk(120), y: 1370 + bob, s: .95, ph: 1 - ph, seed: 431 });
  [[1140, 1320], [1230, 1360], [1320, 1318], [1400, 1352]].forEach(([x0, y], i) => sheep(M, { x: mk(x0 - 30), y: y + (ph ? -3 : 0), s: .8, ph: (ph + i) % 2, seed: 440 + i }));
  person(H, { x: mk(640), y: 1318 + bob, s: 1.08, kind: 'sarai', view: 'side', ph: 1 - ph, arms: 'down', expr: 'calm', seed: 450 });
  person(H, { x: mk(790), y: 1346 + bob, s: .98, kind: 'lo', view: 'side', ph, arms: 'down', expr: 'smile', seed: 451 });
  person(H, { x: mk(960), y: 1312 + bob, s: 1.16, kind: 'abrao', view: 'side', ph: 1 - ph, arms: 'staff', staff: true, expr: 'calm', seed: 452 });
  for (let i = 0; i < 6; i++) { const a = ((lt * 3 + i * .17) % 1); const px = mk(100) - i * 40 - a * 60, py = 1380 - a * 60; line(FX, [[px - 18, py], [px + 18, py - 6]], { col: K.ochre, w: 10, p: .5 * (1 - a), seed: 460 + i, boil: .5 }); }
  return { dark: false };
}
// ───────────────────────── 6  the road: three suns, then the land is coloured in
const ROAD6 = smooth([[-150, 1470], [150, 1380], [420, 1440], [700, 1330], [980, 1270], [1250, 1300], [1560, 1230]], 6, false);
function s6(c) {
  const { lt, BG, M, FX } = c;
  setCam(track([[0, [320, 1000, 1.0]], [3.71, [820, 960, 1.0]]])(lt));
  sky(BG, -300, -400, 2000, 1250, K.sky, .22, 1, 501); sky(BG, -300, -400, 2000, 650, K.yellow, .22, pr(lt, 0, .5), 502);
  [[130, 540, 1, .1], [560, 380, 2, 1.05], [990, 520, 3, 1.95]].forEach(([x, y, n, t0], i) => {
    sun(BG, x, y, 82, K.yellow, 510 + i, { dl: pr(lt, t0, t0 + .5), df: pr(lt, t0 + .1, t0 + .7), rays: true, rcol: K.orange, p: .95 });
    for (let k = 0; k < n; k++) line(FX, [[x - 50 + k * 34, y + 150], [x - 50 + k * 34, y + 215]], { col: K.red, w: 12, p: .9, seed: 520 + i * 5 + k, draw: pr(lt, t0 + .5 + k * .12, t0 + .75 + k * .12) });
  });
  land(BG, wavy(-400, 2000, 1040, 34, 12, 4), 1400, K.ochre, 530, { p: .5 });
  land(BG, wavy(900, 2000, 1010, 26, 8, 9), 1500, K.green, 531, { p: .75, df: pr(lt, 2.3, 3.6) });
  land(BG, wavy(-400, 2000, 1320, 12, 12, 5), 2000, K.ochre, 532, { p: .6, cross: true });
  line(BG.l, ROAD6, { col: K.brown, w: 40, p: .7, seed: 540, boil: .4, draw: pr(lt, 0, .8), streak: 3 });
  const uu = ss(pr(lt, .1, 3.5)), p0 = at(ROAD6, uu), ph = walk(lt);
  [[0, 'abrao'], [-.045, 'sarai'], [-.09, 'lo']].forEach(([d, k], i) => { const q = at(ROAD6, clamp(uu + d)); person(M, { x: q[0], y: q[1] - ph * 3, s: .3, kind: k, view: 'side', ph: (ph + i) % 2, lod: 1, arms: 'down', seed: 550 + i }); });
  donkey(M, { x: at(ROAD6, clamp(uu - .15))[0], y: at(ROAD6, clamp(uu - .15))[1], s: .27, ph, seed: 560 });
  return { dark: false };
}
// ───────────────────────── 7  Shechem, the oak of Moreh, and people already there
function s7(c) {
  const { lt, BG, M, H, FX } = c;
  setCam(track([[0, [620, 1030, .92]], [3.0, [700, 1030, .95]], [5.4, [1150, 1000, 1.28]], [7.19, [1200, 990, 1.35]]])(lt));
  sky(BG, -300, -400, 2300, 1300, K.sky, .25, 1, 601); sky(BG, -300, -400, 2300, 700, K.yellow, .2, 1, 602, { ang: -.05 });
  cloud(BG, 500, 360, 1.4, K.white, 603, { p: .2 }); cloud(BG, 1500, 300, 1.2, K.white, 604, { p: .2 });
  land(BG, wavy(-400, 2300, 1090, 34, 14, 3), 1500, K.green, 605, { p: .5 });
  land(BG, wavy(-400, 2300, 1262, 8, 14, 7), 2100, K.ochre, 606, { p: .55, cross: true });
  oak(BG, 1280, 1268, 1.45, 610, { dl: pr(lt, 0, 1.4), df: pr(lt, .4, 2.0) });
  tent(BG, 1790, 1252, 1.0, 620, K.orange, { dl: pr(lt, .6, 1.4), df: pr(lt, 1, 1.8) });
  const ax = lerp(60, 780, ss(pr(lt, .3, 3.7))), moving = lt < 3.8, ph = moving ? walk(lt) : 0;
  const turn = lt > 4.0;
  sheep(M, { x: 1500, y: 1262, s: .9, seed: 630 }); sheep(M, { x: 1610, y: 1274, s: .8, flip: true, seed: 631, down: 1 });
  part(M, [[1080, 1250], [1130, 1250], [1124, 1290], [1086, 1290]].map(([a, b]) => [a - 130, b - 10]), { col: K.brown, p: .7, gap: 8, w: 10, over: 2, seed: 635, boil: 1 }, { w: 6, seed: 636, boil: 1 });
  person(M, { x: 1090, y: 1268, s: 1.2, kind: 'can', view: 'side', flip: turn, expr: turn ? 'calm' : 'smile', arms: 'down', seed: 640, dl: pr(lt, .8, 1.8), df: pr(lt, 1.0, 2.2) });
  person(M, { x: 1360, y: 1282, s: 1.15, kind: 'can2', view: 'side', flip: true, expr: 'smile', arms: 'hold', seed: 641, dl: pr(lt, 1.0, 2.0), df: pr(lt, 1.2, 2.4) });
  person(M, { x: 1215, y: 1296, s: .8, kind: 'kid', view: 'front', expr: 'smile', arms: (Math.floor(lt * 4) % 2) ? 'up' : 'down', lod: 1, seed: 642, dl: pr(lt, 1.2, 2.0), df: pr(lt, 1.4, 2.4) });
  person(H, { x: ax, y: 1300 - ph * 4, s: 1.25, kind: 'abrao', view: 'side', ph, arms: 'staff', staff: true, expr: lt > 3.8 ? 'wide' : 'calm', look: [1, 0], seed: 650, dl: pr(lt, .1, 1.0), df: pr(lt, .2, 1.4) });
  return { dark: false };
}
// ───────────────────────── 8  "to your descendants I will give this land": the ray colours the hills in
function s8(c) {
  const { lt, BG, H, FX } = c;
  setCam(track([[0, [540, 960, 1.0]], [4.58, [500, 930, 1.07]]])(lt));
  sky(BG, -300, -400, 1500, 1300, K.yellow, .38, pr(lt, 0, .8), 701); sky(BG, -300, -400, 1500, 600, K.pink, .22, pr(lt, .2, 1.0), 702, { ang: -.1 });
  ray(BG, [[-200, -300], [520, -300], [640, 700], [320, 800]], pr(lt, .15, 1.2), 710, K.yellow, .6);
  const lc = pr(lt, 1.0, 3.8);
  land(BG, wavy(560, 1500, 1020, 30, 8, 2), 1300, K.green, 720, { p: .75, df: lc, dl: pr(lt, .7, 1.8) });
  land(BG, wavy(560, 1500, 1160, 24, 8, 5), 1500, K.green, 721, { p: .6, df: pr(lt, 1.6, 4.2), dl: pr(lt, 1.0, 2.0), ang: -.3 });
  tree(BG, 1000, 1030, .8, 725, { dl: pr(lt, 1.2, 2.0), df: pr(lt, 2.2, 3.4) });
  person(H, { x: 640, y: 1610, s: 3.8, kind: 'abrao', view: 'side', flip: true, expr: 'wide', look: [-.5, -.8], arms: 'down', dl: pr(lt, 0, .6), df: pr(lt, .1, 1.1), seed: 730 });
  for (let k = 0; k < 7; k++) { const a = (lt * 1.6 + k * .31) % 1, px = 120 + k * 70 + a * 160, py = 100 + a * 600; if (lt > .6) { const r = 8 + 10 * Math.sin(a * Math.PI); line(FX, [[px - r, py], [px + r, py]], { w: 4, col: K.orange, p: .9, seed: 740 + k, boil: .3 }); line(FX, [[px, py - r], [px, py + r]], { w: 4, col: K.orange, p: .9, seed: 750 + k, boil: .3 }); } }
  return { dark: false };
}
// ───────────────────────── 9  not a tower: an altar (the tower is crossed out)
function s9(c) {
  const { lt, BG, M, H, FX } = c;
  setCam(track([[0, [540, 960, 1.0]], [4.14, [540, 1060, 1.14]]])(lt));
  sky(BG, -300, -400, 1500, 2300, K.yellow, .3, pr(lt, 0, .5), 801); land(BG, wavy(-300, 1500, 1500, 18, 8, 4), 2400, K.green, 802, { p: .65 });
  // tower of Babel
  const tp = pr(lt, .1, 1.0); [[110, 640, 330, 700], [150, 570, 290, 640], [190, 500, 250, 570], [220, 440, 220, 500]].forEach(([x0, y0, x1, y1], i) => { const L = Math.min(x0, 220) ; });
  [[130, 700, 410, 640], [170, 640, 370, 580], [210, 580, 330, 520], [240, 520, 300, 460]].forEach(([x0, y0, x1, y1], i) => part(BG, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([a, b]) => [a + 60, b + 150]), { col: i % 2 ? K.brown : K.orange, p: .7, gap: 10, w: 12, over: 2, seed: 810 + i, draw: pr(lt, .1 + i * .15, .5 + i * .15), boil: 0 }, { w: 6, seed: 815 + i, draw: pr(lt, .1 + i * .15, .5 + i * .15), boil: .8 }, { kn: false }));
  const xs = pr(lt, 1.0, 1.7);
  line(FX, [[150, 560], [470, 900]], { col: K.ink, w: 16, p: 1, seed: 820, draw: pr(xs, 0, .5), boil: 1 }); line(FX, [[470, 560], [150, 900]], { col: K.ink, w: 16, p: 1, seed: 821, draw: pr(xs, .5, 1), boil: 1 });
  line(FX, [[120, 700], [500, 740], [140, 800], [480, 640]], { col: K.red, w: 12, p: .9, seed: 822, draw: pr(lt, 1.5, 1.9), boil: 1 });
  // stones
  const times = [1.5, 2.0, 2.5, 3.0, 3.45];
  const dfs = times.map(t0 => pr(lt, t0 + .2, t0 + .5));
  altar(M, 560, 1330, 1.7, 830, { n: 5, dfs: [...dfs, 0, 0] });
  const cur = times.findIndex((t0, i) => lt >= t0 - .05 && lt < t0 + .55);
  if (cur >= 0) {
    const tgt = [[-86, -34], [0, -34], [-120, -34], [-40, -92], [30, -92]][cur];
    const hx = 560 + tgt[0] * 1.7, hy = 1330 + tgt[1] * 1.7 - 170 * (1 - ss(pr(lt, times[cur], times[cur] + .3)));
    const side = cur % 2 ? 1 : -1;
    const arm = [[hx + side * 90, 2000], [hx + side * 70, hy + 400], [hx + side * 40, hy + 60]];
    part(H, tube(arm, 96, 74), { col: K.red, p: .8, gap: 10, w: 12, over: 2, seed: 840 + cur, boil: 1 }, { w: 8, seed: 845 + cur, boil: 1 });
    part(H, handCircle(hx + side * 22, hy, 52, 850 + cur, 0, 16), { col: '#b3744a', p: .85, gap: 9, w: 12, over: 2, seed: 855 + cur, boil: 1 }, { w: 7, seed: 860 + cur, boil: 1 });
    if (lt < times[cur] + .3) part(H, smooth([[hx - 66, hy - 70], [hx - 40, hy - 100], [hx + 40, hy - 100], [hx + 70, hy - 66], [hx + 30, hy - 36], [hx - 40, hy - 36]], 4, true), { col: K.violet, p: .5, gap: 9, w: 11, over: 2, seed: 865 + cur, boil: 1 }, { w: 7, seed: 866 + cur, boil: 1 });
  }
  if (lt > 3.8) { const a = pr(lt, 3.8, 4.1); fill(FX, handCircle(560, 1020, 120, 3, 0, 20), { col: K.yellow, p: .3 * a, gap: 12, w: 16, over: 4, seed: 870, boil: .6 }); }
  return { dark: false };
}
// ───────────────────────── 10  Bethel at sunset
function s10(c) {
  const { lt, BG, M, H, FX, WASH } = c;
  setCam(track([[0, [400, 1160, 1.5]], [5.89, [560, 1040, 1.0]]])(lt));
  sky(BG, -400, 700, 2000, 1250, K.yellow, .5, pr(lt, 0, .7), 901); sky(BG, -400, 880, 2000, 1250, K.orange, .45, pr(lt, .1, 1.0), 902, { ang: -.1 });
  sun(BG, 760, 1090, 210, K.orange, 903, { df: 1, dl: 1, p: .9 });
  land(BG, wavy(-400, 2000, 1110, 40, 12, 7), 1500, K.violet, 904, { p: .5 });
  land(BG, wavy(-400, 2000, 1290, 14, 12, 3), 2200, K.green, 905, { p: .6, cross: true });
  washBand(WASH, -300, 1250, ss(pr(lt, .3, 4.2)), 1, { seed: 9, grad: [.95, .0] });
  tent(BG, 1000, 1250, .95, 910, K.red, { dl: pr(lt, 0, .6), df: pr(lt, .2, .9) });
  sheep(M, { x: 1180, y: 1292, s: .75, seed: 915 }); sheep(M, { x: 1270, y: 1312, s: .7, flip: true, seed: 916 });
  person(M, { x: 1090, y: 1306, s: .85, kind: 'sarai', view: 'side', flip: true, arms: 'down', lod: 1, seed: 917 });
  altar(M, 300, 1305, 1.35, 920, { n: 7, df: 1, dl: 1 });
  const breathe = Math.floor(lt * 3) % 2 ? 3 : 0;
  person(H, { x: 690, y: 1312, s: 1.9, kind: 'abrao', view: 'side', flip: true, arms: 'up', expr: 'calm', look: [-.6, -.8], seed: 925, dl: pr(lt, 0, .6) , df: pr(lt, 0, .8) });
  if (lt > 1) { const a = pr(lt, 1.0, 2.2); fill(FX, handCircle(300, 1150, 80, 5, 0, 18), { col: K.yellow, p: .4 * a, gap: 9, w: 13, over: 3, seed: 930, boil: .7 }); }
  glints(FX, 99, 0);
  return { wash: true, dark: true };
}
// ───────────────────────── 11  south: the green dries as they go down the page
const PATH11 = smooth([[300, 560], [780, 820], [320, 1100], [800, 1380], [380, 1660], [760, 1960], [520, 2300]], 6, false);
function s11(c) {
  const { lt, BG, M, H, FX } = c;
  setCam(track([[0, [540, 820, 1.0]], [3.71, [560, 1700, 1.0]]])(lt));
  sky(BG, -300, -400, 1500, 700, K.sky, .2, 1, 1001);
  land(BG, [[-300, 600], [1500, 600]], 2900, K.green, 1002, { p: .6, line: false, ang: .1 });
  const dr = pr(lt, .2, 3.5);
  fill(BG.f, [[-300, 600], [1500, 600], [1500, 600 + 2300 * dr], [-300, 600 + 2300 * dr]], { col: K.ochre, p: .55, gap: 13, w: 15, over: 4, seed: 1003, boil: 0, cross: true });
  line(BG.l, PATH11, { col: K.brown, w: 56, p: .8, seed: 1010, boil: .3, draw: .08 + ss(pr(lt, 0, 3.4)) * .95, streak: 3 });
  const uu = ss(pr(lt, .05, 3.5)) * .9, ph = walk(lt);
  [[.0, 'abrao', 1.0], [-.05, 'sarai', .9], [-.1, 'lo', .85]].forEach(([d, k, sc], i) => { const q = at(PATH11, clamp(uu + d)); person(H, { x: q[0], y: q[1] - ph * 4, s: sc * .62, kind: k, view: 'front', arms: i ? 'down' : 'staff', staff: i === 0, expr: 'sad', seed: 1020 + i, lod: i ? 1 : 0 }); });
  const qd = at(PATH11, clamp(uu - .17)); donkey(M, { x: qd[0], y: qd[1], s: .5, ph, seed: 1030 });
  const ar = pr(lt, .4, 1.2); line(FX, [[900, 900], [900, 1200]], { col: K.red, w: 16, p: .95, seed: 1040, draw: ar }); line(FX, [[840, 1130], [900, 1210], [960, 1130]], { col: K.red, w: 16, p: .95, seed: 1041, draw: pr(ar, .7, 1) });
  return { dark: false };
}
// ───────────────────────── 12  famine
function s12(c) {
  const { lt, BG, M, H, FX } = c;
  setCam(track([[0, [540, 990, 1.0]], [3.27, [540, 1010, 1.07]]])(lt));
  sky(BG, -300, -400, 1500, 1050, K.yellow, .12, 1, 1101, { gap: 22 });
  sun(BG, 800, 520, 150, K.yellow, 1102, { df: 1, p: .18, lcol: K.orange, rays: true, rcol: K.orange });
  land(BG, wavy(-300, 1500, 1080, 18, 10, 2), 1500, K.ochre, 1103, { p: .3, gap: 20, lcol: K.brown });
  land(BG, wavy(-300, 1500, 1280, 8, 10, 4), 2200, K.ochre, 1104, { p: .3, gap: 22, lcol: K.brown });
  const cr = pr(lt, .1, 2.8);
  [[[90, 1360], [210, 1400], [180, 1470], [300, 1520]], [[560, 1390], [640, 1440], [600, 1520], [720, 1560]], [[860, 1350], [940, 1400], [1010, 1380]], [[330, 1470], [420, 1450], [470, 1530]], [[700, 1300], [780, 1330], [830, 1390]]].forEach((p, i) => line(BG.l, p, { col: K.brown, w: 8, p: .8, seed: 1110 + i, boil: .5, draw: pr(cr, i * .12, .45 + i * .12), wob: 2 }));
  tree(BG, 230, 1300, 1.45, 1120, { bare: true, dl: pr(lt, 0, .6) });
  const sad = lt > .6;
  person(H, { x: 640, y: 1306, s: 1.5, kind: 'abrao', view: 'front', arms: 'hold', expr: 'sad', seed: 1130, dl: pr(lt, 0, .5), df: pr(lt, .1, .9) });
  part(H, ellipse(640, 1306 - 95 * 1.5, 40, 14, 14), { col: K.brown, p: .35, gap: 8, w: 10, over: 2, seed: 1135, boil: .6 }, { w: 6, seed: 1136, boil: .6 });
  person(H, { x: 860, y: 1330, s: 1.3, kind: 'sarai', view: 'front', arms: 'down', expr: 'sad', seed: 1131, dl: pr(lt, .1, .7), df: pr(lt, .2, 1.0) });
  return { dark: false, boil: .5 };
}
// ───────────────────────── 13  crossroads: which way for the hungry?
function s13(c) {
  const { lt, BG, M, H, FX } = c;
  setCam(track([[0, [540, 1100, 1.0]], [5.45, [540, 1250, 1.42]]])(lt));
  sky(BG, -300, -500, 1500, 1050, K.violet, .22, pr(lt, 0, .9), 1201); sky(BG, -300, -500, 1500, 780, K.pink, .3, pr(lt, .1, 1.0), 1202, { ang: -.12 }); sky(BG, -300, 780, 1500, 1050, K.orange, .35, pr(lt, .2, 1.1), 1203);
  land(BG, wavy(-300, 1500, 980, 22, 10, 5), 1500, K.brown, 1204, { p: .45, lcol: K.ink });
  land(BG, wavy(-300, 1500, 1050, 10, 10, 2), 2200, K.ochre, 1205, { p: .5, cross: true });
  const p3 = [[[540, 1480], [420, 1260], [200, 1100], [0, 1060]], [[540, 1480], [540, 1300], [545, 1150], [540, 1030]], [[540, 1480], [680, 1260], [880, 1100], [1100, 1060]]];
  p3.forEach((p, i) => line(BG.l, smooth(p, 8, false), { col: K.ochre, w: 70 - i * 0, p: .85, seed: 1210 + i, boil: .4, draw: pr(lt, .5 + i * .35, 1.4 + i * .35), taper: .02, streak: 3 }));
  const qq = pr(lt, 2.4, 4.2);
  line(FX, bez([[400, 640], [400, 470], [680, 470], [680, 640], [680, 760], [540, 770], [540, 880]], 14), { col: K.yellow, w: 56, p: 1.05, seed: 1220, draw: qq, boil: .6, taper: .08 });
  line(FX, bez([[400, 640], [400, 470], [680, 470], [680, 640], [680, 760], [540, 770], [540, 880]], 14), { col: K.orange, w: 12, p: .9, seed: 1221, draw: qq, boil: .6, taper: .08, wob: 1 });
  if (lt > 4.1) fill(FX, handCircle(540, 970, 36, 5, 0, 16), { col: K.yellow, p: 1.05, gap: 5, w: 9, over: 1, seed: 1222, boil: .5 });
  person(H, { x: 480, y: 1420, s: .9, kind: 'abrao', view: 'back', arms: 'staff', staff: true, seed: 1230, dl: pr(lt, 0, 1.0), df: pr(lt, .2, 1.4) });
  person(H, { x: 620, y: 1436, s: .82, kind: 'sarai', view: 'back', arms: 'down', seed: 1231, dl: pr(lt, .2, 1.2), df: pr(lt, .4, 1.5) });
  return { dark: false };
}
// ───────────────────────── 14  night again: the promise, and the loop back to the first page
function s14(c) {
  const { lt, BG, H, FX, WASH } = c;
  const k = ss(pr(lt, .2, 3.4));
  setCam([540, lerp(1150, 925, k) , lerp(.62, 1.1, k)]);
  washBand(WASH, -1500, 2800, 1, 1, { seed: 2 });
  nightStars(BG, 1);
  land(BG, wavy(-600, 1700, 1700, 16, 10, 4), 2800, K.green, 21, { p: .85 });
  const rp = pr(lt, 2.6, 3.7) * .3;
  if (rp > 0) ray(BG, [[860, -400], [1240, -400], [800, 900], [580, 720]], rp, 11);
  const look = lt < 1.6 ? [0, .6] : [.55 * ss(pr(lt, 1.6, 2.6)), lerp(.6, -.95, ss(pr(lt, 1.6, 2.6)))];
  person(H, { x: 540, y: 1990, s: 6.2, kind: 'abrao', view: 'front', expr: 'calm', look, dl: 1, df: .45 + .55 * pr(lt, 0, 1), seed: 7, arms: 'down' });
  glints(FX, lt, .5);
  return { wash: true, dark: true };
}
// poster page (?capa=1)
function sC(c) {
  const { lt, BG, H, FX, WASH } = c;
  setCam([540, 960, 1.0]);
  washBand(WASH, -1500, 2800, 1, 1, { seed: 2 });
  nightStars(BG, 1);
  land(BG, wavy(-600, 1700, 1800, 16, 10, 4), 2800, K.green, 21, { p: .85 });
  ray(BG, [[820, 780], [1200, 780], [800, 1080], [640, 1000]], 1, 11);
  person(H, { x: 540, y: 2090, s: 4.5, kind: 'abrao', view: 'front', expr: 'wide', look: [.55, -.95], dl: 1, df: 1, seed: 7, arms: 'down' });
  glints(FX, 2, 0);
  text(FX, 'ABRÃO', 70, 330, { size: 330, font: 'Gaegu', weight: 700, align: 'left', col: K.yellow, p: 1, stroke: 7, seed: 5 });
  text(FX, 'SEM SABER PARA', 70, 500, { size: 124, font: 'Gaegu', weight: 700, align: 'left', col: K.white, p: 1, stroke: 4, seed: 6 });
  text(FX, 'ONDE IR.', 70, 620, { size: 124, font: 'Gaegu', weight: 700, align: 'left', col: K.white, p: 1, stroke: 4, seed: 7 });
  text(FX, 'GÊNESIS 12', 70, 740, { size: 96, font: 'Gaegu', weight: 700, align: 'left', col: K.orange, p: 1, stroke: 3, seed: 8 });
  return { wash: true, dark: true, capa: true };
}
export const SC = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, sC];
