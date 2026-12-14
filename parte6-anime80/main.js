// Abrão (Da Criação à Cruz, Parte 6), 80s cel anime, vertical 1080x1920
import { canvas, W, H } from './cel.js';
import { makePost } from './post.js';
import { DUR, T0, DURS, sceneAt } from './story.js';
import { makePlates, SHOTS } from './shots.js';
import { subtitles, header, titles, capa, CUES } from './hud.js';

const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H), [ovc, ov] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const TEST = qs.get('test');
const testMod = TEST ? await import('./test.js') : null;
await document.fonts.load('italic 900 56px Kanit', 'ÃÉÇÍÓÂÊÔÁÚ'); await document.fonts.load('600 40px "Barlow SC"', 'ãéçíóâêôáú'); await document.fonts.load('800 40px "Barlow SC"');
const A = testMod ? null : makePlates();
let lastTexts = [];

function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  let over = {};
  if (testMod) { testMod.test(g, e, t, TEST); ov.clearRect(0, 0, W, H); }
  else {
    const i = qs.get('shot') != null ? +qs.get('shot') : sceneAt(t);
    const t0 = T0[i], lt = t - t0;
    over = SHOTS[i]({ t, lt, u: Math.min(1, lt / DURS[i]), g, e, A }) || {};
    for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
    if (qs.get('capa')) { capa(g, e); ov.clearRect(0, 0, W, H); post.render(sc, gc, Math.round(t * 24), ovc, {}); return; }
    header(g, e);
    lastTexts = titles(g, e, t, i);
    if (qs.get('nosub')) ov.clearRect(0, 0, W, H); else subtitles(ov, t);
    // white flash cut into the promise and into Betel; tracking noise on the loop back to the night
    const flash = [T0[3], T0[8]].some(x => t >= x && t < x + 2 / 24);
    if (flash) { g.fillStyle = 'rgba(255,250,235,.85)'; g.fillRect(0, 0, W, H); }
    if (t >= T0[14] - 1 / 48 && t < T0[14] + 6 / 24) over.track = 1 - (t - T0[14]) * 24 / 6;
    if (t < .6) over.power = t / .6;
  }
  post.render(sc, gc, Math.round(t * 24), ovc, qs.get('raw') ? { bloom: 0, halo: 0, scan: 0, grille: 0, noiseA: 0, corner: 0, glow: 0 } : over);
}
window.render = render; window.DUR = DUR;
window.TEXTS = () => lastTexts;
window.CUES = CUES;
render(parseFloat(qs.get('t') ?? '2.5'));
window.READY = true;
