/* v2-3d.js — Clarus Steps in V2: the school's own 3D campus models (js/campus3d.js), one per step.
   Each model assembles and turns slowly; only the step on screen is drawn (the others sit off to the side). */
import { campusLive } from './campus3d.js';
const cvs = [...document.querySelectorAll('.sp-cv')];
const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
let started = false;
const start = async () => {
  if (started) return; started = true;
  for (const [i, cv] of cvs.entries()) {
    try { await campusLive(cv, cv.dataset.kind, { start: [-.5, 2.2, .6][i], speed: [1, .85, .9][i] }); }
    catch (e) { console.warn('3D model unavailable', e); }
  }
};
// begin building once the visitor is nearing the section
const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); idle(start, { timeout: 1500 }); } }, { rootMargin: '120% 0px' });
io.observe(document.querySelector('.steps3'));
