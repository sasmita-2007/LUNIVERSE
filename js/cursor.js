/* ============================================================================
   LUNIVERSE — Stardust Trail Cursor & Following Tiny Stars Engine
   Pearl · Lavender · Lilac glowing stardust trail + magnetic companion stars
   ============================================================================ */

(function () {
  const canvas = document.getElementById('stardust-cursor-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const isCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  if (!isCoarsePointer) {
    document.body.classList.add('custom-cursor-active');
  }

  let w = window.innerWidth;
  let h = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let mouseX = w * 0.5;
  let mouseY = h * 0.5;
  let smoothX = mouseX;
  let smoothY = mouseY;
  let ringX = mouseX;
  let ringY = mouseY;
  let hasMoved = false;
  let isHoveringInteractive = false;

  const palette = ['#ffffff', '#f6f2ff', '#e9d5ff', '#d8b4fe', '#c4b5fd', '#b8c0ff'];
  const particles = [];

  // Tiny stars that gently follow & orbit the cursor
  const followerStars = Array.from({ length: 6 }, (_, idx) => ({
    x: mouseX,
    y: mouseY,
    angle: (Math.PI * 2 * idx) / 6,
    radius: 18 + idx * 7,
    speed: 0.018 + idx * 0.004,
    ease: 0.05 + (6 - idx) * 0.016,
    size: 1.7 + (idx % 3) * 0.9,
    color: palette[idx % palette.length]
  }));

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addStardust(x, y, count = 2, burst = false) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? (1.2 + Math.random() * 3.8) : (0.18 + Math.random() * 1.15);
      particles.push({
        x: x + (Math.random() - 0.5) * (burst ? 8 : 10),
        y: y + (Math.random() - 0.5) * (burst ? 8 : 10),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0.4 : 0.25),
        size: burst ? (2.2 + Math.random() * 3.6) : (1.1 + Math.random() * 2.8),
        life: 1,
        decay: burst ? (0.02 + Math.random() * 0.018) : (0.022 + Math.random() * 0.026),
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        color: palette[Math.floor(Math.random() * palette.length)],
        sparkle: Math.random() < (burst ? 0.65 : 0.48)
      });
    }
    if (particles.length > 220) {
      particles.splice(0, particles.length - 220);
    }
  }

  function drawFourPointStar(x, y, radius, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#d8b4fe';
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.quadraticCurveTo(0, 0, 0, radius);
    ctx.quadraticCurveTo(0, 0, -radius, 0);
    ctx.quadraticCurveTo(0, 0, 0, -radius);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  window.addEventListener('pointermove', (e) => {
    const dist = Math.hypot(e.clientX - mouseX, e.clientY - mouseY);
    mouseX = e.clientX;
    mouseY = e.clientY;
    hasMoved = true;

    const target = e.target;
    isHoveringInteractive = Boolean(target && target.closest('a, button, [role="button"], input, textarea, .planet-node'));

    const spawnCount = Math.min(4, Math.max(1, Math.floor(dist / 8)));
    addStardust(mouseX, mouseY, spawnCount, false);
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    hasMoved = true;
    addStardust(mouseX, mouseY, 14, true);
  }, { passive: true });

  function render() {
    ctx.clearRect(0, 0, w, h);

    smoothX += (mouseX - smoothX) * 0.28;
    smoothY += (mouseY - smoothY) * 0.28;
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;

    // Draw trailing stardust particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.vy -= 0.012; // subtle magical levitation
      p.rot += p.rotSpeed;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      if (p.sparkle) {
        drawFourPointStar(p.x, p.y, p.size * (0.7 + p.life * 0.8), p.rot, p.color, p.life);
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life * 0.85);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw tiny companion stars gently following cursor
    if (hasMoved && !isCoarsePointer) {
      followerStars.forEach((fs) => {
        fs.angle += fs.speed;
        const targetX = mouseX + Math.cos(fs.angle) * fs.radius;
        const targetY = mouseY + Math.sin(fs.angle) * fs.radius;
        fs.x += (targetX - fs.x) * fs.ease;
        fs.y += (targetY - fs.y) * fs.ease;
        drawFourPointStar(fs.x, fs.y, fs.size * 1.4, fs.angle, fs.color, 0.72);
      });

      // Custom soft pearl cursor ring
      ctx.save();
      const targetRadius = isHoveringInteractive ? 22 : 14;
      ctx.strokeStyle = isHoveringInteractive ? 'rgba(246, 242, 255, 0.82)' : 'rgba(216, 180, 254, 0.48)';
      ctx.lineWidth = isHoveringInteractive ? 1.6 : 1.1;
      ctx.shadowBlur = isHoveringInteractive ? 16 : 8;
      ctx.shadowColor = '#d8b4fe';
      ctx.beginPath();
      ctx.arc(ringX, ringY, targetRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Core glowing pearl star dot
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#e9d5ff';
      ctx.beginPath();
      ctx.arc(smoothX, smoothY, isHoveringInteractive ? 4.2 : 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  resize();
  render();
})();
