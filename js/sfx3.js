/* sfx3.js — Clarus V3 interface sounds, synthesised in the browser (no files):
 *   thock  a soft, low click for buttons and links        tick   a tiny bright tick for hovers
 *   type   a key tap for the typed headline              chime  a gentle two-note bell when the book opens
 *   slide  a muted thump with a small bell for the photo slider
 * Silent until the visitor's first tap or key press (browsers require that); never a whoosh.
 * The speaker button in the bottom-left dock turns it off (remembered on this device). Same API as sfx.js: SFX.play(name). */
(function () {
  const KEY = 'clarus-sound';
  let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  let ctx = null, out = null, noise = null; const last = {};
  function boot() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    out = ctx.createGain(); out.gain.value = .55; out.connect(comp); comp.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); };
  function tone(type, f0, f1, t, a, peak, dec) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + a + dec * .6);
    env(g, t, a, peak, dec); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + dec + .05);
  }
  function burst(freq, q, t, peak, dec, type = 'bandpass') {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    env(g, t, .001, peak, dec); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .3); s.stop(t + dec + .05);
  }
  const SOUND = {
    thock(t) { tone('sine', 170, 58, t, .002, .5, .11); burst(2600, 1.2, t, .09, .018); },
    tick(t) { burst(3400 + Math.random() * 600, 2.2, t, .07, .012); tone('sine', 2300, 2300, t, .001, .025, .03); },
    type(t) { burst(2200 + Math.random() * 1400, 1.6, t, .1, .02); tone('triangle', 420 + Math.random() * 60, 300, t, .001, .05, .035); },
    chime(t) { tone('sine', 880, 880, t, .01, .12, 1.3); tone('sine', 1318.5, 1318.5, t + .07, .01, .09, 1.5); tone('sine', 1760, 1760, t + .07, .01, .02, .8); burst(9000, .7, t, .012, .6, 'highpass'); },
    slide(t) { tone('sine', 120, 70, t, .004, .32, .2); tone('sine', 1046.5, 1046.5, t + .05, .01, .05, .7); },
  };
  function play(n, gap = 60) {
    if (!on || !ctx || ctx.state !== 'running' || !SOUND[n]) return;
    const now = performance.now(); if (last[n] && now - last[n] < gap) return; last[n] = now;
    SOUND[n](ctx.currentTime + .005);
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (on) boot(); }, { passive: true, capture: true }));

  // what makes a sound
  addEventListener('pointerdown', e => {
    const el = e.target.closest('a, button, [role="button"]');
    if (!el || el.closest('.sfx-btn') || el.matches('[data-sfx="none"]')) return;
    play('thock');
  }, { passive: true });
  const HOVER = '.nv-links a, .nv-cta, .btn, .stc, .sl-card, .lnk, .words li';
  addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(HOVER); if (!el || el.contains(e.relatedTarget)) return;
    play('tick', 45);
  }, { passive: true });

  // the speaker button, in the dock shared with the theme switch
  function dock() { let d = document.querySelector('.dock'); if (!d) { d = document.createElement('div'); d.className = 'dock'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Display and sound controls'); document.body.appendChild(d); } return d; }
  const ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="m16 9.5 5 5m0-5-5 5"/></svg>';
  function paint(b) { b.innerHTML = on ? ICON_ON : ICON_OFF; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on'); b.title = on ? 'Sound on' : 'Sound off'; }
  function mount() {
    const end = dock(); if (end.querySelector('.sfx-btn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sfx-btn'; paint(b);
    b.addEventListener('click', () => { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} paint(b); if (on) { boot(); setTimeout(() => play('chime'), 60); } });
    end.appendChild(b);
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', mount) : mount();
  window.SFX = { play, get on() { return on; } };
})();
