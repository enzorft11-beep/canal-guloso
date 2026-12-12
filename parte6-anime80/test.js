import { W, H, LWK } from './cel.js';
import { pal } from './pal.js';
import { head80 } from './heads.js';
import { figure, sheep, tent, altar } from './figs.js';
function cell(g, x, y, w, h, label, fn) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#e4dccc'; g.fillRect(x, y, w, h); fn(); g.restore();
  g.strokeStyle = '#8a8070'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = '#3a3028'; g.font = '600 26px "Barlow SC"'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(label, x + 14, y + 10);
}
export function test(g, e, t, name) {
  g.fillStyle = '#d6ccba'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2a2018'; g.font = 'italic 900 44px Kanit'; g.textBaseline = 'top'; g.fillText('ABRÃO · SARAI · LÓ  — FOLHA DE MODELO', 24, 16);
  const A = pal('abrao'), S = pal('sarai'), L = pal('lo');
  cell(g, 0, 80, 540, 520, 'ABRÃO 3/4 (determinado)', () => { g.translate(270, 330); g.scale(1.55, 1.55); head80(g, A, { view: 'q', expr: 'determined', E: { iris: .82, lid: .42 }, hood: 'mantle', beard: 'long', age: true, sash: true }); });
  cell(g, 540, 80, 540, 520, 'ABRÃO perfil (fala)', () => { g.translate(760, 330); g.scale(1.55, 1.55); head80(g, A, { view: 'side', expr: 'talk', hood: 'mantle', beard: 'long', age: true, sash: true }); });
  cell(g, 0, 600, 360, 420, 'SARAI 3/4 (triste)', () => { g.translate(180, 820); g.scale(1.15, 1.15); head80(g, S, { view: 'q', expr: 'neutral', E: { brow: [-6, 4, 1], lid: .3, look: [-.2, .3] }, hood: 'veil' }); });
  cell(g, 360, 600, 360, 420, 'SARAI (sorriso)', () => { g.translate(540, 820); g.scale(1.15, 1.15); head80(g, S, { view: 'q', expr: 'smile', hood: 'veil' }); });
  cell(g, 720, 600, 360, 420, 'LÓ 3/4', () => { g.translate(900, 820); g.scale(1.15, 1.15); head80(g, L, { view: 'q', expr: 'neutral', hood: 'mantle', beard: 'short' }); });
  cell(g, 0, 1020, 1080, 900, 'CORPO INTEIRO · noite / dia / contraluz', () => {
    g.save(); g.translate(200, 1840); g.scale(.55, .55); figure(g, pal('abrao', 'night'), { who: 'abrao', view: 'q', expr: 'surprised', armF: [2.4, .2], armB: [2.6, .1], look: [0, -.6], staff: false }); g.restore();
    g.save(); g.translate(470, 1840); g.scale(.55, .55); figure(g, S, { who: 'sarai', view: 'q', expr: 'smile' }); g.restore();
    g.save(); g.translate(720, 1840); g.scale(.55, .55); figure(g, A, { who: 'abrao', view: 'side', expr: 'determined', walk: .3 }); g.restore();
    g.save(); g.translate(950, 1840); g.scale(.55, .55); figure(g, pal('lo', 'sil'), { who: 'lo', view: 'back', walk: .7 }); g.restore();
  });
}
