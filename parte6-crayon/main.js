// Abrão (Da Criação à Cruz, Parte 6), Crayon Picture Book, 1080x1920, 80 s: 15 pages of one picture book, joined by page turns
import { makeComp } from './gl.js';
import { layer, clear, text, BOIL, CAM, W, H } from './crayon.js';
import { group, clearGroup } from './rig.js';
import { PAL } from './pal.js';
import { DUR, T0, DURS, TELAS as TELAS0, TITLE_IN, cues, sceneAt } from './story.js';
const TELAS = TELAS0.map((x, i) => i === 0 ? 'Sai da|tua terra' : x);
import { SC } from './scenes.js';
import { clamp, hash, ss } from '/core/lib.js';
const K = PAL.crayon, Q = new URLSearchParams(location.search);
const glc = document.getElementById('gl'), out = document.getElementById('out'), og = out.getContext('2d');
const comp = makeComp(glc);
await Promise.all(['400 40px "Patrick Hand"', '700 40px Gaegu', '400 40px Gaegu'].map(f => document.fonts.load(f, 'ÃÉÇÍÓÂÊÔÁÚãéçíóâêôáú')));
const BG = { f: layer(), l: layer() }, M = group(), H_ = group(), FX = layer(), WASH = layer(), SUBK = layer(), SUBT = layer(), TT = layer(), TK = layer();
const CUES = cues(); window.CUES = CUES;
const TURN = .42;            // seconds of page turn at the end of every page
let lastTexts = [];
const bufA = document.createElement('canvas'), bufB = document.createElement('canvas'); bufA.width = bufB.width = W; bufA.height = bufB.height = H;

function paintPage(i, lt, t) {
  [BG.f, BG.l, FX, WASH, SUBK, SUBT, TT, TK].forEach(clear); clearGroup(M); clearGroup(H_);
  BOIL.step = Math.floor(lt * 12 + 1e-6); BOIL.amp = 1; CAM.x = 540; CAM.y = 960; CAM.s = 1;
  const r = SC[i]({ lt, t, BG, M, H: H_, FX, WASH }) || {};
  BOIL.amp = r.boil ?? 1;
  const camS = { x: CAM.x, y: CAM.y, s: CAM.s };
  // paper tooth is anchored to this page (different offset per page)
  comp.paperCam(CAM.x + i * 977, CAM.y + i * 531, CAM.s);
  comp.begin(PAL.paper, [i * 137, i * 71]);
  comp.crayon(BG.f.c); comp.crayon(BG.l.c);
  const go = [hash(BOIL.step + i) * 300, hash(BOIL.step + 7 + i) * 300];
  comp.group(M, { goff: go });
  if (r.wash) comp.wash(WASH.c, { color: PAL.wash });
  comp.group(H_, { goff: go });
  comp.crayon(FX.c, { goff: go });
  // hud (screen space)
  CAM.x = 540; CAM.y = 960; CAM.s = 1;
  const dark = !!r.dark;
  if (!r.capa) hud(i, lt, t, dark);
  comp.knock(SUBK.c); comp.crayon(SUBT.c);
  comp.crayon(TT.c, { goff: go });
  comp.finish({ vig: 0.3, emb: 0.55, poff: [i * 137, i * 71] });
  return r;
}
function wrap(g, str, maxW) {
  const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur); return lines;
}
function hud(i, lt, t, dark) {
  // series header, small, written on the page
  text(TT, 'DA CRIAÇÃO À CRUZ · PARTE 6', 540, 84, { size: 33, col: dark ? K.white : K.ink, p: .95, seed: 3, track: 2, stroke: .8 });
  // scene title, hand-lettered letter by letter
  const parts = TELAS[i].split('|'), t0 = TITLE_IN[i], size0 = parts.length > 1 ? 104 : 124;
  lastTexts = [{ id: 'hdr', text: 'DA CRIAÇÃO À CRUZ · PARTE 6', x0: 150, y0: 50, x1: 930, y1: 100, pass: true }];
  let y = 300;
  const g = TT.g; parts.forEach((p, k) => {
    g.save(); g.font = `700 ${size0}px Gaegu`; let size = size0; const w0 = g.measureText(p).width; if (w0 > 940) size = size0 * 940 / w0; g.restore();
    const n = [...p].length, rv = clamp((lt - t0 - k * .55) / (.09 * n + .3));
    const tw = (() => { g.save(); g.font = `700 ${size}px Gaegu`; const w = g.measureText(p).width; g.restore(); return w; })();
    if (rv > 0) text(TT, p, 70, y, { size, font: 'Gaegu', weight: 700, align: 'left', col: dark ? K.yellow : K.ink, reveal: rv, p: .98, stroke: 3, seed: 20 + i * 3 + k });
    lastTexts.push({ id: 'ttl' + i + '_' + k, text: p, x0: 70, y0: y - size * .8, x1: 70 + tw, y1: y + size * .25 });
    y += size * .95;
  });
  // printed words of the book: subtitles on a ragged patch of blank paper
  const C = CUES.find(c => t >= c.t0 && t < c.t1);
  if (C) {
    const sg = SUBK.g; sg.save(); sg.font = '400 52px "Patrick Hand"';
    const lines = wrap(sg, C.text, 900), lh = 62, tw = Math.max(...lines.map(l => sg.measureText(l).width)); sg.restore();
    const cx = 540, cy = 1330 + (lines.length - 1) * lh / 2 - 6, hw = tw / 2 + 50, hh = lines.length * lh / 2 + 22;
    sg.save(); sg.fillStyle = '#000'; sg.beginPath();
    for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2, px = Math.cos(th), py = Math.sin(th), sq = Math.pow(Math.abs(px), .28) * Math.sign(px), sy_ = Math.pow(Math.abs(py), .6) * Math.sign(py), n = 1 + .05 * Math.sin(th * 7 + 1.3) + .025 * Math.sin(th * 17); const X = cx + sq * hw * n, Y = cy + sy_ * hh * n; a ? sg.lineTo(X, Y) : sg.moveTo(X, Y); }
    sg.closePath(); sg.fill(); sg.restore();
    const rv = clamp((t - C.t0) / .35);
    lines.forEach((l, k) => text(SUBT, l, cx, cy - (lines.length - 1) * lh / 2 + k * lh + 18, { size: 52, col: K.ink, reveal: rv, seed: 11 + Math.round(C.t0 * 3) + k, p: 1, stroke: 1 }));
  }
}
// page turn: A (finishing page) lifts away from B (the next page); hinge on the left (book) or the top (notepad)
function turn(i, t, k) {
  const A = paintPage(i, t - T0[i], t); bufA.getContext('2d').drawImage(glc, 0, 0);
  paintPage(i + 1, 0, T0[i + 1]); bufB.getContext('2d').drawImage(glc, 0, 0);
  og.drawImage(bufB, 0, 0);
  const th = ss(k) * Math.PI / 2, c = Math.cos(th), s = Math.sin(th), side = i % 2 === 0, N = side ? 54 : 72;
  // shadow cast on the next page by the lifting one
  og.save(); og.globalAlpha = .38 * s * (1 - k * .4);
  if (side) { const gr = og.createLinearGradient(W * c, 0, W * c + 150, 0); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = gr; og.fillRect(W * c, 0, 160, H); }
  else { const gr = og.createLinearGradient(0, H * c, 0, H * c + 150); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = gr; og.fillRect(0, H * c, W, 160); }
  og.restore();
  for (let j = 0; j < N; j++) {
    const u0 = j / N, u1 = (j + 1) / N, lift = 1 + .09 * s * u0;
    if (side) { const dh = H * lift; og.drawImage(bufA, u0 * W, 0, W / N + 1, H, u0 * W * c, (H - dh) / 2, W / N * c + 1.5, dh); }
    else { const dw = W * lift; og.drawImage(bufA, 0, u0 * H, W, H / N + 1, (W - dw) / 2, u0 * H * c, dw, H / N * c + 1.5); }
  }
  og.save(); og.globalAlpha = .28 * s; og.fillStyle = '#2d3263'; if (side) og.fillRect(0, 0, W * c, H); else og.fillRect(0, 0, W, H * c); og.restore();
}
function render(t) {
  t = Math.min(Math.max(t, 0), DUR - 1e-4);
  const sh = Q.get('capa') ? '15' : Q.get('shot'); let i = sh != null ? +sh : sceneAt(t);
  const lt = sh != null ? t : t - T0[i];
  const tl = DURS[i] - lt;
  if (sh == null && i < 14 && tl < TURN) { turn(i, t, 1 - tl / TURN); return; }
  paintPage(i, lt, t); og.drawImage(glc, 0, 0);
}
window.render = render; window.DUR = DUR; window.TEXTS = () => lastTexts;
render(parseFloat(Q.get('t') ?? '1'));
window.READY = true;
