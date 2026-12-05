/* pages.js — the inner pages (About, Academics, Life at Clarus, Admissions, Contact, Portal):
 * smooth scroll, gentle reveals for content below the first screen, school details, the houses,
 * the campus floor plan and the visit form. Text on the first screen never waits for animation. */
(function () {
'use strict';
const { gsap, ScrollTrigger, Lenis } = window;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = window.CLARUS || {};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ═════════ smooth scroll ═════════ */
let lenis = null;
if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
if (!REDUCE && Lenis && gsap) {
  lenis = new Lenis({ lerp: .08, wheelMultiplier: .9, syncTouch: true, syncTouchLerp: .07, touchMultiplier: 1.1, prevent: n => !!(n.closest && n.closest('#chat-log, dialog, .menu-pop, .dd-panel')) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
window.__lenis = lenis;
// arriving at /about#campus: land on the section once fonts have settled the layout
if (location.hash.length > 1) {
  const go = () => { const el = document.getElementById(location.hash.slice(1)); if (el) { const y = el.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); } };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(go));
}

/* ═════════ school details (js/school.js) ═════════ */
const LINKS = {
  whatsapp: v => `https://wa.me/${v.replace(/\D/g, '')}`,
  phone: v => `tel:${v.replace(/[^\d+]/g, '')}`,
  email: v => `mailto:${v}`,
  'email-cv': () => S.email ? `mailto:${S.email}?subject=${encodeURIComponent('Application: [role]')}` : '',
  map: v => v,
};
$$('[data-school-show]').forEach(el => { const k = el.dataset.schoolShow, v = S[k]; if (v) el.textContent = k === 'whatsapp' ? '+' + v.replace(/\D/g, '') : v; });
$$('[data-school-link]').forEach(el => { const k = el.dataset.schoolLink, base = k === 'email-cv' ? 'email' : k, v = S[base]; if (v) { el.href = LINKS[k](v); el.hidden = false; } });
$$('[data-school-hide]').forEach(el => { if (S[el.dataset.schoolHide]) el.hidden = true; });
$$('[data-school-or]').forEach(el => { const v = S[el.dataset.schoolOr]; if (v) el.textContent = v; });

/* ═════════ the four houses (Life at Clarus) ═════════ */
const hl = $('#houses-list');
if (hl && S.houses) {
  hl.innerHTML = S.houses.map((h, i) => `
    <li class="house" style="--hc:${h.hex}">
      <span class="house-band" aria-hidden="true"></span>
      <svg class="house-ff" viewBox="0 0 64 64" aria-hidden="true"><circle class="hf-glow" cx="32" cy="40" r="20"/><ellipse class="hf-w" cx="22" cy="24" rx="10" ry="5.5" transform="rotate(-30 22 24)"/><ellipse class="hf-w" cx="42" cy="24" rx="10" ry="5.5" transform="rotate(30 42 24)"/><ellipse class="hf-b" cx="32" cy="29" rx="5" ry="7"/><ellipse class="hf-t" cx="32" cy="41" rx="6" ry="8"/><circle class="hf-b" cx="32" cy="19" r="4"/></svg>
      <p class="lbl house-n">House 0${i + 1} · ${esc(h.colour)}</p>
      <h3>${esc(h.name)}</h3>
      <p class="house-m">${esc(h.meaning)}</p>
      <p>${esc(h.stands)}</p>
    </li>`).join('');
}

/* ═════════ campus floor plan (About) ═════════ */
// Rooms traced from the ground-floor plan. Coordinates are on a 1000 × 600 board.
const ROOMS = [
  { id: 'principal', name: "Principal's office", x: 10, y: 10, w: 200, h: 125, items: ['Executive desk and seating', 'Meeting corner for parents', 'Private washroom'] },
  { id: 'reception', name: 'Reception & waiting', x: 10, y: 135, w: 200, h: 145, items: ['Reception desk with glass partition', 'Waiting benches and poufs', 'Wooden ribbed wall and an aquarium'] },
  { id: 'entrance', name: 'Main entrance', x: 10, y: 280, w: 200, h: 95, items: ['Main gate and columns', 'Welcome lobby for parents', 'Leads to reception and the corridor'] },
  { id: 'director', name: "Director's office", x: 10, y: 375, w: 200, h: 135, items: ['Desk and seating', 'Meeting space', 'Washroom'] },
  { id: 'washroom', name: 'Kids washrooms', x: 210, y: 10, w: 120, h: 125, items: ['Child-height fittings', 'Bright, easy-clean finishes', 'Close to the classrooms'] },
  { id: 'accounts', name: 'Accounts office', x: 210, y: 135, w: 120, h: 145, items: ['Fee and records desk', 'Quiet office space'] },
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
const svg = $('#plan-svg'), info = $('#plan-info');
if (svg && info) {
  const NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = `<rect class="pl-site" x="4" y="4" width="992" height="562"/><path class="pl-exit" d="M10 540h980"/><text class="pl-lab pl-exit-t" x="500" y="556">Passage and emergency exit</text>`;
  ROOMS.forEach(r => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'pl-room' + (r.id === 'corridor' ? ' pl-corr' : ''));
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', r.name);
    g.dataset.id = r.id;
    const words = r.name.split(' ');
    const fits = s => s.length * 10.5 < r.w - 16;                 // 13px wide caps ≈ 10.5px a letter
    let lines = [r.name];
    if (!fits(r.name) && words.length > 1) { const k = Math.ceil(words.length / 2); lines = [words.slice(0, k).join(' '), words.slice(k).join(' ')]; }
    const cy = r.y + r.h / 2 - (lines.length - 1) * 9;
    g.innerHTML = `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>` +
      lines.map((l, i) => `<text class="pl-lab" x="${r.x + r.w / 2}" y="${cy + i * 18 + 5}">${esc(l)}</text>`).join('');
    svg.appendChild(g);
  });
  const show = id => {
    const r = ROOMS.find(x => x.id === id); if (!r) return;
    $$('.pl-room', svg).forEach(g => g.classList.toggle('on', g.dataset.id === id));
    info.innerHTML = `<p class="lbl">Room ${String(ROOMS.indexOf(r) + 1).padStart(2, '0')} of ${ROOMS.length}</p><h3>${esc(r.name)}</h3><ul>${r.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul><p class="plan-hint">Tap another room on the plan.</p>`;
  };
  svg.addEventListener('click', e => { const g = e.target.closest('.pl-room'); if (g) show(g.dataset.id); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('.pl-room'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(g.dataset.id); } });
  show('library');
}

/* ═════════ visit form (Admissions) ═════════ */
const vf = $('#visit-form');
if (vf) {
  const note = $('.enq-note', vf);
  vf.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', vf).forEach(f => { const bad = !f.value.trim(); f.closest('.field').classList.toggle('bad', bad); if (bad && ok) { f.focus(); ok = false; } });
    if (!ok) { note.textContent = 'Please fill in the highlighted fields.'; return; }
    const d = Object.fromEntries(new FormData(vf));
    if (S.whatsapp) {
      const msg = `Assalam o Alaikum, I would like to book a visit to The Clarus School.\nParent: ${d.parent}\nPhone: ${d.phone}${d.child ? `\nChild: ${d.child}` : ''}\nClass: ${d.class}${d.note ? `\nQuestion: ${d.note}` : ''}`;
      open(`https://wa.me/${S.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      note.textContent = 'Opening WhatsApp with your details…';
    } else {
      note.textContent = 'Thank you. Online booking opens soon; the school will share its contact number here.';
    }
  });
  $$('[required]', vf).forEach(f => f.addEventListener('input', () => f.closest('.field').classList.remove('bad')));
}

/* ═════════ reveals: only for what starts below the first screen ═════════ */
if (!REDUCE && gsap && ScrollTrigger) {
  const below = el => el.getBoundingClientRect().top > innerHeight * .92;
  $$('.sec .h2, .adm .h2').forEach(h => {
    if (!below(h)) return;
    gsap.from($$('.ln > span', h), { yPercent: 105, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
  const groups = ['.values', '.symbols', '.steps', '.stage-list', '.approach', '.assoc', '.progs', '.houses', '.evlist', '.process', '.reach', '.roles', '.vm', '.commit ul', '.way', '.chain', '.lead-grid', '.clubs', '.doc-list', '.anat'];
  groups.forEach(sel => $$(sel).forEach(list => {
    if (!below(list)) return;
    gsap.from(list.children, { y: 28, opacity: 0, duration: .8, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: list, start: 'top 86%', once: true } });
  }));
  // the Clarus Way: the glow brightens step by step as the list scrolls through
  const way = $('#way-list');
  if (way) gsap.fromTo($$('.way-glow', way), { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, ease: 'none', stagger: .25, scrollTrigger: { trigger: way, start: 'top 80%', end: 'bottom 55%', scrub: true } });
}
})();
