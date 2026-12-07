// Abrão (Da Criação à Cruz, Parte 6) — 1920s silent film, vertical 1080x1920, 80 s.
// Pipeline: shot paints a tonal frame -> Redraw (ink, wash, hatch) -> plate/iris -> FilmPost (print, tint, damage) -> gate in the picture house.
import { Redraw } from './engine/redraw.js';
import { FilmPost, damage } from './engine/film.js';
import { iris } from './engine/cards.js';
import { setFrame, S as IS } from './engine/ink.js';
import { DUR, T0, DURS } from './story.js';
import { SHOTS, LOOK } from './shots.js';
import { plate, shoutCard, theatreV, drapes, GY, W } from './hud.js';
import { FW, FH, ss } from './util.js';

const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['italic 400 40px "Old Standard TT"', '400 40px "Old Standard TT"', '700 40px "Playfair Display SC"', '900 40px "Playfair Display SC"'].map(f => document.fonts.load(f, 'ÃÉÇÍÓÂÊÔÁÚãéçíóâêôáú')));
const fc = document.createElement('canvas'); fc.width = FW; fc.height = FH; const fg = fc.getContext('2d');
const RD = new Redraw(FW, FH), FP = new FilmPost(FW, FH);
let texts = [];
const sceneAt = t => { let i = 0; while (i < T0.length - 1 && t >= T0[i + 1]) i++; return i; };

function render(t) {
  const i = Q.get('shot') != null ? +Q.get('shot') : sceneAt(t), L = LOOK[i], frame = Math.floor(t * 24 + 1e-6);
  const ta = Math.floor(t * L.fps + 1e-6) / L.fps, lt = Math.max(0, ta - T0[i]);   // hand-cranked sampling
  for (const c of [fg, g]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.letterSpacing = '0px'; }
  texts = [];
  let src = fc, ex = null, expo = L.exposure ?? 1, card = false;
  const sc = shoutCard(fg, t);
  if (sc) { card = true; texts.push(sc); }
  else {
    setFrame(ta, { boil: 1 }); IS.sepLine = .5;
    fg.fillStyle = '#fff'; fg.fillRect(0, 0, FW, FH);
    fg.save(); ex = SHOTS[i](fg, lt) || {}; fg.restore();
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalAlpha = 1;
    src = RD.render(fc, { frame, washDark: L.wd, levels: 5, h1: .5, h2: .74, h3: .94, gap: 6 });
    fg.drawImage(src, 0, 0); src = fc;
    const pl = plate(fg, t); if (pl) texts.push(pl);
    if (ex.iris && ex.iris.r < 2000) iris(fg, FW, FH, ex.iris.x, ex.iris.y, ex.iris.r, 4);
    if (ex.flash || (t >= T0[3] && t < T0[3] + 1 / 24)) { fg.fillStyle = 'rgba(250,246,235,.5)'; fg.fillRect(0, 0, FW, FH); }
  }
  const fp = { frame, strength: L.str, sepia: L.sepia, crank: L.crank ?? 1, exposure: expo, tint: L.tint, contrast: L.contrast ?? 1 };
  if (card) { fp.halation = 1.4; fp.sepia = .12; fp.tint = [1, 1, 1]; }
  const dev = FP.render(src, fp);
  const spill = Math.max(.3, FP.mean);
  theatreV(g, t, spill);
  g.save(); g.beginPath(); g.rect(0, GY, FW, FH); g.clip(); g.drawImage(dev, 0, GY); damage(g, 0, GY, FW, FH, frame, L.str); g.restore();
  drapes(g, spill);
  // reel head: first frames the leader flickers (loop-friendly: no black)
}
window.render = render; window.DUR = DUR;
window.TEXTS = () => texts;
render(parseFloat(Q.get('t') ?? '2.5'));
window.READY = true;
