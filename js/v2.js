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
    { n: 'campus-white', c: 'A campus built for light, space and calm', o: '62% 50%' },
    { n: 'grand-library', c: 'A library at the heart of the school', o: '60% 30%' },
    { n: 'ey-lounge', c: 'Clarus EYES · bright rooms for the early years', o: '50% 60%' },
    { n: 'glass-library', c: 'Reading rooms open to the garden', o: '45% 50%' },
    { n: 'teacher', c: 'Every child known by name', o: '58% 40%' },
  ],
  dark: [
    { n: 'campus-dusk', c: 'The campus at dusk', o: '45% 50%' },
    { n: 'reading-hall', c: 'DEAR Time · the whole school reads', o: '50% 40%' },
    { n: 'modern-dusk', c: 'Lit for the evening programmes', o: '60% 50%' },
    { n: 'tower-night', c: 'Every spark deserves to shine', o: '50% 40%' },
  ],
};
const TOPICS = [
  ['spark', 'Curiosity', '#1D5CD0'], ['eye', 'Clarity', '#2C9BFF'], ['brush', 'Creativity', '#E0573F'], ['star', 'Confidence', '#C88A1E'], ['heart', 'Compassion', '#D94F7A'], ['up', 'Excellence', '#13254A'],
  ['blocks', 'Montessori', '#1D5CD0'], ['abc', 'Jolly Phonics', '#E0573F'], ['book', 'DEAR Time', '#2C9BFF'], ['bot', 'Robotics', '#13254A'], ['leaf', 'Life skills', '#2E9D62'], ['note', 'Music', '#8A5CD0'],
  ['ball', 'Sports', '#E07B2F'], ['brush', 'Art & craft', '#D94F7A'], ['cap', 'Cambridge O Levels', '#13254A'], ['cap', 'AKU-EB Matric', '#2E9D62'],
];
const ICONS = {
  spark: '<path d="M12 2c.9 5.3 4.7 9.1 10 10-5.3.9-9.1 4.7-10 10-.9-5.3-4.7-9.1-10-10 5.3-.9 9.1-4.7 10-10Z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  brush: '<path d="M18 3 9 12l3 3 9-9a2.1 2.1 0 0 0-3-3Z"/><path d="M9 12c-3 0-5 2-5 5 0 1-1 2-2 2 2 2 9 2 10-4"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  heart: '<path d="M12 20s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.4-8 10-8 10Z"/>',
  up: '<path d="M4 18 10 12l4 4 6-8"/><path d="M15 8h5v5"/>',
  blocks: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><circle cx="17" cy="17" r="4"/>',
  abc: '<path d="M3 19 7 5l4 14M4.5 14h5"/><path d="M14 5h3.5a3 3 0 0 1 0 6H14zm0 6h4a3 3 0 0 1 0 6h-4z"/>',
  book: '<path d="M3 6c3-1.5 6-1 9 1 3-2 6-2.5 9-1v13c-3-1.5-6-1-9 1-3-2-6-2.5-9-1z"/><path d="M12 7v13"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="9" cy="14" r="1.4"/><circle cx="15" cy="14" r="1.4"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 14 10"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/>',
  cap: '<path d="M2 9 12 4l10 5-10 5z"/><path d="M6 11v5c0 1.6 2.7 3 6 3s6-1.4 6-3v-5"/>',
};
const VALUES = [
  { n: 'Curiosity', line: 'The spark to discover', text: 'We encourage children to question, explore and investigate, and to develop a lifelong love for learning.', img: 'magnifier', alt: 'A child looking through a magnifying glass' },
  { n: 'Clarity', line: 'The power to understand', text: 'We promote clear thinking, meaningful understanding, informed choices and purposeful learning.', img: 'boy-reading', alt: 'A boy reading a book, following the words with his finger' },
  { n: 'Creativity', line: 'The freedom to imagine', text: 'We inspire imagination, innovation, experimentation and the courage to think beyond conventional boundaries.', img: 'drawing', alt: 'A teacher and a young girl drawing with coloured pencils' },
  { n: 'Confidence', line: 'The courage to shine', text: 'We empower learners to believe in themselves, express their ideas and embrace challenges with resilience.', img: 'boy-smile', alt: 'A smiling schoolboy at his desk' },
  { n: 'Compassion', line: 'The heart to care', text: 'We nurture kindness, empathy and respect, inclusion and responsibility towards others.', img: 'girls-uniform', alt: 'Two schoolgirls in blue uniforms talking together' },
  { n: 'Excellence', line: 'The commitment to grow', text: "We encourage continuous improvement, perseverance and the pursuit of one's personal best.", img: 'lab-boy', alt: 'A boy in a lab coat dropping blue liquid into a flask' },
];
const CLASSES = [
  { title: 'Nursery', stage: 'Clarus EYES', open: true, text: 'Purposeful play, phonics and first friendships.' },
  { title: 'KG', stage: 'Clarus EYES', open: true, text: 'Letters, numbers and early reading.' },
  { title: 'Class 1', stage: 'Clarus Rise', open: true, text: 'Confident reading, writing and number work.' },
  { title: 'Class 2', stage: 'Clarus Rise', open: true, text: 'Thinking clearly and sharing ideas.' },
  { title: 'Classes 3–5', stage: 'Clarus Rise', open: false, text: 'Opening one class each year.' },
  { title: 'Classes 6–8', stage: 'Clarus Peak', open: false, text: 'Specialist subject teachers.' },
  { title: 'O Levels', stage: 'Clarus Peak', open: false, text: 'Cambridge O Levels and AKU-EB Matric.' },
];
const SLIDES = [
  { k: 'Clarus EYES · Montessori to KG', t: 'Early|years', p: 'Bright, calm rooms where purposeful play, phonics and first friendships begin.', img: P + 'ey-room.webp', card: 'Clarus EYES', cap: 'Purposeful play in calm, bright rooms' },
  { k: 'Clarus Rise · Class I to V', t: 'Room to|grow', p: 'Small classes, so that every teacher knows how each child learns and what each child needs next.', img: P + 'teacher.webp', card: 'Clarus Rise', cap: 'Every child known by name' },
  { k: 'Clarus Peak · Class VI to O Levels', t: 'The next|step', p: 'Specialist subject teachers, science and computer labs, Cambridge O Levels and AKU-EB Matric, opening as the school grows.', img: P + 'grand-library.webp', card: 'Clarus Peak', cap: 'Opening year by year' },
  { k: 'Every day · DEAR Time', t: 'Drop everything|and read', p: 'Once a day, the whole school pauses and reads, in English and Urdu, at the heart of the Digital Library.', img: P + 'boy-library.webp', card: 'DEAR Time', cap: 'The whole school reads, every day' },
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
  { q: 'At Clarus, we see potential in every child, nurture the spark within and provide the light to help them discover how far they can go.', who: 'Our promise', src: 'The Clarus School', img: 'girls-uniform' },
  { q: 'Every child who joins The Clarus School should be known by name, taught with patience and challenged with care.', who: 'From the Principal', src: 'Office of the Principal', img: 'ey-lounge' },
  { q: 'Small classes allow every teacher to understand how each child learns, and what each child needs next.', who: 'Our faculty', src: 'Known by name', img: 'teacher' },
  { q: 'Teachers share progress every term and remain in regular contact with each family.', who: 'Partners with parents', src: 'Our faculty', img: 'grand-library' },
  { q: 'We invite you to visit the school before you decide.', who: 'Admissions 2026', src: 'Admissions Office', img: 'campus-white' },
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

/* ═════ 1 · hero: copy on one side, the school on the other; photos cross every seven seconds ═════ */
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
  if (!REDUCE) gsap.fromTo(cap, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'expo.out', delay: .4 });
  cap.textContent = hSet[i].c; hAt = i; heroLoop();
}
function heroLoop() { clearTimeout(hTimer); if (!REDUCE) hTimer = setTimeout(() => heroGo((hAt + 1) % hSet.length), 7000); }
heroBuild();
new MutationObserver(() => { if (hSet !== HERO[theme()]) heroBuild(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(hTimer) : heroLoop());

// fireflies: over the hero photo and over the closing photo
function fireflies(cv, max) {
  const cx = cv.getContext('2d');
  let flies = [], w = 0, h = 0, dpr = 1, run = true;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr;
    const n = Math.round(Math.min(max, w * h / 26000));
    flies = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 1.8, vx: (Math.random() - .5) * .25, vy: -.1 - Math.random() * .3, p: Math.random() * 6.28, s: .6 + Math.random() * 1.4 }));
  };
  const draw = t => {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
    for (const f of flies) {
      f.x += f.vx + Math.sin(t / 1400 + f.p) * .25; f.y += f.vy; if (f.y < -10) { f.y = h + 10; f.x = Math.random() * w; }
      const a = .3 + .7 * Math.max(0, Math.sin(t / 600 * f.s + f.p));
      const g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 7);
      g.addColorStop(0, `rgba(255,214,140,${.45 * a})`); g.addColorStop(1, 'rgba(255,200,110,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(f.x, f.y, f.r * 7, 0, 6.283); cx.fill();
      cx.fillStyle = `rgba(255,244,214,${a})`; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
  };
  size(); addEventListener('resize', size);
  if (REDUCE) return;
  new IntersectionObserver(es => { run = es[0].isIntersecting; }).observe(cv);
  gsap.ticker.add(() => { if (run && !document.hidden) draw(performance.now()); });
}
fireflies($('.flies'), 28); fireflies($('.end-flies'), 60);

function heroIn() {
  if (REDUCE) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.nav', { y: -30, opacity: 0, duration: 1 }, 0)
    .from('.hr-photo', { clipPath: 'inset(0 0 0 100%)', duration: 1.6, ease: 'expo.inOut' }, 0)
    .from('.hr-h .ln>span', { yPercent: 110, duration: 1.3, stagger: .12 }, .25)
    .from('.hr-k, .hr-p, .hr-ctas, .hr-classes li, .hr-meta, .hr-card', { y: 22, opacity: 0, duration: 1.1, stagger: .06 }, .45);
  gsap.to('.hr-bgs', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}
if (root.classList.contains('loading') && !REDUCE) {
  gsap.timeline()
    .to('.ld-bar i', { scale: 1, duration: 1.1, ease: 'power2.inOut' })
    .to('.loader img', { scale: .6, opacity: 0, duration: .4, ease: 'power2.in' }, '-=.15')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.1')
    .add(() => { root.classList.remove('loading'); try { sessionStorage.setItem('clarus-v2-seen', '1'); } catch (e) {} })
    .add(heroIn, '-=.5');
} else { root.classList.remove('loading'); heroIn(); }

/* ═════ the ribbon: chips with a tinted icon tile; it runs faster while you scroll ═════ */
const esc = t => t.replace(/&/g, '&amp;');
const one = TOPICS.map(([ic, t, c], i) => `<span class="tk" style="--c:${c}"><b><svg viewBox="0 0 24 24">${ICONS[ic]}</svg></b><span><small>${String(i + 1).padStart(2, '0')}</small>${esc(t)}</span></span>`).join('');
$('.tick-track').innerHTML = one + one;
if (!REDUCE) {
  const anim = $('.tick-track').getAnimations ? $('.tick-track').getAnimations()[0] : null;
  if (anim) { let v = 1, last = scrollY; addEventListener('scroll', () => { v = Math.max(v, 1 + Math.min(Math.abs(scrollY - last) / 6, 7)); last = scrollY; }, { passive: true });
    gsap.ticker.add(() => { v += (1 - v) * .05; anim.playbackRate = v; }); }
}

/* ═════ the promise: words fill in, the small photos open as the sentence reaches them ═════ */
(function () {
  const el = $('.pr-t'), parts = [];
  [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) { const frag = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s); parts.push(s); } }); n.replaceWith(frag); }
    else parts.push(n);
  });
  if (REDUCE) { parts.forEach(p => p.classList.add('on')); return; }
  ScrollTrigger.create({ trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true,
    onUpdate: st => { const k = Math.round(st.progress * parts.length); parts.forEach((p, i) => p.classList.toggle('on', i < k)); } });
})();
// the principal's letter fills in the same way
$$('.fillwords').forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
  const ws = $$('.w', el);
  if (REDUCE) { ws.forEach(w => w.classList.add('on')); return; }
  ScrollTrigger.create({ trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true,
    onUpdate: st => { const k = Math.round(st.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < k)); } });
});
if (!REDUCE) gsap.fromTo('.way-line i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.way-list', start: 'top 85%', end: 'top 45%', scrub: true } });
if (!REDUCE) gsap.from('.way-list li', { y: 30, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.way-list', start: 'top 85%' } });

/* ═════ six core values: the photo stack moves, the word beside it fills in ═════ */
$('.vl-cards').innerHTML = VALUES.map((v, i) => `<article class="vc2"><img src="${pic(v.img)}" alt="${v.alt}" decoding="async"><span>${String(i + 1).padStart(2, '0')} · ${v.n}</span></article>`).join('');
$('.vl-txts').innerHTML = VALUES.map((v, i) => `<div class="vt${i ? '' : ' on'}"><p class="vt-k"><b>${String(i + 1).padStart(2, '0')}</b>${v.line}</p><h3 class="vw"><span class="vw-o">${v.n}</span><span class="vw-f" aria-hidden="true">${v.n}</span></h3><p>${v.text}</p></div>`).join('');
$('.vl-list').innerHTML = VALUES.map((v, i) => `<li class="${i ? '' : 'on'}">${v.n}</li>`).join('');
const vcs = $$('.vc2'), vts = $$('.vt'), vls = $$('.vl-list li'), vCount = $('.vl-count b');
let vAt = 0;
const vSet = k => { if (k === vAt) return; vAt = k; vts.forEach((t, i) => t.classList.toggle('on', i === k)); vls.forEach((t, i) => t.classList.toggle('on', i === k)); vCount.textContent = String(k + 1).padStart(2, '0'); S('tick'); };
if (!REDUCE) {
  gsap.set(vcs, { filter: 'brightness(1)' }); gsap.set(vcs.slice(1), { yPercent: 115 });
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  vcs.forEach((c, i) => {
    if (!i) return;
    tl.to(c, { yPercent: 0, duration: 1 }, i - 1)
      .to(vcs.slice(0, i), { scale: k => 1 - (i - k) * .05, yPercent: k => -(i - k) * 4, filter: 'brightness(.6)', duration: 1 }, i - 1);
  });
  tl.to({}, { duration: .4 });
  ScrollTrigger.create({ trigger: '.vl-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.6), pin: true, scrub: .7, animation: tl, invalidateOnRefresh: true,
    onUpdate: st => vSet(Math.max(0, Math.min(5, Math.floor(st.progress * tl.duration() + .4)))) });
} else $$('.vt').forEach(t => t.classList.add('on'));

/* ═════ 3 · classes: a staircase that rises, one step a year ═════ */
$('.stairs').innerHTML = CLASSES.map((c, i) => `<li class="stp ${c.open ? 'open' : 'plan'}" style="--h:${(38 + i * 10.3).toFixed(1)}%">
  <span class="st-no">${String(i + 1).padStart(2, '0')}</span><small>${c.stage}</small><b>${c.title}</b><p>${c.text}</p><span class="st-tag">${c.open ? 'Open 2026' : 'Planned'}</span></li>`).join('');
if (!REDUCE) {
  gsap.from('.stp', { scaleY: 0, duration: 1.2, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: '.stairs', start: 'top 80%' } });
  gsap.from('.stp > *', { opacity: 0, y: 12, duration: .8, stagger: .015, ease: 'expo.out', delay: .5, scrollTrigger: { trigger: '.stairs', start: 'top 80%' } });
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

/* ═════ early years and beyond: the picture in its frame changes with the scroll ═════ */
const sbg = $('.sl-bgs'), slT = $('.sl-t'), slK = $('.sl-k'), slP = $('.sl-p'), num = $('.sl-num'), slPin = $('.sl-pin'), slCap = $('.sl-capt'), slList = $('.sl-list');
let cur = 0, busy = false, want = 0;
const lines = t => t.split('|').map(l => `<span class="ln"><span>${l}</span></span>`).join('');
slList.innerHTML = SLIDES.map((s, i) => `<li class="${i ? '' : 'on'}" data-i="${i}"><small>${String(i + 1).padStart(2, '0')}</small><b>${s.card}</b><i></i></li>`).join('');
function setCopy(i) { const s = SLIDES[i]; slK.textContent = s.k; slT.innerHTML = lines(s.t); slP.textContent = s.p; num.textContent = String(i + 1).padStart(2, '0'); slCap.textContent = s.cap; $$('li', slList).forEach((l, k) => l.classList.toggle('on', k === i)); }
sbg.innerHTML = `<div class="sl-bg"><img src="${SLIDES[0].img}" alt=""></div>`;
setCopy(0);
function go(i) {
  if (i === cur && !busy) return;
  want = i; if (busy) return;
  busy = true; S('slide');
  const dir = i > cur ? 1 : -1;
  const nb = document.createElement('div'); nb.className = 'sl-bg'; nb.innerHTML = `<img src="${SLIDES[i].img}" alt="">`; sbg.appendChild(nb);
  const done = () => { [...sbg.children].slice(0, -1).forEach(c => c.remove()); cur = i; busy = false; if (want !== cur) go(want); };
  if (REDUCE) { setCopy(i); return done(); }
  gsap.fromTo(nb, { clipPath: dir > 0 ? 'inset(100% 0% 0% 0% round 0px)' : 'inset(0% 0% 100% 0% round 0px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.05, ease: 'expo.inOut', onComplete: done });
  gsap.fromTo(nb.firstChild, { scale: 1.22 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
  gsap.timeline()
    .to('.sl-t .ln span, .sl-k, .sl-p', { yPercent: -110 * dir, opacity: 0, duration: .4, ease: 'power3.in', stagger: .03 })
    .add(() => setCopy(i))
    .from('.sl-t .ln span', { yPercent: 110 * dir, duration: .85, ease: 'expo.out', stagger: .07 })
    .from('.sl-k, .sl-p', { y: 16 * dir, opacity: 0, duration: .7, ease: 'expo.out', stagger: .05 }, '<.1');
}
const slST = ScrollTrigger.create({ trigger: slPin, start: 'top top', end: () => '+=' + Math.round(innerHeight * .85 * (SLIDES.length - 1) + innerHeight * .3), pin: true, invalidateOnRefresh: true,
  onUpdate: st => { slPin.style.setProperty('--sp', st.progress.toFixed(3)); go(Math.min(SLIDES.length - 1, Math.floor(st.progress * SLIDES.length))); } });
function slJump(i) { scrollTo(slST.start + (slST.end - slST.start) * (i + .5) / SLIDES.length, 1.2); }
$$('li', slList).forEach(l => l.addEventListener('click', () => slJump(+l.dataset.i)));

/* ═════ the uniform: choose a colour and the others step back; it cycles until you choose ═════ */
(function () {
  const art = $('.un-art'), bs = $$('.un-cols button');
  let k = 0, auto = true, t = null;
  const pick = (i, user) => { k = i; art.dataset.pick = i; bs.forEach((b, j) => b.setAttribute('aria-checked', String(j === i))); if (user) { auto = false; clearInterval(t); S('tick'); } };
  bs.forEach((b, i) => { b.addEventListener('click', () => pick(i, true)); b.addEventListener('pointerenter', () => { if (!auto) pick(i); }); });
  art.addEventListener('pointerleave', () => {});
  if (REDUCE) { art.classList.add('all'); return; }
  new IntersectionObserver(es => { clearInterval(t); if (es[0].isIntersecting && auto) t = setInterval(() => pick((k + 1) % 4), 2200); }, { threshold: .4 }).observe(art);
})();

/* ═════ houses: a coloured crest panel over each card ═════ */
const HOUSES = (window.CLARUS && window.CLARUS.houses) || [];
$('.hs-list').innerHTML = HOUSES.map(h => `<li class="hs rv" style="--c:${h.hex}">
  <div class="hs-top" data-l="${h.name[0]}"><svg class="hs-fly" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="38" r="22" fill="#fff" opacity=".22"/><ellipse cx="24" cy="20" rx="12" ry="7" fill="#fff" fill-opacity=".92" stroke="#13254A" stroke-width="2.4" transform="rotate(-35 24 20)"/><ellipse cx="40" cy="20" rx="12" ry="7" fill="#fff" fill-opacity=".92" stroke="#13254A" stroke-width="2.4" transform="rotate(35 40 20)"/><circle cx="32" cy="38" r="10" fill="${h.hex}" stroke="#13254A" stroke-width="2.4"/><circle cx="28" cy="24" r="2.2" fill="#13254A"/><circle cx="36" cy="24" r="2.2" fill="#13254A"/></svg></div>
  <div class="hs-b"><b class="hs-n">${h.name}</b><span class="hs-m">“${h.meaning}”</span><p>${h.stands}.</p><span class="hs-c"><i></i>${h.colour[0].toUpperCase() + h.colour.slice(1)} house</span></div></li>`).join('');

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
if (!REDUCE && matchMedia('(hover:hover)').matches) $$('.btn-lg, .nv-cta, .sp-copy .btn, .vo-right .btn, .sl-copy .btn').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .16, y: (e.clientY - r.top - r.height / 2) * .28, duration: .5, ease: 'power3.out' }); });
  b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.45)' }));
});

/* ═════ closing: the second line lights up word by word ═════ */
$$('.end h2 span').forEach(l => { l.innerHTML = l.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); });
const e2 = $$('.end .e2 .w');
if (REDUCE) e2.forEach(w => w.classList.add('on'));
else {
  ScrollTrigger.create({ trigger: '.end-card', start: 'top 70%', end: 'center 45%', scrub: true, onUpdate: st => { const k = Math.round(st.progress * e2.length); e2.forEach((w, i) => w.classList.toggle('on', i < k)); } });
  gsap.from('.end .e1 .w, .end .kicker, .end-fly, .end .btns', { y: 40, opacity: 0, stagger: .06, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.end-card', start: 'top 75%' } });
  gsap.fromTo('.end-card', { scale: .94 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'top 30%', scrub: true } });
}

/* ═════ reveals ═════ */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
if (!REDUCE) $$('.h2').forEach(h => gsap.from(h, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
addEventListener('load', () => ScrollTrigger.refresh());
})();
