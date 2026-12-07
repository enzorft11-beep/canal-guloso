// scenes 0-4
import { begin, end, m, c, IMG, inImg } from './stage.js';
import { WC, ease, lerp, T2, LT, blob, yAt, terrain, brightRegion, skySlab, stars, glint, person, drawPerson, buildHead, animal, drawAnimal, stone } from './art.js';
import { clamp, mulberry } from '/core/lib.js';
import { T0 } from './story.js';
const { shape, cutAlong, hatch, flecks, rays, drawStrokes, spline, Region, light, dirAngle, mkStroke, plate: plateFill, ellipse } = WC;
const store = {}, once = (k, f) => store[k] || (store[k] = f());
const PI = Math.PI;

// small immediate-mode mud-brick house: black block, white knife outline, door, lit side hatch
export function house(g, x, y, w, h, o = {}) {
  g.save(); g.translate(x, y); g.fillStyle = '#fff'; g.fillRect(-w / 2 - 3, -h - 3, w + 6, h + 3); g.fillStyle = '#000'; g.fillRect(-w / 2, -h, w, h);
  g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = Math.max(1.3, w * .022);
  const r = mulberry(o.seed ?? 1);
  for (let k = 0; k < (o.hatch ?? 6); k++) { const yy = -h + 6 + r() * (h - 14); g.beginPath(); g.moveTo(w / 2 - 6 - r() * w * .3, yy); g.lineTo(w / 2 - 4, yy + r() * 3); g.stroke(); }
  g.beginPath(); g.moveTo(-w / 2 + 3, -h + 4); g.lineTo(w / 2 - 3, -h + 3); g.stroke();                 // roof edge
  if (o.door !== false) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w * .14, 0); g.lineTo(-w * .14, -h * .45); g.quadraticCurveTo(0, -h * .62, w * .14, -h * .45); g.lineTo(w * .14, 0); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.moveTo(-w * .09, 0); g.lineTo(-w * .09, -h * .42); g.quadraticCurveTo(0, -h * .54, w * .09, -h * .42); g.lineTo(w * .09, 0); g.fill(); }
  g.restore();
}
function lampFlame(g, x, y, t, k = 1) {
  const tt = T2(t), f = 1 + Math.sin(tt * 17) * .08;
  g.save(); g.translate(x, y); g.scale(k, k * f); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(11, -10, 0, 4); g.quadraticCurveTo(-11, -10, 0, -30); g.fill(); g.restore();
  g.save(); g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let a = 0; a < 14; a++) { const an = a / 14 * 6.28 + tt * .2, r0 = 22 * k, r1 = (46 + (a % 3) * 18) * k * f; g.lineWidth = 3.4 * k; g.beginPath(); g.moveTo(x + Math.cos(an) * r0, y - 12 * k + Math.sin(an) * r0); g.lineTo(x + Math.cos(an) * r1, y - 12 * k + Math.sin(an) * r1); g.stroke(); } g.restore();
}

// ---------------------------------------------------------------- 0 / 14 · the night call (14 is 0 re-inked, so the film loops)
const OFF0 = .9;
function night() {
  return once('night', () => {
    const B = {};
    B.ray1 = rays(500, -170, { n: 26, r0: 60, r1: [1200, 1700], w: 30, jit: .85, bend: .025, a0: .5, a1: PI - .5, seed: 4, kind: 'u', reveal: { t0: -.7, t1: 1.7, jit: .6 } });
    B.ray2 = rays(500, -170, { n: 70, r0: 60, r1: [700, 1400], w: 8, jit: .9, bend: .02, a0: .42, a1: PI - .42, seed: 9, kind: 'v', reveal: { t0: -.4, t1: 2.2, jit: .7 } });
    B.stars = [...stars(150, [0, 0, 1000, 880], 3, { t0: -.3, span: 2.4, r1: 5.5 }), ...stars(24, [0, 0, 1000, 500], 8, { t0: 1, span: 1.5, r0: 3, r1: 8 })];
    B.gl = [...glint(150, 190, 22, .2, 1), ...glint(840, 130, 18, 1.1, 2), ...glint(760, 420, 14, 1.6, 3)];
    B.far = terrain([[-300, 930], [0, 905], [220, 920], [420, 900], [650, 915], [880, 898], [1300, 925]], 1100, { base: .5, sp: 8, depth: 70, halo: 4, seed: 5, angle: -.03 });
    B.hill = terrain([[-300, 1010], [0, 1000], [300, 1010], [520, 1022], [760, 1005], [1000, 1012], [1300, 1020]], 1500, { base: .5, sp: 9, depth: 90, halo: 6, seed: 6 });
    B.fig = person('abrao');
    return B;
  });
}
function drawNight(tau, cam) {
  const B = night();
  begin(cam);
  drawStrokes(m, B.ray1, { t: tau, color: '#fff' }); drawStrokes(m, B.ray2, { t: tau, color: '#fff' });
  drawStrokes(m, B.stars, { t: tau, color: '#fff' }); drawStrokes(m, B.gl, { t: tau, color: '#fff' });
  B.far.draw(m, 1e9);
  const r = mulberry(12); for (let k = 0; k < 9; k++) house(m, 90 + k * 100 + r() * 40, 925 - r() * 12, 40 + r() * 26, 28 + r() * 22, { seed: k, door: false, hatch: 3 });
  B.hill.draw(m, 1e9);
  drawPerson(m, B.fig, 1e9, { x: 500, y: 1062, s: 1.12, back: true, breathe: true, staff: true, staffX: 52, sway: Math.sin(T2(tau) * 2) * .004 });
  plateFill(c, [[[-400, -600], [1400, -600], [1400, 1040], [-400, 1040]]], 1);
  end();
}
export function s0({ lt }) { const u = ease(lt / 5.45); drawNight(lt + OFF0, { x: 500, y: lerp(580, 770, u), z: lerp(1, 1.22, u) }); }
export function s14({ lt }) { const u = ease(lt / 3.4), v = clamp(lt / 3.71); drawNight(lerp(2.6, OFF0, u), { x: 500, y: lerp(770, 580, ease(v)), z: lerp(1.22, 1, ease(v)) }); }

// ---------------------------------------------------------------- 1 · Harã: two figures on the roof, seen from behind (two-shot, slow track)
export function s1({ lt, t }) {
  const B = once('s1', () => {
    const B = {};
    B.stars = [...stars(200, [-200, -100, 1200, 800], 21, { t0: 0, span: 1.8, r1: 5 })];
    B.gl = [...glint(260, 150, 20, .6, 4), ...glint(900, 260, 16, 1.3, 5)];
    // crescent moon
    B.moon = shape([spline([[690, 90], [740, 120], [760, 175], [735, 235], [680, 262], [722, 205], [722, 150]], 3, true)], { white: true, sp: 5, lo: 2, halo: 0, fill: true });
    const sky = (y, seed, amp) => { const pts = []; let x = -300; const r = mulberry(seed); while (x < 1300) { const w = 40 + r() * 90, hh = y - r() * amp; pts.push([x, hh], [x + w, hh]); x += w; } return pts; };
    const mk = (y, seed, amp, base, sp) => { const P = sky(y, seed, amp); const poly = [...P, [1300, 1200], [-300, 1200]]; return shape([poly], { light: LT, tone: () => (x, yy) => clamp(base * Math.exp(-(yy - (y - amp)) / 120)), sp, wmax: sp * .85, lo: .12, halo: 4, seg: [50, 160], dir: dirAngle(.02), seed, res: 3 }); };
    B.c1 = mk(840, 31, 70, .55, 8); B.c2 = mk(920, 32, 60, .7, 9);
    B.wall = shape([[[-300, 1010], [1300, 1010], [1300, 1400], [-300, 1400]]], { sp: 14, tone: () => (x, y) => clamp(.5 * Math.exp(-(y - 1010) / 60)), lo: .15, hi: .9, halo: 6, seg: [60, 160], dir: dirAngle(0), seed: 3, res: 4 });
    B.a = person('abrao'); B.s = person('sarai');
    return B;
  });
  const x = lerp(590, 450, lt / 5.45);
  begin({ x, y: 790, z: 1.38 });
  drawStrokes(m, B.stars, { t: lt, color: '#fff' }); drawStrokes(m, B.gl, { t: lt, color: '#fff' }); B.moon.draw(m, 1e9);
  B.c1.draw(m, 1e9); B.c2.draw(m, 1e9);
  const r = mulberry(5); m.fillStyle = '#fff'; for (let k = 0; k < 34; k++) { const wx = -150 + r() * 1300, wy = 880 + r() * 120; if (Math.sin(T2(t) * 3 + k) > -.9) m.fillRect(wx, wy, 5, 7); }
  B.wall.draw(m, 1e9);
  // stone courses
  m.strokeStyle = '#fff'; m.lineWidth = 3; m.lineCap = 'round'; const rr = mulberry(8);
  for (let row = 0; row < 4; row++) for (let xx = -300 + (row % 2) * 60; xx < 1300; xx += 120 + rr() * 20) { const yy = 1050 + row * 50; m.beginPath(); m.moveTo(xx, yy + rr() * 3); m.lineTo(xx + 80 + rr() * 30, yy + rr() * 3); m.stroke(); }
  drawPerson(m, B.a, 1e9, { x: 390, y: 1018, s: 1.5, pose: 'sit', back: true, breathe: true, sway: .004 });
  drawPerson(m, B.s, 1e9, { x: 640, y: 1022, s: 1.4, pose: 'sit', back: true, breathe: true, ph: .5 });
  lampFlame(m, 520, 1008, t, 1);
  m.fillStyle = '#000'; m.fillRect(504, 1008, 32, 12);
  plateFill(c, [[[-400, -400], [1500, -400], [1500, 1000], [-400, 1000]]], 1);
  end();
}

// ---------------------------------------------------------------- 2 · leave the father's house: the knife draws the road, then pulls back to the world
export function s2({ lt, t }) {
  const B = once('s2', () => {
    const B = {}, o = [230, 850], key = (x, y) => clamp(Math.hypot(x - o[0], y - o[1]) / 1500), rv = { t0: .9, t1: 4.8, key, speed: 1000 };
    B.road = spline([[40, 1130], [200, 1010], [420, 950], [570, 880], [520, 800], [640, 740], [760, 700], [850, 665]], 4);
    B.roadStr = cutAlong(B.road, { w: u => 50 * (1 - u * .85) + 5, kind: 'u', seg: [140, 360], gap: [0, 3], seed: 4, reveal: { t0: 0, t1: 2.3, speed: 650 } });
    B.sky = skySlab(m, -500, -500, 1500, 640, { top: .35, bot: .97, sp: 13, seed: 4, reveal: { t0: .8, t1: 4.2, key } });
    B.far = terrain([[-500, 575], [-100, 520], [180, 480], [340, 540], [560, 500], [780, 545], [1000, 505], [1500, 560]], 760, { base: .55, sp: 7, depth: 60, halo: 4, seed: 7, reveal: rv });
    B.mid = terrain([[-500, 660], [0, 615], [400, 650], [700, 605], [1000, 635], [1500, 660]], 820, { base: .75, sp: 9, depth: 80, halo: 5, seed: 8, reveal: rv });
    B.near = terrain([[-500, 880], [0, 800], [300, 830], [600, 880], [1000, 940], [1500, 980]], 1500, { base: .95, sp: 10, depth: 120, halo: 6, seed: 9, reveal: rv });
    B.cyp = shape([spline([[0, 0], [-16, -50], [-20, -130], [-10, -210], [0, -250], [10, -210], [20, -130], [16, -50]], 3, true)], { light: LT, R: 16, k: 1.1, amb: .05, sp: 6, wmax: 5, lo: .2, dir: dirAngle(1.5), halo: 3, seed: 3, res: 1.5 });
    B.fig = person('abrao'); B.sun = ellipse(0, 0, 50, 50, 40);
    B.sunS = [...rays(790, 556, { n: 24, r0: 62, r1: [110, 190], w: 7, kind: 'v', seed: 3, a0: PI, a1: PI * 2, reveal: { t0: 3.2, t1: 5, jit: .4 } })];
    return B;
  });
  const u = ease(clamp((lt - .5) / 5.6)), z = lerp(3.3, 1, u), cx = lerp(240, 500, u), cy = lerp(880, 600, u);
  begin({ x: cx, y: cy, z });
  drawStrokes(m, B.roadStr.slice(0, 0), { t: 1e9 });
  const R = clamp((lt - .6) / 4.2) * 1900;   // carved bloom for the hand-drawn pieces
  B.sky.length && drawStrokes(m, B.sky, { t: lt, color: '#fff' });
  m.save(); m.fillStyle = '#fff'; m.beginPath(); m.arc(790, 556, 48, 0, 6.3); m.fill(); m.restore();
  drawStrokes(m, B.sunS, { t: lt, color: '#fff' });
  B.far.draw(m, lt); B.mid.draw(m, lt); B.near.draw(m, lt);
  drawStrokes(m, B.roadStr, { t: lt, color: '#fff' });
  m.save(); m.beginPath(); m.arc(230, 880, R, 0, 6.3); m.clip();
  const r = mulberry(4); [[70, 800, 90, 70], [170, 780, 70, 90], [260, 790, 100, 60], [350, 815, 80, 80], [-20, 830, 90, 100], [430, 850, 60, 55]].forEach(([x, y, w, h], k) => house(m, x, y + 30, w, h, { seed: k, hatch: 7 }));
  m.save(); m.translate(500, 905); m.scale(.55, .55); B.cyp.draw(m, 1e9); m.restore();
  m.save(); m.translate(40, 880); m.scale(.8, .8); B.cyp.draw(m, 1e9); m.restore();
  // Abrão walks the road with his back to the house
  const s = clamp((lt - 1.2) / 6.2), p = Math.min(B.road.length - 1, Math.floor(lerp(.18, .62, s) * (B.road.length - 1))), [px, py] = B.road[p];
  drawPerson(m, B.fig, t, { x: px, y: py + 8, s: lerp(.5, .22, lerp(.18, .62, s)), walk: true, back: true, staff: true, staffX: 55 });
  m.restore();
  plateFill(c, [[[-600, -600], [1600, -600], [1600, 640], [-600, 640]]], 1);
  end();
}

// ---------------------------------------------------------------- 3 · the promise: tilt up from Abrão to a sky that fills with stars (nation), a great light (name), lit roofs (blessing)
export function s3({ lt, t }) {
  const B = once('s3', () => {
    const B = {};
    B.nation = stars(260, [-100, -150, 1100, 900], 14, { t0: .2, span: 2.7, r0: 2.4, r1: 6.5, order: p => clamp((p[1] + 150) / 1050) * .5 + Math.random() * 0 });
    B.glint = []; const r = mulberry(5); for (let i = 0; i < 12; i++) B.glint.push(...glint(40 + r() * 920, 20 + r() * 700, 10 + r() * 14, .6 + i * .22, i + 1));
    B.name1 = rays(500, 320, { n: 34, r0: 70, r1: [300, 520], w: 26, kind: 'u', jit: .5, seed: 5, reveal: { t0: 3, t1: 3.9, jit: .3 } });
    B.name2 = rays(500, 320, { n: 90, r0: 70, r1: [190, 420], w: 7, kind: 'v', jit: .9, seed: 6, reveal: { t0: 3.2, t1: 4.4, jit: .5 } });
    B.hill = terrain([[-300, 1035], [0, 1000], [250, 1020], [520, 1045], [800, 1015], [1300, 1030]], 1500, { base: .5, sp: 9, depth: 90, halo: 6, seed: 7 });
    B.ridge = terrain([[-300, 955], [100, 930], [350, 950], [650, 925], [900, 945], [1300, 935]], 1100, { base: .5, sp: 8, depth: 60, halo: 4, seed: 8 });
    B.bless = []; for (let k = 0; k < 14; k++) { const x = 60 + k * 66 + r() * 30, y = 962 + r() * 18; B.bless.push([x, y, 26 + r() * 18, 22 + r() * 16, k]); }
    B.beams = rays(500, 330, { n: 18, r0: 300, r1: [640, 740], w: 12, kind: 'u', a0: 1.15, a1: PI - 1.15, jit: .4, seed: 9, reveal: { t0: 5.7, t1: 6.8, jit: .3 } });
    B.fig = person('abrao');
    return B;
  });
  const cy = lt < 3 ? lerp(900, 460, ease(lt / 3)) : (lt < 5.2 ? lerp(460, 480, (lt - 3) / 2.2) : lerp(480, 760, ease((lt - 5.2) / 2.8))), z = lerp(1.2, 1.0, ease(lt / 8)) ;
  begin({ x: 500, y: cy, z });
  drawStrokes(m, B.nation, { t: lt, color: '#fff' }); drawStrokes(m, B.glint, { t: lt, color: '#fff' });
  drawStrokes(m, B.name1, { t: lt, color: '#fff' }); drawStrokes(m, B.name2, { t: lt, color: '#fff' }); drawStrokes(m, B.beams, { t: lt, color: '#fff' });
  if (lt > 3.1) { const k = clamp((lt - 3.1) / .5); m.fillStyle = '#fff'; m.beginPath(); m.arc(500, 320, 64 * k * (1 + .03 * Math.sin(T2(t) * 6)), 0, 6.3); m.fill(); }
  B.ridge.draw(m, 1e9);
  B.bless.forEach(([x, y, w, h, k]) => { if (lt > 5.9 + k * .05) house(m, x, y + 14, w, h, { seed: k, door: false, hatch: 2 }); });
  B.hill.draw(m, 1e9);
  drawPerson(m, B.fig, 1e9, { x: 500, y: 1090, s: 1.45, back: true, breathe: true, arms: .25 + .3 * ease(clamp((lt - 2.7) / 1)), staff: false });
  plateFill(c, [[[-600, -600], [1600, -600], [1600, 1000], [-600, 1000]]], 1);
  end();
}

// ---------------------------------------------------------------- 4 · "75 anos": the face
export function s4({ lt, t }) {
  const B = once('s4', () => {
    const B = {}; B.head = buildHead('abrao', 250, 7);
    B.mant = shape([spline([[-520, 700], [-420, 520], [-250, 440], [250, 440], [420, 520], [520, 700], [520, 1000], [-520, 1000]], 8, true)], { light: LT, R: 60, k: .95, amb: .05, sp: 14, wmax: 11, lo: .2, hi: .95, dir: dirAngle(1.35), halo: 7, seg: [90, 260], gap: [2, 8], seed: 12, res: 3 });
    B.sky = []; return B;
  });
  const u = ease(lt / 4.14), z = lerp(1, 1.14, u), tilt = Math.sin(lt * 1.1) * .008;
  begin({ x: 500, y: 560, z });
  // dawn rays behind the head
  if (!B.rays) B.rays = rays(500, 520, { n: 40, r0: 330, r1: [560, 900], w: 22, kind: 'u', seed: 3, jit: .6, a0: PI * 1.0, a1: PI * 2.0, reveal: { t0: 0, t1: 1.4, jit: .5 } });
  drawStrokes(m, B.rays, { t: lt, color: '#fff' });
  m.save(); m.translate(500, 560); m.rotate(tilt); m.translate(-500, -560);
  m.save(); m.translate(500, 590); B.mant.draw(m, 1e9); m.restore();
  const blink = (lt > 2.4 && lt < 2.6) ? 1 : 0, look = lt < 2.9 ? 0 : clamp((lt - 2.9) / .4);
  B.head.draw(m, 1e9, 500, 520, { look: look, blink, brow: lt > 1.6 ? .6 : 0, mouth: false });
  m.restore();
  plateFill(c, [[[-500, -500], [1500, -500], [1500, 1500], [-500, 1500]]], 1);
  end();
}
