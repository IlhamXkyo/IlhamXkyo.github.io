// 7 Rich, Volumetric, Genuinely Playable Interactive Stages for Selected Work

const CLICHE_LIST = [
  "fast-paced",
  "digital landscape",
  "seamless",
  "synergy",
  "unlocks",
  "transformative",
  "game-changer",
  "delve",
  "tapestry",
  "in today's",
  "cutting-edge",
  "elevate",
  "leverage",
  "realm",
  "holistic"
];

export function analyzeSlopText(text) {
  const clean = text.trim();
  if (!clean) return { score: 0, burstiness: 0, hits: [], verdict: "EMPTY" };
  const lower = clean.toLowerCase();
  const hits = CLICHE_LIST.filter((phrase) => lower.includes(phrase));
  const sentences = clean.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const lengths = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
  let burstiness = 42;
  if (lengths.length >= 2) {
    const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const variance = lengths.reduce((sum, l) => sum + Math.pow(l - avg, 2), 0) / lengths.length;
    burstiness = Math.min(100, Math.round(Math.sqrt(variance) * 14));
  }
  const score = Math.max(4, Math.min(98, hits.length * 16 + Math.max(0, 44 - burstiness)));
  const verdict = score >= 62 ? "HIGH AI SLOP" : score >= 34 ? "MIXED CADENCE" : "CRISP HUMAN";
  return { score, burstiness, hits, verdict };
}

function fitCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(280, Math.round(rect.width || 560));
  const h = Math.max(210, Math.round(rect.height || 340));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function drawStudioBackdrop(ctx, w, h, warmGlowX = 0.65, warmGlowY = 0.38) {
  ctx.fillStyle = "#07080b";
  ctx.fillRect(0, 0, w, h);

  const rim = ctx.createRadialGradient(w * warmGlowX, h * warmGlowY, 10, w * warmGlowX, h * warmGlowY, w * 0.72);
  rim.addColorStop(0, "rgba(180, 198, 224, 0.11)");
  rim.addColorStop(0.5, "rgba(255, 82, 27, 0.04)");
  rim.addColorStop(1, "rgba(6, 7, 10, 0)");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, w, h);
}

// 1. AEROFLOW-LAB: Sculpted metallic titanium airfoil + additive volumetric vermilion/emerald smoke ribbons
function mountAeroflowStage(stage, onSound) {
  stage.innerHTML = `
    <canvas class="stage-canvas" aria-label="Interactive aerodynamic wind tunnel"></canvas>
    <div class="stage-hud-top mono tabular">
      <span>AEROFLOW &middot; NACA 2412</span>
      <span data-aero-meta>AoA +4.5&deg; &middot; 144 m/s</span>
    </div>
  `;
  const canvas = stage.querySelector("canvas");
  const metaEl = stage.querySelector("[data-aero-meta]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  let rafId = 0;
  let t = 2.4;
  let aoa = 4.5;
  let targetAoa = 4.5;
  let flowBoost = 0;

  function drawMetallicAirfoil(ctx, cx, cy, chord, rad) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    const half = chord * 0.5;
    const thick = chord * 0.175;

    // Soft ambient shadow beneath wing without per-frame canvas filter blur
    ctx.save();
    ctx.translate(0, 14);
    const shGrad = ctx.createRadialGradient(0, 0, chord * 0.08, 0, 0, chord * 0.56);
    shGrad.addColorStop(0, "rgba(0, 0, 0, 0.58)");
    shGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, half * 1.05, thick * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sculpted brushed titanium body
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.bezierCurveTo(-half * 0.88, -thick * 1.24, -half * 0.12, -thick * 1.02, half, 0);
    ctx.bezierCurveTo(-half * 0.12, thick * 0.62, -half * 0.88, thick * 0.84, -half, 0);
    ctx.closePath();

    const metal = ctx.createLinearGradient(-half * 0.4, -thick * 1.2, half * 0.3, thick);
    metal.addColorStop(0, "#68707d");
    metal.addColorStop(0.28, "#393f4a");
    metal.addColorStop(0.55, "#1b1e25");
    metal.addColorStop(0.84, "#313640");
    metal.addColorStop(1, "#0d0f13");
    ctx.fillStyle = metal;
    ctx.fill();

    // Specular upper rim highlight
    ctx.strokeStyle = "rgba(243, 240, 232, 0.46)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Subtle orange bounce reflection along leading edge
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.bezierCurveTo(-half * 0.88, -thick * 1.22, -half * 0.25, -thick * 0.98, half * 0.35, -thick * 0.32);
    ctx.strokeStyle = "rgba(255, 118, 56, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  function render(advance) {
    const { ctx, w, h } = fitCanvas(canvas);
    if (advance) {
      t += 0.022 + flowBoost * 0.02;
      aoa += (targetAoa - aoa) * 0.11;
      flowBoost *= 0.94;
    }

    drawStudioBackdrop(ctx, w, h, 0.72, 0.28);
    const cx = w * 0.48;
    const cy = h * 0.52;
    const chord = Math.min(w * 0.46, 250);
    const rad = (aoa * Math.PI) / 180;
    const halfT = chord * 0.175;

    // Volumetric glowing additive smoke ribbons (molten vermilion + optical emerald)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const ribbons = [
      { yFrac: 0.28, color: [255, 78, 24], width: 14, core: 1.8, phase: 0.0 },
      { yFrac: 0.36, color: [255, 122, 42], width: 10, core: 1.5, phase: 0.7 },
      { yFrac: 0.45, color: [45, 212, 168], width: 16, core: 2.0, phase: 1.4 },
      { yFrac: 0.54, color: [45, 212, 168], width: 12, core: 1.5, phase: 2.1 },
      { yFrac: 0.64, color: [255, 86, 28], width: 15, core: 1.8, phase: 2.9 },
      { yFrac: 0.72, color: [255, 148, 56], width: 9, core: 1.2, phase: 3.7 }
    ];

    ribbons.forEach((rb) => {
      const y0 = h * rb.yFrac;
      const dy = y0 - cy;
      const absDy = Math.abs(dy);
      const side = dy >= 0 ? 1 : -1;
      const pts = [];
      const steps = 64;

      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = u * w;
        const dx = x - cx;
        const xEnv = Math.exp(-Math.pow((dx + chord * 0.04) / (chord * 0.5), 2));
        const yDecay = Math.exp(-absDy / (h * 0.28));
        const push = side * halfT * 1.15 * xEnv * yDecay;
        const lift = -Math.sin(rad) * chord * 0.26 * xEnv * yDecay;
        let curl = Math.sin(u * 6.5 - t * 2.1 + rb.phase) * 5.2;
        if (dx > chord * 0.18) {
          const ramp = Math.min(1, (dx - chord * 0.18) / (chord * 0.55));
          curl += Math.sin(dx * 0.042 - t * 4.4 + rb.phase) * (10 + Math.abs(aoa) * 0.75) * ramp * yDecay;
        }
        pts.push([x, y0 + push + lift + curl]);
      }

      // Outer volumetric smoke bloom
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.strokeStyle = `rgba(${rb.color[0]}, ${rb.color[1]}, ${rb.color[2]}, 0.14)`;
      ctx.lineWidth = rb.width;
      ctx.lineCap = "round";
      ctx.stroke();

      // Mid luminous ribbon
      ctx.strokeStyle = `rgba(${rb.color[0]}, ${rb.color[1]}, ${rb.color[2]}, 0.34)`;
      ctx.lineWidth = rb.width * 0.36;
      ctx.stroke();

      // Sharp incandescent filament core
      ctx.strokeStyle = `rgba(${Math.min(255, rb.color[0] + 45)}, ${Math.min(255, rb.color[1] + 55)}, ${Math.min(255, rb.color[2] + 45)}, 0.86)`;
      ctx.lineWidth = rb.core;
      ctx.stroke();
    });
    ctx.restore();

    drawMetallicAirfoil(ctx, cx, cy, chord, rad);

    const speed = 138 + Math.abs(aoa) * 1.8 + flowBoost * 24;
    metaEl.textContent = `AoA ${aoa >= 0 ? "+" : ""}${aoa.toFixed(1)}° · ${speed.toFixed(0)} m/s`;
  }

  function tick() {
    if (!reduced && visible && !document.hidden) {
      render(true);
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    const ny = (e.clientY - r.top) / Math.max(1, r.height);
    targetAoa = (0.5 - ny) * 26;
    flowBoost = 0.65;
    if (reduced) render(false);
  });
  stage.addEventListener("pointerdown", () => {
    flowBoost = 1.0;
    if (onSound) onSound(540);
  });

  const obs = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !reduced && !rafId) rafId = requestAnimationFrame(tick);
  }, { threshold: 0.05 });
  obs.observe(stage);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible && !reduced && !rafId) rafId = requestAnimationFrame(tick);
  });

  render(false);
  if (!reduced) rafId = requestAnimationFrame(tick);
}

// 2. AIR-SWIPE KEYBOARD: Genuinely swipeable 3D smoked-glass QWERTY + glowing amber ribbon + Web Speech TTS
const SWIPE_LEXICON = ["HALO", "KARYA", "ILHAM", "LENSA", "FLUID", "KODE", "SISTEM", "NYALA", "GERAK", "WEB"];
const KEYS_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"]
];

function matchIndonesianWord(seq) {
  if (!seq || seq.length < 2) return seq || "karya";
  const dedup = seq.replace(/(.)\1+/g, "$1");
  const first = dedup[0];
  const last = dedup[dedup.length - 1];
  const hit = SWIPE_LEXICON.find((w) => w[0] === first && w[w.length - 1] === last);
  if (hit) return hit.toLowerCase();
  const partial = SWIPE_LEXICON.find((w) => w.startsWith(dedup.slice(0, 2)));
  return (partial || dedup.slice(0, 8)).toLowerCase();
}

function mountAirSwipeStage(stage, onSound) {
  stage.innerHTML = `
    <div class="swipe-stage-wrap">
      <div class="stage-hud-top mono">
        <span data-swipe-out>DECODED: "karya"</span>
        <button type="button" class="stage-mini-btn mono" data-swipe-tts>Speak TTS</button>
      </div>
      <div class="swipe-plane" data-swipe-plane>
        <canvas class="swipe-trail-canvas" aria-hidden="true"></canvas>
        <div class="swipe-keys">
          ${KEYS_ROWS.map(
            (row, ri) => `
              <div class="swipe-row swipe-row-${ri}">
                ${row.map((k) => `<span class="glass-key mono" data-key="${k}">${k}</span>`).join("")}
              </div>
            `
          ).join("")}
        </div>
      </div>
    </div>
  `;

  const plane = stage.querySelector("[data-swipe-plane]");
  const canvas = stage.querySelector(".swipe-trail-canvas");
  const outEl = stage.querySelector("[data-swipe-out]");
  const ttsBtn = stage.querySelector("[data-swipe-tts]");
  const keyEls = [...stage.querySelectorAll(".glass-key")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let decodedWord = "karya";
  let dragging = false;
  let userPoints = [];
  let userLetters = "";
  let userActiveUntil = 0;
  let visible = true;
  let rafId = 0;
  let t = 0.6;

  function keyCenter(letter) {
    const el = keyEls.find((k) => k.dataset.key === letter);
    if (!el) return null;
    const pr = plane.getBoundingClientRect();
    const kr = el.getBoundingClientRect();
    return {
      x: kr.left - pr.left + kr.width * 0.5,
      y: kr.top - pr.top + kr.height * 0.5
    };
  }

  function highlightKeys(lettersSet) {
    keyEls.forEach((k) => {
      k.classList.toggle("is-lit", lettersSet.has(k.dataset.key));
    });
  }

  function drawRibbon(ctx, pts) {
    if (pts.length < 2) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    };

    // Volumetric molten glow aura
    trace();
    ctx.strokeStyle = "rgba(255, 112, 34, 0.28)";
    ctx.lineWidth = 14;
    ctx.stroke();

    trace();
    ctx.strokeStyle = "rgba(255, 170, 59, 0.62)";
    ctx.lineWidth = 5;
    ctx.stroke();

    trace();
    ctx.strokeStyle = "rgba(255, 244, 214, 0.96)";
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // Fingertip optical tracking ring at tip
    const tip = pts[pts.length - 1];
    ctx.strokeStyle = "rgba(255, 224, 178, 0.9)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 11, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#fff4d6";
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function render(advance) {
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    if (advance) t += 0.018;

    if (dragging || Date.now() < userActiveUntil) {
      drawRibbon(ctx, userPoints);
      return;
    }

    // Idle demo swiping Indonesian words smoothly
    const demoWords = ["KARYA", "HALO", "ILHAM"];
    const word = demoWords[Math.floor(t / 3.2) % demoWords.length];
    const prog = Math.min(1, (t % 3.2) / 2.2);
    const coords = [...word].map(keyCenter).filter(Boolean);
    if (coords.length < 2) return;

    const segs = coords.length - 1;
    const pos = prog * segs;
    const pts = [coords[0]];
    const lit = new Set([word[0]]);
    for (let i = 0; i < segs; i++) {
      const local = Math.max(0, Math.min(1, pos - i));
      if (local <= 0) break;
      pts.push({
        x: coords[i].x + (coords[i + 1].x - coords[i].x) * local,
        y: coords[i].y + (coords[i + 1].y - coords[i].y) * local
      });
      if (local > 0.65) lit.add(word[i + 1]);
    }
    highlightKeys(lit);
    decodedWord = word.toLowerCase();
    outEl.textContent = `DECODED: "${decodedWord}"`;
    drawRibbon(ctx, pts);
  }

  function detectKeyAt(clientX, clientY) {
    const hit = document.elementFromPoint(clientX, clientY)?.closest?.(".glass-key");
    return hit ? hit.dataset.key : null;
  }

  plane.addEventListener("pointerdown", (e) => {
    dragging = true;
    userPoints = [];
    userLetters = "";
    plane.setPointerCapture(e.pointerId);
    const pr = plane.getBoundingClientRect();
    userPoints.push({ x: e.clientX - pr.left, y: e.clientY - pr.top });
    const k = detectKeyAt(e.clientX, e.clientY);
    if (k) {
      userLetters += k;
      highlightKeys(new Set([...userLetters]));
      if (onSound) onSound(660);
    }
    render(false);
  });

  plane.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const pr = plane.getBoundingClientRect();
    userPoints.push({ x: e.clientX - pr.left, y: e.clientY - pr.top });
    if (userPoints.length > 90) userPoints.shift();
    const k = detectKeyAt(e.clientX, e.clientY);
    if (k && userLetters[userLetters.length - 1] !== k) {
      userLetters += k;
      highlightKeys(new Set([...userLetters]));
      decodedWord = matchIndonesianWord(userLetters);
      outEl.textContent = `DECODED: "${decodedWord}"`;
      if (onSound) onSound(740 + userLetters.length * 25);
    }
    render(false);
  });

  const endSwipe = () => {
    if (!dragging) return;
    dragging = false;
    userActiveUntil = Date.now() + 3400;
    if (userLetters) {
      decodedWord = matchIndonesianWord(userLetters);
      outEl.textContent = `DECODED: "${decodedWord}"`;
    }
  };
  plane.addEventListener("pointerup", endSwipe);
  plane.addEventListener("pointercancel", endSwipe);

  ttsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (onSound) onSound(780);
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(decodedWord);
        utter.lang = "id-ID";
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Speech synthesis unavailable
    }
  });

  const obs = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !reduced && !rafId) {
      const tick = () => {
        if (!reduced && visible && !document.hidden) {
          render(true);
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(tick);
    }
  }, { threshold: 0.05 });
  obs.observe(stage);

  requestAnimationFrame(() => render(false));
}

// 3. SSE-LENS: Fireable Luminous Token Stream Synthesizer
function mountSseStage(stage, onSound) {
  stage.innerHTML = `
    <canvas class="stage-canvas" aria-label="Interactive LLM token stream visualizer"></canvas>
    <div class="stage-hud-top mono tabular">
      <span data-sse-metrics>TTFT 114 ms &middot; 58.4 tok/s</span>
      <button type="button" class="stage-mini-btn mono" data-sse-fire>Fire Stream</button>
    </div>
    <div class="sse-stream-bar mono" data-sse-text>data: "Zero-dependency SSE profiler measuring live token cadence..."</div>
  `;
  const canvas = stage.querySelector("canvas");
  const metricsEl = stage.querySelector("[data-sse-metrics]");
  const textEl = stage.querySelector("[data-sse-text]");
  const fireBtn = stage.querySelector("[data-sse-fire]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sampleTokens = [
    "Zero-dependency ", "SSE ", "profiler ", "measuring ", "TTFT, ", "cadence, ",
    "jitter ", "spikes, ", "and ", "real-time ", "stream ", "stability ", "in ", "plain ", "Node.js."
  ];
  let visible = true;
  let rafId = 0;
  let t = 1.5;
  let burst = 0.25;
  let tokenCursor = sampleTokens.length;
  let streamTimer = 0;

  function fireLiveStream() {
    burst = 1.0;
    tokenCursor = 0;
    clearInterval(streamTimer);
    textEl.textContent = "data: [connecting...]";
    const ttft = Math.round(92 + Math.random() * 44);
    const rate = (52 + Math.random() * 24).toFixed(1);
    metricsEl.textContent = `TTFT ${ttft} ms · ${rate} tok/s`;
    if (onSound) onSound(700);
    streamTimer = setInterval(() => {
      tokenCursor++;
      burst = Math.min(1, burst + 0.16);
      textEl.textContent = `data: "${sampleTokens.slice(0, tokenCursor).join("")}"`;
      if (tokenCursor >= sampleTokens.length) clearInterval(streamTimer);
    }, 85);
  }

  fireBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    fireLiveStream();
  });

  function render(advance) {
    const { ctx, w, h } = fitCanvas(canvas);
    if (advance) {
      t += 0.025;
      burst *= 0.96;
    }
    drawStudioBackdrop(ctx, w, h, 0.35, 0.3);

    const padX = 24;
    const baseY = h * 0.64;
    const chartW = w - padX * 2;

    // Luminous TTFT laser beam
    const ttftX = padX + chartW * 0.22;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const beamGrad = ctx.createLinearGradient(ttftX, 34, ttftX, h - 46);
    beamGrad.addColorStop(0, "rgba(255, 82, 27, 0)");
    beamGrad.addColorStop(0.5, "rgba(255, 82, 27, 0.85)");
    beamGrad.addColorStop(1, "rgba(255, 82, 27, 0)");
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ttftX, 34);
    ctx.lineTo(ttftX, h - 46);
    ctx.stroke();

    // Glowing vertical cadence pulses
    const bars = 32;
    const bw = chartW / bars;
    for (let i = 0; i < bars; i++) {
      const u = i / bars;
      const amp =
        0.24 +
        0.22 * Math.sin(i * 0.48 - t * 3.8) +
        0.14 * Math.cos(i * 0.9 + t * 2.1) +
        Math.exp(-Math.pow((u - 0.62) * 5, 2)) * burst * 0.52;
      const bh = Math.max(8, Math.min(h * 0.38, amp * h * 0.42));
      const x = padX + i * bw + 2;
      const isHot = amp > 0.62;
      ctx.fillStyle = isHot ? "rgba(255, 82, 27, 0.38)" : "rgba(45, 212, 168, 0.26)";
      ctx.fillRect(x, baseY - bh, Math.max(3, bw - 5), bh);
      ctx.fillStyle = isHot ? "#ff8b54" : "#6ee7c8";
      ctx.fillRect(x, baseY - bh, Math.max(3, bw - 5), 2);
    }

    // Multi-pass volumetric emerald ribbon wave
    const pts = [];
    for (let s = 0; s <= 72; s++) {
      const u = s / 72;
      const x = padX + u * chartW;
      const wave =
        Math.sin(u * 13 - t * 3.8) * 20 +
        Math.cos(u * 25 + t * 1.9) * 8 -
        Math.exp(-Math.pow((u - 0.62) * 6, 2)) * burst * 38;
      pts.push([x, h * 0.42 + wave]);
    }
    const drawWave = () => {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    };
    drawWave();
    ctx.strokeStyle = "rgba(45, 212, 168, 0.18)";
    ctx.lineWidth = 12;
    ctx.stroke();
    drawWave();
    ctx.strokeStyle = "rgba(45, 212, 168, 0.92)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  const obs = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !reduced && !rafId) {
      const tick = () => {
        if (!reduced && visible && !document.hidden) {
          render(true);
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(tick);
    }
  }, { threshold: 0.05 });
  obs.observe(stage);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible && !reduced && !rafId) {
      const resumeTick = () => {
        if (!reduced && visible && !document.hidden) {
          render(true);
          rafId = requestAnimationFrame(resumeTick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(resumeTick);
    }
  });
  render(false);
}

// 4. SLOP-LENS: Genuinely Live Editable Stylometrics Detector right on the showcase plate
function mountSlopStage(stage, onSound) {
  const AI_SAMPLE =
    "In today's fast-paced digital landscape, seamless synergy unlocks transformative innovation. This cutting-edge approach elevates holistic outcomes across every realm.";
  const HUMAN_SAMPLE =
    "Zero dependencies. Measure every token as it lands, find the stall, and cut the bloat. Small tools win because you can read the whole file in five minutes.";

  stage.innerHTML = `
    <div class="slop-stage">
      <div class="stage-hud-top mono tabular">
        <span data-slop-verdict class="slop-verdict">SLOP 86/100 &middot; HIGH AI SLOP</span>
        <div class="slop-presets">
          <button type="button" class="stage-mini-btn mono" data-slop-preset="ai">AI Sample</button>
          <button type="button" class="stage-mini-btn mono" data-slop-preset="human">Human</button>
        </div>
      </div>
      <div class="slop-meter-track" aria-hidden="true">
        <div class="slop-meter-fill" data-slop-bar></div>
      </div>
      <label class="sr-only" for="slop-live-input">Test live stylometrics text</label>
      <textarea id="slop-live-input" class="slop-textarea" rows="4" spellcheck="false">${AI_SAMPLE}</textarea>
      <div class="slop-hits mono" data-slop-hits></div>
    </div>
  `;

  const input = stage.querySelector("#slop-live-input");
  const verdictEl = stage.querySelector("[data-slop-verdict]");
  const barEl = stage.querySelector("[data-slop-bar]");
  const hitsEl = stage.querySelector("[data-slop-hits]");

  function evaluate() {
    const res = analyzeSlopText(input.value);
    verdictEl.textContent = `SLOP ${String(res.score).padStart(2, "0")}/100 · ${res.verdict}`;
    barEl.style.transform = `scaleX(${Math.max(0.05, res.score / 100)})`;
    barEl.dataset.level = res.score >= 60 ? "high" : res.score >= 34 ? "mid" : "low";
    hitsEl.innerHTML = res.hits.length
      ? `FLAGGED: ${res.hits.slice(0, 5).map((h) => `<span class="slop-hit-token">${h}</span>`).join(" ")}`
      : `<span class="slop-clean">BURSTINESS ${res.burstiness}% &middot; ZERO CLICHES DETECTED</span>`;
  }

  input.addEventListener("input", evaluate);
  input.addEventListener("pointerdown", (e) => e.stopPropagation());
  stage.querySelectorAll("[data-slop-preset]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      input.value = btn.dataset.slopPreset === "ai" ? AI_SAMPLE : HUMAN_SAMPLE;
      if (onSound) onSound(680);
      evaluate();
    });
  });

  evaluate();
}

// 5. MCP-LENS: Interactive Sculpted Smoked-Glass Token Treemap with Live "Trim Bloat" toggle
function mountMcpStage(stage, onSound) {
  const blocks = [
    { name: "browser.snapshot", full: 1180, trimmed: 240, bloat: true },
    { name: "github.search_code", full: 640, trimmed: 340, bloat: false },
    { name: "fs.read_file", full: 410, trimmed: 220, bloat: false },
    { name: "db.query_sql", full: 295, trimmed: 190, bloat: false },
    { name: "git.diff", full: 190, trimmed: 150, bloat: false }
  ];
  let trimmed = false;

  stage.innerHTML = `
    <div class="mcp-stage">
      <div class="stage-hud-top mono tabular">
        <span data-mcp-total>2,715 TOKENS &middot; 1 BLOAT ALERT</span>
        <button type="button" class="stage-mini-btn mono" data-mcp-trim>Trim Bloat</button>
      </div>
      <div class="mcp-treemap" data-mcp-map></div>
    </div>
  `;

  const totalEl = stage.querySelector("[data-mcp-total]");
  const trimBtn = stage.querySelector("[data-mcp-trim]");
  const mapEl = stage.querySelector("[data-mcp-map]");

  function renderBlocks() {
    const sum = blocks.reduce((acc, b) => acc + (trimmed ? b.trimmed : b.full), 0);
    totalEl.textContent = trimmed
      ? `${sum.toLocaleString()} TOKENS · -58% SAVED`
      : `${sum.toLocaleString()} TOKENS · 1 BLOAT ALERT`;
    trimBtn.textContent = trimmed ? "Restore Raw" : "Trim Bloat";

    mapEl.innerHTML = blocks
      .map((b) => {
        const val = trimmed ? b.trimmed : b.full;
        const pct = Math.round((val / sum) * 100);
        const cls = b.bloat && !trimmed ? "mcp-tile is-bloat" : "mcp-tile";
        return `
          <div class="${cls}" style="flex:${val} 1 90px">
            <span class="mcp-tile-name mono">${b.name}</span>
            <span class="mcp-tile-val mono tabular">${val}t (${pct}%)</span>
          </div>
        `;
      })
      .join("");
  }

  trimBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    trimmed = !trimmed;
    if (onSound) onSound(trimmed ? 820 : 560);
    renderBlocks();
  });
  renderBlocks();
}

// 6. TORSION-LAB: Interactive Glowing RK4 Chaotic Double-Pendulum Attractor
function mountTorsionStage(stage, onSound) {
  stage.innerHTML = `
    <canvas class="stage-canvas" aria-label="Interactive RK4 chaos double pendulum"></canvas>
    <div class="stage-hud-top mono tabular">
      <span>TORSION-LAB &middot; RK4 CHAOS</span>
      <button type="button" class="stage-mini-btn mono" data-torsion-kick>Fling</button>
    </div>
  `;
  const canvas = stage.querySelector("canvas");
  const kickBtn = stage.querySelector("[data-torsion-kick]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const p = { a1: 2.35, a2: 1.12, v1: 1.9, v2: -2.6, trail: [] };
  let visible = true;
  let rafId = 0;

  function step(dt) {
    const g = 9.81;
    const deriv = (a1, a2, v1, v2) => {
      const d = a1 - a2;
      const den = 3 - Math.cos(2 * d);
      const n1 = -g * 3 * Math.sin(a1) - g * Math.sin(a1 - 2 * a2) - 2 * Math.sin(d) * (v2 * v2 + v1 * v1 * Math.cos(d));
      const n2 = 2 * Math.sin(d) * (v1 * v1 * 2 + g * 2 * Math.cos(a1) + v2 * v2 * Math.cos(d));
      return [v1, v2, n1 / den, n2 / den];
    };
    const k1 = deriv(p.a1, p.a2, p.v1, p.v2);
    const k2 = deriv(p.a1 + 0.5 * dt * k1[0], p.a2 + 0.5 * dt * k1[1], p.v1 + 0.5 * dt * k1[2], p.v2 + 0.5 * dt * k1[3]);
    const k3 = deriv(p.a1 + 0.5 * dt * k2[0], p.a2 + 0.5 * dt * k2[1], p.v1 + 0.5 * dt * k2[2], p.v2 + 0.5 * dt * k2[3]);
    const k4 = deriv(p.a1 + dt * k3[0], p.a2 + dt * k3[1], p.v1 + dt * k3[2], p.v2 + dt * k3[3]);
    p.a1 += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    p.a2 += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    p.v1 = (p.v1 + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])) * 0.9997;
    p.v2 = (p.v2 + (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3])) * 0.9997;
  }

  // Warm up rich chaotic orbit knot for immediate beauty
  for (let i = 0; i < 190; i++) {
    step(0.014);
    p.trail.push([Math.sin(p.a1) + Math.sin(p.a2), Math.cos(p.a1) + Math.cos(p.a2)]);
  }

  function render(advance) {
    const { ctx, w, h } = fitCanvas(canvas);
    drawStudioBackdrop(ctx, w, h, 0.5, 0.4);
    if (advance) {
      for (let s = 0; s < 3; s++) step(0.012);
      p.trail.push([Math.sin(p.a1) + Math.sin(p.a2), Math.cos(p.a1) + Math.cos(p.a2)]);
      if (p.trail.length > 200) p.trail.shift();
    }

    const ox = w * 0.5;
    const oy = h * 0.44;
    const arm = Math.min(w, h) * 0.22;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 1; i < p.trail.length; i++) {
      const r = i / p.trail.length;
      ctx.beginPath();
      ctx.moveTo(ox + p.trail[i - 1][0] * arm, oy + p.trail[i - 1][1] * arm);
      ctx.lineTo(ox + p.trail[i][0] * arm, oy + p.trail[i][1] * arm);
      ctx.strokeStyle =
        r > 0.65
          ? `rgba(255, 130, 44, ${(r * 0.92).toFixed(2)})`
          : `rgba(45, 212, 168, ${(r * 0.52).toFixed(2)})`;
      ctx.lineWidth = r > 0.78 ? 2.6 : 1.4;
      ctx.stroke();
    }
    ctx.restore();

    const x1 = ox + Math.sin(p.a1) * arm;
    const y1 = oy + Math.cos(p.a1) * arm;
    const x2 = x1 + Math.sin(p.a2) * arm;
    const y2 = y1 + Math.cos(p.a2) * arm;

    ctx.strokeStyle = "rgba(243, 240, 232, 0.72)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = "#f3f0e8";
    ctx.beginPath();
    ctx.arc(x1, y1, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff521b";
    ctx.beginPath();
    ctx.arc(x2, y2, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function kick() {
    p.v1 += (Math.random() - 0.5) * 5.2;
    p.v2 += (Math.random() - 0.5) * 6.4;
    if (onSound) onSound(600);
    if (reduced) render(true);
  }
  canvas.addEventListener("pointerdown", kick);
  kickBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    kick();
  });

  const obs = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !reduced && !rafId) {
      const tick = () => {
        if (!reduced && visible && !document.hidden) {
          render(true);
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(tick);
    }
  }, { threshold: 0.05 });
  obs.observe(stage);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible && !reduced && !rafId) {
      const resumeTick = () => {
        if (!reduced && visible && !document.hidden) {
          render(true);
          rafId = requestAnimationFrame(resumeTick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(resumeTick);
    }
  });
  render(false);
}

// 7. ROBLOX-STORE-TASK: Interactive Storefront & Security Checkout Stage
function mountStoreStage(stage, onSound) {
  const steps = [
    { label: "CATALOG", status: "Valkyrie Limited · 1,250 R$", action: "Add to Cart" },
    { label: "CART", status: "1 item queued · Session locked", action: "Verify CSRF" },
    { label: "PDO SQL", status: "Prepared INSERT committed · XSS escaped", action: "Track Order" },
    { label: "SHIPPED", status: "Order #RX-409 delivered · Admin CRUD synced", action: "Reset Flow" }
  ];
  let idx = 0;

  stage.innerHTML = `
    <div class="store-stage">
      <div class="stage-hud-top mono">
        <span>NATIVE PHP + MYSQL STOREFRONT</span>
        <span class="store-shield">CSRF &middot; PDO OK</span>
      </div>
      <div class="store-item-card">
        <div>
          <p class="store-item-title">Valkyrie Helm Limited</p>
          <p class="store-item-sub mono" data-store-status></p>
        </div>
        <button type="button" class="stage-mini-btn mono" data-store-step></button>
      </div>
      <div class="store-steps mono" data-store-nodes></div>
    </div>
  `;

  const statusEl = stage.querySelector("[data-store-status]");
  const stepBtn = stage.querySelector("[data-store-step]");
  const nodesEl = stage.querySelector("[data-store-nodes]");

  function render() {
    const cur = steps[idx];
    statusEl.textContent = cur.status;
    stepBtn.textContent = cur.action;
    nodesEl.innerHTML = steps
      .map(
        (s, i) => `
          <div class="store-node ${i <= idx ? "is-done" : ""} ${i === idx ? "is-now" : ""}">
            <span class="store-node-idx tabular">0${i + 1}</span>
            <span>${s.label}</span>
          </div>
        `
      )
      .join("");
  }

  stepBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    idx = (idx + 1) % steps.length;
    if (onSound) onSound(580 + idx * 75);
    render();
  });
  render();
}

export function mountProjectPlayground(stage, projectId, onSound) {
  switch (projectId) {
    case "aeroflow-lab":
      mountAeroflowStage(stage, onSound);
      break;
    case "air-swipe-keyboard":
      mountAirSwipeStage(stage, onSound);
      break;
    case "sse-lens":
      mountSseStage(stage, onSound);
      break;
    case "slop-lens":
      mountSlopStage(stage, onSound);
      break;
    case "mcp-lens":
      mountMcpStage(stage, onSound);
      break;
    case "torsion-lab":
      mountTorsionStage(stage, onSound);
      break;
    default:
      mountStoreStage(stage, onSound);
      break;
  }
}
