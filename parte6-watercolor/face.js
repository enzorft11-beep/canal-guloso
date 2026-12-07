// face.js: Abrão close-up, painted in strokes. Local origin = centre of the face, y down; ~300 px wide at sc=1.
function bigFace(sc = 1, o = {}) {
  const Bd = [], D = [], s = v => v * sc, ox = 190 * sc, oy = 270 * sc, [cv, c] = mkcv(380 * sc, 720 * sc);
  const P = (pts, col, a, passes = 3, jit = 3) => washPoly(c, pts.map(([x, y]) => [ox + s(x), oy + s(y)]), col, a, passes, jit * sc);
  // hair behind the face, then skin, then beard (polygon washes: edges pool where passes disagree)
  P([[-124, -214], [-60, -246], [0, -252], [60, -246], [124, -214], [152, -120], [146, 44], [120, 70], [104, -20], [100, -130], [60, -190], [0, -200], [-60, -190], [-100, -130], [-104, -20], [-120, 70], [-146, 44], [-152, -120]], '#d6dde8', .9, 3, 4);
  P([[-124, -214], [-60, -246], [0, -252], [60, -246], [124, -214], [140, -150], [100, -170], [0, -222], [-100, -170], [-140, -150]], '#aeb9c9', .35, 2, 3);
  P([[-96, -150], [-60, -196], [0, -206], [60, -196], [96, -150], [106, -40], [100, 30], [82, 96], [40, 138], [0, 150], [-40, 138], [-82, 96], [-100, 30], [-106, -40]], SKIN, .8, 3, 2);
  P([[40, -190], [96, -150], [106, -40], [100, 30], [82, 96], [40, 138], [60, 40], [66, -60]], SKIN2, .38, 2, 2);
  P([[-84, -130], [-20, -150], [20, -150], [84, -130], [60, -100], [-60, -100]], '#c58a5c', .25, 2, 2);
  for (const sg of [-1, 1]) P([[sg * 108, -30], [sg * 128, -22], [sg * 126, 14], [sg * 106, 20]], SKIN2, .85, 2, 2);
  P([[-104, 6], [-98, 80], [-74, 160], [-62, 260], [-34, 380], [0, 440], [34, 380], [62, 260], [74, 160], [98, 80], [104, 6], [70, 40], [34, 62], [0, 70], [-34, 62], [-70, 40]], '#dbe2ec', .93, 3, 4);
  P([[-60, 90], [-40, 250], [0, 380], [40, 250], [60, 90], [20, 100], [0, 130], [-20, 100]], '#aab6c8', .32, 2, 3);
  P([[-84, 44], [-30, 60], [0, 58], [30, 60], [84, 44], [60, 96], [0, 80], [-60, 96]], '#eef1f5', .9, 2, 2);   // moustache
  for (let i = 0; i < 18; i++) { const x0 = rnd(-90, 90), x1 = x0 * .35 + rnd(-14, 14); Bd.push(mk(qctrl(s(x0), s(70 + rnd(0, 40)), s((x0 + x1) / 2 + rnd(-12, 12)), s(220), s(x1), s(rnd(300, 430)), 10), s(rnd(1.6, 2.6)), WGREY, { prof: 'tip', nb: 0, a: rnd(.3, .55) })); }
  for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) Bd.push(mk(qctrl(s(sg * (110 + i * 9)), s(-190 + i * 14), s(sg * (150 + i * 6)), s(-60), s(sg * (128 + i * 4)), s(50), 8), s(1.8), WGREY, { prof: 'tip', nb: 0, a: .45 }));
  Bd.push(mk([[s(-22), s(86)], [s(22), s(86)]], s(7), '#8a4a3a', { prof: 'even', nb: 0, a: .7 }));
  D.push(mk(qcurve(s(-6), s(-50), s(14), s(52), 6, 8), s(24), '#b88358', { prof: 'leaf', nb: 0, a: .5 }), mk(qcurve(s(18), s(-30), s(26), s(52), -4, 8), s(2.4), INK, { prof: 'tip', nb: 0, a: .5 }), mk([[s(-12), s(58)], [s(24), s(60)]], s(7), SKIN2, { prof: 'even', nb: 0, a: .8 }));
  for (const sg of [-1, 1]) D.push(mk(qcurve(s(sg * 96), s(-64), s(sg * 30), s(-76), sg * 8, 8), s(15), '#dfe5ee', { prof: 'tip', nb: 0, a: .95 }), mk(qcurve(s(sg * 98), s(-58), s(sg * 32), s(-68), sg * 8, 8), s(2.2), WGREY, { prof: 'tip', nb: 0, a: .65 }));
  for (const y of [-142, -122, -102]) D.push(mk(qcurve(s(-66), s(y), s(66), s(y + 4), -5, 8), s(1.6), INK, { prof: 'even', nb: 0, a: .17 }));
  for (const sg of [-1, 1]) for (const k of [0, 1]) D.push(mk(qcurve(s(sg * 86), s(-22 + k * 10), s(sg * 112), s(-30 + k * 22), 0, 4), s(1.6), INK, { prof: 'tip', nb: 0, a: .3 }));
  return { cv, ox, oy, Bd, D, sc };
}
// eyes are dynamic: open 0..1, look = [dx,dy] in px (unscaled)
function drawEyes(c, sc, open, look = [0, 0]) {
  for (const sg of [-1, 1]) {
    const x = sg * 52 * sc, y = -26 * sc;
    c.save(); c.translate(x, y); c.lineCap = 'round';
    if (open > .12) {
      const h = 15 * sc * open;
      c.beginPath(); c.moveTo(-24 * sc, 0); c.quadraticCurveTo(0, -h * 1.6, 24 * sc, 0); c.quadraticCurveTo(0, h * 1.1, -24 * sc, 0); c.closePath(); c.fillStyle = rgba('#f4ead6', .9); c.fill();
      c.save(); c.clip(); c.beginPath(); c.arc(look[0] * sc, look[1] * sc, 10.5 * sc, 0, 7); c.fillStyle = rgba('#3a2418', .95); c.fill(); c.beginPath(); c.arc(look[0] * sc - 3 * sc, look[1] * sc - 3 * sc, 2.4 * sc, 0, 7); c.fillStyle = rgba('#fff', .8); c.fill(); c.restore();
      c.beginPath(); c.moveTo(-26 * sc, 1); c.quadraticCurveTo(0, -h * 1.9, 26 * sc, 1); c.strokeStyle = rgba(INK, .85); c.lineWidth = 3.2 * sc; c.stroke();
    } else { c.beginPath(); c.moveTo(-24 * sc, -2); c.quadraticCurveTo(0, 9 * sc, 24 * sc, -2); c.strokeStyle = rgba(INK, .85); c.lineWidth = 3.4 * sc; c.stroke(); }
    c.restore();
  }
}
