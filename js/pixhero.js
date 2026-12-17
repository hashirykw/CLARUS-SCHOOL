/* ═════════ Pixel hero ═════════
   The giant CLARUS word is drawn on a canvas as short horizontal dashes that never sit still.
   Loose pixels stream in and build the word, hold (a light sweep runs through them, stray
   pixels drift past), then flow into a parent's hand holding a student's hand (sampled from
   assets/hands-px.webp), hold, and flow back into the word. Loops.
   The real letters stay in the page (transparent) for layout, fitting and screen readers.
   Pauses off-screen and in background tabs; skipped for reduced motion. */
(() => {
  const h1 = document.querySelector('.hero-word'), hw = h1 && h1.querySelector('.hw');
  if (!h1 || !hw || !window.requestAnimationFrame) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const root = document.documentElement;
  const cv = document.createElement('canvas');
  cv.className = 'hw-px'; cv.setAttribute('aria-hidden', 'true');
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const labs = ['Parent', 'Student'].map((t, i) => {
    const s = document.createElement('span');
    s.className = 'hw-lab hw-lab--' + (i ? 'r' : 'l'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<i></i>' + t; return s;
  });
  h1.append(cv, ...labs);

  const HANDS = new Image();
  HANDS.src = 'assets/hands-px.webp';
  const HAND_SPLIT = .55;            // where the two hands meet, as a share of the image width
  const DUR = { gather: 2.6, text: 6.5, toHands: 2.8, hands: 7, toText: 2.6 };
  const NEXT = { gather: 'text', text: 'toHands', toHands: 'hands', hands: 'toText', toText: 'text' };

  let W = 0, CH = 0, PAD = 0, GY = 4, TH = 2, dpr = 1;
  let N = 0, P = null;
  let T = [], H = [];                // targets: text, hands
  let handBox = null;
  let phase = 'idle', tPhase = 0, clock = 0, last = 0, running = false, started = false, visible = true;
  let colors = ['#13254A', '#1D5CD0', '#F5A300'];
  const ptr = { x: -1e4, y: -1e4, on: false };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIO = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const easeOut = k => 1 - Math.pow(1 - k, 4);

  function readColors() {
    const dark = root.dataset.theme === 'dark';
    colors = [getComputedStyle(h1).color || '#13254A', dark ? '#6FA8FF' : '#1D5CD0', '#F5A300'];
  }
  // mostly ink, a few royal-blue and amber sparks
  const pickColor = () => { const r = Math.random(); return r < .008 ? 2 : r < .03 ? 1 : 0; };

  /* ---- sample a drawn shape into dash targets ---- */
  function grid(draw) {
    const oc = document.createElement('canvas'); oc.width = Math.ceil(W); oc.height = Math.ceil(CH);
    const o = oc.getContext('2d', { willReadFrequently: true });
    draw(o);
    return o.getImageData(0, 0, oc.width, oc.height).data;
  }
  function textTargets() {
    const cs = getComputedStyle(hw), F = parseFloat(getComputedStyle(h1).fontSize);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${F}px ${cs.fontFamily}`;
    const hr = h1.getBoundingClientRect(), wr = hw.getBoundingClientRect();
    let L = parseFloat(cs.lineHeight); if (!(L > 0)) L = F * .78;
    const data = grid(o => {
      o.font = font; o.textBaseline = 'alphabetic'; o.fillStyle = '#000';
      const m = o.measureText('CLARUS');
      const A = m.fontBoundingBoxAscent || F * .92, D = m.fontBoundingBoxDescent || F * .26;
      const base = PAD + (wr.top - hr.top) + parseFloat(cs.paddingTop || 0) + (L - (A + D)) / 2 + A;
      [...hw.children].forEach(s => o.fillText(s.textContent, s.getBoundingClientRect().left - hr.left, base));
    });
    const out = [], gx = GY * 1.1, w = Math.ceil(W);
    for (let y = GY / 2; y < CH; y += GY) {
      const row = Math.round(y) * w;
      let x = 0;
      while (x < W) {
        if (data[(row + Math.round(x)) * 4 + 3] > 110) {
          let e = x; while (e < W && data[(row + Math.round(e)) * 4 + 3] > 110) e += 1;
          let s = x;   // break the run into dashes of varied length, like a scan line
          while (s < e - 1) {
            const len = Math.min(e - s, gx * rnd(1.1, 3.6));
            out.push({ x: s, y, w: Math.max(1.2, len - gx * .18), h: TH, a: rnd(.86, 1), c: pickColor() });
            s += len + gx * rnd(.28, .5);
          }
          x = e + 1;
        } else x += 1;
      }
    }
    return out;
  }
  function handTargets() {
    if (!HANDS.complete || !HANDS.naturalWidth) return [];
    const ar = HANDS.naturalWidth / HANDS.naturalHeight, Hb = CH - PAD * 2;
    // the hands sit in the word's band, a little taller than the letters
    let hh = Hb * (W < 700 ? 1.22 : 1.04), ww = hh * ar;
    if (ww > W * .98) { ww = W * .98; hh = ww / ar; }
    const x0 = (W - ww) / 2, y0 = PAD + (Hb - hh) / 2;
    handBox = { x0, y0, ww, hh, split: x0 + ww * HAND_SPLIT };
    const data = grid(o => { o.fillStyle = '#fff'; o.fillRect(0, 0, W, CH); o.drawImage(HANDS, x0, y0, ww, hh); });
    // a finer grid than the word: small pixel-dashes sized by the shading
    const hg = clamp(hh / 88, 2, 5.2), gx = hg * 1.15, th = Math.max(1, hg * .62);
    const out = [], w = Math.ceil(W);
    for (let y = Math.max(0, y0) + hg / 2; y < Math.min(CH, y0 + hh); y += hg) {
      const row = Math.round(y) * w;
      for (let x = Math.max(0, x0) + gx / 2; x < Math.min(W, x0 + ww); x += gx) {
        const i = (row + Math.round(x)) * 4;
        const u = (x - x0) / ww, fade = clamp(Math.min(u, 1 - u) / .14);   // forearms fade out at both ends
        const d = (1 - (data[i] + data[i + 1] + data[i + 2]) / 765) * fade;
        if (d < .06 || Math.random() > d * 3) continue;
        const len = gx * (.45 + d);
        out.push({ x: x - len / 2, y, w: len, h: th, a: .3 + .7 * d, c: pickColor(), g: x < handBox.split ? -1 : 1 });
      }
    }
    return out;
  }

  /* ---- particles ---- */
  const FIELDS = ['x', 'y', 'w', 'h', 'a', 'sx', 'sy', 'sw', 'sh', 'sa', 'dl', 'ar', 'ph', 'ox', 'oy', 'c', 'cc', 'ti', 'hi', 'tv', 'hv', 'dy', 'sp'];
  function alloc(n) {
    P = {}; FIELDS.forEach(f => P[f] = new Float32Array(n)); N = n;
    for (let i = 0; i < n; i++) {
      P.ph[i] = Math.random() * 6.283; P.ar[i] = rnd(-1, 1); P.a[i] = 0;
      P.dy[i] = Math.random(); P.sp[i] = rnd(14, 46);       // drifting-pixel lane and speed
    }
  }
  // each particle gets a text target and a hand target, both sorted left to right, so every
  // dash travels a short way; particles left over drift loose as stray pixels or stay hidden
  function assign() {
    const key = t => t.x + Math.random() * GY * 6;
    T.forEach(t => t.k = key(t)); H.forEach(t => t.k = key(t));
    T.sort((a, b) => a.k - b.k); H.sort((a, b) => a.k - b.k);
    const n = Math.max(T.length, H.length, 1);
    if (!P || N !== n) alloc(n);
    let lt = -1, lh = -1;
    for (let i = 0; i < n; i++) {
      const ti = T.length ? Math.floor(i * T.length / n) : -1, hi = H.length ? Math.floor(i * H.length / n) : -1;
      P.ti[i] = ti; P.hi[i] = hi;
      P.tv[i] = ti >= 0 && ti !== lt ? 1 : 0; P.hv[i] = hi >= 0 && hi !== lh ? 1 : 0;
      lt = ti; lh = hi;
      P.c[i] = ((ti >= 0 ? T[ti] : H[hi]) || { c: 0 }).c;
    }
  }
  // writes where particle i is heading into dX, dY, dW, dH, dA (no allocation per frame)
  let dX = 0, dY = 0, dW = 0, dH = 0, dA = 0, curSep = 0;
  const NONE = { x: 0, y: 0, w: 0, h: 0, a: 0, g: 0 };
  function dest(i, set) {
    const isT = set === 'T', k = isT ? P.ti[i] : P.hi[i], vis = isT ? P.tv[i] : P.hv[i];
    if (!vis) {
      if (i % 9 === 0) {   // a stray pixel drifting through the band
        const span = W + 120;
        dX = ((P.ph[i] / 6.283) * span + clock * P.sp[i]) % span - 60;
        dY = PAD * .4 + P.dy[i] * (CH - PAD * .8); dW = GY * (.5 + (i % 5) * .35); dH = TH * .8;
        dA = .1 + .06 * Math.sin(clock * 1.7 + P.ph[i]);
      } else { const d = (isT ? T : H)[k] || NONE; dX = d.x; dY = d.y; dW = d.w; dH = d.h || TH; dA = 0; }
      return;
    }
    const d = (isT ? T : H)[k] || NONE;
    dX = d.x + (!isT && d.g ? d.g * curSep : 0);   // the two hands drift together into the clasp
    dY = d.y; dW = d.w; dH = d.h; dA = d.a;
  }
  // gap between the two hands: starts apart, closes as they meet
  function sep(t) {
    if (phase !== 'toHands' && phase !== 'hands') return 0;
    const s = clamp((t - (phase === 'toHands' ? tPhase : tPhase - DUR.toHands) - 1.4) / 2.4);
    return W * .04 * (1 - easeOut(s));
  }
  function begin(name) {
    phase = name; tPhase = clock; curSep = sep(clock);
    if (name !== 'gather' && name !== 'toHands' && name !== 'toText') return;
    const set = name === 'toHands' ? 'H' : 'T';
    for (let i = 0; i < N; i++) {
      dest(i, set); const tx = dX, ty = dY;
      if (name === 'gather') {   // loose pixels stream in from the left
        P.sx[i] = tx - rnd(.15, .7) * W; P.sy[i] = ty + rnd(-1, 1) * CH * .35; P.sw[i] = 0; P.sh[i] = TH; P.sa[i] = 0;
      } else { P.sx[i] = P.x[i]; P.sy[i] = P.y[i]; P.sw[i] = P.w[i]; P.sh[i] = P.h[i]; P.sa[i] = P.a[i]; }
      P.dl[i] = clamp(tx / W) * .8 + rnd(0, .45);   // a left-to-right build, loosened with randomness
    }
  }

  let glitch = { t: -9, y: 0, h: 0 };
  function step(dt) {
    clock += dt;
    if (phase !== 'idle' && clock - tPhase > DUR[phase]) begin(NEXT[phase]);
    const t = clock, e2 = clock - tPhase;
    const tween = phase === 'gather' || phase === 'toHands' || phase === 'toText';
    const set = phase === 'toHands' || phase === 'hands' ? 'H' : 'T';
    const D = phase === 'gather' ? 1.5 : 1.45;
    if (!tween && t - glitch.t > rnd(2.4, 3.6)) glitch = { t, y: rnd(PAD, CH - PAD), h: GY * rnd(1.5, 4) };
    const gOn = t - glitch.t < .3;
    // a soft light sweep keeps running through the held image
    const sweepX = tween ? -1e4 : ((e2 * W / 3.4) % (W * 1.7)) - W * .35, SW = Math.max(60, W * .07);
    const R = Math.max(60, CH * .45), R2 = R * R;
    curSep = sep(t);
    for (let i = 0; i < N; i++) {
      dest(i, set);
      let x, y, w, h, a;
      if (tween) {
        const k = clamp((e2 - P.dl[i]) / D), e = phase === 'gather' ? easeOut(k) : easeIO(k), arc = Math.sin(Math.PI * k);
        x = P.sx[i] + (dX - P.sx[i]) * e;
        y = P.sy[i] + (dY - P.sy[i]) * e + arc * P.ar[i] * GY * 4;
        w = P.sw[i] + (dW - P.sw[i]) * e + arc * Math.min(42, Math.abs(dX - P.sx[i]) * .16);   // streak in flight
        h = P.sh[i] + (dH - P.sh[i]) * e;
        a = (P.sa[i] + (dA - P.sa[i]) * e) * (1 - arc * .35);
      } else {
        x = dX + Math.sin(t * 1.2 + P.ph[i]) * GY * .14; y = dY; w = dW; h = dH;
        a = dA * (.9 + .1 * Math.sin(t * 2.1 + P.ph[i] * 3));
        if (gOn && Math.abs(dY - glitch.y) < glitch.h) x += Math.sin(dY * .9 + t * 40) * GY * 1.6;
      }
      // light sweep: pixels in the band nudge right, stretch a little and glow royal blue
      let cc = P.c[i];
      const sd = x - sweepX;
      if (sd > -SW && sd < SW && a > .05) {
        const k = 1 - Math.abs(sd) / SW;
        x += k * k * GY * 1.1; w *= 1 + k * .35;
        if (k > .55 && cc === 0) cc = 1;
      }
      // the pointer gently parts the dashes
      let tx = 0, ty = 0;
      if (ptr.on) {
        const ddx = x + w / 2 - ptr.x, ddy = y - ptr.y, q = ddx * ddx + ddy * ddy;
        if (q < R2) { const l = Math.sqrt(q) || 1, f = Math.pow(1 - l / R, 2) * GY * 4.5; tx = ddx / l * f; ty = ddy / l * f * .6; }
      }
      P.ox[i] += (tx - P.ox[i]) * .14; P.oy[i] += (ty - P.oy[i]) * .14;
      P.x[i] = x; P.y[i] = y; P.w[i] = w; P.h[i] = h; P.a[i] = a; P.cc[i] = cc;
    }
    const lab = phase === 'hands' ? clamp((e2 - .3) / .8) * (1 - clamp((e2 - DUR.hands + .8) / .6))
      : phase === 'toHands' ? clamp((e2 - DUR.toHands + .3) / .8) : 0;
    labs.forEach(l => { l.style.opacity = lab.toFixed(3); l.style.translate = `0 ${((1 - lab) * 6).toFixed(1)}px`; });
  }

  const B = 4; // alpha buckets per colour
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, CH);
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = colors[c];
      for (let b = 0; b < B; b++) {
        const lo = b / B, hi = (b + 1) / B;
        let any = false;
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (P.cc[i] !== c) continue;
          const a = P.a[i]; if (a <= lo || a > hi || a < .02) continue;
          const w = P.w[i]; if (w < .6) continue;
          ctx.rect(P.x[i] + P.ox[i], P.y[i] + P.oy[i] - P.h[i] / 2, w, P.h[i]); any = true;
        }
        if (any) { ctx.globalAlpha = (lo + hi) / 2; ctx.fill(); }
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    step(dt); draw();
    requestAnimationFrame(loop);
  }
  function play() {
    const want = started && visible && !document.hidden;
    if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    else if (!want) running = false;
  }

  /* ---- layout ---- */
  function layout() {
    const r = h1.getBoundingClientRect();
    W = h1.clientWidth; const Hb = r.height;
    PAD = Math.round(Hb * (W < 700 ? .32 : .2)); CH = Hb + PAD * 2;
    const F = parseFloat(getComputedStyle(h1).fontSize) || 100;
    GY = Math.max(2.6, F * .025); TH = Math.max(1, GY * .44);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr);
    cv.style.top = -PAD + 'px'; cv.style.height = CH + 'px';
    T = textTargets(); H = handTargets();
    assign();
    if (handBox) {   // labels at the end of each forearm, or above/below the hands where there is no room
      const { x0, y0, ww, hh } = handBox, side = x0 > 120;
      const l = labs[0].style, r = labs[1].style;
      if (side) {
        l.left = 'auto'; l.right = (W - x0 + 10) + 'px'; l.top = (y0 - PAD + hh * .2 - 6) + 'px';
        r.right = 'auto'; r.left = (x0 + ww + 10) + 'px'; r.top = (y0 - PAD + hh * .45 - 6) + 'px';
      } else {
        // the image has empty corners: under the parent's forearm (bottom left), above the student's arm (top right)
        l.right = 'auto'; l.left = (x0 + ww * .02) + 'px'; l.top = (y0 - PAD + hh * .7) + 'px';
        r.left = 'auto'; r.right = (W - x0 - ww * .98) + 'px'; r.top = (y0 - PAD + hh * .1) + 'px';
      }
    }
    return T.length > 0;
  }
  function snap() {   // after a resize, jump straight to where the current phase is heading
    const set = phase === 'toHands' || phase === 'hands' ? 'H' : 'T';
    curSep = sep(clock);
    for (let i = 0; i < N; i++) { dest(i, set); P.x[i] = dX; P.y[i] = dY; P.w[i] = dW; P.h[i] = dH; P.a[i] = dA; P.cc[i] = P.c[i]; }
    if (phase === 'gather' || phase === 'toText') { phase = 'text'; tPhase = clock; }
    if (phase === 'toHands') { phase = 'hands'; tPhase = clock - DUR.toHands; }
  }

  function start() {
    if (started) return;
    if (!layout()) { cv.remove(); labs.forEach(l => l.remove()); return; }   // fonts failed: keep the plain word
    readColors();
    h1.classList.add('is-px');
    started = true; begin('gather'); play();
  }

  const fontsReady = document.fonts ? document.fonts.ready.then(() => document.fonts.load(`700 100px "Clarus Serif"`)).catch(() => 0) : Promise.resolve();
  const imgReady = new Promise(r => { if (HANDS.complete) r(); else { HANDS.onload = r; HANDS.onerror = r; } });
  const heroReady = new Promise(r => { if (window.__clarusHero) r(); else addEventListener('clarus:hero', r, { once: true }); });
  Promise.all([fontsReady, imgReady, heroReady]).then(() => requestAnimationFrame(start));

  let rt;
  new ResizeObserver(() => {
    if (!started) return;
    clearTimeout(rt);
    rt = setTimeout(() => { if (layout()) { snap(); draw(); } }, 160);
  }).observe(h1);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; play(); }, { rootMargin: '80px' }).observe(h1);
  document.addEventListener('visibilitychange', play);
  new MutationObserver(() => { readColors(); if (started && !running) draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // test hook: ?pxdebug lets a script step the clock frame by frame
  if (/[?&]pxdebug/.test(location.search)) window.__pxStep = (sec, fps = 30) => { running = false; for (let k = 0; k < Math.round(sec * fps); k++) step(1 / fps); draw(); return phase; };

  const hero = h1.closest('.hero') || h1;
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = cv.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { ptr.on = false; });
})();
