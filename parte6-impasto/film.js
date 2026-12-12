// Parte 6 "Abrão" (Gn 12:1-10), Impasto Oil Painting. One world repainted by the knife: grey Harã -> colour wave on the road -> bleached famine.
import { Impasto, Strokes, hex, shade } from './engine/impasto.js';
import { DURS, T0, DUR, FALAS, TELAS, TITLE_IN, cues } from './story.js';
import * as PL from './plates.js';
import { person, ribbon, bez, stars, motes } from './fig.js';
import { clamp, lerp, ss, seg, eo, eio, back, hash } from './common.js';
import { KNIFE, BRUSH, DAB, LINE } from './engine/impasto.js';

const NEVER = 1e6, W = 1080, H = 1920;
const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const TR = (x, y) => [1, 0, 0, 1, x, y];
const key = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) { const [t0, v0, e] = ks[i], [t1, v1] = ks[i + 1]; if (t < t1) { const k = (e || eio)((t - t0) / (t1 - t0)); return lerp(v0, v1, k); } } return ks[ks.length - 1][1]; };
const lin1 = x => x;
const CUES = cues();

let E, dyn, PLT = {}, sub, hdr, titles = {};
const BUILD = {
  night: () => PL.buildNight(), faceBg_night: () => PL.buildBackdrop('night'), faceBg_dawn: () => PL.buildBackdrop('dawn'), faceBg_gold: () => PL.buildBackdrop('gold'),
  face: () => PL.buildFace(), hara: () => PL.buildHara(), road: () => PL.buildRoad(), caravan: () => PL.buildCaravan(), siq: () => PL.buildSiquem(false), siqDry: () => PL.buildSiquem(true),
  stLow: () => PL.buildStoneLow(), stA: () => PL.buildStoneUp(true), stB: () => PL.buildStoneUp(false), betel: () => PL.buildBetel(), cross: () => PL.buildCross(),
};
const SIZE = { night: [PL.NS.w, PL.NS.h], faceBg_night: [1300, 2200], faceBg_dawn: [1300, 2200], faceBg_gold: [1300, 2200], face: [PL.FACE.w, PL.FACE.h], hara: [PL.HR.w, PL.HR.h], road: [PL.RD.w, PL.RD.h], caravan: [PL.CV.w, PL.CV.h], siq: [PL.SQ.w, PL.SQ.h], siqDry: [PL.SQ.w, PL.SQ.h], stLow: [PL.ST.w, PL.ST.h - PL.ST.y0], stA: [PL.ST.w, PL.ST.y0 + 60], stB: [PL.ST.w, PL.ST.y0 + 60], betel: [PL.BT.w, PL.BT.h], cross: [PL.CR.w, PL.CR.h] };
const get = k => PLT[k] || (PLT[k] = (() => { const b = BUILD[k](); return { b: E.batch(b.strokes.data()), tex: E.texture(b.ref.ctx.canvas), w: SIZE[k][0], h: SIZE[k][1] }; })());

export async function setup(canvas) {
  await document.fonts.load('italic 600 100px "Cormorant Garamond"'); await document.fonts.load('600 40px "Cormorant Garamond"'); await document.fonts.load('600 30px "Cormorant SC"');
  E = new Impasto(canvas, { W, H, ss: +(new URLSearchParams(location.search).get('ss') || 1.5) }); dyn = new Strokes(8192);
  const css = (el, s) => { el.style.cssText = s; document.body.appendChild(el); return el; };
  hdr = css(document.createElement('div'), 'position:fixed;left:0;width:1080px;top:104px;text-align:center;font:600 30px "Cormorant SC",serif;letter-spacing:.2em;color:#f6e2b0;text-shadow:0 2px 6px rgba(10,6,20,.8)'); hdr.style.cssText += ';left:240px;width:600px;padding:6px 0;background:rgba(20,13,30,.5);border-radius:8px;font-size:26px'; void (0);
  hdr.textContent = 'DA CRIAÇÃO À CRUZ · PARTE 6';
  sub = css(document.createElement('div'), 'position:fixed;left:60px;width:960px;top:1296px;text-align:center;font:700 54px/1.14 "Cormorant Garamond",serif;color:#fff4dc;opacity:0');
  const inner = document.createElement('span'); inner.style.cssText = 'display:inline-block;padding:12px 30px 16px;background:rgba(20,13,30,.58);border-radius:10px;text-shadow:0 2px 4px rgba(0,0,0,.6)'; sub.appendChild(inner); sub.inner = inner;
  window.DUR = DUR;
  window.TEXTS = t => {
    const out = [{ id: 'hdr', text: hdr.textContent, x0: 60, y0: 100, x1: 1020, y1: 150, pass: true }];
    const c = CUES.find(c => t >= c.t0 && t < c.t1); if (c) out.push({ id: 'sub' + c.t0, text: c.text, x0: 60, y0: 1296, x1: 1020, y1: 1420 });
    const i = sceneIdx(t), tin = T0[i] + TITLE_IN[i];
    if (t >= tin && t < T0[i] + DURS[i] - .05) out.push({ id: 'tit' + i, text: TELAS[i].replace(/\|/g, ' '), x0: 100, y0: 250, x1: 980, y1: 700 });
    return out;
  };
  return frame;
}
const sceneIdx = t => { let i = 0; while (i < T0.length - 1 && t >= T0[i + 1] - 1e-6) i++; return i; };

// ---- helpers
function plate(pl, o) {
  const M = o.M || [1, 0, 0, 1, 0, 0], Mu = mul(M, TR(-(pl.ox || 0), -(pl.oy || 0)));
  const inTrans = o.appear !== undefined && o.t < o.appear + (o.appDur ?? .6) + 1.2;
  const ua = o.appear === undefined ? 1 : seg(o.t, o.appear + .5, o.appear + 1.2);
  if (!o.noUnder && ua > 0) E.under(pl.tex, pl.w, pl.h, { ...o, M: Mu, alpha: (o.alpha ?? 1) * ua });
  E.draw(pl.b, { ...o, M, appear: inTrans ? o.appear : -1e6, appDur: .16 });
}
const flush = o => { if (dyn.n) E.drawNow(dyn.data(), o); dyn.clear(); };
const MIR = w => [-1, 0, 0, 1, w, 0];

const POST = {
  night: { expo: 1.08, sat: 1.08, contrast: 1.05, vig: .34, spec: .26, lift: [.01, .01, .035], amb: .9 },
  grey: { expo: 1.04, sat: 1, contrast: 1.04, vig: .32, spec: .3, lift: [.015, .02, .03] },
  dawn: { expo: 1.04, sat: 1.1, contrast: 1.04, vig: .26, spec: .24 },
  warm: { expo: 1.04, sat: 1.1, contrast: 1.05, vig: .25, spec: .24 },
  noon: { expo: 1.1, sat: 1.12, contrast: 1.04, vig: .2, spec: .2, lightCol: [1, .98, .92] },
  dusk: { expo: 1.0, sat: 1.15, contrast: 1.08, vig: .3, spec: .3, lift: [.02, .0, .02] },
  dry: { expo: 1.1, sat: .72, contrast: .96, vig: .22, spec: .18, lift: [.05, .045, .03] },
};

let curScene = -1;
function frame(t) {
  t = clamp(t, 0, DUR - 1e-4);
  const i = sceneIdx(t), s = t - T0[i], d = DURS[i];
  if (new URLSearchParams(location.search).get('poster')) return poster();
  E.begin();
  const post = SCENES[i](t, s, d) || POST.dawn;
  // rain-free; titles knife-laid over the world
  const tin = TITLE_IN[i];
  if (s >= tin) {
    const k = i * 1 + 'T'; if (!titles[k]) { const b = PL.buildTitle(TELAS[i].split('|'), 10 + i); titles[k] = { b: E.batch(b.strokes.data()), tex: E.texture(b.ref.ctx.canvas), w: b.w, h: b.h }; }
    const out = 1 - ss(seg(s, d - .32, d - .02));
    plate(titles[k], { t, cam: { x: W / 2, y: H / 2, zoom: 1 }, M: TR(0, 250), grey: 0, appear: T0[i] + tin, appDur: .9, alpha: out, noUnder: true, hgt: 1.1 });
  }
  E.finish(post);
  // DOM
  const c = CUES.find(c => t >= c.t0 && t < c.t1);
  if (c) { sub.inner.textContent = c.text; sub.style.opacity = Math.min(1, (t - c.t0) / .2, (c.t1 - t) / .2); } else sub.style.opacity = 0;
}

// ======================= SCENES =======================
const FACEM = { x: 0, y: 0 };   // face plate drawn in world coords; backdrops shifted to cover
const BGM = TR(-100, -200);
function faceScene(t, s, d, { bg, cam, M = [1, 0, 0, 1, 0, 0], eye, grade, fx }) {
  const o = { t, cam, grey: 0, reveal: -NEVER };
  plate(get('faceBg_' + bg), { ...o, M: BGM });
  fx && fx.back && fx.back(o);
  plate(get('face'), { ...o, M });
  eyes(o, M, eye);
  fx && fx.front && fx.front(o, M);
  return grade;
}
function eyes(o, M, e) { PL.eyes(dyn, e); flush({ ...o, M, run: .2 }); }

const SCENES = [
  // 0 · the call: tight on the eyes, gold light crosses, pull back
  (t, s, d) => faceScene(t, s, d, {
    bg: 'night',
    cam: { x: 550 + 8 * Math.sin(s * .8), y: key(s, [[0, 700], [1.5, 700], [5.4, 840]]), zoom: key(s, [[0, 2.35, lin1], [1.4, 2.2], [5.45, 1.1]]) },
    eye: { open: 1 - .75 * (ss(seg(s, 3.0, 3.18)) - ss(seg(s, 3.2, 3.4))), look: [Math.sin(s * .9) * .15, -.2], glint: ss(seg(s, .3, 1.2)) },
    grade: POST.night,
    fx: {
      back: o => { stars(dyn, t, { x0: -80, x1: 1180, y0: -180, y1: 260, n: 40, all: 1, seed: 9, size: 1.3 }); flush({ ...o, M: BGM }); },
      front: (o, M) => { ribbon(dyn, u => bez([760, -380], [820, 40], [330, 330], [468, 636], u), t, T0[0] - 1.0, 1.5, { wid: 44, n: 26, hold: 3.2, fade: 1.2, seed: 1, cols: ['#ffd45a', '#f6a828', '#fff0b0', '#f0b838'] }); flush({ ...o, M: [1, 0, 0, 1, 0, 0], grey: 0, run: .4 }); }
    }
  }),
  // 1 · Harã: grey; the gold word arrives, Abrão's robe turns colour
  (t, s, d) => {
    const cam = { x: key(s, [[0, 790], [d, 650]]), y: 1300, zoom: key(s, [[0, 1.0], [d, 1.12]]) }, o = { t, cam, grey: 1, reveal: NEVER, tint: [.93, .98, 1.08] };
    plate(get('hara'), o);
    person(dyn, 1130, 1892, 470, { who: 'sarai', f: -1, seed: 3, bow: .01 * Math.sin(s * .9), hands: 'front' }); flush({ ...o, run: .2 });
    const tr = T0[1] + 3.55;
    person(dyn, 520, 1772, 430, { who: 'abrao', f: 1, seed: 1, bow: .035 + .01 * Math.sin(s * 1.1), hands: 'front', staffHand: 1, rev: 0 });
    flush({ ...o, grey: 1, reveal: tr, revDur: .6, run: .2 });
    ribbon(dyn, u => bez([1080, 420], [1000, 800], [640, 1000], [530, 1470], u), t, T0[1] + 2.2, 1.5, { wid: 90, n: 24, hold: 1.6, fade: .8, seed: 2 }); flush({ t, cam, grey: 0, run: .4 });
    return POST.grey;
  },
  // 2 · the road: colour is re-laid by the knife from our feet to the horizon (crane up)
  (t, s, d) => {
    const cam = { x: 780, y: key(s, [[0, 2680], [d, 1580]]), zoom: key(s, [[0, 1.05], [d, .94]]) }, rv = T0[2] + .35, o = { t, cam, grey: 1, reveal: rv, revDur: .4, revC: [750, PL.RD.h, 880], tint: [.93, .98, 1.08] };
    plate(get('road'), o);
    const k = ss(seg(s, 0, d)), y = lerp(3020, 2140, k), x = PL.roadX(y) + 30, h = lerp(250, 120, k);
    const ab = person(dyn, x, y, h, { who: 'abrao', f: 1, phase: s * 5.2, walk: 1, seed: 1, staffHand: 1, rev: 0 }); flush({ ...o, grey: 0, run: .2 });
    return s < 4 ? POST.dawn : POST.warm;
  },
  // 3 · the promise: stars light one by one over two small figures; the blessing ribbon sweeps down
  (t, s, d) => {
    const cam = { x: 650, y: key(s, [[0, 1180], [d, 2160]]), zoom: key(s, [[0, 1.0], [d, 1.09]]) }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('night'), o);
    stars(dyn, s, { x0: 0, x1: PL.NS.w, y0: 120, y1: 2280, n: 150, t0: .4, dur: 5.2, seed: 5, size: 1.1 }); flush({ ...o, run: .2 });
    ribbon(dyn, u => bez([-60, 700], [500, 360], [1000, 1300], [610, 2470], u), t, T0[3] + 4.9, 2.2, { wid: 130, n: 34, hold: 6, fade: 1, seed: 3, cols: ['#ffd45a', '#f6a828', '#fff0b0', '#f0b838', '#ffe27a'] }); flush({ ...o, run: .4 });
    const up = ss(seg(s, 5.2, 6.5));
    person(dyn, 610, 2780, 280, { who: 'abrao', f: 1, seed: 1, raise: up * .35, rim: '#ffd37a', hands: 'front', staffHand: 1 }); person(dyn, 700, 2790, 255, { who: 'sarai', f: 1, seed: 3, rim: '#ffd37a', hands: 'front' }); flush({ ...o, run: .2 });
    return POST.night;
  },
  // 4 · "75": the face, eyes close, the staff is lifted
  (t, s, d) => {
    const dip = Math.sin(clamp((s - 1.55) / .45) * Math.PI) * 40, up = ss(seg(s, 2.0, 3.3));
    return faceScene(t, s, d, {
      bg: 'dawn', cam: { x: 540, y: 960, zoom: key(s, [[0, 1.2], [d, 1.42]]) },
      eye: { open: 1 - ss(seg(s, .5, .9)) + ss(seg(s, 2.3, 2.6)) * 1 - 0, look: [.2, .1], tired: .4 * (1 - up) },
      grade: POST.dawn,
      fx: { front: (o, M) => { const y1 = lerp(1560 + dip, 150, up); dyn.push({ x: 960, y: (y1 + 1800) / 2, ang: Math.PI / 2 - .02, len: 1800 - y1, wid: 34, c: hex('#5a3a22'), c2: hex('#8a5a34'), seed: 8, type: KNIFE, hgt: 1.1 }); dyn.push({ x: 950, y: y1 - 10, ang: 0, len: 70, wid: 44, c: hex('#7a5030'), seed: 9, type: DAB, hgt: 1.1 }); dyn.push({ x: 960, y: 1090 + (y1 > 900 ? 0 : -60) + (1 - up) * 500, ang: 0, len: 70, wid: 76, c: hex('#8a583a'), seed: 10, type: DAB }); flush({ ...o, run: .2 }); } }
    });
  },
  // 5 · departure: backlit caravan walks toward the sunrise
  (t, s, d) => {
    const cam = { x: 560 + 153 * s, y: 1130, zoom: 1.0 }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('caravan'), o);
    const crew = [['abrao', 640, 400, 1, 0], ['sarai', 500, 360, 2, .6], ['lo', 370, 340, 3, 1.1], ['servo1', 240, 350, 4, 1.7], ['servo2', 110, 335, 5, .3], ['servo3', -20, 345, 6, 2.1], ['servo1', -150, 330, 7, 2.6], ['servo2', -280, 340, 8, 1.4]];
    crew.forEach(([who, x0, h, sd, ph]) => { const x = x0 + 170 * s + 360, y = 1700 + (sd % 3) * 14 - 30; if (x < 410) return; person(dyn, x, y, h, { who, f: 1, phase: s * 5 + ph, walk: 1, seed: sd, sil: '#25162a', rim: '#ffcf78', alpha: ss(seg(x, 410, 520)), staffHand: 1, staff: who === 'abrao' }); });
    flush({ ...o, run: .2 });
    motes(dyn, t, { x0: cam.x - 540, x1: cam.x + 540, y0: 700, y1: 1700, n: 26, seed: 3 }); flush({ ...o, run: .2 });
    return POST.warm;
  },
  // 6 · three days in three cuts: dawn, noon, dusk on the same road
  (t, s, d) => {
    const k = Math.min(2, Math.floor(s / (d / 3))), l = s - k * d / 3, A = [
      { cam: { x: 700 + l * 40, y: 2600 - l * 80, zoom: 1.25 }, M: [1, 0, 0, 1, 0, 0], sun: [260, 1420], g: POST.dawn, sc: 1 },
      { cam: { x: 1000 - l * 90, y: 2150 - l * 40, zoom: 1.5 }, M: [1, 0, 0, 1, 0, 0], sun: [1120, 520], g: POST.noon, sc: 1.7 },
      { cam: { x: 760 + l * 30, y: 1900 - l * 60, zoom: 1.0 }, M: MIR(PL.RD.w), sun: [1180, 1470], g: POST.dusk, sc: 1.2 },
    ][k], o = { t, cam: A.cam, M: A.M, grey: 0, reveal: -NEVER };
    plate(get('road'), o);
    dyn.push({ x: A.sun[0], y: A.sun[1], ang: 0, len: 340, wid: 340, c: hex('#fff0b8'), c2: hex('#ffd060'), seed: 77 + k, type: DAB, hgt: 1.3, alpha: .9 });
    dyn.push({ x: A.sun[0], y: A.sun[1], ang: 0, len: 520, wid: 520, c: hex('#ffe08a'), seed: 80 + k, type: DAB, hgt: .5, alpha: .3 });
    flush({ ...o, run: .2 });
    for (let j = 0; j < 7; j++) { const y = 3000 - j * 190 - l * 60 - k * 40, h = 160 - j * 14; person(dyn, PL.roadX(y) + 20 - (j % 2) * 40, y, h * A.sc * .75, { who: ['abrao', 'sarai', 'lo', 'servo1', 'servo2', 'servo3', 'servo1'][j], f: 1, phase: s * 5 + j, walk: 1, seed: j + 1, staffHand: 1, staff: j === 0, alpha: 1 }); }
    flush({ ...o, run: .2 });
    return A.g;
  },
  // 7 · Siquém: the oak; people are already here
  (t, s, d) => {
    const cam = { x: 700, y: 1330, zoom: key(s, [[0, 1.0], [d, 1.12]]) }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('siq'), o);
    const ax = key(s, [[0, 90], [5.2, 470, eo]]), wk = 1 - ss(seg(s, 4.6, 5.4));
    person(dyn, 560, 1880, 380, { who: 'cana1', f: 1, seed: 11, bow: .02 * Math.sin(s * .8), hands: 'front' });
    person(dyn, 930, 1900, 400, { who: 'cana2', f: -1, seed: 12, bow: .015, hands: 'front' }); person(dyn, 1150, 1760, 230, { who: 'cana3', f: -1, seed: 13, hands: 'front' });
    person(dyn, ax, 1962, 440, { who: 'abrao', f: 1, phase: s * 4.2, walk: wk, seed: 1, staffHand: 1 }); flush({ ...o, run: .2 });
    return POST.noon;
  },
  // 8 · second promise: the face looks up, gold light passes (mirrored, low angle, tilted)
  (t, s, d) => faceScene(t, s, d, {
    bg: 'gold', M: MIR(PL.FACE.w), cam: { x: 520, y: key(s, [[0, 900], [d, 760]]), zoom: key(s, [[0, 1.15], [d, 1.32]]), rot: -.07 },
    eye: { open: 1, look: [.6, -1], glint: ss(seg(s, .8, 1.6)) }, grade: POST.warm,
    fx: { back: o => { ribbon(dyn, u => bez([-300, -100], [200, 100], [700, 160], [1250, 600], u), t, T0[8] + .2, 1.8, { wid: 170, n: 26, hold: 3, fade: 1, seed: 6, cols: ['#ffd45a', '#fff0b0', '#f6b030'] }); flush({ ...o, M: BGM, run: .4 }); }, front: (o, M) => { const g = ss(seg(s, .8, 1.8)); for (let k = 0; k < 7; k++) dyn.push({ x: 380 + k * 55 + hash(k) * 30, y: 360 + Math.abs(k - 3) * 22 + 130, ang: -.3, len: 70, wid: 26, c: hex('#ffd45a'), seed: 300 + k, type: KNIFE, alpha: .5 * g, hgt: 1.3 }); flush({ ...o, M: MIR(PL.FACE.w), run: .3 }); } }
  }),
  // 9 · not a tower: an altar. Hands stack stones; the ziggurat is scraped out of the sky
  (t, s, d) => {
    const cam = { x: 650, y: key(s, [[0, 1480], [d, 1130]]), zoom: key(s, [[0, 1.18], [d, .92]]) }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('stA'), o);
    plate(get('stB'), { ...o, appear: T0[9] + 1.9, appDur: .16 });
    plate(get('stLow'), { ...o, M: TR(0, PL.ST.y0) });
    const bx = 650, by = 1700, st = [[-90, 0, 120, 58], [90, 0, 112, 54], [0, -52, 120, 54], [-46, -104, 96, 46], [46, -104, 90, 44]];
    st.forEach(([dx, dy, w, h], i) => {
      const ta = .25 + i * .62, p = seg(s, ta, ta + .5); if (p <= 0 && s < ta) return;
      const from = [i % 2 ? 560 : -250 + 0, 1380 - 80];
      const fx = i % 2 ? bx + 520 : bx - 520, tx = bx + dx, ty = by + dy;
      const q = eo(p), x = lerp(fx, tx, q), y = lerp(by - 260, ty, q) - Math.sin(q * Math.PI) * 160 * (1 - q * .2) + Math.sin(q * Math.PI) * 0;
      const c = [['#8e7c80', '#6a5860'], ['#9a8a86', '#74645f'], ['#847278', '#5e4e56']][i % 3];
      dyn.push({ x: x, y: y + 12, ang: 0, len: w * 1.2, wid: h * 1.4, c: hex('#2a1a1c'), seed: 200 + i, type: DAB, alpha: .4 * q, hgt: .3 });
      dyn.push({ x, y, ang: (i - 2) * .05 * q, len: w, wid: h * 1.2, c: hex(c[0]), c2: hex(c[1]), seed: 210 + i, type: DAB, hgt: 1.3 });
      dyn.push({ x: x - w * .18, y: y - h * .28, ang: -.1, len: w * .5, wid: h * .36, c: hex('#d8c4b0'), seed: 220 + i, type: KNIFE, alpha: .55, hgt: 1.2 });
      // the hand carrying it
      if (p < 1) { const hx = x + (i % 2 ? 60 : -60), hy = y - 40; dyn.push({ x: (hx + (i % 2 ? 1000 : 300)) / 2 + (i % 2 ? 300 : -300) * 0, y: hy - 30, ang: Math.atan2(-30, (i % 2 ? 1 : -1) * 200) * 0 + (i % 2 ? Math.PI : 0), len: 560, wid: 100, c: hex('#a8512f'), c2: hex('#7c3a22'), seed: 230 + i, type: KNIFE, taper: .3, hgt: 1.0, x: hx + (i % 2 ? 280 : -280) }); dyn.push({ x: hx, y: hy, ang: 0, len: 96, wid: 84, c: hex('#8a583a'), seed: 240 + i, type: DAB, hgt: 1.1 }); }
    });
    flush({ ...o, run: .2 });
    return POST.warm;
  },
  // 10 · Betel: arms raised at the altar at sunset; the light drops to a grazing angle at the peak
  (t, s, d) => {
    const cam = { x: 650, y: key(s, [[0, 1930], [d, 1700]]), zoom: key(s, [[0, 1.0], [d, 1.1]]) }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('betel'), o);
    const up = ss(seg(s, 1.2, 2.6)), [ax, ay] = PL.BT.altar;
    person(dyn, ax - 360, ay + 30, 560, { who: 'abrao', f: 1, seed: 1, raise: up, sil: '#2a1430', rim: '#ffc070', staff: false }); flush({ ...o, run: .2 });
    const gl = ss(seg(s, 1.8, 3)) * (.85 + .15 * Math.sin(s * 3));
    dyn.push({ x: ax, y: ay - 150, ang: 0, len: 70, wid: 40, c: hex('#ffe9a0'), c2: hex('#ffc860'), seed: 31, type: DAB, hgt: 1.2, alpha: .9 * gl }); dyn.push({ x: ax, y: ay - 150, ang: 0, len: 200, wid: 120, c: hex('#ffd078'), seed: 32, type: DAB, hgt: .3, alpha: .16 * gl }); flush({ ...o, run: .2 });
    const rk = ss(seg(s, 2.0, 3.0)) * (1 - ss(seg(s, 4.0, 5.6)));
    return { ...POST.dusk, light: [-.4 - .5 * rk, -.4 + .25 * rk, .8 - .62 * rk], norm: 3.2 + 2.4 * rk, spec: .3 + .2 * rk };
  },
  // 11 · south: the caravan, colour draining (road mirrored, tight)
  (t, s, d) => {
    const M = MIR(PL.RD.w), cam = { x: key(s, [[0, 600], [d, 780]]), y: key(s, [[0, 2200], [d, 1950]]), zoom: key(s, [[0, 1.1], [d, 1.0]]) }, o = { t, cam, M, grey: 0, reveal: -NEVER };
    plate(get('road'), o);
    for (let j = 0; j < 6; j++) { const y = 2900 - j * 150 - s * 70, h = 200 - j * 14; person(dyn, PL.roadX(y) + 10 - (j % 2) * 40, y, h, { who: ['abrao', 'sarai', 'lo', 'servo1', 'servo2', 'servo3'][j], f: 1, phase: s * 4.2 + j, walk: 1, seed: j + 1, staffHand: 1, staff: j === 0, bow: .02 }); }
    flush({ ...o, run: .2 });
    const k = ss(seg(s, 0, d)); return { ...POST.dry, sat: lerp(.95, .7, k), expo: 1.04, lift: [.03 * k, .025 * k, .01] };
  },
  // 12 · famine: the same valley painted over, bleached and bare (after a beat of silence)
  (t, s, d) => {
    const cam = { x: 700, y: 1330, zoom: 1.12 }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('siq'), o);
    person(dyn, 560, 1880, 380, { who: 'cana1', f: 1, seed: 11, bow: .02, hands: 'front', alpha: 1 - ss(seg(s, .4, 1)) }); flush({ ...o, run: .2 });
    plate(get('siqDry'), { ...o, appear: T0[12] + .3, appDur: .16 });
    return s < .5 ? POST.noon : POST.dry;
  },
  // 13 · the question: crossroads at dusk, slow push-in on two people
  (t, s, d) => {
    const cam = { x: 650, y: key(s, [[0, 1700], [d, 1560]]), zoom: key(s, [[0, 1.0], [d, 1.25]]) }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('cross'), o);
    person(dyn, 596, 1990, 380, { who: 'abrao', f: -1, seed: 1, bow: .01, hands: 'front', staffHand: -1 }); person(dyn, 716, 2000, 345, { who: 'sarai', f: -1, seed: 3, hands: 'front' }); flush({ ...o, run: .2 });
    return { ...POST.dusk, sat: 1.0, expo: 1.0 };
  },
  // 14 · night again: tilt up to the stars; the gold stroke begins to fall (loops into the opening)
  (t, s, d) => {
    const cam = { x: 650, y: key(s, [[0, 2160], [d, 1380]]), zoom: key(s, [[0, 1.09], [d, 1.0]]) }, o = { t, cam, grey: 0, reveal: -NEVER };
    plate(get('night'), o);
    stars(dyn, t, { x0: 0, x1: PL.NS.w, y0: 120, y1: 2280, n: 150, seed: 5, size: 1.1, all: 1 }); flush({ ...o, run: .2 });
    person(dyn, 610, 2780, 280, { who: 'abrao', f: 1, seed: 1, hands: 'front', staffHand: 1, rim: '#9ab0ff' }); flush({ ...o, run: .2 });
    ribbon(dyn, u => bez([760, 760], [820, 1000], [330, 1200], [540, 1460], u), t, T0[14] + 1.5, 2.2, { wid: 120, n: 26, hold: 9, seed: 1, cols: ['#ffd45a', '#f6a828', '#fff0b0', '#f0b838'] }); flush({ ...o, run: .4 });
    return POST.night;
  },
];

function poster() {
  E.begin();
  const o = { t: 0, cam: { x: 550, y: 470, zoom: .85 }, grey: 0, reveal: -NEVER };
  plate(get('faceBg_dawn'), { ...o, M: [1.8, 0, 0, 2.4, -600, -1000] }); plate(get('face'), o);
  PL.eyes(dyn, { open: 1, look: [.3, -.5], glint: .6 }); flush({ ...o, run: .2 });
  const b = PL.buildPosterType(), pt = { b: E.batch(b.strokes.data()), tex: E.texture(b.ref.ctx.canvas), w: b.w, h: b.h };
  plate(pt, { t: 0, cam: { x: W / 2, y: H / 2, zoom: 1 }, M: TR(0, 90), grey: 0, noUnder: true, hgt: 1.1 });
  E.finish(POST.dawn);
  hdr.style.opacity = 0; sub.style.opacity = 0;
}
