// Abrão resgata Ló (Da Criação à Cruz, Parte 9) · Woodcut Print · vertical 1080x1920, 80 s
import { W, H, begin, end, m, M, C, header, ribbon, captions, title, texts, print, CUES } from './stage.js';
import { DUR, T0, DURS, sceneAt } from './story.js';
import { SHOTS, TITLE_AT, PLATE } from './shots.js';

const qs = new URLSearchParams(location.search);
const cv = document.getElementById('cv'), g = cv.getContext('2d');
for (const f of ['400 40px "IM Fell English"', 'italic 400 30px "IM Fell English"', '400 40px "IM Fell English SC"']) await document.fonts.load(f, 'ÃÉÇÍÓÂÊÔÁÚãéçíóâêôáú');
import { figs } from './test.js';
function poster() {
  SHOTS[0]({ t: 3.4, lt: 3.4, u: .6, i: 0, poster: true }); header();
  m.save(); m.font = '400 190px "IM Fell English SC"'; if ('letterSpacing' in m) m.letterSpacing = '6px';
  const w = 800, h = 270, x = 540 - w / 2, y = 190; m.fillStyle = '#000'; m.fillRect(x, y, w, h); m.strokeStyle = '#fff'; m.lineWidth = 5; m.strokeRect(x + 12, y + 12, w - 24, h - 24); m.lineWidth = 2; m.strokeRect(x + 22, y + 22, w - 44, h - 44);
  m.fillStyle = '#fff'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText('318', 540, y + h / 2 + 8); m.restore();
  m.save(); m.fillStyle = '#000'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.font = '400 84px "IM Fell English SC"';
  m.fillText('CONTRA', 540, 1362); m.fillText('QUATRO REIS.', 540, 1452);
  m.font = '400 44px "IM Fell English SC"'; if ('letterSpacing' in m) m.letterSpacing = '6px'; m.fillText('GÊNESIS 14', 540, 1566); m.restore();
  print(g, { mode: 'print', seed: 4, inkSeed: 2, plate: PLATE[0] });
}
function render(t) {
  if (qs.get('poster')) return poster();
  if (qs.get('test')) { figs({ t }); print(g, { mode: 'print', seed: 4 }); return; }
  const i = qs.get('shot') != null ? +qs.get('shot') : sceneAt(t), lt = t - T0[i];
  SHOTS[i]({ t, lt, u: Math.min(1, lt / DURS[i]), i });
  header(); ribbon(i, lt); captions(t); if (!qs.get('notitle')) title(i, lt, TITLE_AT[i]);
  // a new impression on every cut: two frames of misregistration
  const f = Math.floor(lt * 24 + 1e-6); let reg = [3, 2]; if (i > 0 && f === 0) reg = [8, -4]; else if (i > 0 && f === 1) reg = [1, 3];
  print(g, { mode: 'print', seed: 4, inkSeed: 2 + i, plate: PLATE[i], reg, edge: 1, plateAmt: qs.get('noplate') ? 0 : 1 });
}
window.render = render; window.DUR = DUR; window.TEXTS = () => texts(); window.CUES = CUES;
render(parseFloat(qs.get('t') ?? '1'));
window.READY = true;
