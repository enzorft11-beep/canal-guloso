// Abrão (Da Criação à Cruz, Parte 6): a journal page that paints itself. 1080x1920.
const cvs = document.getElementById('c'), ctx = cvs.getContext('2d');
const [SCV, sc] = mkcv(W, H), [MCV] = mkcv(W, H);
window.DUR = DUR; let lastTexts = [], CUE = null;
const CUES = cues(); window.CUES = CUES;
const cache = {};
function getScene(i) { if (!cache[i]) { cache[i] = SCN[i].build(); for (const k of Object.keys(cache)) if (+k < i - 1 || +k > i + 1) { if (!(+k === 0 && i === 14)) delete cache[k]; } } return cache[i]; }
function buildMask() {   // the painted window: ragged edge, like a wash that stopped short of the paper edge
  const [cv, c] = [MCV, MCV.getContext('2d')]; c.clearRect(0, 0, W, H);
  withSeed(777, () => {
    const pts = [], N = 70, e = (a, b, k) => [a, b]; const side = (x0, y0, x1, y1) => { for (let i = 0; i < N; i++) { const q = i / N, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny), o = (vnoise(i * .35 + x0 * .01 + y0 * .013) - .5) * 14 + (rnd() - .5) * 2; pts.push([x0 + (x1 - x0) * q + nx / L * o, y0 + (y1 - y0) * q + ny / L * o]); } };
    side(VX0, VY0, VX1, VY0); side(VX1, VY0, VX1, VY1); side(VX1, VY1, VX0, VY1); side(VX0, VY1, VX0, VY0);
    c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.shadowColor = '#000'; c.shadowBlur = 3; c.fillStyle = '#000'; c.fill(); MCV.pts = pts;
  });
}
function wrapLines(c, txt, maxW) {
  if (c.measureText(txt).width <= maxW) return [txt]; const w = txt.split(' '); let best = null;
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(c.measureText(a).width, c.measureText(b).width); if (!best || m < best[0]) best = [m, a, b]; }
  return [best[1], best[2]];
}
function drawHeader(c) { c.save(); c.textAlign = 'center'; c.font = '400 22px "IBM Plex Mono"'; c.letterSpacing = '5px'; c.fillStyle = rgba(INK, .62); c.fillText('DA CRIAÇÃO À CRUZ · PARTE 6', 545, 82); c.restore(); }
function drawTitle(c, i, lt) {
  const parts = TELAS[i].split('|'), t0 = TITLE_IN[i], dur = DURS[i]; const fo = 1 - ss((lt - (dur - .45)) / .35); if (lt < t0 || fo <= 0) return;
  const S = SCN[i]; c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = fo; const big = parts.length > 1 ? 66 : 76; c.font = `italic 600 ${big}px "Cormorant Garamond"`;
  let y = 232, x0 = 1e9, x1 = 0, y0 = y - big, y1 = y;
  parts.forEach((p, k) => { const w = c.measureText(p).width, x = 540 - w / 2, q = eo(clamp((lt - t0 - k * .55) / .9)); x0 = Math.min(x0, x); x1 = Math.max(x1, x + w); y1 = y;
    c.save(); c.beginPath(); c.rect(x - 16, y - big, (w + 32) * q, big * 1.4); c.clip(); c.shadowColor = rgba(S.halo, .9); c.shadowBlur = 16; c.fillStyle = S.tcol; c.fillText(p, x, y); c.fillText(p, x, y); c.restore(); y += big * .98; });
  c.restore(); lastTexts.push({ id: 'title' + i, text: parts.join(' '), x0, y0, x1, y1: y1 + 14 });
}
function drawSub(c, t) {
  CUE = null; for (const q of CUES) if (t >= q.t0 - .05 && t < q.t1 + .1) CUE = q; if (!CUE) return;
  const f = ss((t - CUE.t0) / .22) * (1 - ss((t - CUE.t1 + .12) / .2)); if (f <= 0) return;
  c.save(); c.globalAlpha = f; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = 'italic 600 50px "Cormorant Garamond"'; const L = wrapLines(c, CUE.text, 900), y0 = L.length > 1 ? 1368 : 1394;
  c.shadowColor = rgba(PAPER, 1); c.shadowBlur = 16; for (let k = 0; k < 2; k++) { c.fillStyle = rgba(INK, .9); L.forEach((s, i) => c.fillText(s, 540, y0 + i * 58)); } c.restore();
}
// journal strip under the caption: the route painted as the story walks it (Harã, Siquém, Betel, the south)
const RT = [['Harã', 140], ['Siquém', 430], ['Betel', 650], ['o sul', 900]]; let ROUTE = null;
function routePos(t) { const k = T0, q = (a, b, x, y) => lerp(x, y, eio(clamp((t - a) / (b - a)))); if (t < k[5] + 1.5) return 140; if (t < k[7]) return q(k[5] + 1.5, k[7] - .2, 140, 430); if (t < k[10]) return q(k[9], k[10] + .6, 430, 430 + (650 - 430) * clamp((t - k[9]) / (k[10] + .6 - k[9]))); if (t < k[11]) return 650; if (t < k[12]) return q(k[11], k[12] - .5, 650, 900); return 900; }
function drawRoute(c, t) {
  if (!ROUTE) ROUTE = withSeed(901, () => ({ line: mk(qcurve(130, 1566, 920, 1566, 14, 30), 9, INK2, { prof: 'even', nb: 3, a: .6 }) }));
  const a = ss((t - 1.8) / 1) * (1 - ss((t - (DUR - 1.4)) / .8)); if (a <= 0) return; const x = routePos(t);
  c.save(); c.globalAlpha = a; drawS(c, ROUTE.line, clamp((x - 130) / 790)); c.textAlign = 'center'; c.font = '400 19px "IBM Plex Mono"'; c.letterSpacing = '3px';
  for (const [n, px] of RT) { const on = x >= px - 4; c.fillStyle = rgba(INK, on ? .85 : .3); c.beginPath(); c.arc(px, 1566 + Math.sin(px * .02) * 0, on ? 7 : 5, 0, 7); c.fill(); c.fillText(n.toUpperCase(), px, 1612); }
  glow(c, x, 1566, 38, PGOLD, .6); c.fillStyle = GOLD; c.beginPath(); c.arc(x, 1566, 9, 0, 7); c.fill(); c.restore();
}
function capa() {
  const st = getScene(0); sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, W, H); SCN[0].draw(sc, 3.0, .55, st); sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'destination-in'; sc.drawImage(MCV, 0, 0); sc.globalCompositeOperation = 'source-over';
  ctx.drawImage(PAPER_IMG, 0, 0); ctx.drawImage(SCV, 0, 0); ctx.save(); ctx.strokeStyle = rgba(INK, .13); ctx.lineWidth = 2; ctx.beginPath(); MCV.pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore();
  drawHeader(ctx); ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.shadowColor = rgba(PAPER, 1); ctx.shadowBlur = 10;
  ctx.font = '600 196px "Cormorant Garamond"'; ctx.letterSpacing = '8px'; ctx.fillText('ABRÃO', 548, 1470); ctx.letterSpacing = '0px';
  ctx.font = 'italic 600 100px "Cormorant Garamond"'; ctx.fillStyle = '#9a3a1e'; ctx.fillText('SEM SABER', 540, 1580); ctx.fillText('PARA ONDE IR.', 540, 1680);
  ctx.font = '400 26px "IBM Plex Mono"'; ctx.letterSpacing = '8px'; ctx.fillStyle = rgba(INK, .75); ctx.fillText('GÊNESIS 12', 548, 1748); ctx.restore();
}
function render(t) {
  if (new URLSearchParams(location.search).get('capa')) { lastTexts = []; return capa(); }
  lastTexts = []; const i = sceneAt(t), lt = t - T0[i], u = clamp(lt / DURS[i]);
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalAlpha = 1; sc.globalCompositeOperation = 'source-over'; sc.shadowBlur = 0; sc.clearRect(0, 0, W, H);
  const st = getScene(i); SCN[i].draw(sc, lt, u, st); sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalAlpha = 1; sc.globalCompositeOperation = 'source-over';
  const D = DURS[i]; if (i === 11) mistUp(sc, ss((lt - (D - 1.25)) / .55)); else if (i !== 14) mistUp(sc, (lt - (D - .5)) / .45);
  sc.globalCompositeOperation = 'destination-in'; sc.drawImage(MCV, 0, 0); sc.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(PAPER_IMG, 0, 0); ctx.drawImage(SCV, 0, 0);
  ctx.save(); ctx.strokeStyle = rgba(INK, .13); ctx.lineWidth = 2; ctx.beginPath(); MCV.pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore();
  drawHeader(ctx); drawTitle(ctx, i, lt); drawSub(ctx, t); drawRoute(ctx, t);
}
window.render = render; window.TEXTS = () => lastTexts;
(async () => {
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['italic 600 60px "Cormorant Garamond"', '500 40px Caveat', '600 40px Caveat', '400 20px "IBM Plex Mono"'].map(f => document.fonts.load(f, 'ÃÉÇÍÓÂÊÔÁÚãéçíóâêôáúAa?')));
  buildMask(); render(parseFloat(new URLSearchParams(location.search).get('t') ?? '2.5')); window.READY = true;
})();
