// Print frame, camera, header, carved titles, letterpress captions, route ribbon. 1080x1920.
import * as WC from './engine/index.js';
import { clamp, mulberry } from '/core/lib.js';
import { T0, DURS, TELAS, cues, sceneAt } from './story.js';

export const W = 1080, H = 1920;
export const IMG = { x: 40, y: 110, w: 1000, h: 1160 };           // printed area; captions live in the paper below
export const [M, m] = WC.canvas(W, H), [C, c] = WC.canvas(W, H);   // carve mask · colour plate
let P = null; export const printer = () => P || (P = WC.makePrinter(W, H));
export const CUES = cues();

export function camMatrix(cam) {
  const z = cam.z ?? 1, r = cam.r ?? 0, cs = Math.cos(r) * z, sn = Math.sin(r) * z, ox = IMG.x + IMG.w / 2, oy = IMG.y + IMG.h / 2, x = cam.x ?? 500, y = cam.y ?? 580;
  return [cs, sn, -sn, cs, ox - (cs * x - sn * y), oy - (sn * x + cs * y)];
}
export function begin(cam = {}) {
  m.setTransform(1, 0, 0, 1, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
  m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); c.clearRect(0, 0, W, H);
  for (const g of [m, c]) { g.save(); g.beginPath(); g.rect(IMG.x, IMG.y, IMG.w, IMG.h); g.clip(); g.transform(...camMatrix(cam)); }
  m.fillStyle = '#000'; m.fillRect(-9000, -9000, 24000, 24000);
}
export function end() { m.restore(); c.restore(); m.setTransform(1, 0, 0, 1, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); }
// screen-space clip to the print area (for things drawn after end())
export function inImg(g, fn) { g.save(); g.beginPath(); g.rect(IMG.x, IMG.y, IMG.w, IMG.h); g.clip(); fn(); g.restore(); }

const FONT = (px, sc) => `${sc ? '' : ''}400 ${px}px "IM Fell English${sc ? ' SC' : ''}"`;
export function header() {
  m.save(); m.fillStyle = '#000'; m.textAlign = 'center'; m.textBaseline = 'middle';
  m.font = FONT(33, true); if ('letterSpacing' in m) m.letterSpacing = '5px';
  m.fillText('DA CRIAÇÃO À CRUZ · PARTE 6', W / 2, 62); m.restore();
}
// route ribbon in the bottom paper margin: Harã → Siquém → Betel → Neguebe, a knife-cut line with the party's marker
const STOPS = [['Harã', 130], ['Siquém', 400], ['Betel', 660], ['Neguebe', 930]];
export function ribbon(i, lt, durs = DURS) {
  const y = 1578, pos = [130, 130, 130, 130, 130, 130, 270, 400, 400, 660, 660, 800, 930, 930, 130];
  const a = pos[i], b = pos[Math.min(14, i + 1)], u = clamp(lt / durs[i]);
  const px = i === 14 ? 130 : (i === 6 || i === 11 ? a + (b - a) * u : (i === 5 ? 130 + 140 * u : a));
  m.save(); m.fillStyle = '#000'; m.strokeStyle = '#000'; m.lineCap = 'round';
  const r = mulberry(5);
  for (let x = 120; x < 950; x += 14 + r() * 8) { m.lineWidth = 3.2 + r() * 1.4; m.beginPath(); m.moveTo(x, y + Math.sin(x * .02) * 4); m.lineTo(x + 10 + r() * 6, y + Math.sin((x + 12) * .02) * 4); m.stroke(); }
  m.font = '400 30px "IM Fell English"'; m.textAlign = 'center'; m.textBaseline = 'top';
  for (const [n, x] of STOPS) { m.beginPath(); m.arc(x, y + Math.sin(x * .02) * 4, 9, 0, 6.3); m.fill(); m.fillText(n, x, y + 24); }
  // marker: ring around the party's place
  const py = y + Math.sin(px * .02) * 4; m.lineWidth = 3.6; m.beginPath(); m.arc(px, py, 21, 0, 6.3); m.stroke();
  m.font = '400 italic 26px "IM Fell English"'; m.fillText('Gênesis 12:1–10', W / 2, 1688);
  m.restore();
}
// letterpress caption (ink comes up in .1 s, goes in .15 s)
let lastCap = null;
export function captions(t) {
  lastCap = null;
  const cu = CUES.find(q => t >= q.t0 && t < q.t1); if (!cu) return;
  const a = Math.min(clamp((t - cu.t0) / .1), clamp((cu.t1 - t) / .15)); if (a <= 0) return;
  m.save(); m.font = '400 45px "IM Fell English"'; m.textAlign = 'center'; m.textBaseline = 'top'; m.fillStyle = `rgba(0,0,0,${a})`;
  const words = cu.text.split(' '), lines = []; let cur = '';
  for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (m.measureText(tst).width > 940 && cur) { lines.push(cur); cur = w; } else cur = tst; }
  lines.push(cur);
  const y0 = 1304 + (lines.length === 1 ? 26 : 0);
  lines.forEach((l, k) => m.fillText(l, W / 2, y0 + k * 54));
  m.restore();
  lastCap = { id: 'cap', text: cu.text, x0: 60, y0: 1300, x1: 1020, y1: 1300 + lines.length * 54, pass: false };
}
// carved title: black plaque with a white knife border; letters cut white. `lt` seconds since the title started.
let lastTitle = null;
export function title(i, lt, tIn) {
  lastTitle = null;
  const text = TELAS[i], k = lt - tIn; if (k < 0) return;
  const lines = text.split('|'), px = lines.length > 2 ? 50 : 62, lh = px * 1.12;
  m.save(); m.font = FONT(px, true); if ('letterSpacing' in m) m.letterSpacing = '3px';
  const w = Math.max(...lines.map(l => m.measureText(l).width)) + 90, h = lines.length * lh + 52, x = W / 2 - w / 2, y = IMG.y + 44;
  const u = clamp(k / .38);   // knife wipe, left → right
  m.beginPath(); m.rect(x - 8, y - 8, (w + 16) * u, h + 16); m.clip();
  m.fillStyle = '#000'; m.fillRect(x, y, w, h);
  m.strokeStyle = '#fff'; m.lineWidth = 3.2; m.strokeRect(x + 9, y + 9, w - 18, h - 18);
  m.strokeStyle = '#fff'; m.lineWidth = 1.4; m.strokeRect(x + 15, y + 15, w - 30, h - 30);
  m.fillStyle = '#fff'; m.textAlign = 'center'; m.textBaseline = 'middle';
  lines.forEach((l, q) => m.fillText(l, W / 2, y + 26 + lh * (q + .5)));
  m.restore();
  lastTitle = { id: 't' + i, text: lines.join(' '), x0: x, y0: y, x1: x + w, y1: y + h, pass: false };
}
export function texts() { return [lastTitle, lastCap, { id: 'hdr', text: 'DA CRIAÇÃO À CRUZ · PARTE 6', x0: 150, y0: 40, x1: 930, y1: 84, pass: true }].filter(Boolean); }
export function print(g, o = {}) { g.drawImage(printer().render(M, C, o), 0, 0); }
