/* books3d.js — the Clarus Steps: a twisting wave of books (a twisting stack on phones).
   Scroll: the wave straightens into a neat shelf → one book slides out and turns to face you →
   its cover swings open on "The Clarus Steps" → the three step cards rise in below.
   Pinned with GSAP ScrollTrigger; renders only while on screen; a still frame for reduced motion. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const sec = document.querySelector('.steps'), pin = document.querySelector('.steps-pin'), cv = document.querySelector('.books3d');
const stTop = document.querySelector('.st-top'), cardsEl = document.querySelector('.st-cards'), countEl = document.querySelector('.st-count b'), hintEl = document.querySelector('.st-count span');
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger } = window;

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
const camera = new THREE.PerspectiveCamera(30, 1, .1, 200);

scene.add(new THREE.HemisphereLight(0xffffff, 0xd8dce6, .9));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(5, 9, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -.0004;
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
scene.add(sun);
const fill = new THREE.DirectionalLight(0xfff4e6, .55); fill.position.set(-6, 3, 10); scene.add(fill);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .16 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

/* ── palette: the logo's navy and royal blues into sky, with amber and the house colours as accents ── */
const STOPS = ['#24477C', '#1F4070', '#24477C', '#91B5D6', '#ACCAE6'].map(c => new THREE.Color(c));
const ACCENTS = ['#E7A94B', '#E5483B', '#3FA45B', '#EFB553'].map(c => new THREE.Color(c));
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eOut = k => 1 - Math.pow(1 - k, 4);
const seg = (p, a, b) => clamp((p - a) / (b - a));

/* ── the instanced shelf of books: each book is two boards, a rounded cloth spine and a recessed page block ── */
let N = 0, books = [], boardMesh = null, spineMesh = null, pageMesh = null, STACK = false, HERO = 0;
const BT = .016, SPD = .06;   // board thickness, spine bulge
function canvasTex(w, h, fn, data) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h);
  const tx = new THREE.CanvasTexture(c); if (!data) tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
// page edges: fine uneven lines, slightly warm
function pageLines(g, w, h, vertical) {
  g.fillStyle = '#F1ECE0'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < (vertical ? w : h); i += 1) {
    const k = Math.random(); if (k < .45) continue;
    g.fillStyle = k > .9 ? 'rgba(149,128,100,.32)' : 'rgba(171,149,121,.16)';
    vertical ? g.fillRect(i, 0, 1, h) : g.fillRect(0, i, w, 1);
  }
  const gr = vertical ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, 'rgba(116,97,69,.10)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(116,97,69,.10)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
const texPageV = canvasTex(256, 64, (g, w, h) => pageLines(g, w, h, true));
const texPageH = canvasTex(64, 256, (g, w, h) => pageLines(g, w, h, false));
// spine atlas (4 designs side by side). R = gold foil, G = label (1) / ink on label (.5), B = cloth luminance
const SPV = 4;
const spineTex = canvasTex(512, 1024, (g, w, h) => {
  const im = g.createImageData(w, h), d = im.data, vw = w / SPV;
  const rect = (v, x0, y0, x1, y1) => [v * vw + x0 * vw, y0 * h, v * vw + x1 * vw, y1 * h];
  const gold = [], label = [], ink = [];
  // design 0: classic two thin bands top and bottom + title block
  gold.push(rect(0, 0, .07, 1, .078), rect(0, 0, .092, 1, .098), rect(0, 0, .902, 1, .908), rect(0, 0, .922, 1, .93));
  for (let k = 0; k < 7; k++) gold.push(rect(0, .36, .2 + k * .045, .64, .2 + k * .045 + .026));
  // design 1: cream label with ink, one thick band
  label.push(rect(1, .14, .16, .86, .34)); for (let k = 0; k < 3; k++) ink.push(rect(1, .3, .2 + k * .045, .7, .2 + k * .045 + .018));
  gold.push(rect(1, 0, .84, 1, .87));
  // design 2: plain with small gold mark low down
  gold.push(rect(2, .3, .78, .7, .8)); gold.push(rect(2, 0, .05, 1, .056));
  // design 3: framed panels
  gold.push(rect(3, 0, .12, 1, .126), rect(3, 0, .4, 1, .406), rect(3, 0, .62, 1, .626), rect(3, 0, .88, 1, .886));
  for (let k = 0; k < 4; k++) gold.push(rect(3, .4, .45 + k * .035, .6, .45 + k * .035 + .02));
  const inR = (r, x, y) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x % vw) / vw, i = (y * w + x) * 4;
    // cloth: fine weave + slow mottling, darker toward the hinges and worn at the ends
    const weave = ((x + (y >> 1)) % 3 === 0 ? -.035 : 0) + ((y % 3 === 0) ? -.03 : 0);
    const mott = .03 * Math.sin(x * .07 + y * .013) * Math.sin(y * .021);
    const hinge = Math.min(1, Math.min(u, 1 - u) / .09), ends = Math.min(1, Math.min(y, h - y) / (h * .02));
    let L = (.9 + weave + mott + (Math.random() - .5) * .05) * (.55 + .45 * hinge) * (.75 + .25 * ends);
    let R = 0, G = 0;
    for (const r of gold) if (inR(r, x, y)) { R = .92 + Math.random() * .08; break; }
    for (const r of label) if (inR(r, x, y)) { G = 1; R = 0; }
    for (const r of ink) if (inR(r, x, y)) G = .5;
    d[i] = R * 255; d[i + 1] = G * 255; d[i + 2] = Math.max(0, Math.min(1, L)) * 255; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}, true);
spineTex.generateMipmaps = false; spineTex.minFilter = THREE.LinearFilter;
const boardMat = new THREE.MeshPhysicalMaterial({ roughness: .62, clearcoat: .2, clearcoatRoughness: .5 });
const spineMat = new THREE.MeshPhysicalMaterial({ roughness: .78, side: THREE.DoubleSide });
spineMat.onBeforeCompile = sh => {
  sh.uniforms.spTex = { value: spineTex };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aVar;\nvarying vec2 vSp;')
    .replace('#include <uv_vertex>', '#include <uv_vertex>\nvSp = vec2((uv.x * .96 + .02 + aVar) / ' + SPV + '.0, uv.y);');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D spTex;\nvarying vec2 vSp;\nvec4 spS;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      spS = texture2D(spTex, vSp);
      diffuseColor.rgb *= spS.b;
      float lab = step(.25, spS.g), ink = lab * (1. - step(.75, spS.g));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .89, .80) * (.8 + .2 * spS.b), lab);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .13, .17), ink);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.92, .72, .34), spS.r);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .3, spS.r);')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 1., spS.r);');
};
const pageMat = new THREE.MeshStandardMaterial({ map: texPageV, roughness: .9 });
const unit = new THREE.BoxGeometry(1, 1, 1);
function build() {
  if (boardMesh) { scene.remove(boardMesh, spineMesh, pageMesh); [boardMesh, spineMesh, pageMesh].forEach(m => m.dispose()); spineMesh.geometry.dispose(); }
  STACK = innerWidth / innerHeight < .9;
  N = STACK ? 22 : (innerWidth < 1100 ? 44 : 56);
  books = [];
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), t = rnd(.15, .27), h = rnd(1.45, 1.85), d = rnd(1.02, 1.18);
    let col;
    if (Math.random() < .14) col = ACCENTS[Math.floor(Math.random() * ACCENTS.length)].clone();
    else { const f = u * (STOPS.length - 1), k = Math.min(STOPS.length - 2, Math.floor(f)); col = STOPS[k].clone().lerp(STOPS[k + 1], f - k); col.offsetHSL(rnd(-.01, .01), rnd(-.18, -.06), rnd(-.06, .03)); }
    books.push({ u, t, h, d, col, ph: rnd(0, 6.28), shelfX: acc + t / 2, v: Math.floor(Math.random() * SPV) });
    acc += t + .012;
  }
  books.forEach(b => b.shelfX -= acc / 2);
  HERO = Math.floor(N / 2);
  books[HERO].col = new THREE.Color('#E7A94B');   // the book that opens
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true, -Math.PI / 2, Math.PI);
  cyl.setAttribute('aVar', new THREE.InstancedBufferAttribute(new Float32Array(books.map(b => b.v)), 1));
  boardMesh = new THREE.InstancedMesh(unit, boardMat, N * 2); spineMesh = new THREE.InstancedMesh(cyl, spineMat, N); pageMesh = new THREE.InstancedMesh(unit, pageMat, N);
  [boardMesh, spineMesh, pageMesh].forEach(m => { m.castShadow = true; m.receiveShadow = true; });
  books.forEach((b, i) => { boardMesh.setColorAt(i * 2, b.col); boardMesh.setColorAt(i * 2 + 1, b.col); spineMesh.setColorAt(i, b.col); });
  boardMesh.instanceColor.needsUpdate = spineMesh.instanceColor.needsUpdate = true;
  scene.add(boardMesh, spineMesh, pageMesh);
}

/* ── the hero book: covers, spine and pages, with drawn pages ── */
const W = 1.55, H = 2.05, T = .34;
function pageTexture(draw) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * H / W);
  const g = c.getContext('2d'); draw(g, c.width, c.height);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
const logo = new Image(); logo.src = '/assets/clarus-mark.svg?v=2';
function drawCover(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#E7A94B'); gr.addColorStop(1, '#D09640');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(36,71,124,.35)'; g.lineWidth = 6; g.strokeRect(60, 60, w - 120, h - 120);
  if (logo.complete && logo.naturalWidth) g.drawImage(logo, w / 2 - 130, h * .26 + 20, 260, 260 * 466 / 603);
  g.fillStyle = '#24477C'; g.textAlign = 'center';
  g.font = '700 92px "Clarus Serif", Georgia, serif'; g.fillText('The Clarus', w / 2, h * .62); g.fillText('Steps', w / 2, h * .62 + 104);
  g.font = '700 30px "Clarus Sans", Arial, sans-serif'; g.fillText('EYES  ·  RISE  ·  PEAK', w / 2, h * .84);
}
function drawLeft(g, w, h) {
  g.fillStyle = '#FBF7ED'; g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(w - 90, 0, w, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(36,71,124,.14)'); g.fillStyle = sh; g.fillRect(w - 90, 0, 90, h);
  g.fillStyle = '#E7A94B'; g.fillRect(110, 150, 70, 8);
  g.fillStyle = '#24477C'; g.textAlign = 'left';
  g.font = '700 96px "Clarus Serif", Georgia, serif'; g.fillText('Three steps,', 110, 300); g.fillText('one journey.', 110, 410);
  g.font = '400 40px "Clarus Sans", Arial, sans-serif'; g.fillStyle = '#455E82';
  ['From Montessori to O Levels', 'and Matric, one class', 'opening every year.'].forEach((l, i) => g.fillText(l, 110, 540 + i * 56));
  g.font = 'italic 400 40px "Clarus Serif", Georgia, serif'; g.fillStyle = '#24477C'; g.fillText('Every child has a spark.', 110, h - 170);
}
function drawRight(g, w, h) {
  g.fillStyle = '#FBF7ED'; g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(0, 0, 90, 0); sh.addColorStop(0, 'rgba(36,71,124,.14)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, 90, h);
  const rows = [['01', 'Clarus EYES', 'Montessori to KG', '#3FA45B'], ['02', 'Clarus Rise', 'Class I to V', '#24477C'], ['03', 'Clarus Peak', 'Class VI to O Levels', '#E5483B']];
  rows.forEach(([n, t, s, c], i) => {
    const y = 210 + i * 330;
    g.fillStyle = c; g.beginPath(); g.roundRect(110, y - 70, 110, 110, 22); g.fill();
    g.fillStyle = '#fff'; g.font = '700 50px "Clarus Sans", Arial, sans-serif'; g.textAlign = 'center'; g.fillText(n, 165, y + 2);
    g.textAlign = 'left'; g.fillStyle = '#24477C'; g.font = '700 70px "Clarus Serif", Georgia, serif'; g.fillText(t, 260, y - 6);
    g.fillStyle = '#6A7C92'; g.font = '400 38px "Clarus Sans", Arial, sans-serif'; g.fillText(s, 262, y + 46);
    if (i < 2) { g.fillStyle = 'rgba(36,71,124,.1)'; g.fillRect(110, y + 120, w - 220, 3); }
  });
}
const hero = new THREE.Group(), coverPivot = new THREE.Group();
let texCover, texLeft, texRight;
function buildHero() {
  texCover = pageTexture(drawCover); texLeft = pageTexture(drawLeft); texRight = pageTexture(drawRight);
  const amber = new THREE.MeshPhysicalMaterial({ color: 0xF5A300, roughness: .4, clearcoat: .7, clearcoatRoughness: .25 });
  const edgeV = new THREE.MeshStandardMaterial({ map: texPageV, roughness: .9 }), edgeH = new THREE.MeshStandardMaterial({ map: texPageH, roughness: .9 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, .04), amber); back.position.z = -T / 2 + .02;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(.05, H, T), amber); spine.position.x = -W / 2 + .025;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(W - .08, H - .08, T - .08),
    [edgeV, edgeV, edgeH, edgeH, new THREE.MeshBasicMaterial({ map: texRight, toneMapped: false }), edgeV]);
  pages.position.x = .02;
  const front = new THREE.Mesh(new THREE.BoxGeometry(W, H, .04),
    [amber, amber, amber, amber, new THREE.MeshPhysicalMaterial({ map: texCover, roughness: .45, clearcoat: .6 }), new THREE.MeshBasicMaterial({ map: texLeft, toneMapped: false })]);
  front.position.set(W / 2, 0, .02);
  coverPivot.position.set(-W / 2, 0, T / 2 - .04); coverPivot.add(front);
  const round = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshPhysicalMaterial({ color: 0xF5A300, roughness: .4, clearcoat: .7, clearcoatRoughness: .25, side: THREE.DoubleSide }));
  round.scale.set(T / 2, H, .07); round.rotation.y = -Math.PI / 2; round.position.x = -W / 2 + .02;
  [back, spine, pages, front, round].forEach(m => { m.castShadow = true; m.receiveShadow = true; });
  hero.add(back, spine, pages, round, coverPivot);
  hero.visible = false; scene.add(hero);
}
// redraw page textures once the fonts and logo have loaded
Promise.all([document.fonts ? document.fonts.ready : 0, new Promise(r => { logo.onload = r; logo.onerror = r; })]).then(() => {
  [[texCover, drawCover], [texLeft, drawLeft], [texRight, drawRight]].forEach(([tx, fn]) => { if (!tx) return; const c = tx.image; fn(c.getContext('2d'), c.width, c.height); tx.needsUpdate = true; });
  render();
});

/* ── layout ── */
const SPAN = () => STACK ? 0 : 13;
function size() {
  const w = pin.clientWidth, h = pin.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = STACK ? 38 : 30; camera.updateProjectionMatrix();
}
/* ── pose every book for a scroll progress p and a clock t ── */
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), off = new THREE.Vector3(), v2 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
let P = 0, clock = 0, chimed = false;
function pose(p, t) {
  const kShelf = ease(seg(p, .02, .3)), kPull = ease(seg(p, .3, .44)), kTurn = ease(seg(p, .42, .6)), kOpen = ease(seg(p, .6, .78)), kCards = eOut(seg(p, .78, .95));
  const kPart = ease(seg(p, .38, .62));
  const live = 1 - kShelf;   // how much the wave still moves
  for (let i = 0; i < N; i++) {
    const b = books[i], u = b.u, c = u - .5;
    let x, y, z, rx, ry, rz;
    if (!STACK) {
      // the wave: a twisting ribbon rising to a crest in the middle
      const crest = Math.exp(-Math.pow(c * 3.6, 2));
      const wx = c * SPAN(), wy = .32 * Math.sin(u * 6.6 + t * .8) + 1.05 * crest;
      const wry = 1.15 * Math.sin(u * 5.2 - t * .55) + .7 + crest * .9, wrz = .16 * Math.sin(u * 9 + t * .9) + crest * .18 * Math.sin(t * .7);
      x = wx + (b.shelfX - wx) * kShelf; y = wy * live + b.h / 2 - .02; z = .35 * Math.sin(u * 4 + t * .5) * live;
      ry = wry * live; rz = wrz * live; rx = 0;
      // part to the sides to make room for the hero book
      const side = c < 0 ? -1 : 1; x += side * kPart * (2.6 + Math.abs(c) * 3) ; z -= kPart * 1.2 * (1 - Math.abs(c));
    } else {
      // phones: a twisting stack of books lying flat
      const sy = c * N * .2;
      x = .25 * Math.sin(u * 7 + t * .7) * live; y = (sy + N * .1 + .2) ; z = 0;
      ry = (1.1 * Math.sin(u * 4.5 - t * .5) + u * 1.6) * live + (Math.random() * 0) ; rz = Math.PI / 2; rx = 0;
      const side = c < 0 ? -1 : 1; x += side * kPart * 4.5; z -= kPart * 2;
    }
    let s = 1;
    if (i === HERO) s = kPull > 0 ? 0 : 1;   // the hero group takes over
    e.set(rx, ry, rz, 'YXZ'); q.setFromEuler(e);
    if (STACK) { qa.setFromAxisAngle(Y, ry); e.set(0, 0, Math.PI / 2); q.setFromEuler(e).premultiply(qa); }
    const part = (mesh, idx, ox, oy, oz, w, hh, dd) => { off.set(ox, oy, oz).applyQuaternion(q); v2.set(x, y, z).add(off); sc.set(w * s || 1e-5, hh * s || 1e-5, dd * s || 1e-5); m4.compose(v2, q, sc); mesh.setMatrixAt(idx, m4); };
    const bt = b.t, bh = b.h, bd = b.d;
    part(boardMesh, i * 2, -(bt / 2 - BT / 2), 0, -.0125, BT, bh, bd - .025);
    part(boardMesh, i * 2 + 1, bt / 2 - BT / 2, 0, -.0125, BT, bh, bd - .025);
    part(pageMesh, i, 0, -.009, -.012, bt - BT * 2 - .004, bh - .026, bd - .05);
    part(spineMesh, i, 0, 0, bd / 2 - .03, bt / 2, bh, SPD);
  }
  boardMesh.instanceMatrix.needsUpdate = spineMesh.instanceMatrix.needsUpdate = pageMesh.instanceMatrix.needsUpdate = true;

  // hero book: from its place in the shelf → pulled forward → turned to face you → opened
  const hb = books[HERO]; const sh = hb.h / H;
  hero.visible = kPull > 0;
  if (hero.visible) {
    const sx0 = STACK ? 0 : hb.shelfX, sy0 = STACK ? (HERO / (N - 1) - .5) * N * .2 + N * .1 + .2 : hb.h / 2;
    const S1 = STACK ? .78 : 1.05, fx = W * .5 * S1 * kOpen, fy = STACK ? 3.2 : 1.55, fz = STACK ? 3.4 : 2.4;   // keep the open spread centred
    hero.position.set(sx0 + (fx - sx0) * kTurn, sy0 + (fy - sy0) * kTurn + kCards * (STACK ? .7 : .35), .3 + kPull * 1.6 + (fz - .3 - 1.6) * kTurn);
    const s0 = (STACK ? hb.d / W : sh); const s = s0 + (S1 - s0) * kTurn; hero.scale.setScalar(s);
    // in the shelf the spine faces you; then the cover turns to face you, tipped back a little
    hero.rotation.set(-.18 * kTurn, (Math.PI / 2) * (1 - kTurn) + .25 * kTurn * (1 - kOpen), STACK ? (Math.PI / 2) * (1 - kTurn) : 0);
    coverPivot.rotation.y = -Math.PI * .97 * kOpen;
  }
  if (kOpen > .5 && !chimed) { chimed = true; window.SFX && SFX.play('chime'); }
  if (kOpen < .3) chimed = false;
  // cards and counter
  if (cardsEl) { cardsEl.style.opacity = kCards; cardsEl.style.translate = `-50% ${(1 - kCards) * 40}px`; cardsEl.classList.toggle('live', kCards > .6); }
  if (stTop && STACK) stTop.style.opacity = 1 - kTurn;
  if (countEl) countEl.textContent = kCards > .5 ? '03' : kOpen > .5 ? '02' : '01';
  if (hintEl) hintEl.style.opacity = 1 - kOpen;
  // camera eases in as the shelf forms
  if (!STACK) { camera.position.set(0, 2.4 + kShelf * .1 - kTurn * .3, 16 - kShelf * 1.2 - kTurn * 3); camera.lookAt(0, 1.15 + kTurn * .35, 0); }
  else { camera.position.set(0, 3.4 + kTurn * .2, 19 - kTurn * 6); camera.lookAt(0, 4.2 - kTurn * 1.2 + kCards * .5, 0); }
}
function render() { pose(P, clock); renderer.render(scene, camera); }

/* ── run ── */
build(); buildHero(); size();
let running = false, visible = false, last = 0;
function loop(now) {
  if (!running) return;
  clock += Math.min(.05, (now - last) / 1000 || 0); last = now;
  render(); requestAnimationFrame(loop);
}
function play() { const want = visible && !document.hidden && !REDUCE; if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (!want) running = false; }
new IntersectionObserver(es => { visible = es[0].isIntersecting; play(); if (!visible) render(); }, { rootMargin: '100px' }).observe(pin);
document.addEventListener('visibilitychange', play);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const was = STACK; STACK = innerWidth / innerHeight < .9; if (was !== STACK || N !== (STACK ? 22 : (innerWidth < 1100 ? 44 : 56))) build(); size(); render(); }, 150); });

if (REDUCE) { P = 1; render(); cardsEl && cardsEl.classList.add('live'); }
else {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({ trigger: pin, start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.2), pin: true, scrub: .9,
    onUpdate: st => { P = st.progress; if (!running) render(); } });
  ScrollTrigger.sort(); ScrollTrigger.refresh();
}
render();
// test hook: ?pxdebug sets the progress directly
if (/[?&]pxdebug/.test(location.search)) window.__books = (p, t = 0) => { P = p; clock = t; render(); };
