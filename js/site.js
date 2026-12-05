/* site.js — shared by every Clarus page: navbar, dropdown menu, smooth anchor links and the chat assistant.
 * The chat answers only from what the school has confirmed; edit the answers in KB below. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const PAGE = body.dataset.page || 'home';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lenis = () => window.__lenis || null;

/* ═════════ smooth links: /#section on the home page, #section anywhere ═════════ */
function scrollToEl(el) {
  const y = el === body ? 0 : el.getBoundingClientRect().top + scrollY;
  const l = lenis();
  if (l) l.scrollTo(y, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) });
  else scrollTo({ top: y, behavior: REDUCE ? 'auto' : 'smooth' });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  let h = a.getAttribute('href');
  if (h === '/' && PAGE === 'home') { e.preventDefault(); closeMenu(); scrollToEl(body); return; }
  if (h.startsWith('/#') && PAGE === 'home') h = h.slice(1);
  const m = h.match(/^\/([a-z]+)(#.+)$/);                      // /about#story while already on /about
  if (m && m[1] === PAGE) h = m[2];
  if (!h.startsWith('#') || h.length < 2) return;
  const el = $(h); if (!el) return;
  e.preventDefault(); closeMenu();
  if (a.dataset.campus) { const sel = $('#enq-campus'); if (sel) sel.value = a.dataset.campus; }
  scrollToEl(el);
});

/* ═════════ navbar ═════════ */
const nav = $('#nav');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  nav.classList.toggle('is-solid', y > 24 || PAGE !== 'home');
  if (!root.classList.contains('menu-open')) {
    if (y > 640 && y > lastY + 4) nav.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 640) nav.classList.remove('is-hidden');
  }
  lastY = y;
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('[data-page]', nav).forEach(a => { if (a.dataset.page === PAGE) { a.classList.add('on'); a.setAttribute('aria-current', 'page'); } });
if (PAGE === 'home' && 'IntersectionObserver' in window) {
  const links = $$('.links a[data-sec]');
  const io = new IntersectionObserver(es => es.forEach(en => {
    const l = links.find(x => x.dataset.sec === en.target.id); if (l) l.classList.toggle('on', en.isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const s = document.getElementById(l.dataset.sec); if (s) io.observe(s); });
}

/* ═════════ scroll progress: a crimson hairline under the bar ═════════ */
const prog = $('#nav-prog');
let progQ = false;
function progress() {
  progQ = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
}
addEventListener('scroll', () => { if (!progQ) { progQ = true; requestAnimationFrame(progress); } }, { passive: true }); progress();

/* ═════════ page transitions: a paper curtain between the main page and Clarus Junior ═════════ */
const otherPage = a => {
  if (a.target === '_blank' || a.hasAttribute('download')) return false;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin) return false;
  const p = u.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  const to = (p === '' || p === '/index') ? 'home' : p.slice(1);
  if (!/^[a-z]+$/.test(to) || /\.(pdf|jpg|png|webp|svg|zip)$/i.test(u.pathname)) return false;
  return to !== PAGE;
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !otherPage(a)) return;
  e.preventDefault(); closeMenu();
  try { sessionStorage.setItem('clarus-curtain', '1'); } catch (_) {}
  root.classList.add('leaving');
  setTimeout(() => { location.href = a.href; }, REDUCE ? 0 : 620);
}, true);
addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leaving'); });
if (root.classList.contains('arrive')) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('arrived')));

/* ═════════ desktop dropdowns: hover or focus opens; a tap or click toggles; Escape closes ═════════ */
const dds = $$('.dd');
const shut = (except) => dds.forEach(d => { if (d !== except) { d.classList.remove('open'); $('.dd-btn', d).setAttribute('aria-expanded', 'false'); } });
dds.forEach(d => {
  const b = $('.dd-btn', d);
  b.addEventListener('click', e => { e.stopPropagation(); const on = !d.classList.contains('open'); shut(d); d.classList.toggle('open', on); b.setAttribute('aria-expanded', String(on)); });
  d.addEventListener('mouseenter', () => b.setAttribute('aria-expanded', 'true'));
  d.addEventListener('mouseleave', () => { if (!d.classList.contains('open')) b.setAttribute('aria-expanded', 'false'); });
  d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) { d.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } });
  $$('a', d).forEach(a => a.addEventListener('click', () => { shut(); d.blur && document.activeElement && document.activeElement.blur(); }));
});
document.addEventListener('click', e => { if (!e.target.closest('.dd')) shut(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && dds.some(d => d.classList.contains('open'))) { const o = dds.find(d => d.classList.contains('open')); shut(); $('.dd-btn', o).focus(); } });

/* ═════════ school details from js/school.js (address in the footer, etc.) ═════════ */
const S = window.CLARUS || {};
$$('[data-school]').forEach(el => { const v = S[el.dataset.school]; if (v) el.textContent = v; });

/* ═════════ dropdown menu (a small panel, never full screen) ═════════ */
const menuBtn = $('#menu-btn'), pop = $('#menu-pop');
function openMenu() {
  pop.hidden = false; requestAnimationFrame(() => pop.classList.add('open'));
  menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Close menu');
  root.classList.add('menu-open'); nav.classList.remove('is-hidden');
}
function closeMenu() {
  if (!pop || pop.hidden) return;
  pop.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu');
  root.classList.remove('menu-open');
  setTimeout(() => { if (!pop.classList.contains('open')) pop.hidden = true; }, 320);
}
window.closeMenu = closeMenu;
menuBtn && menuBtn.addEventListener('click', e => { e.stopPropagation(); pop.hidden ? openMenu() : closeMenu(); });
document.addEventListener('click', e => { if (pop && !pop.hidden && !pop.contains(e.target) && e.target !== menuBtn) closeMenu(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); closeChat(); } });
addEventListener('resize', () => { if (innerWidth > 1080) closeMenu(); });

/* ═════════ chat assistant ═════════ */
const BOOK = { label: 'Book a visit', href: '/admissions#visit' };
const KB = [
  { k: ['salam', 'assalam', 'aoa', 'hello', 'hi', 'hey', 'salaam', 'good morning', 'good evening'],
    a: 'Wa Alaikum Assalam! I can help with admissions, classes, campuses, programs, the uniform and school life. What would you like to know?' },
  { k: ['admission', 'admissions', 'enrol', 'enroll', 'register', 'registration', 'apply', 'seat', 'join'],
    a: 'Admissions for 2026 are open for Nursery, KG, Class 1 and Class 2. Book a visit with the short form and the school will call you back to arrange it.', l: { label: 'How to join', href: '/admissions#process' } },
  { k: ['fee', 'fees', 'cost', 'charges', 'price', 'monthly', 'tuition', 'kitni', 'paisay'],
    a: 'Fee details are shared directly with each family. Book a visit and the school will go through everything with you.', l: BOOK },
  { k: ['class', 'classes', 'grade', 'nursery', 'kg', 'matric', 'prep', 'level'],
    a: 'Clarus grows in three steps: Clarus EYES (Montessori to KG), Clarus Rise (Class I to V) and Clarus Peak (Class VI to O Levels). This year Nursery, KG, Class 1 and Class 2 open, and a new class opens every year after.', l: { label: 'See the steps', href: '/academics' } },
  { k: ['age', 'old', 'years old', 'eligib'],
    a: 'The school will talk you through the right class for your child on your visit. Leave your details and they will call you back.', l: BOOK },
  { k: ['campus', 'campuses', 'location', 'address', 'where', 'branch', 'located'],
    a: 'Clarus has a Junior Campus (Nursery and KG) and a Senior Campus (Class 1 onwards). The addresses will be announced soon.', l: { label: 'See the campuses', href: '/#campuses' } },
  { k: ['time', 'timing', 'timings', 'hours', 'schedule', 'start', 'off', 'chutti'],
    a: 'School hours will be announced soon. You can ask the school directly when they call you back about your visit.' },
  { k: ['uniform', 'dress', 'shirt', 'polo', 'jeans', 'denim', 'shoes', 'trainers'],
    a: 'The Clarus uniform is a polo with a striped collar and cuffs and the Clarus mark on the chest, in navy, sky blue, red or yellow, worn with blue drawstring denim and white trainers.', l: { label: 'See the uniform', href: '/#uniform' } },
  { k: ['event', 'events', 'sports', 'science', 'show', 'colour', 'color', 'function', 'activities'],
    a: 'Events planned for the first year: Science Week, Sports Day, the Annual Show and Colour Day. Dates will be shared with families.', l: { label: 'See school life', href: '/life#events' } },
  { k: ['contact', 'phone', 'number', 'whatsapp', 'call', 'email', 'reach'],
    a: 'The school\'s contact details will be added here soon. Until then, leave your number in the visit form and the school will call you.', l: { label: 'Contact page', href: '/contact' } },
  { k: ['teacher', 'teachers', 'staff', 'principal', 'faculty'],
    a: 'The leadership team and class teachers will be introduced on the website soon.', l: { label: 'Leadership', href: '/about#leadership' } },
  { k: ['junior', '3d', 'walk', 'tour', 'virtual'],
    a: 'You can walk through the early-years classrooms in 3D on the Clarus Junior page.', l: { label: 'Open the walk', href: '/junior' } },
  { k: ['transport', 'van', 'bus', 'pick', 'drop'],
    a: 'Transport has not been announced yet. Ask the school about it when they call you back.' },
  { k: ['robotics', 'robot', 'lego', 'vex', 'music', 'life skills', 'dear', 'reading', 'art', 'program', 'programs', 'clubs'],
    a: 'Beyond the classroom, Clarus offers Robotics (with LEGO and VEX kits), Life Skills, Music, DEAR Time (drop everything and read), Sports and Art.', l: { label: 'See the programs', href: '/life#programs' } },
  { k: ['cambridge', 'aga khan', 'aku', 'board', 'curriculum', 'syllabus', 'jolly', 'phonics', 'montessori', 'o level', 'olevel'],
    a: 'Clarus is associated with Cambridge, the Aga Khan University Examination Board and Jolly Phonics. The early years follow a Montessori approach.', l: { label: 'Academics', href: '/academics#associations' } },
  { k: ['house', 'houses', 'luma', 'nova', 'sophia', 'solar', 'firefly', 'mascot', 'jugnu'],
    a: 'Every child joins one of four houses: Luma, Nova, Sophia or Solar. The school mascot is the firefly, the spark of curiosity.', l: { label: 'The houses', href: '/life#houses' } },
  { k: ['job', 'jobs', 'career', 'careers', 'vacancy', 'hiring', 'teach here', 'cv'],
    a: 'Clarus is building its founding team of teachers and staff. See the open roles on the careers section.', l: { label: 'Careers', href: '/contact#careers' } },
  { k: ['thank', 'thanks', 'shukriya', 'jazak'],
    a: 'You\'re welcome! Anything else about Clarus?' },
];
const QUICK = ['Admissions', 'Classes', 'Programs', 'Houses', 'Campuses', 'Uniform'];
const chatBtn = $('#chat-btn'), chatPop = $('#chat-pop'), log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-in'), quick = $('#chat-quick');

function answer(q) {
  const t = ' ' + q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ') + ' ';
  let best = null, score = 0;
  KB.forEach(item => {
    const s = item.k.reduce((n, k) => n + (t.includes(' ' + k) ? (k.length > 3 ? 2 : 1) : 0), 0);
    if (s > score) { score = s; best = item; }
  });
  return best || { a: 'I don\'t have that answer yet. The quickest way is to book a visit, and the school will answer it directly.', l: BOOK };
}
function bubble(text, who, link) {
  const d = document.createElement('div');
  d.className = 'msg-b ' + who;
  d.innerHTML = `<p>${esc(text)}</p>${link ? `<a class="msg-l" href="${esc(link.href)}">${esc(link.label)} <span aria-hidden="true">→</span></a>` : ''}`;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
  return d;
}
function reply(q) {
  bubble(q, 'me');
  const typing = document.createElement('div'); typing.className = 'msg-b bot typing'; typing.innerHTML = '<i></i><i></i><i></i>';
  log.appendChild(typing); log.scrollTop = log.scrollHeight;
  const r = answer(q);
  setTimeout(() => { typing.remove(); bubble(r.a, 'bot', r.l); }, REDUCE ? 50 : 520 + Math.min(r.a.length * 6, 700));
}
let greeted = false;
function openChat() {
  chatPop.hidden = false; requestAnimationFrame(() => chatPop.classList.add('open'));
  chatBtn.setAttribute('aria-expanded', 'true'); root.classList.add('chat-open');
  if (!greeted) {
    greeted = true;
    bubble('Assalam o Alaikum! I\'m the Clarus help desk. Ask me anything about admissions, classes, programs, campuses or the uniform.', 'bot');
    quick.innerHTML = QUICK.map(x => `<button type="button">${x}</button>`).join('');
  }
  setTimeout(() => input.focus({ preventScroll: true }), 250);
}
function closeChat() {
  if (!chatPop || chatPop.hidden) return;
  chatPop.classList.remove('open'); chatBtn.setAttribute('aria-expanded', 'false'); root.classList.remove('chat-open');
  setTimeout(() => { if (!chatPop.classList.contains('open')) chatPop.hidden = true; }, 320);
}
if (chatBtn) {
  chatBtn.addEventListener('click', () => chatPop.hidden ? openChat() : closeChat());
  $('#chat-x').addEventListener('click', closeChat);
  quick.addEventListener('click', e => { const b = e.target.closest('button'); if (b) reply(b.textContent); });
  form.addEventListener('submit', e => { e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ''; reply(q); });
  log.addEventListener('click', e => { if (e.target.closest('.msg-l')) closeChat(); });
}
})();
