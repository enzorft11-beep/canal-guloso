// The picture house around the print (vertical): velvet valance + series header on top, the gate, the orchestra pit with the
// pianist below; intertitle plates (FALAS + TELAS) and the full-gate shout card for "Houve fome".
import { decoBorder, CARD_BG, CARD_FG } from './engine/cards.js';
import { grey } from './engine/ink.js';
import { cues, T0, DURS, TELAS, FALAS } from './story.js';
import { FW, FH, clamp, lerp, ss, seg } from './util.js';
export const W = 1080, HH = 1920, GY = 150;                 // gate top in canvas px
export const CUES = cues();
const BODY = 'Old Standard TT', TITLE = 'Playfair Display SC';
export const HEAD = 'DA CRIAÇÃO À CRUZ · PARTE 6';
export const CARD12 = { t0: T0[12] + 1.0, t1: T0[12] + DURS[12], big: 'MAS HOUVE FOME', small: 'na terra.' };

function wrap(g, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur); return lines;
}
const sceneOf = t => { let i = 0; while (i < T0.length - 1 && t >= T0[i + 1]) i++; return i; };
export function activeCue(t) {
  const c = CUES.find(c => (t >= c.t0 && t < c.t1) || (c === CUES[0] && t < c.t0)); if (!c) return null;
  const i = sceneOf(c.t0 + .01);
  if (i === 12) return null;                                   // the shout card carries this line
  const first = CUES.find(k => sceneOf(k.t0 + .01) === i) === c;
  return { c, i, head: first ? TELAS[i].replaceAll('|', ' · ') : '' };
}
// plate (superimposed intertitle) in film coordinates (the gate). returns the text report for readcheck
export function plate(g, t) {
  const a = activeCue(t); if (!a) return null;
  const { c, head } = a, cx = FW / 2, cy = 1180;
  const fin = c.t0 < .1 ? 1 : ss((t - c.t0) / .14), fout = c.t1 > 79.8 ? 1 : 1 - ss((t - (c.t1 - .14)) / .14), al = Math.min(fin, fout);
  g.save(); g.font = `italic 400 44px "${BODY}"`;
  const lines = wrap(g, c.text, 780), lh = 56, hh = head ? 44 : 0;
  const bw = 940, bh = 190 + hh + lines.length * lh, x0 = cx - bw / 2, y0 = cy - bh / 2;
  g.globalAlpha = al * .94; g.fillStyle = CARD_BG; g.fillRect(x0, y0, bw, bh);
  g.globalAlpha = al; decoBorder(g, x0, y0, bw, bh, a.i === 3 || a.i === 10 || a.i === 14 ? 2 : 1, CARD_FG, a.i + 1);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = CARD_FG;
  let yy = y0 + 95;
  if (head) { g.font = `700 25px "${TITLE}"`; g.letterSpacing = '6px'; g.fillStyle = 'rgba(236,229,213,.72)'; g.fillText(head.toUpperCase(), cx, yy + 16); g.letterSpacing = '0px'; yy += hh; g.fillStyle = CARD_FG; }
  g.font = `italic 400 44px "${BODY}"`;
  lines.forEach((s, k) => g.fillText(s, cx, yy + lh / 2 + k * lh));
  g.restore();
  if (al < .99) return null;
  return { id: 'plate', text: (head ? head + ' ' : '') + c.text, x0: x0, y0: y0 + GY, x1: x0 + bw, y1: y0 + bh + GY };
}
export function shoutCard(g, t) {
  const k = CARD12; if (t < k.t0 || t >= k.t1) return null;
  const lt = t - k.t0;
  g.save(); g.fillStyle = CARD_BG; g.fillRect(0, 0, FW, FH);
  decoBorder(g, 0, 0, FW, FH, 0, CARD_FG, 5);
  const sh = Math.max(0, 1 - lt / .7), sx = Math.sin(lt * 90) * 6 * sh, sy = Math.cos(lt * 77) * 5 * sh;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = CARD_FG;
  g.font = `900 112px "${TITLE}"`; g.letterSpacing = '4px';
  g.fillText('MAS HOUVE', FW / 2 + sx, FH / 2 - 120 + sy); g.fillText('FOME', FW / 2 + sx, FH / 2 + 20 + sy);
  g.letterSpacing = '0px'; g.font = `italic 400 64px "${BODY}"`; g.fillText('na terra.', FW / 2 + sx, FH / 2 + 190 + sy);
  g.restore();
  if (lt < .2) return null;
  return { id: 'card12', text: 'Mas houve fome na terra.', x0: 90, y0: FH / 2 - 180 + GY, x1: FW - 90, y1: FH / 2 + 240 + GY };
}

// ---------- theatre ----------
function velvet(g, x, y, w, h, spill, dir = 0) {
  const n = Math.max(2, Math.round(w / 56)), cw = w / n;
  for (let i = 0; i < n; i++) {
    const xa = x + i * cw, gr = g.createLinearGradient(xa, 0, xa + cw, 0), L = .05 + spill * .13;
    gr.addColorStop(0, `rgb(${L * 330 | 0},${L * 150 | 0},${L * 140 | 0})`); gr.addColorStop(.5, `rgb(${L * 120 | 0},${L * 50 | 0},${L * 48 | 0})`); gr.addColorStop(1, `rgb(${L * 300 | 0},${L * 135 | 0},${L * 125 | 0})`);
    g.fillStyle = gr; g.fillRect(xa, y, cw + 1, h);
  }
}
export function theatreV(g, t, spill) {
  g.fillStyle = '#050404'; g.fillRect(0, 0, W, HH);
  // valance with a scalloped hem and a gold fringe
  velvet(g, 0, 0, W, GY - 8, spill);
  g.fillStyle = '#050404';
  const sc = 6, sw = W / sc;
  for (let i = 0; i < sc; i++) {
    const gr = g.createLinearGradient(0, GY - 30, 0, GY + 14); const L = .06 + spill * .14;
    g.beginPath(); g.moveTo(i * sw, GY - 40); g.quadraticCurveTo(i * sw + sw / 2, GY + 34, (i + 1) * sw, GY - 40); g.closePath();
    gr.addColorStop(0, `rgb(${L * 300 | 0},${L * 130 | 0},${L * 120 | 0})`); gr.addColorStop(1, `rgb(${L * 150 | 0},${L * 60 | 0},${L * 55 | 0})`); g.fillStyle = gr; g.fill();
    g.strokeStyle = `rgba(190,150,80,${.4 + spill * .4})`; g.lineWidth = 3; g.beginPath(); g.moveTo(i * sw, GY - 40); g.quadraticCurveTo(i * sw + sw / 2, GY + 34, (i + 1) * sw, GY - 40); g.stroke();
  }
  const tg = g.createLinearGradient(0, 0, 0, GY); tg.addColorStop(0, 'rgba(0,0,0,.7)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tg; g.fillRect(0, 0, W, GY);
  g.save(); g.font = `700 31px "${TITLE}"`; g.letterSpacing = '7px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(HEAD, W / 2 + 2, 70 + 2); g.fillStyle = `rgba(226,200,140,${.78 + spill * .22})`; g.fillText(HEAD, W / 2, 70); g.restore();
  // pit: dark floor, footlights, the pianist at his upright
  const py = GY + FH;
  const pg = g.createLinearGradient(0, py, 0, HH); pg.addColorStop(0, '#120c08'); pg.addColorStop(.25, '#0a0705'); pg.addColorStop(1, '#030202'); g.fillStyle = pg; g.fillRect(0, py, W, HH - py);
  g.fillStyle = '#1a110b'; g.fillRect(0, py, W, 14); g.fillStyle = 'rgba(190,150,80,.5)'; g.fillRect(0, py + 14, W, 2);
  for (let i = 0; i < 10; i++) {
    const bx = 54 + i * 108, fl = .85 + .15 * Math.sin(t * 13 + i * 2.1) + (Math.sin(t * 5.3 + i) > .8 ? .1 : 0);
    const rg = g.createRadialGradient(bx, py + 4, 0, bx, py + 4, 120 * fl); rg.addColorStop(0, `rgba(255,190,110,${.5 * fl})`); rg.addColorStop(1, 'rgba(255,150,70,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(bx, py + 4, 120 * fl, Math.PI, 0); g.lineTo(bx + 120, py + 60); g.lineTo(bx - 120, py + 60); g.fill();
    g.fillStyle = `rgba(255,222,160,${.9 * fl})`; g.beginPath(); g.ellipse(bx, py + 3, 9, 6, 0, 0, 7); g.fill();
  }
  // upright piano (left) + pianist (right of it), lit by a small lamp on the music desk
  const lampX = 470, lampY = py + 150, lf = .8 + .2 * Math.sin(t * 9) * Math.sin(t * 3.1);
  const lg = g.createRadialGradient(lampX, lampY, 0, lampX, lampY, 330); lg.addColorStop(0, `rgba(255,185,100,${.45 * lf})`); lg.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = lg; g.fillRect(0, py, W, HH - py);
  g.fillStyle = '#0c0805'; g.beginPath(); g.moveTo(90, py + 240); g.lineTo(90, py + 120); g.lineTo(120, py + 104); g.lineTo(470, py + 104); g.lineTo(500, py + 130); g.lineTo(500, py + 330); g.lineTo(90, py + 330); g.fill();
  g.strokeStyle = 'rgba(210,160,90,.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(90, py + 120); g.lineTo(120, py + 104); g.lineTo(470, py + 104); g.lineTo(500, py + 130); g.stroke();
  g.fillStyle = 'rgba(230,215,185,.8)'; g.fillRect(150, py + 190, 300, 18);                 // keys
  g.fillStyle = '#0c0805'; for (let k = 0; k < 20; k++) g.fillRect(156 + k * 15, py + 190, 8, 11);
  g.fillStyle = 'rgba(250,235,200,.5)'; g.fillRect(185, py + 140, 80, 36); g.fillRect(290, py + 140, 80, 36);   // sheet music
  const bob = Math.sin(t * 6.1) * 5, sway = Math.sin(t * 3) * 6;
  g.fillStyle = '#080503'; g.beginPath(); g.ellipse(600 + sway, py + 140 + bob, 38, 46, 0, 0, 7); g.fill();                  // head
  g.beginPath(); g.moveTo(535 + sway, py + 330); g.quadraticCurveTo(540 + sway, py + 200 + bob, 600 + sway, py + 188 + bob); g.quadraticCurveTo(665 + sway, py + 200 + bob, 672 + sway, py + 330); g.fill();   // back
  g.strokeStyle = '#080503'; g.lineWidth = 22; g.lineCap = 'round'; for (const k of [0, 1]) { g.beginPath(); g.moveTo(570 + sway, py + 230 + bob); g.lineTo(520 - k * 20, py + 250 + Math.sin(t * 11 + k * 2) * 7); g.lineTo(440 - k * 30 + Math.sin(t * 9 + k) * 14, py + 204); g.stroke(); }
  g.strokeStyle = 'rgba(255,205,140,.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(600 + sway, py + 140 + bob, 38, 46, 0, -2.6, -.9); g.stroke();
}
export function drapes(g, spill) {
  for (const side of [0, 1]) { const x = side ? W - 30 : 0; velvet(g, x, GY, 30, FH, spill * .8); const gr = g.createLinearGradient(side ? W - 30 : 30, 0, side ? W : 0, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(x, GY, 30, FH); }
}
