/* The question form on /find-us */
(() => {
const C = window.CLARUS || {}, f = document.getElementById('askf'); if (!f) return;
const v = n => (f.elements[n].value || '').trim(), $ = id => document.getElementById(id);
const phoneOk = p => { const d = p.replace(/[^\d+]/g, ''); return /^(\+92|0092|92|0)3\d{9}$/.test(d) || /^0[2-9]\d{8,9}$/.test(d) || /^\+(?!92)\d{8,15}$/.test(d); };
const checks = {
  name: () => /\p{L}{2}/u.test(v('name')) ? '' : 'Enter your name.',
  phone: () => phoneOk(v('phone')) ? '' : 'Enter a full number, for example 0300 1234567.',
  email: () => !v('email') || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')) ? '' : 'Enter an email address, for example name@email.com.',
  msg: () => v('message').length > 4 ? '' : 'Write your question.',
};
const field = k => $('a-' + k), touched = new Set();
const show = k => { const m = checks[k](), el = field(k); $('a-' + k + '-e').textContent = m; m ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); return m ? el : null; };
Object.keys(checks).forEach(k => { field(k).addEventListener('blur', () => { if (field(k).value) { touched.add(k); show(k); } }); field(k).addEventListener('input', () => touched.has(k) && show(k)); });
const want = new URLSearchParams(location.search).get('topic'); if (want) for (const r of f.elements.topic) if (r.value === want) r.checked = true;
const done = (title, text, link) => {
  const ok = $('ask-ok'); ok.replaceChildren(); const h = document.createElement('h3'), p = document.createElement('p'); h.className = 'cut-t'; h.textContent = title; p.textContent = text; ok.append(h, p);
  if (link) { const a = document.createElement('a'); a.className = 'btn b-navy'; a.href = link; const s = document.createElement('span'); s.textContent = 'Open the email'; a.append(s); ok.append(a); }
  [...f.children].forEach(c => { if (c !== ok && !c.matches('.rings')) c.hidden = true; }); ok.hidden = false; ok.focus();
};
f.addEventListener('submit', async e => {
  e.preventDefault(); let first = null; Object.keys(checks).forEach(k => { touched.add(k); const b = show(k); first ??= b; }); if (first) return first.focus();
  if (v('website')) return done('Thank you', 'Your question has been sent.');
  const b = f.querySelector('[type=submit]'), err = $('ask-e'), topic = f.elements.topic.value; err.textContent = '';
  if (!(C.save?.url && C.save?.key)) {
    const body = `${v('message')}\n\n${v('name')}\n${v('phone')}${v('email') ? '\n' + v('email') : ''}`, link = `mailto:${C.email}?subject=${encodeURIComponent('Question: ' + topic)}&body=${encodeURIComponent(body)}`;
    done('One last step', `Your question is ready as an email. Open it and press send, or call us on ${C.phone}.`, link); return;
  }
  b.disabled = true;
  try {
    const r = await fetch(C.save.url + '/rest/v1/enquiries', { method: 'POST', signal: AbortSignal.timeout(20000), headers: { apikey: C.save.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ name: v('name'), phone: v('phone'), email: v('email') || null, topic, message: v('message') }) });
    if (!r.ok) throw r.status; done('Thank you', 'We have your question, and our team will get back to you.');
  } catch { err.textContent = `Your question did not go through. Please try again, or call us on ${C.phone}. Your answers are still here.`; }
  finally { b.disabled = false; }
});
})();
