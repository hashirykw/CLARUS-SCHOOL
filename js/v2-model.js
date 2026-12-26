/* v2-model.js — the school's 3D campus models on the inner pages. Each one loads only when it is near the screen. */
import { campusLive } from './campus3d.js';
const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
document.querySelectorAll('.ph-cv').forEach((cv, i) => {
  const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect();
    idle(async () => { try { await campusLive(cv, cv.dataset.kind, { start: { junior: -.5, senior: 2.2, peak: .6 }[cv.dataset.kind], speed: .9 }); cv.classList.add('in'); } catch (e) { cv.classList.add('off'); console.warn('3D model unavailable', e); } }, { timeout: 1200 }); }, { rootMargin: '60% 0px' });
  io.observe(cv);
});
