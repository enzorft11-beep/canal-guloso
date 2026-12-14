// Configuração compartilhada dos cenários novos: presets de câmera e de luz.
export const X0 = .8;
// [py, pz, ty, tz, fov, aperture, focusMul, keyScale]
export const CP = {
  wide:  [.10, .60, .045, 0, 34, 4, 1, 1.0],
  mid:   [.075, .40, .045, .04, 32, 4, 1, .85],
  close: [.05, .27, .045, .07, 30, 3, 1, .6],
  room:  [.09, .62, .05, .02, 34, 3, 1, .95],
  tall:  [.14, .60, .08, 0, 36, 4, 1, 1.0],
  low:   [.03, .40, .05, .02, 32, 4, 1, .85],
  top:   [.20, .40, .02, .03, 34, 4, 1, .9],
};
const LKI = { night: 0, dusk: 1, dawn: 4, gold: 8, day: 6, noon: 7, sunset: 10, grey: 13 };
// [env, hemiColor, hemiI, keyColor, keyI, exposure, bgI, sat, vignette]
export const LKN = {
  lamp: [.07, '#4a3a6a', .8, '#ffbe70', .95, 1, .03, 1.05, .46],
  tentday: [.35, '#ffe0b0', .6, '#ffd9a0', .9, 1, .2, 1.05, .38],
  desert: [.55, '#fff0d0', .55, '#fff2dc', 1.1, 1, .55, 1.12, .3],
  turq: [.5, '#d8fff8', .6, '#fff6e0', 1.05, 1, .5, 1.15, .3],
  sodom: [.06, '#5a2a60', .75, '#ff8a50', .6, 1, .04, 1.0, .48],
  fire: [.08, '#6a2a40', .7, '#ff7a30', .95, 1, .04, 1.08, .5],
  smoke: [.3, '#b8a8b8', .55, '#ffd0a0', .75, 1, .25, .8, .4],
  flight: [.1, '#4a4aa0', 1.1, '#b8c8ff', .8, 1, .04, 1.0, .45],
  night: [.1, '#3452d0', 1.25, '#ffd9a8', .12, 1, .04, 1, .42],
  nightwarm: [.1, '#3452d0', 1.1, '#ffbe70', .5, 1, .04, 1.02, .44],
  dusk: [.35, '#f0a674', .45, '#ffb872', .8, 1, .35, 1.05, .35],
  dawn: [.3, '#e8a0b0', .45, '#ffd0a0', .75, 1, .25, 1, .36],
  gold: [.4, '#ffe08a', .55, '#ffd36a', 1.05, 1, .35, 1.12, .34],
  day: [.55, '#e0f0ff', .6, '#fff2dc', 1.05, 1, .6, 1.1, .3],
  noon: [.55, '#dbefff', .6, '#fff0d4', 1.0, 1, .55, 1.1, .3],
  sunset: [.3, '#ff9a78', .5, '#ff9a5c', .95, 1, .25, 1.12, .38],
  grey: [.14, '#6a78b0', .5, '#ffc890', .35, 1, .1, .85, .4],
};
export const tufts = (n, x0, x1, z, col, seed = 0) => Array.from({ length: n }, (_, k) => ['tuft', [k + seed, col], x0 + (x1 - x0) * k / Math.max(1, n - 1), z + (k % 2) * .008, { sway: .05 }]);
