// Real-time GPU Navier-Stokes Eulerian fluid simulation (WebGL2/WebGL1 ping-pong FBOs)
// with automatic WebGL volumetric curl-shader & Canvas 2D fallbacks.

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  const uniforms = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(prog, info.name);
  }
  return { prog, uniforms };
}

const BASE_VS = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;
  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const SPLAT_FS = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  void main () {
    vec2 p = vUv - point.xy;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const ADVECTION_FS = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;
  void main () {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = texture2D(uSource, coord);
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }
`;

const DIVERGENCE_FS = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) { L = -C.x; }
    if (vR.x > 1.0) { R = -C.x; }
    if (vT.y > 1.0) { T = -C.y; }
    if (vB.y < 0.0) { B = -C.y; }
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CURL_FS = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_FS = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main () {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity += force * dt;
    velocity = clamp(velocity, -1000.0, 1000.0);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const PRESSURE_FS = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_FS = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const CLEAR_FS = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;
  void main () {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const DISPLAY_FS = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uLightMode;
  uniform float uScrollDim;
  void main () {
    vec3 c = max(vec3(0.0), texture2D(uTexture, vUv).rgb);
    // Crisp high-contrast wispy filament curve so fluid stays silky, never milky fog
    vec3 sculpted = pow(c, vec3(1.28)) * 1.18;
    float lum = max(sculpted.r, max(sculpted.g, sculpted.b));
    vec3 glow = sculpted + vec3(0.42, 0.22, 0.08) * pow(clamp(lum, 0.0, 1.4), 2.8) * 0.42;
    glow = glow / (vec3(1.0) + glow * 0.78);
    glow *= (1.0 - uScrollDim * 0.46);
    if (uLightMode > 0.5) {
      vec3 paper = vec3(0.957, 0.941, 0.910);
      vec3 inkTint = mix(paper, paper - glow * vec3(0.55, 0.72, 0.78), clamp(lum * 0.65, 0.0, 0.72));
      gl_FragColor = vec4(inkTint, 1.0);
    } else {
      vec3 voidCol = vec3(0.024, 0.024, 0.031);
      gl_FragColor = vec4(voidCol + glow, 1.0);
    }
  }
`;

// Fallback volumetric curl-FBM shader if float/half-float FBOs are unavailable
const FALLBACK_FBM_FS = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  uniform float uLightMode;
  uniform float uScrollDim;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }
  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 p = (uv - vec2(0.68, 0.48)) * aspect * 2.1;
    vec2 ptr = (uPointer - vec2(0.68, 0.48)) * aspect * 2.1;
    float dPtr = length(p - ptr);
    p += normalize(p - ptr + 0.001) * exp(-dPtr * 2.2) * 0.35;

    float t = uTime * 0.18;
    vec2 q = vec2(fbm(p + vec2(t, -t * 0.6)), fbm(p + vec2(5.2, 1.3) - t * 0.5));
    vec2 r = vec2(fbm(p + 3.4 * q + vec2(1.7, 9.2) + t * 0.4), fbm(p + 3.2 * q + vec2(8.3, 2.8) - t * 0.3));
    float f = fbm(p + 2.6 * r);

    float mask = smoothstep(0.08, 0.72, uv.x) * (1.0 - smoothstep(0.65, 1.35, length((uv - vec2(0.72, 0.50)) * vec2(1.1, 1.3))));
    float filament = pow(clamp(abs(r.x - r.y) * 2.1, 0.0, 1.0), 2.2);
    float core = pow(clamp(f * 1.15, 0.0, 1.0), 3.0);

    vec3 vermilion = vec3(1.0, 0.30, 0.09);
    vec3 gold = vec3(1.0, 0.69, 0.25);
    vec3 emerald = vec3(0.16, 0.84, 0.65);

    vec3 col = vermilion * core * 1.5 + gold * pow(core, 2.2) * 1.1 + emerald * filament * 0.75;
    col *= mask * (1.0 - uScrollDim * 0.42);
    if (uLightMode > 0.5) {
      vec3 paper = vec3(0.957, 0.941, 0.910);
      gl_FragColor = vec4(paper - col * 0.35, 1.0);
    } else {
      gl_FragColor = vec4(vec3(0.024, 0.024, 0.031) + col, 1.0);
    }
  }
`;

const FLUID_COLORS = [
  [0.95, 0.26, 0.06], // Molten vermilion
  [1.0, 0.58, 0.14],  // Incandescent gold
  [0.10, 0.72, 0.54], // Optical emerald
  [0.88, 0.22, 0.05]  // Deep ember
];

export function initFluidBackground(canvas) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = reducedMotion;
  let lightMode = false;
  let scrollDim = 0;
  let colorIdx = 0;
  let rafId = 0;

  const gl =
    canvas.getContext("webgl2", { alpha: false, depth: false, stencil: false, antialias: false }) ||
    canvas.getContext("webgl", { alpha: false, depth: false, stencil: false, antialias: false });

  if (!gl) {
    return initCanvas2DFallback(canvas, reducedMotion);
  }

  const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
  let halfFloatTexType;
  let supportLinear = false;
  let formatRGBA;
  let formatRG;
  let formatR;

  if (isWebGL2) {
    const extColor = gl.getExtension("EXT_color_buffer_float");
    supportLinear = Boolean(gl.getExtension("OES_texture_float_linear"));
    halfFloatTexType = gl.HALF_FLOAT;
    if (extColor) {
      formatRGBA = { internalFormat: gl.RGBA16F, format: gl.RGBA };
      formatRG = { internalFormat: gl.RG16F, format: gl.RG };
      formatR = { internalFormat: gl.R16F, format: gl.RED };
    }
  } else {
    const extHalf = gl.getExtension("OES_texture_half_float");
    supportLinear = Boolean(gl.getExtension("OES_texture_half_float_linear"));
    if (extHalf) {
      halfFloatTexType = extHalf.HALF_FLOAT_OES;
      formatRGBA = { internalFormat: gl.RGBA, format: gl.RGBA };
      formatRG = formatRGBA;
      formatR = formatRGBA;
    }
  }

  // Fullscreen triangle quad
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);

  function bindQuad(prog) {
    gl.useProgram(prog);
    const loc = gl.getAttribLocation(prog, "aPosition");
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(loc);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  }

  function createFBO(w, h, fmt, filter) {
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internalFormat, w, h, 0, fmt.format, halfFloatTexType, null);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      ok,
      texture: tex,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        return id;
      }
    };
  }

  function createDoubleFBO(w, h, fmt, filter) {
    const a = createFBO(w, h, fmt, filter);
    const b = createFBO(w, h, fmt, filter);
    return {
      ok: a.ok && b.ok,
      width: w,
      height: h,
      texelSizeX: a.texelSizeX,
      texelSizeY: a.texelSizeY,
      read: a,
      write: b,
      swap() {
        const tmp = this.read;
        this.read = this.write;
        this.write = tmp;
      }
    };
  }

  const filter = supportLinear ? gl.LINEAR : gl.NEAREST;
  const simW = 128;
  const simH = 128;
  const dyeW = 512;
  const dyeH = 512;

  let canRunEulerian = Boolean(formatRGBA);
  let velocity;
  let dye;
  let divergence;
  let curl;
  let pressure;

  if (canRunEulerian) {
    velocity = createDoubleFBO(simW, simH, formatRG, filter);
    dye = createDoubleFBO(dyeW, dyeH, formatRGBA, filter);
    divergence = createFBO(simW, simH, formatR, gl.NEAREST);
    curl = createFBO(simW, simH, formatR, gl.NEAREST);
    pressure = createDoubleFBO(simW, simH, formatR, gl.NEAREST);
    canRunEulerian = velocity.ok && dye.ok && divergence.ok && curl.ok && pressure.ok;
  }

  if (!canRunEulerian) {
    return initWebGLFallbackShader(gl, canvas, bindQuad, reducedMotion);
  }

  const splatP = createProgram(gl, BASE_VS, SPLAT_FS);
  const advectP = createProgram(gl, BASE_VS, ADVECTION_FS);
  const divP = createProgram(gl, BASE_VS, DIVERGENCE_FS);
  const curlP = createProgram(gl, BASE_VS, CURL_FS);
  const vortP = createProgram(gl, BASE_VS, VORTICITY_FS);
  const pressP = createProgram(gl, BASE_VS, PRESSURE_FS);
  const gradP = createProgram(gl, BASE_VS, GRADIENT_FS);
  const clearP = createProgram(gl, BASE_VS, CLEAR_FS);
  const displayP = createProgram(gl, BASE_VS, DISPLAY_FS);

  if (!splatP || !advectP || !divP || !curlP || !vortP || !pressP || !gradP || !clearP || !displayP) {
    return initWebGLFallbackShader(gl, canvas, bindQuad, reducedMotion);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(320, Math.round(window.innerWidth * dpr));
    const h = Math.max(240, Math.round(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  resize();

  function blit(target) {
    if (target == null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  function splat(x, y, dx, dy, rgb, radius = 0.0042) {
    const aspect = canvas.width / Math.max(1, canvas.height);
    bindQuad(splatP.prog);
    gl.uniform1i(splatP.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(splatP.uniforms.aspectRatio, aspect);
    gl.uniform2f(splatP.uniforms.point, x, y);
    gl.uniform3f(splatP.uniforms.color, dx, dy, 0.0);
    gl.uniform1f(splatP.uniforms.radius, radius);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(splatP.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(splatP.uniforms.color, rgb[0], rgb[1], rgb[2]);
    gl.uniform1f(splatP.uniforms.radius, radius * 1.25);
    blit(dye.write);
    dye.swap();
  }

  function stepSim(dt) {
    gl.disable(gl.BLEND);

    bindQuad(curlP.prog);
    gl.uniform2f(curlP.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(curlP.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    bindQuad(vortP.prog);
    gl.uniform2f(vortP.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(vortP.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(vortP.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(vortP.uniforms.curl, 44.0);
    gl.uniform1f(vortP.uniforms.dt, dt);
    blit(velocity.write);
    velocity.swap();

    bindQuad(divP.prog);
    gl.uniform2f(divP.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(divP.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    bindQuad(clearP.prog);
    gl.uniform1i(clearP.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(clearP.uniforms.value, 0.8);
    blit(pressure.write);
    pressure.swap();

    bindQuad(pressP.prog);
    gl.uniform2f(pressP.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(pressP.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < 16; i++) {
      gl.uniform1i(pressP.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    bindQuad(gradP.prog);
    gl.uniform2f(gradP.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(gradP.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(gradP.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    bindQuad(advectP.prog);
    gl.uniform2f(advectP.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(advectP.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectP.uniforms.uSource, velocity.read.attach(0));
    gl.uniform1f(advectP.uniforms.dt, dt);
    gl.uniform1f(advectP.uniforms.dissipation, 0.35);
    blit(velocity.write);
    velocity.swap();

    gl.uniform2f(advectP.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(advectP.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectP.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(advectP.uniforms.dissipation, 1.08);
    blit(dye.write);
    dye.swap();
  }

  function renderScreen() {
    bindQuad(displayP.prog);
    gl.uniform1i(displayP.uniforms.uTexture, dye.read.attach(0));
    gl.uniform1f(displayP.uniforms.uLightMode, lightMode ? 1.0 : 0.0);
    gl.uniform1f(displayP.uniforms.uScrollDim, scrollDim);
    blit(null);
  }

  // Pre-seed graceful molten vermilion, warm amber, and optical emerald swirls on right-center stage
  let simTime = 0;
  function seedAmbientSwirl(timeVal, strength = 1.0) {
    const a = timeVal * 0.78;
    const x1 = 0.75 + Math.cos(a) * 0.14;
    const y1 = 0.46 + Math.sin(a * 1.35) * 0.24;
    splat(x1, y1, -Math.sin(a) * 280 * strength, Math.cos(a * 1.35) * 300 * strength, [0.58, 0.11, 0.02], 0.0022);

    const b = timeVal * 0.64 + 2.2;
    const x2 = 0.83 + Math.cos(b * 1.15) * 0.12;
    const y2 = 0.55 + Math.sin(b) * 0.25;
    splat(x2, y2, Math.cos(b) * 250 * strength, Math.sin(b * 1.2) * 240 * strength, [0.05, 0.32, 0.24], 0.0020);

    const c = timeVal * 0.92 + 4.1;
    const x3 = 0.69 + Math.sin(c) * 0.14;
    const y3 = 0.36 + Math.cos(c * 0.88) * 0.22;
    splat(x3, y3, Math.cos(c) * 240 * strength, -Math.sin(c) * 260 * strength, [0.52, 0.21, 0.03], 0.0018);
  }

  // Warm up 34 frames synchronously so initial paint shows intricate curled silky filaments
  for (let i = 0; i < 34; i++) {
    simTime += 0.075;
    if (i % 2 === 0) seedAmbientSwirl(simTime, 1.15);
    stepSim(0.016);
  }
  renderScreen();

  let lastX = null;
  let lastY = null;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (paused) return;
      const x = e.clientX / Math.max(1, window.innerWidth);
      const y = 1.0 - e.clientY / Math.max(1, window.innerHeight);
      if (lastX !== null) {
        const dx = (x - lastX) * 2400;
        const dy = (y - lastY) * 2400;
        if (Math.abs(dx) + Math.abs(dy) > 2) {
          const col = FLUID_COLORS[colorIdx % FLUID_COLORS.length];
          splat(x, y, dx, dy, [col[0] * 0.52, col[1] * 0.52, col[2] * 0.52], 0.0034);
        }
      }
      lastX = x;
      lastY = y;
    },
    { passive: true }
  );

  function triggerBurst(cx = 0.7, cy = 0.5, power = 1.0) {
    colorIdx = (colorIdx + 1) % FLUID_COLORS.length;
    const rays = 6;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + simTime;
      const col = FLUID_COLORS[(colorIdx + i) % FLUID_COLORS.length];
      splat(
        cx + Math.cos(ang) * 0.03,
        cy + Math.sin(ang) * 0.03,
        Math.cos(ang) * 480 * power,
        Math.sin(ang) * 480 * power,
        [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72],
        0.0056
      );
    }
    if (paused) {
      for (let k = 0; k < 6; k++) stepSim(0.016);
      renderScreen();
    }
  }

  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, input, textarea, dialog")) return;
    const x = e.clientX / Math.max(1, window.innerWidth);
    const y = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    triggerBurst(x, y, 0.9);
  });

  let frameCount = 0;
  function loop() {
    if (paused || document.hidden) {
      rafId = 0;
      return;
    }
    simTime += 0.016;
    frameCount++;
    if (frameCount % 6 === 0) {
      seedAmbientSwirl(simTime, 0.55);
    }
    stepSim(0.016);
    renderScreen();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (!paused && !document.hidden && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) start();
  });
  window.addEventListener("resize", () => {
    resize();
    renderScreen();
  });

  start();

  return {
    burst: (x, y, power) => triggerBurst(x, y, power),
    setScrollImpulse(vel) {
      if (paused || Math.abs(vel) < 0.8) return;
      const dir = Math.max(-1, Math.min(1, vel * 0.08));
      splat(0.76, 0.5, -dir * 85, dir * 160, [0.22, 0.1, 0.04], 0.006);
    },
    setScrollDim(v) {
      scrollDim = Math.max(0, Math.min(1, v));
      if (paused) renderScreen();
    },
    setLightMode(isLight) {
      lightMode = Boolean(isLight);
      renderScreen();
    },
    togglePause() {
      paused = !paused;
      if (!paused) start();
      return paused;
    },
    isPaused: () => paused
  };
}

function initWebGLFallbackShader(gl, canvas, bindQuad, reducedMotion) {
  const progObj = createProgram(gl, BASE_VS, FALLBACK_FBM_FS);
  if (!progObj) return initCanvas2DFallback(canvas, reducedMotion);

  let paused = reducedMotion;
  let lightMode = false;
  let scrollDim = 0;
  let ptrX = 0.72;
  let ptrY = 0.5;
  let t = 4.2;
  let rafId = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(320, Math.round(window.innerWidth * dpr));
    canvas.height = Math.max(240, Math.round(window.innerHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();

  function draw() {
    bindQuad(progObj.prog);
    gl.uniform1f(progObj.uniforms.uTime, t);
    gl.uniform2f(progObj.uniforms.uPointer, ptrX, ptrY);
    gl.uniform2f(progObj.uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform1f(progObj.uniforms.uLightMode, lightMode ? 1.0 : 0.0);
    gl.uniform1f(progObj.uniforms.uScrollDim, scrollDim);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  window.addEventListener("pointermove", (e) => {
    ptrX = e.clientX / Math.max(1, window.innerWidth);
    ptrY = 1.0 - e.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });
  window.addEventListener("resize", () => { resize(); draw(); });

  function loop() {
    if (paused || document.hidden) { rafId = 0; return; }
    t += 0.016;
    draw();
    rafId = requestAnimationFrame(loop);
  }
  draw();
  if (!paused) rafId = requestAnimationFrame(loop);

  return {
    burst: () => { t += 1.4; draw(); },
    setScrollImpulse: (v) => { t += v * 0.002; },
    setScrollDim: (v) => { scrollDim = v; draw(); },
    setLightMode: (l) => { lightMode = l; draw(); },
    togglePause: () => { paused = !paused; if (!paused && !rafId) rafId = requestAnimationFrame(loop); return paused; },
    isPaused: () => paused
  };
}

function initCanvas2DFallback(canvas, reducedMotion) {
  const ctx = canvas.getContext("2d");
  let paused = reducedMotion;
  let lightMode = false;
  let t = 2.0;
  let rafId = 0;

  function draw() {
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    ctx.fillStyle = lightMode ? "#f4f0e8" : "#060608";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = lightMode ? "multiply" : "lighter";
    const blobs = [
      { x: 0.74 + Math.cos(t * 0.6) * 0.08, y: 0.48 + Math.sin(t * 0.5) * 0.1, r: 0.34, c: "rgba(255, 82, 27, 0.36)" },
      { x: 0.82 + Math.sin(t * 0.4) * 0.07, y: 0.56 + Math.cos(t * 0.7) * 0.09, r: 0.28, c: "rgba(45, 212, 168, 0.22)" },
      { x: 0.66 + Math.cos(t * 0.8) * 0.06, y: 0.42 + Math.sin(t * 0.6) * 0.08, r: 0.22, c: "rgba(255, 170, 59, 0.26)" }
    ];
    blobs.forEach((b) => {
      const grad = ctx.createRadialGradient(b.x * w, b.y * h, 0, b.x * w, b.y * h, b.r * Math.max(w, h));
      grad.addColorStop(0, b.c);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });
    ctx.restore();
  }

  function loop() {
    if (paused || document.hidden) { rafId = 0; return; }
    t += 0.015;
    draw();
    rafId = requestAnimationFrame(loop);
  }
  draw();
  if (!paused) rafId = requestAnimationFrame(loop);

  return {
    burst: () => { t += 1.2; draw(); },
    setScrollImpulse: () => {},
    setScrollDim: () => {},
    setLightMode: (l) => { lightMode = l; draw(); },
    togglePause: () => { paused = !paused; if (!paused && !rafId) rafId = requestAnimationFrame(loop); return paused; },
    isPaused: () => paused
  };
}
