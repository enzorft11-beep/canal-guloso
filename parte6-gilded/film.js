'use strict';
// Abrão (Parte 6): 15 shots on the fixed story clock. One painting; the camera walks through it and the light (the star, the sun) lights only gold.
TITLE_IN[0] = .25;
let MCg, MC, lastTexts = [], GW, GWg, GWD, GWI;
const qs = new URLSearchParams(location.search);
function resetCtx(g) { if (g.reset) g.reset(); g.__gp = g.__sp = g.__gf = g.__gff = null; }

// ---------------------------------------------------------------- light on gold (adapted from the library's glint pass)
function lightAt(lights, x, y) { let v = 0; for (const L of lights) { if (L.type === 'r') { const d = Math.hypot(x - L.x, y - L.y) / L.r; if (d < 1) v += L.a * Math.pow(1 - d, 1.4); }
  else if (L.type === 'b') { const d = ((x - L.x) * L.nx + (y - L.y) * L.ny) / L.w; v += L.a * Math.exp(-d * d); } else { const d = (Math.hypot(x - L.x, y - L.y) - L.rad) / L.w; v += L.a * Math.exp(-d * d); } } return v; }
function glintPass(M, lights) {
  if (!lights.length) { if (GWD) GWD.fill(0); return; }
  const md = MCg.getImageData(0, 0, W, H).data, img = ctx.getImageData(0, 0, W, H), fd = img.data;
  if (!GW) { GW = cnv(W / 4, H / 4); GWg = GW.getContext('2d'); GWD = new Float32Array(W / 4 * H / 4); GWI = GWg.createImageData(W / 4, H / 4); }
  GWD.fill(0); const QW = W / 4, inv = M.inverse(), ia = inv.a, ib = inv.b, ic = inv.c, id = inv.d, ie = inv.e, iff = inv.f;
  const Ls = lights.map(L => ({ ...L, r2: L.r ? L.r * L.r : 0 }));
  let ci = 1e9, cj = 1e9, nx = 1, ny = 0, th = 0, tone = 0, ox = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, A = md[p + 3]; if (A < 6) continue;
    const wx = ia * x + ic * y + ie, wy = ib * x + id * y + iff, j = Math.floor(wy / LS), ro = rowOff(j), i = Math.floor((wx + ro) / LS);
    if (i !== ci || j !== cj) { ci = i; cj = j; ox = ro; th = leafTilt(i, j); nx = Math.cos(th); ny = Math.sin(th); tone = leafTone(i, j); }
    const lu = (wx + ox) / LS - i - .5, lv = wy / LS - j - .5, cup = 1 + .55 * (lu * nx + lv * ny);
    let R = 0;
    for (let k = 0; k < Ls.length; k++) { const L = Ls[k];
      if (L.type === 'r') { const dx = wx - L.x, dy = wy - L.y, d2 = dx * dx + dy * dy; if (d2 >= L.r2) continue; const d = Math.sqrt(d2), v = L.a * Math.pow(1 - d / L.r, 1.4); let f = .5 + .5 * (dx * nx + dy * ny) / (d + 1e-3); f *= f; R += v * (.5 + .75 * f); }
      else if (L.type === 'b') { const dd = ((wx - L.x) * L.nx + (wy - L.y) * L.ny) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd); let f = .5 + .5 * Math.cos(dd * 1.9 + th); f *= f; R += v * (.45 + .8 * f); }
      else { const dx = wx - L.x, dy = wy - L.y, dd = (Math.sqrt(dx * dx + dy * dy) - L.rad) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd); let f = .5 + .5 * Math.cos(dd * 2.2 + th); f *= f; R += v * (.5 + .8 * f); } }
    if (R < .004) continue;
    const k = A / 255 * Math.min(R * cup, 2.2) * (.9 + .2 * tone);
    if (k > .6) GWD[(y >> 2) * QW + (x >> 2)] += (k - .6);
    const f = .82 * (1 - Math.exp(-1.15 * k)), r0 = fd[p], g0 = fd[p + 1], b0 = fd[p + 2];
    fd[p] = Math.min(255, r0 * (1 + .5 * k) + (250 - r0) * f); fd[p + 1] = Math.min(232, g0 * (1 + .45 * k) + (204 - g0) * f); fd[p + 2] = Math.min(150, b0 * (1 + .2 * k) + (96 - b0) * f);
  }
  ctx.putImageData(img, 0, 0);
}
function glowPass(gain) {
  if (!GWD) return; const n = GWD.length, d = GWI.data;
  for (let i = 0; i < n; i++) { const v = Math.min(1, GWD[i] / 16 * gain); d[i * 4] = 255; d[i * 4 + 1] = 196; d[i * 4 + 2] = 110; d[i * 4 + 3] = 255 * v * v; }
  GWg.putImageData(GWI, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(10px)'; ctx.globalAlpha = .35; ctx.drawImage(GW, 0, 0, W, H); ctx.restore();
}
let GPTS = [];
function flashes(M, lights) {
  ctx.setTransform(M); ctx.globalCompositeOperation = 'lighter';
  for (const p of GPTS) { const v = lightAt(lights, p.x, p.y) * p.k; if (v < .55) continue; const a = clamp((v - .55) * 1.4), r = Math.min(p.r * (.4 + .45 * a), 140 / M.a);
    ctx.fillStyle = `rgba(255,250,232,${.8 * a})`;
    for (const an of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const rr = an % (Math.PI / 2) ? r * .45 : r; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(an + .2); ctx.beginPath(); ctx.moveTo(-rr, 0); ctx.quadraticCurveTo(0, -rr * .06, rr, 0); ctx.quadraticCurveTo(0, rr * .06, -rr, 0); ctx.fill(); ctx.restore(); } }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- the whole painting, drawn back to front
const SUNS = { S: [1100, 2960, 120], B: [1230, 1890, 120], N: [1500, 250, 140] }, STAR0 = [1000, 4250, 70];
function drawWorld(g, v, st) {
  const dim = st.dim ?? .8; DIM = dim;
  drawGround(g, v);
  for (const k of ['N', 'B', 'S', 'H']) { drawStars(g, v, k, k === 'N' ? 1 : dim); drawClouds(g, v, k, k === 'H' ? .4 : 0);
    for (const s of WSTARS[k]) if (s.x > v[0] && s.x < v[2] && s.y > v[1] && s.y < v[3]) GPTS.push({ x: s.x, y: s.y, r: s.r * 1.5, k: 1 }); }
  for (const k of ['N', 'B', 'S']) { const [x, y, r] = SUNS[k]; if (!vis(v, x - r * 3, y - r * 3, x + r * 3, y + r * 3)) continue;
    drawSun(g, x, y, r, { dim: k === 'N' ? 1 : dim, rot: st.sunRot || 0 }); if (k !== 'N') GPTS.push({ x, y, r: r * 1.6, k: 1 }, { x: x + r * 1.5, y, r: r, k: .8 }, { x: x - r * 1.5, y, r: r, k: .8 }, { x, y: y - r * 1.5, r, k: .8 }); }
  if (st.big) { const b = st.big, sp = b.sc; g.save(); g.translate(b.x, b.y); g.scale(sp, sp); g.translate(-b.x, -b.y); drawStar0(g, b.x, b.y, 130, .5, .2); g.restore(); GPTS.push({ x: b.x, y: b.y, r: 80 * sp, k: 1.0 }); }
  for (const k of ['N', 'B', 'S', 'H']) { drawTerraceBody(g, v, k, k === 'H' ? .4 : 0); drawCliff(g, v, k); }
  drawRoad(g, v, 0);
  drawNegueb(g, v, st);
  st.sunsetRim = true; drawBetelHills(g, v, st);
  if (st.altar !== false) { drawAltar(g, 640, 1800, 1.1, st.altarA ?? 1); }
  drawOak(g, v, st); st.oakDim = dim;
  for (const [x, y, s, c] of [[1780, 3600, 1.15, '#efe2c4'], [1960, 3640, 1.0, '#d9b8a6'], [2150, 3580, 1.2, '#efe2c4']]) if (vis(v, x - 120, y - 200, x + 120, y + 10)) tent(g, x, y, s, c);
  drawTrees(g, v); drawHara(g, v, st); drawHaraInterior(g, st);
  if (st.shaft) { const s = st.shaft; drawShaft(g, STAR0[0], STAR0[1] + 40, lerp(STAR0[0], s.x, s.p), lerp(STAR0[1] + 40, s.y, s.p), 6, 38 * s.p + 6, dim); }
  if (vis(v, STAR0[0] - 300, STAR0[1] - 300, STAR0[0] + 300, STAR0[1] + 300)) { drawStar0(g, STAR0[0], STAR0[1], STAR0[2], dim); GPTS.push({ x: STAR0[0], y: STAR0[1], r: 130, k: 1.2 }); }
  const A = (st.actors || []).slice().sort((a, b) => a.y - b.y); for (const a of A) a.draw(g);
  if (st.roundel) st.roundel(g);
  drawBorder(g, st.border || 0);
}

// ---------------------------------------------------------------- people on the road
function walker(key, s, o = {}) { const q = roadAt(s), dir = Math.cos(q.a) >= 0 ? 1 : -1; return { x: q.x, y: q.y + 2, dir: o.dir || dir, walk: o.walk ?? 1, ph: o.ph, k: q.y > 4400 ? .4 : 0, s: o.s || 1, arms: o.arms, lean: o.lean }; }
const act = (key, o) => ({ y: o.y, draw: g => person(g, key, o) });
function caravan(lt, s0, speed, gaps, extra = {}) {   // Abrão, Sarai, Ló, two servants, sheep
  const out = [], sb = s0 + speed * lt, ph = lt * 5.2;
  [['abrao', 0, 2], ['sarai', 1, 0], ['lo', 2, 0], ['servo', 3, 0], ['servo2', 4, 0]].forEach(([key, i, arms]) => { const o = walker(key, sb - gaps * i, { ph: ph + i * .9, arms }); o.s = extra.s || 1; out.push(act(key, o)); });
  [[-gaps * 2.5, 14], [-gaps * 3.3, 24], [-gaps * 3.9, 18]].forEach(([d, dy], i) => { const q = roadAt(sb + d); out.push({ y: q.y + dy, draw: g => sheep(g, q.x, q.y + dy, 1.0, ph + i, q.y > 4400 ? .4 : 0) }); });
  return out;
}
function tentFigs(lt) { return [act('cana1', { x: 1830, y: 3650, s: 1, dir: -1, breath: lt * 2 }), act('cana2', { x: 1990, y: 3690, s: .95, dir: -1, breath: lt * 2 + 1 }), act('cana1', { x: 2110, y: 3660, s: 1, dir: -1, breath: lt * 2 + 2 })]; }
// foreground rock that wipes across the frame (screen space)
function fgRock(g, off, seed = 5, hw = 900) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const R = mulberry(seed), L = [], Rr = [], n = 8;
  for (let i = 0; i <= n; i++) { const y = lerp(H + 100, -100, i / n), xl = -hw + (R() - .5) * 90 + i * 20, xr = hw + (R() - .5) * 90 - i * 20;
    if (i > 0 && i < n) { const r1 = 40 + R() * 70, r2 = 40 + R() * 70; L.push([xl - r1, y + 50], [xl - r1, y], [xl + r1 * .3, y]); Rr.push([xr + r2, y + 50], [xr + r2, y], [xr - r2 * .3, y]); } else { L.push([xl, y]); Rr.push([xr, y]); } }
  g.translate(off, 0); const p = polyPath(L.concat(Rr.reverse()), true);
  pg(g, p, LILAC, { rimC: LILAC_D, rimW: 22, lw: 4.4 }); wl(g, [[-hw + 130, 1500], [-hw + 160, 800], [-hw + 120, 100]], 4, .7);
  wdots(g, () => { for (let i = 0; i < 18; i++) triad(g, -hw + 200 + R() * 1500, 100 + R() * 1700, 3.4, .85, i); }); g.restore();
}
function fgClouds(g, off) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (const [x, y, w, c] of [[300, 640, 700, 0], [900, 1000, 820, 1], [100, 1400, 760, 1], [1000, 300, 640, 0]]) { const p = cloudPath(x + off, y, w); pg(g, p, c ? LILAC_L : '#e6e9f6', { rimC: c ? LILAC : '#b8c2e6', rimW: 18, lw: 4 }); } g.restore();
}

// ---------------------------------------------------------------- shots
const kf = (lt, keys) => track(keys)(lt);
const zz = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
const SHOTS = [
  // 0 the call: out of the leaf of the star, down the shaft of light to Abrão on his roof
  (lt, t) => { const u = eio(lt / 4.3), z = zz(16, 1.0, u), c = { x: lerp(1000, 880, u), y: lerp(4250, 4800, u), z, r: 0 };
    const sh = ss(seg(lt, 2.0, 3.4)); const L = [{ type: 'r', x: 1000, y: 4250, r: 700, a: .6 * (1 - ss(seg(lt, .2, 2.4))) + .45 }];
    if (sh > 0) L.push({ type: 'r', x: 720, y: 4700, r: 380, a: 1.0 * sh });
    return { c, lights: L, st: { dim: .88, shaft: { x: 735, y: 4720, p: sh }, actors: [act('abrao', { x: 720, y: 4900, s: 1, dir: 1, k: .4, arms: 1, raise: .25 * ss(seg(lt, 2.8, 3.8)), breath: lt * 3, face: 0, brow: 2, gdim: .9, staff: true })] } }; },
  // 1 Harã: the house; Abrão and Sarai in the arched doorway, childless
  (lt, t) => { const u = ss(lt / 5.45), c = { x: 725, y: 5030, z: lerp(1.75, 1.95, u), r: 0 };
    const L = [{ type: 'b', x: 560 + 320 * u, y: 5000, nx: 1, ny: 0, w: 110, a: .55 }, { type: 'r', x: 1000, y: 4250, r: 900, a: .5 }];
    return { c, lights: L, st: { dim: .88, actors: [act('abrao', { x: 670, y: 5106, s: .88, dir: 1, k: .35, arms: 0, staff: true, face: 0, breath: lt * 2.6 }), act('sarai', { x: 770, y: 5110, s: .88, dir: -1, k: .35, arms: 3, face: 0, breath: lt * 2.6 + 1, smile: -2 })] } }; },
  // 2 crane up the road: a land that is not seen
  (lt, t) => { const u = eio(lt / 8.07), c = { x: lerp(1330, 1580, u), y: lerp(5000, 3880, u), z: lerp(.95, .56, u), r: 0 }, p = seg(lt, 6.7, 8.07);
    const wk = ss(seg(lt, .9, 2.6)), o = walker('abrao', sNearRoad(1250, 5130) + 140 * wk, { walk: wk > 0 && wk < 1 ? 1 : 0, ph: lt * 5 }); o.arms = 2; o.s = 1;
    return { c, lights: [{ type: 'b', x: 1500, y: lerp(5400, 3300, u), nx: 0, ny: 1, w: 240, a: .85 }], st: { dim: .8, actors: [act('abrao', o)] }, post: g => { if (p > 0) fgRock(g, lerp(-700, 540, eo(p)), 5, 620); } }; },
  // 3 the promise: stars light, one by one, in the ultramarine
  (lt, t) => { const u = eio(lt / 8.07), c = { x: lerp(1750, 1500, u), y: lerp(4500, 4150, ss(seg(lt, .8, 5))), z: lerp(1.05, .88, u), r: 0 };
    const bigp = popS(lt - 3.2, 1.6), rad = ei((lt - 3.3) / 4) * 1500, rad2 = (lt - 5.3) * 520;
    const L = [{ type: 'o', x: 1500, y: 4120, rad, w: 150, a: lt > 3.3 ? 1.3 : 0 }, { type: 'o', x: 1500, y: 4120, rad: rad2, w: 120, a: lt > 5.3 ? .9 : 0 }, { type: 'r', x: 1500, y: 4130, r: 520, a: lt > 3.2 ? .9 * Math.min(1, (lt - 3.2)) : 0 }];
    const arm = ss(seg(lt, 2.6, 3.6)) - .35 * ss(seg(lt, 2.2, 2.6)) * (1 - ss(seg(lt, 2.6, 3.0)));
    return { c, lights: L, st: { dim: .88, big: lt > 3.2 ? { x: 1500, y: 4120, sc: Math.min(1.1, bigp) } : null, actors: [act('abrao', { x: 1750, y: 4640, s: 1.05, dir: -1, arms: 1, raise: Math.max(0, arm) * .9, face: -.6, breath: lt * 2.4, k: 0, staff: false })] }, post: g => { const p = seg(lt, 0, 1.0); if (p < 1) fgRock(g, lerp(540, 2000, ss(p)), 5, 620); } }; },
  // 4 75 years: a quatrefoil roundel, painted in layers
  (lt, t) => { const u = ss(lt / 4.14), c = { x: 520, y: 4335, z: lerp(1.55, 1.85, u), r: 0 }, cx = 520, cy = 4200;
    const stg = { fill: ss(seg(lt, .1, .7)), rim: ss(seg(lt, .6, 1.2)), ink: ss(seg(lt, 1.0, 1.6)), hi: ss(seg(lt, 1.4, 2.0)) };
    const nod = Math.sin(clamp((lt - 2.3) / 1.0) * Math.PI) * .05;
    return { c, lights: [{ type: 'b', x: 520 + (lt * 140 - 200), y: 4200, nx: 1, ny: 0, w: 70, a: .95 }, { type: 'r', x: 520, y: 4200, r: 320, a: .35 }], st: { dim: .75, roundel: g => {
      const q = quatrefoil(cx, cy, 110, 92, 150), q1 = quatrefoil(cx, cy, 110, 92, 168), q2 = quatrefoil(cx, cy, 110, 92, 186);
      leaf(g, q2, [cx - 220, cy - 210, 440, 420], { dim: .5, lw: 3.2, rimW: 5, scale: .35 });
      pg(g, q1, VERM, { rimC: VERM_D, rimW: 10, lw: 2.8 }); g.save(); g.clip(q1); g.fillStyle = VERM; wdots(g, () => {}); g.restore();
      leaf(g, q, [cx - 220, cy - 210, 440, 420], { dim: .62, lw: 2.6, rimW: 4, scale: .3 });
      g.save(); g.clip(q); g.fillStyle = 'rgba(100,54,6,.5)'; for (let x = cx - 220; x < cx + 220; x += 24) for (let y = cy - 200; y < cy + 200; y += 24) { g.beginPath(); g.arc(x + (y / 24 % 2 ? 12 : 0), y, 1.7, 0, TAU); g.fill(); }
      Object.assign(STG, stg); person(g, 'abrao', { x: cx, y: cy + 176 * 2.6 - 10, s: 2.6, dir: 1, arms: 0, staff: false, lean: nod, face: .5 * ss(seg(lt, 2.3, 3.2)), breath: lt * 2, k: 0, gdim: .6 }); STG = { fill: 1, rim: 1, ink: 1, hi: 1 }; g.restore();
      g.save(); g.fillStyle = 'rgba(255,252,240,.9)'; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; } g.restore(); } } }; },
  // 5 the departure: a caravan crosses a locked frame
  (lt, t) => { const u = eio(lt / 7.19), c = { x: lerp(1460, 1830, u), y: lerp(5120, 4960, u), z: 1.3, r: 0 };
    return { c, lights: [{ type: 'b', x: 1500, y: lerp(5300, 4600, lt / 7.19), nx: 0, ny: 1, w: 220, a: .8 }], st: { dim: .75, actors: caravan(lt, sNearRoad(1330, 5140) + 20, 108, 112) } }; },
  // 6 the causeway over the blue: a rock wipes across, time passes
  (lt, t) => { const u = ss(lt / 3.71), c = { x: 1560, y: lerp(4300, 4020, u), z: lerp(.62, .74, u), r: lerp(.04, -.02, u) };
    const p = seg(lt, .5, 3.0);
    return { c, lights: [{ type: 'b', x: 1500, y: lerp(4500, 3700, u), nx: 0, ny: 1, w: 260, a: .75 }], st: { dim: .75, actors: caravan(lt, sNearRoad(1560, 4380), 112, 70, { s: 1 }) }, post: g => fgRock(g, lerp(-700, 1800, p), 12, 300) }; },
  // 7 Siquém: they were already there; then the oak, tilt up, push in
  (lt, t) => { const a = ss(seg(lt, 2.3, 4.8)), b = ei(seg(lt, 4.8, 7.19)), c = { x: lerp(lerp(1500, 1180, ss(seg(lt, .2, 3.2))), 1040, b), y: lerp(lerp(3590, 3560, a), 3420, Math.max(a * .2, b)), z: zz(.85, 1.3, a * .6) * zz(1, 1.75, b), r: 0 };
    const wx = lerp(1700, 1170, ss(seg(lt, .2, 3.4))), moving = lt > .2 && lt < 3.4;
    return { c, lights: [{ type: 'r', x: 1040, y: 3480, r: 460, a: .45 * ss(seg(lt, 3, 5)) }], st: { dim: .65, actors: tentFigs(lt).concat([act('abrao', { x: wx, y: 3700, s: 1, dir: -1, walk: moving ? 1 : 0, ph: lt * 5, arms: 2, face: moving ? 0 : 1, breath: lt * 2 })]) } }; },
  // 8 God appears as light only: out of the sun's circle, the band of light rakes across the land
  (lt, t) => { const u = eio(lt / 4.58), c = { x: 1100, y: lerp(2960, 3230, u), z: zz(3.6, .95, u), r: 0 }, rad = lt * 620;
    const L = [{ type: 'r', x: 1100, y: 2960, r: 1000, a: 1.2 * ss(seg(lt, 0, .5)) }, { type: 'o', x: 1100, y: 2960, rad: rad, w: 120, a: .9 }, { type: 'b', x: 1100, y: lerp(2700, 3800, lt / 4.58), nx: 0, ny: 1, w: 260, a: .8 }];
    return { c, lights: L, st: { dim: .72, sunRot: lt * .05, actors: [act('abrao', { x: 1100, y: 3320, s: 1, dir: 1, arms: 1, raise: .75 * ss(seg(lt, 1.6, 2.6)), face: 0, breath: lt * 2 })].concat(tentFigs(lt).slice(0, 0)) } }; },
  // 9 the altar: hands set stones, close up
  (lt, t) => { const c = { x: 1180, y: 3665, z: lerp(3.3, 3.55, lt / 4.14), r: 0 }, k = ss(seg(lt, 1.7, 2.3)), hp = seg(lt, .6, 1.9), back = ss(seg(lt, 2.3, 3.3));
    const hx0 = lerp(lerp(1400, 1215, ss(hp)), 1450, back), hy0 = lerp(lerp(3540, 3650, ss(hp)), 3500, back);
    return { c, lights: [{ type: 'r', x: 1180, y: 3590, r: 160, a: .85 * ss(seg(lt, 2.7, 3.6)) }], st: { dim: .8, altar: false, actors: [{ y: 3730, draw: g => { drawAltar(g, 1180, 3730, 1.0, k > .5 ? 1 : .6);
      const cap = P2(q => q.ellipse(1190, 3600 + 8, 14, 7, 0, 0, TAU)); leaf(g, cap, [1170, 3595, 40, 20], { dim: .6, lw: 1.6, rimW: 2, scale: .12 }); GPTS.push({ x: 1190, y: 3608, r: 50, k: 1 });
      // the forearm, a cuff of vermilion, the hand with a stone
      const arm = tubePath([[hx0 + 140, hy0 - 140], [hx0 + 70, hy0 - 70], [hx0 + 14, hy0 - 12]], [58, 46, 34]); pg(g, arm, VERM, { rimC: VERM_D, rimW: 10, lw: 3 }); wl(g, [[hx0 + 120, hy0 - 140], [hx0 + 60, hy0 - 78]], 3, .6);
      const hand = P2(q => { q.ellipse(hx0 - 4, hy0, 30, 21, -.5, 0, TAU); }); pg(g, hand, '#a9693a', { rimC: '#6c3c1c', rimW: 8, lw: 2.6 });
      for (const [dx, dy] of [[-18, -14], [-8, -22], [4, -22]]) { const f = P2(q => q.ellipse(hx0 + dx - 2, hy0 + dy, 7, 12, -.5, 0, TAU)); pg(g, f, '#a9693a', { rimC: '#6c3c1c', rimW: 4, lw: 2 }); }
      if (k < .5 && hp < 1.05) { const stn = P2(q => { q.ellipse(hx0 - 18, hy0 + 14, 30, 20, .2, 0, TAU); }); pg(g, stn, ASH, { rimC: ASH_D, rimW: 7, lw: 2.6 }); wl(g, [[hx0 - 38, hy0 + 8], [hx0 - 14, hy0 + 2]], 2, .75); } } }] } }; },
  // 10 Betel: the altar at sunset, Abrão calls on the Lord, a ring of gold spreads from the stones
  (lt, t) => { const u = ss(lt / 5.89), c = { x: lerp(1000, 900, u), y: lerp(1930, 1890, u), z: lerp(1.02, 1.25, u), r: lerp(-.04, 0, u) }, rad = (lt - 3.4) * 360;
    const L = [{ type: 'r', x: 1230, y: 1890, r: 1100, a: .95 }, { type: 'o', x: 640, y: 1760, rad: Math.max(0, rad), w: 70, a: lt > 3.4 ? .9 * (1 - ss(seg(lt, 4.8, 5.9))) : 0 }];
    return { c, lights: L, st: { dim: .62, sunRot: lt * .04, actors: [act('abrao', { x: 520, y: 1812, s: 1.05, dir: 1, arms: 1, raise: ss(seg(lt, 1.2, 2.6)), face: 0, breath: lt * 2, brow: 1, k: 0 })] } }; },
  // 11 south: up the causeway under drifting cloud
  (lt, t) => { const u = ss(lt / 3.71), c = { x: lerp(1700, 1740, u), y: lerp(1740, 1380, u), z: lerp(.7, .8, u), r: 0 }, p = seg(lt, 0, 1.5);
    return { c, lights: [{ type: 'r', x: 1230, y: 1890, r: 900, a: .5 * (1 - u) }], st: { dim: .8, actors: caravan(lt, sNearRoad(1740, 1870), 120, 66) }, post: g => { if (p < 1) fgClouds(g, lerp(0, 1500, ei(p))); } }; },
  // 12 hunger: the same gold, dark; nothing is lit
  (lt, t) => { const c = { x: 1300, y: lerp(850, 830, lt / 3.27), z: 1.25, r: 0 };
    return { c, lights: [], st: { dim: 1, actors: [act('abrao', { x: 1240, y: 985, s: 1, dir: -1, walk: 1, ph: lt * 3.2, arms: 2, lean: .1, face: 0, smile: -3, brow: -1 }), act('sarai', { x: 1150, y: 1000, s: 1, dir: -1, walk: 1, ph: lt * 3.2 + 1, arms: 0, lean: .08 }), act('lo', { x: 1060, y: 1010, s: 1, dir: -1, walk: 1, ph: lt * 3.2 + 2, lean: .08 })] } }; },
  // 13 pull back to the whole painting, its border growing from the corners
  (lt, t) => { const u = eio(lt / 5.2), c = { x: lerp(1350, 1200, u), y: lerp(900, 2800, u), z: zz(1.0, .28, u), r: 0 };
    return { c, lights: [{ type: 'b', x: 1200, y: lerp(5800, -200, ss(seg(lt, 1.8, 5.2))), nx: 0, ny: 1, w: 380, a: .9 * ss(seg(lt, 1.8, 2.4)) * (1 - ss(seg(lt, 4.8, 5.4))) }], st: { dim: .85, border: ss(seg(lt, 1.6, 4.6)), actors: [act('abrao', { x: 1250, y: 975, s: 1.2, dir: -1, arms: 0, lean: .1 }), act('sarai', { x: 1160, y: 990, s: 1.2, dir: -1, lean: .08 })] } }; },
  // 14 loop: night in Harã again; push into the star until the leaf fills the frame
  (lt, t) => { const p = ei(seg(lt, 1.0, 3.71)), z = zz(1.0, 16, p), c = { x: lerp(880, 1000, p), y: lerp(4800, 4250, p), z, r: 0 };
    return { c, lights: [{ type: 'r', x: 1000, y: 4250, r: 700, a: .55 + 1.0 * ss(seg(lt, 3.2, 3.71)) }, { type: 'r', x: 720, y: 4700, r: 380, a: 1.0 * (1 - p) }], st: { dim: .88, shaft: { x: 735, y: 4720, p: 1 - ss(seg(lt, 2.2, 3.3)) }, actors: [act('abrao', { x: 720, y: 4900, s: 1, dir: 1, k: .4, arms: 1, raise: .25, breath: lt * 2.4, face: 0, brow: 2, gdim: .9 })] } }; },
];

// ---------------------------------------------------------------- type: titles in a hanging banner, the speech scroll for subtitles
const CUES = cues();
const DWHITE = '#efe2c4';
function goldText(g, s, x, y, size, a = 1, font = 'Uncial') {
  g.save(); g.globalAlpha = a; g.font = `${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = size * .13; g.strokeText(s, x, y);
  const gp = g.createPattern(GOLDC, 'repeat'); gp.setTransform(new DOMMatrix().scale(.7)); g.fillStyle = gp; g.fillText(s, x, y);
  g.fillStyle = 'rgba(40,20,2,.28)'; g.fillText(s, x, y); g.fillStyle = 'rgba(255,240,170,.22)'; g.fillText(s, x - 1, y - 2);
  g.restore();
}
function plate(g, s, cy, size, w) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${size}px Uncial`; const tw = g.measureText(s).width, bw = Math.min(w || 1000, tw + 130), bh = size + 56, cx = W / 2;
  const pl = P2(q => { q.moveTo(cx - bw / 2, cy - bh / 2); q.quadraticCurveTo(cx, cy - bh / 2 - 8, cx + bw / 2, cy - bh / 2); q.lineTo(cx + bw / 2, cy + bh / 2); q.quadraticCurveTo(cx, cy + bh / 2 + 8, cx - bw / 2, cy + bh / 2); q.closePath(); });
  pg(g, pl, LAPIS, { rimC: LAPIS_D, rimW: 14, lw: 4 }); g.save(); g.clip(pl); g.strokeStyle = VERM; g.lineWidth = 8; g.strokeRect(cx - bw / 2 + 14, cy - bh / 2 + 14, bw - 28, bh - 28); g.restore();
  pearlLine(g, [[cx - bw / 2 + 30, cy - bh / 2 + 28], [cx + bw / 2 - 30, cy - bh / 2 + 28]], 28, 2.6, .9); pearlLine(g, [[cx - bw / 2 + 30, cy + bh / 2 - 28], [cx + bw / 2 - 30, cy + bh / 2 - 28]], 28, 2.6, .9);
  goldText(g, s, cx, cy + 4, size); g.restore();
}
function capa(g) { plate(g, 'ABRÃO', 310, 200, 940); plate(g, 'SEM SABER', 540, 84, 800); plate(g, 'PARA ONDE IR.', 685, 84, 900); plate(g, 'GÊNESIS 12', 820, 52, 600); }
function titleBanner(g, t, i) {
  const parts = TELAS[i].split('|'), lt = t - T0[i] - TITLE_IN[i], dur = DURS[i] - TITLE_IN[i] - .2; if (lt < 0 || lt > dur) return [];
  const per = dur / parts.length, k = Math.min(parts.length - 1, Math.floor(lt / per)), u = lt - k * per, s = parts[k].toUpperCase();
  let size = s.length > 16 ? 52 : s.length > 11 ? 62 : 74; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${size}px Uncial`; while (g.measureText(s).width > 820) { size -= 2; g.font = `${size}px Uncial`; }
  const tw = g.measureText(s).width, bw = Math.min(1000, tw + 150), cx = W / 2, cy = 300, bh = size + 70, wipe = eo(clamp(u / .5)), fade = u > per - .2 && k < parts.length - 1 ? clamp((per - u) / .2) : (lt > dur - .25 ? clamp((dur - lt) / .25) : 1);
  g.globalAlpha = fade;
  const hw = bw / 2 * clamp(u / .35 < 1 ? u / .35 : 1);
  if (hw > 4) { const pl = P2(q => { q.moveTo(cx - hw, cy - bh / 2); q.quadraticCurveTo(cx, cy - bh / 2 - 8, cx + hw, cy - bh / 2); q.lineTo(cx + hw, cy + bh / 2); q.quadraticCurveTo(cx, cy + bh / 2 + 8, cx - hw, cy + bh / 2); q.closePath(); });
    pg(g, pl, LAPIS, { rimC: LAPIS_D, rimW: 12, lw: 3.4 }); g.save(); g.clip(pl); g.strokeStyle = VERM; g.lineWidth = 7; g.strokeRect(cx - hw + 12, cy - bh / 2 + 12, hw * 2 - 24, bh - 24); g.restore(); pearlLine(g, [[cx - hw + 26, cy - bh / 2 + 24], [cx + hw - 26, cy - bh / 2 + 24]], 26, 2.4, .9); pearlLine(g, [[cx - hw + 26, cy + bh / 2 - 24], [cx + hw - 26, cy + bh / 2 - 24]], 26, 2.4, .9); }
  g.save(); g.beginPath(); g.rect(cx - tw / 2 - 30, cy - bh, (tw + 60) * wipe, bh * 2); g.clip(); goldText(g, s, cx, cy + 3, size); g.restore(); g.restore();
  return [{ id: 'title' + i + '_' + k, text: parts[k], x0: cx - bw / 2, y0: cy - bh / 2, x1: cx + bw / 2, y1: cy + bh / 2 }];
}
function header(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = '27px Uncial'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = 'DA CRIAÇÃO À CRUZ · PARTE 6';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(14,10,50,.9)'; g.lineWidth = 8; g.strokeText(s, W / 2, 150); g.fillStyle = DWHITE; g.fillText(s, W / 2, 150); g.restore();
}
const BW = 980, BH = 156, BY = 1330;
function wrapT(g, text, maxW) { const words = text.split(' '), out = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; }
function subtitles(g, t) {
  const i = CUES.findIndex(c => t >= c.t0 - .25 && t < c.t1 + .3); if (i < 0) return; const c = CUES[i], prev = CUES[i - 1], next = CUES[i + 1]; if (i === 0 && t < c.t0) return;
  const joinIn = prev && c.t0 - prev.t1 < .9, joinOut = next && next.t0 - c.t1 < .9;
  const open = (joinIn ? 1 : eo(seg(t, c.t0 - .25, c.t0 + .1))) * (joinOut ? 1 : 1 - ss(seg(t, c.t1 + .02, c.t1 + .3)));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const cx = W / 2, cy = BY, hw = BW / 2 * (.5 + .5 * open);
  for (const sd of [-1, 1]) { const ex = cx + sd * hw; const tail = P2(q => { q.moveTo(ex - sd * 6, cy - BH / 2 + 22); q.lineTo(ex + sd * 46, cy - BH / 2 + 32); q.lineTo(ex + sd * 24, cy + 2); q.lineTo(ex + sd * 52, cy + BH / 2 + 18); q.lineTo(ex - sd * 6, cy + BH / 2 - 6); q.closePath(); }); g.fillStyle = '#d8c69c'; g.fill(tail); rimShade(g, tail, '#a8926a', 8); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(tail); }
  const band = P2(q => { q.moveTo(cx - hw, cy - BH / 2); q.bezierCurveTo(cx - hw * .4, cy - BH / 2 - 9, cx + hw * .4, cy - BH / 2 + 8, cx + hw, cy - BH / 2); q.lineTo(cx + hw, cy + BH / 2); q.bezierCurveTo(cx + hw * .4, cy + BH / 2 + 8, cx - hw * .4, cy + BH / 2 - 9, cx - hw, cy + BH / 2); q.closePath(); });
  g.fillStyle = VELL; g.fill(band); g.save(); g.clip(band); g.globalAlpha = .5; g.fillStyle = g.createPattern(SPKC, 'repeat'); g.fillRect(cx - hw, cy - BH, hw * 2, BH * 2); g.restore(); rimShade(g, band, '#c9b386', 9); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(band);
  g.strokeStyle = 'rgba(255,252,238,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - hw + 12, cy - BH / 2 + 7); g.lineTo(cx + hw - 12, cy - BH / 2 + 6); g.stroke();
  g.font = 'italic 40px Fell'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const write = (txt, wipe, al) => { const L = wrapT(g, txt, BW - 120); g.save(); g.globalAlpha = al * clamp((open - .25) / .35); g.beginPath(); g.rect(cx - BW / 2, 0, BW * wipe, H); g.clip(); g.fillStyle = '#4a2c16'; L.forEach((s, k) => g.fillText(s, cx, cy + (k - (L.length - 1) / 2) * 50 + 2)); g.restore(); };
  if (joinIn && t < c.t0) write(prev.text, 1, 1 - ss(seg(t, c.t0 - .25, c.t0 - .02)));
  if (t >= c.t0) write(c.text, eo(seg(t, c.t0, c.t0 + .6)), 1);
  g.restore();
}

// ---------------------------------------------------------------- frame
let READYF = false;
function setup() {
  MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true }); initWorld(); buildTerr(); buildRoad();
}
function render(t) {
  if (qs.get('capa')) t = T0[0] + 4.6;
  t = clamp(t, 0, DUR - 1e-6); const i = qs.get('shot') != null ? +qs.get('shot') : sceneAt(t), lt = t - T0[i];
  resetCtx(ctx); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#10205f'; ctx.fillRect(0, 0, W, H);
  MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H); MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' }; GPTS = [];
  const S = SHOTS[i](lt, t); if (qs.get('capa')) S.c = { x: 820, y: 4330, z: 1, r: 0 }; const M = camMatrix(S.c); setZoom(S.c.z); ctx.setTransform(M); STG = { fill: 1, rim: 1, ink: 1, hi: 1 };
  drawWorld(ctx, viewRect(S.c), S.st);
  ctx.setTransform(1, 0, 0, 1, 0, 0); glintPass(M, S.lights); flashes(M, S.lights); glowPass(.8);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
  if (S.post) S.post(ctx);
  if (qs.get('capa')) { header(ctx); capa(ctx); return; }
  header(ctx); lastTexts = titleBanner(ctx, t, i); if (!qs.get('nosub')) subtitles(ctx, t);
  if (t < .5 && false) {}
}
window.DUR = DUR; window.TEXTS = () => lastTexts; window.render = render; window.CUES = CUES;
(async () => { await Promise.all([document.fonts.load('40px Uncial', 'ÃÉÇÀ'), document.fonts.load('italic 40px Fell', 'ãçé'), document.fonts.load('27px Uncial')]); setup(); render(parseFloat(qs.get('t') ?? '0.5')); window.READY = true; })();
