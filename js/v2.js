/* v2.js — Clarus V2 home: reveals, counters, mobile menu, smooth scroll, and the gallery
   (one photo rises, the stack fans out into an arc, then settles into a straight row with captions;
   tapping a photo opens it large with its story). */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;

/* ── gallery content: the school's own events and programmes ── */
const GALLERY = [
  { img: '/assets/photos/ev-art.webp', k: 'Colour Day', t: 'Colour Day', tag: 'Art', text: 'A celebration of colour through painting, craft and creative play, with every class dressed in its own colour.', alt: 'A little girl with paint on her cheeks, smiling' },
  { img: '/assets/photos/ev-science.webp', k: 'Science Week', t: 'Science Week', tag: 'STEAM', text: 'A week of hands-on experiments, from floating and sinking to growing seeds in the classroom, that turn questions into discoveries.', alt: 'A young girl in a lab coat doing an experiment' },
  { img: '/assets/photos/ph-4-s.webp', k: 'DEAR Time', t: 'Drop everything and read', tag: 'Reading', text: 'Every day the whole school stops to read. DEAR Time builds the habit, and the love, of reading for its own sake.', alt: 'A girl turning the pages of a large book' },
  { img: '/assets/photos/ev-sports.webp', k: 'Sports Day', t: 'Sports Day', tag: 'Sport', text: 'Races, relays and house competitions that celebrate effort and teamwork. Families are warmly invited to attend.', alt: 'Two children racing each other' },
  { img: '/assets/photos/ev-stage.webp', k: 'Annual Show', t: 'Annual Show', tag: 'Stage', text: 'Every class performs on stage, with songs, short plays and recitations, before an audience of families and friends.', alt: 'Children performing on stage' },
  { img: '/assets/photos/ph-2-s.webp', k: 'Programmes', t: 'Robotics and discovery', tag: 'Robotics', text: 'Robotics, life skills, music and art run alongside the curriculum, so that every child finds the subject that lights them up.', alt: 'A child looking through a microscope' },
  { img: '/assets/photos/ph-smiles-s.webp', k: 'The four houses', t: 'Luma, Nova, Sophia, Solar', tag: 'Houses', text: 'Every student is welcomed into one of four houses on their first day. Each house represents a distinct expression of light and learning.', alt: 'A group of smiling students in light-blue uniforms' },
];

/* ── smooth scroll ── */
let lenis = null;
if (!REDUCE && Lenis) {
  lenis = new Lenis({ duration: 1.1, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on('scroll', () => ScrollTrigger && ScrollTrigger.update());
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
gsap.registerPlugin(ScrollTrigger);

/* ── mobile menu ── */
const mb = $('.menu-btn'), mm = $('#m-menu');
mb && mb.addEventListener('click', () => {
  const open = mb.getAttribute('aria-expanded') !== 'true';
  mb.setAttribute('aria-expanded', String(open)); mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mm.hidden = !open;
  if (open && !REDUCE) gsap.from(mm.children, { y: 12, opacity: 0, stagger: .04, duration: .5, ease: 'expo.out' });
});

/* ── reveal on scroll, staggered within each group ── */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, sibs = [...el.parentElement.children].filter(c => c.classList.contains('r-up'));
  el.style.transitionDelay = (Math.max(0, sibs.indexOf(el)) * 90) + 'ms';
  el.classList.add('in'); io.unobserve(el);
}), { rootMargin: '0px 0px -8% 0px' });
$$('.r-up').forEach(el => io.observe(el));

/* ── hero: children pop up from their colour blocks, book doodle draws itself ── */
if (!REDUCE) {
  gsap.from('.kid img', { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', delay: .35, stagger: .15 });
  gsap.from('.kid .blob', { scale: .4, opacity: 0, duration: 1.1, ease: 'back.out(1.6)', delay: .2, stagger: .15 });
  $$('.book-doodle .draw').forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 400; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  gsap.to('.book-doodle .draw', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', delay: .7, stagger: .12 });
  // children follow the pointer a touch
  const hero = $('.hero');
  hero && matchMedia('(hover:hover)').matches && hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    gsap.to('.kid-l img', { x: x * -14, y: y * -8, duration: 1, ease: 'expo.out' });
    gsap.to('.kid-r img', { x: x * 14, y: y * -8, duration: 1, ease: 'expo.out' });
    gsap.to('.dd', { x: x * 22, y: y * 16, duration: 1.4, ease: 'expo.out' });
  });
}

/* ── counters ── */
$$('[data-count]').forEach(b => {
  const n = +b.dataset.count, pad = +b.dataset.pad || 0, fmt = v => String(Math.round(v)).padStart(pad, '0');
  if (REDUCE) return;
  const o = { v: 0 }; b.textContent = fmt(0);
  ScrollTrigger.create({ trigger: b, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: n, duration: 1.4, ease: 'expo.out', onUpdate: () => b.textContent = fmt(o.v) }) });
});

/* ── gallery ── */
const fan = $('.fan');
if (fan) {
  fan.innerHTML = GALLERY.map((g, i) => `<figure class="fc" role="listitem" tabindex="0" data-i="${i}" aria-label="${g.k}: open photo">
    <span class="fc-img"><img src="${g.img}" alt="${g.alt}" loading="lazy" decoding="async"></span>
    <figcaption><span>${g.k}</span><small>${g.tag}</small></figcaption></figure>`).join('');
  const cards = $$('.fc', fan), n = cards.length, mid = (n - 1) / 2;
  // cards are sized so the final row fits the width exactly; phones keep the fan instead of a row
  const ROW = () => innerWidth >= 760;
  const size = () => { const W = fan.offsetWidth, gap = 14;
    const c = ROW() ? Math.min(184, (W - gap * (n - 1)) / n) : Math.min(150, W * .4);
    fan.style.setProperty('--cw', c.toFixed(1) + 'px'); };
  size(); addEventListener('resize', size);
  const cw = () => cards[0].offsetWidth, ch = () => cards[0].offsetHeight;
  // three poses: stacked (rising), fanned arc, straight row
  const pose = {
    stack: i => ({ x: 0, y: 0, rotation: (i - mid) * 1.6, scale: i === n - 1 ? 1 : .94 }),
    fan: i => { const d = i - mid, w = fan.offsetWidth, sp = Math.min(cw() * .78, (w - cw()) / (n - 1) * .92);
      return { x: d * sp, y: d * d * (innerWidth < 720 ? 4 : 7), rotation: d * 7, scale: 1 }; },
    row: i => { const d = i - mid, w = fan.offsetWidth;
      if (!ROW()) { const sp = (w - cw()) / (n - 1) * .95; return { x: d * sp, y: d * d * 3, rotation: d * 5, scale: 1 }; }
      return { x: d * (w - cw()) / (n - 1), y: 0, rotation: 0, scale: 1 }; },
  };
  const center = () => cards.forEach(c => gsap.set(c, { xPercent: -50, yPercent: -50 }));
  center();
  if (REDUCE || !ROW()) {   // phones: a native swipe row (CSS); reduced motion: the finished row
    if (!ROW()) cards.forEach(c => gsap.set(c, { clearProps: 'all' })); else cards.forEach((c, i) => gsap.set(c, pose.row(i)));
    $$('.fc figcaption').forEach(f => f.style.opacity = 1);
  } else {
    cards.forEach((c, i) => gsap.set(c, { ...pose.stack(i), y: 240, opacity: 0 }));
    gsap.set('.gal .tag', { scale: 0, opacity: 0 });
    gsap.set('.gal-head > *', { y: 30, opacity: 0 });
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    // 1. the stack rises from below, the top photo first
    tl.to(cards.slice().reverse(), { y: (i, el) => pose.stack(+el.dataset.i).y, opacity: 1, duration: .5, stagger: .03, ease: 'expo.out' }, 0)
      .to('.gal-head > *', { y: 0, opacity: 1, duration: .4, stagger: .06, ease: 'expo.out' }, .15)
    // 2. it fans out into an arc, stickers pop on
      .to(cards, { x: i => pose.fan(i).x, y: i => pose.fan(i).y, rotation: i => pose.fan(i).rotation, scale: 1, duration: .7, stagger: { from: 'center', each: .02 } }, .55)
      .to('.gal .tag', { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2.4)', stagger: .08 }, .95)
    // 3. it straightens into a row; captions arrive
      .to(cards, { x: i => pose.row(i).x, y: i => pose.row(i).y, rotation: i => pose.row(i).rotation, scale: i => pose.row(i).scale, duration: .7, stagger: { from: 'edges', each: .02 } }, 1.5)
      .to('.fc figcaption', { opacity: 1, duration: .3, stagger: .03 }, 1.95)
      .to('.gal .tag-l', { x: -20, y: -60, rotation: -14, duration: .6 }, 1.5)
      .to('.gal .tag-r', { x: 20, y: -60, rotation: 14, duration: .6 }, 1.5)
      .to({}, { duration: .3 });
    ScrollTrigger.create({ trigger: '.gal-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.7), pin: true, scrub: .8, animation: tl, invalidateOnRefresh: true });
  }

  /* open a photo: it grows from its card into the detail view */
  const box = $('.gal-open'), card = $('.go-card', box), img = $('.go-img', box);
  let cur = 0, lastFocus = null;
  function fill(i) {
    const g = GALLERY[i]; cur = i;
    img.src = g.img; img.alt = g.alt;
    $('.go-k', box).textContent = g.k; $('#go-t').textContent = g.t; $('.go-p', box).textContent = g.text;
  }
  function open(i) {
    lastFocus = document.activeElement; fill(i); box.hidden = false; lenis && lenis.stop();
    window.SFX && SFX.play('open');
    if (!REDUCE) {
      const from = cards[i].querySelector('.fc-img').getBoundingClientRect(), to = img.getBoundingClientRect();
      gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: .35 });
      gsap.fromTo(img, { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: '0 0' },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: .8, ease: 'expo.out' });
      gsap.fromTo(card, { backgroundColor: 'rgba(0,0,0,0)', boxShadow: 'none' }, { clearProps: 'backgroundColor,boxShadow', duration: .5, delay: .2 });
      gsap.from('.go-txt > *', { x: 30, opacity: 0, duration: .7, stagger: .06, ease: 'expo.out', delay: .25 });
    }
    $('.go-close', box).focus();
  }
  function close() {
    window.SFX && SFX.play('close');
    const done = () => { box.hidden = true; lenis && lenis.start(); lastFocus && lastFocus.focus(); };
    REDUCE ? done() : gsap.to(box, { opacity: 0, duration: .3, onComplete: done });
  }
  function step(d) {
    const i = (cur + d + n) % n;
    if (REDUCE) return fill(i);
    gsap.to([img, '.go-txt'], { opacity: 0, x: -d * 20, duration: .2, onComplete: () => { fill(i); gsap.fromTo([img, '.go-txt'], { opacity: 0, x: d * 20 }, { opacity: 1, x: 0, duration: .45, ease: 'expo.out' }); } });
  }
  cards.forEach((c, i) => {
    c.addEventListener('click', () => open(i));
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  $('.go-close', box).addEventListener('click', close);
  $('.go-prev', box).addEventListener('click', () => step(-1));
  $('.go-next', box).addEventListener('click', () => step(1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Tab') { const f = $$('button', box), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
}

// keep the dock out of the way of the footer
addEventListener('load', () => ScrollTrigger.refresh());
})();
