/* v3.js — Clarus V3 home (everything except the 3D books, which live in books3d.js). */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
const S = n => window.SFX && SFX.play(n);

/* ── content ── */
const WAY = [
  { w: 'Spark.', text: 'Ignite curiosity. We spark a child\'s interest, encourage questions and inspire exploration.', img: '/assets/photos/ph-5-s.webp', cap: 'Colour Day', tag: 'Spark', alt: 'A child\'s hand covered in blue paint' },
  { w: 'Discover.', text: 'Explore knowledge. Children question, investigate and understand the world around them.', img: '/assets/photos/ph-2-s.webp', cap: 'Science Week', tag: 'Discover', alt: 'A child looking through a microscope' },
  { w: 'Illuminate.', text: 'Create clarity. We turn learning into understanding, so that every child sees clearly.', img: '/assets/photos/ph-4-s.webp', cap: 'DEAR Time', tag: 'Illuminate', alt: 'A girl reading a large book' },
  { w: 'Shine.', text: 'Unlock possibilities. Children grow with confidence and purpose, and discover how far they can go.', img: '/assets/photos/ev-stage.webp', cap: 'Annual Show', tag: 'Shine', alt: 'Children performing on stage' },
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
mb.addEventListener('click', () => {
  const o = mb.getAttribute('aria-expanded') !== 'true';
  mb.setAttribute('aria-expanded', String(o)); mb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); mp.hidden = !o;
  if (o && !REDUCE) gsap.from(mp.children, { y: 10, opacity: 0, stagger: .04, duration: .5, ease: 'expo.out' });
});

/* ── loader, then the hero entrance ── */
function heroIn() {
  if (REDUCE) return typeLoop();
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.nav', { y: -30, opacity: 0, duration: 1 }, 0)
    .from('.hero-word span', { yPercent: 70, opacity: 0, duration: 1.4, stagger: .06 }, .05)
    .from('.hero-front', { y: 120, opacity: 0, scale: .94, duration: 1.6 }, .25)
    .from('.hero-copy > *', { y: 30, opacity: 0, duration: 1.1, stagger: .1 }, .6)
    .add(typeLoop, .9);
}
if (root.classList.contains('loading') && !REDUCE) {
  gsap.timeline()
    .to('.ld-bar i', { scale: 1, duration: 1.1, ease: 'power2.inOut' })
    .to('.loader img', { scale: .6, opacity: 0, duration: .4, ease: 'power2.in' }, '-=.15')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.1')
    .add(() => { root.classList.remove('loading'); try { sessionStorage.setItem('clarus-v3-seen', '1'); } catch (e) {} })
    .add(heroIn, '-=.5');
} else { root.classList.remove('loading'); heroIn(); }

/* ── typed line: Opening 2026 with Nursery. / KG. / Class 1. / Class 2. ── */
function typeLoop() {
  const el = $('.type'); if (!el || el.dataset.run) return; el.dataset.run = 1;
  const words = el.dataset.words.split('|'); let i = 0;
  if (REDUCE) { el.textContent = words.join(' '); el.style.animation = 'none'; return; }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async function run() {
    for (;;) {
      const w = words[i++ % words.length];
      for (let c = 1; c <= w.length; c++) { el.textContent = w.slice(0, c); S('type'); await wait(70 + Math.random() * 60); }
      await wait(1700);
      for (let c = w.length; c >= 0; c--) { el.textContent = w.slice(0, c); await wait(32); }
      await wait(260);
    }
  })();
}

/* ── hero parallax: the word drifts slower than the school, so the school stands in front ── */
if (!REDUCE) {
  gsap.to('.hero-word', { yPercent: 28, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-front', { yPercent: -10, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  const hero = $('.hero');
  matchMedia('(hover:hover)').matches && hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    gsap.to('.hero-front', { x: x * 26, duration: 1.2, ease: 'expo.out' });
    gsap.to('.hero-word span', { x: x * -18, y: y * -8, duration: 1.4, ease: 'expo.out', stagger: .02 });
  });
}

/* ── the Clarus Way: words light up one by one; the deck shuffles to the matching photo ── */
const deck = $('.deck');
deck.innerHTML = WAY.map((w, i) => `<figure class="dk" data-i="${i}"><img src="${w.img}" alt="${w.alt}" loading="lazy"><figcaption><span>${w.cap}</span><small>${w.tag}</small></figcaption></figure>`).join('');
const dks = $$('.dk', deck), words = $$('.words li'), wayP = $('.way-p');
let wayAt = -1;
function wayTo(n, instant) {
  if (n === wayAt) return; const prev = wayAt; wayAt = n;
  words.forEach((w, i) => w.classList.toggle('on', i === n));
  wayP.textContent = WAY[n].text;
  if (prev >= 0) S('tick');
  dks.forEach((d, i) => {
    const k = (i - n + WAY.length) % WAY.length;   // 0 = front card
    gsap.to(d, { x: k * 22, y: k * -18, rotation: k === 0 ? -2 : k * 3.5, scale: 1 - k * .05, zIndex: 10 - k, opacity: k > 2 ? 0 : 1,
      duration: instant || REDUCE ? 0 : .9, ease: 'expo.out' });
  });
  if (!instant && !REDUCE && prev >= 0) gsap.fromTo(dks[n], { x: -60, rotation: -10 }, { x: 0, rotation: -2, duration: 1, ease: 'expo.out' });
}
wayTo(0, true);
words.forEach((w, i) => w.addEventListener('click', () => wayTo(i)));
if (!REDUCE && innerWidth > 900) {
  ScrollTrigger.create({ trigger: '.way-pin', start: 'top top', end: '+=' + Math.round(innerHeight * 1.6), pin: true, scrub: true,
    onUpdate: st => wayTo(Math.min(WAY.length - 1, Math.floor(st.progress * WAY.length * .999))) });
} else {
  words.forEach((w, i) => ScrollTrigger.create({ trigger: w, start: 'top 65%', end: 'bottom 35%', onToggle: st => st.isActive && wayTo(i) }));
}

/* ── slider: the first card grows into the new background ── */
const bgs = $('.sl-bgs'), cards = $('.sl-cards'), slT = $('.sl-t'), slK = $('.sl-k'), slP = $('.sl-p'), num = $('.sl-num');
let cur = 0, busy = false, timer = null;
const lines = t => t.split('|').map(l => `<span class="ln"><span>${l}</span></span>`).join('');
function setCopy(i) { const s = SLIDES[i]; slK.textContent = s.k; slT.innerHTML = lines(s.t); slP.textContent = s.p; num.textContent = String(i + 1).padStart(2, '0'); }
function paintCards() {
  cards.innerHTML = '';
  for (let k = 1; k < SLIDES.length; k++) {
    const i = (cur + k) % SLIDES.length, s = SLIDES[i];
    const b = document.createElement('button'); b.className = 'sl-card'; b.type = 'button'; b.dataset.i = i;
    b.setAttribute('aria-label', 'Show ' + s.card);
    b.innerHTML = `<img src="${s.img}" alt="" loading="lazy"><span><small>${String(i + 1).padStart(2, '0')}</small>${s.card}</span>`;
    b.addEventListener('click', () => go(i));
    cards.appendChild(b);
  }
}
bgs.innerHTML = `<div class="sl-bg"><img src="${SLIDES[0].img}" alt=""></div>`;
setCopy(0); paintCards();
function go(i, dir = 1) {
  if (busy || i === cur) return; busy = true; S('slide');
  const card = cards.querySelector(`[data-i="${i}"]`), box = $('.slider').getBoundingClientRect();
  const nb = document.createElement('div'); nb.className = 'sl-bg'; nb.innerHTML = `<img src="${SLIDES[i].img}" alt="">`; bgs.appendChild(nb);
  const done = () => { [...bgs.children].slice(0, -1).forEach(c => c.remove()); cur = i; paintCards(); busy = false; restart();
    if (!REDUCE) gsap.from('.sl-card', { x: 40, opacity: 0, duration: .8, stagger: .06, ease: 'expo.out' }); };
  if (REDUCE || !card) { setCopy(i); return done(); }
  const r = card.getBoundingClientRect();
  // the new background starts as the card's rectangle and grows to fill the section
  gsap.fromTo(nb, { clipPath: `inset(${r.top - box.top}px ${box.right - r.right}px ${box.bottom - r.bottom}px ${r.left - box.left}px round 16px)` },
    { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.15, ease: 'expo.inOut', onComplete: done });
  gsap.fromTo(nb.firstChild, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
  gsap.to(card, { opacity: 0, duration: .3 });
  gsap.to('.sl-cards .sl-card:not([data-i="' + i + '"])', { x: -30, opacity: .0, duration: .5, ease: 'power2.in' });
  gsap.timeline()
    .to('.sl-t .ln span, .sl-k, .sl-p', { yPercent: -110, opacity: 0, duration: .45, ease: 'power3.in', stagger: .03 })
    .add(() => setCopy(i))
    .from('.sl-t .ln span', { yPercent: 110, duration: .9, ease: 'expo.out', stagger: .07 })
    .from('.sl-k, .sl-p', { y: 16, opacity: 0, duration: .7, ease: 'expo.out', stagger: .05 }, '<.1');
}
$('.sl-next').addEventListener('click', () => go((cur + 1) % SLIDES.length));
$('.sl-prev').addEventListener('click', () => go((cur - 1 + SLIDES.length) % SLIDES.length, -1));
// autoplay while the slider is in view, with a progress line
let prog = null;
function restart() {
  if (REDUCE) return;
  prog && prog.kill(); gsap.set('.sl-prog i', { scale: '0 1' });
  if (!sliderVisible) return;
  prog = gsap.to('.sl-prog i', { scale: '1 1', duration: 6, ease: 'none', onComplete: () => go((cur + 1) % SLIDES.length) });
}
let sliderVisible = false;
new IntersectionObserver(es => { sliderVisible = es[0].isIntersecting; sliderVisible ? restart() : (prog && prog.kill()); }, { threshold: .5 }).observe($('.slider'));
addEventListener('keydown', e => { if (!sliderVisible) return; if (e.key === 'ArrowRight') go((cur + 1) % SLIDES.length); if (e.key === 'ArrowLeft') go((cur - 1 + SLIDES.length) % SLIDES.length); });

/* ── the Principal's line lights up word by word as it scrolls past ── */
const q = $('.q-text');
if (q) {
  q.innerHTML = q.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const ws = $$('.w', q);
  if (REDUCE) ws.forEach(w => w.classList.add('on'));
  else ScrollTrigger.create({ trigger: q, start: 'top 80%', end: 'bottom 45%', scrub: true,
    onUpdate: st => { const n = Math.round(st.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n)); } });
}

/* ── reveals ── */
$$('.close-in > *, .q-card > *, .foot-in > *').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return;
  const sib = [...e.target.parentElement.children]; e.target.style.transitionDelay = sib.indexOf(e.target) * 80 + 'ms'; e.target.classList.add('in'); io.unobserve(e.target); }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => io.observe(el));
addEventListener('load', () => ScrollTrigger.refresh());
})();
