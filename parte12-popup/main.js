// Abrão (Da Criação à Cruz, Parte 6) em livro pop-up de papel: three.js + Canvas2D, tudo em código. Vertical 1080x1920.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makePost } from '/core/three/post.js';
import { clamp, lerp, seg, ss, eio, eo, back, TAU, mulberry, track, monotone } from './lib.js';
import { cv, finishCut } from './paper.js';
import * as A from './art.js';
import { DUR, T0, DURS, ODURS, OT0, KIND, OV, sceneAt, MAP, OFF } from './story.js';
const PART = 12;
import * as HUD from './hud.js';
import * as N from './ns_art.js';
import { NSD } from './scenes.js';
import { X0, CP, LKN } from './ns_cfg.js';

const qs = new URLSearchParams(location.search);
const W = innerWidth, H = innerHeight, SC = W / 1080;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OX = ovc.getContext('2d');
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, W / H, .004, 30);
const post = makePost(renderer, scene, cam, W, H, { ssaa: 1 }); post.dof.maxCoc = 16; post.bloom.strength = .22;

await Promise.all(['600 40px Fredoka', '500 40px Fredoka', '40px "Lilita One"', 'italic 40px "IM Fell English"'].map(f => document.fonts.load(f, 'ÃÇÊÃOÂ·ãçéõ')));
const hdr = await new RGBELoader().loadAsync('assets/lythwood_lounge_2k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = hdr; scene.background = hdr; scene.backgroundBlurriness = .3; scene.backgroundRotation.set(0, 2.3, 0); scene.environmentRotation.set(0, 2.3, 0);

// ---------- paper cards (flat cut-outs: art in front, plain paper behind, silhouette shadow) ----------
const texOf = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const mcache = new Map();
function mats(tex, backCol = '#efe8da') {
  const k = tex.uuid + backCol; if (mcache.has(k)) return mcache.get(k);
  const front = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, alphaToCoverage: true, roughness: .88 });
  const bk = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, alphaToCoverage: true, roughness: .92, side: THREE.BackSide });
  const bc = new THREE.Color(backCol);
  bk.onBeforeCompile = s => { s.uniforms.backCol = { value: bc }; s.fragmentShader = 'uniform vec3 backCol;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = backCol;'); };
  bk.customProgramCacheKey = () => 'paperback';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5, side: THREE.DoubleSide });
  const r = { front, back: bk, depth }; mcache.set(k, r); return r;
}
function cutMesh(item, o = {}) {
  const tex = o.tex || texOf(item.c), s = o.s ?? 1, w = item.w * s, h = item.h * s;
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(w * (.5 - item.ax), h * (.5 - item.ay), 0);
  const m = mats(tex, o.backCol);
  const f = new THREE.Mesh(geo, m.front), b = new THREE.Mesh(geo, m.back);
  f.castShadow = o.shadow ?? true; f.customDepthMaterial = m.depth; f.receiveShadow = true; b.receiveShadow = true;
  const g = new THREE.Group(); g.add(f, b); g.userData = { front: f, back: b, tex, h, w }; return g;
}
const addMat = (map, col) => new THREE.MeshBasicMaterial({ map, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

// ---------- real world: desk, lamp, cup, pencil ----------
const gl = new GLTFLoader();
const wt = n => { const t = new THREE.TextureLoader().load(`assets/walnut_${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.4, 1.2); t.anisotropy = 8; return t; };
const wdiff = wt('diff'); wdiff.colorSpace = THREE.SRGBColorSpace;
const desk = new THREE.Mesh(new THREE.BoxGeometry(4.2, .04, 1.9), new THREE.MeshStandardMaterial({ map: wdiff, normalMap: wt('nor'), roughnessMap: wt('rough'), color: '#c9a88a', envMapIntensity: .8 }));
desk.position.set(.85, -.0105 - .02, .1); desk.receiveShadow = true; scene.add(desk);
async function prop(name, x, z, s, ry) { const m = (await gl.loadAsync(`assets/${name}/${name}.gltf`)).scene; m.position.set(x, -.0105, z); m.scale.setScalar(s); m.rotation.y = ry; m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(m); return m; }
const lamp = await prop('desk_lamp_arm_01', -.3, -.34, .5, .6);
lamp.traverse(o => { if (o.isMesh && o.material.name.includes('light')) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd9a0'); o.material.emissiveIntensity = 5; } });
const tea = await prop('tea_set_01', 0, 0, 1, 0);
{ const keep = { tea_set_01_cup_small_01: [1.05, -.34, 2.2], tea_set_01_saucer_circular_04: [1.05, -.34, 0], tea_set_01_teapot_01: [.82, -.42, .5], tea_set_01_teapot_01_lid: [.82, -.42, .5] };
  const dead = []; tea.traverse(o => { if (!o.name.startsWith('tea_set_01_')) return; const k = keep[o.name]; if (!k) dead.push(o); else { o.position.x = k[0]; o.position.z = k[1]; o.rotation.y = k[2]; } });
  dead.forEach(o => o.parent && o.parent.remove(o)); tea.position.set(0, -.0105, 0); }
{ const g = new THREE.Group(); const mk = (geo, col, m = 0, r = .6) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: m })); o.castShadow = o.receiveShadow = true; return o; };
  const body = mk(new THREE.CylinderGeometry(.0038, .0038, .15, 6), '#f2b632'), wood = mk(new THREE.CylinderGeometry(.0038, .0008, .018, 6), '#e8c79a'), lead = mk(new THREE.CylinderGeometry(.0008, .0001, .004, 6), '#333'), eras = mk(new THREE.CylinderGeometry(.0039, .0039, .01, 12), '#e88a8a');
  wood.position.y = .084; lead.position.y = .095; eras.position.y = -.092; g.add(body, wood, lead, eras); g.rotation.set(0, .08, Math.PI / 2); g.position.set(.2, -.0105 + .0038, .205); scene.add(g); }

// ---------- the long concertina book ----------
const stage = new THREE.Group(); scene.add(stage);
const ST = { A: 0, B: .4, C: .8, D: 1.2, E: 1.6 }, STK = Object.keys(ST);
{ const cover = new THREE.Mesh(new THREE.BoxGeometry(2.1, .006, .34), new THREE.MeshStandardMaterial({ color: '#7a2f2a', roughness: .85 })); cover.position.set(.8, -.0075, 0); cover.receiveShadow = cover.castShadow = true; scene.add(cover);
  const blk = new THREE.Mesh(new THREE.BoxGeometry(2.0, .0035, .31), new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: .9 })); blk.position.set(.8, -.0028, 0); blk.receiveShadow = true; scene.add(blk); }
const PAGES = [];
const PK = { A: 'dusk', B: 'dusk', C: 'day', D: 'sunset', E: 'bone' };
STK.forEach((k, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(A.PAGE_W, A.PAGE_D), new THREE.MeshStandardMaterial({ map: texOf(A.pageTex(i, PK[k])), roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(ST[k], .0002, 0); m.receiveShadow = true; scene.add(m); PAGES.push(m); });
// page-colour swaps on each page are done by crossfading two page tops; pages keep a fixed hue family (one family per spread)

// ---------- set pieces ----------
const UP = { A: -9, B: 17.3, C: 39.2, D: 53.6, E: 64.4 }, FOLD = { D: 66.5 };
const pieces = [];
let rankN = 0;
function add(st, item, dx, z, o = {}) {
  const m = cutMesh(item, { s: o.s ?? 1, backCol: o.backCol }); const piv = new THREE.Group(); piv.add(m); stage.add(piv);
  const p = { st, item, piv, mesh: m, x: ST[st] + dx, z, y: o.y ?? 0, delay: clamp((z + .15) / .3, 0, 1) * .55 + (o.d ?? 0), show: o.show, sway: o.sway ?? 0, rank: rankN++, always: o.always, lie: o.lie ?? 1, fn: o.fn, ph: Math.random() * 6, h: item.h * (o.s ?? 1), grow: o.grow };
  piv.position.set(p.x, p.y, z); pieces.push(p); return p;
}
const bdSky = (k, st, w, seed) => { const p = add(st, A.backdrop(k, seed), 0, -.14, { show: w }); return p; };
// A: Harã
add('A', A.backdrop('night', 1), 0, -.14, { show: [[0, 5.45], [76.3, 99, 0]] });
add('A', A.backdrop('dusk', 2), 0, -.1405, { show: [[5.45, 10.9]] });
add('A', A.backdrop('morning', 3), 0, -.1405, { show: [[10.9, 38.4]] });
add('A', A.hillStrip('#a98763', 4, .07), 0, -.115);
add('A', A.wall(.2, .05), -.01, -.09); add('A', A.house(.09, .075, true, '#d9b98a', 1), -.125, -.06); add('A', A.house(.075, .06, false, '#cfae7c', 2), .14, -.07);
add('A', A.palm(.12), -.17, -.04, { sway: .03 }); add('A', A.palm(.1), .17, -.08, { sway: .03 }); add('A', A.well(), .05, -.03);
for (let i = 0; i < 5; i++) add('A', A.tuft(i), -.16 + i * .08, .12 + (i % 2) * .01, { sway: .05 });
// B: o céu das estrelas
add('B', A.backdrop('night', 5), 0, -.14, { show: [[0, 28.9]] });
add('B', A.backdrop('dawn', 6), 0, -.1405, { show: [[28.2, 99, .9]] });
add('B', A.hillStrip('#9a7a5c', 7, .06), 0, -.115);
add('B', A.tent(.07, .045, '#c9a26a'), -.1, -.07); add('B', A.rockBig(2, '#a79a88'), .14, -.07);
for (let i = 0; i < 4; i++) add('B', A.tuft(i + 6), -.15 + i * .1, .12, { sway: .05 });
// C: Siquém
add('C', A.backdrop('day', 8), 0, -.14, { show: [[0, 50.5]] });
add('C', A.backdrop('gold', 9), 0, -.1405, { show: [[50.5, 99, 1.0]] });
add('C', A.hillStrip('#78b868', 10, .07), 0, -.115); add('C', A.hillStrip('#58a050', 11, .05), 0, -.075, { d: .05 });
const babel = add('C', A.babel(), .13, -.125, { show: [[0, 99]] });
add('C', A.oak('green', 12), .05, -.04, { sway: .012 }); add('C', A.tent(.07, .045, '#c23b2e'), -.13, -.08);
for (let i = 0; i < 5; i++) add('C', A.tuft(i + 12), -.17 + i * .085, .125 + (i % 2) * .008, { sway: .05 });
// D: Betel
add('D', A.backdrop('sunset', 13), 0, -.14);
add('D', A.hillStrip('#9a6a5a', 14, .07), 0, -.115); add('D', A.rockBig(4, '#9f8f80'), -.08, -.075); add('D', A.rockBig(5, '#b0a290'), .12, -.09, { s: 1.15 });
add('D', A.olive(), .07, -.05, { sway: .02 }); const altarP = add('D', A.altar(1.4), 0, .015, { s: 1.35 });
for (let i = 0; i < 4; i++) add('D', A.tuft(i + 20, '#8a9f50'), -.15 + i * .1, .12, { sway: .05 });
// E: a fome
add('E', A.backdrop('bone', 15), 0, -.14, { show: [[0, 70.86]] });
add('E', A.backdrop('grey', 16), 0, -.1405, { show: [[70.86, 99, 0]] });
add('E', A.hillStrip('#cdb48a', 17, .07, 20), 0, -.115); add('E', A.hillStrip('#b99c74', 18, .05, 16), 0, -.075);
add('E', A.oak('bare', 19), -.03, -.045, { sway: .006 }); add('E', A.signpost(), .0, -.03);
for (let i = 0; i < 6; i++) add('E', A.dryBush(i), -.17 + i * .07, .1 + (i % 3) * .012);

// ---------- cenário detalhado (extra): adereços novos espalhados pelas páginas; PARTE escolhe o que é próprio de cada história ----------
{ const R2 = mulberry(PART * 13 + 5), P = PART;
  const sheepAt = (st, dx, z, n) => { for (let k = 0; k < n; k++) add(st, A.sheepCard((k * .31) % 1, k % 2 === 0), dx + k * .026 + (R2() - .5) * .01, z + (k % 2) * .012, { s: .75, sway: .01 }); };
  // páginas verdes (A,B,C,D): flores, cerca, vasos, ciprestes e um rebanho; E (fome) fica seca
  for (const st of ['A', 'B', 'C', 'D']) { for (let k = 0; k < 4; k++) add(st, A.flowers(k + (P * 7)), -.16 + k * .11 + (R2() - .5) * .03, .13 + (k % 2) * .008, { sway: .05 }); }
  add('A', A.fence(.12), -.1, -.02); add('A', A.jars(1), .1, .02); add('A', A.haystack(), .17, -.03); sheepAt('A', -.03, .03, 4);
  add('B', A.cypress(.12, 3), -.18, -.06); add('B', A.fence(.1), .1, -.03); add('B', A.jars(2), -.13, .03);
  add('C', A.cypress(.13, 4), -.19, -.07); add('C', A.cypress(.1, 5), .19, -.06); add('C', A.fence(.12), -.06, -.035); sheepAt('C', -.17, .035, 5); add('C', A.haystack(), .08, -.02);
  add('D', A.cypress(.12, 6), .18, -.06); add('D', A.cypress(.09, 7), -.2, -.065); add('D', A.jars(3), .13, .03); add('D', A.fence(.1), -.13, -.03);
  add('E', A.haystack(), -.15, -.04); add('E', A.jars(4), .16, .03); add('E', A.fence(.1), .12, -.02);
  if (P === 8) {   // Gn 13: o vale do Jordão verde e a cidade de Sodoma ao fundo
    add('B', A.river(.36, .05), .02, -.085); add('C', A.river(.36, .05), 0, -.1); add('C', A.cityline(.3, .1, 3), .06, -.128, { s: .9 }); add('A', A.cityline(.26, .09, 8), .03, -.128, { s: .8 });
    add('B', A.bigTent(.1, .07, '#b8452f', 3), .08, -.06); add('A', A.bigTent(.09, .065, '#4c7a54', 5), -.15, -.055); add('E', A.cityline(.28, .09, 11), .02, -.125, { s: .75 }); add('D', A.river(.34, .05), .0, -.095);
  }
  if (P === 9) {   // Gn 14: acampamento, estandartes dos reis (sem armas) e a mesa de Melquisedeque
    add('A', A.banner('#c23b2e', 1), -.12, -.07); add('A', A.banner('#3b6fb0', 2), .14, -.07); add('B', A.banner('#7a3b9a', 3), -.14, -.07); add('B', A.banner('#2e8a5a', 4), .15, -.07);
    add('B', A.bigTent(.1, .07, '#b8452f', 6), .02, -.06); add('B', A.campfire(), -.05, .06); add('C', A.bigTent(.1, .07, '#3b6fb0', 7), .1, -.065); add('A', A.bigTent(.09, .065, '#d6982e', 8), .02, -.055);
    add('D', A.tableBread(), -.1, .045); add('D', A.banner('#e6c15a', 5), .15, -.07); add('E', A.bigTent(.09, .065, '#6a6a7a', 9), -.02, -.06); add('C', A.cityline(.26, .09, 4), -.02, -.128, { s: .8 });
  }
  if (P === 12) { add('A', A.bigTent(.1, .07, '#d6982e', 2), .06, -.06); add('C', A.cityline(.3, .1, 3), .05, -.128, { s: .9 }); add('D', A.cityline(.3, .1, 6), .0, -.128, { s: .9 }); add('E', A.cityline(.28, .09, 11), .02, -.125, { s: .8 }); add('B', A.campfire(), .1, .06); }
  if (P === 10) {  // Gn 15: acampamento de noite, fogueira, tocha da aliança
    add('A', A.bigTent(.1, .07, '#5a4a8a', 2), .02, -.06); add('A', A.campfire(), -.08, .06); add('B', A.bigTent(.11, .075, '#b8452f', 4), .05, -.06); add('B', A.campfire(), -.1, .065);
    add('C', A.bigTent(.09, .065, '#4c7a54', 6), .12, -.065); add('D', A.campfire(), .1, .06); add('D', A.bigTent(.09, .065, '#d6982e', 8), -.12, -.06); add('C', A.river(.34, .05), -.02, -.1);
  }
}
// stars hanging on threads (B)
const stars = [], R0 = mulberry(31);
for (let i = 0; i < 18; i++) {
  const it = A.starCard(i, i === 0), x = (R0() - .5) * .34, y = .055 + R0() * .08, z = -.12 + R0() * .13;
  const piv = new THREE.Group(); stage.add(piv); piv.position.set(ST.B + x, .3, z);
  const m = cutMesh(it, {}); m.position.y = -(.3 - y); piv.add(m);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(.00018, .00018, .3 - y, 5), new THREE.MeshStandardMaterial({ color: '#6b5a4a' })); th.position.y = -(.3 - y) / 2; th.castShadow = true; piv.add(th);
  const fr = m.userData.front.material; fr.emissive = new THREE.Color('#ffd25a'); fr.emissiveMap = m.userData.tex; fr.emissiveIntensity = 0;
  stars.push({ piv, fr, i, t0: 19.6 + R0() * 4.8 + i * .05 });
}
const stones = [0, 1, 2, 3].map(k => { const m = cutMesh(A.stone(k)); stage.add(m); return m; });
// sun on a stick (S6) and light rays (God as light only)
const sunP = cutMesh(A.sunStick(), { shadow: false }); stage.add(sunP);
const rays = []; for (let i = 0; i < 7; i++) { const it = A.ray(i), m = cutMesh(it, { shadow: false }); m.userData.front.material = addMat(texOf(it.c), new THREE.Color(1.5, 1.2, .6)); m.userData.front.castShadow = false; m.userData.back.visible = false; const piv = new THREE.Group(); piv.add(m); stage.add(piv); rays.push({ piv, m, i }); }
// actors
const ACT = {}; const FWm = 520 / A.PXM, FHm = 700 / A.PXM;
const fcache = new Map();
function figItem(name, pose, mirror) {
  const key = name + JSON.stringify(pose) + mirror; if (fcache.has(key)) return fcache.get(key);
  let c = A.drawFigure(name, pose); if (mirror) { const d = cv(c.width, c.height), y = d.getContext('2d'); y.translate(c.width, 0); y.scale(-1, 1); y.drawImage(c, 0, 0); c = d; }
  const o = finishCut(c, 16, { grainA: .7 }); const it = { c: o, w: c.width / A.PXM, h: c.height / A.PXM, ax: .5, ay: 44 / c.height }; const r = cutMesh(it); r.userData.item = it; fcache.set(key, r.userData); return r.userData;
}
const animCache = new Map();
function animalItem(kind, ph, mirror) {
  const key = kind + ph + mirror; if (animCache.has(key)) return animCache.get(key);
  let c = kind === 'sheep' ? A.drawSheep(ph) : A.drawDonkey(ph); if (mirror) { const d = cv(c.width, c.height), y = d.getContext('2d'); y.translate(c.width, 0); y.scale(-1, 1); y.drawImage(c, 0, 0); c = d; }
  const o = finishCut(c, 12), it = { c: o, w: c.width / A.PXM, h: c.height / A.PXM, ax: .5, ay: (kind === 'sheep' ? 44 : 48) / c.height }; const d = cutMesh(it).userData; animCache.set(key, d); return d;
}
function Actor(id) { const g = new THREE.Group(), holder = new THREE.Group(); g.add(holder); stage.add(g); ACT[id] = { g, holder, cur: null, d: null, kind: A.CAST[id] ? id : id.replace(/\d+$/, '') }; }
['abrao', 'abrao75', 'abrao99', 'sarai', 'sara90', 'agar', 'ismael', 'angel', 'angel2', 'angel3', 'lowife', 'lofilha', 'lofilha2', 'sal', 'servo3', 'servo4', 'mulher', 'mulher2', 'homem', 'homem2', 'pastor', 'lo', 'servo', 'servo2', 'cana', 'cana2', 'crian', 'crian2', 'sheep', 'sheep2', 'sheep3', 'donkey'].forEach(Actor);
const q = (v, s) => Math.round(v / s) * s;
function setActor(id, st) {
  const a = ACT[id]; if (!st || st.vis === false) { a.g.visible = false; return; } a.g.visible = true;
  const mirror = (st.face || 1) < 0 && (st.view || 'side') === 'side';
  const ph = q(((st.ph || 0) % 1 + 1) % 1, 1 / 8) % 1; let d;
  if (a.kind === 'sheep' || a.kind === 'donkey') d = animalItem(a.kind, ph, mirror);
  else d = figItem(a.kind, { view: st.view || 'side', w: st.w ? 1 : 0, ph: st.w ? ph : 0, arm: [q(st.arm?.[0] ?? .15, .1), q(st.arm?.[1] ?? -.15, .1)], eyes: st.eyes || 'open', mouth: st.mouth || 'closed', staff: st.staff ? 1 : 0, staffUp: q(st.staffUp || 0, 20), lean: q(st.lean || 0, 6), belly: st.belly ? 1 : 0 }, mirror);
  if (a.d !== d) {
    if (a.cur) a.holder.remove(a.cur);
    const m = new THREE.Group(), f = new THREE.Mesh(d.front.geometry, d.front.material), b = new THREE.Mesh(d.back.geometry, d.back.material);
    if (a.kind === 'sal') { f.material = d.front.material.clone(); f.material.emissive = new THREE.Color('#ffffff'); f.material.emissiveMap = d.tex; f.material.emissiveIntensity = 1.25; f.material.envMapIntensity = 0; }
    f.castShadow = true; f.customDepthMaterial = d.front.customDepthMaterial; f.receiveShadow = b.receiveShadow = true; m.add(f, b); a.holder.add(m); a.cur = m; a.d = d;
  }
  const bob = st.w ? Math.abs(Math.sin(ph * TAU)) * .0014 : 0;
  a.g.position.set(st.x, .0006 + bob + (st.y || 0), st.z); a.holder.rotation.z = (st.rot || 0) + (st.w ? .03 * Math.sin(ph * TAU) : 0);
  a.holder.scale.set(st.sx || 1, st.sy || 1, 1);
}
// ---------- cenários novos (v2): cada cena monta o próprio palco, sem reaproveitar páginas de outras partes ----------
const NSG = new Map(), STRIDE_N = .045;
const mkItem = (f, a) => { const fn = N[f] ?? A[f]; if (!fn) throw new Error('prop? ' + f); return fn(...(a || [])); };
function buildNS(ni) {
  const d = NSD[ni], g = new THREE.Group(); stage.add(g); const ps = [];
  if (d.ground) { const t = texOf(N.groundCanvas(...d.ground)); const gw = d.gw ?? .4, gm = new THREE.Mesh(new THREE.PlaneGeometry(gw, .30), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); gm.rotation.x = -Math.PI / 2; gm.position.set(X0 + (d.gx || 0), .0004, 0); gm.receiveShadow = true; g.add(gm); }
  for (const s of d.P) {
    const [f, a, x, z, o = {}] = s; const item = mkItem(f, a), m = cutMesh(item, { s: o.s ?? 1, backCol: o.backCol }), piv = new THREE.Group(); piv.add(m); g.add(piv);
    const p = { piv, o, x: X0 + x, z, y: o.y ?? 0, h: item.h * (o.s ?? 1), ph: Math.random() * 6, delay: o.at != null ? 0 : clamp((z + .15) / .3, 0, 1) * .5 + (o.d ?? 0), idx: ps.length };
    piv.position.set(p.x, p.y, z); ps.push(p);
  }
  const e = { g, ps }; NSG.set(ni, e); return e;
}
function updNS(e, ts, tg, wl) {
  for (const p of e.ps) {
    const o = p.o; let vis = true, sc = 1, r = 1;
    if (o.at != null) { const u = back(seg(ts, o.at, o.at + .55), 1.8); sc = u; if (o.out != null) sc *= 1 - ss(seg(ts, o.out, o.out + .35)); vis = sc > .01; r = 1; }
    else { r = back(seg(ts, p.delay, p.delay + .75), 1.7); if (o.out != null) { const k = ss(seg(ts, o.out, o.out + .4)); r *= 1 - k; sc = 1 - k * .0; vis = r > .01 || ts < p.delay; } }
    let x = p.x, y = p.y, z = p.z, rz = 0, sx = 1, sy = 1;
    if (o.mv) { const [x1, z1, t0, t1] = o.mv, u = clamp((ts - t0) / (t1 - t0)); x = lerp(p.x, X0 + x1, u); z = lerp(p.z, z1, u); }
    if (o.flame) { sy = 1 + .1 * Math.sin(tg * 11 + p.ph) + .05 * Math.sin(tg * 17 + p.ph * 2); sx = 1 - .05 * Math.sin(tg * 13 + p.ph); }
    if (o.breathe) { sy *= 1 + o.breathe * Math.sin(tg * 5.5 + p.ph); sx *= 1 - o.breathe * .6 * Math.sin(tg * 5.5 + p.ph); }
    if (o.swing) rz = o.swing * Math.sin(tg * 1.6 + p.ph);
    if (o.bob) y += o.bob * Math.sin(tg * 2 + p.ph);
    if (o.fall) { const [dx, dy, per, off = 0] = o.fall, u = (((ts + off) / per) % 1 + 1) % 1; x += dx * u; y += dy * u; sc *= Math.sin(u * Math.PI) ** .5; vis = vis && sc > .02; }
    if (o.drift) { const [dx, dy, per, off = 0] = o.drift, u = (((ts + off) / per) % 1 + 1) % 1; x += dx * u + .002 * Math.sin(tg * 2 + p.ph); y += dy * u; sc *= Math.sin(u * Math.PI); vis = vis && sc > .02; }
    if (o.topple) { const [t0, t1, ang] = o.topple; rz += ang * ss(seg(ts, t0, t1)); y -= .02 * ss(seg(ts, t0 + (t1 - t0) * .6, t1)); }
    if (o.rise) { const [t0, t1, dy] = o.rise; y += dy * ss(seg(ts, t0, t1)); }
    if (o.grow) { const [t0, t1, k] = o.grow; sc *= lerp(1, k, ss(seg(ts, t0, t1))); }
    if (o.shake) { x += o.shake * Math.sin(tg * 40 + p.ph); }
    p.piv.visible = vis; if (!vis) continue;
    p.piv.position.set(x, y + (r < .98 && o.at == null ? .0004 + p.idx * .00002 : 0), z);
    if (o.flat) { p.piv.position.y = y + .0009; p.piv.rotation.x = -Math.PI / 2; p.piv.rotation.z = 0; p.piv.scale.setScalar(Math.max(.001, r)); continue; }
    p.piv.rotation.x = o.at != null ? 0 : (Math.PI / 2) * (1 - r) + ((o.sway || 0) * Math.sin(tg * 1.4 + p.ph)) * r;
    p.piv.rotation.z = rz; p.piv.scale.set(sc * sx * (o.flipx ? -1 : 1), sc * sy, sc);
  }
}
function nsActors(d, ts, tg) {
  const blk = {}, br = 1 + .006 * Math.sin(tg * 2.2);
  for (const id in d.act) {
    const a = d.act[id]; if (a.at != null && ts < a.at) continue; if (a.out != null && ts > a.out + .3) continue;
    let x = a.x, w = 0, ph = a.ph || 0, z = a.z ?? .08, extra = {};
    if (a.mv) { const [x1, t0, t1, z1] = a.mv, u = clamp((ts - t0) / (t1 - t0)); x = lerp(a.x, x1, u); if (z1 != null) z = lerp(z, z1, u); w = u > 0 && u < 1 ? 1 : 0; ph = x / STRIDE_N + (a.pho || 0); }
    if (a.f) extra = a.f(ts, tg) || {};
    const t0 = a.at ?? .15 + (a.d ?? 0), pop = back(seg(ts, t0, t0 + .5), 1.5), fade = a.out != null ? 1 - ss(seg(ts, a.out, a.out + .3)) : 1;
    const s = { view: 'side', face: 1, eyes: 'open', mouth: 'closed', arm: [.15, -.15], ...a, x: X0 + x, z, w, ph, vis: true, ...extra };
    s.sy = (extra.sy ?? a.sy ?? br) * Math.max(.001, pop * fade); s.sx = (extra.sx ?? a.sx ?? 1) * Math.max(.001, pop * fade);
    delete s.f; delete s.mv; blk[id] = s;
  }
  return blk;
}
// @@END_CORE
// ---------- lights ----------
const key = new THREE.SpotLight('#fff0dc', 1, 0, .6, .6, 2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.00006; key.shadow.normalBias = .0004; key.shadow.radius = 4; key.shadow.camera.near = .05; key.shadow.camera.far = 4;
scene.add(key, key.target);
const hemi = new THREE.HemisphereLight('#cfe6ff', '#caa27a', .3); scene.add(hemi);
const god = new THREE.SpotLight('#ffd98a', 0, 1, .5, .8, 2); scene.add(god, god.target);
const ember = new THREE.PointLight('#ffb25a', 0, .12, 2); stage.add(ember);
// dust motes
const dustN = 90, dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dustN * 3), 3));
const gdot = new THREE.CanvasTexture(A.glowDot());
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: .0035, map: gdot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.3, 1.1, .8), opacity: .8 })); dust.frustumCulled = false; scene.add(dust);
const twN = 70, twGeo = new THREE.BufferGeometry(); twGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(twN * 3), 3));
const twink = new THREE.Points(twGeo, new THREE.PointsMaterial({ size: .005, map: gdot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.2, 1.9, 1) })); twink.frustumCulled = false; scene.add(twink);
{ const R = mulberry(77), p = twGeo.attributes.position; for (let i = 0; i < twN; i++) p.setXYZ(i, ST.B + (R() - .5) * .38, .05 + R() * .2, -.13 + R() * .14); p.needsUpdate = true; twink.visible = false; }

// ---------- look per scene (color script) ----------
// [env, hemi colour, hemi, key colour, key I, exposure, background, sat, vignette]
const LK = [
  [.1, '#3452d0', 1.25, '#ffd9a8', .12, 1.0, .04, 1.0, .42],   // 0 noite azul, abajur quente
  [.35, '#f0a674', .45, '#ffb872', .8, 1.0, .35, 1.05, .35],    // 1 entardecer dourado
  [.4, '#f4c8a0', .5, '#ffd9a8', .9, 1.0, .4, 1.05, .32],       // 2 madrugada
  [.08, '#3452d0', 1.2, '#ffe0b0', .12, 1.0, .04, 1.0, .42],        // 3 noite das estrelas
  [.3, '#e8a0b0', .45, '#ffd0a0', .75, 1.0, .25, 1.0, .36],     // 4 amanhecer
  [.5, '#ffe3b8', .55, '#ffe2b0', 1.0, 1.0, .5, 1.1, .3],       // 5 manhã dourada
  [.55, '#e0f0ff', .6, '#fff2dc', 1.05, 1.0, .6, 1.1, .3],      // 6 dia aberto
  [.55, '#dbefff', .6, '#fff0d4', 1.0, 1.0, .55, 1.1, .3],      // 7 verde do meio-dia
  [.4, '#ffe08a', .55, '#ffd36a', 1.05, 1.0, .35, 1.12, .34],   // 8 dourado
  [.45, '#ffe4b0', .5, '#ffd8a0', 1.0, 1.0, .4, 1.08, .33],     // 9 tarde
  [.3, '#ff9a78', .5, '#ff9a5c', .95, 1.0, .25, 1.12, .38],     // 10 pôr do sol
  [.35, '#d8c0a0', .45, '#ffd9a0', .9, 1.0, .35, .95, .38],     // 11 cor sumindo
  [.6, '#fff8ec', .5, '#fffaf0', 1.15, 1.0, .6, .62, .3],       // 12 fome: sol branco, dessaturado
  [.14, '#6a78b0', .5, '#ffc890', .35, 1.0, .1, .85, .4],       // 13 anoitecer cinza
  [.1, '#3452d0', 1.25, '#ffd9a8', .12, 1.0, .04, 1.0, .42],    // 14 noite (igual à 0)
];
// ---------- camera keys per scene: [t,[px,py,pz, tx,ty,tz, fov, aper, focusMul, keyScale]] ----------
const E = { // actor anchors
  s0: [.04, .07], s1: [.1, .075],
};
const REL = new Set([5, 6, 11]);   // keys relative to the caravan leader (x added at runtime)
const CAMK = [
  [[0, [.04, .034, .125, .04, .0365, .07, 30, 3.2, 1, .5]], [1.5, [.04, .034, .125, .04, .0365, .07, 30, 3.2, 1, .5]], [5.45, [.08, .075, .36, .05, .045, .05, 30, 7, 1, .6]]],
  [[0, [-.07, .045, .40, -.05, .04, 0, 34, 7, 1, .6]], [5.45, [.065, .045, .38, .07, .04, .05, 34, 6, 1, .6]]],
  [[0, [.12, .05, .26, .15, .04, .06, 30, 6, 1, .7]], [3.2, [.04, .16, .46, .24, .03, .03, 32, 5, 1, 1.5]], [8.07, [-.17, .2, .24, .7, .02, -.02, 34, 4, 1.5, 2.6]]],
  [[0, [.42, .22, .12, .41, .13, -.1, 30, 8, 1, .8]], [8.07, [.405, .05, .30, .405, .055, .04, 36, 7, 1.0, .8]]],
  [[0, [.40, .026, .20, .40, .04, .09, 30, 6, 1, .5]], [4.14, [.40, .035, .14, .40, .04, .09, 30, 4, 1, .5]]],
  [[0, [.0, .04, .42, .03, .04, 0, 34, 7, 1, .7]], [7.19, [-.13, .045, .42, -.12, .04, 0, 34, 7, 1, .7]]],
  [[0, [-.1, .17, .34, -.06, .02, .03, 38, 5, 1, 1.0]], [3.71, [-.13, .15, .34, -.09, .02, .03, 38, 5, 1, 1.0]]],
  [[0, [.73, .034, .50, .755, .042, .04, 28, 6, 1, .7]], [7.19, [.75, .036, .40, .77, .042, .05, 28, 5, 1, .7]]],
  [[0, [.77, .026, .17, .78, .043, .08, 30, 5, 1, .5]], [4.58, [.79, .04, .125, .78, .044, .08, 30, 4, 1, .5]]],
  [[0, [.735, .028, .30, .735, .035, .075, 30, 4, 1, .4]], [4.14, [.74, .03, .27, .74, .035, .075, 30, 4, 1, .4]]],
  [[0, [1.15, .03, .36, 1.16, .045, .05, 32, 6, 1, .6]], [5.89, [1.2, .04, .32, 1.185, .045, .05, 32, 6, 1, .6]]],
  [[0, [-.09, .06, .44, -.1, .02, .04, 34, 5, 1, 1.0]], [3.71, [-.1, .055, .42, -.11, .02, .04, 34, 5, 1, 1.0]]],
  [[0, [1.5, .035, .55, 1.5, .04, .06, 28, 6, 1.0, .9]], [3.27, [1.52, .04, .62, 1.5, .04, .06, 28, 6, 1.0, .9]]],
  [[0, [1.585, .04, .36, 1.585, .05, .09, 30, 6, 1, .7]], [3.6, [1.585, .043, .30, 1.585, .048, .09, 30, 6, 1, .7]], [5.45, [1.585, .05, .33, 1.585, .06, -.03, 30, 7, 1.6, .7]]],
  [[0, [.08, .075, .36, .05, .045, .05, 30, 7, 1, .6]], [3.71, [.04, .034, .125, .04, .0365, .07, 30, 3.2, 1, .5]]],
];
const CAMF = CAMK.map(k => track(k));
// ---------- blocking ----------
const lin = (a, b, u) => lerp(a, b, clamp(u));
const STRIDE = .045;
function blocking(i, lt, t) {
  const o = {}; const br = 1 + .006 * Math.sin(t * 2.2);
  const walk = (x0, x1, d, z, face = 1, extra = {}) => { const u = clamp(lt / d), x = lerp(x0, x1, u); return { x, z, face, w: u < 1 && u > 0 ? 1 : 0, ph: x / STRIDE, vis: true, ...extra }; };
  switch (i) {
    case 0: case 14: o.abrao = { x: .04, z: .07, view: 'front', eyes: 'up', arm: [.2, .2], staff: 1, sy: br, mouth: 'closed' }; break;
    case 1: o.sarai = { x: .03, z: .075, view: 'side', face: -1, eyes: 'down', arm: [.45, .4], sy: br }; o.abrao = { x: .078, z: .07, view: 'side', face: -1, eyes: 'down', arm: [.15, -.1], staff: 1, sy: br };
      o.crian = { x: -.105 + .004 * Math.sin(lt * 2), z: -.015, view: 'side', face: 1, w: 0, ph: 0, sy: 1, y: Math.max(0, Math.sin(lt * 5.5)) * .004, arm: [.4, -.3] }; o.crian2 = { x: -.13, z: -.025, view: 'side', face: -1, y: Math.max(0, Math.sin(lt * 5.5 + 2)) * .004, arm: [.3, -.3] }; break;
    case 2: { const u = lt / 7.2; const x = lerp(.13, .365, ss(u)); o.abrao = { x, z: .07, view: 'side', face: 1, w: lt < 7.3 ? 1 : 0, ph: x / STRIDE, arm: [.22, -.25], staff: 1, eyes: 'open', rot: -.02 }; break; }
    case 3: o.abrao = { x: .415, z: .095, view: 'back', arm: [.2, .2], staff: 1, sy: br }; o.sarai = { x: .365, z: .1, view: 'back', arm: [.15, .15], sy: br, rot: .02 * Math.sin(t) }; break;
    case 4: { const lift = ss(seg(lt, 1.9, 2.5)) * (1 - ss(seg(lt, 3.2, 3.5))), closed = seg(lt, .8, 1.0) * (1 - seg(lt, 2.8, 3.0));
      if (lt < 3.3) o.abrao = { x: .40, z: .09, view: 'front', eyes: closed > .5 ? 'closed' : 'open', arm: [.2 + lift * .45, .2], staff: 1, staffUp: lift * 40, sy: br * (1 - .03 * ss(seg(lt, 1.4, 1.9)) + .05 * lift), sx: 1 + .03 * ss(seg(lt, 1.4, 1.9)), mouth: 'closed' };
      else { const u = seg(lt, 3.3, 4.14), x = .40 + u * .02; o.abrao = { x, z: .09, view: 'side', face: 1, w: 1, ph: x / STRIDE, arm: [.22, -.25], staff: 1, eyes: 'open' }; } break; }
    case 5: { const u = lt / 7.19, e = u < .1 ? ss(u / .1) * .1 / 2 + 0 : u - .05, x = -.10 + .45 * Math.max(0, u - (u < .12 ? (1 - ss(u / .12)) * .12 : 0)); const g = (dx, z, face = 1, extra = {}) => ({ x: x + dx, z, face, w: u > .005 ? 1 : 0, ph: (x + dx) / STRIDE + (dx * 7), vis: true, ...extra });
      o.abrao = g(0, .07, 1, { view: 'side', arm: [.22, -.25], staff: 1 }); o.sarai = g(-.055, .08, 1, { view: 'side', arm: [.2, -.2] }); o.lo = g(-.1, .066, 1, { view: 'side', arm: [.25, -.2] });
      o.servo = g(-.145, .09, 1, { view: 'side', arm: [.25, -.2] }); o.donkey = g(-.2, .06, 1, { ph: (x - .2) / .05 }); o.servo2 = g(-.25, .08, 1, { view: 'side', arm: [.25, -.2] }); o.sheep = { x: x - .295, z: .095, face: 1, ph: (x - .295) / .04, vis: true }; o.sheep2 = { x: x - .335, z: .065, face: 1, ph: (x - .335) / .04, vis: true }; break; }
    case 6: { const u = lt / 3.71, x = lerp(.43, .77, u); const g = (dx, z, extra = {}) => ({ x: x + dx, z, face: 1, w: 1, ph: (x + dx) / STRIDE, vis: true, view: 'side', arm: [.25, -.25], ...extra });
      o.abrao = g(0, .06, { staff: 1 }); o.sarai = g(-.05, .07); o.lo = g(-.09, .055); o.servo = g(-.125, .075); o.donkey = { x: x - .17, z: .05, face: 1, ph: (x - .17) / .05, vis: true }; o.sheep = { x: x - .21, z: .08, face: 1, ph: (x - .21) / .04, vis: true }; break; }
    case 7: { const u = clamp(lt / 6.0), x = lerp(.67, .735, ss(u)); o.abrao = { x, z: .075, view: 'side', face: 1, w: u < 1 ? 1 : 0, ph: x / STRIDE, arm: [.22, -.25], staff: 1, eyes: lt > 4 ? 'open' : 'open' };
      o.sarai = { x: x - .05, z: .085, view: 'side', face: 1, w: u < 1 ? 1 : 0, ph: (x - .05) / STRIDE, arm: [.2, -.2] }; o.lo = { x: x - .095, z: .07, view: 'side', face: 1, w: u < 1 ? 1 : 0, ph: (x - .095) / STRIDE, arm: [.2, -.2] };
      o.cana = { x: .785, z: .05, view: 'side', face: -1, eyes: 'open', arm: [.1, -.1], sy: br, mouth: 'closed' }; o.cana2 = { x: .82, z: .035, view: 'front', eyes: 'open', arm: [.45 * ss(seg(lt, 3, 3.6)) + .1, .1], sy: br, mouth: 'open' }; break; }
    case 8: o.abrao = { x: .78, z: .08, view: 'front', eyes: 'up', arm: [.2 + .15 * ss(seg(lt, 1, 2)), .2], staff: 1, sy: br, mouth: lt > 2.5 ? 'open' : 'closed' }; break;
    case 9: { const lean = ss(seg(lt, 0, .6)); o.abrao = { x: .715, z: .075, view: 'side', face: 1, eyes: 'down', arm: [.9, -.1 + .1 * Math.sin(lt * 3)], staff: 0, lean: 24, rot: -.22 * lean, mouth: 'closed' }; break; }
    case 10: o.abrao = { x: 1.13, z: .085, view: 'side', face: 1, eyes: 'up', arm: [2.75, 2.6], staff: 0, mouth: lt > 1.2 ? 'open' : 'closed', sy: br, lean: 6 }; break;
    case 11: { const u = lt / 3.71, x = lerp(1.18, 1.52, u); const g = (dx, z, extra = {}) => ({ x: x + dx, z, face: 1, w: 1, ph: (x + dx) / STRIDE, vis: true, view: 'side', arm: [.2, -.2], ...extra });
      o.abrao = g(0, .06, { staff: 1 }); o.sarai = g(-.05, .07, { eyes: 'down' }); o.lo = g(-.09, .055, { eyes: 'down' }); o.servo = g(-.125, .075); o.donkey = { x: x - .17, z: .05, face: 1, ph: (x - .17) / .05, vis: true }; o.sheep = { x: x - .21, z: .08, face: 1, ph: (x - .21) / .04, vis: true }; break; }
    case 12: o.abrao = { x: 1.505, z: .08, view: 'side', face: 1, eyes: 'down', arm: [.15, -.1], staff: 1, sy: br }; o.sarai = { x: 1.455, z: .09, view: 'side', face: 1, eyes: 'down', arm: [.1, -.1], sy: br }; break;
    case 13: o.abrao = { x: 1.605, z: .105, view: 'back', arm: [.2, .2], staff: 1, sy: br }; o.sarai = { x: 1.555, z: .11, view: 'back', arm: [.15, .15], sy: br }; break;
  }
  return o;
}
// ---------- render ----------
const pops = {}; const NEARPOP = (p, t) => { const up = UP[p.st], r = back(seg(t, up + p.delay, up + p.delay + .75), 1.7); const f = FOLD[p.st]; return r * (f ? 1 - ss(seg(t, f + p.delay * .8, f + p.delay * .8 + .6)) : 1); };
const ang = new THREE.Vector3(), tmp = new THREE.Vector3();
const TEXTS_ = []; window.TEXTS = () => HUD.getTexts();
function render(tReal) {
  const ni = qs.get('scene') != null ? +qs.get('scene') : sceneAt(tReal), i = MAP[ni], capa = qs.get('capa');
  const lt = (tReal - T0[ni]) * ODURS[i] / DURS[ni] + (OFF[ni] || 0), t = OT0[i] + lt;   // the borrowed spread plays at its own time
  const nsd = capa ? null : NSD[ni]; const ts = tReal - T0[ni];
  for (const pg of PAGES) pg.visible = !nsd;
  if (nsd) { let e = NSG.get(ni); if (!e) e = buildNS(ni); for (const [k, v] of NSG) v.g.visible = k === ni; updNS(e, ts, tReal); } else for (const v of NSG.values()) v.g.visible = false;
  // pop-ups and pull-tab skies
  for (const p of pieces) { if (nsd) { p.piv.visible = false; continue; }
    let vis = 1;
    if (p.show) { vis = 0; for (const [a, b, d = 0] of p.show) { const e = d ? ss(seg(t, a, a + d)) : +(t >= a); const x = d ? 1 : 1; if (t >= a && t < b) vis = Math.max(vis, e); } }
    let r = capa ? 1 : NEARPOP(p, t); if (p.st === 'A') r = capa ? 1 : 1;
    if (p === babel) { const f = i === 9 ? ss(seg(lt, 1.3, 3.2)) : (t > 57 ? 1 : 0); r = (1 - f) * r; }
    p.piv.rotation.x = (Math.PI / 2) * (1 - r) * p.lie + (p.sway ? p.sway * Math.sin(t * 1.4 + p.ph) : 0) * r;
    p.piv.position.y = p.y + (r < .98 ? .0004 + p.rank * .00004 : 0) - (p.show ? (1 - vis) * (p.h + .03) : 0);
    p.piv.visible = !p.show || vis > .001;
    if (p.show && vis > .999 && r > .99) p.piv.position.y = p.y;
  }
  for (const s of stars) { if (nsd) { s.piv.visible = false; continue; } const r = capa ? 0 : (back(seg(t, UP.B + .5 + s.i * .03, UP.B + 1.4 + s.i * .03), 1.6)); s.piv.scale.setScalar(Math.max(.001, r)); s.piv.visible = r > .001; s.piv.rotation.z = .06 * Math.sin(t * 1.1 + s.i) * r; const lit = ss(seg(t, s.t0, s.t0 + .5)); s.fr.emissiveIntensity = (.2 + 2.6 * lit) * (i === 3 || i === 4 ? 1 : .6) * (.85 + .15 * Math.sin(t * 3 + s.i * 2)); }
  twink.visible = nsd ? !!nsd.stars : (i === 3 || i === 4) && !capa; twink.position.x = nsd ? X0 - ST.B : 0; twink.material.size = .0045 * (.7 + .3 * Math.sin(t * 5)); twink.material.opacity = ss(seg(lt, .5, 5)) * (i === 3 ? 1 : .5);
  // sun on a stick sweeps three days in scene 6
  sunP.visible = !nsd && i === 6; if (i === 6) { const u = (lt / 3.71 * 3) % 1; sunP.position.set(lerp(.69, .91, u) + 0, .078 + .05 * Math.sin(u * Math.PI), -.128); sunP.rotation.z = lerp(.3, -.3, u); sunP.position.y -= .0; }
  // actors
  const blkA = capa ? { abrao: { x: .02, z: .1, view: 'back', arm: [.22, .2], staff: 1 }, sarai: { x: -.03, z: .105, view: 'back', arm: [.15, .15] } } : blocking(i, lt, t);
  const blk = nsd ? nsActors(nsd, ts, tReal) : blkA; if (!capa && !nsd) { delete blk.crian; delete blk.crian2;  }
  const ov = capa || nsd ? null : OV[ni], HID = new Set(ov?.hide || []);
  if (ov) { const ax = blk.abrao ? blk.abrao.x : .5; for (const id in (ov.add || {})) { const o = ov.add[id]; blk[id] = { z: .08, view: 'side', face: 1, eyes: 'open', arm: [.2, .2], ...o, x: ax + (o.dx || 0) }; } if (ov.abrao && blk.abrao) Object.assign(blk.abrao, ov.abrao); if (ov.sarai && blk.sarai) Object.assign(blk.sarai, ov.sarai); }
  for (const id in ACT) setActor(id, HID.has(id) ? undefined : blk[id]);
  stones.forEach((m, k) => { if (nsd) { m.visible = false; return; } const u = i === 9 ? back(seg(lt, .5 + k * .75, 1.0 + k * .75), 1.8) : 0; m.visible = u > .01; m.scale.setScalar(Math.max(.01, u)); m.position.set(.748 + (k % 2 ? .002 : -.002), .0006 + k * .0062 + (1 - Math.min(1, u)) * .01, .08); m.rotation.z = (k - 1.5) * .06; });
  // ember at the Betel altar
  ember.intensity = nsd ? (nsd.fire ? .0014 * nsd.fire[2] * (.82 + .12 * Math.sin(tReal * 9) + .06 * Math.sin(tReal * 23)) : 0) : i === 10 ? .0012 * (.8 + .2 * Math.sin(t * 9)) : 0; if (nsd && nsd.fire) { ember.position.set(X0 + nsd.fire[0] - ST.B * 0, .045, nsd.fire[1]); ember.color.set(nsd.fire[3] || '#ffb25a'); } else { ember.position.set(ST.D, .045, .03); ember.color.set('#ffb25a'); }
  // look
  const Lk = nsd ? (typeof nsd.look === 'string' ? LKN[nsd.look] : nsd.look) : LK[capa ? 5 : i]; let [env, hc, hi, kc, ki, ex, bgi, sat, vg] = Lk;
  if (i === 6) { const u = (lt / 3.71 * 3) % 1; env = .4 + .3 * Math.sin(u * Math.PI); }
  if (i === 11) { sat = lerp(1.0, .78, lt / 3.71); env *= lerp(1, .85, lt / 3.71); }
  let godv = 0; if (i === 0) godv = .6; if (i === 8) godv = ss(seg(lt, .5, 1.6)) * (.85); if (i === 14) godv = lerp(.2, .6, ss(lt / 3.5));
  if (ov && ov.god != null) godv = ov.god;
  if (nsd) { godv = 0; if (nsd.god) { const [, g0, g1 = g0, a = 0, b = 1] = nsd.god; godv = lerp(g0, g1, ss(seg(ts, a, b))); } }
  if (capa) godv = 0;
  scene.environmentIntensity = env; scene.backgroundIntensity = bgi; renderer.toneMappingExposure = ex;
  hemi.color.set(hc); hemi.intensity = hi * 1.0;
  post.vig.uniforms.amt.value = vg; post.vig.uniforms.sat.value = sat; post.vig.uniforms.warm.value = .12; post.vig.uniforms.contrast.value = .12;
  // camera
  let kv; if (nsd) { const [pn, c0, c1, dl = .08, yo = 0] = nsd.cam, Pp = CP[pn], u = ss(clamp(ts / DURS[ni])), cx = X0 + lerp(c0, c1, u), pz = Pp[1] * (1 - dl * u); kv = [cx, Pp[0] + yo, pz, cx, Pp[2] + yo * .5, Pp[3], Pp[4], Pp[5], Pp[6], Pp[7]]; } else kv = CAMF[capa ? 5 : i](capa ? 3 : Math.min(lt, ODURS[i]));
  let cp = [kv[0], kv[1], kv[2]], ctg = [kv[3], kv[4], kv[5]];
  if (REL.has(i) && !capa && !nsd) { const lx = blk.abrao.x; cp[0] += lx; ctg[0] += lx; }
  if (capa) { cp = [-.06, .052, .13]; ctg = [.34, .03, -.01]; kv[6] = 38; kv[7] = 4; kv[8] = 1.6; kv[9] = 1.2; }
  cam.position.set(...cp); cam.lookAt(...ctg); cam.fov = kv[6]; cam.updateProjectionMatrix();
  if (qs.get('shift') !== '0') cam.setViewOffset(W, H, 0, Math.round(150 * SC), W, H); else cam.clearViewOffset();
  const dist = tmp.set(...cp).distanceTo(new THREE.Vector3(...ctg));
  post.dof.aper = kv[7] * (qs.get('dof') === '0' ? 0 : 1); post.dof.focus = dist * kv[8];
  // key light follows the viewed area (a macro "lamp" over the spread), shadows stay tight
  const ks = kv[9]; key.position.set(ctg[0] - .17 * ks - .0, .3 * ks + ctg[1], ctg[2] + .22 * ks); key.target.position.set(...ctg); key.color.set(kc);
  key.intensity = ki * ks * ks * .55 * (nsd && nsd.pulse ? 1 + nsd.pulse[0] * Math.max(0, Math.sin(tReal * nsd.pulse[1])) : 1); key.angle = .6; key.shadow.camera.far = 4;
  if (i === 6) { const u = (lt / 3.71 * 3) % 1, a = lerp(-1.1, 1.1, u); key.position.set(ctg[0] + Math.sin(a) * .5, .2 + .35 * Math.cos(a * .8), ctg[2] + .25); key.color.set(u < .15 || u > .85 ? '#ffb27a' : '#fff4dc'); key.intensity = ki * 1.0; key.target.position.set(ctg[0], 0, ctg[2]); }
  // desk lamp follows the camera focus along the spread
  lamp.position.x = ctg[0] - .42; tea.visible = !nsd;
  // god light
  const gx = nsd ? (X0 + (nsd.god ? nsd.god[0] : 0)) : ov && ov.god != null ? (blk.abrao ? blk.abrao.x : .5) + (ov.gdx || 0) : (i === 8 ? .78 : (i === 0 || i === 14 ? .04 : 0));
  god.intensity = godv * .45; god.position.set(gx + .02, .24, .13); god.target.position.set(gx, .03, .07);
  rays.forEach(r => { r.piv.visible = godv > .01; const spread = (r.i - 3) * .014; r.piv.position.set(gx + spread * .9, .0, .035 + .004 * r.i); r.piv.rotation.z = -spread * 2.4 * .5; r.piv.scale.set(1 + .2 * Math.sin(t * .8 + r.i), 1 + .08 * Math.sin(t * .5 + r.i * 2), 1); r.m.userData.front.material.opacity = godv * (.16 + .1 * Math.sin(t * 1.3 + r.i * 1.7)); r.m.userData.front.material.color.setRGB(1.3, 1.1, .55); r.piv.rotation.x = 0; });
  // dust
  { const p = dustGeo.attributes.position, R = mulberry(5), on = i === 6 ? 0 : 1; for (let k = 0; k < dustN; k++) { const u = R(), v = R(), w = R(), sp = .004 + R() * .006; p.setXYZ(k, ctg[0] + (u - .5) * .16 + Math.sin(t * .3 + k) * .01, .01 + ((v * .14 + t * sp) % .14), ctg[2] + (w - .5) * .16 + Math.cos(t * .23 + k) * .01); } p.needsUpdate = true; dust.material.opacity = .55 * on; }
  post.composer.render();
  // 2D overlay
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.clearRect(0, 0, W, H); OX.scale(SC, SC);
  if (capa) HUD.capa(OX); else if (!qs.get('nohud')) { HUD.header(OX); HUD.titles(OX, tReal, ni); if (!qs.get('nosub')) HUD.subtitles(OX, tReal); HUD.cover(OX, tReal, ni, KIND[ni]); }
}
window.render = render; window.DUR = DUR;
render(parseFloat(qs.get('t') ?? '1'));
window.READY = true;
