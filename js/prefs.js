/* prefs.js — shared by every page: the Light / Dark theme switch and cookie consent.
 * Theme: light by default; dark is the second theme, remembered in localStorage ('clarus-theme').
 *        The theme is applied before paint by the inline script in the page head, so there is no flash.
 * Consent: remembered in localStorage ('clarus-consent') as {v, necessary, analytics, preferences, at}.
 *        Analytics or pixels go in loadAnalytics() and run only after consent. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};

/* ═════════ theme ═════════ */
const META = $('meta[name="theme-color"]');
const current = () => (root.dataset.theme === 'dark' ? 'dark' : 'light');
function paint(t) {
  root.dataset.theme = t;
  if (META) META.setAttribute('content', t === 'dark' ? '#121A2C' : '#F4F1EA');
  $$('.tgl').forEach(b => { b.setAttribute('aria-pressed', String(t === 'dark')); b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); });
  dispatchEvent(new CustomEvent('clarus:theme', { detail: t }));
}
function setTheme(t, from) {
  if (t === current()) return;
  store.set('clarus-theme', t);
  if (REDUCE || !document.startViewTransition) {
    root.classList.add('theme-anim'); paint(t);
    setTimeout(() => root.classList.remove('theme-anim'), 500);
    return;
  }
  const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: 0, width: 0, height: 0 };
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(() => paint(t));
  vt.ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' });
  }).catch(() => {});
}
function makeSwitch() {
  // the same control as on Cambridge Online: a pill whose round knob travels, with the label following it
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'tgl'; b.setAttribute('data-theme-btn', '');
  b.innerHTML = '<span class="tgl__t"><span class="t-l">Light<br>Mode</span><span class="t-d">Dark<br>Mode</span></span>'
    + '<span class="tgl__k"><svg class="ic-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>'
    + '<svg class="ic-moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z"/></svg></span>';
  b.addEventListener('click', () => setTheme(current() === 'dark' ? 'light' : 'dark', b));
  return b;
}
// the floating dock, bottom-left of every screen: theme switch first, sound beside it (js/sfx.js)
function dock() { let d = document.querySelector('.dock'); if (!d) { d = document.createElement('div'); d.className = 'dock'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Display and sound controls'); document.body.appendChild(d); } return d; }
const DOCK = dock();
DOCK.insertBefore(makeSwitch(), DOCK.firstChild);
paint(current());
requestAnimationFrame(() => setTimeout(() => DOCK.classList.add('in'), 400));

/* the dock steps aside on phones while a button or form field passes underneath it */
const TAPPABLE = '.btn, .link, .field, .csel, .lg-cell, .pw, .reach-btn, .foot-links a, .cl, summary, .dl-list li, .mp-foot';
let yq = 0;
function checkYield() {
  yq = 0;
  const d = DOCK.getBoundingClientRect(); if (!d.width) return;
  const pad = 6, hit = $$(TAPPABLE).some(el => {
    if (DOCK.contains(el)) return false;
    const r = el.getBoundingClientRect();
    return r.width && r.bottom > d.top - pad && r.top < d.bottom + pad && r.left < d.right + pad && r.right > d.left - pad;
  });
  DOCK.classList.toggle('is-yield', hit);
}
const queueYield = () => { if (!yq) yq = requestAnimationFrame(checkYield); };
addEventListener('scroll', queueYield, { passive: true }); addEventListener('resize', queueYield);
setTimeout(checkYield, 1200);

/* ═════════ cookie consent ═════════ */
const KEY = 'clarus-consent', VERSION = 1;
let consent = null;
try { consent = JSON.parse(store.get(KEY) || 'null'); } catch (e) { consent = null; }
if (consent && consent.v !== VERSION) consent = null;

function loadAnalytics() {
  if (window.__clarusAnalytics) return; window.__clarusAnalytics = true;
  // Add analytics or advertising pixels here. They only ever load after the visitor accepts.
}
function applyConsent(c) {
  window.CLARUS_CONSENT = c;
  if (c && c.analytics) loadAnalytics();
  dispatchEvent(new CustomEvent('clarus:consent', { detail: c }));
}
function save(c) {
  consent = Object.assign({ v: VERSION, necessary: true, at: new Date().toISOString() }, c);
  store.set(KEY, JSON.stringify(consent));
  applyConsent(consent);
  hide();
}

let bar = null;
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4.5-4A4 4 0 0 1 12 3z"/><circle cx="8.5" cy="10" r="1"/><circle cx="10" cy="15.5" r="1"/><circle cx="15" cy="15" r="1"/></svg>';
function build() {
  bar = document.createElement('section');
  bar.className = 'ck'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-modal', 'false');
  bar.setAttribute('aria-labelledby', 'ck-h'); bar.setAttribute('aria-describedby', 'ck-t');
  const a = (consent && consent.analytics) ? 'true' : 'false', p = (consent && consent.preferences) ? 'true' : 'false';
  bar.innerHTML = `
    <p class="lbl ck-k">${ICON}Your privacy</p>
    <h2 id="ck-h">We value your privacy</h2>
    <p class="ck-t" id="ck-t">This website uses essential cookies to function. With your permission, we would also use optional cookies to remember your preferences and to understand how families use the site, so that we can improve it. <a href="/privacy">Privacy &amp; cookies</a></p>
    <div class="ck-opts" id="ck-opts">
      <div class="ck-opt"><b>Essential</b><small>Required for the website to work, including remembering this choice.</small><button class="ck-tg" type="button" role="switch" aria-checked="true" aria-label="Essential cookies, always on" disabled></button></div>
      <div class="ck-opt"><b>Preferences</b><small>Remember settings such as sound and theme between visits.</small><button class="ck-tg" type="button" role="switch" aria-checked="${p}" data-k="preferences" aria-label="Preference cookies"></button></div>
      <div class="ck-opt"><b>Analytics</b><small>Anonymous statistics that help us improve the website.</small><button class="ck-tg" type="button" role="switch" aria-checked="${a}" data-k="analytics" aria-label="Analytics cookies"></button></div>
      <button class="btn ck-save" type="button" data-ck="save">Save my choices</button>
    </div>
    <div class="ck-row">
      <button class="btn btn-line" type="button" data-ck="reject">Reject optional</button>
      <button class="btn" type="button" data-ck="accept">Accept all</button>
      <button class="ck-set" type="button" data-ck="settings" aria-expanded="false" aria-controls="ck-opts">Cookie settings</button>
    </div>`;
  document.body.appendChild(bar);
  bar.addEventListener('click', e => {
    const tg = e.target.closest('.ck-tg:not(:disabled)');
    if (tg) { tg.setAttribute('aria-checked', String(tg.getAttribute('aria-checked') !== 'true')); return; }
    const b = e.target.closest('[data-ck]'); if (!b) return;
    const act = b.dataset.ck;
    if (act === 'accept') save({ analytics: true, preferences: true });
    else if (act === 'reject') save({ analytics: false, preferences: false });
    else if (act === 'save') {
      const val = k => $(`.ck-tg[data-k="${k}"]`, bar).getAttribute('aria-checked') === 'true';
      save({ analytics: val('analytics'), preferences: val('preferences') });
    } else if (act === 'settings') {
      const open = !bar.classList.contains('open');
      bar.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? 'Hide settings' : 'Cookie settings';
      measure();
    }
  });
  bar.addEventListener('keydown', e => { if (e.key === 'Escape' && consent) hide(); });
}
function measure() { if (bar) root.style.setProperty('--ck-h', bar.offsetHeight + 'px'); }
function show(withSettings) {
  if (!bar) build();
  if (withSettings) { bar.classList.add('open'); const s = $('[data-ck="settings"]', bar); s.setAttribute('aria-expanded', 'true'); s.textContent = 'Hide settings'; }
  root.classList.add('ck-showing');
  requestAnimationFrame(() => { measure(); bar.classList.add('in'); });
}
function hide() {
  if (!bar) return;
  bar.classList.remove('in'); root.classList.remove('ck-showing');
  const b = bar; bar = null;
  setTimeout(() => b.remove(), 700);
}
addEventListener('resize', measure);
document.addEventListener('click', e => { if (e.target.closest('[data-cookie-open]')) { e.preventDefault(); if (bar) hide(); setTimeout(() => show(true), bar ? 720 : 0); } });

if (consent) applyConsent(consent);
else {
  // wait for the opening on the home page to finish before asking
  let asked = false;
  const ask = () => { if (asked) return; asked = true; setTimeout(() => { if (!consent) show(false); }, 900); };
  if (root.classList.contains('opening')) {
    const mo = new MutationObserver(() => { if (!root.classList.contains('opening')) { mo.disconnect(); ask(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    setTimeout(() => { mo.disconnect(); ask(); }, 9000);
  } else if (document.readyState === 'complete') ask();
  else addEventListener('load', ask, { once: true });
}
})();
