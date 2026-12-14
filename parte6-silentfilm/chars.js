// Cast of Abrão (all original; silhouette marks fixed). Values are print densities (0 black … 1 white).
// ABRÃO  : tall, headcloth with dark cord, long white beard, dark diagonal shawl over a pale robe, staff.
// SARAI  : slimmer, long pale veil with dark trim over a mid dress, dark sash.
// LÓ     : younger, bare head with a pale band, short dark beard, shorter dark tunic with a pale sash, bare shins, a bundle.
// SERVO / CANANEU : plain silhouettes (wrapped heads, dark robes) so the group never competes with the three.
import { form, stroke, ink, catmull, grey, pathOf, INK } from './engine/ink.js';
import { torsoPoint } from './engine/figure.js';
import { PROFILE_ADULT, PROFILE_CHILD, FRONT_ADULT } from './engine/heads.js';
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function headShape(H, frontPts, profPts) {
  const w = ss(.35, .95, H.p);
  const fm = H.front >= 0 ? H.f : -H.f;
  return frontPts.map((q, i) => { const r = profPts[i]; return [lerp(q[0] * fm, r[0] * H.f, w) * H.sc, lerp(q[1], r[1], w) * H.sc]; });
}
const loop = (pts, n = 5) => catmull(pts, true, n);

// ---- head cloth (Abrão): crown + drape past the ears; 19 points ----
const clothF = [[-.40, .55], [-.47, .2], [-.45, -.15], [-.35, -.4], [-.16, -.55], [.16, -.55], [.35, -.4], [.45, -.15], [.47, .2], [.40, .55], [.34, .3], [.345, .0], [.3, -.2], [.15, -.31], [0, -.33], [-.15, -.31], [-.3, -.2], [-.345, .0], [-.34, .3]];
const clothP = [[-.55, .6], [-.58, .22], [-.52, -.2], [-.38, -.46], [-.1, -.58], [.2, -.55], [.38, -.43], [.44, -.27], [.42, -.17], [.3, -.2], [.18, -.3], [0, -.3], [-.12, -.12], [-.12, .1], [-.1, .3], [-.04, .45], [-.1, .52], [-.3, .6], [-.45, .62]];
// ---- beard: 9 outer + 7 inner ----
const beardF = [[-.35, -.02], [-.37, .2], [-.31, .42], [-.2, .72], [0, .98], [.2, .72], [.31, .42], [.37, .2], [.35, -.02], [.28, .08], [.2, .28], [.14, .4], [0, .44], [-.14, .4], [-.2, .28], [-.28, .08]];
const beardP = [[-.2, -.02], [-.2, .2], [-.12, .45], [.02, .75], [.2, .95], [.38, .88], [.45, .62], [.44, .47], [.4, .4], [.34, .4], [.37, .33], [.3, .3], [.2, .28], [.1, .2], [0, .1], [-.1, .0]];
const mustF = [[-.17, .255], [-.06, .215], [0, .225], [.06, .215], [.17, .255], [.19, .30], [.1, .27], [0, .265], [-.1, .27], [-.19, .30]];
const mustP = [[.18, .24], [.3, .21], [.42, .225], [.5, .255], [.5, .29], [.44, .3], [.38, .275], [.3, .275], [.22, .29], [.16, .29]];
export const ABRAO = {
  name: 'Abrão', body: 'adult', line: .028,
  skin: { v: .6 }, handW: .3, neckW: .4,
  leg: { v: .45, w: [.56, .44, .38], folds: true },
  shoe: { v: .2 },
  arm: { v: .86, w: [.38, .33, .29], sleeve: 1 },
  torso: { v: .88, grad: .18 },
  torsoW: 1.02, torsoD: 1.05,
  skirt: { front: true, v: .8, top: 1.0, len: 3.35, wz: .66, fx: .44, topW: 1, hemW: 1.45, hatch: .12 },
  torsoDetail(g, J, pr, s, lw) {
    if (s < 14) return;
    const T = (xf, y, xs) => torsoPoint(J, pr, xf, y, xs), fv = pr.cy > -.25;
    // dark shawl: diagonal from the left shoulder to the right hip (front); a yoke across the shoulders (back)
    const shawl = fv ? [T(-.5, 2.34, .1), T(.1, 2.4, .3), T(.62, .6, .4), T(.2, .5, .4), T(-.5, 1.9, .3)] : [T(-.66, 2.32, -.1), T(.66, 2.32, -.1), T(.5, 1.7, -.3), T(-.5, 1.7, -.3)];
    form(g, loop(shawl, 3), { v: .26, line: lw * .8, grad: .14, seed: 261, hatch: .4, shade: s * .06 });
    if (fv) stroke(g, [T(-.4, 1.2, .35), T(.45, .9, .4)], lw * .8, { seed: 262, color: grey(.55), alpha: .8 });
    // rope belt
    const a = T(-.72, 1.0, .3), b = T(.72, 1.0, .3); stroke(g, [a, b], s * .06, { seed: 263, color: grey(.3) });
  },
  head: {
    skin: .62, jaw: .96, chinW: .44, brow: 2.0, lip: .4, profile: PROFILE_ADULT, age: 1,
    hairMass: { v: .88, top: -.08, nape: .3, temple: .22 },
    beard(g, H) {
      if (H.front < -.3) return;
      form(g, loop(headShape(H, beardF, beardP), 4), { v: .9, line: H.lw * .8, grad: .14, hatch: .1, seed: 271, shade: { off: H.sc * .06, a: .16, hatch: 0 } });
      form(g, loop(headShape(H, mustF, mustP), 4), { v: .9, line: H.lw * .7, grad: .1, hatch: 0, seed: 272 });
      for (let i = 0; i < 5; i++) { const u = (i + .5) / 5, a = headShape(H, [[lerp(-.25, .25, u), .5]], [[lerp(.05, .35, u), .45]])[0], b = headShape(H, [[lerp(-.18, .18, u), .9]], [[lerp(.15, .38, u), .85]])[0]; stroke(g, [a, b], H.lw * .4, { seed: 273 + i, alpha: .55 }); }
    },
    hat(g, H) {
      const cl = loop(headShape(H, clothF, clothP), 5);
      form(g, cl, { v: .94, line: H.lw, grad: .22, hatch: 0, seed: 281, shade: { off: H.sc * .08, a: .15, hatch: .2, seed: 282 } });
      const cord = headShape(H, [[-.4, -.27], [0, -.2], [.4, -.27]], [[-.47, -.12], [0, -.3], [.4, -.26]]);
      stroke(g, catmull(cord, false, 6), H.lw * 2.8, { color: grey(.2), seed: 283, taper: .05, light: 0 });
    },
  },
};

// ---- Sarai ----
const veilF = [[-.40, .85], [-.50, .3], [-.47, -.12], [-.36, -.4], [-.16, -.56], [.16, -.56], [.36, -.4], [.47, -.12], [.50, .3], [.40, .85], [.34, .4], [.345, .05], [.3, -.2], [.14, -.3], [0, -.31], [-.14, -.3], [-.3, -.2], [-.345, .05], [-.34, .4]];
const veilP = [[-.55, .9], [-.6, .3], [-.54, -.2], [-.38, -.46], [-.1, -.58], [.2, -.55], [.38, -.44], [.44, -.28], [.42, -.17], [.3, -.2], [.16, -.3], [0, -.3], [-.12, -.1], [-.12, .15], [-.1, .4], [-.04, .6], [-.1, .8], [-.3, .92], [-.45, .95]];
export const SARAI = {
  name: 'Sarai', body: 'adult', line: .028,
  skin: { v: .66 }, handW: .27, neckW: .34,
  leg: { v: .7, w: [.5, .4, .34], folds: true }, shoe: { v: .25 },
  arm: { v: .68, w: [.32, .28, .25], sleeve: 1 },
  torso: { v: .7, grad: .16 }, torsoW: .88, torsoD: .92,
  skirt: { front: true, v: .72, top: 1.0, len: 3.35, wz: .6, fx: .42, topW: 1, hemW: 1.38, hatch: .15 },
  torsoDetail(g, J, pr, s, lw) {
    if (s < 14) return;
    const T = (xf, y, xs) => torsoPoint(J, pr, xf, y, xs), fv = pr.cy > -.25;
    stroke(g, [T(-.6, 1.12, .3), T(.6, 1.12, .3)], s * .14, { seed: 291, color: grey(.22), light: 0 });         // dark sash
    if (fv) { stroke(g, [T(-.3, 2.3, .2), T(0, 1.9, .42), T(.3, 2.3, .26)], lw * .7, { seed: 292, alpha: .7 }); }
  },
  head: {
    skin: .68, jaw: .88, chinW: .42, brow: 1.4, lip: .38, profile: PROFILE_ADULT, nose: .9, eyeH: 1.15,
    hairMass: { v: .12, top: -.3, nape: .2, temple: .12 },
    hat(g, H) {
      const cl = loop(headShape(H, veilF, veilP), 5);
      form(g, cl, { v: .92, line: H.lw, grad: .22, hatch: 0, seed: 301, shade: { off: H.sc * .08, a: .14, hatch: .2, seed: 302 } });
      const trim = headShape(H, [[-.345, .05], [-.3, -.2], [-.14, -.3], [0, -.31], [.14, -.3], [.3, -.2], [.345, .05]], [[-.12, .15], [-.12, -.1], [0, -.3], [.16, -.3], [.3, -.2], [.42, -.17], [.44, -.1]]);
      stroke(g, catmull(trim, false, 6), H.lw * 1.8, { color: grey(.3), seed: 303, taper: .05, light: 0 });
    },
  },
};

// ---- Ló ----
const bandF = [[-.4, -.16], [0, -.12], [.4, -.16], [.41, -.26], [0, -.3], [-.41, -.26]];
const bandP = [[-.46, -.08], [0, -.12], [.4, -.14], [.42, -.25], [0, -.3], [-.47, -.2]];
const lbeardF = [[-.34, .0], [-.34, .2], [-.26, .38], [-.12, .5], [0, .54], [.12, .5], [.26, .38], [.34, .2], [.34, .0], [.26, .12], [.2, .3], [.14, .4], [0, .42], [-.14, .4], [-.2, .3], [-.26, .12]];
const lbeardP = [[-.2, .0], [-.2, .2], [-.12, .4], [.04, .52], [.2, .55], [.36, .52], [.42, .45], [.43, .4], [.4, .38], [.34, .38], [.36, .33], [.3, .3], [.2, .26], [.1, .18], [0, .1], [-.1, .0]];
export const LO = {
  name: 'Ló', body: 'adult', line: .028,
  skin: { v: .66 }, handW: .3, neckW: .4,
  leg: { v: .56, w: [.52, .4, .32], folds: true }, shoe: { v: .15 },
  arm: { v: .34, w: [.36, .31, .27], sleeve: 1 },
  torso: { v: .34, grad: .18 }, torsoW: .98, torsoD: 1.0,
  skirt: { front: true, v: .32, top: 1.0, len: 1.9, wz: .64, fx: .42, topW: 1, hemW: 1.3, hatch: .35 },
  torsoDetail(g, J, pr, s, lw) {
    if (s < 14) return;
    const T = (xf, y, xs) => torsoPoint(J, pr, xf, y, xs);
    stroke(g, [T(-.7, 1.1, .3), T(.7, 1.1, .3)], s * .16, { seed: 311, color: grey(.86), light: 0 });
    stroke(g, [T(-.7, 1.1, .3), T(.7, 1.1, .3)], lw * .6, { seed: 312, color: grey(.2), alpha: .6 });
  },
  head: {
    skin: .68, jaw: 1, chinW: .46, brow: 1.8, lip: .4, profile: PROFILE_ADULT,
    hairMass: { v: .1, top: -.26, nape: .26, temple: .18, fringe: true },
    beard(g, H) {
      if (H.front < -.3) return;
      form(g, loop(headShape(H, lbeardF, lbeardP), 4), { v: .16, line: H.lw * .7, grad: .1, hatch: .3, seed: 321 });
    },
    hat(g, H) { form(g, loop(headShape(H, bandF, bandP), 4), { v: .9, line: H.lw * .9, grad: .12, hatch: 0, seed: 322 }); },
  },
};

// ---- servants and Canaanites: plain silhouettes ----
const wrapF = clothF.map(([x, y]) => [x * .96, y * .8]), wrapP = clothP.map(([x, y]) => [x * .96, y * .8]);
const mk = (name, torsoV, skirtV, hood, extra = {}) => ({
  name, body: 'adult', line: .03, skin: { v: .58 }, handW: .3, neckW: .4,
  leg: { v: .35, w: [.52, .42, .36], folds: false }, shoe: { v: .12 },
  arm: { v: torsoV, w: [.36, .31, .27], sleeve: 1 },
  torso: { v: torsoV, grad: .16 }, torsoW: 1, torsoD: 1,
  skirt: { front: true, v: skirtV, top: 1.0, len: extra.len ?? 3.0, wz: .64, fx: .42, topW: 1, hemW: 1.4, hatch: .25 },
  head: { skin: .6, jaw: 1, chinW: .44, brow: 1.8, lip: .4, profile: PROFILE_ADULT,
    hairMass: { v: .1, top: -.2, nape: .24, temple: .2 },
    hat(g, H) { if (hood) form(g, loop(headShape(H, wrapF, wrapP), 5), { v: hood, line: H.lw, grad: .2, hatch: .2, seed: 331, shade: { off: H.sc * .08, a: .15, hatch: .2, seed: 332 } }); },
    beard: extra.beard ? (g, H) => { if (H.front < -.3) return; form(g, loop(headShape(H, lbeardF, lbeardP), 4), { v: .14, line: H.lw * .7, hatch: .3, seed: 341 }); } : undefined } });
export const SERVO = mk('Servo', .3, .28, .55);
export const SERVA = mk('Serva', .42, .4, .8);
export const CANANEU = mk('Cananeu', .62, .58, .3, { beard: true, len: 2.4 });
export const CANANEU2 = mk('Cananeu2', .22, .2, 0, { beard: true, len: 2.6 });
