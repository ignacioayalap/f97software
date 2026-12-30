/* Mientras se scrollea, los fondos animados quedan quietos: todo el trabajo va al scroll */
let f97LastScroll = -1000;
window.addEventListener('scroll', function () { f97LastScroll = performance.now(); }, { passive: true });
function f97Scrolling() { return performance.now() - f97LastScroll < 140; }

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 0. Nav: estado al hacer scroll ---------- */
  const nav = document.querySelector('.nav');
  const navFill = document.querySelector('.nav__fill');
  const navStars = document.getElementById('navStars');
  const NAV_THRESHOLD = 200; // px de scroll hasta el color pleno
  let lastScrolled = null;
  let lastNavOpacity = '';
  let scrollTicking = false;
  const applyScroll = function () {
    scrollTicking = false;
    const y = window.scrollY;
    const isScrolled = y > 20;
    if (isScrolled !== lastScrolled) {
      lastScrolled = isScrolled;
      nav.classList.toggle('scrolled', isScrolled);
    }
    const p = Math.max(0, Math.min(1, y / NAV_THRESHOLD)).toFixed(2);
    if (p !== lastNavOpacity) {
      lastNavOpacity = p;
      if (navFill) navFill.style.opacity = p;
      if (navStars) navStars.style.opacity = p;
    }
  };
  applyScroll();
  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(applyScroll);
    }
  }, { passive: true });

  /* ---------- 1. Menú móvil ---------- */
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  toggle.addEventListener('click', function () {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });

  // Cerrar el menú al tocar un enlace
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
    });
  });

  /* ---------- Nav: Clic en el logo para scroll suave al inicio ---------- */
  const topLinks = document.querySelectorAll('.nav__brand, a[href="#top"]');
  topLinks.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });

      // Si el menú móvil estaba abierto, cerrarlo
      if (links && links.classList.contains('open')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menú');
      }

      // Remover cualquier hash de la URL limpiamente sin salto brusco
      if (window.location.hash) {
        try {
          history.pushState(null, '', window.location.pathname + window.location.search);
        } catch (_) {}
      }
    });
  });

  // Cerrar el menú al tocar fuera o presionar Escape
  document.addEventListener('click', function (e) {
    if (links.classList.contains('open') && !links.contains(e.target) && !toggle.contains(e.target)) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
    }
  });

  /* ---------- 2. Protección: Bloqueo de atajos, clic derecho y screenshots ---------- */
  // Bloquear menú contextual (clic derecho)
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  // Evitar arrastre de imágenes
  document.addEventListener('dragstart', function (e) {
    if (e.target.tagName === 'IMG' || e.target.closest('img')) {
      e.preventDefault();
    }
  });

  // Bloquear F12, PrintScreen, Ctrl+Shift+I/J/C, Ctrl+U, Ctrl+S, Ctrl+P (Imprimir)
  document.addEventListener('keydown', function (e) {
    // Tecla F12
    if (e.key === 'F12') {
      e.preventDefault();
      return false;
    }

    // Tecla PrintScreen (Impr Pant)
    if (e.key === 'PrintScreen') {
      e.preventDefault();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('').catch(function () {});
      }
      return false;
    }

    const isCtrlOrCmd = e.ctrlKey || e.metaKey;
    const key = e.key ? e.key.toUpperCase() : '';

    if (isCtrlOrCmd) {
      // Inspector de elementos y consola (Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C)
      if (e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) {
        e.preventDefault();
        return false;
      }
      // Ver código fuente (Ctrl+U), guardar página (Ctrl+S), imprimir a PDF/papel (Ctrl+P)
      if (key === 'U' || key === 'S' || key === 'P') {
        e.preventDefault();
        return false;
      }
    }
  });

  // Vaciar portapapeles en keyup de PrintScreen
  window.addEventListener('keyup', function (e) {
    if (e.key === 'PrintScreen') {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('').catch(function () {});
      }
    }
  });

  // Anti-Screenshot: Desenfoque profundo cuando la ventana pierde el foco (Win+Shift+S / Recortes / Programas externos)
  window.addEventListener('blur', function () {
    document.body.classList.add('screenshot-protect');
  });

  window.addEventListener('focus', function () {
    document.body.classList.remove('screenshot-protect');
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      document.body.classList.add('screenshot-protect');
    } else {
      document.body.classList.remove('screenshot-protect');
    }
  });


  /* ---------- 3. Animaciones al hacer scroll ---------- */
  const revealTargets = document.querySelectorAll(
    '.card, .aud, .dev, .section__head, .client'
  );
  revealTargets.forEach(function (el) { el.classList.add('reveal'); });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('in'); });
  }

});

/* =========================================================
   4. Constelación interactiva (Canvas / Red Neuronal)
   ========================================================= */
(function () {
  const canvas = document.getElementById('constellationCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0, height = 0;
  let particles = [];
  const connectionDistance = 100;
  const connDistSq = connectionDistance * connectionDistance;
  const mouseConnectionDistance = 160;
  const mouseDistSq = mouseConnectionDistance * mouseConnectionDistance;
  const mouse = { x: null, y: null };
  const BUCKETS = 4;

  function getMaxParticles() {
    return window.innerWidth < 768 ? 34 : 52;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    width = rect.width;
    height = rect.height;
  }

  function createParticles() {
    const count = getMaxParticles();
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        r: Math.random() * 1.5 + 0.8
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Agrupar líneas de conexión por nivel de opacidad (4 strokes en vez de 150+)
    const buckets = [[], [], [], []];
    const mouseLines = [];
    const len = particles.length;

    for (let i = 0; i < len; i++) {
      const pi = particles[i];
      for (let j = i + 1; j < len; j++) {
        const pj = particles[j];
        const dx = pi.x - pj.x;
        const dy = pi.y - pj.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < connDistSq) {
          const dist = Math.sqrt(dSq);
          const ratio = 1 - dist / connectionDistance;
          const b = Math.min(BUCKETS - 1, Math.floor(ratio * BUCKETS));
          buckets[b].push(pi.x, pi.y, pj.x, pj.y);
        }
      }

      if (mouse.x !== null) {
        const dx = pi.x - mouse.x;
        const dy = pi.y - mouse.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < mouseDistSq) {
          mouseLines.push(pi.x, pi.y, 1 - Math.sqrt(dSq) / mouseConnectionDistance);
        }
      }

      pi.x += pi.vx;
      pi.y += pi.vy;
      if (pi.x < 0 || pi.x > width) pi.vx *= -1;
      if (pi.y < 0 || pi.y > height) pi.vy *= -1;
    }

    ctx.lineWidth = 0.6;
    for (let b = 0; b < BUCKETS; b++) {
      const pts = buckets[b];
      if (!pts.length) continue;
      ctx.strokeStyle = `rgba(56, 189, 248, ${((b + 0.5) / BUCKETS * 0.4).toFixed(2)})`;
      ctx.beginPath();
      for (let k = 0; k < pts.length; k += 4) {
        ctx.moveTo(pts[k], pts[k + 1]);
        ctx.lineTo(pts[k + 2], pts[k + 3]);
      }
      ctx.stroke();
    }

    if (mouseLines.length) {
      ctx.lineWidth = 1;
      for (let k = 0; k < mouseLines.length; k += 3) {
        ctx.strokeStyle = `rgba(129, 140, 248, ${(mouseLines[k + 2] * 0.8).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(mouseLines[k], mouseLines[k + 1]);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }

    // Dibujar todos los nodos en un único fill()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.82)';
    ctx.beginPath();
    for (let i = 0; i < len; i++) {
      const p = particles[i];
      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  let isVisible = true;
  let animId = null;

  function stopLoop() {
    if (animId !== null) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  function startLoop() {
    if (reducedMotion || document.hidden || !isVisible || animId !== null) return;
    animId = requestAnimationFrame(loop);
  }

  function loop() {
    animId = null;
    if (!isVisible || document.hidden) return;
    if (!f97Scrolling()) animate();
    animId = requestAnimationFrame(loop);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      isVisible = entries[0].isIntersecting;
      if (isVisible) startLoop();
      else stopLoop();
    }, { threshold: 0.05 });
    observer.observe(canvas);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resize();
      createParticles();
      if (reducedMotion) animate();
    }, 150);
  });

  canvas.addEventListener('mousemove', function (e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', function () {
    mouse.x = null;
    mouse.y = null;
  });

  setTimeout(function () {
    resize();
    createParticles();
    if (reducedMotion) animate();
    else startLoop();
  }, 40);
})();

/* =========================================================
   5. Estrellas de fondo para sección Servicios (sprites cacheados)
   ========================================================= */
(function () {
  const canvas = document.getElementById('serviciosStars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, stars = [];

  // Pre-renderizar sprites de estrella una sola vez (evita shadowBlur y trigonometría por frame)
  function makeStarSprite(withGlow) {
    const size = withGlow ? 36 : 18;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;

    if (withGlow) {
      const grad = g.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, 'rgba(56,189,248,0.65)');
      grad.addColorStop(0.45, 'rgba(56,189,248,0.18)');
      grad.addColorStop(1, 'rgba(56,189,248,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
    }

    const outerR = withGlow ? half * 0.65 : half * 0.85;
    const innerR = outerR * 0.25;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4 - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = half + Math.cos(angle) * r;
      const y = half + Math.sin(angle) * r;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.closePath();
    g.fillStyle = '#38bdf8';
    g.fill();
    return c;
  }

  const spritePlain = makeStarSprite(false);
  const spriteGlow = makeStarSprite(true);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    W = rect.width;
    H = rect.height;
  }

  function spawnStars() {
    stars = [];
    const maxStars = window.innerWidth < 768 ? 75 : 130;
    const count = Math.min(maxStars, Math.floor((W * H) / 8500));
    for (let i = 0; i < count; i++) {
      const hasGlow = Math.random() < 0.16;
      const r = Math.random() < 0.85 ? Math.random() * 1.5 + 0.4 : Math.random() * 3.5 + 1.5;
      const size = r * (hasGlow ? 4.6 : 2.6);
      stars.push({
        x: Math.random() * W - size / 2,
        y: Math.random() * H - size / 2,
        size: size,
        baseOpacity: Math.random() * 0.35 + 0.06,
        phase: Math.random() * Math.PI * 2,
        speed: 0.006 + Math.random() * 0.014,
        sprite: hasGlow ? spriteGlow : spritePlain
      });
    }
  }

  let frame = 0;
  let lastDraw = 0;
  let isVisible = false;
  let animId = null;

  function render() {
    ctx.clearRect(0, 0, W, H);
    frame++;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = Math.sin(s.phase + frame * s.speed);
      const opacity = Math.max(0, s.baseOpacity + twinkle * s.baseOpacity * 0.5);
      ctx.globalAlpha = opacity;
      ctx.drawImage(s.sprite, s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  function stopLoop() {
    if (animId !== null) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  function startLoop() {
    if (reducedMotion || document.hidden || !isVisible || animId !== null) return;
    animId = requestAnimationFrame(loop);
  }

  function loop(now) {
    animId = null;
    if (!isVisible || document.hidden) return;
    if (now - lastDraw >= 32 && !f97Scrolling()) { // ~30fps: parpadeo idéntico con la mitad de CPU
      lastDraw = now;
      render();
    }
    animId = requestAnimationFrame(loop);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      isVisible = entries[0].isIntersecting;
      if (isVisible) startLoop();
      else stopLoop();
    }, { threshold: 0.02 });
    observer.observe(canvas);
  } else {
    isVisible = true;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resize();
      spawnStars();
      if (reducedMotion || isVisible) render();
    }, 150);
  });

  setTimeout(function () {
    resize();
    spawnStars();
    render();
    startLoop();
  }, 60);
})();

/* =========================================================
   6. Campo de estrellas / constelaciones (hero + navbar + sky)
   ========================================================= */
(function () {
  var STAR = 'rgba(226,240,255,';
  var LINE = 'rgba(56,189,248,';
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LINK_BUCKETS = 4;
  var STAR_BUCKETS = 4;

  function Field(canvas, host, density, baseLink, maxStars) {
    this.canvas = canvas;
    this.host = host;
    this.density = density;
    this.baseLink = baseLink;
    this.maxStars = maxStars || 85;
    this.stars = [];
    this.visible = true;
    this.mouse = { x: -9999, y: -9999, in: false };
    var self = this;

    host.addEventListener('pointermove', function (e) {
      var r = self.canvas.getBoundingClientRect();
      self.mouse = { x: e.clientX - r.left, y: e.clientY - r.top, in: true };
    }, { passive: true });
    host.addEventListener('pointerleave', function () {
      self.mouse = { x: -9999, y: -9999, in: false };
    });

    this.size();
    var resizeTimer;
    var onResize = function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        self.size();
        self.draw(performance.now() / 1000);
      }, 150);
    };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(host);
    window.addEventListener('resize', onResize);
  }

  Field.prototype.size = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = r.width;
    this.h = r.height;
    var scale = window.innerWidth < 768 ? 1.5 : 1;
    var n = Math.min(this.maxStars, Math.max(16, Math.round((r.width * r.height) / (this.density * scale))));
    this.stars = [];
    for (var i = 0; i < n; i++) {
      this.stars.push({
        x: Math.random() * r.width,
        y: Math.random() * r.height,
        r: Math.random() * 1.35 + 0.25,
        ph: Math.random() * Math.PI * 2,
        sp: 0.4 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.42 - 0.06,
        ox: 0, oy: 0,
        depth: 0.35 + Math.random() * 0.9
      });
    }
  };

  Field.prototype.links = function (pts, max, gain, R) {
    if (gain <= 0 || pts.length < 2) return;
    var ctx = this.ctx;
    var maxSq = max * max;
    var buckets = [[], [], [], []];

    for (var i = 0; i < pts.length; i++) {
      var pi = pts[i];
      for (var j = i + 1; j < pts.length; j++) {
        var pj = pts[j];
        var dx = pi.x - pj.x, dy = pi.y - pj.y;
        var dSq = dx * dx + dy * dy;
        if (dSq >= maxSq) continue;
        var d = Math.sqrt(dSq);
        var prox = (pi.d != null) ? 1 - Math.max(pi.d, pj.d) / R : 1;
        var ratio = (1 - d / max) * prox;
        if (ratio * gain <= 0.015) continue;
        var b = Math.min(LINK_BUCKETS - 1, Math.floor(ratio * LINK_BUCKETS));
        buckets[b].push(pi.x, pi.y, pj.x, pj.y);
      }
    }

    ctx.lineWidth = 1;
    for (var b = 0; b < LINK_BUCKETS; b++) {
      var arr = buckets[b];
      if (!arr.length) continue;
      var alpha = ((b + 0.5) / LINK_BUCKETS * gain).toFixed(2);
      ctx.strokeStyle = LINE + alpha + ')';
      ctx.beginPath();
      for (var k = 0; k < arr.length; k += 4) {
        ctx.moveTo(arr[k], arr[k + 1]);
        ctx.lineTo(arr[k + 2], arr[k + 3]);
      }
      ctx.stroke();
    }
  };

  Field.prototype.draw = function (time) {
    if (!this.ctx) { this.size(); if (!this.ctx) return; }
    var ctx = this.ctx, w = this.w, h = this.h, m = this.mouse;
    var R = h < 160 ? 150 : 210, Rsq = R * R;
    var pts = [], near = [];
    var starBuckets = [[], [], [], []];

    ctx.clearRect(0, 0, w, h);
    for (var k = 0; k < this.stars.length; k++) {
      var st = this.stars[k];
      st.x += st.vx;
      st.y += st.vy;
      if (st.x < -4) st.x = w + 4; else if (st.x > w + 4) st.x = -4;
      if (st.y < -4) st.y = h + 4; else if (st.y > h + 4) st.y = -4;
      var tx = 0, ty = 0;
      if (m.in) {
        tx = ((m.x - w / 2) / w) * 26 * st.depth;
        ty = ((m.y - h / 2) / h) * 26 * st.depth;
        var dx = st.x + tx - m.x, dy = st.y + ty - m.y;
        var dSq = dx * dx + dy * dy;
        if (dSq < Rsq && dSq > 0.0001) {
          var d = Math.sqrt(dSq);
          var push = (1 - d / R) * 34 * st.depth;
          tx += (dx / d) * push;
          ty += (dy / d) * push;
        }
      }
      st.ox += (tx - st.ox) * 0.07;
      st.oy += (ty - st.oy) * 0.07;
      var x = st.x + st.ox, y = st.y + st.oy;
      var a = 0.28 + 0.55 * (0.5 + 0.5 * Math.sin(time * st.sp + st.ph));
      if (m.in) {
        var dmx = x - m.x, dmy = y - m.y;
        var dmSq = dmx * dmx + dmy * dmy;
        if (dmSq < Rsq) {
          var dm = Math.sqrt(dmSq);
          a = Math.min(1, a + (1 - dm / R) * 0.6);
          near.push({ x: x, y: y, d: dm });
        }
      }
      pts.push({ x: x, y: y });
      var sb = Math.min(STAR_BUCKETS - 1, Math.floor(a * STAR_BUCKETS));
      starBuckets[sb].push(x, y, st.r);
    }

    for (var b = 0; b < STAR_BUCKETS; b++) {
      var arr = starBuckets[b];
      if (!arr.length) continue;
      ctx.fillStyle = STAR + ((b + 0.6) / STAR_BUCKETS).toFixed(2) + ')';
      ctx.beginPath();
      for (var i = 0; i < arr.length; i += 3) {
        ctx.moveTo(arr[i] + arr[i + 2], arr[i + 1]);
        ctx.arc(arr[i], arr[i + 1], arr[i + 2], 0, Math.PI * 2);
      }
      ctx.fill();
    }

    this.links(pts, 105, this.baseLink, R);
    if (near.length) this.links(near, 110, 0.5, R);
  };

  var heroCanvas = document.getElementById('heroStars');
  var navCanvas = document.getElementById('navStars');
  var skyCanvas = document.getElementById('skyStars');
  var hero = heroCanvas && heroCanvas.parentElement;
  var navInner = navCanvas && navCanvas.parentElement;
  var heroField = heroCanvas ? new Field(heroCanvas, hero, 11500, 0.1, 75) : null;
  var navField = navCanvas ? new Field(navCanvas, navInner, 8000, 0.14, 30) : null;
  var skyField = skyCanvas ? new Field(skyCanvas, skyCanvas.parentElement, 14500, 0.1, 85) : null;

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (heroField && entry.target === heroCanvas) heroField.visible = entry.isIntersecting;
        if (skyField && entry.target === skyCanvas) skyField.visible = entry.isIntersecting;
      }
      startLoop();
    }, { rootMargin: '150px 0px' });
    if (heroCanvas) io.observe(heroCanvas);
    if (skyCanvas) io.observe(skyCanvas);
  }

  if (reducedMotion) {
    if (heroField) heroField.draw(0);
    if (navField) navField.draw(0);
    if (skyField) skyField.draw(0);
    return;
  }

  var animId = null;
  var lastDraw = 0;
  var lastFrame = 0, paused = 0; // tiempo en pausa, para retomar el brillo sin saltos

  // Primer cuadro de cada fondo, así no aparecen vacíos si se llega scrolleando
  [heroField, navField, skyField].forEach(function (f) { if (f) f.draw(0); });

  function stopLoop() {
    if (animId !== null) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  function hasActiveWork() {
    var navActive = navField && parseFloat(navCanvas.style.opacity || 0) > 0.01;
    var heroActive = heroField && heroField.visible;
    var skyActive = skyField && skyField.visible;
    return navActive || heroActive || skyActive;
  }

  function startLoop() {
    if (document.hidden || animId !== null || !hasActiveWork()) return;
    animId = requestAnimationFrame(frame);
  }

  function frame(t) {
    animId = null;
    if (document.hidden || !hasActiveWork()) return;
    if (f97Scrolling()) paused += Math.min(t - lastFrame, 100);
    lastFrame = t;
    var minInterval = window.innerWidth < 768 ? 32 : 16;
    if (t - lastDraw >= minInterval && !f97Scrolling()) {
      lastDraw = t;
      var time = (t - paused) / 1000;
      if (heroField && heroField.visible) heroField.draw(time);
      if (navField && parseFloat(navCanvas.style.opacity || 0) > 0.01) navField.draw(time);
      if (skyField && skyField.visible) skyField.draw(time);
    }
    animId = requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  window.addEventListener('scroll', startLoop, { passive: true });
  startLoop();
})();
