// scenes 10-13
import { begin, end, m, c } from './stage.js';
import { WC, ease, lerp, T2, LT, blob, yAt, terrain, brightRegion, skySlab, stars, person, drawPerson, animal, drawAnimal, stone } from './art.js';
import { clamp, mulberry } from '/core/lib.js';
const { shape, cutAlong, hatch, flecks, rays, drawStrokes, spline, light, dirAngle, plate: plateFill, ellipse } = WC;
const store = {}, once = (k, f) => store[k] || (store[k] = f()), PI = Math.PI;
const box = (x0, y0, x1, y1) => [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]];

// ---------------------------------------------------------------- 10 · Betel: sunset altar, Abrão calls on the name of the Lord
export function s10({ lt, t }) {
  const B = once('s10', () => {
    const B = {};
    B.sky = skySlab(m, -500, -300, 1500, 840, { top: .4, bot: .96, sp: 14, seed: 11 });
    B.rays = rays(500, 640, { n: 40, r0: 250, r1: [480, 900], w: 20, kind: 'u', seed: 4, jit: .7, a0: PI * .98, a1: PI * 2.02, reveal: { t0: .2, t1: 1.4, jit: .5 } });
    B.rays2 = rays(500, 640, { n: 90, r0: 240, r1: [320, 640], w: 6, kind: 'v', seed: 5, jit: .9, a0: PI * .98, a1: PI * 2.02, reveal: { t0: .5, t1: 2, jit: .5 } });
    B.far = terrain([[-400, 800], [0, 770], [300, 795], [700, 765], [1000, 790], [1400, 780]], 1100, { base: .5, sp: 8, depth: 60, halo: 5, seed: 3, res: 5 });
    B.hill = terrain([[-400, 975], [0, 950], [300, 960], [520, 985], [820, 960], [1400, 975]], 1500, { base: .55, sp: 10, depth: 80, halo: 6, seed: 4, res: 5 });
    B.alt = [stone(610, 962, 62, 30, 3, { sp: 7 }), stone(690, 966, 54, 28, 4, { sp: 7 }), stone(648, 930, 52, 26, 5, { sp: 7 }), stone(655, 902, 36, 20, 6, { sp: 6 })];
    return B;
  });
  const u = ease(lt / 5.89);
  begin({ x: 500, y: lerp(700, 610, u), z: lerp(1.16, 1, u) });
  drawStrokes(m, B.rays, { t: lt, color: '#fff' }); drawStrokes(m, B.rays2, { t: lt, color: '#fff' });
  m.fillStyle = '#fff'; m.beginPath(); m.arc(500, 650, 200, 0, 6.3); m.fill();
  // clouds left standing across the sun
  m.fillStyle = '#000'; [[-30, 620, 560, 7], [90, 668, 430, 9], [40, 560, 300, 5], [180, 720, 380, 8]].forEach(([dx, y, w, h], k) => { const ox = Math.sin(T2(t) * .4 + k) * 8; m.fillRect(500 - 230 + dx + ox, y, w, h); });
  B.far.draw(m, 1e9); B.hill.draw(m, 1e9); B.alt.forEach(s => s.draw(m, 1e9));
  drawPerson(m, person('abrao'), t, { x: 470, y: 985, s: 1.5, back: true, arms: .55 + .45 * ease(clamp((lt - 1.2) / 1.2)), breathe: true });
  if (lt > 3.2) { const k = clamp((lt - 3.2) / 1.2); m.fillStyle = '#fff'; m.beginPath(); m.arc(655, 884, 8 * k, 0, 6.3); m.fill(); }   // a small light on the altar
  plateFill(c, box(-400, -600, 1400, 800), 1);
  end();
}

// ---------------------------------------------------------------- 11 · south: the party from behind, down a road into depth
export function s11({ lt, t }) {
  const B = once('s11', () => {
    const B = {}, r = mulberry(11);
    B.sky = skySlab(m, -500, -300, 1500, 640, { top: .55, bot: .98, sp: 15, seed: 2 });
    B.far = terrain([[-400, 640], [100, 610], [350, 640], [700, 600], [1000, 625], [1400, 640]], 900, { base: .6, sp: 8, depth: 60, halo: 4, seed: 5, res: 5 });
    B.road = brightRegion([[[468, 636], [537, 636], [1000, 1400], [20, 1400]]], { sp: 13, wmax: 5.5, tone: () => () => .2, angle: 1.45, seed: 3, res: 5 });
    B.gl = terrain([[-400, 655], [0, 660], [300, 650], [470, 640]], 1500, { base: .8, sp: 11, depth: 90, halo: 5, seed: 6, res: 5 });
    B.gr = terrain([[535, 640], [800, 650], [1100, 660], [1400, 655]], 1500, { base: .8, sp: 11, depth: 90, halo: 5, seed: 7, res: 5 });
    const pts = []; for (let i = 0; i < 260; i++) { const y = 700 + r() * r() * 500, side = r() < .5 ? -1 : 1, x = 500 + side * (50 + (y - 640) * .85 + r() * 260); pts.push([x, y, 2.2 + (y - 640) / 120]); } B.scrub = flecks(pts, { seed: 4, angle: 1.4 });
    return B;
  });
  const u = ease(lt / 3.71), z = lerp(1, 1.3, u);
  begin({ x: 500, y: lerp(760, 840, u), z });
  drawStrokes(m, B.sky, { t: 1e9, color: '#fff' }); B.far.draw(m, 1e9); B.gl.draw(m, 1e9); B.gr.draw(m, 1e9); B.road.draw(m, 1e9); drawStrokes(m, B.scrub, { t: 1e9, color: '#fff' });
  const sh = animal('sheep'); [[470, 745, .28], [545, 760, .3], [505, 730, .24]].forEach(([x, y, s], k) => drawAnimal(m, sh, t, { x, y, s, walk: true, ph: k * .4, flip: false }));
  drawPerson(m, person('abrao'), t, { x: 506, y: 905, s: .66, back: true, walk: true, staff: true, staffX: 55 });
  drawPerson(m, person('sarai'), t, { x: 405, y: 1050, s: .95, back: true, walk: true, ph: .3 });
  drawPerson(m, person('lo'), t, { x: 640, y: 1130, s: 1.15, back: true, walk: true, ph: .6, load: true });
  plateFill(c, box(-600, -600, 1600, 650), 1);
  end();
}

// ---------------------------------------------------------------- 12 · famine: dry valley, a snap zoom onto the cracked earth
export function s12({ lt, t }) {
  const B = once('s12', () => {
    const B = {}, r = mulberry(12);
    B.sky = skySlab(m, -500, -300, 1500, 760, { top: .62, bot: .98, sp: 15, seed: 8 });
    B.far = terrain([[-400, 690], [0, 660], [300, 700], [650, 650], [1000, 690], [1400, 670]], 900, { base: .55, sp: 8, depth: 50, halo: 4, seed: 2, res: 5 });
    B.gnd = terrain([[-400, 840], [200, 800], [600, 830], [1000, 800], [1400, 830]], 1600, { base: .85, sp: 12, depth: 300, halo: 6, seed: 3, res: 5, floor: .04 });
    B.sunR = rays(720, 270, { n: 36, r0: 150, r1: [200, 330], w: 6, kind: 'v', seed: 5, jit: .8, reveal: { t0: 0, t1: .8 } });
    const cr = []; for (let k = 0; k < 16; k++) { let x = 100 + r() * 800, y = 900 + r() * 230, a = r() * 6.283; const P = [[x, y]]; for (let j = 0; j < 7; j++) { a += (r() - .5) * 1.4; x += Math.cos(a) * (30 + r() * 40); y += Math.sin(a) * (14 + r() * 22); P.push([x, y]); } cr.push(...cutAlong(spline(P, 4), { w: u => 12 * (1 - u * .8) + 2, kind: 'v', seg: [60, 220], gap: [0, 2], seed: k, reveal: { t0: .5 + r() * 1.6, t1: 1.2 + r() * 1.4 + .6, speed: 520 } })); }
    B.cracks = cr;
    B.tree = [[[600, 800], [596, 700], [590, 610], [560, 520], [520, 470]], [[590, 610], [640, 530], [690, 500]], [[596, 700], [540, 650], [500, 640]], [[560, 520], [590, 450], [585, 410]], [[640, 530], [660, 470]]];
    return B;
  });
  const k = ease(clamp((lt - .55) / .22)), z = lerp(1, 1.75, k) + .05 * ease(lt / 3.27), cy = lerp(600, 830, k);
  begin({ x: lerp(500, 540, k), y: cy, z });
  drawStrokes(m, B.sky, { t: 1e9, color: '#fff' }); m.fillStyle = '#000'; m.beginPath(); m.arc(720, 270, 108, 0, 6.3); m.fill(); m.fillStyle = '#fff'; m.beginPath(); m.arc(720, 270, 98, 0, 6.3); m.fill();
  drawStrokes(m, B.sunR, { t: lt, color: '#fff' });
  B.far.draw(m, 1e9); B.gnd.draw(m, 1e9);
  m.lineCap = 'round'; m.strokeStyle = '#000'; B.tree.forEach((P, i) => { m.lineWidth = i ? 9 : 22; m.beginPath(); P.forEach(([x, y], j) => j ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); });
  m.strokeStyle = '#fff'; m.lineWidth = 3; m.beginPath(); m.moveTo(606, 790); m.lineTo(600, 640); m.stroke();
  drawStrokes(m, B.cracks, { t: lt, color: '#fff' });
  plateFill(c, box(-600, -600, 1600, 1700), 1);
  end();
}

// ---------------------------------------------------------------- 13 · hook: three roads, nowhere to be sure — crane up from his back
export function s13({ lt, t }) {
  const B = once('s13', () => {
    const B = {};
    B.sky = skySlab(m, -500, -300, 1500, 700, { top: .5, bot: .98, sp: 14, seed: 13 });
    B.far = terrain([[-400, 690], [0, 670], [350, 700], [700, 665], [1000, 690], [1400, 680]], 900, { base: .5, sp: 8, depth: 50, halo: 4, seed: 4, res: 5 });
    B.gnd = terrain([[-400, 705], [1400, 705]], 1600, { base: .8, sp: 12, depth: 200, halo: 5, seed: 6, res: 5, floor: .05 });
    const rd = (pts, sd) => cutAlong(spline(pts, 4), { w: u => 78 * (1 - u * .9) + 5, kind: 'u', seg: [150, 420], gap: [0, 3], seed: sd, reveal: { t0: .3, t1: 2.2, speed: 700 } });
    B.roads = [rd([[500, 1090], [380, 960], [230, 850], [90, 740], [-20, 700]], 1), rd([[500, 1090], [490, 930], [520, 800], [505, 720], [500, 690]], 2), rd([[500, 1090], [620, 960], [780, 860], [920, 760], [1040, 705]], 3)];
    return B;
  });
  const u = ease(lt / 5.45);
  begin({ x: 500, y: lerp(1050, 600, u), z: lerp(1.9, 1, u) });
  drawStrokes(m, B.sky, { t: 1e9, color: '#fff' }); B.far.draw(m, 1e9); B.gnd.draw(m, 1e9);
  B.roads.forEach(R => drawStrokes(m, R, { t: lt, color: '#fff' }));
  drawPerson(m, person('abrao'), t, { x: 500, y: 1100, s: 1.15, back: true, breathe: true, staff: true, staffX: 62 });
  plateFill(c, box(-600, -600, 1600, 700), 1);
  end();
}
