// film.js — timeline, camera (the loupe over the sheet), sheet transitions and the plate's lettering (screen space).
import { B, PAL, drawSheet2, ease, easeOut, clamp } from './art.js';
import { engraveText, writeScript, measure, FONTS } from './engine/plate.js';
import { DURS, T0, DUR, FALAS, TELAS, TITLE_IN, cues, sceneAt, ROM, REFS, PARTE } from './story.js';
import { BUILD, TRANS } from './scenes.js';

const W = 1080, H = 1920, CUES = cues();
export function makeFilm(q) {
  const cache = new Map(), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cA = mk(), cB = mk(), gA = cA.getContext('2d'), gB = cB.getContext('2d');
  const only = q.get('shot') != null ? +q.get('shot') : null, nosub = !!q.get('nosub'), nohud = !!q.get('nohud');
  const get = i => { let s = cache.get(i); if (!s) { s = BUILD[i](); s.i = i; cache.set(i, s); for (const k of [...cache.keys()]) if (Math.abs(k - i) > 1) cache.delete(k); } return s; };
  function drawScene(g, i, lt) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    const S = get(i), c = S.cam(lt, DURS[i]);
    g.save(); g.translate(540, 960); if (c.r) g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
    drawSheet2(g, S); S.wash.draw(g, lt); const tips = S.ink.draw(g, lt); if (S.after) S.after(g, lt, tips, c);
    g.restore();
  }
  const TR = 0.5;
  function frame(ctx, t) {
    const i = only ?? sceneAt(t), lt = only != null ? t : t - T0[i], kind = TRANS[i] || 'lay';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (q.get('capa')) { const S = get(14); S.cam = () => ({ x: 540, y: 960, z: 1, r: 0 }); drawScene(ctx, 14, 2.6); poster(ctx); return; }
    if (i > 0 && lt < TR && only == null) {
      const u = lt / TR, e = ease(u);
      drawScene(gA, i - 1, DURS[i - 1]); drawScene(gB, i, lt);
      if (kind === 'lay') {
        // a blank sheet is laid down on the stack: it drops from above, settles, the shadow tightens
        ctx.drawImage(cA, 0, 0);
        const k = 1 + .07 * (1 - e), rot = .028 * (1 - e) * (i % 2 ? 1 : -1), dy = -40 * (1 - e);
        ctx.save(); ctx.translate(540, 960 + dy); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-540, -960);
        ctx.shadowColor = 'rgba(40,28,14,' + (.55 * (1 - e) + .18) + ')'; ctx.shadowBlur = 50 * (1 - e) + 8; ctx.shadowOffsetY = 26 * (1 - e) + 3; ctx.drawImage(cB, 0, 0); ctx.restore();
      } else {
        // the printed sheet is peeled off upward and away; the next one lies under it
        ctx.drawImage(cB, 0, 0);
        const p = easeOut(u), rot = -.16 * p, dx = 160 * p, dy = -2300 * p * p;
        ctx.save(); ctx.translate(540 + dx, 1920 + dy); ctx.rotate(rot); ctx.translate(-540, -1920);
        ctx.shadowColor = 'rgba(40,28,14,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.drawImage(cA, 0, 0); ctx.restore();
      }
    } else drawScene(ctx, i, lt);
    if (!nohud) hud(ctx, t, i);
  }
  function poster(ctx) {
    ctx.save(); ctx.fillStyle = 'rgba(241,232,210,.97)'; ctx.fillRect(60, 74, 960, 82); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.strokeRect(60, 74, 960, 82); ctx.lineWidth = .8; ctx.strokeRect(66, 80, 948, 70);
    ctx.fillRect(70, 1318, 940, 360); ctx.strokeRect(70, 1318, 940, 360); ctx.lineWidth = .8; ctx.strokeRect(80, 1328, 920, 340); ctx.restore();
    engraveText(ctx, 'DA CRIAÇÃO À CRUZ · PARTE ' + PARTE, 540, 125, { size: 22, weight: 600, track: .2 });
    engraveText(ctx, 'O MELHOR', 540, 1490, { size: 128, weight: 700, track: .08 });
    ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(180, 1538); ctx.lineTo(900, 1538); ctx.stroke(); ctx.restore();
    engraveText(ctx, 'PARA QUEM?', 540, 1598, { size: 56, weight: 600, track: .12 });
    engraveText(ctx, 'Gênesis 13', 540, 1648, { size: 34, weight: 500, italic: true, track: .06 });
  }
  // ---------- lettering ----------
  const titleLines = i => TELAS[i].split('|').map(s => s.toUpperCase());
  function titleGeom(ctx, i) {
    const L = titleLines(i), sz = 44, o = { size: sz, weight: 600, track: .14 };
    const ws = L.map(l => measure(ctx, l, o).tw), sizes = ws.map(w => w > 800 ? sz * 800 / w : sz), top = 1452, lh = 56, h = 28 + L.length * lh + 34;
    const wmax = Math.max(...ws.map((w, k) => w * sizes[k] / sz));
    return { L, sizes, top, lh, h, w: Math.min(900, wmax + 120) };
  }
  function hud(ctx, t, i) {
    const lt = t - T0[i];
    // running head (a band across the top of the book page)
    ctx.save();
    ctx.fillStyle = 'rgba(241,232,210,.97)'; ctx.fillRect(60, 74, 960, 82);
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.strokeRect(60, 74, 960, 82); ctx.lineWidth = .8; ctx.strokeRect(66, 80, 948, 70);
    ctx.restore();
    engraveText(ctx, 'DA CRIAÇÃO À CRUZ · PARTE ' + PARTE, 540, 125, { size: 22, weight: 600, track: .2, p: clamp((t + .5) / 1.2) });
    // plate caption (title of the scene)
    const tin = TITLE_IN[i] + .0, p0 = lt - tin;
    if (p0 > 0) {
      const g = titleGeom(ctx, i);
      ctx.save(); ctx.fillStyle = 'rgba(241,232,210,.97)'; const x0 = 540 - g.w / 2; ctx.fillRect(x0, g.top, g.w, g.h);
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.strokeRect(x0, g.top, g.w, g.h); ctx.lineWidth = .8; ctx.strokeRect(x0 + 6, g.top + 6, g.w - 12, g.h - 12); ctx.restore();
      let acc = 0;
      g.L.forEach((l, k) => { const n = l.length, dur = .25 + n * .05; engraveText(ctx, l, 540, g.top + 62 + k * g.lh - 8, { size: g.sizes[k], weight: 600, track: .14, p: clamp((p0 - acc) / dur) }); acc += dur * .8; });
      engraveText(ctx, 'Pl. ' + ROM[i] + ' · ' + REFS[i], 540, g.top + g.h - 20, { size: 19, weight: 500, italic: true, track: .06, p: clamp((p0 - acc) / .9) });
    }
    if (!nosub) subtitle(ctx, t);
  }
  const slipPath = (g, x0, y0, x1, y1, seed) => { g.beginPath(); const R = B.RNG(seed); let x = x0, y = y0; g.moveTo(x0, y0); for (x = x0; x < x1; x += 14) g.lineTo(x + 7, y0 + (R() - .5) * 3); for (y = y0; y < y1; y += 14) g.lineTo(x1 + (R() - .5) * 3, y + 7); for (x = x1; x > x0; x -= 14) g.lineTo(x - 7, y1 + (R() - .5) * 3); for (y = y1; y > y0; y -= 14) g.lineTo(x0 + (R() - .5) * 3, y - 7); g.closePath(); };
  let lastWrap = { k: -1 };
  function wrap(ctx, text) { const o = { size: 56, font: FONTS.script }; const words = text.split(' '); const W1 = 880; const m = s => measure(ctx, s, o).tw; if (m(text) <= W1) return [text]; let best = null; for (let k = 1; k < words.length; k++) { const a = words.slice(0, k).join(' '), b = words.slice(k).join(' '), mm = Math.max(m(a), m(b)); if (!best || mm < best.mm) best = { mm, l: [a, b] }; } return best.l; }
  function subtitle(ctx, t) {
    let k = CUES.findIndex(c => t >= c.t0 - .05 && t < c.t1 + .5); if (k < 0) return; const c = CUES[k];
    const lines = wrap(ctx, c.text), lh = 64, w = 960, h = 36 + lines.length * lh, cy = 1338, y0 = cy - h / 2, x0 = (W - w) / 2;
    const age = t - c.t0 + .05, drop = clamp(age / .16);
    ctx.save(); ctx.translate(540, cy); const sc = 1 + .05 * (1 - ease(drop)); ctx.scale(sc, sc); ctx.translate(-540, -cy);
    ctx.shadowColor = 'rgba(40,28,14,' + (.35 + .2 * (1 - drop)) + ')'; ctx.shadowBlur = 16 + 18 * (1 - drop); ctx.shadowOffsetY = 5 + 8 * (1 - drop);
    ctx.fillStyle = '#f4eddb'; slipPath(ctx, x0, y0, x0 + w, y0 + h, k + 5); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(120,90,50,.35)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    const wp = clamp((age + (c.t0 < .2 ? .25 : 0)) / (.18 + c.text.length * .006));
    lines.forEach((l, j) => { const tw = measure(ctx, l, { size: 56, font: FONTS.script }).tw; writeScript(ctx, l, 540, y0 + 18 + 48 + j * lh, { size: 56, color: '#2b1e14', p: clamp(wp * lines.length - j), align: 'center' }); });
  }
  function texts(t) {
    const i = sceneAt(t), lt = t - T0[i], out = [{ id: 'head', text: 'DA CRIAÇÃO À CRUZ · PARTE ' + PARTE, x0: 200, y0: 98, x1: 880, y1: 132, pass: true }];
    if (lt - TITLE_IN[i] > 0) { const g = titleGeom(document.createElement('canvas').getContext('2d'), i); out.push({ id: 'title' + i, text: g.L.join(' '), x0: 540 - g.w / 2, y0: g.top, x1: 540 + g.w / 2, y1: g.top + g.h }); }
    return out;
  }
  return { DUR, render: frame, texts, CUES };
}
