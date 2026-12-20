// campus3d.js — the Clarus campus as an architect's presentation model (white card, light wood, glass, felt lawn).
// Hero: the main building assembles itself on its board, then turns gently with scroll and pointer.
// Campuses: the Senior and Junior buildings are rendered once as stills for the two campus cards.
// Everything is built here from simple shapes (no downloads) and merged per material, so it draws in a handful of calls.
import * as THREE from 'three';
import { Turntable } from './turn.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = () => innerWidth <= 820;

/* ───────── materials (shared) ───────── */
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let TEX = null;
function textures() {
  if (TEX) return TEX;
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  TEX = {
    // card stock: a faint speckle so walls read as paper, not plastic
    card: canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#F4F0E6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rnd() > .5 ? '120,100,70' : '255,255,255'},${.05 + rnd() * .06})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 1 + rnd() * 1.5); } }, 3, 3),
    // mown lawn: soft alternating stripes
    lawn: canvasTex(512, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#A6B091' : '#9AA585'; x.fillRect(i * w / 16, 0, w / 16 + 1, h); } }),
    // board: light oak grain
    board: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#D2BC9E'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const y = rnd() * h; x.strokeStyle = `rgba(131,104,70,${.06 + rnd() * .1})`; x.lineWidth = .6 + rnd() * 1.6; x.beginPath(); x.moveTo(0, y); for (let X = 0; X <= w; X += 32) x.lineTo(X, y + Math.sin(X / 60 + i) * 3); x.stroke(); } }, 2, 1),
    stone: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#E5D8C8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(152,134,111,.25)'; x.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); for (let j = 0; j < 4; j++) { const xo = (j * w / 4 + (i % 2) * w / 8); x.beginPath(); x.moveTo(xo, i * h / 8); x.lineTo(xo, (i + 1) * h / 8); x.stroke(); } } }, 4, 4),
  };
  return TEX;
}
export function makeMaterials() {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: 0, ...o });
  const T = textures();
  return {
    card:   std(0xffffff, { roughness: .9, map: T.card }),
    trim:   std(0xE3DCCD, { roughness: .85 }),
    board:  std(0xffffff, { roughness: .55, map: T.board }),
    edge:   std(0xA88560, { roughness: .6 }),
    wood:   std(0x9C7349, { roughness: .55 }),
    stone:  std(0xffffff, { roughness: .95, map: T.stone }),
    marble: std(0xEFEAE0, { roughness: .35, envMapIntensity: 1.2 }),
    cypress:std(0x5E6E50, { roughness: .9 }),
    water:  std(0xA2B5C6, { roughness: .05, metalness: .5, envMapIntensity: 2.2 }),
    bloom:  std(0xC4485A, { roughness: .7 }),
    lawn:   std(0xffffff, { roughness: 1, map: T.lawn }),
    leaf:   std(0x8C9C78, { roughness: .9 }),
    leaf2:  std(0xA7B391, { roughness: .9 }),
    glass:  new THREE.MeshPhysicalMaterial({ color: 0x4E6D95, roughness: .06, metalness: .25, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 2.2 }),
    frame:  std(0x22324A, { roughness: .5 }),
    crimson:std(0x24477C, { roughness: .55 }),  // the logo's royal blue (name kept for the build calls)
    sand:   std(0xE9C98A, { roughness: .8 }),
    gold:   std(0xD4A65E, { roughness: .28, metalness: .75, envMapIntensity: 1.3 }),
    lamp:   new THREE.MeshStandardMaterial({ color: 0xFFF1C9, emissive: 0xFFD98A, emissiveIntensity: 1.2, roughness: .4 }),
  };
}

/* ───────── geometry helpers: everything is collected per material, then merged ───────── */
class Kit {
  constructor() { this.parts = {}; }
  add(mat, g) { (this.parts[mat] ||= []).push(g); return g; }
  box(mat, w, h, d, x, y, z, ry = 0) { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y + h / 2, z); return this.add(mat, g); }
  rbox(mat, w, h, d, x, y, z, r = .06) { const g = new RoundedBoxGeometry(w, h, d, 3, r); g.translate(x, y + h / 2, z); return this.add(mat, g); }
  cyl(mat, rt, rb, h, x, y, z, seg = 20) { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y + h / 2, z); return this.add(mat, g); }
  sphere(mat, r, x, y, z, detail = 2) { const g = new THREE.IcosahedronGeometry(r, detail); g.translate(x, y, z); return this.add(mat, g); }
  geo(mat, g) { return this.add(mat, g); }
  build(M) {
    const grp = new THREE.Group();
    for (const k in this.parts) {
      const geos = this.parts[k].map(g => g.index ? g.toNonIndexed() : g);
      geos.forEach(g => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); });
      const m = new THREE.Mesh(mergeGeometries(geos), M[k]);
      m.castShadow = !['lawn', 'stone', 'board', 'lamp'].includes(k); m.receiveShadow = true;
      grp.add(m);
    }
    return grp;
  }
}

// a window: dark glass, navy frame, one mullion and transom; faces +z (rotate the result for other faces)
function windowAt(k, w, h, x, y, z, face = 'z') {
  const t = .045, d = .05;
  const put = (mat, ww, hh, dd, cx, cy) => {
    const g = new THREE.BoxGeometry(face === 'z' ? ww : dd, hh, face === 'z' ? dd : ww);
    if (face === 'z') g.translate(x + cx, y + cy, z); else g.translate(x, y + cy, z + (face === 'x' ? cx : -cx));
    k.add(mat, g);
  };
  put('glass', w, h, d * .6, 0, h / 2);
  put('frame', w + t * 2, t, d, 0, -t / 2 + .0); put('frame', w + t * 2, t, d, 0, h + t / 2);
  put('frame', t, h, d, -w / 2 - t / 2, h / 2); put('frame', t, h, d, w / 2 + t / 2, h / 2);
  put('frame', t * .7, h, d, 0, h / 2); put('frame', w, t * .7, d, 0, h * .68);
  put('trim', w + t * 4, t * 1.4, d * 3, 0, -t * 1.6);                        // sill
}

function treeAt(k, x, z, s = 1, y = 0) {
  k.cyl('wood', .035 * s, .05 * s, .42 * s, x, y, z, 8);
  k.sphere('leaf', .34 * s, x, y + .62 * s, z, 2);
  k.sphere('leaf2', .26 * s, x + .14 * s, y + .82 * s, z - .06 * s, 2);
  k.sphere('leaf', .22 * s, x - .14 * s, y + .78 * s, z + .1 * s, 2);
}

// the four-point star from the Clarus logo, centred, height 1
const STAR = [[0.0048,0.5000],[-0.0002,0.4915],[-0.0223,0.3530],[-0.0323,0.3030],[-0.0423,0.2655],[-0.0737,0.1765],[-0.0952,0.1420],[-0.1138,0.1220],[-0.1487,0.0910],[-0.1748,0.0745],[-0.2062,0.0585],[-0.2362,0.0470],[-0.3212,0.0250],[-0.3962,0.0110],[-0.4662,0.0035],[-0.4748,0.0010],[-0.4782,-0.0020],[-0.4748,-0.0060],[-0.4612,-0.0100],[-0.3987,-0.0165],[-0.2927,-0.0375],[-0.2288,-0.0570],[-0.1562,-0.0925],[-0.1202,-0.1235],[-0.1013,-0.1445],[-0.0743,-0.1835],[-0.0437,-0.2595],[-0.0232,-0.3535],[-0.0093,-0.4320],[-0.0027,-0.4905],[-0.0007,-0.4975],[0.0027,-0.5000],[0.0068,-0.4930],[0.0143,-0.4355],[0.0352,-0.3305],[0.0518,-0.2670],[0.0827,-0.1885],[0.1062,-0.1520],[0.1288,-0.1245],[0.1487,-0.1055],[0.1752,-0.0855],[0.2052,-0.0685],[0.2537,-0.0475],[0.3387,-0.0265],[0.4363,-0.0105],[0.4782,-0.0000],[0.4713,0.0035],[0.4173,0.0120],[0.3887,0.0145],[0.3113,0.0295],[0.2552,0.0440],[0.2162,0.0575],[0.1623,0.0855],[0.1143,0.1270],[0.0957,0.1505],[0.0827,0.1715],[0.0623,0.2195],[0.0437,0.2805],[0.0238,0.3845],[0.0088,0.4905]];
export function starShape() {
  const s = new THREE.Shape(); STAR.forEach(([x, y], i) => { i ? s.lineTo(x, y) : s.moveTo(x, y); });
  return s;
}

/* Building signs carry the real Clarus logo (assets/clarus-mark.svg?v=2 + clarus-word.svg?v=2): the C and star, then the name.
 * The texture is drawn at once with the name in the school's serif, and the logo is painted in as soon as it loads. */
let LOGO = null;
const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
function logoImage() {
  // the mark (C, star, book pages) and the wordmark, as separate files cut from the logo
  if (!LOGO) LOGO = Promise.all([loadImg('/assets/clarus-mark.svg?v=2'), loadImg('/assets/clarus-word.svg?v=2')]).then(([mark, word]) => (mark ? { mark, word } : null));
  return LOGO;
}
function signTexture(text, w = 2048, h = 192, { word = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const paint = im => {
    x.fillStyle = '#E6E1D5'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(34,50,74,.18)'; x.fillRect(0, h * .08, w, 2); x.fillRect(0, h * .92 - 2, w, 2);
    // logo geometry: clarus-mark.svg?v=2 is 603 × 466, clarus-word.svg?v=2 is 1280 × 117
    const markH = h * .74, markW = markH * (603 / 466);
    let nameW = 0, wordW = 0, wordH = 0;
    if (word && im && im.word) { wordH = h * .4; wordW = wordH * (1280 / 117); }
    else { x.font = `900 ${Math.round(h * .42)}px "Clarus Serif", Cambria, Georgia, serif`; if ('letterSpacing' in x) x.letterSpacing = `${Math.round(h * .1)}px`; nameW = x.measureText(text).width; }
    const gap = h * .3, total = (im ? markW + gap : 0) + (word && im && im.word ? wordW : nameW);
    let cx = (w - total) / 2;
    if (im) { x.drawImage(im.mark, cx, (h - markH) / 2, markW, markH); cx += markW + gap; }
    if (word && im && im.word) x.drawImage(im.word, cx, (h - wordH) / 2, wordW, wordH);
    else { x.fillStyle = '#24477C'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(text, cx, h * .54); }
    t.needsUpdate = true;
  };
  paint(null);
  logoImage().then(im => { if (im) paint(im); });
  return t;
}

/* ───────── the Senior building: a classical hall with portico, wings, cupola ───────── */
export function seniorStages(M) {
  const stages = [];
  const stage = (name, fn, anchor = [0, 0, 0], kind = 'rise') => { const k = new Kit(); fn(k); const g = k.build(M); g.name = name; g.userData.kind = kind; g.userData.anchor = anchor; stages.push(g); return g; };
  const T = .42;                                     // top of the board
  // board + grounds
  stage('board', k => {
    k.rbox('board', 16, .32, 10.6, 0, .1, 0, .08);
    k.box('edge', 16.02, .1, 10.62, 0, 0, 0);
    k.box('lawn', 15.2, .03, 9.8, 0, T, 0);
    k.box('stone', 2.3, .035, 4.2, 0, T, 2.75);       // the walk to the steps
    k.box('stone', 10.4, .035, 1.6, 0, T, .95);       // forecourt
    k.box('stone', .9, .035, 3.4, -6.3, T, 2.6); k.box('stone', .9, .035, 3.4, 6.3, T, 2.6);
  }, [0, 0, 0], 'none');
  const B = T + .03;
  // plinth + the three blocks
  stage('hall', k => {
    k.box('trim', 12.6, .32, 4.8, 0, 0, 0);
    // centre block
    k.box('card', 4.9, 4.1, 4.3, 0, .32, -.1);
    k.box('trim', 5.1, .16, 4.5, 0, 4.42, -.1); k.box('card', 4.9, .32, 4.3, 0, 4.58, -.1);
    k.box('trim', 5.0, .08, 4.4, 0, 2.3, -.1);       // string course
    // wings
    for (const s of [-1, 1]) {
      k.box('card', 3.7, 3.2, 3.7, s * 4.25, .32, -.35);
      k.box('trim', 3.86, .14, 3.86, s * 4.25, 3.52, -.35); k.box('card', 3.7, .26, 3.7, s * 4.25, 3.66, -.35);
      k.box('trim', 3.78, .07, 3.78, s * 4.25, 1.92, -.35);
    }
    // windows: centre block upper floor, wings both floors, outer sides
    for (const x of [-1.85, -.92, 0, .92, 1.85]) windowAt(k, .5, 1.05, x, 2.7, 2.08);
    for (const x of [-1.85, 1.85]) windowAt(k, .5, 1.05, x, .85, 2.08);
    for (const s of [-1, 1]) {
      for (const x of [-1.2, -.4, .4, 1.2]) { windowAt(k, .46, .95, s * 4.25 + x, .72, 1.53); windowAt(k, .46, .95, s * 4.25 + x, 2.2, 1.53); }
      for (const z of [-1.3, -.2, .9]) { windowAt(k, .46, .95, s * 6.12, .72, z - .35, s > 0 ? 'x' : '-x'); windowAt(k, .46, .95, s * 6.12, 2.2, z - .35, s > 0 ? 'x' : '-x'); }
    }
    // classical details: rusticated ground floor, pilasters, window pediments, balustrades
    const pedi = (x, y, z, w) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, w * .26); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false }); g.translate(x, y, z); k.geo('trim', g); k.box('trim', w + .04, .05, .1, x, y - .05, z + .03); };
    const balustrade = (cx, y, z, w) => { k.box('trim', w, .06, .16, cx, y, z); k.box('trim', w, .06, .18, cx, y + .26, z); for (let x = -w / 2 + .1; x <= w / 2 - .09; x += .17) k.cyl('trim', .028, .036, .2, cx + x, y + .06, z, 8); };
    for (const s of [-1, 1]) {
      const wx = s * 4.25, fz = 1.5;
      for (let i = 1; i <= 4; i++) k.box('trim', 3.72, .025, .03, wx, .32 + i * .32, fz + .005);
      for (const x of [-1.6, -.8, 0, .8, 1.6]) k.box('trim', .13, 1.56, .05, wx + x, 1.98, fz + .02);
      for (const x of [-1.2, -.4, .4, 1.2]) { pedi(wx + x, 3.22, fz, .66); k.box('trim', .6, .05, .09, wx + x, 1.72, fz + .03); }
      balustrade(wx, 3.92, fz - .1, 3.6);
    }
    for (const x of [-1.85, -.92, 0, .92, 1.85]) pedi(x, 3.82, 2.05, .7);
    balustrade(0, 4.9, 2.0, 4.8);
    // quoins on the centre block corners
    for (const x of [-2.45, 2.45]) for (let i = 0; i < 12; i++) k.box('trim', i % 2 ? .22 : .32, .15, .05, x + (x < 0 ? .1 : -.1), .4 + i * .33, 2.07);
    // the back of the building is finished too, now that it can be turned round by hand
    for (const x of [-1.85, -.92, 0, .92, 1.85]) { windowAt(k, .5, 1.05, x, 2.7, -2.28); windowAt(k, .5, 1.05, x, .85, -2.28); pedi(x, 3.82, -2.36, .7); }
    for (const s of [-1, 1]) for (const x of [-1.2, -.4, .4, 1.2]) { windowAt(k, .46, .95, s * 4.25 + x, .72, -2.23); windowAt(k, .46, .95, s * 4.25 + x, 2.2, -2.23); }
    for (const x of [-2.45, 2.45]) for (let i = 0; i < 12; i++) k.box('trim', i % 2 ? .22 : .32, .15, .05, x + (x < 0 ? .1 : -.1), .4 + i * .33, -2.27);
    k.box('wood', .8, 1.3, .06, 0, .32, -2.28);
    // door
    k.box('wood', .9, 1.55, .06, 0, .32, 2.08); k.box('frame', 1.06, .08, .08, 0, 1.87, 2.08);
    k.box('frame', .03, 1.55, .08, 0, .32, 2.1);
  }, [0, B, -.6]);
  // portico: steps, columns, entablature with the name, pediment with the gold star
  const sign = signTexture('THE CLARUS SCHOOL', 2368, 192, { word: true });
  stage('portico', k => {
    for (let i = 0; i < 4; i++) k.box('trim', 4.4 - i * .12, .1, 1.7 - i * .18 + .5, 0, i * .1, .2 + i * .09);
    const top = .4;
    for (const x of [-1.5, -.5, .5, 1.5]) {
      k.box('trim', .36, .12, .36, x, top, .55);
      k.cyl('card', .12, .14, 2.85, x, top + .12, .55, 24);
      k.box('trim', .36, .14, .36, x, top + 2.97, .55);
    }
    k.box('card', 4.0, .46, 1.3, 0, top + 3.11, .2);
    k.box('trim', 4.14, .09, 1.42, 0, top + 3.57, .2);
    const ped = new THREE.Shape(); ped.moveTo(-2.07, 0); ped.lineTo(2.07, 0); ped.lineTo(0, .82); ped.closePath();
    const pg = new THREE.ExtrudeGeometry(ped, { depth: 1.3, bevelEnabled: false }); pg.translate(0, top + 3.66, -.45); k.geo('card', pg);
    const st = new THREE.ExtrudeGeometry(starShape(), { depth: .05, bevelEnabled: true, bevelThickness: .015, bevelSize: .012, bevelSegments: 1 });
    st.scale(.5, .5, 1); st.translate(0, top + 3.97, .86); k.geo('gold', st);
  }, [0, B, 1.55]);
  // the name on the frieze (its own plane so it can carry the texture)
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(3.7, .3), new THREE.MeshStandardMaterial({ map: sign, roughness: .85 }));
  fr.position.set(0, .4 + 3.34, .851); fr.name = 'frieze';
  stages.find(s => s.name === 'portico').add(fr);
  // roof: parapets and the cupola with the star on top
  stage('roof', k => {
    k.cyl('trim', .82, .82, .16, 0, 0, 0, 8);
    k.cyl('card', .62, .62, .7, 0, .16, 0, 8);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; windowAt(k, .22, .38, Math.sin(a) * .6, .32, Math.cos(a) * .6); }
    k.cyl('trim', .7, .7, .08, 0, .86, 0, 8);
    const dome = new THREE.SphereGeometry(.6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); dome.translate(0, .94, 0); k.geo('crimson', dome);
    k.cyl('gold', .02, .02, .5, 0, 1.5, 0, 6);
    const st = new THREE.ExtrudeGeometry(starShape(), { depth: .04, bevelEnabled: false }); st.scale(.42, .42, 1); st.translate(0, 2.08, -.02); k.geo('gold', st);
  }, [0, B + 4.9, -.7]);
  // grounds: trees, hedges, lamps, flag
  stage('trees', k => {
    for (const [x, z, s] of [[-6.9, -3.4, 1.15], [-5.2, -4.1, .95], [6.8, -3.5, 1.2], [5.1, -4.2, .9], [-7, 3.9, 1.05], [7, 3.8, 1.1], [-3.2, 4.3, .8], [3.3, 4.3, .85], [-7.2, .4, .9], [7.2, .2, .95]]) treeAt(k, x, z, s);
    for (const s of [-1, 1]) {
      k.rbox('leaf', 3.4, .26, .36, s * 3.3, 0, 1.85, .1);
      for (const z of [2.2, 4.0]) { k.cyl('frame', .025, .03, .85, s * 1.55, 0, z, 8); k.sphere('lamp', .07, s * 1.55, .9, z, 1); }
    }
    k.cyl('frame', .02, .025, 2.6, 5.6, 0, 2.1, 6);
    for (const s of [-1, 1]) for (const z of [3.1, 4.5]) { k.cyl('wood', .04, .05, .18, s * 2.35, 0, z, 6); const c = new THREE.ConeGeometry(.26, 1.55, 14); c.translate(s * 2.35, .18 + .775, z); k.geo('cypress', c); }
    // fountain
    const ring = new THREE.TorusGeometry(.62, .09, 10, 40); ring.rotateX(Math.PI / 2); ring.translate(0, .12, 4.45); k.geo('marble', ring);
    k.cyl('marble', .66, .7, .1, 0, 0, 4.45, 40); k.cyl('water', .58, .58, .06, 0, .08, 4.45, 40);
    k.cyl('marble', .08, .12, .5, 0, .1, 4.45, 16); k.cyl('marble', .28, .12, .1, 0, .58, 4.45, 24); k.cyl('water', .22, .22, .03, 0, .66, 4.45, 24);
    // flower beds along the forecourt
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.sphere(i % 3 ? 'bloom' : 'leaf2', .07, s * (2.2 + i * .3), .07, 1.55, 1);
  }, [0, B, 0]);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(.62, .38, 8, 1), M.crimson); flag.position.set(5.92, 2.4, 2.1); flag.castShadow = false; flag.name = 'flag';
  const fp = flag.geometry.attributes.position; for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin((fp.getX(i) + .31) * 7) * .025); fp.needsUpdate = true; flag.geometry.computeVertexNormals();
  stages.find(s => s.name === 'trees').add(flag);
  // re-anchor: every stage was drawn around the origin offset by its anchor
  stages.forEach(g => { const [ax, ay, az] = g.userData.anchor; g.position.set(ax, ay, az); });
  return stages;
}

/* ───────── the Junior building: two gabled houses, a link block, a little playground ───────── */
export function juniorStages(M) {
  const stages = [];
  const stage = (name, fn, anchor = [0, 0, 0], kind = 'rise') => { const k = new Kit(); fn(k); const g = k.build(M); g.name = name; g.userData.kind = kind; g.position.set(...anchor); stages.push(g); return g; };
  const T = .42, B = T + .03;
  stage('board', k => {
    k.rbox('board', 13, .32, 9.4, 0, .1, 0, .08); k.box('edge', 13.02, .1, 9.42, 0, 0, 0);
    k.box('lawn', 12.3, .03, 8.7, 0, T, 0);
    k.box('stone', 1.8, .035, 3.2, -1.6, T, 2.9); k.box('stone', 7.8, .035, 1.3, -.6, T, 1.2);
    k.cyl('sand', 1.15, 1.15, .05, 3.9, T, 2.6, 32);
  }, [0, 0, 0], 'none');
  const gable = (k, mat, w, d, h, x, y, z) => {           // a pitched roof as an extruded triangle, ridge along x
    const s = new THREE.Shape(); s.moveTo(-d / 2 - .18, 0); s.lineTo(d / 2 + .18, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w + .3, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - (w + .3) / 2, y, z); k.geo(mat, g);
  };
  stage('houses', k => {
    for (const [x, roof] of [[-3.5, 'crimson'], [.1, 'sand']]) {
      k.box('card', 3.1, 2.3, 3.2, x, 0, -.6);
      k.box('trim', 3.2, .1, 3.3, x, 1.12, -.6);
      gable(k, roof, 3.1, 3.2, 1.35, x, 2.3, -.6);
      const tri = new THREE.Shape(); tri.moveTo(-1.55, 0); tri.lineTo(1.55, 0); tri.lineTo(0, 1.22); tri.closePath();
      const tg = new THREE.ExtrudeGeometry(tri, { depth: .02, bevelEnabled: false }); tg.translate(x, 2.3, 1.0); k.geo('card', tg);
      windowAt(k, .78, .78, x - .75, .35, 1.02); windowAt(k, .78, .78, x + .75, .35, 1.02);
      windowAt(k, .62, .62, x - .75, 1.42, 1.02); windowAt(k, .62, .62, x + .75, 1.42, 1.02);
      const rw = new THREE.CylinderGeometry(.3, .3, .05, 24); rw.rotateX(Math.PI / 2); rw.translate(x, 2.75, 1.0); k.geo('glass', rw);
      // back and outer side windows
      windowAt(k, .7, .7, x - .75, .4, -2.22); windowAt(k, .7, .7, x + .75, .4, -2.22); windowAt(k, .58, .58, x - .75, 1.45, -2.22); windowAt(k, .58, .58, x + .75, 1.45, -2.22);
      const tb = new THREE.ExtrudeGeometry(tri, { depth: .02, bevelEnabled: false }); tb.translate(x, 2.3, -2.22); k.geo('card', tb);
      const rb = new THREE.CylinderGeometry(.26, .26, .05, 24); rb.rotateX(Math.PI / 2); rb.translate(x, 2.75, -2.2); k.geo('glass', rb);
    }
    // link block with the entrance and a canopy
    k.box('card', 2.6, 1.7, 2.4, 3.3, 0, -.3); k.box('trim', 2.8, .14, 2.6, 3.3, 1.7, -.3);
    windowAt(k, 1.6, .7, 3.3, .75, .92);
    windowAt(k, 1.6, .7, 3.3, .75, -1.52); windowAt(k, .7, .7, 4.62, .75, -.3, 'x');
    for (const z of [-1.2, 0]) { windowAt(k, .62, .7, -5.07, .4, z - .6, '-x'); windowAt(k, .62, .7, 1.67, .4, z - .6, 'x'); }
    k.box('wood', .8, 1.2, .06, -1.7, 0, .9); k.box('crimson', 1.4, .08, .7, -1.7, 1.3, 1.15);
    k.cyl('frame', .02, .02, 1.3, -2.3, 0, 1.45, 6); k.cyl('frame', .02, .02, 1.3, -1.1, 0, 1.45, 6);
    k.box('card', 1.1, 1.9, 1.3, -1.7, 0, .2);
  }, [0, B, -1.3]);
  const sign = signTexture('CLARUS EYES', 1536, 192);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .2), new THREE.MeshStandardMaterial({ map: sign, roughness: .85 }));
  sg.position.set(-1.7, 1.62, .87); stages[1].add(sg);
  stage('play', k => {
    // slide
        const slide = new THREE.BoxGeometry(.6, .05, 1.9); slide.rotateX(-.55); slide.translate(0, .48, .95); k.geo('sand', slide);
    k.box('card', .7, .9, .7, 0, 0, -.6); k.box('crimson', .8, .08, .8, 0, .9, -.6);
    for (const x of [-.3, .3]) k.cyl('frame', .02, .02, 1.25, x, 0, -.95, 6);
  }, [3.9, B, 1.2]);
  stage('trees', k => {
    for (const [x, z, s] of [[-5.6, -3.4, 1], [-4.2, -3.9, .8], [5.4, -3.3, 1.05], [2.4, -3.6, .85], [-5.6, 3.2, .9], [5.6, .2, .85], [-2.9, 3.4, .7]]) treeAt(k, x, z, s);
    for (const x of [-.1, -3.3]) k.rbox('leaf', 1.4, .22, .32, x, 0, 1.5, .1);
    for (const x of [-2.45, -.95]) { k.cyl('wood', .035, .045, .16, x, 0, 2.0, 6); const c = new THREE.ConeGeometry(.2, 1.1, 12); c.translate(x, .16 + .55, 2.0); k.geo('cypress', c); }
    for (let i = 0; i < 14; i++) k.sphere(i % 2 ? 'bloom' : 'sand', .065, -5.4 + i * .28, .07, 2.75, 1);
    for (let i = 0; i < 26; i++) k.box('card', .05, .32, .05, -5.75 + i * .46, 0, 4.15);
    k.box('card', 12, .04, .04, 0, .22, 4.15); k.box('card', 12, .04, .04, 0, .1, 4.15);
  }, [0, B, 0]);
  return stages;
}

/* ───────── Clarus Peak: the secondary campus (concept) — a modern three-storey block with glass bands,
   a tower with an observatory dome, a sports court and a flagpole ───────── */
export function peakStages(M) {
  const stages = [];
  const stage = (name, fn, anchor = [0, 0, 0], kind = 'rise') => { const k = new Kit(); fn(k); const g = k.build(M); g.name = name; g.userData.kind = kind; g.position.set(...anchor); stages.push(g); return g; };
  const T = .42, B = T + .03;
  stage('board', k => {
    k.rbox('board', 13, .32, 9.4, 0, .1, 0, .08); k.box('edge', 13.02, .1, 9.42, 0, 0, 0);
    k.box('lawn', 12.3, .03, 8.7, 0, T, 0);
    k.box('stone', 2.2, .035, 3.4, -1.2, T, 2.75); k.box('stone', 10.6, .035, 1.1, 0, T, .9);
    // the sports court with white lines
    k.box('crimson', 4.6, .03, 2.9, 3.6, T + .005, 2.75);
    k.box('card', 4.4, .012, .04, 3.6, T + .04, 1.42); k.box('card', 4.4, .012, .04, 3.6, T + .04, 4.08);
    k.box('card', .04, .012, 2.7, 1.42, T + .04, 2.75); k.box('card', .04, .012, 2.7, 5.78, T + .04, 2.75); k.box('card', .04, .012, 2.7, 3.6, T + .04, 2.75);
    const ring = new THREE.TorusGeometry(.55, .02, 6, 40); ring.rotateX(Math.PI / 2); ring.translate(3.6, T + .045, 2.75); k.geo('card', ring);
  }, [0, 0, 0], 'none');
  stage('block', k => {
    const W = 7.2, D = 2.6, H = 3.3, X = -1.9, Z = -1.9;
    k.box('card', W, H, D, X, 0, Z);
    for (const y of [1.08, 2.18]) k.box('trim', W + .08, .08, D + .08, X, y, Z);
    k.box('trim', W + .2, .16, D + .2, X, H, Z);
    // three storeys of windows, front and back
    for (const y of [.3, 1.4, 2.5]) for (let i = 0; i < 7; i++) { const x = X - W / 2 + .55 + i * 1.02; windowAt(k, .7, .56, x, y, Z + D / 2 + .02); windowAt(k, .7, .56, x, y, Z - D / 2 - .02); }
    for (const y of [.3, 1.4, 2.5]) { windowAt(k, .6, .56, X - W / 2 - .02, y, Z, '-x'); }
    // the entrance: a tall glass bay with a royal-blue fin and canopy
    k.box('glass', 1.3, 2.9, .08, X + 1.2, 0, Z + D / 2 + .06);
    for (let j = 0; j < 4; j++) k.box('frame', .03, 2.9, .1, X + .6 + j * .4, 0, Z + D / 2 + .07);
    k.box('crimson', .22, 3.5, .5, X + .42, 0, Z + D / 2 + .1);
    k.box('frame', 1.9, .08, .9, X + 1.2, 1.05, Z + D / 2 + .45);
    // the tower and its observatory dome
    k.box('card', 1.7, 4.7, 1.7, 3.2, 0, -2.0);
    k.box('trim', 1.8, .14, 1.8, 3.2, 4.7, -2.0);
    for (const y of [.5, 1.6, 2.7]) { windowAt(k, .34, .7, 3.2, y, -2.0 + .87); windowAt(k, .34, .7, 3.2 - .87, y, -2.0, '-x'); }
    const dome = new THREE.SphereGeometry(.74, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); dome.translate(3.2, 4.84, -2.0); k.geo('marble', dome);
    k.box('frame', .12, .9, .02, 3.2, 4.9, -1.3);
    k.geo('gold', (() => { const g = new THREE.CylinderGeometry(.32, .32, .04, 32); g.rotateX(Math.PI / 2); g.translate(3.2, 3.95, -2.0 + .88); return g; })());
    // a low link to the tower
    k.box('card', 1.3, 1.1, 1.6, 1.9, 0, -2.0); windowAt(k, .8, .5, 1.9, .35, -2.0 + .82);
  }, [0, B, 0]);
  const sign = signTexture('CLARUS PEAK', 1536, 192);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .2), new THREE.MeshStandardMaterial({ map: sign, roughness: .85 }));
  sg.position.set(-.7, 3.12, -.44); stages[1].add(sg);
  stage('court', k => {
    for (const x of [1.55, 5.65]) { k.cyl('frame', .035, .035, 1.25, x, 0, 2.75, 8); k.box('card', .06, .36, .52, x + (x < 3 ? .08 : -.08), 1.1, 2.75); }
    for (let i = 0; i < 5; i++) k.rbox('wood', .9, .14, .3, -5.2 + i * 1.05, 0, 3.9, .04);
  }, [0, B, 0]);
  stage('flag', k => {
    k.cyl('frame', .03, .04, 2.6, -5.4, 0, .9, 8); k.box('crimson', .7, .42, .02, -5.03, 2.1, .9);
    k.cyl('stone', .3, .34, .08, -5.4, 0, .9, 20);
  }, [0, B, 0]);
  stage('trees', k => {
    for (const [x, z, s] of [[-5.7, -3.5, 1], [-4.4, 2.3, .8], [5.7, -3.4, 1.05], [5.8, -1.2, .8], [-5.6, 3.6, .9], [.6, 3.9, .75], [-2.6, 3.7, .7]]) treeAt(k, x, z, s);
    for (const x of [-4.6, -3.2, -1.8, -.4, 1.0]) k.rbox('leaf', .9, .22, .3, x, 0, .2, .1);
  }, [0, B, 0]);
  return stages;
}

/* ───────── a small renderer kit ───────── */
export function makeRenderer(canvas, pr) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  r.setClearColor(0x000000, 0);
  r.setPixelRatio(pr);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.04;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
export function stageScene(renderer, stages, { shadowSize = 2048, span = 11 } = {}) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5;
  pm.dispose();
  const model = new THREE.Group(); stages.forEach(s => model.add(s)); scene.add(model);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xCFC2AA, .55));
  const key = new THREE.DirectionalLight(0xFFF1DC, 3.0); key.position.set(-7, 12, 9); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 40 });
  key.shadow.mapSize.set(shadowSize, shadowSize); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xDCE6FF, .5); fill.position.set(8, 5, -6); scene.add(fill);
  // a soft contact shadow under the board, on the page itself
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: 0x182539, opacity: .18 }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = -.001; catcher.receiveShadow = true; scene.add(catcher);
  return { scene, model, key };
}

/* ───────── construction: the board slides in, pieces gather from around the site and rise into place,
 * the roof drops on last. Shared by the hero and the campus cards. ───────── */
function assemble(tl, stages, { scatter = false } = {}) {
  const board = stages[0], rest = stages.slice(1);
  tl.from(board.position, { y: -1.2, duration: 1.4, ease: 'expo.out' }, 0).from(board.scale, { x: .9, z: .9, duration: 1.4, ease: 'expo.out' }, 0);
  rest.forEach((s, i) => {
    const at = .45 + i * .18;
    if (s.name === 'roof') { tl.from(s.position, { y: '+=2.2', duration: 1.5, ease: 'expo.out' }, 1.1); return; }
    tl.from(s.scale, { y: .001, duration: 1.3, ease: 'expo.out' }, at);
    if (scatter) {
      const a = i * 2.1 + 1, r = 5 + i;
      tl.from(s.position, { x: `+=${Math.sin(a) * r}`, z: `+=${Math.cos(a) * r}`, y: '+=2.5', duration: 1.5, ease: 'power4.out' }, at - .1);
      tl.from(s.rotation, { y: (i % 2 ? 1 : -1) * .9, duration: 1.5, ease: 'power4.out' }, at - .1);
    }
  });
  return tl;
}

/* ───────── the camera walks a full circle around the model; light and model stay put,
 * so the shadow map is drawn once (and again only while the model is assembling) ───────── */
function orbitCamera(camera, angle, d, el, look) {
  camera.position.set(Math.sin(angle) * d * Math.cos(el), Math.sin(el) * d + look, Math.cos(angle) * d * Math.cos(el));
  camera.lookAt(0, look, 0);
}
function liveLoop(canvas, renderer, scene, camera, frame) {
  let visible = false;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '80px' }).observe(canvas);
  window.gsap.ticker.add(time => { if (!visible || document.hidden) return; if (frame(time)) renderer.render(scene, camera); });
}

/* ───────── hero ───────── */
export async function heroModel(canvas, { onReady } = {}) {
  if (document.fonts) { try { await document.fonts.load('900 48px "Clarus Serif"'); } catch (e) {} }
  const M = makeMaterials();
  const stages = seniorStages(M);
  const renderer = makeRenderer(canvas, Math.min(devicePixelRatio || 1, SMALL() ? 1.5 : 2));
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const { scene } = stageScene(renderer, stages, { shadowSize: SMALL() ? 1024 : 2048 });
  const camera = new THREE.PerspectiveCamera(24, 1.5, .5, 120);
  const flag = scene.getObjectByName('flag');
  const state = { turn: 0, scroll: 0, mx: 0, my: 0, tmx: 0, tmy: 0, a: 0 };
  let dirty = true;
  function size() {
    const r = canvas.getBoundingClientRect(); renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
    camera.aspect = r.width / Math.max(1, r.height); camera.fov = camera.aspect < 1.2 ? 30 : 24; camera.updateProjectionMatrix(); dirty = true;
  }
  size(); addEventListener('resize', size);
  const tt = new Turntable(canvas, { center: -.35, range: .72, sweep: 8, hold: 2.4 });
  const place = () => orbitCamera(camera, -state.a + state.scroll * .5 + state.turn, camera.aspect < 1.2 ? 33 : camera.aspect > 1.9 ? 27.5 : 31, .42 + state.my * .05 - state.scroll * .06, 1.3);

  // assembly: board slides in, the building rises floor by floor, the dome drops on, the gardens grow
  const tl = window.gsap.timeline({ paused: true, defaults: { ease: 'expo.out' }, onUpdate: () => { dirty = true; renderer.shadowMap.needsUpdate = true; }, onComplete: () => { renderer.shadowMap.needsUpdate = true; } });
  if (!REDUCE) {
    assemble(tl, stages);
    tl.from(state, { turn: -1.4, duration: 3.4, ease: 'power3.out' }, 0);
  }
  if (!REDUCE) {
    addEventListener('pointermove', e => { state.tmx = e.clientX / innerWidth * 2 - 1; state.tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    window.ScrollTrigger.create({ trigger: canvas, start: 'top top', end: 'bottom top', onUpdate: s => { state.scroll = s.progress; } });
  }
  let last = 0, t0 = 0;
  liveLoop(canvas, renderer, scene, camera, time => {
    const dt = Math.min(.05, time - (last || time)); last = time;
    state.a = tt.update(dt);
    state.mx += (state.tmx - state.mx) * .06; state.my += (state.tmy - state.my) * .06;
    if (flag && !REDUCE) { const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .31; p.setZ(i, Math.sin(x * 7 - time * 4) * .03 * x); } p.needsUpdate = true; }
    if (REDUCE && !dirty) return false;
    place(); dirty = false; return true;
  });
  place(); renderer.render(scene, camera);
  onReady && onReady();
  return { play: () => tl.play(0), resize: size };
}

/* ───────── campus cards: each model turns a full circle while its card is on screen ───────── */
export async function campusLive(canvas, kind, { start = 0, speed = 1 } = {}) {
  if (document.fonts) { try { await document.fonts.load('900 48px "Clarus Serif"'); } catch (e) {} }
  const M = makeMaterials();
  const stages = kind === 'junior' ? juniorStages(M) : kind === 'peak' ? peakStages(M) : seniorStages(M);
  const renderer = makeRenderer(canvas, Math.min(devicePixelRatio || 1, SMALL() ? 1.4 : 2));
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const { scene } = stageScene(renderer, stages, { shadowSize: 1024, span: kind === 'junior' ? 9 : 11 });
  const camera = new THREE.PerspectiveCamera(24, 1.5, .5, 120);
  const size = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  const d = kind === 'junior' ? 28 : 30, look = kind === 'junior' ? 1.1 : kind === 'peak' ? 1.7 : 1.4;
  if (!REDUCE) {
    const tl = assemble(window.gsap.timeline({ paused: true, onUpdate: () => { renderer.shadowMap.needsUpdate = true; }, onComplete: () => { renderer.shadowMap.needsUpdate = true; } }), stages, { scatter: true });
    tl.progress(0);
    window.ScrollTrigger.create({ trigger: canvas, start: 'top 85%', once: false, onEnter: () => { if (!tl.isActive() && tl.progress() === 0) tl.play(); } });
  }
  const tt = new Turntable(canvas, { center: -start, range: .7, sweep: 7 + speed, hold: 2.2 });
  let last = 0, hover = 0, th = 0;
  canvas.parentElement.addEventListener('pointerenter', () => { th = 1; });
  canvas.parentElement.addEventListener('pointerleave', () => { th = 0; });
  liveLoop(canvas, renderer, scene, camera, time => {
    const dt = Math.min(.05, time - (last || time)); last = time;
    hover += (th - hover) * .08;
    orbitCamera(camera, -tt.update(dt), d * (1 - hover * .08), .4, look);
    return true;
  });
  orbitCamera(camera, start, d, .4, look); renderer.render(scene, camera);
}

/* ───────── for the Clarus Junior walk: the Senior building as a small model at the end of the path ───────── */
export function seniorBuilding() {
  const M = makeMaterials();
  const g = new THREE.Group(); seniorStages(M).forEach(s => g.add(s));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
