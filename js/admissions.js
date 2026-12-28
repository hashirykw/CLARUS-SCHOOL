/* Admissions registration form.
 * WHERE REGISTRATIONS GO, first match wins:
 *   1. SAVE.url + SAVE.key  -> saved in the school's own Supabase project (table in supabase/admissions.sql)
 *   2. whatsapp in js/school.js -> opens WhatsApp with the completed form, parent presses send
 *   3. neither              -> the parent is told plainly that nothing was sent, and can keep a copy */
const SAVE = { url: '', key: '' };

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('#form'), steps = $$('[data-step]'), dots = $$('.path li'), next = $('#nextb'), back = $('#back');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur = 0, far = 0, busy = false;
const NAMES = steps.map(s => $('h2', s).textContent);
const val = n => (form.elements[n]?.value || '').trim();
const E = n => form.elements[n];

/* ---- checks ---- */
const digits = v => v.replace(/[^\d+]/g, '');
const phoneOk = v => { const d = digits(v); return /^(\+92|0092|92|0)3\d{9}$/.test(d) || /^0[2-9]\d{8,9}$/.test(d) || (/^\+(?!92)\d{8,15}$/.test(d)); };
const phoneKey = v => digits(v).replace(/^(\+92|0092|92|0)/, '');
const nameOk = v => /\p{L}{2}/u.test(v);
const dob = () => { const [d, m, y] = ['dd', 'mm', 'yy'].map(n => +val(n)); if (!d || !m || !y) return null; const t = new Date(y, m - 1, d); return t.getMonth() === m - 1 && t < new Date() ? t : false; };
const checks = {
  child: () => nameOk(val('child')) ? '' : 'Enter your child’s full name.',
  dob: () => { const t = dob(); return t ? '' : t === null ? 'Choose the day, month and year.' : 'That date doesn’t exist or is in the future. Please check it.'; },
  gender: () => val('gender') ? '' : 'Choose one.',
  class: () => val('class') ? '' : 'Choose a class to continue.',
  father: () => val('father') || val('mother') || val('guardian') ? (val('father') && !nameOk(val('father')) ? 'Enter the full name.' : '') : 'Enter at least one parent’s or guardian’s name.',
  mother: () => val('mother') && !nameOk(val('mother')) ? 'Enter the full name.' : '',
  guardian: () => val('guardian') && !nameOk(val('guardian')) ? 'Enter the full name.' : '',
  contact: () => { const c = val('contact'); return !c ? 'Choose who we should contact.' : val(c.toLowerCase()) ? '' : `Add the ${c.toLowerCase()}’s name above, or choose someone else.`; },
  phone: () => phoneOk(val('phone')) ? '' : 'Enter a full number, for example 0300 1234567.',
  phone2: () => !val('phone2') ? '' : !phoneOk(val('phone2')) ? 'Enter a full number, for example 0300 1234567.' : phoneKey(val('phone')) === phoneKey(val('phone2')) ? 'This is the same as the first number.' : '',
  email: () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email')) ? '' : 'Enter an email address, for example name@email.com.',
  agree: () => $('#agree').checked ? '' : 'Please tick the box so we can contact you.',
};
const PER = [['child', 'dob', 'gender'], ['class'], ['father', 'mother', 'guardian', 'contact'], ['phone', 'phone2', 'email'], ['agree']];
const touched = new Set();
function show(k) {
  const msg = checks[k](), box = $('#' + k), out = $(`#${k}-e`);
  out.textContent = msg;
  const els = box.matches('fieldset') ? $$('select,input', box) : [box];
  els.forEach(e => msg ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid'));
  $$('.dd-btn', box).forEach((b, i) => { b.toggleAttribute('data-bad', !!msg); });
  return msg ? ($('.dd-btn', box) || els[0]) : null;
}
const keyOf = t => ['dd', 'mm', 'yy'].includes(t.name) ? 'dob' : t.id === 'agree' ? 'agree' : t.name;
form.addEventListener('focusout', e => { const k = keyOf(e.target); if (!checks[k] || e.target.type === 'radio' || e.target.type === 'checkbox') return; if (k === 'dob' && !(val('dd') && val('mm') && val('yy'))) return; if (!e.target.value && !touched.has(k)) return; touched.add(k); show(k); });
form.addEventListener('input', e => { const k = keyOf(e.target); if (touched.has(k)) show(k); if (touched.has('contact') && ['father', 'mother', 'guardian'].includes(k)) show('contact'); save(); });

/* ---- keep answers if the page reloads (this tab only) ---- */
const KEY = 'clarus-admission';
const FIELDS = ['child', 'dd', 'mm', 'yy', 'gender', 'school', 'class', 'father', 'mother', 'guardian', 'contact', 'phone', 'phone2', 'email', 'area', 'note'];
function save() { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(FIELDS.map(f => [f, E(f).value])))); } catch {} }
try { const d = JSON.parse(sessionStorage.getItem(KEY) || '{}'); for (const f in d) if (FIELDS.includes(f) && d[f]) E(f).value = d[f]; } catch {}

/* ---- moving between steps ---- */
function paint() {
  dots.forEach((l, i) => { l.className = i < cur ? 'done' : i === cur ? 'now' : ''; const b = $('button', l); b.disabled = i > far; i === cur ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  back.hidden = cur === 0;
  $('span', next).textContent = cur === steps.length - 1 ? 'Send registration' : 'Continue';
  const want = ['class', 'family', 'phone', 'send', 'send'][cur]; $('.b-ic', next).innerHTML = $('#icons').content.querySelector(`[data-n=${want}]`).innerHTML;
  const pics = $$('.rg-bg img'), on = pics.find(p => p.dataset.s.split(',').includes(String(cur)));
  if (on) pics.forEach(p => p.classList.toggle('on', p === on));
}
async function swap(from, to, dir) {
  if (!calm) await from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-28 * dir}px)` }], { duration: 190, easing: 'cubic-bezier(.55,0,1,.45)' }).finished.catch(() => {});
  from.classList.remove('on'); to.classList.add('on');
  if (!calm) [...to.children].flatMap(c => c.matches('.rg-f,.sum') ? [...c.children] : [c]).forEach((c, i) => c.animate([{ opacity: 0, transform: `translateX(${32 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  const top = form.getBoundingClientRect().top;
  if (top < 0 || top > innerHeight * .5) window.__lenis ? window.__lenis.scrollTo(form, { offset: -20, duration: .9 }) : scrollTo({ top: scrollY + top - 20, behavior: calm ? 'auto' : 'smooth' });
  $('h2', to).focus({ preventScroll: true });
}
async function go(n) {
  if (busy || n === cur || n < 0 || n >= steps.length) return;
  busy = true; const from = steps[cur], dir = n > cur ? 1 : -1; cur = n; far = Math.max(far, n);
  if (n === steps.length - 1) summary($('#sum'), true);
  $('#send-e').textContent = ''; paint();
  await swap(from, steps[n], dir); busy = false;
}
function valid(i) { let first = null; PER[i].forEach(k => { touched.add(k); const bad = show(k); first ??= bad; }); if (first) { first.focus(); $('#live').textContent = 'Please check the highlighted answers.'; } return !first; }
function forward() { if (busy || !valid(cur)) return; cur === steps.length - 1 ? send() : go(cur + 1); }
next.addEventListener('click', forward);
back.addEventListener('click', () => go(cur - 1));
form.addEventListener('submit', e => { e.preventDefault(); forward(); });
form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input:not([type=checkbox])')) { e.preventDefault(); forward(); } });
dots.forEach((l, i) => $('button', l).addEventListener('click', () => { if (i < cur) return go(i); for (let s = cur; s < i; s++) if (!valid(s)) { if (s !== cur) go(s); return; } go(i); }));

/* ---- review ---- */
const dobText = () => dob() ? dob().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const people = () => [['father', 'father'], ['mother', 'mother'], ['guardian', 'guardian']].filter(([k]) => val(k)).map(([k, l]) => `${val(k)} (${l})`).join(', ');
const rows = () => [
  ['Child', [val('child'), dobText(), val('gender'), val('school') && 'at ' + val('school')].filter(Boolean).join(', '), 0],
  ['Class', `${val('class')}, academic year 2027–28`, 1],
  ['Parents or guardian', `${people()}. Contact the ${val('contact').toLowerCase()}.`, 2],
  ['Contact details', [val('phone'), val('phone2'), val('email'), val('area')].filter(Boolean).join(', '), 3],
  ...(val('note') ? [['Your question', val('note'), 3]] : []),
];
function summary(dl, edit) {
  dl.replaceChildren(...rows().map(([t, d, s]) => {
    const r = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = t; dd.textContent = d; r.append(dt, dd);
    if (edit) { const b = document.createElement('button'); b.type = 'button'; b.className = 'rg-link'; b.textContent = 'Edit'; b.setAttribute('aria-label', 'Edit ' + t.toLowerCase()); b.onclick = () => go(s); r.append(b); }
    return r;
  }));
}

/* ---- send ---- */
const wa = () => (window.CLARUS?.whatsapp || '').replace(/\D/g, '');
async function send() {
  const err = $('#send-e'); err.textContent = '';
  if (SAVE.url && SAVE.key) {
    const ref = 'TCS-' + [...crypto.getRandomValues(new Uint8Array(6))].map(b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
    const label = $('span', next).textContent, icon = $('.b-ar svg', next), sp = document.createElement('i'); sp.className = 'spin'; icon.replaceWith(sp); next.disabled = back.disabled = busy = true; $('span', next).textContent = 'Sending';
    const pad = v => String(v).padStart(2, '0');
    try {
      const r = await fetch(SAVE.url + '/rest/v1/admissions', { method: 'POST', signal: AbortSignal.timeout(20000), headers: { apikey: SAVE.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ reference: ref, academic_year: '2027-28', class_applied: val('class'), child_name: val('child'), date_of_birth: `${val('yy')}-${pad(val('mm'))}-${pad(val('dd'))}`, gender: val('gender'), current_school: val('school') || null, father_name: val('father') || null, mother_name: val('mother') || null, guardian_name: val('guardian') || null, contact_person: val('contact'), phone: val('phone'), phone_second: val('phone2') || null, email: val('email'), area: val('area') || null, message: val('note') || null }) });
      if (!r.ok) throw r.status;
      finish('Thank you. We have your registration.', `Our admissions team will contact you about ${val('child')}’s place in ${val('class')}, the fees and the next steps. Please keep this reference.`, ref);
    } catch { err.textContent = 'Your registration did not go through. Check your internet connection and press Send registration again. Your answers are still here.'; }
    finally { sp.replaceWith(icon); next.disabled = back.disabled = busy = false; $('span', next).textContent = label; }
  } else if (wa()) {
    const text = 'Admission registration 2027–28\n' + rows().map(([t, d]) => `${t}: ${d}`).join('\n');
    window.open(`https://wa.me/${wa()}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    finish('One last tap in WhatsApp', 'Your completed form is ready in WhatsApp. Press send there and our admissions team will reply to you.');
  } else {
    finish('Your form is complete, but not sent yet', 'Online registration is not receiving forms yet, so nothing has been sent to the school. Please keep a copy of your answers and try again soon.');
  }
}
function finish(title, text, ref) {
  $('#h5').textContent = title; $('#end-p').textContent = text;
  const r = $('#end-ref'); r.hidden = !ref; r.textContent = ref || '';
  summary($('#sum2'), false);
  const mk = (t, c, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.innerHTML = c.startsWith('btn') ? `<i class="b-ic">${$('#icons').content.querySelector('[data-n=print]').innerHTML}</i><span></span><i class="b-ar"><svg><use href="#i-arrow"/></svg></i>` : '<span></span>'; b.firstChild.textContent = t; b.onclick = f; return b; };
  $('#end-go').replaceChildren(mk('Print or save a copy', 'btn btn-key btn-key-light btn-lg', () => print()), mk(ref ? 'Register another child' : 'Go back to the form', 'rg-link', ref ? again : () => { $('#nav').hidden = false; $('#nav').style.display = ''; $('.path').style.display = ''; swap($('#end'), steps[cur], -1); }));
  $('#nav').style.display = $('.path').style.display = 'none';
  if (ref) try { sessionStorage.removeItem(KEY); } catch {}
  swap(steps[cur], $('#end'), 1);
}
function again() { ['child', 'dd', 'mm', 'yy', 'gender', 'school', 'class', 'note'].forEach(f => { const el = E(f); el instanceof RadioNodeList ? $$(`[name=${f}]`).forEach(x => x.checked = false) : el.value = ''; }); $('#agree').checked = false; $$('.dob select').forEach(x => x.redraw?.()); touched.clear(); far = cur = 0; $('#nav').style.display = $('.path').style.display = ''; paint(); swap($('#end'), steps[0], -1); }
/* ---- themed date lists on computers (phones keep their own picker) ---- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.dob select').forEach(sel => {
  const wrap = document.createElement('div'), btn = document.createElement('button'), list = document.createElement('ul'); wrap.className = 'dd'; btn.type = 'button'; btn.className = 'dd-btn'; list.className = 'dd-list'; list.setAttribute('role', 'listbox'); list.id = 'l-' + sel.name;
  btn.setAttribute('role', 'combobox'); btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-controls', list.id); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-describedby', 'dob-e');
  const opts = [...sel.options].slice(1); list.innerHTML = opts.map((o, i) => `<li role="option" id="${sel.name}${i}">${o.text}</li>`).join('');
  sel.after(wrap); wrap.append(sel, btn, list); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true'); let at = 0, buf = '', tm;
  const li = [...list.children], open = () => wrap.classList.contains('open');
  const draw = () => { btn.innerHTML = `<span>${sel.value ? sel.selectedOptions[0].text : sel.options[0].text}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; btn.setAttribute('aria-label', sel.getAttribute('aria-label') + (sel.value ? ', ' + sel.selectedOptions[0].text : '')); btn.classList.toggle('ph', !sel.value); li.forEach((l, i) => l.setAttribute('aria-selected', i === sel.selectedIndex - 1)); };
  const mark = i => { at = Math.max(0, Math.min(li.length - 1, i)); li.forEach((l, k) => l.classList.toggle('act', k === at)); btn.setAttribute('aria-activedescendant', li[at].id); const l = li[at]; if (l.offsetTop < list.scrollTop || l.offsetTop + l.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = l.offsetTop - 90; };
  const set = o => { wrap.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); if (o) mark(Math.max(0, sel.selectedIndex - 1)); };
  const pick = i => { sel.selectedIndex = i + 1; draw(); set(false); sel.dispatchEvent(new Event('input', { bubbles: true })); };
  btn.onclick = () => set(!open()); list.onmousedown = e => { e.preventDefault(); const k = li.indexOf(e.target.closest('li')); if (k > -1) pick(k); };
  btn.onblur = () => set(false); sel.addEventListener('change', draw); sel.redraw = draw;
  btn.onkeydown = e => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); open() ? mark(at + (e.key === 'ArrowDown' ? 1 : -1)) : set(true); } else if (['Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); open() ? pick(at) : set(true); } else if (e.key === 'Escape') set(false); else if (e.key.length === 1) { buf += e.key.toLowerCase(); clearTimeout(tm); tm = setTimeout(() => buf = '', 700); const k = li.findIndex(l => l.textContent.toLowerCase().startsWith(buf)); if (k > -1) { if (!open()) set(true); mark(k); } } };
  draw();
});
/* ---- icons draw themselves once as they come into view, and again at each step ---- */
const inkable = '.in,.pick label,.cls label,.btn,.fact,.fee,.path button'; const ink = el => { el.classList.remove('draw'); void el.offsetWidth; el.classList.add('draw'); setTimeout(() => el.classList.remove('draw'), 1700); };
const inkIO = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { inkIO.unobserve(e.target); setTimeout(() => ink(e.target), i * 90); }), { threshold: .6 }); $$(inkable).forEach(e => inkIO.observe(e));
/* ---- gallery: a fanned deck that deals itself, opens in a viewer, swipes on phones ---- */
const fan = $('.fan'), fc = $$('.fcard'), lbx = $('.lbx'); let gi = 0, last;
new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); if (calm) return; const w = fan.clientWidth, deck = getComputedStyle(fan).display !== 'flex'; if (deck) fc.forEach((c, i) => c.firstElementChild.animate([{ opacity: 0, transform: `translate(${(50 - parseFloat(c.style.getPropertyValue('--x'))) / 100 * w}px,150px) rotate(${-2 * parseFloat(c.style.getPropertyValue('--r'))}deg)` }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: i * 65, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); }, { threshold: .2 }).observe(fan);
const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.intersectionRatio > .65)), { root: fan, threshold: [.65] }); fc.forEach(c => live.observe(c));
const look = i => { gi = (i + fc.length) % fc.length; const im = $('img', lbx); im.src = fc[gi].dataset.full; im.alt = $('img', fc[gi]).alt; $('b', lbx).textContent = im.alt; $('figcaption span', lbx).textContent = `${gi + 1} of ${fc.length}`; };
const shut = () => { lbx.classList.remove('open'); document.documentElement.style.overflow = ''; setTimeout(() => lbx.hidden = true, calm ? 0 : 280); last?.focus({ preventScroll: true }); };
fc.forEach((c, i) => c.onclick = () => { last = c; look(i); lbx.hidden = false; document.documentElement.style.overflow = 'hidden'; requestAnimationFrame(() => lbx.classList.add('open')); $('.lb-x').focus(); });
$('.lb-p').onclick = () => look(gi - 1); $('.lb-n').onclick = () => look(gi + 1); $('.lb-x').onclick = shut; lbx.onclick = e => { if (e.target === lbx) shut(); };
addEventListener('keydown', e => { if (lbx.hidden) return; if (e.key === 'Escape') shut(); if (e.key === 'ArrowRight') look(gi + 1); if (e.key === 'ArrowLeft') look(gi - 1); if (e.key === 'Tab') { const b = $$('button', lbx), k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
let tx; lbx.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true }); lbx.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) look(gi + (d < 0 ? 1 : -1)); });
paint();

/* Clarus scroll bar (mouse devices): wheel, keys and touch still use the browser's own scrolling */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) (() => {
  const H = document.documentElement, bar = document.createElement('div'), t = document.createElement('div');
  bar.className = 'cbar'; t.className = 'cbar-t'; bar.setAttribute('aria-hidden', 'true');
  t.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><circle cx="20" cy="20" r="17.500" fill="url(#k-amb)"/><circle cx="20" cy="20" r="14.800" fill="url(#k-navy)"/><path class="st" d="M20 9.500c.9 6.200 4.300 9.600 10.500 10.500-6.200.9-9.600 4.300-10.500 10.500-.9-6.200-4.300-9.600-10.500-10.500 6.200-.9 9.600-4.300 10.500-10.500Z" fill="url(#k-amb)"/><path d="M8.800 15.500c1.300-3.400 3.700-5.700 7-6.800" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.700" stroke-linecap="round"/></svg>';
  bar.append(t); document.body.append(bar); H.classList.add('own-bar');
  const h = 30; let room = 1, max = 1, from = null;
  const put = () => { const p = Math.min(1, Math.max(0, scrollY / max)); t.style.transform = `translateY(${p * room}px)`; bar.style.setProperty('--p', p); };
  const size = () => { max = Math.max(1, H.scrollHeight - innerHeight); bar.hidden = max < 4; room = innerHeight - 24 - h; put(); };
  const go = y => scrollTo({ top: y / room * max, behavior: 'instant' });
  bar.addEventListener('pointerdown', e => {
    if (e.button) return; e.preventDefault();
    if (!t.contains(e.target)) go(e.clientY - 12 - h / 2);
    from = e.clientY - scrollY / max * room; bar.setPointerCapture(e.pointerId); bar.classList.add('on');
  });
  bar.addEventListener('pointermove', e => { if (from !== null) go(e.clientY - from); });
  const end = () => { from = null; bar.classList.remove('on'); };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  addEventListener('scroll', put, { passive: true }); addEventListener('resize', size); new ResizeObserver(size).observe(document.body); size();
})();
