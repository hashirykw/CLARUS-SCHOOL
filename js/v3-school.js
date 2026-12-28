/* The Clarus School, V3. No libraries: one frame loop moves things, one observer wakes things up. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, R = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);

/* wake up: doodles draw, children wobble only while they are on screen */
const io = new IntersectionObserver(es => es.forEach(e => {
  const t = e.target, once = t.matches('.draw,.bunt');
  if (e.isIntersecting) { t.classList.add('seen'); if (once) io.unobserve(t); } else if (!once) t.classList.remove('seen');
}), { rootMargin: '0px 0px -6% 0px' });
$$('.draw,.kid,.wob,.bunt').forEach(e => io.observe(e));

/* page change: a crayon scribbles over the page, then rubs itself out on the next one */
const wipe = $('.wipe');
addEventListener('pageshow', () => wipe.classList.remove('go'));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || !u.pathname.startsWith('/v3') || (u.pathname === location.pathname && u.hash)) return;
  e.preventDefault(); try { sessionStorage.v3wipe = 1; } catch {} wipe.classList.add('go'); setTimeout(() => location.href = u.href, 400);
});

/* menu */
const mb = $('.mb'), menu = $('.menu');
const setMenu = o => { mb.setAttribute('aria-expanded', o); menu.classList.toggle('open', o); menu.inert = !o; R.style.overflow = o ? 'hidden' : ''; if (o) $('a', menu).focus({ preventScroll: true }); };
mb.onclick = () => setMenu(mb.getAttribute('aria-expanded') !== 'true');
menu.addEventListener('click', e => { if (e.target === menu) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mb.focus(); } });

/* ---- things that move with the page: data-m="x:-120,80;y:40,-40;r:-4,4" ---- */
const small = matchMedia('(max-width:900px)'), unit = v => /vw$/.test(v) ? parseFloat(v) * innerWidth / 100 : parseFloat(v);
let movers = [], vh = innerHeight, vw = innerWidth;
const topOf = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
const readMovers = () => { vh = innerHeight; vw = innerWidth; movers = $$('[data-m]').map(el => { const m = {}; el.dataset.m.split(';').forEach(p => { const [k, v] = p.split(':'); const [a, b] = v.split(','); m[k] = [unit(a), unit(b ?? a)]; }); if (small.matches && m.y) m.y = m.y.map(v => v * .4); return { el, m, top: topOf(el), h: el.offsetHeight }; }); };

/* ---- hero: the little underline grows into the next colour ---- */
const hero = $('[data-hero]'), band = hero && $('.band', hero), bp = band && $$('path', band), hy = hero && $('.hero-y', hero), cue = hero && $('.cue', hero);
const N = 44, seed = Array.from({ length: 24 }, (_, i) => Math.sin(i * 12.9898) * 43758.5453 % 1);
const wave = (t, k) => { const p = t * 9 + k, i = Math.floor(p), f = ease(p - i), g = j => seed[((j % 24) + 24) % 24]; return mix(g(i), g(i + 1), f); };
let lineY = 0;
function drawBand(p, k) {
  const a = ease(clamp(p / .28)), b = ease(clamp((p - .24) / .38)), c = ease(clamp((p - .55) / .45));
  const half = mix(Math.min(vw * .15, 190), vw / 2 + 40, a), thick = mix(5, vh * .17, b), y = lineY + 16 * b, low = mix(y + thick, vh * 1.12, c), amp = mix(4, 24, b);
  let u = '', d = ''; const X = i => vw / 2 - half + 2 * half * i / N;
  for (let i = 0; i <= N; i++) u += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (y + amp * wave(i / N, k)).toFixed(1);
  for (let i = N; i >= 0; i--) d += 'L' + X(i).toFixed(1) + ' ' + (low + amp * .8 * wave(i / N, k + (b > .02 ? 11 : 0))).toFixed(1);
  bp.forEach(q => q.setAttribute('d', u + d + 'Z'));
}
/* the jugnu follows its dotted trail, lands just out of reach of the girl's hands, then hovers */
const jh = $('.hero-j'), tp = $('#trail');
function flyIn() {
  if (!jh) return; const L = tp.getTotalLength(), A = $$('.lt', hero)[4], t0 = performance.now(), D = calm ? 1 : 2600;
  const s = $('.hero-s', hero), step = now => {
    const q = clamp((now - t0) / D), e = ease(q), sr = s.getBoundingClientRect(), pt = tp.getPointAtLength(e * L), ar = $('.ol', A).getBoundingClientRect();
    const ex = ar.right - sr.left - jh.clientWidth * .1, ey = ar.top - sr.top + ar.height * .16 - jh.clientHeight * .55, px = pt.x / 1000 * vw - jh.clientWidth / 2, py = pt.y / 500 * vh - jh.clientHeight / 2, k = ease(clamp((q - .72) / .28)), bob = calm ? 0 : Math.sin(now / 420) * 7;
    jh.style.transform = `translate(${mix(px, ex, k)}px,${mix(py, ey, k) + bob}px) rotate(${calm ? 0 : Math.sin(now / 600) * 6}deg)`;
    if (scrollY < vh * 1.3 && !(calm && q >= 1)) requestAnimationFrame(step); else jh.idle = () => { jh.idle = null; requestAnimationFrame(step); };
  }; requestAnimationFrame(step);
}

/* ---- why: walk sideways over the hill ---- */
const why = $('[data-side]'), track = why && $('.why-t', why), walk = why && $('.walk', why), whyG = why && $('.why-g', why), pns = why ? $$('.pn', why) : [];
let run = 0, whyTop = 0, wx = 0, gH = 0;
const hillY = t => 1 - (210 - 165 * Math.pow(Math.sin(Math.PI * (.02 + .96 * t)), .8)) / 240;
const sizeWhy = () => { if (!why) return; if (small.matches) { why.style.height = ''; track.style.transform = ''; run = 0; } else { run = track.scrollWidth - vw; why.style.height = run + vh + 'px'; } whyTop = topOf(why); gH = whyG.offsetHeight; };

let last = -1, tick = 0, dirty = true;
function frame(now) {
  const y = scrollY, moved = y !== last || dirty;
  if (hero && y < hero.offsetHeight) {
    if (moved || (!calm && now - tick > 130)) { if (now - tick > 130) tick = now; const p = clamp(y / (hero.offsetHeight - vh || 1)); drawBand(calm ? 0 : p, calm ? 0 : Math.floor(now / 130) * .035 + y * .0012); cue.style.opacity = clamp(1 - p * 6); }
    jh?.idle && y < vh * 1.2 && jh.idle();
  }
  if (moved && !calm) {
    for (const o of movers) { const p = (y + vh - o.top) / (vh + o.h); if (p < -.25 || p > 1.25) continue; const q = clamp(p), g = o.m; o.el.style.transform = `translate3d(${g.x ? mix(...g.x, q).toFixed(1) : 0}px,${g.y ? mix(...g.y, q).toFixed(1) : 0}px,0)` + (g.r ? ` rotate(${mix(...g.r, q).toFixed(2)}deg)` : ''); }
  }
  if (moved && why) {
    let p = run ? clamp((y - whyTop) / run) : clamp((y + vh - whyTop - why.offsetHeight + gH) / vh);
    if (run) { track.style.transform = `translate3d(${-p * run}px,0,0)`; const mid = p * run + vw / 2, now_ = pns[clamp(Math.floor(mid / vw), 0, pns.length - 1)]; why.dataset.now = now_.dataset.tone; }
    const t = mix(.03, .7, p), k = walk.firstElementChild; walk.style.transform = `translate3d(${t * vw}px,${-hillY(t + .04) * gH + gH * .07}px,0)`; k.style.transform = `rotate(${Math.sin(t * 190) * 4}deg)`;
  }
  last = y; dirty = false; requestAnimationFrame(frame);
}
function size() { vh = innerHeight; vw = innerWidth; if (hero) { band.setAttribute('viewBox', `0 0 ${vw} ${$('.hero-s').offsetHeight}`); const s = $('.hero-s').getBoundingClientRect(), r = hy.getBoundingClientRect(); lineY = r.top - s.top + 14; } sizeWhy(); readMovers(); dirty = true; }
/* on phones the sticker steps aside while reading down, and comes back on the way up */
const join = $('.join'); let jy = scrollY; addEventListener('scroll', () => { const d = scrollY - jy; if (Math.abs(d) > 12) { join?.classList.toggle('away', d > 0 && scrollY > 200); jy = scrollY; } }, { passive: true });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 120); }); addEventListener('load', size); document.fonts?.ready.then(size); size();
new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(size, 150); }).observe(document.body);
requestAnimationFrame(frame); flyIn();

/* ---- crayons ---- */
const tabs = $$('.cray');
const pick = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; const p = $('#cp' + k); p.hidden = k !== i; p.classList.toggle('in', k === i); }); if (focus) tabs[i].focus({ preventScroll: true }); };
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } }; });

/* ---- scrapbook: drag, arrows, big view ---- */
$$('.scrap').forEach(s => {
  const t = $('.scrap-t', s), [p, n] = $$('.scrap-n .ar', s), ends = () => { p.disabled = t.scrollLeft < 8; n.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 8; };
  p.onclick = () => t.scrollBy({ left: -t.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); n.onclick = () => t.scrollBy({ left: t.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); t.addEventListener('scroll', ends, { passive: true }); ends(); addEventListener('load', ends);
  let x0 = null, s0 = 0, far = 0;
  t.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = t.scrollLeft; far = 0; });
  addEventListener('pointermove', e => { if (x0 === null) return; far = Math.max(far, Math.abs(e.clientX - x0)); if (far > 5) { t.classList.add('drag'); t.scrollLeft = s0 - (e.clientX - x0); } });
  addEventListener('pointerup', () => { x0 = null; t.classList.remove('drag'); });
  t.addEventListener('click', e => { if (far > 5) { e.preventDefault(); e.stopPropagation(); far = 0; } }, true); t.addEventListener('dragstart', e => e.preventDefault());
});
const lb = $('.lb'), shots = $$('[data-full]'); let at = 0;
if (lb && shots.length) {
  const show = i => { at = (i + shots.length) % shots.length; const b = shots[at], im = new Image(), box = $('.lb-i', lb); im.src = b.dataset.full; im.alt = $('img', b).alt; box.classList.remove('go'); void box.offsetWidth; box.classList.add('go'); box.replaceChildren(im); $('p', lb).textContent = im.alt; };
  shots.forEach((b, i) => b.addEventListener('click', () => { show(i); lb.showModal(); }));
  $('.lb-x').onclick = () => lb.close(); $('.lb-p').onclick = () => show(at - 1); $('.lb-n').onclick = () => show(at + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); }); lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  let tx; lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true }); lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 45) show(at + (d < 0 ? 1 : -1)); });
}

/* ---- drawing pad: waxy crayon strokes ---- */
const pad = $('.pad-p');
if (pad) {
  const cv = $('canvas', pad), cx = cv.getContext('2d'), start = $('.pad-s', pad), pal = [['Navy', '#192559'], ['Mist blue', '#88B7E1'], ['Sage green', '#A0BCA5'], ['Amber', '#EBA546'], ['Sand', '#BEA68E']]; let col = pal[3][1], from = null;
  const paper = () => { cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); }; paper(); cv.style.mixBlendMode = 'multiply';
  const box = $('.pad-c'); pal.forEach(([n, c], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', n); b.setAttribute('aria-checked', i === 3); b.tabIndex = i === 3 ? 0 : -1; b.style.setProperty('--c', c); b.innerHTML = '<svg viewBox="0 0 90 170" preserveAspectRatio="none" aria-hidden="true"><path class="tip" d="M22 50C28 30 34 14 40 7c3-3 8-3 11 0 6 9 12 24 18 43Z"/><path class="bod" d="M8 52c24-5 50-5 75 0l2 114H6Z"/><path class="bnd" d="M8 70c24-5 50-5 75 0v9c-25-5-51-5-75 0Z"/></svg>'; b.onclick = () => set(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); set((i + d + pal.length) % pal.length); box.children[(i + d + pal.length) % pal.length].focus(); } }; box.append(b); });
  const set = i => { col = pal[i][1]; [...box.children].forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; }); };
  const spot = e => { const a = rotate => rotate, r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
  const dab = (x, y) => { cx.fillStyle = col; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * 17, s = 1.5 + Math.random() * 4.5; cx.globalAlpha = .12 + Math.random() * .34; cx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s * .8); } cx.globalAlpha = 1; };
  const draw = e => { for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = spot(v), d = Math.hypot(p[0] - from[0], p[1] - from[1]), n = Math.max(1, Math.round(d / 5)); for (let i = 1; i <= n; i++) dab(mix(from[0], p[0], i / n), mix(from[1], p[1], i / n)); from = p; } };
  cv.addEventListener('pointerdown', e => { if (e.button || (e.pointerType === 'touch' && !pad.classList.contains('on'))) return; cv.setPointerCapture(e.pointerId); from = spot(e); dab(...from); }); cv.addEventListener('pointermove', e => { if (from) draw(e); }); ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => from = null));
  start.onclick = () => { pad.classList.add('on'); }; $('[data-clear]').onclick = paper;
  $('[data-save]').onclick = async () => {
    const out = document.createElement('canvas'), o = out.getContext('2d'); out.width = 1200; out.height = 900; o.drawImage(cv, 0, 0); o.globalCompositeOperation = 'multiply';
    const s = $('.pad-j').cloneNode(true); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', 744); s.setAttribute('height', 682); $$('*', s).forEach(n => { n.setAttribute('fill', 'none'); n.setAttribute('stroke', '#192559'); n.setAttribute('stroke-width', '1.5'); });
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); try { await im.decode(); o.drawImage(im, 204, 126, 744, 682); } catch {}
    const a = document.createElement('a'); a.download = 'my-clarus-jugnu.png'; a.href = out.toDataURL('image/png'); a.click();
  };
}

/* ---- pencil boxes around every field; amber crayon goes round the one in use ---- */
const seedR = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let sd = 11;
window.pencilBox = el => { const r = seedR(sd += 97), j = a => (r() - .5) * a, W = 600, H = 60, p = [[2 + j(3), 3 + j(4)], [200, 2 + j(4)], [420, 3 + j(4)], [598 + j(3), 2 + j(4)], [597 + j(3), 30], [598 + j(3), 57 + j(4)], [380, 58 + j(4)], [170, 57 + j(4)], [2 + j(3), 58 + j(4)], [3 + j(3), 30], [1 + j(4), 1 + j(3)]], line = o => p.map((q, i) => (i ? 'L' : 'M') + (q[0] + j(o)).toFixed(1) + ' ' + (q[1] + j(o)).toFixed(1)).join('');
  el.insertAdjacentHTML('beforeend', `<svg class="pb" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${line(0)}"/><path d="${line(4)}"/><path class="c" pathLength="1" d="${line(1)}"/></svg>`); };
$$('.in,.pick label,.cls label').forEach(window.pencilBox);

/* first two answers travel from the home page to the full form */
$('#mini')?.addEventListener('submit', e => { e.preventDefault(); const f = e.target; let d = {}; try { d = JSON.parse(sessionStorage.getItem('clarus-admission') || '{}'); } catch {} if (f.child.value.trim()) d.child = f.child.value.trim(); if (f.class.value) d.class = f.class.value; try { sessionStorage.setItem('clarus-admission', JSON.stringify(d)); sessionStorage.v3wipe = 1; } catch {} if (!calm) wipe.classList.add('go'); setTimeout(() => location.href = '/v3/admissions#register', calm ? 0 : 400); });
})();
