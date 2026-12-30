/* ============================================================================
   LUNIVERSE — Main Application Controller
   Loading Screen · Warp Navigation · Interactive Orbit · Stardust Pad · Modals
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  /* --------------------------------------------------------------------------
     1. Loading Screen ("Entering Luniverse...")
     -------------------------------------------------------------------------- */
  const loader = document.getElementById('loader-screen');
  const progressBar = document.getElementById('loader-progress-bar');
  const progressPct = document.getElementById('loader-pct');
  const statusText = document.getElementById('loader-status');
  const skipBtn = document.getElementById('loader-skip');

  const statusPhrases = [
    'Aligning lunar orbits...',
    'Polishing stardust trails...',
    'Lighting cosmic constellations...',
    'Opening portal to Luniverse...'
  ];

  let progress = 0;
  let loaderDismissed = false;

  function dismissLoader() {
    if (loaderDismissed) return;
    loaderDismissed = true;
    if (progressBar) progressBar.style.width = '100%';
    if (progressPct) progressPct.textContent = '100%';
    setTimeout(() => {
      if (loader) loader.classList.add('hidden');
      document.body.classList.remove('is-loading');
      if (window.LuniverseCosmos) window.LuniverseCosmos.spawnShower(3);
    }, 260);
  }

  const loaderTimer = setInterval(() => {
    if (loaderDismissed) {
      clearInterval(loaderTimer);
      return;
    }
    progress = Math.min(100, progress + (3 + Math.random() * 5.5));
    if (progressBar) progressBar.style.width = progress.toFixed(0) + '%';
    if (progressPct) progressPct.textContent = Math.round(progress) + '%';
    if (statusText) {
      const idx = Math.min(statusPhrases.length - 1, Math.floor((progress / 100) * statusPhrases.length));
      statusText.textContent = statusPhrases[idx];
    }
    if (progress >= 100) {
      clearInterval(loaderTimer);
      dismissLoader();
    }
  }, 65);

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      clearInterval(loaderTimer);
      dismissLoader();
    });
  }

  /* --------------------------------------------------------------------------
     2. Toast Helper
     -------------------------------------------------------------------------- */
  const toast = document.getElementById('cosmic-toast');
  let toastTimeout;
  function showToast(message) {
    if (!toast) return;
    toast.innerHTML = '<span>✦</span> ' + message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  /* --------------------------------------------------------------------------
     3. Sound Toggle Controller
     -------------------------------------------------------------------------- */
  const soundBtn = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-label');
  if (soundBtn && window.LuniverseAudio) {
    soundBtn.addEventListener('click', async () => {
      const playing = await window.LuniverseAudio.toggle();
      soundBtn.classList.toggle('playing', playing);
      soundBtn.setAttribute('aria-pressed', String(playing));
      if (soundLabel) soundLabel.textContent = playing ? 'Sound On' : 'Space Sound';
      showToast(playing ? 'Ambient space soundscape drifting softly' : 'Space audio muted');
    });
  }

  /* --------------------------------------------------------------------------
     4. Smooth Space-Travel Warp Navigation + Scroll Spy
     -------------------------------------------------------------------------- */
  const sectionLabels = {
    moon: 'Warping to 01 · The Moon',
    nebula: 'Entering 02 · Nebula',
    tech: 'Orbiting 03 · Tech Planet',
    orbit: 'Launching to 04 · Orbit',
    stardust: 'Drifting to 05 · Stardust',
    constellation: 'Mapping 06 · Constellation'
  };

  function warpToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    if (window.LuniverseCosmos) window.LuniverseCosmos.triggerWarp(sectionLabels[id] || 'Warping...');
    if (window.LuniverseAudio) window.LuniverseAudio.playWarp();
    setTimeout(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 160);
  }

  document.querySelectorAll('[data-warp]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.getAttribute('data-warp');
      if (id && document.getElementById(id)) {
        e.preventDefault();
        warpToSection(id);
        const drawer = document.getElementById('mobile-drawer');
        if (drawer) drawer.classList.remove('open');
      }
    });
  });

  // Mobile Menu Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
      mobileMenuBtn.textContent = open ? '✕' : '☰';
    });
  }

  // Nav Glass Elevation & Active Scroll Spy
  const topNav = document.getElementById('top-nav');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link, .rail-dot, .mobile-drawer a[data-warp]'));

  function updateScrollState() {
    if (topNav) topNav.classList.toggle('scrolled', window.scrollY > 40);
    const midpoint = window.scrollY + window.innerHeight * 0.38;
    let activeId = 'moon';
    for (const sec of sections) {
      if (midpoint >= sec.offsetTop) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      const matches = link.getAttribute('data-warp') === activeId;
      link.classList.toggle('active', matches);
    });
  }
  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  /* --------------------------------------------------------------------------
     5. Intersection Observer Reveals & Animated Skill Bars
     -------------------------------------------------------------------------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.skill-bar-fill[data-width]').forEach((bar) => {
          bar.style.width = bar.getAttribute('data-width') + '%';
        });
      }
    });
  }, { threshold: 0.14 });

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* --------------------------------------------------------------------------
     6. Nebula (About Me) Tabs
     -------------------------------------------------------------------------- */
  const nebulaTabs = document.querySelectorAll('.nebula-tab');
  const tabPanes = document.querySelectorAll('.tab-pane');
  nebulaTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      nebulaTabs.forEach((b) => b.classList.toggle('active', b === btn));
      tabPanes.forEach((p) => p.classList.toggle('active', p.id === 'tab-' + target));
      if (window.LuniverseAudio) window.LuniverseAudio.playClickChime();
    });
  });

  /* --------------------------------------------------------------------------
     7. Tech Planet Skill Filters
     -------------------------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      skillCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        const show = cat === 'all' || cardCat === cat;
        card.classList.toggle('dimmed', !show);
      });
      if (window.LuniverseAudio) window.LuniverseAudio.playClickChime();
    });
  });

  /* --------------------------------------------------------------------------
     8. Orbit — Interactive Planets & Project Modal Data
     -------------------------------------------------------------------------- */
  const PROJECTS = {
    iot: {
      planetClass: 'planet-iot',
      hasRing: true,
      kicker: 'Planet 01 · Flagship IoT Project',
      name: 'PyroSlope IoT',
      subtitle: 'Derivatives of Temperature by Temperature Sensor using IoT',
      summary: 'An intelligent real-time thermal safety monitoring system. An MCU samples a fast temperature sensor at exact intervals and applies digital filters and discrete math to compute the temperature curve\'s real-time slope (rate of change).',
      highlights: [
        'Samples temperature at exact discrete intervals to track steep heating trends before critical thresholds are breached.',
        'Transmits the calculated derivative rate over MQTT to a PID loop or safety relay for instant automated shutdowns.',
        'My Contribution: Developed embedded C/C++ firmware on an ESP32 to calculate real-time temperature derivatives.'
      ],
      layers: [
        { title: '1. Perception Layer', desc: 'Hardware & fast temperature sensors' },
        { title: '2. Edge & Cloud', desc: 'Digital filters & discrete math slope' },
        { title: '3. Communication', desc: 'Real-time MQTT data transfer' },
        { title: '4. Application / AIoT', desc: 'PID loop & safety relay actions' }
      ],
      tags: ['ESP32', 'Embedded C/C++', 'MQTT', 'Digital Filters', 'Discrete Math', 'IoT Sensors', 'PID & Safety Relay'],
      ctaLabel: 'Explore on GitHub',
      ctaUrl: 'https://github.com/sasmita-07'
    },
    award: {
      planetClass: 'planet-award',
      hasRing: false,
      kicker: 'Planet 02 · National Symposium Award',
      name: 'Convergence 2k26',
      subtitle: 'First Prize — Paper Presentation · March 12, 2026',
      summary: 'Awarded First Prize in Paper Presentation at Convergence 2k26, a National Level Symposium hosted by Nehru Institute of Technology, Anna University.',
      highlights: [
        'Secured 1st Place among presenters at a national-level technical symposium.',
        'Demonstrated clear, structured technical communication and engineering research depth.',
        'Recognized on March 12, 2026 at Nehru Institute of Technology, Coimbatore.'
      ],
      layers: [],
      tags: ['1st Prize Winner', 'Paper Presentation', 'Convergence 2k26', 'National Symposium', 'Technical Communication'],
      ctaLabel: 'Connect on LinkedIn',
      ctaUrl: 'https://linkedin.com/in/sasmita-r-nov2711'
    },
    python: {
      planetClass: 'planet-python',
      hasRing: false,
      kicker: 'Planet 03 · NPTEL Certification Milestone',
      name: 'PyJoy Nebula',
      subtitle: 'The Joy of Computing using Python · Completed Jan 2026',
      summary: 'Successfully completed the 12-week NPTEL certification course "The Joy of Computing using Python", building strong computational thinking, problem solving, and Python programming fundamentals.',
      highlights: [
        '12-week structured academic certification completed in January 2026.',
        'Strengthened core logic, algorithmic thinking, and Python programming basics.',
        'Connects software curiosity directly with engineering coursework in B.E. CCE.'
      ],
      layers: [],
      tags: ['Python', 'NPTEL Certified', '12-Week Course', 'Computational Thinking', 'Jan 2026'],
      ctaLabel: 'View GitHub Profile',
      ctaUrl: 'https://github.com/sasmita-07'
    },
    luniverse: {
      planetClass: 'planet-luniverse',
      hasRing: true,
      kicker: 'Planet 04 · Creative Web Space',
      name: 'Luniverse',
      subtitle: 'Interactive Space & Magic Personal Portfolio',
      summary: 'A personal corner of the web where engineering meets imagination — featuring a rotating 3D procedural moon, stardust cursor trails, scroll-reactive shooting stars, warp-speed navigation, an interactive constellation sketchpad, and synthesized Web Audio ambiance.',
      highlights: [
        'Built with semantic HTML5, custom cosmic CSS3, JavaScript, Three.js 3D WebGL, and the Web Audio API.',
        'Designed around a Pearl, Lavender, Lilac, Cosmic, and Midnight visual system.',
        'Crafted to showcase both technical engineering foundations and creative arts & drawing interests.'
      ],
      layers: [],
      tags: ['HTML5', 'CSS3', 'JavaScript', '3D WebGL Moon', 'Web Audio API', 'Interactive UI'],
      ctaLabel: 'Draw in Stardust Corner',
      ctaWarp: 'stardust'
    },
    future: {
      planetClass: 'planet-future',
      hasRing: false,
      kicker: 'Planet 05 · Upcoming Orbit',
      name: 'Signal Frontier',
      subtitle: 'Future Lab Slot · B.E. CCE Sophomore Journey',
      summary: 'This translucent moon marks the next orbit in Sasmita\'s engineering journey — reserved for upcoming semester builds in digital electronics, communication systems, database-backed web apps (MySQL + HTML), and AIoT experiments.',
      highlights: [
        'Actively seeking internship opportunities to apply programming skills to real-world engineering challenges.',
        'Exploring deeper intersections between embedded sensors, Java/C++/Python, and creative design.',
        'Open to collaborations, hackathons, and student innovation teams.'
      ],
      layers: [],
      tags: ['Upcoming Project', 'Open for Internships', 'Communication Systems', 'Digital Electronics', 'MySQL'],
      ctaLabel: 'Collaborate With Me',
      ctaWarp: 'constellation'
    }
  };

  // Smooth orbital simulation for the 5 planets
  const planetNodes = Array.from(document.querySelectorAll('.planet-node'));
  const solarStage = document.getElementById('solar-stage');
  let orbitPaused = false;
  let orbitTime = 0;

  const orbitConfigs = {
    iot: { rx: 112, ry: 82, speed: 0.36, angle: 0.5 },
    award: { rx: 164, ry: 118, speed: -0.25, angle: 2.3 },
    python: { rx: 214, ry: 152, speed: 0.21, angle: 4.1 },
    luniverse: { rx: 266, ry: 186, speed: -0.17, angle: 5.4 },
    future: { rx: 318, ry: 218, speed: 0.14, angle: 1.3 }
  };

  const trackMap = [
    { el: document.querySelector('.orbit-track.t1'), cfg: orbitConfigs.iot },
    { el: document.querySelector('.orbit-track.t2'), cfg: orbitConfigs.award },
    { el: document.querySelector('.orbit-track.t3'), cfg: orbitConfigs.python },
    { el: document.querySelector('.orbit-track.t4'), cfg: orbitConfigs.luniverse },
    { el: document.querySelector('.orbit-track.t5'), cfg: orbitConfigs.future }
  ];

  function updateOrbits() {
    if (solarStage && !solarStage.classList.contains('hidden-view')) {
      const sw = solarStage.clientWidth;
      const sh = solarStage.clientHeight;
      const scale = Math.min(1, sw / 760, sh / 510);
      const cx = sw * 0.5;
      const cy = sh * 0.5;

      trackMap.forEach(({ el, cfg }) => {
        if (!el) return;
        el.style.width = (cfg.rx * 2 * scale) + 'px';
        el.style.height = (cfg.ry * 2 * scale) + 'px';
      });

      if (!orbitPaused) {
        orbitTime += 0.0085;
      }

      planetNodes.forEach((node) => {
        const key = node.getAttribute('data-project');
        const cfg = orbitConfigs[key];
        if (!cfg) return;

        const a = cfg.angle + orbitTime * cfg.speed;
        const x = cx + Math.cos(a) * cfg.rx * scale;
        const y = cy + Math.sin(a) * cfg.ry * scale;
        const depth = (Math.sin(a) + 1) * 0.5; // 0 (back) .. 1 (front)

        node.style.left = x + 'px';
        node.style.top = y + 'px';
        node.style.zIndex = String(Math.round(5 + depth * 22));
        node.style.opacity = String(0.76 + depth * 0.24);
      });
    }
    requestAnimationFrame(updateOrbits);
  }
  updateOrbits();

  if (solarStage) {
    solarStage.addEventListener('pointerenter', () => { orbitPaused = true; });
    solarStage.addEventListener('pointerleave', () => { orbitPaused = false; });
  }

  // Orbit View vs Grid View Toggle
  const viewOrbitBtn = document.getElementById('view-orbit-btn');
  const viewGridBtn = document.getElementById('view-grid-btn');
  const projectGrid = document.getElementById('project-grid');

  if (viewOrbitBtn && viewGridBtn && solarStage && projectGrid) {
    viewOrbitBtn.addEventListener('click', () => {
      viewOrbitBtn.classList.add('active');
      viewGridBtn.classList.remove('active');
      solarStage.classList.remove('hidden-view');
      projectGrid.classList.add('hidden-view');
      if (window.LuniverseAudio) window.LuniverseAudio.playClickChime();
    });

    viewGridBtn.addEventListener('click', () => {
      viewGridBtn.classList.add('active');
      viewOrbitBtn.classList.remove('active');
      solarStage.classList.add('hidden-view');
      projectGrid.classList.remove('hidden-view');
      if (window.LuniverseAudio) window.LuniverseAudio.playClickChime();
    });
  }

  // Project Modal Open/Close
  const projectModal = document.getElementById('project-modal');
  const projectModalBody = document.getElementById('project-modal-body');

  function openProjectModal(key) {
    const p = PROJECTS[key];
    if (!p || !projectModal || !projectModalBody) return;

    const layerHtml = p.layers && p.layers.length
      ? `<div class="modal-section">
          <h4>Architecture Layers</h4>
          <div class="layer-flow">
            ${p.layers.map((l) => `<div class="layer-pill"><strong>${l.title}</strong><span>${l.desc}</span></div>`).join('')}
          </div>
        </div>`
      : '';

    const ctaHtml = p.ctaWarp
      ? `<button type="button" class="btn-primary modal-warp-action" data-target="${p.ctaWarp}">✦ ${p.ctaLabel}</button>`
      : `<a class="btn-primary" href="${p.ctaUrl}" target="_blank" rel="noopener noreferrer">✦ ${p.ctaLabel}</a>`;

    projectModalBody.innerHTML = `
      <div class="modal-planet-hero">
        <div class="planet-sphere modal-planet-visual ${p.planetClass}">
          ${p.hasRing ? '<span class="planet-ring-deco"></span>' : ''}
        </div>
        <div>
          <div class="modal-kicker">${p.kicker}</div>
          <h3 class="modal-title">${p.name}</h3>
          <p class="modal-subtitle">${p.subtitle}</p>
        </div>
      </div>
      <div class="modal-section">
        <h4>Mission Overview</h4>
        <p>${p.summary}</p>
      </div>
      ${layerHtml}
      <div class="modal-section">
        <h4>Highlights & Contribution</h4>
        <ul>
          ${p.highlights.map((h) => `<li>${h}</li>`).join('')}
        </ul>
      </div>
      <div class="modal-section">
        <h4>Technologies & Focus</h4>
        <div class="modal-tags">
          ${p.tags.map((t) => `<span class="cosmic-tag">${t}</span>`).join('')}
        </div>
      </div>
      <div class="modal-actions">
        ${ctaHtml}
        <button type="button" class="btn-secondary modal-close-trigger">Close Orbit</button>
      </div>
    `;

    projectModal.classList.add('open');
    projectModal.setAttribute('aria-hidden', 'false');
    if (window.LuniverseAudio) window.LuniverseAudio.playPlanetOpen();

    projectModalBody.querySelectorAll('.modal-close-trigger').forEach((b) => {
      b.addEventListener('click', () => closeModal(projectModal));
    });
    projectModalBody.querySelectorAll('.modal-warp-action').forEach((b) => {
      b.addEventListener('click', () => {
        closeModal(projectModal);
        warpToSection(b.getAttribute('data-target'));
      });
    });
  }

  document.querySelectorAll('[data-project]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openProjectModal(trigger.getAttribute('data-project'));
    });
  });

  // Resume Snapshot Modal
  const resumeModal = document.getElementById('resume-modal');
  document.querySelectorAll('[data-open-resume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (resumeModal) {
        resumeModal.classList.add('open');
        resumeModal.setAttribute('aria-hidden', 'false');
        if (window.LuniverseAudio) window.LuniverseAudio.playPlanetOpen();
      }
    });
  });

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
    const closeBtn = backdrop.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => closeModal(backdrop));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach(closeModal);
    }
  });

  /* --------------------------------------------------------------------------
     9. Stardust — Interactive Constellation Sketchpad
     -------------------------------------------------------------------------- */
  const pad = document.getElementById('stardust-pad');
  if (pad) {
    const pctx = pad.getContext('2d');
    let padColor = '#f6f2ff';
    let connectLines = true;
    let isDrawing = false;
    let lastNode = null;
    let nodes = [];

    function resizePad() {
      const rect = pad.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      pad.width = rect.width * dpr;
      pad.height = rect.height * dpr;
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redrawPad();
    }

    function drawMiniBgStars(width, height) {
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197) % 100) * 0.01 * width;
        const sy = ((i * 313) % 100) * 0.01 * height;
        pctx.fillStyle = 'rgba(246, 242, 255, ' + (0.14 + (i % 5) * 0.08) + ')';
        pctx.beginPath();
        pctx.arc(sx, sy, 0.9 + (i % 2) * 0.6, 0, Math.PI * 2);
        pctx.fill();
      }
    }

    function redrawPad() {
      const width = pad.clientWidth || 500;
      const height = pad.clientHeight || 320;
      pctx.clearRect(0, 0, width, height);
      drawMiniBgStars(width, height);

      if (connectLines) {
        pctx.save();
        for (let i = 1; i < nodes.length; i++) {
          const prev = nodes[i - 1];
          const curr = nodes[i];
          if (curr.breakLine) continue;
          pctx.strokeStyle = curr.color;
          pctx.globalAlpha = 0.42;
          pctx.lineWidth = 1.4;
          pctx.shadowBlur = 10;
          pctx.shadowColor = curr.color;
          pctx.beginPath();
          pctx.moveTo(prev.x, prev.y);
          pctx.lineTo(curr.x, curr.y);
          pctx.stroke();
        }
        pctx.restore();
      }

      nodes.forEach((n) => {
        pctx.save();
        pctx.fillStyle = n.color;
        pctx.shadowBlur = 14;
        pctx.shadowColor = n.color;
        pctx.beginPath();
        pctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        pctx.fill();

        // tiny sparkle cross on larger stars
        if (n.r > 2.8) {
          pctx.strokeStyle = n.color;
          pctx.globalAlpha = 0.7;
          pctx.lineWidth = 1;
          pctx.beginPath();
          pctx.moveTo(n.x - n.r * 2.2, n.y);
          pctx.lineTo(n.x + n.r * 2.2, n.y);
          pctx.moveTo(n.x, n.y - n.r * 2.2);
          pctx.lineTo(n.x, n.y + n.r * 2.2);
          pctx.stroke();
        }
        pctx.restore();
      });
    }

    function addPadStar(clientX, clientY, forceBreak = false) {
      const rect = pad.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (lastNode && !forceBreak && Math.hypot(x - lastNode.x, y - lastNode.y) < 18) return;
      const star = { x, y, r: 2.2 + Math.random() * 2.5, color: padColor, breakLine: forceBreak };
      nodes.push(star);
      lastNode = star;
      redrawPad();
    }

    // Seed a tiny default crescent constellation so it feels alive right away
    setTimeout(() => {
      resizePad();
      const cw = pad.clientWidth || 520;
      const ch = pad.clientHeight || 320;
      const preset = [
        [0.28, 0.36], [0.36, 0.27], [0.48, 0.25],
        [0.60, 0.33], [0.68, 0.48], [0.61, 0.64],
        [0.47, 0.70], [0.54, 0.56], [0.55, 0.42]
      ];
      nodes = preset.map(([px, py], i) => ({
        x: px * cw,
        y: py * ch,
        r: i % 2 === 0 ? 3.8 : 2.6,
        color: i % 3 === 0 ? '#f6f2ff' : (i % 3 === 1 ? '#d8b4fe' : '#c4b5fd'),
        breakLine: i === 7
      }));
      redrawPad();
    }, 150);

    pad.addEventListener('pointerdown', (e) => {
      isDrawing = true;
      addPadStar(e.clientX, e.clientY, true);
      if (window.LuniverseAudio) window.LuniverseAudio.playTone(587 + Math.random() * 440, 0.025, 0.5, 'sine');
    });
    pad.addEventListener('pointermove', (e) => {
      if (isDrawing) addPadStar(e.clientX, e.clientY, false);
    });
    window.addEventListener('pointerup', () => { isDrawing = false; });
    window.addEventListener('resize', resizePad);

    document.querySelectorAll('.color-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        document.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('active'));
        sw.classList.add('active');
        padColor = sw.getAttribute('data-color') || '#f6f2ff';
      });
    });

    const linesBtn = document.getElementById('pad-toggle-lines');
    if (linesBtn) {
      linesBtn.addEventListener('click', () => {
        connectLines = !connectLines;
        linesBtn.classList.toggle('active', connectLines);
        linesBtn.textContent = connectLines ? 'Lines: On' : 'Lines: Off';
        redrawPad();
      });
    }

    const clearBtn = document.getElementById('pad-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        nodes = [];
        lastNode = null;
        redrawPad();
        showToast('Canvas cleared — paint a new sky');
      });
    }

    const saveBtn = document.getElementById('pad-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = pad.width;
        exportCanvas.height = pad.height;
        const ectx = exportCanvas.getContext('2d');
        const bg = ectx.createRadialGradient(
          exportCanvas.width * 0.5, exportCanvas.height * 0.45, 10,
          exportCanvas.width * 0.5, exportCanvas.height * 0.45, exportCanvas.width * 0.75
        );
        bg.addColorStop(0, '#1c103d');
        bg.addColorStop(1, '#090518');
        ectx.fillStyle = bg;
        ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        ectx.drawImage(pad, 0, 0);
        const link = document.createElement('a');
        link.download = 'luniverse-constellation.png';
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
        showToast('Constellation saved as PNG ✨');
      });
    }
  }

  // Local Artwork Preview Uploader (lets Sasmita preview her drawings & crafts!)
  const artInput = document.getElementById('artwork-upload-input');
  const artGrid = document.getElementById('artwork-preview-grid');
  if (artInput && artGrid) {
    artInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []).slice(0, 6);
      files.forEach((file) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = document.createElement('img');
          img.src = ev.target.result;
          img.alt = file.name;
          img.className = 'artwork-thumb';
          artGrid.prepend(img);
        };
        reader.readAsDataURL(file);
      });
      if (files.length) showToast(`Added ${files.length} artwork preview(s) to Stardust`);
    });
  }

  /* --------------------------------------------------------------------------
     10. Constellation Contact Copy Buttons & Transmission Form
     -------------------------------------------------------------------------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Copied';
      if (navigator.clipboard && value) {
        navigator.clipboard.writeText(value).then(() => {
          showToast(`${label} copied to clipboard`);
        }).catch(() => {
          showToast(`${label}: ${value}`);
        });
      } else {
        showToast(`${label}: ${value}`);
      }
      if (window.LuniverseAudio) window.LuniverseAudio.playClickChime();
    });
  });

  // Clicking SVG constellation stars highlights / triggers actions
  document.querySelectorAll('.star-node-group').forEach((node) => {
    node.addEventListener('click', () => {
      const action = node.getAttribute('data-star-action');
      const value = node.getAttribute('data-star-value');
      if (action === 'copy' && value) {
        if (navigator.clipboard) navigator.clipboard.writeText(value).catch(() => {});
        showToast(`Copied ${value}`);
      } else if (action === 'link' && value) {
        window.open(value, '_blank', 'noopener,noreferrer');
      }
      if (window.LuniverseAudio) window.LuniverseAudio.playClickChime();
    });
  });

  const contactForm = document.getElementById('transmission-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('tx-name').value || '').trim();
      const email = (document.getElementById('tx-email').value || '').trim();
      const msg = (document.getElementById('tx-message').value || '').trim();

      if (!name || !email || !msg) {
        if (formStatus) formStatus.textContent = 'Please complete all cosmic fields before launching.';
        return;
      }

      const subject = encodeURIComponent(`Luniverse Message from ${name}`);
      const body = encodeURIComponent(`Hi Sasmita,\n\n${msg}\n\n— ${name} (${email})`);
      const mailto = `mailto:lunaticbliss27@gmail.com?subject=${subject}&body=${body}`;

      if (formStatus) {
        formStatus.innerHTML = '✦ Transmission prepared! Opening your mail app to send to <strong>lunaticbliss27@gmail.com</strong>.';
      }
      showToast('Signal launched across the constellation ✨');
      if (window.LuniverseCosmos) window.LuniverseCosmos.spawnShower(5);
      if (window.LuniverseAudio) window.LuniverseAudio.playPlanetOpen();
      window.location.href = mailto;
      contactForm.reset();
    });
  }
});
