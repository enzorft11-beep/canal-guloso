// Storyteller's placard (subtitles), series header, cut-letter title plaques on rods. All original; fonts OFL (Cormorant Garamond, Cinzel).
import { piece, drawPiece, fill, cut, cutLine, ink, meander, coin, DYE } from './carve.js';
import { cues, T0, DURS, TELAS, TITLE_IN } from './story.js';
import { D, setM } from './figs.js';
import { starPoly } from './set.js';
import { ss, seg, eo, clamp } from '/core/lib.js';

export const W = 1080, H = 1920, SUB_Y = 1330;
export const CUES = cues();
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
function wrap(g, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur); return lines;
}
function seal(g, x, y, s) {
  g.fillStyle = '#b3261b'; rr(g, x, y, s, s, 4); g.fill();
  g.strokeStyle = 'rgba(255,220,190,.55)'; g.lineWidth = 1.2; rr(g, x + 3.5, y + 3.5, s - 7, s - 7, 2); g.stroke();
  g.beginPath(); starPoly(g, x + s / 2, y + s / 2, s * .3, 0); g.fillStyle = '#f6dcc0'; g.fill();
}
export function subtitles(g, t) {
  const c = CUES.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const a = clamp((t - c.t0) / .2) * clamp((c.t1 - t) / .15 + .2), slide = 1 - eo((t - c.t0) / .22);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, a);
  g.font = '600 46px "Cormorant Garamond"';
  const maxW = 780, L = wrap(g, c.text, maxW), lh = 54, tw = Math.max(...L.map(s => g.measureText(s).width));
  const seal_s = 44, padL = 24, gap = 22, padR = 36, w = padL + seal_s + gap + tw + padR, h = L.length * lh + 34, x = W / 2 - w / 2, y = SUB_Y - h / 2 + slide * 18;
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 4;
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(46,22,14,.95)'); gr.addColorStop(.5, 'rgba(30,14,9,.95)'); gr.addColorStop(1, 'rgba(22,10,7,.95)');
  g.fillStyle = gr; rr(g, x, y, w, h, 7); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(168,129,63,.85)'; g.lineWidth = 1.6; rr(g, x + 6, y + 6, w - 12, h - 12, 4); g.stroke();
  seal(g, x + padL, y + (h - seal_s) / 2, seal_s);
  g.fillStyle = '#f3e2bf'; g.textAlign = 'left'; g.textBaseline = 'middle';
  L.forEach((s, i) => g.fillText(s, x + padL + seal_s + gap, y + 17 + lh / 2 + i * lh + 1));
  g.restore();
}
export function header(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = '600 25px Cinzel'; const s = 'DA CRIAÇÃO À CRUZ · PARTE 6', tw = g.measureText(s).width + 6 * s.length * .5;
  const w = tw + 70, h = 52, x = W / 2 - w / 2, y = 128;
  g.fillStyle = 'rgba(30,14,9,.9)'; rr(g, x, y, w, h, 6); g.fill(); g.strokeStyle = 'rgba(168,129,63,.85)'; g.lineWidth = 1.4; rr(g, x + 4, y + 4, w - 8, h - 8, 3); g.stroke();
  g.fillStyle = '#f0dcae'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '3px'; g.fillText(s, W / 2 + 1, y + h / 2 + 1); g.letterSpacing = '0px';
  g.restore();
}
// cut-letter title plaque: dark hide, carved border, letters cut out so they glow
const PL = {};
function plaque(txt) {
  if (PL[txt]) return PL[txt];
  const probe = document.createElement('canvas').getContext('2d');
  let size = 64; probe.font = `800 ${size}px Cinzel`; const up = txt.toUpperCase();
  let tw = probe.measureText(up).width; while (tw > 800 && size > 34) { size -= 4; probe.font = `800 ${size}px Cinzel`; tw = probe.measureText(up).width; }
  const w = tw + 130, h = size + 90;
  const pc = piece([-w / 2, -h / 2, w / 2, h / 2], g => {
    fill(g, '#2e1a10', q => q.rect(-w / 2, -h / 2, w, h));
    const inner = q => q.rect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32);
    cutLine(g, 2.4, q => { q.rect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20); });
    for (let x = -w / 2 + 32; x < w / 2 - 20; x += 22) { cut(g, q => { q.arc(x, -h / 2 + 24, 3, 0, 7); q.arc(x, h / 2 - 24, 3, 0, 7); }); }
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.font = `800 ${size}px Cinzel`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(up, 0, 4); g.restore();
    for (const [x, y] of [[-w / 2 + 14, -h / 2 + 14], [w / 2 - 14, -h / 2 + 14], [-w / 2 + 14, h / 2 - 14], [w / 2 - 14, h / 2 - 14]]) { fill(g, D.red, q => q.arc(x, y, 8, 0, 7)); cut(g, q => { q.arc(x, y, 3, 0, 7); }); }
    ink(g, 3, q => q.rect(-w / 2, -h / 2, w, h), D.red);
  }, { seed: 77, ss: 1.5 });
  return (PL[txt] = { pc, w, h, txt });
}
const TY = 400;
export function titles(g, t, i) {
  const parts = TELAS[i].split('|'), lt = t - T0[i] - TITLE_IN[i], dur = DURS[i] - TITLE_IN[i] - .2;
  if (lt < 0 || lt > dur) return [];
  const per = dur / parts.length, k = Math.min(parts.length - 1, Math.floor(lt / per)), u = lt - k * per;
  const pl = plaque(parts[k]);
  const enter = eo(u / .5), exit = ss(seg(u, per - .55, per - .05));
  const s = (2.3 - 1.3 * enter) * (1 + .7 * exit), blur = (1 - enter) * 26 + exit * 22, a = enter * (1 - exit) * 1;
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, a * 1.05); g.filter = blur > .5 ? `blur(${blur}px)` : 'none';
  // rods up to the top edge
  g.strokeStyle = '#2a1a10'; g.lineWidth = 5; g.lineCap = 'round';
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(540 + sx * pl.w * .42 * s, TY - pl.h / 2 * s); g.lineTo(540 + sx * (pl.w * .42 * s + 14), -60); g.stroke(); }
  setM(g, [s, 0, 0, s, 540, TY + (1 - enter) * 40 - exit * 30]); drawPiece(g, pl.pc);
  g.restore(); setM(g, [1, 0, 0, 1, 0, 0]);
  return [{ id: 'title' + i + '_' + k, text: parts[k], x0: 540 - pl.w / 2, y0: TY - pl.h / 2, x1: 540 + pl.w / 2, y1: TY + pl.h / 2 }];
}
export function headerTexts() { return [{ id: 'hdr', text: 'DA CRIAÇÃO À CRUZ · PARTE 6', x0: 250, y0: 128, x1: 830, y1: 180, pass: true }]; }
export function plaqueDraw(g, txt, x, y, s = 1, alpha = 1) {
  const pl = plaque(txt); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = alpha; setM(g, [s, 0, 0, s, x, y]); drawPiece(g, pl.pc); g.restore(); setM(g, [1, 0, 0, 1, 0, 0]); return pl;
}
