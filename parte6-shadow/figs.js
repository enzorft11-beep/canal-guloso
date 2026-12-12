// Jointed hide puppets for "Abrão": robed figures in profile (open-cut dye faces), donkey and sheep. Original designs; engine = carve.js (Lemo-Opuscar, MIT).
import { piece, drawPiece, fill, cut, cutLine, ink, within, smooth, poly, scales, scalesOpen, lattice, coin, cloud, beads, beadLine, plum, meander, rivet, cutTaper, DYE } from './carve.js';

export const SKIN = '#b9763f';          // morena: a warm brown dye (the demo's pale skin is not used)
const D = { ...DYE, skin: SKIN, white: '#f6eedb', cream: '#e9d7ae', sand: '#d9b46c', indigo: '#243f78', wine: '#7c1d2a', olive: '#6d7a2a', rust: '#a8441a' };
export { D };

// ---------- matrices ----------
export const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
export const T = (x, y) => [1, 0, 0, 1, x, y];
export const R = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; };
export const S = (kx, ky = kx) => [kx, 0, 0, ky, 0, 0];
export const ap = (M, x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
export const setM = (g, M) => g.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);
export const dp = (g, M, pc) => { setM(g, M); drawPiece(g, pc); };

export const FS = 1.45;
const UA = 56, FA = 52;
const J = { shF: [16, -96], shB: [-6, -98], neck: [2, -104], elbow: [0, UA] };
function ik(s, p, bend) {
  const L1 = UA, L2 = FA + 8; let dx = p[0] - s[0], dy = p[1] - s[1], d = Math.hypot(dx, dy);
  d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - .3, d));
  const phi = Math.atan2(dy, dx), al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const a1 = phi + bend * al, e = [s[0] + Math.cos(a1) * L1, s[1] + Math.sin(a1) * L1];
  const a2 = Math.atan2(p[1] - e[1], p[0] - e[0]);
  return [a1 - Math.PI / 2, a2 - Math.PI / 2];
}

// ---------- robe patterns ----------
function robe(spec) {
  const body = q => smooth(q, [[-32, -100], [-38, -60], [-41, 0], [-50, 100], [-56, 168], [50, 168], [47, 100], [41, 0], [36, -60], [30, -100], [10, -112], [-10, -112]]);
  return piece([-70, -125, 70, 175], g => {
    fill(g, spec.robe, body);
    within(g, body, () => {
      if (spec.cut === 'lattice') lattice(g, -60, -90, 60, 130, 11, 2.2);
      else if (spec.cut === 'scales') scalesOpen(g, -60, -90, 60, 130, 7);
      else if (spec.cut === 'coins') { for (let y = -70; y < 120; y += 24) for (let x = -34 + ((y / 24) & 1) * 12; x < 40; x += 24) coin(g, x, y, 5.4); }
      else if (spec.cut === 'stripes') { for (let x = -50; x < 56; x += 13) cutLine(g, 2.4, q => { q.moveTo(x, -70); q.quadraticCurveTo(x * 1.1 + 4, 40, x * 1.25, 150); }); }
      // hem band
      const hem = q => poly(q, [[-70, 134], [70, 134], [70, 170], [-70, 170]]);
      fill(g, spec.trim, hem); meander(g, -60, 158, 60, 6, 1.5); for (let x = -48; x < 48; x += 16) cut(g, q => { q.arc(x, 146, 2.6, 0, 7); });
      // sash
      const sash = q => poly(q, [[-60, -14], [60, -14], [60, 12], [-60, 12]]);
      fill(g, spec.sash, sash); for (let x = -34; x < 40; x += 13) coin(g, x, -1, 3.8); ink(g, 1.3, sash);
      // chest collar
      const col = q => smooth(q, [[-26, -102], [-22, -80], [0, -66], [24, -78], [32, -100], [10, -112], [-10, -112]]);
      fill(g, spec.trim, col); cloud(g, 4, -88, 7, .6, 1.3); ink(g, 1.5, col);
    });
    ink(g, 2.2, body);
  }, { seed: spec.seed });
}
function mantle(spec) {
  return piece([-80, -10, 30, 220], g => {
    const body = q => smooth(q, [[-8, 0], [-44, 20], [-64, 120], [-60, 205], [-10, 200], [20, 100], [18, 10]]);
    fill(g, spec.mantle, body);
    within(g, body, () => {
      for (let k = 0; k < 7; k++) cutTaper(g, [[-40 + k * 7, 40 + k * 5], [-44 + k * 8, 100], [-46 + k * 9, 170]], 7);
      const edge = q => poly(q, [[-70, 178], [30, 178], [30, 210], [-70, 210]]);
      fill(g, spec.sash, edge); for (let x = -56; x < 16; x += 12) cut(g, q => { q.arc(x, 194, 2.8, 0, 7); });
    });
    ink(g, 2, body);
  }, { seed: spec.seed + 3 });
}
const facePts = [[-6, 4], [10, 4], [12, -6], [17, -12], [20, -20], [24, -22], [27, -27], [24, -31], [26, -36], [25, -44], [23, -54], [19, -64], [8, -72], [-8, -72], [-16, -60], [-17, -40], [-14, -20], [-10, -6]];
function head(spec) {
  const HK = 1.2;
  return piece([-70 * HK, -140 * HK, 60 * HK, 14 * HK], g => {
    g.scale(HK, HK);
    const face = q => smooth(q, facePts);
    // cloth behind the head (tail) first
    if (spec.cap === 'keffiyeh') { fill(g, spec.capDye, q => smooth(q, [[-14, -72], [-40, -64], [-52, -30], [-48, 10], [-30, 14], [-22, -10], [-17, -40]])); ink(g, 1.6, q => smooth(q, [[-14, -72], [-40, -64], [-52, -30], [-48, 10], [-30, 14], [-22, -10], [-17, -40]])); for (let k = 0; k < 5; k++) cutLine(g, 1, q => { q.moveTo(-26 - k * 4.5, -60 + k * 6); q.quadraticCurveTo(-34 - k * 3, -30, -34 - k * 4, 4); }); }
    if (spec.hair) { fill(g, spec.hair, q => smooth(q, [[-8, -60], [-20, -56], [-24, -30], [-20, -8], [-8, 0], [-10, -20]])); }
    fill(g, SKIN, face);
    // carved features, open dye: eye, brow, mouth, ear
    cut(g, q => { q.moveTo(12, -44); q.quadraticCurveTo(17, -47, 21, -44); q.quadraticCurveTo(17, -41.2, 12, -44); });
    g.beginPath(); g.arc(17.2, -44, 1.5, 0, 7); g.fillStyle = D.ink; g.fill();
    ink(g, 1.5, q => { q.moveTo(9, -50); q.quadraticCurveTo(16, -54, 24, -50); });
    ink(g, 1.2, q => { q.moveTo(15, -20); q.quadraticCurveTo(20, -18, 24.5, -21); });
    ink(g, 1, q => { q.moveTo(27, -28); q.quadraticCurveTo(23.5, -29.5, 24, -26); });
    cut(g, q => { q.ellipse(-5, -36, 3.4, 5.2, 0, 0, 7); }); ink(g, 1.2, q => { q.ellipse(-5, -36, 3.4, 5.2, 0, 0, 7); });
    cutLine(g, 1.2, q => { q.moveTo(8, -63); q.quadraticCurveTo(0, -64, -6, -58); });
    for (const [x, y] of [[8, -34], [3, -26], [13, -30]]) cut(g, q => { q.arc(x, y, .8, 0, 7); });
    ink(g, 2.2, face);
    if (spec.beard) {
      const bd = q => smooth(q, [[-13, -44], [-10, -22], [-2, -6], [10, 4], [20, -2], [24, -10], [20, -14], [14, -17], [10, -22], [6, -34]]);
      fill(g, spec.beard, bd);
      within(g, bd, () => { for (let k = 0; k < 9; k++) cutLine(g, 1.1, q => { q.moveTo(-8 + k * 3.4, -30 + k * 1.2); q.quadraticCurveTo(-2 + k * 3, -10, 2 + k * 3.2, 4 + k * .7); }); });
      ink(g, 1.6, bd);
      if (spec.stache) { fill(g, spec.beard, q => smooth(q, [[10, -24], [20, -23], [26, -24], [22, -19], [14, -20]])); ink(g, 1, q => smooth(q, [[10, -24], [20, -23], [26, -24], [22, -19], [14, -20]])); }
    }
    // headwear
    if (spec.cap === 'keffiyeh') {
      const top = q => smooth(q, [[22, -56], [20, -74], [8, -88], [-10, -88], [-22, -72], [-22, -52], [-6, -60], [8, -62]]);
      fill(g, spec.capDye, top); within(g, top, () => { for (let k = 0; k < 4; k++) cutLine(g, 1.2, q => { q.moveTo(-18 + k * 8, -82 + k); q.quadraticCurveTo(-12 + k * 8, -70, -10 + k * 9, -58); }); }); ink(g, 1.8, top);
      const band = q => poly(q, [[24, -61], [24, -69], [-24, -66], [-24, -57]]);
      fill(g, D.ink, band); cut(g, q => { for (let x = -18; x < 22; x += 9) { q.moveTo(x + 1.6, -63); q.arc(x, -63, 1.6, 0, 7); } });
    } else if (spec.cap === 'veil') {
      const top = q => smooth(q, [[24, -50], [22, -72], [8, -90], [-12, -90], [-24, -72], [-24, -30], [-12, -50], [10, -58]]);
      fill(g, spec.capDye, top); within(g, top, () => { for (let k = 0; k < 7; k++) cutLine(g, 1, q => { q.arc(-8, -64, 26 - k * 3, Math.PI * 1.1, Math.PI * 1.9); }); beadLine(g, -22, -50, 22, -56, 1.3, 5); }); ink(g, 1.8, top);
      const crown = q => poly(q, [[24, -62], [24, -70], [-22, -72], [-22, -64]]);
      fill(g, D.gold, crown); for (let x = -16; x < 22; x += 9) cut(g, q => { q.arc(x, -67, 1.6, 0, 7); }); ink(g, 1.4, crown);
      // face wrap across the lower face (veil edge), sheer: only a thin strip
    } else if (spec.cap === 'turban') {
      const top = q => smooth(q, [[24, -52], [24, -72], [10, -92], [-12, -94], [-26, -74], [-24, -48], [-8, -56], [10, -60]]);
      fill(g, spec.capDye, top); within(g, top, () => { for (let k = 0; k < 6; k++) cutLine(g, 1.6, q => { q.moveTo(-26, -50 - k * 8); q.quadraticCurveTo(0, -60 - k * 8 - 8, 26, -48 - k * 8); }); }); ink(g, 1.8, top);
      fill(g, spec.trim, q => smooth(q, [[8, -92], [14, -104], [22, -100], [16, -88]])); ink(g, 1.2, q => smooth(q, [[8, -92], [14, -104], [22, -100], [16, -88]]));
    } else if (spec.cap === 'cone') {
      const top = q => poly(q, [[24, -58], [16, -80], [4, -118], [-10, -80], [-24, -58]]);
      fill(g, spec.capDye, top); within(g, top, () => { for (let y = -66; y > -110; y -= 9) coin(g, 0 + (y % 2) * 3, y, 3.2); }); ink(g, 1.8, top);
      const band = q => poly(q, [[26, -56], [26, -66], [-26, -66], [-26, -56]]);
      fill(g, spec.trim, band); meander(g, -22, -56, 22, 3.6, 1); ink(g, 1.4, band);
    } else if (spec.cap === 'wrap') {
      const top = q => smooth(q, [[22, -56], [20, -74], [6, -86], [-12, -80], [-22, -60], [-22, -40], [-8, -56]]);
      fill(g, spec.capDye, top); within(g, top, () => { for (let k = 0; k < 4; k++) cutLine(g, 1.4, q => { q.moveTo(-22, -46 - k * 9); q.lineTo(24, -52 - k * 9); }); }); ink(g, 1.8, top);
    }
  }, { seed: spec.seed + 1 });
}
function veilTail(spec) {   // Sarai's veil: trails behind, pendulum
  return piece([-70, -10, 24, 230], g => {
    const body = q => smooth(q, [[2, 0], [-20, 30], [-34, 110], [-30, 210], [-6, 200], [8, 110], [12, 20]]);
    fill(g, spec.capDye, body);
    within(g, body, () => { for (let y = 20; y < 210; y += 18) cutLine(g, 1.8, q => { q.moveTo(-34, y); q.quadraticCurveTo(-14, y - 8, 10, y); }); for (let y = 40; y < 200; y += 24) { cut(g, q => { q.arc(-12 + (y / 24 & 1) * 8, y, 2.4, 0, 7); }); } });
    fill(g, D.gold, q => poly(q, [[-38, 200], [14, 196], [14, 212], [-38, 214]])); ink(g, 1.4, q => poly(q, [[-38, 200], [14, 196], [14, 212], [-38, 214]]));
    ink(g, 1.8, body);
  }, { seed: spec.seed + 4 });
}
function upperArm(spec) {
  return piece([-20, -16, 20, 78], g => {
    const sl = q => smooth(q, [[-13, -2], [13, -2], [14, 56], [-12, 56]]);
    fill(g, spec.sleeve, sl); within(g, sl, () => { for (let y = 8; y < 52; y += 11) cut(g, q => { q.rect(-8, y, 16, 3.2); }); });
    fill(g, spec.trim, q => poly(q, [[-14, 48], [15, 48], [15, 58], [-14, 58]])); ink(g, 1.4, q => poly(q, [[-14, 48], [15, 48], [15, 58], [-14, 58]]));
    ink(g, 1.7, sl); fill(g, spec.sleeve, q => q.arc(0, 60, 10, 0, 7)); ink(g, 1.5, q => q.arc(0, 60, 10, 0, 7));
  }, { seed: spec.seed + 5 });
}
function foreArm(spec) {
  return piece([-16, -14, 18, 78], g => {
    fill(g, spec.sleeve, q => q.arc(0, 0, 9, 0, 7)); ink(g, 1.4, q => q.arc(0, 0, 9, 0, 7));
    const sl = q => smooth(q, [[-10, -2], [11, -2], [9, 44], [-8, 44]]);
    fill(g, spec.sleeve, sl); within(g, sl, () => { for (let y = 8; y < 40; y += 10) cutLine(g, 1.6, q => { q.moveTo(-10, y); q.lineTo(11, y + 2); }); }); ink(g, 1.5, sl);
    const hd = q => smooth(q, [[-6, 42], [7, 42], [10, 54], [8, 64], [0, 68], [-7, 60]]);
    fill(g, SKIN, hd); cutLine(g, .9, q => { q.moveTo(2, 50); q.quadraticCurveTo(8, 55, 6, 62); }); ink(g, 1.4, hd);
  }, { seed: spec.seed + 6 });
}
function foot(spec) {
  return piece([-20, -8, 40, 16], g => {
    const f = q => smooth(q, [[-12, -5], [14, -5], [30, 5], [28, 11], [-13, 12]]);
    fill(g, D.ink, f); cutLine(g, 1, q => { q.moveTo(0, -3); q.lineTo(2, 9); q.moveTo(10, -3); q.lineTo(12, 8); }); ink(g, 1, f, '#000');
  }, { seed: spec.seed + 7, ss: 4 });
}
function staff() {
  return piece([-34, -130, 34, 175], g => {
    ink(g, 5.4, q => { q.moveTo(-1, 170); q.lineTo(1, -96); q.bezierCurveTo(2, -118, 22, -126, 26, -108); q.bezierCurveTo(28, -98, 18, -94, 14, -100); }, D.brown);
    ink(g, 2, q => { q.moveTo(-1, 170); q.lineTo(1, -96); }, D.ink);
    for (const y of [-60, -20, 40, 90]) fill(g, D.gold, q => poly(q, [[-4.5, y], [4.5, y], [4.5, y + 5], [-4.5, y + 5]]));
  }, { seed: 31 });
}
function jar() {   // water jar / bundle carried
  return piece([-30, -40, 30, 40], g => {
    const b = q => smooth(q, [[-10, -34], [10, -34], [14, -20], [26, 0], [24, 24], [8, 38], [-8, 38], [-24, 24], [-26, 0], [-14, -20]]);
    fill(g, D.rust, b); within(g, b, () => { for (let y = -20; y < 36; y += 11) cutLine(g, 2, q => { q.moveTo(-26, y); q.lineTo(26, y); }); coin(g, 0, 8, 5); }); ink(g, 1.8, b);
  }, { seed: 33 });
}

export const SPECS = {
  abrao: { robe: D.sand, trim: D.indigo, sash: D.rust, sleeve: D.orange, mantle: D.cream, cut: 'lattice', cap: 'keffiyeh', capDye: D.white, hair: D.white, beard: D.white, stache: true, k: 1.0, seed: 11, staff: true },
  sarai: { robe: D.teal, trim: D.gold, sash: D.wine, sleeve: D.rust, mantle: null, cut: 'scales', cap: 'veil', capDye: D.indigo, k: .94, seed: 21 },
  lo: { robe: D.olive, trim: D.red, sash: D.ink, sleeve: D.sand, mantle: D.rust, cut: 'coins', cap: 'turban', capDye: D.red, beard: D.ink, k: .98, seed: 31, staff: true },
  servA: { robe: D.hide2, trim: D.brown, sash: D.green, sleeve: D.hide, mantle: D.brown, cut: 'stripes', cap: 'wrap', capDye: D.jade, k: .92, seed: 41 },
  servB: { robe: D.jade, trim: D.gold, sash: D.brown, sleeve: D.orange, mantle: null, cut: 'coins', cap: 'wrap', capDye: D.yellow, beard: D.ink, k: .96, seed: 51 },
  canA: { robe: D.crim, trim: D.yellow, sash: D.teal, sleeve: D.orange, mantle: D.indigo, cut: 'scales', cap: 'cone', capDye: D.orange, beard: D.ink, stache: true, k: 1.0, seed: 61 },
  canB: { robe: D.indigo, trim: D.orange, sash: D.yellow, sleeve: D.crim, mantle: null, cut: 'lattice', cap: 'cone', capDye: D.crim, beard: D.brown, k: .95, seed: 71 }
};
const CACHE = {};
export function fig(name) {
  if (CACHE[name]) return CACHE[name];
  const sp = SPECS[name];
  const P = { spec: sp, robe: robe(sp), head: head(sp), ua: upperArm(sp), fa: foreArm(sp), foot: foot(sp) };
  if (sp.mantle) P.mantle = mantle(sp);
  if (sp.cap === 'veil') P.veil = veilTail(sp);
  if (sp.staff) P.staff = staff();
  return (CACHE[name] = P);
}
export const JAR = (() => { let j; return () => j || (j = jar()); })();

// pose: {x, y (ground), face (+1 right / -1 left), k extra scale, ph (walk phase, radians), walk 0..1, lean, head, bob, F:[tx,ty], B:[tx,ty] hand targets (local, relative to waist), bendF, bendB, staffA (angle) or null, sway (cloak angle), tremor}
// returns { rods:[...], M } ; draws with multiply on g
export function drawFig(g, Cam, name, pose, opt = {}) {
  const P = fig(name), sp = P.spec, k = (sp.k || 1) * (pose.k || 1) * FS, face = pose.face ?? 1;
  const walk = pose.walk ?? 0, ph = pose.ph ?? 0;
  const bob = (pose.bob ?? 0) + (walk ? -Math.abs(Math.sin(ph)) * 5 * walk : 0);
  const MB = mul(Cam, mul(T(pose.x, pose.y), S(k * face, k)));
  const Mw = mul(MB, mul(T(0, -175 + bob), R((pose.lean ?? 0) + (walk ? .018 * Math.sin(ph * 2) * walk : 0))));
  const shF = J.shF, shB = J.shB;
  const swing = walk * .55;
  const tF = pose.F || [18 + 26 * Math.sin(ph) * swing, 56 + 26 * Math.cos(ph) * 0], tB = pose.B || [8 - 26 * Math.sin(ph) * swing, 64];
  const [aF1, aF2] = ik(shF, tF, pose.bendF ?? 1), [aB1, aB2] = ik(shB, tB, pose.bendB ?? 1);
  const armM = (sh, a1, a2) => { const Mu = mul(Mw, mul(T(...sh), R(a1))); const Mf = mul(Mu, mul(T(0, UA), R(a2 - a1))); return [Mu, Mf]; };
  const [MuF, MfF] = armM(shF, aF1, aF2), [MuB, MfB] = armM(shB, aB1, aB2);
  const Mhead = mul(Mw, mul(T(...J.neck), R(pose.head ?? 0)));
  g.save(); g.globalCompositeOperation = 'multiply';
  // feet
  const stride = 24 * walk;
  for (const s of [-1, 1]) { const f = Math.sin(ph + (s > 0 ? 0 : Math.PI)); const lift = Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 10 * walk; dp(g, mul(MB, T(f * stride + s * 8, -lift - 4)), P.foot); }
  if (P.mantle) dp(g, mul(Mw, mul(T(...shB), R(pose.sway ?? 0))), P.mantle);
  if (P.veil) dp(g, mul(Mhead, mul(T(-6, -66), R((pose.sway ?? 0) * 1.3 + .08))), P.veil);
  dp(g, MuB, P.ua); dp(g, MfB, P.fa);
  dp(g, Mw, P.robe);
  dp(g, Mhead, P.head);
  let handF = null;
  if (P.staff && pose.staffA != null) {
    const hand = ap(Mw, ...[tF[0] + 0, tF[1] + 0]);
    const hh = [tF[0] - 0, tF[1] + 2];
    const Ms = mul(Mw, mul(T(...hh), R(pose.staffA)));
    dp(g, Ms, P.staff);
  }
  dp(g, MuF, P.ua); dp(g, MfF, P.fa);
  if (opt.jar) dp(g, mul(Mw, mul(T(-10, -92), R(.1))), JAR());
  g.restore();
  setM(g, [1, 0, 0, 1, 0, 0]);
  if (opt.rivets !== false) { const kk = Math.hypot(Cam[0], Cam[1]) * k; for (const [M, x, y] of [[Mw, ...shF], [Mw, ...shB], [Mw, ...J.neck], [MuF, 0, UA], [MuB, 0, UA]]) { const q = ap(M, x, y); rivet(g, q[0], q[1], 3.2 * kk); } }
  // rod positions (neck rod and one hand), viewport coordinates
  return { rods: [ap(Mw, 4, -70), ap(MfF, 0, 60)], M: { Mw, Mhead, MB } };
}

// ---------- animals ----------
function donkeyPieces() {
  const body = piece([-100, -60, 100, 70], g => {
    const b = q => smooth(q, [[-84, -24], [-70, -46], [-20, -52], [40, -50], [78, -42], [88, -20], [84, 20], [70, 32], [30, 30], [-10, 32], [-60, 30], [-82, 22]]);
    fill(g, D.hide2, b); within(g, b, () => { for (let k = 0; k < 7; k++) cutTaper(g, [[-70 + k * 22, -40], [-66 + k * 22, -5], [-72 + k * 22, 24]], 6); });
    // load: woven sacks
    const sk = q => smooth(q, [[-56, -48], [-6, -54], [28, -50], [40, -22], [30, -6], [-40, -4], [-62, -20]]);
    fill(g, D.rust, sk); within(g, sk, () => { for (let y = -46; y < -6; y += 8) cutLine(g, 1.6, q => { q.moveTo(-62, y); q.lineTo(40, y); }); for (let x = -50; x < 40; x += 16) coin(g, x, -28, 4); }); ink(g, 1.8, sk);
    const strap = q => poly(q, [[-8, -52], [6, -52], [8, 30], [-6, 30]]); fill(g, D.ink, strap);
    ink(g, 2, b);
    cutTaper(g, [[-84, -20], [-94, 6], [-98, 36]], 5);
  }, { seed: 81 });
  const head = piece([-30, -70, 90, 60], g => {
    const h = q => smooth(q, [[-12, -8], [16, -34], [48, -30], [70, -8], [74, 8], [60, 18], [32, 14], [8, 8]]);
    fill(g, D.hide2, h); cut(g, q => { q.ellipse(40, -12, 4, 2.6, 0, 0, 7); }); g.beginPath(); g.arc(40, -12, 1.7, 0, 7); g.fillStyle = D.ink; g.fill();
    cutLine(g, 1.4, q => { q.moveTo(70, 4); q.lineTo(62, 6); });
    ink(g, 2, h);
    const ear = q => smooth(q, [[12, -26], [8, -62], [20, -66], [26, -30]]); fill(g, D.brown, ear); cutLine(g, 1.2, q => { q.moveTo(17, -34); q.lineTo(15, -58); }); ink(g, 1.6, ear);
    const hal = q => poly(q, [[36, -26], [42, -24], [58, 10], [52, 14]]); fill(g, D.red, hal); ink(g, 1.2, hal);
  }, { seed: 82 });
  const leg = piece([-14, -6, 14, 74], g => {
    const l = q => smooth(q, [[-8, -4], [9, -4], [6, 40], [8, 66], [-8, 66], [-6, 40]]);
    fill(g, D.hide2, l); fill(g, D.ink, q => poly(q, [[-9, 62], [10, 62], [10, 72], [-9, 72]])); ink(g, 1.6, l);
  }, { seed: 83 });
  return { body, head, leg };
}
function sheepPieces() {
  const body = piece([-60, -44, 60, 50], g => {
    const w = q => smooth(q, [[-46, 0], [-40, -28], [-12, -38], [20, -34], [44, -22], [48, 6], [34, 28], [0, 32], [-34, 26]]);
    fill(g, D.cream, w); within(g, w, () => { for (let y = -30; y < 30; y += 11) for (let x = -44 + ((y / 11) & 1) * 6; x < 48; x += 12) cut(g, q => { q.arc(x, y, 3.6, 0, 7); }); }); ink(g, 2, w);
  }, { seed: 91 });
  const head = piece([-10, -30, 50, 30], g => {
    const h = q => smooth(q, [[-4, -10], [14, -14], [34, -2], [40, 10], [28, 18], [6, 14]]);
    fill(g, D.brown, h); cut(g, q => { q.ellipse(22, -2, 2.6, 1.8, 0, 0, 7); }); ink(g, 1.6, h);
    fill(g, D.brown, q => smooth(q, [[0, -10], [-12, -6], [-4, 2]])); ink(g, 1.2, q => smooth(q, [[0, -10], [-12, -6], [-4, 2]]));
  }, { seed: 92 });
  const leg = piece([-6, -4, 6, 44], g => { fill(g, D.brown, q => poly(q, [[-4, 0], [5, 0], [4, 40], [-4, 40]])); ink(g, 1.2, q => poly(q, [[-4, 0], [5, 0], [4, 40], [-4, 40]])); }, { seed: 93 });
  return { body, head, leg };
}
let DK = null, SH = null;
export function drawDonkey(g, Cam, x, y, ph, walk = 1, face = 1, dye = 0) {
  DK = DK || donkeyPieces();
  const MB = mul(Cam, mul(T(x, y), S(face * FS, FS)));
  const bob = -Math.abs(Math.sin(ph)) * 3 * walk;
  const Mb = mul(MB, T(0, -92 + bob));
  g.save(); g.globalCompositeOperation = 'multiply';
  for (const [lx, p] of [[-62, 0], [-48, Math.PI], [50, Math.PI], [64, 0]]) dp(g, mul(Mb, mul(T(lx, 28), R(Math.sin(ph + p) * .42 * walk))), DK.leg);
  dp(g, Mb, DK.body);
  dp(g, mul(Mb, mul(T(70, -30), R(.18 + Math.sin(ph * 2) * .05 * walk))), DK.head);
  g.restore(); setM(g, [1, 0, 0, 1, 0, 0]);
  return Mb;
}
export function drawSheep(g, Cam, x, y, ph, walk = 1, face = 1, k = 1) {
  SH = SH || sheepPieces();
  const MB = mul(Cam, mul(T(x, y), S(face * k * FS, k * FS)));
  const bob = -Math.abs(Math.sin(ph)) * 3 * walk;
  const Mb = mul(MB, T(0, -58 + bob));
  g.save(); g.globalCompositeOperation = 'multiply';
  for (const [lx, p] of [[-30, 0], [-20, Math.PI], [24, Math.PI], [34, 0]]) dp(g, mul(Mb, mul(T(lx, 24), R(Math.sin(ph + p) * .5 * walk))), SH.leg);
  dp(g, Mb, SH.body); dp(g, mul(Mb, mul(T(40, -10), R(.1 + Math.sin(ph * 2) * .06))), SH.head);
  g.restore(); setM(g, [1, 0, 0, 1, 0, 0]);
}
