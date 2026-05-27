/* ─────────────────────────────────────────────
   hero.js — particle title · starfield · music
   ───────────────────────────────────────────── */

(() => {
  const wrap = document.querySelector('.hero__name-wrap');
  const canvas = document.querySelector('.hero__name-canvas');
  const sky = document.querySelector('.hero__sky');
  const hero = document.querySelector('.hero');
  if (!wrap || !canvas || !sky || !hero) return;

  const ctx = canvas.getContext('2d');
  const skyCtx = sky.getContext('2d');

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const text = (wrap.dataset.text || 'Yiting Zhai').trim();

  let particles = [];
  let stars = [];
  let mouse = { x: -9999, y: -9999, over: false };

  /* ───────── particle TEXT ───────── */

  function sizeCanvas() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    return { w, h };
  }

  function buildParticles() {
    const { w, h } = sizeCanvas();
    if (w < 10 || h < 10) return;

    // Off-screen rasterize
    const off = document.createElement('canvas');
    off.width = Math.floor(w * dpr);
    off.height = Math.floor(h * dpr);
    const octx = off.getContext('2d');
    octx.scale(dpr, dpr);

    // Pick a font-size that fits width gracefully
    let fontSize = Math.min(h * 0.92, w * 0.16);
    octx.fillStyle = '#000';
    octx.textBaseline = 'middle';
    octx.textAlign = 'left';

    const fontStack = `'Fraunces', Georgia, 'Times New Roman', serif`;
    // Shrink to fit if needed
    for (let i = 0; i < 6; i++) {
      octx.font = `600 ${fontSize}px ${fontStack}`;
      if (octx.measureText(text).width <= w * 0.96) break;
      fontSize *= 0.92;
    }
    octx.font = `600 ${fontSize}px ${fontStack}`;
    octx.fillText(text, 0, h / 2);

    const img = octx.getImageData(0, 0, off.width, off.height);
    // ~4-logical-pixel spacing
    const step = Math.max(2, Math.round(fontSize / 24)) * dpr;

    const next = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const i = (y * off.width + x) * 4;
        if (img.data[i + 3] > 120) {
          const tx = x / dpr;
          const ty = y / dpr;
          const jx = (Math.random() - 0.5) * (step / dpr) * 0.5;
          const jy = (Math.random() - 0.5) * (step / dpr) * 0.5;
          const accent = Math.random() < 0.12;
          next.push({
            tx: tx + jx, ty: ty + jy,
            x: tx + (Math.random() - 0.5) * w * 0.6,
            y: ty + (Math.random() - 0.5) * h * 1.4,
            vx: 0, vy: 0,
            r: accent ? (1.6 + Math.random() * 1.0) : (1.1 + Math.random() * 0.8),
            hue: accent ? (260 + Math.random() * 28) : 252,
            sat: accent ? 70 : 50,
            light: accent ? (58 + Math.random() * 12) : (14 + Math.random() * 12),
            life: Math.random() * Math.PI * 2,
            k: 0.085 + Math.random() * 0.03,
            wobble: 0.16 + Math.random() * 0.22
          });
        }
      }
    }
    particles = next;
  }

  function drawText() {
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.clearRect(0, 0, w, h);

    const radius = 95;
    const r2 = radius * radius;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // spring toward target
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      p.vx += dx * p.k;
      p.vy += dy * p.k;

      // mouse repulsion — soft quadratic falloff
      if (mouse.over) {
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const d2 = mdx * mdx + mdy * mdy;
        if (d2 < r2 && d2 > 0.25) {
          const d = Math.sqrt(d2);
          const t = 1 - d / radius;
          const force = t * t * 5.2;
          p.vx += (mdx / d) * force;
          p.vy += (mdy / d) * force;
        }
      }

      // damping
      p.vx *= 0.76;
      p.vy *= 0.76;
      p.x += p.vx;
      p.y += p.vy;

      // gentle idle wobble (only when settled)
      p.life += 0.014;
      const settled = Math.abs(dx) < 1.2 && Math.abs(dy) < 1.2;
      const wx = settled ? Math.sin(p.life + p.tx * 0.05) * p.wobble : 0;
      const wy = settled ? Math.cos(p.life * 0.9 + p.ty * 0.05) * p.wobble : 0;

      // alpha — twinkle when settled, fade slightly when far from target
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(0, 1 - dist / 320);
      const a = (0.88 + Math.sin(p.life * 1.4) * 0.10) * (0.6 + 0.4 * reach);

      ctx.fillStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x + wx, p.y + wy, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(drawText);
  }

  /* ───────── starfield BG ───────── */

  function sizeSky() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    sky.width = Math.max(1, Math.floor(w * dpr));
    sky.height = Math.max(1, Math.floor(h * dpr));
    sky.style.width = w + 'px';
    sky.style.height = h + 'px';
    skyCtx.setTransform(1, 0, 0, 1, 0, 0);
    skyCtx.scale(dpr, dpr);
    return { w, h };
  }

  function buildStars() {
    const { w, h } = sizeSky();
    const count = Math.min(180, Math.max(60, Math.floor((w * h) / 11000)));
    stars = [];
    for (let i = 0; i < count; i++) {
      const big = Math.random() < 0.08;
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: big ? (1.6 + Math.random() * 1.0) : (0.5 + Math.random() * 0.9),
        hue: 250 + Math.random() * 30,
        sat: 30 + Math.random() * 35,
        light: 55 + Math.random() * 25,
        phase: Math.random() * Math.PI * 2,
        speed: 0.0025 + Math.random() * 0.008,
        drift: (Math.random() - 0.5) * 0.05,
        amp: 0.18 + Math.random() * 0.24
      });
    }
  }

  function drawSky() {
    const w = sky.width / dpr;
    const h = sky.height / dpr;
    skyCtx.clearRect(0, 0, w, h);

    // very faint connection lines between close stars — gives depth
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      s.y += s.drift;
      if (s.y < -5) s.y = h + 5;
      if (s.y > h + 5) s.y = -5;

      const a = 0.22 + Math.sin(s.phase) * s.amp;
      skyCtx.fillStyle = `hsla(${s.hue}, ${s.sat}%, ${s.light}%, ${Math.max(0, a)})`;
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();
    }
  }

  function tickSky() {
    drawSky();
    requestAnimationFrame(tickSky);
  }

  /* ───────── MUSIC BOX (Debussy-ish bells) ───────── */

  const musicBox = {
    actx: null,
    masterOut: null,
    wetIn: null,
    pad: null,
    enabled: false,
    started: false,
    // Whole-tone + pentatonic blend: floats together harmoniously
    notes: [
      392.00, 440.00, 493.88, 523.25, 587.33,
      659.25, 739.99, 830.61, 880.00, 987.77,
      1046.50, 1174.66, 1318.51
    ],
    lastT: 0,
    lastIdx: -1,

    ensure() {
      if (this.actx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.actx = new AC();

      this.masterOut = this.actx.createGain();
      this.masterOut.gain.value = 0.0001;
      this.masterOut.connect(this.actx.destination);

      // shared shimmer delay
      const delay = this.actx.createDelay(2);
      delay.delayTime.value = 0.42;
      const feedback = this.actx.createGain();
      feedback.gain.value = 0.36;
      const wet = this.actx.createGain();
      wet.gain.value = 0.42;
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.masterOut);

      this.wetIn = this.actx.createGain();
      this.wetIn.gain.value = 0.55;
      this.wetIn.connect(delay);
    },

    fadeMaster(target, seconds = 1.6) {
      if (!this.actx) return;
      const t = this.actx.currentTime;
      const g = this.masterOut.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(Math.max(g.value, 0.0001), t);
      g.exponentialRampToValueAtTime(Math.max(target, 0.0001), t + seconds);
    },

    enable() {
      this.ensure();
      if (!this.actx) return;
      if (this.actx.state === 'suspended') this.actx.resume();
      this.enabled = true;
      this.fadeMaster(0.6, 1.4);
      this.startPad();
    },

    disable() {
      this.enabled = false;
      this.fadeMaster(0.0001, 1.8);
    },

    /* ── soft ambient pad: 3 detuned sines + slow LFO ── */
    startPad() {
      if (!this.actx || this.pad) return;
      const a = this.actx;
      const t = a.currentTime;

      const padGain = a.createGain();
      padGain.gain.value = 0;
      padGain.gain.setValueAtTime(0, t);
      padGain.gain.linearRampToValueAtTime(0.08, t + 4);

      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      lp.Q.value = 0.6;

      const freqs = [110, 164.81, 220, 277.18]; // A2, E3, A3, C#4
      const oscs = [];
      const oscGains = [];
      for (let i = 0; i < freqs.length; i++) {
        const o = a.createOscillator();
        o.type = 'sine';
        o.frequency.value = freqs[i] * (1 + (Math.random() - 0.5) * 0.005);

        // very slow gain LFO so voices fade in & out independently
        const lfo = a.createOscillator();
        lfo.frequency.value = 0.04 + Math.random() * 0.06;
        const lfoGain = a.createGain();
        lfoGain.gain.value = 0.4 + Math.random() * 0.3;
        lfo.connect(lfoGain);

        const og = a.createGain();
        og.gain.value = 0.25;
        lfoGain.connect(og.gain);

        o.connect(og);
        og.connect(lp);
        o.start();
        lfo.start();

        oscs.push(o);
        oscGains.push(og);
      }

      // filter LFO for slow opening
      const fLfo = a.createOscillator();
      fLfo.frequency.value = 0.03;
      const fLfoGain = a.createGain();
      fLfoGain.gain.value = 400;
      fLfo.connect(fLfoGain);
      fLfoGain.connect(lp.frequency);
      fLfo.start();

      lp.connect(padGain);
      padGain.connect(this.masterOut);

      this.pad = { padGain, oscs };
    },

    trigger(forceFreq) {
      if (!this.enabled || !this.actx) return;
      const now = performance.now();
      if (now - this.lastT < 240) return;
      this.lastT = now;

      const a = this.actx;
      const t = a.currentTime;

      // Pick a note — avoid immediate repeat
      let idx;
      do { idx = Math.floor(Math.random() * this.notes.length); }
      while (idx === this.lastIdx && this.notes.length > 1);
      this.lastIdx = idx;
      const freq = forceFreq || this.notes[idx];

      // Fundamental
      const o1 = a.createOscillator();
      o1.type = 'sine';
      o1.frequency.value = freq;

      // Inharmonic upper partials → music-box "tine" character
      const o2 = a.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = freq * 3.01;

      const o3 = a.createOscillator();
      o3.type = 'sine';
      o3.frequency.value = freq * 5.42;

      const g1 = a.createGain();
      g1.gain.setValueAtTime(0, t);
      g1.gain.linearRampToValueAtTime(0.18, t + 0.004);
      g1.gain.exponentialRampToValueAtTime(0.001, t + 1.9);

      const g2 = a.createGain();
      g2.gain.setValueAtTime(0, t);
      g2.gain.linearRampToValueAtTime(0.075, t + 0.002);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

      const g3 = a.createGain();
      g3.gain.setValueAtTime(0, t);
      g3.gain.linearRampToValueAtTime(0.028, t + 0.002);
      g3.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      // tame upper end
      const hp = a.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 220;

      o1.connect(g1);
      o2.connect(g2);
      o3.connect(g3);

      g1.connect(hp);
      g2.connect(hp);
      g3.connect(hp);
      hp.connect(this.masterOut);
      hp.connect(this.wetIn);

      o1.start(t);
      o2.start(t);
      o3.start(t);
      o1.stop(t + 2.0);
      o2.stop(t + 0.9);
      o3.stop(t + 0.55);
    }
  };

  /* ───────── EVENTS ───────── */

  let lastMoveSample = { x: 0, y: 0 };
  wrap.addEventListener('mousemove', (e) => {
    const r = wrap.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.over = true;
    hero.classList.add('is-touched');

    // only trigger on meaningful movement
    const dx = mouse.x - lastMoveSample.x;
    const dy = mouse.y - lastMoveSample.y;
    if (dx * dx + dy * dy > 36) {
      musicBox.trigger();
      lastMoveSample.x = mouse.x;
      lastMoveSample.y = mouse.y;
    }
  });

  wrap.addEventListener('mouseleave', () => {
    mouse.over = false;
    mouse.x = mouse.y = -9999;
  });

  wrap.addEventListener('touchmove', (e) => {
    if (!e.touches.length) return;
    const r = wrap.getBoundingClientRect();
    mouse.x = e.touches[0].clientX - r.left;
    mouse.y = e.touches[0].clientY - r.top;
    mouse.over = true;
    hero.classList.add('is-touched');
    musicBox.trigger();
  }, { passive: true });
  wrap.addEventListener('touchend', () => { mouse.over = false; });

  // Audio toggle
  const toggleBtn = document.getElementById('audio-toggle');
  const audioIcon = document.getElementById('audio-icon');
  const audioLabel = document.getElementById('audio-label');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (!musicBox.enabled) {
        musicBox.enable();
        toggleBtn.classList.add('is-on');
        if (audioIcon) audioIcon.textContent = '♫';
        if (audioLabel) audioLabel.textContent = 'sound on · hover the name';
        // little welcome chord
        setTimeout(() => musicBox.trigger(523.25), 120);
        setTimeout(() => musicBox.trigger(659.25), 360);
        setTimeout(() => musicBox.trigger(987.77), 620);
      } else {
        musicBox.disable();
        toggleBtn.classList.remove('is-on');
        if (audioIcon) audioIcon.textContent = '♪';
        if (audioLabel) audioLabel.textContent = 'enable sound';
      }
    });
  }

  // Pause audio when tab hidden
  document.addEventListener('visibilitychange', () => {
    if (!musicBox.actx) return;
    if (document.hidden) musicBox.fadeMaster(0.0001, 0.8);
    else if (musicBox.enabled) musicBox.fadeMaster(0.6, 1.2);
  });

  // Resize
  let rzT = null;
  window.addEventListener('resize', () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      buildParticles();
      buildStars();
    }, 220);
  });

  /* ───────── BOOT ───────── */

  function start() {
    buildParticles();
    buildStars();
    drawText();
    tickSky();
  }

  async function ensureFontsThenStart() {
    // Explicitly load — Google Fonts CSS doesn't fetch the file until used,
    // and our hero <h1> is visually-hidden (no glyphs needed), so canvas
    // would otherwise fall back to system serif.
    if (document.fonts && document.fonts.load) {
      try {
        await Promise.all([
          document.fonts.load("600 120px 'Fraunces'"),
          document.fonts.load("700 120px 'Fraunces'")
        ]);
        await document.fonts.ready;
      } catch (e) { /* ignore — fall back to serif */ }
    }
    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureFontsThenStart);
  } else {
    ensureFontsThenStart();
  }
})();
