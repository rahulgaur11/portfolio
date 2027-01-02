(() => {
  const root = document.documentElement; root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();

  // Contact email comes from <meta name="contact-email">. The HTML already has the address, so links work without JS.
  const meta = document.querySelector('meta[name="contact-email"]');
  const EMAIL = meta && meta.content;
  if (EMAIL) {
    document.querySelectorAll('[data-email]').forEach(a => {
      const q = a.getAttribute('href').split('?')[1];
      a.setAttribute('href', 'mailto:' + EMAIL + (q ? '?' + q : ''));
    });
    document.querySelectorAll('[data-email-text] .addr').forEach(s => { s.textContent = EMAIL; });
  }

  // Copy email
  const copy = document.querySelector('.copy');
  if (copy && EMAIL && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', () => {
      navigator.clipboard.writeText(EMAIL).then(() => {
        copy.textContent = 'Copied';
        setTimeout(() => { copy.textContent = 'Copy email'; }, 1800);
      }).catch(() => {});
    });
  }

  // Local time in India
  const clock = document.querySelector('.clock');
  if (clock) {
    try {
      const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });
      const tick = () => { clock.textContent = 'I work from India. It’s ' + fmt.format(new Date()) + ' here now.'; };
      tick(); clock.hidden = false; setInterval(tick, 30000);
    } catch (e) {}
  }

  const head = document.querySelector('.head');
  let t = false;
  addEventListener('scroll', () => { if (t) return; t = true; requestAnimationFrame(() => { head.classList.toggle('scrolled', scrollY > 8); t = false; }); }, { passive: true });

  // Curved slide strip
  const ring = document.querySelector('.ring');
  const track = ring && ring.querySelector('.ring-track');
  const cards = track ? [...track.children] : [];
  const toggle = document.querySelector('.ring-toggle');
  if (ring && cards.length > 3) {
    ring.classList.add('live');
    let W = 0, gap = 18, span = 0, total = 0, half = 0, offset = 0, speed = 0.32;
    let paused = reduce, hover = false, drag = null, moved = 0, visible = true;
    const measure = () => {
      const vw = ring.clientWidth;
      W = Math.round(Math.min(400, Math.max(220, vw * (vw < 700 ? 0.62 : 0.24))));
      ring.style.setProperty('--card-w', W + 'px');
      cards.forEach(c => { c.style.width = W + 'px'; });
      span = W + gap; total = span * cards.length; half = vw / 2;
      ring.style.height = Math.round(W * 0.5625 + (vw < 700 ? 70 : 110)) + 'px';
    };
    const render = () => {
      cards.forEach((c, i) => {
        let x = i * span - offset;
        x = ((x % total) + total) % total;
        if (x > total / 2) x -= total;
        const tt = Math.max(-1.7, Math.min(1.7, x / (half || 1)));
        const z = tt * tt * 150;
        const ry = -tt * 30;
        c.style.transform = `translate3d(${x - W / 2}px, 0, ${z}px) rotateY(${ry}deg)`;
        c.style.zIndex = String(100 + Math.round(z));
      });
    };
    const loop = () => {
      if (!paused && !hover && !drag && visible) offset += speed;
      render();
      requestAnimationFrame(loop);
    };
    measure(); render();
    addEventListener('resize', () => { measure(); render(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(ring);
    }
    requestAnimationFrame(loop);

    ring.addEventListener('mouseenter', () => { hover = true; });
    ring.addEventListener('mouseleave', () => { hover = false; });
    ring.addEventListener('focusin', () => { hover = true; });
    ring.addEventListener('focusout', () => { hover = false; });

    track.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { x: e.clientX, o: offset }; moved = 0;
    });
    addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) track.classList.add('dragging');
      offset = drag.o - dx;
    });
    const end = () => { drag = null; track.classList.remove('dragging'); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    track.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); moved = 0; } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());

    // Keyboard: bring the focused card to the centre
    cards.forEach((c, i) => c.querySelector('a').addEventListener('focus', () => { offset = i * span; }));

    if (toggle) {
      toggle.hidden = false;
      const label = () => { toggle.textContent = paused ? 'Play' : 'Pause'; toggle.setAttribute('aria-pressed', String(paused)); };
      label();
      toggle.addEventListener('click', () => { paused = !paused; label(); });
    }
  }
})();

(() => {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Project image');
  viewer.innerHTML = '<header><span></span><div class="vb"><button type="button">Zoom in</button> <button type="button">Close</button></div></header><div class="frame"><img alt=""></div>';
  document.body.append(viewer);
  const [zoom, close] = viewer.querySelectorAll('button'), frame = viewer.querySelector('.frame'), full = viewer.querySelector('img');
  zoom.onclick = () => { zoom.textContent = frame.classList.toggle('large') ? 'Fit image' : 'Zoom in'; };
  close.onclick = () => viewer.close();
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  function openImage(img, label) {
    frame.className = 'frame'; zoom.textContent = 'Zoom in';
    viewer.querySelector('span').textContent = label;
    full.alt = img.alt; full.src = img.srcset?.split(',').pop().trim().split(' ')[0] || img.src;
    viewer.showModal(); frame.scrollTo(0, 0);
  }
  document.querySelectorAll('.gallery').forEach(g => {
    const figures = [...g.querySelectorAll('figure')], row = document.createElement('div');
    row.className = 'choices'; g.classList.add('enhanced');
    let current = 0;
    const buttons = figures.map((f, i) => {
      const img = f.querySelector('img'), label = f.dataset.label;
      const expand = document.createElement('button');
      expand.className = 'expand'; expand.setAttribute('aria-label', 'Enlarge ' + label);
      expand.onclick = () => openImage(img, label);
      f.append(expand); expand.append(img);
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.onclick = () => select(i); row.append(b); return b;
    });
    function select(i) {
      current = i;
      figures.forEach((f, n) => { f.hidden = n !== i; buttons[n].setAttribute('aria-pressed', String(n === i)); });
    }
    select(0);
    const read = document.createElement('button'); read.type = 'button'; read.className = 'read'; read.textContent = 'Enlarge';
    read.onclick = () => figures[current].querySelector('button').click();
    row.append(read); g.append(row);
  });
})();

// Deck Rescue before/after comparison
(() => {
  const box = document.querySelector('.compare');
  if (!box) return;
  const input = box.querySelector('input');
  const set = (v) => {
    v = Math.max(0, Math.min(100, v));
    box.style.setProperty('--pos', v + '%');
    input.value = Math.round(v);
    input.setAttribute('aria-valuetext', Math.round(v) + ' percent');
  };
  const fromEvent = (e) => {
    const r = box.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };
  let dragging = false;
  box.addEventListener('pointerdown', (e) => {
    dragging = true;
    box.setPointerCapture(e.pointerId);
    fromEvent(e);
  });
  box.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
  const stop = () => { dragging = false; };
  box.addEventListener('pointerup', stop);
  box.addEventListener('pointercancel', stop);
  input.addEventListener('input', () => set(+input.value));

  // One gentle hint the first time the slider comes into view
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((en) => en.isIntersecting)) return;
    io.disconnect();
    if (dragging) return;
    const keys = [[0, 50], [450, 28], [1100, 64], [1600, 50]];
    const t0 = performance.now();
    const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const step = (now) => {
      if (dragging) return;
      const t = now - t0;
      let i = 0;
      while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
      const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
      const k = Math.min(1, Math.max(0, (t - ta) / (tb - ta)));
      set(va + (vb - va) * ease(k));
      if (t < keys[keys.length - 1][0]) requestAnimationFrame(step);
    };
    setTimeout(() => requestAnimationFrame(step), 250);
  }, { threshold: 0.6 });
  io.observe(box);
})();
