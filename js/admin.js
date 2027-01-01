/* School office: registrations, questions and notices. The database rules decide who sees anything; this page only shows it. */
(() => {
const S = window.CLARUS?.save || {}, $ = s => document.querySelector(s), KEY = 'clarus-office';
const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const a in p) a in e ? e[a] = p[a] : e.setAttribute(a, p[a]); e.append(...k.filter(x => x != null)); return e; };
const day = d => new Date(d.length === 10 ? d + 'T00:00' : d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', ...(d.length > 10 && { timeZone: 'Asia/Karachi' }) });
const CLASS = { 'Early Years 1': 'Pre-Nursery', 'Early Years 2': 'Nursery', 'Early Years 3': 'Kindergarten', 'Primary 1': 'Grade 1', 'Primary 2': 'Grade 2' };
const STAT = { admissions: ['New', 'Contacted', 'Meeting booked', 'Offered', 'Confirmed', 'Closed'], enquiries: ['New', 'Replied', 'Closed'] };
let me = null, tab = 'admissions', data = { admissions: [], enquiries: [], notices: [] }, find = '', only = '';

/* ---- sign in ---- */
const keep = s => { me = s; try { s ? sessionStorage.setItem(KEY, JSON.stringify(s)) : sessionStorage.removeItem(KEY); } catch {} };
async function auth(grant, body) {
  const r = await fetch(`${S.url}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: S.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('auth'), { status: r.status });
  keep({ token: j.access_token, refresh: j.refresh_token, until: Date.now() + j.expires_in * 1000, email: j.user.email, id: j.user.id });
}
async function api(path, o = {}) {
  if (me.until - Date.now() < 60000) try { await auth('refresh_token', { refresh_token: me.refresh }); } catch { leave('You were signed out. Please sign in again.'); throw new Error('signed out'); }
  const r = await fetch(`${S.url}/rest/v1/${path}`, { ...o, headers: { apikey: S.key, Authorization: 'Bearer ' + me.token, 'Content-Type': 'application/json', ...o.headers } });
  if (r.status === 401) { leave('You were signed out. Please sign in again.'); throw new Error('signed out'); }
  if (!r.ok) throw new Error('That did not save. Please try again.'); return r.status === 204 || r.status === 201 && !r.headers.get('content-length') ? null : r.json().catch(() => null);
}
function leave(msg = '') { keep(null); data = { admissions: [], enquiries: [], notices: [] }; $('#list').replaceChildren(); if ($('#card').open) $('#card').close(); $('#app').hidden = true; $('#login').hidden = false; $('#login-e').textContent = msg; }
async function enter() {
  const mine = await api('admins?select=name&user_id=eq.' + me.id); if (!mine.length) return leave('This account does not have access to the school office.');
  $('#who').textContent = mine[0].name || me.email; $('#login').hidden = true; $('#app').hidden = false; await load(); open(tab);
}
$('#signin').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true; $('#login-e').textContent = '';
  try { await auth('password', { email: f.email.value.trim(), password: f.password.value }); f.password.value = ''; await enter(); }
  catch (x) { if (!$('#login-e').textContent) $('#login-e').textContent = x.status === 400 ? 'The email or password is not right.' : 'We could not sign you in. Check your connection and try again.'; }
  b.disabled = false;
});
$('#out').addEventListener('click', () => { const t = me.token; leave(); fetch(S.url + '/auth/v1/logout', { method: 'POST', headers: { apikey: S.key, Authorization: 'Bearer ' + t } }).catch(() => {}); });

/* ---- lists ---- */
const all = async t => { let out = [], part; do { part = await api(`${t}?select=*&order=created_at.desc,id&limit=500&offset=${out.length}`); out = out.concat(part); } while (part.length === 500); return out; };
async function load() { const [a, q, n] = await Promise.all(['admissions', 'enquiries', 'notices'].map(all)); data = { admissions: a, enquiries: q, notices: n }; }
const stateOf = r => tab === 'notices' ? (r.published ? 'Shown' : 'Draft') : r.status;
const shown = () => data[tab].filter(r => (!only || (tab === 'admissions' ? r.class_applied === only : r.status === only)) && (!find || Object.values(r).join(' ').toLowerCase().includes(find)));
function open(t) {
  tab = t; find = only = ''; document.querySelectorAll('[data-tab]').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('#title').textContent = { admissions: 'Registrations', enquiries: 'Questions', notices: 'Notices' }[t];
  const search = el('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search', oninput: e => { find = e.target.value.trim().toLowerCase(); draw(); } });
  const opts = t === 'admissions' ? [['', 'All classes'], ...Object.entries(CLASS).map(([a, b]) => [a, `${b} (${a})`])] : [['', 'All'], ...(STAT[t] || []).map(x => [x, x])];
  const pick = el('select', { 'aria-label': 'Show', onchange: e => { only = e.target.value; draw(); } }, ...opts.map(([v, x]) => el('option', { value: v, textContent: x })));
  $('#tools').replaceChildren(...(t === 'notices' ? [el('button', { className: 'btn', type: 'button', textContent: 'Write a notice', onclick: () => notice() })] : [search, pick, el('button', { className: 'btn l', type: 'button', textContent: 'Refresh', onclick: act(async () => { await load(); draw(); }) }), el('button', { className: 'btn', type: 'button', textContent: 'Download list', onclick: csv })]));
  draw();
}
const act = f => async () => { $('#err').textContent = ''; try { await f(); } catch (x) { $('#err').textContent = x.message === 'Failed to fetch' ? 'No connection. Please try again.' : x.message; } };
function draw() {
  const rows = shown(); ['admissions', 'enquiries'].forEach(t => { const n = data[t].filter(r => r.status === 'New').length; $(`[data-tab=${t}] i`).textContent = n || ''; });
  $('#counts').replaceChildren(...(STAT[tab] || []).map(s => el('li', {}, el('b', { textContent: data[tab].filter(r => r.status === s).length }), ' ' + s)));
  $('#list').replaceChildren(...(rows.length ? rows.map(r => {
    const c = tab === 'admissions' ? [[r.child_name, r.reference], [CLASS[r.class_applied], r.class_applied], [r[r.contact_person.toLowerCase() + '_name'], r.phone]] : tab === 'enquiries' ? [[r.name, r.phone], [r.topic, ''], [r.message.slice(0, 90), '']] : [[r.title, r.tag], ['', ''], [r.body.slice(0, 90), '']];
    return el('button', { type: 'button', className: 'row', onclick: () => tab === 'notices' ? notice(r) : card(r) }, ...c.map(([a, b], i) => el('span', {}, el(i ? 'span' : 'b', { textContent: a }), el('small', { textContent: b }))), el('span', { textContent: day(tab === 'notices' ? r.publish_on : r.created_at) }), el('span', { className: 'st ' + stateOf(r).split(' ')[0], textContent: stateOf(r) }));
  }) : [el('p', { className: 'none', textContent: find || only ? 'Nothing matches. Try another search.' : { admissions: 'No registrations yet. New ones appear here as soon as a parent sends the form.', enquiries: 'No questions yet.', notices: 'No notices yet. Anything you write here appears on the News page.' }[tab] })]));
}
document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => open(b.dataset.tab)));

/* ---- one registration or question ---- */
const intl = p => { const d = p.replace(/\D/g, ''); return d.startsWith('00') ? d.slice(2) : d.startsWith('0') ? '92' + d.slice(1) : d; };
function shut() { $('#card').close(); }
function card(r) {
  const t = tab, A = t === 'admissions', f = $('#card-f');
  const L = A ? [['Reference', r.reference], ['Class', `${CLASS[r.class_applied]} (${r.class_applied}), ${r.academic_year}`], ['Date of birth', day(r.date_of_birth)], ['Gender', r.gender], ['Current school', r.current_school], ['Father', r.father_name], ['Mother', r.mother_name], ['Guardian', r.guardian_name], ['Contact', r.contact_person], ['Phone', r.phone], ['Second number', r.phone_second], ['Email', r.email], ['Area', r.area], ['Their question', r.message], ['Sent', day(r.created_at)]] : [['About', r.topic], ['Phone', r.phone], ['Email', r.email], ['Question', r.message], ['Sent', day(r.created_at)]];
  const st = el('select', { id: 'c-st' }, ...STAT[t].map(s => el('option', { value: s, textContent: s, selected: s === r.status }))), no = el('textarea', { id: 'c-no', maxLength: 4000, value: r.staff_notes }), bad = el('p', { className: 'bad', role: 'alert' });
  const save = el('button', { type: 'button', className: 'btn', textContent: 'Save', onclick: async () => { save.disabled = true; bad.textContent = ''; try { const b = { status: st.value, staff_notes: no.value.trim() }; await api(`${t}?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify(b) }); Object.assign(r, b); shut(); draw(); } catch (x) { bad.textContent = x.message; } save.disabled = false; } });
  f.replaceChildren(el('h1', { id: 'card-t', textContent: A ? r.child_name : r.name }), el('dl', {}, ...L.filter(x => x[1]).flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })])),
    el('div', { className: 'go' }, el('a', { className: 'btn l', href: 'tel:' + r.phone.replace(/[^\d+]/g, ''), textContent: 'Call' }), el('a', { className: 'btn l', href: 'https://wa.me/' + intl(r.phone), target: '_blank', rel: 'noopener', textContent: 'WhatsApp' }), r.email ? el('a', { className: 'btn l', href: 'mailto:' + encodeURIComponent(r.email), textContent: 'Email' }) : null),
    el('label', { htmlFor: 'c-st', textContent: 'Status' }), st, el('label', { htmlFor: 'c-no', textContent: 'Staff notes (parents never see these)' }), no, bad,
    el('div', { className: 'go' }, save, el('button', { className: 'plain', textContent: 'Close' }), del(t, r, bad)));
  $('#card').showModal();
}
/* deleting takes two presses */
function del(t, r, bad) { const b = el('button', { type: 'button', className: 'plain del', textContent: 'Delete' }); b.onclick = async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Press again to delete for good'; return; } try { await api(`${t}?id=eq.${r.id}`, { method: 'DELETE' }); data[t] = data[t].filter(x => x !== r); shut(); draw(); } catch (x) { bad.textContent = x.message; } }; return b; }
function notice(r) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' }), v = r || { title: '', body: '', tag: 'News', publish_on: today, published: true };
  const ti = el('input', { id: 'n-t', maxLength: 120, value: v.title }), ta = el('input', { id: 'n-g', maxLength: 30, value: v.tag }), bo = el('textarea', { id: 'n-b', maxLength: 2000, value: v.body }), da = el('input', { id: 'n-d', type: 'date', value: v.publish_on }), pu = el('input', { type: 'checkbox', checked: v.published }), bad = el('p', { className: 'bad', role: 'alert' });
  const save = el('button', { type: 'button', className: 'btn', textContent: 'Save', onclick: async () => {
    const b = { title: ti.value.trim(), tag: ta.value.trim() || 'News', body: bo.value.trim(), publish_on: da.value || today, published: pu.checked }; if (b.title.length < 2 || b.body.length < 2) { bad.textContent = 'Add a title and some text.'; return; }
    save.disabled = true; try { r ? await api('notices?id=eq.' + r.id, { method: 'PATCH', body: JSON.stringify(b) }) : await api('notices', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(b) }); data.notices = await all('notices'); shut(); draw(); } catch (x) { bad.textContent = x.message; } save.disabled = false; } });
  $('#card-f').replaceChildren(el('h1', { id: 'card-t', textContent: r ? 'Edit notice' : 'Write a notice' }), el('label', { htmlFor: 'n-t', textContent: 'Title' }), ti, el('label', { htmlFor: 'n-g', textContent: 'Type, for example News or Event' }), ta, el('label', { htmlFor: 'n-b', textContent: 'Text' }), bo, el('label', { htmlFor: 'n-d', textContent: 'Show from' }), da, el('label', { className: 'chk' }, pu, 'Show on the website'), bad, el('div', { className: 'go' }, save, el('button', { className: 'plain', textContent: 'Close' }), r ? del('notices', r, bad) : null));
  $('#card').showModal();
}

/* ---- download for Excel or Sheets ---- */
function csv() {
  const rows = shown(); if (!rows.length) return; const cols = Object.keys(rows[0]).filter(k => k !== 'id');
  const q = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + [cols, ...rows.map(r => cols.map(c => r[c]))].map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })), download: `clarus-${tab}-${new Date().toISOString().slice(0, 10)}.csv` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---- start ---- */
$('#login').hidden = false;
if (!S.url || !S.key) { $('#signin').hidden = true; $('#off').hidden = false; return; }
try { me = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
if (me) enter().catch(() => { if (me) leave('We could not reach the database. Please sign in again.'); });
})();
