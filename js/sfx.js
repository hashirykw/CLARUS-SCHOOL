/* sfx.js — quiet interface sounds for every Clarus page.
 * Six short recorded sounds (Kenney "Interface Sounds", CC0), cleaned and levelled into assets/sfx/:
 *   tap    buttons and links        tick   options, toggles, accordion rows
 *   open   a card opens a pop-up    close  the pop-up closes
 *   panel  a dropdown or the menu   done   a form is sent
 * Nothing plays until the visitor's first tap or key press (browsers require that), nothing plays on hover
 * or scroll, and the speaker button in the navbar turns it all off (remembered on this device).
 * Other scripts can call window.SFX.play('done') etc. */
(function () {
  const KEY = 'clarus-sound';
  const BASE = '/assets/sfx/';
  const GAIN = { tap: .32, tick: .45, open: .7, close: .55, panel: .55, done: .65 };
  let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  let ctx = null, out = null; const buf = {}, last = {};

  function boot() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = .6; out.connect(ctx.destination);
    Object.keys(GAIN).forEach(n => fetch(BASE + n + '.mp3').then(r => r.arrayBuffer())
      .then(a => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).then(b => { buf[n] = b; }).catch(() => {}));
  }
  function play(n) {
    if (!on || !ctx || !buf[n] || ctx.state !== 'running') return;
    const t = performance.now(); if (last[n] && t - last[n] < 70) return; last[n] = t;   // no machine-gun repeats
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n]; s.playbackRate.value = 1 + (Math.random() - .5) * .03;            // a hair of variation, like a real object
    g.gain.value = GAIN[n]; s.connect(g); g.connect(out); s.start();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (on) boot(); }, { passive: true, capture: true }));

  /* ── what makes a sound ── */
  // pop-ups: pop.js calls SFX.play('open') and SFX.play('close') itself

  addEventListener('pointerdown', e => {
    const el = e.target.closest('a, button, summary, [role="option"], .poppable, .csel-btn');
    if (!el || el.closest('.sfx-btn')) return;
    if (el.matches('.poppable, [data-pop]')) return;                       // the pop-up's own glass note covers it
    if (el.matches('.dd-btn, #menu-btn, .csel-btn')) return play('panel');
    if (el.matches('summary, [role="option"]')) return play('tick');
    play('tap');
  }, { passive: true });
  addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = document.activeElement; if (!el || el === document.body) return;
    if (el.matches('summary')) play('tick'); else if (el.matches('.dd-btn, #menu-btn, .csel-btn')) play('panel');
  });
  addEventListener('submit', () => play('done'), true);

  /* ── the speaker button, in the floating dock at the bottom-left (shared with the theme switch) ── */
  function dock() { let d = document.querySelector('.dock'); if (!d) { d = document.createElement('div'); d.className = 'dock'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Display and sound controls'); document.body.appendChild(d); } return d; }
  const ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="m16 9.5 5 5m0-5-5 5"/></svg>';
  function paint(b) { b.innerHTML = on ? ICON_ON : ICON_OFF; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on'); b.title = on ? 'Sound on' : 'Sound off'; }
  function mount() {
    const end = dock(); if (end.querySelector('.sfx-btn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sfx-btn'; paint(b);
    b.addEventListener('click', () => { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} paint(b); if (on) { boot(); setTimeout(() => play('tick'), 60); } });
    end.appendChild(b);
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', mount) : mount();

  window.SFX = { play, get on() { return on; } };
})();
