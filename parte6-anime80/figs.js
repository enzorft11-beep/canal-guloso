// Full-body robed figures, sheep, tents, stones: flat cels with hard shadow + coloured line.
import { cel, path, poly, line, TAU, mix, rgba, LWK } from './cel.js';
import { head80 } from './heads.js';

export const CAST = {
  abrao: { hood: 'mantle', beard: 'long', age: true, sash: true, staff: true, h: 1300 },
  sarai: { hood: 'veil', h: 1210 },
  lo: { hood: 'mantle', beard: 'short', h: 1290 },
  povo: { hood: 'mantle', beard: 'short', h: 1250 },
  cana: { hood: null, beard: 'short', h: 1260 },
};

// capsule limb
export function limb(a, b, wa, wb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return [[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] + dx / L * wb * .45, b[1] + dy / L * wb * .45], [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]];
}
const pol = (o, ang, len) => [o[0] + Math.sin(ang) * len, o[1] + Math.cos(ang) * len];

// arm: shoulder point, upper-arm angle (0 = down, + = forward), forearm relative bend; returns hand point
function arm(g, P, sh, a1, a2, lt, far) {
  const el = pol(sh, a1, 250), wr = pol(el, a1 + a2, 210), a = a1 + a2;
  const R = far ? { f: P.robe.s, s: mix(P.robe.s, '#000000', .2), l: P.robe.l } : P.robe;
  const S = far ? { f: P.skin.s, s: mix(P.skin.s, '#000000', .2), l: P.skin.l } : P.skin;
  // hand: palm + thumb, drawn first so the bell sleeve covers the wrist
  const hx = wr[0] + Math.sin(a) * 40, hy = wr[1] + Math.cos(a) * 40;
  g.save(); g.translate(hx, hy); g.rotate(-a);
  cel(g, [[-26, -30], [26, -30], [30, 10], [22, 46], [0, 54], [-20, 46], [-28, 10]], { f: S.f, s: S.s, so: [-lt * 8, -6], l: S.l, lw: 2 });
  cel(g, [[22, -20], [44, -2], [46, 18], [34, 22], [26, 4]], { f: S.f, s: S.s, so: [-lt * 4, -4], l: S.l, lw: 2 });
  line(g, [[-10, 20], [-10, 46]], S.l, 1.4); line(g, [[6, 22], [6, 50]], S.l, 1.4);
  g.restore();
  cel(g, limb(sh, el, 100, 92), { f: R.f, s: R.s, so: [-lt * 14, -10], l: R.l, lw: 2.4 });
  const nx = Math.cos(a), ny = -Math.sin(a);
  cel(g, [[el[0] + nx * 46, el[1] + ny * 46], [wr[0] + nx * 66, wr[1] + ny * 66], [wr[0] - nx * 66, wr[1] - ny * 66], [el[0] - nx * 46, el[1] - ny * 46]].map(p => [p[0], p[1], 1]), { f: R.f, s: R.s, so: [-lt * 12, -8], h: R.h, l: R.l, lw: 2.4 });
  return [hx, hy];
}
// o: { who, view: 'q'|'side'|'back', dir, expr, armF:[a1,a2], armB:[a1,a2], walk: phase|null, light: [lx,ly], look, mouth, open, staff, rim }
export function figure(g, P, o) {
  const C = CAST[o.who], dir = o.dir || 1, view = o.view || 'q', H = C.h;
  const lt = o.light?.[0] ?? -1;
  g.save(); g.scale(dir, 1);
  const w = o.walk, bob = w == null ? 0 : -Math.abs(Math.sin(w * Math.PI)) * 16, sway = w == null ? 0 : Math.sin(w * TAU) * 18;
  g.translate(0, bob);
  const top = -H + 230, shY = top + 40;
  const lw = 2.6;
  // far arm (behind the body)
  if (view !== 'back') { const [a1, a2] = o.armB || [.15, .2]; arm(g, P, [-70, shY + 40], a1, a2, lt, true); }
  // feet
  for (const k of [-1, 1]) {
    const fx = (w == null ? k * 50 : Math.sin(w * TAU + (k > 0 ? 0 : Math.PI)) * 70) + (view === 'q' ? 20 : 0);
    const fp = new Path2D(); fp.ellipse(fx + (view === 'back' ? 0 : 26), -12, view === 'back' ? 34 : 56, 18, 0, 0, TAU);
    cel(g, fp, { f: P.wood.f, s: P.wood.s, so: [0, -6], l: P.wood.l, lw });
  }
  // robe body
  const hem = [[-210 + sway * .4, -20], [-120, 6 + sway * .2], [0, 10], [130, 4 - sway * .2], [215 + sway * .6, -24]];
  const wa = shY + 500;
  const body = [[-112, shY - 6], [-158, shY + 40], [-170, shY + 200], [-150, wa], [-176, shY + 700], ...hem.slice(0, 1), ...hem.slice(1, 4), hem[4], [180, shY + 700], [150, wa], [168, shY + 200], [158, shY + 40], [112, shY - 6], [40, shY - 22], [-40, shY - 22]];
  cel(g, body, { f: P.robe.f, s: P.robe.s, so: [lt * -40, -6], h: P.robe.h, ho: [lt * 10, 0], l: P.robe.l, lw,
    sh: [[[-30, shY + 420], [-6, shY + 410], [-30, -10], [-70, -4]], [[60, shY + 500], [80, shY + 500], [90, -10], [60, -8]]],
    clipFn: gg => {
      if (C.sash && view !== 'back') { gg.fillStyle = P.sash.f; gg.fill(poly([[-200, shY + 500], [200, shY + 460], [200, shY + 520], [-200, shY + 560]])); gg.fillStyle = P.sash.s; gg.fill(poly([[-200, shY + 540], [200, shY + 500], [200, shY + 520], [-200, shY + 560]])); }
      if (C.hood) {   // mantle drape over the shoulders and down the back/side
        const M = P[C.hood];
        gg.fillStyle = M.f; gg.fill(poly(view === 'back' ? [[-160, shY - 40], [160, shY - 40], [170, shY + 700], [-150, shY + 760]] : [[-180, shY - 40], [-10, shY - 30], [-60, shY + 300], [-200, shY + 860]]));
        gg.fillStyle = M.s; gg.fill(poly(view === 'back' ? [[-160, shY + 300], [-60, shY + 320], [-80, shY + 760], [-150, shY + 760]] : [[-200, shY + 200], [-120, shY + 220], [-160, shY + 860], [-200, shY + 860]]));
      }
    } });
  if (C.sash && view !== 'back') line(g, [[-170, shY + 512], [170, shY + 472]], P.sash.l, 2);
  // head
  g.save(); g.translate(view === 'side' ? -6 : 6, top - 150); g.scale(1.25, 1.25);
  if (view === 'back') {
    const M = C.hood ? P[C.hood] : P.hair;
    cel(g, [[-80, 120], [-96, 20], [-84, -60], [-40, -104], [20, -110], [70, -80], [92, -10], [86, 80], [64, 130]], { f: M.f, s: M.s, so: [lt * -14, -10], h: M.h, l: M.l, lw: 2.2 });
    line(g, [[-6, -96], [-2, 110]], M.s, 2);
  } else {
    head80(g, P, { view, expr: o.expr || 'neutral', body: false, neck: true, hood: C.hood, beard: C.beard, age: C.age, look: o.look, open: o.open, mouth: o.mouth, lid: o.lid, light: o.light ? [lt, -.8] : null, wind: .1, ph: o.ph || 0, rim: o.rim ? { c: o.rim, d: [-lt * 5, 4] } : undefined, E: o.E });
  }
  g.restore();
  // near arm
  if (view !== 'back') {
    const [a1, a2] = o.armF || [.25, .35];
    const hand = arm(g, P, [70, shY + 40], a1, a2, lt, false);
    if (C.staff && o.staff !== false) {
      const L = new Path2D(); L.moveTo(hand[0] + 10, hand[1] - 420); L.lineTo(hand[0] - 4, -6 - bob + (o.staffLow || 0));
      g.strokeStyle = P.wood.l; g.lineWidth = 22; g.lineCap = 'round'; g.stroke(L); g.strokeStyle = P.wood.f; g.lineWidth = 15; g.stroke(L);
      const k = new Path2D(); k.arc(hand[0] + 4, hand[1] - 430, 26, Math.PI * .9, Math.PI * 2.1); g.strokeStyle = P.wood.l; g.lineWidth = 22; g.stroke(k); g.strokeStyle = P.wood.f; g.lineWidth = 14; g.stroke(k);
      // hand over staff
    }
  } else if (C.staff && o.staff !== false) {
    const L = new Path2D(); L.moveTo(150, shY - 200); L.lineTo(140, -6 - bob);
    g.strokeStyle = P.wood.l; g.lineWidth = 22; g.lineCap = 'round'; g.stroke(L); g.strokeStyle = P.wood.f; g.lineWidth = 15; g.stroke(L);
  }
  g.restore();
}

// silhouette stamp into the emissive canvas so glow never bleeds through cels
export function stamp(e, fn) { e.save(); e.globalCompositeOperation = 'source-over'; fn(e); e.restore(); }

export function sheep(g, P, x, y, s, ph = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const k of [-1, 1]) for (const j of [0, 1]) { const lx = k * 40 + j * 16 - 8, sw = Math.sin(ph * TAU + k + j * 2) * 6; cel(g, limb([lx, 10], [lx + sw, 80], 18, 16), { f: '#3a2e2a', l: '#14100c', lw: 2 }); }
  const B = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 70 + (i % 2 ? 10 : 0); B.push([Math.cos(a) * r, Math.sin(a) * r * .55 - 10]); }
  cel(g, B, { f: P.wool.f, s: P.wool.s, so: [-10, -10], l: P.wool.l, lw: 2.2 });
  const Hd = new Path2D(); Hd.ellipse(84, -26, 24, 30, .4, 0, TAU); cel(g, Hd, { f: '#3a2e2a', s: '#1e1614', so: [-4, -4], l: '#120c0a', lw: 2 });
  g.restore();
}

export function tent(g, P, x, y, s, ph = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  cel(g, [[-260, 0], [-180, -170], [0, -230], [190, -160], [270, 0]], { f: P.tent.f, s: P.tent.s, so: [-30, -10], h: P.tent.h, ho: [10, 0], l: P.tent.l, lw: 3,
    sh: [[[-10, -230], [10, -230], [30, 0], [-30, 0]]] });
  cel(g, [[-40, 0], [0, -150], [40, 0]], { f: mix(P.tent.s, '#000000', .45), l: P.tent.l, lw: 3 });
  for (const sx of [-1, 1]) line(g, [[sx * 180, -170], [sx * 330, 0]], P.tent.l, 2);
  g.restore();
}

export function stone(g, P, x, y, rx, ry, seed = 1, rot = 0) {
  const pts = []; const n = 9;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 1 + .18 * Math.sin(seed * 7.3 + i * 2.1); pts.push([x + Math.cos(a + rot) * rx * r, y + Math.sin(a + rot) * ry * r, i % 3 === 0 ? 1 : 0]); }
  cel(g, pts, { f: P.stone.f, s: P.stone.s, so: [-rx * .18, -ry * .25], h: P.stone.h, ho: [rx * .06, ry * .1], l: P.stone.l, lw: 2.4 });
}

// altar of rough stones; returns top centre
export function altar(g, P, x, y, s, n = 12) {
  const L = [[0, 0, 70, 40], [130, -4, 66, 42], [-130, -2, 64, 40], [64, -66, 66, 38], [-66, -64, 62, 40], [190, -60, 46, 34], [-190, -58, 44, 32], [0, -126, 68, 38], [118, -124, 52, 34], [-112, -122, 54, 34], [52, -182, 54, 30], [-54, -182, 52, 30]];
  g.save(); g.translate(x, y); g.scale(s, s);
  L.slice(0, n).forEach(([sx, sy, rx, ry], i) => stone(g, P, sx, sy, rx, ry, i + 1, i * .4));
  g.restore();
  return [x, y - 210 * s];
}
