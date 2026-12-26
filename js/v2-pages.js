/* v2-pages.js — every inner page of Clarus V2: smooth scroll, the nav, pop-ups, reveals, steps, forms, the floor plan,
   the gallery filter and the uniform picker. The home page has its own file (v2.js). Theme and cookies: prefs.js. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
const S = n => window.SFX && SFX.play(n);
const POPS = (() => { const e = document.getElementById('pops'); return e ? JSON.parse(e.textContent) : {}; })();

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
  closeMenu(); scrollTo(t.getBoundingClientRect().top + scrollY - 64);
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
$$('.nv-links').forEach(g => { const ind = $('.nv-ind', g);
  const moveInd = a => { if (!a) { ind.style.opacity = 0; return; } const r0 = g.getBoundingClientRect(), r1 = a.getBoundingClientRect(); ind.style.left = r1.left - r0.left + 'px'; ind.style.width = r1.width + 'px'; ind.style.opacity = 1; };
  $$('a[data-sec]', g).forEach(a => a.addEventListener('pointerenter', () => moveInd(a))); g.addEventListener('pointerleave', () => moveInd(null)); });
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: st => $('.nav-in').style.setProperty('--sp', st.progress.toFixed(4)) });
const navEl = $('.nav'); const navBand = () => navEl.classList.toggle('is-scrolled', scrollY > 40); navBand(); addEventListener('scroll', navBand, { passive: true });

/* ═════ the hero: words rise, the photograph settles ═════ */
if (!REDUCE) {
  gsap.from('.ph-crumb, .ph-scr, .ph-h > span, .ph-p, .ph-facts, .ph-btns', { y: 34, opacity: 0, duration: 1.1, stagger: .07, ease: 'expo.out', delay: .05 });
  if ($('.ph-bg img')) { gsap.fromTo('.ph-bg img', { scale: 1.1 }, { scale: 1.02, duration: 2.4, ease: 'expo.out' });
    gsap.to('.ph-bg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } }); }
}
const subOn = $('.ph-sub a.on'); if (subOn) { const u = subOn.closest('ul'); u.scrollLeft = subOn.offsetLeft - u.clientWidth / 2 + subOn.offsetWidth / 2; }

/* ═════ words that fill in ═════ */
$$('.fillwords').forEach(el => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const ws = $$('.w', el); if (REDUCE) { ws.forEach(w => w.classList.add('on')); return; }
  ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: true, onUpdate: st => { const k = Math.round(st.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < k)); } });
});

/* ═════ steps: the line fills and each step lights up ═════ */
$$('.pg-steps').forEach(ol => {
  const lis = $$('li', ol); if (REDUCE) { lis.forEach(l => l.classList.add('is-on')); ol.style.setProperty('--p', 1); return; }
  let raf = 0; const tick = () => { raf = 0; const r = ol.getBoundingClientRect(), mid = innerHeight * .7; ol.style.setProperty('--p', Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(3)); lis.forEach(li => li.classList.toggle('is-on', li.getBoundingClientRect().top + 28 < mid)); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true }); tick();
});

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
/* ═════ the visit request and the enquiry ═════ */
const C = window.CLARUS || {}, WHATSAPP = (C.whatsapp || '').replace(/\D/g, '');
const check = form => { let ok = true;
  $$('[required]', form).forEach(f => { const bad = !f.value.trim() || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 10) || (f.type === 'email' && !f.checkValidity()); f.closest('.field').classList.toggle('bad', bad); f.setAttribute('aria-invalid', String(bad));
    if (bad && ok) { (f.tagName === 'SELECT' ? f.nextElementSibling.querySelector('.dd-btn') : f).focus(); ok = false; } });
  const em = form.elements.email; if (ok && em && em.value && !em.checkValidity()) { em.closest('.field').classList.add('bad'); em.focus(); ok = false; }
  return ok; };
$$('.enq').forEach(form => form.addEventListener('input', e => { const f = e.target.closest('.field'); if (f) f.classList.remove('bad'); }));
const enq = $('#enq');
if (enq) {
  const note = $('.enq-note', enq), q = new URLSearchParams(location.search), topic = enq.elements.topic;
  if (topic && q.get('topic')) { const w = { fees: 'Fees', careers: 'Careers', visit: 'A campus visit' }[q.get('topic')]; if (w) { const li = $$('.dd-list li', enq).find(l => l.textContent === w); if (li) { topic.value = w; $('.dd-btn span', enq).textContent = w; $('.dd-btn', enq).classList.remove('ph'); $$('.dd-list li', enq).forEach(l => l.setAttribute('aria-selected', String(l === li))); } }
    if (q.get('role')) enq.elements.message.value = `I would like to apply for the role of ${q.get('role')}.`; }
  enq.addEventListener('submit', e => { e.preventDefault(); note.classList.remove('ok');
    if (!check(enq)) { note.textContent = 'Please check the highlighted fields.'; return; }
    const d = Object.fromEntries(new FormData(enq)), L = { parent: 'Name', phone: 'Phone', email: 'Email', child: 'Child', class: 'Class', time: 'Preferred time', topic: 'About', message: 'Message' };
    const msg = (enq.dataset.kind === 'contact' ? 'Assalam o Alaikum, I have an enquiry for The Clarus School.' : 'Assalam o Alaikum, I would like to book a visit to The Clarus School.') + Object.keys(L).filter(k => d[k]).map(k => `\n${L[k]}: ${d[k]}`).join('');
    if (WHATSAPP) { open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); note.textContent = 'Opening WhatsApp with your details…'; }
    else note.textContent = "Online requests open shortly, so this has not been sent yet. The school's contact details will be published here.";
    note.classList.add('ok'); S('chime'); });
}
$$('[data-school]').forEach(dd => { const v = C[dd.dataset.school]; if (v) dd.textContent = v; });

/* ═════ the admission form: filled in here, printed here ═════ */
const reg = $('#reg');
if (reg) {
  const pr = blank => { document.body.classList.toggle('print-blank', blank); window.print(); };
  reg.addEventListener('submit', e => { e.preventDefault(); const n = $('.enq-note', reg); if (!check(reg)) { n.textContent = 'Please check the highlighted fields.'; return; } n.textContent = 'Your details stay on this device. Nothing is sent or stored by the website.'; pr(false); });
  $('[data-blank]', reg).addEventListener('click', () => pr(true));
}

/* ═════ the ground-floor plan ═════ */
const svg = $('#plan'), info = $('#plan-i');
if (svg) {
  const ROOMS = [
    { id: 'principal', name: "Principal's office", x: 10, y: 10, w: 200, h: 125, items: ['Executive desk and seating', 'Meeting corner for parents', 'Private washroom'] },
    { id: 'reception', name: 'Reception & waiting', x: 10, y: 135, w: 200, h: 145, items: ['Reception desk with glass partition', 'Waiting benches and poufs', 'Wooden ribbed wall and an aquarium'] },
    { id: 'entrance', name: 'Main entrance', x: 10, y: 280, w: 200, h: 95, items: ['Main gate and columns', 'Welcome lobby for parents', 'Leads to reception and the corridor'] },
    { id: 'director', name: "Director's office", x: 10, y: 375, w: 200, h: 135, items: ['Desk and seating', 'Meeting space', 'Washroom'] },
    { id: 'washroom', name: 'Kids washrooms', x: 210, y: 10, w: 120, h: 125, items: ['Child-height fittings', 'Bright, easy-clean finishes', 'Close to the classrooms'] },
    { id: 'accounts', name: 'Accounts office', x: 210, y: 135, w: 120, h: 145, items: ['Accounts and records desk', 'Quiet office space'] },
    { id: 'class-a', name: 'Classroom', x: 330, y: 50, w: 145, h: 230, items: ['Modular group tables', 'Book shelves and boards', 'Storage for every child'] },
    { id: 'lounge', name: 'Life skills lounge', x: 475, y: 90, w: 165, h: 190, items: ['Communication corner', 'Blocks corner', 'Kitchen counter for role play'] },
    { id: 'cozy', name: 'Under-stairs cozy corner', x: 640, y: 50, w: 200, h: 165, items: ['Curved reading nook', 'Soft poufs', 'A quiet place to settle'] },
    { id: 'corridor', name: 'Corridor', x: 210, y: 280, w: 660, h: 55, items: ['Benches along the walls', 'Clear door signage', 'Soft, durable flooring'] },
    { id: 'play', name: 'Play area / classroom', x: 210, y: 335, w: 160, h: 175, items: ['Wall desking and storage', 'Story and collaborative area', 'Floor seating'] },
    { id: 'class-b', name: 'Classroom', x: 370, y: 335, w: 180, h: 175, items: ['Floor seating and bean bags', 'Book shelves and boards', 'Modular tables'] },
    { id: 'library', name: 'Digital library', x: 550, y: 335, w: 150, h: 175, items: ['Tiered reading steps', 'Activity table and book shelves', 'Smart board and LED screen'] },
    { id: 'class-c', name: 'Classroom', x: 700, y: 215, w: 170, h: 295, items: ['Group tables', 'Book shelves and boards', 'Natural light'] },
    { id: 'store', name: 'Store room', x: 870, y: 400, w: 120, h: 110, items: ['School supplies and storage'] },
  ];
  const NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '<rect class="pl-site" x="4" y="4" width="992" height="556" rx="10"/><path class="pl-exit" d="M10 534h980"/><text class="pl-lab pl-x" x="500" y="551">Passage and emergency exit</text>';
  ROOMS.forEach(r => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pl-room'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', r.name); g.dataset.id = r.id;
    const w = r.name.split(' '); let ls = [r.name]; if (r.name.length * 9 > r.w - 16 && w.length > 1) { const k = Math.ceil(w.length / 2); ls = [w.slice(0, k).join(' '), w.slice(k).join(' ')]; }
    const cy = r.y + r.h / 2 - (ls.length - 1) * 9; g.innerHTML = `<rect x="${r.x + 3}" y="${r.y + 3}" width="${r.w - 6}" height="${r.h - 6}" rx="6"/>` + ls.map((l, i) => `<text class="pl-lab" x="${r.x + r.w / 2}" y="${cy + i * 19 + 5}">${l.replace(/&/g, '&amp;')}</text>`).join(''); svg.append(g); });
  const show = id => { const r = ROOMS.find(x => x.id === id), n = ROOMS.indexOf(r) + 1; $$('.pl-room', svg).forEach(g => g.classList.toggle('on', g.dataset.id === id));
    info.innerHTML = `<small>Room ${String(n).padStart(2, '0')} of ${ROOMS.length}</small><b>${r.name.replace(/&/g, '&amp;')}</b><ul>${r.items.map(i => `<li>${i}</li>`).join('')}</ul>`; if (!REDUCE) gsap.from(info.children, { y: 12, opacity: 0, stagger: .05, duration: .6, ease: 'expo.out' }); };
  svg.addEventListener('click', e => { const g = e.target.closest('.pl-room'); if (g) { show(g.dataset.id); S('tick'); } });
  svg.addEventListener('keydown', e => { const g = e.target.closest('.pl-room'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(g.dataset.id); } });
  show('library');
}

/* ═════ gallery filter, uniform colours ═════ */
$$('.gf button').forEach(b => b.addEventListener('click', () => { $$('.gf button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const f = b.dataset.f;
  $$('.gg li').forEach(li => { li.hidden = f !== 'All' && li.dataset.c !== f; }); $('.gg').classList.toggle('is-f', f !== 'All'); S('tick'); ScrollTrigger.refresh();
  if (!REDUCE) gsap.from('.gg li:not([hidden])', { y: 20, opacity: 0, stagger: .04, duration: .6, ease: 'expo.out', clearProps: 'all' }); }));
const ux = $('#ux');
if (ux) { const im = $$('.un-img', ux), bs = $$('.un-cols button', ux); const pick = i => { im.forEach((m, j) => m.classList.toggle('on', j === i)); bs.forEach((b, j) => b.setAttribute('aria-checked', String(j === i))); };
  bs.forEach((b, i) => { b.addEventListener('click', () => { pick(i); S('tick'); }); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const k = (i + d + bs.length) % bs.length; bs[k].focus(); pick(k); } }); }); }
$$('.fq').forEach(d => d.addEventListener('toggle', () => { if (d.open) S('tick'); ScrollTrigger.refresh(); }));

/* ═════ buttons feel alive: a slight magnetic pull ═════ */
if (!REDUCE && matchMedia('(hover:hover)').matches) $$('.btn-lg').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .16, y: (e.clientY - r.top - r.height / 2) * .28, duration: .5, ease: 'power3.out' }); });
  b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.45)' }));
});

/* ═════ closing: the second line lights up word by word ═════ */
$$('.end h2 span').forEach(l => { l.innerHTML = l.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); });
const e2 = $$('.end .e2 .w');
if (REDUCE) e2.forEach(w => w.classList.add('on'));
else if ($('.end')) {
  ScrollTrigger.create({ trigger: '.end-card', start: 'top 70%', end: 'center 45%', scrub: true, onUpdate: st => { const k = Math.round(st.progress * e2.length); e2.forEach((w, i) => w.classList.toggle('on', i < k)); } });
  gsap.from('.end .e1 .w, .end-scr, .end-crest, .end .btns', { y: 40, opacity: 0, stagger: .06, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.end-card', start: 'top 75%' } });
  gsap.fromTo('.end-card', { scale: .94 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'top 30%', scrub: true } });
}

/* ═════ pop-ups ═════ */
if ($('.mdl')) (function () {
  const m = $('.mdl'), card = $('.mdl-card', m), img = $('.mdl-img', m), fig = $('.mdl-fig', m);
  let set = [], at = 0, last = null, key = '';
  const fill = i => {
    at = (i + set.length) % set.length; const d = set[at];
    $('.mdl-k span', m).textContent = d.k; $('#mdl-t').textContent = d.t; $('.mdl-p', m).textContent = d.p;
    $('.mdl-list', m).innerHTML = (d.list || []).map(x => `<li>${x.replace(/&/g, '&amp;')}</li>`).join('');
    $('.mdl-n', m).textContent = `${String(at + 1).padStart(2, '0')} / ${String(set.length).padStart(2, '0')}`;
    $('.mdl-badge', m).textContent = d.badge || d.k.split(' · ')[0]; fig.classList.toggle('is-logo', !!d.logo); fig.style.setProperty('--b', d.c || '#192559');
    const go = $('.mdl-go', m); go.href = d.href || '/v2/book-a-visit'; $('span', go).textContent = d.go || 'Book a visit'; m.classList.toggle('is-photo', !d.p);
    img.classList.remove('in'); const pre = new Image(); pre.onload = pre.onerror = () => { img.src = pre.src; img.alt = d.p ? '' : d.t; requestAnimationFrame(() => img.classList.add('in')); }; pre.src = d.logo || d.img;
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
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
$$('.rv').forEach(el => { const i = [...el.parentElement.children].indexOf(el); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
if (!REDUCE) $$('.pg-s .h2').forEach(h => gsap.from(h, { y: 36, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 92%' } }));
addEventListener('load', () => { ScrollTrigger.refresh(); if (location.hash) { const t = $(location.hash); if (t) setTimeout(() => scrollTo(t.getBoundingClientRect().top + scrollY - 64, .8), 80); } });
})();
