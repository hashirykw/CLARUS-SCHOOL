/* v2.js — Clarus V2 (combined): loader, menu, smooth scroll, fireflies hero, the values card stack,
   the Clarus Way word cards, the journey, the moments gallery, the spaces slider and the closing.
   The 3D books live in books3d.js; sounds in sfx3.js; theme and cookies in prefs.js. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
const S = (n, g) => window.SFX && SFX.play(n, g);

/* ── content ── */
const VALUES = [
  { n: 'Curiosity', line: 'The spark to discover', text: 'We encourage children to <em>question, explore and investigate</em>, and to develop a lifelong love for learning.', img: '/assets/photos/ph-2-s.webp', alt: 'A child looking through a microscope', lv: '17%' },
  { n: 'Clarity', line: 'The power to understand', text: 'We promote <em>clear thinking</em>, meaningful understanding, informed choices and purposeful learning.', img: '/assets/photos/ph-4-s.webp', alt: 'A girl reading a large book', lv: '33%' },
  { n: 'Creativity', line: 'The freedom to imagine', text: 'We inspire imagination, innovation, experimentation and <em>the courage to think beyond</em> conventional boundaries.', img: '/assets/photos/ev-art.webp', alt: 'A little girl with paint on her cheeks, smiling', lv: '50%' },
  { n: 'Confidence', line: 'The courage to shine', text: 'We empower learners to believe in themselves, <em>express their ideas</em> and embrace challenges with resilience.', img: '/assets/photos/ev-stage.webp', alt: 'Children performing on stage', lv: '67%' },
  { n: 'Compassion', line: 'The heart to care', text: 'We nurture <em>kindness, empathy and respect</em>, inclusion and responsibility towards others.', img: '/assets/photos/ph-smiles-s.webp', alt: 'A group of smiling students in light-blue uniforms', lv: '83%' },
  { n: 'Excellence', line: 'The commitment to grow', text: 'We encourage continuous improvement, perseverance and <em>the pursuit of one\'s personal best</em>.', img: '/assets/photos/ev-science.webp', alt: 'A young girl in a lab coat doing an experiment', lv: '100%' },
];
const GALLERY = [
  { img: '/assets/photos/ev-art.webp', k: 'Colour Day', t: 'Colour Day', tag: 'Art', text: 'A celebration of colour through painting, craft and creative play, with every class dressed in its own colour.', alt: 'A little girl with paint on her cheeks, smiling' },
  { img: '/assets/photos/ev-science.webp', k: 'Science Week', t: 'Science Week', tag: 'STEAM', text: 'A week of hands-on experiments, from floating and sinking to growing seeds in the classroom, that turn questions into discoveries.', alt: 'A young girl in a lab coat doing an experiment' },
  { img: '/assets/photos/ph-4-s.webp', k: 'DEAR Time', t: 'Drop everything and read', tag: 'Reading', text: 'Every day the whole school stops to read. DEAR Time builds the habit, and the love, of reading for its own sake.', alt: 'A girl turning the pages of a large book' },
  { img: '/assets/photos/ev-sports.webp', k: 'Sports Day', t: 'Sports Day', tag: 'Sport', text: 'Races, relays and house competitions that celebrate effort and teamwork. Families are warmly invited to attend.', alt: 'Two children racing each other' },
  { img: '/assets/photos/ev-stage.webp', k: 'Annual Show', t: 'Annual Show', tag: 'Stage', text: 'Every class performs on stage, with songs, short plays and recitations, before an audience of families and friends.', alt: 'Children performing on stage' },
  { img: '/assets/photos/ph-2-s.webp', k: 'Programmes', t: 'Robotics and discovery', tag: 'Robotics', text: 'Robotics, life skills, music and art run alongside the curriculum, so that every child finds the subject that lights them up.', alt: 'A child looking through a microscope' },
  { img: '/assets/photos/ph-smiles-s.webp', k: 'The four houses', t: 'Luma, Nova, Sophia, Solar', tag: 'Houses', text: 'Every student is welcomed into one of four houses on their first day. Each house represents a distinct expression of light and learning.', alt: 'A group of smiling students in light-blue uniforms' },
];
const SLIDES = [
  { k: 'Clarus EYES · Montessori to KG', t: 'Early|years', p: 'Bright, calm rooms where purposeful play, phonics and first friendships begin.', img: '/assets/photos/junior-room.webp', card: 'Early years' },
  { k: 'Every classroom', t: 'Room to|grow', p: 'Small classes, so that every teacher knows how each child learns and what each child needs next.', img: '/assets/photos/classroom-sun.webp', card: 'Classrooms' },
  { k: 'Science Week', t: 'Questions|first', p: 'A week of hands-on experiments that turn questions into discoveries.', img: '/assets/photos/ev-science.webp', card: 'Science Week' },
  { k: 'Annual Show', t: 'On|stage', p: 'Every class performs, with songs, short plays and recitations, before families and friends.', img: '/assets/photos/ev-stage.webp', card: 'Annual Show' },
  { k: 'Clarus Peak · Class VI to O Levels', t: 'The next|step', p: 'A dedicated campus for the secondary years, opening as the school grows.', img: '/assets/photos/campus-peak.webp', card: 'Clarus Peak' },
];

/* ── smooth scroll ── */
let lenis = null;
if (!REDUCE && Lenis) {
  lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault();
  lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth' });
}));

/* ── menu ── */
const mb = $('.nv-menu'), mp = $('#nv-pop');
if (mb && mp) mb.addEventListener('click', () => {
  const o = mb.getAttribute('aria-expanded') !== 'true';
  mb.setAttribute('aria-expanded', String(o)); mb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); mp.hidden = !o;
  if (o && !REDUCE) gsap.from(mp.children, { y: 10, opacity: 0, stagger: .04, duration: .5, ease: 'expo.out' });
});

/* ── 1. hero: fireflies, then the words rise ── */
const fc = $('.flies'), fx = fc.getContext('2d');
let flies = [], fw = 0, fh = 0, fdpr = 1, fRun = true;
function fSize() {
  fdpr = Math.min(2, devicePixelRatio || 1); fw = fc.clientWidth; fh = fc.clientHeight; fc.width = fw * fdpr; fc.height = fh * fdpr;
  const n = Math.round(Math.min(70, fw * fh / 22000));
  flies = Array.from({ length: n }, () => ({ x: Math.random() * fw, y: Math.random() * fh, r: 1.2 + Math.random() * 2.4, vx: (Math.random() - .5) * .25, vy: -.1 - Math.random() * .3, p: Math.random() * 6.28, s: .6 + Math.random() * 1.4 }));
}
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

function heroIn() {
  if (REDUCE) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.nav', { y: -30, opacity: 0, duration: 1 }, 0)
    .from('.intro h1 span', { yPercent: 60, opacity: 0, duration: 1.4, stagger: .12 }, .05)
    .from('.intro .kicker, .intro-p, .intro .btns, .cue', { y: 20, opacity: 0, duration: 1.1, stagger: .08 }, .35);
  gsap.to('.intro-in', { yPercent: -24, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top top', end: 'bottom top', scrub: true } });
}
if (root.classList.contains('loading') && !REDUCE) {
  gsap.timeline()
    .to('.ld-bar i', { scale: 1, duration: 1.1, ease: 'power2.inOut' })
    .to('.loader img', { scale: .6, opacity: 0, duration: .4, ease: 'power2.in' }, '-=.15')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.1')
    .add(() => { root.classList.remove('loading'); try { sessionStorage.setItem('clarus-v2-seen', '1'); } catch (e) {} })
    .add(heroIn, '-=.5');
} else { root.classList.remove('loading'); heroIn(); }

/* ── 2. values: a stack of cards; the top card flies off, the next comes forward ── */
const stack = $('.vl-stack');
stack.innerHTML = VALUES.map((v, i) => `<article class="vc" data-i="${i}" aria-label="${v.n}">
  <img src="${v.img}" alt="${v.alt}" loading="lazy" decoding="async">
  <div class="vc-t"><div class="vc-row"><i style="--lv:${v.lv}"></i><span>${v.line}</span></div><h3>${v.n}</h3><p>${v.text}</p>
  <div class="vc-foot"><img src="/assets/clarus-mark.svg" alt=""><span><b>Value ${String(i + 1).padStart(2, '0')} of 06</b><small>The Clarus School</small></span></div></div></article>`).join('');
const vcs = $$('.vc', stack), NV = vcs.length;
let vAt = 0, vBusy = false;
function vPose(instant) {
  vcs.forEach((c, i) => {
    const k = (i - vAt + NV) % NV;   // 0 = front
    gsap.to(c, { x: k * 7, y: k * -15, rotation: k * 2.2, scale: 1 - k * .05, zIndex: NV - k, opacity: k > 3 ? 0 : 1, filter: `brightness(${1 - k * .12})`,
      duration: instant || REDUCE ? 0 : .8, ease: 'expo.out' });
  });
  $('.vl-n').textContent = String(vAt + 1).padStart(2, '0');
  $('.vl-nx').textContent = VALUES[(vAt + 1) % NV].n;
  $('.vl-bar').style.setProperty('--p', ((vAt + 1) / NV).toFixed(3));
}
vPose(true);
function vGo(d) {
  if (vBusy) return; vBusy = true; S('slide');
  const front = vcs[vAt];
  if (d > 0 && !REDUCE) {
    gsap.to(front, { x: -420, y: 40, rotation: -18, opacity: 0, duration: .55, ease: 'power3.in', onComplete: () => { vAt = (vAt + 1) % NV; vPose(); setTimeout(() => vBusy = false, 250); } });
  } else {
    vAt = (vAt + (d > 0 ? 1 : -1) + NV) % NV;
    if (!REDUCE) gsap.fromTo(vcs[vAt], { x: -420, rotation: -18, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: .7, ease: 'expo.out' });
    vPose(); setTimeout(() => vBusy = false, 350);
  }
  if (!REDUCE) gsap.fromTo('.vl-n', { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'expo.out' });
}
$('.vl-nextb').addEventListener('click', () => vGo(1));
$('.vl-prev').addEventListener('click', () => vGo(-1));
let sx = null;
stack.addEventListener('pointerdown', e => { sx = e.clientX; });
addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) vGo(d < 0 ? 1 : -1); });
if (!REDUCE && matchMedia('(hover:hover)').matches) stack.addEventListener('pointermove', e => {
  const r = stack.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  gsap.to(vcs[vAt], { rotationY: x * 10, rotationX: -y * 8, duration: .8, ease: 'expo.out' });
});
stack.addEventListener('pointerleave', () => gsap.to(vcs, { rotationY: 0, rotationX: 0, duration: .8, ease: 'expo.out' }));
addEventListener('keydown', e => { const r = $('.vals').getBoundingClientRect(); if (r.top > innerHeight * .4 || r.bottom < innerHeight * .6) return;
  if (e.key === 'ArrowRight') vGo(1); if (e.key === 'ArrowLeft') vGo(-1); });

/* ── 3. the Clarus Way: each word card slides up over the last, which steps back and dims ── */
const wds = $$('.wd');
let wordAt = -1;
if (!REDUCE) {
  gsap.set(wds, { filter: 'brightness(1)' }); gsap.set(wds.slice(1), { y: () => innerHeight });
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  wds.forEach((w, i) => {
    if (i === 0) return;
    const at = i - 1;
    tl.to(wds[i], { y: 0, duration: 1 }, at)
      .to(wds.slice(0, i), { scale: k => 1 - (i - k) * .04, yPercent: k => -(i - k) * 4, filter: 'brightness(.55)', duration: 1 }, at)
      .fromTo(wds[i].querySelector('h3'), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6 }, at + .4);
  });
  tl.to({}, { duration: .4 });
  ScrollTrigger.create({ trigger: '.wd-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.6), pin: true, scrub: .7, animation: tl, invalidateOnRefresh: true,
    onUpdate: st => {
      const f = st.progress * (wds.length - 1 + .4), k = Math.min(wds.length - 1, Math.floor(f));
      if (k !== wordAt) { if (wordAt >= 0) S('tick'); wordAt = k; }
    } });
}

/* ── journey ── */
if (!REDUCE) {
  gsap.from('.jr-a', { x: -60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.journey', start: 'top 70%' } });
  gsap.from('.jr-b', { y: 60, rotation: 12, opacity: 0, duration: 1.3, ease: 'expo.out', delay: .15, scrollTrigger: { trigger: '.journey', start: 'top 70%' } });
  gsap.from('.jr-t > *, .jr-list li', { y: 30, opacity: 0, duration: 1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.jr-t', start: 'top 75%' } });
  gsap.fromTo('.jr-year', { xPercent: -42 }, { xPercent: -58, ease: 'none', scrollTrigger: { trigger: '.journey', start: 'top bottom', end: 'bottom top', scrub: true } });
}

/* ── 5. moments gallery: rise, fan out, settle into a row; tap to open ── */
const fan = $('.fan');
fan.innerHTML = GALLERY.map((g, i) => `<figure class="fc" role="listitem" tabindex="0" data-i="${i}" aria-label="${g.k}: open photo">
  <span class="fc-img"><img src="${g.img}" alt="${g.alt}" loading="lazy" decoding="async"></span>
  <figcaption><span>${g.k}</span><small>${g.tag}</small></figcaption></figure>`).join('');
const cards = $$('.fc', fan), n = cards.length, mid = (n - 1) / 2;
const ROW = () => innerWidth >= 760;
const size = () => { const W = fan.offsetWidth, gap = 14; const c = ROW() ? Math.min(184, (W - gap * (n - 1)) / n) : Math.min(150, W * .4); fan.style.setProperty('--cw', c.toFixed(1) + 'px'); };
size(); addEventListener('resize', size);
const cw = () => cards[0].offsetWidth;
const pose = {
  stack: i => ({ x: 0, y: 0, rotation: (i - mid) * 1.6, scale: i === n - 1 ? 1 : .94 }),
  fan: i => { const d = i - mid, w = fan.offsetWidth, sp = Math.min(cw() * .78, (w - cw()) / (n - 1) * .92); return { x: d * sp, y: d * d * 7, rotation: d * 7, scale: 1 }; },
  row: i => ({ x: (i - mid) * (fan.offsetWidth - cw()) / (n - 1), y: 0, rotation: 0, scale: 1 }),
};
if (REDUCE || !ROW()) {
  if (ROW()) { cards.forEach((c, i) => gsap.set(c, { xPercent: -50, yPercent: -50, ...pose.row(i) })); $$('.fc figcaption').forEach(f => f.style.opacity = 1); }
} else {
  cards.forEach((c, i) => gsap.set(c, { xPercent: -50, yPercent: -50, ...pose.stack(i), y: 240, opacity: 0 }));
  gsap.set('.gal .tag', { scale: 0, opacity: 0 });
  gsap.set('.gal-head > *', { y: 30, opacity: 0 });
  const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
  tl.to(cards.slice().reverse(), { y: 0, opacity: 1, duration: .5, stagger: .03, ease: 'expo.out' }, 0)
    .to('.gal-head > *', { y: 0, opacity: 1, duration: .4, stagger: .06, ease: 'expo.out' }, .15)
    .to(cards, { x: i => pose.fan(i).x, y: i => pose.fan(i).y, rotation: i => pose.fan(i).rotation, scale: 1, duration: .7, stagger: { from: 'center', each: .02 } }, .55)
    .to('.gal .tag', { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2.4)', stagger: .08 }, .95)
    .to(cards, { x: i => pose.row(i).x, y: 0, rotation: 0, duration: .7, stagger: { from: 'edges', each: .02 } }, 1.5)
    .to('.fc figcaption', { opacity: 1, duration: .3, stagger: .03 }, 1.95)
    .to('.gal .tag-l', { x: -20, y: -60, rotation: -14, duration: .6 }, 1.5)
    .to('.gal .tag-r', { x: 20, y: -60, rotation: 14, duration: .6 }, 1.5)
    .to({}, { duration: .3 });
  ScrollTrigger.create({ trigger: '.gal-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.7), pin: true, scrub: .8, animation: tl, invalidateOnRefresh: true });
}
const box = $('.gal-open'), gimg = $('.go-img', box);
let gcur = 0, lastFocus = null;
function gfill(i) { const g = GALLERY[i]; gcur = i; gimg.src = g.img; gimg.alt = g.alt; $('.go-k', box).textContent = g.k; $('#go-t').textContent = g.t; $('.go-p', box).textContent = g.text; }
function gopen(i) {
  lastFocus = document.activeElement; gfill(i); box.hidden = false; lenis && lenis.stop(); S('chime');
  if (!REDUCE) {
    const from = cards[i].querySelector('.fc-img').getBoundingClientRect(), to = gimg.getBoundingClientRect();
    gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: .35 });
    gsap.fromTo(gimg, { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: '0 0' }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: .8, ease: 'expo.out' });
    gsap.from('.go-txt > *', { x: 30, opacity: 0, duration: .7, stagger: .06, ease: 'expo.out', delay: .25 });
  }
  $('.go-close', box).focus();
}
function gclose() { const done = () => { box.hidden = true; lenis && lenis.start(); lastFocus && lastFocus.focus(); }; REDUCE ? done() : gsap.to(box, { opacity: 0, duration: .3, onComplete: done }); }
function gstep(d) { const i = (gcur + d + n) % n; if (REDUCE) return gfill(i);
  gsap.to([gimg, '.go-txt'], { opacity: 0, x: -d * 20, duration: .2, onComplete: () => { gfill(i); gsap.fromTo([gimg, '.go-txt'], { opacity: 0, x: d * 20 }, { opacity: 1, x: 0, duration: .45, ease: 'expo.out' }); } }); }
cards.forEach((c, i) => { c.addEventListener('click', () => gopen(i)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gopen(i); } }); });
$('.go-close', box).addEventListener('click', gclose);
$('.go-prev', box).addEventListener('click', () => gstep(-1));
$('.go-next', box).addEventListener('click', () => gstep(1));
box.addEventListener('click', e => { if (e.target === box) gclose(); });
addEventListener('keydown', e => {
  if (box.hidden) return;
  if (e.key === 'Escape') gclose(); else if (e.key === 'ArrowRight') gstep(1); else if (e.key === 'ArrowLeft') gstep(-1);
  else if (e.key === 'Tab') { const f = $$('button', box), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});

/* ── 6. spaces slider: the next card grows into the background ── */
const bgs = $('.sl-bgs'), slc = $('.sl-cards'), slT = $('.sl-t'), slK = $('.sl-k'), slP = $('.sl-p'), num = $('.sl-num');
let cur = 0, busy = false, prog = null, sliderVisible = false;
const lines = t => t.split('|').map(l => `<span class="ln"><span>${l}</span></span>`).join('');
function setCopy(i) { const s = SLIDES[i]; slK.textContent = s.k; slT.innerHTML = lines(s.t); slP.textContent = s.p; num.textContent = String(i + 1).padStart(2, '0'); }
function paintCards() {
  slc.innerHTML = '';
  for (let k = 1; k < SLIDES.length; k++) {
    const i = (cur + k) % SLIDES.length, s = SLIDES[i];
    const b = document.createElement('button'); b.className = 'sl-card'; b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-label', 'Show ' + s.card);
    b.innerHTML = `<img src="${s.img}" alt="" loading="lazy"><span><small>${String(i + 1).padStart(2, '0')}</small>${s.card}</span>`;
    b.addEventListener('click', () => go(i)); slc.appendChild(b);
  }
}
bgs.innerHTML = `<div class="sl-bg"><img src="${SLIDES[0].img}" alt=""></div>`;
setCopy(0); paintCards();
function go(i) {
  if (busy || i === cur) return; busy = true; S('slide');
  const card = slc.querySelector(`[data-i="${i}"]`), r0 = $('.slider').getBoundingClientRect();
  const nb = document.createElement('div'); nb.className = 'sl-bg'; nb.innerHTML = `<img src="${SLIDES[i].img}" alt="">`; bgs.appendChild(nb);
  const done = () => { [...bgs.children].slice(0, -1).forEach(c => c.remove()); cur = i; paintCards(); busy = false; restart();
    if (!REDUCE) gsap.from('.sl-card', { x: 40, opacity: 0, duration: .8, stagger: .06, ease: 'expo.out' }); };
  if (REDUCE || !card) { setCopy(i); return done(); }
  const r = card.getBoundingClientRect();
  gsap.fromTo(nb, { clipPath: `inset(${r.top - r0.top}px ${r0.right - r.right}px ${r0.bottom - r.bottom}px ${r.left - r0.left}px round 16px)` },
    { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.15, ease: 'expo.inOut', onComplete: done });
  gsap.fromTo(nb.firstChild, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
  gsap.to(card, { opacity: 0, duration: .3 });
  gsap.to('.sl-cards .sl-card:not([data-i="' + i + '"])', { x: -30, opacity: 0, duration: .5, ease: 'power2.in' });
  gsap.timeline()
    .to('.sl-t .ln span, .sl-k, .sl-p', { yPercent: -110, opacity: 0, duration: .45, ease: 'power3.in', stagger: .03 })
    .add(() => setCopy(i))
    .from('.sl-t .ln span', { yPercent: 110, duration: .9, ease: 'expo.out', stagger: .07 })
    .from('.sl-k, .sl-p', { y: 16, opacity: 0, duration: .7, ease: 'expo.out', stagger: .05 }, '<.1');
}
$('.sl-next').addEventListener('click', () => go((cur + 1) % SLIDES.length));
$('.sl-prev').addEventListener('click', () => go((cur - 1 + SLIDES.length) % SLIDES.length));
function restart() {
  if (REDUCE) return;
  prog && prog.kill(); gsap.set('.sl-prog i', { scale: '0 1' });
  if (!sliderVisible) return;
  prog = gsap.to('.sl-prog i', { scale: '1 1', duration: 6, ease: 'none', onComplete: () => go((cur + 1) % SLIDES.length) });
}
new IntersectionObserver(es => { sliderVisible = es[0].isIntersecting; sliderVisible ? restart() : (prog && prog.kill()); }, { threshold: .5 }).observe($('.slider'));

/* ── 7. closing ── */
if (!REDUCE) gsap.from('.end h2 span, .end .btns, .end-fly', { y: 40, opacity: 0, stagger: .12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.end', start: 'top 75%' } });

addEventListener('load', () => ScrollTrigger.refresh());
})();
