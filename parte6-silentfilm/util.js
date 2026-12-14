// small helpers shared by the shots
import { mixPose } from './engine/figure.js';
export const FW = 1080, FH = 1440;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const eo = x => 1 - Math.pow(1 - clamp(x), 3);
export const ei = x => { x = clamp(x); return x * x * x; };
export const seg = (x, a, b) => clamp((x - a) / (b - a));
export const lin = x => clamp(x);
const clonePose = p => mixPose(p, p, 0);
export { clonePose };
// poses between keyframes: keys [[sec, pose | fn(sec)]], eased blends
export function poseAt(b, keys, ease = ss) {
  const val = v => typeof v === 'function' ? v(b) : v;
  if (b <= keys[0][0]) return clonePose(val(keys[0][1]));
  for (let i = 1; i < keys.length; i++) if (b < keys[i][0]) {
    const [b0, A] = keys[i - 1], [b1, B] = keys[i];
    return mixPose(val(A), val(B), ease((b - b0) / (b1 - b0)));
  }
  return clonePose(val(keys[keys.length - 1][1]));
}
export function numAt(b, keys, ease = ss) {
  if (b <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (b < keys[i][0]) { const [b0, a] = keys[i - 1], [b1, c] = keys[i]; return lerp(a, c, ease((b - b0) / (b1 - b0))); }
  return keys[keys.length - 1][1];
}
// camera: zoom k about (fx, fy) in film coords, then shift (dx, dy)
export function camera(g, fx, fy, k, dx = 0, dy = 0) {
  g.translate(FW / 2 + dx, FH / 2 + dy); g.scale(k, k); g.translate(-fx, -fy);
}
