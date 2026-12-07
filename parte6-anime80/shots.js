// The 15 shots of Parte 6. Characters step at 12 fps (tc), camera and light move every frame.
import { canvas, W, H, TAU, mix, rgba, airbrush, vgrad, rng, cel, poly, line, LWK } from './cel.js';
import { plate, sky, stars, hills, sun, town, wall, palm, oak, cracks, blit } from './bg.js';
import { pal } from './pal.js';
import { head80 } from './heads.js';
import { figure, sheep, tent, stone, altar, limb } from './figs.js';

const [lc, L] = canvas(W, H);   // character layer (for light bands and glow stamping)
const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const lerp = (a, b, u) => a + (b - a) * u;
const step12 = t => Math.floor(t * 12) / 12;

function layerStart() { L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, W, H); return L; }
// composite the character layer: optional light band sweep, then stamp its silhouette out of the glow
function layerEnd(g, e, band) {
  if (band) {
    L.save(); L.globalCompositeOperation = 'source-atop';
    const gr = L.createLinearGradient(0, band.y - band.w, 0, band.y + band.w);
    gr.addColorStop(0, rgba(band.c, 0)); gr.addColorStop(.5, rgba(band.c, band.a)); gr.addColorStop(1, rgba(band.c, 0));
    L.fillStyle = gr; L.fillRect(0, 0, W, H); L.restore();
  }
  g.drawImage(lc, 0, 0);
  e.save(); e.globalCompositeOperation = 'destination-out'; e.drawImage(lc, 0, 0); e.restore();
}
// the light from above (God is never shown: only light)
function beam(g, e, x, w, a, t, top = -100, bot = H) {
  for (const [c, k] of [[g, .22], [e, .75]]) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(x - w, 0, x + w, 0);
    gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(.5, `rgba(255,240,200,${a * k})`); gr.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - w * .45, top); c.lineTo(x + w * .45, top); c.lineTo(x + w, bot); c.lineTo(x - w, bot); c.closePath(); c.fill();
    c.restore();
  }
  const r = rng(11);
  for (let i = 0; i < 40; i++) {   // dust motes drifting down the beam (on ones)
    const px = x + (r() - .5) * w * 1.4, py = ((r() * H + t * (20 + r() * 40)) % H), s = 1.5 + r() * 2.5;
    airbrush(e, px, py, s * 3, s * 3, '#fff0c8', a * .7, 1); g.fillStyle = rgba('#fff8e8', a * .6); g.fillRect(px, py, s, s);
  }
}
function fadeBlack(g, a) { if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); } }

// ———————————————— plates (painted once) ————————————————
export function makePlates() {
  const A = {};
  { // night sky over the tents (S0, S3, S14): tall for the crane
    const P = plate(W, 3200); sky(P, [[0, '#05061a'], [.45, '#141a4a'], [.75, '#2c2a6a'], [.9, '#4a3a7a'], [1, '#1a1430']], [[2300, 5, '#2a2a66', '#6a5a9a', .5]], 4);
    stars(P, 900, 0, 2500, 5, 1);
    airbrush(P.g, W * .55, 1100, 700, 160, '#6a6ab0', .18, 1); airbrush(P.e, W * .55, 1100, 640, 120, '#5a5aa0', .25, 1);   // milky band
    hills(P, 2680, 40, .004, 3, '#1c1a3a', '#0c0a1c', '#3a3a7a'); hills(P, 2860, 30, .006, 9, '#120e24', '#06040e');
    A.night = P;
  }
  { // Harã at dusk (S1), wide for a lateral track
    const P = plate(1700, H); sky(P, [[0, '#2a2458'], [.3, '#7a4a7a'], [.5, '#e08a6a'], [.62, '#f4c27a'], [1, '#6a3a3a']], [[520, 6, '#8a5a8a', '#ffb08a', .55], [780, 4, '#b06a6a', '#ffd0a0', .5]], 6);
    sun(P, 1200, 1020, 70, '#ffb060', .8);
    hills(P, 1040, 30, .003, 2, '#8a5a6a', '#5a3a4a');
    town(P, 1180, 3, '#c08a64', '#8a5a48', '#4a2a20', '#ffcf6a');
    wall(P, 1180, '#a8744e', '#7a4e36', '#3a2014');
    for (const [x, s] of [[180, .9], [620, 1.1], [1500, .95]]) palm(P.g, x, 1200, s, '#6a4a3a', '#3a5a3a', '#1a1a14');
    vgrad(P.g, 0, 1320, P.w, 600, [[0, '#b08060'], [1, '#6a4a3a']]); P.e.fillStyle = '#000'; P.e.fillRect(0, 1320, P.w, 600);
    // the well
    cel(P.g, [[1240, 1400], [1240, 1330], [1380, 1330], [1380, 1400]], { f: '#a8906e', s: '#7a6248', so: [-20, 0], l: '#3a2a1a', lw: 3 });
    line(P.g, [[1250, 1330], [1250, 1250], [1370, 1250], [1370, 1330]], '#3a2a1a', 6);
    A.haran = P;
  }
  { // madrugada: tall plate, road vanishing into the mist (S2)
    const P = plate(W, 3400); sky(P, [[0, '#0e1438'], [.35, '#3a3a78'], [.55, '#a07ab0'], [.66, '#f2b8a6'], [.72, '#ffe2c0'], [1, '#6a5a6a']], [[1500, 6, '#5a4a8a', '#d0a0c0', .45], [2000, 5, '#c08aa8', '#ffd8c0', .4]], 8);
    stars(P, 300, 0, 1300, 9, .8);
    sun(P, W * .5, 2460, 46, '#ffd8a0', .7);
    hills(P, 2420, 50, .003, 4, '#8a6a8e', '#5a4a6a'); hills(P, 2520, 40, .005, 5, '#6a5070', '#3a2a40');
    vgrad(P.g, 0, 2560, P.w, 840, [[0, '#5a4058'], [1, '#2a1c28']]); P.e.fillStyle = '#000'; P.e.fillRect(0, 2560, P.w, 840);
    P.g.fillStyle = '#c8a08a'; P.g.beginPath(); P.g.moveTo(W * .5 - 6, 2560); P.g.lineTo(W * .5 + 6, 2560); P.g.lineTo(W * .5 + 330, 3400); P.g.lineTo(W * .5 - 330, 3400); P.g.closePath(); P.g.fill();
    P.g.strokeStyle = '#3a2430'; P.g.lineWidth = 3; P.g.stroke();
    for (let k = 0; k < 6; k++) airbrush(P.g, W * .5 + (k - 2.5) * 220, 2560 - 10 + k * 8, 380, 60, '#ffe8e0', .55, 1);   // mist over the far road
    A.dawn = P;
  }
  { // backlit ridge for the caravan (S5)
    const P = plate(2600, H); sky(P, [[0, '#3a4a8a'], [.4, '#d08aa0'], [.6, '#ffd6a0'], [.7, '#fff2d0'], [1, '#ffd0a0']], [[700, 8, '#e0a0b0', '#fff0d0', .45]], 12);
    sun(P, 1300, 1230, 120, '#fff0c0', 1);
    hills(P, 1260, 60, .002, 6, '#4a2a3a', '#1c0e16');
    A.ridge = P;
  }
  { // land strip for the road shot (S6) and the descent south (S11)
    const P = plate(3200, 900);
    for (let x = 0; x < P.w; x += 8) { const u = x / P.w; P.g.fillStyle = mix(mix('#7aa05a', '#c8a860', ss((u - .3) * 2)), '#d8c8a0', ss((u - .7) * 3)); P.g.fillRect(x, 0, 8, P.h); }
    const r = rng(21); for (let i = 0; i < 60; i++) { const x = r() * P.w, u = x / P.w; airbrush(P.g, x, 200 + r() * 600, 60 + r() * 80, 14, mix('#4a7a3a', '#a88a50', ss((u - .3) * 2)), .5, .8); }
    P.g.fillStyle = '#e6d2aa'; P.g.fillRect(0, 380, P.w, 120); P.g.fillStyle = '#c8b088'; P.g.fillRect(0, 480, P.w, 20);
    A.land = P;
  }
  // the valley of Siquém (S7) and the same composition repainted dry (S12)
  A.valley = valleyPlate(false); A.valleyDry = valleyPlate(true);
  { // Betel at sunset (S10)
    const P = plate(1500, H); sky(P, [[0, '#2a1a4a'], [.35, '#8a3a6a'], [.55, '#ff7a5a'], [.66, '#ffc070'], [1, '#5a2a2a']], [[560, 7, '#a04a6a', '#ffa070', .55], [860, 5, '#e06a5a', '#ffd090', .5]], 14);
    sun(P, 980, 1100, 90, '#ff9a4a', 1);
    hills(P, 1120, 50, .003, 7, '#6a2a3a', '#3a1420'); hills(P, 1260, 30, .004, 8, '#3a1a24', '#1a0a10');
    A.betel = P;
  }
  { // crossroads at dusk (S13)
    const P = plate(W, H); sky(P, [[0, '#0e1030'], [.35, '#3a2a5a'], [.52, '#a05a6a'], [.6, '#e09a7a'], [1, '#2a1a2a']], [[760, 5, '#4a3a6a', '#c07a7a', .5]], 15);
    stars(P, 160, 0, 700, 16, .7);
    hills(P, 1020, 40, .003, 9, '#4a2a3a', '#24141c');
    vgrad(P.g, 0, 1060, W, 860, [[0, '#5a3a3a'], [1, '#2a1a1a']]); P.e.fillStyle = '#000'; P.e.fillRect(0, 1060, W, 860);
    P.g.fillStyle = '#8a6a58'; P.g.strokeStyle = '#3a2420'; P.g.lineWidth = 3;
    P.g.beginPath(); P.g.moveTo(330, 1920); P.g.lineTo(530, 1160); P.g.lineTo(556, 1160); P.g.lineTo(770, 1920); P.g.closePath(); P.g.fill(); P.g.stroke();
    for (const [x1, y1] of [[120, 1068], [960, 1066]]) { P.g.beginPath(); P.g.moveTo(520, 1168); P.g.lineTo(x1, y1); P.g.lineTo(x1 + (x1 < 540 ? 14 : -14), y1 + 4); P.g.lineTo(566, 1172); P.g.closePath(); P.g.fill(); P.g.stroke(); }
    A.cross = P;
  }
  return A;
}
function valleyPlate(dry) {
  const P = plate(1300, H);
  if (!dry) sky(P, [[0, '#3a7ad0'], [.4, '#8ac0f0'], [.6, '#dff0ff'], [1, '#ffffff']], [[420, 5, '#ffffff', '#ffffff', .85], [700, 4, '#f0f4ff', '#ffffff', .7]], 17);
  else sky(P, [[0, '#c8c0b0'], [.4, '#f0e6d0'], [.6, '#fff8ec'], [1, '#fff8e8']], [], 17);
  if (dry) sun(P, 880, 520, 90, '#ffffff', .9);
  hills(P, 1000, 60, .003, 3, dry ? '#c8b088' : '#6a9a6a', dry ? '#a89070' : '#3a6a4a');
  hills(P, 1150, 40, .005, 4, dry ? '#d8c090' : '#7aac5a', dry ? '#b09868' : '#4a7a3a');
  vgrad(P.g, 0, 1240, P.w, 680, dry ? [[0, '#d8c090'], [1, '#a88a60']] : [[0, '#8ab85a'], [1, '#4a7a3a']]);
  P.e.fillStyle = '#000'; P.e.fillRect(0, 1240, P.w, 680);
  if (dry) cracks(P.g, 0, 1300, P.w, 1900, '#7a5a3a', 31);
  else { const r = rng(5); for (let i = 0; i < 90; i++) { const x = r() * P.w, y = 1260 + r() * 640; line(P.g, [[x, y], [x - 4, y - 14 - r() * 10]], '#3a6a2a', 3); } }
  oak(P.g, 380, 1420, 1, dry ? { trunk: '#7a5a42', trunkS: '#4a3424', line: '#2a1a10', leaf: '#8a7a4a', leafS: '#6a5a34', leafH: '#a89a64' } : { trunk: '#6a4a32', trunkS: '#40281a', line: '#1a1208', leaf: '#3a7a3a', leafS: '#24542a', leafH: '#6aa85a' }, dry ? .45 : 1, 7);
  return P;
}

// ———————————————— shots ————————————————
const AB = { who: 'abrao' };
export const SHOTS = [
  // 0 · the order: ECU on the eyes with the light coming down, then the two-shot under the beam
  S => {
    const { g, e, A, lt, t } = S, tc = step12(lt);
    if (lt < 1.8) {
      blit(g, e, A.night, 0, -900);
      layerStart(); L.save(); L.translate(W * .44, 640); L.scale(6.2, 6.2); LWK.k = .55;
      const open = tc < .3 ? 0 : tc < .42 ? .35 : tc < .5 ? .7 : 1;
      head80(L, pal('abrao', 'night'), { view: 'q', expr: 'neutral', open, lid: .25, look: [0, -.7], hood: 'mantle', beard: 'long', age: true, body: false, detail: true });
      LWK.k = 1; L.restore();
      beam(g, e, W * .9, 260, .35 * ss(lt / .8), t);
      layerEnd(g, e, { y: lerp(-200, 1400, ss(lt / 1.6)), w: 200, c: '#fff0c8', a: .32 });
      return { power: Math.min(1, t / .6) };
    }
    const u = (lt - 1.8) / 3.65, k = 1 + .08 * ss(u);
    g.save(); g.translate(W / 2, H * .62); g.scale(k, k); g.translate(-W / 2, -H * .62);
    blit(g, e, A.night, 0, -1280);
    tent(g, pal('povo', 'night'), 160, 1640, .9);
    e.save(); e.globalCompositeOperation = 'destination-out'; tent(e, pal('povo', 'night'), 160, 1640, .9); e.restore();
    beam(g, e, 700, 260, .8, t, 400, 1800);
    layerStart(); L.save(); L.translate(W / 2, H * .62); L.scale(k, k); L.translate(-W / 2, -H * .62);
    L.save(); L.translate(430, 1830); L.scale(.6, .6); figure(L, pal('sarai', 'night'), { who: 'sarai', view: 'q', expr: 'surprised', look: [.6, -.5], armF: [.4, .9], armB: [.2, .3] }); L.restore();
    L.save(); L.translate(720, 1860); L.scale(.66, .66); figure(L, pal('abrao', 'holy'), { who: 'abrao', view: 'q', dir: -1, expr: 'surprised', look: [0, -.9], armF: [.3, .2], light: [1, -.9] }); L.restore();
    L.restore(); layerEnd(g, e);
    g.restore();
  },
  // 1 · Harã at dusk: lateral track, Sarai at the door, children far away
  S => {
    const { g, e, A, lt, u } = S, tc = step12(lt), ox = -lerp(80, 520, ss(u));
    blit(g, e, A.haran, ox, 0);
    const r = rng(3);   // children playing far away by the well (tiny flat silhouettes, on twos)
    for (let i = 0; i < 4; i++) { const x = ox + 1180 + i * 60 + Math.sin(tc * 5 + i) * 16, y = 1430 - Math.abs(Math.sin(tc * 6 + i * 2)) * 18; g.fillStyle = '#4a2a2a'; g.beginPath(); g.arc(x, y - 52, 10, 0, TAU); g.fill(); g.fillRect(x - 9, y - 42, 18, 42); }
    layerStart();
    L.save(); L.translate(640 + ox * .15, 1900); L.scale(.62, .62); figure(L, pal('sarai', 'dusk'), { who: 'sarai', view: 'q', expr: 'neutral', E: {}, look: [.8, .1], lid: .35, armF: [.2, .5], light: [1, -.6] }); L.restore();
    L.save(); L.translate(330 + ox * .15, 1930); L.scale(.66, .66); figure(L, pal('abrao', 'dusk'), { who: 'abrao', view: 'q', expr: 'neutral', look: [.6, .1], lid: .3, light: [1, -.6] }); L.restore();
    layerEnd(g, e);
  },
  // 2 · dawn: crane up over the tall plate, Abrão tiny at the start of the road
  S => {
    const { g, e, A, lt, u, t } = S, tc = step12(lt), oy = -lerp(1480, 220, ss(u));
    blit(g, e, A.dawn, 0, oy);
    layerStart(); L.save(); L.translate(W / 2, oy + 3330); L.scale(.34, .34);
    figure(L, pal('abrao', 'dawn'), { who: 'abrao', view: 'back', walk: null }); L.restore();
    layerEnd(g, e);
    beam(g, e, W * .5, 240, .2 * ss(u * 2), t, oy + 1400, oy + 3300);
  },
  // 3 · the promise: stars light up one by one into a multitude; crane down to the two of them from behind
  S => {
    const { g, e, A, lt, u, t } = S, oy = -lerp(0, 1280, ss(u));
    blit(g, e, A.night, 0, oy);
    // constellation of a multitude: figures made of stars, lighting up on ones
    const r = rng(77), N = 160;
    for (let i = 0; i < N; i++) {
      const row = Math.floor(Math.sqrt(i * 2)), x = W / 2 + (i - row * (row + 1) / 2 - row / 2) * 52 + (r() - .5) * 14, y = 520 + row * 62 + (r() - .5) * 10 + oy * .7;
      const on = ss((lt - .4 - i * .024) / .3);
      if (on <= 0) continue;
      airbrush(e, x, y, 14, 14, '#ffe6b0', .9 * on, 1); airbrush(e, x, y + 24, 16, 10, '#ffd890', .45 * on, 1);
      g.fillStyle = rgba('#fff8e0', on); g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x, y + 22, 10, 7, 0, Math.PI, TAU); g.fill();
    }
    // the great name: one star swells at the second title
    const big = ss((lt - 2.9) / .8) * (1 - .3 * ss((lt - 5) / 1));
    if (big > 0) { airbrush(e, W / 2, 560 + oy * .7 - 200, 160 * big, 160 * big, '#fff2c8', .9, 1); airbrush(g, W / 2, 560 + oy * .7 - 200, 30 * big, 30 * big, '#ffffff', 1, .2); }
    // blessing: soft light falling on the tents of all the families
    const bl = ss((lt - 5.4) / 1.2);
    tent(g, pal('povo', 'night'), 160, oy + 3130, .7); tent(g, pal('povo', 'night'), 940, oy + 3110, .6);
    if (bl > 0) for (let i = 0; i < 5; i++) airbrush(e, 100 + i * 220, oy + 3000, 160, 90, '#ffd890', .4 * bl, 1);
    layerStart();
    L.save(); L.translate(430, oy + 3230); L.scale(.5, .5); figure(L, pal('abrao', 'night'), { who: 'abrao', view: 'back' }); L.restore();
    L.save(); L.translate(640, oy + 3215); L.scale(.47, .47); figure(L, pal('sarai', 'night'), { who: 'sarai', view: 'back' }); L.restore();
    layerEnd(g, e);
  },
  // 4 · obedience: held bust, eyes close then open determined, light bands sweeping (dawn)
  S => {
    const { g, e, A, lt, u } = S, tc = step12(lt);
    blit(g, e, A.dawn, 0, -1600);
    layerStart(); L.save(); L.translate(W * .52, 900); L.scale(3.1, 3.1); LWK.k = .7;
    const open = tc < .8 ? 0 : tc < .9 ? .4 : tc < 1 ? .75 : 1;
    head80(L, pal('abrao', 'dawn'), { view: 'q', expr: open < 1 ? 'neutral' : 'determined', open, lid: .3, hood: 'mantle', beard: 'long', age: true, sash: true, light: [1, -.6] });
    LWK.k = 1; L.restore();
    layerEnd(g, e, { y: lerp(-300, 2200, (lt * .55) % 1), w: 200, c: '#ffd8b0', a: .45 });
  },
  // 5 · the caravan leaves: backlit silhouettes on the ridge, lateral track
  S => {
    const { g, e, A, lt, u } = S, tc = step12(lt), ox = -lerp(300, 1100, u);
    blit(g, e, A.ridge, ox, 0);
    layerStart();
    const SIL = w => pal(w, 'sil'), go = (who, x, s, ph, o = {}) => { L.save(); L.translate(x, 1290); L.scale(s, s); figure(L, SIL(who), { who, view: 'side', walk: ph, rim: '#ffd8a0', ...o }); L.restore(); };
    const base = 120 + lt * 90;
    go('abrao', base + 520, .36, tc * 1.1);
    go('sarai', base + 380, .33, tc * 1.1 + .3);
    go('lo', base + 230, .35, tc * 1.1 + .6);
    for (let i = 0; i < 4; i++) sheep(L, SIL('povo'), base + 40 - i * 90, 1286, .5, tc * 2 + i);
    for (let i = 0; i < 3; i++) go('povo', base - 330 - i * 140, .33, tc * 1.1 + i * .4, { staff: false });
    layerEnd(g, e);
    // warm rim light where the sun touches the silhouettes
    e.save(); e.globalCompositeOperation = 'lighter'; airbrush(e, 1300 + ox, 1230, 260, 120, '#fff0c0', .6, 1); e.restore();
  },
  // 6 · the road: the sun crosses the sky three times, the caravan keeps walking
  S => {
    const { g, e, A, lt, u, t } = S, tc = step12(lt);
    const k = lt * 3 / 3.71, d = k % 1, dayI = Math.floor(k);
    const skyC = mix(mix('#ffb070', '#7ab8f0', ss(Math.sin(d * Math.PI) * 1.4)), '#2a2a5a', 0);
    vgrad(g, 0, 0, W, 1200, [[0, mix(skyC, '#1a2a6a', .35)], [1, mix(skyC, '#ffffff', .3)]]);
    const sx = lerp(-100, W + 100, d), sy = 1150 - Math.sin(d * Math.PI) * 800;
    airbrush(g, sx, sy, 160, 160, '#fff0c0', .5, 1); airbrush(g, sx, sy, 60, 60, '#ffffff', 1, .2); airbrush(e, sx, sy, 200, 200, '#fff0c0', .9, 1);
    blit(g, e, A.land, -lerp(0, 900, ss(u)) - dayI * 0, 1050);
    e.fillStyle = '#000'; e.fillRect(0, 1050, W, 900);
    layerStart();
    const P = w => pal(w, 'day');
    for (const [who, x, s, ph] of [['abrao', 620, .3, 0], ['sarai', 520, .28, .3], ['lo', 410, .3, .6], ['povo', 290, .28, .2]]) { L.save(); L.translate(x, 1500); L.scale(s, s); figure(L, P(who), { who, view: 'side', walk: tc * 1.4 + ph, staff: who === 'abrao' }); L.restore(); }
    layerEnd(g, e);
  },
  // 7 · Siquém: the oak of Moré, Canaanites already in the shade, Abrão arrives
  S => {
    const { g, e, A, lt, u } = S, tc = step12(lt), k = 1 + .1 * ss((lt - 3.6) / 3);
    g.save(); g.translate(W / 2, 1500); g.scale(k, k); g.translate(-W / 2, -1500);
    blit(g, e, A.valley, -110, 0);
    layerStart(); L.save(); L.translate(W / 2, 1500); L.scale(k, k); L.translate(-W / 2, -1500);
    const C = pal('cana', 'day');
    L.save(); L.translate(210, 1540); L.scale(.4, .4); figure(L, C, { who: 'cana', view: 'q', expr: 'neutral', look: [.8, 0], armF: [.6, .9] }); L.restore();
    L.save(); L.translate(500, 1640); L.scale(.47, .47); figure(L, pal('povo', 'day'), { who: 'cana', view: 'q', expr: 'surprised', look: [1, 0], armF: [1.2, .3] }); L.restore();
    const ax = lerp(1150, 760, ss(Math.min(1, lt / 3.4))), walking = lt < 3.4;
    L.save(); L.translate(ax, 1700); L.scale(.55, .55); figure(L, pal('abrao', 'day'), { who: 'abrao', view: 'side', dir: -1, walk: walking ? tc * 1.3 : null, expr: walking ? 'neutral' : 'surprised' }); L.restore();
    L.restore(); layerEnd(g, e); g.restore();
  },
  // 8 · the second promise: close on Abrão looking up, golden band of light
  S => {
    const { g, e, A, lt, t } = S, tc = step12(lt);
    vgrad(g, 0, 0, W, H, [[0, '#f8e0a0'], [.5, '#e8b868'], [1, '#8a6a3a']]);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI - Math.PI; e.save(); e.globalCompositeOperation = 'lighter'; e.strokeStyle = 'rgba(255,230,170,.25)'; e.lineWidth = 60; e.beginPath(); e.moveTo(W / 2, -200); e.lineTo(W / 2 + Math.cos(a + lt * .05) * 2400, -200 - Math.sin(a + lt * .05) * 2400); e.stroke(); e.restore(); }
    beam(g, e, W * .58, 460, .45, t, 420);
    layerStart(); L.save(); L.translate(W * .46, 980); L.scale(3.0, 3.0); LWK.k = .7;
    head80(L, pal('abrao', 'holy'), { view: 'q', expr: 'surprised', E: { iris: .85 }, look: [.3, -.9], hood: 'mantle', beard: 'long', age: true, sash: true, light: [1, -.8], skinRim: '#fff0c0', reflect: '#fff0c0' });
    LWK.k = 1; L.restore();
    layerEnd(g, e, { y: lerp(-200, 2000, ss(lt / 4)), w: 240, c: '#fff4c8', a: .55 });
  },
  // 9 · insert: hands stack rough stones; far behind, a tower fades away
  S => {
    const { g, e, lt, u } = S, tc = step12(lt);
    vgrad(g, 0, 0, W, H, [[0, '#4a3a5a'], [.6, '#a07a6a'], [1, '#5a4a3a']]);
    const tw = 1 - ss((lt - 1.4) / 1.2);   // the tower of the previous part, out of focus, fading
    if (tw > 0) { g.save(); g.globalAlpha = tw * .5; g.filter = 'blur(10px)'; g.fillStyle = '#2a1e30';
      for (let k = 0; k < 7; k++) { const w = 380 - k * 46, y = 1100 - k * 110; g.fillRect(W * .72 - w / 2, y, w, 112); } g.restore(); }
    for (let i = 0; i < 9; i++) { const r = rng(40 + i); airbrush(g, r() * W, 200 + r() * 900, 40 + r() * 50, 40 + r() * 50, '#ffd0a0', .25, .3); }   // bokeh
    const P = pal('abrao', 'dusk');
    const st = [[-180, 0, 120, 80], [70, -4, 130, 84], [300, 6, 110, 76], [-60, -150, 120, 78], [190, -150, 118, 74]];
    g.save(); g.translate(W / 2 - 60, 1860);
    st.forEach(([x, y, rx, ry], i) => stone(g, P, x, y, rx, ry, i + 1, i * .5));
    // the stone being placed: comes down on twos, lands at 1.6 s
    const land = ss(Math.min(1, tc / 1.6)), sx = 60, sy = lerp(-640, -300, land);
    stone(g, P, sx, sy, 150, 92, 9, .2);
    for (const dir of [-1, 1]) {   // two arms rising from the bottom of frame, hands gripping the stone's sides
      const hx = sx + dir * 165, hy = sy + 20, bx = sx + dir * 620, by = sy + 900;
      cel(g, limb([bx, by], [hx + dir * 30, hy + 60], 190, 120), { f: P.robe.f, s: P.robe.s, so: [dir * 18, 0], h: P.robe.h, l: P.robe.l, lw: 3 });
      g.save(); g.translate(hx, hy); g.scale(dir, 1); g.rotate(-.25);
      cel(g, [[-20, -70], [30, -84], [60, -40], [62, 30], [40, 80], [-10, 86], [-40, 50], [-46, -20]], { f: P.skin.f, s: P.skin.s, so: [10, -8], h: P.skin.h, l: P.skin.l, lw: 3 });
      for (let f = 0; f < 3; f++) line(g, [[-30, -30 + f * 34], [-6, -24 + f * 34]], P.skin.l, 2.4);
      cel(g, [[10, -84], [-24, -116], [-44, -104], [-30, -80]], { f: P.skin.f, s: P.skin.s, so: [6, -4], l: P.skin.l, lw: 3 });
      g.restore();
    }
    g.restore();
  },
  // 10 · Betel: a painted still at sunset, Abrão with raised arms before the altar, a thin flame
  S => {
    const { g, e, A, lt, u, t } = S, tc = step12(lt), ox = -lerp(60, 360, u);
    blit(g, e, A.betel, ox, 0);
    const P = pal('abrao', 'dusk');
    const top = altar(g, P, 660 + ox * .4 + 120, 1560, .9);
    e.save(); e.globalCompositeOperation = 'destination-out'; altar(e, P, 660 + ox * .4 + 120, 1560, .9); e.restore();
    const fl = n => { const r = rng(n); return [...Array(7)].map((_, i) => [Math.sin(tc * 9 + i) * 10 + (i - 3) * 9, -40 - i * 22 - r() * 20]); };
    const F = [[top[0] - 40, top[1] + 8, 1], ...fl(Math.floor(tc * 12) % 4).map(([x, y]) => [top[0] + x, top[1] + y]), [top[0] + 40, top[1] + 8, 1]];
    cel(g, F, { f: '#ffb84a', s: '#ff6a2a', l: '#8a2a10', lw: 2.4 });
    airbrush(e, top[0], top[1] - 60, 140, 160, '#ffa040', .9, 1);
    layerStart(); L.save(); L.translate(300 + ox * .4, 1830); L.scale(.72, .72);
    figure(L, P, { who: 'abrao', view: 'q', expr: 'closed', armF: [2.55, .15], armB: [2.3, .25], staff: false, light: [1, -.4], rim: '#ffb070' });
    L.restore(); layerEnd(g, e);
  },
  // 11 · south: the caravan walks on while the land loses its colour
  S => {
    const { g, e, A, lt, u } = S, tc = step12(lt), ox = -lerp(800, 2150, u);
    const sk = mix('#7ab8f0', '#e8dcc0', ss(u * 1.2));
    vgrad(g, 0, 0, W, 1100, [[0, mix(sk, '#3a5a9a', .3)], [1, mix(sk, '#ffffff', .4)]]);
    blit(g, e, A.land, ox, 1000); blit(g, null, A.land, ox * .6, 860, 1);
    e.fillStyle = '#000'; e.fillRect(0, 860, W, 1100);
    layerStart();
    for (const [who, x, s, ph] of [['abrao', 640, .42, 0], ['sarai', 500, .4, .3], ['lo', 340, .42, .6]]) { L.save(); L.translate(x, 1560); L.scale(s, s); figure(L, pal(who, 'dry'), { who, view: 'side', walk: tc * 1.2 + ph }); L.restore(); }
    layerEnd(g, e);
  },
  // 12 · famine: the valley of Siquém repainted dry, held, white sun
  S => {
    const { g, e, A, lt } = S, tc = step12(lt);
    blit(g, e, A.valleyDry, -110, 0);
    layerStart(); L.save(); L.translate(760, 1700); L.scale(.55, .55);
    figure(L, pal('abrao', 'dry'), { who: 'abrao', view: 'side', dir: -1, expr: 'neutral', lid: .45, look: [0, .5], armF: [.1, .2] }); L.restore();
    layerEnd(g, e);
    // heat shimmer on twos over the horizon
    g.save(); g.globalAlpha = .18; for (let i = 0; i < 6; i++) { g.fillStyle = '#fff8e0'; g.fillRect(0, 1180 + i * 14 + Math.sin(tc * 8 + i) * 4, W, 4); } g.restore();
  },
  // 13 · the crossroads at dusk: the two of them from behind, slow push-in
  S => {
    const { g, e, A, lt, u } = S, k = 1 + .12 * ss(u);
    g.save(); g.translate(W / 2, 1200); g.scale(k, k); g.translate(-W / 2, -1200);
    blit(g, e, A.cross, 0, 0);
    layerStart(); L.save(); L.translate(W / 2, 1200); L.scale(k, k); L.translate(-W / 2, -1200);
    L.save(); L.translate(300, 1820); L.scale(.38, .38); figure(L, pal('abrao', 'dusk'), { who: 'abrao', view: 'back' }); L.restore();
    L.save(); L.translate(790, 1810); L.scale(.36, .36); figure(L, pal('sarai', 'dusk'), { who: 'sarai', view: 'back' }); L.restore();
    L.restore(); layerEnd(g, e); g.restore();
  },
  // 14 · loop: pan up from the tents to the starry night of the opening, the light returns
  S => {
    const { g, e, A, lt, u, t } = S, oy = -lerp(1280, 900, ss(u));
    blit(g, e, A.night, 0, oy);
    tent(g, pal('povo', 'night'), 160, oy + 2920, .9);
    beam(g, e, W * .5, 420, .5 * ss((u - .4) / .6), t);
    layerStart(); L.save(); L.translate(720, oy + 3140); L.scale(.66, .66); figure(L, pal('abrao', 'night'), { who: 'abrao', view: 'q', dir: -1, expr: 'neutral', look: [0, -.9] }); L.restore();
    L.save(); L.translate(430, oy + 3110); L.scale(.6, .6); figure(L, pal('sarai', 'night'), { who: 'sarai', view: 'q', expr: 'neutral', look: [.6, -.5] }); L.restore();
    layerEnd(g, e);
  },
];
