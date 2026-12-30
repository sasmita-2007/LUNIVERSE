/* ============================================================================
   LUNIVERSE — Interactive Rotating 3D Moon Engine
   Uses Three.js WebGL with procedural lunar maria/craters + atmospheric glow,
   orbiting lilac-pearl dust ring & companion stars.
   Includes a lush 2D Canvas 3D-shaded sphere fallback if offline/no WebGL.
   ============================================================================ */

(function () {
  const container = document.getElementById('moon-canvas-container');
  if (!container) return;

  // Deterministic pseudo-random generator for consistent moon craters
  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createLunarTextures() {
    const size = 1024;
    const height = 512;

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = height;
    const cctx = colorCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = height;
    const bctx = bumpCanvas.getContext('2d');

    const rng = mulberry32(27112007);

    // Base pearl-lavender lunar surface
    const baseGrad = cctx.createLinearGradient(0, 0, 0, height);
    baseGrad.addColorStop(0, '#eee8fa');
    baseGrad.addColorStop(0.5, '#e2d6f5');
    baseGrad.addColorStop(1, '#cfc0ec');
    cctx.fillStyle = baseGrad;
    cctx.fillRect(0, 0, size, height);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, height);

    // Large dreamy cosmic Maria (soft dark lavender-violet seas)
    for (let i = 0; i < 24; i++) {
      const mx = rng() * size;
      const my = height * 0.14 + rng() * height * 0.72;
      const rx = 45 + rng() * 120;
      const ry = 35 + rng() * 75;

      const mg = cctx.createRadialGradient(mx, my, rx * 0.1, mx, my, rx);
      mg.addColorStop(0, 'rgba(98, 76, 148, 0.38)');
      mg.addColorStop(0.55, 'rgba(130, 108, 178, 0.22)');
      mg.addColorStop(1, 'rgba(130, 108, 178, 0)');
      cctx.fillStyle = mg;
      cctx.beginPath();
      cctx.ellipse(mx, my, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      cctx.fill();

      const bg = bctx.createRadialGradient(mx, my, rx * 0.1, mx, my, rx);
      bg.addColorStop(0, 'rgba(40,40,40,0.45)');
      bg.addColorStop(1, 'rgba(128,128,128,0)');
      bctx.fillStyle = bg;
      bctx.beginPath();
      bctx.ellipse(mx, my, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      bctx.fill();
    }

    // Soft pearl highlights
    for (let i = 0; i < 160; i++) {
      const hx = rng() * size;
      const hy = rng() * height;
      const hr = 8 + rng() * 34;
      const hg = cctx.createRadialGradient(hx, hy, 1, hx, hy, hr);
      hg.addColorStop(0, 'rgba(255, 252, 255, 0.24)');
      hg.addColorStop(1, 'rgba(255, 252, 255, 0)');
      cctx.fillStyle = hg;
      cctx.beginPath();
      cctx.arc(hx, hy, hr, 0, Math.PI * 2);
      cctx.fill();
    }

    // Detailed craters with bright pearl rims & shaded basins
    for (let i = 0; i < 240; i++) {
      const x = rng() * size;
      const y = height * 0.06 + rng() * height * 0.88;
      const r = 3 + Math.pow(rng(), 2.2) * 32;

      // Crater rim glow
      cctx.strokeStyle = 'rgba(255, 252, 255, ' + (0.28 + rng() * 0.26) + ')';
      cctx.lineWidth = Math.max(1, r * 0.12);
      cctx.beginPath();
      cctx.arc(x, y, r, 0, Math.PI * 2);
      cctx.stroke();

      // Crater inner shadow
      const cg = cctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
      cg.addColorStop(0, 'rgba(104, 82, 152, 0.32)');
      cg.addColorStop(0.75, 'rgba(148, 126, 198, 0.18)');
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      cctx.fillStyle = cg;
      cctx.beginPath();
      cctx.arc(x, y, r, 0, Math.PI * 2);
      cctx.fill();

      // Bump crater
      bctx.strokeStyle = 'rgba(235,235,235,0.6)';
      bctx.lineWidth = Math.max(1, r * 0.16);
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.stroke();

      bctx.fillStyle = 'rgba(55,55,55,0.45)';
      bctx.beginPath();
      bctx.arc(x, y, r * 0.82, 0, Math.PI * 2);
      bctx.fill();
    }

    return { colorCanvas, bumpCanvas };
  }

  function initThreeMoon() {
    if (typeof window.THREE === 'undefined') return false;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      return false;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const group = new THREE.Group();
    scene.add(group);

    // Build lunar sphere with procedural textures
    const { colorCanvas, bumpCanvas } = createLunarTextures();
    const colorTex = new THREE.CanvasTexture(colorCanvas);
    const bumpTex = new THREE.CanvasTexture(bumpCanvas);

    const moonGeo = new THREE.SphereGeometry(1.52, 64, 64);
    const moonMat = new THREE.MeshStandardMaterial({
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.055,
      roughness: 0.82,
      metalness: 0.08,
      emissive: new THREE.Color(0x3a2468),
      emissiveIntensity: 0.28
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    group.add(moonMesh);

    // Dreamy iridescent atmospheric halo (Fresnel rim glow)
    const atmoGeo = new THREE.SphereGeometry(1.66, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        glowColor: { value: new THREE.Color(0xd8b4fe) }
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform vec3 glowColor;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.6);
          gl_FragColor = vec4(glowColor, intensity * 0.92);
        }
      `
    });
    group.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Orbiting magic stardust ring around the moon
    const dustCount = 260;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    const cPearl = new THREE.Color(0xf6f2ff);
    const cLilac = new THREE.Color(0xd8b4fe);
    const cLav = new THREE.Color(0xa78bfa);

    for (let i = 0; i < dustCount; i++) {
      const angle = (i / dustCount) * Math.PI * 2 + Math.random() * 0.3;
      const radius = 1.98 + Math.random() * 0.56;
      dustPositions[i * 3] = Math.cos(angle) * radius;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.14;
      dustPositions[i * 3 + 2] = Math.sin(angle) * radius;

      const pick = i % 3 === 0 ? cPearl : (i % 3 === 1 ? cLilac : cLav);
      dustColors[i * 3] = pick.r;
      dustColors[i * 3 + 1] = pick.g;
      dustColors[i * 3 + 2] = pick.b;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const dustRing = new THREE.Points(dustGeo, dustMat);
    dustRing.rotation.x = 0.38;
    dustRing.rotation.z = -0.22;
    group.add(dustRing);

    // Subtle tiny orbiting companion star-moon
    const miniMoon = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0xf6f2ff,
        emissive: 0xe9d5ff,
        emissiveIntensity: 0.85,
        roughness: 0.4
      })
    );
    group.add(miniMoon);

    // Celestial lighting
    const ambient = new THREE.AmbientLight(0x8e72cc, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffaff, 1.85);
    keyLight.position.set(4.5, 2.8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd8b4fe, 2.2, 16);
    rimLight.position.set(-4.2, -1.5, -2.5);
    scene.add(rimLight);

    const lilacFill = new THREE.PointLight(0xb8c0ff, 1.1, 14);
    lilacFill.position.set(2.5, -3.5, 3);
    scene.add(lilacFill);

    // Interactive drag & pointer parallax
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotVelX = 0.0028;
    let rotVelY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    container.addEventListener('pointerdown', (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetTiltY = nx * 0.22;
      targetTiltX = ny * 0.14;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        rotVelX = dx * 0.008;
        rotVelY = dy * 0.005;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    }, { passive: true });

    window.addEventListener('pointerup', () => {
      isDragging = false;
    });

    function onResize() {
      const nw = container.clientWidth || 440;
      const nh = container.clientHeight || 440;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener('resize', onResize);

    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.009;

      moonMesh.rotation.y += rotVelX;
      moonMesh.rotation.x += rotVelY;
      rotVelX += (0.0026 - rotVelX) * 0.04;
      rotVelY *= 0.92;

      dustRing.rotation.y -= 0.0032;

      miniMoon.position.x = Math.cos(t * 1.15) * 2.25;
      miniMoon.position.y = Math.sin(t * 1.15) * 0.68;
      miniMoon.position.z = Math.sin(t * 1.15) * 1.85;

      group.rotation.y += (targetTiltY - group.rotation.y) * 0.04;
      group.rotation.x += (targetTiltX - group.rotation.x) * 0.04;
      group.position.y = Math.sin(t * 0.85) * 0.09;

      renderer.render(scene, camera);
    }
    animate();
    return true;
  }

  // Fallback high-DPI 2D rotating procedural moon (zero dependencies!)
  function initFallbackMoon() {
    const cvs = document.createElement('canvas');
    const ctx = cvs.getContext('2d');
    container.innerHTML = '';
    container.appendChild(cvs);

    const { colorCanvas } = createLunarTextures();
    let offset = 0;
    let dragging = false;
    let lastX = 0;
    let spinSpeed = 0.7;

    container.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
    });
    window.addEventListener('pointermove', (e) => {
      if (dragging) {
        spinSpeed = (e.clientX - lastX) * 0.5;
        lastX = e.clientX;
      }
    }, { passive: true });
    window.addEventListener('pointerup', () => (dragging = false));

    function draw() {
      const size = Math.min(container.clientWidth || 420, container.clientHeight || 420);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cvs.width = size * dpr;
      cvs.height = size * dpr;
      cvs.style.width = size + 'px';
      cvs.style.height = size + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.34;

      ctx.clearRect(0, 0, size, size);

      // Outer atmospheric glow
      const halo = ctx.createRadialGradient(cx, cy, r * 0.75, cx, cy, r * 1.45);
      halo.addColorStop(0, 'rgba(246, 242, 255, 0.38)');
      halo.addColorStop(0.5, 'rgba(196, 181, 253, 0.25)');
      halo.addColorStop(1, 'rgba(94, 53, 177, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Clipped scrolling texture simulating rotation
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      offset = (offset + spinSpeed + colorCanvas.width) % colorCanvas.width;
      spinSpeed += (0.45 - spinSpeed) * 0.05;

      const drawW = r * 4;
      const drawH = r * 2;
      const shift = (offset / colorCanvas.width) * drawW;
      ctx.drawImage(colorCanvas, cx - r - shift, cy - r, drawW, drawH);
      ctx.drawImage(colorCanvas, cx - r - shift + drawW, cy - r, drawW, drawH);

      // Spherical terminator lighting shade
      const shade = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.32, r * 0.1, cx, cy, r * 1.05);
      shade.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      shade.addColorStop(0.58, 'rgba(59, 30, 114, 0.14)');
      shade.addColorStop(0.92, 'rgba(12, 6, 30, 0.76)');
      shade.addColorStop(1, 'rgba(5, 3, 13, 0.92)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      requestAnimationFrame(draw);
    }
    draw();
  }

  // Wait briefly for DOM & Three.js, fall back cleanly if unavailable
  if (!initThreeMoon()) {
    initFallbackMoon();
  }
})();
