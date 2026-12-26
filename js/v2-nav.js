/* v2-nav.js — the dropdown menus of Clarus V2, shared by the home page and every inner page.
   Mouse: open on hover (CSS). Keyboard: Tab, or the down arrow. Touch: the first tap opens the menu, the second follows the link. */
(function () {
'use strict';
const items = [...document.querySelectorAll('.nv-i')];
const set = (it, o) => { it.classList.toggle('open', o); it.firstElementChild.setAttribute('aria-expanded', String(o)); };
const closeAll = x => items.forEach(i => i !== x && set(i, false));
items.forEach(it => {
  const a = it.firstElementChild, dd = it.querySelector('.nv-dd'); let t = 0, touch = false;
  it.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(t); closeAll(it); set(it, true); fit(); });
  it.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; t = setTimeout(() => set(it, false), 140); });
  a.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
  a.addEventListener('click', e => { if (touch && !it.classList.contains('open')) { e.preventDefault(); closeAll(it); set(it, true); fit(); } });
  it.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { closeAll(it); set(it, true); fit(); } });
  it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget)) set(it, false); });
  it.addEventListener('keydown', e => { const ls = [...dd.querySelectorAll('a')], k = ls.indexOf(document.activeElement);
    if (e.key === 'Escape') { set(it, false); a.focus(); set(it, false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); set(it, true); ls[(k + 1) % ls.length].focus(); }
    else if (e.key === 'ArrowUp' && k > -1) { e.preventDefault(); (k ? ls[k - 1] : a).focus(); } });
  const fit = () => { dd.style.setProperty('--dx', '0px'); const r = dd.getBoundingClientRect(), over = Math.max(0, r.right - innerWidth + 14), under = Math.max(0, 14 - r.left); dd.style.setProperty('--dx', under - over + 'px'); };
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('.nv-i')) closeAll(); });
// the phone menu: one group open at a time
const gs = [...document.querySelectorAll('.np-g')];
gs.forEach(g => g.addEventListener('toggle', () => { if (g.open) gs.forEach(x => x !== g && (x.open = false)); }));
})();
