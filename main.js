/* ============================================================
   ILHAM (@ILHAMXKYO) : SYSTEMS ARCHITECTURE & DEVELOPER TOOLS
   GSAP + ScrollTrigger + Lenis + Bespoke WebGL Fluid Shader
   Editorial Motion Architecture : 60 FPS Procedural Engines
   ============================================================ */

(() => {
  'use strict';

  const doc = document;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const STILL = params.has('still');
  const SKIP_PRELOADER = params.has('nopre') || reduceMotion || STILL;

  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* Fallback jika GSAP tidak tersedia */
  if (!hasGSAP) {
    doc.getElementById('preloader')?.remove();
    doc.body.classList.remove('is-locked');
    doc.documentElement.classList.add('no-gsap');
  }

  /* ---------------------------------------------------------
     1. LENIS SMOOTH MOMENTUM SCROLL (WIRED TO GSAP TICKER)
     --------------------------------------------------------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion && !STILL) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5
    });

    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  const smoothScrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: 0 });
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  doc.querySelectorAll('[data-scroll]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      if (href === '#top') smoothScrollTo(0);
      else {
        const targetEl = doc.querySelector(href);
        if (targetEl) {
          if (lenis) lenis.scrollTo(targetEl, { duration: 1.4, offset: -60 });
          else {
            const topPos = targetEl.getBoundingClientRect().top + window.scrollY - 60;
            window.scrollTo({ top: topPos, behavior: 'smooth' });
          }
        }
      }
    });
  });

  /* Status Navigasi saat Digulir */
  const initNavElevation = () => {
    const header = doc.querySelector('.site-header');
    if (!header) return;
    const update = () => header.classList.toggle('is-solid', window.scrollY > 60);
    window.addEventListener('scroll', update, { passive: true });
    update();
  };

  /* ---------------------------------------------------------
     2. BESPOKE WEBGL SHADER : FLUID EVENT HORIZON SINGULARITY
     --------------------------------------------------------- */
  const initHeroGL = () => {
    if (reduceMotion) return;
    const canvas = doc.getElementById('gl-canvas');
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      preserveDrawingBuffer: STILL,
      powerPreference: 'high-performance'
    });
    if (!gl) {
      canvas.style.display = 'none';
      return;
    }

    const VERT_SHADER = `
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const FRAG_SHADER = `
      precision highp float;
      uniform vec2  uResolution;
      uniform float uTime;
      uniform vec2  uMouse;
      varying vec2  vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float smoothNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float total = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 5; i++) {
          total += amp * smoothNoise(p);
          p = p * 2.02 + vec2(1.6, -2.4);
          amp *= 0.5;
        }
        return total;
      }

      void main() {
        vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / min(uResolution.x, uResolution.y);
        float t = uTime * 0.06;
        vec2 m = uMouse * 0.22;

        vec3 color = vec3(0.015, 0.015, 0.022);

        // Swirling gravitational distortion
        float dist = length(uv - m * 0.4);
        float angle = atan(uv.y - m.y * 0.4, uv.x - m.x * 0.4);
        float warp = fbm(uv * 1.25 + vec2(sin(angle * 2.0 + t), cos(angle * 2.0 - t)) * 0.45);

        // Core orbital luminous ribbon
        float curve = 0.28 + 0.12 * sin(uv.x * 1.1 + 0.35) + 0.09 * warp;
        float deltaY = uv.y - curve;
        float coreGlow = exp(-deltaY * deltaY * 11.0);
        float hotCenter = exp(-deltaY * deltaY * 42.0);

        // Electric Cyan to Subtle Acid Lime Gradient
        vec3 glowColor = mix(vec3(0.0, 0.94, 1.0), vec3(0.8, 1.0, 0.15), smoothstep(-0.85, 0.85, uv.x));
        float horizBound = 1.0 - smoothstep(0.12, 1.75, abs(uv.x));
        color += glowColor * coreGlow * 0.44 * (0.35 + 0.65 * horizBound);

        // Hot White Singularity Center
        color += vec3(1.0, 1.0, 1.0) * hotCenter * 0.28 * (1.0 - smoothstep(0.0, 0.8, abs(uv.x - 0.25)));

        // Kinetic filaments
        float filaments = pow(1.0 - abs(sin(uv.y * 28.0 + warp * 3.5 + t * 2.2)), 26.0);
        color += vec3(0.1, 0.95, 1.0) * filaments * coreGlow * 0.55;

        // Violet Ambient Deep Space
        color += vec3(0.18, 0.08, 0.38) * exp(-abs(uv.y + 0.4) * 2.0) * 0.32;

        // Optical Vignette
        float vig = length(uv * vec2(0.75, 1.0));
        color *= 1.0 - 0.42 * smoothstep(0.55, 1.8, vig);

        // Fine grain dither
        color += (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.024;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('[WebGL]', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uResolution');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');

    let w = 0, h = 0;
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = Math.max(1, Math.round(rect.width * dpr));
      h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uRes, w, h);
      }
    };

    const mousePos = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener('pointermove', (e) => {
      mousePos.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mousePos.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });

    let isVisible = true;
    let animId = null;
    const startTime = performance.now();

    const renderLoop = () => {
      mousePos.x += (mousePos.tx - mousePos.x) * 0.05;
      mousePos.y += (mousePos.ty - mousePos.y) * 0.05;

      const elapsed = (performance.now() - startTime) / 1000;
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mousePos.x, mousePos.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (isVisible) animId = requestAnimationFrame(renderLoop);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    if (STILL) {
      gl.uniform1f(uTime, 4.2);
      gl.uniform2f(uMouse, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      animId = requestAnimationFrame(renderLoop);
    }

    if (hasGSAP && window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        onToggle: (self) => {
          isVisible = self.isActive;
          if (isVisible && !animId) animId = requestAnimationFrame(renderLoop);
        }
      });
    }

    doc.addEventListener('visibilitychange', () => {
      isVisible = !doc.hidden;
      if (isVisible && !animId) animId = requestAnimationFrame(renderLoop);
    });
  };

  /* ---------------------------------------------------------
     3. KURSOR MAGNETIK HALUS (GSAP quickTo)
     --------------------------------------------------------- */
  const initSmoothCursor = () => {
    if (window.matchMedia('(pointer: coarse)').matches || reduceMotion || STILL) return;
    const cursor = doc.getElementById('cursor');
    const label = doc.getElementById('cursorLabel');
    if (!cursor || !hasGSAP) return;

    const dotX = gsap.quickTo('.cursor__dot', 'x', { duration: 0.08, ease: 'power2.out' });
    const dotY = gsap.quickTo('.cursor__dot', 'y', { duration: 0.08, ease: 'power2.out' });
    const ringX = gsap.quickTo('.cursor__ring', 'x', { duration: 0.38, ease: 'power3.out' });
    const ringY = gsap.quickTo('.cursor__ring', 'y', { duration: 0.38, ease: 'power3.out' });

    cursor.classList.add('is-on');
    let first = true;
    window.addEventListener('pointermove', (e) => {
      if (first) { first = false; cursor.classList.add('is-on'); }
      dotX(e.clientX); dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
    }, { passive: true });

    const hoverSelectors = 'a, button, .work-panel__stage, .discipline-row, .magnetic-mail-pill';
    doc.querySelectorAll(hoverSelectors).forEach((el) => {
      el.addEventListener('pointerenter', () => {
        cursor.classList.add('is-hover');
        if (label) label.textContent = el.getAttribute('data-cursor') || 'VIEW';
      });
      el.addEventListener('pointerleave', () => {
        cursor.classList.remove('is-hover');
        if (label) label.textContent = '';
      });
    });

    // Tarikan magnetik untuk elemen bertanda .magnetic
    doc.querySelectorAll('.magnetic').forEach((el) => {
      const power = 0.24;
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const mx = (e.clientX - rect.left - rect.width / 2) * power;
        const my = (e.clientY - rect.top - rect.height / 2) * power;
        gsap.to(el, { x: mx, y: my, duration: 0.45, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      });
    });
  };

  /* ---------------------------------------------------------
     4. PRELOADER EDITORIAL 00 KE 100
     --------------------------------------------------------- */
  const initPreloaderSequence = () => {
    if (!hasGSAP) return;

    const chars = doc.querySelectorAll('.title-line .char');
    if (STILL) {
      gsap.set('.site-header, .hero__eyebrow, .hero__footer-row, .hero__scroll-cue, .hero__rail, .title-line .char', { opacity: 1, y: 0 });
      doc.getElementById('preloader')?.remove();
      doc.body.classList.remove('is-locked');
      return;
    }

    gsap.set(chars, { yPercent: 120, opacity: 0 });
    gsap.set('.hero__eyebrow', { opacity: 0, y: 14 });
    gsap.set('.hero__footer-row', { opacity: 0, y: 20 });
    gsap.set('.hero__scroll-cue', { opacity: 0 });
    gsap.set('.site-header', { opacity: 0, y: -14 });
    gsap.set('.hero__rail', { opacity: 0 });

    const heroEntrance = (delay = 0) => {
      if (reduceMotion) {
        gsap.set('.site-header, .hero__eyebrow, .hero__footer-row, .hero__scroll-cue, .hero__rail, .title-line .char', { opacity: 1, y: 0 });
        return;
      }
      const tl = gsap.timeline({ delay });
      tl.to('.site-header', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
        .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.1)
        .to(chars, {
          yPercent: 0, opacity: 1, duration: 1.1, ease: 'power4.out', stagger: 0.045
        }, 0.15)
        .to('.hero__footer-row', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 0.7)
        .to('.hero__scroll-cue', { opacity: 1, duration: 0.8 }, 0.9)
        .to('.hero__rail', { opacity: 1, duration: 1, stagger: 0.1 }, 0.85);
    };

    const preloader = doc.getElementById('preloader');
    if (SKIP_PRELOADER || !preloader) {
      preloader?.remove();
      doc.body.classList.remove('is-locked');
      heroEntrance(0.1);
      return;
    }

    doc.body.classList.add('is-locked');
    lenis?.stop();

    const countEl = doc.getElementById('plCount');
    const barEl = doc.getElementById('plBar');
    const counterObj = { val: 0 };

    const plTl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: () => {
        preloader.remove();
        doc.body.classList.remove('is-locked');
        lenis?.start();
      }
    });

    plTl.to(counterObj, {
      val: 100,
      duration: 1.45,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (countEl) countEl.textContent = String(Math.round(counterObj.val)).padStart(2, '0');
      }
    }, 0)
      .to(barEl, { scaleX: 1, duration: 1.45, ease: 'power2.inOut', transformOrigin: '0 50%' }, 0)
      .to('.preloader__center', { yPercent: -15, opacity: 0, duration: 0.5, ease: 'power3.in' }, 1.45)
      .to('.preloader__top, .preloader__meta', { opacity: 0, duration: 0.3 }, 1.45)
      .to(preloader, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, 1.6)
      .add(() => heroEntrance(0), 1.85);

    if (reduceMotion) plTl.progress(1);
  };

  /* ---------------------------------------------------------
     5. SCRUB HIGHLIGHT PERNYATAAN STUDIO
     --------------------------------------------------------- */
  const initTextScrubHighlight = () => {
    const el = doc.querySelector('[data-scrub-highlight]');
    if (!el || !hasGSAP) return;

    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const span = doc.createElement('span');
      span.className = 'w';
      span.textContent = w;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(doc.createTextNode(' '));
    });

    if (reduceMotion || STILL) {
      el.querySelectorAll('.w').forEach(w => w.classList.add('on'));
      return;
    }

    gsap.to(el.querySelectorAll('.w'), {
      color: 'rgba(244, 244, 247, 1)',
      stagger: 0.35,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top 82%',
        end: 'bottom 58%',
        scrub: 0.8
      }
    });
  };

  /* ---------------------------------------------------------
     6. GALERI HORIZONTAL TERKUNCI (GSAP PINNED SCROLL)
     --------------------------------------------------------- */
  const initHorizontalWorks = () => {
    if (!hasGSAP || !window.ScrollTrigger) return;
    const section = doc.querySelector('.section-works');
    const track = doc.getElementById('worksTrack');
    if (!section || !track) return;

    if (reduceMotion || params.has('nopin')) {
      section.style.minHeight = 'auto';
      track.style.overflowX = 'auto';
      track.style.width = '100%';
      return;
    }

    const getScrollDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const horizontalTween = gsap.to(track, {
      x: () => -getScrollDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + getScrollDistance(),
        pin: true,
        scrub: 0.75,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    // Efek parallax halus pada bingkai kartu karya
    doc.querySelectorAll('[data-panel-stage]').forEach((stage) => {
      gsap.fromTo(stage, { scale: 1.05 }, {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          containerAnimation: horizontalTween,
          start: 'left right',
          end: 'right left',
          scrub: true
        }
      });
    });
  };

  /* ---------------------------------------------------------
     7. BESPOKE PROCEDURAL 60 FPS CANVASES UNTUK 5 KARYA
     --------------------------------------------------------- */
  const initProjectStageCanvases = () => {
    // 1. PortWarden CLI : Jaringan Soket OS & Port Scanner
    const cPort = doc.getElementById('canvas-portwarden');
    // 2. CodeMask Vault : AST Cryptographic Tokenizer & Secret Redaction
    const cMask = doc.getElementById('canvas-codemask');
    // 3. Slop-Lens Linter : Linguistic Cadence & Oscilloscope Scope
    const cSlop = doc.getElementById('canvas-sloplens');
    // 4. Warga OS Suite : ISO A4 Document Synthesis & Offline Matrix
    const cWarga = doc.getElementById('canvas-wargaos');
    // 5. Aurum Financial Engine : Financial Telemetry & Sentiment Vectors
    const cAurum = doc.getElementById('canvas-aurum');

    /* --- CANV 1 : PORTWARDEN CLI (OS SOCKETS & COLLISION RADAR) --- */
    function renderPortWarden(t) {
      if (!cPort) return;
      const ctx = cPort.getContext('2d');
      const w = cPort.width;
      const h = cPort.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // Grid latar belakang soket
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      const step = 45;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Radar konsentris deteksi soket
      for (let r = 50; r <= 180; r += 42) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0, 240, 255, ${0.4 - r / 500})`;
        ctx.lineWidth = 1.2;
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Garis sapuan radar rotasi
      const sweepAngle = t * 1.8;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sweepAngle);
      const grad = ctx.createLinearGradient(0, 0, 180, 0);
      grad.addColorStop(0, 'rgba(0, 240, 255, 0.4)');
      grad.addColorStop(1, 'rgba(0, 240, 255, 0.0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 180, -0.3, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Node soket terikat di sekeliling kernel
      const ports = [
        { port: ':22', name: 'SSH', color: '#8c8c9b', angle: 0.4 },
        { port: ':80', name: 'HTTP', color: '#00F0FF', angle: 1.5 },
        { port: ':443', name: 'HTTPS', color: '#00F0FF', angle: 2.7 },
        { port: ':3000', name: 'NODE', color: '#CCFF00', angle: 3.9 },
        { port: ':5173', name: 'VITE', color: '#CCFF00', angle: 4.8 },
        { port: ':8080', name: 'DAEMON', color: '#00F0FF', angle: 5.7 }
      ];

      ports.forEach((p, idx) => {
        const radius = 135;
        const nx = cx + Math.cos(p.angle) * radius;
        const ny = cy + Math.sin(p.angle) * radius;

        // Garis koneksi berdenyut ke pusat kernel
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        // Paket data bergerak
        const packetProg = (t * 0.8 + idx * 0.2) % 1;
        const px = cx + (nx - cx) * packetProg;
        const py = cy + (ny - cy) * packetProg;
        ctx.fillStyle = '#CCFF00';
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();

        // Titik node soket
        ctx.fillStyle = '#07070b';
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(nx, ny, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Label port
        ctx.fillStyle = '#fff';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.port, nx, ny + 3.5);
      });

      // Pusat Kernel PortWarden
      ctx.fillStyle = '#040406';
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Denyut status inti
      const corePulse = Math.sin(t * 3.5) * 4;
      ctx.fillStyle = '#CCFF00';
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + corePulse, 0, Math.PI * 2);
      ctx.fill();

      // Telemetri overlay pojok
      ctx.font = '500 11px JetBrains Mono, monospace';
      ctx.fillStyle = '#00F0FF';
      ctx.textAlign = 'left';
      ctx.fillText('PORTWARDEN // KERNEL RUNTIME: ACTIVE', 24, 34);
      ctx.fillStyle = '#8c8c9b';
      ctx.fillText('SOCKET COLLISION: 0 (ZERO CONFLICT)', 24, 52);
    }

    /* --- CANV 2 : CODEMASK VAULT (AST SYNTAX & TOKEN REDACTION) --- */
    function renderCodeMask(t) {
      if (!cMask) return;
      const ctx = cMask.getContext('2d');
      const w = cMask.width;
      const h = cMask.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // Lingkaran enkripsi konsentris berputar berlawanan
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.25);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([8, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-t * 0.55);
      ctx.strokeStyle = 'rgba(204, 255, 0, 0.6)';
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 115, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.setLineDash([]);

      // Baris kode sintaks mengalir secara vertikal
      const codeLines = [
        'const client = new OpenAI({ apiKey: process.env.API_KEY });',
        'export const VAULT_TOKEN = "sk_live_9481a8b302c1f930";',
        'function maskPayload(rawToken) { return sha256(rawToken); }',
        'const dbPassphrase = "argon2id$v=19$m=65536,t=3,p=4$...";',
        'export async function executePromptIsolated(astNode) { ... }'
      ];

      ctx.font = '500 12px JetBrains Mono, monospace';
      ctx.textAlign = 'left';

      codeLines.forEach((line, i) => {
        const ly = 120 + i * 46;
        ctx.fillStyle = 'rgba(244, 244, 247, 0.65)';
        ctx.fillText(line, 45, ly);

        // Kotak blok penyamar token rahasia
        if (i === 1 || i === 3) {
          const rx = 240;
          const rw = 260;
          const rh = 22;
          ctx.fillStyle = 'rgba(7, 7, 11, 0.95)';
          ctx.strokeStyle = '#00F0FF';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(rx, ly - 16, rw, rh);
          ctx.fillRect(rx, ly - 16, rw, rh);

          // Teks berhamburan dekripsi/enkripsi
          const chars = '01#X*•$%&!';
          let scrambled = '[MASKED: ';
          for (let c = 0; c < 12; c++) {
            scrambled += chars[Math.floor((t * 20 + c * 3) % chars.length)];
          }
          scrambled += ']';

          ctx.fillStyle = '#CCFF00';
          ctx.fillText(scrambled, rx + 14, ly);
        }
      });

      // Kunci gembok kriptografis di sisi kanan
      const kx = w - 120;
      const ky = cy;
      ctx.fillStyle = '#07070b';
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2;
      ctx.strokeRect(kx - 30, ky - 10, 60, 50);
      ctx.fillRect(kx - 30, ky - 10, 60, 50);

      // Busur kunci gembok
      ctx.beginPath();
      ctx.arc(kx, ky - 10, 20, Math.PI, 0);
      ctx.stroke();

      // Lubang kunci
      ctx.fillStyle = '#CCFF00';
      ctx.beginPath();
      ctx.arc(kx, ky + 12, 5, 0, Math.PI * 2);
      ctx.fill();

      // Status header
      ctx.fillStyle = '#00F0FF';
      ctx.fillText('CODEMASK // DETERMINISTIC SYNTAX VAULT', 45, 45);
      ctx.fillStyle = '#8c8c9b';
      ctx.fillText('STATUS: ZERO CREDENTIAL LEAKAGE ASSURED', 45, 65);
    }

    /* --- CANV 3 : SLOP-LENS LINTER (LINGUISTIC CADENCE & HEURISTICS) --- */
    function renderSlopLens(t) {
      if (!cSlop) return;
      const ctx = cSlop.getContext('2d');
      const w = cSlop.width;
      const h = cSlop.height;
      ctx.clearRect(0, 0, w, h);

      const midY = h * 0.52;

      // Garis tengah osiloskop
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(30, midY);
      ctx.lineTo(w - 30, midY);
      ctx.stroke();

      // Gelombang ritme bahasa manusia (organik, variatif, kaya nada)
      ctx.beginPath();
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2.4;
      for (let x = 30; x < w - 30; x += 3) {
        const wave1 = Math.sin((x * 0.02) + t * 4.0) * 45;
        const wave2 = Math.cos((x * 0.045) - t * 2.2) * 25;
        const wave3 = Math.sin((x * 0.08) + t * 6.0) * 12;
        const y = midY + wave1 + wave2 + wave3;
        if (x === 30) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Spektrogram bar variasi suku kata di bagian bawah
      const bars = 28;
      const bw = 12;
      const bGap = (w - 80) / bars;
      for (let i = 0; i < bars; i++) {
        const bx = 45 + i * bGap;
        const barH = 20 + Math.abs(Math.sin(t * 3.2 + i * 0.45)) * 65;
        ctx.fillStyle = i % 4 === 0 ? '#CCFF00' : 'rgba(0, 240, 255, 0.55)';
        ctx.fillRect(bx, h - 35 - barH, bw, barH);
      }

      // Radar scanning probabilitas AI di pojok kanan atas
      const rx = w - 100;
      const ry = 85;
      const rr = 48;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.stroke();

      // Jarum radar
      ctx.strokeStyle = '#CCFF00';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(t * 2.5) * rr, ry + Math.sin(t * 2.5) * rr);
      ctx.stroke();

      // Indikator teks
      ctx.font = '500 11px JetBrains Mono, monospace';
      ctx.fillStyle = '#00F0FF';
      ctx.textAlign = 'left';
      ctx.fillText('SLOP-LENS // CLIENT-SIDE LINGUISTIC ANALYZER', 30, 36);
      ctx.fillStyle = '#8c8c9b';
      ctx.fillText('ORGANIC CADENCE SCORE: 94.2% (ZERO BOILERPLATE)', 30, 56);
      ctx.fillStyle = '#CCFF00';
      ctx.textAlign = 'right';
      ctx.fillText('AI ENTROPY: LOW', w - 30, 36);
    }

    /* --- CANV 4 : WARGA OS SUITE (OFFLINE ISO A4 DOCUMENT ENGINE) --- */
    function renderWargaOS(t) {
      if (!cWarga) return;
      const ctx = cWarga.getContext('2d');
      const w = cWarga.width;
      const h = cWarga.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // Lembaran dokumen ISO A4 dalam perspektif isometrik mengambang
      const floatY = Math.sin(t * 1.6) * 8;
      const dw = 250;
      const dh = 330;
      const dx = cx - dw * 0.5;
      const dy = cy - dh * 0.5 + floatY;

      // Bayangan dokumen
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(dx + 15, dy + 20, dw, dh);

      // Permukaan dokumen
      ctx.fillStyle = '#0c0d14';
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(dx, dy, dw, dh);
      ctx.fillRect(dx, dy, dw, dh);

      // Garis kop dokumen
      ctx.fillStyle = '#CCFF00';
      ctx.fillRect(dx + 25, dy + 25, 60, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillRect(dx + 95, dy + 25, dw - 120, 6);

      // Garis kisi teks dokumen
      for (let y = dy + 55; y < dy + dh - 70; y += 18) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        const lineW = (Math.sin(y * 4 + t) > 0 ? dw - 70 : dw - 110);
        ctx.fillRect(dx + 25, y, lineW, 3.5);
      }

      // Stempel hologram verifikasi ISO resmi di pojok bawah
      const sx = dx + dw - 55;
      const sy = dy + dh - 45;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 0.6);
      ctx.strokeStyle = '#CCFF00';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.restore();

      ctx.fillStyle = '#00F0FF';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Kode barcode di dasar lembaran
      for (let b = 0; b < 24; b++) {
        const bw = (b % 3 === 0) ? 3 : 1.2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillRect(dx + 25 + b * 5, dy + dh - 40, bw, 18);
      }

      // Telemetri
      ctx.font = '500 11px JetBrains Mono, monospace';
      ctx.fillStyle = '#00F0FF';
      ctx.textAlign = 'left';
      ctx.fillText('WARGA OS // OFFLINE ISO A4 ENGINE', 30, 36);
      ctx.fillStyle = '#8c8c9b';
      ctx.fillText('LOCAL DB: SQLite / IndexedDB // SERVERLESS SYNC', 30, 56);
    }

    /* --- CANV 5 : AURUM FINANCIAL ENGINE (MARKET SENTIMENT & TELEMETRY) --- */
    function renderAurum(t) {
      if (!cAurum) return;
      const ctx = cAurum.getContext('2d');
      const w = cAurum.width;
      const h = cAurum.height;
      ctx.clearRect(0, 0, w, h);

      // Grid finansial
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let y = 60; y < h - 40; y += 40) {
        ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w - 40, y); ctx.stroke();
      }

      // Batang Candlestick Dinamis
      const candles = 22;
      const cGap = (w - 100) / candles;
      const candleData = [];

      for (let i = 0; i < candles; i++) {
        const x = 50 + i * cGap;
        const trend = Math.sin(i * 0.45 + t * 1.5) * 45;
        const base = h * 0.52 - trend;
        const open = base;
        const close = base + Math.sin(i * 0.8 + t * 2.8) * 22;
        const high = Math.min(open, close) - 12 - Math.abs(Math.sin(t + i)) * 14;
        const low = Math.max(open, close) + 12 + Math.abs(Math.cos(t + i)) * 14;
        const isUp = close < open; // Pada koordinat layar, nilai y lebih kecil berarti harga lebih tinggi

        candleData.push({ x, y: (open + close) / 2 });

        // Sumbu jarum (wick)
        ctx.strokeStyle = isUp ? '#CCFF00' : '#FF0055';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, high);
        ctx.lineTo(x, low);
        ctx.stroke();

        // Tubuh lilin (body)
        ctx.fillStyle = isUp ? '#CCFF00' : '#FF0055';
        const top = Math.min(open, close);
        const height = Math.max(4, Math.abs(close - open));
        ctx.fillRect(x - 5, top, 10, height);
      }

      // Garis kurva Exponential Moving Average (EMA) cyan
      ctx.beginPath();
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2.2;
      candleData.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // Partikel sentimen pasar mengapung
      for (let p = 0; p < 8; p++) {
        const px = 60 + ((t * 40 + p * 80) % (w - 120));
        const py = h * 0.35 + Math.sin(t * 3 + p) * 25;
        ctx.fillStyle = 'rgba(0, 240, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Telemetri finansial
      ctx.font = '500 11px JetBrains Mono, monospace';
      ctx.fillStyle = '#00F0FF';
      ctx.textAlign = 'left';
      ctx.fillText('AURUM // LOCAL MARKET SENTIMENT ENGINE', 40, 36);
      ctx.fillStyle = '#8c8c9b';
      ctx.fillText('REAL-TIME VECTOR SENTIMENT: +0.782 [BULLISH CONVERGENCE]', 40, 56);
    }

    /* Loop Animasi Utama 60 FPS untuk seluruh kanvas */
    function mainCanvasLoop(now) {
      const sec = now * 0.001;
      renderPortWarden(sec);
      renderCodeMask(sec);
      renderSlopLens(sec);
      renderWargaOS(sec);
      renderAurum(sec);
      requestAnimationFrame(mainCanvasLoop);
    }
    requestAnimationFrame(mainCanvasLoop);
  };

  /* ---------------------------------------------------------
     8. TELEMETRI METRIK COUNT-UP
     --------------------------------------------------------- */
  const initTelemetryCounters = () => {
    if (!hasGSAP) return;
    doc.querySelectorAll('[data-count]').forEach((counter) => {
      const target = Number(counter.getAttribute('data-count')) || 0;
      if (reduceMotion || STILL) {
        counter.textContent = String(target);
        return;
      }
      const proxy = { value: 0 };
      gsap.to(proxy, {
        value: target,
        duration: 1.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: counter, start: 'top 88%', once: true },
        onUpdate: () => {
          counter.textContent = String(Math.round(proxy.value));
        }
      });
    });
  };

  /* ---------------------------------------------------------
     9. SCROLL REVEALS & MARQUEE INFINITE TRACK
     --------------------------------------------------------- */
  const initRevealsAndMarquee = () => {
    if (!hasGSAP || reduceMotion || STILL) return;

    doc.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.from(el, {
        opacity: 0, y: 24, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    doc.querySelectorAll('.section-badge').forEach((badge) => {
      gsap.from(badge, {
        opacity: 0, y: 16, duration: 0.85, ease: 'power3.out',
        scrollTrigger: { trigger: badge, start: 'top 92%', once: true }
      });
    });

    doc.querySelectorAll('.discipline-row').forEach((row, i) => {
      gsap.from(row, {
        opacity: 0, y: 22, duration: 0.8, delay: i * 0.05, ease: 'power3.out',
        scrollTrigger: { trigger: row, start: 'top 94%', once: true }
      });
    });

    doc.querySelectorAll('.contact__giant-title .strip-inner').forEach((line, i) => {
      gsap.from(line, {
        yPercent: 110, duration: 1.2, ease: 'power4.out', delay: i * 0.08,
        scrollTrigger: { trigger: '.contact__giant-title', start: 'top 84%', once: true }
      });
    });

    // Marquee lintasan tak hingga
    const ribbon = doc.getElementById('ribbonTrack');
    if (ribbon) {
      const halfW = ribbon.scrollWidth / 2;
      gsap.set(ribbon, { x: 0 });
      gsap.to(ribbon, {
        x: -halfW,
        duration: 28,
        ease: 'none',
        repeat: -1,
        modifiers: { x: (x) => (parseFloat(x) % halfW) + 'px' }
      });
    }

    // Bilah indikator progres gulir
    const bar = doc.getElementById('scrollBar');
    if (bar && window.ScrollTrigger) {
      gsap.to(bar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: doc.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 }
      });
    }
  };

  /* ---------------------------------------------------------
     10. LIVE AMBON (WIT : UTC+9) TIMECODE
     --------------------------------------------------------- */
  const initAmbonClock = () => {
    const fullFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jayapura', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    });
    const shortFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jayapura', hour: '2-digit', minute: '2-digit', hour12: false
    });

    const elHero = doc.getElementById('clockHero');
    const elFoot = doc.getElementById('clockFooter');

    const updateTime = () => {
      const now = new Date();
      if (elHero) elHero.textContent = fullFmt.format(now);
      if (elFoot) elFoot.textContent = shortFmt.format(now);
    };
    updateTime();
    setInterval(updateTime, 1000);
  };

  /* ---------------------------------------------------------
     INITIALIZATION BOOT
     --------------------------------------------------------- */
  initHeroGL();
  initNavElevation();
  initSmoothCursor();
  initTextScrubHighlight();
  initHorizontalWorks();
  initProjectStageCanvases();
  initTelemetryCounters();
  initRevealsAndMarquee();
  initAmbonClock();
  initPreloaderSequence();

  if (hasGSAP && window.ScrollTrigger) {
    window.addEventListener('load', () => ScrollTrigger.refresh());
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  doc.documentElement.classList.add('is-ready');
  window.__ilhamStudio = { ready: true, engine: 'GSAP + Lenis + WebGL' };
})();
