/* ==========================================================================
   Omatharv Bharat Vaidya — Visuals & UI Engine
   - Atmospheric optimization-manifold contour backdrop
   - 3-tab Hero visual overview (ExpertMuon, Q-LoRA, CALVER)
   - 12 paper-specific project visuals (11 animated + 1 static Fama-French plot)
   ========================================================================== */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  const C = {
    bg: '#0b0d12',
    panel: '#131722',
    grid: 'rgba(243, 239, 232, 0.055)',
    hair: 'rgba(243, 239, 232, 0.14)',
    hairStrong: 'rgba(243, 239, 232, 0.25)',
    ink: '#f3efe8',
    inkSoft: '#c9c4bb',
    muted: '#8f929d',
    orange: '#e8721c',
    orangeDeep: '#bf5700',
    orangeSoft: 'rgba(232, 114, 28, 0.16)',
    amber: '#f5a04c',
    teal: '#34c79c',
    tealSoft: 'rgba(52, 199, 156, 0.16)',
    blue: '#6094f4',
    blueSoft: 'rgba(96, 148, 244, 0.16)',
    rose: '#e06c65',
    roseSoft: 'rgba(224, 108, 101, 0.17)',
    yellow: '#ffe438',
    crimson: '#e53822'
  };

  /* ------------------------------------------------------------------------
     1. Theme Toggle
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  const iconSun = document.getElementById('themeIconSun');
  const iconMoon = document.getElementById('themeIconMoon');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(mode) {
    const isLight = mode === 'light';
    body.classList.toggle('light', isLight);
    if (iconSun && iconMoon) {
      iconSun.style.display = isLight ? 'none' : 'block';
      iconMoon.style.display = isLight ? 'block' : 'none';
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#faf7f2' : '#0a0b0e');
    }
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('ov-theme-v3') || 'dark';
  } catch (_) {}
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = body.classList.contains('light') ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem('ov-theme-v3', next);
      } catch (_) {}
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile / Tablet Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function closeDrawer() {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeDrawer);
    });

    document.addEventListener('click', (e) => {
      if (mobileDrawer.classList.contains('open') && !mobileDrawer.contains(e.target) && !menuToggle.contains(e.target)) {
        closeDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress & Active Section Indicator
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('progressBar');
  const sections = [...document.querySelectorAll('main section[id]')];
  const allNavLinks = [...document.querySelectorAll('#desktopNav a, #mobileDrawer a')];

  function updateScrollUI() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    let currentId = '';
    const offset = window.scrollY + 160;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) {
        currentId = sec.id;
      }
    }
    allNavLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     4. Reliable Clipboard Copy (Email + BibTeX Cite)
     ------------------------------------------------------------------------ */
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  const copyEmailBtn = document.getElementById('copyEmail');
  const copyEmailLabel = document.getElementById('copyEmailLabel');
  const copyEmailIcon = document.getElementById('copyEmailIcon');

  if (copyEmailBtn && copyEmailLabel) {
    let emailTimer = null;
    copyEmailBtn.addEventListener('click', async () => {
      const ok = await copyToClipboard('vomatharv@utexas.edu');
      copyEmailLabel.textContent = ok ? 'Copied to clipboard' : 'vomatharv@utexas.edu';
      if (copyEmailIcon) copyEmailIcon.textContent = ok ? '✓' : '↗';
      clearTimeout(emailTimer);
      emailTimer = setTimeout(() => {
        copyEmailLabel.textContent = 'Copy email';
        if (copyEmailIcon) copyEmailIcon.textContent = '⧉';
      }, 2200);
    });
  }

  document.querySelectorAll('.cite-btn').forEach((btn) => {
    let timer = null;
    btn.addEventListener('click', async () => {
      const bib = btn.dataset.bib || '';
      await copyToClipboard(bib);
      btn.textContent = 'Copied ✓';
      btn.classList.add('copied');
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.textContent = 'Cite';
        btn.classList.remove('copied');
      }, 2000);
    });
  });

  /* ------------------------------------------------------------------------
     5. Gentle Scroll Reveal (no stuck hidden elements)
     ------------------------------------------------------------------------ */
  const revealTargets = [...document.querySelectorAll('.reveal-item')];
  if (!reduceMotion && 'IntersectionObserver' in window) {
    body.classList.add('js-anim');
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) {
        el.classList.add('is-pending');
      }
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '120px 0px 80px 0px' }
    );

    revealTargets.forEach((el) => {
      if (el.classList.contains('is-pending')) {
        revealObserver.observe(el);
      }
    });

    const sweepVisible = () => {
      const cutoff = window.innerHeight + 140;
      revealTargets.forEach((el) => {
        if (el.classList.contains('is-pending')) {
          const r = el.getBoundingClientRect();
          if (r.top < cutoff) {
            el.classList.remove('is-pending');
            revealObserver.unobserve(el);
          }
        }
      });
    };

    window.addEventListener('scroll', sweepVisible, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(sweepVisible, 60));
  }

  /* ------------------------------------------------------------------------
     6. Project Topic Filter
     ------------------------------------------------------------------------ */
  const filterBtns = [...document.querySelectorAll('.filter-btn')];
  const projectCards = [...document.querySelectorAll('.project-card')];

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      projectCards.forEach((card) => {
        const cats = (card.dataset.cats || '').split(/\s+/);
        const show = filter === 'all' || cats.includes(filter);
        card.classList.toggle('hidden', !show);
        if (show) card.classList.remove('is-pending');
      });
      renderStaticCanvases();
    });
  });

  /* ------------------------------------------------------------------------
     7. Research Questions (skewed toward optimization for efficient &
        scalable training, plus 2 on Queryable LoRA and 1 on causal checks)
     ------------------------------------------------------------------------ */
  const typedEl = document.getElementById('researchTyped');
  const researchQuestions = [
    'Why should every expert in a Mixture-of-Experts model take the same step size when they see different tokens?',
    'How can an optimizer detect stale expert momentum without keeping extra optimizer state?',
    'What happens to matrix optimizers like Muon when the training data shifts midway through pretraining?',
    'Can a shared bank of low-rank atoms replace fixed per-layer LoRA adapters?',
    'How can a local swarm of gradient samples help an optimizer step out of narrow local minima?',
    'How should task instructions guide which low-rank updates a model retrieves at each layer?',
    'Can derivative-free swarm updates train physics-informed neural networks when gradients are hard to compute?',
    'When a causal query has several valid answers, why does majority voting fail and what should replace it?'
  ];

  let qIdx = 0;
  let charIdx = 0;
  let erasing = false;

  function stepTypewriter() {
    if (!typedEl) return;
    const text = researchQuestions[qIdx];
    if (reduceMotion) {
      typedEl.textContent = text;
      return;
    }
    charIdx += erasing ? -1 : 1;
    typedEl.textContent = text.slice(0, Math.max(0, charIdx));
    let delay = erasing ? 17 : 27;
    if (!erasing && charIdx >= text.length) {
      erasing = true;
      delay = 2500;
    } else if (erasing && charIdx <= 0) {
      erasing = false;
      qIdx = (qIdx + 1) % researchQuestions.length;
      delay = 340;
    }
    setTimeout(stepTypewriter, delay);
  }
  stepTypewriter();

  /* ------------------------------------------------------------------------
     Canvas Utility Helpers
     ------------------------------------------------------------------------ */
  function syncCanvasSize(canvas, maxDpr = 2) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  function drawGlowDot(ctx, x, y, r, color, glowRadius = r * 3.2, glowAlpha = 0.35) {
    if (glowRadius > r) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = glowAlpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width = 1.5, headLen = 6.5) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - 0.42), y2 - headLen * Math.sin(angle - 0.42));
    ctx.lineTo(x2 - headLen * Math.cos(angle + 0.42), y2 - headLen * Math.sin(angle + 0.42));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawSubtleGrid(ctx, w, h, step = 28) {
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
  }

  /* ========================================================================
     8. Atmospheric Background: Optimization-Manifold Contour Curves
     ======================================================================== */
  const ambientCanvas = document.getElementById('ambientBg');
  let targetMouseX = 0.5;
  let targetMouseY = 0.35;
  let smoothMouseX = 0.5;
  let smoothMouseY = 0.35;

  window.addEventListener(
    'pointermove',
    (e) => {
      targetMouseX = e.clientX / Math.max(1, window.innerWidth);
      targetMouseY = e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  const ambientSparks = [
    { line: 3, u: 0.12, speed: 0.000042, color: '#e8721c' },
    { line: 3, u: 0.61, speed: 0.000036, color: '#f5a04c' },
    { line: 7, u: 0.28, speed: 0.000038, color: '#e8721c' },
    { line: 7, u: 0.79, speed: 0.000031, color: '#d97a36' },
    { line: 11, u: 0.42, speed: 0.000034, color: '#e8721c' },
    { line: 11, u: 0.88, speed: 0.000040, color: '#f5a04c' },
    { line: 14, u: 0.19, speed: 0.000033, color: '#6094f4' }
  ];

  function manifoldY(x, w, h, lineIdx, totalLines, t, scrollShift, mx, my) {
    const frac = lineIdx / (totalLines - 1);
    const baseY = h * (0.08 + frac * 0.88);
    const nx = x / Math.max(1, w);
    const wave1 = Math.sin(nx * 5.2 + lineIdx * 0.42 + t * 0.00022 + scrollShift) * (24 + frac * 14);
    const wave2 = Math.cos(nx * 10.4 - t * 0.00014 + lineIdx * 0.25) * 9;
    const dx = nx - mx;
    const dy = frac - my;
    const basin = Math.exp(-(dx * dx * 9 + dy * dy * 7)) * 22;
    return baseY + wave1 + wave2 - basin;
  }

  let ambientRenderedOnce = false;
  function renderAmbient(now) {
    if (!ambientCanvas) return;
    if (reduceMotion && ambientRenderedOnce) return;
    ambientRenderedOnce = true;

    const { ctx, w, h } = syncCanvasSize(ambientCanvas, 1.5);
    ctx.clearRect(0, 0, w, h);

    smoothMouseX = lerp(smoothMouseX, targetMouseX, 0.04);
    smoothMouseY = lerp(smoothMouseY, targetMouseY, 0.04);

    const isLight = body.classList.contains('light');
    const scrollShift = window.scrollY * 0.00085;
    const totalLines = 16;
    const heroLines = new Set([3, 7, 11]);
    const stepX = Math.max(18, Math.round(w / 56));

    for (let k = 0; k < totalLines; k++) {
      const isHero = heroLines.has(k);
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += stepX) {
        const y = manifoldY(x, w, h, k, totalLines, now, scrollShift, smoothMouseX, smoothMouseY);
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      if (isHero) {
        ctx.strokeStyle = isLight ? 'rgba(191, 87, 0, 0.16)' : 'rgba(232, 114, 28, 0.22)';
        ctx.lineWidth = 1.25;
      } else {
        ctx.strokeStyle = isLight ? 'rgba(22, 23, 26, 0.045)' : 'rgba(243, 239, 232, 0.048)';
        ctx.lineWidth = 0.85;
      }
      ctx.stroke();
    }

    ambientSparks.forEach((sp) => {
      const u = (sp.u + now * sp.speed) % 1;
      const trailSteps = 10;
      for (let s = trailSteps; s >= 0; s--) {
        const tu = u - s * 0.0055;
        if (tu < 0) continue;
        const x = tu * w;
        const y = manifoldY(x, w, h, sp.line, totalLines, now, scrollShift, smoothMouseX, smoothMouseY);
        const fade = (1 - s / trailSteps) * (isLight ? 0.55 : 0.78);
        if (s === 0) {
          drawGlowDot(ctx, x, y, 1.7, sp.color, 9, isLight ? 0.18 : 0.30);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, 1.1 * (1 - s / (trailSteps + 2)), 0, Math.PI * 2);
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = fade * 0.32;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    });

    if (!reduceMotion) requestAnimationFrame(renderAmbient);
  }
  requestAnimationFrame(renderAmbient);

  /* ========================================================================
     9. Hero 3-Tab Visual Overview (ExpertMuon, Q-LoRA, CALVER)
     ======================================================================== */
  const heroLabCanvas = document.getElementById('heroLabCanvas');
  const labTabs = [...document.querySelectorAll('.lab-tab')];
  const labControlButtons = document.getElementById('labControlButtons');
  const labTelemetry = document.getElementById('labTelemetry');
  const labCaption = document.getElementById('labCaption');
  const labLink = document.getElementById('labLink');

  const labState = {
    mode: 'compass',
    compassShift: false,
    compassLerp: 0,
    loraTask: 0,
    loraWeights: [0.88, 0.18, 0.22, 0.84, 0.14, 0.25, 0.78, 0.15],
    calverMode: 'calver'
  };

  const LORA_PROFILES = [
    { name: 'ARC', telemetry: 'Qwen-0.5B ARC: 65.76% (+9.8)', weights: [0.92, 0.16, 0.20, 0.86, 0.12, 0.24, 0.80, 0.14] },
    { name: 'GSM8K', telemetry: 'Math routing · 3/8 atoms active', weights: [0.18, 0.90, 0.22, 0.15, 0.88, 0.20, 0.16, 0.84] },
    { name: 'SuperGLUE', telemetry: 'NLU prior · sparse ΔW', weights: [0.85, 0.20, 0.91, 0.16, 0.18, 0.86, 0.14, 0.22] }
  ];

  const LAB_META = {
    compass: {
      caption: '<strong>ExpertMuon (ICLR 2027):</strong> Scales each MoE expert’s orthogonalized Muon update using expert-level and row-level gradient cosine alignment.',
      link: 'https://neuristemic.ai/expertmuon-compass/',
      linkText: 'Project Page ↗'
    },
    lora: {
      caption: '<strong>Queryable LoRA (Under review):</strong> Retrieves a sparse subset of shared low-rank update atoms via blockwise attention over rank state, depth history, and task instructions.',
      link: 'https://arxiv.org/abs/2605.08423',
      linkText: 'arXiv:2605.08423 ↗'
    },
    calver: {
      caption: '<strong>CALVER (Under review):</strong> When several causal adjustment sets are valid, majority voting splits votes across them while symbolic graph checks select a verified answer.',
      link: 'https://arxiv.org/abs/2608.03506',
      linkText: 'arXiv:2608.03506 ↗'
    }
  };

  function rebuildLabControls() {
    if (!labControlButtons) return;
    labControlButtons.innerHTML = '';

    const label = document.createElement('span');
    label.className = 'lab-control-label';

    if (labState.mode === 'compass') {
      label.textContent = 'regime:';
      labControlButtons.appendChild(label);
      [
        { text: 'Steady', shift: false },
        { text: 'Distribution Shift', shift: true }
      ].forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lab-chip' + (labState.compassShift === opt.shift ? ' active' : '');
        b.textContent = opt.text;
        b.addEventListener('click', () => {
          labState.compassShift = opt.shift;
          rebuildLabControls();
        });
        labControlButtons.appendChild(b);
      });
      if (labTelemetry) {
        labTelemetry.textContent = labState.compassShift
          ? 'shift detected · damping misaligned experts'
          : 'mean cos(θ): 0.91 · balanced';
        labTelemetry.style.color = labState.compassShift ? C.amber : C.teal;
      }
    } else if (labState.mode === 'lora') {
      label.textContent = 'instruction:';
      labControlButtons.appendChild(label);
      LORA_PROFILES.forEach((prof, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lab-chip' + (labState.loraTask === idx ? ' active' : '');
        b.textContent = prof.name;
        b.addEventListener('click', () => {
          labState.loraTask = idx;
          rebuildLabControls();
        });
        labControlButtons.appendChild(b);
      });
      if (labTelemetry) {
        labTelemetry.textContent = LORA_PROFILES[labState.loraTask].telemetry;
        labTelemetry.style.color = C.teal;
      }
    } else if (labState.mode === 'calver') {
      label.textContent = 'selector:';
      labControlButtons.appendChild(label);
      [
        { id: 'calver', text: 'CALVER (6 Checks)' },
        { id: 'voting', text: 'Majority Vote' }
      ].forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lab-chip' + (labState.calverMode === opt.id ? ' active' : '');
        b.textContent = opt.text;
        b.addEventListener('click', () => {
          labState.calverMode = opt.id;
          rebuildLabControls();
        });
        labControlButtons.appendChild(b);
      });
      if (labTelemetry) {
        labTelemetry.textContent = labState.calverMode === 'calver'
          ? 'selected {Z1, Z3} · 6/6 valid'
          : 'plurality picked ∅ (2/6 invalid)';
        labTelemetry.style.color = labState.calverMode === 'calver' ? C.teal : C.rose;
      }
    }

    const meta = LAB_META[labState.mode];
    if (labCaption) labCaption.innerHTML = meta.caption;
    if (labLink) {
      labLink.href = meta.link;
      labLink.textContent = meta.linkText;
    }
  }

  labTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      labState.mode = tab.dataset.lab;
      labTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      rebuildLabControls();
    });
  });

  rebuildLabControls();

  function drawHeroExpertMuon(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 26);
    labState.compassLerp = lerp(labState.compassLerp, labState.compassShift ? 1 : 0, 0.08);
    const shift = labState.compassLerp;

    const compact = w < 440;
    const cx = compact ? w * 0.5 : w * 0.35;
    const cy = h * 0.52;
    const R = Math.min(compact ? w * 0.34 : w * 0.245, h * 0.37);

    [0.36, 0.68, 1.0].forEach((f, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 2 ? C.hairStrong : C.hair;
      ctx.setLineDash(idx === 1 ? [3, 4] : []);
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    ctx.setLineDash([]);

    const experts = 8;
    const baseAlign = [0.93, 0.89, 0.91, 0.87, 0.92, 0.90, 0.88, 0.94];
    const shiftAlign = [0.91, 0.29, 0.88, 0.85, 0.24, 0.90, 0.34, 0.92];
    const scales = [];

    for (let i = 0; i < experts; i++) {
      const baseAngle = (i / experts) * Math.PI * 2 - Math.PI / 2;
      const osc = Math.sin(t * 0.0014 + i * 1.15) * 0.04;
      const align = Math.max(0.18, Math.min(0.98, lerp(baseAlign[i], shiftAlign[i], shift) + osc));
      const scale = 0.26 + 0.74 * align;
      scales.push({ id: i + 1, align, scale });

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(baseAngle) * R, cy + Math.sin(baseAngle) * R);
      ctx.strokeStyle = 'rgba(243, 239, 232, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const devAngle = (1 - align) * 0.65 * (i % 2 === 0 ? 1 : -1);
      const updAngle = baseAngle + devAngle;
      const len = R * scale;
      const ux = cx + Math.cos(updAngle) * len;
      const uy = cy + Math.sin(updAngle) * len;

      if (Math.abs(devAngle) > 0.05) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, len * 0.62, Math.min(baseAngle, updAngle), Math.max(baseAngle, updAngle));
        ctx.closePath();
        ctx.fillStyle = align < 0.5 ? 'rgba(224, 108, 101, 0.18)' : 'rgba(232, 114, 28, 0.14)';
        ctx.fill();
      }

      const col = align < 0.5 ? C.rose : C.orange;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ux, uy);
      ctx.strokeStyle = col;
      ctx.lineWidth = align < 0.5 ? 1.85 : 2.5;
      ctx.stroke();
      drawGlowDot(ctx, ux, uy, align < 0.5 ? 3.2 : 4.2, col, align < 0.5 ? 10 : 14, 0.45);

      const lx = cx + Math.cos(baseAngle) * (R + 17);
      const ly = cy + Math.sin(baseAngle) * (R + 17);
      ctx.fillStyle = align < 0.5 ? C.rose : C.inkSoft;
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`E${i + 1}`, lx, ly);
    }

    drawGlowDot(ctx, cx, cy, 5.5, C.orange, 22, 0.5);
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (!compact) {
      const bx = w * 0.65;
      const bw = w * 0.29;
      const topY = 38;
      const rowH = (h - 70) / experts;

      ctx.fillStyle = C.muted;
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('EXPERTMUON STEP η·sₑ', bx, 22);

      scales.forEach((s, i) => {
        const y = topY + i * rowH;
        const barW = bw - 48;
        ctx.fillStyle = s.align < 0.5 ? C.rose : C.inkSoft;
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`E${s.id}`, bx, y + 7);

        drawRoundRect(ctx, bx + 22, y + 3, barW, 8, 4);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fill();

        drawRoundRect(ctx, bx + 22, y + 3, barW * s.scale, 8, 4);
        ctx.fillStyle = s.align < 0.5 ? C.rose : (s.align > 0.85 ? C.orange : C.amber);
        ctx.fill();

        ctx.fillStyle = C.muted;
        ctx.textAlign = 'right';
        ctx.fillText(s.scale.toFixed(2), bx + bw + 4, y + 7);
      });
    }
  }

  function drawHeroLora(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 26);
    const target = LORA_PROFILES[labState.loraTask].weights;
    for (let i = 0; i < 8; i++) {
      labState.loraWeights[i] = lerp(labState.loraWeights[i], target[i], 0.09);
    }

    const padX = Math.max(18, w * 0.05);
    const qx = padX;
    const qw = Math.min(124, w * 0.23);
    const qh = 112;
    const qy = h * 0.5 - qh * 0.5;

    drawRoundRect(ctx, qx, qy, qw, qh, 14);
    ctx.fillStyle = C.panel;
    ctx.fill();
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.fillStyle = C.amber;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('QUERY GATE', qx + 12, qy + 12);

    ctx.fillStyle = C.ink;
    ctx.font = '600 12.5px "Inter", sans-serif';
    ctx.fillText('Rank State hₗ', qx + 12, qy + 34);
    ctx.fillStyle = C.muted;
    ctx.font = '400 10.5px "Inter", sans-serif';
    ctx.fillText('+ depth history', qx + 12, qy + 52);

    drawRoundRect(ctx, qx + 10, qy + 76, qw - 20, 24, 6);
    ctx.fillStyle = C.orangeSoft;
    ctx.fill();
    ctx.fillStyle = C.amber;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`prior: ${LORA_PROFILES[labState.loraTask].name}`, qx + qw * 0.5, qy + 88);

    const bankX = w * 0.39;
    const cellW = Math.min(48, w * 0.088);
    const cellH = 44;
    const gapX = Math.min(12, w * 0.02);
    const gapY = 14;
    const gridH = 2 * cellH + gapY;
    const startX = bankX;
    const startY = h * 0.5 - gridH * 0.5 + 8;

    ctx.fillStyle = C.muted;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('SHARED ATOM MEMORY {UᵢVᵢᵀ}', startX, startY - 12);

    const outW = Math.min(72, w * 0.14);
    const outH = 104;
    const outX = w - padX - outW;
    const outY = h * 0.5 - outH * 0.5 + 4;
    const srcX = qx + qw;
    const srcY = qy + qh * 0.5;
    const dstX = outX;
    const dstY = outY + outH * 0.5;

    for (let i = 0; i < 8; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const ax = startX + col * (cellW + gapX);
      const ay = startY + row * (cellH + gapY);
      const acx = ax + cellW * 0.5;
      const acy = ay + cellH * 0.5;
      const wt = labState.loraWeights[i];
      const hot = wt > 0.55;

      ctx.beginPath();
      ctx.moveTo(srcX, srcY);
      ctx.bezierCurveTo(srcX + 36, srcY, ax - 24, acy, ax, acy);
      ctx.strokeStyle = hot ? `rgba(232, 114, 28, ${0.25 + wt * 0.65})` : 'rgba(243,239,232,0.06)';
      ctx.lineWidth = hot ? 1.8 : 0.9;
      ctx.stroke();

      if (hot) {
        ctx.beginPath();
        ctx.moveTo(ax + cellW, acy);
        ctx.bezierCurveTo(ax + cellW + 24, acy, dstX - 24, dstY, dstX, dstY);
        ctx.strokeStyle = `rgba(52, 199, 156, ${0.22 + wt * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const pulse = (t * 0.00055 + i * 0.21) % 1;
        drawGlowDot(ctx, lerp(srcX, ax, pulse), lerp(srcY, acy, pulse), 2.5, C.orange, 9, 0.55);

        const pulse2 = (t * 0.00055 + i * 0.21 + 0.5) % 1;
        drawGlowDot(ctx, lerp(ax + cellW, dstX, pulse2), lerp(acy, dstY, pulse2), 2.2, C.teal, 8, 0.5);
      }

      drawRoundRect(ctx, ax, ay, cellW, cellH, 9);
      ctx.fillStyle = hot ? 'rgba(232, 114, 28, 0.20)' : C.panel;
      ctx.fill();
      ctx.strokeStyle = hot ? C.orange : C.hair;
      ctx.lineWidth = hot ? 1.4 : 1;
      ctx.stroke();

      ctx.fillStyle = hot ? C.ink : C.muted;
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`C${i + 1}`, acx, acy - 6);

      ctx.fillStyle = hot ? C.amber : 'rgba(143,146,157,0.7)';
      ctx.font = '500 9.5px "JetBrains Mono", monospace';
      ctx.fillText(wt.toFixed(2), acx, acy + 9);
    }

    drawRoundRect(ctx, outX, outY, outW, outH, 12);
    ctx.fillStyle = C.panel;
    ctx.fill();
    ctx.strokeStyle = C.teal;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.fillStyle = C.teal;
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('ΔW', outX + outW * 0.5, outY + 10);

    const mCols = 4, mRows = 5, mPad = 10;
    const mCellW = (outW - mPad * 2 - (mCols - 1) * 3) / mCols;
    const mCellH = (outH - 38 - (mRows - 1) * 3) / mRows;
    for (let r = 0; r < mRows; r++) {
      for (let c = 0; c < mCols; c++) {
        const idx = (r + c) % 8;
        const intensity = 0.14 + labState.loraWeights[idx] * 0.72 * (0.8 + 0.2 * Math.sin(t * 0.002 + r + c));
        drawRoundRect(ctx, outX + mPad + c * (mCellW + 3), outY + 29 + r * (mCellH + 3), mCellW, mCellH, 2.5);
        ctx.fillStyle = `rgba(232, 114, 28, ${intensity.toFixed(2)})`;
        ctx.fill();
      }
    }
  }

  function drawHeroCalver(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 26);
    const isCalver = labState.calverMode === 'calver';
    const dagW = w * 0.45;
    const nodes = {
      Z1: { x: dagW * 0.22, y: h * 0.27 },
      Z2: { x: dagW * 0.56, y: h * 0.22 },
      Z3: { x: dagW * 0.84, y: h * 0.50 },
      X:  { x: dagW * 0.30, y: h * 0.72 },
      Y:  { x: dagW * 0.78, y: h * 0.80 }
    };
    const edges = [
      ['Z1', 'Z2', false],
      ['Z2', 'Z3', false],
      ['Z1', 'X', true],
      ['Z2', 'X', true],
      ['Z3', 'Y', true],
      ['X', 'Y', false]
    ];

    ctx.fillStyle = C.muted;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('CAUSAL DAG (X → Y)', 16, 14);

    edges.forEach(([a, b, isBackdoor]) => {
      const p1 = nodes[a], p2 = nodes[b];
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      const sx = p1.x + Math.cos(ang) * 16, sy = p1.y + Math.sin(ang) * 16;
      const ex = p2.x - Math.cos(ang) * 16, ey = p2.y - Math.sin(ang) * 16;

      let col = 'rgba(243, 239, 232, 0.28)';
      let lw = 1.4;
      if (a === 'X' && b === 'Y') { col = C.orange; lw = 2.2; }
      else if (!isCalver && isBackdoor) { col = C.rose; lw = 1.9; }
      else if (isCalver && isBackdoor) { col = 'rgba(52, 199, 156, 0.45)'; lw = 1.4; }

      drawArrow(ctx, sx, sy, ex, ey, col, lw, 6.5);
      if ((a === 'X' && b === 'Y') || (!isCalver && isBackdoor)) {
        const u = (t * 0.0007 + (a === 'X' ? 0 : 0.4)) % 1;
        drawGlowDot(ctx, lerp(sx, ex, u), lerp(sy, ey, u), 2.4, a === 'X' ? C.orange : C.rose, 8, 0.55);
      }
    });

    Object.entries(nodes).forEach(([id, p]) => {
      const conditioned = isCalver && (id === 'Z1' || id === 'Z3');
      const isEndpoint = id === 'X' || id === 'Y';
      if (conditioned) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 19, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(52, 199, 156, 0.45)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
      ctx.fillStyle = conditioned ? C.tealSoft : (isEndpoint ? C.orangeSoft : C.panel);
      ctx.fill();
      ctx.strokeStyle = conditioned ? C.teal : (isEndpoint ? C.orange : C.hairStrong);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(id, p.x, p.y);
    });

    const tx = dagW + 12;
    const tw = w - tx - 14;
    ctx.fillStyle = C.muted;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('BEST-OF-K POOL', tx, 14);
    ctx.textAlign = 'right';
    ctx.fillText(isCalver ? '6 CHECKS' : 'VOTES', tx + tw, 14);

    const candidates = [
      { set: '{Z1, Z3}', checks: [1, 1, 1, 1, 1, 1], score: 6, votes: 1, valid: true },
      { set: '{Z1, Z2}', checks: [1, 1, 1, 1, 1, 1], score: 6, votes: 1, valid: true },
      { set: '{Z2, Z3}', checks: [1, 1, 1, 1, 1, 1], score: 6, votes: 1, valid: true },
      { set: '∅ (none)', checks: [1, 0, 0, 1, 0, 0], score: 2, votes: 2, valid: false },
      { set: '{Z2}',     checks: [1, 1, 0, 1, 1, 0], score: 4, votes: 1, valid: false }
    ];

    const startY = 40;
    const rowH = 44;
    candidates.forEach((row, idx) => {
      const y = startY + idx * rowH;
      const isWinner = isCalver ? idx === 0 : idx === 3;
      drawRoundRect(ctx, tx, y, tw, rowH - 7, 9);
      if (isWinner) {
        ctx.fillStyle = isCalver ? C.tealSoft : C.roseSoft;
        ctx.fill();
        ctx.strokeStyle = isCalver ? C.teal : C.rose;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const midY = y + (rowH - 7) * 0.5;
      ctx.fillStyle = isWinner ? C.ink : C.inkSoft;
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.set, tx + 10, midY);

      if (isCalver) {
        const sqStart = tx + tw - 96;
        row.checks.forEach((pass, j) => {
          drawRoundRect(ctx, sqStart + j * 10, midY - 4, 7, 7, 2);
          ctx.fillStyle = pass ? (row.valid ? C.teal : C.amber) : 'rgba(255,255,255,0.08)';
          ctx.fill();
        });
        ctx.fillStyle = row.valid ? C.teal : C.muted;
        ctx.textAlign = 'right';
        ctx.fillText(`${row.score}/6`, tx + tw - 8, midY);
      } else {
        const barX = tx + tw - 96;
        drawRoundRect(ctx, barX, midY - 4, 52, 8, 4);
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fill();
        drawRoundRect(ctx, barX, midY - 4, (row.votes / 2) * 52, 8, 4);
        ctx.fillStyle = idx === 3 ? C.rose : C.blue;
        ctx.fill();
        ctx.fillStyle = idx === 3 ? C.rose : C.muted;
        ctx.textAlign = 'right';
        ctx.fillText(`${row.votes}v`, tx + tw - 8, midY);
      }
    });
  }

  let heroLabRendered = false;
  function renderHeroLab(now) {
    if (!heroLabCanvas) return;
    if (reduceMotion && heroLabRendered) return;
    heroLabRendered = true;

    const { ctx, w, h } = syncCanvasSize(heroLabCanvas, 2);
    ctx.clearRect(0, 0, w, h);

    if (labState.mode === 'compass') drawHeroExpertMuon(ctx, w, h, now);
    else if (labState.mode === 'lora') drawHeroLora(ctx, w, h, now);
    else drawHeroCalver(ctx, w, h, now);

    if (!reduceMotion) requestAnimationFrame(renderHeroLab);
  }
  requestAnimationFrame(renderHeroLab);

  /* ========================================================================
     10. 12 Paper-Specific Project Visuals
     ======================================================================== */

  /* 01 — ExpertMuon: Radial Alignment & Adaptive Step Sizes */
  function vizCompass(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const R = Math.min(w, h) * 0.37;

    const bgGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, R * 1.35);
    bgGlow.addColorStop(0, 'rgba(232, 114, 28, 0.14)');
    bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
    ctx.fill();

    [0.35, 0.68, 1.0].forEach((f, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 2 ? C.hairStrong : C.hair;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    const N = 8;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 - Math.PI / 2;
      const align = 0.42 + 0.54 * (0.5 + 0.5 * Math.sin(t * 0.0012 + i * 1.35));
      const dev = (1 - align) * 0.52 * (i % 2 === 0 ? 1 : -1);
      const len = R * (0.28 + 0.72 * align);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.strokeStyle = 'rgba(243, 239, 232, 0.13)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const ua = a + dev;
      const ux = cx + Math.cos(ua) * len;
      const uy = cy + Math.sin(ua) * len;
      const col = align < 0.56 ? C.rose : (align > 0.76 ? C.orange : C.teal);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ux, uy);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      drawGlowDot(ctx, ux, uy, 3.6, col, 12, 0.48);
    }

    const sweep = t * 0.00055;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.07, sweep, sweep + 0.9);
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawGlowDot(ctx, cx, cy, 5, C.orange, 20, 0.55);

    ctx.fillStyle = C.muted;
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ExpertMuon · cos(Oₑ, Gₑ)', 16, 18);
  }

  /* 02 — Queryable LoRA */
  function vizLora(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const leftX = w * 0.14, midX = w * 0.5, rightX = w * 0.85, cy = h * 0.5;
    const cw = Math.min(46, w * 0.11), ch = Math.min(36, h * 0.21), gx = 10, gy = 14;
    const startX = midX - (3 * cw + 2 * gx) * 0.5;
    const startY = cy - (2 * ch + gy) * 0.5;
    const cycle = Math.floor(t / 2200) % 3;
    const activeSets = [[0, 3, 4], [1, 2, 5], [0, 2, 4]];
    const active = activeSets[cycle];

    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const ax = startX + col * (cw + gx), ay = startY + row * (ch + gy);
      const acy = ay + ch * 0.5;
      const isOn = active.includes(i);

      ctx.beginPath();
      ctx.moveTo(leftX + 22, cy);
      ctx.bezierCurveTo(leftX + 54, cy, ax - 24, acy, ax, acy);
      ctx.strokeStyle = isOn ? 'rgba(232, 114, 28, 0.72)' : 'rgba(243,239,232,0.08)';
      ctx.lineWidth = isOn ? 1.7 : 0.9;
      ctx.stroke();

      if (isOn) {
        ctx.beginPath();
        ctx.moveTo(ax + cw, acy);
        ctx.bezierCurveTo(ax + cw + 24, acy, rightX - 42, cy, rightX - 24, cy);
        ctx.strokeStyle = 'rgba(52, 199, 156, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const u = (t * 0.0007 + i * 0.27) % 1;
        drawGlowDot(ctx, lerp(leftX + 22, ax, u), lerp(cy, acy, u), 2.5, C.orange, 9, 0.55);
      }

      drawRoundRect(ctx, ax, ay, cw, ch, 8);
      ctx.fillStyle = isOn ? C.orangeSoft : C.panel;
      ctx.fill();
      ctx.strokeStyle = isOn ? C.orange : C.hair;
      ctx.lineWidth = isOn ? 1.4 : 1;
      ctx.stroke();

      ctx.fillStyle = isOn ? C.ink : C.muted;
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`C${i + 1}`, ax + cw * 0.5, acy);
    }

    drawRoundRect(ctx, leftX - 22, cy - 22, 44, 44, 12);
    ctx.fillStyle = C.panel; ctx.fill();
    ctx.strokeStyle = C.orange; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = C.amber;
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('q(h)', leftX, cy);

    drawRoundRect(ctx, rightX - 24, cy - 26, 48, 52, 12);
    ctx.fillStyle = C.panel; ctx.fill();
    ctx.strokeStyle = C.teal; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = C.teal;
    ctx.fillText('ΔW', rightX, cy);
  }

  /* 03 — CALVER */
  function vizCalver(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const pts = [
      { id: 'Z1', x: w * 0.16, y: h * 0.27 },
      { id: 'Z2', x: w * 0.34, y: h * 0.23 },
      { id: 'Z3', x: w * 0.48, y: h * 0.48 },
      { id: 'X',  x: w * 0.22, y: h * 0.72 },
      { id: 'Y',  x: w * 0.46, y: h * 0.79 }
    ];
    const edges = [[0,1],[1,2],[0,3],[1,3],[2,4],[3,4]];
    const validSets = [
      { label: '{Z1,Z3}', nodes: [0, 2], valid: true },
      { label: '{Z1,Z2}', nodes: [0, 1], valid: true },
      { label: '∅',       nodes: [],     valid: false },
      { label: '{Z2,Z3}', nodes: [1, 2], valid: true }
    ];
    const activeRow = Math.floor(t / 1700) % validSets.length;
    const active = validSets[activeRow];

    edges.forEach(([i, j]) => {
      const a = pts[i], b = pts[j];
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const sx = a.x + Math.cos(ang) * 14, sy = a.y + Math.sin(ang) * 14;
      const ex = b.x - Math.cos(ang) * 14, ey = b.y - Math.sin(ang) * 14;
      const isXY = i === 3 && j === 4;
      drawArrow(ctx, sx, sy, ex, ey, isXY ? C.orange : (active.valid ? 'rgba(52,199,156,0.45)' : 'rgba(224,108,101,0.55)'), isXY ? 2 : 1.3, 6);
    });

    pts.forEach((p, idx) => {
      const cond = active.nodes.includes(idx);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = cond ? C.tealSoft : (idx >= 3 ? C.orangeSoft : C.panel);
      ctx.fill();
      ctx.strokeStyle = cond ? C.teal : (idx >= 3 ? C.orange : C.hairStrong);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.id, p.x, p.y);
    });

    const rx = w * 0.58, rw = w * 0.36;
    validSets.forEach((row, i) => {
      const y = h * 0.16 + i * (h * 0.185);
      const sel = i === activeRow;
      drawRoundRect(ctx, rx, y, rw, h * 0.145, 7);
      ctx.fillStyle = sel ? (row.valid ? C.tealSoft : C.roseSoft) : 'rgba(255,255,255,0.03)';
      ctx.fill();
      ctx.strokeStyle = sel ? (row.valid ? C.teal : C.rose) : C.hair;
      ctx.lineWidth = sel ? 1.3 : 0.9;
      ctx.stroke();

      const mid = y + h * 0.0725;
      ctx.fillStyle = sel ? C.ink : C.muted;
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(row.label, rx + 9, mid);
      ctx.fillStyle = row.valid ? C.teal : C.rose;
      ctx.textAlign = 'right';
      ctx.fillText(row.valid ? '6/6 ✓' : '2/6 ✕', rx + rw - 9, mid);
    });
  }

  /* 04 — OSTC (kellyjqw/OSTC): Peeling Mango Causal Frame Stream,
     Ground-Truth vs Predicted Timelines & GRU Progress Head */
  function vizOstc(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const padX = 18;
    const innerW = w - padX * 2;
    // Causal playback cursor from T=0s to T=39s (matching teaser_ostc.png)
    const prog = (t * 0.00014) % 1;
    const sec = Math.round(prog * 39);

    // Header row
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = C.inkSoft;
    ctx.fillText('OSC: peeling_mango · LongCLIP + GRU', padX, 11);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.amber;
    ctx.fillText(`t = ${sec}s / 39s`, w - padX, 11);

    // 5 keyframe thumbnails showing mango peeling progression (T=0, 12, 17, 22, 36s)
    const nFrames = 5;
    const gap = 8;
    const fw = (innerW - gap * (nFrames - 1)) / nFrames;
    const fh = h * 0.31;
    const fy = 31;
    const frameTimes = [0.06, 0.28, 0.48, 0.68, 0.88];
    const frameStates = [0, 1, 1, 2, 2]; // 0=BG, 1=In-Progress, 2=Finished
    const stateCols = [C.rose, C.blue, C.teal];

    for (let i = 0; i < nFrames; i++) {
      const fx = padX + i * (fw + gap);
      const seen = prog >= frameTimes[i] - 0.05;
      const isCur = Math.abs(prog - frameTimes[i]) < 0.11;
      const st = frameStates[i];

      drawRoundRect(ctx, fx, fy, fw, fh, 7);
      ctx.fillStyle = seen ? '#161b26' : '#10131b';
      ctx.fill();
      ctx.strokeStyle = isCur ? C.orange : (seen ? stateCols[st] : C.hair);
      ctx.lineWidth = isCur ? 1.7 : 1;
      ctx.stroke();

      // Stylized mango silhouette transforming across frames
      const mx = fx + fw * 0.5;
      const my = fy + fh * 0.48;
      const rx = Math.min(fw * 0.24, fh * 0.30);
      const ry = Math.min(fw * 0.18, fh * 0.22);

      ctx.save();
      ctx.globalAlpha = seen ? 1 : 0.32;
      if (st === 0) {
        // Whole unpeeled mango (green-red skin)
        ctx.beginPath();
        ctx.ellipse(mx, my, rx, ry, -0.25, 0, Math.PI * 2);
        const mg = ctx.createLinearGradient(mx - rx, my, mx + rx, my);
        mg.addColorStop(0, '#3a8f54');
        mg.addColorStop(0.65, '#d6782a');
        mg.addColorStop(1, '#c84232');
        ctx.fillStyle = mg;
        ctx.fill();
      } else if (st === 1) {
        // Peeling in progress: golden flesh exposed + peeling curl
        ctx.beginPath();
        ctx.ellipse(mx, my, rx, ry, -0.22, 0, Math.PI * 2);
        ctx.fillStyle = '#f2b838';
        ctx.fill();
        // Remaining skin strip on left half
        ctx.beginPath();
        ctx.ellipse(mx - rx * 0.32, my, rx * 0.52, ry * 0.88, -0.22, Math.PI * 0.5, Math.PI * 1.5);
        ctx.fillStyle = '#479458';
        ctx.fill();
        // Peeler stroke line
        ctx.beginPath();
        ctx.moveTo(mx - 2, my - ry - 3);
        ctx.lineTo(mx + 6, my + ry + 3);
        ctx.strokeStyle = '#d9dde6';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        // Finished: fully peeled golden mango
        ctx.beginPath();
        ctx.ellipse(mx, my, rx * 0.96, ry * 0.92, -0.18, 0, Math.PI * 2);
        const fg = ctx.createRadialGradient(mx - 3, my - 3, 2, mx, my, rx);
        fg.addColorStop(0, '#ffe066');
        fg.addColorStop(1, '#e8961c');
        ctx.fillStyle = fg;
        ctx.fill();
      }
      ctx.restore();

      // Tiny timestamp inside frame bottom
      ctx.fillStyle = seen ? C.inkSoft : C.muted;
      ctx.font = '500 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${Math.round(frameTimes[i] * 39)}s`, mx, fy + fh - 3);
    }

    // Dual Timeline Bars (matching teaser_ostc.png: GT vs Pred)
    const barX = padX + 36;
    const barW = innerW - 36;
    const gtY = fy + fh + 14;
    const predY = gtY + 20;
    const barH = 12;

    // Ground Truth segments: BG [0..0.31], In-Progress [0.31..0.56], Finished [0.56..1.0]
    const segsGT = [
      { a: 0.0, b: 0.31, col: C.rose },
      { a: 0.31, b: 0.56, col: C.blue },
      { a: 0.56, b: 1.0, col: C.teal }
    ];
    // Online Causal Pred segments (slight realistic 1-frame causal lag)
    const segsPred = [
      { a: 0.0, b: 0.33, col: C.rose },
      { a: 0.33, b: 0.59, col: C.blue },
      { a: 0.59, b: 1.0, col: C.teal }
    ];

    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.muted;
    ctx.fillText('GT', padX, gtY + barH * 0.5);
    ctx.fillStyle = C.amber;
    ctx.fillText('Pred', padX, predY + barH * 0.5);

    // Draw full GT bar
    segsGT.forEach((s) => {
      drawRoundRect(ctx, barX + s.a * barW, gtY, (s.b - s.a) * barW - 1, barH, 3);
      ctx.fillStyle = s.col;
      ctx.globalAlpha = 0.78;
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Draw Pred track + causal filled portion up to current playback `prog`
    drawRoundRect(ctx, barX, predY, barW, barH, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();

    segsPred.forEach((s) => {
      const end = Math.min(prog, s.b);
      if (end > s.a) {
        drawRoundRect(ctx, barX + s.a * barW, predY, (end - s.a) * barW - 0.5, barH, 3);
        ctx.fillStyle = s.col;
        ctx.fill();
      }
    });

    // Causal playhead across GT, Pred, and progress head
    const cursorX = barX + prog * barW;
    ctx.beginPath();
    ctx.moveTo(cursorX, gtY - 4);
    ctx.lineTo(cursorX, h - 22);
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawGlowDot(ctx, cursorX, predY + barH * 0.5, 3, C.orange, 10, 0.55);

    // GRU Progress Head sigmoid curve p_t in [0,1] (from model.py)
    const pTop = predY + barH + 14;
    const pBot = h - 24;
    ctx.fillStyle = C.muted;
    ctx.font = '500 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('p(t)', padX, (pTop + pBot) * 0.5);

    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      if (u > prog) break;
      const sig = 1 / (1 + Math.exp(-(u - 0.46) * 11));
      const x = barX + u * barW;
      const y = lerp(pBot, pTop, sig);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Compact legend at very bottom
    const legY = h - 9;
    ctx.font = '500 8.5px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    const legs = [
      { t: 'Background', c: C.rose, x: barX },
      { t: 'In-Progress', c: C.blue, x: barX + 86 },
      { t: 'Finished', c: C.teal, x: barX + 178 }
    ];
    legs.forEach((l) => {
      ctx.fillStyle = l.c;
      ctx.fillRect(l.x, legY - 3, 7, 7);
      ctx.fillStyle = C.muted;
      ctx.textAlign = 'left';
      ctx.fillText(l.t, l.x + 11, legY + 0.5);
    });
  }

  /* 05 — Empirical Evaluation of MoEs (347 LLMs UMAP) */
  function vizMoeCluster(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const seed = (n) => {
      const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const moeCenter = { x: w * 0.68, y: h * 0.36 };
    const denseCenter = { x: w * 0.32, y: h * 0.65 };

    [
      { c: moeCenter, col: 'rgba(232, 114, 28, 0.16)', stroke: 'rgba(232, 114, 28, 0.35)', rx: w * 0.21, ry: h * 0.25 },
      { c: denseCenter, col: 'rgba(96, 148, 244, 0.14)', stroke: 'rgba(96, 148, 244, 0.32)', rx: w * 0.22, ry: h * 0.24 }
    ].forEach((cl) => {
      ctx.beginPath();
      ctx.ellipse(cl.c.x, cl.c.y, cl.rx, cl.ry, -0.22, 0, Math.PI * 2);
      ctx.fillStyle = cl.col; ctx.fill();
      ctx.strokeStyle = cl.stroke; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.stroke();
    });
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(w * 0.20, h * 0.16);
    ctx.lineTo(w * 0.80, h * 0.84);
    ctx.strokeStyle = 'rgba(243, 239, 232, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    for (let i = 0; i < 72; i++) {
      const isMoe = i % 2 === 0;
      const base = isMoe ? moeCenter : denseCenter;
      const ang = seed(i * 3.1) * Math.PI * 2;
      const dist = Math.sqrt(seed(i * 7.3)) * Math.min(w * 0.19, h * 0.24);
      const x = base.x + Math.cos(ang) * dist * 1.15 + Math.sin(t * 0.0009 + i) * 2;
      const y = base.y + Math.sin(ang) * dist + Math.cos(t * 0.0008 + i * 1.3) * 1.8;
      drawGlowDot(ctx, x, y, i % 9 === 0 ? 3.2 : 2.2, isMoe ? C.orange : C.blue, i % 9 === 0 ? 10 : 0, 0.45);
    }

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.amber;
    ctx.fillText('SPARSE MoE (+20%)', w * 0.56, h * 0.12);
    ctx.fillStyle = C.blue;
    ctx.fillText('DENSE LLMs', w * 0.12, h * 0.90);
  }

  /* 06 — Particle-based Sparse Gaussian Process Optimizer (arXiv:2211.14517):
     Explicit Worker Particles θⁱ in Gaussian ε-ball sampling ∇L to guide
     the crowned Queen θ⁰ out of a narrow local minimum into the global min! */
  function vizGP(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);

    // Non-convex landscape contours: narrow local min (left) vs deep global min (right)
    const loc = { x: w * 0.29, y: h * 0.58 };
    const glob = { x: w * 0.74, y: h * 0.44 };

    [15, 29, 43].forEach((r, idx) => {
      ctx.beginPath();
      ctx.ellipse(loc.x, loc.y, r * 1.08, r * 0.78, -0.15, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(96, 148, 244, ${0.30 - idx * 0.07})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    [18, 36, 54, 72].forEach((r, idx) => {
      ctx.beginPath();
      ctx.ellipse(glob.x, glob.y, r * 1.15, r * 0.80, 0.16, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(52, 199, 156, ${0.34 - idx * 0.06})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    });

    // Queen's trajectory escaping local minimum -> saddle -> global minimum
    const cycle = (t * 0.00016) % 1;
    // Smooth eased path with pause at global minimum before resetting
    const uPath = Math.min(1, cycle / 0.84);
    const ease = uPath < 0.5 ? 2 * uPath * uPath : 1 - Math.pow(-2 * uPath + 2, 2) / 2;

    function queenPos(u) {
      // Cubic Bezier curving out of local basin over ridge into global basin
      const p0 = { x: w * 0.24, y: h * 0.62 };
      const p1 = { x: w * 0.34, y: h * 0.30 };
      const p2 = { x: w * 0.56, y: h * 0.68 };
      const p3 = { x: glob.x, y: glob.y };
      const omt = 1 - u;
      return {
        x: omt * omt * omt * p0.x + 3 * omt * omt * u * p1.x + 3 * omt * u * u * p2.x + u * u * u * p3.x,
        y: omt * omt * omt * p0.y + 3 * omt * omt * u * p1.y + 3 * omt * u * u * p2.y + u * u * u * p3.y
      };
    }

    // Draw Queen's path trail so far
    ctx.beginPath();
    const trailPts = 44;
    for (let i = 0; i <= trailPts; i++) {
      const pu = (i / trailPts) * ease;
      const pt = queenPos(pu);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = 'rgba(232, 114, 28, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const q = queenPos(ease);
    const qNext = queenPos(Math.min(1, ease + 0.08));
    // Gaussian sampling ball N(θ⁰, Σ_t) shrinks as Queen nears global optimum
    const sigmaR = lerp(42, 24, ease);

    // Translucent GP covariance halo around the Queen
    const halo = ctx.createRadialGradient(q.x, q.y, 4, q.x, q.y, sigmaR);
    halo.addColorStop(0, 'rgba(96, 148, 244, 0.16)');
    halo.addColorStop(1, 'rgba(96, 148, 244, 0.0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(q.x, q.y, sigmaR, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(q.x, q.y, sigmaR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(96, 148, 244, 0.45)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // 12 worker particles θⁱ sampled around the Queen, feeding gradients to GP
    const nWorkers = 12;
    for (let i = 0; i < nWorkers; i++) {
      const ang = (i / nWorkers) * Math.PI * 2 + Math.sin(t * 0.0011 + i) * 0.25;
      const rad = sigmaR * (0.48 + 0.46 * (0.5 + 0.5 * Math.sin(i * 2.3 + t * 0.0018)));
      const px = q.x + Math.cos(ang) * rad;
      const py = q.y + Math.sin(ang) * rad;

      // GP kernel correlation line from particle back to Queen
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(q.x, q.y);
      ctx.strokeStyle = 'rgba(96, 148, 244, 0.22)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Local gradient sample vector pointing toward lower loss
      const gAng = Math.atan2(glob.y - py, glob.x - px) + Math.sin(i * 1.7) * 0.35;
      const gx = px + Math.cos(gAng) * 9;
      const gy = py + Math.sin(gAng) * 9;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(gx, gy);
      ctx.strokeStyle = C.teal;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      drawGlowDot(ctx, px, py, 2.5, C.blue, 6, 0.4);
    }

    // GP-predicted descent vector for the Queen
    if (ease < 0.96) {
      const stepAng = Math.atan2(qNext.y - q.y, qNext.x - q.x);
      drawArrow(ctx, q.x, q.y, q.x + Math.cos(stepAng) * 26, q.y + Math.sin(stepAng) * 26, C.amber, 2, 6.5);
    }

    // The Queen θ⁰ — glowing burnt-orange diamond + tiny 3-point crown above!
    drawGlowDot(ctx, q.x, q.y, 6, C.orange, 20, 0.6);
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(7.5, 0);
    ctx.lineTo(0, 7.5);
    ctx.lineTo(-7.5, 0);
    ctx.closePath();
    ctx.fillStyle = C.orange;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Small crisp gold crown above the Queen
    ctx.beginPath();
    ctx.moveTo(-5, -10.5);
    ctx.lineTo(-4, -15.5);
    ctx.lineTo(-1.3, -12.5);
    ctx.lineTo(0, -16.5);
    ctx.lineTo(1.3, -12.5);
    ctx.lineTo(4, -15.5);
    ctx.lineTo(5, -10.5);
    ctx.closePath();
    ctx.fillStyle = C.yellow;
    ctx.fill();
    ctx.restore();

    // Clean non-overlapping labels
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.amber;
    ctx.fillText('Queen θ⁰ (GP step)', 14, 18);
    ctx.fillStyle = C.blue;
    ctx.fillText('● Worker particles θⁱ ~ N(θ⁰, Σ)', 14, 33);

    ctx.textAlign = 'center';
    ctx.fillStyle = C.muted;
    ctx.fillText('local min', loc.x, loc.y + 52);
    ctx.fillStyle = C.teal;
    ctx.fillText('global min', glob.x, glob.y + 66);
  }

  /* 07 — HMC-PSO */
  function vizHmc(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const leftWell = { x: w * 0.30, y: h * 0.54 };
    const globalWell = { x: w * 0.70, y: h * 0.48 };

    [16, 32, 48, 64].forEach((r, idx) => {
      ctx.beginPath();
      ctx.ellipse(leftWell.x, leftWell.y, r * 1.1, r * 0.78, -0.2, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(96, 148, 244, ${0.26 - idx * 0.05})`;
      ctx.lineWidth = 1; ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(globalWell.x, globalWell.y, r * 1.2, r * 0.84, 0.18, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(232, 114, 28, ${0.34 - idx * 0.06})`;
      ctx.lineWidth = 1.1; ctx.stroke();
    });

    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = (i / 90) * Math.PI * 2;
      const x = w * 0.5 + Math.sin(u) * w * 0.28;
      const y = h * 0.5 + Math.sin(u * 2) * h * 0.22 * (0.75 + 0.25 * Math.cos(u));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(232, 114, 28, 0.30)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const uLead = (t * 0.0014) % (Math.PI * 2);
    for (let k = 12; k >= 0; k--) {
      const uk = uLead - k * 0.065;
      const x = w * 0.5 + Math.sin(uk) * w * 0.28;
      const y = h * 0.5 + Math.sin(uk * 2) * h * 0.22 * (0.75 + 0.25 * Math.cos(uk));
      if (k === 0) drawGlowDot(ctx, x, y, 4.5, C.orange, 16, 0.6);
      else {
        ctx.beginPath();
        ctx.arc(x, y, 2.2 * (1 - k / 14), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 160, 76, ${(1 - k / 13) * 0.55})`;
        ctx.fill();
      }
    }

    for (let p = 0; p < 7; p++) {
      const a = t * 0.0017 + p * 0.9;
      const rad = 14 + (p % 3) * 12 + Math.sin(t * 0.002 + p) * 5;
      drawGlowDot(ctx, globalWell.x + Math.cos(a) * rad * 1.15, globalWell.y + Math.sin(a) * rad * 0.78, 2.4, C.teal, 7, 0.4);
    }

    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = C.muted;
    ctx.fillText('local min', leftWell.x, leftWell.y + 58);
    ctx.fillStyle = C.amber;
    ctx.fillText('global min', globalWell.x, globalWell.y + 62);
  }

  /* 08 — Neural SDEs & Path Signatures */
  function vizSde(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const x0 = 26, x1 = w - 24, midY = h * 0.54;
    for (let p = 0; p < 7; p++) {
      const bias = (p - 3) * 0.14;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const u = i / 70;
        const x = lerp(x0, x1, u);
        const spread = Math.pow(u, 0.85) * h * 0.34;
        const noise =
          Math.sin(u * 9.5 + p * 1.9 + t * 0.0012) * spread * 0.28 +
          Math.sin(u * 21.0 - t * 0.0009 + p * 3.1) * spread * 0.11;
        const drift = -Math.sin(u * Math.PI * 1.3) * h * 0.12 + bias * spread * 1.8;
        const y = midY + drift + noise;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = p === 3 ? C.orange : 'rgba(96, 148, 244, 0.34)';
      ctx.lineWidth = p === 3 ? 2.2 : 1.1;
      ctx.stroke();
    }

    for (let k = 1; k <= 4; k++) {
      const u = ((k * 0.22 + t * 0.00012) % 0.88) + 0.08;
      drawGlowDot(ctx, lerp(x0, x1, u), midY - Math.sin(u * Math.PI * 1.3) * h * 0.12, 3.2, k % 2 === 0 ? C.teal : C.amber, 10, 0.45);
    }
    drawGlowDot(ctx, x0, midY, 4.2, C.ink, 12, 0.4);
  }

  /* 09 — Lie-Group Latent Representations for Belief-Space Navigation:
     SO(3) Belief Sphere -> Articulated Robotic Hand -> Shadow Puppet Projection */
  function vizLie(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);
    const phase = Math.sin(t * 0.0013);
    const alignProgress = 0.5 + 0.5 * Math.sin(t * 0.0009); // belief narrows toward target

    // 1. Left: Compact SO(3) Latent Sphere + Belief Covariance Ellipse
    const sx = w * 0.17;
    const sy = h * 0.54;
    const sR = Math.min(w * 0.12, h * 0.29);

    ctx.beginPath();
    ctx.arc(sx, sy, sR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(96, 148, 244, 0.06)';
    ctx.fill();
    ctx.strokeStyle = C.hairStrong;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Equator & meridian
    ctx.beginPath();
    ctx.ellipse(sx, sy, sR, sR * 0.36, 0.18, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(243,239,232,0.16)';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, sy, sR * 0.38, sR, 0.1, 0, Math.PI * 2);
    ctx.stroke();

    // Shrinking belief-space uncertainty ellipse sliding along geodesic
    const bx = sx + lerp(-sR * 0.36, sR * 0.28, alignProgress);
    const by = sy + lerp(sR * 0.24, -sR * 0.26, alignProgress);
    const bRad = lerp(14, 6, alignProgress);
    ctx.beginPath();
    ctx.ellipse(bx, by, bRad, bRad * 0.65, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = C.orangeSoft;
    ctx.fill();
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    drawGlowDot(ctx, bx, by, 3, C.orange, 9, 0.5);

    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'center';
    ctx.fillText('SO(3) belief', sx, sy + sR + 15);

    // Arrow from SO(3) latent VAE to Robotic Hand
    drawArrow(ctx, sx + sR + 8, sy, w * 0.37, sy, C.orange, 1.3, 5.5);

    // 2. Center: Articulated 5-Finger Robotic Hand rotating smoothly
    const hx = w * 0.49;
    const hy = h * 0.60;
    const handRot = -0.14 + phase * 0.12;
    const scale = Math.min(w / 480, h / 260);

    // Warm light beam cone from behind hand onto the shadow screen (right)
    const screenX = w * 0.82;
    const beam = ctx.createLinearGradient(hx - 10, hy - 12, screenX, h * 0.5);
    beam.addColorStop(0, 'rgba(232, 114, 28, 0.16)');
    beam.addColorStop(1, 'rgba(232, 114, 28, 0.03)');
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy - 20);
    ctx.lineTo(screenX - 8, h * 0.16);
    ctx.lineTo(screenX - 8, h * 0.84);
    ctx.lineTo(hx - 14, hy + 24);
    ctx.closePath();
    ctx.fillStyle = beam;
    ctx.fill();

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(handRot);
    ctx.scale(scale, scale);

    // Wrist actuator
    drawRoundRect(ctx, -15, 22, 30, 18, 4);
    ctx.fillStyle = '#1b2232';
    ctx.fill();
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Mechanical Palm
    drawRoundRect(ctx, -20, -18, 40, 40, 9);
    ctx.fillStyle = '#202738';
    ctx.fill();
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Central attitude coordinate dot on palm
    drawGlowDot(ctx, 0, 2, 3.2, C.orange, 9, 0.5);

    // 4 articulated fingers (index, middle, ring, pinky) + thumb
    const fingers = [
      { bx: -14, by: -18, l1: 22, l2: 16, a1: -0.26 + phase * 0.18, a2: 0.25 + phase * 0.14 }, // index (ear 1)
      { bx: -4,  by: -19, l1: 25, l2: 17, a1: -0.06 - phase * 0.12, a2: 0.16 },                // middle (ear 2)
      { bx: 6,   by: -18, l1: 21, l2: 15, a1: 0.28 + phase * 0.10,  a2: 0.45 },                // ring (snout)
      { bx: 15,  by: -15, l1: 17, l2: 12, a1: 0.56 + phase * 0.16,  a2: 0.42 }                 // pinky (jaw)
    ];

    fingers.forEach((f) => {
      const j1x = f.bx + Math.sin(f.a1) * f.l1;
      const j1y = f.by - Math.cos(f.a1) * f.l1;
      const j2x = j1x + Math.sin(f.a1 + f.a2) * f.l2;
      const j2y = j1y - Math.cos(f.a1 + f.a2) * f.l2;

      ctx.beginPath();
      ctx.moveTo(f.bx, f.by);
      ctx.lineTo(j1x, j1y);
      ctx.lineTo(j2x, j2y);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Mechanical joint pins
      drawGlowDot(ctx, f.bx, f.by, 2.2, C.orange, 0, 0);
      drawGlowDot(ctx, j1x, j1y, 2.1, C.teal, 0, 0);
    });

    // Articulated thumb on left
    const t1x = -20 - 14, t1y = 4 - 12;
    const t2x = t1x - 10, t2y = t1y - 10 + phase * 4;
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.lineTo(t1x, t1y);
    ctx.lineTo(t2x, t2y);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.stroke();
    drawGlowDot(ctx, -20, 4, 2.2, C.orange, 0, 0);
    drawGlowDot(ctx, t1x, t1y, 2.1, C.teal, 0, 0);

    ctx.restore();

    ctx.fillStyle = C.inkSoft;
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('robotic hand', hx, h - 14);

    // 3. Right: Projection Screen with Shadow-Puppet Silhouette + Dashed Target
    const sw = w * 0.24;
    const sh = h * 0.72;
    const scrLeft = w - sw - 16;
    const scrTop = h * 0.14;

    drawRoundRect(ctx, scrLeft, scrTop, sw, sh, 8);
    ctx.fillStyle = '#18130f';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 114, 28, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Helper to draw stylized wolf/rabbit shadow-puppet head silhouette
    function tracePuppet(px, py, rot, sc) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.moveTo(-22, 24);
      ctx.lineTo(-22, 0);
      ctx.lineTo(-14, -26); // back ear
      ctx.lineTo(-6, -8);
      ctx.lineTo(0, -28);   // front ear
      ctx.lineTo(6, -6);
      ctx.lineTo(24, -2);   // upper snout
      ctx.lineTo(22, 6);
      ctx.lineTo(8, 8);
      ctx.lineTo(20, 14);   // lower jaw
      ctx.lineTo(14, 20);
      ctx.lineTo(-4, 16);
      ctx.lineTo(-10, 24);
      ctx.closePath();
      ctx.restore();
    }

    const pcx = scrLeft + sw * 0.5;
    const pcy = scrTop + sh * 0.52;
    const pScale = Math.min(sw / 72, sh / 78);

    // Target shadow outline (dashed emerald)
    tracePuppet(pcx, pcy, 0, pScale);
    ctx.strokeStyle = C.teal;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Actual cast shadow silhouette aligning toward target
    const errRot = (1 - alignProgress) * 0.26 * Math.sin(t * 0.0013);
    tracePuppet(pcx, pcy, errRot, pScale);
    ctx.fillStyle = 'rgba(232, 114, 28, 0.34)';
    ctx.fill();
    ctx.strokeStyle = C.amber;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = C.amber;
    ctx.font = '600 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHADOW TARGET', pcx, scrTop + 13);
  }

  /* 10 — Schrödinger Solver (arXiv:2104.04795):
     1D Particle-in-a-Box PINN trained with EM-PSO + Probability Norm R(p)
     Alternating between n=1 (E1 -> 4.9347) and n=2 (E2 -> 19.7383) */
  function vizSchrodinger(ctx, w, h, t) {
    drawSubtleGrid(ctx, w, h, 24);

    // 7-second training cycle alternating n=1 and n=2 (exact Section VI experiments)
    const period = 6800;
    const modeIdx = Math.floor(t / period) % 2;
    const n = modeIdx + 1;
    const localU = (t % period) / period;
    // Fast EM-PSO convergence from epoch 0 -> 1, then hold steady briefly
    const conv = Math.min(1, localU / 0.72);
    const ease = 1 - Math.pow(1 - conv, 3);

    const exactE = n === 1 ? 4.9348 : 19.7392;
    const startE = n === 1 ? 5.62 : 20.65;
    const curE = lerp(startE, n === 1 ? 4.9347 : 19.7383, ease);
    const curProb = lerp(0.32, 1.0001, ease);
    const curLoss = lerp(1.45, n === 1 ? 0.016 : 0.029, ease);

    // Left panel: Potential well x in [0, 1], V = infinity walls
    const padL = 24;
    const wellW = w * 0.56;
    const wellTop = 28;
    const wellBot = h - 26;
    const wellMid = (wellTop + wellBot) * 0.52;
    const amp = (wellBot - wellTop) * 0.36;

    ctx.fillStyle = C.inkSoft;
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Particle-in-a-Box · n=${n} (EM-PSO)`, padL, 16);

    // Potential well walls (V = ∞)
    ctx.strokeStyle = C.hairStrong;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padL, wellTop);
    ctx.lineTo(padL, wellBot);
    ctx.lineTo(padL + wellW, wellBot);
    ctx.lineTo(padL + wellW, wellTop);
    ctx.stroke();

    // Zero baseline inside box
    ctx.beginPath();
    ctx.moveTo(padL, wellMid);
    ctx.lineTo(padL + wellW, wellMid);
    ctx.strokeStyle = 'rgba(243,239,232,0.12)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // Analytical target ψ_n(x) = √2 sin(nπx) (dashed teal)
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const u = i / 72;
      const x = padL + u * wellW;
      const y = wellMid - Math.sin(n * Math.PI * u) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(52, 199, 156, 0.72)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);

    // EM-PSO PINN prediction ψ̂(x) converging from noisy initial guess
    function predPsi(u) {
      const target = Math.sin(n * Math.PI * u);
      const err = (1 - ease) * (0.55 * Math.sin((n + 1.5) * Math.PI * u + 0.7) - 0.35 * target);
      return (target + err) * Math.sin(Math.PI * u * 1.0); // boundary mask u(1-u)
    }

    // Shaded |ψ̂(x)|² probability density
    ctx.beginPath();
    ctx.moveTo(padL, wellMid);
    for (let i = 0; i <= 72; i++) {
      const u = i / 72;
      const v = predPsi(u);
      ctx.lineTo(padL + u * wellW, wellMid - v * v * amp * 0.78);
    }
    ctx.lineTo(padL + wellW, wellMid);
    ctx.closePath();
    ctx.fillStyle = 'rgba(232, 114, 28, 0.16)';
    ctx.fill();

    // Solid burnt-orange EM-PSO predicted wavefunction
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const u = i / 72;
      const x = padL + u * wellW;
      const y = wellMid - predPsi(u) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Swarm collocation points settling onto ψ_n(x)
    for (let k = 1; k <= 7; k++) {
      const u = k / 8;
      const x = padL + u * wellW;
      const jitter = (1 - ease) * Math.sin(t * 0.008 + k * 2.1) * 14;
      const y = wellMid - predPsi(u) * amp + jitter;
      drawGlowDot(ctx, x, y, 2.7, C.amber, 8, 0.45);
    }

    ctx.fillStyle = C.muted;
    ctx.font = '500 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('x=0', padL, wellBot + 13);
    ctx.textAlign = 'right';
    ctx.fillText('x=1 (V=∞)', padL + wellW, wellBot + 13);

    // Right panel: Live paper telemetry (Eigenenergy E, Prob Norm R(p), PDE Residual D[f])
    const rx = padL + wellW + 16;
    const rw = w - rx - 16;

    // Box 1: Eigenenergy E
    drawRoundRect(ctx, rx, wellTop, rw, 44, 8);
    ctx.fillStyle = C.panel; ctx.fill();
    ctx.strokeStyle = C.hair; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.font = '500 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`EIGENENERGY E${n}`, rx + 10, wellTop + 14);
    ctx.fillStyle = C.amber;
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(curE.toFixed(4), rx + 10, wellTop + 32);
    ctx.fillStyle = C.teal;
    ctx.font = '500 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`exact ${exactE.toFixed(2)}`, rx + rw - 8, wellTop + 32);

    // Box 2: Probability Regularization ∫|ψ|²dx -> 1
    const b2Y = wellTop + 52;
    drawRoundRect(ctx, rx, b2Y, rw, 44, 8);
    ctx.fillStyle = C.panel; ctx.fill();
    ctx.strokeStyle = C.hair; ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'left';
    ctx.fillText('∫|ψ|²dx  R(p)', rx + 10, b2Y + 14);
    ctx.fillStyle = C.teal;
    ctx.textAlign = 'right';
    ctx.fillText(curProb.toFixed(3), rx + rw - 8, b2Y + 14);
    drawRoundRect(ctx, rx + 10, b2Y + 25, rw - 20, 8, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    drawRoundRect(ctx, rx + 10, b2Y + 25, (rw - 20) * Math.min(1, curProb), 8, 4);
    ctx.fillStyle = C.teal; ctx.fill();

    // Box 3: PDE Residual D[f] decay sparkline
    const b3Y = b2Y + 52;
    const b3H = Math.max(44, wellBot - b3Y);
    drawRoundRect(ctx, rx, b3Y, rw, b3H, 8);
    ctx.fillStyle = C.panel; ctx.fill();
    ctx.strokeStyle = C.hair; ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'left';
    ctx.fillText('PDE LOSS D[ψ̂]', rx + 10, b3Y + 14);
    ctx.fillStyle = C.orange;
    ctx.textAlign = 'right';
    ctx.fillText(curLoss.toFixed(3), rx + rw - 8, b3Y + 14);

    ctx.beginPath();
    const lx0 = rx + 10, lw = rw - 20;
    const lTop = b3Y + 22, lBot = b3Y + b3H - 8;
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      if (u > conv) break;
      const val = Math.exp(-u * 4.2);
      const x = lx0 + u * lw;
      const y = lerp(lBot, lTop, val);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  /* 11 — ISRO RRSC Jodhpur Satellite Segmentation (RRSC Compre Report.pdf):
     Vibrant 3-panel triptych matching Pages 38, 42, 46–47!
     Alternates between Solar Farms (DeepLabV3+) and Sand Dunes (U-Net) with
     warm Rajasthan desert imagery + signature Solaris crimson-red & bright-yellow masks! */
  function vizIsro(ctx, w, h, t) {
    const padX = 16;
    const topY = 26;
    const gap = 10;
    const panelW = (w - padX * 2 - gap * 2) / 3;
    const panelH = Math.min(h - topY - 24, panelW * 1.02);
    const py = topY + (h - topY - 22 - panelH) * 0.5;

    // Alternate cleanly between Solar Farms (DeepLabV3+) and Sand Dunes (U-Net)
    const scenePeriod = 5600;
    const isSolar = Math.floor(t / scenePeriod) % 2 === 0;
    const scanU = ((t % scenePeriod) / scenePeriod);
    const sweepRatio = Math.min(1, scanU / 0.72);

    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = C.amber;
    ctx.fillText(isSolar ? 'RRSC JODHPUR · SOLAR FARMS (DeepLabV3+)' : 'RRSC JODHPUR · SAND DUNES (U-Net)', padX, 8);

    // Polygon shapes inspired directly by Report Fig. 38, 46 (Solar) & Fig. 49 (Sand Dunes)
    function traceSolarPoly(ox, oy, pw, ph, smooth = false) {
      ctx.beginPath();
      if (!smooth) {
        // Sharp polygonal Ground Truth boundary (Page 46)
        ctx.moveTo(ox + pw * 0.28, oy + ph * 0.98);
        ctx.lineTo(ox + pw * 0.34, oy + ph * 0.50);
        ctx.lineTo(ox + pw * 0.56, oy + ph * 0.36);
        ctx.lineTo(ox + pw * 0.86, oy + ph * 0.44);
        ctx.lineTo(ox + pw * 0.68, oy + ph * 0.64);
        ctx.lineTo(ox + pw * 0.76, oy + ph * 0.80);
        ctx.lineTo(ox + pw * 0.72, oy + ph * 0.98);
      } else {
        // Softened DeepLabV3+ predicted mask silhouette (Page 46 right)
        ctx.moveTo(ox + pw * 0.30, oy + ph * 0.98);
        ctx.quadraticCurveTo(ox + pw * 0.31, oy + ph * 0.52, ox + pw * 0.54, oy + ph * 0.40);
        ctx.quadraticCurveTo(ox + pw * 0.78, oy + ph * 0.38, ox + pw * 0.76, oy + ph * 0.62);
        ctx.quadraticCurveTo(ox + pw * 0.80, oy + ph * 0.84, ox + pw * 0.72, oy + ph * 0.98);
      }
      ctx.closePath();
    }

    function traceDunePoly(ox, oy, pw, ph, smooth = false) {
      ctx.beginPath();
      ctx.moveTo(ox, oy + ph);
      ctx.lineTo(ox, oy + ph * 0.42);
      if (!smooth) {
        ctx.lineTo(ox + pw * 0.22, oy + ph * 0.56);
        ctx.lineTo(ox + pw * 0.58, oy + ph * 0.26);
        ctx.lineTo(ox + pw * 0.68, oy + ph * 0.44);
        ctx.lineTo(ox + pw * 0.56, oy + ph * 0.74);
        ctx.lineTo(ox + pw * 0.82, oy + ph * 0.60);
        ctx.lineTo(ox + pw, oy + ph * 0.68);
      } else {
        ctx.bezierCurveTo(ox + pw * 0.28, oy + ph * 0.52, ox + pw * 0.48, oy + ph * 0.24, ox + pw * 0.66, oy + ph * 0.42);
        ctx.bezierCurveTo(ox + pw * 0.72, oy + ph * 0.62, ox + pw * 0.82, oy + ph * 0.58, ox + pw, oy + ph * 0.66);
      }
      ctx.lineTo(ox + pw, oy + ph);
      ctx.closePath();
    }

    const x1 = padX;
    const x2 = padX + panelW + gap;
    const x3 = padX + (panelW + gap) * 2;

    // --- PANEL 1: Vibrant Satellite Tile (Warm Rajasthan Desert Ochre + Dark Blue Solar Panels / Rippled Dunes) ---
    ctx.save();
    drawRoundRect(ctx, x1, py, panelW, panelH, 6);
    ctx.clip();

    const sandGrad = ctx.createLinearGradient(x1, py, x1 + panelW, py + panelH);
    if (isSolar) {
      sandGrad.addColorStop(0, '#c89b79');
      sandGrad.addColorStop(0.5, '#b68362');
      sandGrad.addColorStop(1, '#9b6b4d');
    } else {
      sandGrad.addColorStop(0, '#78665e');
      sandGrad.addColorStop(0.45, '#b97e5c');
      sandGrad.addColorStop(1, '#d48d63');
    }
    ctx.fillStyle = sandGrad;
    ctx.fillRect(x1, py, panelW, panelH);

    // Subtle desert texture patches
    for (let k = 0; k < 14; k++) {
      const rx = x1 + ((k * 37) % 100) / 100 * panelW;
      const ry = py + ((k * 53) % 100) / 100 * panelH;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(62, 46, 38, 0.16)' : 'rgba(245, 206, 168, 0.14)';
      ctx.beginPath();
      ctx.ellipse(rx, ry, 18, 11, k, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isSolar) {
      // Dark indigo-slate solar photovoltaic array strips (like Page 46 left)
      traceSolarPoly(x1, py, panelW, panelH, false);
      ctx.fillStyle = '#334059';
      ctx.fill();
      ctx.save();
      ctx.clip();
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = c % 2 === 0 ? '#243047' : '#4a5b7a';
        ctx.fillRect(x1 + panelW * (0.28 + c * 0.072), py + panelH * 0.34, panelW * 0.045, panelH * 0.66);
      }
      ctx.restore();
    } else {
      // Sweeping Rajasthan desert sand dune ripples
      traceDunePoly(x1, py, panelW, panelH, false);
      ctx.fillStyle = '#cf8555';
      ctx.fill();
      ctx.save();
      ctx.clip();
      for (let r = 0; r < 9; r++) {
        ctx.beginPath();
        ctx.moveTo(x1, py + panelH * (0.3 + r * 0.09));
        ctx.quadraticCurveTo(x1 + panelW * 0.5, py + panelH * (0.22 + r * 0.09), x1 + panelW, py + panelH * (0.35 + r * 0.09));
        ctx.strokeStyle = 'rgba(255, 224, 185, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Vibrant sweeping orbital scanline over Panel 1
    const sLine = x1 + sweepRatio * panelW;
    ctx.beginPath();
    ctx.moveTo(sLine, py);
    ctx.lineTo(sLine, py + panelH);
    ctx.strokeStyle = C.yellow;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    drawRoundRect(ctx, x1, py, panelW, panelH, 6);
    ctx.strokeStyle = C.hairStrong; ctx.lineWidth = 1; ctx.stroke();

    // --- PANEL 2: Ground Truth Solaris 3-Channel Mask (Pure Black + Crimson Red + Electric Yellow Border!) ---
    ctx.save();
    drawRoundRect(ctx, x2, py, panelW, panelH, 6);
    ctx.clip();
    ctx.fillStyle = '#050608';
    ctx.fillRect(x2, py, panelW, panelH);

    if (isSolar) traceSolarPoly(x2, py, panelW, panelH, false);
    else traceDunePoly(x2, py, panelW, panelH, false);
    ctx.fillStyle = C.crimson;
    ctx.fill();
    ctx.strokeStyle = C.yellow;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    drawRoundRect(ctx, x2, py, panelW, panelH, 6);
    ctx.strokeStyle = C.hairStrong; ctx.lineWidth = 1; ctx.stroke();

    // --- PANEL 3: Model Prediction Mask sweeping in sync with orbital scan ---
    ctx.save();
    drawRoundRect(ctx, x3, py, panelW, panelH, 6);
    ctx.clip();
    ctx.fillStyle = '#050608';
    ctx.fillRect(x3, py, panelW, panelH);

    // Reveal prediction smoothly left-to-right as scan sweeps
    ctx.save();
    ctx.beginPath();
    ctx.rect(x3, py, panelW * sweepRatio, panelH);
    ctx.clip();
    if (isSolar) {
      traceSolarPoly(x3, py, panelW, panelH, true);
      ctx.fillStyle = C.crimson;
      ctx.fill();
      // Subtle yellow-orange edge glow matching U-Net/Solaris visualization
      ctx.strokeStyle = 'rgba(255, 228, 56, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      traceDunePoly(x3, py, panelW, panelH, true);
      ctx.fillStyle = C.crimson;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 228, 56, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();

    // Synced bright scan beam on Panel 3
    const sLine3 = x3 + sweepRatio * panelW;
    ctx.beginPath();
    ctx.moveTo(sLine3, py);
    ctx.lineTo(sLine3, py + panelH);
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    drawRoundRect(ctx, x3, py, panelW, panelH, 6);
    ctx.strokeStyle = C.orange; ctx.lineWidth = 1.1; ctx.stroke();

    // Crisp bottom captions beneath the 3 panels
    const capY = py + panelH + 11;
    ctx.font = '600 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.inkSoft;
    ctx.fillText('SATELLITE RGB', x1 + panelW * 0.5, capY);
    ctx.fillStyle = C.yellow;
    ctx.fillText('GROUND TRUTH', x2 + panelW * 0.5, capY);
    ctx.fillStyle = C.orange;
    ctx.fillText('PREDICTION', x3 + panelW * 0.5, capY);
  }

  /* 12 — Bayesian Multi-Factor Fama-French Portfolio Optimization (STATIC / STAGNANT!)
     Publication-grade static chart: 3 Fama-French factors -> Bayesian shrinkage ->
     Markowitz efficient frontier across 30 U.S. industries showing -15% volatility. */
  function vizPortfolioStatic(ctx, w, h) {
    drawSubtleGrid(ctx, w, h, 24);

    // Left compact inset: Fama-French 3-Factor Posterior Box
    const fx = 16;
    const fy = 16;
    const fw = Math.min(132, w * 0.30);
    const fh = h - 32;

    drawRoundRect(ctx, fx, fy, fw, fh, 9);
    ctx.fillStyle = C.panel;
    ctx.fill();
    ctx.strokeStyle = C.hairStrong;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = C.amber;
    ctx.font = '600 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('FAMA-FRENCH 3F', fx + 10, fy + 10);

    ctx.fillStyle = C.muted;
    ctx.font = '500 8px "JetBrains Mono", monospace';
    ctx.fillText('Bayesian shrinkage', fx + 10, fy + 24);

    const factors = [
      { name: 'Mkt-RF', val: 0.84, col: C.orange },
      { name: 'SMB',    val: 0.42, col: C.teal },
      { name: 'HML',    val: 0.58, col: C.blue }
    ];
    const barW = fw - 20;
    factors.forEach((f, i) => {
      const y = fy + 46 + i * 32;
      ctx.fillStyle = C.inkSoft;
      ctx.font = '600 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(f.name, fx + 10, y);
      ctx.fillStyle = C.muted;
      ctx.textAlign = 'right';
      ctx.fillText(`β=${f.val.toFixed(2)}`, fx + fw - 10, y);

      drawRoundRect(ctx, fx + 10, y + 13, barW, 6, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fill();
      drawRoundRect(ctx, fx + 10, y + 13, barW * f.val, 6, 3);
      ctx.fillStyle = f.col;
      ctx.fill();
    });

    ctx.fillStyle = C.muted;
    ctx.font = '500 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('30 US industries', fx + 10, fy + fh - 30);
    ctx.fillStyle = C.teal;
    ctx.fillText('Σ̂_Bayes → QP', fx + 10, fy + fh - 17);

    // Right main plot: Static Markowitz Efficient Frontier (Risk σ vs Return E[r])
    const left = fx + fw + 26;
    const right = w - 18;
    const top = 22;
    const bottom = h - 28;
    const spanX = right - left;
    const spanY = bottom - top;

    // Axes
    ctx.strokeStyle = C.hairStrong;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();

    const bayesY = (u) => bottom - spanY * (0.14 + 0.72 * Math.sqrt(Math.max(0.01, u)));
    const sampleY = (u) => bottom - spanY * (0.08 + 0.62 * Math.sqrt(Math.max(0.01, u - 0.08)));

    // 30 deterministic U.S. industry portfolios scatter points
    for (let i = 0; i < 30; i++) {
      const u = 0.14 + ((i + 0.5) / 30) * 0.80;
      const spread = (Math.sin(i * 4.37 + 1.1) * 0.5 + 0.5) * spanY * (0.16 + 0.24 * (1 - u));
      const x = left + u * spanX;
      const y = Math.min(bottom - 6, bayesY(u) + 12 + spread);
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(96, 148, 244, 0.62)' : 'rgba(243, 239, 232, 0.30)';
      ctx.fill();
    }

    // Baseline Sample-Covariance Frontier (dashed muted rose)
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = 0.14 + (i / 60) * 0.80;
      const x = left + u * spanX;
      const y = sampleY(u);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(224, 108, 101, 0.55)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    // Bayesian Fama-French Efficient Frontier (solid crisp teal)
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const u = 0.05 + (i / 70) * 0.88;
      const x = left + u * spanX;
      const y = bayesY(u);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.teal;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Explicit comparison at equal target return: Sample Cov vs Bayesian (-15% volatility!)
    const optU = 0.30;
    const baseU = 0.50;
    const optX = left + optU * spanX;
    const optY = bayesY(optU);
    const baseX = left + baseU * spanX;

    // Horizontal volatility reduction arrow (Baseline -> Bayesian)
    drawArrow(ctx, baseX - 5, optY, optX + 9, optY, C.amber, 1.6, 6);

    // Baseline marker
    ctx.beginPath();
    ctx.arc(baseX, optY, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = C.rose;
    ctx.fill();

    // Bayesian optimal portfolio marker
    drawGlowDot(ctx, optX, optY, 5, C.orange, 14, 0.5);
    ctx.beginPath();
    ctx.arc(optX, optY, 5, 0, Math.PI * 2);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Clear callout labels
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = C.amber;
    ctx.fillText('−15% σ', (optX + baseX) * 0.5, optY + 15);

    ctx.fillStyle = C.teal;
    ctx.textAlign = 'right';
    ctx.fillText('Bayesian frontier', right, top + 6);
    ctx.fillStyle = C.rose;
    ctx.fillText('Sample baseline', right, top + 20);

    ctx.fillStyle = C.muted;
    ctx.font = '500 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('volatility (σ)', right, bottom + 15);
    ctx.textAlign = 'left';
    ctx.fillText('E[r]', left + 6, top + 4);
  }

  const ANIMATED_DRAWERS = {
    compass: vizCompass,
    lora: vizLora,
    calver: vizCalver,
    ostc: vizOstc,
    moecluster: vizMoeCluster,
    gp: vizGP,
    hmc: vizHmc,
    sde: vizSde,
    lie: vizLie,
    schrodinger: vizSchrodinger,
    isro: vizIsro
  };

  const STATIC_DRAWERS = {
    portfolio: vizPortfolioStatic
  };

  /* ------------------------------------------------------------------------
     Static Canvas Renderer (drawn once + on resize / filter reveal)
     ------------------------------------------------------------------------ */
  const staticCanvases = [...document.querySelectorAll('.project-viz[data-static="true"]')];
  function renderStaticCanvases() {
    staticCanvases.forEach((canvas) => {
      if (canvas.offsetParent === null) return;
      const fn = STATIC_DRAWERS[canvas.dataset.viz];
      if (!fn) return;
      const { ctx, w, h } = syncCanvasSize(canvas, 2);
      ctx.clearRect(0, 0, w, h);
      fn(ctx, w, h);
    });
  }
  renderStaticCanvases();
  window.addEventListener('resize', renderStaticCanvases);

  /* ------------------------------------------------------------------------
     Viewport-Aware Animated Project Canvas Loop
     ------------------------------------------------------------------------ */
  const animatedCanvases = [...document.querySelectorAll('.project-viz:not([data-static="true"])')];
  const visibleCanvases = new Set(animatedCanvases);

  if ('IntersectionObserver' in window) {
    visibleCanvases.clear();
    const vizObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleCanvases.add(entry.target);
          else visibleCanvases.delete(entry.target);
        });
      },
      { rootMargin: '140px 0px 140px 0px' }
    );
    animatedCanvases.forEach((c) => vizObserver.observe(c));
  }

  function renderAnimatedProjects(now) {
    const targets = reduceMotion ? animatedCanvases : [...visibleCanvases];
    targets.forEach((canvas) => {
      if (canvas.offsetParent === null) return;
      const fn = ANIMATED_DRAWERS[canvas.dataset.viz];
      if (!fn) return;
      const { ctx, w, h } = syncCanvasSize(canvas, 2);
      ctx.clearRect(0, 0, w, h);
      fn(ctx, w, h, now);
    });

    if (!reduceMotion) requestAnimationFrame(renderAnimatedProjects);
  }
  requestAnimationFrame(renderAnimatedProjects);
})();
