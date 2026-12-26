/* Deveign hero: a particle field that builds the logo, then each discipline.
   (c) Deveign LLC. All rights reserved. */
(() => {
  const canvas = document.getElementById('morph');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const stage = canvas.parentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tabs = [...document.querySelectorAll('[data-shape]')];
  const toggle = document.getElementById('morphPause');
  const S = 400, N = matchMedia('(max-width: 700px)').matches ? 1700 : 3200;

  const LOGO = ['M80 65H250V238H80Z', 'M80 415H410V587H250V770H470V940H80Z',
    'M435 65H508A437 437 0 0 1 508 940H469V770H508A266 266 0 0 0 508 238H435Z'];
  const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
  const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const cut = (g, f) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over'; };

  const SHAPES = {
    logo(g) {
      const k = 320 / 891;
      g.translate(200 - 513 * k, 200 - 502 * k); g.scale(k, k);
      const arc = g.createLinearGradient(0, 65, 0, 940);
      arc.addColorStop(.18, '#4a74e8'); arc.addColorStop(.62, '#d6582e');
      const foot = g.createLinearGradient(80, 415, 470, 940);
      foot.addColorStop(.25, '#f09a3e'); foot.addColorStop(1, '#d6582e');
      [['#4a74e8', LOGO[0]], [foot, LOGO[1]], [arc, LOGO[2]]].forEach(([c, d]) => { g.fillStyle = c; g.fill(new Path2D(d)); });
    },
    brand(g) {
      poly(g, [[200, 36], [304, 224], [252, 300], [148, 300], [96, 224]]);
      cut(g, () => { g.beginPath(); g.arc(200, 208, 27, 0, 7); g.fill(); g.fillRect(193, 36, 14, 160); });
      g.fillRect(148, 320, 104, 44);
    },
    merch(g) {
      g.beginPath(); g.moveTo(146, 56); g.quadraticCurveTo(200, 116, 254, 56);
      [[362, 108], [324, 190], [288, 174], [288, 352], [112, 352], [112, 174], [76, 190], [38, 108]].forEach(([x, y]) => g.lineTo(x, y));
      g.fill();
    },
    shop(g) {
      poly(g, [[88, 132], [312, 132], [338, 362], [62, 362]]);
      g.lineWidth = 22; g.beginPath(); g.arc(200, 134, 66, Math.PI, 0); g.stroke();
      cut(g, () => { g.lineWidth = 24; g.beginPath(); g.moveTo(146, 248); g.lineTo(186, 288); g.lineTo(260, 206); g.stroke(); });
    },
    web(g) {
      g.lineWidth = 18; box(g, 36, 70, 328, 260, 12); g.stroke(); g.fillRect(36, 70, 328, 54);
      cut(g, () => [66, 92, 118].forEach((x) => { g.beginPath(); g.arc(x, 98, 8, 0, 7); g.fill(); }));
      g.lineWidth = 20; g.beginPath();
      g.moveTo(140, 186); g.lineTo(98, 228); g.lineTo(140, 270);
      g.moveTo(260, 186); g.lineTo(302, 228); g.lineTo(260, 270);
      g.moveTo(222, 176); g.lineTo(178, 280); g.stroke();
    },
    app(g) {
      g.lineWidth = 20; box(g, 112, 34, 176, 334, 34); g.stroke();
      box(g, 168, 56, 64, 16, 8); g.fill();
      box(g, 142, 100, 116, 78, 10); g.fill();
      [204, 238, 272].forEach((y) => { box(g, 142, y, 116, 18, 6); g.fill(); });
      box(g, 164, 318, 72, 22, 11); g.fill();
    },
    build(g) {
      poly(g, [[200, 40], [372, 184], [338, 184], [338, 356], [62, 356], [62, 184], [28, 184]]);
      cut(g, () => { g.fillRect(172, 254, 56, 102); g.fillRect(96, 208, 52, 52); g.fillRect(252, 208, 52, 52); g.lineWidth = 12; g.beginPath(); g.moveTo(44, 196); g.lineTo(200, 66); g.lineTo(356, 196); g.stroke(); });
    },
  };

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cache = {};
  const points = (name) => {
    if (cache[name]) return cache[name];
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true });
    const grad = g.createLinearGradient(330, 40, 90, 360);
    grad.addColorStop(.1, '#4a74e8'); grad.addColorStop(.55, '#d6582e'); grad.addColorStop(1, '#f09a3e');
    g.fillStyle = g.strokeStyle = grad;
    g.lineCap = g.lineJoin = 'round';
    SHAPES[name](g);
    const data = g.getImageData(0, 0, S, S).data, all = [];
    for (let y = 2; y < S; y += 4) for (let x = 2 + ((y / 4) % 2) * 2; x < S; x += 4) {
      const i = (y * S + x) * 4;
      if (data[i + 3] > 160) all.push([x, y, `rgb(${data[i] & 248},${data[i + 1] & 248},${data[i + 2] & 248})`]);
    }
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const out = Array.from({ length: N }, (_, i) => {
      const [x, y, col] = all[i % all.length], spread = i < all.length ? 1 : 3.4;
      return [x + (rnd() - .5) * spread, y + (rnd() - .5) * spread, col];
    });
    out.sort((a, b) => a[0] + a[1] * .4 - (b[0] + b[1] * .4));
    return (cache[name] = out);
  };

  const dots = Array.from({ length: N }, () => ({ x: rnd() * S, y: rnd() * S, z: (rnd() - .5) * 34, vx: 0, vy: 0, tx: 0, ty: 0, c: '#fff', k: .7 + rnd() * .7 }));
  let at = 0, playing = !calm, timer = 0, visible = true, frame = 0, W = 0;
  const pointer = { x: -999, y: -999, rx: 0, ry: 0 };
  let tiltX = 0, tiltY = 0;

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = stage.clientWidth;
    canvas.width = canvas.height = Math.round(W * dpr);
    ctx.setTransform(canvas.width / S, 0, 0, canvas.width / S, 0, 0);
    if (calm) draw(0);
  };

  const show = (n) => {
    at = (n + tabs.length) % tabs.length;
    points(tabs[at].dataset.shape).forEach(([x, y, c], i) => { const d = dots[i]; d.tx = x; d.ty = y; d.c = c; });
    tabs.forEach((t, k) => { t.classList.toggle('on', k === at); t.setAttribute('aria-pressed', k === at); });
    if (calm) { dots.forEach((d) => { d.x = d.tx; d.y = d.ty; }); draw(0); }
  };

  function draw(t) {
    ctx.clearRect(0, 0, S, S);
    const sway = calm ? 0 : Math.sin(t / 2600) * .16;
    tiltY += (pointer.rx * .42 + sway - tiltY) * .05;
    tiltX += (pointer.ry * .26 - tiltX) * .05;
    const cy = Math.cos(tiltY), sy = Math.sin(tiltY), cx = Math.cos(tiltX), sx = Math.sin(tiltX);
    let last = '';
    for (const d of dots) {
      if (!calm) {
        const dx = d.x - pointer.x, dy = d.y - pointer.y, r = dx * dx + dy * dy;
        if (r < 2600 && r > .01) { const f = (1 - r / 2600) * 2.4 / Math.sqrt(r); d.vx += dx * f; d.vy += dy * f; }
        d.vx = (d.vx + (d.tx - d.x) * .022 * d.k) * .84;
        d.vy = (d.vy + (d.ty - d.y) * .022 * d.k) * .84;
        d.x += d.vx; d.y += d.vy;
      }
      const x0 = d.x - 200, y0 = d.y - 200;
      const x1 = x0 * cy + d.z * sy, z1 = d.z * cy - x0 * sy;
      const y1 = y0 * cx - z1 * sx, z2 = z1 * cx + y0 * sx;
      const p = 900 / (900 + z2), s = 2.5 * p * p * Math.min(1.15, .55 + d.k * .45);
      if (d.c !== last) ctx.fillStyle = last = d.c;
      ctx.globalAlpha = Math.max(.45, Math.min(1, .86 - z2 / 90));
      ctx.fillRect(200 + x1 * p - s / 2, 200 + y1 * p - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  const loop = (t) => { draw(t); frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const start = () => { if (!calm && !frame && visible && !document.hidden) frame = requestAnimationFrame(loop); };
  const auto = () => {
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => { if (visible && !document.hidden) show(at + 1); auto(); }, at === 0 ? 5200 : 3800);
  };
  const setPlaying = (v) => {
    playing = v;
    toggle.textContent = v ? 'Pause' : 'Play';
    toggle.setAttribute('aria-label', (v ? 'Pause' : 'Play') + ' the animation');
    auto();
  };

  tabs.forEach((t, k) => t.addEventListener('click', () => { setPlaying(false); show(k); }));
  toggle.addEventListener('click', () => setPlaying(!playing));
  if (calm) toggle.hidden = true;

  const move = (e) => {
    const b = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - b.left) / b.width) * S;
    pointer.y = ((e.clientY - b.top) / b.height) * S;
  };
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });
  stage.closest('.hero').addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.rx = e.clientX / innerWidth - .5;
    pointer.ry = e.clientY / innerHeight - .5;
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(stage);
  document.addEventListener('visibilitychange', start);
  addEventListener('resize', size);

  stage.classList.add('ready');
  size();
  show(0);
  start();
  setPlaying(playing);
})();
