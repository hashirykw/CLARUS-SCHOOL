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
$$('.draw,.wob,.bunt').forEach(e => io.observe(e));

/* pop-up book: pictures below the first screen lie flat, and stand up as you reach them. Words are never held back */
if (!calm) {
  const up = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { up.unobserve(e.target); e.target.classList.remove('flat'); } }), { rootMargin: '0px 0px -14% 0px', threshold: .12 });
  $$('.ph,.vl-a,.clr-a,.nx3 li,.jug-big,.two-p > .kid,.start .kid,.fq .kid,.houses li,.hs li,.pal li').forEach(e => { if (e.getBoundingClientRect().top > innerHeight * .9 && !e.closest('.why')) { e.classList.add('pop3', 'flat'); up.observe(e); } });
}
/* with a mouse: pictures turn towards you, and the children stand at different depths */
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  $$('.ph,.clr-a,.vl-a').forEach(e => { let b; e.addEventListener('pointerenter', () => b = e.getBoundingClientRect()); e.addEventListener('pointermove', v => { if (!b) return; e.style.setProperty('--tx', ((.5 - (v.clientY - b.top) / b.height) * 13).toFixed(1) + 'deg'); e.style.setProperty('--ty', (((v.clientX - b.left) / b.width - .5) * 15).toFixed(1) + 'deg'); }); e.addEventListener('pointerleave', () => { e.style.removeProperty('--tx'); e.style.removeProperty('--ty'); b = null; }); });
  $$('.hero-s,.tp').forEach(e => e.addEventListener('pointermove', v => { e.style.setProperty('--mx', (v.clientX / innerWidth - .5).toFixed(3)); e.style.setProperty('--my', (v.clientY / innerHeight - .5).toFixed(3)); }));
}
/* buttons: colour floods out from where you touch, they lean towards the pointer, and a press throws crayon sparks */
{
  const at = (b, e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); b.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); return r; };
  const own = e => { const b = e.target.closest?.('.btn,.nxb'); return b && (b.matches('.nxb') ? $('.btn', b) : b.closest('.nxb') ? null : b); };
  document.addEventListener('pointerover', e => { const b = own(e); if (!b || e.pointerType === 'touch' || b.contains(e.relatedTarget)) return; at(b, e); });
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) document.addEventListener('pointermove', e => { const b = e.target.closest?.('.btn'), o = document.querySelector('.btn.pull'); if (o && o !== b) { o.style.setProperty('--dx', '0px'); o.style.setProperty('--dy', '0px'); setTimeout(() => o.matches(':hover') || o.classList.remove('pull'), 260); } if (!b || b.disabled) return; const w = b.offsetWidth, h = b.offsetHeight, r = b.getBoundingClientRect(); b.classList.add('pull'); b.style.setProperty('--dx', (clamp((e.clientX - r.left - r.width / 2) / w, -.5, .5) * 14).toFixed(1) + 'px'); b.style.setProperty('--dy', (clamp((e.clientY - r.top - r.height / 2) / h, -.5, .5) * 9).toFixed(1) + 'px'); }, { passive: true });
  document.addEventListener('pointerdown', e => {
    const b = own(e) || e.target.closest?.('.nxb')?.querySelector('.btn'); if (!b || b.disabled || e.button) return; at(b, e); b.classList.add('zap'); setTimeout(() => b.classList.remove('zap'), 620); if (calm) return;
    const box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); document.body.append(box);
    for (let i = 0; i < 9; i++) { const k = document.createElement('i'), a = i * 40 + Math.random() * 22, d = 62 + Math.random() * 46, m = `translate(${e.clientX}px,${e.clientY}px) rotate(${a}deg)`; k.className = 'spk'; box.append(k); k.animate([{ transform: m + ' translateY(-16px) scale(.4)', opacity: 1 }, { transform: m + ` translateY(${-d}px) scale(1)`, opacity: 1, offset: .55 }, { transform: m + ` translateY(${-d * 1.25}px) scale(.1)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.12,.8,.3,1)', fill: 'both' }); }
    setTimeout(() => box.remove(), 560);
  });
}
/* tap a child and they jump */
document.addEventListener('click', e => { const k = e.target.closest('.kid'); if (!k || calm) return; const i = $('img', k); i.getAnimations().forEach(a => a.id === 'hop' && a.cancel()); i.animate([{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: .16 }, { transform: 'translateY(-15%) scale(.97,1.04) rotate(-3deg)', offset: .46 }, { transform: 'scale(1.04,.95)', offset: .78 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)', id: 'hop' }); });

/* page change: a crayon scribbles over the page, then rubs itself out on the next one */
const wipe = $('.wipe');
addEventListener('pageshow', () => wipe.classList.remove('go'));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || /^\/(assets|admin)/.test(u.pathname) || (u.pathname === location.pathname && u.hash)) return;
  e.preventDefault(); try { sessionStorage.wiped = 1; } catch {} wipe.classList.add('go'); setTimeout(() => location.href = u.href, 400);
});

/* menu */
const mb = $('.mb'), menu = $('.menu');
const setMenu = o => { mb.setAttribute('aria-expanded', o); menu.classList.toggle('open', o); menu.inert = !o; R.style.overflow = o ? 'hidden' : ''; if (o) $('a', menu).focus({ preventScroll: true }); };
mb.onclick = () => setMenu(mb.getAttribute('aria-expanded') !== 'true');
menu.addEventListener('click', e => { if (e.target === menu) setMenu(false); });
$$('.mt').forEach(b => b.onclick = () => { const o = b.getAttribute('aria-expanded') !== 'true'; $$('.mt').forEach(x => x.setAttribute('aria-expanded', x === b && o)); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mb.focus(); } });

/* ---- things that move with the page: data-m="x:-120,80;y:40,-40;r:-4,4" ---- */
const small = matchMedia('(max-width:900px)'), unit = v => /vw$/.test(v) ? parseFloat(v) * innerWidth / 100 : parseFloat(v);
let movers = [], vh = innerHeight, vw = innerWidth;
const topOf = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
const readMovers = () => { vh = innerHeight; vw = innerWidth; movers = small.matches ? [] : $$('[data-m]').map(el => { const m = {}; el.dataset.m.split(';').forEach(p => { const [k, v] = p.split(':'); const [a, b] = v.split(','); m[k] = [unit(a), unit(b ?? a)]; }); return { el, m, top: topOf(el), h: el.offsetHeight }; }); };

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
    if (small.matches && q >= 1) { jh.classList.add('bob'); return; } if (scrollY < vh * 1.3 && !(calm && q >= 1)) requestAnimationFrame(step); else jh.idle = () => { jh.idle = null; requestAnimationFrame(step); };
  }; requestAnimationFrame(step);
}

/* ---- why: walk sideways over the hills. Feet stay on the path: his step length matches the ground he covers ---- */
const why = $('[data-side]'), track = why && $('.why-t', why), walk = why && $('.walk', why), whyG = why && $('.why-g', why), hill = why && $('.hill', why), pns = why ? $$('.pn', why) : [];
const spr = el => { const im = $('img', el); let f = -1; return n => { n = ((n % 16) + 16) % 16; if (n !== f) { f = n; im.style.transform = `translateX(${-n * 6.25}%)`; } }; };
let run = 0, whyTop = 0, gH = 0, wP = null, wPh = 0; const gY = why ? whyG.dataset.y.split(',').map(Number) : [], wBox = why && $('.walker', why), wSpr = why && spr(wBox), wD = why && wBox.dataset;
const ground = x => { const i = clamp(x / 30, 0, gY.length - 1.001), k = Math.floor(i); return mix(gY[k], gY[k + 1], i - k); };
const sizeWhy = () => { if (!why) return; if (small.matches) { why.style.height = ''; track.style.transform = ''; run = 0; } else { run = track.scrollWidth - vw; why.style.height = run + vh + 'px'; } whyTop = topOf(why); gH = whyG.offsetHeight; };
function stepWalk(p, dt) {
  if (wP === null || calm) wP = p; const s = gH / 300, h = wBox.offsetHeight, X = q => mix(230, 2990, q), before = X(wP);
  wP += (p - wP) * Math.min(1, dt * 3.4); if (Math.abs(p - wP) < .0004) wP = p;
  const x = X(wP), d = (x - before) * s, stride = wD.st * h, dph = d / stride, cap = 3.6 * dt; wPh += clamp(dph, -cap, cap); wSpr(Math.floor(wPh * 16));
  const shift = wP * (3600 * s - vw), y = ground(x + 6) * s, slope = (ground(x + 24) - ground(x - 24)) / 48;
  hill.style.transform = `translate3d(${-shift}px,0,0)`; walk.style.transform = `translate3d(${x * s - shift - wBox.offsetWidth * wD.cx}px,${y - h * wD.ft}px,0)`; wBox.style.transform = `rotate(${(Math.atan(slope) * 22).toFixed(2)}deg)` + (d < -.05 ? ' scaleX(-1)' : '');
  return Math.abs(p - wP) > .0004;
}

/* ---- "Every spark deserves to shine": he runs along the tops of the letters and lights each one ---- */
const lane = $('[data-lane]'); let laneOn = false;
if (lane) {
  const rn = $('.runner', lane), rD = rn.dataset, set = spr(rn), L = $$('i', lane); let rows = [], t0 = 0, H = 0, W = 0, prev = 0, ph = 0, x = 0, hitN = null, rest = 0;
  const measure = () => { H = rn.offsetHeight; W = rn.offsetWidth; rows = []; for (const e of L) { let ox = 0, oy = 0, n = e; while (n && n !== lane) { ox += n.offsetLeft; oy += n.offsetTop; n = n.offsetParent; } const r = rows.find(q => Math.abs(q.y - oy) < 12); const o = { e, a: ox, b: ox + e.offsetWidth }; r ? r.l.push(o) : rows.push({ y: oy, l: [o] }); } rows.forEach(r => { r.a = r.l[0].a; r.b = r.l.at(-1).b; }); };
  // path: hop on, run row 1 to the right, hop down, run row 2 to the left, and so on, then hop off
  let legs = []; const plan = () => { measure(); legs = []; const g = H * .55; let d = 1, r0 = rows[0]; legs.push({ hop: 1, x0: -H, y0: r0.y + H * .5, x1: r0.a + 10, y1: r0.y, d: 1, up: H * .55 }); rows.forEach((r, i) => { const x0 = d > 0 ? r.a + 10 : r.b - 10, x1 = d > 0 ? r.b - 10 : r.a + 10; legs.push({ x0, x1, y0: r.y, y1: r.y, d, r }); const nx = rows[i + 1]; if (nx) { const out = d > 0 ? Math.max(x1, nx.b) : Math.min(x1, nx.a); legs.push({ hop: 1, x0: x1, y0: r.y, x1: d > 0 ? nx.b - 10 : nx.a + 10, y1: nx.y, d, up: H * .28, turn: 1, out }); d = -d; } else legs.push({ hop: 1, x0: x1, y0: r.y, x1: d > 0 ? vw + H : -H * 1.5, y1: r.y + H * .7, d, up: H * .4 }); }); };
  let k = 0, u = 0; const reset = () => { k = 0; u = 0; L.forEach(e => e.classList.remove('lit', 'hit')); };
  const pop = (px, py) => { const s = document.createElement('span'); s.className = 'pop'; s.style.cssText = `left:${px}px;top:${py}px`; lane.append(s); const a = Math.random() * 40 - 20; s.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${a}px,-${H * .3}px) scale(1.15) rotate(40deg)`, opacity: 1, offset: .45 }, { transform: `translate(${a * 1.6}px,-${H * .5}px) scale(0) rotate(90deg)`, opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.then(() => s.remove()); };
  const tick = now => {
    if (!laneOn) { prev = 0; return; } const dt = Math.min(.05, prev ? (now - prev) / 1000 : 0); prev = now; requestAnimationFrame(tick);
    if (rest > 0) { rest -= dt; if (rest <= 0) reset(); return; }
    const stride = rD.st * H, v = stride * 2.35, g = legs[k]; let px, py;
    if (g.hop) { const T = Math.max(.42, Math.abs(g.x1 - g.x0) / v * .9); u += dt / T; const q = Math.min(1, u); px = mix(g.x0, g.x1, q); py = mix(g.y0, g.y1, q) - g.up * 4 * q * (1 - q); if (g.turn && g.out) px += (g.out - Math.max(g.x0, g.x1) * (g.d > 0) - Math.min(g.x0, g.x1) * (g.d < 0)) * 0; set(6); if (q >= 1) { k++; u = 0; ph = .02; } }
    else { const len = Math.abs(g.x1 - g.x0); u += v * dt / len; const q = Math.min(1, u); px = mix(g.x0, g.x1, q); py = g.y0; ph += v * dt / stride; set(Math.floor(ph * 16)); const o = g.r.l.find(c => px >= c.a - 4 && px <= c.b + 4); if (o && !o.done) { if (hitN) hitN.classList.remove('hit'); hitN = o.e; if (!o.e.classList.contains('lit')) pop((o.a + o.b) / 2, g.y0 - 6); o.e.classList.add('hit', 'lit'); const e = o.e; setTimeout(() => e.classList.remove('hit'), 130); } if (q >= 1) { k++; u = 0; } }
    const dir = g.hop && g.turn && u > .55 ? -g.d : g.d; rn.style.transform = `translate3d(${px - W * (dir > 0 ? +rD.cx : 1 - rD.cx)}px,${py - H * rD.ft}px,0) scaleX(${dir})`;
    if (k >= legs.length) { k = 0; u = 0; rest = 2.6; }
  };
  const go = () => { plan(); if (calm) { L.forEach(e => e.classList.add('lit')); const r = rows[0]; set(0); rn.style.transform = `translate3d(${r.a}px,${r.y - H * rD.ft}px,0)`; } };
  rn.style.transform = 'translate3d(-60vw,0,0)';
  new IntersectionObserver(es => { const on = es[0].isIntersecting; if (on && !laneOn) { laneOn = true; go(); if (!calm) requestAnimationFrame(tick); } else if (!on) laneOn = false; }, { threshold: .15 }).observe(lane);
  addEventListener('resize', () => { if (laneOn) { reset(); go(); } }); document.fonts?.ready.then(() => laneOn && go());
}

let last = -1, tick = 0, dirty = true, tPrev = 0, wBusy = false;
function frame(now) {
  const y = scrollY, moved = y !== last || dirty, dt = Math.min(.05, (now - tPrev) / 1000 || 0); tPrev = now;
  if (hero && y < hero.offsetHeight) {
    if (moved || (!calm && !small.matches && now - tick > 130)) { if (now - tick > 130) tick = now; const p = clamp(y / (hero.offsetHeight - vh || 1)); drawBand(calm ? 0 : p, calm ? 0 : (small.matches ? 0 : Math.floor(now / 130) * .035) + y * .0012); cue.style.opacity = clamp(1 - p * 6); }
    jh?.idle && y < vh * 1.2 && jh.idle();
  }
  if (moved && !calm) {
    for (const o of movers) { const p = (y + vh - o.top) / (vh + o.h); if (p < -.25 || p > 1.25) continue; const q = clamp(p), g = o.m; o.el.style.transform = `translate3d(${g.x ? mix(...g.x, q).toFixed(1) : 0}px,${g.y ? mix(...g.y, q).toFixed(1) : 0}px,0)` + (g.r ? ` rotate(${mix(...g.r, q).toFixed(2)}deg)` : ''); }
  }
  if (why && (moved || wBusy)) {
    const sw = !run && track.scrollWidth - track.clientWidth, p = run ? clamp((y - whyTop) / run) : sw > 0 ? clamp(track.scrollLeft / sw) : 0;
    if (sw > 0) why.dataset.now = pns[clamp(Math.round(p * (pns.length - 1)), 0, pns.length - 1)].dataset.tone;
    if (run && moved) { track.style.transform = `translate3d(${-p * run}px,0,0)`; why.dataset.now = pns[clamp(Math.floor((p * run + vw / 2) / vw), 0, pns.length - 1)].dataset.tone; }
    if (y + vh > whyTop - 200 && y < whyTop + why.offsetHeight + 200) wBusy = stepWalk(p, dt); else { wP = null; wBusy = false; }
  }
  last = y; dirty = false; requestAnimationFrame(frame);
}
function size() { vh = innerHeight; vw = innerWidth; if (hero) { band.setAttribute('viewBox', `0 0 ${vw} ${$('.hero-s').offsetHeight}`); const s = $('.hero-s').getBoundingClientRect(), r = hy.getBoundingClientRect(); lineY = r.top - s.top + 14; } sizeWhy(); readMovers(); dirty = true; }
/* on phones the sticker steps aside while reading down, and comes back on the way up */
const join = $('.join'); let jy = scrollY; addEventListener('scroll', () => { const d = scrollY - jy; if (Math.abs(d) > 12) { join?.classList.toggle('away', d > 0 && scrollY > 200); mb.classList.toggle('away', small.matches && d > 0 && scrollY > 260 && !menu.classList.contains('open')); jy = scrollY; } }, { passive: true });
if (join) new IntersectionObserver(es => join.classList.toggle('gone', es[0].isIntersecting), { rootMargin: '0px 0px -40px 0px' }).observe($('.nxb'));
/* rows you swipe on a phone: dots show where you are */
const dots = (row, items, host) => { if (!row || !items.length) return; const b = document.createElement('div'); b.className = 'dots'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'.repeat(items.length); host ? host.append(b) : row.after(b); let on = -1; const put = () => { const m = row.scrollWidth - row.clientWidth, i = m > 0 ? Math.round(row.scrollLeft / m * (items.length - 1)) : 0; if (i !== on) { b.children[on]?.classList.remove('on'); b.children[on = i].classList.add('on'); } }; row.addEventListener('scroll', put, { passive: true }); put(); };
if (why) { dots(track, pns, $('.why-h', why)); track.addEventListener('scroll', () => dirty = true, { passive: true }); }
$$('[data-swipe]').forEach(r => dots(r, [...r.children]));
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
  const box = $('.pad-c'); pal.forEach(([n, c], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', n); b.setAttribute('aria-checked', i === 3); b.tabIndex = i === 3 ? 0 : -1; b.style.setProperty('--c', c); b.innerHTML = `<img src="/assets/v3/pad/crayon-${['navy','mist','sage','amber','sand'][i]}.webp" width="184" height="1200" alt="">`; b.onclick = () => set(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); set((i + d + pal.length) % pal.length); box.children[(i + d + pal.length) % pal.length].focus(); } }; box.append(b); });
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

/* ---- scroll bar for mouse users: a crayon that draws down a ruler. Wheel, keys and touch stay the browser's own ---- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const bar = document.createElement('div'), t = document.createElement('div'); bar.className = 'cbar'; t.className = 'cbar-t'; bar.setAttribute('aria-hidden', 'true'); bar.append(t); document.body.append(bar); R.classList.add('own-bar');
  let room = 1, max = 1, off = null; const T0 = 84, TH = 112;
  const put = () => { const p = clamp(scrollY / max); t.style.transform = `translateY(${-(T0 + p * room)}px)`; bar.style.setProperty('--f', (T0 + p * room + 14) / innerHeight); };
  const fit = () => { max = Math.max(1, R.scrollHeight - innerHeight); bar.hidden = max < 4; room = innerHeight - T0 - TH - 6; put(); };
  const to = y => scrollTo({ top: clamp(y / room) * max, behavior: 'instant' });
  bar.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); if (e.target !== t) to(e.clientY - T0 - TH / 2); off = e.clientY - scrollY / max * room; bar.setPointerCapture(e.pointerId); bar.classList.add('on'); });
  bar.addEventListener('pointermove', e => { if (off !== null) to(e.clientY - off); }); ['pointerup', 'pointercancel'].forEach(n => bar.addEventListener(n, () => { off = null; bar.classList.remove('on'); }));
  addEventListener('scroll', put, { passive: true }); addEventListener('resize', fit); new ResizeObserver(fit).observe(document.body); fit();
}

/* first two answers travel from the home page to the full form */
$('#mini')?.addEventListener('submit', e => { e.preventDefault(); const f = e.target; let d = {}; try { d = JSON.parse(sessionStorage.getItem('clarus-admission') || '{}'); } catch {} if (f.child.value.trim()) d.child = f.child.value.trim(); if (f.class.value) d.class = f.class.value; try { sessionStorage.setItem('clarus-admission', JSON.stringify(d)); sessionStorage.wiped = 1; } catch {} if (!calm) wipe.classList.add('go'); setTimeout(() => location.href = '/admissions#register', calm ? 0 : 400); });
})();
