// Subtitles on the tape (overlay canvas → CRT pass), series header, chrome titles glowing through the emissive layer.
import { W, H, rgba } from './cel.js';
import { cues, T0, DURS, TELAS, TITLE_IN } from './story.js';

export const SUB_Y = 1330;
const CUES = cues();
function wrap(g, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur); return lines;
}
export function subtitles(ov, t) {
  ov.clearRect(0, 0, W, H);
  const c = CUES.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  ov.font = '600 56px "Barlow SC"'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round';
  const L = wrap(ov, c.text, 900), lh = 64, y0 = SUB_Y - (L.length - 1) * lh / 2;
  L.forEach((s, i) => {
    const y = y0 + i * lh;
    ov.fillStyle = 'rgba(0,0,0,.45)'; ov.fillText(s, W / 2 + 3, y + 4);
    ov.strokeStyle = '#1e1428'; ov.lineWidth = 11; ov.strokeText(s, W / 2, y);
    ov.fillStyle = '#ffeeb0'; ov.fillText(s, W / 2, y);
  });
}
export function header(g, e) {
  g.font = '800 30px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(10,6,20,.8)'; g.lineWidth = 7; g.strokeText('DA CRIAÇÃO À CRUZ · PARTE 6', W / 2, 150);
  g.fillStyle = '#f3e2b8'; g.fillText('DA CRIAÇÃO À CRUZ · PARTE 6', W / 2, 150);
}
// chrome title: heavy italic, gradient sky → white horizon → violet → pink → gold, dark + neon outline; flickers on at 12 fps, star glint
function chromeText(g, e, s, x, y, size, a, glint) {
  g.save(); g.globalAlpha = a; g.font = `italic 900 ${size}px Kanit`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const top = y - size * .55, bot = y + size * .5;
  g.strokeStyle = 'rgba(10,4,20,.55)'; g.lineWidth = size * .3; g.strokeText(s, x + 4, y + 6);
  g.strokeStyle = '#ff6fbc'; g.lineWidth = size * .17; g.strokeText(s, x, y);
  g.strokeStyle = '#1a0c2a'; g.lineWidth = size * .11; g.strokeText(s, x, y);
  const gr = g.createLinearGradient(0, top, 0, bot);
  gr.addColorStop(0, '#7fd0ff'); gr.addColorStop(.42, '#e8f6ff'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.53, '#6a4aa8'); gr.addColorStop(.72, '#ff7ab8'); gr.addColorStop(1, '#ffd27a');
  g.fillStyle = gr; g.fillText(s, x, y);
  g.restore();
  e.save(); e.globalAlpha = a * .35; e.font = `italic 900 ${size}px Kanit`; e.textAlign = 'center'; e.textBaseline = 'middle'; e.lineJoin = 'round';
  e.strokeStyle = '#ff4fa0'; e.lineWidth = size * .16; e.strokeText(s, x, y); e.fillStyle = '#ffe8c0'; e.globalAlpha = a * .12; e.fillText(s, x, y); e.restore();
  if (glint > 0) {
    const w = g.measureText ? 0 : 0;
    g.save(); g.font = `italic 900 ${size}px Kanit`; const tw = g.measureText(s).width; g.restore();
    const gx = x - tw / 2 + tw * Math.min(1, glint) , gy = y - size * .35;
    for (const c of [e, g]) { c.save(); c.globalCompositeOperation = c === e ? 'lighter' : 'source-over'; c.strokeStyle = 'rgba(255,255,255,' + (1 - Math.abs(glint - .5) * 1.6) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx - 40, gy); c.lineTo(gx + 40, gy); c.moveTo(gx, gy - 40); c.lineTo(gx, gy + 40); c.stroke(); c.restore(); }
  }
}
export function capa(g, e) {
  header(g, e);
  chromeText(g, e, 'ABRÃO', W / 2, 360, 190, 1, 0);
  chromeText(g, e, 'SEM SABER', W / 2, 560, 120, 1, 0);
  chromeText(g, e, 'PARA ONDE IR.', W / 2, 690, 104, 1, 0);
  g.font = '800 44px "Barlow SC"'; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#1a0c2a'; g.lineWidth = 9; g.strokeText('GÊNESIS 12', W / 2, 800); g.fillStyle = '#ffeeb0'; g.fillText('GÊNESIS 12', W / 2, 800);
}
export function titles(g, e, t, i) {
  const parts = TELAS[i].split('|'), lt = t - T0[i] - TITLE_IN[i], dur = DURS[i] - TITLE_IN[i] - .25;
  if (lt < 0 || lt > dur) return [];
  const per = dur / parts.length, k = Math.min(parts.length - 1, Math.floor(lt / per)), u = lt - k * per;
  const step = Math.floor(u * 12) / 12;
  const a = step < 1 / 12 ? .35 : step < 2 / 12 ? 0 : step < 3 / 12 ? .8 : (u > per - .2 ? Math.max(0, (per - u) / .2) : 1);
  const s = parts[k].toUpperCase(), size = s.length > 16 ? 74 : s.length > 11 ? 92 : 112;
  chromeText(g, e, s, W / 2, 300, size, a, u < .9 ? u / .9 : 0);
  return [{ id: 'title' + i + '_' + k, text: parts[k], x0: 40, y0: 240, x1: W - 40, y1: 360 }];
}
export { CUES };
