// The 15 shots of "Abrão" as a shadow-play: each returns the light setup; the pieces are multiplied onto the transmission canvas `tr`.
import { DYE } from './carve.js';
import { fill, ink } from './carve.js';
import { D, drawFig, drawDonkey, drawSheep, mul, T, R, S, setM, ap } from './figs.js';
import { buildSet, place } from './set.js';
import { W, H } from './hud.js';
import { clamp, lerp, seg, ss, eio, eo, ei, back, vnoise, hash } from '/core/lib.js';
import { DURS, T0 } from './story.js';

export const GY = 1230;
export const camM = (cx, cy, z) => [z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z];
const ID = [1, 0, 0, 1, 0, 0];
export function clear(tr) { tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalCompositeOperation = 'source-over'; tr.globalAlpha = 1; tr.filter = 'none'; tr.fillStyle = '#fff'; tr.fillRect(0, 0, W, H); }
function rectW(tr, Cam, x0, y0, x1, y1, col, alpha = 1) { tr.save(); tr.globalCompositeOperation = 'multiply'; tr.globalAlpha = alpha; setM(tr, Cam); tr.fillStyle = col; tr.fillRect(x0, y0, x1 - x0, y1 - y0); tr.restore(); setM(tr, ID); }
function skyW(tr, Cam, y0, y1, stops, alpha = 1) { tr.save(); tr.globalCompositeOperation = 'multiply'; tr.globalAlpha = alpha; setM(tr, Cam); const g = tr.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); tr.fillStyle = g; tr.fillRect(-3000, y0, 9000, y1 - y0); tr.restore(); setM(tr, ID); }
function tile(tr, Cam, pc, x, y, cx, f, sc = 1, alpha = 1) {
  const w = (pc.w - 6) * sc, X0 = cx * (1 - f) + x; const k0 = Math.floor((cx - 900 / 1 - X0) / w) - 0;
  for (let k = k0; k < k0 + 4; k++) place(tr, Cam, pc, X0 + k * w - pc.x0 * sc, y, sc, sc, 0, alpha);
}
const flick = (k, t) => 1 + .06 * (vnoise(t * 7 + k * 13) - .5) * 2 + .03 * Math.sin(t * 23 + k);
const rodsOf = (tr, rods, blur = 2.5) => { tr.save(); tr.globalCompositeOperation = 'multiply'; tr.filter = `blur(${blur}px)`; tr.globalAlpha = .5; tr.strokeStyle = '#2a1a10'; tr.lineWidth = 4; rods.forEach((p, i) => { tr.beginPath(); tr.moveTo(p[0], p[1]); tr.lineTo(p[0] + 30 + i * 40, 2000); tr.stroke(); }); tr.restore(); };
const TMP = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; })();
// night sky with a beam of light cut through it (God is only light: a cone-shaped opening in the dark hide)
function beamSky(tr, Cam, bx, top, bot, spread, stops, strength = 1) {
  const [c, g] = TMP; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  setM(g, Cam); const gr = g.createLinearGradient(0, top, 0, bot); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(-3000, top, 9000, bot - top);
  g.globalCompositeOperation = 'destination-out';
  const rg = g.createLinearGradient(0, top, 0, bot); rg.addColorStop(0, `rgba(0,0,0,${.95 * strength})`); rg.addColorStop(1, `rgba(0,0,0,${.78 * strength})`);
  g.fillStyle = rg; g.beginPath(); g.moveTo(bx - 40, top); g.lineTo(bx + 40, top); g.lineTo(bx + spread, bot); g.lineTo(bx - spread, bot); g.closePath(); g.fill();
  // carved bars inside the opening: thin strips of hide left standing
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(40,24,14,.85)'; g.lineWidth = 5;
  for (let k = -3; k <= 3; k++) { if (!k) continue; const u = k / 3.5; g.beginPath(); g.moveTo(bx + u * 38, top); g.lineTo(bx + u * spread, bot); g.stroke(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  tr.save(); tr.globalCompositeOperation = 'multiply'; tr.drawImage(c, 0, 0); tr.restore();
}
const WALK = 7;

// ---------- shared: night + face (open and close of the loop) ----------
function nightFace(c, z, plateS, lampBeam, head, cyOff = 0) {
  const { tr, A, lt } = c; clear(tr);
  const cx = 560, cy = GY - 470 + cyOff;
  const Cam = camM(cx, cy, z);
  beamSky(tr, Cam, 540, -1400, GY, 230 + 80, [[0, '#14244a'], [.6, '#1c3566'], [1, '#2a4a7c']], lampBeam);
  tile(tr, Cam, A.hRidge, -1000, GY, cx, .5, 1.1); tile(tr, Cam, A.hRidge2, -1000, GY + 10, cx, .7, 1);
  tile(tr, Cam, A.gNight, -1000, GY, cx, 1);
  rectW(tr, Cam, -2000, GY + 120, 4000, 3200, D.indigo);
  const t = c.t;
  const r = drawFig(tr, Cam, 'abrao', { x: 540, y: GY, face: 1, head, lean: -.02 + (vnoise(t * 1.4) - .5) * .02, staffA: 0, F: [30, 62], B: [26, -62], bendB: -1, sway: .04 * Math.sin(t * 1.3) });
  // plate: pressed against the cloth around the window, grows and blurs as it leaves
  if (plateS > 1.001 || plateS === 1) {
    const s = plateS, blur = clamp((s - 1) * 5, 0, 30);
    tr.save(); if (blur > .5) tr.filter = `blur(${blur}px)`;
    place(tr, ID, A.plate, 540, 930, s, s, 0, 1 - ss(seg(s, 4.5, 6.5))); tr.restore();
  }
  return { Cam, r, cam: [cx, cy, z] };
}

// =============================== SHOTS ===============================
export const SHOTS = [
// 0 · the call at night: one hole of light that widens (opening: "one hole of light")
c => {
  const { lt, t, A } = c, e = eio(seg(lt, .5, 4.1));
  let z = lerp(1.85, 1.0, e), s = lerp(1, 6.2, ei(seg(lt, .7, 3.7)));
  if (c.poster) { z = 1.15; s = 0; }
  const head = lerp(-.34, -.42, ss(seg(lt, 1, 3)));
  const lampBeam = .75 + .25 * ss(seg(lt, .6, 1.6)) + .22 * Math.sin(seg(lt, .6, 1.6) * Math.PI);
  const nf = nightFace(c, z, s, c.poster ? 1 : lampBeam, head, c.poster ? 330 : 0); const r = nf.r;
  rodsOf(c.tr, r.rods);
  const I1 = lerp(.5, 1.0, ss(seg(lt, .4, 1.6))) + .3 * Math.sin(seg(lt, .4, 1.6) * Math.PI);
  return { cam: nf.cam, lamps: [[540, GY - 200, .55, .8], [540, 120, I1 * flick(1, t), 1], ...(c.poster ? [[540, nf.cam[1] + 520 / 1.15, 2.2, 1]] : [])], expo: c.poster ? 1.9 : 1.5, sigB: 800, amb: .22 };
},
// 1 · Harã, two figures far apart on a long cloth, slow lateral pan
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const cx = lerp(740, 1130, eio(lt / DURS[1])), Cam = camM(cx, 960, 1);
  skyW(tr, Cam, -200, GY, [[0, D.hide], [.55, '#e8b86a'], [1, '#d9843a']]);
  tile(tr, Cam, A.dRidge2, -1000, GY - 20, cx, .55, 1, 1);
  const xs = [330, 640, 1010, 1380, 1700, 2060];
  xs.forEach((x, i) => place(tr, Cam, A.houses[i % 5], x * 1.0 + cx * .06, GY - 30 - (i % 2) * 18, .78, .78));
  place(tr, Cam, A.palm1, 1880, GY - 30, .9); place(tr, Cam, A.well, 1180, GY - 10, 1.1);
  tile(tr, Cam, A.gGold, -1000, GY, cx, 1); rectW(tr, Cam, -2000, GY + 120, 6000, 3200, D.gold);
  // children on the far hill (what they do not have)
  for (let k = 0; k < 3; k++) { const x = 1930 + k * 54 + Math.sin(t * 1.7 + k * 2) * 18; drawFig(tr, Cam, 'servA', { x, y: GY - 6, face: k % 2 ? -1 : 1, k: .32, walk: .6, ph: t * 5 + k, F: [14, 50], B: [4, 50] }, { rivets: false }); }
  const sar = drawFig(tr, Cam, 'sarai', { x: 650, y: GY, face: 1, head: -.04 + .04 * Math.sin(t * .9), lean: .01, F: [22, -20], B: [6, 56], bendF: 1, sway: .05 * Math.sin(t * 1.1) });
  const abr = drawFig(tr, Cam, 'abrao', { x: 1400, y: GY, face: -1, head: .12, lean: .02, staffA: 0, F: [30, 62], B: [10, 60] });
  rodsOf(tr, [sar.rods[0], abr.rods[0]]);
  const f = 1 + .05 * Math.sin(t * .6);
  return { cam: [cx, 960, 1], lamps: [[cx + 80, 720, 1 * f * flick(0, t), 1]], expo: 1.85, sigB: 850, amb: .3 };
},
// 2 · "deixa a casa do pai": tilt up a long road that dissolves into the clouds
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const path = [[540, 4190], [250, 3620], [830, 3060], [300, 2480], [780, 1930], [500, 1380], [540, 880]];
  const segL = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), tot = segL.reduce((a, b) => a + b, 0);
  const p = eio(seg(lt, 1.0, 7.4)), d = p * tot; let i = 0, acc = 0; while (i < segL.length - 1 && d > acc + segL[i]) { acc += segL[i]; i++; }
  const u = clamp((d - acc) / segL[i]), px = lerp(path[i][0], path[i + 1][0], u), py = lerp(path[i][1], path[i + 1][1], u);
  const dir = path[i + 1][0] > path[i][0] ? 1 : -1;
  const cy = lerp(3860, py - 240, ss(seg(lt, .6, 2.4))) + 0, Cam = camM(540, cy, 1);
  skyW(tr, Cam, 300, 4400, [[0, '#f3d79a'], [.25, '#e8b86a'], [.55, '#6b88a8'], [.8, D.teal], [1, D.indigo]]);
  for (const [y, sc, f] of [[600, .5, 1], [1050, .62, 1], [1550, .72, 1], [2150, .84, 1], [2750, .95, 1], [3350, 1.05, 1]]) { place(tr, Cam, (y % 2 ? A.gRidge2 : A.gRidge), -900, y, sc * 1.1, sc * 1.1, 0); place(tr, Cam, A.hRidge2, -1500, y + 160, sc, sc, 0); }
  // road segments
  path.slice(1).forEach((q, k) => { const a = path[k], dx = q[0] - a[0], dy = q[1] - a[1], L = Math.hypot(dx, dy), sc = lerp(1.7, .42, k / 6); place(tr, Cam, A.road, a[0], a[1], sc, L / 900, Math.atan2(-dx, dy)); });
  place(tr, Cam, A.gNight, -900, 4190, 1.0, 1); rectW(tr, Cam, -2000, 4300, 4000, 5200, D.indigo);
  place(tr, Cam, A.houses[2], 540, 4200, 2.1, 2.1); place(tr, Cam, A.palm2, 90, 4200, 1.4);
  const cl = lerp(0, -520, ss(seg(lt, 5.6, 8.07)));
  place(tr, Cam, A.cloudBand, -200, 620 + cl, 1.0, 1.2); place(tr, Cam, A.cloudBand2, 100, 300 + cl * .6, 1, 1);
  const k = lerp(.95, .34, p), ph = t * WALK;
  const r = drawFig(tr, Cam, 'abrao', { x: px, y: py, face: dir, k, walk: lt > 1 ? 1 - ss(seg(lt, 7.2, 7.6)) : 0, ph, head: -.08, staffA: .05, F: [30, 62], B: [-8, 60], sway: .07 * Math.sin(ph) }, { rivets: k > .5 });
  const bt = lerp(1.0, .75, ss(seg(lt, 3, 7)));
  return { cam: [540, cy, 1], lamps: [[540, cy - 140, 1 * bt * flick(0, t), 1], [540, cy - 800, .8 * ss(seg(lt, 4, 7)), 1]], expo: 1.65, sigB: 1000, amb: .3 };
},
// 3 · the promise: stars are lit one by one; the light of the cloth grows as the descendants multiply
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const e = eio(seg(lt, .2, 7.7)), cy = lerp(-120, 960, e), Cam = camM(540, cy, 1);
  skyW(tr, Cam, -1300, GY, [[0, '#2a3f7a'], [.6, '#3a5a9a'], [1, '#5a7aa8']]);
  const N = 110; const stars = [];
  for (let k = 0; k < N; k++) stars.push([40 + hash(k * 3.7) * 1000, -1150 + hash(k * 5.9) * 2250, 5 + hash(k * 7.1) * 12, .5 + 5.6 * Math.pow(k / N, 1.7)]);
  stars.forEach(([x, y, r, tk], k) => { const u = clamp((lt - tk) / .35); if (u <= 0) return; tr.save(); setM(tr, Cam); tr.globalCompositeOperation = 'multiply'; tr.globalAlpha = u; tr.fillStyle = '#1a2f62'; tr.fillRect(0, 0, 0, 0); tr.restore(); });
  // stars are carved into a dark dyed sky piece: paint the sky dark, then holes are cut by drawing the lit stars as light 'lifts' (inverse): so draw dark sky with all stars OPEN and cover the unlit with stoppers
  const [cc, g] = TMP; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); setM(g, Cam);
  g.fillStyle = '#16264e'; g.fillRect(-100, -1300, 1300, GY + 1300);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  stars.forEach(([x, y, r, tk]) => { const u = ss(clamp((lt - tk) / .45)); if (u <= 0) return; const rr = 1.5 * r * (u < 1 ? u * 1.5 : 1) * (1 + .06 * Math.sin(t * 3 + x)); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? rr * .3 : rr * 1.1; i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.beginPath(); g.arc(x, y, rr * .3, 0, 7); g.fill(); });
  g.setTransform(1, 0, 0, 1, 0, 0); tr.save(); tr.globalCompositeOperation = 'multiply'; tr.globalAlpha = .93; tr.drawImage(cc, 0, 0); tr.restore();
  tile(tr, Cam, A.hRidge, -1000, GY, 540, .5, 1.1); tile(tr, Cam, A.gNight, -1000, GY, 540, 1); rectW(tr, Cam, -2000, GY + 120, 4000, 3200, D.indigo);
  const hd = -.46 + .03 * Math.sin(t * .8);
  const a = drawFig(tr, Cam, 'abrao', { x: 430, y: GY, face: 1, head: hd, staffA: 0, F: [30, 62], B: [24, -20], bendB: -1, lean: -.02 });
  const s = drawFig(tr, Cam, 'sarai', { x: 650, y: GY, face: 1, head: hd + .06, F: [14, 20], B: [8, 56], sway: .04 * Math.sin(t) });
  rodsOf(tr, [a.rods[0], s.rods[0]]);
  const I = lerp(.6, 1.1, ss(seg(lt, .6, 7.2)));
  return { cam: [540, cy, 1], lamps: [[540, cy - 100, I * flick(0, t), 1], [540, 1000, .9 * ss(seg(lt, 2, 5)) * flick(2, t), 1]], expo: lerp(1.6, 2.05, ss(seg(lt, .6, 7))), sigB: 1000, amb: .25 };
},
// 4 · "75 anos": close on the old man, crash zoom on the beat, head lifts
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const crash = lt > 1.45 ? ss(seg(lt, 1.45, 1.66)) : 0, z = lerp(1.5, 1.85, crash) + .08 * seg(lt, 1.7, 4.14), cx = 580, cy = GY - 400 - crash * 20, Cam = camM(cx, cy, z);
  skyW(tr, Cam, -800, GY, [[0, '#4a2a3a'], [.5, '#b0602c'], [1, '#e8a04a']]);
  tile(tr, Cam, A.oRidge2, -1000, GY, cx, .8, 1);
  rectW(tr, Cam, -2000, GY + 6, 4000, 3200, D.crim);
  const head = lerp(.28, -.16, ss(seg(lt, 1.35, 2.0))) + .015 * Math.sin(t * 2);
  const r = drawFig(tr, Cam, 'abrao', { x: 520, y: GY, face: 1, head, lean: lerp(.05, -.02, ss(seg(lt, 1.35, 2.0))), staffA: 0, F: [30, 62], B: [22, 20], bendB: -1, sway: .02 * Math.sin(t) });
  return { cam: [cx, cy, z], lamps: [[cx - 80, cy - 220, 1.05 * flick(0, t), 1]], expo: 1.8, sigB: 800, amb: .3 };
},
// 5 · the departure: a procession, one dye at a time, lateral pan
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const lead = 520 + lt * 170, cx = lead - 330 + lt * 0, zz = lerp(1, .8, ss(seg(lt, 3.0, 7.19))), Cam = camM(cx, 960 + (zz < 1 ? (1 - zz) * 200 : 0), zz);
  skyW(tr, Cam, -600, GY, [[0, D.hide], [.5, '#f0c878'], [1, '#e8a54a']]);
  tile(tr, Cam, A.hRidge2, -1000, GY - 10, cx, .45, 1); tile(tr, Cam, A.dRidge, -1000, GY - 4, cx, .7, .9);
  [[120, 0], [420, 1], [760, 4]].forEach(([x, i]) => place(tr, Cam, A.houses[i], x + cx * .12, GY - 14, .9, .9));
  tile(tr, Cam, A.gGold, -1000, GY, cx, 1); rectW(tr, Cam, cx - 2000, GY + 120, cx + 4000, 3200, D.gold);
  const ph = t * WALK, rods = [];
  const order = [['sheep', lead - 1200, 0], ['sheep', lead - 1100, 1], ['donkey', lead - 930, 0], ['servB', lead - 760, 1.1], ['lo', lead - 510, 2.2], ['sarai', lead - 260, .6], ['abrao', lead, 0]];
  for (const [kind, x, o] of order) {
    if (kind === 'sheep') drawSheep(tr, Cam, x, GY - 4, ph + o * 2, 1, 1, 1);
    else if (kind === 'donkey') drawDonkey(tr, Cam, x, GY, ph + 1, 1, 1);
    else { const staff = kind === 'abrao' || kind === 'lo'; const r = drawFig(tr, Cam, kind, { x, y: GY, face: 1, walk: 1, ph: ph + o, head: -.04, lean: .03, staffA: staff ? .12 * Math.sin(ph + o) : null, F: staff ? [30, 62] : undefined, sway: .1 * Math.sin(ph + o + 1) }, { jar: kind === 'servB', rivets: kind === 'abrao' || kind === 'sarai' }); rods.push(r.rods[0]); }
  }
  rodsOf(tr, rods.slice(-2));
  return { cam: [cx, 960, zz], lamps: [[cx + 150, 560, 1 * flick(0, t), 1]], expo: 1.9, sigB: 1000, amb: .3 };
},
// 6 · the road: the lamp rises over the cloth three times (three days)
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const cx = 800 + lt * 360 + 60 * lt * lt, Cam = camM(cx, 960, 1), fr = (lt / 1.24) % 1, k = Math.floor(lt / 1.24);
  const sx = cx + lerp(-520, 520, fr), sy = GY - 330 - Math.sin(fr * Math.PI) * 620;
  const skyc = [['#b46a3a', '#f2c068'], ['#3e8a9a', '#f6dea0'], ['#c35a2a', '#f4b25a']][Math.min(2, k)];
  skyW(tr, Cam, -600, GY, [[0, D.hide], [.4, skyc[1]], [1, skyc[0]]]);
  place(tr, Cam, A.sun, sx, sy, 1, 1, lt * .5);
  tile(tr, Cam, A.gRidge2, -1000, GY - 20, cx, .4, 1); tile(tr, Cam, A.dRidge, -1000, GY - 4, cx, .65, .85);
  tile(tr, Cam, A.gGold, -1000, GY, cx, 1); rectW(tr, Cam, cx - 2000, GY + 120, cx + 4000, 3200, D.gold);
  const ph = t * 9; const lead = cx + 80;
  for (let i = 0; i < 6; i++) { const x = lead - i * 150, kind = ['abrao', 'sarai', 'lo', 'servB', 'servA', 'servB'][i]; if (i === 3) { drawDonkey(tr, Cam, x - 40, GY + 2, ph, 1, 1); continue; } drawFig(tr, Cam, kind, { x, y: GY + 4, k: .75, walk: 1, ph: ph + i, head: -.03, staffA: kind === 'abrao' || kind === 'lo' ? .1 : null, F: kind === 'abrao' || kind === 'lo' ? [30, 62] : undefined }, { rivets: false }); }
  return { cam: [cx, 960, 1], lamps: [[sx, sy + 40, 1.2 * flick(0, t), 1]], expo: 1.7, sigB: 900, amb: .35 };
},
// 7 · Siquém: the oak, and people already there; empty cloth between the pieces
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const push = ss(seg(lt, 3.6, 7.19)), z = lerp(1, 1.4, push), cx = lerp(660, 800, ss(seg(lt, 0, 7))), cy = lerp(960, 900, push), Cam = camM(cx, cy, z);
  skyW(tr, Cam, -800, GY, [[0, '#9ec8a0'], [.5, '#f1e3a0'], [1, '#e6bb64']]);
  tile(tr, Cam, A.gRidge2, -1000, GY - 20, cx, .5, 1); tile(tr, Cam, A.gRidge, -1000, GY - 4, cx, .75, .8);
  tile(tr, Cam, A.gGreen, -1000, GY, cx, 1); rectW(tr, Cam, -2000, GY + 120, 6000, 3200, D.jade);
  place(tr, Cam, A.oakLeaf, 980, GY + 4, 1.5);
  const ph = t * WALK, ax = lerp(-80, 560, ss(seg(lt, .2, 3.4))), walking = lt < 3.5 ? 1 : 0;
  drawFig(tr, Cam, 'canA', { x: 870, y: GY, face: -1, head: .05 + .03 * Math.sin(t * .7), F: [24, 20], B: [6, 56], sway: .05 * Math.sin(t) });
  drawFig(tr, Cam, 'canB', { x: 1060, y: GY, face: -1, head: -.02 + .03 * Math.sin(t * .9 + 1), F: [14, 58], B: [-4, 60] });
  const r = drawFig(tr, Cam, 'abrao', { x: ax, y: GY, face: 1, walk: walking * ss(seg(lt, 3.4, 3.0)), ph, head: lt > 3.5 ? .1 : -.02, lean: .02, staffA: .08 * Math.sin(ph) * walking, F: [30, 62], B: [8, 60], sway: .08 * Math.sin(ph) });
  rodsOf(tr, [r.rods[0]]);
  return { cam: [cx, cy, z], lamps: [[cx, 640, 1.05 * flick(0, t), 1]], expo: 1.85, sigB: 900, amb: .3 };
},
// 8 · God appears as light only: a lamp flares above the oak, a cone opens in the dark
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const z = lerp(.95, 1.3, eio(lt / DURS[8])), cx = 560, cy = lerp(900, 800, eio(lt / DURS[8])), Cam = camM(cx, cy, z);
  const fl = lt < .9 ? 1.7 - .7 * ss(lt / .9) : 1;
  beamSky(tr, Cam, 540, -1500, GY, 300, [[0, '#0f1c3e'], [.5, '#2a4a70'], [1, '#6b5a4a']], .9);
  tile(tr, Cam, A.gRidge2, -1000, GY - 20, cx, .5, 1, .95);
  tile(tr, Cam, A.gGreen, -1000, GY, cx, 1); rectW(tr, Cam, -2000, GY + 120, 4000, 3200, D.jade);
  place(tr, Cam, A.oakLeaf, 700, GY + 4, 1.2);
  const hd = -.45 + .03 * Math.sin(t * 1.5);
  const r = drawFig(tr, Cam, 'abrao', { x: 440, y: GY, face: 1, head: hd, lean: -.03, staffA: 0, F: [30, 62], B: [28, -10], bendB: -1, sway: .03 * Math.sin(t) });
  return { cam: [cx, cy, z], lamps: [[540, GY - 900, 1.3 * fl * flick(1, t), 1], [540, GY - 150, .5, .7]], expo: 1.65, sigB: 800, amb: .25 };
},
// 9 · the altar, not a tower: stones are stacked while the brick tower lifts off the cloth, grows and blurs away
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const z = 1.15, cx = 600, cy = GY - 300, Cam = camM(cx, cy, z);
  skyW(tr, Cam, -800, GY, [[0, '#3c2a4a'], [.5, '#c8602c'], [1, '#f0b258']]);
  const lift = ss(seg(lt, .1, 3.3));
  tr.save(); tr.filter = `blur(${lift * 18}px)`; place(tr, Cam, A.tower, 820, GY - 30 + lift * 120, 1 + lift * 1.6, 1 + lift * 1.6, 0, 1 - ss(seg(lt, 2.1, 3.6))); tr.restore();
  tile(tr, Cam, A.oRidge2, -1000, GY - 10, cx, .85, 1, .95);
  tile(tr, Cam, A.gSunset, -1000, GY, cx, 1); rectW(tr, Cam, -2000, GY + 120, 4000, 3200, D.orange);
  const times = [.5, 1.1, 1.7, 2.3, 2.9], sx = 640;
  times.forEach((tk, i) => { const u = seg(lt, tk, tk + .4); if (u <= 0) return; const yEnd = GY - 6 - i * 38, y = lerp(yEnd - 130, yEnd, eo(u)); place(tr, Cam, A.stones[i], sx + (i % 2 ? 6 : -6), y, 1.7, 1.7, (i % 2 ? .04 : -.05) * (1 - u)); });
  const reach = Math.sin(((lt - .1) / .6) * Math.PI);
  tr.save(); tr.beginPath(); tr.rect(0, 0, W, (GY + 4 - cy) * z + H / 2); tr.clip();
  const r = drawFig(tr, Cam, 'abrao', { x: 440, y: GY + 96, face: 1, head: .45, lean: .5, bob: 0, staffA: null, F: [88, 70 + 14 * Math.sin(lt * 5.2)], B: [80, 80], bendF: -1, bendB: 1, sway: .06 });
  tr.restore();
  return { cam: [cx, cy, z], lamps: [[cx + 50, cy - 260, 1.0 * flick(0, t), 1]], expo: 1.7, sigB: 800, amb: .3, lcol: [1, .72, .42] };
},
// 10 · Betel at sunset: arms raised at the altar; the slow pull back into the wide
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const e = eio(lt / DURS[10]), z = lerp(1.3, .95, e), cx = lerp(590, 600, e), cy = lerp(GY - 420, 930, e), Cam = camM(cx, cy, z);
  skyW(tr, Cam, -900, GY, [[0, '#512e5a'], [.45, '#d4562a'], [1, '#f5b04a']]);
  place(tr, Cam, A.sun, 720, GY - 330, 1.35, 1.35, t * .2);
  tile(tr, Cam, A.oRidge, -1000, GY - 16, cx, .7, 1, 1); tile(tr, Cam, A.oRidge2, -1000, GY, cx, .9, .9, 1);
  tile(tr, Cam, A.gSunset, -1000, GY, cx, 1); rectW(tr, Cam, -2000, GY + 120, 4000, 3200, D.orange);
  for (let i = 0; i < 5; i++) place(tr, Cam, A.stones[i], 690 + (i % 2 ? 5 : -5), GY - 6 - i * 38, 1.7, 1.7, (i % 2 ? .04 : -.05));
  const up = ss(seg(lt, .4, 1.8));
  const r = drawFig(tr, Cam, 'abrao', { x: 500, y: GY, face: 1, head: lerp(-.1, -.42, up), lean: lerp(0, -.05, up), staffA: null, F: [lerp(30, 24, up), lerp(62, -176, up)], B: [lerp(6, -4, up), lerp(60, -168, up)], bendF: 1, bendB: 1, sway: .05 * Math.sin(t * 1.2) });
  rodsOf(tr, [r.rods[0]]);
  return { cam: [cx, cy, z], lamps: [[720, GY - 330, 1.1 * flick(0, t), 1], [690, GY - 110, (.55 + .1 * Math.sin(t * 11)) * ss(seg(lt, .8, 1.6)), .9]], expo: 1.55, sigB: 850, amb: .25, lcol: [1, .7, .4] };
},
// 11 · south: the caravan goes down the slope and the colour drains out of the land
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const dry = ss(seg(lt, .3, 3.4)), cx = 800 + lt * 170, cy = 960 + lt * 38, Cam = camM(cx, cy, .85);
  skyW(tr, Cam, -600, GY + 400, [[0, D.hide], [.5, '#f2d28a'], [1, '#e8b862']]);
  tile(tr, Cam, A.gRidge2, -1000, GY - 20, cx, .6, 1, 1 - dry); tile(tr, Cam, A.dRidge2, -1000, GY - 20, cx, .6, 1, dry);
  tile(tr, Cam, A.gRidge, -1000, GY - 4, cx, .8, .9, 1 - dry); tile(tr, Cam, A.dRidge, -1000, GY - 4, cx, .8, .9, dry);
  const slope = .12;
  tr.save(); setM(tr, mul(Cam, mul(T(cx - 900, GY - 60 + (cx - 900 - 400) * 0), R(slope)))); tr.restore(); setM(tr, ID);
  const gy = x => GY + (x - 600) * slope;
  for (const [pc, al] of [[A.gGreen, 1 - dry], [A.gDry, dry]]) { place(tr, Cam, pc, cx - 1300, gy(cx - 1300) - 20, 1, 1, slope, al); }
  tr.save(); tr.globalCompositeOperation = 'multiply'; setM(tr, Cam); tr.beginPath(); tr.moveTo(cx - 1500, gy(cx - 1500) + 100); tr.lineTo(cx + 1500, gy(cx + 1500) + 100); tr.lineTo(cx + 1500, 4000); tr.lineTo(cx - 1500, 4000); tr.closePath(); tr.fillStyle = D.hide2; tr.globalAlpha = dry; tr.fill(); tr.fillStyle = D.jade; tr.globalAlpha = 1 - dry; tr.fill(); tr.restore(); setM(tr, ID);
  const ph = t * WALK, lead = cx + 220;
  for (let i = 0; i < 5; i++) { const x = lead - i * 215, kind = ['abrao', 'sarai', 'lo', 'servB', 'servA'][i]; if (i === 3) { drawDonkey(tr, Cam, x - 40, gy(x - 40), ph, 1, 1); continue; } drawFig(tr, Cam, kind, { x, y: gy(x), k: .9, walk: 1, ph: ph + i, lean: .05, head: .06, staffA: kind === 'abrao' || kind === 'lo' ? .1 : null, F: kind === 'abrao' || kind === 'lo' ? [30, 62] : undefined, sway: .08 * Math.sin(ph + i) }, { rivets: i < 2 }); }
  const w = dry;
  return { cam: [cx, cy, .85], lamps: [[cx + 60, cy - 520, 1.05 * flick(0, t), 1]], expo: 1.8 + .25 * w, sigB: 950, amb: .3, lcol: [1, lerp(.77, .9, w), lerp(.46, .68, w)], haze: .5 * w };
},
// 12 · famine: the same oak, repainted dry, three lamps bleaching the cloth; locked wide
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const z = 1 + .05 * lt / DURS[12], cx = 780, Cam = camM(cx, 930, z);
  skyW(tr, Cam, -800, GY, [[0, '#f6ead0'], [.6, '#f3dfae'], [1, '#e9c987']]);
  tile(tr, Cam, A.dRidge2, -1000, GY - 20, cx, .5, 1); tile(tr, Cam, A.dRidge, -1000, GY - 4, cx, .75, .8);
  const lv = Math.min(3, Math.floor(lt / .8));
  place(tr, Cam, A.crack[lv], -1000, GY - 6, 1, 1); place(tr, Cam, A.gDry, -1000, GY, 1, 1, 0, .85);
  rectW(tr, Cam, -2000, GY + 120, 4000, 3200, D.hide2);
  place(tr, Cam, A.oakBare, 1050, GY + 4, 1.15);
  drawFig(tr, Cam, 'sarai', { x: 380, y: GY, face: 1, head: .22, lean: .06, F: [10, 40], B: [0, 60], sway: .03 * Math.sin(t) });
  const r = drawFig(tr, Cam, 'abrao', { x: 520, y: GY, face: 1, head: .24, lean: .07, staffA: 0, F: [30, 62], B: [10, 60], sway: .03 * Math.sin(t * 1.1) });
  return { cam: [cx, 930, z], lamps: [[cx - 260, 360, 1 * flick(0, t), 1], [cx + 230, 340, 1 * flick(1, t), 1], [cx, 560, 1.1 * flick(2, t), 1]], expo: 1.25, sigB: 1100, amb: .5, haze: 1.2, lcol: [1, .86, .62], time: t };
},
// 13 · crossroads at dusk: empty cloth between the couple and the two roads
c => {
  const { lt, t, A, tr } = c; clear(tr);
  const e = eio(lt / DURS[13]), z = lerp(1.0, 1.28, e), cx = lerp(560, 640, e), cy = lerp(950, 900, e), Cam = camM(cx, cy, z);
  const dusk = ss(seg(lt, 0, 5.4));
  skyW(tr, Cam, -900, GY, [[0, D.indigo], [.5, '#8a3a4a'], [1, '#e8933f']]);
  place(tr, Cam, A.cloudBand2, -300, 420, 1.2, 1.3, 0, .9);
  tile(tr, Cam, A.dRidge2, -1000, GY - 20, cx, .5, 1, 1); tile(tr, Cam, A.hRidge2, -1000, GY - 10, cx, .7, .9, .8);
  rectW(tr, Cam, -2000, GY + 6, 4000, 3200, D.hide2); tile(tr, Cam, A.gDry, -1000, GY, cx, 1);
  // two roads fork away from the cairn
  for (const [ex, ey] of [[1180, GY - 70], [980, GY - 470]]) {   // tapered road: wide at the cairn, narrowing toward the far hills
    const x0 = 600, y0 = GY + 34, n = Math.hypot(ex - x0, ey - y0), nx = -(ey - y0) / n, ny = (ex - x0) / n;
    tr.save(); tr.globalCompositeOperation = 'multiply'; setM(tr, Cam); tr.beginPath(); tr.moveTo(x0 + nx * 44, y0 + ny * 44); tr.lineTo(ex + nx * 18, ey + ny * 18); tr.lineTo(ex - nx * 18, ey - ny * 18); tr.lineTo(x0 - nx * 44, y0 - ny * 44); tr.closePath();
    tr.fillStyle = D.hide; tr.fill(); tr.strokeStyle = D.ink; tr.lineWidth = 3; tr.stroke(); tr.setLineDash([14, 22]); tr.lineWidth = 2; tr.beginPath(); tr.moveTo(x0, y0); tr.lineTo(ex, ey); tr.stroke(); tr.restore(); setM(tr, ID);
  }
  for (let i = 0; i < 4; i++) place(tr, Cam, A.stones[i], 600, GY + 24 - i * 30, 1.2, 1.2, i * .1);
  const a = drawFig(tr, Cam, 'abrao', { x: 420, y: GY + 20, k: 1.12, face: 1, head: -.04 + .03 * Math.sin(t * .6), lean: .02, staffA: 0, F: [30, 62], B: [10, 58] });
  const s = drawFig(tr, Cam, 'sarai', { x: 270, y: GY + 20, k: 1.05, face: 1, head: .02, F: [12, 44], B: [0, 60], sway: .04 * Math.sin(t) });
  rodsOf(tr, [a.rods[0], s.rods[0]]);
  return { cam: [cx, cy, z], lamps: [[cx - 100, cy - 380, lerp(1.1, .5, dusk) * flick(0, t), 1]], expo: lerp(1.8, 1.4, dusk), sigB: 900, amb: .28, lcol: [1, .72, .42] };
},
// 14 · back to the night: the dark plate presses in again (loop; last frame = first frame of shot 0)
c => {
  const { lt, t } = c, d = DURS[14];
  const z = lerp(1.0, 1.85, eio(seg(lt, .9, d))), sPl = lt < .2 ? 6.4 : lerp(6.2, 1.0, 1 - Math.pow(1 - seg(lt, .2, d), 3));
  const head = lerp(-.3, -.34, seg(lt, 0, d));
  const nf = nightFace(c, z, Math.max(1, sPl), .75, head);
  rodsOf(c.tr, nf.r.rods);
  return { cam: nf.cam, lamps: [[540, GY - 200, .55, .8], [540, 120, .5 * flick(1, t), 1]], expo: 1.5, sigB: 800, amb: .22 };
}
];
export { nightFace };
