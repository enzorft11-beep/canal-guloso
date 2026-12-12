// Abrão (Da Criação à Cruz, Parte 6) as a shadow play, 80 s vertical 1080x1920
import { makeGL } from './gl.js';
import { canvas } from './carve.js';
import { clamp, lerp, seg, ss } from '/core/lib.js';
import { buildSet } from './set.js';
import { fig } from './figs.js';
import { SHOTS, clear, camM, GY } from './shots.js';
import { W, H, subtitles, header, titles, plaqueDraw, CUES } from './hud.js';
import { DUR, T0, DURS, sceneAt } from './story.js';

const qs = new URLSearchParams(location.search);
const [trc, tr] = canvas(W, H), [frc, fr] = canvas(W, H);
const GL = makeGL(document.getElementById('gl'));
for (const f of ['500', '600', '700']) await document.fonts.load(`${f} 40px "Cormorant Garamond"`, 'ãéçíóâêôáú');
await document.fonts.load('600 40px Cinzel', 'ÃÂÇÕÉ'); await document.fonts.load('800 40px Cinzel', 'ÃÂÇÕÉ');
const A = buildSet(); for (const n of ['abrao', 'sarai', 'lo', 'servA', 'servB', 'canA', 'canB']) fig(n);
let lastTexts = [];
const BIG = [-20000, -20000, 20000, 20000];

function dipFx(t, i) {   // lamps gutter between shots, like a puppeteer swapping sets; flash into the promise and the apparition; hard cut into the famine
  const tb = T0[i], d = DURS[i]; let m = 1, flash = 0;
  const kind = i === 12 ? 'hard' : (i === 3 || i === 8) ? 'flash' : i === 0 ? 'none' : 'dip';
  if (kind === 'dip') { m = Math.min(1, .2 + .8 * ss((t - tb) / .22)); }
  if (kind === 'flash') { flash = Math.max(0, 1 - (t - tb) / .17) * .9; m = 1; }
  if (i < 14) { const tn = T0[i + 1], nk = (i + 1 === 12 || i + 1 === 3 || i + 1 === 8) ? 'x' : 'dip'; if (nk === 'dip') m = Math.min(m, .2 + .8 * ss((tn - t) / .2)); }
  return { m, flash };
}
function render(t) {
  for (const x of [fr]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H); }
  const i = qs.get('shot') != null ? +qs.get('shot') : sceneAt(t), lt = t - T0[i];
  const ctx = { t, lt, u: Math.min(1, lt / DURS[i]), tr, A, poster: !!qs.get('capa') };
  const out = SHOTS[i](ctx);
  tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalAlpha = 1; tr.globalCompositeOperation = 'source-over'; tr.filter = 'none';
  const fx = dipFx(t, i);
  lastTexts = [];
  if (!qs.get('notitle')) lastTexts = titles(tr, t, i);
  if (qs.get('capa')) { poster(); }
  else { header(fr); if (!qs.get('nosub')) subtitles(fr, t); }
  if (qs.get('capa')) header(fr);
    const lamps = out.lamps.map(l => [l[0], l[1], l[2] * (qs.get('capa') ? 1 : fx.m), l[3]]);
  const o = { cam: out.cam, rect: BIG, lamps, sigB: out.sigB ?? 900, sigC: 130, amb: out.amb ?? .3, expo: out.expo ?? 1.8, haze: out.haze ?? 0, time: t, lcol: out.lcol, hotcol: [1, .9, .62], cloth: 1, bloom: .38, thr: .7, vign: .38, sat: 1.1, contrast: .14 };
  if (fx.flash > 0) { fr.fillStyle = `rgba(255,246,226,${fx.flash})`; fr.fillRect(0, 0, W, H); }
  GL.render(trc, frc, o);
}
function poster() {
  // cover: lit window with the old man looking up; cut-letter plaques
  const s = 1.0; const tt = 2.9;
  plaqueDraw(tr, 'ABRÃO', 540, 345, 2.1, 1);
  plaqueDraw(tr, 'SEM SABER', 540, 1290, 1.1, 1);
  plaqueDraw(tr, 'PARA ONDE IR.', 540, 1455, .98, 1);
  plaqueDraw(tr, 'GÊNESIS 12', 540, 1590, .62, 1);
}
window.render = render; window.DUR = DUR; window.TEXTS = () => lastTexts; window.CUES = CUES;
render(parseFloat(qs.get('t') ?? '2.5'));
window.READY = true;
