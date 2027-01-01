/* Notices the school writes in the admin panel, shown on /news */
addEventListener("DOMContentLoaded", async () => {
const S = window.CLARUS?.save, box = document.getElementById('notices'); if (!box || !S?.url || !S?.key) return;
try {
  const r = await fetch(S.url + '/rest/v1/notices?select=title,body,tag,publish_on&order=publish_on.desc&limit=12', { headers: { apikey: S.key } }); if (!r.ok) return;
  const rows = await r.json(); if (!rows.length) return;
  const mk = (t, x, c) => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; };
  document.getElementById('ntc').replaceChildren(...rows.map(n => { const li = document.createElement('li'), d = new Date(n.publish_on + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); li.append(mk('b', `${n.tag}, ${d}`), mk('h3', n.title, 'cut-t'), mk('p', n.body)); return li; }));
  box.hidden = false;
} catch {}
});
