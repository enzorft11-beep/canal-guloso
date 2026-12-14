// Paper cut-outs for "Abrão" (Gn 12:1-10): figures (3 views, posable), animals, backdrops, set pieces. Canvas2D, all in code.
import { mulberry, TAU, clamp, lerp } from './lib.js';
import { INK, cv, finishCut, paperFill, sh, blob, smoothClosed, smoothOpen, GRAIN } from './paper.js';

export const PXM = 12000;          // pixels per metre for actors
export const SET_U = 3200;         // pixels per metre for backdrops and sets
const pathPoly = (x, pts) => { x.beginPath(); smoothClosed(x, pts); };
const wob = (R, a) => (R() - .5) * 2 * a;

// ---------------------------------------------------------------- actors
export const CAST = {
  abrao: { H: 520, skin: '#b5774b', shade: '#93593a', robe: '#d9a65a', robe2: '#b9863f', mantle: '#33488f', trim: '#e7b43a', hair: '#f6f2ea', beard: true, band: '#e7b43a', sash: '#8d5a2b' },
  sarai: { H: 486, skin: '#bb7f55', shade: '#966040', robe: '#8a3f6e', robe2: '#6d2f56', mantle: '#2a9d8f', trim: '#f0c95a', hair: '#2b1d1a', veil: '#2a9d8f', sash: '#f0c95a' },
  lo:    { H: 500, skin: '#b87b50', shade: '#935c3c', robe: '#5f9440', robe2: '#477530', mantle: '#c23b2e', trim: '#f2dd9a', hair: '#2d1c14', beardShort: true, band: '#c23b2e', sash: '#c23b2e' },
  servo: { H: 478, skin: '#a9693f', shade: '#86502f', robe: '#9a8465', robe2: '#7d6a50', mantle: '#d8cdb0', trim: '#c9b88a', hair: '#2a1b14', cloth: '#e6dcc2', sash: '#6e5a3d' },
  servo2:{ H: 470, skin: '#c0835a', shade: '#9b6543', robe: '#6f8a9a', robe2: '#587282', mantle: '#d8cdb0', trim: '#e4d9b4', hair: '#35241a', cloth: '#d9cba6', sash: '#4a5c68' },
  cana:  { H: 508, skin: '#c08a60', shade: '#9a6a46', robe: '#d4472b', robe2: '#a8331e', mantle: '#f1e4c4', trim: '#2b2b2b', hair: '#1f1713', curly: true, band: '#2b2b2b', sash: '#2b2b2b' },
  cana2: { H: 496, skin: '#b07a52', shade: '#8c5c3b', robe: '#2f7b8a', robe2: '#23606c', mantle: '#f1e4c4', trim: '#d9a43a', hair: '#241812', curly: true, band: '#d9a43a', sash: '#d9a43a' },
  agar:  { H: 480, skin: '#8f5a38', shade: '#704428', robe: '#2f7b8a', robe2: '#23606c', mantle: '#d9a43a', trim: '#f2dd9a', hair: '#1f1410', veil: '#d9a43a', sash: '#d9a43a' },
  abrao75: { H: 520, skin: '#b5774b', shade: '#93593a', robe: '#d9a65a', robe2: '#b9863f', mantle: '#33488f', trim: '#e7b43a', hair: '#4a3a30', beard: true, band: '#e7b43a', sash: '#8d5a2b' },
  abrao99: { H: 500, skin: '#b5774b', shade: '#93593a', robe: '#d9a65a', robe2: '#b9863f', mantle: '#33488f', trim: '#e7b43a', hair: '#f6f2ea', beard: true, band: '#e7b43a', sash: '#8d5a2b' },
  sara90: { H: 470, skin: '#c28a62', shade: '#966040', robe: '#8a3f6e', robe2: '#6d2f56', mantle: '#2a9d8f', trim: '#f0c95a', hair: '#e9e6e0', veil: '#d9d0c0', sash: '#f0c95a' },
  ismael: { H: 400, skin: '#a0663f', shade: '#7e4c2e', robe: '#c9863a', robe2: '#a56a28', mantle: '#d8cdb0', trim: '#f2dd9a', hair: '#1f1410', child: true, sash: '#8a4a2a' },
  angel: { H: 530, skin: '#c08a60', shade: '#9a6a46', robe: '#fffdf6', robe2: '#e6dfcf', mantle: '#fffdf6', trim: '#f4efe0', hair: '#2d1c14', beardShort: true, sash: '#d9a43a' },
  angel2: { H: 530, skin: '#b07a52', shade: '#8c5c3b', robe: '#fffdf6', robe2: '#e6dfcf', mantle: '#fffdf6', trim: '#f4efe0', hair: '#4a3020', beardShort: true, sash: '#d9a43a' },
  angel3: { H: 530, skin: '#c8956a', shade: '#a2704a', robe: '#fffdf6', robe2: '#e6dfcf', mantle: '#fffdf6', trim: '#f4efe0', hair: '#1f1713', curly: true, beardShort: true, sash: '#d9a43a' },
  lowife: { H: 486, skin: '#bb7f55', shade: '#966040', robe: '#c2603a', robe2: '#a04a2a', mantle: '#e0b84a', trim: '#f6e2a0', hair: '#2b1d1a', veil: '#e0b84a', sash: '#6a3a2a' },
  lofilha: { H: 440, skin: '#c08a60', shade: '#9a6a46', robe: '#4f8a6a', robe2: '#3e6f54', mantle: '#f1e4c4', trim: '#f2dd9a', hair: '#2b1d1a', veil: '#f1e4c4', sash: '#f2dd9a' },
  lofilha2: { H: 430, skin: '#b87b50', shade: '#935c3c', robe: '#b3513a', robe2: '#8e3f2c', mantle: '#f1e4c4', trim: '#f2dd9a', hair: '#2b1d1a', veil: '#d8a05a', sash: '#f2dd9a' },
  sal: { H: 486, skin: '#f4f6f4', shade: '#cdd6da', robe: '#f8f9f7', robe2: '#dde3e6', mantle: '#eef2f1', trim: '#ffffff', hair: '#f4f6f4', veil: '#eef2f1', sash: '#e4e9ec' },
  servo3: { H: 480, skin: '#9d6338', shade: '#7c4a2a', robe: '#b0714a', robe2: '#8e5a3a', mantle: '#d8cdb0', trim: '#c9b88a', hair: '#2a1b14', cloth: '#d9cba6', sash: '#5a4630' },
  servo4: { H: 470, skin: '#b87b50', shade: '#935c3c', robe: '#5a7a5a', robe2: '#486248', mantle: '#d8cdb0', trim: '#e4d9b4', hair: '#35241a', cloth: '#e6dcc2', sash: '#4a3a28' },
  mulher: { H: 470, skin: '#bb7f55', shade: '#966040', robe: '#d6563c', robe2: '#a8402a', mantle: '#f0c95a', trim: '#fff1c0', hair: '#2b1d1a', veil: '#f0c95a', sash: '#fff1c0' },
  mulher2: { H: 465, skin: '#c08a60', shade: '#9a6a46', robe: '#4a8a9a', robe2: '#386f7e', mantle: '#f1e4c4', trim: '#f2dd9a', hair: '#2b1d1a', veil: '#e0d0b0', sash: '#d9a43a' },
  homem: { H: 495, skin: '#a9693f', shade: '#86502f', robe: '#7a5a8a', robe2: '#604470', mantle: '#d8cdb0', trim: '#c9b88a', hair: '#2a1b14', beardShort: true, band: '#d9a43a', sash: '#5a4630' },
  homem2: { H: 490, skin: '#c0835a', shade: '#9b6543', robe: '#b08a4a', robe2: '#8e6e38', mantle: '#8a3a2e', trim: '#e4d9b4', hair: '#35241a', beardShort: true, sash: '#4a3a28' },
  pastor: { H: 480, skin: '#a9693f', shade: '#86502f', robe: '#8a7a5a', robe2: '#6e6048', mantle: '#c9b88a', trim: '#e4d9b4', hair: '#2a1b14', cloth: '#e6dcc2', sash: '#5a4a30' },
  crian: { H: 300, skin: '#bb7f55', shade: '#966040', robe: '#e0b84a', robe2: '#c39a30', mantle: '#d6563c', trim: '#fff', hair: '#2b1d1a', child: true, sash: '#d6563c' },
};

const FW = 520, FH = 700;   // figure canvas
function limb(x, x0, y0, x1, y1, w, col, lw = 8) {
  x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = w + lw * 2; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
  x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
}
function hand(x, px, py, s, r = 20) { x.beginPath(); x.arc(px, py, r, 0, TAU); sh(x, s.skin, 7); }
function staff(x, px, py, topY, tilt = 0, col = '#7a5230') {
  // from ground-ish (px,py) up to topY with a crook
  x.lineCap = 'round';
  const tx = px + tilt;
  x.strokeStyle = INK; x.lineWidth = 22; x.beginPath(); x.moveTo(px, py); x.lineTo(tx, topY); x.arc(tx - 24, topY, 24, 0, -Math.PI * .9, true); x.stroke();
  x.strokeStyle = col; x.lineWidth = 10; x.beginPath(); x.moveTo(px, py); x.lineTo(tx, topY); x.arc(tx - 24, topY, 24, 0, -Math.PI * .9, true); x.stroke();
}
function stripes(x, pathFn, col, ang, gap, lw) {
  x.save(); pathFn(); x.clip(); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'butt';
  for (let k = -900; k < 900; k += gap) { x.beginPath(); x.moveTo(k, -900); x.lineTo(k + 1800 * Math.tan(ang), 900); x.stroke(); }
  x.restore();
}

// pose: {view:'side'|'front'|'back', w:0..1 walk amount, ph:0..1 phase, arm:[a,b] angles (rad, 0=down, + forward/outwards), eyes, mouth, staff:0/1, lean, hold:'staff'|'none'}
export function drawFigure(name, pose) {
  const s = CAST[name], H = s.H, c = cv(FW, FH), x = c.getContext('2d');
  const R = mulberry(name.length * 31 + 7);
  x.translate(FW / 2, FH - 44); x.lineJoin = 'round'; x.lineCap = 'round';
  const view = pose.view || 'side', w = pose.w || 0, ph = pose.ph || 0;
  const bob = w ? Math.abs(Math.sin(ph * TAU)) * 7 : 0, lean = (pose.lean || 0) + (w ? 10 : 0);
  const sw = Math.sin(ph * TAU) * 46 * w;
  const hy = -H + 86 - bob;                       // head centre y
  const hr = s.child ? 64 : 62;
  const shY = -H + (s.child ? 130 : 150) - bob;   // shoulder y
  const arm = pose.arm || [0.15, -0.15];
  const eyes = pose.eyes || 'open', mouth = pose.mouth || 'closed';
  const L = 120; // arm length
  const sk = s.skin;

  const face = (cx, cy, side) => {
    // side: 1 = profile facing right, 0 = front
    if (side) {
      const ex = cx + 30;
      if (eyes === 'closed') { x.beginPath(); x.arc(ex, cy - 4, 11, .15 * Math.PI, .85 * Math.PI); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
      else { x.beginPath(); x.ellipse(ex, cy - 6, 9, 13, 0, 0, TAU); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(ex + (eyes === 'up' ? 3 : 4), cy - 6 + (eyes === 'up' ? -6 : eyes === 'down' ? 6 : 0), 5.5, 0, TAU); x.fillStyle = INK; x.fill(); }
      x.beginPath(); x.moveTo(cx + hr - 4, cy - 6); x.quadraticCurveTo(cx + hr + 20, cy + 6, cx + hr - 2, cy + 18); sh(x, sk, 6);
      x.beginPath(); x.moveTo(cx + 34, cy + 32); x.quadraticCurveTo(cx + 46, cy + (mouth === 'open' ? 40 : 36), cx + 56, cy + 30); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
      x.beginPath(); x.moveTo(ex - 14, cy - 28); x.quadraticCurveTo(ex, cy - 36, ex + 14, cy - 26); x.lineWidth = 5; x.stroke();
    } else {
      for (const dx of [-24, 24]) {
        if (eyes === 'closed') { x.beginPath(); x.arc(cx + dx, cy - 6, 12, .12 * Math.PI, .88 * Math.PI); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
        else {
          x.beginPath(); x.ellipse(cx + dx, cy - 8, 12.5, 16, 0, 0, TAU); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 4.5; x.strokeStyle = INK; x.stroke();
          const py = eyes === 'up' ? -9 : eyes === 'down' ? 5 : 0;
          x.beginPath(); x.arc(cx + dx + (eyes === 'up' ? 0 : 0), cy - 8 + py, 7, 0, TAU); x.fillStyle = INK; x.fill();
          x.beginPath(); x.arc(cx + dx + 2.5, cy - 11 + py, 2.2, 0, TAU); x.fillStyle = '#fff'; x.fill();
        }
        x.beginPath(); x.moveTo(cx + dx - 16, cy - 30 + (eyes === 'up' ? -4 : 0)); x.quadraticCurveTo(cx + dx, cy - 40 + (eyes === 'up' ? -6 : 0), cx + dx + 16, cy - 30 + (eyes === 'up' ? -4 : 0)); x.lineWidth = 6; x.strokeStyle = s.beard || s.hair === '#f6f2ea' ? '#7d7a72' : INK; x.stroke();
      }
      x.beginPath(); x.moveTo(cx - 4, cy + 4); x.quadraticCurveTo(cx - 10, cy + 16, cx + 2, cy + 18); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
      if (!s.beard) {
        x.beginPath();
        if (mouth === 'open') { x.ellipse(cx, cy + 38, 11, 9, 0, 0, TAU); sh(x, '#6b2a22', 5); }
        else if (mouth === 'smile') { x.moveTo(cx - 16, cy + 32); x.quadraticCurveTo(cx, cy + 48, cx + 16, cy + 32); x.lineWidth = 5.5; x.strokeStyle = INK; x.stroke(); }
        else { x.moveTo(cx - 12, cy + 36); x.quadraticCurveTo(cx, cy + 40, cx + 12, cy + 36); x.lineWidth = 5.5; x.strokeStyle = INK; x.stroke(); }
      }
      // cheeks
      for (const dx of [-38, 38]) { x.beginPath(); x.ellipse(cx + dx, cy + 18, 10, 6, 0, 0, TAU); x.fillStyle = 'rgba(214,100,80,.35)'; x.fill(); }
    }
  };

  if (view === 'side') {
    // back arm + staff behind
    const ax = 10 + lean * .3, ay = shY + 20;
    // feet
    const foot = (fx, lift) => { x.beginPath(); x.ellipse(fx + 18, -10 - lift, 34, 16, 0, 0, TAU); sh(x, '#6e4a2c', 7); };
    if (w) { foot(-sw - 6, Math.max(0, -Math.cos(ph * TAU)) * 14); foot(sw - 6, Math.max(0, Math.cos(ph * TAU)) * 14); } else { foot(-24, 0); foot(8, 0); }
    // staff (held in front hand) planted ahead
    const frontA = arm[0], hx = ax + Math.sin(frontA) * L + lean * .2, hy2 = ay + Math.cos(frontA) * L;
    if (pose.staff) staff(x, hx + (w ? Math.sin(ph * TAU) * 30 : 0), -6, hy - 70, w ? -8 : 0);
    // back arm
    const ba = arm[1], bx = ax - 8 + Math.sin(ba) * L, by = ay + Math.cos(ba) * L;
    limb(x, ax - 8, ay, bx, by, 38, s.robe2); hand(x, bx, by, s);
    // robe
    const hem = (w ? 6 : 0) * Math.sin(ph * TAU);
    const body = [[-40 + lean, shY], [-6 + lean, shY - 14], [44 + lean * .8, shY + 4], [54, shY + 90], [76 + hem, -48], [30, -34], [-40, -38], [-80 - hem, -48], [-56, shY + 100]];
    const bp = () => pathPoly(x, body);
    bp(); sh(x, s.robe, 8);
    x.save(); bp(); x.clip(); x.fillStyle = s.robe2; x.beginPath(); x.rect(-120, shY, 62, 600); x.fill(); x.restore();
    bp(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    if (pose.belly) { x.beginPath(); x.ellipse(66, shY + 118, 52, 64, -.12, 0, TAU); sh(x, s.robe, 8); }
    // sash
    x.beginPath(); x.moveTo(-52, shY + 118); x.quadraticCurveTo(0, shY + 134, 56, shY + 112); x.lineWidth = 17; x.strokeStyle = INK; x.stroke(); x.lineWidth = 9; x.strokeStyle = s.sash; x.stroke();
    // mantle diagonal
    const mp = [[-44 + lean, shY - 4], [20 + lean, shY - 12], [58, shY + 118], [-6, shY + 160]];
    const mpf = () => pathPoly(x, mp);
    mpf(); sh(x, s.mantle, 7); stripes(x, mpf, s.trim, .5, 26, 5); mpf(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
    // head
    const hx0 = 10 + lean, hcy = hy;
    if (s.veil) { // veil behind and over head
      const vp = [[hx0 - hr - 14, hcy + 10], [hx0 - hr - 4, hcy - 50], [hx0 + 6, hcy - hr - 22], [hx0 + hr + 4, hcy - 38], [hx0 + hr - 2, hcy - 4], [hx0 + 20, hcy + 30], [hx0 - 6, shY + 130], [hx0 - hr - 30, shY + 150]];
      pathPoly(x, vp); sh(x, s.veil, 8);
    }
    x.beginPath(); x.arc(hx0, hcy, hr, 0, TAU); sh(x, sk, 8);
    face(hx0, hcy, 1);
    if (s.veil) { x.beginPath(); x.moveTo(hx0 + 4, hcy - hr - 14); x.quadraticCurveTo(hx0 + hr + 10, hcy - 40, hx0 + hr - 2, hcy - 6); x.quadraticCurveTo(hx0 + hr - 12, hcy - 40, hx0 - 10, hcy - hr + 8); x.closePath(); sh(x, s.veil, 8); x.beginPath(); x.moveTo(hx0 - 8, hcy - hr + 16); x.quadraticCurveTo(hx0 + hr * .6, hcy - hr + 12, hx0 + hr - 6, hcy - 12); x.lineWidth = 7; x.strokeStyle = s.trim; x.stroke(); }
    else if (s.cloth) { const cp = [[hx0 - hr - 10, hcy + 14], [hx0 - hr, hcy - 46], [hx0 + 6, hcy - hr - 18], [hx0 + hr - 6, hcy - 36], [hx0 + hr - 24, hcy - 22], [hx0 - 6, hcy - 18]]; pathPoly(x, cp); sh(x, s.cloth, 8); }
    else { // hair
      const hp = [[hx0 - hr - 6, hcy + 20], [hx0 - hr, hcy - 40], [hx0 - 10, hcy - hr - 8], [hx0 + hr - 8, hcy - 38], [hx0 + 18, hcy - 28], [hx0 - 6, hcy - 10], [hx0 - 26, hcy + 18], [hx0 - 40, hcy + 52]];
      pathPoly(x, hp); sh(x, s.hair, 8);
      if (s.band) { x.beginPath(); x.moveTo(hx0 - hr + 2, hcy - 34); x.quadraticCurveTo(hx0 + 10, hcy - hr - 4, hx0 + hr - 10, hcy - 36); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.lineWidth = 6; x.strokeStyle = s.band; x.stroke(); }
    }
    if (s.beard) { const bp2 = [[hx0 + 4, hcy + 18], [hx0 + 50, hcy + 22], [hx0 + 62, hcy + 52], [hx0 + 40, hcy + 108], [hx0 + 8, hcy + 132], [hx0 - 12, hcy + 90], [hx0 - 6, hcy + 42]]; pathPoly(x, bp2); sh(x, s.hair, 8); x.beginPath(); x.moveTo(hx0 + 18, hcy + 40); x.quadraticCurveTo(hx0 + 30, hcy + 80, hx0 + 18, hcy + 110); x.lineWidth = 3.5; x.strokeStyle = '#b9b4a8'; x.stroke(); }
    if (s.beardShort) { const bp2 = [[hx0 + 8, hcy + 24], [hx0 + 52, hcy + 26], [hx0 + 54, hcy + 48], [hx0 + 30, hcy + 66], [hx0 + 2, hcy + 52]]; pathPoly(x, bp2); sh(x, s.hair, 7); }
    // front arm over robe
    x.save(); const fx = ax + 6; limb(x, fx, ay, hx, hy2, 40, s.robe); hand(x, hx, hy2, s); x.restore();
  }

  if (view === 'front' || view === 'back') {
    const back = view === 'back';
    const sh2 = 76, hemw = 110;
    // feet
    for (const dx of [-38, 38]) { x.beginPath(); x.ellipse(dx + (w ? Math.sin(ph * TAU) * 6 * Math.sign(dx) : 0), -10, 30, 15, 0, 0, TAU); sh(x, '#6e4a2c', 7); }
    // staff held on viewer's right (character's left)
    const aR = arm[0], aL = arm[1];
    const rx = sh2 + 6, lx = -sh2 - 6, ay = shY + 20;
    const hRx = rx + Math.sin(aR) * L, hRy = ay + Math.cos(aR) * L, hLx = lx - Math.sin(aL) * L, hLy = ay + Math.cos(aL) * L;
    if (pose.staff) staff(x, hRx, -4, hy - 70 - (pose.staffUp || 0), 0);
    const body = [[-sh2 + 10, shY - 6], [0, shY - 16], [sh2 - 10, shY - 6], [sh2 + 6, shY + 60], [hemw + 4, -40], [60, -30], [0, -34], [-60, -30], [-hemw - 4, -40], [-sh2 - 6, shY + 60]];
    // arms behind or beside
    limb(x, lx, ay, hLx, hLy, 38, s.robe2); hand(x, hLx, hLy, s);
    const bp = () => pathPoly(x, body); bp(); sh(x, s.robe, 8);
    x.save(); bp(); x.clip(); x.fillStyle = s.robe2; x.globalAlpha = .55; x.beginPath(); x.moveTo(-10, shY); x.lineTo(40, shY); x.lineTo(150, 100); x.lineTo(70, 100); x.fill(); x.restore(); bp(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    if (pose.belly && !back) { x.beginPath(); x.ellipse(0, shY + 138, 78, 74, 0, 0, TAU); sh(x, s.robe, 8); }
    // mantle across
    const mp = back ? [[-sh2 - 2, shY - 4], [sh2 + 2, shY - 4], [sh2 + 10, shY + 110], [0, shY + 130], [-sh2 - 10, shY + 110]] : [[-sh2 + 4, shY - 6], [-20, shY - 14], [sh2 + 6, shY + 130], [26, shY + 170]];
    const mpf = () => pathPoly(x, mp); mpf(); sh(x, s.mantle, 7); stripes(x, mpf, s.trim, back ? 0 : .6, 26, 5); mpf(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
    if (!back) { x.beginPath(); x.moveTo(-sh2 + 6, shY + 150); x.quadraticCurveTo(0, shY + 172, sh2 - 6, shY + 150); x.lineWidth = 18; x.strokeStyle = INK; x.stroke(); x.lineWidth = 9; x.strokeStyle = s.sash; x.stroke(); }
    if (pose.belly && !back) { x.beginPath(); x.ellipse(0, shY + 150, 92, 84, 0, 0, TAU); sh(x, s.robe, 8); x.beginPath(); x.arc(0, shY + 150, 60, .25 * Math.PI, .75 * Math.PI); x.lineWidth = 6; x.strokeStyle = 'rgba(40,10,30,.55)'; x.stroke(); }
    // head
    const hcx = (pose.tilt || 0);
    if (s.veil && back) { const vp = [[-hr - 14, hy + 20], [-hr - 6, hy - 50], [0, hy - hr - 24], [hr + 6, hy - 50], [hr + 14, hy + 20], [hr + 40, shY + 150], [0, shY + 170], [-hr - 40, shY + 150]]; pathPoly(x, vp); sh(x, s.veil, 8); }
    else if (s.veil) { const vp = [[-hr - 16, hy + 26], [-hr - 8, hy - 50], [0, hy - hr - 24], [hr + 8, hy - 50], [hr + 16, hy + 26], [hr + 44, shY + 140], [0, shY + 176], [-hr - 44, shY + 140]]; pathPoly(x, vp); sh(x, s.veil, 8); }
    x.beginPath(); x.arc(hcx, hy, hr, 0, TAU); sh(x, back ? (s.hair) : sk, 8);
    if (back) {
      if (s.veil) { x.beginPath(); x.arc(0, hy, hr, 0, TAU); sh(x, s.veil, 8); x.beginPath(); x.moveTo(-hr + 8, hy - 8); x.quadraticCurveTo(0, hy + 14, hr - 8, hy - 8); x.lineWidth = 7; x.strokeStyle = s.trim; x.stroke(); }
      else if (s.cloth) { x.beginPath(); x.arc(0, hy - 4, hr + 6, 0, TAU); sh(x, s.cloth, 8); }
      else { x.beginPath(); x.arc(0, hy, hr, 0, TAU); sh(x, s.hair, 8); if (s.band) { x.beginPath(); x.moveTo(-hr + 3, hy - 4); x.quadraticCurveTo(0, hy + 16, hr - 3, hy - 4); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.lineWidth = 6; x.strokeStyle = s.band; x.stroke(); }
        if (s.hair === '#f6f2ea') { x.beginPath(); x.moveTo(-hr + 6, hy + 8); x.quadraticCurveTo(0, hy + 60, hr - 6, hy + 8); x.quadraticCurveTo(0, hy + 100, -hr + 6, hy + 8); sh(x, s.hair, 7); } }
    } else {
      face(hcx, hy, 0);
      if (s.veil) { x.beginPath(); x.moveTo(-hr - 2, hy - 8); x.quadraticCurveTo(0, hy - hr - 36, hr + 2, hy - 8); x.quadraticCurveTo(hr - 6, hy - 44, 0, hy - hr + 10); x.quadraticCurveTo(-hr + 6, hy - 44, -hr - 2, hy - 8); sh(x, s.veil, 8); x.beginPath(); x.moveTo(-hr + 8, hy - 36); x.quadraticCurveTo(0, hy - hr + 6, hr - 8, hy - 36); x.lineWidth = 6; x.strokeStyle = s.trim; x.stroke(); }
      else if (s.cloth) { x.beginPath(); x.moveTo(-hr - 6, hy - 6); x.quadraticCurveTo(-hr, hy - hr - 20, 0, hy - hr - 14); x.quadraticCurveTo(hr, hy - hr - 20, hr + 6, hy - 6); x.quadraticCurveTo(hr - 10, hy - 40, 0, hy - 46); x.quadraticCurveTo(-hr + 10, hy - 40, -hr - 6, hy - 6); sh(x, s.cloth, 8); }
      else {
        x.beginPath(); x.moveTo(-hr - 4, hy + 6); x.quadraticCurveTo(-hr - 8, hy - hr - 6, 0, hy - hr - 8); x.quadraticCurveTo(hr + 8, hy - hr - 6, hr + 4, hy + 6); x.quadraticCurveTo(hr - 6, hy - 46, 0, hy - 52); x.quadraticCurveTo(-hr + 6, hy - 46, -hr - 4, hy + 6); sh(x, s.hair, 8);
        if (s.curly) for (let k = 0; k < 8; k++) { const a = Math.PI + k / 7 * Math.PI; x.beginPath(); x.arc(Math.cos(a) * (hr + 6), hy - 6 + Math.sin(a) * (hr + 4), 15, 0, TAU); sh(x, s.hair, 6); }
        if (s.band) { x.beginPath(); x.moveTo(-hr + 2, hy - 44); x.quadraticCurveTo(0, hy - 62, hr - 2, hy - 44); x.lineWidth = 13; x.strokeStyle = INK; x.stroke(); x.lineWidth = 6.5; x.strokeStyle = s.band; x.stroke(); }
      }
      if (s.beard) { const bp2 = [[-hr + 6, hy + 8], [-hr - 4, hy + 50], [-40, hy + 118], [0, hy + 150], [40, hy + 118], [hr + 4, hy + 50], [hr - 6, hy + 8], [34, hy + 34], [0, hy + 30], [-34, hy + 34]]; pathPoly(x, bp2); sh(x, s.hair, 8);
        x.beginPath(); x.moveTo(-18, hy + 44); x.quadraticCurveTo(0, hy + 52, 18, hy + 44); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
        for (const dx of [-14, 0, 14]) { x.beginPath(); x.moveTo(dx, hy + 66); x.quadraticCurveTo(dx + 4, hy + 100, dx, hy + 128); x.lineWidth = 3.5; x.strokeStyle = '#b9b4a8'; x.stroke(); }
        if (mouth === 'open') { x.beginPath(); x.ellipse(0, hy + 42, 10, 7, 0, 0, TAU); sh(x, '#6b2a22', 4); } }
      if (s.beardShort) { x.beginPath(); x.moveTo(-hr + 10, hy + 14); x.quadraticCurveTo(-hr, hy + 70, 0, hy + 74); x.quadraticCurveTo(hr, hy + 70, hr - 10, hy + 14); x.quadraticCurveTo(34, hy + 28, 0, hy + 26); x.quadraticCurveTo(-34, hy + 28, -hr + 10, hy + 14); sh(x, s.hair, 7); }
    }
    // right arm in front
    limb(x, rx, ay, hRx, hRy, 40, s.robe); hand(x, hRx, hRy, s);
  }
  return c;
}

// ---------------------------------------------------------------- animals (side view, facing right)
export function drawSheep(ph = 0) {
  const c = cv(300, 240), x = c.getContext('2d'); x.translate(150, 196); x.lineJoin = 'round'; x.lineCap = 'round';
  const sw = Math.sin(ph * TAU) * 14;
  for (const [dx, f] of [[-48, -1], [-22, 1], [26, 1], [52, -1]]) limb(x, dx, -50, dx + sw * f, -4, 12, '#4a3a33', 6);
  const bp = []; const R = mulberry(5); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; bp.push([Math.cos(a) * 86 + wob(R, 5), -90 + Math.sin(a) * 52 + wob(R, 5)]); }
  pathPoly(x, bp); sh(x, '#f6f1e4', 8); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; x.beginPath(); x.arc(Math.cos(a) * 52, -90 + Math.sin(a) * 26, 18, 0, TAU); x.lineWidth = 4; x.strokeStyle = 'rgba(58,42,36,.35)'; x.stroke(); }
  x.beginPath(); x.ellipse(96, -112, 28, 24, .2, 0, TAU); sh(x, '#4a3a33', 8); x.beginPath(); x.ellipse(78, -128, 14, 8, -.7, 0, TAU); sh(x, '#4a3a33', 6);
  x.beginPath(); x.arc(104, -118, 4.5, 0, TAU); x.fillStyle = '#fffaf0'; x.fill();
  return c;
}
export function drawDonkey(ph = 0) {
  const c = cv(420, 340), x = c.getContext('2d'); x.translate(200, 292); x.lineJoin = 'round'; x.lineCap = 'round';
  const sw = Math.sin(ph * TAU) * 16;
  for (const [dx, f] of [[-70, -1], [-46, 1], [50, 1], [76, -1]]) limb(x, dx, -90, dx + sw * f, -6, 16, '#7d6a5e', 7);
  const bp = [[-104, -190], [-30, -204], [60, -200], [112, -176], [118, -112], [60, -86], [-60, -84], [-112, -112]]; pathPoly(x, bp); sh(x, '#9b8678', 8);
  // pack + blanket
  const pk = [[-60, -196], [40, -200], [48, -150], [-62, -148]]; pathPoly(x, pk); sh(x, '#c23b2e', 7); stripes(x, () => pathPoly(x, pk), '#f2dd9a', .5, 20, 4);
  const pk2 = [[-44, -234], [20, -238], [30, -200], [-50, -198]]; pathPoly(x, pk2); sh(x, '#d9a65a', 7);
  // neck + head
  const nk = [[96, -184], [140, -240], [196, -246], [214, -214], [200, -176], [140, -150], [114, -130]]; pathPoly(x, nk); sh(x, '#9b8678', 8);
  x.beginPath(); x.ellipse(206, -202, 20, 14, .2, 0, TAU); sh(x, '#d8cdb8', 6);
  x.beginPath(); x.ellipse(150, -270, 10, 34, .35, 0, TAU); sh(x, '#9b8678', 7);
  x.beginPath(); x.arc(176, -226, 5, 0, TAU); x.fillStyle = INK; x.fill();
  return c;
}

// ---------------------------------------------------------------- generic card helper
// draw(x, W, H, u): art coordinates in px, origin top-left of the art area (pad already applied). Returns {c,w,h,ax,ay}
export function card(wm, hm, u, draw, o = {}) {
  const pad = o.pad ?? 22, border = o.border ?? 7;
  const W = Math.round(wm * u + pad * 2), H = Math.round(hm * u + pad * 2);
  const art = cv(W, H), x = art.getContext('2d'); x.translate(pad, pad); x.lineJoin = 'round'; x.lineCap = 'round';
  draw(x, wm * u, hm * u, u);
  let c;
  if (o.rect) { c = cv(W, H); const y = c.getContext('2d'); y.fillStyle = '#b9ad9c'; y.fillRect(0, 0, W, H); y.fillStyle = '#fffdf7'; y.fillRect(1, 0, W - 2, H - 3); y.drawImage(art, 0, 0); y.save(); y.globalCompositeOperation = 'source-atop'; y.globalAlpha = .7; y.fillStyle = y.createPattern(GRAIN, 'repeat'); y.fillRect(0, 0, W, H); y.restore(); }
  else c = finishCut(art, border, { grainA: o.grainA ?? .8, paper: o.paper, edge: o.edge });
  return { c, w: W / u, h: H / u, ax: .5, ay: (pad - (o.sink ?? 0)) / H };
}
const LW = 5;
function hills(x, W, H, y0, amp, col, seed, lw = LW, k = 1) {
  const R = mulberry(seed), pts = [[-30, H + 30]]; const n = 9;
  for (let i = 0; i <= n; i++) pts.push([i / n * W, y0 + Math.sin(i * 1.7 + seed) * amp * .6 + wob(R, amp * .5)]);
  pts.push([W + 30, H + 30]);
  x.beginPath(); smoothOpen(x, pts); x.closePath(); sh(x, col, lw);
}
function sun(x, cx, cy, r, col, ray = true, lw = LW) {
  if (ray) { x.save(); x.translate(cx, cy); for (let i = 0; i < 16; i++) { x.rotate(TAU / 16); x.beginPath(); x.moveTo(r * 1.15, -r * .1); x.lineTo(r * 1.7, 0); x.lineTo(r * 1.15, r * .1); x.closePath(); sh(x, col, 3); } x.restore(); }
  x.beginPath(); x.arc(cx, cy, r, 0, TAU); sh(x, col, lw);
}
function cloudShape(x, cx, cy, s, col = '#fffdf6', lw = LW) {
  x.beginPath(); x.moveTo(cx - 60 * s, cy); x.bezierCurveTo(cx - 90 * s, cy - 10 * s, cx - 70 * s, cy - 50 * s, cx - 36 * s, cy - 40 * s); x.bezierCurveTo(cx - 30 * s, cy - 80 * s, cx + 20 * s, cy - 84 * s, cx + 30 * s, cy - 44 * s); x.bezierCurveTo(cx + 70 * s, cy - 56 * s, cx + 96 * s, cy - 14 * s, cx + 60 * s, cy); x.closePath(); sh(x, col, lw);
}

// ---------------------------------------------------------------- backdrops (board 0.40 x 0.26 m)
export const BD_W = .40, BD_H = .26;
const SKIES = {
  night:   { g: ['#101a48', '#24347c', '#46569e'], hill: ['#2f3d86', '#232f6c', '#1b2559'], stars: 60, moon: true },
  dusk:    { g: ['#6f5fa8', '#e98a64', '#fbc98a'], hill: ['#a2548a', '#7c4380', '#5b366f'], sun: ['#ffe9a8', .62, .52] },
  morning: { g: ['#8cc6d9', '#f6d6a0', '#ffe9b8'], hill: ['#d8a164', '#c08455', '#9a6a4a'], sun: ['#fff3c0', .3, .5], clouds: 2 },
  dawn:    { g: ['#6b79b6', '#e7a4b4', '#ffd9a8'], hill: ['#b97a9a', '#92608d', '#6f4a7c'], sun: ['#fff0b8', .5, .56] },
  day:     { g: ['#4fa9de', '#8fd0ec', '#d9f0f2'], hill: ['#7cbf6a', '#5da35a', '#43874b'], clouds: 3 },
  gold:    { g: ['#f6b94a', '#ffd56e', '#fff0b0'], hill: ['#a8bf5a', '#7da44d', '#5e8c45'], sun: ['#fffbe0', .5, .3], rays: true },
  sunset:  { g: ['#5b3a7e', '#e0566a', '#ffb25a'], hill: ['#8d3f6d', '#6a3263', '#4a2856'], sun: ['#ffd45e', .5, .56] },
  bone:    { g: ['#efe2c6', '#f4ead2', '#fbf4e2'], hill: ['#cdb48a', '#b99c74', '#a28660'], sun: ['#ffffff', .72, .26], pale: true },
  purple:  { g: ['#140a2a', '#3a1450', '#a03a52'], hill: ['#3a2048', '#2a1a3a', '#1c1228'], stars: 24, moon: false },
  fire:    { g: ['#2a0a14', '#8a2a22', '#ff9040'], hill: ['#4a1a2a', '#331424', '#220e1a'], stars: 0 },
  smokey:  { g: ['#6a6270', '#b8a8a0', '#f0d0a0'], hill: ['#a08a80', '#8a766e', '#6e5e58'], sun: ['#ffd8a0', .3, .5] },
  grey:    { g: ['#3d4a68', '#8a7f90', '#d9b07f'], hill: ['#6e5f6a', '#574a58', '#40364a'], sun: ['#f2c58a', .22, .6], },
};
export function backdrop(kind, seed = 1) {
  const S = SKIES[kind];
  return card(BD_W, BD_H, SET_U, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H * .75); g.addColorStop(0, S.g[0]); g.addColorStop(.55, S.g[1]); g.addColorStop(1, S.g[2]);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    paperFill(x, W, H, 'rgba(0,0,0,0)', seed, .05);
    const R = mulberry(seed * 9 + 1);
    if (S.stars) for (let i = 0; i < S.stars; i++) { const px = R() * W, py = R() * H * .6, r = 1.5 + R() * 3; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fillStyle = `rgba(255,248,214,${.5 + R() * .5})`; x.fill(); }
    if (S.moon) { x.beginPath(); x.arc(W * .74, H * .2, 54, 0, TAU); sh(x, '#f6efc8', LW); x.beginPath(); x.arc(W * .74 + 22, H * .2 - 8, 46, 0, TAU); x.fillStyle = '#1c2a64'; x.fill(); x.beginPath(); x.arc(W * .74, H * .2, 54, 0, TAU); x.lineWidth = LW; x.strokeStyle = INK; x.stroke(); }
    if (S.rays) { x.save(); x.translate(W * S.sun[1], H * S.sun[2]); for (let i = 0; i < 14; i++) { x.rotate(TAU / 14); x.beginPath(); x.moveTo(0, 0); x.lineTo(900, -50); x.lineTo(900, 50); x.closePath(); x.fillStyle = 'rgba(255,250,215,.35)'; x.fill(); } x.restore(); }
    if (S.sun) sun(x, W * S.sun[1], H * S.sun[2], S.pale ? 60 : 70, S.sun[0], !S.pale);
    if (S.clouds) for (let i = 0; i < S.clouds; i++) cloudShape(x, W * (.2 + i * .3 + R() * .1), H * (.18 + R() * .18), 1.1 + R() * .6);
    hills(x, W, H, H * .66, 34, S.hill[0], seed + 3); hills(x, W, H, H * .78, 30, S.hill[1], seed + 7); hills(x, W, H, H * .9, 22, S.hill[2], seed + 11);
  }, { rect: true, pad: 9, sink: 14 });
}

// ---------------------------------------------------------------- mid pieces
const door = (x, cx, by, w, h, col = '#4a2f22') => { x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx - w / 2, by - h + w / 2); x.arc(cx, by - h + w / 2, w / 2, Math.PI, 0); x.lineTo(cx + w / 2, by); x.closePath(); sh(x, col, 4); };
export function house(w = .09, h = .075, lit = false, wall = '#d9b98a', seed = 1) {
  return card(w, h, SET_U, (x, W, H) => {
    const R = mulberry(seed);
    x.beginPath(); x.rect(0, H * .12, W, H * .88); sh(x, wall, LW);
    x.beginPath(); x.rect(-6, H * .06, W + 12, H * .1); sh(x, '#bd9763', LW);
    for (let i = 0; i < 9; i++) { const px = R() * W * .9 + 6, py = H * .22 + R() * H * .6; x.fillStyle = 'rgba(120,80,40,.18)'; x.fillRect(px, py, 18 + R() * 14, 8); }
    door(x, W * .3, H, W * .2, H * .5, lit ? '#ffcf5c' : '#4a2f22');
    x.beginPath(); x.rect(W * .6, H * .34, W * .2, H * .2); sh(x, lit ? '#ffd86b' : '#3d2c26', 4);
    if (lit) { x.beginPath(); x.moveTo(W * .7, H * .34); x.lineTo(W * .7, H * .54); x.moveTo(W * .6, H * .44); x.lineTo(W * .8, H * .44); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); }
  });
}
export function wall(w = .20, h = .05) {
  return card(w, h, SET_U, (x, W, H) => {
    x.beginPath(); x.rect(0, 0, W, H); sh(x, '#d4b17d', LW);
    for (let i = 0; i <= 8; i++) { x.beginPath(); x.rect(i * W / 8, -10, W / 16, 20); sh(x, '#d4b17d', 4); }
    door(x, W * .5, H, W * .2, H * .75, '#3d2a20');
    for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(110,70,30,.15)'; x.fillRect((i * 97) % (W - 30), 20 + (i * 53) % (H - 30), 30, 8); }
  });
}
export function well(seed = 2) {
  return card(.045, .06, SET_U, (x, W, H) => {
    x.beginPath(); x.rect(W * .12, H * .62, W * .76, H * .38); sh(x, '#cdb89a', LW); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(W * .12, H * (.7 + i * .08)); x.lineTo(W * .88, H * (.7 + i * .08)); x.lineWidth = 2.5; x.strokeStyle = 'rgba(58,42,36,.6)'; x.stroke(); }
    x.beginPath(); x.rect(W * .16, H * .1, 9, H * .55); sh(x, '#7a5230', 4); x.beginPath(); x.rect(W * .8, H * .1, 9, H * .55); sh(x, '#7a5230', 4);
    x.beginPath(); x.rect(W * .1, H * .06, W * .84, 12); sh(x, '#7a5230', 4);
    x.beginPath(); x.moveTo(W * .5, H * .1); x.lineTo(W * .5, H * .4); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.rect(W * .44, H * .4, W * .12, H * .12); sh(x, '#9a6a3a', 4);
  });
}
export function palm(h = .12, seed = 3) {
  return card(.08, h, SET_U, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .46, H); x.quadraticCurveTo(W * .56, H * .6, W * .5, H * .3); x.lineTo(W * .58, H * .3); x.quadraticCurveTo(W * .66, H * .6, W * .6, H); x.closePath(); sh(x, '#9a6a3a', LW);
    for (let i = 0; i < 7; i++) { const a = -Math.PI * .95 + i * (Math.PI * .9 / 6); x.save(); x.translate(W * .54, H * .3); x.rotate(a + Math.PI / 2 - Math.PI / 2); const L = W * .55; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a) * L * .6, Math.sin(a) * L * .6 - 20, Math.cos(a) * L, Math.sin(a) * L + 24); x.quadraticCurveTo(Math.cos(a) * L * .6, Math.sin(a) * L * .6 + 6, 0, 0); x.restore(); sh(x, i % 2 ? '#3f8a4a' : '#56a35a', 4); }
  });
}
export function oak(kind = 'green', seed = 4) {
  const bare = kind === 'bare';
  return card(.17, .17, SET_U, (x, W, H) => {
    const R = mulberry(seed);
    x.beginPath(); x.moveTo(W * .43, H); x.quadraticCurveTo(W * .47, H * .66, W * .41, H * .46); x.lineTo(W * .6, H * .46); x.quadraticCurveTo(W * .54, H * .66, W * .6, H); x.closePath(); sh(x, bare ? '#8a7258' : '#7a5230', LW);
    if (bare) { for (const [a, l] of [[-.9, .3], [-.4, .4], [.2, .42], [.8, .3], [-1.3, .22], [1.25, .2]]) { x.save(); x.translate(W * .5, H * .5); x.rotate(a); x.beginPath(); x.moveTo(-9, 0); x.quadraticCurveTo(-4, -H * l * .6, 0, -H * l); x.quadraticCurveTo(4, -H * l * .6, 9, 0); x.closePath(); sh(x, '#8a7258', 4); x.restore(); } }
    else for (const [cx, cy, r, col] of [[.5, .3, .26, '#3f8a4a'], [.3, .38, .2, '#4fa254'], [.72, .36, .2, '#4fa254'], [.5, .22, .17, '#67b866']]) { blob(x, W * cx, H * cy, W * r, H * r * .85, .07, seed + cx * 10, 26); sh(x, col, LW); }
  });
}
export function tent(w = .08, h = .05, c1 = '#c23b2e') {
  return card(w, h, SET_U, (x, W, H) => { x.beginPath(); x.moveTo(0, H); x.lineTo(W * .5, 0); x.lineTo(W, H); x.closePath(); sh(x, c1, LW); stripes(x, () => { x.beginPath(); x.moveTo(0, H); x.lineTo(W * .5, 0); x.lineTo(W, H); x.closePath(); }, '#f2dd9a', .4, 30, 7); x.beginPath(); x.moveTo(W * .5, H); x.lineTo(W * .42, H * .5); x.lineTo(W * .5, H * .22); x.lineTo(W * .58, H * .5); x.closePath(); sh(x, '#3a2a24', 3); });
}
export function stone(i = 0) { const R = mulberry(i * 5 + 2); return card(.016 + R() * .008, .011 + R() * .005, SET_U * 2, (x, W, H) => { blob(x, W / 2, H / 2, W / 2, H / 2, .1, i + 3, 16); sh(x, ['#b8b0a2', '#a39a8c', '#c7bfb0', '#9c9386'][i % 4], 7); x.beginPath(); x.arc(W * .35, H * .38, W * .1, 0, TAU); x.fillStyle = 'rgba(255,255,255,.25)'; x.fill(); }, { border: 5, pad: 14 }); }
export function altar(h = 1) {
  return card(.034, .028 * h, SET_U * 2, (x, W, H) => { const rows = [[0, .55, .2], [.1, .42, .28], [.18, .3, .3]]; // 3 tiers of stones
    let y = H; for (const [i, w1, hh] of [[0, .95, .36], [1, .72, .34], [2, .5, .3]]) { const bw = W * w1, bh = H * hh; blob(x, W / 2, y - bh / 2, bw / 2, bh / 2 + 2, .06, i + 20, 14); sh(x, ['#b2aa9c', '#c2bba9', '#a49c8c'][i], 7); y -= bh * .86; } }, { border: 5, pad: 14 });
}
export function rockBig(seed = 3, col = '#a89a86') { return card(.12, .08, SET_U, (x, W, H) => { const pts = [[0, H], [W * .08, H * .5], [W * .3, H * .16], [W * .5, H * .3], [W * .7, 0], [W * .92, H * .4], [W, H]]; pathPoly(x, pts); sh(x, col, LW); x.beginPath(); x.moveTo(W * .5, H * .3); x.lineTo(W * .46, H * .7); x.moveTo(W * .7, 0); x.lineTo(W * .66, H * .5); x.lineWidth = 3; x.strokeStyle = 'rgba(58,42,36,.5)'; x.stroke(); }); }
export function olive(seed = 5) {
  return card(.07, .08, SET_U, (x, W, H) => { x.beginPath(); x.moveTo(W * .44, H); x.quadraticCurveTo(W * .36, H * .6, W * .42, H * .4); x.lineTo(W * .58, H * .4); x.quadraticCurveTo(W * .66, H * .6, W * .56, H); x.closePath(); sh(x, '#8a6b49', LW); for (const [cx, cy, r] of [[.5, .3, .34], [.3, .4, .22], [.7, .4, .22]]) { blob(x, W * cx, H * cy, W * r, H * r * .6, .09, seed + cx * 7, 22); sh(x, '#8aa66a', LW); } });
}
export function sunStick() { // sun disc on a stick, slides in a slot
  return card(.06, .1, SET_U, (x, W, H) => { x.beginPath(); x.rect(W / 2 - 5, H * .4, 10, H * .6); sh(x, '#c9b48a', 3.5); sun(x, W / 2, H * .24, W * .24, '#ffd43e', true, LW); });
}
export function starCard(i = 0, big = false) {
  const R = mulberry(i * 3 + 1), s = big ? .03 : .014 + R() * .008;
  return card(s, s, SET_U * 2, (x, W, H) => { const cx = W / 2, cy = H / 2, n = 5, ro = W / 2, ri = ro * .45, pts = []; for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 + k * Math.PI / n, r = k % 2 ? ri : ro; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); sh(x, '#ffe27a', 6); x.beginPath(); x.arc(cx - ro * .15, cy - ro * .15, ro * .16, 0, TAU); x.fillStyle = 'rgba(255,255,255,.7)'; x.fill(); }, { border: 4, pad: 12, sink: 0 });
}
export function moonCard() { return card(.05, .05, SET_U * 1.5, (x, W, H) => { x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 4, 0, TAU); sh(x, '#fff1b8', 6); x.beginPath(); x.arc(W * .38, H * .4, W * .08, 0, TAU); x.fillStyle = 'rgba(210,190,120,.5)'; x.fill(); x.beginPath(); x.arc(W * .62, H * .64, W * .06, 0, TAU); x.fill(); }, { border: 5, pad: 12, sink: 0 }); }
export function cloudCard(s = 1) { return card(.07 * s, .035 * s, SET_U, (x, W, H) => { cloudShape(x, W / 2, H * .92, W / 190, '#fffdf6', LW); }, { border: 5, sink: 0 }); }
export function tuft(i = 0, col = '#58a050') { const R = mulberry(i + 40); return card(.014 + R() * .008, .012 + R() * .008, SET_U * 1.5, (x, W, H) => { for (let k = 0; k < 5; k++) { const bx = W * (.15 + k * .17); x.beginPath(); x.moveTo(bx - 8, H); x.quadraticCurveTo(bx + wob(R, 14), H * .5, bx + wob(R, 20), H * (.05 + R() * .2)); x.quadraticCurveTo(bx + 10, H * .5, bx + 8, H); x.closePath(); sh(x, k % 2 ? col : '#6fb35f', 3.5); } }, { border: 4, pad: 10 }); }
export function dryBush(i = 0) { const R = mulberry(i + 80); return card(.03, .022, SET_U * 1.5, (x, W, H) => { for (let k = 0; k < 7; k++) { const bx = W * (.1 + k * .13); x.beginPath(); x.moveTo(W / 2, H); x.quadraticCurveTo((bx + W / 2) / 2, H * .5, bx, H * (.05 + R() * .3)); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#a58b62'; x.stroke(); } }, { border: 4, pad: 10 }); }
export function signpost() {
  return card(.07, .095, SET_U * 1.3, (x, W, H) => { x.beginPath(); x.rect(W * .46, H * .06, W * .08, H * .94); sh(x, '#7a5230', 5);
    const arrows = [[.12, -1, '#c9a26a'], [.34, 1, '#bd9763'], [.56, -.35, '#d2b27e']];
    for (const [yy, dir, col] of arrows) { const y0 = H * yy, aw = W * (.34 + (dir === -.35 ? .04 : 0)), ah = H * .13, d = dir < 0 ? -1 : 1, bx = W * .5; x.beginPath(); x.moveTo(bx, y0); x.lineTo(bx + d * (aw - 24), y0); x.lineTo(bx + d * aw, y0 + ah / 2); x.lineTo(bx + d * (aw - 24), y0 + ah); x.lineTo(bx, y0 + ah); x.closePath(); sh(x, col, 5); x.beginPath(); x.moveTo(bx + d * 12, y0 + ah * .5); x.lineTo(bx + d * (aw - 36), y0 + ah * .5); x.lineWidth = 3; x.strokeStyle = 'rgba(58,42,36,.4)'; x.stroke(); } });
}
export function babel() { // distant stepped tower (Babel, Parte 5) that folds away
  return card(.05, .13, SET_U, (x, W, H) => { let y = H; const n = 6; for (let i = 0; i < n; i++) { const w1 = W * (1 - i * .13), h1 = H / n; x.beginPath(); x.rect(W / 2 - w1 / 2, y - h1, w1, h1); sh(x, i % 2 ? '#c9a279' : '#d9b78d', 5); y -= h1; } });
}
export function ray(i = 0) { // a ray of light (never a figure): translucent gold cone strip, additive
  return card(.03, .2, SET_U, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(.25, 'rgba(255,236,170,.55)'); g.addColorStop(.9, 'rgba(255,214,110,.95)'); g.addColorStop(1, 'rgba(255,210,100,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(W * .46, 0); x.lineTo(W * .54, 0); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill(); }, { border: 0, grainA: 0, pad: 4 });
}
export function glowDot() { const c = cv(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; }

// ---------------------------------------------------------------- ground pages (0.40 x 0.30) with the road
export const PAGE_W = .40, PAGE_D = .30;
export const roadZ = u => .02 + Math.sin(u * 5.2 + 1) * .012 + Math.sin(u * 11) * .004; // u: global x in metres
export function pageTex(i, kind) {
  const PU = 2600, W = Math.round(PAGE_W * PU), H = Math.round(PAGE_D * PU), c = cv(W, H), x = c.getContext('2d');
  const P = { night: ['#2c4a6e', '#d1c29b'], day: ['#7fbf6b', '#e8d3a0'], gold: ['#9bc561', '#ecd79a'], sunset: ['#b9825a', '#e6c08e'], bone: ['#d9c7a0', '#efe3c6'], dusk: ['#8f7a67', '#d9c29a'] }[kind];
  paperFill(x, W, H, P[0], i * 7 + 3, .09);
  const R = mulberry(i + 90);
  // road ribbon
  const x0 = (i - .5) * PAGE_W + 0; // global x at page left edge, page centre = i * PAGE_W
  const gx = px => (i * PAGE_W - PAGE_W / 2) + px / PU, zpx = z => (z + .15) * PU;   // z range -0.15..+0.15 over H
  const top = [], bot = [];
  for (let k = 0; k <= 40; k++) { const px = k / 40 * W, z = roadZ(gx(px)), w = .026 + Math.sin(k * .3 + i) * .004; top.push([px, zpx(z - w)]); bot.push([px, zpx(z + w)]); }
  x.beginPath(); top.forEach((p, k) => k ? x.lineTo(...p) : x.moveTo(...p)); bot.reverse().forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = P[1]; x.fill(); x.lineWidth = 5; x.strokeStyle = 'rgba(58,42,36,.55)'; x.stroke();
  for (let k = 0; k < 40; k++) { const px = R() * W, z = roadZ(gx(px)) + wob(R, .014); x.beginPath(); x.ellipse(px, zpx(z), 8 + R() * 8, 5, 0, 0, TAU); x.fillStyle = 'rgba(120,90,50,.28)'; x.fill(); }
  // page decoration
  if (kind === 'bone') for (let k = 0; k < 26; k++) { const px = R() * W, py = R() * H; x.beginPath(); let cx = px, cy = py; x.moveTo(cx, cy); for (let m = 0; m < 5; m++) { cx += wob(R, 34); cy += wob(R, 34); x.lineTo(cx, cy); } x.lineWidth = 3; x.strokeStyle = 'rgba(80,55,30,.45)'; x.stroke(); }
  else if (kind === 'night') for (let k = 0; k < 20; k++) { x.beginPath(); x.arc(R() * W, R() * H, 4 + R() * 6, 0, TAU); x.fillStyle = 'rgba(180,200,240,.18)'; x.fill(); }
  else for (let k = 0; k < 24; k++) { const px = R() * W, py = R() * H, z = (py / PU) - .15; if (Math.abs(z - roadZ(gx(px))) < .04) continue; x.beginPath(); x.arc(px, py, 6, 0, TAU); x.fillStyle = ['#f6d44a', '#f08aa0', '#fffdf4'][k % 3]; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); }
  // crease lines at the page edges
  x.fillStyle = 'rgba(58,42,36,.28)'; x.fillRect(0, 0, 3, H); x.fillRect(W - 3, 0, 3, H);
  return c;
}

export function hillStrip(col, seed = 1, h = .07, amp = 26) {
  return card(BD_W, h, SET_U, (x, W, H) => { hills(x, W, H, H * .35, amp, col, seed); }, { rect: false, pad: 10, border: 5 });
}

// ================================================================ extra detailed set pieces (cenários mais detalhados)
export function cypress(h = .12, seed = 7) {
  return card(.05, h, SET_U, (x, W, H) => {
    x.beginPath(); x.rect(W * .46, H * .86, W * .08, H * .14); sh(x, '#7a5230', 4);
    x.beginPath(); x.moveTo(W * .5, 0); x.bezierCurveTo(W * .95, H * .3, W * .9, H * .75, W * .62, H * .9); x.lineTo(W * .38, H * .9); x.bezierCurveTo(W * .1, H * .75, W * .05, H * .3, W * .5, 0); x.closePath(); sh(x, '#2f6a3f', LW);
    x.save(); x.clip(); for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(W * .5, H * (.1 + k * .11)); x.quadraticCurveTo(W * .75, H * (.14 + k * .11), W * .9, H * (.2 + k * .11)); x.lineWidth = 3; x.strokeStyle = 'rgba(20,50,30,.55)'; x.stroke(); } x.fillStyle = 'rgba(120,200,120,.18)'; x.fillRect(W * .5, 0, W * .5, H); x.restore();
  });
}
export function bigTent(w = .1, h = .07, c1 = '#b8452f', seed = 3) {
  return card(w, h, SET_U, (x, W, H) => {
    const R = mulberry(seed);
    for (const dx of [-.04, 1.04]) { x.beginPath(); x.moveTo(W * dx, H); x.lineTo(W * (dx < 0 ? .12 : .88), H * .25); x.lineWidth = 3.5; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(W * dx, H - 2, 5, 0, TAU); x.fillStyle = '#7a5230'; x.fill(); }
    x.beginPath(); x.moveTo(W * .02, H); x.lineTo(W * .18, H * .38); x.quadraticCurveTo(W * .5, H * .05, W * .82, H * .38); x.lineTo(W * .98, H); x.closePath(); sh(x, c1, LW);
    x.save(); x.clip(); for (let k = -4; k < 14; k++) { x.beginPath(); x.moveTo(W * (k / 10), H); x.lineTo(W * (k / 10 + .2), 0); x.lineWidth = 15; x.strokeStyle = k % 2 ? 'rgba(244,224,160,.85)' : 'rgba(255,255,255,0)'; x.stroke(); } x.restore();
    x.beginPath(); x.moveTo(W * .02, H); x.lineTo(W * .18, H * .38); x.quadraticCurveTo(W * .5, H * .05, W * .82, H * .38); x.lineTo(W * .98, H); x.lineWidth = LW; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.moveTo(W * .38, H); x.lineTo(W * .46, H * .5); x.lineTo(W * .5, H * .42); x.lineTo(W * .54, H * .5); x.lineTo(W * .62, H); x.closePath(); sh(x, '#3a2a24', 4);
    x.beginPath(); x.moveTo(W * .5, H * .42); x.lineTo(W * .4, H); x.moveTo(W * .5, H * .42); x.lineTo(W * .6, H); x.lineWidth = 3; x.strokeStyle = '#d9b98a'; x.stroke();
    x.beginPath(); x.moveTo(W * .5, H * .12); x.lineTo(W * .5, -H * .08); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.moveTo(W * .5, -H * .08); x.lineTo(W * .62, -H * .03); x.lineTo(W * .5, H * .02); x.closePath(); sh(x, '#f2dd9a', 3);
  }, { pad: 30 });
}
export function sheepCard(ph = 0, mirror = false) { // flock member from the existing sheep drawing
  let c = drawSheep(ph); if (mirror) { const d = cv(c.width, c.height), y = d.getContext('2d'); y.translate(c.width, 0); y.scale(-1, 1); y.drawImage(c, 0, 0); c = d; }
  const o = finishCut(c, 12); return { c: o, w: c.width / PXM, h: c.height / PXM, ax: .5, ay: 44 / c.height };
}
export function campfire() {
  return card(.04, .05, SET_U * 1.6, (x, W, H) => {
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; blob(x, W * .5 + Math.cos(a) * W * .36, H * .9 + Math.sin(a) * H * .05, W * .09, H * .07, .12, k + 4, 10); sh(x, k % 2 ? '#a39a8c' : '#b8b0a2', 4); }
    x.beginPath(); x.moveTo(W * .2, H * .95); x.lineTo(W * .8, H * .8); x.moveTo(W * .8, H * .95); x.lineTo(W * .2, H * .8); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#7a5230'; x.stroke();
    for (const [sc, col] of [[1, '#e8512a'], [.72, '#ff9a2e'], [.42, '#ffe27a']]) { x.beginPath(); x.moveTo(W * .5, H * (.88 - .78 * sc)); x.bezierCurveTo(W * (.5 + .38 * sc), H * (.8 - .3 * sc), W * (.5 + .3 * sc), H * .86, W * .5, H * .86); x.bezierCurveTo(W * (.5 - .3 * sc), H * .86, W * (.5 - .38 * sc), H * (.8 - .3 * sc), W * .5, H * (.88 - .78 * sc)); sh(x, col, sc === 1 ? 5 : 2.5); }
  }, { border: 5, pad: 16 });
}
export function tableBread() { // low table with bread and a wine cup (Melquisedeque)
  return card(.07, .05, SET_U * 1.5, (x, W, H) => {
    x.beginPath(); x.rect(W * .08, H * .45, W * .84, H * .12); sh(x, '#9a6a3a', 5);
    for (const lx of [.14, .8]) { x.beginPath(); x.rect(W * lx, H * .55, W * .06, H * .45); sh(x, '#7a5230', 4); }
    x.beginPath(); x.rect(W * .12, H * .57, W * .76, H * .08); x.fillStyle = '#c23b2e'; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
    for (const [bx, bw] of [[.2, .26], [.42, .2]]) { blob(x, W * bx + W * bw / 2, H * .36, W * bw / 2, H * .11, .08, bx * 30, 14); sh(x, '#d9a05a', 5); x.beginPath(); x.moveTo(W * (bx + .05), H * .33); x.lineTo(W * (bx + .08), H * .4); x.moveTo(W * (bx + .12), H * .3); x.lineTo(W * (bx + .15), H * .38); x.lineWidth = 2.5; x.strokeStyle = 'rgba(110,60,20,.7)'; x.stroke(); }
    x.beginPath(); x.moveTo(W * .7, H * .45); x.lineTo(W * .72, H * .2); x.lineTo(W * .84, H * .2); x.lineTo(W * .86, H * .45); x.closePath(); sh(x, '#d4b17d', 4); x.beginPath(); x.rect(W * .72, H * .2, W * .12, H * .07); x.fillStyle = '#8a1f3a'; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  }, { border: 5, pad: 16 });
}
export function banner(col = '#c23b2e', seed = 1) { // royal standard on a pole (kings' armies, no weapons)
  return card(.05, .1, SET_U * 1.4, (x, W, H) => {
    x.beginPath(); x.rect(W * .12, 0, 9, H); sh(x, '#7a5230', 3.5); x.beginPath(); x.arc(W * .12 + 4, 2, 9, 0, TAU); sh(x, '#e6c15a', 3.5);
    x.beginPath(); x.moveTo(W * .12 + 9, H * .06); x.quadraticCurveTo(W * .6, H * .02, W * .95, H * .14); x.lineTo(W * .8, H * .27); x.lineTo(W * .95, H * .4); x.quadraticCurveTo(W * .6, H * .3, W * .12 + 9, H * .42); x.closePath(); sh(x, col, 4);
    x.beginPath(); x.arc(W * .46, H * .22, W * .09, 0, TAU); x.fillStyle = '#f2dd9a'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke();
  }, { border: 5, pad: 14 });
}
export function river(w = .34, h = .05) { // winding blue river strip with reeds (Jordão)
  return card(w, h, SET_U * .9, (x, W, H) => {
    x.beginPath(); x.moveTo(0, H * .5); for (let k = 0; k <= 12; k++) x.lineTo(W * k / 12, H * (.35 + .12 * Math.sin(k * 1.3))); for (let k = 12; k >= 0; k--) x.lineTo(W * k / 12, H * (.78 + .1 * Math.sin(k * 1.1 + 1))); x.closePath(); sh(x, '#6aaed0', LW);
    x.save(); x.clip(); for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(W * (k / 9 + .02), H * (.5 + .08 * Math.sin(k))); x.quadraticCurveTo(W * (k / 9 + .05), H * (.44 + .08 * Math.sin(k)), W * (k / 9 + .09), H * (.5 + .08 * Math.sin(k))); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.7)'; x.stroke(); } x.restore();
    for (let k = 0; k < 7; k++) { const bx = W * (.04 + k * .15); for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(bx + j * 9, H * .9); x.quadraticCurveTo(bx + j * 9 + 4, H * .4, bx + j * 9 + 10 - j * 4, H * (.1 + j * .06)); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#6a9a3a'; x.stroke(); } }
  }, { border: 5, pad: 20 });
}
export function cityline(w = .3, h = .1, seed = 5) { // Sodoma: flat-roofed towers and houses with lit windows
  return card(w, h, SET_U, (x, W, H) => {
    const R = mulberry(seed); let px = 0;
    while (px < W - 20) { const bw = 40 + R() * 70, bh = H * (.3 + R() * .6); x.beginPath(); x.rect(px, H - bh, bw, bh); sh(x, ['#d9b98a', '#cfae7c', '#e0c39a'][(R() * 3) | 0], 4);
      for (let k = 0; k < 3; k++) { x.fillStyle = R() > .5 ? '#ffd86b' : '#4a3a30'; x.fillRect(px + 8 + (k % 2) * (bw * .45), H - bh + 12 + Math.floor(k / 2) * 24, 14, 18); }
      if (R() > .55) { for (let k = 0; k < 3; k++) { x.beginPath(); x.rect(px + k * bw / 3, H - bh - 11, bw / 5, 12); sh(x, '#cfae7c', 3); } } px += bw + 6; }
  }, { border: 5, pad: 14 });
}
export function fence(w = .1) {
  return card(w, .03, SET_U * 1.5, (x, W, H) => {
    x.beginPath(); x.moveTo(0, H * .4); x.lineTo(W, H * .35); x.moveTo(0, H * .72); x.lineTo(W, H * .68); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4.5; x.strokeStyle = '#a07040'; x.stroke();
    for (let k = 0; k <= 5; k++) { const bx = W * k / 5; x.beginPath(); x.rect(Math.min(W - 8, Math.max(0, bx - 5)), H * .08, 11, H * .92); sh(x, '#8a5a2e', 3.5); }
  }, { border: 5, pad: 12 });
}
export function jars(seed = 2) {
  return card(.045, .035, SET_U * 1.8, (x, W, H) => {
    for (const [cx, s, col] of [[.28, 1, '#b8693a'], [.62, .8, '#c98a4a']]) { x.beginPath(); x.moveTo(W * cx - 14 * s, H * .22); x.bezierCurveTo(W * cx - 46 * s, H * .5, W * cx - 40 * s, H * .95, W * cx, H * .97); x.bezierCurveTo(W * cx + 40 * s, H * .95, W * cx + 46 * s, H * .5, W * cx + 14 * s, H * .22); x.closePath(); sh(x, col, 4.5); x.beginPath(); x.rect(W * cx - 17 * s, H * .1, 34 * s, H * .14); sh(x, col, 4); x.beginPath(); x.moveTo(W * cx - 30 * s, H * .5); x.lineTo(W * cx + 30 * s, H * .5); x.lineWidth = 3; x.strokeStyle = '#7a3a1a'; x.stroke(); }
  }, { border: 5, pad: 12 });
}
export function flowers(i = 0) {
  const R = mulberry(i + 120);
  return card(.03, .024, SET_U * 1.8, (x, W, H) => {
    for (let k = 0; k < 6; k++) { const bx = W * (.1 + k * .15), ty = H * (.15 + R() * .3); x.beginPath(); x.moveTo(bx, H); x.quadraticCurveTo(bx + wob(R, 10), H * .6, bx, ty); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#4a8a3a'; x.stroke();
      const col = ['#e8512a', '#f2c744', '#f49ac1', '#fffdf6'][(R() * 4) | 0]; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; x.beginPath(); x.arc(bx + Math.cos(a) * 9, ty + Math.sin(a) * 9, 7.5, 0, TAU); sh(x, col, 2.5); } x.beginPath(); x.arc(bx, ty, 5, 0, TAU); sh(x, '#f6b53a', 2); }
  }, { border: 4, pad: 10 });
}
export function haystack() {
  return card(.05, .04, SET_U * 1.6, (x, W, H) => { x.beginPath(); x.moveTo(0, H); x.bezierCurveTo(0, H * .3, W * .3, 0, W * .5, 0); x.bezierCurveTo(W * .7, 0, W, H * .3, W, H); x.closePath(); sh(x, '#e0bf6a', LW); for (let k = 0; k < 14; k++) { x.beginPath(); x.moveTo(W * (.08 + (k * .067) % .85), H * (.95 - (k * .13) % .8)); x.lineTo(W * (.12 + (k * .067) % .85), H * (.85 - (k * .13) % .8)); x.lineWidth = 3; x.strokeStyle = 'rgba(120,80,20,.6)'; x.stroke(); } }, { border: 5, pad: 14 });
}
