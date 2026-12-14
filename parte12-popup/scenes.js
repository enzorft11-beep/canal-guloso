// Parte 12 (Sodoma): bloco 1 = tenda de Abraão (verde, claro, meio-dia); bloco 2 = Sodoma (enorme, gótica, escura, fogo).
import { tufts } from './ns_cfg.js';
const ss = (u) => u * u * (3 - 2 * u);
const BD = (k, s = 1) => ['backdrop', [k, s], 0, -.14];
const GR = '#8cc06a', GRA = 'rgba(40,90,30,.16)', DK = '#3a2a4a', DKA = 'rgba(0,0,0,.2)';
const mamre = [BD('day', 4), ['hillStrip', ['#78b868', 5, .07, 18], 0, -.115], ['hillStrip', ['#58a050', 6, .05, 14], 0, -.08], ['oak', ['green', 7], -.11, -.045, { sway: .012, s: 1.1 }], ['oak', ['green', 9], .15, -.06, { sway: .012, s: 1.0 }], ['tentMain', [.11, .085], .04, -.05], ['bigTent', [.07, .05, '#4c7a54', 5], -.085, -.09], ['bigTent', [.07, .05, '#d6982e', 8], .085, -.09], ['sheepCard', [.3], -.16, .06, { s: .8, sway: .01 }], ['sheepCard', [.6, true], -.14, .075, { s: .8, sway: .01 }], ...tufts(6, -.2, .2, .125, '#58a050', 4)];
const city = (w = .4, h = .22, z = -.115, x = 0, s = 1) => ['gothicCity', [w, h, s], x, z];
const fl = (x, z, s = 1, y = 0) => ['flames', [.07 * s, .08 * s, x * 40 + 3], x, z, { flame: true, y }];
const sm = (x, z, per, off) => ['smoke', [1.2], x, z, { drift: [.015, .06, per, off], y: .1 }];
const fb = (x, per, off, z = -.06, dx = -.07) => ['fireball', [1], x, z, { fall: [dx, -.16, per, off], y: .2 }];
export const NSD = {
  0: { ground: [DK, 1, DKA], look: 'flight', cam: ['wide', .0, .02, .1], stars: true,
    P: [BD('fire', 1), ['mountain', [.4, .12, '#4a2a4a', 3], .08, -.12], city(.26, .15, -.11, -.05), fl(-.1, -.1, .8, .05), fl(-.04, -.105, .7, .04), fl(.0, -.1, .85, .05), sm(-.07, -.11, 3, 0), sm(-.02, -.11, 3.5, 1), fb(.08, 1.4, 0), fb(-.12, 1.8, .6), ...tufts(4, -.15, .15, .12, '#5a4a6a', 2)],
    fire: [-.1, -.05, 1, '#ff8a3a'],
    act: { angel: { x: -.09, z: .09, face: 1, w: 1, mv: [.1, .1, 3.6], arm: [1.2, -.3] }, lo: { x: -.12, z: .085, face: 1, mv: [.06, .1, 3.6] }, lofilha: { x: -.15, z: .09, face: 1, mv: [.03, .1, 3.6] }, lofilha2: { x: -.18, z: .082, face: 1, mv: [.0, .1, 3.6] }, lowife: { x: -.21, z: .088, face: 1, mv: [-.03, .1, 3.6], f: (ts) => ts > 3.7 ? { face: -1, w: 0, eyes: 'open', mouth: 'open' } : {} } } },
  1: { ground: [GR, 2, GRA], look: 'noon', cam: ['wide', -.02, .02, .1],
    P: [...mamre, ['rug', [.09, .05], .04, .02, { flat: true }], ['jars', [2], .1, .07], ['basket', [], -.04, .11], ['woodpile', [], .13, .1], ['dustPuff', [.8], .0, .12, { drift: [.04, .03, 2.4, 0] }]],
    act: { abrao99: { x: .05, z: .035, face: -1, sy: .78, eyes: 'open', staff: 0, arm: [.3, .2] }, angel: { x: -.045, z: .095, face: 1, arm: [.2, -.2] }, angel2: { x: -.015, z: .1, face: 1, arm: [.2, -.2], d: .2 }, angel3: { x: .015, z: .095, face: 1, arm: [.2, -.2], d: .4 } } },
  2: { ground: [GR, 3, GRA], look: 'noon', cam: ['mid', .0, .02, .1],
    P: [BD('day', 8), ['hillStrip', ['#78b868', 5, .07, 18], 0, -.115], ['oak', ['green', 7], .0, -.04, { sway: .012, s: 1.25 }], ['bigTent', [.07, .05, '#4c7a54', 5], -.085, -.09], ['bigTent', [.07, .05, '#d6982e', 8], .09, -.095], ['tentMain', [.11, .085], .12, -.07], ['tableBread', [], .075, .07], ['platter', [], .09, .085], ['basin', [], -.0, .1], ['jars', [3], .13, .08], ['rug', [.12, .06], .02, .01, { flat: true }], ...tufts(5, -.18, .18, .125, '#58a050', 7)],
    act: { abrao99: { x: -.075, z: .09, face: 1, lean: 24, rot: -.32, eyes: 'down', arm: [.8, -.1], staff: 0 }, angel: { x: -.015, z: .09, face: -1, arm: [.2, -.2], d: .2 }, angel2: { x: .02, z: .082, face: -1, arm: [.2, -.2], d: .3 }, angel3: { x: .05, z: .09, face: -1, arm: [.2, -.2], d: .4 }, servo3: { x: -.17, z: .1, face: 1, mv: [-.1, .3, 2.2], arm: [.8, -.1] }, servo4: { x: .2, z: .1, face: -1, mv: [.12, .5, 2.5], arm: [.9, .1] } } },
  3: { ground: ['#b07a48', 4, 'rgba(60,30,10,.16)'], look: 'tentday', cam: ['mid', .0, -.01, .08],
    P: [BD('day', 9), ['oak', ['green', 7], .02, -.07, { sway: .012, s: .8 }], ['bigTent', [.07, .05, '#4c7a54', 5], -.085, -.09], ['bigTent', [.07, .05, '#d6982e', 8], .09, -.095], ['tentMain', [.07, .05], .08, -.1], ['rug', [.15, .08, '#2e6a7a', '#f0cf7a'], 0, .1, { flat: true }], ['curtain', [.09, .22, '#b8452f'], .07, .12, { sway: .03 }], ['curtain', [.09, .22, '#b8452f'], -.09, .12, { sway: .03 }], ['jars', [2], -.1, .11], ['lamp', [], .0, .05, { y: .2, swing: .06 }], ['cushion', ['#8a2a40'], -.05, .12]],
    act: { sara90: { x: -.04, z: .112, face: 1, eyes: 'closed', mouth: 'open', arm: [2.4, .3], f: (ts, tg) => ({ rot: .03 * Math.sin(tg * 14) }) }, abrao99: { x: .03, z: -.03, face: -1, sy: .8, arm: [.3, .2] }, angel: { x: -.03, z: -.025, face: 1 }, angel2: { x: .0, z: -.03, face: 1 }, angel3: { x: .015, z: -.02, face: 1 } } },
  4: { ground: ['#7a6a50', 5, 'rgba(60,40,20,.2)'], look: 'sodom', cam: ['wide', -.03, .03, .1], stars: true,
    P: [BD('purple', 3), city(.4, .24, -.12, .08), city(.22, .14, -.095, .12, 2), ['mountain', [.35, .1, '#6a4a6a', 2], -.08, -.08], ['altarHill', [], -.07, -.02, { s: 1.2 }], ['rockBig', [3, '#8a7a8a'], .02, -.01, { s: .6 }], sm(.06, -.11, 3, 0), sm(.12, -.11, 3.5, 1), sm(.1, -.11, 4, 2), fl(.03, -.1, .8, .02), ...tufts(3, -.16, -.02, .12, '#6a6a4a', 4)],
    fire: [.08, -.05, .5, '#ff7a3a'],
    act: { abrao99: { x: -.1, z: .085, face: 1, arm: [.2, .0], staff: 1 }, angel: { x: -.06, z: .09, face: 1, arm: [.9, -.1], d: .2 }, angel2: { x: -.025, z: .085, face: 1, d: .3 }, angel3: { x: .01, z: .09, face: 1, d: .4 } } },
  5: { ground: ['#7a6a50', 5, 'rgba(60,40,20,.2)'], look: 'dusk', cam: ['mid', -.0, .0, .1], stars: true,
    P: [BD('purple', 4), city(.4, .2, -.12, .1), ['mountain', [.35, .1, '#6a4a6a', 2], -.08, -.08], ['textCard', ['50', 90], -.05, .0, { at: .9, out: 2.0, y: .115, rise: [.9, 1.8, -.04] }], ['textCard', ['40', 90], -.05, .0, { at: 1.9, out: 3.0, y: .115, rise: [1.9, 2.8, -.04] }], ['textCard', ['20', 90], -.05, .0, { at: 2.9, out: 4.0, y: .115, rise: [2.9, 3.8, -.04] }], ['textCard', ['10', 90], -.05, .0, { at: 3.9, y: .115, rise: [3.9, 4.6, -.04] }], ...tufts(3, -.16, .0, .12, '#6a6a4a', 4)],
    act: { abrao99: { x: -.04, z: .09, view: 'front', eyes: 'up', arm: [.6, .5], mouth: 'open' }, angel: { x: .0, z: .08, face: 1, w: 1, mv: [.17, .3, 4.5], arm: [.2, -.2] }, angel2: { x: -.025, z: .088, face: 1, w: 1, mv: [.145, .5, 4.7], arm: [.2, -.2] } }, god: [-.04, .3, .8, .5, 3] },
  6: { ground: ['#7a6a50', 5, 'rgba(60,40,20,.2)'], look: 'dusk', cam: ['wide', -.02, .03, .1], stars: true,
    P: [BD('purple', 5), city(.3, .15, -.1, .07), ['mountain', [.35, .1, '#6a4a6a', 2], -.1, -.08], ['textCard', ['10', 140, '#fff6c8', '#b8862a'], .035, -.05, { at: .8, y: .1 }], ...tufts(3, -.14, .0, .12, '#6a6a4a', 4)],
    act: { abrao99: { x: -.07, z: .09, view: 'back', arm: [.3, .2], staff: 1 } }, god: [.06, .3, 1, .3, 2] },
  7: { ground: [DK, 6, DKA], look: 'sodom', cam: ['wide', -.01, .02, .1], stars: true,
    P: [BD('sunset', 6), ['gothicCity', [.4, .2, 3], 0, -.125], ['sodomGate', [.15, .15], .0, -.05], ['torch', [], -.065, -.03, { flame: true }], ['torch', [], .065, -.03, { flame: true }], ['animalCard', ['donkey', 0, false], .14, .05], ['basket', [], .15, .09], ['crowd', [2, 4], -.14, .03, { s: .8 }]],
    fire: [-.065, -.03, .5, '#ffa040'],
    act: { homem: { x: -.045, z: -.035, y: .07, face: 1, arm: [.2, -.1], eyes: 'open' }, homem2: { x: .045, z: -.04, y: .07, face: -1, arm: [.2, -.1] }, mulher: { x: .12, z: .075, face: -1 }, lo: { x: -.065, z: .09, face: 1, sy: .76, arm: [.3, -.2], f: (ts) => ts > 2.6 ? { sy: 1, arm: [1.0, -.2] } : {} }, angel: { x: .12, z: .095, face: -1, w: 1, mv: [-.02, .2, 2.6], arm: [.2, -.2] }, angel2: { x: .15, z: .1, face: -1, w: 1, mv: [.01, .35, 2.7], arm: [.2, -.2] } } },
  8: { ground: [DK, 7, DKA], look: 'fire', cam: ['mid', -.02, .02, .1], pulse: [.7, 14], 
    P: [BD('fire', 7), ['gothicCity', [.4, .22, 5], 0, -.125], fl(-.1, -.1, 1.2, .05), fl(.12, -.1, 1.3, .05), ['house', [.1, .09, true, '#8a7a9a', 3], .07, -.03], ['torch', [], -.08, -.02, { flame: true }], ['crowd', [7, 3], -.065, .085, { s: .7, mv: [-.1, .085, 3.2, 3.8], shake: .0008 }]],
    fire: [-.08, -.02, .8, '#ff8a3a'], god: [.07, 0, 1.4, 2.6, 3.2],
    act: { lo: { x: .05, z: .02, face: -1, arm: [.3, -.2], eyes: 'open' } } },
  9: { ground: ['#5a4a60', 8, DKA], look: 'lamp', cam: ['room', .0, .02, .1],
    P: [['roomInterior', [.27, .2, '#7a6a8a'], 0, -.07], ['rug', [.15, .08, '#5a2a60', '#d9a43a'], .0, .1, { flat: true }], ['lamp', [], .0, .02, { y: .17, swing: .05 }], ['tableBread', [], -.1, .04], ['jars', [2], .12, -.03], ['curtain', [.06, .2, '#5a2a60'], .15, .12, { sway: .03 }]],
    fire: [0, .03, .7, '#ffbe70'],
    act: { angel: { x: -.075, z: .09, face: 1, arm: [.9, -.1], mouth: 'open' }, angel2: { x: -.04, z: .085, face: 1, d: .2 }, lo: { x: -.0, z: .09, face: -1, arm: [.3, -.2], eyes: 'open' }, lowife: { x: .04, z: .07, face: -1, arm: [1.3, 1.2], eyes: 'open', mouth: 'open', d: .3 }, lofilha: { x: .07, z: .08, face: -1, arm: [1.3, 1.2], d: .4 }, lofilha2: { x: .095, z: .075, face: -1, arm: [1.3, 1.2], d: .5 } } },
  10: { ground: [DK, 9, DKA], look: 'fire', cam: ['wide', -.0, .05, .1],
    P: [BD('smokey', 9), ['gothicCity', [.4, .2, 7], 0, -.125], ['sodomGate', [.13, .13], .1, -.06], fl(-.1, -.1, 1.1, .05), sm(-.05, -.11, 3, 0), sm(.0, -.11, 3.4, 1), ['torch', [], -.01, -.03, { flame: true }]],
    fire: [-.01, -.03, .6, '#ff9a4a'],
    act: { angel: { x: -.06, z: .09, face: 1, w: 1, mv: [.08, .1, 4.6], arm: [1.1, -.9] }, lo: { x: -.1, z: .088, face: 1, w: 1, mv: [.04, .1, 4.6], arm: [.2, 1.0] }, lowife: { x: -.135, z: .09, face: 1, w: 1, mv: [.005, .1, 4.6], arm: [.2, 1.0] }, lofilha: { x: -.165, z: .088, face: 1, w: 1, mv: [-.03, .1, 4.6] }, angel2: { x: -.195, z: .092, face: 1, w: 1, mv: [-.06, .1, 4.6], arm: [1.0, -.8] }, lofilha2: { x: -.225, z: .09, face: 1, w: 1, mv: [-.09, .1, 4.6] } } },
  11: { ground: ['#3a3a5a', 10, DKA], look: 'flight', cam: ['wide', -.0, .0, .1], stars: true,
    P: [BD('night', 11), ['mountain', [.4, .16, '#5a5a9a', 4], .05, -.11], fl(-.17, -.12, .8, .03), sm(-.17, -.12, 3, 0), ['bigStar', [], .12, -.09, { y: .17, at: .5 }], ...tufts(5, -.16, .16, .12, '#4a5a6a', 6)],
    fire: [-.17, -.1, .5, '#ff7a3a'],
    act: { angel: { x: .095, z: .09, face: 1, arm: [1.55, -.1], mouth: 'open' }, angel2: { x: .125, z: .085, face: 1, arm: [1.55, -.1], d: .2 }, lo: { x: -.15, z: .09, face: 1, w: 1, mv: [.07, .0, 3.4] }, lofilha: { x: -.18, z: .085, face: 1, w: 1, mv: [.04, .0, 3.4] }, lowife: { x: -.21, z: .09, face: 1, w: 1, mv: [.01, .0, 3.4] }, lofilha2: { x: -.24, z: .085, face: 1, w: 1, mv: [-.02, .0, 3.4] } } },
  12: { ground: [DK, 11, DKA], look: 'fire', cam: ['tall', .0, .01, .1], pulse: [.9, 9],
    P: [BD('fire', 12), ['gothicCity', [.14, .22, 21], -.1, -.11, { topple: [1.0, 2.6, -.9] }], ['gothicCity', [.14, .22, 22], .0, -.115, { topple: [1.8, 3.3, .9] }], ['gothicCity', [.14, .22, 23], .1, -.11, { topple: [2.4, 3.9, -.8] }], fb(-.1, .9, 0, -.04, .08), fb(.0, 1.1, .3, -.03, -.08), fb(.1, 1.0, .6, -.05, -.07), fb(.05, 1.3, .2, .0, -.1), fb(-.05, 1.2, .8, .02, .1), ['burst', [1.2], -.08, -.02, { at: 1.0, out: 1.6, y: .03 }], ['burst', [1.5], .02, -.02, { at: 1.9, out: 2.6, y: .04 }], ['burst', [1.3], .1, -.02, { at: 2.6, out: 3.3, y: .03 }], fl(-.12, -.04, 1.4, .0), fl(.05, -.04, 1.3, .0), sm(-.05, -.05, 2.4, 0), sm(.08, -.05, 2.8, 1)],
    fire: [0, .0, 1.2, '#ff7a2a'], act: {} },
  13: { ground: [DK, 12, DKA], look: 'fire', cam: ['mid', -.045, -.035, .1],
    P: [BD('fire', 13), ['gothicCity', [.4, .22, 9], -.1, -.12], fl(-.14, -.1, .8, .05), fl(-.08, -.11, .7, .05), fl(-.02, -.1, .9, .05), sm(-.1, -.11, 3, 0), sm(-.04, -.11, 3.6, 1.2), ['sparkleStar', [0], -.04, .1, { at: 3.9, y: .06, bob: .004 }], ['sparkleStar', [1], -.065, .1, { at: 4.1, y: .03, bob: .004 }], ['sparkleStar', [2], -.025, .1, { at: 4.3, y: .075, bob: .004 }]],
    fire: [-.1, -.05, .9, '#ff8a3a'],
    act: { lowife: { x: -.045, z: .09, face: -1, eyes: 'open', arm: [.3, .2], mouth: 'open', out: 3.9 }, sal: { x: -.045, z: .095, face: -1, arm: [.3, .2], f: (ts) => ({ sy: .001 + ss(Math.min(1, Math.max(0, (ts - 2.0) / 1.8))) }) }, lo: { x: -.02, z: .085, face: 1, w: 1, mv: [.2, .2, 6], arm: [.2, -.2] }, lofilha: { x: -.0, z: .088, face: 1, w: 1, mv: [.22, .3, 6] }, lofilha2: { x: .02, z: .082, face: 1, w: 1, mv: [.24, .4, 6] } } },
  14: { look: 'night', cam: ['mid', 0, 0], P: [], act: {} },
  15: { look: 'night', cam: ['mid', 0, 0], P: [], act: {} },
};
