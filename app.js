/* =========================================================
   SHIVAM SINGH — PORTFOLIO INTERACTIVE ENGINE
   Zero-dependency, 60fps canvas visuals & accessible UX
   ========================================================= */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* -------------------- HELPERS -------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* Year stamp */
  const yearNow = $('#yearNow');
  if (yearNow) yearNow.textContent = String(new Date().getFullYear());

  /* -------------------- THEME TOGGLE -------------------- */
  const html = document.documentElement;
  const themeToggle = $('#themeToggle');
  const savedTheme = localStorage.getItem('ss_theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    html.setAttribute('data-theme', savedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('ss_theme', next);
    showToast(next === 'light' ? 'Switched to Editorial Light' : 'Switched to Cinema Dark');
  });

  /* -------------------- CUSTOM CURSOR -------------------- */
  if (!isTouch && !prefersReducedMotion) {
    const ring = $('#cursorRing');
    const dot = $('#cursorDot');
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let visible = false;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    });

    document.addEventListener('mouseleave', () => {
      ring.style.opacity = '0';
      dot.style.opacity = '0';
      visible = false;
    });

    const hoverTargets = 'a, button, .project-card, .grade-stage, input, select, textarea, .skill-pill';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) ring.classList.add('is-active');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) ring.classList.remove('is-active');
    });

    function animateCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);
  }

  /* -------------------- SCROLL PROGRESS & TIMECODE -------------------- */
  const siteHeader = $('#siteHeader');
  const scrollProgress = $('#scrollProgress');
  const liveTimecode = $('#liveTimecode');
  const navLinks = $$('.nav-link');
  const trackedSections = ['work', 'pipeline', 'experience', 'capabilities', 'achievements']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  function updateScrollUI() {
    const sy = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, sy / maxScroll));

    if (siteHeader) siteHeader.classList.toggle('scrolled', sy > 40);
    if (scrollProgress) scrollProgress.style.width = `${ratio * 100}%`;

    // Cinema scroll timecode mapped to a 2-minute 24fps reel
    if (liveTimecode) {
      const totalFrames = Math.floor(ratio * 120 * 24);
      const frames = totalFrames % 24;
      const totalSeconds = Math.floor(totalFrames / 24);
      const secs = totalSeconds % 60;
      const mins = Math.floor(totalSeconds / 60);
      liveTimecode.textContent = `TC 00:${pad2(mins)}:${pad2(secs)}:${pad2(frames)}`;
    }

    // Active nav highlight
    let currentId = '';
    for (const sec of trackedSections) {
      if (sec.getBoundingClientRect().top <= 160) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* -------------------- MOBILE DRAWER -------------------- */
  const mobileMenuBtn = $('#mobileMenuBtn');
  const mobileDrawer = $('#mobileDrawer');

  function setDrawer(open) {
    mobileDrawer?.classList.toggle('is-open', open);
    mobileMenuBtn?.classList.toggle('is-open', open);
    mobileMenuBtn?.setAttribute('aria-expanded', String(open));
    mobileDrawer?.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('modal-open', open);
  }

  mobileMenuBtn?.addEventListener('click', () => {
    setDrawer(!mobileDrawer.classList.contains('is-open'));
  });

  $$('.mobile-nav-link, .mobile-drawer a').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  /* -------------------- SCROLL REVEAL & COUNTERS -------------------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => revObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    if (prefersReducedMotion || !target) {
      el.textContent = String(target);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterEls = $$('.counter');
  if ('IntersectionObserver' in window) {
    const cntObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.45 }
    );
    counterEls.forEach((el) => cntObs.observe(el));
  }

  /* -------------------- HERO OPTICAL LIGHT CANVAS -------------------- */
  const heroCanvas = $('#heroCanvas');
  const heroMonitor = $('#heroMonitor');
  if (heroCanvas) {
    const hCtx = heroCanvas.getContext('2d');
    let ptrX = 0.5;
    let ptrY = 0.44;
    let smoothX = ptrX;
    let smoothY = ptrY;

    const dust = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -0.00018 - Math.random() * 0.0003,
      a: 0.2 + Math.random() * 0.6,
    }));

    heroMonitor?.addEventListener('pointermove', (e) => {
      const rect = heroMonitor.getBoundingClientRect();
      ptrX = (e.clientX - rect.left) / rect.width;
      ptrY = (e.clientY - rect.top) / rect.height;
      if (!prefersReducedMotion && !isTouch) {
        const tiltY = (ptrX - 0.5) * 4.5;
        const tiltX = (0.5 - ptrY) * 4;
        heroMonitor.style.transform = `perspective(1200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      }
    });

    heroMonitor?.addEventListener('pointerleave', () => {
      ptrX = 0.5;
      ptrY = 0.44;
      heroMonitor.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    });

    let ht = 0;
    function drawHero() {
      const w = heroCanvas.width;
      const h = heroCanvas.height;
      smoothX += (ptrX - smoothX) * 0.06;
      smoothY += (ptrY - smoothY) * 0.06;
      ht += 0.008;

      // Obsidian backdrop
      const bg = hCtx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#07080b');
      bg.addColorStop(0.55, '#0c0d14');
      bg.addColorStop(1, '#090706');
      hCtx.fillStyle = bg;
      hCtx.fillRect(0, 0, w, h);

      // Focal volumetric glow
      const fx = w * smoothX;
      const fy = h * smoothY;
      const rad = hCtx.createRadialGradient(fx, fy, 10, fx, fy, w * 0.56);
      rad.addColorStop(0, 'rgba(246, 199, 112, 0.42)');
      rad.addColorStop(0.28, 'rgba(234, 177, 82, 0.16)');
      rad.addColorStop(0.62, 'rgba(56, 217, 169, 0.06)');
      rad.addColorStop(1, 'rgba(7, 8, 11, 0)');
      hCtx.fillStyle = rad;
      hCtx.fillRect(0, 0, w, h);

      // Optical anamorphic light streaks
      for (let i = 0; i < 6; i++) {
        const angle = -0.32 + i * 0.13 + Math.sin(ht + i) * 0.025;
        hCtx.save();
        hCtx.translate(fx, fy);
        hCtx.rotate(angle);
        const beam = hCtx.createLinearGradient(-w, 0, w, 0);
        beam.addColorStop(0, 'rgba(234, 177, 82, 0)');
        beam.addColorStop(0.5, i % 2 === 0 ? 'rgba(246, 199, 112, 0.12)' : 'rgba(56, 217, 169, 0.06)');
        beam.addColorStop(1, 'rgba(234, 177, 82, 0)');
        hCtx.fillStyle = beam;
        hCtx.fillRect(-w, -18 - i * 4, w * 2, 36 + i * 8);
        hCtx.restore();
      }

      // Precision optical lens aperture rings
      hCtx.save();
      hCtx.translate(w * 0.5 + (smoothX - 0.5) * 28, h * 0.48 + (smoothY - 0.5) * 20);
      for (let r = 0; r < 4; r++) {
        hCtx.beginPath();
        const radius = 58 + r * 52 + Math.sin(ht * 1.4 + r) * 3;
        hCtx.arc(0, 0, radius, 0, Math.PI * 2);
        hCtx.strokeStyle = r === 1 ? 'rgba(234, 177, 82, 0.32)' : 'rgba(255, 255, 255, 0.08)';
        hCtx.lineWidth = r === 1 ? 1.5 : 1;
        hCtx.setLineDash(r === 2 ? [5, 7] : []);
        hCtx.stroke();
      }
      hCtx.setLineDash([]);

      // Subtle rotated aperture blades
      const bladeCount = 8;
      for (let b = 0; b < bladeCount; b++) {
        const a = (Math.PI * 2 * b) / bladeCount + ht * 0.16;
        hCtx.beginPath();
        hCtx.moveTo(Math.cos(a) * 56, Math.sin(a) * 56);
        hCtx.lineTo(Math.cos(a + 0.25) * 116, Math.sin(a + 0.25) * 116);
        hCtx.strokeStyle = 'rgba(246, 199, 112, 0.14)';
        hCtx.lineWidth = 1;
        hCtx.stroke();
      }
      hCtx.restore();

      // Anamorphic horizontal flare bar
      const flare = hCtx.createLinearGradient(0, fy, w, fy);
      flare.addColorStop(0, 'rgba(234,177,82,0)');
      flare.addColorStop(0.5, 'rgba(255,229,170,0.28)');
      flare.addColorStop(1, 'rgba(234,177,82,0)');
      hCtx.fillStyle = flare;
      hCtx.fillRect(0, fy - 1.2, w, 2.4);

      // Drifting golden dust motes
      dust.forEach((p) => {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.02) p.y = 1.02;
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
        }
        hCtx.beginPath();
        hCtx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        hCtx.fillStyle = `rgba(246, 199, 112, ${p.a * (0.65 + 0.35 * Math.sin(ht * 2 + p.x * 12))})`;
        hCtx.fill();
      });

      if (!prefersReducedMotion) requestAnimationFrame(drawHero);
    }
    drawHero();
  }

  /* -------------------- RAMAYANA BEFORE/AFTER GRADING CANVAS -------------------- */
  const cinemaGraded = $('#cinemaCanvasGraded');
  const cinemaRaw = $('#cinemaCanvasRaw');
  const gradeStage = $('#gradeStage');
  const gradeRawLayer = $('#gradeRawLayer');
  const gradeDivider = $('#gradeDivider');

  if (cinemaGraded && cinemaRaw) {
    const gCtx = cinemaGraded.getContext('2d');
    const rCtx = cinemaRaw.getContext('2d');
    const embers = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.2,
      speed: 0.0004 + Math.random() * 0.0009,
      drift: (Math.random() - 0.5) * 0.0006,
      phase: Math.random() * Math.PI * 2,
    }));

    function renderTempleScene(ctx, w, h, t, isRaw) {
      // Sky gradient (Flat Log vs Rich Golden Teal Grade)
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      if (isRaw) {
        sky.addColorStop(0, '#4d555e');
        sky.addColorStop(0.55, '#6c7074');
        sky.addColorStop(1, '#8c8983');
      } else {
        sky.addColorStop(0, '#0f2027');
        sky.addColorStop(0.38, '#28363c');
        sky.addColorStop(0.76, '#b56e28');
        sky.addColorStop(1, '#f4ba62');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Radiant sun / sacred dawn halo behind central arch
      const sunX = w * 0.5;
      const sunY = h * 0.49;
      const sun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, w * 0.46);
      if (isRaw) {
        sun.addColorStop(0, 'rgba(210, 210, 206, 0.52)');
        sun.addColorStop(0.5, 'rgba(165, 165, 162, 0.14)');
        sun.addColorStop(1, 'rgba(120, 120, 120, 0)');
      } else {
        sun.addColorStop(0, 'rgba(255, 244, 210, 0.96)');
        sun.addColorStop(0.18, 'rgba(246, 184, 86, 0.65)');
        sun.addColorStop(0.5, 'rgba(196, 102, 24, 0.2)');
        sun.addColorStop(1, 'rgba(16, 30, 38, 0)');
      }
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Volumetric god-rays through sandstone pillars
      for (let i = -3; i <= 3; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sunX + i * 24, sunY);
        ctx.lineTo(sunX + i * 155 - 40, h * 0.78);
        ctx.lineTo(sunX + i * 155 + 48, h * 0.78);
        ctx.closePath();
        const rayGrad = ctx.createLinearGradient(sunX, sunY, sunX + i * 140, h * 0.78);
        if (isRaw) {
          rayGrad.addColorStop(0, 'rgba(215, 215, 210, 0.12)');
          rayGrad.addColorStop(1, 'rgba(215, 215, 210, 0)');
        } else {
          const pulse = 0.12 + 0.04 * Math.sin(t * 0.8 + i);
          rayGrad.addColorStop(0, `rgba(255, 218, 138, ${pulse})`);
          rayGrad.addColorStop(1, 'rgba(244, 162, 62, 0)');
        }
        ctx.fillStyle = rayGrad;
        ctx.fill();
        ctx.restore();
      }

      // Distant temple silhouette shikharas
      const farColor = isRaw ? '#55595e' : '#1b1d22';
      ctx.fillStyle = farColor;
      const spires = [0.22, 0.34, 0.66, 0.78];
      spires.forEach((sx, idx) => {
        const cx = w * sx;
        const sh = idx === 1 || idx === 2 ? 120 : 88;
        ctx.beginPath();
        ctx.moveTo(cx - 38, h * 0.72);
        ctx.quadraticCurveTo(cx - 26, h * 0.72 - sh * 0.62, cx, h * 0.72 - sh);
        ctx.quadraticCurveTo(cx + 26, h * 0.72 - sh * 0.62, cx + 38, h * 0.72);
        ctx.closePath();
        ctx.fill();
      });

      // Monumental foreground carved colonnade silhouettes
      const pillarColor = isRaw ? '#46494e' : '#120d0a';
      ctx.fillStyle = pillarColor;
      const pillarPositions = [0.08, 0.24, 0.76, 0.92];
      pillarPositions.forEach((px) => {
        const x = w * px;
        const pw = 42;
        ctx.fillRect(x - pw / 2, h * 0.08, pw, h * 0.65);
        // Capital & base detailing
        ctx.fillRect(x - pw * 0.78, h * 0.08, pw * 1.56, 18);
        ctx.fillRect(x - pw * 0.72, h * 0.14, pw * 1.44, 10);
        ctx.fillRect(x - pw * 0.8, h * 0.69, pw * 1.6, 22);
      });

      // Upper temple lintel beam
      ctx.fillRect(0, h * 0.0, w, h * 0.1);
      // Warm rim light on inner edges of pillars (graded only)
      if (!isRaw) {
        ctx.fillStyle = 'rgba(246, 190, 92, 0.42)';
        ctx.fillRect(w * 0.24 + 19, h * 0.14, 3, h * 0.56);
        ctx.fillRect(w * 0.76 - 22, h * 0.14, 3, h * 0.56);
      }

      // Shallow dark sacred water reflection plane
      const waterGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      if (isRaw) {
        waterGrad.addColorStop(0, '#5a5f65');
        waterGrad.addColorStop(1, '#3f4348');
      } else {
        waterGrad.addColorStop(0, '#12181c');
        waterGrad.addColorStop(0.5, '#0a0f12');
        waterGrad.addColorStop(1, '#050608');
      }
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      // Sun shimmer across water ripples
      for (let ry = 0; ry < 14; ry++) {
        const y = h * 0.735 + ry * 9.5;
        const spread = 130 - ry * 5 + Math.sin(t * 2 + ry * 0.9) * 14;
        ctx.fillStyle = isRaw
          ? `rgba(195, 195, 192, ${0.14 - ry * 0.008})`
          : `rgba(248, 192, 92, ${0.42 - ry * 0.025})`;
        ctx.fillRect(sunX - spread / 2, y, spread, 2.2);
      }

      // Floating glowing diya reflections on water
      const diyas = [0.22, 0.37, 0.53, 0.67, 0.81];
      diyas.forEach((dx, i) => {
        const x = w * dx + Math.sin(t * 0.7 + i * 2) * 8;
        const y = h * (0.78 + (i % 3) * 0.055);
        const glow = ctx.createRadialGradient(x, y, 1, x, y, isRaw ? 12 : 24);
        glow.addColorStop(0, isRaw ? 'rgba(220,220,210,0.6)' : 'rgba(255,222,130,0.95)');
        glow.addColorStop(1, 'rgba(255,140,20,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, isRaw ? 12 : 24, 0, Math.PI * 2);
        ctx.fill();
      });

      // Rising warm incense / ember particles
      embers.forEach((em) => {
        const ex = em.x * w + Math.sin(t + em.phase) * 10;
        const ey = ((em.y - t * em.speed * 40) % 1 + 1) % 1 * h * 0.85;
        ctx.beginPath();
        ctx.arc(ex, ey, em.r, 0, Math.PI * 2);
        ctx.fillStyle = isRaw ? 'rgba(210,210,208,0.22)' : 'rgba(255,204,108,0.65)';
        ctx.fill();
      });

      // Subtle vignette on final grade
      if (!isRaw) {
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, w * 0.68);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(4,4,6,0.52)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
    }

    let ct = 0;
    function drawCinema() {
      ct += 0.016;
      renderTempleScene(gCtx, cinemaGraded.width, cinemaGraded.height, ct, false);
      renderTempleScene(rCtx, cinemaRaw.width, cinemaRaw.height, ct, true);
      if (!prefersReducedMotion) requestAnimationFrame(drawCinema);
    }
    drawCinema();

    // Draggable slider control
    let splitPct = 64;
    function setSplit(pct) {
      splitPct = Math.max(8, Math.min(92, pct));
      gradeRawLayer.style.clipPath = `inset(0 ${100 - splitPct}% 0 0)`;
      gradeDivider.style.left = `${splitPct}%`;
      gradeDivider.setAttribute('aria-valuenow', String(Math.round(splitPct)));
    }
    setSplit(64);

    let dragging = false;
    function updateFromEvent(clientX) {
      const rect = gradeStage.getBoundingClientRect();
      setSplit(((clientX - rect.left) / rect.width) * 100);
    }

    gradeStage?.addEventListener('pointerdown', (e) => {
      // On touch devices, only capture drag from the slider handle so vertical page scrolling stays natural
      if (e.pointerType === 'touch' && !e.target.closest('.grade-divider')) {
        updateFromEvent(e.clientX);
        return;
      }
      dragging = true;
      gradeStage.setPointerCapture(e.pointerId);
      updateFromEvent(e.clientX);
    });
    gradeStage?.addEventListener('pointermove', (e) => {
      if (dragging) updateFromEvent(e.clientX);
    });
    gradeStage?.addEventListener('pointerup', () => (dragging = false));
    gradeStage?.addEventListener('pointercancel', () => (dragging = false));
    gradeDivider?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') setSplit(splitPct - 5);
      if (e.key === 'ArrowRight') setSplit(splitPct + 5);
    });
  }

  /* -------------------- TRAFFIC COMPUTER VISION CANVAS -------------------- */
  const trafficCanvas = $('#trafficCanvas');
  const toggleCvBtn = $('#toggleCvOverlay');
  const nsCountEl = $('#nsCount');
  const ewCountEl = $('#ewCount');
  const signalStateEl = $('#signalState');

  if (trafficCanvas) {
    const tCtx = trafficCanvas.getContext('2d');
    const tw = trafficCanvas.width;
    const th = trafficCanvas.height;
    let showBoxes = true;
    let signalPhase = 'NS'; // 'NS' or 'EW'
    let phaseTimer = 0;

    toggleCvBtn?.addEventListener('click', () => {
      showBoxes = !showBoxes;
      toggleCvBtn.textContent = showBoxes ? 'Hide Boxes' : 'Show Boxes';
    });

    const carColors = ['#dce2ec', '#eab152', '#7098c9', '#d2d6df', '#c66d5a', '#9ea6b5'];
    const vehicles = [];

    function spawnVehicle(axis) {
      const isNS = axis === 'NS';
      const dir = Math.random() > 0.5 ? 1 : -1;
      const laneOffset = dir > 0 ? 22 : -22;
      const vLen = 30 + Math.random() * 14;
      const vWid = 16;
      const speed = 1.3 + Math.random() * 0.9;
      return {
        axis,
        dir,
        x: isNS ? tw / 2 - laneOffset : dir > 0 ? -40 : tw + 40,
        y: isNS ? (dir > 0 ? -40 : th + 40) : th / 2 + laneOffset,
        w: isNS ? vWid : vLen,
        h: isNS ? vLen : vWid,
        speed,
        color: carColors[Math.floor(Math.random() * carColors.length)],
        cls: Math.random() > 0.78 ? 'SUV' : 'CAR',
        conf: (0.91 + Math.random() * 0.08).toFixed(2),
      };
    }

    for (let i = 0; i < 10; i++) {
      const v = spawnVehicle(i % 2 === 0 ? 'NS' : 'EW');
      if (v.axis === 'NS') v.y = Math.random() * th;
      else v.x = Math.random() * tw;
      vehicles.push(v);
    }

    function stepTraffic() {
      // Dark asphalt backdrop
      tCtx.fillStyle = '#090b10';
      tCtx.fillRect(0, 0, tw, th);

      // Subtle urban city grid blocks
      tCtx.fillStyle = '#10131b';
      const cx = tw / 2;
      const cy = th / 2;
      const roadW = 96;
      const pads = [
        [18, 18, cx - roadW / 2 - 36, cy - roadW / 2 - 36],
        [cx + roadW / 2 + 18, 18, cx - roadW / 2 - 36, cy - roadW / 2 - 36],
        [18, cy + roadW / 2 + 18, cx - roadW / 2 - 36, cy - roadW / 2 - 36],
        [cx + roadW / 2 + 18, cy + roadW / 2 + 18, cx - roadW / 2 - 36, cy - roadW / 2 - 36],
      ];
      pads.forEach(([x, y, pw, ph]) => {
        tCtx.fillRect(x, y, pw, ph);
        tCtx.strokeStyle = 'rgba(255,255,255,0.04)';
        tCtx.strokeRect(x, y, pw, ph);
      });

      // Roads
      tCtx.fillStyle = '#151923';
      tCtx.fillRect(cx - roadW / 2, 0, roadW, th);
      tCtx.fillRect(0, cy - roadW / 2, tw, roadW);

      // Lane center dashes
      tCtx.strokeStyle = 'rgba(234, 177, 82, 0.32)';
      tCtx.lineWidth = 2;
      tCtx.setLineDash([12, 12]);
      tCtx.beginPath();
      tCtx.moveTo(cx, 0);
      tCtx.lineTo(cx, cy - roadW / 2 - 6);
      tCtx.moveTo(cx, cy + roadW / 2 + 6);
      tCtx.lineTo(cx, th);
      tCtx.moveTo(0, cy);
      tCtx.lineTo(cx - roadW / 2 - 6, cy);
      tCtx.moveTo(cx + roadW / 2 + 6, cy);
      tCtx.lineTo(tw, cy);
      tCtx.stroke();
      tCtx.setLineDash([]);

      // Stop lines
      tCtx.strokeStyle = 'rgba(255,255,255,0.28)';
      tCtx.lineWidth = 3;
      tCtx.beginPath();
      tCtx.moveTo(cx - roadW / 2, cy - roadW / 2);
      tCtx.lineTo(cx + roadW / 2, cy - roadW / 2);
      tCtx.moveTo(cx - roadW / 2, cy + roadW / 2);
      tCtx.lineTo(cx + roadW / 2, cy + roadW / 2);
      tCtx.moveTo(cx - roadW / 2, cy - roadW / 2);
      tCtx.lineTo(cx - roadW / 2, cy + roadW / 2);
      tCtx.moveTo(cx + roadW / 2, cy - roadW / 2);
      tCtx.lineTo(cx + roadW / 2, cy + roadW / 2);
      tCtx.stroke();

      // Update adaptive signal phase based on density
      let nsCount = 0;
      let ewCount = 0;
      vehicles.forEach((v) => {
        if (v.axis === 'NS') nsCount++;
        else ewCount++;
      });

      phaseTimer++;
      if (phaseTimer > 165) {
        if (signalPhase === 'NS' && ewCount >= nsCount - 1) {
          signalPhase = 'EW';
          phaseTimer = 0;
        } else if (signalPhase === 'EW' && nsCount >= ewCount - 1) {
          signalPhase = 'NS';
          phaseTimer = 0;
        } else if (phaseTimer > 280) {
          signalPhase = signalPhase === 'NS' ? 'EW' : 'NS';
          phaseTimer = 0;
        }
      }

      // Draw corner traffic signal indicators
      const nsColor = signalPhase === 'NS' ? '#38d9a9' : '#e85d5d';
      const ewColor = signalPhase === 'EW' ? '#38d9a9' : '#e85d5d';
      [
        [cx - roadW / 2 - 12, cy - roadW / 2 - 12, nsColor],
        [cx + roadW / 2 + 12, cy + roadW / 2 + 12, nsColor],
        [cx + roadW / 2 + 12, cy - roadW / 2 - 12, ewColor],
        [cx - roadW / 2 - 12, cy + roadW / 2 + 12, ewColor],
      ].forEach(([sx, sy, col]) => {
        tCtx.beginPath();
        tCtx.arc(sx, sy, 6, 0, Math.PI * 2);
        tCtx.fillStyle = col;
        tCtx.shadowColor = col;
        tCtx.shadowBlur = 14;
        tCtx.fill();
        tCtx.shadowBlur = 0;
      });

      // Move & draw vehicles
      for (let i = vehicles.length - 1; i >= 0; i--) {
        const v = vehicles[i];
        let shouldStop = false;

        if (!prefersReducedMotion) {
          if (v.axis === 'NS' && signalPhase !== 'NS') {
            if (v.dir > 0 && v.y + v.h / 2 > cy - roadW / 2 - 16 && v.y + v.h / 2 < cy - roadW / 2 - 4) shouldStop = true;
            if (v.dir < 0 && v.y - v.h / 2 < cy + roadW / 2 + 16 && v.y - v.h / 2 > cy + roadW / 2 + 4) shouldStop = true;
          }
          if (v.axis === 'EW' && signalPhase !== 'EW') {
            if (v.dir > 0 && v.x + v.w / 2 > cx - roadW / 2 - 16 && v.x + v.w / 2 < cx - roadW / 2 - 4) shouldStop = true;
            if (v.dir < 0 && v.x - v.w / 2 < cx + roadW / 2 + 16 && v.x - v.w / 2 > cx + roadW / 2 + 4) shouldStop = true;
          }

          // Spacing with car directly ahead in same lane
          for (let j = 0; j < vehicles.length; j++) {
            if (i === j) continue;
            const o = vehicles[j];
            if (o.axis !== v.axis || o.dir !== v.dir) continue;
            if (v.axis === 'NS') {
              const gap = (o.y - v.y) * v.dir;
              if (gap > 0 && gap < 52) shouldStop = true;
            } else {
              const gap = (o.x - v.x) * v.dir;
              if (gap > 0 && gap < 58) shouldStop = true;
            }
          }

          if (!shouldStop) {
            if (v.axis === 'NS') v.y += v.speed * v.dir;
            else v.x += v.speed * v.dir;
          }
        }

        // Draw car body
        tCtx.fillStyle = v.color;
        tCtx.beginPath();
        tCtx.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 4);
        tCtx.fill();

        // CV detection bounding box overlay
        if (showBoxes) {
          tCtx.strokeStyle = v.axis === signalPhase ? '#38d9a9' : '#eab152';
          tCtx.lineWidth = 1.4;
          tCtx.strokeRect(v.x - v.w / 2 - 4, v.y - v.h / 2 - 4, v.w + 8, v.h + 8);
          tCtx.fillStyle = v.axis === signalPhase ? '#38d9a9' : '#eab152';
          tCtx.font = '9px "JetBrains Mono", monospace';
          tCtx.fillText(`${v.cls} ${v.conf}`, v.x - v.w / 2 - 4, v.y - v.h / 2 - 8);
        }

        if (v.x < -70 || v.x > tw + 70 || v.y < -70 || v.y > th + 70) {
          vehicles.splice(i, 1);
          vehicles.push(spawnVehicle(Math.random() > 0.5 ? 'NS' : 'EW'));
        }
      }

      if (nsCountEl) nsCountEl.textContent = String(nsCount).padStart(2, '0');
      if (ewCountEl) ewCountEl.textContent = String(ewCount).padStart(2, '0');
      if (signalStateEl) {
        signalStateEl.textContent = signalPhase === 'NS' ? 'NS GREEN' : 'EW GREEN';
      }

      if (!prefersReducedMotion) requestAnimationFrame(stepTraffic);
    }
    stepTraffic();
  }

  /* -------------------- NLE WAVEFORM & PLAYHEAD -------------------- */
  const nleWaveform = $('#nleWaveform');
  const nlePlayhead = $('#nlePlayhead');
  if (nleWaveform) {
    const barCount = 46;
    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement('span');
      bar.className = 'wave-bar';
      const h = 18 + Math.abs(Math.sin(i * 0.55) * 65 + Math.cos(i * 1.1) * 20);
      bar.style.height = `${Math.min(90, h)}%`;
      nleWaveform.appendChild(bar);
    }
  }
  if (nlePlayhead && !prefersReducedMotion) {
    let pos = 10;
    function movePlayhead() {
      pos += 0.14;
      if (pos > 96) pos = 4;
      nlePlayhead.style.left = `${pos}%`;
      requestAnimationFrame(movePlayhead);
    }
    requestAnimationFrame(movePlayhead);
  }

  /* -------------------- WORK FILTERING -------------------- */
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* -------------------- INTERACTIVE PIPELINE LAB -------------------- */
  const pipelineStages = [
    {
      index: 'STAGE 01 / 05',
      title: 'Scripting & Client Brief Alignment',
      desc: 'Translating diverse client briefs into tight, beat-by-beat narrative scripts built for social retention, visual clarity, and seamless downstream prompt translation.',
      efficiencyAi: 'Up to 50% faster end-to-end',
      efficiencyManual: '100% baseline timeline',
      tools: ['Content Strategy', 'Hook Architecture', 'Pacing Sheets'],
      file: 'brief_to_beats.spec',
      snippet: `// Beat 01 — Visual Hook (00:00 – 00:03)
SUBJECT  : Monumental sandstone archway at dawn
MOTION   : Slow push-in, 35mm anamorphic feel
LIGHTING : Volumetric amber shafts through mist
GOAL     : High-retention campaign opening frame`,
    },
    {
      index: 'STAGE 02 / 05',
      title: 'Visual Storyboarding & Frame Consistency',
      desc: 'Mapping shot compositions, camera lenses, lighting moods, and character continuity before spending generation credits — ensuring cohesive visual storytelling across scenes.',
      efficiencyAi: 'Locked lookdev before generation',
      efficiencyManual: 'Multiple manual sketch revisions',
      tools: ['Storyboarding', 'Midjourney', 'Leonardo AI', 'DALL·E 3'],
      file: 'shot_list.board',
      snippet: `SHOT_01 : Wide establishing temple courtyard (24mm)
SHOT_02 : Low-angle brass diya floating ripple (50mm)
SHOT_03 : Silhouette backlit pillar reveal (85mm)
PALETTE : Deep obsidian shadows · Warm amber key`,
    },
    {
      index: 'STAGE 03 / 05',
      title: 'Structured Prompt Engineering',
      desc: 'Crafting modular, model-aware prompts tailored to Runway, Pika, Kling, and Google Veo — separating subject, camera choreography, atmosphere, and negative guardrails.',
      efficiencyAi: 'Reusable prompt templates',
      efficiencyManual: 'Ad-hoc trial-and-error takes',
      tools: ['Prompt Engineering', 'Parameter Tuning', 'Consistency Tokens'],
      file: 'prompt_schema.txt',
      snippet: `[CAMERA]   Slow crane descent, subtle handheld drift
[SUBJECT]  Ancient stone pillars glowing at sunrise
[LIGHT]    Golden volumetric god-rays, floating dust
[GRADE]    Natural film grain, serene epic atmosphere
[EXCLUDE]  Morphing faces, text artifacts, harsh flicker`,
    },
    {
      index: 'STAGE 04 / 05',
      title: 'Multi-Model AI Video Generation',
      desc: 'Routing each shot to the strongest generative engine — combining Google Veo for spiritual cinema with Runway, Pika, and Kling for high-velocity marketing deliverables.',
      efficiencyAi: '200+ production cuts shipped',
      efficiencyManual: 'Slow single-pass render queue',
      tools: ['Google Veo', 'Runway', 'Pika', 'Kling'],
      file: 'model_routing.yaml',
      snippet: `epic_narrative_scene  -> google_veo
product_motion_shot   -> kling
stylized_social_hook  -> runway
quick_iteration_cut   -> pika`,
    },
    {
      index: 'STAGE 05 / 05',
      title: 'Cinematic Post-Production & Delivery',
      desc: 'Assembling generated sequences in Adobe Premiere Pro and After Effects — precision pacing, colour grading, audio syncing, transitions, and broadcast-ready exports.',
      efficiencyAi: 'Consistent cinema-grade finish',
      efficiencyManual: 'Heavy rework for mismatched cuts',
      tools: ['Adobe Premiere Pro', 'After Effects', 'CapCut'],
      file: 'master_export.prproj',
      snippet: `SEQUENCE : 24fps · Rec.709 Master Grade
AUDIO    : Dialogue / SFX synced to cut points
POLISH   : Film grain · Halation · Smooth speed ramps
DELIVERY : Social vertical + Widescreen master`,
    },
  ];

  let activeStep = 0;
  let activeMode = 'ai';

  const stepTabs = $$('.step-tab');
  const modeBtns = $$('.mode-btn');
  const stageIndex = $('#stageIndex');
  const stageEfficiency = $('#stageEfficiency');
  const stageTitle = $('#stageTitle');
  const stageDescription = $('#stageDescription');
  const stageTools = $('#stageTools');
  const codeFilename = $('#codeFilename');
  const stageSnippet = $('#stageSnippet');
  const timelineFill = $('#timelineFill');
  const turnaroundText = $('#turnaroundText');

  function renderPipeline() {
    const s = pipelineStages[activeStep];
    if (!s) return;
    stepTabs.forEach((tab, idx) => {
      const on = idx === activeStep;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', String(on));
      const dur = tab.querySelector('.step-dur');
      if (dur) dur.textContent = activeMode === 'ai' ? dur.dataset.ai : dur.dataset.manual;
    });

    stageIndex.textContent = s.index;
    stageEfficiency.textContent = activeMode === 'ai' ? s.efficiencyAi : s.efficiencyManual;
    stageTitle.textContent = s.title;
    stageDescription.textContent = s.desc;
    codeFilename.textContent = s.file;
    stageSnippet.textContent = s.snippet;
    stageTools.innerHTML = s.tools.map((t) => `<span class="tool-pill">${t}</span>`).join('');

    if (activeMode === 'ai') {
      timelineFill.style.width = '50%';
      turnaroundText.textContent = '0.5× time (AI-Assisted Pipeline — up to 50% faster)';
    } else {
      timelineFill.style.width = '100%';
      turnaroundText.textContent = '1.0× time (Traditional Baseline Workflow)';
    }
  }

  stepTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeStep = Number(tab.dataset.step || 0);
      renderPipeline();
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMode = btn.dataset.mode || 'ai';
      modeBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderPipeline();
    });
  });
  renderPipeline();

  /* -------------------- CASE STUDY MODAL -------------------- */
  const projectData = {
    ramayana: {
      kicker: 'AI Cinematic Video Series',
      title: 'Ling Puran & Ramayana',
      summary:
        'Conceptualised and directed a spiritual cinematic series using Google Veo with precise scene-by-scene prompts crafted for culturally authentic visuals, brought together through full broadcast-style post-production.',
      role: 'Concept, Prompt Direction & Post-Production',
      driveUrl: 'https://drive.google.com/drive/folders/1W_17eeHO0oCds8s8j6vvxe53_ZbHhvcy',
      tools: ['Google Veo', 'Adobe Premiere Pro', 'Colour Grading', 'Audio Syncing', 'Storyboarding'],
      highlights: [
        'Designed scene-by-scene prompts maintaining spiritual tone, lighting warmth, and architectural authenticity across sequences.',
        'Handled complete post-production inside Adobe Premiere Pro — colour grading, audio syncing, and seamless transitions.',
        'Delivered cohesive broadcast-quality visual output bridging mythological storytelling with modern generative filmmaking.',
      ],
      outcome: 'Broadcast-quality spiritual series crafted end-to-end with culturally authentic AI visuals.',
    },
    traffic: {
      kicker: 'Vibethon Hackathon Project',
      title: 'Automated Traffic Management System',
      summary:
        'Built an AI-powered traffic control system leveraging real-time computer vision to dynamically adjust signal timings based on live vehicle density, engineered with a modular architecture for city-scale deployment.',
      role: 'AI & Systems Engineering (Hackathon)',
      tools: ['Real-Time Computer Vision', 'Vehicle Detection', 'Vehicle Classification', 'Modular Architecture'],
      highlights: [
        'Processed live traffic streams to detect and classify vehicles per lane and quantify congestion dynamically.',
        'Replaced fixed signal timers with adaptive density-driven signal phases for smoother intersection throughput.',
        'Designed with a clean, modular architecture ready for scalable city-level integration and expansion.',
      ],
      outcome: 'Measurable reduction in simulated congestion with an extensible city-scale blueprint.',
    },
    inkpen: {
      kicker: 'Inkpen Labs Pvt Ltd · Dec 2025 – Present',
      title: '200+ AI Video Production Pipeline',
      summary:
        'Built and refined repeatable prompt engineering workflows and AI-assisted video editing pipelines for commercial social media and marketing campaigns at Inkpen Labs, Noida.',
      role: 'Prompt Engineer & Video Editor',
      tools: ['Runway', 'Pika', 'Kling', 'Adobe Premiere Pro', 'After Effects', 'CapCut'],
      highlights: [
        'Engineered and iterated prompts across Runway, Pika, and Kling to generate 200+ high-quality campaign videos.',
        'Optimised team workflows and AI-assisted pipelines, cutting content creation time by up to 50% while improving output consistency.',
        'Collaborated across the full lifecycle — scripting, storyboarding, AI generation, editing, and final client delivery.',
      ],
      outcome: '200+ videos produced with up to 50% turnaround reduction and consistent cinematic quality.',
    },
  };

  const projectOrder = ['ramayana', 'traffic', 'inkpen'];
  let activeProjectKey = 'ramayana';

  const projectModal = $('#projectModal');
  const modalKicker = $('#modalKicker');
  const modalTitle = $('#modalTitle');
  const modalContent = $('#modalContent');
  const closeProjectModal = $('#closeProjectModal');
  const prevProjectBtn = $('#prevProjectBtn');
  const nextProjectBtn = $('#nextProjectBtn');

  function openProject(key) {
    const data = projectData[key];
    if (!data) return;
    activeProjectKey = key;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalContent.innerHTML = `
      <p class="modal-summary">${data.summary}</p>
      ${
        data.driveUrl
          ? `<div class="modal-box" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;border-color:var(--amber-border);background:var(--amber-soft);">
              <div>
                <h4 style="margin-bottom:2px;">Watch the Series</h4>
                <p style="color:var(--text);">Browse the Ling Puran &amp; Ramayana AI video files on Google Drive.</p>
              </div>
              <a href="${data.driveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm drive-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Open Google Drive ↗</span>
              </a>
            </div>`
          : ''
      }
      <div class="modal-grid">
        <div class="modal-box">
          <h4>Role</h4>
          <p>${data.role}</p>
        </div>
        <div class="modal-box">
          <h4>Key Outcome</h4>
          <p>${data.outcome}</p>
        </div>
      </div>
      <div class="modal-box">
        <h4>What Was Executed</h4>
        <ul>${data.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
      </div>
      <div class="modal-box">
        <h4>Tools &amp; Stack</h4>
        <div class="chip-row" style="margin-top:6px;">
          ${data.tools.map((t) => `<span class="chip">${t}</span>`).join('')}
        </div>
      </div>
    `;
    projectModal.classList.add('is-open');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    closeProjectModal?.focus();
  }

  function closeModal(modal) {
    modal?.classList.remove('is-open');
    modal?.setAttribute('aria-hidden', 'true');
    if (!mobileDrawer?.classList.contains('is-open')) {
      document.body.classList.remove('modal-open');
    }
  }

  $$('.open-modal-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openProject(btn.dataset.project);
    });
  });

  projectCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a, .grade-stage, .hud-toggle')) return;
      openProject(card.dataset.project);
    });
  });

  closeProjectModal?.addEventListener('click', () => closeModal(projectModal));
  projectModal?.addEventListener('click', (e) => {
    if (e.target === projectModal) closeModal(projectModal);
  });

  prevProjectBtn?.addEventListener('click', () => {
    const idx = projectOrder.indexOf(activeProjectKey);
    openProject(projectOrder[(idx - 1 + projectOrder.length) % projectOrder.length]);
  });
  nextProjectBtn?.addEventListener('click', () => {
    const idx = projectOrder.indexOf(activeProjectKey);
    openProject(projectOrder[(idx + 1) % projectOrder.length]);
  });

  /* -------------------- RESUME MODAL -------------------- */
  const resumeModal = $('#resumeModal');
  const closeResumeModal = $('#closeResumeModal');
  const printResumeBtn = $('#printResumeBtn');

  function openResume() {
    setDrawer(false);
    resumeModal.classList.add('is-open');
    resumeModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    closeResumeModal?.focus();
  }

  ['#openResumeHero', '#openResumeFooter', '#openResumeMobile'].forEach((sel) => {
    $(sel)?.addEventListener('click', openResume);
  });

  closeResumeModal?.addEventListener('click', () => closeModal(resumeModal));
  resumeModal?.addEventListener('click', (e) => {
    if (e.target === resumeModal) closeModal(resumeModal);
  });
  printResumeBtn?.addEventListener('click', () => window.print());

  /* Global keyboard modal handling */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (projectModal?.classList.contains('is-open')) closeModal(projectModal);
      if (resumeModal?.classList.contains('is-open')) closeModal(resumeModal);
      if (mobileDrawer?.classList.contains('is-open')) setDrawer(false);
    }
  });

  /* -------------------- ONE-CLICK COPY -------------------- */
  $$('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = val;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied ✓';
      showToast(`Copied ${val}`);
      setTimeout(() => (btn.textContent = prev), 1800);
    });
  });

  /* -------------------- CONTACT FORM (Direct Email via FormSubmit) -------------------- */
  const contactForm = $('#contactForm');
  const formError = $('#formError');
  const formSuccess = $('#formSuccess');
  const contactSubmitBtn = $('#contactSubmitBtn');
  const contactSubmitLabel = $('#contactSubmitLabel');

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.hidden = true;
    formSuccess.hidden = true;

    const name = $('#senderName').value.trim();
    const email = $('#senderEmail').value.trim();
    const topic = $('#projectType').value;
    const message = $('#senderMessage').value.trim();
    const honey = contactForm.querySelector('input[name="_honey"]')?.value || '';

    if (honey) return; // Ignore bot submissions

    if (!name || !email || !message) {
      formError.textContent = 'Please fill in your name, email address, and message.';
      formError.hidden = false;
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formError.textContent = 'Please enter a valid email address.';
      formError.hidden = false;
      return;
    }

    const subjectText = `[Portfolio Inquiry] ${topic} — ${name}`;
    const mailtoFallback = `mailto:shivamsisodiya59@gmail.com?subject=${encodeURIComponent(
      subjectText
    )}&body=${encodeURIComponent(
      `Hi Shivam,\n\n${message}\n\n---\nFrom: ${name}\nEmail: ${email}\nTopic: ${topic}`
    )}`;

    // Button loading state
    if (contactSubmitBtn) contactSubmitBtn.disabled = true;
    if (contactSubmitLabel) contactSubmitLabel.textContent = 'Sending…';

    try {
      const response = await fetch('https://formsubmit.co/ajax/shivamsisodiya59@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          topic,
          message,
          _replyto: email,
          _subject: subjectText,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === 'false' || result.success === false) {
        throw new Error(result.message || 'Unable to send message right now.');
      }

      formSuccess.innerHTML =
        '<strong>Message sent!</strong> Thank you for reaching out — it has been delivered to <code>shivamsisodiya59@gmail.com</code>.';
      formSuccess.hidden = false;
      showToast('Message sent to Shivam’s inbox!');
      contactForm.reset();
    } catch (err) {
      const reason =
        window.location.protocol === 'file:'
          ? 'Open the site on http/https (e.g. Netlify, Vercel, or GitHub Pages) for direct auto-delivery.'
          : err && err.message
            ? err.message
            : 'Please check your internet connection and try again.';

      formError.textContent = '';
      formError.append(document.createTextNode(`Could not send automatically right now. ${reason} `));
      const fallbackLink = document.createElement('a');
      fallbackLink.href = mailtoFallback;
      fallbackLink.textContent = 'Tap here to send via your email app instead';
      formError.append(fallbackLink, document.createTextNode('.'));
      formError.hidden = false;
      showToast('Could not auto-send — use the email app link below.');
    } finally {
      if (contactSubmitBtn) contactSubmitBtn.disabled = false;
      if (contactSubmitLabel) contactSubmitLabel.textContent = 'Send Message';
    }
  });
})();
