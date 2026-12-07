// Abrão (Gênesis 12:1-10) — the 15 shots. Each paints a TONAL 1080x1440 frame (grey = print density); main.js runs it through
// Redraw (ink + wash + hatch) and the print. Shots return { iris:{x,y,r}, flash } in film coordinates when they need it.
import { drawFigure, P0, walkPose, walkBob, mixPose } from './engine/figure.js';
import { form, stroke, grey, rectPts, ellipsePts, catmull, mottle } from './engine/ink.js';
import { ABRAO, SARAI, LO, SERVO, SERVA, CANANEU, CANANEU2 } from './chars.js';
import { FW, FH, clamp, lerp, ss, eo, ei, seg, lin, poseAt, numAt, camera, clonePose } from './util.js';
import * as K from './sets.js';
import { DURS } from './story.js';

export const LOOK = [
  { tint: [.80, .91, 1.14], sepia: .04, str: .75, fps: 16, wd: .13, name: 'noite' },          // 0 night, the call
  { tint: [1.08, .97, .84], sepia: .28, str: .55, fps: 16, wd: .24, name: 'entardecer' },       // 1 Harã dusk
  { tint: [.88, .97, 1.1], sepia: .06, str: .6, fps: 16, wd: .26, name: 'madrugada' },          // 2 dawn mist
  { tint: [.78, .9, 1.16], sepia: .03, str: .5, fps: 16, wd: .1, name: 'noite' },              // 3 the promise
  { tint: [1.1, .98, .82], sepia: .3, str: .45, fps: 16, wd: .28, name: 'dourado' },           // 4 75 years
  { tint: [1.1, .99, .84], sepia: .26, str: .55, fps: 16, wd: .2, name: 'contraluz' },         // 5 departure
  { tint: [1.06, .99, .88], sepia: .2, str: .85, fps: 18, crank: 1.35, wd: .26, name: 'dias' }, // 6 days pass
  { tint: [.94, 1.01, .92], sepia: .16, str: .45, fps: 16, wd: .28, name: 'verde' },            // 7 Siquém
  { tint: [1.12, 1.0, .8], sepia: .32, str: .4, fps: 16, wd: .22, name: 'dourado' },           // 8 promise of the land
  { tint: [1.1, .97, .84], sepia: .3, str: .4, fps: 16, wd: .22, name: 'dourado' },            // 9 altar
  { tint: [1.14, .94, .84], sepia: .3, str: .4, fps: 16, wd: .2, name: 'poente' },             // 10 Betel
  { tint: [1.04, .98, .9], sepia: .16, str: .6, fps: 16, wd: .3, name: 'seco' },               // 11 south
  { tint: [1, .99, .97], sepia: .03, str: .9, fps: 16, crank: 1.1, wd: .5, exposure: 1.12, contrast: 1.3, name: 'fome' }, // 12 hunger
  { tint: [.88, .9, 1.08], sepia: .08, str: .6, fps: 16, wd: .15, name: 'crepusculo' },        // 13 crossroads
  { tint: [.80, .91, 1.14], sepia: .04, str: .75, fps: 16, wd: .13, name: 'noite' },           // 14 night again
];

// ---- expressions, poses, props ----
const E = { calm: { open: .8, brow: 0, look: [0, 0] }, up: { open: .95, brow: .5, browA: .15, look: [0, -.85] }, shut: { open: .06, brow: 0 },
  resolve: { open: .7, brow: -.15, browA: -.25, look: [.2, 0] }, worry: { open: .9, brow: .4, browA: .55, smile: -.2, look: [0, .3] },
  awe: { open: 1.15, brow: .8, browA: .3, look: [0, -.8] }, tender: { open: .6, brow: .3, browA: .6, smile: .3, look: [.1, .1] }, sad: { open: .5, brow: .2, browA: .7, smile: -.25, look: [0, .7] } };
const withE = (p, e, o = {}) => { p.expr = e; Object.assign(p, o); return p; };
const stand = (e = E.calm, o = {}) => withE(P0(), e, o);
const staffP = p => { p.aR = { fl: .12, abd: .06, el: .55, wr: .1, hand: 'grip' }; return p; };
const lookUp = (e = E.up) => { const p = staffP(stand(e)); p.nod = -.34; p.lean = -.05; return p; };
const armsOpen = (e = E.awe) => { const p = stand(e, { nod: -.3, lean: -.06 }); p.aL = { fl: 1.05, abd: .6, el: .5, wr: -.3, hand: 'open' }; p.aR = { fl: 1.0, abd: .6, el: .5, wr: -.3, hand: 'open' }; return p; };
const arms = (p, a) => { p.aL = { fl: a.L[0], abd: a.L[1], el: a.L[2], wr: a.L[3] ?? 0, hand: a.L[4] || 'relax' }; p.aR = { fl: a.R[0], abd: a.R[1], el: a.R[2], wr: a.R[3] ?? 0, hand: a.R[4] || 'relax' }; return p; };
const walkS = (ph, k = .8, e = E.calm) => { const p = walkPose(ph, k); p.aR = { fl: .1 + .08 * Math.sin(ph * 6.28), abd: .05, el: .5, wr: .1, hand: 'grip' }; p.expr = e; p.lean = .05; return p; };
const walkP = (ph, k = .8, e = E.calm) => { const p = walkPose(ph, k); p.expr = e; p.lean = .05; return p; };
const kneel = e => { const p = P0(); Object.assign(p, { lean: .12, nod: .25 }); p.L = { hip: 1.45, abd: .08, knee: 1.5, ankle: .1 }; p.R = { hip: -.15, abd: .05, knee: 1.95, ankle: -.95 }; p.aL = { fl: .45, abd: .12, el: 1.75, wr: .2, hand: 'open' }; p.aR = { fl: .4, abd: .1, el: 1.8, wr: .2, hand: 'open' }; p.expr = e || E.tender; return p; };
const staff = col => (g, wr, hd, s) => {
  stroke(g, [[hd[0] + .03 * s, hd[1] - 1.5 * s], [hd[0] - .01 * s, hd[1] + 3.7 * s]], s * .075, { color: grey(col ?? .28), seed: 71, taper: .02, light: 0 });
  stroke(g, [[hd[0] + .03 * s - s * .02, hd[1] - 1.45 * s], [hd[0] - s * .03, hd[1] + 3.6 * s]], s * .018, { color: grey(.62), seed: 72, taper: .02, light: 0, alpha: .7 });
};
const F = (g, ch, x, gy, s, yaw, pose, t, props) => { K.contactShadow(g, x, gy, s * .95, s * .1, .32); return drawFigure(g, ch, { x, ground: gy, scale: s, yaw, pose, t, props }); };
// draw something as a (partly) backlit silhouette
let tmp = null;
function sil(g, k, fn) {
  if (!tmp) { tmp = document.createElement('canvas'); tmp.width = FW; tmp.height = FH; }
  const t = tmp.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, FW, FH);
  const cur = g.getTransform(); t.setTransform(cur); fn(t);
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-atop'; t.fillStyle = `rgba(8,7,6,${k})`; t.fillRect(0, 0, FW, FH); t.globalCompositeOperation = 'source-over';
  const keep = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(tmp, 0, 0); g.setTransform(keep);
}
const cpt = (fx, fy, k, dx = 0, dy = 0) => (x, y) => [(x - fx) * k + FW / 2 + dx, (y - fy) * k + FH / 2 + dy];
const headOf = r => r.pr.P(r.J.head);
function seeded(n) { return i => K.rnd(i, n); }

// ===== 0 / 14 · the night and the light =====
function nightHouses(g, a = 1) {
  K.ridge(g, 760, 90, 3, .2, { line: 2 });
  K.house(g, 60, 900, 180, 150, .34, 11, { side: 26, door: .6 }); K.house(g, 270, 892, 120, 110, .3, 12, { window: false });
  K.house(g, 790, 905, 200, 170, .32, 13, { side: -0, door: .3, ladder: true }); K.house(g, 960, 890, 150, 120, .28, 14);
}
function nightShot(g, lt, o) {
  const { pose, beamA, k, face } = o;
  K.sky(g, .12, .3, 900);
  for (let i = 0; i < 26; i++) { const x = K.rnd(i, 1) * FW, y = K.rnd(i, 2) * 560, tw = .6 + .4 * Math.sin(lt * 3 + i * 2.3); K.star(g, x, y, 2.5 + K.rnd(i, 4) * 3, tw * .9, .9); }
  const fx = 540, fy = 700, cm = cpt(fx, fy, k);
  g.save(); camera(g, fx, fy, k);
  nightHouses(g);
  K.ground(g, 905, .2, .1);
  // the beam: God as light only
  if (beamA > 0) { K.beam(g, 590, -400, 560, 990, 40, 215, beamA * .95); const gr = g.createRadialGradient(560, 960, 0, 560, 960, 330); gr.addColorStop(0, `rgba(250,248,240,${.6 * beamA})`); gr.addColorStop(1, 'rgba(250,248,240,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(560, 960, 330, 90, 0, 0, 7); g.fill(); }
  const r = F(g, ABRAO, 540, 985, 90, 66, pose, lt, { holdR: staff(.3) });
  g.restore();
  const h = headOf(r); const c = cm(h[0], h[1] - 20);
  return { face: c };
}
export function s0(g, lt) {
  const k = lerp(1.0, 1.1, ss(lt / 5.45));
  const hand = staffP(lookUp(E.awe)); hand.aL = { fl: .95, abd: .5, el: .7, wr: -.2, hand: 'open' };
  const pose = poseAt(lt, [[0, lookUp(E.up)], [2.4, lookUp(E.up)], [3.3, hand], [5.45, hand]]);
  pose.nod += Math.sin(lt * 2) * .02;
  const beamA = (.7 + .3 * ss(lt / .8)) * (.9 + .1 * Math.sin(lt * 5));
  const r = nightShot(g, lt, { pose, beamA, k });
  const rad = numAt(lt, [[0, 150], [1.35, 1900]], ss);
  return { iris: { x: r.face[0], y: r.face[1], r: rad } };
}
export function s14(g, lt) {
    const down = staffP(stand(E.sad, { nod: .3, lean: .06 }));
  const up = staffP(lookUp(E.up));
  const pose = poseAt(lt, [[0, down], [1.9, down], [2.7, up], [3.71, up]]);
  const beamA = ss((lt - 2.2) / .9) * .9;
  const r = nightShot(g, lt, { pose, beamA, k: 1.0 });
  const rad = numAt(lt, [[0, 1900], [3.1, 1900], [3.71, 150]], ss);
  return { iris: { x: r.face[0], y: r.face[1], r: rad } };
}

// ===== 1 · Harã at dusk: two figures, a well, children far away =====
export function s1(g, lt) {
  const u = lt / DURS[1], pan = lerp(30, -30, ss(u));
  g.save();
  K.sky(g, .5, .86, 760); K.cloud(g, 260 + pan * .2, 250, 520, .93, .55); K.cloud(g, 820 + pan * .2, 380, 440, .9, .5);
  const sg = g.createRadialGradient(150 + pan * .1, 720, 0, 150 + pan * .1, 720, 420); sg.addColorStop(0, 'rgba(255,252,240,.9)'); sg.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = sg; g.fillRect(-100, 300, 700, 700);
  g.save(); g.translate(pan * .35, 0); K.ridge(g, 800, 80, 5, .5, { line: 2 });
  K.house(g, 560, 880, 130, 100, .6, 21, { door: .4 }); K.house(g, 740, 880, 150, 120, .58, 22); K.house(g, 930, 884, 130, 90, .62, 23, { window: false }); g.restore();
  K.ground(g, 880, .62, .4);
  // children far away on the road: someone else has them
  g.save(); g.translate(pan * .6, 0);
  for (let i = 0; i < 3; i++) F(g, { ...SERVA, body: 'child', skirt: { ...SERVA.skirt, len: 1.5, wz: .7 } }, 700 + i * 55 + Math.sin(lt * 4 + i) * 6, 890 + i * 6, 17, i % 2 ? 90 : -90, walkP(lt * .9 + i * .3, .45, E.calm), lt);
  g.restore();
  g.save(); g.translate(pan, 0);
  K.house(g, -120, 1010, 330, 330, .72, 31, { side: 40, door: .85, window: true });       // Abrão's house, in the near foreground (left)
  K.well(g, 880, 1008, 70);
  const lookAt = ss((lt - 2.6) / .9);
  const pa = staffP(stand(E.worry, { lean: .02 })); pa.headTurn = .5;
  const pa2 = staffP(stand(E.tender)); pa2.headTurn = -.15; pa2.nod = .22;
  F(g, ABRAO, 380, 1012, 96, 58, poseAt(lt, [[0, pa], [2.4, pa], [3.4, pa2], [5.45, pa2]]), lt, { holdR: staff(.3) });
  const ps = stand(E.sad, { nod: .1 }); ps.aL = { fl: .1, abd: .06, el: .6, wr: .1, hand: 'relax' }; ps.headTurn = .55;
  const ps2 = clonePose(ps); ps2.nod = .3; ps2.expr = E.sad; ps2.headTurn = .1;
  F(g, SARAI, 590, 1020, 94, -62, poseAt(lt, [[0, ps], [2.6, ps], [3.6, ps2], [5.45, ps2]]), lt);
  g.restore(); g.restore();
}

// ===== 2 · the road out of Haran: pull-out and crane up =====
export function s2(g, lt) {
  const u = lt / DURS[2], k = lerp(1.5, 1.0, ss(u / .85)), fy = lerp(1020, 790, ss(u / .85)), cm = camera;
  K.sky(g, .55, .88, 700);
  g.save(); camera(g, 540, fy, k, 0, 0);
  K.cloud(g, 300, 250, 560, .95, .5); K.cloud(g, 800, 380, 500, .93, .45);
  const hz = 560;
  K.ridge(g, hz + 30, 70, 41, .72, { line: 1.4, bottom: 900, fx: 220 });
  K.haze(g, hz + 30, 70, .88, .6);
  K.ridge(g, hz + 80, 90, 42, .6, { line: 1.6, bottom: 900, fx: 200 });
  K.haze(g, hz + 80, 60, .85, .5);
  K.ridge(g, hz + 150, 80, 43, .48, { line: 1.8, bottom: 900, fx: 180 });
  K.haze(g, hz + 190, 90, .8, .45);
  K.ground(g, hz + 230, .46, .32, 1.6);
  // the road runs to a vanishing point
  form(g, [[510, hz + 232], [570, hz + 232], [900, 1700], [160, 1700]], { v: .74, line: 2.4, grad: .1, seed: 51 });
  for (let i = 0; i < 16; i++) { const y = hz + 240 + Math.pow(i / 15, 2.1) * 620, w = 40 + (y - hz - 232) * .64; K.rock(g, 540 - w * .62 - 12, y, 16 + (y - hz) * .06, 9 + (y - hz) * .03, .34, 52 + i); K.rock(g, 540 + w * .62 + 12, y + 6, 14 + (y - hz) * .05, 8 + (y - hz) * .03, .38, 80 + i); }
  for (let i = 0; i < 22; i++) K.rock(g, K.rnd(i, 8) * 1000 + 20, 1000 + K.rnd(i, 9) * 500, 22 + K.rnd(i, 10) * 40, 14 + K.rnd(i, 11) * 22, .3, 120 + i);
  // Abrão leaves: stands at the first step, back to us, then walks away along the road
  const walk = seg(lt, 5.2, 8.07);
  const y = lerp(1130, 880, ss(walk)), sc = lerp(74, 38, ss(walk)), x = lerp(530, 545, walk);
  const p = poseAt(lt, [[0, staffP(stand(E.calm))], [3.2, staffP(stand(E.calm, { headTurn: -.35 }))], [4.4, staffP(stand(E.resolve, { headTurn: .0 }))], [5.2, walkS(0, .8)], [8.07, walkS(8, .8)]], lin);
  p.headTurn = lt < 5.2 ? numAt(lt, [[0, 0], [1.6, .1], [3.0, -.4], [3.4, -.4], [4.3, 0]]) : 0;
  F(g, ABRAO, x, y, sc, 180, p, lt, { holdR: staff(.3) });
  g.restore();
  K.haze(g, 700, 120, .84, .22 * (1 - ss(u)));
}

// ===== 3 · the promise: stars light one by one =====
export function s3(g, lt) {
  const u = lt / DURS[3], fy = lerp(330, 700, ss(u)), k = lerp(1.1, 1.0, ss(u));
  K.sky(g, .04, .22, 1100);
  g.save(); camera(g, 540, fy, k, 0, 0);
  // the Milky band
  g.save(); g.translate(540, 300); g.rotate(-.5); const mg = g.createLinearGradient(0, -150, 0, 150); mg.addColorStop(0, 'rgba(240,240,255,0)'); mg.addColorStop(.5, `rgba(240,240,255,${.16 * ss(lt / 6)})`); mg.addColorStop(1, 'rgba(240,240,255,0)'); g.fillStyle = mg; g.fillRect(-900, -150, 1800, 300); g.restore();
  const N = 78;
  for (let i = 0; i < N; i++) {
    const x = K.rnd(i, 1) * 1100 - 10, y = -300 + Math.pow(K.rnd(i, 2), .9) * 1150, t0 = .2 + (i / N) * 5.6 + K.rnd(i, 6) * .3;
    const lit = clamp((lt - t0) / .25), tw = .75 + .25 * Math.sin(lt * 4 + i * 1.9);
    K.star(g, x, y, 3 + K.rnd(i, 4) * 5.5 * (y < 600 ? 1 : .6), lit * tw, .98);
  }
  K.ridge(g, 860, 110, 61, .12, { line: 2, bottom: 1500 });
  K.ground(g, 870, .1, .06);
  F(g, ABRAO, 480, 892, 74, 180, poseAt(lt, [[0, staffP(stand(E.awe, { nod: -.3 }))], [5, (() => { const p = staffP(stand(E.awe, { nod: -.35 })); return p; })()]]), lt, { holdR: staff(.3) });
  const ps = stand(E.awe, { nod: -.3 }); F(g, SARAI, 600, 900, 72, 180, ps, lt);
  g.restore();
}

// ===== 4 · seventy-five years: a portrait inside an iris =====
export function s4(g, lt) {
  const u = lt / DURS[4], k = lerp(1.0, 1.1, ss(u));
  K.sky(g, .62, .9, 1000);
  const sg = g.createRadialGradient(780, 330, 0, 780, 330, 520); sg.addColorStop(0, 'rgba(255,252,240,.85)'); sg.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = sg; g.fillRect(0, 0, FW, 1100);
  g.save(); camera(g, 540, 640, k, 0, 0);
  K.ridge(g, 1000, 120, 71, .5, { line: 2, bottom: 1500 });
  const p0 = staffP(stand(E.shut, { nod: .12 })), p1 = staffP(stand(E.resolve, { nod: .02 })), p2 = staffP(stand(E.resolve, { nod: -.08 }));
  p2.aR = { fl: .75, abd: .1, el: .5, wr: .1, hand: 'grip' };
  const p = poseAt(lt, [[0, p0], [.9, p0], [1.6, p1], [2.7, p1], [3.5, p2]]);
  const r = drawFigure(g, ABRAO, { x: 540, y: 1050, scale: 170, yaw: 40, pose: p, t: lt, props: { holdR: staff(.3) } });
  g.restore();
  const h = headOf(r), c = cpt(540, 640, k)(h[0], h[1]);
  return { iris: { x: c[0], y: c[1] + 40, r: numAt(lt, [[0, 1500], [.4, 540], [3.6, 520], [4.14, 20]], ss) } };
}

// ===== 5 / 11 · the caravan, backlit, tracking =====
function caravan(g, lt, o) {
  const { s, gy, ph, spd, sun, k, who } = o;
  const sc = s / 96;
  // order left → right (they walk right): servants, donkey, sheep, Ló, Sarai, Abrão
  const sx = lt * spd;
  const items = [];
  const base = o.x0 ?? 120;
  items.push(['f', SERVO, base + 0 * 150 * sc, 4, 'a']); items.push(['d', 0, base + 150 * sc, 0]); items.push(['f', SERVA, base + 300 * sc, 6, 'a']);
  items.push(['s', 0, base + 420 * sc, 12]); items.push(['s', 0, base + 480 * sc, -10]); items.push(['s', 0, base + 545 * sc, 16]);
  items.push(['f', LO, base + 650 * sc, 0, 'l']); items.push(['f', SARAI, base + 790 * sc, 8, 's']); items.push(['f', ABRAO, base + 940 * sc, -4, 'b']);
  items.sort((a, b) => a[3] - b[3]);
  let i = 0;
  for (const it of items) {
    i++;
    const [kind, ch, x, dy, tag] = it, y = gy + dy * sc, bob = walkBob(ph + i * .13, s) * 0;
    if (kind === 'd') K.donkey(g, x, y, sc * 1.05, .5, ph * 1 + .2, 1, true, 5);
    else if (kind === 's') K.sheep(g, x, y, sc * 1.05, .85, ph * 1.3 + i, 1, i);
    else F(g, ch, x, y, s * (tag === 'a' ? .97 : 1), 90, tag === 'b' || tag === 's' || tag === 'l' ? (tag === 'b' ? walkS(ph + .3, .8, E.resolve) : walkP(ph + i * .3 + .2, .8, E.calm)) : walkP(ph + i * .27, .75, E.calm), lt, tag === 'b' ? { holdR: staff(.3) } : undefined);
  }
}
export function s5(g, lt) {
  const u = lt / DURS[5];
  K.sky(g, .55, .96, 800);
  const sx = 860, sy = 640;
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 560); sg.addColorStop(0, 'rgba(255,255,250,1)'); sg.addColorStop(.12, 'rgba(255,253,245,.95)'); sg.addColorStop(.4, 'rgba(255,250,235,.45)'); sg.addColorStop(1, 'rgba(255,248,230,0)'); g.fillStyle = sg; g.fillRect(0, 0, FW, 1000);
  g.fillStyle = grey(.99); g.beginPath(); g.arc(sx, sy, 54, 0, 7); g.fill();
  K.cloud(g, 300 - lt * 6, 300, 520, .82, .35);
  const sc = lt * 150;
  g.save(); g.translate(-(sc * .3) % 300, 0); K.ridge(g, 760, 90, 81, .6, { line: 1.4, x0: -400, x1: FW + 700, bottom: 1000, fx: 210 }); g.restore();
  g.save(); g.translate(-(sc * .6) % 400, 0); K.ridge(g, 860, 70, 82, .4, { line: 1.6, x0: -400, x1: FW + 700, bottom: 1000, fx: 160 }); g.restore();
  K.ground(g, 950, .34, .2, 2);
  // ruts and stones streaming past
  for (let i = 0; i < 12; i++) { const x = ((K.rnd(i, 3) * 1400 - sc * .9) % 1400 + 1400) % 1400 - 160, y = 1000 + K.rnd(i, 4) * 160; stroke(g, [[x, y], [x + 120, y + 4]], 2, { seed: i, alpha: .35 }); }
  sil(g, .72, t => caravan(t, lt, { s: 80, gy: 1010, ph: lt * 1.05, spd: 0, k: 1, x0: 30 + 30 * Math.sin(u * 1.2) + lt * 10 }));
  // foreground rocks and grass passing fast (tracking shot)
  for (let i = 0; i < 4; i++) { const x = ((i * 520 - sc * 1.7 + 4000) % 2100) - 450; K.rock(g, x, 1470, 230 + i * 20, 120 + (i % 2) * 40, .1, 90 + i); }
  for (let i = 0; i < 18; i++) { const x = ((i * 130 - sc * 1.5 + 4000) % 2300) - 200; stroke(g, [[x, 1470], [x + 14, 1400 - K.rnd(i, 1) * 50]], 3, { seed: i, color: grey(.08), light: 0 }); }
  return {};
}

// ===== 6 · the sun crosses the sky three times =====
export function s6(g, lt) {
  const day = lt / (DURS[6] / 3), dp = day % 1, d = Math.floor(day);
  const arc = Math.sin(dp * Math.PI), br = .2 + .72 * arc;
  K.sky(g, br * .6 + .1, br * .88 + .08, 800);
  const sx = lerp(80, 1000, dp), sy = 700 - arc * 560;
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 380); sg.addColorStop(0, 'rgba(255,255,245,1)'); sg.addColorStop(.2, 'rgba(255,252,238,.7)'); sg.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = sg; g.fillRect(0, 0, FW, 900);
  g.fillStyle = grey(.99); g.beginPath(); g.arc(sx, sy, 44, 0, 7); g.fill();
  K.cloud(g, (lt * 190) % 1500 - 200, 300, 560, .9, .5 * arc + .1); K.cloud(g, (lt * 120 + 500) % 1500 - 200, 450, 460, .85, .4);
  K.ridge(g, 830, 120, 91, .52, { line: 1.6, bottom: 1000, fx: 230 }); K.haze(g, 830, 70, .8, .4);
  K.ground(g, 900, .42, .26);
  const hz = 900;
  form(g, [[470, hz + 2], [610, hz + 2], [1250, 1500], [-190, 1500]], { v: .66, line: 2, seed: 92 });
  // the long shadow of the day crosses the road
  const sh = (sx - 540) * .9;
  // tiny caravan on the road, marching toward the horizon
  const m = (lt * .22) % 1;
  for (let i = 0; i < 6; i++) { const q = clamp(m - i * .035) + 0, y = lerp(1300, hz + 20, ss(q * .98)), sc = lerp(70, 10, ss(q * .98)), x = 540 + (lerp(0, 0, q)) + (i % 2 ? 22 : -22) * (sc / 40); F(g, i === 0 ? ABRAO : i === 1 ? SARAI : i === 2 ? LO : SERVO, x, y, sc, 180, walkP(lt * 1.6 + i * .3, .8), lt); }
  g.fillStyle = `rgba(0,0,0,${.7 * (1 - arc) * (d >= 0 ? 1 : 0)})`; g.globalAlpha = .55 * (1 - arc); g.fillRect(0, 0, FW, FH); g.globalAlpha = 1;
}

// ===== 7 · Shechem, the oak of Moreh: someone was already there =====
export function s7(g, lt) {
  const u = lt / DURS[7], k = lerp(1.0, 1.14, ss(u));
  K.sky(g, .6, .9, 800); K.cloud(g, 300, 260, 520, .93, .4); K.cloud(g, 860, 340, 440, .92, .4);
  g.save(); camera(g, 640, 640, k, 0, 0);
  K.ridge(g, 780, 110, 101, .56, { line: 1.6, bottom: 1100, fx: 200 }); K.haze(g, 780, 60, .8, .35);
  K.ridge(g, 860, 70, 102, .42, { line: 1.8, bottom: 1100, fx: 150 });
  K.ground(g, 940, .46, .3);
  for (let i = 0; i < 30; i++) { const x = K.rnd(i, 5) * 1300 - 100, y = 960 + K.rnd(i, 6) * 360; stroke(g, [[x, y], [x + 8, y - 22 - K.rnd(i, 7) * 14]], 2.2, { seed: i, color: grey(.15), light: 0 }); stroke(g, [[x + 6, y], [x + 18, y - 18]], 2, { seed: i + 40, color: grey(.15), light: 0 }); }
  K.tent(g, 900, 970, 150, 100, .24, 33);
  // the oak: shade pool under it
  const gg = g.createRadialGradient(660, 1030, 0, 660, 1030, 380); gg.addColorStop(0, 'rgba(10,10,8,.55)'); gg.addColorStop(1, 'rgba(10,10,8,0)'); g.fillStyle = gg; g.beginPath(); g.ellipse(660, 1030, 380, 70, 0, 0, 7); g.fill();
  K.oak(g, 660, 1000, 800, .3, 7, 1, Math.sin(lt * 1.3) * 3);
  // the Canaanites already in the shade
  const turn = ss((lt - 2.8) / .8);
  const c1 = stand(E.calm, { headTurn: -.5 * turn }), c2 = stand(E.calm, { headTurn: -.45 * turn }); c2.aL = { fl: .6, abd: .1, el: 1.1, wr: 0, hand: 'relax' };
  F(g, CANANEU, 740, 1040, 82, -75, c1, lt); F(g, CANANEU2, 840, 1052, 78, -60, c2, lt); F(g, CANANEU, 960, 1034, 74, -80, stand(E.calm), lt);
  // Abrão comes in from the left and stops
  const xw = numAt(lt, [[0, -80], [3.0, 330]], ss), mv = lt < 3.0;
  const pa = mv ? walkS(lt * 1.0, .8, E.calm) : poseAt(lt, [[3.0, staffP(stand(E.worry))], [4.5, staffP(stand(E.worry, { headTurn: .45 }))]]);
  F(g, ABRAO, xw, 1050, 98, 80, pa, lt, { holdR: staff(.3) });
  if (lt > 1.4) { const xs = numAt(lt, [[1.4, -140], [4.2, 160]], ss); F(g, SARAI, xs, 1062, 94, 80, lt < 4.2 ? walkP(lt * 1.0 - .3, .75) : stand(E.worry), lt); }
  g.restore();
}

// ===== 8 · the land is promised: light on a face =====
export function s8(g, lt) {
  const u = lt / DURS[8], k = lerp(1.0, 1.1, ss(u));
  K.sky(g, .55, .9, 900);
  g.save(); camera(g, 540, 700, k, 0, 0);
  K.ridge(g, 880, 100, 111, .56, { line: 1.8, bottom: 1500 });
  K.ground(g, 1000, .46, .32);
  const bA = ss(lt / .6) * (.85 + .1 * Math.sin(lt * 4));
  K.beam(g, 600, -300, 560, 1010, 60, 260, bA);
  const pose = poseAt(lt, [[0, staffP(stand(E.calm, { nod: .05 }))], [.9, (() => { const p = staffP(stand(E.awe, { nod: -.3 })); p.aL = { fl: .9, abd: .5, el: .6, wr: -.2, hand: 'open' }; return p; })()]]);
  const r = F(g, ABRAO, 520, 1060, 104, 55, pose, lt, { holdR: staff(.3) });
  g.restore();
  const h = headOf(r), c = cpt(540, 700, k)(h[0], h[1]);
  return { flash: lt < .1 };
}

// ===== 9 · an altar, not a tower =====
export function s9(g, lt) {
  const u = lt / DURS[9];
  K.sky(g, .5, .84, 760);
  g.save(); g.globalAlpha = .26 * (1 - ss(u / .75));              // double exposure: the tower of Babel, fading
  const tx = 330, ty = 600;
  for (let i = 0; i < 6; i++) { const w = 330 - i * 48, h = 70; form(g, rectPts(tx - w / 2, ty - (i + 1) * h, w, h), { v: .4 + i * .02, line: 2.4, seed: 120 + i, hatch: .3 }); }
  for (let i = 0; i < 12; i++) stroke(g, [[tx - 170 + i * 28, ty], [tx - 40 + i * 7, ty - 430]], 1.2, { seed: 140 + i, alpha: .5 });
  g.restore();
  K.ridge(g, 640, 100, 121, .5, { line: 1.8, bottom: 1500 });
  K.ground(g, 720, .36, .2);
  for (let i = 0; i < 14; i++) K.rock(g, K.rnd(i, 1) * 1000 + 40, 900 + K.rnd(i, 2) * 420, 40 + K.rnd(i, 3) * 60, 24 + K.rnd(i, 4) * 30, .28, 130 + i);
  const n = clamp(Math.floor(1 + lt / 0.62), 1, 6);
  K.altarStones(g, 640, 940, n, .5, 150);
  // two hands set the last stone, coming from the bottom-left
  const p = (lt % .62) / .62, kk = ss(p), hx = lerp(260, 560 + n * 8, kk), hy = lerp(1300, 940 - Math.min(5, n) * 34 - 50, kk);
  g.save();
  const sleeve = [[hx - 190, 1500], [hx - 80, hy + 10], [hx - 20, hy - 8], [hx + 10, hy + 38], [hx - 66, hy + 96], [hx - 260, 1500]];
  form(g, catmull(sleeve, true, 4), { v: .86, line: 2.6, grad: .14, seed: 161, shade: 8, hatch: .15 });
  form(g, catmull([[hx - 24, hy - 8], [hx + 36, hy - 22], [hx + 84, hy + 4], [hx + 74, hy + 36], [hx + 20, hy + 52], [hx - 20, hy + 38]], true, 4), { v: .62, line: 2.4, grad: .14, seed: 162, shade: 6 });
  for (let i = 0; i < 4; i++) stroke(g, [[hx + 40 + i * 10, hy - 18 + i * 4], [hx + 80 + i * 6, hy + 4 + i * 10]], 3, { seed: 165 + i, color: grey(.3) });
  const stoneY = hy - 6;
  if (p < .96) form(g, catmull([[hx - 10, stoneY - 18], [hx + 40, stoneY - 40], [hx + 96, stoneY - 20], [hx + 98, stoneY + 8], [hx + 30, stoneY + 20]], true, 4), { v: .5, line: 2.4, grad: .14, seed: 170, shade: 8, hatch: .3 });
  g.restore();
  // a small soft glow on the top stone
  const gl = g.createRadialGradient(640, 940 - Math.min(5, n) * 30, 0, 640, 940 - Math.min(5, n) * 30, 140); gl.addColorStop(0, `rgba(255,248,225,${.4 * ss((lt - 1.5) / 1.5)})`); gl.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = gl; g.fillRect(380, 560, 520, 500);
}

// ===== 10 · Bethel: an altar at sunset, a man calling on the Lord =====
export function s10(g, lt) {
  const u = lt / DURS[10], k = lerp(1.0, 1.1, ss(u));
  K.sky(g, .46, .94, 850);
  const sx = 700, sy = 780;
  g.save(); camera(g, 600, 800, k, 0, 0);
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 640); sg.addColorStop(0, 'rgba(255,255,248,1)'); sg.addColorStop(.1, 'rgba(255,252,240,.95)'); sg.addColorStop(.35, 'rgba(255,245,220,.5)'); sg.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = sg; g.fillRect(-200, 0, 1500, 1200);
  g.fillStyle = grey(.99); g.beginPath(); g.arc(sx, sy, 70, 0, 7); g.fill();
  K.cloud(g, 300 + lt * 6, 380, 640, .7, .45); K.cloud(g, 900 + lt * 4, 520, 520, .75, .4);
  K.ridge(g, 880, 110, 131, .24, { line: 1.8, bottom: 1500, fx: 190 });
  K.ground(g, 980, .2, .12);
  K.altarStones(g, 700, 1004, 6, .26, 160);
  const gl = g.createRadialGradient(700, 880, 0, 700, 880, 130 + 12 * Math.sin(lt * 3)); gl.addColorStop(0, 'rgba(255,248,225,.55)'); gl.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = gl; g.fillRect(500, 700, 400, 400);
  sil(g, .7, t => {
    const arms = poseAt(lt, [[0, staffP(stand(E.calm))], [1.6, (() => { const p = stand(E.up, { nod: -.28, lean: -.04 }); p.aL = { fl: 2.4, abd: .55, el: .35, wr: 0, hand: 'open' }; p.aR = { fl: 2.35, abd: .6, el: .35, wr: 0, hand: 'open' }; return p; })()]]);
    drawFigure(t, ABRAO, { x: 460, ground: 1000, scale: 92, yaw: 90, pose: arms, t: lt });
    drawFigure(t, SARAI, { x: 290, ground: 1020, scale: 80, yaw: 90, pose: poseAt(lt, [[0, stand(E.calm)], [2.2, kneel(E.tender)]]), t: lt });
    drawFigure(t, LO, { x: 170, ground: 1030, scale: 78, yaw: 90, pose: poseAt(lt, [[0, stand(E.calm)], [2.6, kneel(E.tender)]]), t: lt });
  });
  g.restore();
}

// ===== 11 · south, the land losing its colour =====
export function s11(g, lt) {
  const u = lt / DURS[11];
  K.sky(g, .7, .93, 800);
  const sx = 520, sy = 150;
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 420); sg.addColorStop(0, 'rgba(255,255,250,1)'); sg.addColorStop(.3, 'rgba(255,254,244,.5)'); sg.addColorStop(1, 'rgba(255,252,240,0)'); g.fillStyle = sg; g.fillRect(0, 0, FW, 700);
  const sc = lt * 190;
  g.save(); g.translate(-(sc * .25) % 300, 0); K.ridge(g, 700, 90, 141, .74, { line: 1.4, x0: -400, x1: FW + 700, bottom: 1100, fx: 220 }); g.restore();
  g.save(); g.translate(-(sc * .5) % 400, 0); K.ridge(g, 830, 80, 142, .62, { line: 1.6, x0: -400, x1: FW + 700, bottom: 1100, fx: 170 }); g.restore();
  K.ground(g, 940, .66, .5);
  for (let i = 0; i < 10; i++) { const x = ((K.rnd(i, 3) * 1500 - sc * .9) % 1500 + 1500) % 1500 - 180, y = 1010 + K.rnd(i, 4) * 220; K.rock(g, x, y, 40 + K.rnd(i, 5) * 40, 20 + K.rnd(i, 6) * 18, .46, 170 + i); }
  caravan(g, lt, { s: 66, gy: 1040, ph: lt * 1.1, spd: 0, k: 1, x0: 40 + lt * 36 });
  for (let i = 0; i < 3; i++) { const x = ((i * 700 - sc * 1.6 + 4000) % 2200) - 300; K.rock(g, x, 1470, 240, 110, .22, 190 + i); }
}

// ===== 12 · the same valley, repainted dry =====
export function s12(g, lt) {
  K.sky(g, .9, .97, 800);
  const sx = 700, sy = 210;
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 520); sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(.25, 'rgba(255,255,252,.8)'); sg.addColorStop(1, 'rgba(255,255,250,0)'); g.fillStyle = sg; g.fillRect(0, 0, FW, 900);
  g.fillStyle = grey(1); g.beginPath(); g.arc(sx, sy, 60, 0, 7); g.fill();
  K.ridge(g, 780, 110, 101, .8, { line: 1.8, bottom: 1100, fx: 200 }); K.haze(g, 790, 60, .94, .5);
  K.ridge(g, 860, 70, 102, .72, { line: 1.8, bottom: 1100, fx: 150 });
  K.ground(g, 940, .78, .56);
  for (let i = 0; i < 40; i++) { const x = K.rnd(i, 5) * 1100 - 10, y = 960 + K.rnd(i, 6) * 400, w = 20 + K.rnd(i, 7) * 90; stroke(g, [[x, y], [x + w * .5, y + 6 + K.rnd(i, 8) * 8], [x + w, y + 2]], 2, { seed: i, alpha: .6, color: grey(.2) }); }
  K.tent(g, 900, 972, 150, 100, .46, 33);
  K.oak(g, 660, 1000, 800, .26, 7, 0);                                        // bare: the oak of Moreh
  // wind-blown dust
  for (let i = 0; i < 4; i++) K.dust(g, ((lt * 160 + i * 330) % 1500) - 200, 990 + i * 40, 150, .3);
  K.rock(g, 200, 1060, 90, 40, .6, 230); K.rock(g, 340, 1120, 40, 18, .55, 231);
}

// ===== 13 · the crossroads: where would he go? =====
export function s13(g, lt) {
  const u = lt / DURS[13], k = lerp(1.0, 1.12, ss(u));
  K.sky(g, .14, .5, 800);
  for (let i = 0; i < 18; i++) K.star(g, K.rnd(i, 1) * FW, K.rnd(i, 2) * 420, 2 + K.rnd(i, 3) * 2.5, clamp((lt - .5 - i * .08) * 1.5) * (.7 + .3 * Math.sin(lt * 3 + i)), .92);
  g.save(); camera(g, 540, 880, k, 0, 0);
  const hz = 700;
  const glow = g.createLinearGradient(0, hz - 140, 0, hz + 10); glow.addColorStop(0, 'rgba(255,214,170,0)'); glow.addColorStop(1, 'rgba(255,214,170,.55)'); g.fillStyle = glow; g.fillRect(-100, hz - 140, FW + 200, 160);
  K.ridge(g, hz + 20, 80, 151, .26, { line: 1.8, bottom: 1100, fx: 190 });
  K.ground(g, hz + 40, .32, .16);
  // three roads open out of the crossing
  form(g, [[470, hz + 42], [520, hz + 42], [560, 1150], [380, 1500], [-100, 1500], [-100, 1330], [380, 1000]], { v: .5, line: 2.2, seed: 161 });
  form(g, [[535, hz + 40], [545, hz + 40], [760, 1480], [330, 1480]], { v: .56, line: 2.2, seed: 162 });
  form(g, [[560, hz + 42], [620, hz + 42], [1180, 1330], [1180, 1500], [700, 1500], [620, 1100]], { v: .5, line: 2.2, seed: 163 });
  for (let i = 0; i < 14; i++) K.rock(g, K.rnd(i, 1) * 1100, 980 + K.rnd(i, 2) * 480, 30 + K.rnd(i, 3) * 50, 16 + K.rnd(i, 4) * 24, .16, 180 + i);
  const look = numAt(lt, [[0, 0], [1.2, -.55], [2.4, -.55], [3.4, .55], [4.4, .55], [5.45, 0]]);
  const pa = staffP(stand(E.worry, { headTurn: look })); const ps = stand(E.sad, { headTurn: look * .6, nod: .1 });
  F(g, ABRAO, 470, 1130, 96, 180, pa, lt, { holdR: staff(.2) });
  F(g, SARAI, 620, 1140, 92, 180, ps, lt);
  g.restore();
}

export const SHOTS = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14];
