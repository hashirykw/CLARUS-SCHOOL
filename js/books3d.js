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
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .16 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

/* ── palette: the logo's navy and royal blues into sky, with amber and the house colours as accents ── */
const STOPS = ['#13254A', '#0E3BA8', '#1D5CD0', '#2C9BFF', '#7CC2FF'].map(c => new THREE.Color(c));
const ACCENTS = ['#F5A300', '#E5483B', '#3FA45B', '#F5B400'].map(c => new THREE.Color(c));
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eOut = k => 1 - Math.pow(1 - k, 4);
const seg = (p, a, b) => clamp((p - a) / (b - a));

/* ── the instanced shelf of books ── */
let N = 0, books = [], coverMesh = null, pageMesh = null, STACK = false, HERO = 0;
const coverMat = new THREE.MeshPhysicalMaterial({ roughness: .5, clearcoat: .45, clearcoatRoughness: .35 });
const pageMat = new THREE.MeshStandardMaterial({ color: 0xF6F0E2, roughness: .85 });
const unit = new THREE.BoxGeometry(1, 1, 1);
function build() {
  if (coverMesh) { scene.remove(coverMesh, pageMesh); coverMesh.dispose(); pageMesh.dispose(); }
  STACK = innerWidth / innerHeight < .9;
  N = STACK ? 22 : (innerWidth < 1100 ? 44 : 56);
  books = [];
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), t = rnd(.15, .27), h = rnd(1.45, 1.85), d = rnd(1.02, 1.18);
    let col;
    if (Math.random() < .14) col = ACCENTS[Math.floor(Math.random() * ACCENTS.length)].clone();
    else { const f = u * (STOPS.length - 1), k = Math.min(STOPS.length - 2, Math.floor(f)); col = STOPS[k].clone().lerp(STOPS[k + 1], f - k); col.offsetHSL(0, 0, rnd(-.04, .04)); }
    books.push({ u, t, h, d, col, ph: rnd(0, 6.28), shelfX: acc + t / 2 });
    acc += t + .012;
  }
  books.forEach(b => b.shelfX -= acc / 2);
  HERO = Math.floor(N / 2);
  books[HERO].col = new THREE.Color('#F5A300');   // the book that opens
  coverMesh = new THREE.InstancedMesh(unit, coverMat, N); pageMesh = new THREE.InstancedMesh(unit, pageMat, N);
  coverMesh.castShadow = pageMesh.castShadow = true; coverMesh.receiveShadow = true;
  books.forEach((b, i) => coverMesh.setColorAt(i, b.col));
  coverMesh.instanceColor.needsUpdate = true;
  scene.add(coverMesh, pageMesh);
}

/* ── the hero book: covers, spine and pages, with drawn pages ── */
const W = 1.55, H = 2.05, T = .34;
function pageTexture(draw) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * H / W);
  const g = c.getContext('2d'); draw(g, c.width, c.height);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
const logo = new Image(); logo.src = '/assets/clarus-mark.svg';
function drawCover(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#F5A300'); gr.addColorStop(1, '#E08E00');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(19,37,74,.35)'; g.lineWidth = 6; g.strokeRect(60, 60, w - 120, h - 120);
  if (logo.complete && logo.naturalWidth) g.drawImage(logo, w / 2 - 120, h * .26, 240, 240);
  g.fillStyle = '#13254A'; g.textAlign = 'center';
  g.font = '700 92px "Clarus Serif", Georgia, serif'; g.fillText('The Clarus', w / 2, h * .62); g.fillText('Steps', w / 2, h * .62 + 104);
  g.font = '700 30px "Clarus Sans", Arial, sans-serif'; g.fillText('EYES  ·  RISE  ·  PEAK', w / 2, h * .84);
}
function drawLeft(g, w, h) {
  g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(w - 90, 0, w, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(19,37,74,.14)'); g.fillStyle = sh; g.fillRect(w - 90, 0, 90, h);
  g.fillStyle = '#F5A300'; g.fillRect(110, 150, 70, 8);
  g.fillStyle = '#13254A'; g.textAlign = 'left';
  g.font = '700 96px "Clarus Serif", Georgia, serif'; g.fillText('Three steps,', 110, 300); g.fillText('one journey.', 110, 410);
  g.font = '400 40px "Clarus Sans", Arial, sans-serif'; g.fillStyle = '#3C4A66';
  ['From Montessori to O Levels', 'and Matric, one class', 'opening every year.'].forEach((l, i) => g.fillText(l, 110, 540 + i * 56));
  g.font = 'italic 400 40px "Clarus Serif", Georgia, serif'; g.fillStyle = '#1D5CD0'; g.fillText('Every child has a spark.', 110, h - 170);
}
function drawRight(g, w, h) {
  g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(0, 0, 90, 0); sh.addColorStop(0, 'rgba(19,37,74,.14)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, 90, h);
  const rows = [['01', 'Clarus EYES', 'Montessori to KG', '#3FA45B'], ['02', 'Clarus Rise', 'Class I to V', '#1D5CD0'], ['03', 'Clarus Peak', 'Class VI to O Levels', '#E5483B']];
  rows.forEach(([n, t, s, c], i) => {
    const y = 210 + i * 330;
    g.fillStyle = c; g.beginPath(); g.roundRect(110, y - 70, 110, 110, 22); g.fill();
    g.fillStyle = '#fff'; g.font = '700 50px "Clarus Sans", Arial, sans-serif'; g.textAlign = 'center'; g.fillText(n, 165, y + 2);
    g.textAlign = 'left'; g.fillStyle = '#13254A'; g.font = '700 70px "Clarus Serif", Georgia, serif'; g.fillText(t, 260, y - 6);
    g.fillStyle = '#6B7488'; g.font = '400 38px "Clarus Sans", Arial, sans-serif'; g.fillText(s, 262, y + 46);
    if (i < 2) { g.fillStyle = 'rgba(19,37,74,.1)'; g.fillRect(110, y + 120, w - 220, 3); }
  });
}
const hero = new THREE.Group(), coverPivot = new THREE.Group();
let texCover, texLeft, texRight;
function buildHero() {
  texCover = pageTexture(drawCover); texLeft = pageTexture(drawLeft); texRight = pageTexture(drawRight);
  const amber = new THREE.MeshPhysicalMaterial({ color: 0xF5A300, roughness: .4, clearcoat: .7, clearcoatRoughness: .25 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xF4EEDF, roughness: .9 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, .04), amber); back.position.z = -T / 2 + .02;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(.05, H, T), amber); spine.position.x = -W / 2 + .025;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(W - .08, H - .08, T - .08),
    [edge, edge, edge, edge, new THREE.MeshBasicMaterial({ map: texRight, toneMapped: false }), edge]);
  pages.position.x = .02;
  const front = new THREE.Mesh(new THREE.BoxGeometry(W, H, .04),
    [amber, amber, amber, amber, new THREE.MeshPhysicalMaterial({ map: texCover, roughness: .45, clearcoat: .6 }), new THREE.MeshBasicMaterial({ map: texLeft, toneMapped: false })]);
  front.position.set(W / 2, 0, .02);
  coverPivot.position.set(-W / 2, 0, T / 2 - .04); coverPivot.add(front);
  [back, spine, pages, front].forEach(m => { m.castShadow = true; m.receiveShadow = true; });
  hero.add(back, spine, pages, coverPivot);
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
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), off = new THREE.Vector3();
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
    if (STACK) { qa.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); e.set(0, 0, Math.PI / 2); q.setFromEuler(e).premultiply(qa); }
    v.set(x, y, z); sc.set(b.t * s, b.h * s, b.d * s);
    m4.compose(v, q, sc); coverMesh.setMatrixAt(i, m4);
    off.set(0, 0, -.018).applyQuaternion(q);
    sc.set(b.t * .8 * s, b.h * .95 * s, b.d * s);
    m4.compose(v.add(off), q, sc); pageMesh.setMatrixAt(i, m4);
  }
  coverMesh.instanceMatrix.needsUpdate = pageMesh.instanceMatrix.needsUpdate = true;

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
