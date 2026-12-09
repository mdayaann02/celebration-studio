/**
 * @file src/studio/auroraLoginPage.js
 * @description Full-screen WebGL Aurora Login page — snowy alpine mountains,
 * lake reflection, interactive aurora borealis curtains reacting to keystrokes,
 * red storm on failed login, and aurora flood on sign-in success.
 */

import * as THREE from 'three';
import gsap from 'gsap';
import './auroraLogin.css';
import {
  getAuthState,
  initAuth,
  loadAuthConfig,
  loginWithEmail,
  loginWithGoogleCredential,
  logoutUser,
  registerWithEmail
} from '../services/authService.js';

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uPulse;
  uniform float uPulseX;
  uniform float uStorm;
  uniform float uFlood;
  uniform float uShootTime;
  uniform vec2 uShootPos;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = rot * p * 2.02 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  float mountainRidge(float x, float seed, float amp, float freq) {
    float n1 = noise2D(vec2(x * freq + seed, seed * 0.37));
    float n2 = noise2D(vec2(x * freq * 2.35 + seed * 1.9, seed * 0.81));
    float n3 = noise2D(vec2(x * freq * 5.2 + seed * 3.1, seed * 1.43));
    float ridge = abs(n1 - 0.5) * 2.0;
    ridge = 1.0 - ridge;
    ridge = pow(clamp(ridge, 0.0, 1.0), 1.45);
    return (ridge * 0.65 + n2 * 0.25 + n3 * 0.1) * amp;
  }

  vec3 sampleSkyAndAurora(vec2 uv, float horizonY, float aspect) {
    float skyH = clamp((uv.y - horizonY) / (1.0 - horizonY), 0.0, 1.0);

    // Base midnight sky gradient
    vec3 zenith = mix(vec3(0.012, 0.024, 0.068), vec3(0.06, 0.015, 0.035), uStorm);
    vec3 horizon = mix(vec3(0.032, 0.088, 0.168), vec3(0.16, 0.035, 0.05), uStorm);
    vec3 col = mix(horizon, zenith, pow(skyH, 0.62));

    // Twinkling starfield
    vec2 starGrid = vec2(uv.x * aspect, uv.y) * 95.0;
    vec2 starId = floor(starGrid);
    vec2 starUv = fract(starGrid) - 0.5;
    float starRnd = hash12(starId);
    if (starRnd > 0.965) {
      float twinkle = 0.55 + 0.45 * sin(uTime * (1.8 + starRnd * 4.5) + starRnd * 42.0);
      float dist = length(starUv);
      float starGlow = smoothstep(0.24, 0.0, dist) * twinkle * smoothstep(0.05, 0.42, skyH);
      col += vec3(0.78, 0.90, 1.0) * starGlow * 0.9;
    }

    // Shooting star on click
    if (uShootTime > 0.0 && uShootTime < 1.35) {
      float t = uShootTime;
      vec2 dir = normalize(vec2(0.75, -0.38));
      vec2 head = uShootPos + dir * (t * 0.52);
      vec2 pa = vec2((uv.x - head.x) * aspect, uv.y - head.y);
      vec2 d = vec2(dir.x * aspect, dir.y);
      float proj = clamp(dot(pa, -d), 0.0, 0.22);
      float perp = length(pa + d * proj);
      float tailFade = (1.0 - proj / 0.22) * (1.0 - smoothstep(0.85, 1.35, t));
      float streak = smoothstep(0.0045, 0.0, perp) * tailFade;
      col += vec3(0.75, 0.96, 1.0) * streak * 1.45;
    }

    // Aurora curtains
    float speed = mix(0.22, 0.68, uStorm);
    float t = uTime * speed;
    float sway = uPointer.x * 0.12;
    float px = uv.x + sway * (0.3 + skyH * 0.7);

    // Curtain wave ribbons
    float wave1 = sin(px * 4.8 + t * 0.9 + fbm(vec2(px * 2.2, t * 0.35)) * 4.2);
    float wave2 = sin(px * 7.6 - t * 0.7 + fbm(vec2(px * 3.1 + 9.4, t * 0.45)) * 3.8);
    float rays = 0.55 + 0.45 * sin(px * 34.0 + fbm(vec2(px * 10.0, t * 0.7)) * 6.5);
    float fineRays = 0.6 + 0.4 * cos(px * 64.0 - t * 1.2 + fbm(vec2(px * 16.0, t * 0.6)) * 5.0);

    float band = smoothstep(-0.35, 0.85, wave1) * 0.68 + smoothstep(-0.2, 0.9, wave2) * 0.52;
    float verticalMask = smoothstep(0.01, 0.22, skyH) * (1.0 - smoothstep(0.32, 0.98, skyH));
    verticalMask = mix(verticalMask, smoothstep(0.0, 0.18, skyH) * (1.0 - smoothstep(0.6, 1.05, skyH)), uFlood);

    // Keystroke upward pulse wave
    float dxPulse = abs(uv.x - uPulseX);
    float pulseBeam = exp(-dxPulse * 5.2) * uPulse * smoothstep(0.0, 0.85, skyH + (1.0 - uPulse) * 0.25);

    float intensity = band * (0.45 + 0.55 * rays * fineRays) * verticalMask;
    intensity *= mix(1.0, 1.95, uFlood);
    intensity += pulseBeam * 0.95;

    // Aurora palette: emerald -> cyan -> violet -> crimson storm
    vec3 emerald = vec3(0.08, 0.95, 0.68);
    vec3 cyanCol = vec3(0.16, 0.80, 0.98);
    vec3 violet = vec3(0.58, 0.30, 0.98);
    vec3 magenta = vec3(0.88, 0.26, 0.72);

    vec3 baseAurora = mix(emerald, cyanCol, smoothstep(0.12, 0.42, skyH));
    baseAurora = mix(baseAurora, violet, smoothstep(0.34, 0.68, skyH));
    baseAurora = mix(baseAurora, magenta, smoothstep(0.62, 0.92, skyH) * (0.5 + 0.5 * wave2));

    vec3 stormCol = mix(vec3(1.0, 0.12, 0.24), vec3(1.0, 0.46, 0.14), smoothstep(0.2, 0.85, skyH));
    vec3 auroraCol = mix(baseAurora, stormCol, clamp(uStorm, 0.0, 1.0));

    // Horizon glow haze
    float horizonHaze = exp(-skyH * 7.5) * (0.28 + 0.42 * uFlood + 0.25 * uStorm);
    col += auroraCol * (intensity * 1.15 + horizonHaze);

    // Subtle bloom wash during Aurora Flood
    col += mix(emerald, violet, uv.x) * uFlood * 0.24 * smoothstep(0.0, 0.75, skyH);

    return col;
  }

  vec3 renderMountainScene(vec2 uv, float horizonY, float aspect) {
    vec3 sky = sampleSkyAndAurora(uv, horizonY, aspect);

    float x = uv.x * aspect + uPointer.x * 0.035;
    float centerDip = 1.0 - 0.38 * exp(-pow((uv.x - 0.5) * 4.2, 2.0));

    // Far peaks
    float farH = mountainRidge(x + 2.4, 3.1, 0.16, 1.65) * (0.65 + 0.35 * centerDip);
    // Mid/front crisp alpine peaks
    float nearH = mountainRidge(x * 1.15 - 0.7, 7.8, 0.135, 2.45) * (0.7 + 0.3 * centerDip);

    float farTop = horizonY + farH;
    float nearTop = horizonY + nearH;

    vec3 auraTint = mix(vec3(0.24, 0.82, 0.88), vec3(0.98, 0.24, 0.28), uStorm);
    auraTint = mix(auraTint, vec3(0.38, 0.98, 0.82), uFlood * 0.65);

    vec3 col = sky;

    // Far mountain silhouette
    if (uv.y < farTop) {
      float depth = clamp((farTop - uv.y) / max(farH, 0.001), 0.0, 1.0);
      float snow = smoothstep(0.32, 0.0, depth) * smoothstep(0.03, 0.11, farH);
      vec3 rock = vec3(0.045, 0.075, 0.125);
      vec3 snowCol = vec3(0.22, 0.30, 0.40) + auraTint * 0.28;
      col = mix(rock, snowCol, snow * 0.75);
    }

    // Near mountain silhouette with snow ridges
    if (uv.y < nearTop) {
      float depth = clamp((nearTop - uv.y) / max(nearH, 0.001), 0.0, 1.0);
      float slope = noise2D(vec2(x * 14.0, uv.y * 28.0));
      float snowLine = smoothstep(0.42, 0.02, depth + (slope - 0.5) * 0.22);
      vec3 darkRock = mix(vec3(0.035, 0.055, 0.095), vec3(0.08, 0.03, 0.05), uStorm * 0.6);
      vec3 snowLit = vec3(0.28, 0.36, 0.46) + auraTint * (0.34 + 0.24 * uFlood);
      col = mix(darkRock, snowLit, snowLine * 0.82);
    }

    return col;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float horizonY = 0.40;

    vec3 finalCol;

    if (uv.y >= horizonY) {
      finalCol = renderMountainScene(uv, horizonY, aspect);
    } else {
      // Lake water reflection below horizon
      float distFromHorizon = horizonY - uv.y;
      float rippleAmp = 0.003 + distFromHorizon * 0.026;
      float waveA = sin(distFromHorizon * 92.0 - uTime * 2.4 + uv.x * 10.0);
      float waveB = cos(distFromHorizon * 145.0 - uTime * 3.1 - uv.x * 16.0);
      vec2 reflUv = vec2(
        uv.x + (waveA * 0.6 + waveB * 0.4) * rippleAmp,
        horizonY + distFromHorizon + waveB * rippleAmp * 0.35
      );
      reflUv.x = clamp(reflUv.x, 0.001, 0.999);
      reflUv.y = clamp(reflUv.y, horizonY, 0.999);

      vec3 reflected = renderMountainScene(reflUv, horizonY, aspect);

      // Water tint & Fresnel depth darkening
      vec3 waterDeep = mix(vec3(0.015, 0.038, 0.078), vec3(0.055, 0.014, 0.024), uStorm);
      float fresnel = mix(0.86, 0.42, smoothstep(0.0, horizonY, distFromHorizon));
      finalCol = mix(waterDeep, reflected * 0.88, fresnel);

      // Subtle water shimmer highlights
      float shimmer = smoothstep(0.82, 1.0, waveA * 0.5 + 0.5) * (1.0 - smoothstep(0.0, horizonY, distFromHorizon));
      finalCol += mix(vec3(0.18, 0.72, 0.78), vec3(0.95, 0.25, 0.30), uStorm) * shimmer * 0.09;
    }

    // Gentle edge vignette
    float vig = 1.0 - dot(uv - 0.5, uv - 0.5) * 0.55;
    finalCol *= clamp(vig, 0.65, 1.0);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

/**
 * Lightweight procedural Web Audio synthesizer for Aurora keystroke chimes,
 * red storm buzz, and success harmonic chord.
 */
function createAuroraSfx() {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  return {
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playKey(pitchIndex = 0) {
      const ac = ensureCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const freq = scale[Math.abs(pitchIndex) % scale.length];
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    },
    playStorm() {
      const ac = ensureCtx();
      if (!ac) return;
      const now = ac.currentTime;
      [130.81, 138.59].forEach((freq) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.78, now + 0.34);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.38);
      });
    },
    playFlood() {
      const ac = ensureCtx();
      if (!ac) return;
      const now = ac.currentTime;
      [261.63, 329.63, 392.0, 493.88, 587.33].forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'triangle';
        const start = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.04, start + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(start);
        osc.stop(start + 1.4);
      });
    },
    dispose() {
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    }
  };
}

let gsiPromise = null;
function loadGoogleGsiScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Browser required'));
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (gsiPromise) return gsiPromise;
  gsiPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.onload = () => {
      if (window.google?.accounts?.id) resolve(window.google.accounts.id);
      else {
        gsiPromise = null;
        reject(new Error('Google Sign-In failed to load'));
      }
    };
    s.onerror = () => {
      gsiPromise = null;
      s.remove();
      reject(new Error('Failed to load Google Sign-In SDK'));
    };
    document.head.appendChild(s);
  });
  return gsiPromise;
}

/**
 * Renders the full-screen Aurora Login page inside `root`.
 * Returns a cleanup callback and wires `root.__csCleanup`.
 */
export function renderAuroraLoginPage(root, options = {}) {
  if (!root) return () => {};

  const {
    reason = '',
    initialMode = 'login',
    onSuccess = null,
    onNavigate = null
  } = options;

  let mode = initialMode === 'register' ? 'register' : 'login';
  let busy = false;
  let disposed = false;
  let keystrokeCounter = 0;
  let showPassword = false;
  let successRedirectTimer = null;

  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  document.title = mode === 'register'
    ? 'Create Account — Celebration Studio'
    : 'Sign In — Celebration Studio';

  root.innerHTML = `
    <div class="aurora-login-shell" id="auroraLoginShell">
      <div class="aurora-fallback-glow" aria-hidden="true"></div>
      <canvas class="aurora-canvas-bg" id="auroraBgCanvas" aria-hidden="true"></canvas>
      <canvas class="aurora-canvas-fx" id="auroraFxCanvas" aria-hidden="true"></canvas>
      <div class="aurora-storm-vignette" id="auroraStormVig" aria-hidden="true"></div>

      <header class="aurora-topbar">
        <a href="/" class="aurora-brand-link" id="auroraHomeLink" aria-label="Celebration Studio Home">
          <img src="/images/brand/logo-square.png" alt="Celebration Studio" width="20" height="20" />
          <span>Celebration Studio</span>
        </a>
        <div class="aurora-topbar-actions">
          <a href="/" class="aurora-pill-link" id="auroraBackBtn">← Back to home</a>
          <button type="button" class="aurora-icon-btn" id="auroraSoundBtn" aria-label="Toggle sound effects" aria-pressed="true" title="Toggle aurora sound">
            <svg id="auroraSoundOnIcon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
            <svg id="auroraSoundOffIcon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none;" aria-hidden="true">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <line x1="23" y1="9" x2="17" y2="15"></line>
              <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
          </button>
        </div>
      </header>

      <main class="aurora-stage" id="auroraStage">
        <section class="aurora-card" id="auroraCard" aria-labelledby="auroraCardTitle"></section>
        <div class="aurora-welcome" id="auroraWelcome" hidden></div>
      </main>

      <p class="aurora-hint">Move the cursor to sway the aurora · Click the sky for a shooting star</p>
    </div>
  `;

  const shell = root.querySelector('#auroraLoginShell');
  const bgCanvas = root.querySelector('#auroraBgCanvas');
  const fxCanvas = root.querySelector('#auroraFxCanvas');
  const stormVig = root.querySelector('#auroraStormVig');
  const cardEl = root.querySelector('#auroraCard');
  const welcomeEl = root.querySelector('#auroraWelcome');
  const soundBtn = root.querySelector('#auroraSoundBtn');
  const soundOnIcon = root.querySelector('#auroraSoundOnIcon');
  const soundOffIcon = root.querySelector('#auroraSoundOffIcon');

  const sfx = createAuroraSfx();

  // Navigate helper supporting SPA routing when provided
  function goHome(path = '/') {
    if (typeof onNavigate === 'function') {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  }

  root.querySelector('#auroraHomeLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    goHome('/');
  });
  root.querySelector('#auroraBackBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    goHome('/');
  });

  soundBtn?.addEventListener('click', () => {
    const muted = sfx.toggleMute();
    soundBtn.setAttribute('aria-pressed', String(!muted));
    if (soundOnIcon) soundOnIcon.style.display = muted ? 'none' : 'block';
    if (soundOffIcon) soundOffIcon.style.display = muted ? 'block' : 'none';
  });

  // --- 1. Three.js WebGL Aurora Background ---
  const fxState = {
    pulse: 0,
    pulseX: 0.5,
    storm: 0,
    flood: 0,
    shootTime: -1,
    shootX: 0.25,
    shootY: 0.8
  };

  let renderer = null;
  let scene = null;
  let camera = null;
  let material = null;
  let geometry = null;
  let webglFailed = false;
  const pointerTarget = { x: 0, y: 0 };
  const pointerCurrent = { x: 0, y: 0 };

  function activateCanvasFallback() {
    if (webglFailed) return;
    webglFailed = true;
    shell?.classList.add('is-no-webgl');
    if (bgCanvas) bgCanvas.style.display = 'none';
    if (fxCanvas) fxCanvas.style.pointerEvents = 'auto';
  }

  const onWebglLost = (e) => {
    e.preventDefault();
    activateCanvasFallback();
  };
  bgCanvas?.addEventListener('webglcontextlost', onWebglLost);

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: bgCanvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    geometry = new THREE.PlaneGeometry(2, 2);
    material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPulse: { value: 0 },
        uPulseX: { value: 0.5 },
        uStorm: { value: 0 },
        uFlood: { value: 0 },
        uShootTime: { value: -1 },
        uShootPos: { value: new THREE.Vector2(0.25, 0.8) }
      },
      depthWrite: false,
      depthTest: false
    });
    scene.add(new THREE.Mesh(geometry, material));
  } catch {
    activateCanvasFallback();
  }

  // --- 2. 2D Particle & Fallback Scene Overlay Canvas ---
  const fxCtx = fxCanvas?.getContext('2d');
  const particles = [];
  const fallbackStars = Array.from({ length: 90 }, (_, idx) => ({
    x: ((idx * 73) % 997) / 997,
    y: ((idx * 137) % 541) / 997,
    r: 0.7 + (idx % 3) * 0.55,
    phase: idx * 0.9
  }));

  function render2DFallbackScene(ctx, w, h, timeSec) {
    const horizonY = h * 0.60;
    const storm = fxState.storm;
    const flood = fxState.flood;
    const pulse = fxState.pulse;

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, storm > 0.25 ? '#16060d' : '#030816');
    skyGrad.addColorStop(1, storm > 0.25 ? '#3b0b18' : '#0a1f36');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 2);

    // Stars
    for (const s of fallbackStars) {
      const tw = 0.45 + 0.55 * Math.sin(timeSec * 2.1 + s.phase);
      ctx.globalAlpha = tw * 0.85;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * horizonY, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Aurora curtains
    const curtainCount = 26;
    const sway = pointerCurrent.x * w * 0.04;
    for (let i = 0; i < curtainCount; i++) {
      const t = i / curtainCount;
      const cx = (t * w) + Math.sin(timeSec * 0.65 + i * 0.6) * 28 + sway;
      const cw = w / curtainCount * (1.5 + 0.5 * Math.sin(i * 1.3 + timeSec));
      const ch = horizonY * (0.58 + 0.24 * Math.sin(timeSec * 0.8 + i * 0.9) + flood * 0.28);
      const grad = ctx.createLinearGradient(cx, horizonY, cx, horizonY - ch);
      if (storm > 0.2) {
        grad.addColorStop(0, `rgba(244, 63, 94, ${0.42 + storm * 0.35})`);
        grad.addColorStop(0.55, `rgba(249, 115, 22, ${0.24 + storm * 0.2})`);
        grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
      } else {
        const hue = i % 3 === 0 ? '45, 212, 191' : (i % 3 === 1 ? '56, 189, 248' : '168, 85, 247');
        const boost = (0.28 + flood * 0.35 + pulse * 0.25).toFixed(2);
        grad.addColorStop(0, `rgba(34, 243, 181, ${boost})`);
        grad.addColorStop(0.45, `rgba(${hue}, ${boost})`);
        grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(cx - cw * 0.5, horizonY - ch, cw, ch);
    }

    // Snowy alpine mountains
    const drawMountains = (invert) => {
      ctx.save();
      if (invert) {
        ctx.translate(0, horizonY * 2);
        ctx.scale(1, -1);
      }
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const peaks = 16;
      for (let i = 0; i <= peaks; i++) {
        const px = (i / peaks) * w;
        const centerFactor = 1 - 0.32 * Math.exp(-Math.pow((i / peaks - 0.5) * 4, 2));
        const ph = (0.04 + 0.14 * Math.abs(Math.sin(i * 1.9 + 0.7) * Math.cos(i * 0.8))) * h * centerFactor;
        ctx.lineTo(px, horizonY - ph);
      }
      ctx.lineTo(w, horizonY);
      ctx.closePath();
      const mGrad = ctx.createLinearGradient(0, horizonY - h * 0.18, 0, horizonY);
      mGrad.addColorStop(0, storm > 0.2 ? '#fda4af' : '#94a3b8');
      mGrad.addColorStop(0.32, '#1e293b');
      mGrad.addColorStop(1, '#09111f');
      ctx.fillStyle = mGrad;
      ctx.fill();
      ctx.restore();
    };

    drawMountains(false);

    // Water lake below horizon
    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    waterGrad.addColorStop(0, storm > 0.2 ? '#230a14' : '#0a1c30');
    waterGrad.addColorStop(1, '#030712');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, w, h - horizonY);
    ctx.clip();
    ctx.globalAlpha = 0.42;
    drawMountains(true);
    ctx.globalAlpha = 0.22;
    for (let y = horizonY + 8; y < h; y += 12) {
      const waveOffset = Math.sin(y * 0.12 - timeSec * 2.5) * 18;
      ctx.fillStyle = storm > 0.2 ? 'rgba(248, 113, 113, 0.28)' : 'rgba(94, 234, 212, 0.26)';
      ctx.fillRect(w * 0.12 + waveOffset, y, w * 0.76, 2);
    }
    ctx.restore();
  }

  function syncCanvasSizes() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (renderer && material) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      material.uniforms.uResolution.value.set(w, h);
    }
    if (fxCanvas && fxCtx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fxCanvas.width = Math.floor(w * dpr);
      fxCanvas.height = Math.floor(h * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  syncCanvasSizes();

  function spawnParticle({ x, y, vx, vy, size, life, color, targetX = null, targetY = null }) {
    if (reduceMotion) return;
    particles.push({
      x,
      y,
      vx,
      vy,
      size,
      life,
      maxLife: life,
      color,
      targetX,
      targetY
    });
  }

  function materializeCardParticles() {
    if (reduceMotion || !cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    const palette = ['#5eead4', '#38bdf8', '#a78bfa', '#e879f9'];
    const count = 88;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 160 + Math.random() * 220;
      const tx = rect.left + Math.random() * rect.width;
      const ty = rect.top + Math.random() * rect.height;
      spawnParticle({
        x: tx + Math.cos(angle) * dist,
        y: ty + Math.sin(angle) * dist - 40,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        size: 1.4 + Math.random() * 2.4,
        life: 0.75 + Math.random() * 0.45,
        color: palette[i % palette.length],
        targetX: tx,
        targetY: ty
      });
    }
  }

  function sparkKeystroke(inputEl) {
    keystrokeCounter += 1;
    sfx.playKey(keystrokeCounter);

    const rect = inputEl?.getBoundingClientRect?.();
    const normX = rect ? (rect.left + rect.width * (0.2 + Math.random() * 0.6)) / Math.max(window.innerWidth, 1) : 0.5;
    fxState.pulseX = Math.min(0.9, Math.max(0.1, normX));

    if (!reduceMotion) {
      gsap.killTweensOf(fxState, 'pulse');
      gsap.fromTo(fxState, { pulse: 0.92 }, { pulse: 0, duration: 0.72, ease: 'power2.out' });

      if (rect) {
        const palette = ['#5eead4', '#67e8f9', '#a78bfa'];
        for (let i = 0; i < 7; i++) {
          spawnParticle({
            x: rect.left + 16 + Math.random() * Math.max(20, rect.width - 32),
            y: rect.top + rect.height * 0.45,
            vx: (Math.random() - 0.5) * 1.8,
            vy: -1.6 - Math.random() * 2.6,
            size: 1.2 + Math.random() * 1.8,
            life: 0.55 + Math.random() * 0.35,
            color: palette[i % palette.length]
          });
        }
      }
    }
  }

  function triggerStorm() {
    sfx.playStorm();
    cardEl?.classList.add('is-storm');
    window.setTimeout(() => cardEl?.classList.remove('is-storm'), 850);

    if (reduceMotion) {
      fxState.storm = 0.65;
      window.setTimeout(() => { fxState.storm = 0; }, 700);
      return;
    }

    gsap.killTweensOf(fxState, 'storm');
    gsap.timeline()
      .to(fxState, { storm: 1, duration: 0.12, ease: 'power2.out' })
      .to(fxState, { storm: 0, duration: 1.05, ease: 'power2.inOut' });

    if (stormVig) {
      gsap.killTweensOf(stormVig);
      gsap.fromTo(
        stormVig,
        { opacity: 0 },
        {
          keyframes: [
            { opacity: 0.9, duration: 0.1 },
            { opacity: 0.25, duration: 0.14 },
            { opacity: 0.72, duration: 0.12 },
            { opacity: 0, duration: 0.62 }
          ]
        }
      );
    }

    if (cardEl) {
      gsap.killTweensOf(cardEl, 'x');
      gsap.fromTo(
        cardEl,
        { x: 0 },
        {
          keyframes: [
            { x: -10, duration: 0.06 },
            { x: 9, duration: 0.06 },
            { x: -7, duration: 0.06 },
            { x: 6, duration: 0.06 },
            { x: -3, duration: 0.06 },
            { x: 0, duration: 0.08 }
          ],
          ease: 'none'
        }
      );

      const r = cardEl.getBoundingClientRect();
      const stormColors = ['#fb7185', '#ef4444', '#f97316', '#fca5a5'];
      for (let i = 0; i < 42; i++) {
        const edgeX = r.left + Math.random() * r.width;
        const edgeY = r.top + Math.random() * r.height;
        const ang = Math.atan2(edgeY - (r.top + r.height / 2), edgeX - (r.left + r.width / 2));
        const spd = 2.2 + Math.random() * 4.2;
        spawnParticle({
          x: edgeX,
          y: edgeY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 1.6 + Math.random() * 2.4,
          life: 0.55 + Math.random() * 0.45,
          color: stormColors[i % stormColors.length]
        });
      }
    }
  }

  function triggerFlood(user) {
    sfx.playFlood();

    if (!reduceMotion) {
      gsap.killTweensOf(fxState, 'flood');
      gsap.to(fxState, { flood: 1, duration: 1.05, ease: 'power2.out' });

      if (cardEl) {
        const r = cardEl.getBoundingClientRect();
        const floodColors = ['#5eead4', '#38bdf8', '#a78bfa', '#f472b6'];
        for (let i = 0; i < 95; i++) {
          spawnParticle({
            x: r.left + Math.random() * r.width,
            y: r.top + Math.random() * r.height,
            vx: (Math.random() - 0.5) * 3.4,
            vy: -1.4 - Math.random() * 4.5,
            size: 1.6 + Math.random() * 2.8,
            life: 0.9 + Math.random() * 0.75,
            color: floodColors[i % floodColors.length]
          });
        }
        gsap.to(cardEl, {
          opacity: 0,
          scale: 0.94,
          filter: 'blur(12px)',
          duration: 0.48,
          ease: 'power2.in',
          onComplete: () => {
            if (disposed) return;
            cardEl.hidden = true;
            showWelcomeState(user);
          }
        });
        return;
      }
    } else {
      fxState.flood = 0.85;
    }

    if (cardEl) cardEl.hidden = true;
    showWelcomeState(user);
  }

  function showWelcomeState(user) {
    if (!welcomeEl || disposed) return;
    const rawName = String(user?.name || user?.email || 'Traveler').trim();
    const firstName = rawName.split(/[\s@]+/)[0] || 'Traveler';

    welcomeEl.hidden = false;
    welcomeEl.innerHTML = `
      <h1 class="aurora-welcome-title">Welcome to the sky, ${esc(firstName)}</h1>
      <p class="aurora-welcome-sub">You are signed in. Your celebrations, photos &amp; music vault are ready.</p>
      <div class="aurora-welcome-actions">
        <button type="button" class="aurora-welcome-pill" id="auroraOpenStudioBtn">
          <span>${typeof onSuccess === 'function' ? 'Continue to Studio →' : 'Open Studio →'}</span>
        </button>
        <a href="/" class="aurora-welcome-ghost" id="auroraBrowseThemesBtn">Browse Themes</a>
        <button type="button" class="aurora-welcome-ghost" id="auroraSignAgainBtn">Sign in again</button>
      </div>
    `;

    if (!reduceMotion) {
      gsap.fromTo(
        welcomeEl,
        { opacity: 0, y: 14, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.65, ease: 'power3.out' }
      );
    }

    const proceed = () => {
      if (successRedirectTimer) {
        window.clearTimeout(successRedirectTimer);
        successRedirectTimer = null;
      }
      if (typeof onSuccess === 'function') {
        onSuccess(user);
      } else {
        goHome('/studio');
      }
    };

    welcomeEl.querySelector('#auroraOpenStudioBtn')?.addEventListener('click', proceed);
    welcomeEl.querySelector('#auroraBrowseThemesBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      if (successRedirectTimer) {
        window.clearTimeout(successRedirectTimer);
        successRedirectTimer = null;
      }
      goHome('/');
    });
    welcomeEl.querySelector('#auroraSignAgainBtn')?.addEventListener('click', () => {
      if (successRedirectTimer) {
        window.clearTimeout(successRedirectTimer);
        successRedirectTimer = null;
      }
      logoutUser();
      fxState.flood = 0;
      welcomeEl.hidden = true;
      if (cardEl) {
        cardEl.hidden = false;
        gsap.set(cardEl, { opacity: 1, scale: 1, filter: 'blur(0px)' });
      }
      paintForm();
    });

    if (typeof onSuccess === 'function') {
      successRedirectTimer = window.setTimeout(proceed, 1350);
    }
  }

  // --- 3. Render Card Form ---
  async function paintForm() {
    if (!cardEl || disposed) return;
    const { user } = getAuthState();
    if (user) {
      fxState.flood = 0.72;
      cardEl.hidden = true;
      showWelcomeState(user);
      return;
    }

    const cfg = await loadAuthConfig();
    if (disposed) return;

    const isReg = mode === 'register';
    document.title = isReg
      ? 'Create Account — Celebration Studio'
      : 'Sign In — Celebration Studio';

    cardEl.hidden = false;
    cardEl.innerHTML = `
      <div class="aurora-card-emblem" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 15c3-5 5-7 8-2s5 3 10-5"></path>
          <path d="M3 19c3-3 6-4 9-1s5 2 9-3" opacity="0.65"></path>
        </svg>
      </div>

      <h1 class="aurora-title" id="auroraCardTitle">${isReg ? 'Create your sky' : 'Welcome back'}</h1>
      <p class="aurora-subtitle">${esc(reason || (isReg
        ? 'Create your Celebration Studio account to save photos, songs & gifts.'
        : 'Sign in to Celebration Studio and watch the sky answer.'))}</p>

      <div class="aurora-mode-tabs" role="tablist" aria-label="Authentication mode">
        <button type="button" role="tab" aria-selected="${!isReg}" class="aurora-tab-btn ${!isReg ? 'is-active' : ''}" id="auroraTabLogin">Sign In</button>
        <button type="button" role="tab" aria-selected="${isReg}" class="aurora-tab-btn ${isReg ? 'is-active' : ''}" id="auroraTabRegister">Create Account</button>
      </div>

      ${cfg.googleEnabled && cfg.googleClientId ? `
        <div class="aurora-google-wrap">
          <div id="auroraGoogleSlot"></div>
        </div>
        <div class="aurora-divider"><span>or with email</span></div>
      ` : ''}

      <form id="auroraAuthForm" novalidate>
        ${isReg ? `
          <div class="aurora-field">
            <label for="auroraName">Your Name</label>
            <div class="aurora-input-wrap">
              <input type="text" id="auroraName" class="aurora-input" placeholder="Aria Sharma" autocomplete="name" required />
            </div>
          </div>
        ` : ''}

        <div class="aurora-field">
          <label for="auroraEmail">Email</label>
          <div class="aurora-input-wrap">
            <input type="email" id="auroraEmail" class="aurora-input" placeholder="you@example.com" autocomplete="email" required />
          </div>
        </div>

        <div class="aurora-field">
          <label for="auroraPass">Password</label>
          <div class="aurora-input-wrap">
            <input type="${showPassword ? 'text' : 'password'}" id="auroraPass" class="aurora-input has-eye" placeholder="••••••••" autocomplete="${isReg ? 'new-password' : 'current-password'}" required />
            <button type="button" class="aurora-eye-btn" id="auroraEyeBtn" aria-label="${showPassword ? 'Hide password' : 'Show password'}">
              ${showPassword
                ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
                : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'}
            </button>
          </div>
        </div>

        <p class="aurora-error-text" id="auroraErrorText" role="alert"></p>

        <div class="aurora-meta-row">
          <label class="aurora-check">
            <input type="checkbox" id="auroraKeepSigned" checked />
            <span>Keep me signed in</span>
          </label>
          <button type="button" class="aurora-text-btn" id="auroraSwitchModeBtn">
            ${isReg ? 'Already have an account?' : 'Need an account?'}
          </button>
        </div>

        <button type="submit" class="aurora-submit-btn" id="auroraSubmitBtn">
          <span>${isReg ? 'Create Account' : 'Sign In'}</span>
        </button>
      </form>

      <div class="aurora-card-foot">
        Private media vault &amp; cloud drafts · Celebration Studio
      </div>
    `;

    // Wire mode switches
    cardEl.querySelector('#auroraTabLogin')?.addEventListener('click', () => {
      if (busy || mode === 'login') return;
      mode = 'login';
      paintForm();
    });
    cardEl.querySelector('#auroraTabRegister')?.addEventListener('click', () => {
      if (busy || mode === 'register') return;
      mode = 'register';
      paintForm();
    });
    cardEl.querySelector('#auroraSwitchModeBtn')?.addEventListener('click', () => {
      if (busy) return;
      mode = isReg ? 'login' : 'register';
      paintForm();
    });

    // Wire keystroke aurora pulses
    const nameInp = cardEl.querySelector('#auroraName');
    const emailInp = cardEl.querySelector('#auroraEmail');
    const passInp = cardEl.querySelector('#auroraPass');
    const errEl = cardEl.querySelector('#auroraErrorText');
    const submitBtn = cardEl.querySelector('#auroraSubmitBtn');

    [nameInp, emailInp, passInp].forEach((inp) => {
      inp?.addEventListener('input', () => {
        inp.classList.remove('is-invalid');
        if (errEl) errEl.textContent = '';
        sparkKeystroke(inp);
      });
    });

    cardEl.querySelector('#auroraEyeBtn')?.addEventListener('click', () => {
      if (!passInp) return;
      showPassword = !showPassword;
      passInp.type = showPassword ? 'text' : 'password';
      const eyeBtn = cardEl.querySelector('#auroraEyeBtn');
      if (eyeBtn) {
        eyeBtn.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
        eyeBtn.innerHTML = showPassword
          ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
          : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
      }
      passInp.focus();
    });

    // Google Sign-In
    if (cfg.googleEnabled && cfg.googleClientId) {
      const slot = cardEl.querySelector('#auroraGoogleSlot');
      loadGoogleGsiScript()
        .then((gsi) => {
          if (!slot || !document.contains(slot) || disposed) return;
          gsi.initialize({
            client_id: cfg.googleClientId,
            callback: async (response) => {
              if (busy) return;
              busy = true;
              try {
                const loggedInUser = await loginWithGoogleCredential(response.credential);
                triggerFlood(loggedInUser);
              } catch (err) {
                busy = false;
                if (errEl) errEl.textContent = err?.message || 'Google Sign-In failed.';
                triggerStorm();
              }
            }
          });
          const innerW = Math.floor((cardEl.getBoundingClientRect().width || 320) - 48);
          gsi.renderButton(slot, {
            theme: 'filled_black',
            size: 'large',
            shape: 'pill',
            text: isReg ? 'signup_with' : 'signin_with',
            width: Math.min(340, Math.max(220, innerW))
          });
        })
        .catch(() => {
          if (slot) slot.innerHTML = '';
        });
    }

    // Form submit
    cardEl.querySelector('#auroraAuthForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;

      const nameVal = (nameInp?.value || '').trim();
      const emailVal = (emailInp?.value || '').trim();
      const passVal = passInp?.value || '';

      const setBad = (inp, msg) => {
        inp?.classList.add('is-invalid');
        inp?.focus();
        if (errEl) errEl.textContent = msg;
        triggerStorm();
      };

      if (isReg && nameVal.length < 2) {
        setBad(nameInp, 'Please enter your name (at least 2 characters).');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setBad(emailInp, 'Please enter a valid email address.');
        return;
      }
      if (passVal.length < 6) {
        setBad(passInp, isReg ? 'Password must be at least 6 characters.' : 'Wrong email or password. Enter at least 6 characters.');
        return;
      }

      busy = true;
      if (errEl) errEl.textContent = '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="aurora-spinner" aria-hidden="true"></span><span>${isReg ? 'Creating sky...' : 'Signing in...'}</span>`;
      }

      try {
        const loggedInUser = isReg
          ? await registerWithEmail({ name: nameVal, email: emailVal, password: passVal })
          : await loginWithEmail({ email: emailVal, password: passVal });

        triggerFlood(loggedInUser);
      } catch (err) {
        busy = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>${isReg ? 'Create Account' : 'Sign In'}</span>`;
        }
        passInp?.classList.add('is-invalid');
        if (errEl) errEl.textContent = err?.message || 'Wrong email or password.';
        triggerStorm();
      }
    });
  }

  // --- 4. Pointer, Sky Click & Animation Loop ---
  const onPointerMove = (e) => {
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    pointerTarget.x = nx;
    pointerTarget.y = ny;
  };

  const onSkyClick = (e) => {
    if (e.target !== bgCanvas && e.target !== fxCanvas) return;
    fxState.shootX = Math.min(0.85, Math.max(0.08, e.clientX / Math.max(window.innerWidth, 1)));
    fxState.shootY = Math.max(0.46, 1 - e.clientY / Math.max(window.innerHeight, 1));
    fxState.shootTime = 0.001;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  bgCanvas?.addEventListener('click', onSkyClick);
  fxCanvas?.addEventListener('click', onSkyClick);
  window.addEventListener('resize', syncCanvasSizes);

  let lastTime = performance.now();
  let rafId = 0;

  function tick(now) {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.06;
    pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.06;

    if (fxState.shootTime > 0) {
      fxState.shootTime += dt;
      if (fxState.shootTime > 1.4) fxState.shootTime = -1;
    }

    if (!webglFailed && renderer && scene && camera && material) {
      const gl = renderer.getContext?.();
      if (gl && gl.isContextLost?.()) {
        activateCanvasFallback();
      } else {
        material.uniforms.uTime.value = reduceMotion ? 1.5 : now * 0.001;
        material.uniforms.uPointer.value.set(pointerCurrent.x, pointerCurrent.y);
        material.uniforms.uPulse.value = fxState.pulse;
        material.uniforms.uPulseX.value = fxState.pulseX;
        material.uniforms.uStorm.value = fxState.storm;
        material.uniforms.uFlood.value = fxState.flood;
        material.uniforms.uShootTime.value = fxState.shootTime;
        material.uniforms.uShootPos.value.set(fxState.shootX, fxState.shootY);
        renderer.render(scene, camera);
      }
    }

    if (fxCtx && fxCanvas) {
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (webglFailed) {
        render2DFallbackScene(fxCtx, window.innerWidth, window.innerHeight, reduceMotion ? 1.5 : now * 0.001);
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        if (p.targetX !== null && p.targetY !== null) {
          p.x += (p.targetX - p.x) * 0.11;
          p.y += (p.targetY - p.y) * 0.11;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
        }
        const alpha = Math.min(1, p.life / p.maxLife);
        fxCtx.globalAlpha = alpha * 0.92;
        fxCtx.fillStyle = p.color;
        fxCtx.shadowColor = p.color;
        fxCtx.shadowBlur = 10;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;
      fxCtx.shadowBlur = 0;
    }

    rafId = window.requestAnimationFrame(tick);
  }
  rafId = window.requestAnimationFrame(tick);

  // Entrance materialization
  if (!reduceMotion && cardEl) {
    gsap.fromTo(
      cardEl,
      { opacity: 0, scale: 0.92, y: 14, filter: 'blur(14px)' },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.92,
        ease: 'power3.out',
        clearProps: 'filter'
      }
    );
  }

  // Hydrate auth and render form
  (async () => {
    if (getAuthState().token && !getAuthState().user) {
      await initAuth();
    } else if (getAuthState().token) {
      initAuth();
    }
    if (disposed) return;
    await paintForm();
    window.requestAnimationFrame(() => materializeCardParticles());
  })();

  function cleanup() {
    if (disposed) return;
    disposed = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    if (successRedirectTimer) window.clearTimeout(successRedirectTimer);
    window.removeEventListener('pointermove', onPointerMove);
    bgCanvas?.removeEventListener('webglcontextlost', onWebglLost);
    bgCanvas?.removeEventListener('click', onSkyClick);
    fxCanvas?.removeEventListener('click', onSkyClick);
    window.removeEventListener('resize', syncCanvasSizes);
    gsap.killTweensOf(fxState);
    gsap.killTweensOf(cardEl);
    gsap.killTweensOf(stormVig);
    gsap.killTweensOf(welcomeEl);
    sfx.dispose();
    geometry?.dispose();
    material?.dispose();
    renderer?.dispose();
  }

  root.__csCleanup = cleanup;
  return cleanup;
}
