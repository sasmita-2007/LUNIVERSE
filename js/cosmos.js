/* ============================================================================
   LUNIVERSE — Interactive Cosmos Background Engine
   Starfield · Scroll Shooting Stars · Warp-Speed Section Transitions
   ============================================================================ */

(function () {
  const canvas = document.getElementById('cosmos-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w = window.innerWidth;
  let h = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const starColors = [
    '#f6f2ff', // pearl
    '#ffffff', // pure starlight
    '#d8b4fe', // lilac
    '#c4b5fd', // lavender
    '#b8c0ff'  // lavender blue
  ];

  let stars = [];
  let shootingStars = [];
  let warpPower = 0;
  let warpTarget = 0;
  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;
  let pointerX = w * 0.5;
  let pointerY = h * 0.5;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
  }

  function initStars() {
    const count = Math.min(240, Math.floor((w * h) / 6200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      depth: 0.25 + Math.random() * 0.95,
      size: 0.65 + Math.random() * 1.9,
      alpha: 0.25 + Math.random() * 0.72,
      twinkleSpeed: 0.008 + Math.random() * 0.022,
      twinklePhase: Math.random() * Math.PI * 2,
      color: starColors[Math.floor(Math.random() * starColors.length)],
      isCross: Math.random() < 0.08
    }));
  }

  function spawnShootingStar(options = {}) {
    const fromTop = Math.random() < 0.6;
    const x = options.x !== undefined ? options.x : (fromTop ? Math.random() * w * 0.85 : -40);
    const y = options.y !== undefined ? options.y : (fromTop ? -30 : Math.random() * h * 0.55);
    const angle = (options.angle !== undefined ? options.angle : 0.42 + Math.random() * 0.34);
    const speed = (options.speed !== undefined ? options.speed : 11 + Math.random() * 9);
    const len = 85 + Math.random() * 115;

    shootingStars.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len,
      life: 1,
      decay: 0.015 + Math.random() * 0.012,
      color: Math.random() < 0.5 ? '#f6f2ff' : '#d8b4fe'
    });
  }

  // Trigger shooting stars on scroll
  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;
    lastScrollY = currentY;
    scrollVelocity = Math.max(-28, Math.min(28, delta));

    if (!reducedMotion && Math.abs(delta) > 6 && Math.random() < Math.min(0.65, Math.abs(delta) / 36)) {
      spawnShootingStar({
        x: Math.random() * w * 0.9,
        y: delta > 0 ? -20 : h * 0.1 + Math.random() * h * 0.35,
        angle: delta > 0 ? 0.38 + Math.random() * 0.32 : 0.55 + Math.random() * 0.25,
        speed: 12 + Math.min(12, Math.abs(delta) * 0.3)
      });
    }
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
  }, { passive: true });

  // Rare ambient meteor shower
  setInterval(() => {
    if (!reducedMotion && !document.hidden && Math.random() < 0.65) {
      spawnShootingStar();
    }
  }, 4200);

  function drawStar(x, y, size, alpha, color, isCross) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;

    if (isCross && size > 1.3) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = color;
      ctx.beginPath();
      const s = size * 2.2;
      ctx.moveTo(x, y - s);
      ctx.quadraticCurveTo(x, y, x + s, y);
      ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y);
      ctx.quadraticCurveTo(x, y, x, y - s);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, w, h);

    // Smoothly interpolate warp energy & scroll velocity decay
    warpPower += (warpTarget - warpPower) * 0.12;
    scrollVelocity *= 0.92;

    const cx = w * 0.5;
    const cy = h * 0.5;
    const parallaxX = ((pointerX - cx) / w) * 28;
    const parallaxY = ((pointerY - cy) / h) * 22;

    // Render starfield
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.twinklePhase += s.twinkleSpeed;
      const twinkle = 0.68 + Math.sin(s.twinklePhase) * 0.32;

      // Gentle upward drift responding to scroll
      s.y -= scrollVelocity * 0.14 * s.depth;
      if (s.y < -10) s.y = h + 10;
      if (s.y > h + 10) s.y = -10;

      const drawX = s.x - parallaxX * s.depth;
      const drawY = s.y - parallaxY * s.depth;

      if (warpPower > 0.04) {
        const dx = drawX - cx;
        const dy = drawY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const streakLen = warpPower * (38 + s.depth * 145) * Math.min(1.6, dist / 240);
        const ex = drawX + (dx / dist) * streakLen;
        const ey = drawY + (dy / dist) * streakLen;

        const grad = ctx.createLinearGradient(drawX, drawY, ex, ey);
        grad.addColorStop(0, 'rgba(246, 242, 255, 0)');
        grad.addColorStop(0.65, 'rgba(196, 181, 253, ' + (0.65 * warpPower) + ')');
        grad.addColorStop(1, 'rgba(255, 255, 255, ' + Math.min(1, 0.95 * warpPower) + ')');

        ctx.strokeStyle = grad;
        ctx.lineWidth = s.size * (0.9 + warpPower * 0.7);
        ctx.beginPath();
        ctx.moveTo(drawX, drawY);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      } else {
        drawStar(drawX, drawY, s.size, s.alpha * twinkle, s.color, s.isCross);
      }
    }

    // Render shooting stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const m = shootingStars[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life -= m.decay;

      if (m.life <= 0 || m.x > w + 200 || m.y > h + 200) {
        shootingStars.splice(i, 1);
        continue;
      }

      const norm = Math.hypot(m.vx, m.vy) || 1;
      const tailX = m.x - (m.vx / norm) * m.len * m.life;
      const tailY = m.y - (m.vy / norm) * m.len * m.life;

      const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
      grad.addColorStop(0, 'rgba(196, 181, 253, 0)');
      grad.addColorStop(0.55, 'rgba(216, 180, 254, ' + (m.life * 0.48) + ')');
      grad.addColorStop(1, 'rgba(255, 255, 255, ' + (m.life * 0.98) + ')');

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4 * m.life;
      ctx.lineCap = 'round';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#d8b4fe';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();

      // Glowing star head
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 2.2 * m.life + 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  // Public API for smooth space-travel section warps
  window.LuniverseCosmos = {
    triggerWarp(label) {
      const overlay = document.getElementById('warp-overlay');
      const labelEl = document.getElementById('warp-label');
      if (labelEl && label) labelEl.textContent = label;
      if (overlay) overlay.classList.add('active');
      warpTarget = 1;

      if (!reducedMotion) {
        spawnShootingStar({ speed: 22, angle: 0.32 });
        spawnShootingStar({ speed: 20, angle: 0.56 });
      }

      setTimeout(() => {
        warpTarget = 0;
        if (overlay) overlay.classList.remove('active');
      }, 620);
    },
    spawnShower(count = 4) {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        setTimeout(() => spawnShootingStar(), i * 160);
      }
    }
  };

  window.addEventListener('resize', resize);
  resize();
  render();
})();
