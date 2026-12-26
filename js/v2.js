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
const MOB = () => innerWidth < 760;
const pic = n => innerWidth < 760 ? `${P}${n}-m.webp` : `${P}${n}.webp`;

/* ═════ content ═════ */
const HERO = {
  light: [
    { n: 'campus-white', c: 'A campus built for light, space and calm', o: '70% 50%' },
    { n: 'grand-library', c: 'A library at the heart of the school', o: '60% 30%' },
    { n: 'ey-lounge', c: 'Clarus EYES · bright rooms for the early years', o: '50% 60%' },
    { n: 'glass-library', c: 'Reading rooms open to the garden', o: '45% 50%' },
  ],
  dark: [
    { n: 'campus-dusk', c: 'The campus at dusk', o: '45% 50%' },
    { n: 'reading-hall', c: 'DEAR Time · the whole school reads', o: '50% 40%' },
    { n: 'modern-dusk', c: 'Lit for the evening programmes', o: '60% 50%' },
    { n: 'tower-night', c: 'Every spark deserves to shine', o: '50% 40%' },
  ],
};
const TOPICS = [
  ['spark', 'Curiosity', '#192559'], ['eye', 'Clarity', '#88B7E1'], ['brush', 'Creativity', '#E0573F'], ['star', 'Confidence', '#EBA546'], ['heart', 'Compassion', '#D94F7A'], ['up', 'Excellence', '#192559'],
  ['blocks', 'Montessori', '#192559'], ['abc', 'Jolly Phonics', '#E0573F'], ['book', 'DEAR Time', '#88B7E1'], ['bot', 'Robotics', '#192559'], ['leaf', 'Life skills', '#2E9D62'], ['note', 'Music', '#8A5CD0'],
  ['ball', 'Sports', '#C98A3D'], ['brush', 'Art & craft', '#D94F7A'], ['cap', 'Cambridge O Levels', '#192559'], ['cap', 'AKU-EB Matric', '#2E9D62'],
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
const links = $$('.nv-links a[data-sec]');
$$('.nv-links').forEach(g => { const ind = $('.nv-ind', g);
  const moveInd = a => { if (!a) { ind.style.opacity = 0; return; } const r0 = g.getBoundingClientRect(), r1 = a.getBoundingClientRect(); ind.style.left = r1.left - r0.left + 'px'; ind.style.width = r1.width + 'px'; ind.style.opacity = 1; };
  $$('a[data-sec]', g).forEach(a => a.addEventListener('pointerenter', () => moveInd(a))); g.addEventListener('pointerleave', () => moveInd(null)); });
links.forEach(a => { const s = $('#' + a.dataset.sec); if (s) ScrollTrigger.create({ trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: st => a.classList.toggle('on', st.isActive) }); });
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: st => $('.nav-in').style.setProperty('--sp', st.progress.toFixed(4)) });
const navEl = $('.nav'); const navBand = () => navEl.classList.toggle('is-scrolled', scrollY > 40); navBand(); addEventListener('scroll', navBand, { passive: true });

/* ═════ 1 · hero: copy on one side, the school on the other; photos cross every seven seconds ═════ */
const bgs = $('.hr-bgs'), dots = $('.hr-dots'), cap = $('.hr-cap');
let hSet = [], hAt = 0, hTimer = null;
const theme = () => root.dataset.theme === 'dark' ? 'dark' : 'light';
function heroBuild() {
  hSet = HERO[theme()]; hAt = 0;
  bgs.innerHTML = hSet.map((s, i) => `<div class="hr-s${i ? '' : ' on'}" style="--o:${s.o};--kx:${i % 2 ? '-1' : '1'};opacity:${i ? 0 : 1}"><img src="${pic(s.n)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`).join('');
  dots.innerHTML = hSet.map((s, i) => `<button type="button" role="tab" aria-label="Photo ${i + 1}" class="${i ? '' : 'on'}"></button>`).join('');
  $$('button', dots).forEach((b, i) => b.addEventListener('click', () => heroGo(i)));
  cap.textContent = hSet[0].c;
  heroLoop();
}
function heroGo(i) {
  if (i === hAt) return;
  const sl = $$('.hr-s', bgs), from = sl[hAt], to = sl[i];
  $$('button', dots).forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
  const img = to.querySelector('img'); img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
  to.classList.add('on'); to.style.zIndex = 2; from.style.zIndex = 1;
  if (REDUCE) { to.style.opacity = 1; from.style.opacity = 0; from.classList.remove('on'); }
  else gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: 2.2, ease: 'power2.inOut', onComplete: () => { from.classList.remove('on'); from.style.opacity = 0; } });
  if (!REDUCE) gsap.fromTo(cap, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', delay: .6 });
  cap.textContent = hSet[i].c; hAt = i; heroLoop();
}
function heroLoop() { clearTimeout(hTimer); if (!REDUCE) hTimer = setTimeout(() => heroGo((hAt + 1) % hSet.length), 7000); }
heroBuild();
new MutationObserver(() => { if (hSet !== HERO[theme()]) heroBuild(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(hTimer) : heroLoop());



function heroIn() {
  if (REDUCE) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.nav', { y: -30, opacity: 0, duration: 1 }, 0)
    .from('.hr-photo', { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
    .from('.hr-bgs', { scale: 1.14, duration: 3.2, ease: 'power3.out' }, 0)
    .from('.hr-scr', { y: 16, opacity: 0, filter: 'blur(8px)', duration: 1.4 }, .3)
    .from('.hr-h .ln>span', { yPercent: 105, opacity: 0, filter: 'blur(10px)', duration: 1.6, stagger: .16, ease: 'power4.out' }, .4)
    .from('.hr-meta, .hr-p', { y: 18, opacity: 0, duration: 1.3, stagger: .1 }, .8)
    .from('.hr-ctas .btn', { y: 18, opacity: 0, scale: .96, duration: 1.2, stagger: .1 }, 1)
    .from('.hr-adm', { y: 40, opacity: 0, duration: 1.4 }, .9)
    .from('.ha-cls li, .ha-cta', { y: 12, opacity: 0, duration: .9, stagger: .06 }, 1.15)
    .from('.hr-scroll', { opacity: 0, duration: 1 }, 1.4);
  gsap.to('.hr-bgs', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hr-copy', { y: -60, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}
if (root.classList.contains('loading') && !REDUCE) {
  gsap.timeline()
    .to('.ld-bar i', { scale: 1, duration: 1.1, ease: 'power2.inOut' })
    .to('.loader img', { scale: .6, opacity: 0, duration: .4, ease: 'power2.in' }, '-=.15')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.1')
    .add(() => { root.classList.remove('loading'); try { sessionStorage.setItem('clarus-v2-seen', '1'); } catch (e) {} })
    .add(heroIn, '-=.5');
} else { root.classList.remove('loading'); heroIn(); }

/* ═════ the ribbons: two thin bands crossing over the hero's edge (Sir Xahid Anwer's site) ═════ */
(function () {
  const A = ['Ignite. Illuminate. Inspire.', 'Montessori to O Levels', 'Admissions 2026', 'Nursery', 'KG', 'Class 1', 'Class 2', 'Cambridge O Levels', 'AKU-EB Matric'];
  const B = ['Curiosity', 'Clarity', 'Creativity', 'Confidence', 'Compassion', 'Excellence', 'Jolly Phonics', 'DEAR Time', 'Robotics', 'Life skills', 'Music', 'Sports', 'Art & craft'];
  const run = w => { const one = w.map(t => `<span>${t.replace(/&/g, '&amp;')}</span>`).join(''); return one + one + one + one; };
  const [a, b] = $$('.rb-track'); a.innerHTML = run(A); b.innerHTML = run(B);
})();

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
if (!REDUCE) gsap.from('.wa-inset', { rotate: 18, x: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.way-art', start: 'top 75%' } });
if (!REDUCE) gsap.from('.wa-card', { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.way-art', start: 'top 70%' } });
(function journey() {
  const ol = $('.way-steps'), lis = $$('li', ol), ims = $$('.wa-main img'), stp = $('.wa-step'), NAMES = ['Spark', 'Discover', 'Illuminate', 'Shine'];
  let at = -1, raf = 0;
  const show = k => { if (k === at) return; at = k; ims.forEach((m, j) => m.classList.toggle('on', j === Math.max(0, k)));
    if (k >= 0) { stp.innerHTML = `<b>0${k + 1}</b><span>${NAMES[k]}</span>`; if (!REDUCE) gsap.fromTo(stp, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'expo.out' }); S('tick'); } };
  const tick = () => { raf = 0; const r = ol.getBoundingClientRect(), mid = innerHeight * .62; const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    ol.style.setProperty('--p', p.toFixed(3)); let last = -1; lis.forEach((li, i) => { const on = li.getBoundingClientRect().top + 28 < mid; li.classList.toggle('is-on', on); if (on) last = i; }); show(last); };
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (REDUCE) { lis.forEach(l => l.classList.add('is-on')); ol.style.setProperty('--p', 1); return; }
  new IntersectionObserver(es => { if (es[0].isIntersecting) { req(); addEventListener('scroll', req, { passive: true }); } else removeEventListener('scroll', req); }, { rootMargin: '120px 0px' }).observe(ol);
  lis.forEach(li => li.addEventListener('mouseenter', () => { if (li.classList.contains('is-on')) { ims.forEach((m, j) => m.classList.toggle('on', j === +li.dataset.i)); } }));
})();

/* ═════ six core values: the photo stack moves, the word beside it fills in ═════ */
$('.vl-cards').innerHTML = VALUES.map((v, i) => `<article class="vc2" data-pop="values" data-i="${i}" tabindex="0" role="button" aria-label="${v.n}: read more"><img src="${pic(v.img)}" alt="${v.alt}" decoding="async"><span>${String(i + 1).padStart(2, '0')} · ${v.n}</span></article>`).join('');
$('.vl-txts').innerHTML = VALUES.map((v, i) => `<div class="vt${i ? '' : ' on'}"><p class="vt-k"><b>${String(i + 1).padStart(2, '0')}</b>${v.line}</p><h3 class="vw"><span class="vw-o">${v.n}</span><span class="vw-f" aria-hidden="true">${v.n}</span></h3><p>${v.text}</p></div>`).join('');
$('.vl-list').innerHTML = VALUES.map((v, i) => `<li class="${i ? '' : 'on'}"><b>0${i + 1}</b>${v.n}</li>`).join('') + '<i class="vl-bar"><i></i></i>';
const vcs = $$('.vc2'), vts = $$('.vt'), vls = $$('.vl-list li'), vCount = $('.vl-count b');
let vAt = 0;
const vSet = k => { if (k === vAt) return; vAt = k; vts.forEach((t, i) => t.classList.toggle('on', i === k)); vls.forEach((t, i) => t.classList.toggle('on', i === k)); vCount.textContent = String(k + 1).padStart(2, '0'); $('.vl-list').style.setProperty('--vp', ((k + 1) / 6).toFixed(3)); S('tick'); };
$('.vl-list').style.setProperty('--vp', (1 / 6).toFixed(3));
if (!REDUCE) {
  gsap.set(vcs, { filter: 'brightness(1)' }); gsap.set(vcs.slice(1), { yPercent: 115 });
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  vcs.forEach((c, i) => {
    if (!i) return;
    tl.to(c, { yPercent: 0, duration: 1 }, i - 1)
      .to(vcs.slice(0, i), { scale: k => 1 - (i - k) * .05, yPercent: k => -(i - k) * 4, filter: 'brightness(.6)', duration: 1 }, i - 1);
  });
  tl.to({}, { duration: .4 });
  ScrollTrigger.create({ trigger: '.vl-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * (MOB() ? 2.1 : 3.6)), pin: true, scrub: .7, animation: tl, invalidateOnRefresh: true,
    onUpdate: st => vSet(Math.max(0, Math.min(5, Math.floor(st.progress * tl.duration() + .4)))) });
} else $$('.vt').forEach(t => t.classList.add('on'));

/* ═════ 3 · classes: a rail of class cards; it slides sideways while the section is pinned ═════ */
const CL_IMG = ['toddler', 'painting', 'boy-reading', 'girl-writing', 'boy-library', 'lab-boy', 'grand-library'];
const CL_ST = { 'Clarus EYES': 'eyes', 'Clarus Rise': 'rise', 'Clarus Peak': 'peak' };
$('.cl-rail').innerHTML = CLASSES.map((c, i) => `<li><button type="button" class="cc ${c.open ? 'open' : 'plan'} st-${CL_ST[c.stage]}" data-pop="classes" data-i="${i}">
  <span class="cc-img"><img src="${pic(CL_IMG[i])}" alt="" loading="lazy" decoding="async"><span class="cc-stage">${c.stage}</span><span class="cc-no">${String(i + 1).padStart(2, '0')}</span></span>
  <span class="cc-b"><span class="cc-st"><i></i>${c.open ? 'Open in 2026' : 'Opening year by year'}</span><b>${c.title}</b><span class="cc-p">${c.text}</span><i class="b-ar"><svg><use href="#i-arrow"/></svg></i></span></button></li>`).join('');
(function () {
  const rail = $('.cl-rail'), wrapEl = $('.cl-rail-w'), fill = $('.cl-fill');
  const wide = matchMedia('(min-width:901px)').matches;
  if (!REDUCE && wide) {
    const dist = () => Math.max(0, rail.scrollWidth - wrapEl.clientWidth);
    gsap.to(rail, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.cl-pin', start: 'top top', end: () => '+=' + Math.round(dist() + innerHeight * .4), pin: true, scrub: .6, invalidateOnRefresh: true,
      onUpdate: st => fill.style.transform = `scaleX(${st.progress.toFixed(3)})` } });
  } else wrapEl.addEventListener('scroll', () => { const m = wrapEl.scrollWidth - wrapEl.clientWidth; fill.style.transform = `scaleX(${m ? (wrapEl.scrollLeft / m).toFixed(3) : 1})`; }, { passive: true });
  if (!REDUCE) {
    gsap.from('.cc', { y: 60, opacity: 0, duration: 1.2, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.cl-rail-w', start: 'top 85%' } });
    $$('.cl-stats dt[data-count]').forEach(dt => { const o = { v: 0 }, n = +dt.dataset.count;
      gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: dt, start: 'top 88%' }, onUpdate: () => dt.textContent = String(Math.round(o.v)).padStart(2, '0') }); });
  }
})();

/* ═════ 4 · Clarus Steps: scroll moves from EYES to Rise to Peak ═════ */
const spLis = $$('.sp-list li'), spCvs = $$('.sp-cv'), spNum = $('.sp-num');
const SP_NAMES = ['Clarus EYES', 'Clarus Rise', 'Clarus Peak'];
const SP_INFO = [['EYES', 'Open 2026', 'Early years', 'Montessori to KG'], ['Rise', 'Open 2026', 'Primary years', 'Class I to V'], ['Peak', 'Opening year by year', 'Secondary years', 'Class VI to O Levels']];
let spAt = 0;
function spGo(i) {
  if (i === spAt) return; spAt = i; S('slide');
  spLis.forEach((l, k) => l.classList.toggle('on', k === i));
  spCvs.forEach((c, k) => c.classList.toggle('on', k === i));
  spNum.textContent = String(i + 1).padStart(2, '0');
  const [big, st, a, c] = SP_INFO[i];
  $('.sp-big').textContent = big; $('.spi-n').textContent = SP_NAMES[i]; $('.spi-st').textContent = st; $('.spi-a').textContent = a; $('.spi-c').textContent = c;
  $('.sp-info').classList.toggle('soon', i === 2);
  $$('.sp-bar i').forEach((b, k) => b.classList.toggle('on', k <= i));
  if (!REDUCE) { gsap.fromTo([spNum, '.sp-big'], { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, ease: 'expo.out' });
    gsap.fromTo('.sp-info > *', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .05, ease: 'expo.out' }); }
}
ScrollTrigger.create({ trigger: '.sp-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * (MOB() ? 1.4 : 2.4)), pin: true, invalidateOnRefresh: true,
  onUpdate: st => spGo(Math.min(2, Math.floor(st.progress * 3))) });
window.__spGo = spGo;

/* ═════ early years and beyond: the picture in its frame changes with the scroll ═════ */
const sbg = $('.sl-bgs'), slT = $('.sl-t'), slK = $('.sl-k'), slP = $('.sl-p'), num = $('.sl-num'), slPin = $('.sl-pin'), slCap = $('.sl-capt'), slList = $('.sl-list');
let cur = 0, busy = false, want = 0;
const lines = t => t.split('|').map(l => `<span class="ln"><span>${l}</span></span>`).join('');
slList.innerHTML = SLIDES.map((s, i) => `<li class="${i ? '' : 'on'}" data-i="${i}"><small>${String(i + 1).padStart(2, '0')}</small><b>${s.card}</b><i></i></li>`).join('');
function setCopy(i) { const s = SLIDES[i]; slK.textContent = s.k; slT.innerHTML = s.t.split('|').map(l => `<span class="ln">${l}</span>`).join(''); slP.textContent = s.p; num.textContent = String(i + 1).padStart(2, '0'); slCap.textContent = s.cap; $$('li', slList).forEach((l, k) => l.classList.toggle('on', k === i)); }
sbg.innerHTML = `<div class="sl-bg"><img src="${SLIDES[0].img}" alt=""></div>`;
setCopy(0);
let slTl = null;
function go(i) {
  if (i === cur && !busy) return;
  want = i; if (busy) return;
  busy = true; S('slide');
  const dir = i > cur ? 1 : -1;
  const nb = document.createElement('div'); nb.className = 'sl-bg'; nb.innerHTML = `<img src="${SLIDES[i].img}" alt="">`; sbg.appendChild(nb);
  const done = () => { [...sbg.children].slice(0, -1).forEach(c => c.remove()); cur = i; busy = false; if (want !== cur) go(want); };
  if (REDUCE) { setCopy(i); return done(); }
  slTl = gsap.timeline({ onComplete: done })
    .fromTo(nb, { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, 0)
    .fromTo(nb.firstChild, { scale: 1.2 }, { scale: 1, duration: 1.4, ease: 'expo.out' }, 0)
    .to('.sl-copy .sl-anim', { y: -18 * dir, opacity: 0, duration: .32, ease: 'power2.in', stagger: .03 }, 0)
    .add(() => setCopy(i), .36)
    .fromTo('.sl-copy .sl-anim', { y: 22 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .05 }, .38);
}
const slST = ScrollTrigger.create({ trigger: slPin, start: 'top top', end: () => '+=' + Math.round(innerHeight * (MOB() ? .5 : .85) * (SLIDES.length - 1) + innerHeight * .3), pin: true, invalidateOnRefresh: true,
  onUpdate: st => { slPin.style.setProperty('--sp', st.progress.toFixed(3)); go(Math.min(SLIDES.length - 1, Math.floor(st.progress * SLIDES.length))); } });
function slJump(i) { scrollTo(slST.start + (slST.end - slST.start) * (i + .5) / SLIDES.length, 1.2); }
$$('li', slList).forEach(l => l.addEventListener('click', () => slJump(+l.dataset.i)));

/* ═════ the uniform: scroll and the polo changes colour; the swatches jump to a colour ═════ */
(function () {
  const sec = $('.uniform'), imgs = $$('.un-img'), bs = $$('.un-cols button'), nm = $('.un-name b'), uds = $$('.un-dots i');
  const COLS = [['Navy', '#16214a'], ['Sky blue', '#7fb5e8'], ['Red', '#a8192b'], ['Yellow', '#ecd56a']];
  let k = -1;
  const pick = i => { if (i === k) return; k = i; imgs.forEach((m, j) => m.classList.toggle('on', j === i)); bs.forEach((b, j) => b.setAttribute('aria-checked', String(j === i)));
    nm.textContent = COLS[i][0]; uds.forEach((d, j) => d.classList.toggle('on', j === i)); sec.style.setProperty('--uc', COLS[i][1]); S('tick');
    if (!REDUCE) gsap.fromTo(nm, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'expo.out' }); };
  imgs.forEach(m => { m.loading = 'eager'; });
  pick(0);
  const wide = matchMedia('(min-width:901px)').matches;
  if (!REDUCE && wide) {
    const st = ScrollTrigger.create({ trigger: '.un-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.4), pin: true, invalidateOnRefresh: true,
      onUpdate: s => pick(Math.min(3, Math.floor(s.progress * 4))) });
    bs.forEach((b, i) => b.addEventListener('click', () => scrollTo(st.start + (st.end - st.start) * (i + .5) / 4, 1)));
    gsap.from('.un-feats li', { y: 16, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.un-stage', start: 'top 70%' } });
  } else {
    let auto = true, t = null;
    bs.forEach((b, i) => b.addEventListener('click', () => { auto = false; clearInterval(t); pick(i); }));
    if (!REDUCE) new IntersectionObserver(es => { clearInterval(t); if (es[0].isIntersecting && auto) t = setInterval(() => pick((k + 1) % 4), 2400); }, { threshold: .4 }).observe($('.un-stage'));
  }
})();

/* ═════ houses: a banner photograph for each house, with a glass plate ═════ */
const HOUSES = (window.CLARUS && window.CLARUS.houses) || [];
$('.hs-list').innerHTML = HOUSES.map((h, i) => `<li class="hs2 rv" style="--c:${h.hex}" data-pop="houses" data-i="${i}" tabindex="0" role="button">
  <img src="/assets/v2/gen/house-${h.name.toLowerCase()}${innerWidth < 760 ? '-m' : ''}.webp" alt="The ${h.name} house banner: ${h.colour} velvet with a gold emblem" loading="lazy" decoding="async">
  <span class="hs2-tag"><i></i>${h.colour[0].toUpperCase() + h.colour.slice(1)} house</span><span class="hs2-no">0${i + 1}</span>
  <div class="hs2-plate"><small>“${h.meaning}”</small><b>${h.name}</b><p>${h.stands}.</p><i class="b-ar c-go"><svg><use href="#i-arrow"/></svg></i></div></li>`).join('');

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
  ScrollTrigger.create({ trigger: '.gal-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * (MOB() ? 1 : 1.7)), pin: true, scrub: .8, animation: tl, invalidateOnRefresh: true });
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
  <div class="vc-foot"><img src="/assets/v2/brand/mark.svg" alt=""><span><b>${v.who}</b><small>${v.src}</small></span></div></div></article>`).join('');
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
if (!REDUCE && matchMedia('(hover:hover)').matches) $$('.btn-lg, .sp-copy .btn, .vo-right .btn, .sl-copy .btn').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .16, y: (e.clientY - r.top - r.height / 2) * .28, duration: .5, ease: 'power3.out' }); });
  b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.45)' }));
});

/* ═════ closing: the second line lights up word by word ═════ */
$$('.end h2 span').forEach(l => { l.innerHTML = l.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); });
const e2 = $$('.end .e2 .w');
if (REDUCE) e2.forEach(w => w.classList.add('on'));
else {
  ScrollTrigger.create({ trigger: '.end-card', start: 'top 70%', end: 'center 45%', scrub: true, onUpdate: st => { const k = Math.round(st.progress * e2.length); e2.forEach((w, i) => w.classList.toggle('on', i < k)); } });
  gsap.from('.end .e1 .w, .end-scr, .end-crest, .end .btns', { y: 40, opacity: 0, stagger: .06, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.end-card', start: 'top 75%' } });
  gsap.fromTo('.end-card', { scale: .94 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'top 30%', scrub: true } });
}

/* ═════ pop-ups: every card that opens shares one designed dialog ═════ */
const PG = '/assets/v2/gen/';
const POPS = {
  tagline: [
    { k: 'Our tagline · 01', t: 'Ignite.', img: P + 'magnifier.webp', badge: 'The spark to begin',
      p: "We spark a child's interest, encourage questions, invite exploration and nurture a lifelong love of learning.",
      list: ['Questions are welcomed in every lesson', 'Purposeful play and the Montessori approach in the early years', 'Jolly Phonics and daily DEAR Time', 'Science Week and hands-on discovery'] },
    { k: 'Our tagline · 02', t: 'Illuminate.', img: P + 'glass-library.webp', badge: 'The light to see further',
      p: 'We give children the knowledge, understanding and confidence to recognise opportunities and discover their potential.',
      list: ['Clear thinking and meaningful understanding', 'The confidence to recognise opportunities', 'Cambridge O Levels and AKU-EB Matric', 'Robotics, life skills, music and art'] },
    { k: 'Our tagline · 03', t: 'Inspire.', img: P + 'sunset-reader.webp', badge: 'The courage to shine',
      p: 'We help every child believe in themselves, to lead, to create and to carry their own light into the world.',
      list: ['Confidence built on stage, from class presentations to the Annual Show', 'Leadership and teamwork in the four houses: Luma, Nova, Sophia and Solar', 'Kindness and respect as everyday habits', 'Effort and progress recognised as much as results'] },
  ],
  assoc: [
    { k: 'Examination board', t: 'Cambridge', logo: '/assets/partners/cambridge.webp', c: '#0b2a59', p: 'Cambridge O Levels will be offered at Clarus Peak, as the school opens one class each year.', list: ['Cambridge O Levels', 'Clarus Peak · Class VI to O Levels', 'Offered alongside AKU-EB Matric'] },
    { k: 'Examination board', t: 'AKU-EB', logo: '/assets/partners/aku.webp', c: '#00703c', p: 'Matric (SSC) through the Aga Khan University Examination Board, offered alongside Cambridge O Levels.', list: ['Matric (SSC)', 'Clarus Peak', 'A choice of two pathways'] },
    { k: 'Early reading', t: 'Jolly Phonics', logo: '/assets/partners/jolly-phonics.webp', c: '#e30613', p: 'Children learn to read and write with Jolly Phonics in Nursery and KG at Clarus EYES.', list: ['Nursery and KG', 'Clarus EYES', 'Builds towards daily DEAR Time'] },
    { k: 'Robotics', t: 'LEGO Education', logo: PG + 'lego-education.webp', c: '#d01012', p: 'LEGO Education kits bring hands-on building and first coding into the robotics programme.', list: ['Hands-on building', 'First coding', 'Part of the weekly programmes'] },
    { k: 'Robotics', t: 'VEX Robotics', logo: '/assets/partners/vex-robotics.webp', c: '#c8102e', p: 'VEX kits take the robotics programme further, into engineering and design challenges.', list: ['Engineering and design', 'Team challenges', 'Part of the weekly programmes'] },
  ],
  events: [
    { k: 'Term 1 · Signature event', t: 'Science Week', img: PH + 'ev-science.webp', p: 'A week of hands-on experiments, from floating and sinking to growing seeds in the classroom, that turn questions into discoveries.', list: ['Every class takes part', 'Hands-on experiments', 'Questions become discoveries'] },
    { k: 'Term 1 · Signature event', t: 'Sports Day', img: PH + 'ev-sports.webp', p: 'Races, relays and house competitions that celebrate effort and teamwork. Families are warmly invited to attend.', list: ['Races and relays', 'House competitions', 'Families welcome'] },
    { k: 'Term 2 · Signature event', t: 'Annual Show', img: PH + 'ev-stage.webp', p: 'Every class performs on stage, with songs, short plays and recitations, before an audience of families and friends.', list: ['Every class on stage', 'Songs, plays and recitations', 'Families and friends invited'] },
    { k: 'Term 2 · Signature event', t: 'Colour Day', img: PH + 'ev-art.webp', p: 'A celebration of colour through painting, craft and creative play, with every class dressed in its own colour.', list: ['Painting and craft', 'Creative play', 'Every class in its colour'] },
  ],
  progs: [
    { k: 'Every week · 01', t: 'DEAR Time', img: PG + 'prog-dear.webp', p: 'Drop Everything And Read: once a day the whole school pauses and reads, building the habit, and the love, of reading.', list: ['Every day', 'The whole school', 'English and Urdu'] },
    { k: 'Every week · 02', t: 'Robotics', img: PG + 'prog-robotics.webp', p: 'Building, testing and first coding with LEGO Education and VEX kits.', list: ['LEGO Education', 'VEX Robotics', 'Hands-on, in teams'] },
    { k: 'Every week · 03', t: 'Life skills', img: PG + 'prog-life.webp', p: 'Communication, care and responsibility, practised every day in small, real ways.', list: ['Communication', 'Care for others', 'Responsibility'] },
    { k: 'Every week · 04', t: 'Music', img: PG + 'prog-music.webp', p: 'Rhythm, singing and first instruments, so that every child finds their voice.', list: ['Rhythm and singing', 'First instruments', 'Ready for the Annual Show'] },
    { k: 'Every week · 05', t: 'Sports', img: PG + 'prog-sports.webp', p: 'Daily activity and team games that build fitness, fair play and friendship.', list: ['Daily activity', 'Team games', 'House competitions'] },
    { k: 'Every week · 06', t: 'Art & craft', img: PG + 'prog-art.webp', p: 'Painting, clay and craft: room to imagine, make and try again.', list: ['Painting', 'Clay and craft', 'Ready for Colour Day'] },
  ],
  faculty: [
    { k: 'Our faculty · 01', t: 'Known by name', img: PG + 'fac-name.webp', p: 'Small classes allow every teacher to understand how each child learns, and what each child needs next.', list: ['Small classes', 'Every child known by name', 'Learning that follows the child'] },
    { k: 'Our faculty · 02', t: 'Trained continuously', img: PG + 'fac-train.webp', p: 'Our Teacher Training & Quality team supports every teacher with regular professional development.', list: ['Teacher Training & Quality team', 'Regular professional development', 'Shared standards across classes'] },
    { k: 'Our faculty · 03', t: 'Early-years specialists', img: PG + 'fac-ey.webp', p: 'Nursery and KG are led by teachers experienced in the Montessori approach and Jolly Phonics.', list: ['The Montessori approach', 'Jolly Phonics', 'Calm, purposeful early years'] },
    { k: 'Our faculty · 04', t: 'Partners with parents', img: PG + 'fac-parents.webp', p: 'Teachers share progress every term and remain in regular contact with each family.', list: ['Progress shared every term', 'Regular contact with families', 'The parent portal'] },
  ],
};
POPS.way = [
  { k: 'The Clarus Way · 01', t: 'Spark', img: P + 'drawing.webp', badge: 'Ignite curiosity', p: "Curiosity comes first. We spark a child's interest, encourage questions and inspire exploration.", list: ['Questions welcomed in every lesson', 'Purposeful play in the early years', 'Science Week and hands-on discovery'] },
  { k: 'The Clarus Way · 02', t: 'Discover', img: P + 'lab-girl.webp', badge: 'Explore knowledge', p: 'Children explore, investigate and build real understanding, through hands-on learning and their own questions.', list: ['Hands-on learning', 'Robotics with LEGO Education and VEX', 'DEAR Time every day'] },
  { k: 'The Clarus Way · 03', t: 'Illuminate', img: P + 'boy-reading.webp', badge: 'Create clarity', p: 'We promote clear thinking, meaningful understanding, informed choices and purposeful learning.', list: ['Clear thinking', 'Meaningful understanding', 'Informed choices'] },
  { k: 'The Clarus Way · 04', t: 'Shine', img: P + 'boy-smile.webp', badge: 'Unlock possibilities', p: 'We give children the knowledge, understanding and confidence to recognise opportunities, discover their potential and create brighter futures.', list: ['The confidence to shine', 'Cambridge O Levels and AKU-EB Matric', 'A stage at the Annual Show'] },
];
POPS.campus = [
  { k: 'Clarus Steps · 01', t: 'Clarus EYES', img: P + 'ey-room.webp', badge: 'Open 2026', p: 'Where the journey begins: purposeful play, phonics and first friendships, in bright and calm rooms.', list: ['Montessori to KG', 'Open in 2026', 'Jolly Phonics and the Montessori approach'] },
  { k: 'Clarus Steps · 02', t: 'Clarus Rise', img: P + 'teacher.webp', badge: 'Open 2026', p: 'Confident reading, writing and number work; thinking clearly and sharing ideas, in small classes.', list: ['Class I to V', 'Class 1 and Class 2 open in 2026', 'Every child known by name'] },
  { k: 'Clarus Steps · 03', t: 'Clarus Peak', img: P + 'grand-library.webp', badge: 'Opening year by year', p: 'Specialist subject teachers, science and computer labs, Cambridge O Levels and AKU-EB Matric, opening as the school grows.', list: ['Class VI to O Levels', 'Opening one class each year', 'Cambridge O Levels and AKU-EB Matric'] },
];
POPS.values = VALUES.map((v, i) => ({ k: `Core value · 0${i + 1}`, t: v.n, img: P + v.img + '.webp', badge: v.line, p: v.text, list: [v.line, 'One of six core values', 'Part of every lesson at Clarus'] }));
POPS.classes = CLASSES.map((c, i) => ({ k: `${c.stage} · ${c.open ? 'Open in 2026' : 'Opening year by year'}`, t: c.title, img: P + CL_IMG[i] + '.webp', badge: c.open ? 'Open in 2026' : 'Opening year by year',
  p: c.text + (c.open ? ' Admissions for the 2026 session are open now.' : ' The school opens one class each year, so that our first students can continue at Clarus.'),
  list: [c.stage, { 'Clarus EYES': 'Montessori to KG', 'Clarus Rise': 'Class I to V', 'Clarus Peak': 'Class VI to O Levels' }[c.stage], c.open ? 'Admissions open' : 'Opening year by year'] }));
POPS.houses = HOUSES.map(h => ({ k: `The four houses · ${h.colour[0].toUpperCase() + h.colour.slice(1)} house`, t: h.name, img: `${PG}house-${h.name.toLowerCase()}.webp`, badge: `“${h.meaning}”`,
  p: `${h.name} means “${h.meaning}”. The house stands for ${h.stands.toLowerCase()}. Every student is welcomed into one of four houses on their first day.`,
  list: [`Meaning: ${h.meaning}`, `Stands for ${h.stands.toLowerCase()}`, `Colour: ${h.colour}`] }));
(function () {
  const m = $('.mdl'), card = $('.mdl-card', m), img = $('.mdl-img', m), fig = $('.mdl-fig', m);
  let set = [], at = 0, last = null, key = '';
  const fill = i => {
    at = (i + set.length) % set.length; const d = set[at];
    $('.mdl-k span', m).textContent = d.k; $('#mdl-t').textContent = d.t; $('.mdl-p', m).textContent = d.p;
    $('.mdl-list', m).innerHTML = (d.list || []).map(x => `<li>${x.replace(/&/g, '&amp;')}</li>`).join('');
    $('.mdl-n', m).textContent = `${String(at + 1).padStart(2, '0')} / ${String(set.length).padStart(2, '0')}`;
    $('.mdl-badge', m).textContent = d.badge || d.k.split(' · ')[0]; fig.classList.toggle('is-logo', !!d.logo); fig.style.setProperty('--b', d.c || '#192559');
    img.classList.remove('in'); const pre = new Image(); pre.onload = pre.onerror = () => { img.src = pre.src; img.alt = d.logo ? d.t : ''; requestAnimationFrame(() => img.classList.add('in')); }; pre.src = d.logo || d.img;
    if (!REDUCE) gsap.fromTo('.mdl-body > *', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .04, ease: 'expo.out' });
  };
  const open = (g, i, from) => { set = POPS[g] || []; if (!set.length) return; key = g; last = from; fill(i);
    m.hidden = false; requestAnimationFrame(() => m.classList.add('open')); lenis && lenis.stop(); S('chime'); card.focus({ preventScroll: true }); };
  const close = () => { m.classList.remove('open'); setTimeout(() => { m.hidden = true; }, 420); lenis && lenis.start(); last && last.focus({ preventScroll: true }); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-pop]'); if (!t || e.target.closest('a')) return; e.preventDefault(); open(t.dataset.pop, +t.dataset.i || 0, t); });
  document.addEventListener('keydown', e => {
    const t = e.target.closest && e.target.closest('[data-pop][role="button"]');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(t.dataset.pop, +t.dataset.i || 0, t); return; }
    if (m.hidden) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') fill(at + 1); else if (e.key === 'ArrowLeft') fill(at - 1);
  });
  $('.mdl-x', m).addEventListener('click', close);
  $('.mdl-prev', m).addEventListener('click', () => { fill(at - 1); S('tick'); });
  $('.mdl-next', m).addEventListener('click', () => { fill(at + 1); S('tick'); });
  $('[data-mdl-close]', m).addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); m.classList.remove('open'); m.hidden = true; lenis && lenis.start(); const t = $('#admissions'); setTimeout(() => scrollTo(t.getBoundingClientRect().top + scrollY - 70), 30); }, true);
  m.addEventListener('click', e => { if (e.target === m) close(); });
  let x0 = null; fig.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  fig.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) fill(at + (dx < 0 ? 1 : -1)); x0 = null; });
})();

/* ═════ a themed scrollbar that looks the same on every device (the native one is hidden) ═════ */
(function () {
  const bar = $('.sbar'), tr = $('.sbar-t'), th = $('b', tr); if (!bar) return;
  let hide = 0, drag = null;
  const size = () => { const vh = innerHeight, sh = document.documentElement.scrollHeight, tH = tr.clientHeight;
    const h = Math.max(48, tH * vh / sh); th.style.height = h + 'px'; return { vh, sh, tH, h }; };
  let m = size();
  const pos = () => { const max = m.sh - m.vh, y = Math.min(max, Math.max(0, scrollY)); th.style.transform = `translateY(${(max ? y / max : 0) * (m.tH - m.h)}px)`;
    bar.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => { if (!drag) bar.classList.remove('on'); }, 1400); };
  addEventListener('scroll', pos, { passive: true }); addEventListener('resize', () => { m = size(); pos(); });
  new ResizeObserver(() => { m = size(); }).observe(document.body);
  th.addEventListener('pointerdown', e => { e.preventDefault(); drag = { y: e.clientY, s: scrollY }; th.setPointerCapture(e.pointerId); bar.classList.add('drag'); });
  th.addEventListener('pointermove', e => { if (!drag) return; const k = (m.sh - m.vh) / (m.tH - m.h); const y = drag.s + (e.clientY - drag.y) * k; lenis ? lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y); });
  const end = () => { drag = null; bar.classList.remove('drag'); pos(); };
  th.addEventListener('pointerup', end); th.addEventListener('pointercancel', end);
  tr.addEventListener('pointerdown', e => { if (e.target !== tr) return; const r = tr.getBoundingClientRect(); const p = (e.clientY - r.top - m.h / 2) / (m.tH - m.h); scrollTo(Math.max(0, Math.min(1, p)) * (m.sh - m.vh), .9); });
  pos();
})();

/* ═════ reveals ═════ */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
if (!REDUCE) $$('.h2').forEach(h => gsap.from(h, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
addEventListener('load', () => ScrollTrigger.refresh());
})();
