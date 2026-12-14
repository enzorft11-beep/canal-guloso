// Cenários novos (Partes 11-13): adereços de papel desenhados em código. Cada função devolve um "card" recortável.
import { card, SET_U, PXM, drawSheep, drawDonkey } from './art.js';
import { mulberry, TAU } from './lib.js';
import { INK, cv, finishCut, paperFill, sh, blob } from './paper.js';
const LW = 5;
const wob = (R, a) => (R() - .5) * 2 * a;
const poly = (x, pts) => { x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); };

export function groundCanvas(col, seed = 1, acc = 'rgba(0,0,0,.08)', W = 1300, H = 880) {
  const c = cv(W, H), x = c.getContext('2d'); paperFill(x, W, H, col, seed, .09);
  const R = mulberry(seed * 5 + 3);
  for (let k = 0; k < 70; k++) { const px = R() * W, py = R() * H; x.beginPath(); x.ellipse(px, py, 14 + R() * 30, 5 + R() * 6, R() * .5, 0, TAU); x.fillStyle = acc; x.fill(); }
  x.fillStyle = 'rgba(58,42,36,.28)'; x.fillRect(0, 0, 3, H); x.fillRect(W - 3, 0, 3, H);
  return c;
}
export function animalCard(kind = 'sheep', ph = 0, mirror = false) {
  let c = kind === 'sheep' ? drawSheep(ph) : drawDonkey(ph); if (mirror) { const d = cv(c.width, c.height), y = d.getContext('2d'); y.translate(c.width, 0); y.scale(-1, 1); y.drawImage(c, 0, 0); c = d; }
  return { c: finishCut(c, 12), w: c.width / PXM, h: c.height / PXM, ax: .5, ay: (kind === 'sheep' ? 44 : 48) / c.height };
}
export function camel(mirror = false) {
  return card(.075, .07, SET_U * 1.5, (x, W, H) => {
    if (mirror) { x.translate(W, 0); x.scale(-1, 1); }
    for (const [lx, f] of [[.2, 0], [.3, 1], [.66, 0], [.76, 1]]) { x.beginPath(); x.moveTo(W * lx, H * .55); x.lineTo(W * lx + f * 8, H * .98); x.lineWidth = 17; x.strokeStyle = INK; x.stroke(); x.lineWidth = 8; x.strokeStyle = '#c99a5a'; x.stroke(); }
    blob(x, W * .48, H * .45, W * .3, H * .17, .04, 4, 16); sh(x, '#d4a766', LW);
    for (const hx of [.4, .56]) { blob(x, W * hx, H * .22, W * .075, H * .12, .05, hx * 20, 12); sh(x, '#d4a766', LW); }
    x.beginPath(); x.moveTo(W * .72, H * .4); x.bezierCurveTo(W * .84, H * .3, W * .84, H * .16, W * .88, H * .12); x.lineTo(W * .96, H * .16); x.lineTo(W * .94, H * .22); x.bezierCurveTo(W * .9, H * .22, W * .88, H * .36, W * .8, H * .5); x.closePath(); sh(x, '#d4a766', LW);
    x.beginPath(); x.arc(W * .91, H * .15, 3.5, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.rect(W * .3, H * .22, W * .28, H * .12); sh(x, '#b8452f', 4); x.beginPath(); x.rect(W * .33, H * .32, W * .22, H * .06); sh(x, '#e6c15a', 3);
  }, { pad: 16 });
}
export function tentMain(w = .14, h = .1) { // tenda principal de Abrão: grande, listras fortes, estandarte, tapete
  return card(w, h, SET_U, (x, W, H) => {
    for (const dx of [.02, .98]) { x.beginPath(); x.moveTo(W * dx, H * .97); x.lineTo(W * (dx < .5 ? .14 : .86), H * .3); x.lineWidth = 3.5; x.strokeStyle = INK; x.stroke(); }
    const body = () => { x.beginPath(); x.moveTo(W * .06, H); x.lineTo(W * .17, H * .42); x.quadraticCurveTo(W * .5, H * .08, W * .83, H * .42); x.lineTo(W * .94, H); x.closePath(); };
    body(); sh(x, '#c23b2e', LW); x.save(); body(); x.clip(); for (let k = -3; k < 14; k++) { x.beginPath(); x.moveTo(W * k / 9, H); x.lineTo(W * (k / 9 + .16), 0); x.lineWidth = 17; x.strokeStyle = k % 2 ? '#f6dc86' : '#8a2a20'; x.stroke(); } x.restore(); body(); x.lineWidth = LW; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.moveTo(W * .5, H * .1); x.bezierCurveTo(W * .5, H * .35, W * .5, H * .4, W * .5, H); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.moveTo(W * .36, H); x.lineTo(W * .44, H * .52); x.quadraticCurveTo(W * .5, H * .44, W * .56, H * .52); x.lineTo(W * .64, H); x.closePath(); sh(x, '#2a1a14', 4);
    x.beginPath(); x.moveTo(W * .44, H * .52); x.lineTo(W * .34, H); x.moveTo(W * .56, H * .52); x.lineTo(W * .66, H); x.lineWidth = 4; x.strokeStyle = '#f6dc86'; x.stroke();
    x.beginPath(); x.moveTo(W * .5, H * .1); x.lineTo(W * .5, -H * .16); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.moveTo(W * .5, -H * .16); x.quadraticCurveTo(W * .66, -H * .2, W * .76, -H * .1); x.quadraticCurveTo(W * .66, -H * .08, W * .5, -H * .02); x.closePath(); sh(x, '#2e8a8a', 3.5);
    x.beginPath(); x.roundRect(W * .26, H * .94, W * .48, H * .08, 6); sh(x, '#8a2a40', 4); for (let k = 0; k < 6; k++) { x.fillStyle = '#f2c95a'; x.fillRect(W * (.3 + k * .07), H * .96, 10, 8); }
  }, { pad: 34 });
}
export function tentInterior(w = .3, h = .2, col = '#b8452f') { // fundo de uma tenda por dentro: tecido com listras e arco de entrada
  return card(w, h, SET_U * .9, (x, W, H) => {
    x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .35); x.quadraticCurveTo(W * .5, -H * .18, W, H * .35); x.lineTo(W, H); x.closePath(); sh(x, '#8a5a38', LW);
    x.save(); x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .35); x.quadraticCurveTo(W * .5, -H * .18, W, H * .35); x.lineTo(W, H); x.closePath(); x.clip();
    for (let k = 0; k < 14; k++) { x.fillStyle = k % 2 ? 'rgba(255,230,170,.35)' : 'rgba(60,20,10,.18)'; x.fillRect(W * k / 14, 0, W / 14, H); }
    x.fillStyle = 'rgba(30,10,5,.22)'; x.beginPath(); x.ellipse(W * .5, H * .5, W * .34, H * .36, 0, 0, TAU); x.fill(); x.restore();
    for (const dx of [.06, .94]) { x.beginPath(); x.rect(W * dx - 6, H * .3, 12, H * .7); sh(x, '#6a4528', 3.5); }
    for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(W * (.1 + k * .2), H * .22); x.quadraticCurveTo(W * (.2 + k * .2), H * .34, W * (.3 + k * .2), H * .22); x.lineWidth = 4; x.strokeStyle = '#e6c15a'; x.stroke(); }
  }, { pad: 16, rect: false });
}
export function rug(w = .16, h = .1, c1 = '#a8332c', c2 = '#f0cf7a') {
  return card(w, h, SET_U, (x, W, H) => {
    x.beginPath(); x.roundRect(0, 0, W, H, 10); sh(x, c1, 5); x.beginPath(); x.roundRect(W * .06, H * .1, W * .88, H * .8, 8); x.lineWidth = 4; x.strokeStyle = c2; x.stroke();
    for (let k = 0; k < 5; k++) { poly(x, [[W * (.14 + k * .18), H * .5], [W * (.23 + k * .18), H * .22], [W * (.32 + k * .18), H * .5], [W * (.23 + k * .18), H * .78]]); sh(x, k % 2 ? c2 : '#2e6a7a', 3); }
    for (let k = 0; k < 12; k++) { x.fillStyle = c2; x.fillRect(W * k / 12 + 4, -9, 6, 12); x.fillRect(W * k / 12 + 4, H - 3, 6, 12); }
  }, { pad: 16, border: 5 });
}
export function lamp() { // lamparina pendurada (âncora no topo, balança)
  const it = card(.03, .06, SET_U * 2, (x, W, H) => {
    x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H * .3); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.moveTo(W * .2, H * .6); x.quadraticCurveTo(W * .5, H * 1.05, W * .8, H * .6); x.lineTo(W * .62, H * .42); x.lineTo(W * .38, H * .42); x.closePath(); sh(x, '#b8832f', 4);
    x.beginPath(); x.moveTo(W * .5, H * .1 + 6); x.quadraticCurveTo(W * .72, H * .34, W * .5, H * .48); x.quadraticCurveTo(W * .28, H * .34, W * .5, H * .1 + 6); sh(x, '#ffd45e', 3);
    x.beginPath(); x.arc(W / 2, H * .3, W * .5, 0, TAU); x.fillStyle = 'rgba(255,214,110,.25)'; x.fill();
  }, { pad: 14, border: 4 });
  it.ay = .96; return it;
}
export function cradle(full = false) {
  return card(.05, .035, SET_U * 1.8, (x, W, H) => {
    x.beginPath(); x.moveTo(0, H * .96); x.quadraticCurveTo(W * .5, H * 1.16, W, H * .96); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#a07040'; x.stroke();
    poly(x, [[W * .06, H * .34], [W * .94, H * .34], [W * .84, H * .9], [W * .16, H * .9]]); sh(x, '#b8793a', 4.5);
    for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(W * (.06 + k * .18), H * .34); x.lineTo(W * (.16 + k * .14), H * .9); x.lineWidth = 3; x.strokeStyle = 'rgba(58,42,36,.6)'; x.stroke(); }
    if (full) { blob(x, W * .5, H * .3, W * .26, H * .2, .05, 5, 12); sh(x, '#fffaf0', 4); x.beginPath(); x.arc(W * .5, H * .22, 9, 0, TAU); sh(x, '#d9a070', 3); }
  }, { pad: 14, border: 5 });
}
export function basket(i = 0) {
  return card(.03, .025, SET_U * 1.8, (x, W, H) => { poly(x, [[W * .08, H * .3], [W * .92, H * .3], [W * .8, H], [W * .2, H]]); sh(x, '#c9985a', 4); for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(W * .1, H * (.3 + k * .14)); x.lineTo(W * .9, H * (.3 + k * .14)); x.lineWidth = 2.5; x.strokeStyle = 'rgba(80,50,20,.55)'; x.stroke(); } for (let k = 0; k < 3; k++) { blob(x, W * (.3 + k * .2), H * .22, W * .12, H * .14, .06, k + i, 10); sh(x, '#d9a05a', 3); } }, { pad: 10, border: 4 });
}
export function woodpile() {
  return card(.04, .025, SET_U * 1.8, (x, W, H) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { x.beginPath(); x.roundRect(W * (.04 + k * .24 + r * .12), H * (.7 - r * .3), W * .28, H * .26, 8); sh(x, r % 2 ? '#8a5a30' : '#9a6a3a', 3.5); } }, { pad: 10, border: 4 });
}
export function dune(w = .4, h = .06, col = '#e0b878', seed = 1) {
  return card(w, h, SET_U, (x, W, H) => { const R = mulberry(seed); x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .6); for (let k = 0; k <= 10; k++) x.lineTo(W * k / 10, H * (.35 + .25 * Math.sin(k * .9 + seed) + wob(R, .05))); x.lineTo(W, H); x.closePath(); sh(x, col, LW); for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(W * (.05 + k * .14), H * .9); x.quadraticCurveTo(W * (.1 + k * .14), H * .72, W * (.18 + k * .14), H * .86); x.lineWidth = 3; x.strokeStyle = 'rgba(120,80,30,.4)'; x.stroke(); } }, { pad: 10, border: 5 });
}
export function spring(w = .16, h = .06) { // fonte turquesa no deserto: lago raso com pedras e jatos d'água
  return card(w, h, SET_U, (x, W, H) => {
    x.beginPath(); x.ellipse(W / 2, H * .62, W * .48, H * .34, 0, 0, TAU); sh(x, '#2fb8c0', LW);
    for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(W / 2, H * .62, W * (.18 + k * .08), H * (.07 + k * .05), 0, .2, TAU - .2); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.75)'; x.stroke(); }
    for (const [dx, dy] of [[-.46, .62], [.46, .6], [-.3, .92], [.3, .94]]) { blob(x, W * (.5 + dx), H * dy, W * .06, H * .1, .08, dx * 20 + 3, 10); sh(x, '#bfae94', 4); }
    for (const a of [-.5, 0, .5]) { x.beginPath(); x.moveTo(W / 2, H * .55); x.quadraticCurveTo(W / 2 + a * W * .18, -H * .1, W / 2 + a * W * .3, H * .5); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.lineWidth = 3; x.strokeStyle = '#bff5f2'; x.stroke(); }
  }, { pad: 14, border: 5 });
}
export function textCard(text, size = 90, col = '#fff3d3', bg = '#7a2e1e') { // letras de papel
  const m = cv(10, 10).getContext('2d'); m.font = `${size}px "Lilita One"`; const tw = m.measureText(text).width;
  return card((tw + 60) / SET_U, (size * 1.3) / SET_U, SET_U, (x, W, H) => { x.beginPath(); x.roundRect(0, 0, W, H, 18); sh(x, bg, 5); x.font = `${size}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = INK; x.strokeText(text, W / 2, H * .54); x.fillStyle = col; x.fillText(text, W / 2, H * .54); }, { pad: 12, border: 5 });
}
export function scroll(old = 'Abrão', neu = 'Abraão') { // pergaminho: nome antigo riscado, novo escrito
  return card(.17, .12, SET_U, (x, W, H) => {
    x.beginPath(); x.roundRect(W * .05, H * .06, W * .9, H * .88, 10); sh(x, '#f3e3b5', LW);
    for (const yy of [.04, .96]) { x.beginPath(); x.roundRect(W * .02, H * yy - 12, W * .96, 24, 12); sh(x, '#b8793a', 4); }
    x.font = '84px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#7a5a3a'; x.fillText(old, W / 2, H * .32); x.beginPath(); x.moveTo(W * .2, H * .32); x.lineTo(W * .8, H * .3); x.lineWidth = 9; x.strokeStyle = '#b3261e'; x.stroke();
    x.lineWidth = 8; x.strokeStyle = INK; x.strokeText(neu, W / 2, H * .68); x.fillStyle = '#7a2e1e'; x.fillText(neu, W / 2, H * .68);
  }, { pad: 16, border: 5 });
}
export function calendarSheet(n = 1) {
  return card(.045, .055, SET_U * 1.6, (x, W, H) => { x.beginPath(); x.roundRect(0, 0, W, H, 8); sh(x, '#fffaf0', 4); x.fillStyle = '#b3261e'; x.fillRect(0, 0, W, H * .22); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { x.fillStyle = 'rgba(58,42,36,.45)'; x.fillRect(W * (.1 + k * .17), H * (.34 + r * .15), W * .1, H * .06); } }, { pad: 10, border: 4 });
}
export function gothicCity(w = .4, h = .22, seed = 1) { // Sodoma: gótica, escura, torres pontudas
  return card(w, h, SET_U, (x, W, H) => {
    const R = mulberry(seed * 3 + 1); let px = 0;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a3e'); g.addColorStop(1, '#4a2a4a');
    while (px < W) { const bw = 50 + R() * 70, bh = H * (.35 + R() * .55), tall = R() > .4;
      x.beginPath(); x.rect(px, H - bh, bw, bh); sh(x, ['#3a2a4a', '#2c2038', '#46304e'][(R() * 3) | 0], 4.5);
      if (tall) { poly(x, [[px - 6, H - bh], [px + bw + 6, H - bh], [px + bw / 2, H - bh - bw * 1.35]]); sh(x, '#241a30', 4.5); }
      else for (let k = 0; k < 3; k++) { x.beginPath(); x.rect(px + k * bw / 3 + 2, H - bh - 14, bw / 4, 16); sh(x, '#2c2038', 3); }
      for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(px + 10 + k * 18, H - bh * (.3 + k * .2)); x.lineTo(px + 10 + k * 18, H - bh * (.3 + k * .2) - 22); x.arc(px + 17 + k * 18, H - bh * (.3 + k * .2) - 22, 7, Math.PI, 0); x.lineTo(px + 24 + k * 18, H - bh * (.3 + k * .2)); x.closePath(); x.fillStyle = R() > .3 ? '#ffb347' : '#1a1020'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); }
      px += bw + 4; }
  }, { pad: 14, border: 5 });
}
export function sodomGate(w = .2, h = .2) { // portão gótico com tochas
  return card(w, h, SET_U, (x, W, H) => {
    x.beginPath(); x.rect(0, H * .25, W, H * .75); sh(x, '#46304e', LW); for (let k = 0; k < 9; k++) { x.beginPath(); x.rect(W * k / 9 + 2, H * .12, W / 14, H * .16); sh(x, '#46304e', 3.5); }
    x.beginPath(); x.moveTo(W * .28, H); x.lineTo(W * .28, H * .5); x.quadraticCurveTo(W * .28, H * .26, W * .5, H * .12); x.quadraticCurveTo(W * .72, H * .26, W * .72, H * .5); x.lineTo(W * .72, H); x.closePath(); sh(x, '#14101a', 5);
    for (const tx of [.14, .86]) { x.beginPath(); x.rect(W * tx - 4, H * .5, 8, H * .22); sh(x, '#7a5230', 3); x.beginPath(); x.moveTo(W * tx, H * .3); x.quadraticCurveTo(W * tx + 16, H * .42, W * tx, H * .5); x.quadraticCurveTo(W * tx - 16, H * .42, W * tx, H * .3); sh(x, '#ff9a2e', 3); }
    for (const tx of [.06, .94]) { poly(x, [[W * tx - 14, H * .12], [W * tx + 14, H * .12], [W * tx, -H * .12]]); sh(x, '#241a30', 4); }
  }, { pad: 22 });
}
export function crowd(n = 6, seed = 1) { // multidão em sombra, braços para cima (sem armas)
  return card(.02 * n + .02, .07, SET_U * 1.4, (x, W, H) => { const R = mulberry(seed); for (let k = 0; k < n; k++) { const cx = W * (k + .5) / n, hh = H * (.7 + R() * .25); x.beginPath(); x.arc(cx, H - hh, W / n * .22, 0, TAU); sh(x, '#1a1220', 4); poly(x, [[cx - W / n * .3, H], [cx - W / n * .2, H - hh * .8], [cx + W / n * .2, H - hh * .8], [cx + W / n * .3, H]]); sh(x, '#1a1220', 4); x.beginPath(); x.moveTo(cx - W / n * .2, H - hh * .7); x.lineTo(cx - W / n * .35, H - hh * 1.05); x.moveTo(cx + W / n * .2, H - hh * .7); x.lineTo(cx + W / n * .35, H - hh * 1.05); x.lineWidth = 8; x.strokeStyle = '#1a1220'; x.stroke(); } }, { pad: 10, border: 4 });
}
export function flames(w = .08, h = .09, seed = 1) {
  return card(w, h, SET_U * 1.4, (x, W, H) => { for (const [cx, sc, col] of [[.3, .7, '#e8512a'], [.5, 1, '#e8512a'], [.7, .75, '#e8512a'], [.3, .45, '#ff9a2e'], [.5, .7, '#ff9a2e'], [.7, .5, '#ff9a2e'], [.5, .38, '#ffe27a']]) { x.beginPath(); x.moveTo(W * (cx - .18), H); x.quadraticCurveTo(W * (cx - .2), H * (1 - sc * .55), W * cx, H * (1 - sc)); x.quadraticCurveTo(W * (cx + .2), H * (1 - sc * .55), W * (cx + .18), H); x.closePath(); sh(x, col, col === '#e8512a' ? 4.5 : 2.5); } }, { pad: 12, border: 4 });
}
export function fireball(s = 1) { // bola de fogo com rastro
  return card(.05 * s, .035 * s, SET_U * 1.6, (x, W, H) => { x.beginPath(); x.moveTo(W * .05, H * .1); x.quadraticCurveTo(W * .4, H * .2, W * .74, H * .5); x.lineTo(W * .74, H * .5); x.quadraticCurveTo(W * .4, H * .8, W * .05, H * .9); x.closePath(); sh(x, '#ff7a2a', 4); x.beginPath(); x.arc(W * .8, H * .5, H * .38, 0, TAU); sh(x, '#ffd45e', 4); x.beginPath(); x.arc(W * .82, H * .46, H * .16, 0, TAU); x.fillStyle = '#fffbe0'; x.fill(); }, { pad: 10, border: 4 });
}
export function burst(s = 1) { // explosão de papel
  return card(.07 * s, .07 * s, SET_U * 1.4, (x, W, H) => { const pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = (k % 2 ? .22 : .5) * W; pts.push([W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]); } poly(x, pts); sh(x, '#e8512a', 5); const p2 = pts.map(p => [W / 2 + (p[0] - W / 2) * .6, H / 2 + (p[1] - H / 2) * .6]); poly(x, p2); sh(x, '#ffb347', 3.5); const p3 = pts.map(p => [W / 2 + (p[0] - W / 2) * .28, H / 2 + (p[1] - H / 2) * .28]); poly(x, p3); sh(x, '#fff3b0', 3); }, { pad: 12, border: 4 });
}
export function smoke(s = 1) {
  return card(.06 * s, .09 * s, SET_U * 1.4, (x, W, H) => { for (const [cx, cy, r] of [[.5, .85, .3], [.4, .62, .28], [.6, .42, .26], [.48, .2, .22]]) { blob(x, W * cx, H * cy, W * r, W * r * .8, .08, cx * 30, 14); sh(x, '#8a8696', 4); } }, { pad: 10, border: 4 });
}
export function mountain(w = .4, h = .14, col = '#8a6a8a', seed = 1) {
  return card(w, h, SET_U, (x, W, H) => { const R = mulberry(seed); const pts = [[0, H]]; for (let k = 0; k <= 8; k++) pts.push([W * k / 8, H * (.1 + R() * .5) * (k % 2 ? .6 : 1)]); pts.push([W, H]); poly(x, pts); sh(x, col, LW); x.beginPath(); x.moveTo(W * .5, H * .15); x.lineTo(W * .46, H * .55); x.moveTo(W * .2, H * .3); x.lineTo(W * .17, H * .7); x.lineWidth = 4; x.strokeStyle = 'rgba(30,20,40,.5)'; x.stroke(); }, { pad: 10, border: 5 });
}
export function curtain(w = .1, h = .18, col = '#9a3a2e') { // cortina da tenda (primeiro plano)
  return card(w, h, SET_U, (x, W, H) => { x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W * .9, H); x.quadraticCurveTo(W * .5, H * .94, W * .1, H); x.closePath(); sh(x, col, LW); for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(W * k / 6, 0); x.quadraticCurveTo(W * (k / 6 + .03), H * .5, W * (k / 6 - .03 + .06), H * .96); x.lineWidth = 3.5; x.strokeStyle = 'rgba(40,10,5,.45)'; x.stroke(); } x.beginPath(); x.roundRect(-6, -6, W + 12, 18, 8); sh(x, '#7a5230', 4); }, { pad: 14, border: 5 });
}
export function basin() { return card(.035, .025, SET_U * 1.8, (x, W, H) => { poly(x, [[W * .05, H * .2], [W * .95, H * .2], [W * .78, H * .95], [W * .22, H * .95]]); sh(x, '#c98a4a', 4); x.beginPath(); x.ellipse(W / 2, H * .2, W * .45, H * .12, 0, 0, TAU); sh(x, '#6aaed0', 3.5); }, { pad: 10, border: 4 }); }
export function oliveTree(sc = 1) { // oliveira que cresce (3 tamanhos)
  return card(.1 * sc, .11 * sc, SET_U, (x, W, H) => { x.beginPath(); x.moveTo(W * .44, H); x.quadraticCurveTo(W * .36, H * .6, W * .42, H * .42); x.lineTo(W * .6, H * .42); x.quadraticCurveTo(W * .66, H * .6, W * .56, H); x.closePath(); sh(x, '#8a6b49', LW); for (const [cx, cy, r] of [[.5, .3, .34], [.28, .42, .24], [.72, .42, .24], [.5, .16, .2]]) { blob(x, W * cx, H * cy, W * r, H * r * .65, .09, cx * 7 + 3, 22); sh(x, '#8aa66a', LW); } }, { pad: 18 });
}
export function altarHill() { return card(.1, .08, SET_U * 1.2, (x, W, H) => { poly(x, [[0, H], [W * .25, H * .35], [W * .5, H * .2], [W * .8, H * .5], [W, H]]); sh(x, '#a39a8c', LW); for (const [i, w1, hh] of [[0, .3, .2], [1, .22, .2], [2, .15, .18]]) { blob(x, W * .5, H * (.3 - i * .1), W * w1 / 2, H * hh / 2, .06, i + 20, 14); sh(x, ['#b2aa9c', '#c2bba9', '#a49c8c'][i], 4); } }, { pad: 12, border: 5 }); }
export function palmTall() { return card(.07, .15, SET_U, (x, W, H) => { x.beginPath(); x.moveTo(W * .46, H); x.quadraticCurveTo(W * .58, H * .6, W * .5, H * .3); x.lineTo(W * .58, H * .3); x.quadraticCurveTo(W * .68, H * .6, W * .6, H); x.closePath(); sh(x, '#9a6a3a', LW); for (let i = 0; i < 7; i++) { const a = -Math.PI * .95 + i * (Math.PI * .9 / 6); x.save(); x.translate(W * .54, H * .3); const L = W * .6; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a) * L * .6, Math.sin(a) * L * .6 - 20, Math.cos(a) * L, Math.sin(a) * L + 24); x.quadraticCurveTo(Math.cos(a) * L * .6, Math.sin(a) * L * .6 + 6, 0, 0); x.restore(); sh(x, i % 2 ? '#3f8a4a' : '#4fa254', 4); } }, { pad: 14 }); }

// ---- extras (v2) ----
export function baby(laugh = false) { // bebê enrolado em manta branca
  return card(.028, .032, SET_U * 2, (x, W, H) => {
    blob(x, W * .5, H * .62, W * .44, H * .34, .05, 3, 14); sh(x, '#fffaf0', 4);
    x.beginPath(); x.moveTo(W * .12, H * .72); x.quadraticCurveTo(W * .5, H * .5, W * .88, H * .72); x.lineWidth = 3; x.strokeStyle = 'rgba(58,42,36,.5)'; x.stroke();
    x.beginPath(); x.arc(W * .5, H * .3, W * .27, 0, TAU); sh(x, '#d9a070', 4);
    x.beginPath(); x.arc(W * .4, H * .28, 3.2, 0, TAU); x.arc(W * .6, H * .28, 3.2, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); if (laugh) { x.ellipse(W * .5, H * .4, 8, 6, 0, 0, TAU); x.fillStyle = '#7a2e22'; x.fill(); } else { x.moveTo(W * .43, H * .39); x.quadraticCurveTo(W * .5, H * .44, W * .57, H * .39); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); }
    x.beginPath(); x.arc(W * .5, H * .09, 6, 0, TAU); x.fillStyle = '#3a2a24'; x.fill();
  }, { pad: 12, border: 4 });
}
export function torch() { // tocha em poste
  return card(.012, .05, SET_U * 2, (x, W, H) => { x.beginPath(); x.rect(W * .4, H * .35, W * .2, H * .65); sh(x, '#7a5230', 3); x.beginPath(); x.moveTo(W * .5, 0); x.quadraticCurveTo(W * 1.0, H * .2, W * .5, H * .4); x.quadraticCurveTo(0, H * .2, W * .5, 0); sh(x, '#ff9a2e', 3); x.beginPath(); x.moveTo(W * .5, H * .1); x.quadraticCurveTo(W * .75, H * .22, W * .5, H * .36); x.quadraticCurveTo(W * .25, H * .22, W * .5, H * .1); sh(x, '#ffe27a', 2.5); }, { pad: 10, border: 4 });
}
export function roomInterior(w = .3, h = .2, col = '#7a6a8a') { // quarto de pedra: parede com janela em arco e prateleira
  return card(w, h, SET_U * .9, (x, W, H) => {
    x.beginPath(); x.rect(0, 0, W, H); sh(x, col, LW);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 10; k++) { x.fillStyle = (r + k) % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; x.fillRect(W * k / 10 + (r % 2) * 20, H * r / 8, W / 10 - 4, H / 8 - 4); }
    x.beginPath(); x.moveTo(W * .64, H * .55); x.lineTo(W * .64, H * .24); x.quadraticCurveTo(W * .64, H * .08, W * .76, H * .08); x.quadraticCurveTo(W * .88, H * .08, W * .88, H * .24); x.lineTo(W * .88, H * .55); x.closePath(); sh(x, '#2a2250', 5);
    x.beginPath(); x.arc(W * .8, H * .22, 5, 0, TAU); x.fillStyle = '#ffe9a8'; x.fill();
    x.beginPath(); x.rect(W * .08, H * .3, W * .26, 12); sh(x, '#7a5230', 4);
  }, { pad: 16, rect: false });
}
export function bigStar() {
  return card(.03, .03, SET_U * 2, (x, W, H) => { const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * TAU / 10, r = k % 2 ? W * .22 : W * .5; pts.push([W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]); } poly(x, pts); sh(x, '#ffe27a', 4); }, { pad: 10, border: 4 });
}
export function cushion(col = '#8a2a40') { return card(.03, .016, SET_U * 2, (x, W, H) => { blob(x, W / 2, H / 2, W * .46, H * .44, .06, 7, 12); sh(x, col, 4); x.beginPath(); x.arc(W / 2, H / 2, 5, 0, TAU); x.fillStyle = '#f2c95a'; x.fill(); }, { pad: 8, border: 4 }); }
export function platter() { return card(.04, .022, SET_U * 2, (x, W, H) => { x.beginPath(); x.ellipse(W / 2, H * .72, W * .48, H * .22, 0, 0, TAU); sh(x, '#d4a24a', 4); for (const [cx, col] of [[.3, '#b3512e'], [.5, '#d9a05a'], [.7, '#b3512e']]) { blob(x, W * cx, H * .5, W * .13, H * .26, .06, cx * 20, 10); sh(x, col, 3.5); } }, { pad: 8, border: 4 }); }
export function stoneAltar() { return card(.05, .035, SET_U * 1.8, (x, W, H) => { for (const [k, w1] of [[0, .9], [1, .72], [2, .5]]) { x.beginPath(); x.roundRect(W * (.5 - w1 / 2), H * (.68 - k * .3), W * w1, H * .3, 6); sh(x, ['#a39a8c', '#b2aa9c', '#c2bba9'][k], 4); } }, { pad: 8, border: 4 }); }
export function ringRay(col = '#fff3b0') { return card(.012, .2, SET_U, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,248,200,.0)'); g.addColorStop(1, 'rgba(255,248,200,.55)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }, { pad: 4, border: 2 }); }
export function ground2(col = '#e0b878', seed = 1) { return groundCanvas(col, seed); }
export function jug() { return card(.012, .018, SET_U * 2.4, (x, W, H) => { x.beginPath(); x.moveTo(W * .3, H * .1); x.lineTo(W * .7, H * .1); x.quadraticCurveTo(W * 1.05, H * .5, W * .75, H * .98); x.lineTo(W * .25, H * .98); x.quadraticCurveTo(-W * .05, H * .5, W * .3, H * .1); x.closePath(); sh(x, '#c0713a', 3.5); x.beginPath(); x.moveTo(W * .15, H * .5); x.lineTo(W * .85, H * .5); x.lineWidth = 3; x.strokeStyle = '#7a3a1e'; x.stroke(); }, { pad: 8, border: 3 }); }
export function dustPuff(s = 1) { return card(.04 * s, .025 * s, SET_U * 1.6, (x, W, H) => { for (const [cx, cy, r] of [[.3, .6, .28], [.55, .45, .34], [.75, .65, .24]]) { blob(x, W * cx, H * cy, W * r, W * r * .7, .08, cx * 30, 12); sh(x, '#ecd2a0', 3); } }, { pad: 8, border: 3 }); }
export function sparkleStar(i = 0) { return card(.014, .014, SET_U * 2, (x, W, H) => { const pts = []; for (let k = 0; k < 8; k++) { const a = k * TAU / 8, r = k % 2 ? W * .14 : W * .5; pts.push([W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]); } poly(x, pts); sh(x, '#fff6c8', 2.5); }, { pad: 6, border: 3 }); }
