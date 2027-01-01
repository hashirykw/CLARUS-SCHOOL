/* The registration form on /admissions */
(() => {
const SAVE = window.CLARUS?.save || { url: '', key: '' }; // set in js/school.js

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('#form'), steps = $$('[data-step]'), dots = $$('.path li:not(.lead)'), next = $('#nextb'), back = $('#back');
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
  
  return msg ? els[0] : null;
}
const keyOf = t => ['dd', 'mm', 'yy'].includes(t.name) ? 'dob' : t.id === 'agree' ? 'agree' : t.name;
form.addEventListener('focusout', e => { const k = keyOf(e.target); if (!checks[k] || e.target.type === 'radio' || e.target.type === 'checkbox') return; if (k === 'dob' && !(val('dd') && val('mm') && val('yy'))) return; if (!e.target.value && !touched.has(k)) return; touched.add(k); show(k); });
form.addEventListener('input', e => { const k = keyOf(e.target); if (touched.has(k)) show(k); if (touched.has('contact') && ['father', 'mother', 'guardian'].includes(k)) show('contact'); save(); });

/* ---- keep answers if the page reloads (this tab only) ---- */
const KEY = 'clarus-admission';
const FIELDS = ['child', 'dd', 'mm', 'yy', 'gender', 'school', 'class', 'father', 'mother', 'guardian', 'contact', 'phone', 'phone2', 'email', 'area', 'note'];
function save() { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(FIELDS.map(f => [f, E(f).value])))); } catch {} }
// years a child of this age can be born in, newest first
{ const y = form.elements.yy; if (y.options.length < 3) for (let k = 2026; k >= 2016; k--) y.add(new Option(k, k)); }
try { const d = JSON.parse(sessionStorage.getItem(KEY) || '{}'); for (const f in d) if (FIELDS.includes(f) && d[f]) E(f).value = d[f]; } catch {}

/* ---- moving between steps ---- */
function paint() {
  dots.forEach((l, i) => { l.className = i < cur ? 'done' : i === cur ? 'now' : ''; const b = $('button', l); b.disabled = i > far; i === cur ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  back.hidden = cur === 0;
  $('span', next).textContent = cur === steps.length - 1 ? 'Send registration' : 'Continue';
  form.querySelector('.path').style.setProperty('--p', (cur + .72) / steps.length);
}
async function swap(from, to, dir) {
  if (!calm) await from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-28 * dir}px)` }], { duration: 190, easing: 'cubic-bezier(.55,0,1,.45)' }).finished.catch(() => {});
  from.classList.remove('on'); to.classList.add('on');
  if (!calm) [...to.children].flatMap(c => c.matches('.rg-f,.sum') ? [...c.children] : [c]).forEach((c, i) => c.animate([{ opacity: 0, transform: `translateX(${32 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  const top = form.getBoundingClientRect().top;
  if (top < 0 || top > innerHeight * .5) scrollTo({ top: scrollY + top - 90, behavior: calm ? 'auto' : 'smooth' });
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
    const label = $('span', next).textContent, _ = 0; next.disabled = back.disabled = busy = true; $('span', next).textContent = 'Sending';
    const pad = v => String(v).padStart(2, '0');
    try {
      const r = await fetch(SAVE.url + '/rest/v1/admissions', { method: 'POST', signal: AbortSignal.timeout(20000), headers: { apikey: SAVE.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ reference: ref, academic_year: '2027-28', class_applied: val('class'), child_name: val('child'), date_of_birth: `${val('yy')}-${pad(val('mm'))}-${pad(val('dd'))}`, gender: val('gender'), current_school: val('school') || null, father_name: val('father') || null, mother_name: val('mother') || null, guardian_name: val('guardian') || null, contact_person: val('contact'), phone: val('phone'), phone_second: val('phone2') || null, email: val('email'), area: val('area') || null, message: val('note') || null }) });
      if (!r.ok) throw r.status;
      finish('Thank you. We have your registration.', `Our admissions team will contact you about ${val('child')}’s place in ${val('class')}, the fees and the next steps. Please keep this reference.`, ref);
    } catch { err.textContent = 'Your registration did not go through. Check your internet connection and press Send registration again. Your answers are still here.'; }
    finally { next.disabled = back.disabled = busy = false; $('span', next).textContent = label; }
  } else if (wa()) {
    const text = 'Admission registration 2027–28\n' + rows().map(([t, d]) => `${t}: ${d}`).join('\n');
    window.open(`https://wa.me/${wa()}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    finish('One last tap in WhatsApp', 'Your completed form is ready in WhatsApp. Press send there and our admissions team will reply to you.');
  } else {
    const text = 'Admission registration 2027–28\n\n' + rows().map(([t, d]) => `${t}: ${d}`).join('\n');
    finish('One last step: send the email', `Your form is ready as an email to the school. Open it and press send. If it does not open, call us on ${window.CLARUS?.phone}.`, '', `mailto:${window.CLARUS?.email}?subject=${encodeURIComponent('Admission registration: ' + val('child'))}&body=${encodeURIComponent(text)}`);
  }
}
function finish(title, text, ref, mailto) {
  $('#h5').textContent = title; $('#end-p').textContent = text;
  const r = $('#end-ref'); r.hidden = !ref; r.textContent = ref || '';
  summary($('#sum2'), false);
  const mk = (t, c, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.innerHTML = '<span></span>'; b.firstChild.textContent = t; b.onclick = f; return b; };
  const em = document.createElement('a'); em.className = 'btn b-line'; em.href = mailto || 'tel:' + window.CLARUS?.tel; em.innerHTML = `<span>${mailto ? 'Open the email' : 'Call us'}</span>`; if (mailto) em.className = 'btn b-navy';
  $('#end-go').replaceChildren(...(mailto ? [em, mk('Print or save a copy', 'btn b-line', () => print())] : [mk('Print or save a copy', 'btn b-navy', () => print()), em]), mk(ref ? 'Register another child' : 'Go back to the form', 'rg-link', ref ? again : () => { $('#nav').hidden = false; $('#nav').style.display = ''; $('.path').style.display = ''; swap($('#end'), steps[cur], -1); }));
  $('#nav').style.display = $('.path').style.display = 'none';
  if (ref) try { sessionStorage.removeItem(KEY); } catch {}
  swap(steps[cur], $('#end'), 1);
}
function again() { ['child', 'dd', 'mm', 'yy', 'gender', 'school', 'class', 'note'].forEach(f => { const el = E(f); el instanceof RadioNodeList ? $$(`[name=${f}]`).forEach(x => x.checked = false) : el.value = ''; }); $('#agree').checked = false; touched.clear(); far = cur = 0; $('#nav').style.display = $('.path').style.display = ''; paint(); swap($('#end'), steps[0], -1); }
const wanted = new URLSearchParams(location.search).get('class'); if (wanted) { const r = $$('[name=class]', form).find(x => x.value === wanted); if (r) { r.checked = true; save(); } }
/* date pickers: a paper card of crayon tiles instead of the browser's own list. The real select stays underneath, so keys, screen readers and the form all work as before */
{
  let shut = null; const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  $$('.dob select', form).forEach(s => {
    const w = document.createElement('span'), hit = document.createElement('span'), card = document.createElement('span'), cols = { dd: 7, mm: 3, yy: 4 }[s.name] || 1;
    w.className = 'sw'; s.before(w); w.append(s, hit); hit.className = 'sw-hit'; card.className = 'pk pk-' + s.name; card.hidden = true; card.setAttribute('aria-hidden', 'true'); card.style.setProperty('--n', cols); w.parentNode.append(card);
    const tiles = [...s.options].slice(1).map((o, k) => { const b = document.createElement('span'); b.className = 'pk-t'; b.textContent = s.name === 'mm' ? o.text.slice(0, 3) : o.text; b.dataset.i = k + 1; card.append(b); return b; });
    const mark = () => tiles.forEach((b, k) => b.classList.toggle('on', k + 1 === s.selectedIndex));
    const set = k => { if (k === s.selectedIndex) return; s.selectedIndex = k; mark(); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); };
    const close = () => { card.hidden = true; w.classList.remove('open'); if (shut === close) shut = null; };
    const open = () => { shut?.(); shut = close; mark(); card.hidden = false; w.classList.add('open'); const r = card.getBoundingClientRect(); if (r.bottom > innerHeight - 12) scrollBy({ top: r.bottom - innerHeight + 24, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
    hit.addEventListener('mousedown', e => e.preventDefault()); card.addEventListener('mousedown', e => e.preventDefault());
    hit.addEventListener('click', () => { if (fine) s.focus({ preventScroll: true }); card.hidden ? open() : close(); });
    card.addEventListener('click', e => { const b = e.target.closest('.pk-t'); if (b) { set(+b.dataset.i); close(); } });
    s.addEventListener('blur', close);
    s.addEventListener('keydown', e => {
      const step = { ArrowDown: cols, ArrowUp: -cols, ArrowRight: 1, ArrowLeft: -1 }[e.key], up = !card.hidden;
      if ([' ', 'Enter', 'F4'].includes(e.key)) { e.preventDefault(); up ? close() : open(); }
      else if (e.key === 'Escape' && up) { e.preventDefault(); e.stopPropagation(); close(); }
      else if (step) { e.preventDefault(); if (!up) return open(); const k = s.selectedIndex; set(k < 1 ? 1 : k + step < 1 || k + step > tiles.length ? k : k + step); }
      else if (up) setTimeout(mark);
    });
  });
  document.addEventListener('pointerdown', e => { if (shut && !e.target.closest('.sw,.pk')) shut(); });
}
paint();
})();
