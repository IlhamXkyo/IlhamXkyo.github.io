const PALETTE = {
  bg: "#08090c",
  grid: "rgba(242, 239, 233, 0.055)",
  gridStrong: "rgba(242, 239, 233, 0.11)",
  ink: "#f2efe9",
  inkDim: "rgba(242, 239, 233, 0.48)",
  inkFaint: "rgba(242, 239, 233, 0.22)",
  accent: "#ff5a1f",
  accentSoft: "rgba(255, 90, 31, 0.32)",
  signal: "#34d399",
  signalSoft: "rgba(52, 211, 153, 0.24)",
  amber: "#f59e0b"
};

function setupCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(240, Math.round(rect.width || 480));
  const h = Math.max(160, Math.round(rect.height || 300));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function drawCalibrationGrid(ctx, w, h, step = 36) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = PALETTE.grid;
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

function drawAirfoilPath(ctx, cx, cy, chord, aoaRad) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(aoaRad);
  const half = chord * 0.5;
  const thick = chord * 0.145;
  ctx.beginPath();
  ctx.moveTo(-half, 0);
  ctx.bezierCurveTo(-half * 0.92, -thick * 1.18, -half * 0.15, -thick * 1.05, half, 0);
  ctx.bezierCurveTo(-half * 0.15, thick * 0.68, -half * 0.92, thick * 0.88, -half, 0);
  ctx.closePath();
  ctx.fillStyle = "#12141a";
  ctx.fill();
  ctx.strokeStyle = "rgba(242, 239, 233, 0.42)";
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}

function drawWindTunnel(ctx, w, h, t, state, showReticle) {
  drawCalibrationGrid(ctx, w, h, 34);
  const cx = w * 0.49;
  const cy = h * 0.51;
  const chord = Math.min(w * 0.46, 255);
  const aoaDeg = state.aoaDeg;
  const aoaRad = (aoaDeg * Math.PI) / 180;
  const lines = 25;
  const segs = 76;
  const halfThick = chord * 0.135;

  for (let i = 0; i < lines; i++) {
    const frac = i / (lines - 1);
    const y0 = h * (0.16 + frac * 0.68);
    const dy = y0 - cy;
    const absDy = Math.abs(dy);
    const distNorm = absDy / (h * 0.34);
    const isWarm = distNorm >= 0.16 && distNorm <= 0.38;
    const isInner = distNorm < 0.16;

    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const x = u * w;
      const dx = x - cx;

      // Smooth Gaussian airfoil displacement envelope so streamlines hug the wing without spiking
      const xEnv = Math.exp(-Math.pow((dx + chord * 0.06) / (chord * 0.52), 2));
      const yDecay = Math.exp(-absDy / (h * 0.23));
      const side = dy >= 0 ? 1 : -1;
      const camberLift = -Math.sin(aoaRad) * chord * 0.22 * xEnv * yDecay;
      const bodyPush = side * (halfThick * 1.18) * xEnv * yDecay;

      // Subtle trailing Karman wake downstream of the trailing edge
      let wake = 0;
      if (dx > chord * 0.25) {
        const wakeRamp = Math.min(1, (dx - chord * 0.25) / (chord * 0.55));
        const wakeBand = Math.exp(-absDy / (h * 0.19));
        wake =
          Math.sin(dx * 0.036 - t * 3.4 + i * 0.14) *
          (4.5 + Math.abs(aoaDeg) * 0.38) *
          wakeRamp *
          wakeBand;
      }

      const y = y0 + bodyPush + camberLift + wake;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    if (isWarm) {
      ctx.strokeStyle = "rgba(255, 90, 31, 0.80)";
      ctx.lineWidth = 1.25;
    } else if (isInner) {
      ctx.strokeStyle = "rgba(242, 239, 233, 0.56)";
      ctx.lineWidth = 1.1;
    } else {
      ctx.strokeStyle = "rgba(242, 239, 233, 0.20)";
      ctx.lineWidth = 0.9;
    }
    ctx.stroke();

    // Subtle gliding flow tracer
    if (i % 4 === 1) {
      const pu = (t * 0.24 + i * 0.17) % 1;
      const px = pu * w;
      const dx = px - cx;
      const xEnv = Math.exp(-Math.pow((dx + chord * 0.06) / (chord * 0.52), 2));
      const yDecay = Math.exp(-absDy / (h * 0.23));
      const side = dy >= 0 ? 1 : -1;
      const py = y0 + side * (halfThick * 1.18) * xEnv * yDecay - Math.sin(aoaRad) * chord * 0.22 * xEnv * yDecay;
      ctx.fillStyle = isWarm ? PALETTE.accent : "rgba(242, 239, 233, 0.62)";
      ctx.fillRect(px - 2.5, py - 0.8, 5, 1.6);
    }
  }

  drawAirfoilPath(ctx, cx, cy, chord, aoaRad);

  if (showReticle) {
    const rx = state.reticleX * w;
    const ry = state.reticleY * h;
    const rad = Math.min(w, h) * 0.15;

    ctx.save();
    ctx.strokeStyle = "rgba(242, 239, 233, 0.72)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(rx, ry, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(242, 239, 233, 0.32)";
    ctx.beginPath();
    ctx.moveTo(rx - rad - 16, ry);
    ctx.lineTo(rx - 8, ry);
    ctx.moveTo(rx + 8, ry);
    ctx.lineTo(rx + rad + 16, ry);
    ctx.moveTo(rx, ry - rad - 16);
    ctx.lineTo(rx, ry - 8);
    ctx.moveTo(rx, ry + 8);
    ctx.lineTo(rx, ry + rad + 16);
    ctx.stroke();

    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawStreamOscilloscope(ctx, w, h, t, burstRef) {
  drawCalibrationGrid(ctx, w, h, 30);
  const padX = 24;
  const topY = 46;
  const chartH = h - 92;
  const chartW = w - padX * 2;

  // Baseline axes
  ctx.strokeStyle = PALETTE.gridStrong;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, topY + chartH);
  ctx.lineTo(padX + chartW, topY + chartH);
  ctx.moveTo(padX, topY);
  ctx.lineTo(padX, topY + chartH);
  ctx.stroke();

  // TTFT vertical threshold marker
  const ttftX = padX + chartW * 0.22;
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(ttftX, topY);
  ctx.lineTo(ttftX, topY + chartH);
  ctx.stroke();
  ctx.restore();

  ctx.font = "500 10px 'JetBrains Mono', monospace";
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText("TTFT 118ms", ttftX + 6, topY + 12);

  // Inter-token cadence histogram bars
  const bars = 38;
  const bw = chartW / bars;
  const burst = burstRef.energy;
  for (let i = 0; i < bars; i++) {
    const x = padX + i * bw;
    const wave =
      0.32 +
      0.24 * Math.sin(i * 0.42 - t * 4.2) +
      0.16 * Math.cos(i * 0.9 - t * 2.1) +
      (i > 22 && i < 31 ? burst * 0.45 : 0);
    const clamped = Math.max(0.08, Math.min(0.95, wave));
    const bh = clamped * chartH * 0.65;
    const isSpike = clamped > 0.68;
    ctx.fillStyle = isSpike ? PALETTE.accentSoft : PALETTE.signalSoft;
    ctx.fillRect(x + 2, topY + chartH - bh, Math.max(2, bw - 4), bh);
  }

  // Smooth cadence trace line
  ctx.beginPath();
  const pts = 84;
  for (let i = 0; i <= pts; i++) {
    const u = i / pts;
    const x = padX + u * chartW;
    const spike = Math.exp(-Math.pow((u - 0.72) * 8, 2)) * burst * 0.36;
    const yNorm =
      0.46 +
      0.16 * Math.sin(u * 15 - t * 4.5) +
      0.08 * Math.sin(u * 31 + t * 2.2) -
      spike;
    const y = topY + Math.max(0.08, Math.min(0.9, yNorm)) * chartH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = PALETTE.signal;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Live SSE frame ticker at bottom
  const tokens = ["systems", "made", "visible", "delta", "chunk", "cadence", "stream", "flush"];
  const idx = Math.floor(t * 5) % tokens.length;
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText(
    `data: {"tok":"${tokens[idx]}","dt_ms":${(17.4 + Math.sin(t * 3) * 2.8).toFixed(1)},"ok":true}`,
    padX,
    h - 18
  );
}

function createPhaseIntegrator() {
  return {
    a1: 2.05,
    a2: 1.55,
    v1: 0.0,
    v2: 0.25,
    trail: []
  };
}

function stepPendulum(p, dt) {
  const g = 9.81;
  const l1 = 1.0;
  const l2 = 1.0;
  const m1 = 1.0;
  const m2 = 1.0;

  const deriv = (a1, a2, v1, v2) => {
    const d = a1 - a2;
    const den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
    const num1 =
      -g * (2 * m1 + m2) * Math.sin(a1) -
      m2 * g * Math.sin(a1 - 2 * a2) -
      2 * Math.sin(d) * m2 * (v2 * v2 * l2 + v1 * v1 * l1 * Math.cos(d));
    const num2 =
      2 *
      Math.sin(d) *
      (v1 * v1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(a1) + v2 * v2 * l2 * m2 * Math.cos(d));
    return [v1, v2, num1 / (l1 * den), num2 / (l2 * den)];
  };

  // RK4 integration
  const k1 = deriv(p.a1, p.a2, p.v1, p.v2);
  const k2 = deriv(p.a1 + 0.5 * dt * k1[0], p.a2 + 0.5 * dt * k1[1], p.v1 + 0.5 * dt * k1[2], p.v2 + 0.5 * dt * k1[3]);
  const k3 = deriv(p.a1 + 0.5 * dt * k2[0], p.a2 + 0.5 * dt * k2[1], p.v1 + 0.5 * dt * k2[2], p.v2 + 0.5 * dt * k2[3]);
  const k4 = deriv(p.a1 + dt * k3[0], p.a2 + dt * k3[1], p.v1 + dt * k3[2], p.v2 + dt * k3[3]);

  p.a1 += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
  p.a2 += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  p.v1 += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
  p.v2 += (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);

  // Gentle damping keeps chaos energetic without exploding numerically
  p.v1 *= 0.9996;
  p.v2 *= 0.9996;
}

function drawPhaseLab(ctx, w, h, p, advance) {
  drawCalibrationGrid(ctx, w, h, 34);
  if (advance) {
    for (let s = 0; s < 3; s++) stepPendulum(p, 0.012);
  }
  const ox = w * 0.48;
  const oy = h * 0.44;
  const arm = Math.min(w, h) * 0.21;
  const x1 = ox + Math.sin(p.a1) * arm;
  const y1 = oy + Math.cos(p.a1) * arm;
  const x2 = x1 + Math.sin(p.a2) * arm;
  const y2 = y1 + Math.cos(p.a2) * arm;

  if (advance || p.trail.length === 0) {
    p.trail.push([x2, y2]);
    if (p.trail.length > 220) p.trail.shift();
  }

  // Orbit trace
  for (let i = 1; i < p.trail.length; i++) {
    const ratio = i / p.trail.length;
    ctx.beginPath();
    ctx.moveTo(p.trail[i - 1][0], p.trail[i - 1][1]);
    ctx.lineTo(p.trail[i][0], p.trail[i][1]);
    ctx.strokeStyle =
      ratio > 0.72
        ? `rgba(255, 90, 31, ${(ratio * 0.95).toFixed(2)})`
        : `rgba(242, 239, 233, ${(ratio * 0.45).toFixed(2)})`;
    ctx.lineWidth = ratio > 0.8 ? 1.8 : 1.1;
    ctx.stroke();
  }

  // Pendulum linkage
  ctx.strokeStyle = "rgba(242, 239, 233, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(ox, oy, 3, 0, Math.PI * 2);
  ctx.arc(x1, y1, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.arc(x2, y2, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function createHeroBench({ canvas, captionEl, actionBtn, pauseBtn, readouts, onInteract }) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mode = "flow";
  let paused = reducedMotion;
  let visible = true;
  let rafId = 0;
  let t = 1.2;
  let lastReadoutTs = 0;

  const flowState = {
    aoaDeg: 4.2,
    targetAoa: 4.2,
    reticleX: 0.56,
    reticleY: 0.49,
    targetX: 0.56,
    targetY: 0.49
  };
  const burstRef = { energy: 0.15 };
  const pendulum = createPhaseIntegrator();
  // Seed initial phase orbit so first frame is immediately expressive
  for (let i = 0; i < 120; i++) {
    stepPendulum(pendulum, 0.015);
    const { w, h } = { w: 560, h: 420 };
    const arm = Math.min(w, h) * 0.21;
    const x1 = w * 0.48 + Math.sin(pendulum.a1) * arm;
    const y1 = h * 0.44 + Math.cos(pendulum.a1) * arm;
    pendulum.trail.push([x1 + Math.sin(pendulum.a2) * arm, y1 + Math.cos(pendulum.a2) * arm]);
  }

  function updateCaption() {
    if (mode === "flow") {
      captionEl.textContent = "AEROFLOW TUNNEL · NACA 2412";
      actionBtn.hidden = true;
    } else if (mode === "stream") {
      captionEl.textContent = "SSE-LENS · LIVE TOKEN OSCILLOSCOPE";
      actionBtn.textContent = "Inject Burst";
      actionBtn.hidden = false;
    } else {
      captionEl.textContent = "TORSION-LAB · RK4 CHAOS ORBIT";
      actionBtn.textContent = "Perturb";
      actionBtn.hidden = false;
    }
  }

  function updateReadouts(now) {
    if (now - lastReadoutTs < 110) return;
    lastReadoutTs = now;
    const [rA, rB, rC] = readouts;
    const lA = rA.previousElementSibling;
    const lB = rB.previousElementSibling;
    const lC = rC.previousElementSibling;

    if (mode === "flow") {
      lA.textContent = "VEL";
      lB.textContent = "VORT";
      lC.textContent = "AOA";
      const vel = 138 + Math.abs(flowState.aoaDeg) * 1.45 + Math.sin(t * 2) * 1.2;
      const vort = 0.012 + Math.abs(flowState.aoaDeg) * 0.0022;
      rA.textContent = `${vel.toFixed(1)} m/s`;
      rB.textContent = vort.toFixed(3);
      rC.textContent = `${flowState.aoaDeg >= 0 ? "+" : ""}${flowState.aoaDeg.toFixed(1)}°`;
    } else if (mode === "stream") {
      lA.textContent = "TTFT";
      lB.textContent = "RATE";
      lC.textContent = "JITTER";
      const rate = 51.4 + burstRef.energy * 38 + Math.sin(t * 3) * 2.1;
      const jitter = 2.6 + burstRef.energy * 4.8;
      rA.textContent = "118 ms";
      rB.textContent = `${rate.toFixed(1)} t/s`;
      rC.textContent = `${jitter.toFixed(1)} ms`;
    } else {
      lA.textContent = "THETA 1";
      lB.textContent = "OMEGA 2";
      lC.textContent = "SOLVER";
      rA.textContent = `${pendulum.a1.toFixed(2)} rad`;
      rB.textContent = `${pendulum.v2.toFixed(2)} r/s`;
      rC.textContent = "RK4";
    }
  }

  function renderFrame(now, advance) {
    const { ctx, w, h } = setupCanvas(canvas);
    if (advance) {
      t += 0.016;
      flowState.aoaDeg += (flowState.targetAoa - flowState.aoaDeg) * 0.1;
      flowState.reticleX += (flowState.targetX - flowState.reticleX) * 0.12;
      flowState.reticleY += (flowState.targetY - flowState.reticleY) * 0.12;
      burstRef.energy *= 0.94;
    }

    if (mode === "flow") {
      drawWindTunnel(ctx, w, h, t, flowState, true);
    } else if (mode === "stream") {
      drawStreamOscilloscope(ctx, w, h, t, burstRef);
    } else {
      drawPhaseLab(ctx, w, h, pendulum, advance);
    }
    updateReadouts(now || performance.now());
  }

  function tick(now) {
    if (!paused && visible && !document.hidden) {
      renderFrame(now, true);
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function startLoop() {
    if (!paused && visible && !document.hidden && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function handlePointer(e) {
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0.12, Math.min(0.88, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.15, Math.min(0.85, (e.clientY - rect.top) / rect.height));
    flowState.targetX = nx;
    flowState.targetY = ny;
    flowState.targetAoa = (0.5 - ny) * 22;
    if (paused) renderFrame(performance.now(), false);
  }

  canvas.addEventListener("pointermove", handlePointer);
  canvas.addEventListener("pointerdown", (e) => {
    handlePointer(e);
    if (mode === "stream") burstRef.energy = 1.0;
    if (mode === "phase") {
      pendulum.v1 += (Math.random() - 0.5) * 3.4;
      pendulum.v2 += (Math.random() - 0.5) * 4.2;
    }
    if (onInteract) onInteract();
    if (paused) renderFrame(performance.now(), true);
  });

  actionBtn.addEventListener("click", () => {
    if (mode === "stream") burstRef.energy = 1.0;
    if (mode === "phase") {
      pendulum.v1 += 2.2;
      pendulum.v2 -= 2.8;
    }
    if (onInteract) onInteract();
    if (paused) renderFrame(performance.now(), true);
  });

  function syncPauseLabel() {
    pauseBtn.textContent = paused ? "Play" : "Pause";
    canvas.closest(".optical-bench")?.setAttribute("data-state", paused ? "paused" : "running");
  }

  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    syncPauseLabel();
    if (onInteract) onInteract();
    if (!paused) startLoop();
  });

  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) startLoop();
    },
    { threshold: 0.05 }
  );
  observer.observe(canvas);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) startLoop();
  });

  window.addEventListener("resize", () => renderFrame(performance.now(), false));

  updateCaption();
  syncPauseLabel();
  renderFrame(performance.now(), false);
  startLoop();

  return {
    setMode(nextMode) {
      mode = nextMode;
      canvas.closest(".optical-bench")?.setAttribute("data-mode", mode);
      if (mode === "phase") pendulum.trail.length = 0;
      updateCaption();
      renderFrame(performance.now(), true);
      startLoop();
    },
    togglePause() {
      paused = !paused;
      syncPauseLabel();
      if (!paused) startLoop();
      return paused;
    }
  };
}

// Per-project bespoke specimen renderers
const MCP_SCHEMAS = [
  { name: "browser.snapshot", tokens: 1180, bloat: true },
  { name: "github.search_code", tokens: 640, bloat: false },
  { name: "fs.read_file", tokens: 410, bloat: false },
  { name: "db.query_sql", tokens: 295, bloat: false },
  { name: "git.diff_summary", tokens: 190, bloat: false }
];

const QWERTY_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"]
];

const SWIPE_WORDS = ["HALO", "KARYA", "ILHAM"];

function findKeyCoord(letter, w, h) {
  const keyW = (w - 48) / 10;
  const keyH = Math.min(36, Math.max(24, h * 0.125));
  const rowGap = keyH + 10;
  const startY = (h - rowGap * 3) * 0.52;
  for (let r = 0; r < QWERTY_ROWS.length; r++) {
    const row = QWERTY_ROWS[r];
    const c = row.indexOf(letter);
    if (c !== -1) {
      const offsetX = 24 + (10 - row.length) * keyW * 0.5;
      const x = offsetX + c * keyW + keyW * 0.5;
      const y = startY + r * rowGap + keyH * 0.5;
      return [x, y];
    }
  }
  return [w * 0.5, h * 0.5];
}

function drawMcpSpecimen(ctx, w, h, hoverIdx) {
  drawCalibrationGrid(ctx, w, h, 32);
  const padX = 22;
  const startY = 46;
  const availH = Math.max(120, h - 74);
  const gap = 8;
  const rowH = Math.min(36, (availH - gap * (MCP_SCHEMAS.length - 1)) / MCP_SCHEMAS.length);
  const maxTokens = 1280;

  ctx.font = "500 10px 'JetBrains Mono', monospace";
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText("MCP SCHEMA WEIGHT AUDIT · 2,715 TOKENS", padX, 24);

  MCP_SCHEMAS.forEach((item, idx) => {
    const y = startY + idx * (rowH + gap);
    const barW = ((w - padX * 2) * item.tokens) / maxTokens;
    const active = idx === hoverIdx || (hoverIdx === -1 && item.bloat);

    ctx.fillStyle = "rgba(242, 239, 233, 0.045)";
    ctx.fillRect(padX, y, w - padX * 2, rowH);

    ctx.fillStyle = item.bloat
      ? active
        ? "rgba(255, 90, 31, 0.42)"
        : "rgba(255, 90, 31, 0.24)"
      : active
      ? "rgba(242, 239, 233, 0.20)"
      : "rgba(242, 239, 233, 0.10)";
    ctx.fillRect(padX, y, barW, rowH);

    ctx.strokeStyle = item.bloat ? PALETTE.accent : active ? PALETTE.ink : PALETTE.gridStrong;
    ctx.lineWidth = 1;
    ctx.strokeRect(padX + 0.5, y + 0.5, barW - 1, rowH - 1);

    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(item.name, padX + 10, y + rowH * 0.62);

    const badge = item.bloat ? `${item.tokens}t  BLOAT` : `${item.tokens}t`;
    ctx.fillStyle = item.bloat ? PALETTE.accent : PALETTE.inkDim;
    const tw = ctx.measureText(badge).width;
    ctx.fillText(badge, w - padX - tw - 8, y + rowH * 0.62);
  });

  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText("HOVER SCHEMA BAR TO INSPECT OVERHEAD", padX, h - 14);
}

function drawAirSwipeSpecimen(ctx, w, h, t) {
  drawCalibrationGrid(ctx, w, h, 32);
  const keyW = (w - 48) / 10;
  const keyH = Math.min(36, Math.max(24, h * 0.125));
  const rowGap = keyH + 10;
  const startY = (h - rowGap * 3) * 0.52;
  const wordIdx = Math.floor(t / 2.8) % SWIPE_WORDS.length;
  const word = SWIPE_WORDS[wordIdx];
  const progress = (t % 2.8) / 2.2;
  const clamped = Math.min(1, progress);

  ctx.font = "500 10px 'JetBrains Mono', monospace";
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText("MEDIAPIPE 21-PT · ID SWIPE DECODER", 24, 24);
  ctx.fillStyle = PALETTE.accent;
  const decoded = `DECODED: "${word.toLowerCase()}" -> TTS`;
  ctx.fillText(decoded, w - ctx.measureText(decoded).width - 24, 24);

  // Draw floating QWERTY keys
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let r = 0; r < QWERTY_ROWS.length; r++) {
    const row = QWERTY_ROWS[r];
    const offsetX = 24 + (10 - row.length) * keyW * 0.5;
    for (let c = 0; c < row.length; c++) {
      const letter = row[c];
      const x = offsetX + c * keyW + 3;
      const y = startY + r * rowGap;
      const kw = keyW - 6;
      const active = word.includes(letter);
      ctx.fillStyle = active ? "rgba(255, 90, 31, 0.15)" : "rgba(242, 239, 233, 0.045)";
      ctx.fillRect(x, y, kw, keyH);
      ctx.strokeStyle = active ? "rgba(255, 90, 31, 0.62)" : "rgba(242, 239, 233, 0.14)";
      ctx.strokeRect(x + 0.5, y + 0.5, kw - 1, keyH - 1);
      ctx.fillStyle = active ? PALETTE.ink : PALETTE.inkDim;
      ctx.fillText(letter, x + kw * 0.5, y + keyH * 0.52);
    }
  }
  ctx.restore();

  // Animated swipe path across word letters
  const coords = [...word].map((ch) => findKeyCoord(ch, w, h));
  const segCount = coords.length - 1;
  const totalPos = clamped * segCount;

  ctx.beginPath();
  ctx.moveTo(coords[0][0], coords[0][1]);
  let tipX = coords[0][0];
  let tipY = coords[0][1];

  for (let i = 0; i < segCount; i++) {
    const local = Math.max(0, Math.min(1, totalPos - i));
    if (local <= 0) break;
    const x = coords[i][0] + (coords[i + 1][0] - coords[i][0]) * local;
    const y = coords[i][1] + (coords[i + 1][1] - coords[i][1]) * local;
    ctx.lineTo(x, y);
    tipX = x;
    tipY = y;
  }
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Fingertip landmark reticle
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText("GESTURE PATH TRACE · INDONESIAN LEXICON", 24, h - 14);
}

function drawSlopSpecimen(ctx, w, h, mode) {
  drawCalibrationGrid(ctx, w, h, 30);
  const isAi = mode === "ai";
  const bars = isAi
    ? [14, 15, 14, 15, 16, 14, 15, 15, 14, 16, 15, 14]
    : [6, 21, 9, 17, 4, 24, 11, 8, 19, 13, 5, 22];

  ctx.font = "500 10px 'JetBrains Mono', monospace";
  ctx.fillStyle = isAi ? PALETTE.accent : PALETTE.signal;
  ctx.fillText(
    isAi ? "SLOP INDEX: 82/100 · UNIFORM CADENCE" : "SLOP INDEX: 14/100 · NATURAL BURSTINESS",
    20,
    24
  );

  const padX = 20;
  const chartW = w - padX * 2;
  const bw = chartW / bars.length;
  const baseY = h - 42;

  bars.forEach((val, idx) => {
    const bh = (val / 26) * (h - 96);
    const x = padX + idx * bw + 3;
    ctx.fillStyle = isAi ? "rgba(255, 90, 31, 0.35)" : "rgba(52, 211, 153, 0.32)";
    ctx.fillRect(x, baseY - bh, bw - 6, bh);
    ctx.strokeStyle = isAi ? PALETTE.accent : PALETTE.signal;
    ctx.strokeRect(x + 0.5, baseY - bh + 0.5, bw - 7, bh - 1);
  });

  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText(
    isAi ? "\"In today's rapidly evolving digital landscape...\"" : "\"Zero deps. Measure the stream, trim the bloat.\"",
    padX,
    h - 18
  );
}

function drawRobloxStoreSpecimen(ctx, w, h, t) {
  drawCalibrationGrid(ctx, w, h, 30);
  const nodes = ["AUTH", "CATALOG", "CART", "ORDER", "ADMIN"];
  const padX = 22;
  const gap = (w - padX * 2) / nodes.length;
  const midY = h * 0.46;

  ctx.font = "500 10px 'JetBrains Mono', monospace";
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText("PHP + MYSQL · CSRF / PREPARED SQL PIPELINE", padX, 22);

  // Connecting bus
  ctx.strokeStyle = PALETTE.gridStrong;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padX + gap * 0.5, midY);
  ctx.lineTo(w - padX - gap * 0.5, midY);
  ctx.stroke();

  // Animated packet moving across stages
  const pulse = (t * 0.45) % 1;
  const px = padX + gap * 0.5 + pulse * (w - padX * 2 - gap);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(px - 6, midY - 2, 12, 4);

  nodes.forEach((label, idx) => {
    const cx = padX + idx * gap + gap * 0.5;
    const dist = Math.abs(px - cx);
    const active = dist < gap * 0.38;
    const boxW = Math.min(72, gap - 8);
    ctx.fillStyle = active ? "rgba(255, 90, 31, 0.16)" : "#12141a";
    ctx.fillRect(cx - boxW / 2, midY - 22, boxW, 44);
    ctx.strokeStyle = active ? PALETTE.accent : "rgba(242, 239, 233, 0.24)";
    ctx.strokeRect(cx - boxW / 2 + 0.5, midY - 21.5, boxW - 1, 43);
    ctx.fillStyle = active ? PALETTE.ink : PALETTE.inkDim;
    const tw = ctx.measureText(label).width;
    ctx.fillText(label, cx - tw / 2, midY + 4);
  });

  ctx.fillStyle = PALETTE.signal;
  ctx.fillText("CSRF OK · PDO PREPARED · XSS ESCAPED", padX, h - 18);
}

function drawPortfolioBlueprint(ctx, w, h, t) {
  drawCalibrationGrid(ctx, w, h, 28);
  const cx = w * 0.5;
  const cy = h * 0.48;
  const r = Math.min(w, h) * 0.31;

  ctx.strokeStyle = "rgba(242, 239, 233, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating subtle calibration tick
  const angle = t * 0.55;
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, angle, angle + 0.9);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.gridStrong;
  ctx.beginPath();
  ctx.moveTo(cx - r - 24, cy);
  ctx.lineTo(cx + r + 24, cy);
  ctx.moveTo(cx, cy - r - 18);
  ctx.lineTo(cx, cy + r + 18);
  ctx.stroke();

  ctx.font = "500 10px 'JetBrains Mono', monospace";
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText("APCA Lc 97", 18, 22);
  ctx.fillStyle = PALETTE.signal;
  ctx.fillText("0 DEPS · 60 FPS", w - 108, 22);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText("R_OUTER 8px -> R_INNER 4px", 18, h - 18);
}

export function mountSpecimenCanvas(canvas, projectId, opts = {}) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  let rafId = 0;
  let t = 1.6;
  let hoverIdx = -1;
  let slopMode = opts.initialSlopMode || "ai";
  const flowState = { aoaDeg: 5.5, targetAoa: 5.5, reticleX: 0.52, reticleY: 0.5 };
  const burstRef = { energy: 0.25 };

  function render(advance) {
    const { ctx, w, h } = setupCanvas(canvas);
    if (advance) {
      t += 0.016;
      flowState.aoaDeg += (flowState.targetAoa - flowState.aoaDeg) * 0.1;
      burstRef.energy *= 0.96;
    }

    switch (projectId) {
      case "sse-lens":
        drawStreamOscilloscope(ctx, w, h, t, burstRef);
        break;
      case "aeroflow-lab":
        drawWindTunnel(ctx, w, h, t, flowState, false);
        break;
      case "mcp-lens":
        drawMcpSpecimen(ctx, w, h, hoverIdx);
        break;
      case "air-swipe-keyboard":
        drawAirSwipeSpecimen(ctx, w, h, t);
        break;
      case "slop-lens":
        drawSlopSpecimen(ctx, w, h, slopMode);
        break;
      case "roblox-store":
        drawRobloxStoreSpecimen(ctx, w, h, t);
        break;
      default:
        drawPortfolioBlueprint(ctx, w, h, t);
        break;
    }
  }

  function tick() {
    if (!reducedMotion && visible && !document.hidden) {
      render(true);
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function start() {
    if (!reducedMotion && visible && !document.hidden && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  const isStaticSpecimen = projectId === "slop-lens" || projectId === "mcp-lens";

  if (projectId === "aeroflow-lab") {
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      const ny = (e.clientY - r.top) / Math.max(1, r.height);
      flowState.targetAoa = (0.5 - ny) * 24;
      if (reducedMotion) render(false);
    });
  } else if (projectId === "mcp-lens") {
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      const y = e.clientY - r.top - 34;
      const rowH = Math.min(34, (r.height - 74) / MCP_SCHEMAS.length) + 6;
      const idx = Math.floor(y / rowH);
      hoverIdx = idx >= 0 && idx < MCP_SCHEMAS.length ? idx : -1;
      render(false);
    });
    canvas.addEventListener("pointerleave", () => {
      hoverIdx = -1;
      render(false);
    });
  } else if (projectId === "sse-lens") {
    canvas.addEventListener("pointerenter", () => {
      burstRef.energy = 0.9;
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !isStaticSpecimen) start();
    },
    { threshold: 0.05 }
  );
  observer.observe(canvas);

  const onVis = () => {
    if (!document.hidden && visible && !isStaticSpecimen) start();
  };
  const onResize = () => render(false);
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("resize", onResize);

  render(false);
  if (!isStaticSpecimen) start();

  return {
    toggleSlopMode() {
      slopMode = slopMode === "ai" ? "human" : "ai";
      render(false);
      return slopMode;
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
    }
  };
}
