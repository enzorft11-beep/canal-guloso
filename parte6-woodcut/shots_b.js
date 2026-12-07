// scenes 5-9
import { begin, end, m, c } from './stage.js';
import { WC, ease, lerp, T2, LT, blob, yAt, terrain, brightRegion, skySlab, stars, person, drawPerson, animal, drawAnimal, stone, hand } from './art.js';
import { clamp, mulberry } from '/core/lib.js';
import { house } from './shots_a.js';
const { shape, cutAlong, hatch, flecks, rays, drawStrokes, spline, light, dirAngle, dirContour, plate: plateFill, ellipse } = WC;
const store = {}, once = (k, f) => store[k] || (store[k] = f()), PI = Math.PI;
const box = (x0, y0, x1, y1) => [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]];

// ---------------------------------------------------------------- 5 · the party leaves: side track overtaking the line, parallax (sheep → servants → donkey → Ló → Sarai → Abrão in front)
export function s5({ lt, t }) {
  const B = once('s5', () => {
    const B = {}, r = mulberry(5);
    B.far = terrain([[-500, 660], [100, 600], [500, 640], [900, 590], [1400, 630], [1900, 585], [2400, 640], [3200, 600]], 900, { base: .55, sp: 8, depth: 70, halo: 4, seed: 1, res: 5 });
    B.mid = terrain([[-500, 800], [200, 750], [700, 800], [1200, 740], [1800, 790], [2500, 745], [3200, 790]], 1000, { base: .75, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 });
    B.gnd = terrain([[-500, 985], [300, 975], [900, 995], [1500, 980], [2100, 995], [2700, 975], [3300, 990]], 1500, { base: .65, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 });
    const pts = []; for (let i = 0; i < 700; i++) pts.push([-400 + r() * 3600, 1010 + r() * r() * 250, 2.5 + r() * 3.5]); B.tufts = flecks(pts, { seed: 4, angle: 1.4 });
    B.sky = skySlab(m, -500, -300, 1500, 700, { top: .45, bot: .97, sp: 14, seed: 9 });
    B.cast = [['abrao', 1500, 1.05, { staff: true, back: false }], ['sarai', 1335, 1.0, {}], ['lo', 1190, 1.0, { load: true }], ['servo', 910, .98, { load: true }], ['serva', 800, .95, {}]];
    return B;
  });
  const cx = lerp(720, 1930, ease(lt / 7.19)), v = 70 * lt;
  begin({ x: cx, y: 580, z: 1 });
  m.save(); m.translate(cx - 500, 0); drawStrokes(m, B.sky, { t: 1e9, color: '#fff' }); m.restore();
  m.save(); m.translate((cx - 500) * .62, 0); B.far.draw(m, 1e9); m.restore();
  m.save(); m.translate((cx - 500) * .3, 0); B.mid.draw(m, 1e9); m.restore();
  B.gnd.draw(m, 1e9); drawStrokes(m, B.tufts, { t: 1e9, color: '#fff' });
  const sh = animal('sheep'); [[560, 1070, 1], [640, 1050, .9], [700, 1100, 1.05], [470, 1095, .95]].forEach(([x, y, s], k) => drawAnimal(m, sh, t, { x: x + v * .9, y, s: s * .95, walk: true, ph: k * .3 }));
  B.cast.forEach(([k, x, s, o], i) => drawPerson(m, person(k), t, { x: x + v, y: 1040 + (i % 2) * 18, s: s * 1.1, walk: true, ph: i * .37, flip: false, ...o, look: .6 }));
  drawAnimal(m, animal('donkey'), t, { x: 1050 + v, y: 1070, s: 1.0, walk: true, ph: .2 });
  m.save(); m.translate(1050 + v, 1070); m.fillStyle = '#fff'; m.beginPath(); m.ellipse(-5, -112, 46, 24, 0, 0, 6.3); m.fill(); m.fillStyle = '#000'; m.beginPath(); m.ellipse(-5, -112, 41, 19, 0, 0, 6.3); m.fill(); m.restore();
  plateFill(c, box(cx - 800, 930, cx + 800, 1500), 1);
  end();
}

// ---------------------------------------------------------------- 6 · the road to Canaan: high angle, a quilt of fields, the party as specks on a winding road
export function s6({ lt, t }) {
  const B = once('s6', () => {
    const B = {}, quilt = [
      [[[-200, -200], [520, -200], [470, 330], [-200, 380]], 0, .15], [[[520, -200], [1200, -200], [1200, 300], [470, 330]], 1, 1.2], [[[-200, 380], [470, 330], [560, 700], [-200, 760]], 1, -.5],
      [[[470, 330], [1200, 300], [1200, 640], [560, 700]], 0, .9], [[[-200, 760], [560, 700], [640, 1000], [-200, 1100]], 0, 1.5], [[[560, 700], [1200, 640], [1200, 1000], [640, 1000]], 1, .1],
      [[[-200, 1100], [640, 1000], [1200, 1000], [1200, 1500], [-200, 1500]], 0, -.2]];
    B.fields = quilt.map(([P, br, an], i) => br ? brightRegion([P], { sp: 11, wmax: 5.5, tone: () => () => .22, angle: an, seed: i, res: 5 }) : shape([P], { sp: 12, wmax: 10.5, lo: .05, hi: .95, tone: () => (x, y) => .62 + .2 * Math.sin(x * .02 + i), dir: WC.dirAngle(an), halo: 5, seg: [120, 400], gap: [2, 10], seed: i + 3, res: 5 }));
    B.road = spline([[120, 1130], [300, 990], [520, 1010], [720, 860], [480, 760], [300, 640], [520, 500], [720, 380], [560, 250]], 4);
    B.mount = terrain([[-200, 120], [100, 60], [200, 20], [330, 90], [520, 40], [700, 100], [900, 30], [1200, 110]], 300, { base: .9, sp: 7, depth: 70, halo: 4, seed: 4, angle: .5 });
    return B;
  });
  const u = ease(lt / 3.71), z = lerp(1.7, 1.02, u), s = lerp(.02, .5, u), p = Math.floor(s * (B.road.length - 1)), [px, py] = B.road[p];
  begin({ x: lerp(px, 500, u), y: lerp(py - 80, 560, u), z, r: lerp(-.07, .03, u) });
  B.fields.forEach(f => f.draw(m, 1e9));
  m.lineCap = 'round'; m.lineJoin = 'round';
  for (const [col, w] of [['#000', 62], ['#fff', 48]]) { m.strokeStyle = col; m.lineWidth = w; m.beginPath(); B.road.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); }
  m.strokeStyle = '#000'; m.lineWidth = 3; m.setLineDash([22, 34]); m.beginPath(); B.road.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); m.setLineDash([]);
  B.mount.draw(m, 1e9);
  // the party: heads and shoulders from above, with sheep
  for (let k = 0; k < 11; k++) {
    const q = clamp(p - k * 9, 0, B.road.length - 1), [x, y] = B.road[q], jx = ((k * 7) % 5 - 2) * 9, jy = ((k * 11) % 5 - 2) * 5, bob = Math.sin(T2(t) * 6 + k) * 1.2;
    if (k > 6) { m.fillStyle = '#000'; m.beginPath(); m.ellipse(x + jx, y + jy, 16, 11, 0, 0, 6.3); m.fill(); m.fillStyle = '#fff'; m.beginPath(); m.ellipse(x + jx, y + jy - bob, 12, 8, 0, 0, 6.3); m.fill(); }
    else { m.fillStyle = '#000'; m.beginPath(); m.ellipse(x + jx, y + jy + bob, 17, 11, 0, 0, 6.3); m.fill(); m.fillStyle = '#fff'; m.beginPath(); m.arc(x + jx, y + jy + bob - 2, 7.5, 0, 6.3); m.fill(); m.fillStyle = '#000'; m.beginPath(); m.arc(x + jx, y + jy + bob - 3, 6, 0, 6.3); m.fill(); }
  }
  plateFill(c, box(-300, -300, 1500, 1600), 1);
  end();
}

// ---------------------------------------------------------------- 7 · Siquém, the oak of Moré: tilt down from the crown; the land already has people
export function s7({ lt, t }) {
  const B = once('s7', () => {
    const B = {}, r = mulberry(7);
    B.sky = skySlab(m, -500, -300, 1500, 760, { top: .5, bot: .96, sp: 14, seed: 3 });
    B.ridge = terrain([[-400, 840], [200, 830], [520, 790], [800, 735], [1500, 700]], 1500, { base: .75, sp: 9, depth: 90, halo: 5, seed: 2, res: 5 });
    B.gnd = terrain([[-400, 1020], [100, 1000], [450, 1030], [800, 1000], [1500, 1010]], 1500, { base: .6, sp: 10, depth: 80, halo: 6, seed: 3, res: 5 });
    const crown = []; for (let k = 0; k < 64; k++) { const a = k / 64 * 6.283, rr = 1 + .2 * Math.sin(5 * a + 1) + .1 * Math.sin(9 * a) + (r() - .5) * .05; crown.push([300 + Math.cos(a) * 340 * rr, 470 + Math.sin(a) * 215 * rr]); }
    B.crown = shape([crown], { sp: 11, wmax: 9.5, lo: .08, hi: .95, tone: () => (x, y) => clamp(.95 - (y - 260) / 330 + .22 * Math.sin(x * .05 + y * .045)), dir: (x, y) => Math.sin(x * .035) * 1.3 + Math.cos(y * .04) * 1.1, halo: 6, seg: [20, 70], gap: [1, 6], seed: 6, res: 3, jit: .4 });
    B.crownP = crown;
    B.trunk = shape([[[236, 1020], [262, 880], [246, 770], [170, 690], [225, 676], [292, 730], [318, 660], [392, 680], [346, 780], [350, 880], [384, 1020]]], { light: LT, R: 30, k: 1, amb: .06, sp: 8, wmax: 6.5, lo: .2, dir: dirAngle(1.5), halo: 5, seg: [40, 140], seed: 8, res: 2 });
    B.leaves = flecks(Array.from({ length: 150 }, () => [30 + r() * 560, 300 + r() * 350, 2.5 + r() * 3.5]), { seed: 3 });
    B.smoke = [0, 1, 2].map(k => cutAlong(spline([[700 + k * 90, 770], [690 + k * 90, 700], [712 + k * 90, 630], [694 + k * 90, 560], [716 + k * 90, 500]], 4), { w: u => 15 * (1 - u) + 2, kind: 'u', seg: [60, 120], gap: [3, 10], seed: k }));
    return B;
  });
  const u1 = ease(lt / 3.4), u2 = ease(clamp((lt - 3.2) / 3.8)), cy = lerp(430, 820, u1) , cx = lerp(380, 610, u2);
  begin({ x: cx, y: cy, z: 1.05 });
  m.save(); m.translate(cx - 500, cy - 580 + 60); drawStrokes(m, B.sky, { t: 1e9, color: '#fff' }); m.restore();
  m.save(); m.translate(0, (cy - 580) * .0); m.restore();
  B.ridge.draw(m, 1e9);
  B.smoke.forEach((S, k) => { m.save(); m.translate(Math.sin(T2(t) * 1.7 + k) * 6, 0); drawStrokes(m, S, { t: 1e9, color: '#fff' }); m.restore(); });
  [[700, 790, 80, 64], [800, 776, 70, 56], [900, 752, 76, 70], [1010, 735, 70, 54]].forEach(([x, y, w, h], k) => house(m, x, y + 8, w, h, { seed: k, hatch: 6 }));
  B.gnd.draw(m, 1e9);
  // cananeus: a man standing and watching, a woman with a jar
  drawPerson(m, person('canaanite'), t, { x: 900, y: 1040, s: 1.2, flip: true, breathe: true, look: -1 });
  drawPerson(m, person('serva'), t, { x: 760, y: 1010, s: 1.0, flip: true, walk: true, ph: .1 });
  m.save(); m.translate(760, 790); m.fillStyle = '#fff'; m.beginPath(); m.ellipse(0, 0, 24, 28, 0, 0, 6.3); m.fill(); m.fillStyle = '#000'; m.beginPath(); m.ellipse(0, 0, 19, 23, 0, 0, 6.3); m.fill(); m.restore();
  B.trunk.draw(m, 1e9); B.crown.draw(m, 1e9); drawStrokes(m, B.leaves, { t: 1e9, color: '#fff' });
  const A = person('abrao'), S = person('sarai'), L = person('lo');
  drawPerson(m, L, t, { x: 130, y: 1060, s: 1.2, back: true, breathe: true, ph: .3 });
  drawPerson(m, S, t, { x: 520, y: 1070, s: 1.25, back: true, breathe: true, ph: .6 });
  drawPerson(m, A, t, { x: 280, y: 1090, s: 1.4, back: true, breathe: true, staff: true, staffX: 62 });
  plateFill(c, [B.crownP, [[-400, 1000], [1600, 1000], [1600, 1500], [-400, 1500]]], 1);
  end();
}

// ---------------------------------------------------------------- 8 · God appears — as light only; snap pull-out from the man to the carved column
export function s8({ lt, t }) {
  const B = once('s8', () => {
    const B = {};
    B.col = brightRegion([[[420, -400], [580, -400], [820, 1030], [180, 1030]]], { sp: 12, wmax: 5, tone: () => () => .12, angle: 1.5, seed: 4, res: 4 });
    B.r1 = rays(500, -380, { n: 28, r0: 80, r1: [1200, 1700], w: 34, kind: 'u', a0: .38, a1: PI - .38, jit: .7, seed: 3, reveal: { t0: .35, t1: 1.05, jit: .35 } });
    B.r2 = rays(500, -380, { n: 80, r0: 80, r1: [900, 1500], w: 8, kind: 'v', a0: .3, a1: PI - .3, jit: .9, seed: 4, reveal: { t0: .45, t1: 1.4, jit: .4 } });
    B.stars = stars(60, [0, 0, 1000, 700], 5, { t0: 0, span: .4 });
    B.hill = terrain([[-400, 1040], [100, 1025], [450, 1045], [850, 1025], [1400, 1040]], 1500, { base: .5, sp: 9, depth: 90, halo: 6, seed: 5, res: 5 });
    return B;
  });
  const k = ease(clamp((lt - .25) / .9)), z = lerp(2.3, 1, k) + .06 * ease(lt / 4.58), cy = lerp(930, 640, k);
  begin({ x: 500, y: cy, z });
  drawStrokes(m, B.stars, { t: lt, color: '#fff' });
  if (lt > .3) { const q = clamp((lt - .3) / .8); m.save(); m.globalAlpha = 1; m.beginPath(); m.rect(0, -500, 1000, 1500 * q); m.clip(); B.col.draw(m, 1e9); m.restore(); }
  drawStrokes(m, B.r1, { t: lt, color: '#fff' }); drawStrokes(m, B.r2, { t: lt, color: '#fff' });
  B.hill.draw(m, 1e9);
  drawPerson(m, person('abrao'), t, { x: 500, y: 1075, s: 1.3, back: true, pose: 'kneel', arms: .3 + .4 * ease(clamp((lt - 1) / 1)), breathe: true });
  plateFill(c, box(-400, -600, 1400, 1040), 1);
  end();
}

function sleeve(g, x0, y0, x1, y1) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 134; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#000'; g.lineWidth = 118; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; g.strokeStyle = '#fff'; g.lineWidth = 4;
  for (const o of [-34, -8, 22, 44]) { g.beginPath(); g.moveTo(x0 + nx * o + dx * .08, y0 + ny * o + dy * .08); g.lineTo(x0 + nx * o + dx * (.45 + (o % 3) * .05), y0 + ny * o + dy * (.45 + (o % 3) * .05)); g.stroke(); }
  g.restore();
}
// ---------------------------------------------------------------- 9 · the altar: macro on hands stacking stones
export function s9({ lt, t }) {
  const B = once('s9', () => {
    const B = {};
    B.base = [stone(380, 930, 120, 70, 3), stone(560, 940, 130, 72, 4), stone(470, 860, 110, 62, 5), stone(560, 800, 80, 50, 6)];
    B.top = stone(0, 0, 92, 58, 9, { halo: 6 });
    B.gnd = shape([[[-300, 975], [1300, 955], [1300, 1400], [-300, 1400]]], { sp: 14, tone: () => (x, y) => clamp(.8 * Math.exp(-(y - 960) / 60)), lo: .2, halo: 5, dir: dirAngle(0), seg: [60, 160], seed: 4, res: 4 });
    B.glow = rays(520, 720, { n: 40, r0: 130, r1: [200, 330], w: 12, kind: 'u', seed: 3, jit: .7, reveal: { t0: 2.75, t1: 3.3, jit: .2 } });
    B.glow2 = rays(520, 720, { n: 70, r0: 120, r1: [170, 260], w: 5, kind: 'v', seed: 5, jit: .9, reveal: { t0: 2.8, t1: 3.5, jit: .3 } });
    return B;
  });
  const u = ease(lt / 4.14), z = lerp(1, 1.2, u);
  begin({ x: 520, y: lerp(700, 780, u), z });
  drawStrokes(m, B.glow, { t: lt, color: '#fff' }); drawStrokes(m, B.glow2, { t: lt, color: '#fff' });
  B.gnd.draw(m, 1e9); B.base.forEach(s => s.draw(m, 1e9));
  // the lowering stone: lift (anticipation) → arc down → settle with a tiny shake
  const p = lt < .9 ? 0 : lt < 1.5 ? -ease((lt - .9) / .6) * .12 : lt < 2.4 ? lerp(-.12, 1, ease((lt - 1.5) / .9)) : 1;
  const sx = lerp(860, 520, clamp(p)) + (p < 0 ? 0 : 0), sy = lerp(470, 735, Math.max(p, -.05)) + (p < 0 ? p * 160 : 0);
  const shake = lt > 2.4 && lt < 2.75 ? Math.sin((lt - 2.4) * 80) * 3 * (1 - (lt - 2.4) / .35) : 0;
  m.save(); m.lineCap = 'round';
  // right arm (sleeve) from the right edge to the hand
  const hx = sx + 70 + shake, hy = sy - 30; sleeve(m, hx + 60, hy - 30, 1300, hy - 520);
  m.translate(sx + shake, sy); B.top.draw(m, 1e9); m.restore();
  hand(m, hx, hy, -1.15, 1.25, { curl: .55 });
  // left hand steadies the cairn
  sleeve(m, 250, 860, -300, 1100);
  hand(m, 330, 850, 1.1, 1.2, { curl: .1 });
  plateFill(c, [WC.ellipse(520, 740, 380, 330, 48)], 1);
  end();
}
