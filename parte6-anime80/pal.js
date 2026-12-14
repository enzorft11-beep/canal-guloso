// Colour models (色指定) per character, daylight; other times of day derived by multiplying lit / shade / line separately.
// Skin is set by hand per light (multiplying turns faces pink).
import { hex } from './cel.js';

const SKIN = { f: '#d9a37a', s: '#a8694f', h: '#f1c9a2', l: '#4e2618' };
const COMMON = {
  skin: SKIN, blush: '#d9786a', lash: '#24140e', white_eye: '#fbf6ee', mouth: '#8a3a3a',
  eye: { f: '#6a4026', s: '#3a2012', h: '#c08a58', l: '#1e0e06' },
  gold: { f: '#e8bf6a', s: '#a87a30', h: '#fff0b8', l: '#4d3210' },
  stone: { f: '#b9a48a', s: '#7e6a58', h: '#e6d8c2', l: '#3c2e26' },
  wood: { f: '#8a5a36', s: '#5a3820', h: '#c08a5a', l: '#2a1608' },
  tent: { f: '#7a5a46', s: '#4e382c', h: '#a88468', l: '#24160e' },
  wool: { f: '#efe6d6', s: '#bdb0a0', h: '#ffffff', l: '#5a4c40' },
  fire: { f: '#ffb84a', s: '#ff6a2a', h: '#fff4c0', l: '#8a2a10' },
};
export const WHO = {
  abrao: { ...COMMON,
    hair: { f: '#ece8e2', s: '#b8b2b4', h: '#ffffff', l: '#5a5060' },
    beard: { f: '#eeeae4', s: '#bab2b0', h: '#ffffff', l: '#5a5060' },
    lash: '#4a3a3a',
    robe: { f: '#e9dfc9', s: '#b5a68e', h: '#fff8e8', l: '#4e4232' },
    mantle: { f: '#5b6f9e', s: '#3a4a74', h: '#8ea2cc', l: '#1c2442' },
    sash: { f: '#e8bf6a', s: '#a87a30', h: '#fff0b8', l: '#4d3210' } },
  sarai: { ...COMMON,
    hair: { f: '#3a2420', s: '#22120e', h: '#7a5040', l: '#1a0a08' },
    robe: { f: '#7a4e6e', s: '#52304a', h: '#a77898', l: '#2a1226' },
    veil: { f: '#c9a6b8', s: '#94708a', h: '#efd8e4', l: '#4a2c40' },
    mantle: { f: '#c9a6b8', s: '#94708a', h: '#efd8e4', l: '#4a2c40' },
    sash: { f: '#d8b46a', s: '#9a7432', h: '#fff0b8', l: '#4d3210' } },
  lo: { ...COMMON,
    hair: { f: '#2e2018', s: '#1a100a', h: '#6a4a36', l: '#120806' },
    beard: { f: '#2e2018', s: '#1a100a', h: '#5a3e2e', l: '#120806' },
    robe: { f: '#6e8a52', s: '#4a6034', h: '#9ab87c', l: '#1e2a12' },
    mantle: { f: '#a88a5a', s: '#7a5e36', h: '#d2b484', l: '#34240e' },
    sash: { f: '#b08a4a', s: '#7a5a28', h: '#e0c080', l: '#3a2408' } },
  povo: { ...COMMON,
    hair: { f: '#2a1c14', s: '#160e08', h: '#5a4030', l: '#0e0604' },
    beard: { f: '#2a1c14', s: '#160e08', h: '#5a4030', l: '#0e0604' },
    robe: { f: '#9a7a5a', s: '#6a5038', h: '#c0a07e', l: '#2c1e10' },
    mantle: { f: '#8a6a4a', s: '#5e4630', h: '#b49270', l: '#261a0e' },
    sash: { f: '#a07a46', s: '#6e5226', h: '#d0aa70', l: '#30200a' } },
  cana: { ...COMMON,
    hair: { f: '#1e1410', s: '#100a06', h: '#4a3426', l: '#080402' },
    beard: { f: '#1e1410', s: '#100a06', h: '#4a3426', l: '#080402' },
    robe: { f: '#a8503a', s: '#743426', h: '#d07a5e', l: '#341208' },
    mantle: { f: '#c88a3a', s: '#8e5e22', h: '#ecb866', l: '#3a2408' },
    sash: { f: '#3a6a7a', s: '#244a56', h: '#6a9aaa', l: '#0e2028' } },
};

const mul = (c, m) => { const v = hex(c); return '#' + v.map((x, i) => Math.max(0, Math.min(255, Math.round(x * m[i]))).toString(16).padStart(2, '0')).join(''); };
export const LIGHTS = {
  day: { lit: [1, 1, 1], shade: [1, 1, 1], line: [1, 1, 1] },
  night: { lit: [.66, .7, .98], shade: [.42, .44, .82], line: [.7, .66, 1.05] },
  dawn: { lit: [.98, .88, .92], shade: [.72, .6, .82], line: [.9, .78, .9] },
  dusk: { lit: [1.08, .86, .66], shade: [.74, .5, .56], line: [.9, .66, .6] },
  dry: { lit: [1.06, 1.02, .9], shade: [.86, .78, .72], line: [.9, .84, .8] },
  holy: { lit: [1.08, 1.02, .86], shade: [.62, .58, .86], line: [.8, .72, .9] },
  sil: { lit: [.18, .14, .26], shade: [.12, .09, .2], line: [.26, .18, .4] },
};
const SKINS = {
  night: { f: '#a8826e', s: '#5e4866', h: '#d0a890' },
  holy: { f: '#e8b888', s: '#8a6a8e', h: '#fff0d0' },
  sil: { f: '#3a2232', s: '#24141e', h: '#5a3a46' },
};
const cache = {};
export function pal(who, light = 'day') {
  const key = who + ':' + light; if (cache[key]) return cache[key];
  const L = LIGHTS[light], out = {};
  for (const [k, v] of Object.entries(WHO[who])) {
    if (typeof v === 'string') { out[k] = mul(v, L.lit); continue; }
    out[k] = {};
    for (const [kk, c] of Object.entries(v)) out[k][kk] = mul(c, kk === 's' ? L.shade : kk === 'l' ? L.line : L.lit);
  }
  if (SKINS[light]) Object.assign(out.skin, SKINS[light]);
  return (cache[key] = out);
}
