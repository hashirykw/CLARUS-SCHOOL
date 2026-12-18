/* v2.js — Clarus V2: the full home page in V1's order.
   Hero photos that keep moving, the wide nav, words that fill in, six value cards, the classes rail,
   Clarus Steps (the 3D models load from v2-3d.js), a slider driven by scroll, houses, the moments gallery,
   the card deck, themed dropdowns and the enquiry form. Theme and cookies: prefs.js. Sounds: sfx3.js. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
const S = n => window.SFX && SFX.play(n);
const P = '/assets/v2/ph/', PH = '/assets/photos/';
const pic = n => innerWidth < 760 ? `${P}${n}-m.webp` : `${P}${n}.webp`;

/* ═════ content ═════ */
const HERO = {
  light: [
    { n: 'girl-writing', c: 'Class 1 and Class 2 · confident reading and writing', o: '60% 40%' },
    { n: 'lab-girl', c: 'Science Week · questions first', o: '50% 30%' },
    { n: 'toddler', c: 'Clarus EYES · purposeful play', o: '60% 40%' },
    { n: 'group', c: 'Friends for the whole journey', o: '50% 40%' },
  ],
  dark: [
    { n: 'library', c: 'DEAR Time · the whole school reads', o: '50% 60%' },
    { n: 'boy-library', c: 'A lifelong love of reading', o: '55% 40%' },
    { n: 'sunset-reader', c: 'Every spark deserves to shine', o: '30% 50%' },
    { n: 'lab-boy', c: 'Discover · hands-on science', o: '45% 40%' },
  ],
};
const VALUES = [
  { n: 'Curiosity', line: 'The spark to discover', text: 'We encourage children to question, explore and investigate, and to develop a lifelong love for learning.', img: 'magnifier', alt: 'A child looking through a magnifying glass' },
  { n: 'Clarity', line: 'The power to understand', text: 'We promote clear thinking, meaningful understanding, informed choices and purposeful learning.', img: 'boy-reading', alt: 'A boy reading a book, following the words with his finger' },
  { n: 'Creativity', line: 'The freedom to imagine', text: 'We inspire imagination, innovation, experimentation and the courage to think beyond conventional boundaries.', img: 'painting', alt: 'A child painting in green and red' },
  { n: 'Confidence', line: 'The courage to shine', text: 'We empower learners to believe in themselves, express their ideas and embrace challenges with resilience.', img: 'smile', alt: 'A young girl laughing in a yellow shirt' },
  { n: 'Compassion', line: 'The heart to care', text: 'We nurture kindness, empathy and respect, inclusion and responsibility towards others.', img: 'friends', alt: 'Three young girls sitting together on the grass' },
  { n: 'Excellence', line: 'The commitment to grow', text: "We encourage continuous improvement, perseverance and the pursuit of one's personal best.", img: 'lab-boy', alt: 'A boy in a lab coat dropping blue liquid into a flask' },
];
const CLASSES = [
  { title: 'Nursery', stage: 'Clarus EYES', open: true, text: 'Where the journey begins: purposeful play, phonics and first friendships.' },
  { title: 'KG', stage: 'Clarus EYES', open: true, text: 'Letters, numbers and early reading.' },
  { title: 'Class 1', stage: 'Clarus Rise', open: true, text: 'Confident reading, writing and number work.' },
  { title: 'Class 2', stage: 'Clarus Rise', open: true, text: 'Thinking clearly, speaking well and sharing ideas.' },
  { title: 'Classes 3–5', stage: 'Clarus Rise', open: false, text: 'Opening one class each year.' },
  { title: 'Classes 6–8', stage: 'Clarus Peak', open: false, text: 'Opening one class each year.' },
  { title: 'O Levels', stage: 'Clarus Peak', open: false, text: 'Cambridge O Levels and AKU-EB Matric.' },
];
const SLIDES = [
  { k: 'Clarus EYES · Montessori to KG', t: 'Early|years', p: 'Bright, calm rooms where purposeful play, phonics and first friendships begin.', img: PH + 'junior-room.webp', card: 'Clarus EYES' },
  { k: 'Clarus Rise · Class I to V', t: 'Room to|grow', p: 'Small classes, so that every teacher knows how each child learns and what each child needs next.', img: P + 'girl-writing.webp', card: 'Clarus Rise' },
  { k: 'Clarus Peak · Class VI to O Levels', t: 'The next|step', p: 'Specialist subject teachers, science and computer labs, Cambridge O Levels and AKU-EB Matric, opening as the school grows.', img: P + 'group.webp', card: 'Clarus Peak' },
  { k: 'Every day · DEAR Time', t: 'Drop everything|and read', p: 'Once a day, the whole school pauses and reads, in English and Urdu, at the heart of the Digital Library.', img: P + 'boy-library.webp', card: 'DEAR Time' },
];
const GALLERY = [
  { img: PH + 'ev-art.webp', k: 'Colour Day', t: 'Colour Day', tag: 'Art', text: 'A celebration of colour through painting, craft and creative play, with every class dressed in its own colour.', alt: 'A little girl with paint on her cheeks, smiling' },
  { img: P + 'lab-girl.webp', k: 'Science Week', t: 'Science Week', tag: 'STEAM', text: 'A week of hands-on experiments, from floating and sinking to growing seeds in the classroom, that turn questions into discoveries.', alt: 'A young girl in safety goggles and a lab coat watching an experiment' },
  { img: P + 'boy-library.webp', k: 'DEAR Time', t: 'Drop everything and read', tag: 'Reading', text: 'Every day the whole school stops to read. DEAR Time builds the habit, and the love, of reading for its own sake.', alt: 'A young boy reading a book in front of full bookshelves' },
  { img: PH + 'ev-sports.webp', k: 'Sports Day', t: 'Sports Day', tag: 'Sport', text: 'Races, relays and house competitions that celebrate effort and teamwork. Families are warmly invited to attend.', alt: 'Two children racing each other' },
  { img: PH + 'ev-stage.webp', k: 'Annual Show', t: 'Annual Show', tag: 'Stage', text: 'Every class performs on stage, with songs, short plays and recitations, before an audience of families and friends.', alt: 'Children performing on stage' },
  { img: P + 'lab-boy.webp', k: 'Programmes', t: 'Robotics and discovery', tag: 'Robotics', text: 'Robotics, life skills, music and art run alongside the curriculum, so that every child finds the subject that lights them up.', alt: 'A boy in a lab coat dropping blue liquid into a flask' },
  { img: P + 'group.webp', k: 'The four houses', t: 'Luma, Nova, Sophia, Solar', tag: 'Houses', text: 'Every student is welcomed into one of four houses on their first day. Each house represents a distinct expression of light and learning.', alt: 'A group of smiling schoolboys in light-blue uniforms waving' },
];
// The school's own commitments, until reviews from Clarus families are published after the first term.
const VOICES = [
  { q: 'At Clarus, we see potential in every child, nurture the spark within and provide the light to help them discover how far they can go.', who: 'Our promise', src: 'The Clarus School', img: 'friends' },
  { q: 'Every child who joins The Clarus School should be known by name, taught with patience and challenged with care.', who: 'From the Principal', src: 'Office of the Principal', img: 'toddler' },
  { q: 'Small classes allow every teacher to understand how each child learns, and what each child needs next.', who: 'Our faculty', src: 'Known by name', img: 'girl-writing' },
  { q: 'Teachers share progress every term and remain in regular contact with each family.', who: 'Partners with parents', src: 'Our faculty', img: 'library' },
  { q: 'We invite you to visit the school before you decide.', who: 'Admissions 2026', src: 'Admissions Office', img: 'sunset-reader' },
];

/* ═════ smooth scroll ═════ */
let lenis = null;
if (!REDUCE && Lenis) {
  lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}
const scrollTo = (y, d = 1.6) => lenis ? lenis.scrollTo(y, { duration: d }) : scroll({ top: y, behavior: REDUCE ? 'auto' : 'smooth' });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault();
  closeMenu(); scrollTo(t.getBoundingClientRect().top + scrollY - (t.id === 'admissions' || t.id === 'promise' ? 70 : 0));
}));

/* ═════ nav ═════ */
const mb = $('.nv-menu'), mp = $('#nv-pop');
function closeMenu() { if (mb.getAttribute('aria-expanded') === 'true') { mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', 'Open menu'); mp.hidden = true; } }
mb.addEventListener('click', () => {
  const o = mb.getAttribute('aria-expanded') !== 'true';
  mb.setAttribute('aria-expanded', String(o)); mb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); mp.hidden = !o;
  if (o && !REDUCE) gsap.from(mp.children, { y: 12, opacity: 0, stagger: .035, duration: .55, ease: 'expo.out' });
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
const ind = $('.nv-ind'), links = $$('.nv-links a');
const moveInd = a => { if (!a) { ind.style.opacity = 0; return; } ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; ind.style.opacity = 1; };
links.forEach(a => a.addEventListener('pointerenter', () => moveInd(a)));
$('.nv-links').addEventListener('pointerleave', () => moveInd(null));
links.forEach(a => { const s = $('#' + a.dataset.sec); if (s) ScrollTrigger.create({ trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: st => a.classList.toggle('on', st.isActive) }); });
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: st => $('.nav-in').style.setProperty('--sp', st.progress.toFixed(4)) });

/* ═════ 1 · hero: photos that keep moving, crossing over every seven seconds ═════ */
const bgs = $('.hr-bgs'), dots = $('.hr-dots'), cap = $('.hr-cap');
let hSet = [], hAt = 0, hTimer = null;
const theme = () => root.dataset.theme === 'dark' ? 'dark' : 'light';
function heroBuild() {
  hSet = HERO[theme()]; hAt = 0;
  bgs.innerHTML = hSet.map((s, i) => `<div class="hr-s${i ? '' : ' on'}" style="--o:${s.o};${i ? 'clip-path:inset(0 0 0 100%)' : ''}"><img src="${pic(s.n)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`).join('');
  dots.innerHTML = hSet.map((s, i) => `<button type="button" role="tab" aria-label="Photo ${i + 1}" class="${i ? '' : 'on'}"></button>`).join('');
  $$('button', dots).forEach((b, i) => b.addEventListener('click', () => heroGo(i)));
  cap.textContent = hSet[0].c;
  heroLoop();
}
function heroGo(i) {
  if (i === hAt) return;
  const sl = $$('.hr-s', bgs), from = sl[hAt], to = sl[i];
  $$('button', dots).forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
  to.classList.add('on'); to.style.zIndex = 2; from.style.zIndex = 1;
  const img = to.querySelector('img'); img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
  if (REDUCE) { to.style.clipPath = 'inset(0)'; from.classList.remove('on'); }
  else gsap.fromTo(to, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.5, ease: 'expo.inOut', onComplete: () => { from.classList.remove('on'); from.style.clipPath = 'inset(0 0 0 100%)'; } });
  cap.textContent = hSet[i].c; hAt = i; heroLoop();
}
function heroLoop() { clearTimeout(hTimer); if (!REDUCE) hTimer = setTimeout(() => heroGo((hAt + 1) % hSet.length), 7000); }
heroBuild();
new MutationObserver(() => { if (hSet !== HERO[theme()]) heroBuild(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(hTimer) : heroLoop());

// fireflies drift over the hero
const fc = $('.flies'), fx = fc.getContext('2d');
let flies = [], fw = 0, fh = 0, fdpr = 1, fRun = true;
function fSize() {
  fdpr = Math.min(2, devicePixelRatio || 1); fw = fc.clientWidth; fh = fc.clientHeight; fc.width = fw * fdpr; fc.height = fh * fdpr;
  const n = Math.round(Math.min(46, fw * fh / 30000));
  flies = Array.from({ length: n }, () => ({ x: Math.random() * fw, y: Math.random() * fh, r: 1 + Math.random() * 2, vx: (Math.random() - .5) * .25, vy: -.1 - Math.random() * .3, p: Math.random() * 6.28, s: .6 + Math.random() * 1.4 }));
}
function fDraw(t) {
  fx.setTransform(fdpr, 0, 0, fdpr, 0, 0); fx.clearRect(0, 0, fw, fh);
  for (const f of flies) {
    f.x += f.vx + Math.sin(t / 1400 + f.p) * .25; f.y += f.vy; if (f.y < -10) { f.y = fh + 10; f.x = Math.random() * fw; }
    const a = .3 + .7 * Math.max(0, Math.sin(t / 600 * f.s + f.p));
    const g = fx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 7);
    g.addColorStop(0, `rgba(255,196,77,${.5 * a})`); g.addColorStop(1, 'rgba(245,163,0,0)');
    fx.fillStyle = g; fx.beginPath(); fx.arc(f.x, f.y, f.r * 7, 0, 6.283); fx.fill();
    fx.fillStyle = `rgba(255,236,180,${a})`; fx.beginPath(); fx.arc(f.x, f.y, f.r, 0, 6.283); fx.fill();
  }
}
fSize(); addEventListener('resize', fSize);
if (!REDUCE) { new IntersectionObserver(es => { fRun = es[0].isIntersecting; }).observe(fc); gsap.ticker.add(() => { if (fRun && !document.hidden) fDraw(performance.now()); }); }

function heroIn() {
  if (REDUCE) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.nav', { y: -30, opacity: 0, duration: 1 }, 0)
    .from('.hr-h .ln>span', { yPercent: 110, duration: 1.3, stagger: .12 }, .1)
    .from('.hr-k, .hr-p, .hr-ctas, .hr-classes li, .hr-foot', { y: 22, opacity: 0, duration: 1.1, stagger: .06 }, .35);
  gsap.to('.hr-in', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hr-bgs', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}
if (root.classList.contains('loading') && !REDUCE) {
  gsap.timeline()
    .to('.ld-bar i', { scale: 1, duration: 1.1, ease: 'power2.inOut' })
    .to('.loader img', { scale: .6, opacity: 0, duration: .4, ease: 'power2.in' }, '-=.15')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.1')
    .add(() => { root.classList.remove('loading'); try { sessionStorage.setItem('clarus-v2-seen', '1'); } catch (e) {} })
    .add(heroIn, '-=.5');
} else { root.classList.remove('loading'); heroIn(); }

/* ═════ words that fill in as you read (promise, principal) ═════ */
$$('.fillwords').forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
  const ws = $$('.w', el);
  if (REDUCE) { ws.forEach(w => w.classList.add('on')); return; }
  ScrollTrigger.create({ trigger: el, start: 'top 82%', end: 'bottom 40%', scrub: true,
    onUpdate: st => { const k = Math.round(st.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < k)); } });
});

/* ═════ six core values: cards slide over each other, each word fills in ═════ */
const vcWrap = $('.vl-cards');
vcWrap.innerHTML = VALUES.map((v, i) => `<article class="vc2">
  <img src="${pic(v.img)}" alt="${v.alt}" decoding="async">
  <div class="vc2-t"><p class="vc2-k"><i></i>${v.line}</p><h3 class="vw"><span class="vw-o">${v.n}</span><span class="vw-f" aria-hidden="true">${v.n}</span></h3><p>${v.text}</p></div>
  <span class="vc2-n">${String(i + 1).padStart(2, '0')} / 06</span></article>`).join('');
const vcs = $$('.vc2'), vCount = $('.vl-count b');
if (REDUCE) { gsap.set('.vw-f', { clipPath: 'inset(0 0% 0 0)' }); }
else {
  gsap.set(vcs, { filter: 'brightness(1)' }); gsap.set(vcs.slice(1), { y: () => innerHeight });
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to(vcs[0].querySelector('.vw-f'), { clipPath: 'inset(0 0% 0 0)', duration: .6 }, 0);
  vcs.forEach((c, i) => {
    if (!i) return;
    const at = i - .4;
    tl.to(c, { y: 0, duration: 1 }, at)
      .to(vcs.slice(0, i), { scale: k => 1 - (i - k) * .035, y: k => -(i - k) * 14, filter: 'brightness(.5)', duration: 1 }, at)
      .fromTo(c.querySelector('.vw-f'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .6 }, at + .75);
  });
  tl.to({}, { duration: .5 });
  let vAt = 0;
  ScrollTrigger.create({ trigger: '.vl-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 4.2), pin: true, scrub: .7, animation: tl, invalidateOnRefresh: true,
    onUpdate: st => { const k = Math.max(0, Math.min(5, Math.floor(st.progress * tl.duration() + .45))); if (k !== vAt) { vAt = k; vCount.textContent = String(k + 1).padStart(2, '0'); S('tick'); } } });
}

/* ═════ 3 · classes: the journey rail ═════ */
$('.rail-list').innerHTML = CLASSES.map((c, i) => `<li class="rl${c.open ? ' open' : ''}">
  <span class="rl-st">${i === 0 || CLASSES[i - 1].stage !== c.stage ? c.stage : ''}</span><i class="rl-dot"></i>
  <div class="rl-card"><b>${c.title}</b><p>${c.text}</p><span class="rl-tag">${c.open ? 'Open 2026' : 'Planned'}</span></div></li>`).join('');
if (!REDUCE) {
  gsap.fromTo('.rail-line i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.rail', start: 'top 80%', end: 'bottom 55%', scrub: true } });
  gsap.from('.rl', { y: 40, opacity: 0, duration: 1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.rail', start: 'top 82%' } });
  $$('.cl-stats dt[data-count]').forEach(dt => { const o = { v: 0 }, n = +dt.dataset.count;
    gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: dt, start: 'top 88%' }, onUpdate: () => dt.textContent = String(Math.round(o.v)).padStart(2, '0') }); });
}

/* ═════ 4 · Clarus Steps: scroll moves from EYES to Rise to Peak ═════ */
const spLis = $$('.sp-list li'), spCvs = $$('.sp-cv'), spNum = $('.sp-num'), spName = $('.sp-name');
const SP_NAMES = ['Clarus EYES', 'Clarus Rise', 'Clarus Peak'];
let spAt = 0;
function spGo(i) {
  if (i === spAt) return; spAt = i; S('slide');
  spLis.forEach((l, k) => l.classList.toggle('on', k === i));
  spCvs.forEach((c, k) => c.classList.toggle('on', k === i));
  spNum.textContent = String(i + 1).padStart(2, '0'); spName.textContent = SP_NAMES[i];
  if (!REDUCE) gsap.fromTo([spNum, spName], { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'expo.out' });
}
ScrollTrigger.create({ trigger: '.sp-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.4), pin: true, invalidateOnRefresh: true,
  onUpdate: st => spGo(Math.min(2, Math.floor(st.progress * 3))) });
window.__spGo = spGo;

/* ═════ early years and beyond: scrolling changes the picture ═════ */
const sbg = $('.sl-bgs'), slc = $('.sl-cards'), slT = $('.sl-t'), slK = $('.sl-k'), slP = $('.sl-p'), num = $('.sl-num'), slPin = $('.sl-pin');
let cur = 0, busy = false, want = 0;
const lines = t => t.split('|').map(l => `<span class="ln"><span>${l}</span></span>`).join('');
function setCopy(i) { const s = SLIDES[i]; slK.textContent = s.k; slT.innerHTML = lines(s.t); slP.textContent = s.p; num.textContent = String(i + 1).padStart(2, '0'); }
function paintCards() {
  slc.innerHTML = '';
  for (let k = 1; k < SLIDES.length; k++) {
    const i = (cur + k) % SLIDES.length, s = SLIDES[i];
    const b = document.createElement('button'); b.className = 'sl-card'; b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-label', 'Show ' + s.card);
    b.innerHTML = `<img src="${s.img}" alt="" loading="lazy"><span><small>${String(i + 1).padStart(2, '0')}</small>${s.card}</span>`;
    b.addEventListener('click', () => slJump(i)); slc.appendChild(b);
  }
}
sbg.innerHTML = `<div class="sl-bg"><img src="${SLIDES[0].img}" alt=""></div>`;
setCopy(0); paintCards();
function go(i) {
  if (i === cur && !busy) return;
  want = i; if (busy) return;
  busy = true; S('slide');
  const card = slc.querySelector(`[data-i="${i}"]`), r0 = slPin.getBoundingClientRect();
  const nb = document.createElement('div'); nb.className = 'sl-bg'; nb.innerHTML = `<img src="${SLIDES[i].img}" alt="">`; sbg.appendChild(nb);
  const done = () => { [...sbg.children].slice(0, -1).forEach(c => c.remove()); cur = i; paintCards(); busy = false;
    if (!REDUCE) gsap.from('.sl-card', { x: 40, opacity: 0, duration: .7, stagger: .05, ease: 'expo.out' });
    if (want !== cur) go(want); };
  if (REDUCE) { setCopy(i); return done(); }
  const r = card ? card.getBoundingClientRect() : { top: r0.top + r0.height * .4, bottom: r0.top + r0.height * .6, left: r0.right - 40, right: r0.right };
  gsap.fromTo(nb, { clipPath: `inset(${r.top - r0.top}px ${r0.right - r.right}px ${r0.bottom - r.bottom}px ${r.left - r0.left}px round 16px)` },
    { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1, ease: 'expo.inOut', onComplete: done });
  if (card) gsap.to(card, { opacity: 0, duration: .25 });
  gsap.to(`.sl-cards .sl-card:not([data-i="${i}"])`, { x: -30, opacity: 0, duration: .45, ease: 'power2.in' });
  gsap.timeline()
    .to('.sl-t .ln span, .sl-k, .sl-p', { yPercent: -110, opacity: 0, duration: .4, ease: 'power3.in', stagger: .03 })
    .add(() => setCopy(i))
    .from('.sl-t .ln span', { yPercent: 110, duration: .85, ease: 'expo.out', stagger: .07 })
    .from('.sl-k, .sl-p', { y: 16, opacity: 0, duration: .7, ease: 'expo.out', stagger: .05 }, '<.1');
}
const slST = ScrollTrigger.create({ trigger: slPin, start: 'top top', end: () => '+=' + Math.round(innerHeight * .85 * (SLIDES.length - 1) + innerHeight * .3), pin: true, invalidateOnRefresh: true,
  onUpdate: st => { slPin.style.setProperty('--sp', st.progress.toFixed(3)); go(Math.min(SLIDES.length - 1, Math.floor(st.progress * SLIDES.length))); } });
function slJump(i) { scrollTo(slST.start + (slST.end - slST.start) * (i + .5) / SLIDES.length, 1.2); }
$('.sl-next').addEventListener('click', () => slJump(Math.min(SLIDES.length - 1, cur + 1)));
$('.sl-prev').addEventListener('click', () => slJump(Math.max(0, cur - 1)));

/* ═════ houses ═════ */
const HOUSES = (window.CLARUS && window.CLARUS.houses) || [];
$('.hs-list').innerHTML = HOUSES.map(h => `<li class="hs rv" style="--c:${h.hex}">
  <svg class="hs-fly" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="38" r="22" fill="${h.hex}" opacity=".25"/><ellipse cx="24" cy="20" rx="12" ry="7" fill="#fff" fill-opacity=".9" stroke="#13254A" stroke-width="2.4" transform="rotate(-35 24 20)"/><ellipse cx="40" cy="20" rx="12" ry="7" fill="#fff" fill-opacity=".9" stroke="#13254A" stroke-width="2.4" transform="rotate(35 40 20)"/><circle cx="32" cy="38" r="10" fill="${h.hex}" stroke="#13254A" stroke-width="2.4"/><circle cx="28" cy="24" r="2.2" fill="#13254A"/><circle cx="36" cy="24" r="2.2" fill="#13254A"/></svg>
  <b class="hs-n">${h.name}</b><span class="hs-m">“${h.meaning}”</span><p>${h.stands}.</p><span class="hs-c"><i></i>${h.colour[0].toUpperCase() + h.colour.slice(1)} house</span></li>`).join('');

/* ═════ 9 · life: rise, fan out, settle into a row; tap to open ═════ */
const fan = $('.fan');
fan.innerHTML = GALLERY.map((g, i) => `<figure class="fc" role="listitem" tabindex="0" data-i="${i}" aria-label="${g.k}: open photo">
  <span class="fc-img"><img src="${g.img}" alt="${g.alt}" loading="lazy" decoding="async"></span>
  <figcaption><span>${g.k}</span><small>${g.tag}</small></figcaption></figure>`).join('');
const cards = $$('.fc', fan), n = cards.length, mid = (n - 1) / 2;
const ROW = () => innerWidth > 640;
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

/* ═════ voices: a stack of cards; the top card flies off ═════ */
const stack = $('.vo-stack');
stack.innerHTML = VOICES.map(v => `<article class="vc" aria-label="${v.who}">
  <img src="${pic(v.img)}" alt="" loading="lazy" decoding="async">
  <div class="vc-t"><p class="vc-q">${v.q}</p>
  <div class="vc-foot"><img src="/assets/clarus-mark.svg" alt=""><span><b>${v.who}</b><small>${v.src}</small></span></div></div></article>`).join('');
const vos = $$('.vc', stack), NV = vos.length;
let oAt = 0, oBusy = false;
function oPose(instant) {
  vos.forEach((c, i) => {
    const k = (i - oAt + NV) % NV;
    gsap.to(c, { x: k * 7, y: k * -15, rotation: k * 2.2, scale: 1 - k * .05, zIndex: NV - k, opacity: k > 3 ? 0 : 1, filter: `brightness(${1 - k * .12})`, duration: instant || REDUCE ? 0 : .8, ease: 'expo.out' });
  });
  $('.vo-n').textContent = String(oAt + 1).padStart(2, '0');
  $('.vo-nx').textContent = VOICES[(oAt + 1) % NV].who;
  $('.vo-bar').style.setProperty('--p', ((oAt + 1) / NV).toFixed(3));
}
oPose(true);
function oGo(d) {
  if (oBusy) return; oBusy = true; S('slide');
  if (d > 0 && !REDUCE) gsap.to(vos[oAt], { x: -420, y: 40, rotation: -18, opacity: 0, duration: .55, ease: 'power3.in', onComplete: () => { oAt = (oAt + 1) % NV; oPose(); setTimeout(() => oBusy = false, 250); } });
  else { oAt = (oAt + (d > 0 ? 1 : -1) + NV) % NV; if (!REDUCE) gsap.fromTo(vos[oAt], { x: -420, rotation: -18, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: .7, ease: 'expo.out' }); oPose(); setTimeout(() => oBusy = false, 350); }
}
$('.vo-nextb').addEventListener('click', () => oGo(1));
$('.vo-prev').addEventListener('click', () => oGo(-1));
let sx = null;
stack.addEventListener('pointerdown', e => { sx = e.clientX; });
addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) oGo(d < 0 ? 1 : -1); });

/* ═════ 10 · enquiry form, with themed dropdowns ═════ */
$$('.enq select').forEach(sel => {
  const wrap = document.createElement('div'); wrap.className = 'dd';
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dd-btn'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  const lbl = sel.getAttribute('aria-labelledby'); if (lbl) btn.setAttribute('aria-labelledby', lbl + ' ' + sel.name + '-v');
  const list = document.createElement('ul'); list.className = 'dd-list'; list.setAttribute('role', 'listbox'); list.tabIndex = -1;
  const real = [...sel.options].filter(o => o.value !== '').map(o => ({ t: o.text, i: o.index }));
  list.innerHTML = real.map(o => `<li role="option" data-i="${o.i}">${o.t}</li>`).join('');
  const lis = () => $$('li', list);
  const show = () => { const o = sel.options[sel.selectedIndex]; btn.innerHTML = `<span id="${sel.name}-v">${o ? o.text : ''}</span><svg><use href="#i-down"/></svg>`; btn.classList.toggle('ph', !sel.value);
    lis().forEach(li => li.setAttribute('aria-selected', String(+li.dataset.i === sel.selectedIndex))); };
  let act = -1;
  const setAct = k => { act = (k + real.length) % real.length; lis().forEach((li, j) => li.classList.toggle('act', j === act)); };
  const open = () => { $$('.dd.open').forEach(d => d !== wrap && d.classList.remove('open')); wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); setAct(Math.max(0, lis().findIndex(li => +li.dataset.i === sel.selectedIndex))); S('tick'); };
  const close = () => { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  const pick = k => { sel.selectedIndex = +lis()[k].dataset.i; sel.dispatchEvent(new Event('input', { bubbles: true })); show(); close(); btn.focus(); S('tick'); };
  btn.addEventListener('click', () => wrap.classList.contains('open') ? close() : open());
  btn.addEventListener('keydown', e => {
    const o = wrap.classList.contains('open');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!o) open(); else setAct(act + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if ((e.key === 'Enter' || e.key === ' ') && o) { e.preventDefault(); pick(act); }
    else if (e.key === 'Escape' || e.key === 'Tab') close();
  });
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(lis().indexOf(li)); });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
  sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  sel.after(wrap); wrap.append(btn, list); show();
});
const WHATSAPP = ((window.CLARUS && window.CLARUS.whatsapp) || '').replace(/\D/g, '');
const form = $('#enq'), note = $('.enq-note');
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  $$('[required]', form).forEach(f => { const bad = !f.value.trim(); f.closest('.field').classList.toggle('bad', bad); if (bad && ok) { (f.tagName === 'SELECT' ? f.nextElementSibling.querySelector('.dd-btn') : f).focus(); ok = false; } });
  note.classList.remove('ok');
  if (!ok) { note.textContent = 'Please fill in the highlighted fields.'; return; }
  const d = Object.fromEntries(new FormData(form));
  if (WHATSAPP) {
    const msg = `Assalam o Alaikum, I would like to book a visit to The Clarus School.\nParent: ${d.parent}\nPhone: ${d.phone}${d.email ? `\nEmail: ${d.email}` : ''}\nChild: ${d.child}\nClass: ${d.class}\nCampus: ${d.campus}`;
    open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    note.textContent = 'Opening WhatsApp with your details…';
  } else note.textContent = "Thank you. Your request has been noted. Online booking will open shortly; the school's contact details will be published here.";
  note.classList.add('ok'); S('chime');
});
$$('input, select', form).forEach(f => f.addEventListener('input', () => f.closest('.field').classList.remove('bad')));

/* ═════ buttons feel alive: a slight magnetic pull ═════ */
if (!REDUCE && matchMedia('(hover:hover)').matches) $$('.btn-lg, .nv-cta, .sp-copy .btn, .vo-right .btn').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .3, duration: .5, ease: 'power3.out' }); });
  b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.45)' }));
});

/* ═════ reveals ═════ */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
if (!REDUCE) {
  gsap.from('.end h2 span, .end .btns, .end-fly', { y: 40, opacity: 0, stagger: .12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.end', start: 'top 75%' } });
  gsap.fromTo('.pr-art img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.pr-art', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.ft-word', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
  $$('.h2').forEach(h => gsap.from(h, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
}
addEventListener('load', () => ScrollTrigger.refresh());
})();
