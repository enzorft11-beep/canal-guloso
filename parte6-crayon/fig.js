// Characters and animals (original designs for this film): child-logic crayon figures, ~2.6 heads tall.
import { line, fill, handCircle, ellipse, smooth } from './crayon.js';
import { part, tube } from './rig.js';
import { PAL } from './pal.js';
const K = PAL.crayon;
const SPEC = {
  abrao: { skin: '#b3744a', robe: K.red, sash: K.yellow, white: true, beard: true },
  sarai: { skin: '#c4895a', robe: K.sky, sash: K.yellow, veil: K.violet },
  lo:    { skin: '#c98e5e', robe: K.green, sash: K.ochre, hair: K.brown },
  servo: { skin: '#a86a40', robe: K.ochre, sash: K.brown, cloth: K.orange },
  servo2:{ skin: '#99603a', robe: K.orange, sash: K.brown, cloth: K.ochre },
  can:   { skin: '#b97c4f', robe: K.violet, sash: K.orange, cloth: K.red },
  can2:  { skin: '#c08455', robe: K.orange, sash: K.violet, cloth: K.ochre },
  kid:   { skin: '#c4895a', robe: K.yellow, sash: K.red, hair: K.brown },
};
const crescent = (cx, cy, ro, ri, a0, a1, n = 14, dy = 0) => {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * ro, cy + Math.sin(a) * ro]); }
  for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * ri, cy + dy + Math.sin(a) * ri]); }
  return out;
};
const PI = Math.PI;

// o: x,y (feet), s, kind, view (front|side|back), flip, expr, arms, armL/armR (3 pts), ph (walk 0/1), look [x,y], dl/df (drawing / colouring progress 0-1), seed, staff, lod, r
export function person(C, o) {
  const sp = SPEC[o.kind || 'abrao'], s = o.s ?? 1, x = o.x, y = o.y, fl = o.flip ? -1 : 1, r = o.r || 0, cr = Math.cos(r), sr = Math.sin(r);
  const T = pts => pts.map(([px, py]) => { const qx = px * cr - py * sr, qy = px * sr + py * cr; return [x + fl * qx * s, y + qy * s]; });
  const dl = o.dl ?? 1, df = o.df ?? 1, sd = o.seed ?? 1, lw = Math.pow(s, .55), lod = o.lod || 0, V = o.view || 'front', expr = o.expr || 'calm';
  const [lx, ly] = o.look || [0, 0];
  const OL = (w, k) => ({ w: w * lw, seed: sd * 13 + k, draw: dl, p: .88, boil: lod ? .6 : 1 });
  const FL = (col, k, p = .8) => ({ col, p, gap: 10 * lw, w: 11.5 * lw, over: 5 * lw, seed: sd * 17 + k, draw: df, ang: .55 + (k % 4) * .35, boil: lod ? .5 : 1 });
  const P = (poly, col, k, ow = 6, p = .8) => part(C, T(poly), col ? FL(col, k, p) : null, ow ? OL(ow, k) : null);
  const L = (pts, col, k, w = 5, extra = {}) => line(C.l, T(pts), { col, w: w * lw, seed: sd * 29 + k, p: .95, boil: lod ? .6 : 1, draw: dl, ...extra });
  const dot = (cx, cy, rad, col, k, p = .95) => { const q = T([[cx, cy]])[0]; fill(C.l, handCircle(q[0], q[1], rad * s, sd + k, 0, 14), { col, p, gap: 3.2 * lw, w: 5.5 * lw, over: 1, seed: sd * 31 + k, boil: .6 }); };
  const hand = (p, k) => P(handCircle(p[0], p[1], 13, sd + k, 0, 14), sp.skin, k, 5);
  const staff = (sx, top = -292) => {
    L([[sx, top], [sx + 2, -150], [sx, 4]], K.brown, 40, 9);
    L([[sx - 20, top + 10], [sx - 6, top - 6], [sx + 10, top + 2]], K.brown, 41, 9);
  };
  const face = (cx, cy) => {   // front face centred (cx,cy)
    const ex = 17, k = 50;
    if (expr === 'closed') { for (const sgn of [-1, 1]) L([[cx + sgn * ex - 10, cy - 4], [cx + sgn * ex, cy + 3], [cx + sgn * ex + 10, cy - 4]], K.ink, k + sgn, 5); }
    else for (const sgn of [-1, 1]) { const w = expr === 'wide' ? 6.8 : 5.4; dot(cx + sgn * ex + lx * 5, cy + ly * 4, w, K.ink, k + sgn); }
    const bt = expr === 'sad' ? 5 : expr === 'up' ? -4 : 0;
    L([[cx - 28, cy - 17 - bt * (-1)], [cx - 10, cy - 19 + (expr === 'sad' ? -4 : 0)]], sp.white ? K.violet : K.ink, k + 3, 4.5);
    L([[cx + 10, cy - 19 + (expr === 'sad' ? -4 : 0)], [cx + 28, cy - 17 - bt * (-1)]], sp.white ? K.violet : K.ink, k + 4, 4.5);
    if (!sp.beard) {
      const my = cy + 24;
      const m = expr === 'smile' ? [[cx - 12, my - 4], [cx, my + 6], [cx + 12, my - 4]] : expr === 'sad' ? [[cx - 10, my + 3], [cx, my - 4], [cx + 10, my + 3]] : expr === 'o' ? null : [[cx - 8, my], [cx, my + 3], [cx + 8, my]];
      if (m) L(m, K.ink, k + 5, 4.5); else dot(cx, my, 6, K.red, k + 6, .8);
    }
    L([[cx - 1, cy + 2], [cx + 4, cy + 12], [cx - 3, cy + 14]], '#8c5233', k + 7, 3.5, { p: .6 });
    if (!lod) for (const sgn of [-1, 1]) dot(cx + sgn * 31, cy - 2 + (sp.beard ? -4 : 12), 9, K.pink, k + 10 + sgn, .5);
  };
  const arm = (pts, k) => { P(tube(pts, 25, 22), sp.robe, k, 5); hand(pts[2], k + 1); };
  const A = o.arms || 'down';
  const armsF = {
    down:  [[[-38, -146], [-54, -108], [-52, -66]], [[38, -146], [54, -108], [52, -66]]],
    up:    [[[-38, -148], [-70, -190], [-64, -248]], [[38, -148], [70, -190], [64, -248]]],
    staff: [[[-38, -146], [-54, -108], [-52, -66]], [[38, -146], [56, -120], [54, -96]]],
    point: [[[-38, -146], [-54, -108], [-52, -66]], [[38, -148], [72, -196], [80, -258]]],
    hold:  [[[-38, -146], [-48, -118], [-22, -100]], [[38, -146], [48, -118], [22, -100]]],
    chest: [[[-38, -146], [-52, -112], [-22, -126]], [[38, -146], [52, -112], [22, -126]]],
  }[A] || null;
  if (V === 'front' || V === 'back') {
    const back = V === 'back';
    if (sp.veil) P(smooth([[-58, -150], [-62, -215], [-40, -250], [0, -262], [40, -250], [62, -215], [58, -150], [40, -142], [-40, -142]], 5, true), sp.veil, 1);
    P(ellipse(-24, -3, 17, 8, 14), sp.skin, 2, 5); P(ellipse(24, -3, 17, 8, 14), sp.skin, 3, 5);
    P(smooth([[-26, -160], [26, -160], [40, -148], [48, -86], [60, -9], [30, -3], [0, -8], [-30, -3], [-60, -9], [-48, -86], [-40, -148]], 6, true), sp.robe, 4, 6.5);
    L([[-47, -100], [-20, -94], [20, -97], [47, -100]], sp.sash, 5, 13, { p: .95 });
    if (o.staff || A === 'staff') staff(o.armR ? o.armR[2][0] : 54, o.staffTop ?? -292);
    const al = o.armL || armsF?.[0], ar = o.armR || armsF?.[1]; if (al) arm(al, 6); if (ar) arm(ar, 8);
    // head
    P(handCircle(0, -198, 46, sd, 0, 28), back ? (sp.white ? null : (sp.hair || sp.cloth || K.brown)) : sp.skin, 10, 6.5);
    if (back) {
      if (sp.white) { P(handCircle(0, -200, 48, sd + 3, 0, 26), K.sky, 11, 6.5, .18); }
      else if (sp.veil) P(smooth([[-56, -210], [-30, -252], [0, -262], [30, -252], [56, -210], [62, -150], [0, -140], [-62, -150]], 5, true), sp.veil, 11);
    } else {
      if (sp.white) {
        P(crescent(0, -198, 55, 41, PI * .9, PI * 2.1), K.sky, 11, 6, .2);
        P(smooth([[-42, -178], [-36, -160], [-20, -138], [0, -124], [20, -138], [36, -160], [42, -178], [22, -168], [0, -163], [-22, -168]], 4, true), K.sky, 12, 6, .2);
      } else if (sp.veil) {
        P(crescent(0, -200, 56, 42, PI * .88, PI * 2.12), sp.veil, 11, 6);
        P(smooth([[-56, -204], [-62, -162], [-52, -140], [-46, -168], [-46, -204]], 4, true), sp.veil, 12, 5); P(smooth([[56, -204], [62, -162], [52, -140], [46, -168], [46, -204]], 4, true), sp.veil, 13, 5);
      } else if (sp.hair) P(crescent(0, -200, 53, 36, PI * .9, PI * 2.1), sp.hair, 11, 6);
      else P(crescent(0, -200, 56, 33, PI * .86, PI * 2.14), sp.cloth, 11, 6);
      if (dl > .75) face(0, -198);
    }
  } else {   // side view, facing right (flip to face left)
    const ph = o.ph || 0;
    const f1 = ph ? [6, -3 - 10] : [24, -3], f2 = ph ? [-8, -3] : [-16, -3];
    P(ellipse(f2[0], f2[1], 17, 8, 14), sp.skin, 2, 5); P(ellipse(f1[0], f1[1], 17, 8, 14), sp.skin, 3, 5);
    if (sp.veil) P(smooth([[-34, -246], [14, -262], [38, -240], [34, -200], [26, -150], [-6, -140], [-44, -146], [-54, -200]], 5, true), sp.veil, 1);
    P(smooth([[-20, -158], [22, -158], [34, -118], [44, -60], [52 + (ph ? -6 : 0), -8], [-36 + (ph ? 6 : 0), -6], [-46, -60], [-34, -118]], 5, true), sp.robe, 4, 6.5);
    L([[-40, -98], [0, -92], [40, -98]], sp.sash, 5, 13);
    const ar = o.armR || (A === 'up' ? [[8, -148], [58, -192], [80, -262]] : A === 'point' ? [[8, -148], [48, -170], [84, -178]] : A === 'down' ? [[6, -146], [14, -108], [14, -70]] : [[6, -146], [32, -122], [52, -104]]);
    if (o.staff || A === 'staff') staff(54 + (o.staffDx || 0), o.staffTop ?? -292);
    arm(ar, 6);
    P(handCircle(8, -198, 45, sd, 0, 28), sp.skin, 10, 6.5);
    if (sp.white) {
      P(crescent(8, -198, 54, 40, PI * .95, PI * 1.85), K.sky, 11, 6, .2);
      P(smooth([[30, -188], [42, -178], [46, -160], [32, -134], [12, -138], [10, -170]], 4, true), K.sky, 12, 6, .2);
    } else if (sp.veil) P(crescent(8, -200, 55, 40, PI * .92, PI * 1.9), sp.veil, 11, 6);
    else if (sp.hair) P(crescent(8, -200, 52, 34, PI * .92, PI * 1.9), sp.hair, 11, 6);
    else P(crescent(8, -200, 55, 30, PI * .9, PI * 1.92), sp.cloth, 11, 6);
    const ey = -204;
    if (dl > .75) {
    if (expr === 'closed') L([[14, ey - 3], [24, ey + 3], [34, ey - 3]], K.ink, 50, 5); else dot(26 + lx * 4, ey + ly * 4, expr === 'wide' ? 6.4 : 5.2, K.ink, 51);
    L([[16, ey - 17 + (expr === 'sad' ? -3 : 0)], [38, ey - 15]], sp.white ? K.violet : K.ink, 52, 4.5);
    L([[50, -196], [60, -188], [50, -184]], '#8c5233', 53, 4);
    if (!sp.beard) { const m = expr === 'smile' ? [[26, -170], [38, -164], [46, -172]] : expr === 'sad' ? [[26, -166], [36, -172], [44, -166]] : [[28, -170], [37, -167], [44, -170]]; L(m, K.ink, 54, 4.5); }
    if (!lod) dot(32, -184, 9, K.pink, 55, .5);
    }
  }
}

const bump = (cx, cy, rx, ry, n, k, seed = 1) => { const out = []; for (let i = 0; i <= n * 3; i++) { const a = i / (n * 3) * PI * 2; const rr = 1 + .1 * Math.sin(a * n + seed); out.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr]); } return out; };
export function sheep(C, o) {
  const { x, y, s = 1, flip = false, seed = 1, ph = 0, dl = 1, df = 1, down = 0 } = o, fl = flip ? -1 : 1, lw = Math.pow(s, .55);
  const T = pts => pts.map(([px, py]) => [x + fl * px * s, y + py * s]);
  const OL = (w, k) => ({ w: w * lw, seed: seed * 7 + k, draw: dl, p: .85, boil: .8 });
  const P = (poly, col, k, ow = 5, p = .7) => part(C, T(poly), col ? { col, p, gap: 9 * lw, w: 10 * lw, over: 3 * lw, seed: seed * 11 + k, draw: df, ang: .5 + k * .3, boil: .7 } : null, ow ? OL(ow, k) : null);
  const lg = (px, k, d) => line(C.l, T([[px, -34], [px + d, -3]]), { col: K.brown, w: 8 * lw, seed: seed * 5 + k, p: .9, draw: dl, boil: .6 });
  lg(-28, 1, ph ? 6 : -4); lg(-12, 2, ph ? -4 : 6); lg(16, 3, ph ? 6 : -4); lg(32, 4, ph ? -4 : 6);
  P(bump(0, -58, 52, 32, 7, 0, seed), K.sky, 5, 5, .2);
  P(handCircle(60 + down * 4, -58 + down * 18, 17, seed, 0, 14), K.brown, 6, 5, .7);
  P([[56, -76], [48, -92], [66, -76]], K.brown, 7, 4, .6);
  if (dl > .75) line(C.l, T([[64, -62], [66, -62]]), { col: K.white, w: 5 * lw, p: 1, seed: seed + 3, boil: .5 });
}
export function donkey(C, o) {
  const { x, y, s = 1, flip = false, seed = 1, ph = 0, dl = 1, df = 1 } = o, fl = flip ? -1 : 1, lw = Math.pow(s, .55);
  const T = pts => pts.map(([px, py]) => [x + fl * px * s, y + py * s]);
  const P = (poly, col, k, ow = 6, p = .65) => part(C, T(poly), col ? { col, p, gap: 10 * lw, w: 11 * lw, over: 3 * lw, seed: seed * 11 + k, draw: df, ang: .5 + k * .3, boil: .7 } : null, ow ? { w: ow * lw, seed: seed * 7 + k, draw: dl, p: .85, boil: .8 } : null);
  const lg = (px, k, d) => line(C.l, T([[px, -70], [px + d, -3]]), { col: K.brown, w: 11 * lw, seed: seed * 5 + k, p: .9, draw: dl, boil: .6 });
  lg(-48, 1, ph ? 8 : -6); lg(-30, 2, ph ? -6 : 8); lg(34, 3, ph ? 8 : -6); lg(52, 4, ph ? -6 : 8);
  P(smooth([[-70, -100], [-40, -124], [40, -122], [70, -100], [66, -66], [0, -58], [-66, -68]], 5, true), K.brown, 5, 6.5, .55);
  P(smooth([[58, -116], [96, -150], [118, -140], [124, -112], [110, -96], [74, -98]], 5, true), K.brown, 6, 6, .55);
  P([[86, -146], [80, -184], [100, -150]], K.brown, 7, 4.5, .55); P([[102, -146], [108, -182], [116, -142]], K.brown, 8, 4.5, .55);
  P(smooth([[-52, -128], [-18, -140], [28, -138], [52, -126], [48, -108], [-48, -108]], 5, true), K.red, 9, 6, .8);   // blanket
  P(handCircle(-8, -160, 32, seed, 0, 16), K.ochre, 10, 6, .75);   // sack
  line(C.l, T([[-8, -192], [-8, -130]]), { col: K.ink, w: 3 * lw, p: .6, seed: seed + 9, boil: .5 });
  line(C.l, T([[112, -124], [116, -122]]), { col: K.ink, w: 7 * lw, p: 1, seed: seed + 2, boil: .5 });
}
