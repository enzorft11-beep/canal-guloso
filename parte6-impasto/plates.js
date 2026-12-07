// Painted plates (reference illustrations -> knife strokes). Units = frame pixels at zoom 1 (frame 1080x1920).
import { Ref, paintRef, rnd } from './engine/plate.js';
import { KNIFE, BRUSH, DAB, LINE, hex } from './engine/impasto.js';
import { P, E, lin, rad, lerp, hash, clamp } from './common.js';

const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// jagged ridge polygon from y (+ noise) down to y1
function ridgePts(w, y, amp, seed, y1, n = 16, x0 = 0) {
  const pts = [[x0, y1]];
  for (let i = 0; i <= n; i++) { const x = x0 + w * i / n; pts.push([x, y - amp * (hash(i * 1.7 + seed) * .7 + .3 * Math.sin(i * .9 + seed) + .25)]); }
  pts.push([x0 + w, y1]); return pts;
}
const done = (R, o) => ({ strokes: paintRef(R, o), ref: R });

// ---------- NIGHT: sky, hills, Harã's lamp-lit roofs at the left. 1300 x 3200, horizon y~2330
export const NS = { w: 1300, h: 3200, hz: 2340 };
export function buildNight() {
  const R = new Ref(NS.w, NS.h, .62);
  R.fill(P(box(0, 0, NS.w, NS.hz + 60)), lin(0, 0, 0, NS.hz, [[0, '#0a1030'], [.4, '#16226a'], [.75, '#2c4a96'], [.93, '#5e78b0'], [1, '#b49aa0']]), { dir: -8, fallback: -8, group: 'sky', maxR: 50, detail: 2.2, aj: .3, jit: .05 });
  for (const [x, y, w, h, c] of [[300, 700, 380, 40, '#1a2a78'], [900, 1300, 460, 46, '#243a8a'], [500, 1900, 520, 40, '#3a5aa0'], [1000, 2150, 300, 30, '#5a70a8']]) R.fill(E(x, y, w, h, -.05), c, { dir: -6, group: 'sky', maxR: 24, detail: 1.5 });
  R.fill(P(ridgePts(NS.w, NS.hz - 40, 120, 3, NS.hz + 200)), lin(0, NS.hz - 160, 0, NS.hz + 100, [[0, '#2a3a78'], [1, '#18204c']]), { dir: -8, group: 'h1', maxR: 30, detail: 1.6 });
  R.fill(P(ridgePts(NS.w, NS.hz + 30, 90, 9, NS.hz + 420, 12)), lin(0, NS.hz - 60, 0, NS.hz + 300, [[0, '#18204c'], [1, '#0e1436']]), { dir: -4, group: 'h2', maxR: 30 });
  // Harã: flat-roofed mud houses, a few warm windows
  const hs = [[40, 2330, 150, 120], [170, 2300, 130, 150], [290, 2340, 170, 110], [450, 2320, 110, 130], [90, 2395, 140, 100], [240, 2400, 160, 90]];
  hs.forEach(([x, y, w, h], i) => { R.fill(P(box(x, y, x + w, y + h)), i % 2 ? '#10163a' : '#161c46', { dir: 90, group: 'hz' + i, maxR: 12 }); R.fill(P(box(x + w * .3, y + h * .3, x + w * .3 + 16, y + h * .3 + 24)), '#f6c354', { maxR: 3, group: 'win' + i }); });
  R.fill(P(box(0, NS.hz + 330, NS.w, NS.h)), lin(0, NS.hz + 330, 0, NS.h, [[0, '#0f1438'], [.5, '#181a40'], [1, '#26244a']]), { dir: 2, group: 'gr', maxR: 44, detail: 2 });
  // path of faint light
  R.fill(P([[560, 2700], [740, 2700], [900, NS.h], [400, NS.h]]), 'rgba(88,98,150,.5)', { dir: 90, group: 'gr', maxR: 20 });
  for (let i = 0; i < 70; i++) R.fill(E(hash(i * 3.3) * NS.w, hash(i * 5.7) * 2200, 3 + hash(i) * 3, 3 + hash(i) * 3), '#cfd8ff', { maxR: 2, group: 'ss' + i });
  return done(R, { R: [46, 23, 11, 5.5, 3], T: 14, seed: 41 });
}

// ---------- backdrop pads for the faces (few big planes)
export function buildBackdrop(kind) {
  const w = 1300, h = 2200, R = new Ref(w, h, .5);
  const G = { night: [[0, '#0a1034'], [.5, '#1a2a74'], [1, '#3a4e96']], dawn: [[0, '#4a5a8a'], [.35, '#c28a96'], [.7, '#f0b078'], [1, '#f6d598']], gold: [[0, '#2a2a6a'], [.4, '#8a5a8a'], [.75, '#e8a860'], [1, '#fbe19a']] }[kind];
  R.fill(P(box(0, 0, w, h)), lin(0, 0, 0, h, G), { dir: -10, fallback: -10, group: 'bg', maxR: 60, detail: 2.4, aj: .4 });
  const bands = { night: ['#243488', '#30449a'], dawn: ['#e9a08a', '#fbd7a0'], gold: ['#c47a8a', '#ffe6a0'] }[kind];
  for (let i = 0; i < 6; i++) R.fill(E(hash(i * 2.3) * w, 300 + i * 330, 380 + hash(i) * 200, 36, -.1), bands[i % 2], { dir: -8, group: 'bg', maxR: 26, detail: 1.3 });
  return done(R, { R: [60, 30, 15], T: 12, seed: 7 });
}

// ---------- ABRÃO portrait 1100 x 1700 (face centre ~ (550, 640)); eyes are dynamic (see eyes())
export const FACE = { w: 1100, h: 1700, ex: [468, 632], ey: 640 };
export function buildFace() {
  const R = new Ref(FACE.w, FACE.h, .9);
  const skin = lin(380, 420, 720, 880, [[0, '#a8734e'], [.5, '#8c5a3c'], [1, '#5e3a2a']]);
  // robe + shoulders
  R.fill(P([[60, 1700], [150, 1280], [330, 1090], [550, 1130], [770, 1090], [950, 1280], [1040, 1700]]), lin(0, 1100, 0, 1700, [[0, '#b45a34'], [1, '#6e3220']]), { dir: 70, group: 'robe', maxR: 30, detail: 1.4 });
  R.fill(P([[420, 1100], [550, 1210], [680, 1100], [700, 1180], [550, 1320], [400, 1180]]), '#2c4f86', { dir: 40, group: 'sash', maxR: 14 });
  // neck + face
  R.fill(P([[440, 880], [660, 880], [690, 1130], [550, 1180], [410, 1130]]), '#6a4430', { dir: 90, group: 'neck', maxR: 14 });
  R.fill(E(550, 640, 178, 232), skin, { dir: 'edge', fallback: 80, group: 'face', maxR: 14, detail: .8, jit: .04 });
  // headcloth: wrap over the head and drape past the ears
  R.fill(P([[330, 640], [350, 430], [450, 330], [550, 300], [660, 330], [750, 430], [772, 650], [800, 900], [720, 820], [690, 540], [550, 470], [410, 540], [380, 820], [300, 900]]), lin(0, 300, 0, 900, [[0, '#f6efdc'], [1, '#c9bda0']]), { dir: 60, group: 'cloth', maxR: 20, detail: 1.1 });
  R.fill(P([[360, 456], [550, 360], [740, 456], [720, 500], [550, 420], [380, 500]]), '#a89a7e', { dir: 10, group: 'band', maxR: 10 });
  // temples: white hair
  for (const s of [-1, 1]) R.fill(P([[550 + s * 160, 520], [550 + s * 190, 600], [550 + s * 178, 740], [550 + s * 150, 660]]), '#efece6', { dir: 90, group: 'hair' + s, maxR: 8 });
  // brows
  for (const s of [-1, 1]) R.fill(P([[550 + s * 40, 556], [550 + s * 120, 534], [550 + s * 150, 560], [550 + s * 120, 566], [550 + s * 55, 580]]), '#e8e4dc', { dir: s > 0 ? 8 : -8, group: 'brow' + s, maxR: 6 });
  // sockets / nose / cheek light
  for (const s of [-1, 1]) R.fill(E(550 + s * 82, 640, 58, 30, s * .08), 'rgba(70,40,30,.42)', { dir: 0, group: 'face', maxR: 8 });
  R.fill(P([[535, 600], [575, 600], [590, 720], [610, 745], [550, 765], [490, 745], [510, 720]]), '#9a6644', { dir: 90, group: 'face', maxR: 7 });
  R.fill(P([[486, 744], [514, 764], [500, 780]]), '#4a2c20', { group: 'nostrL', maxR: 4 }); R.fill(P([[614, 744], [586, 764], [600, 780]]), '#4a2c20', { group: 'nostrR', maxR: 4 });
  R.fill(E(655, 700, 54, 70, -.2), 'rgba(255,200,140,.18)', { dir: 90, group: 'face', maxR: 14 });
  // beard: broad white fall, mouth in it
  R.fill(P([[372, 720], [420, 800], [480, 800], [550, 830], [620, 800], [680, 800], [730, 720], [780, 860], [740, 1060], [660, 1260], [550, 1330], [440, 1260], [360, 1060], [320, 860]]), lin(0, 800, 0, 1330, [[0, '#fbf8f0'], [.6, '#e1dcd0'], [1, '#aaa496']]), { dir: 90, fallback: 90, group: 'beard', maxR: 18, detail: .9, aj: .6 });
  R.fill(P([[480, 806], [550, 790], [620, 806], [600, 832], [550, 838], [500, 832]]), '#eee9de', { dir: 0, group: 'stache', maxR: 6 });
  R.fill(P([[512, 846], [550, 852], [588, 846], [550, 864]]), '#7a3e34', { group: 'lip', maxR: 4 });
  // wrinkles
  for (const [y, w] of [[470, 160], [498, 130]]) R.line(c => { c.moveTo(550 - w, y); c.quadraticCurveTo(550, y - 16, 550 + w, y); }, 'rgba(90,50,34,.5)', 6, { dir: 'edge', group: 'face', maxR: 4 });
  return done(R, { R: [44, 22, 11, 5.5, 3], T: 12, seed: 5 });
}
// eyes: open 0..1, look [dx,dy], gold glint 0..1. rev/alpha passthrough. Draws into out in plate coords.
export function eyes(out, { open = 1, look = [0, 0], glint = 0, tired = 0, rev = 0 } = {}) {
  for (const [i, ex] of FACE.ex.entries()) {
    const ey = FACE.ey, o = clamp(open) * (1 - tired * .3);
    out.push({ x: ex + 82 * (i ? -1 : 1) * 0 + (i ? 82 : -82) + 0, y: ey, ang: 0, len: 124, wid: 54 * Math.max(.06, o) + 6, c: hex('#f2ece0'), c2: hex('#d8d0c0'), seed: 100 + i, type: DAB, hgt: .8, rev });
    const cx = ex + (i ? 82 : -82) + look[0] * 20, cy = ey + look[1] * 12 - (1 - o) * 4;
    out.push({ x: cx, y: cy, ang: 0, len: 46, wid: 46 * Math.min(1, o * 1.4), c: hex('#4a2a16'), c2: hex('#2a160c'), seed: 110 + i, type: DAB, hgt: 1.1, rev });
    out.push({ x: cx, y: cy, ang: 0, len: 20, wid: 20 * Math.min(1, o * 1.4), c: hex('#0c0806'), seed: 112 + i, type: DAB, hgt: 1.2, rev });
    if (glint > 0 && o > .3) out.push({ x: cx - 9, y: cy - 10, ang: 0, len: 14 + 8 * glint, wid: 14 + 8 * glint, c: hex('#ffd45a'), c2: [1, .95, .7], seed: 120 + i, type: DAB, hgt: 1.6, alpha: glint, rev });
    // lids: skin over the eye, closing from above
    const lid = 1 - clamp(o), cxl = ex + (i ? 82 : -82);
    out.push({ x: cxl, y: ey - 6 - 22 * (1 - lid), ang: 0, len: 128, wid: 8 + lid * 52, c: hex('#936040'), c2: hex('#7a4c32'), seed: 130 + i, type: DAB, hgt: 1.0, alpha: clamp(lid * 4), rev });
    out.push({ x: cxl, y: ey - 26 + lid * 26, ang: 0, len: 118, wid: 6, c: hex('#2a160c'), seed: 140 + i, type: KNIFE, hgt: 1.2, alpha: .8, rev });
  }
}

// ---------- HARÃ at dusk (shown grey). 1400 x 2300
export const HR = { w: 1400, h: 2300 };
export function buildHara() {
  const R = new Ref(HR.w, HR.h, .7);
  R.fill(P(box(0, 0, HR.w, 1500)), lin(0, 0, 0, 1500, [[0, '#4a5078'], [.45, '#b88a9a'], [.8, '#f0b98a'], [1, '#f6d6a2']]), { dir: -5, fallback: -5, group: 'sky', maxR: 50, detail: 2.2, aj: .3 });
  R.fill(P(ridgePts(HR.w, 1330, 130, 4, 1600)), '#7a6c8c', { dir: -6, group: 'far', maxR: 30, detail: 1.6 });
  // the house: big mud-brick block with arched door (right) and stepped roofs
  R.fill(P(box(500, 560, 1400, 1900)), lin(500, 0, 1400, 0, [[0, '#c89066'], [1, '#e8b88a']]), { dir: 90, fallback: 90, group: 'wall', maxR: 36, detail: 1.5 });
  R.fill(P(box(560, 470, 940, 560)), '#a8704c', { dir: 0, group: 'roof1', maxR: 14 });
  R.fill(P(box(1000, 380, 1400, 560)), '#b87c58', { dir: 90, group: 'house2', maxR: 16 });
  R.fill(P([[1000, 1900], [1000, 1180], [1100, 1060], [1200, 1060], [1300, 1180], [1300, 1900]]), '#3a2630', { dir: 90, group: 'door', maxR: 20, detail: 1.2 });
  R.fill(P([[1020, 1900], [1020, 1190], [1110, 1085], [1190, 1085], [1280, 1190], [1280, 1900]]), '#6a4440', { dir: 90, group: 'doorin', maxR: 14 });
  for (const [x, y] of [[600, 780], [760, 780], [680, 1120]]) R.fill(P(box(x, y, x + 70, y + 110)), '#3a2830', { dir: 90, group: 'w' + x + y, maxR: 6 });
  R.fill(P(box(520, 1500, 960, 1530)), '#8a5a44', { dir: 0, group: 'bench', maxR: 8 });
  // left: the well, open ground, a lone dry tree
  R.fill(P(box(0, 1700, HR.w, HR.h)), lin(0, 1700, 0, HR.h, [[0, '#b48a68'], [1, '#6a5048']]), { dir: 2, group: 'ground', maxR: 44, detail: 2 });
  R.fill(P([[160, 1700], [150, 1560], [300, 1560], [290, 1700]]), lin(0, 1560, 0, 1700, [[0, '#d9b290'], [1, '#9a7a62']]), { dir: 90, group: 'well', maxR: 12 });
  R.fill(P(box(140, 1530, 310, 1566)), '#7a5a48', { dir: 0, group: 'wellrim', maxR: 7 });
  R.fill(P(box(150, 1380, 168, 1540)), '#4a3430', { dir: 90, group: 'wp1', maxR: 4 }); R.fill(P(box(282, 1380, 300, 1540)), '#4a3430', { dir: 90, group: 'wp2', maxR: 4 }); R.fill(P(box(150, 1370, 300, 1392)), '#4a3430', { dir: 0, group: 'wp3', maxR: 4 });
  R.fill(E(215, 1640, 66, 20), 'rgba(40,24,40,.5)', { dir: 0, group: 'ground', maxR: 8 });
  R.line(c => { c.moveTo(700, 1900); c.bezierCurveTo(800, 1780, 520, 1740, 560, 1700); }, '#bf9a76', 70, { dir: 'edge', group: 'ground', maxR: 20 });
  // long shadows
  R.fill(P([[940, 1900], [1400, 1900], [1400, 2050], [800, 2050]]), 'rgba(50,34,60,.5)', { dir: 0, group: 'ground', maxR: 20 });
  // empty cradle (a small woven basket on rockers) at the door
  R.fill(P([[880, 1900], [1010, 1900], [990, 1820], [900, 1820]]), '#8a6040', { dir: 0, group: 'cradle', maxR: 6 });
  R.fill(P([[870, 1910], [1020, 1910], [1000, 1930], [890, 1930]]), '#5a3a2a', { dir: 0, group: 'cradle2', maxR: 5 });
  R.fill(P([[890, 1830], [1000, 1830], [996, 1850], [894, 1850]]), '#2a1a1a', { dir: 0, group: 'cradle3', maxR: 4 });
  return done(R, { R: [46, 23, 11, 5.5, 3], T: 14, seed: 12 });
}

// ---------- ROAD: a long climb from the foreground to a pale horizon. 1500 x 3400, horizon ~1500
export const RD = { w: 1500, h: 3400, hz: 1480 };
const roadX = y => 760 + Math.sin((y - 1500) / 330) * 190 * ((y - 1480) / 1900) + (y < 1480 ? 0 : 0);
export function buildRoad(o = {}) {
  const R = new Ref(RD.w, RD.h, .62);
  R.fill(P(box(0, 0, RD.w, RD.hz + 40)), lin(0, 0, 0, RD.hz, [[0, '#6a7aa8'], [.35, '#c898a8'], [.7, '#f4b890'], [1, '#fbe0b0']]), { dir: -6, fallback: -6, group: 'sky', maxR: 50, detail: 2.4, aj: .3 });
  for (const [x, y, w, h, c] of [[300, 300, 360, 40, '#8a86b0'], [1100, 620, 400, 44, '#b896ac'], [600, 980, 300, 30, '#f0a888']]) R.fill(E(x, y, w, h, -.04), c, { dir: -4, group: 'sky', maxR: 26, detail: 1.6 });
  R.fill(P(ridgePts(RD.w, 1420, 240, 2, 1640)), lin(0, 1160, 0, 1640, [[0, '#a89ab8'], [1, '#c8aab4']]), { dir: -6, group: 'm1', maxR: 30, detail: 1.5 });
  R.fill(P(ridgePts(RD.w, 1560, 180, 6, 1800, 14)), lin(0, 1380, 0, 1800, [[0, '#8a7c9a'], [1, '#b49aa0']]), { dir: -4, group: 'm2', maxR: 30, detail: 1.5 });
  R.fill(P(ridgePts(RD.w, 1720, 130, 11, 2100, 12)), lin(0, 1590, 0, 2100, [[0, '#6e6e7a'], [1, '#9a8a7a']]), { dir: -4, group: 'm3', maxR: 34 });
  R.fill(P(box(0, 1780, RD.w, RD.h)), lin(0, 1780, 0, RD.h, [[0, '#c0a070'], [.4, '#b58c5a'], [1, '#7a5a3c']]), { dir: 3, fallback: 3, group: 'ground', maxR: 50, detail: 2 });
  // winding road: widening toward us
  const pts = []; for (let y = 1790; y <= RD.h; y += 80) pts.push([roadX(y), y, 12 + ((y - 1790) / 1600) * 190]);
  R.fill(cc => { pts.forEach(([x, y, w], i) => i ? cc.lineTo(x - w, y) : cc.moveTo(x - w, y)); for (let i = pts.length - 1; i >= 0; i--) cc.lineTo(pts[i][0] + pts[i][2], pts[i][1]); cc.closePath(); }, lin(0, 1790, 0, RD.h, [[0, '#f0d6a8'], [1, '#d2a874']]), { dir: 'edge', fallback: 85, group: 'road', maxR: 22, detail: 1.1 });
  // scrub, rocks
  for (let i = 0; i < 40; i++) { const y = 1900 + hash(i * 2.1) * 1400, x = hash(i * 4.9 + 1) * RD.w; if (Math.abs(x - roadX(y)) < 40 + (y - 1790) * .13) continue; const s = 14 + (y - 1790) / 1600 * 50; R.fill(E(x, y, s * 1.6, s, 0), hash(i) > .5 ? '#7a8052' : '#8a6a46', { dir: 0, group: 'sc' + i, maxR: 8 }); }
  return done(R, { R: [46, 23, 11, 5.5, 3], T: 14, seed: 21, rev: (x, y) => Math.hypot(x - 750, 1.6 * (y - RD.h)) / 880 });
}
export { roadX };

// ---------- CARAVAN: sunrise behind Harã's gate; long shadows. 2600 x 2100
export const CV = { w: 2600, h: 2100, sun: [1750, 1180] };
export function buildCaravan() {
  const R = new Ref(CV.w, CV.h, .6);
  R.fill(P(box(0, 0, CV.w, 1300)), rad(CV.sun[0], CV.sun[1], 30, 1700, [[0, '#fff2b8'], [.12, '#ffd270'], [.35, '#f59a58'], [.65, '#c0587a'], [1, '#4a3a7a']]), { dir: -4, fallback: -4, group: 'sky', maxR: 56, detail: 2.2, aj: .3 });
  R.fill(E(CV.sun[0], CV.sun[1] - 10, 150, 150), '#fff8d8', { dir: 'edge', group: 'sun', maxR: 14, detail: .8 });
  for (let i = 0; i < 16; i++) { const a = -Math.PI + i * (Math.PI / 15); R.fill(P([[CV.sun[0] + Math.cos(a) * 190, CV.sun[1] + Math.sin(a) * 190], [CV.sun[0] + Math.cos(a - .05) * 900, CV.sun[1] + Math.sin(a - .05) * 900], [CV.sun[0] + Math.cos(a + .05) * 900, CV.sun[1] + Math.sin(a + .05) * 900]]), 'rgba(255,214,140,.22)', { dir: a * 180 / Math.PI, group: 'sky', maxR: 22 }); }
  R.fill(P(ridgePts(CV.w, 1250, 160, 3, 1500, 18)), '#7a4a74', { dir: -5, group: 'm1', maxR: 30, detail: 1.5 });
  // Harã's wall and gate, dark against the sun, at the left
  R.fill(P(box(0, 960, 880, 1480)), lin(0, 960, 0, 1480, [[0, '#4a2c4c'], [1, '#2a1a34']]), { dir: 90, group: 'wall', maxR: 26 });
  R.fill(P([[300, 1480], [300, 1180], [380, 1100], [460, 1100], [540, 1180], [540, 1480]]), '#e8a060', { dir: 90, group: 'gate', maxR: 14 });
  for (const [x, y] of [[80, 900], [660, 880], [760, 920]]) R.fill(P(box(x, y, x + 140, 1000)), '#3a2440', { dir: 90, group: 'tw' + x, maxR: 12 });
  R.fill(P(box(0, 1470, CV.w, CV.h)), lin(0, 1470, 0, CV.h, [[0, '#d89458'], [.2, '#9a6a54'], [1, '#4a3040']]), { dir: 2, fallback: 2, group: 'gr', maxR: 52, detail: 2 });
  // sun's path on the ground
  R.fill(P([[1650, 1480], [1850, 1480], [2400, CV.h], [900, CV.h]]), 'rgba(255,210,130,.32)', { dir: 80, group: 'gr', maxR: 26 });
  return done(R, { R: [52, 26, 13, 6.5, 3.5], T: 14, seed: 33 });
}

// ---------- SIQUÉM: the oak of Moreh. dry=false: summer green; dry=true: famine (bleached, bare). 1400 x 2400
export const SQ = { w: 1400, h: 2400 };
export function buildSiquem(dry = false) {
  const R = new Ref(SQ.w, SQ.h, .6);
  const sky = dry ? [[0, '#d8d0c0'], [.6, '#efe6cf'], [1, '#fbf2d8']] : [[0, '#5a8ac0'], [.45, '#a8c8d0'], [.8, '#f2dca0'], [1, '#fbe6a8']];
  R.fill(P(box(0, 0, SQ.w, 1400)), lin(0, 0, 0, 1300, sky), { dir: -4, fallback: -4, group: 'sky', maxR: 56, detail: 2.4, aj: .3 });
  if (!dry) for (const [x, y, w, h] of [[300, 360, 300, 50], [1000, 520, 380, 44], [700, 220, 220, 30]]) R.fill(E(x, y, w, h, -.04), '#f6f0e0', { dir: -4, group: 'sky', maxR: 24, detail: 1.5 });
  const hill = dry ? ['#b8a888', '#a8946e', '#8a7656'] : ['#7a9ab0', '#5a8a6a', '#3e7a4c'];
  R.fill(P(ridgePts(SQ.w, 1320, 150, 3, 1500, 14)), hill[0], { dir: -6, group: 'h1', maxR: 32, detail: 1.5 });
  R.fill(P(ridgePts(SQ.w, 1480, 140, 8, 1700, 12)), hill[1], { dir: -4, group: 'h2', maxR: 34, detail: 1.5 });
  R.fill(P(box(0, 1560, SQ.w, SQ.h)), dry ? lin(0, 1560, 0, SQ.h, [[0, '#d4b884'], [1, '#a88858']]) : lin(0, 1560, 0, SQ.h, [[0, '#8aae5a'], [.5, '#6c9a48'], [1, '#4a6e34']]), { dir: 3, fallback: 3, group: 'gr', maxR: 52, detail: 2 });
  R.fill(P([[300, 2400], [560, 2000], [760, 1700], [840, 1700], [1100, 2000], [1400, 2400]]), dry ? '#e6d0a0' : '#d8c08a', { dir: 'edge', fallback: 70, group: 'path', maxR: 26 });
  // the oak: broad trunk, big forked limbs, canopy of dabs
  const TX = 780;
  R.fill(P([[TX - 90, 1820], [TX - 50, 1300], [TX - 24, 1000], [TX + 28, 1000], [TX + 60, 1300], [TX + 100, 1820]]), lin(TX - 100, 0, TX + 100, 0, [[0, '#4a3226'], [.5, '#7a5a40'], [1, '#3a261e']]), { dir: 90, group: 'trunk', maxR: 14, detail: 1.1 });
  const limbs = [[[TX, 1100], [TX - 280, 880], [TX - 480, 780]], [[TX, 1100], [TX + 300, 860], [TX + 520, 760]], [[TX, 1000], [TX - 80, 700], [TX - 120, 500]], [[TX, 1000], [TX + 120, 720], [TX + 200, 540]], [[TX - 280, 880], [TX - 380, 640], [TX - 440, 560]], [[TX + 300, 860], [TX + 400, 640], [TX + 470, 540]]];
  limbs.forEach(([a, b, c], i) => R.line(cc => { cc.moveTo(a[0], a[1]); cc.quadraticCurveTo(b[0], b[1], c[0], c[1]); }, '#4a3226', dry ? 22 - i * 1.5 : 30 - i * 3, { dir: 'edge', group: 'trunk', maxR: 8 }));
  if (!dry) {
    const lc = ['#2e6a3a', '#3e8446', '#58a050', '#2a5a38', '#74b060'];
    for (let i = 0; i < 60; i++) { const a = hash(i * 1.3) * 6.28, r = Math.sqrt(hash(i * 2.9)) * 470, x = TX + Math.cos(a) * r * 1.1, y = 720 + Math.sin(a) * r * .62 - 40; R.fill(E(x, y, 90 + hash(i) * 70, 70 + hash(i * 3) * 40, hash(i) * 2), lc[i % 5], { dir: 'edge', fallback: -10, group: 'leaf', maxR: 22, detail: .9 }); }
  } else for (const [x, y] of [[TX - 420, 600], [TX + 450, 580], [TX - 120, 520]]) R.fill(E(x, y, 22, 14), '#8a7040', { group: 'dl' + x, maxR: 4 });
  // shade under the tree
  R.fill(E(TX, 1850, 460, 90), dry ? 'rgba(120,90,60,.35)' : 'rgba(30,60,40,.4)', { dir: 0, group: 'gr', maxR: 20 });
  if (dry) { for (let i = 0; i < 6; i++) R.line(c => { c.moveTo(100 + i * 230, 2100 + (i % 2) * 120); c.lineTo(180 + i * 230, 2130 + (i % 2) * 120); c.lineTo(160 + i * 230, 2180 + (i % 2) * 120); }, '#8a6a44', 6, { dir: 'edge', group: 'crack' + i, maxR: 3 });
    R.fill(E(240, 1700, 20, 16), '#7a6a50', { group: 'bush', maxR: 5 }); }
  else { for (let i = 0; i < 30; i++) R.fill(E(hash(i * 7.1) * SQ.w, 1900 + hash(i * 3.3) * 480, 8, 14, 0), ['#f6d44a', '#f6f0e0', '#e86a8a'][i % 3], { group: 'fl' + i, maxR: 3 }); }
  return done(R, { R: [52, 26, 13, 6.5, 3.5], T: 14, seed: dry ? 52 : 51, app: dry ? (x, y) => (x / SQ.w) * .9 + (y / SQ.h) * .2 : undefined });
}

// ---------- STONES: ground for the altar insert (static low part) + the haze with Babel (a/b). 1300 x 2200
export const ST = { w: 1300, h: 2200, y0: 1060 };
export function buildStoneLow() {
  const R = new Ref(ST.w, ST.h - ST.y0, .6);
  const H = ST.h - ST.y0;
  R.fill(P(box(0, 0, ST.w, H)), lin(0, 0, 0, H, [[0, '#d4a066'], [.35, '#a8744a'], [1, '#4e3226']]), { dir: 2, fallback: 2, group: 'gr', maxR: 52, detail: 2 });
  for (let i = 0; i < 22; i++) { const x = hash(i * 3.1) * ST.w, y = 40 + hash(i * 5.3) * (H - 80), r = 20 + hash(i) * 50; R.fill(E(x, y, r * 1.5, r, hash(i) - .5), ['#8a7468', '#a08a7a', '#6e5e58'][i % 3], { dir: 'edge', fallback: 0, group: 'rock' + i, maxR: 12 }); }
  R.fill(E(650, 620, 330, 78), 'rgba(40,24,20,.5)', { dir: 0, group: 'gr', maxR: 18 });
  return done(R, { R: [52, 26, 13, 6.5, 3.5], T: 14, seed: 61 });
}
export function buildStoneUp(tower) {
  const R = new Ref(ST.w, ST.y0 + 60, .6);
  R.fill(P(box(0, 0, ST.w, ST.y0 + 60)), lin(0, 0, 0, ST.y0, [[0, '#5a6a9a'], [.4, '#c898a0'], [.8, '#f4c488'], [1, '#f8d8a0']]), { dir: -5, fallback: -5, group: 'sky', maxR: 50, detail: 2.2, aj: .3 });
  R.fill(P(ridgePts(ST.w, 880, 90, 5, ST.y0 + 60)), '#9a7a84', { dir: -5, group: 'hill', maxR: 28 });
  if (tower) { // a stepped ziggurat, grey with the haze
    [[650, 760, 520, 130], [650, 650, 400, 120], [650, 540, 290, 110], [650, 440, 190, 100], [650, 350, 110, 90]].forEach(([cx, y, w, h], i) => R.fill(P(box(cx - w / 2, y, cx + w / 2, y + h)), i % 2 ? '#7e6a78' : '#8c7684', { dir: 0, group: 'tw' + i, maxR: 12 }));
    R.fill(P(box(630, 760, 670, 890)), '#5e4a58', { dir: 90, group: 'stair', maxR: 6 });
  }
  return done(R, { R: [52, 26, 13, 7], T: 14, seed: tower ? 62 : 63, app: (x, y) => (x / ST.w) * .5 + (1 - y / ST.y0) * .25 });
}

// ---------- BETEL: sunset, hills, the altar of stacked stones. 1300 x 2500
export const BT = { w: 1300, h: 2500, hz: 1560, altar: [650, 2080] };
export function buildBetel() {
  const R = new Ref(BT.w, BT.h, .6);
  R.fill(P(box(0, 0, BT.w, BT.hz + 50)), lin(0, 0, 0, BT.hz, [[0, '#2e2a72'], [.3, '#8a3e86'], [.58, '#e0607a'], [.8, '#fba05a'], [1, '#ffe08a']]), { dir: -6, fallback: -6, group: 'sky', maxR: 56, detail: 2.4, aj: .3 });
  for (const [x, y, w, h, c] of [[300, 520, 380, 44, '#b84a86'], [980, 760, 440, 50, '#e66a82'], [500, 1060, 520, 40, '#ffa86a'], [1020, 1260, 360, 30, '#ffd278']]) R.fill(E(x, y, w, h, -.06), c, { dir: -5, group: 'sky', maxR: 26, detail: 1.5 });
  R.fill(E(660, 1470, 200, 200), '#fff0b0', { dir: 'edge', group: 'sun', maxR: 14, detail: .8 });
  R.fill(P(ridgePts(BT.w, 1560, 150, 4, 1760)), '#6a3a6e', { dir: -6, group: 'h1', maxR: 30, detail: 1.5 });
  R.fill(P(ridgePts(BT.w, 1680, 120, 9, 1940, 12)), '#42264e', { dir: -4, group: 'h2', maxR: 30 });
  R.fill(P(box(0, 1860, BT.w, BT.h)), lin(0, 1860, 0, BT.h, [[0, '#8a4a52'], [.4, '#5a3040'], [1, '#2a1a2a']]), { dir: 3, fallback: 3, group: 'gr', maxR: 52, detail: 2 });
  R.fill(P([[650, 1900], [760, 1900], [1000, BT.h], [300, BT.h]]), 'rgba(255,170,110,.3)', { dir: 85, group: 'gr', maxR: 26 });
  // altar: rough dry-stone heap
  const [ax, ay] = BT.altar, st = [[-130, 0, 110, 46, '#7a6870'], [0, 8, 120, 50, '#8a7680'], [130, 0, 100, 44, '#72606a'], [-60, -52, 100, 44, '#8e7a82'], [70, -50, 104, 46, '#7a6670'], [0, -98, 96, 42, '#9a868e']];
  R.fill(E(ax, ay + 40, 300, 34), 'rgba(30,14,30,.55)', { dir: 0, group: 'gr', maxR: 14 });
  st.forEach(([dx, dy, w, h, c], i) => { R.fill(E(ax + dx, ay + dy, w, h, (i - 2) * .04), c, { dir: 'edge', fallback: 0, group: 'stn' + i, maxR: 12, detail: .8 }); R.fill(E(ax + dx - 20, ay + dy - 14, w * .5, h * .34, -.1), 'rgba(255,200,150,.4)', { dir: 0, group: 'stn' + i, maxR: 6 }); });
  return done(R, { R: [52, 26, 13, 6.5, 3.5], T: 14, seed: 71 });
}

// ---------- CROSSROADS at dusk (famine). 1300 x 2300
export const CR = { w: 1300, h: 2300, fork: [650, 1560] };
export function buildCross() {
  const R = new Ref(CR.w, CR.h, .6);
  R.fill(P(box(0, 0, CR.w, 1300)), lin(0, 0, 0, 1300, [[0, '#3a3a6a'], [.4, '#8a6a86'], [.75, '#d89a7a'], [1, '#ecc08a']]), { dir: -5, fallback: -5, group: 'sky', maxR: 50, detail: 2.4, aj: .3 });
  R.fill(E(1000, 520, 260, 34, -.05), '#a8809a', { dir: -5, group: 'sky', maxR: 24 });
  R.fill(P(ridgePts(CR.w, 1280, 130, 2, 1500)), '#7a6a7e', { dir: -5, group: 'h1', maxR: 30, detail: 1.5 });
  R.fill(P(ridgePts(CR.w, 1400, 150, 7, 1700, 12)), '#5a4a5e', { dir: -4, group: 'h2', maxR: 30 });
  R.fill(P(box(0, 1460, CR.w, CR.h)), lin(0, 1460, 0, CR.h, [[0, '#a8825a'], [.5, '#8a6448'], [1, '#4a3430']]), { dir: 3, fallback: 3, group: 'gr', maxR: 52, detail: 2 });
  // one road coming from below, forking left and right toward the hills
  const road = (pts, w0, w1) => R.fill(cc => { pts.forEach(([x, y], i) => { const w = lerp(w0, w1, i / (pts.length - 1)); i ? cc.lineTo(x - w, y) : cc.moveTo(x - w, y); }); for (let i = pts.length - 1; i >= 0; i--) { const w = lerp(w0, w1, i / (pts.length - 1)); cc.lineTo(pts[i][0] + w, pts[i][1]); } cc.closePath(); }, '#e0bc88', { dir: 'edge', fallback: 85, group: 'road', maxR: 22, detail: 1.1 });
  road([[650, CR.h], [650, 2000], [650, 1700], [650, 1560]], 230, 36);
  road([[650, 1580], [520, 1520], [330, 1480], [160, 1470]], 36, 8); road([[650, 1580], [790, 1520], [980, 1490], [1150, 1480]], 36, 8);
  // milestone and dead shrubs
  R.fill(P([[600, 1590], [700, 1590], [690, 1450], [610, 1450]]), '#8a7a7a', { dir: 90, group: 'mile', maxR: 8 }); R.fill(P([[610, 1450], [690, 1450], [650, 1410]]), '#a09090', { group: 'mile2', maxR: 6 });
  for (let i = 0; i < 12; i++) { const x = hash(i * 4.2) * CR.w, y = 1700 + hash(i * 6.1) * 520; if (Math.abs(x - 650) < 260) continue; R.line(c => { c.moveTo(x, y); c.lineTo(x - 16, y - 40); c.moveTo(x, y); c.lineTo(x + 10, y - 50); c.moveTo(x, y); c.lineTo(x + 30, y - 24); }, '#5a4030', 6, { dir: 'edge', group: 'sh' + i, maxR: 3 }); }
  return done(R, { R: [52, 26, 13, 6.5, 3.5], T: 14, seed: 81 });
}

// ---------- knife-laid titles. lines: array of strings; returns {strokes, ref, w, h}
export function buildTitle(lines, seed = 3) {
  const lh = 168, h = lines.length * lh + 80, w = 1080, R = new Ref(w, h, 1);
  const font = 'italic 600 128px "Cormorant Garamond"';
  lines.forEach((s, i) => R.fill(c => c.roundRect(110, 36 + i * lh, 860, lh - 20, 40), '#1c1024', { dir: 0, group: 'band' + i, maxR: 40, alpha: .42, detail: 3 }));
  lines.forEach((s, i) => {
    const fs = s.length > 15 ? 'italic 600 100px "Cormorant Garamond"' : s.length > 11 ? 'italic 600 118px "Cormorant Garamond"' : font;
    R.text(s, w / 2 + 3, 128 + i * lh + 9, fs, '#1c1024', { dir: 'edge', fallback: 14, maxR: 5, group: 'sh' + i }); R.text(s, w / 2 + 7, 128 + i * lh + 5, fs, '#1c1024', { dir: 'edge', fallback: 14, maxR: 5, group: 'shb' + i });
    R.text(s, w / 2, 128 + i * lh, fs, lin(0, 40 + i * lh, 0, 140 + i * lh, [[0, '#fffaf0'], [1, '#f7dfa8']]), { dir: 'edge', fallback: 14, maxR: 5, group: 't' + i });
  });
  const st = paintRef(R, { R: [7, 3.6, 2], T: 9, seed, app: (x, y) => (x / w) * .5 + (y / h) * 1.25 });
  return { strokes: st, ref: R, w, h };
}

// ---------- poster type (knife-laid)
export function buildPosterType() {
  const w = 1080, h = 1560, R = new Ref(w, h, 1);
  R.fill(c => c.roundRect(300, 1330, 480, 120, 40), '#1c1024', { dir: 0, group: 'b3', maxR: 40, alpha: .55, detail: 3 });
  R.fill(c => c.roundRect(60, 20, 960, 330, 50), '#1c1024', { dir: 0, group: 'b1', maxR: 40, alpha: .5, detail: 3 });
  R.fill(c => c.roundRect(60, 400, 960, 330, 50), '#1c1024', { dir: 0, group: 'b2', maxR: 40, alpha: .5, detail: 3 });
  const g = (y0, y1) => lin(0, y0, 0, y1, [[0, '#fffaf0'], [1, '#f7d98a']]);
  R.text('ABRÃO', 540 + 6, 290 + 8, 'italic 600 270px "Cormorant Garamond"', '#1c1024', { dir: 'edge', fallback: 14, maxR: 6, group: 'sh1' });
  R.text('ABRÃO', 540, 290, 'italic 600 270px "Cormorant Garamond"', g(90, 300), { dir: 'edge', fallback: 14, maxR: 6, group: 't1' });
  R.text('SEM SABER', 540 + 5, 545 + 6, 'italic 600 130px "Cormorant Garamond"', '#1c1024', { dir: 'edge', fallback: 14, maxR: 5, group: 'sh2' });
  R.text('SEM SABER', 540, 545, 'italic 600 130px "Cormorant Garamond"', g(450, 560), { dir: 'edge', fallback: 14, maxR: 5, group: 't2' });
  R.text('PARA ONDE IR.', 540 + 5, 695 + 6, 'italic 600 130px "Cormorant Garamond"', '#1c1024', { dir: 'edge', fallback: 14, maxR: 5, group: 'sh3' });
  R.text('PARA ONDE IR.', 540, 695, 'italic 600 130px "Cormorant Garamond"', g(600, 710), { dir: 'edge', fallback: 14, maxR: 5, group: 't3' });
  R.text('GÊNESIS 12', 540, 1415, '600 64px "Cormorant SC"', '#fff2cc', { dir: 'edge', fallback: 0, maxR: 4, group: 't4' });
  const st = paintRef(R, { R: [9, 4.5, 2.4], T: 9, seed: 5 });
  return { strokes: st, ref: R, w, h };
}
