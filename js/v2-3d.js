/* v2-3d.js — the 3D parts of V2, from the school's own models:
   Clarus Steps (js/campus3d.js), one model per step, only the step on screen is drawn;
   the four events (js/objects3d.js), each a turntable rendered once and played back as a sprite. */
import { campusLive } from './campus3d.js';
const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
const near = (el, fn) => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); idle(fn, { timeout: 1500 }); } }, { rootMargin: '120% 0px' }); io.observe(el); };

near(document.querySelector('.steps3'), async () => {
  for (const [i, cv] of [...document.querySelectorAll('.sp-cv')].entries()) {
    try { await campusLive(cv, cv.dataset.kind, { start: [-.5, 2.2, .6][i], speed: [1, .85, .9][i] }); }
    catch (e) { console.warn('3D model unavailable', e); }
  }
});

near(document.querySelector('.week'), async () => {
  try {
    const o = await import('./objects3d.js');
    const urls = await o.eventStills();   // flask, trophy, stage, palette
    const pop = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('pop'); pop.unobserve(e.target); } }), { threshold: .3 });
    document.querySelectorAll('.ev[data-ev]').forEach((card, i) => {
      if (!urls[i]) return;
      const d = document.createElement('i'); d.className = 'ev-3d'; d.setAttribute('aria-hidden', 'true');
      d.style.backgroundImage = `url(${urls[i]})`;
      card.querySelector('.ev-obj').append(d); o.spinSprite(d); pop.observe(card);
    });
  } catch (e) { console.warn('3D objects unavailable', e); }
});
