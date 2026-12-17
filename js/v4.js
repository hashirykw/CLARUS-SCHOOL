/* v4.js — Clarus V4: fireflies in the intro, the curved carousel of the six values (scroll, drag, arrows, dots),
   and photos scattered in 3D that gather into a collage as you scroll. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
const S = n => window.SFX && SFX.play(n);

let lenis = null;
if (!REDUCE && Lenis) { lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4) }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); window.__lenis = lenis; }

/* ── intro: fireflies drift and glow ── */
const fc = $('.flies'), fx = fc.getContext('2d');
let flies = [], fw = 0, fh = 0, fdpr = 1, fRun = true;
function fSize() { fdpr = Math.min(2, devicePixelRatio || 1); fw = fc.clientWidth; fh = fc.clientHeight; fc.width = fw * fdpr; fc.height = fh * fdpr;
  const n = Math.round(Math.min(70, fw * fh / 22000));
  flies = Array.from({ length: n }, () => ({ x: Math.random() * fw, y: Math.random() * fh, r: 1.2 + Math.random() * 2.4, vx: (Math.random() - .5) * .25, vy: -.1 - Math.random() * .3, p: Math.random() * 6.28, s: .6 + Math.random() * 1.4 })); }
function fDraw(t) {
  fx.setTransform(fdpr, 0, 0, fdpr, 0, 0); fx.clearRect(0, 0, fw, fh);
  for (const f of flies) {
    f.x += f.vx + Math.sin(t / 1400 + f.p) * .25; f.y += f.vy; if (f.y < -10) { f.y = fh + 10; f.x = Math.random() * fw; }
    const a = .35 + .65 * Math.max(0, Math.sin(t / 600 * f.s + f.p));
    const g = fx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 7);
    g.addColorStop(0, `rgba(255,196,77,${.55 * a})`); g.addColorStop(1, 'rgba(245,163,0,0)');
    fx.fillStyle = g; fx.beginPath(); fx.arc(f.x, f.y, f.r * 7, 0, 6.283); fx.fill();
    fx.fillStyle = `rgba(255,236,180,${a})`; fx.beginPath(); fx.arc(f.x, f.y, f.r, 0, 6.283); fx.fill();
  }
}
fSize(); addEventListener('resize', fSize);
if (!REDUCE) { new IntersectionObserver(es => { fRun = es[0].isIntersecting; }).observe(fc); gsap.ticker.add(() => { if (fRun && !document.hidden) fDraw(performance.now()); }); } else fDraw(0);
if (!REDUCE) {
  gsap.from('.intro h1 span', { yPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .12, delay: .1 });
  gsap.from('.intro .kick, .intro-p, .intro-cue, .nav > *', { y: 20, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, delay: .4 });
  gsap.to('.intro-in', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ── curved carousel ── */
const cyl = $('.cyl'), pns = $$('.pn', cyl), N = pns.length, STEP = 44;   // degrees between panels
const COLORS = ['#2C9BFF', '#F5A300', '#E5483B', '#1D5CD0', '#3FA45B', '#F5A300'];
pns.forEach((p, i) => p.style.setProperty('--a', (-i * STEP) + 'deg'));   // the next value waits on the right
const dots = $('.v-dots');
dots.innerHTML = pns.map((p, i) => `<button type="button" role="tab" aria-label="${p.getAttribute('aria-label').split(': ')[1]}" style="--c:${COLORS[i]}"></button>`).join('');
const dotB = $$('button', dots);
let at = -1, rot = 0;
function show(r) {
  rot = r; cyl.style.setProperty('--rot', r + 'deg');
  const i = Math.max(0, Math.min(N - 1, Math.round(r / STEP)));
  pns.forEach((p, k) => { const off = Math.abs(k * STEP - r); p.classList.toggle('dim', off > STEP * .5); p.style.visibility = off > STEP * 2.6 ? 'hidden' : 'visible'; p.setAttribute('aria-hidden', String(k !== i)); });
  if (i !== at) { if (at >= 0) S('tick'); at = i; dotB.forEach((b, k) => b.setAttribute('aria-selected', String(k === i))); }
}
show(0);
let st = null;
const span = () => innerHeight * 4.2;
if (!REDUCE) {
  st = ScrollTrigger.create({ trigger: '.v-pin', start: 'top top', end: () => '+=' + Math.round(span()), pin: true, scrub: .6,
    snap: { snapTo: 1 / (N - 1), duration: { min: .25, max: .7 }, ease: 'power2.inOut', delay: .08 },
    onUpdate: s => show(s.progress * (N - 1) * STEP) });
}
function goTo(i) {
  i = Math.max(0, Math.min(N - 1, i));
  if (!st) return show(i * STEP);
  const y = st.start + (st.end - st.start) * (i / (N - 1));
  lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' });
}
dotB.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
$('.v-prev').addEventListener('click', () => goTo(at - 1));
$('.v-next').addEventListener('click', () => goTo(at + 1));
addEventListener('keydown', e => { const r = $('.v-pin').getBoundingClientRect(); if (r.top > 10 || r.bottom < innerHeight - 10) return;
  if (e.key === 'ArrowRight') goTo(at + 1); if (e.key === 'ArrowLeft') goTo(at - 1); });
// drag to turn
let dx0 = null;
$('.stage').addEventListener('pointerdown', e => { dx0 = e.clientX; });
addEventListener('pointerup', e => { if (dx0 === null) return; const d = e.clientX - dx0; dx0 = null; if (Math.abs(d) > 40) goTo(at + (d < 0 ? 1 : -1)); });
// panel lettering leans with the pointer
if (!REDUCE && matchMedia('(hover:hover)').matches) $('.stage').addEventListener('pointermove', e => {
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  gsap.to('.pn-word', { x: x * 24, y: y * 14, duration: 1, ease: 'expo.out' });
  gsap.to('.pn-art .d', { x: x * -30, y: y * -18, duration: 1.2, ease: 'expo.out' });
});

/* ── scattered photos gather into a collage ── */
const PH = [
  ['/assets/photos/ev-art.webp', 4 / 3], ['/assets/photos/classroom-sun.webp', 3 / 2], ['/assets/photos/ev-science.webp', 4 / 3], ['/assets/photos/ph-4-s.webp', 4 / 3],
  ['/assets/photos/junior-room.webp', 3 / 2], ['/assets/photos/ev-stage.webp', 4 / 3], ['/assets/photos/ph-2-s.webp', 4 / 3], ['/assets/photos/pt-kit-m.webp', 1],
  ['/assets/photos/ev-sports.webp', 4 / 3], ['/assets/photos/ph-5-s.webp', 4 / 3], ['/assets/photos/ph-nursery-s.webp', 4 / 3], ['/assets/photos/ph-smiles-s.webp', 4 / 3],
];
const field = $('.sc-field');
field.innerHTML = PH.map(([src, ar], i) => `<figure class="ph" style="--ar:${ar}"><img src="${src}" alt="" loading="lazy"></figure>`).join('');
const phs = $$('.ph', field);
// final collage: three rows, centred under the heading
function layout() {
  const small = innerWidth < 820, cols = small ? 3 : 6, W = Math.min(innerWidth * .9, 1300), gap = small ? 8 : 14;
  const w = (W - gap * (cols - 1)) / cols;
  return phs.map((el, i) => {
    const c = i % cols, r = Math.floor(i / cols), rows = Math.ceil(phs.length / cols);
    const h = w * .78;
    el.style.setProperty('--w', w + 'px'); el.style.aspectRatio = (w / h).toFixed(3);
    return { x: (c - (cols - 1) / 2) * (w + gap), y: (r - (rows - 1) / 2) * (h + gap) + (small ? 30 : 40), rot: (Math.random() - .5) * 3 };
  });
}
let L = layout();
phs.forEach(el => gsap.set(el, { xPercent: -50, yPercent: -50 }));
if (REDUCE) phs.forEach((el, i) => gsap.set(el, { x: L[i].x, y: L[i].y, rotation: L[i].rot }));
else {
  const tl = gsap.timeline();
  phs.forEach((el, i) => {
    const a = i * 2.39996, rad = (.55 + (i % 4) * .12) * innerWidth;
    tl.fromTo(el, { x: Math.cos(a) * rad, y: Math.sin(a) * rad * .55, z: -600 - (i % 5) * 260, rotationX: (Math.random() - .5) * 70, rotationY: (Math.random() - .5) * 90, rotation: (Math.random() - .5) * 60, opacity: 0 },
      { x: () => L[i].x, y: () => L[i].y, z: 0, rotationX: 0, rotationY: 0, rotation: () => L[i].rot, opacity: 1, ease: 'power3.out', duration: 1 }, i * .045);
  });
  tl.from('.sc-head > *', { y: 40, opacity: 0, stagger: .1, duration: .4 }, 0).from('.sc-cta', { y: 30, opacity: 0, duration: .3 }, .85);
  ScrollTrigger.create({ trigger: '.sc-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.6), pin: true, scrub: .8, animation: tl, invalidateOnRefresh: true,
    onRefresh: () => { L = layout(); } });
}

/* ── close ── */
if (!REDUCE) gsap.from('.end h2 span, .end-btns', { y: 40, opacity: 0, stagger: .12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.end', start: 'top 75%' } });
addEventListener('load', () => ScrollTrigger.refresh());
// test hook
if (/[?&]pxdebug/.test(location.search)) window.__v4 = { show, goTo };
})();
