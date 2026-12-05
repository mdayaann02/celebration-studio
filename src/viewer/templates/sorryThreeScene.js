// src/viewer/templates/sorryThreeScene.js
// "The Lighthouse" — a cinematic Three.js night-sea for the sorry template.
// Storm -> calm -> stars -> lanterns -> dawn, with a sweeping lighthouse beam,
// reflective stylised ocean, rain, lightning, rising sky lanterns and pointer parallax.

import * as THREE from 'three';
import {
  detectDeviceTier,
  getOptimalPixelRatio,
  createAdaptiveFpsScaler,
  disposeThreeScene,
} from './threePerf.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function makeGlowTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.16, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.42, 'rgba(255,255,255,0.34)');
  g.addColorStop(0.72, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMoonTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const r = size * 0.34;
  const cx = size / 2;
  const cy = size / 2;
  const halo = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, size / 2);
  halo.addColorStop(0, 'rgba(255,245,225,0.5)');
  halo.addColorStop(0.55, 'rgba(255,235,205,0.12)');
  halo.addColorStop(1, 'rgba(255,235,205,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#fff6e6';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const craters = [
    [0.38, 0.34, 0.09, 0.22],
    [0.6, 0.46, 0.13, 0.14],
    [0.44, 0.62, 0.07, 0.18],
    [0.66, 0.28, 0.05, 0.2],
    [0.3, 0.58, 0.055, 0.16],
  ];
  for (const [x, y, rr, alpha] of craters) {
    ctx.fillStyle = `rgba(201,190,170,${alpha})`;
    ctx.beginPath();
    ctx.arc(size * x, size * y, size * rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBeamTexture() {
  const w = 256;
  const h = 64;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  for (let x = 0; x < w; x++) {
    const along = x / (w - 1);
    const falloff = Math.pow(1 - along, 1.85);
    for (let y = 0; y < h; y++) {
      const edge = Math.sin((y / (h - 1)) * Math.PI);
      const alpha = falloff * Math.pow(edge, 0.72) * 255;
      const i = (y * w + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 222 - along * 52;
      img.data[i + 2] = 176 - along * 62;
      img.data[i + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function makeBeamSheet(vertical, length = 36, near = 0.14, far = 3.4) {
  const start = -0.8;
  const end = start - length;
  const positions = vertical
    ? [0, -near, start, 0, near, start, 0, far, end, 0, -far, end]
    : [-near, 0, start, near, 0, start, far, 0, end, -far, 0, end];
  const uvs = [0, 0, 0, 1, 1, 1, 1, 0];
  const indices = [0, 1, 2, 0, 2, 3];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export function createSorryThreeScene(hostEl, options = {}) {
  const noopApi = {
    isFallback: true,
    setChapter() {},
    setStorm() {},
    setWarmth() {},
    setStarsLit() {},
    releaseLantern() {},
    burstAt() {},
    flashLightning() {},
    setLanterns() {},
    celebrate() {},
    destroy() {},
  };
  if (!hostEl) return noopApi;

  const tier = detectDeviceTier();
  const low = tier === 'low';
  const reduced =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  let width = hostEl.clientWidth || window.innerWidth || 1;
  let height = hostEl.clientHeight || window.innerHeight || 1;

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !low,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(getOptimalPixelRatio(tier));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x040c14, 1);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    hostEl.appendChild(renderer.domElement);
  } catch (err) {
    return noopApi;
  }

  const scene = new THREE.Scene();
  const nightFog = new THREE.Color(0x07141d);
  const dawnFog = new THREE.Color(0xe9a97c);
  scene.fog = new THREE.FogExp2(nightFog.clone(), 0.0115);

  const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 240);
  camera.position.set(0.8, 2.4, 22);

  const glowTex = makeGlowTexture();
  const moonTex = makeMoonTexture();
  const beamTex = makeBeamTexture();

  // ---------- Sky ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x030811) },
      uHorizon: { value: new THREE.Color(0x0b2230) },
      uWarm: { value: new THREE.Color(0xffb178) },
      uWarmth: { value: 0 },
      uStorm: { value: 1 },
      uFlash: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = normalize(wp.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uWarm;
      uniform float uWarmth;
      uniform float uStorm;
      uniform float uFlash;
      uniform float uTime;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 night = mix(uHorizon, uTop, smoothstep(0.48, 1.0, h));
        vec3 dawn = mix(uWarm, vec3(0.055, 0.075, 0.135), smoothstep(0.52, 1.0, h));
        vec3 col = mix(night, dawn, uWarmth);
        float horizonGlow = pow(1.0 - abs(vDir.y), 7.0);
        col += uWarm * horizonGlow * (0.04 + uWarmth * 0.5);
        float bands = sin(vDir.x * 5.0 + uTime * 0.03) * sin(vDir.z * 3.5 - uTime * 0.025);
        col += vec3(0.014, 0.022, 0.03) * bands * uStorm * smoothstep(-0.05, 0.6, vDir.y);
        col += vec3(0.32, 0.38, 0.5) * uFlash * smoothstep(0.05, 0.9, h);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, low ? 20 : 32, low ? 14 : 24), skyMat);
  scene.add(sky);

  // ---------- Stars ----------
  const starCount = low ? 320 : 760;
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starPhases = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 190;
    starPositions[i * 3 + 1] = 9 + Math.pow(Math.random(), 0.72) * 74;
    starPositions[i * 3 + 2] = -22 - Math.random() * 110;
    starSizes[i] = 0.8 + Math.random() * 2.1;
    starPhases[i] = Math.random() * Math.PI * 2;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uColor: { value: new THREE.Color(0xd7e7ff) },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vTwinkle;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vTwinkle = 0.52 + 0.48 * sin(uTime * 1.15 + aPhase);
        gl_PointSize = aSize * uPixelRatio * (155.0 / max(1.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float alpha = smoothstep(0.5, 0.02, d);
        gl_FragColor = vec4(uColor, alpha * vTwinkle * uOpacity);
      }
    `,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // North star + moon + rising sun
  const northStar = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xfff0cc,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  northStar.position.set(-18, 42, -78);
  northStar.scale.set(9, 9, 1);
  scene.add(northStar);

  const moonCore = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: moonTex,
      color: 0xfff6e6,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })
  );
  moonCore.position.set(-34, 32, -96);
  moonCore.scale.set(19, 19, 1);
  scene.add(moonCore);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xbfd7f2,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.position.copy(moonCore.position);
  moonHalo.scale.set(56, 56, 1);
  scene.add(moonHalo);

  const sunGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffbd74,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunGlow.position.set(38, 1.5, -108);
  sunGlow.scale.set(80, 80, 1);
  scene.add(sunGlow);

  // ---------- Sea ----------
  const seaGeo = new THREE.PlaneGeometry(260, 260, low ? 36 : 72, low ? 36 : 72);
  seaGeo.rotateX(-Math.PI / 2);
  const seaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uStorm: { value: 1 },
      uWarmth: { value: 0 },
      uDeep: { value: new THREE.Color(0x061722) },
      uMid: { value: new THREE.Color(0x0e3443) },
      uHorizon: { value: new THREE.Color(0x173a49) },
      uMoon: { value: new THREE.Color(0xcfe4ff) },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uStorm;
      varying vec3 vWorld;
      varying vec3 vNormalW;
      varying float vHeight;
      float wave(vec2 p) {
        float t = uTime;
        return sin(p.x * 0.19 + t * 0.85) * 0.34
             + sin(p.y * 0.31 - t * 0.66) * 0.22
             + sin((p.x + p.y) * 0.115 + t * 0.42) * 0.44;
      }
      void main() {
        vec3 pos = position;
        float amp = 0.5 + uStorm * 0.95;
        float h = wave(pos.xz) * amp;
        pos.y += h;
        float e = 1.35;
        float hl = wave(pos.xz + vec2(-e, 0.0)) * amp;
        float hr = wave(pos.xz + vec2(e, 0.0)) * amp;
        float hb = wave(pos.xz + vec2(0.0, -e)) * amp;
        float hf = wave(pos.xz + vec2(0.0, e)) * amp;
        vec3 nrm = normalize(vec3(hl - hr, 2.0 * e, hb - hf));
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorld = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * nrm);
        vHeight = h;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uDeep;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uMoon;
      uniform float uStorm;
      uniform float uWarmth;
      varying vec3 vWorld;
      varying vec3 vNormalW;
      varying float vHeight;
      void main() {
        vec3 n = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(V, n), 0.0), 3.0);
        vec3 col = mix(uDeep, uMid, clamp(vHeight * 1.1 + 0.5, 0.0, 1.0));
        col = mix(col, uHorizon, fres * 0.66);
        col = mix(col, vec3(0.36, 0.2, 0.12), uWarmth * 0.32);
        vec3 L = normalize(vec3(-0.24, 0.58, -0.78));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(n, H), 0.0), 110.0);
        col += uMoon * spec * 1.25;
        float glint = pow(max(dot(n, H), 0.0), 16.0) * 0.08;
        col += vec3(0.45, 0.64, 0.8) * glint * (0.5 + uStorm * 0.7);
        float dist = length(vWorld.xz - cameraPosition.xz);
        col = mix(col, uHorizon * 0.82, smoothstep(42.0, 118.0, dist) * 0.62);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.position.set(0, -2.3, -34);
  scene.add(sea);

  // Soft reflection ribbons on the water
  function makeReflection(color, opacity) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(20, 44, 1);
    scene.add(sp);
    return sp;
  }
  const moonPath = makeReflection(0x9fc6e8, 0.3);
  moonPath.position.set(-22, 1.4, -38);
  moonPath.scale.set(15, 62, 1);
  const lampPath = makeReflection(0xffb56f, 0.22);
  lampPath.position.set(8, 1.1, -25);
  lampPath.scale.set(7, 34, 1);

  // ---------- Lights ----------
  const hemi = new THREE.HemisphereLight(0x6f93b5, 0x081018, 0.6);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(0xa9c7e8, 0.7);
  moonLight.position.set(-18, 24, -30);
  scene.add(moonLight);
  const lampLight = new THREE.PointLight(0xffc37a, 0.4, 38, 2);
  lampLight.position.set(8, 11.5, -20);
  scene.add(lampLight);
  const cottageLight = new THREE.PointLight(0xffb35f, 0.35, 16, 2);
  cottageLight.position.set(4.2, 3.2, -18);
  scene.add(cottageLight);

  // ---------- Cliffs + lighthouse ----------
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x16262d, roughness: 0.96, metalness: 0.02, flatShading: true });
  const rockMatDark = new THREE.MeshStandardMaterial({ color: 0x0e1c23, roughness: 1, metalness: 0, flatShading: true });
  const cliff = new THREE.Group();
  const rockData = [
    [8.4, -2.9, -22.5, 5.4, 3.4, 4.6, 0],
    [5.8, -1.8, -20.4, 3.8, 3.1, 3.5, 0.6],
    [11.4, -1.5, -21.8, 4.2, 3.5, 4.0, 1.4],
    [13.8, -2.8, -23.5, 4.8, 2.8, 4.4, 2.3],
    [16.4, -4.2, -26.0, 5.2, 2.4, 4.0, 2.9],
    [4.4, -3.4, -24.4, 4.4, 2.6, 4.1, 3.4],
    [2.0, -4.4, -27.0, 3.6, 2.1, 3.7, 4.1],
  ];
  for (const [x, y, z, sx, sy, sz, rot] of rockData) {
    const g = new THREE.DodecahedronGeometry(1, 0);
    const m = new THREE.Mesh(g, Math.random() > 0.5 ? rockMat : rockMatDark);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.rotation.set(rot * 0.3, rot, rot * 0.18);
    cliff.add(m);
  }
  scene.add(cliff);

  const lighthouse = new THREE.Group();
  lighthouse.position.set(8, 1.55, -20.5);
  scene.add(lighthouse);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc9, roughness: 0.8, metalness: 0.03 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xa95445, roughness: 0.72, metalness: 0.04 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a282f, roughness: 0.85, metalness: 0.1 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x26343a, roughness: 0.55, metalness: 0.55 });

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.28, 8.8, 20, 1, false), stoneMat);
  tower.position.y = 4.4;
  lighthouse.add(tower);

  for (const [y, r] of [[2.2, 1.16], [4.4, 1.01], [6.6, 0.88]]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.025, r + 0.035, 0.34, 20, 1, true), bandMat);
    band.position.y = y;
    lighthouse.add(band);
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.1), darkMat);
  door.position.set(0, 0.85, 1.16);
  door.rotation.x = -0.04;
  lighthouse.add(door);

  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.16, 24), metalMat);
  balcony.position.y = 8.92;
  lighthouse.add(balcony);
  const railing = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.035, 6, 30), metalMat);
  railing.rotation.x = Math.PI / 2;
  railing.position.y = 9.58;
  lighthouse.add(railing);
  const postGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.64, 5);
  for (let i = 0; i < 10; i++) {
    const post = new THREE.Mesh(postGeo, metalMat);
    const a = (i / 10) * Math.PI * 2;
    post.position.set(Math.cos(a) * 1.16, 9.25, Math.sin(a) * 1.16);
    lighthouse.add(post);
  }

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffd9a0,
    emissive: 0xffb45f,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.42,
    roughness: 0.2,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const lampRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.24, 14, 1, true), glassMat);
  lampRoom.position.y = 10.1;
  lighthouse.add(lampRoom);

  const lampCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe0a8 })
  );
  lampCore.position.y = 10.12;
  lighthouse.add(lampCore);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.02, 0.92, 16), darkMat);
  roof.position.y = 11.16;
  lighthouse.add(roof);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), metalMat);
  finial.position.y = 11.7;
  lighthouse.add(finial);

  const lampGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffc273,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  lampGlow.position.y = 10.12;
  lampGlow.scale.set(6.2, 6.2, 1);
  lighthouse.add(lampGlow);

  // Volumetric beam sheets
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: 0xffd49a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamPivot = new THREE.Group();
  beamPivot.position.y = 10.12;
  const beamA = new THREE.Group();
  beamA.add(new THREE.Mesh(makeBeamSheet(false), beamMat));
  beamA.add(new THREE.Mesh(makeBeamSheet(true), beamMat));
  const beamB = new THREE.Group();
  beamB.rotation.y = Math.PI;
  beamB.add(new THREE.Mesh(makeBeamSheet(false), beamMat));
  beamB.add(new THREE.Mesh(makeBeamSheet(true), beamMat));
  beamPivot.add(beamA, beamB);
  lighthouse.add(beamPivot);

  // Keeper's cottage
  const cottage = new THREE.Group();
  cottage.position.set(-3.9, 0.15, 1.35);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.15, 2.5), stoneMat);
  walls.position.y = 1.08;
  cottage.add(walls);
  const roofCone = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.25, 4), darkMat);
  roofCone.position.y = 2.76;
  roofCone.rotation.y = Math.PI / 4;
  cottage.add(roofCone);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.9, 0.34), bandMat);
  chimney.position.set(0.9, 3.05, 0.2);
  cottage.add(chimney);
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xffc06b });
  for (const wx of [-0.85, 0.55]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.06), windowMat);
    win.position.set(wx, 1.3, 1.27);
    cottage.add(win);
  }
  lighthouse.add(cottage);

  // ---------- Rain ----------
  const rainCount = low ? 220 : 520;
  const rainData = [];
  const rainPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    rainData.push({
      x: (Math.random() - 0.5) * 64,
      y: Math.random() * 34 - 2,
      z: -46 + Math.random() * 62,
      speed: 16 + Math.random() * 20,
      len: 0.65 + Math.random() * 1.1,
    });
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xa9cbdd,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  scene.add(rain);

  // ---------- Mist ----------
  const mists = [];
  for (let i = 0; i < (low ? 4 : 7); i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0x9bb9c8,
        transparent: true,
        opacity: 0.035 + Math.random() * 0.025,
        blending: THREE.NormalBlending,
        depthWrite: false,
      })
    );
    sp.position.set((Math.random() - 0.5) * 80, 0.6 + Math.random() * 4.5, -62 - Math.random() * 24);
    sp.scale.set(42 + Math.random() * 30, 11 + Math.random() * 8, 1);
    sp.userData.speed = 0.25 + Math.random() * 0.5;
    mists.push(sp);
    scene.add(sp);
  }

  // ---------- Lanterns ----------
  const lanternGeo = new THREE.CylinderGeometry(0.24, 0.17, 0.52, 9, 1, false);
  const lanternTopGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.05, 7);
  const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffc477, transparent: true, opacity: 0.92 });
  const lanternRingMat = new THREE.MeshBasicMaterial({ color: 0x7a4a2a });
  const lanterns = [];
  const ambientLanterns = [];

  function makeLantern(x, y, z, scale = 1, released = false) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(lanternGeo, lanternMat);
    g.add(body);
    const top = new THREE.Mesh(lanternTopGeo, lanternRingMat);
    top.position.y = 0.28;
    g.add(top);
    const bottom = new THREE.Mesh(lanternTopGeo, lanternRingMat);
    bottom.position.y = -0.28;
    g.add(bottom);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: released ? 0xffd79a : 0xffb466,
        transparent: true,
        opacity: released ? 0.62 : 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.scale.set(2.5, 2.5, 1);
    g.add(glow);
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    g.userData = {
      vy: 0.55 + Math.random() * 0.45,
      sway: 0.18 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      life: released ? 26 : Infinity,
      released,
      ambient: !released,
    };
    scene.add(g);
    lanterns.push(g);
    return g;
  }

  function seedAmbientLanterns() {
    if (disposed || ambientLanterns.length) return;
    const n = low ? 6 : 11;
    for (let i = 0; i < n; i++) {
      const l = makeLantern(
        (Math.random() - 0.5) * 30,
        -3.5 + Math.random() * 3,
        -26 + Math.random() * 26,
        0.7 + Math.random() * 0.6,
        false
      );
      l.userData.seeded = true;
      ambientLanterns.push(l);
    }
  }

  function removeLantern(l) {
    scene.remove(l);
    l.traverse((o) => {
      if (o.material && o.material.map === glowTex) o.material.dispose();
    });
    const idx = lanterns.indexOf(l);
    if (idx >= 0) lanterns.splice(idx, 1);
    const aidx = ambientLanterns.indexOf(l);
    if (aidx >= 0) ambientLanterns.splice(aidx, 1);
  }

  // ---------- Bursts ----------
  const bursts = [];
  function spawnBurstAt(worldPos, color = 0xffd18a, count = 14) {
    const n = low ? Math.max(5, Math.floor(count * 0.6)) : count;
    for (let i = 0; i < n; i++) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.copy(worldPos);
      sp.scale.setScalar(0.18 + Math.random() * 0.22);
      sp.userData = {
        vx: (Math.random() - 0.5) * 2.6,
        vy: (Math.random() - 0.25) * 2.2,
        vz: (Math.random() - 0.5) * 1.6,
        life: 0.9 + Math.random() * 0.7,
        maxLife: 0.9 + Math.random() * 0.7,
      };
      scene.add(sp);
      bursts.push(sp);
    }
  }

  // ---------- Chapter camera ----------
  const CHAPTERS = {
    gate: { pos: [0.6, 2.6, 22], look: [3.6, 6.4, -20], fov: 52 },
    letter: { pos: [2.0, 3.9, 15.5], look: [5.4, 6.6, -21], fov: 48 },
    stars: { pos: [1.2, 3.4, 20], look: [2.8, 11.2, -18], fov: 55 },
    lanterns: { pos: [1.0, 1.4, 17], look: [3.6, 5.0, -18], fov: 52 },
    memories: { pos: [3.0, 4.1, 12], look: [6.4, 5.4, -21], fov: 46 },
    vent: { pos: [1.4, 2.9, 19], look: [4.4, 5.6, -20], fov: 50 },
    offerings: { pos: [1.2, 3.0, 20], look: [4.2, 5.6, -20], fov: 50 },
    treaty: { pos: [0.4, 2.4, 24], look: [4.4, 6.4, -22], fov: 54 },
  };
  let chapterKey = 'gate';
  let baseFov = 52;
  const camTarget = new THREE.Vector3(0.6, 2.6, 22);
  const lookTarget = new THREE.Vector3(3.6, 6.4, -20);
  const lookCurrent = lookTarget.clone();

  function applyFov() {
    const portrait = camera.aspect < 0.92;
    camera.fov = baseFov + (portrait ? 5 : 0);
    camera.updateProjectionMatrix();
  }

  function setChapter(key) {
    const cfg = CHAPTERS[key] || CHAPTERS.gate;
    chapterKey = key;
    baseFov = cfg.fov;
    camTarget.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    lookTarget.set(cfg.look[0], cfg.look[1], cfg.look[2]);
    applyFov();
    if (reduced) {
      camera.position.copy(camTarget);
      lookCurrent.copy(lookTarget);
      camera.lookAt(lookCurrent);
    }
  }

  // ---------- State ----------
  let storm = 1;
  let stormTarget = 1;
  let warmth = 0;
  let warmthTarget = 0;
  let starsLevel = 0;
  let starsTarget = 0;
  let flash = 0;
  let shake = 0;
  let lightningTimer = 5 + Math.random() * 6;
  let pointerX = 0;
  let pointerY = 0;
  let lanternsOn = false;

  const onPointerMove = (e) => {
    if (reduced) return;
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const r = hostEl.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    pointerX = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointerY = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  if (!reduced) window.addEventListener('pointermove', onPointerMove, { passive: true });

  function triggerLightning(strength = 1) {
    flash = Math.max(flash, clamp01(strength));
    if (!reduced) shake = Math.max(shake, 0.12 * strength);
    try {
      options.onLightning?.(strength);
    } catch {}
  }

  function screenToWorld(ndcX, ndcY, planeZ = -7.5) {
    const v = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
    const dir = v.sub(camera.position).normalize();
    const denom = Math.abs(dir.z) < 0.0001 ? 0.0001 : dir.z;
    const dist = (planeZ - camera.position.z) / denom;
    return camera.position.clone().add(dir.multiplyScalar(Math.max(2, dist)));
  }

  // ---------- Animation ----------
  const clock = new THREE.Clock();
  const fpsScaler = createAdaptiveFpsScaler(renderer, tier, () => {
    starMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  });
  let rafId = null;
  let disposed = false;

  const nightHemi = new THREE.Color(0x6f93b5);
  const dawnHemi = new THREE.Color(0xffbf87);
  const nightDir = new THREE.Color(0xa9c7e8);
  const dawnDir = new THREE.Color(0xffc58a);

  const animate = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    if (document.hidden) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    fpsScaler.tick(dt);

    storm = damp(storm, stormTarget, 1.7, dt);
    warmth = damp(warmth, warmthTarget, 1.25, dt);
    starsLevel = damp(starsLevel, starsTarget, 2.2, dt);
    flash = Math.max(0, flash - dt * 4.6);
    shake *= Math.exp(-7 * dt);

    // Sky / sea
    skyMat.uniforms.uTime.value = t;
    skyMat.uniforms.uWarmth.value = warmth;
    skyMat.uniforms.uStorm.value = storm;
    skyMat.uniforms.uFlash.value = flash;
    seaMat.uniforms.uTime.value = t;
    seaMat.uniforms.uStorm.value = storm;
    seaMat.uniforms.uWarmth.value = warmth;

    // Stars / moon / sun
    starMat.uniforms.uTime.value = t;
    starMat.uniforms.uOpacity.value =
      (0.08 + (1 - storm) * 0.92) * (1 - warmth * 0.78) * (0.72 + starsLevel * 0.4);
    stars.rotation.y = t * 0.0035;
    northStar.material.opacity = (0.18 + starsLevel * 0.82) * (1 - warmth * 0.55);
    moonCore.material.opacity = (1 - warmth) * 0.95;
    moonHalo.material.opacity = (1 - warmth) * (0.16 + (1 - storm) * 0.24);
    sunGlow.material.opacity = Math.max(0, (warmth - 0.28) / 0.72) * 0.75;

    moonPath.material.opacity = (1 - warmth) * (1 - storm * 0.45) * 0.34;
    lampPath.material.opacity = (0.06 + (1 - storm) * 0.3) * (0.7 + warmth * 0.3);

    // Beam + lamp
    beamPivot.rotation.y += dt * (0.18 + (1 - storm) * 0.52);
    beamMat.opacity = Math.pow(1 - storm, 1.4) * (0.26 + warmth * 0.05);
    lampGlow.material.opacity = 0.1 + (1 - storm) * 0.5 + Math.sin(t * 2.1) * 0.035;
    lampCore.scale.setScalar(1 + Math.sin(t * 2.1) * 0.07);
    lampLight.intensity = 0.25 + (1 - storm) * 2.1 + warmth * 0.6;
    cottageLight.intensity = 0.22 + (1 - storm) * 0.55;

    hemi.color.copy(nightHemi).lerp(dawnHemi, warmth);
    hemi.intensity = 0.45 + (1 - storm) * 0.22 + warmth * 0.5 + flash * 1.4;
    moonLight.color.copy(nightDir).lerp(dawnDir, warmth);
    moonLight.intensity = 0.42 + (1 - storm) * 0.26 + warmth * 0.4 + flash * 0.9;
    scene.fog.color.copy(nightFog).lerp(dawnFog, warmth * 0.85);
    scene.fog.density = 0.0135 - warmth * 0.004;

    // Rain
    rainMat.opacity = storm * 0.36;
    if (rainMat.opacity > 0.01) {
      const arr = rainGeo.attributes.position.array;
      for (let i = 0; i < rainCount; i++) {
        const d = rainData[i];
        d.y -= d.speed * dt;
        d.x += dt * 2.2;
        if (d.y < -2.5) {
          d.y = 30 + Math.random() * 6;
          d.x = (Math.random() - 0.5) * 64;
          d.z = -46 + Math.random() * 62;
        }
        if (d.x > 34) d.x = -34;
        const i6 = i * 6;
        arr[i6] = d.x;
        arr[i6 + 1] = d.y;
        arr[i6 + 2] = d.z;
        arr[i6 + 3] = d.x - 0.08;
        arr[i6 + 4] = d.y - d.len;
        arr[i6 + 5] = d.z;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }

    // Mist drift
    for (const m of mists) {
      m.position.x += m.userData.speed * dt;
      if (m.position.x > 58) m.position.x = -58;
    }

    // Lanterns
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      const u = l.userData;
      l.position.y += u.vy * dt * (1 + warmth * 0.35);
      l.position.x += Math.sin(t * 0.75 + u.phase) * u.sway * dt;
      const glow = l.children[3];
      if (glow && glow.material) {
        glow.material.opacity = (u.released ? 0.6 : 0.36) + Math.sin(t * 2 + u.phase) * 0.06;
      }
      if (u.life !== Infinity) u.life -= dt;
      if (l.position.y > 26 || u.life <= 0) {
        if (u.ambient) {
          l.position.y = -3.5;
          l.position.x = (Math.random() - 0.5) * 30;
          l.position.z = -26 + Math.random() * 26;
        } else {
          removeLantern(l);
        }
      }
    }

    // Bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      const u = b.userData;
      b.position.x += u.vx * dt;
      b.position.y += u.vy * dt;
      b.position.z += u.vz * dt;
      u.vy -= 0.5 * dt;
      u.life -= dt;
      const k = Math.max(0, u.life / u.maxLife);
      b.scale.setScalar(0.12 + (1 - k) * 0.55);
      if (b.material) b.material.opacity = k * 0.9;
      if (u.life <= 0) {
        scene.remove(b);
        b.material?.dispose();
        bursts.splice(i, 1);
      }
    }

    // Ambient lightning
    if (!reduced && storm > 0.5) {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        triggerLightning(0.75 + Math.random() * 0.5);
        lightningTimer = 6 + Math.random() * 8;
      }
    }

    // Camera
    const portrait = camera.aspect < 0.92;
    const px = portrait ? 1.1 : 0;
    const lookX = camTarget.x + px;
    const parX = reduced ? 0 : pointerX * 0.55;
    const parY = reduced ? 0 : -pointerY * 0.3;
    const shX = !reduced && shake > 0.004 ? (Math.random() - 0.5) * shake : 0;
    const shY = !reduced && shake > 0.004 ? (Math.random() - 0.5) * shake : 0;
    camera.position.x = damp(camera.position.x, camTarget.x + px + parX + shX, 2.4, dt);
    camera.position.y = damp(camera.position.y, camTarget.y + parY + shY, 2.4, dt);
    camera.position.z = damp(camera.position.z, camTarget.z, 2.4, dt);
    lookCurrent.x = damp(lookCurrent.x, lookX, 2.1, dt);
    lookCurrent.y = damp(lookCurrent.y, lookTarget.y, 2.1, dt);
    lookCurrent.z = damp(lookCurrent.z, lookTarget.z, 2.1, dt);
    camera.lookAt(lookCurrent);

    renderer.render(scene, camera);
  };

  const resize = () => {
    width = hostEl.clientWidth || window.innerWidth || 1;
    height = hostEl.clientHeight || window.innerHeight || 1;
    if (width < 2 || height < 2) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    starMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    applyFov();
  };

  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(resize);
    ro.observe(hostEl);
  }
  window.addEventListener('resize', resize);
  resize();
  animate();

  return {
    isFallback: false,
    setChapter,
    setStorm(v) {
      stormTarget = clamp01(v);
    },
    setWarmth(v) {
      warmthTarget = clamp01(v);
    },
    setStarsLit(v) {
      starsTarget = clamp01(v);
    },
    setLanterns(on) {
      if (disposed) return;
      lanternsOn = Boolean(on);
      if (lanternsOn) seedAmbientLanterns();
    },
    releaseLantern(ndcX, ndcY, tint = 0) {
      if (disposed) return false;
      const p = screenToWorld(ndcX, ndcY, -7.5);
      p.y = Math.max(0.2, Math.min(7, p.y));
      const colors = [0xffc477, 0xffd6a0, 0xffb066, 0xffe0b4];
      const l = makeLantern(p.x, p.y, p.z, 1.15 + (tint % 3) * 0.12, true);
      if (l.children[3]?.material) {
        l.children[3].material.color.setHex(colors[tint % colors.length]);
      }
      spawnBurstAt(p, colors[tint % colors.length], low ? 8 : 14);
      return true;
    },
    burstAt(ndcX, ndcY, color = 0xffd18a, count = 12) {
      if (disposed) return;
      const p = screenToWorld(ndcX, ndcY, -6.5);
      spawnBurstAt(p, color, count);
    },
    flashLightning(strength = 1) {
      if (disposed) return;
      triggerLightning(strength);
    },
    celebrate() {
      if (disposed) return;
      warmthTarget = 1;
      stormTarget = 0;
      starsTarget = 1;
      const n = low ? 8 : 14;
      for (let i = 0; i < n; i++) {
        const l = makeLantern(
          (Math.random() - 0.5) * 44,
          -2 + Math.random() * 6,
          -34 + Math.random() * 34,
          0.9 + Math.random() * 0.7,
          true
        );
        l.userData.vy = 0.8 + Math.random() * 0.7;
      }
      spawnBurstAt(new THREE.Vector3(8, 11, -20), 0xffd18a, low ? 14 : 26);
    },
    destroy() {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      if (ro) ro.disconnect();
      disposeThreeScene(scene, renderer);
      try {
        renderer.forceContextLoss?.();
      } catch {}
      if (renderer.domElement?.parentNode === hostEl) hostEl.removeChild(renderer.domElement);
    },
  };
}
