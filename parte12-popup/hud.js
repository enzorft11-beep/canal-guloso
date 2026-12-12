// 2D overlay in 1080x1920 space: header strip, paper-sign titles on strings, narration subtitles, poster
import { DUR, T0, DURS, FALAS, TELAS, TITLE_IN, KIND as KINDS, cues, sceneAt } from './story.js';
import { clamp, seg, back, ss, TAU } from './lib.js';
export const CUES = cues();
const INK = '#3a2a24';

function fit(x, text, font, maxW, size) { let s = size; do { x.font = font.replace('#', s); if (x.measureText(text).width <= maxW || s < 30) break; s -= 3; } while (true); return s; }
function wrap(x, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function paperCard(x, bx, by, bw, bh, r = 22, fill = '#f6ead0') {
  x.save(); x.shadowColor = 'rgba(30,18,10,.35)'; x.shadowBlur = 18; x.shadowOffsetY = 10;
  x.beginPath(); x.roundRect(bx, by + 4, bw, bh, r); x.fillStyle = '#b9ad9c'; x.fill(); x.restore();   // cardboard edge
  x.beginPath(); x.roundRect(bx, by, bw, bh, r); x.fillStyle = fill; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
  x.save(); x.globalAlpha = .08; x.fillStyle = '#7a5a30'; for (let i = 0; i < 40; i++) { x.fillRect(bx + ((i * 97) % Math.max(1, bw - 20)) + 6, by + 8 + ((i * 53) % Math.max(1, bh - 16)), 22, 2); } x.restore();
}
export function header(x) {
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; const f = '600 27px Fredoka';
  x.font = f; try { x.letterSpacing = '2.5px'; } catch {}
  const txt = 'DA CRIAÇÃO À CRUZ · PARTE 12', w = x.measureText(txt).width + 70;
  paperCard(x, 540 - w / 2, 62, w, 54, 16, '#8a5a34'); x.fillStyle = '#fff1cf'; x.fillText(txt, 540, 90); x.restore();
}
let lastTexts = [];
export function titleOf(t, i) {
  const lt = t - T0[i], tin = TITLE_IN[i], D = DURS[i], txt = TELAS[i] || '', lines = txt.split('|');
  const inK = back(seg(lt, tin, tin + .38), 1.5), outK = ss(seg(lt, D - .2, D - .02)), k = inK * (1 - outK);
  return { lines, k: txt ? k : 0, lt: lt - tin, txt: lines.join(' ') };
}
export function titles(x, t, i) {
  const T = titleOf(t, i); lastTexts = [];
  if (T.k <= 0.001) return lastTexts;
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
  const fz = 76, F = '#px "Lilita One"'; let size = fz;
  for (const l of T.lines) size = Math.min(size, fit(x, l, F, 860, fz));
  const lh = size * 1.12, bh = lh * T.lines.length + 54; x.font = F.replace('#', size);
  let bw = Math.max(...T.lines.map(l => x.measureText(l).width)) + 96; bw = Math.max(bw, 380);
  const topY = 170 + (1 - T.k) * -420, ang = T.lt > 0 ? .06 * Math.exp(-2.2 * T.lt) * Math.cos(6.5 * T.lt) : 0;
  x.translate(540, 130); x.rotate(ang);
  x.strokeStyle = '#6b5a4a'; x.lineWidth = 4; for (const dx of [-bw * .32, bw * .32]) { x.beginPath(); x.moveTo(dx, 0); x.lineTo(dx, topY + 20 - 130 + 40); x.stroke(); }
  x.translate(0, topY - 130 + 40);
  paperCard(x, -bw / 2, 0, bw, bh, 26, '#fbf1d8');
  x.lineWidth = 3; x.strokeStyle = 'rgba(58,42,36,.35)'; x.beginPath(); x.roundRect(-bw / 2 + 12, 12, bw - 24, bh - 24, 18); x.stroke();
  T.lines.forEach((l, k) => { const yy = 27 + lh * (k + .52); x.font = F.replace('#', size); x.lineWidth = 0; x.fillStyle = k === 0 || T.lines.length === 1 ? '#7a2e1e' : '#3a2a24'; x.fillText(l, 0, yy); });
  x.restore();
  // box in screen space (approx., sign hangs nearly still)
  const bx0 = 540 - bw / 2, by0 = topY + 40, bx1 = 540 + bw / 2, by1 = by0 + bh;
  lastTexts = [{ id: 'title' + i, text: T.txt, x0: bx0, y0: by0, x1: bx1, y1: by1 }];
  return lastTexts;
}
const KWS = new Set(['deus','senhor','agar','sarai','sara','abrão','abraão','ismael','isaque','anjos','anjo','sodoma','ló','fogo','enxofre','sal','estátua','fumaça','filho','bebê','estrelas','justos','nome','riu','rir','ri','espera','prometeu','promessa','fonte','deserto','olhe','trás','olhado','ver','vê','ouve','mãe','pai','nações','tenda','cidade','destruir','vida','pela','mão','fugiu','grávida','serva','desprezar','maltratar']);
const stripP = w => w.toLowerCase().replace(/[.,:;?!…"“”]/g, '');
export function subtitles(x, t) {
  lastTexts = lastTexts || [];
  for (const c of CUES) {
    if (t < c.t0 - .02 || t > c.t1 + .15) continue; if (KINDS[sceneAt(c.t0 + .01)]) continue;
    const a = Math.min(seg(t, c.t0, c.t0 + .1), 1 - seg(t, c.t1, c.t1 + .12)); if (a <= 0) continue;
    x.save(); x.globalAlpha = a; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    const big = c.t0 < T0[1], fs = big ? 78 : 68; x.font = fs + 'px "Lilita One"';
    const words = c.text.split(' '), lines = []; let cur = [];
    for (const w of words) { const tt = [...cur, w].join(' '); if (x.measureText(tt).width > 940 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) lines.push(cur);
    let hi = new Set(); words.forEach((w, k) => { const s = stripP(w); if (KWS.has(s) || /\d/.test(s)) hi.add(k); });
    if (!hi.size) { let bi = 0; words.forEach((w, k) => { if (stripP(w).length > stripP(words[bi]).length) bi = k; }); hi.add(bi); }
    const lh = fs * 1.16; let y = (big ? 1250 : 1330) - (lines.length - 1) * lh * .5, wi = 0;
    x.shadowColor = 'rgba(20,10,5,.55)'; x.shadowBlur = 16; x.shadowOffsetY = 5;
    for (const ln of lines) {
      const sp = x.measureText(' ').width, tw = ln.reduce((s, w) => s + x.measureText(w).width, 0) + sp * (ln.length - 1); let px = 540 - tw / 2;
      for (const w of ln) { const ww = x.measureText(w).width; x.lineWidth = 22; x.strokeStyle = INK; x.strokeText(w, px, y); px += ww + sp; }
      x.shadowBlur = 0; px = 540 - tw / 2;
      for (const w of ln) { const ww = x.measureText(w).width; x.fillStyle = hi.has(wi) ? '#ffe27a' : '#fff6e0'; x.fillText(w, px, y); px += ww + sp; wi++; }
      y += lh;
    }
    x.restore();
  }
}
export function capa(x) {
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
  // big sign "SODOMA"
  const bw = 880, bh = 290, ang = -.035; x.translate(540, 130); x.rotate(ang);
  x.strokeStyle = '#6b5a4a'; x.lineWidth = 5; for (const dx of [-300, 300]) { x.beginPath(); x.moveTo(dx, -140); x.lineTo(dx, 150); x.stroke(); }
  x.translate(0, 150); paperCard(x, -bw / 2, 0, bw, bh, 34, '#fbf1d8');
  x.lineWidth = 4; x.strokeStyle = 'rgba(58,42,36,.4)'; x.beginPath(); x.roundRect(-bw / 2 + 16, 16, bw - 32, bh - 32, 24); x.stroke();
  x.font = '165px "Lilita One"'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = INK; x.strokeText('SODOMA', 0, bh * .53); x.fillStyle = '#d6482b'; x.fillText('SODOMA', 0, bh * .53);
  x.restore();
  // tagline strip
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 400 70px "IM Fell English"'; x.lineJoin = 'round';
  const lines = ["NÃO OLHE", "PARA TRÁS."]; let y = 1230;
  for (const l of lines) { x.lineWidth = 14; x.strokeStyle = INK; x.strokeText(l, 540, y); x.fillStyle = '#fff3d3'; x.fillText(l, 540, y); y += 82; }
  x.font = '600 40px Fredoka'; try { x.letterSpacing = '4px'; } catch {}
  const g = 'GÊNESIS 18 E 19', gw = x.measureText(g).width + 80; paperCard(x, 540 - gw / 2, 1432, gw, 70, 20, '#8a5a34'); x.fillStyle = '#fff1cf'; x.fillText(g, 540, 1468);
  x.restore();
}
export const getTexts = () => lastTexts;

// tela preta e cartela final: texto grande no centro (sem cenário)
export function cover(x, t, i, kind) {
  if (!kind) return;
  const lt = t - T0[i], a = clamp(lt / .35, 0, 1) * (1 - clamp((lt - (DURS[i] - .25)) / .25, 0, 1) * (kind === 'black' ? 0 : 0));
  x.save(); x.globalAlpha = kind === 'black' ? Math.min(1, a) : Math.min(.92, a * .92); x.fillStyle = kind === 'black' ? '#000' : '#2a1a14'; x.fillRect(0, 0, 1080, 1920); x.restore();
  x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const txt = FALAS[i]; x.font = (kind === 'cartela' ? '82px' : '96px') + ' "Lilita One"'; const lines = wrap(x, txt, kind === 'cartela' ? 760 : 900), lh = kind === 'cartela' ? 98 : 112; let y = 880 - (lines.length - 1) * lh * .5;
  if (kind === 'cartela') { paperCard(x, 110, y - lh * .5 - 46, 860, lines.length * lh + 92, 34, '#fbf1d8'); for (const l of lines) { x.fillStyle = '#7a2e1e'; x.fillText(l, 540, y); y += lh; } }
  else for (const l of lines) { x.lineWidth = 16; x.strokeStyle = '#000'; x.strokeText(l, 540, y); x.fillStyle = '#fff3d3'; x.fillText(l, 540, y); y += lh; }
  x.restore();
  HUD_HEADER_FIX(x);
}
function HUD_HEADER_FIX(x) { header(x); }
