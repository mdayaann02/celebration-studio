// src/viewer/templates/paigaamBloomThreeEngine.js
// Single-Stage Persistent Three.js PBR Engine for "Paigaam Bloom · 3D Realistic Romance Birthday"
// Stays mounted across all 12 acts with ACESFilmicToneMapping, sRGB, DPR <= 2, smooth camera/fog lerping, and full disposal.

import * as THREE from 'three';
import { detectDeviceTier, getOptimalPixelRatio, disposeThreeScene } from './threePerf.js';

function createSoftGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.32, 'rgba(255,244,228,0.72)');
  grad.addColorStop(0.7, 'rgba(255,214,224,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRosePetalTexture() {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0, '#7c112b');
  grad.addColorStop(0.38, '#b82548');
  grad.addColorStop(0.78, '#e35c7b');
  grad.addColorStop(1, '#ffd5df');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle botanical petal veining
  ctx.strokeStyle = 'rgba(255, 224, 232, 0.22)';
  ctx.lineWidth = 1.2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(w / 2, h);
    ctx.quadraticCurveTo(w / 2 + i * 10, h * 0.45, w / 2 + i * 18, 6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCurvedPetalGeometry(width = 0.56, height = 0.72, curlDepth = 0.16) {
  const geo = new THREE.PlaneGeometry(width, height, 6, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ny = (y + height / 2) / height; // 0 bottom .. 1 tip
    const nx = x / (width / 2); // -1..1
    const pinch = Math.sin(ny * Math.PI * 0.85) * (0.65 + ny * 0.55);
    pos.setX(i, x * pinch);
    const cupZ = Math.sin(ny * Math.PI) * curlDepth - Math.abs(nx) * nx * 0.02 - (nx * nx) * curlDepth * 0.55;
    pos.setZ(i, cupZ + Math.pow(ny, 2.2) * -curlDepth * 0.7);
  }
  geo.translate(0, height * 0.42, 0);
  geo.computeVertexNormals();
  return geo;
}

function createHeartShape(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.52 * scale);
  shape.bezierCurveTo(0.62 * scale, -0.14 * scale, 0.78 * scale, 0.48 * scale, 0.36 * scale, 0.58 * scale);
  shape.bezierCurveTo(0.14 * scale, 0.63 * scale, 0.02 * scale, 0.42 * scale, 0, 0.32 * scale);
  shape.bezierCurveTo(-0.02 * scale, 0.42 * scale, -0.14 * scale, 0.63 * scale, -0.36 * scale, 0.58 * scale);
  shape.bezierCurveTo(-0.78 * scale, 0.48 * scale, -0.62 * scale, -0.14 * scale, 0, -0.52 * scale);
  return shape;
}

function createFallbackCardTexture(label = 'Memory', idx = 0) {
  const w = 256;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#fffcf7';
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(16, 16, w - 16, h - 64);
  const stops = [
    ['#d94670', '#f4a261'],
    ['#8b5cf6', '#ec4899'],
    ['#be185d', '#fbbf24'],
    ['#0f172a', '#c59b5f']
  ][idx % 4];
  g.addColorStop(0, stops[0]);
  g.addColorStop(1, stops[1]);
  ctx.fillStyle = g;
  ctx.fillRect(16, 16, w - 32, h - 76);
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(label).slice(0, 20), w / 2, h - 28);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const ACT_ENV_PRESETS = [
  // Act I: Secret Passcode Locket Gate (Deep Twilight Bokeh)
  { bg: 0x16091e, fog: 0x16091e, fogD: 0.045, key: 0xffd2b8, keyI: 1.5, rim: 0xf472b6, cam: [0, 0.25, 6.2], look: [0, 0.1, 0], candle: 0.0 },
  // Act II: Velvet Rose Bloom Reveal (Warm Sunrise Cream-Rose)
  { bg: 0x2d1020, fog: 0x2d1020, fogD: 0.042, key: 0xffe4d6, keyI: 1.7, rim: 0xfda4af, cam: [0, 0.75, 4.9], look: [0, 0.25, 0], candle: 0.2 },
  // Act III: Cupid's Bow & Rose-Quartz Heart
  { bg: 0x210d1b, fog: 0x210d1b, fogD: 0.04, key: 0xffe1ec, keyI: 1.8, rim: 0xfbbf24, cam: [0, 0.2, 5.8], look: [0, 0.15, 0], candle: 0.1 },
  // Act IV: The Blooming Heart Tree
  { bg: 0x2a1424, fog: 0x2a1424, fogD: 0.036, key: 0xffd8c2, keyI: 1.65, rim: 0xf9a8d4, cam: [0, 1.35, 7.2], look: [0, 1.15, 0], candle: 0.15 },
  // Act V: Written in the Stars (Deep Plum-Midnight)
  { bg: 0x10081c, fog: 0x10081c, fogD: 0.025, key: 0xfde68a, keyI: 1.5, rim: 0xc084fc, cam: [0, 0.4, 8.6], look: [0, 0.2, 0], candle: 0.0 },
  // Act VI: Soundtrack of Us & Reasons (Vinyl Stage)
  { bg: 0x180a22, fog: 0x180a22, fogD: 0.04, key: 0xfbcfe8, keyI: 1.55, rim: 0xf59e0b, cam: [0, 1.1, 5.6], look: [0, 0, 0], candle: 0.2 },
  // Act VII: Birthday Paigaam Envelope (Warm Candlelight)
  { bg: 0x211118, fog: 0x211118, fogD: 0.044, key: 0xffd29d, keyI: 1.35, rim: 0xf59e0b, cam: [0, 0.2, 6.2], look: [0, 0.1, 0], candle: 1.8 },
  // Act VIII: 3D Polaroid Orbit & Scrapbook
  { bg: 0x1e0e1e, fog: 0x1e0e1e, fogD: 0.035, key: 0xffe8d6, keyI: 1.65, rim: 0xf472b6, cam: [0, 0.55, 7.0], look: [0, 0.15, 0], candle: 0.4 },
  // Act IX: Moonlight Firefly Bridge
  { bg: 0x091124, fog: 0x091124, fogD: 0.038, key: 0xc7d2fe, keyI: 1.2, rim: 0xfbbf24, cam: [0, 1.55, 6.8], look: [0, 0.5, -5.0], candle: 1.35 },
  // Act X: Twilight Sky Lanterns (True Deep Midnight-Indigo #070b21)
  { bg: 0x070b21, fog: 0x070b21, fogD: 0.028, key: 0xffd28a, keyI: 1.15, rim: 0xfb923c, cam: [0, 0.5, 8.4], look: [0, 1.2, 0], candle: 1.75 },
  // Act XI: 3D Birthday Wish Cake & Candle Blowout
  { bg: 0x1f0d1c, fog: 0x1f0d1c, fogD: 0.04, key: 0xffe2be, keyI: 1.55, rim: 0xfda4af, cam: [0, 1.25, 5.5], look: [0, 0.45, 0], candle: 2.0 },
  // Act XII: Treaty of Eternal Devotion & Finale
  { bg: 0x26101e, fog: 0x26101e, fogD: 0.036, key: 0xffe6cc, keyI: 1.7, rim: 0xfbbf24, cam: [0, 0.35, 6.8], look: [0, 0.1, 0], candle: 0.85 }
];

export function createPaigaamBloomThreeEngine(hostEl) {
  if (!hostEl) {
    return {
      isFallback: true,
      setAct() {},
      bumpLocketKey() {},
      setRoseUnfurl() {},
      setBowTension() {},
      launchCupidArrow() {},
      showerTreePetals() {},
      focusStar() {},
      alignStarsAndWarp() {},
      spinPolaroidOrbit() {},
      setBridgeStep() {},
      spawnLanternAtNdc() {},
      releaseLanternBatch() {},
      blowOutCakeCandles() {},
      setPhotos() {},
      triggerBurst() {},
      dispose() {}
    };
  }

  const tier = detectDeviceTier();
  const lowDetail = tier === 'low';
  const reducedMotion = Boolean(
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !lowDetail,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch {
    return {
      isFallback: true,
      setAct() {},
      bumpLocketKey() {},
      setRoseUnfurl() {},
      setBowTension() {},
      launchCupidArrow() {},
      showerTreePetals() {},
      focusStar() {},
      alignStarsAndWarp() {},
      spinPolaroidOrbit() {},
      setBridgeStep() {},
      spawnLanternAtNdc() {},
      releaseLanternBatch() {},
      blowOutCakeCandles() {},
      setPhotos() {},
      triggerBurst() {},
      dispose() {}
    };
  }

  const width = hostEl.clientWidth || window.innerWidth;
  const height = Math.max(1, hostEl.clientHeight || window.innerHeight);
  renderer.setPixelRatio(Math.min(getOptimalPixelRatio(tier), 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
  hostEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(ACT_ENV_PRESETS[0].bg);
  const targetBgColor = new THREE.Color(ACT_ENV_PRESETS[0].bg);
  scene.background = bgColor;
  const fog = new THREE.FogExp2(ACT_ENV_PRESETS[0].fog, ACT_ENV_PRESETS[0].fogD);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);
  camera.position.set(...ACT_ENV_PRESETS[0].cam);
  const camTarget = new THREE.Vector3(...ACT_ENV_PRESETS[0].cam);
  const lookCurrent = new THREE.Vector3(...ACT_ENV_PRESETS[0].look);
  const lookTarget = new THREE.Vector3(...ACT_ENV_PRESETS[0].look);

  // Dynamic studio PBR lights
  const hemiLight = new THREE.HemisphereLight(0xfff5f8, 0x26121e, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(ACT_ENV_PRESETS[0].key, ACT_ENV_PRESETS[0].keyI);
  keyLight.position.set(4.5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(ACT_ENV_PRESETS[0].rim, 1.15);
  rimLight.position.set(-5, 3, -5);
  scene.add(rimLight);

  const candleLight = new THREE.PointLight(0xffb454, 0, 18);
  candleLight.position.set(0, 1.4, 2.2);
  scene.add(candleLight);

  // Shared procedural PBR textures & materials
  const glowTex = createSoftGlowTexture();
  const petalTex = createRosePetalTexture();

  const roseGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6b18a,
    metalness: 0.85,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14
  });

  const brightGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4ca6c,
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 0.9
  });

  const roseQuartzMat = new THREE.MeshPhysicalMaterial({
    color: 0xf47296,
    emissive: 0x6b102d,
    emissiveIntensity: 0.25,
    metalness: 0.12,
    roughness: 0.14,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.92
  });

  const petalMat = new THREE.MeshStandardMaterial({
    map: petalTex,
    roughness: 0.48,
    metalness: 0.04,
    side: THREE.DoubleSide
  });

  // Ambient stardust backdrop (persistent across acts)
  const dustCount = lowDetail ? 120 : 240;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount * 2);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 26;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    dustPos[i * 3 + 2] = -14 + Math.random() * 18;
    dustSeeds[i * 2] = Math.random() * Math.PI * 2;
    dustSeeds[i * 2 + 1] = 0.18 + Math.random() * 0.42;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xffe4c4,
    map: glowTex,
    size: 0.24,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // Shared 3D stardust burst system
  const burstParticles = [];
  const burstGeo = new THREE.SphereGeometry(0.055, 8, 8);
  function triggerBurst(x = 0, y = 0.2, z = 0.5, count = 24, hex = 0xf4ca6c) {
    const n = lowDetail ? Math.min(14, count) : count;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(
        burstGeo,
        new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1 })
      );
      m.position.set(x, y, z);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = 2.0 + Math.random() * 3.8;
      scene.add(m);
      burstParticles.push({
        mesh: m,
        vx: Math.sin(phi) * Math.cos(theta) * spd,
        vy: Math.cos(phi) * spd + 1.2,
        vz: Math.sin(phi) * Math.sin(theta) * spd,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.6
      });
    }
  }

  // =========================================================================
  // ACT GROUPS (Pre-built cleanly in one persistent scene)
  // =========================================================================
  const actGroups = Array.from({ length: 12 }, () => {
    const g = new THREE.Group();
    g.visible = false;
    scene.add(g);
    return g;
  });

  // --- ACT I: Brushed Rose-Gold Heart Locket & Rotating Gold Rings ---
  const locketGroup = actGroups[0];
  const locketCore = new THREE.Group();
  const locketHeart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createHeartShape(1.15), {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.08,
      bevelThickness: 0.08
    }),
    roseGoldMat
  );
  locketHeart.geometry.center();
  const lockRingA = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.032, 12, 48), brightGoldMat);
  const lockRingB = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.024, 12, 54), roseGoldMat);
  lockRingB.rotation.x = Math.PI / 3;
  locketCore.add(locketHeart, lockRingA, lockRingB);
  locketCore.position.y = 0.55;
  locketGroup.add(locketCore);
  let locketSpinImpulse = 0;

  // --- ACT II: 28-Petal Curled Damask 3D Rose ---
  const roseGroup = actGroups[1];
  const damaskRose = new THREE.Group();
  const sharedPetalGeo = createCurvedPetalGeometry(0.62, 0.85, 0.2);
  const damaskPetals = [];
  const totalDamaskPetals = 28;
  for (let i = 0; i < totalDamaskPetals; i++) {
    const layer = i < 6 ? 0 : i < 14 ? 1 : i < 22 ? 2 : 3;
    const angle = i * 2.39996; // golden angle phyllotaxis
    const holder = new THREE.Group();
    holder.rotation.y = angle;
    const pMesh = new THREE.Mesh(sharedPetalGeo, petalMat);
    const sc = 0.55 + layer * 0.22;
    pMesh.scale.set(sc, sc, sc);
    pMesh.position.z = 0.08 + layer * 0.08;
    const closedTilt = 0.14 + layer * 0.11;
    const openTilt = 0.38 + layer * 0.34;
    pMesh.rotation.x = closedTilt;
    holder.add(pMesh);
    damaskRose.add(holder);
    damaskPetals.push({ mesh: pMesh, closedTilt, openTilt, phase: i * 0.35 });
  }
  const roseCalyx = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.45, 10),
    new THREE.MeshStandardMaterial({ color: 0x2d5a3b, roughness: 0.72 })
  );
  roseCalyx.rotation.x = Math.PI;
  roseCalyx.position.y = -0.22;
  damaskRose.add(roseCalyx);
  damaskRose.position.set(0, 0.55, 0);
  damaskRose.rotation.x = 0.28;
  roseGroup.add(damaskRose);
  let roseUnfurlTarget = 0.15;
  let roseUnfurlCurrent = 0.15;

  // --- ACT III: Cupid's Rose-Quartz Heart, Gold Halo & Golden Arrow ---
  const cupidGroup = actGroups[2];
  const quartzHeart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createHeartShape(1.32), {
      depth: 0.32,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.12,
      bevelThickness: 0.12
    }),
    roseQuartzMat
  );
  quartzHeart.geometry.center();
  quartzHeart.position.set(0, 0.4, 0);
  const cupidHalo = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.045, 14, 56), brightGoldMat);
  cupidHalo.position.set(0, 0.4, -0.15);

  const arrowGroup = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.2, 10), brightGoldMat);
  shaft.rotation.z = Math.PI / 2;
  const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 12), roseGoldMat);
  arrowTip.rotation.z = -Math.PI / 2;
  arrowTip.position.x = 1.18;
  arrowGroup.add(shaft, arrowTip);
  arrowGroup.position.set(-4.2, 0.4, 0.8);
  arrowGroup.rotation.z = 0.06;

  const shockRingMat = new THREE.MeshBasicMaterial({ color: 0xf4ca6c, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.4, 32), shockRingMat);
  shockRing.position.set(0, 0.4, 0.4);
  cupidGroup.add(quartzHeart, cupidHalo, arrowGroup, shockRing);
  let bowTension = 0;
  let arrowFlying = false;
  let arrowProgress = 0;
  let shockPulse = 0;

  // --- ACT IV: Blooming Heart Tree (120+ Curled 3D Petals) ---
  const treeGroup = actGroups[3];
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b2e26, roughness: 0.88 });
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.35, 0),
    new THREE.Vector3(-0.12, -0.2, 0.08),
    new THREE.Vector3(0.06, 0.75, -0.05),
    new THREE.Vector3(0, 1.45, 0)
  ]);
  const trunkMesh = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 18, 0.24, 10, false), trunkMat);
  treeGroup.add(trunkMesh);
  [[-0.85, 1.55, 0.2, 0.55], [0.9, 1.65, -0.15, -0.58], [0, 2.05, 0.4, 0.15]].forEach(([bx, by, bz, rz]) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.35, 8), trunkMat);
    br.position.set(bx * 0.5, by - 0.3, bz * 0.5);
    br.rotation.z = rz;
    treeGroup.add(br);
  });

  const treePetalCount = lowDetail ? 90 : 140;
  const canopyPetals = [];
  for (let i = 0; i < treePetalCount; i++) {
    const pm = new THREE.Mesh(sharedPetalGeo, petalMat);
    const t = Math.random() * Math.PI * 2;
    // Heart-silhouette canopy distribution
    const hx = 16 * Math.pow(Math.sin(t), 3) * 0.14;
    const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.12;
    const scatter = 0.45 + Math.random() * 0.65;
    pm.position.set(hx * scatter, 1.95 + hy * scatter, (Math.random() - 0.5) * 1.6);
    pm.rotation.set(Math.random() * 1.4, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 1.2);
    pm.scale.setScalar(0.35 + Math.random() * 0.34);
    treeGroup.add(pm);
    canopyPetals.push({ mesh: pm, basePos: pm.position.clone(), phase: Math.random() * Math.PI * 2 });
  }
  const driftingTreePetals = [];

  // --- ACT V: Written in the Stars (3D Constellation Flythrough) ---
  const constellationGroup = actGroups[4];
  const starCoords = [
    new THREE.Vector3(-2.6, 1.35, 0.4),
    new THREE.Vector3(-1.15, 0.4, -0.8),
    new THREE.Vector3(0.1, 1.65, -0.2),
    new THREE.Vector3(1.5, 0.55, 0.5),
    new THREE.Vector3(2.75, 1.45, -0.4)
  ];
  const starGeo = new THREE.OctahedronGeometry(0.26, 0);
  const starMeshes = [];
  const starHaloMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xfde68a, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending });
  starCoords.forEach((pos, idx) => {
    const sm = new THREE.Mesh(
      starGeo,
      new THREE.MeshPhysicalMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.75, metalness: 0.6, roughness: 0.18 })
    );
    sm.position.copy(pos);
    const halo = new THREE.Sprite(starHaloMat);
    halo.scale.set(1.5, 1.5, 1);
    sm.add(halo);
    constellationGroup.add(sm);
    starMeshes.push({ mesh: sm, idx });
  });
  const linePos = new Float32Array((starCoords.length - 1) * 6);
  for (let i = 0; i < starCoords.length - 1; i++) {
    linePos[i * 6] = starCoords[i].x;
    linePos[i * 6 + 1] = starCoords[i].y;
    linePos[i * 6 + 2] = starCoords[i].z;
    linePos[i * 6 + 3] = starCoords[i + 1].x;
    linePos[i * 6 + 4] = starCoords[i + 1].y;
    linePos[i * 6 + 5] = starCoords[i + 1].z;
  }
  const constLineGeo = new THREE.BufferGeometry();
  constLineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const constellationLines = new THREE.LineSegments(
    constLineGeo,
    new THREE.LineBasicMaterial({ color: 0xf4ca6c, transparent: true, opacity: 0.65 })
  );
  constellationGroup.add(constellationLines);
  let warpIntensity = 0;

  // --- ACT VI: 3D Glossy Vinyl Record + Visualizer Rings ---
  const vinylGroup = actGroups[5];
  const vinylMesh = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.45, 0.06, 48),
    new THREE.MeshPhysicalMaterial({ color: 0x16121b, metalness: 0.35, roughness: 0.16, clearcoat: 1.0 })
  );
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 32), roseGoldMat);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 14), brightGoldMat);
  vinylMesh.add(disc, label, spindle);
  vinylMesh.rotation.x = 0.62;
  vinylMesh.position.y = 0.35;
  const vizRings = [1.8, 2.25, 2.7].map((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.022, 10, 56),
      new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xf472b6 : 0xf4ca6c, transparent: true, opacity: 0.42 })
    );
    ring.rotation.x = 0.62 + Math.PI / 2;
    ring.position.y = 0.35;
    vinylGroup.add(ring);
    return ring;
  });
  vinylGroup.add(vinylMesh);

  // --- ACT VII: Candlelight Bokeh Glow behind Paigaam Envelope ---
  const candleBackdropGroup = actGroups[6];
  const candlePillars = [-2.2, 2.2].map((cx) => {
    const pillar = new THREE.Group();
    const wax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.65 })
    );
    const fl = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.26, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.94 })
    );
    fl.position.y = 0.56;
    pillar.add(wax, fl);
    pillar.position.set(cx, -0.5, 0.6);
    candleBackdropGroup.add(pillar);
    return fl;
  });

  // --- ACT VIII: Drag-to-Spin 3D Polaroid Orbit Ring ---
  const orbitGroup = actGroups[7];
  const polaroidRing = new THREE.Group();
  polaroidRing.position.y = 0.35;
  orbitGroup.add(polaroidRing);
  const orbitFrames = [];
  const frameBackingMat = new THREE.MeshStandardMaterial({ color: 0xfffcf5, roughness: 0.5 });
  const orbitRadius = 2.8;
  for (let i = 0; i < 6; i++) {
    const card = new THREE.Group();
    const ang = (i / 6) * Math.PI * 2;
    card.position.set(Math.sin(ang) * orbitRadius, Math.sin(i * 1.4) * 0.25, Math.cos(ang) * orbitRadius);
    card.lookAt(0, card.position.y, 0);
    card.rotateY(Math.PI);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.42, 0.04), frameBackingMat);
    const tex = createFallbackCardTexture(`Memory 0${i + 1}`, i);
    const photoMat = new THREE.MeshBasicMaterial({ map: tex });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.06), photoMat);
    face.position.set(0, 0.08, 0.025);
    card.add(back, face);
    polaroidRing.add(card);
    orbitFrames.push({ card, photoMat, fallbackTex: tex });
  }
  let orbitAngle = 0;
  let orbitVel = 0.22;

  // --- ACT IX: Moonlight Firefly Bridge over Vertex-Rippling Water ---
  const bridgeGroup = actGroups[8];
  const waterGeo = new THREE.PlaneGeometry(36, 40, lowDetail ? 24 : 36, lowDetail ? 24 : 36);
  waterGeo.rotateX(-Math.PI / 2);
  const waterOrigY = new Float32Array(waterGeo.attributes.position.count);
  for (let i = 0; i < waterGeo.attributes.position.count; i++) {
    waterOrigY[i] = waterGeo.attributes.position.getY(i);
  }
  const waterMesh = new THREE.Mesh(
    waterGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0x0b1f3f,
      emissive: 0x071326,
      metalness: 0.55,
      roughness: 0.16,
      clearcoat: 0.9
    })
  );
  waterMesh.position.set(0, -0.5, -10);
  bridgeGroup.add(waterMesh);

  const plankMat = new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.85 });
  for (let p = 0; p < 18; p++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.72), plankMat);
    plank.position.set(0, 0.02, 4.5 - p * 0.9);
    bridgeGroup.add(plank);
  }
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xfff5d6 })
  );
  moonMesh.position.set(0, 5.2, -26);
  bridgeGroup.add(moonMesh);

  // Brass bridge lamps
  [-1.05, 1.05].forEach((lx) => {
    [-1, -5, -9].forEach((lz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.35, 8), brightGoldMat);
      post.position.set(lx, 0.7, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
      bulb.position.set(lx, 1.42, lz);
      bridgeGroup.add(post, bulb);
    });
  });

  // Pointer-reactive golden fireflies
  const fireflyCount = 42;
  const ffPos = new Float32Array(fireflyCount * 3);
  const ffSeeds = new Float32Array(fireflyCount * 2);
  for (let i = 0; i < fireflyCount; i++) {
    ffPos[i * 3] = (Math.random() - 0.5) * 7;
    ffPos[i * 3 + 1] = 0.4 + Math.random() * 2.4;
    ffPos[i * 3 + 2] = 3 - Math.random() * 14;
    ffSeeds[i * 2] = Math.random() * Math.PI * 2;
    ffSeeds[i * 2 + 1] = 0.6 + Math.random() * 0.9;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const fireflyPoints = new THREE.Points(
    ffGeo,
    new THREE.PointsMaterial({ color: 0xfde047, map: glowTex, size: 0.28, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  bridgeGroup.add(fireflyPoints);
  let bridgeStepDepth = 0;

  // --- ACT X: Twilight Sky Lanterns (Deep Midnight Indigo) ---
  const lanternGroup = actGroups[9];
  const lanternShellGeo = new THREE.CylinderGeometry(0.32, 0.22, 0.56, 8);
  const lanternRimGeo = new THREE.TorusGeometry(0.22, 0.02, 6, 14);
  const lanternItems = [];
  function spawnSkyLantern(x = (Math.random() - 0.5) * 10, y = -2.8, z = -2 - Math.random() * 7) {
    if (lanternItems.length > 36) {
      const oldest = lanternItems.shift();
      lanternGroup.remove(oldest.group);
    }
    const g = new THREE.Group();
    const shell = new THREE.Mesh(
      lanternShellGeo,
      new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.92 })
    );
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff5d6 })
    );
    core.position.y = -0.14;
    const rim = new THREE.Mesh(lanternRimGeo, roseGoldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.28;
    g.add(shell, core, rim);
    g.position.set(x, y, z);
    lanternGroup.add(g);
    lanternItems.push({ group: g, spd: 0.45 + Math.random() * 0.55, sway: (Math.random() - 0.5) * 0.4, phase: Math.random() * Math.PI * 2 });
  }
  for (let i = 0; i < 8; i++) {
    spawnSkyLantern((Math.random() - 0.5) * 11, -1.5 + Math.random() * 5.2, -2 - Math.random() * 7);
  }

  // --- ACT XI: 3D Two-Tier Buttercream & Rose-Gold Birthday Cake (5 Candles) ---
  const cakeGroup = actGroups[10];
  const cakeTurntable = new THREE.Group();
  const buttercreamMat = new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 0.52, metalness: 0.04 });
  const tierBottom = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.42, 0.78, 36), buttercreamMat);
  tierBottom.position.y = 0.05;
  const tierTop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.98, 0.65, 36), buttercreamMat);
  tierTop.position.y = 0.75;
  const goldCollar = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.045, 10, 48), brightGoldMat);
  goldCollar.rotation.x = Math.PI / 2;
  goldCollar.position.y = -0.32;
  const pinkCollar = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.038, 10, 42), roseGoldMat);
  pinkCollar.rotation.x = Math.PI / 2;
  pinkCollar.position.y = 0.44;
  cakeTurntable.add(tierBottom, tierTop, goldCollar, pinkCollar);

  const cakeFlames = [];
  let cakeCandlesLit = true;
  for (let c = 0; c < 5; c++) {
    const a = (c / 5) * Math.PI * 2;
    const cx = Math.cos(a) * 0.52;
    const cz = Math.sin(a) * 0.52;
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.44, 12),
      new THREE.MeshStandardMaterial({ color: c % 2 === 0 ? 0xf9a8d4 : 0xfef3c7, roughness: 0.4 })
    );
    stick.position.set(cx, 1.28, cz);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.062, 0.2, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd269, transparent: true, opacity: 0.95 })
    );
    flame.position.set(cx, 1.58, cz);
    cakeTurntable.add(stick, flame);
    cakeFlames.push({ flame, phase: c * 1.1 });
  }
  cakeGroup.add(cakeTurntable);

  // --- ACT XII: Treaty Dawn Aurora Petals ---
  const finaleGroup = actGroups[11];
  const finalePetals = [];
  for (let i = 0; i < 24; i++) {
    const fp = new THREE.Mesh(sharedPetalGeo, petalMat);
    fp.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6, -2 + Math.random() * 3);
    fp.scale.setScalar(0.32 + Math.random() * 0.25);
    finaleGroup.add(fp);
    finalePetals.push({ mesh: fp, spd: 0.35 + Math.random() * 0.35, phase: Math.random() * Math.PI * 2 });
  }

  let currentAct = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let disposed = false;
  let rafId = 0;
  let lastNow = performance.now();
  const targetKeyColor = new THREE.Color(ACT_ENV_PRESETS[0].key);
  const targetRimColor = new THREE.Color(ACT_ENV_PRESETS[0].rim);

  function setAct(actIdx) {
    const idx = Math.max(0, Math.min(11, Number(actIdx) || 0));
    currentAct = idx;
    actGroups.forEach((g, i) => {
      g.visible = i === idx;
    });
    const preset = ACT_ENV_PRESETS[idx];
    targetBgColor.setHex(preset.bg);
    targetKeyColor.setHex(preset.key);
    targetRimColor.setHex(preset.rim);
    camTarget.set(preset.cam[0], preset.cam[1], preset.cam[2]);
    lookTarget.set(preset.look[0], preset.look[1], preset.look[2]);
    if (idx === 8) {
      camTarget.z = Math.max(1.8, preset.cam[2] - bridgeStepDepth * 1.35);
      lookTarget.z = preset.look[2] - bridgeStepDepth * 1.35;
    }
  }
  setAct(0);

  const onPointerMove = (e) => {
    pointerX = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1) * 0.45;
    pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1) * 0.28;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onResize = () => {
    if (disposed) return;
    const nw = hostEl.clientWidth || window.innerWidth;
    const nh = Math.max(1, hostEl.clientHeight || window.innerHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(getOptimalPixelRatio(tier), 2));
    renderer.setSize(nw, nh, false);
  };
  window.addEventListener('resize', onResize);

  const onVisibilityChange = () => {
    if (!document.hidden && !disposed) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  function tick(now) {
    if (disposed || document.hidden) return;
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const t = now * 0.001;

    const damp = reducedMotion ? 1 : (1 - Math.exp(-4.2 * dt));
    const preset = ACT_ENV_PRESETS[currentAct];

    smoothPointerX = THREE.MathUtils.lerp(smoothPointerX, pointerX, damp);
    smoothPointerY = THREE.MathUtils.lerp(smoothPointerY, pointerY, damp);
    bgColor.lerp(targetBgColor, damp);
    fog.color.copy(bgColor);
    fog.density = THREE.MathUtils.lerp(fog.density, preset.fogD, damp);
    keyLight.color.lerp(targetKeyColor, damp);
    keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, preset.keyI, damp);
    rimLight.color.lerp(targetRimColor, damp);

    const flicker = reducedMotion ? 1 : (0.9 + Math.sin(t * 10.5) * 0.1 + Math.cos(t * 16.2) * 0.06);
    const candleBase = (currentAct === 10 && !cakeCandlesLit) ? 0.2 : preset.candle;
    candleLight.intensity = THREE.MathUtils.lerp(candleLight.intensity, candleBase * flicker, damp);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTarget.x + smoothPointerX, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTarget.y + smoothPointerY, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTarget.z, damp);
    lookCurrent.lerp(lookTarget, damp);
    camera.lookAt(lookCurrent);

    // Ambient stardust & Act V Warp
    warpIntensity = Math.max(0, warpIntensity - dt * 0.85);
    const dArr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      const ph = dustSeeds[i * 2];
      const sp = dustSeeds[i * 2 + 1];
      if (warpIntensity > 0.05) {
        dArr[i * 3 + 2] += (18 * warpIntensity) * dt;
        if (dArr[i * 3 + 2] > 5) dArr[i * 3 + 2] = -20;
      } else if (!reducedMotion) {
        dArr[i * 3 + 1] += sp * 0.45 * dt;
        dArr[i * 3] += Math.sin(t * 0.7 + ph) * 0.22 * dt;
        if (dArr[i * 3 + 1] > 8) dArr[i * 3 + 1] = -8;
      }
    }
    dustGeo.attributes.position.needsUpdate = true;

    // Shared starbursts
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        scene.remove(b.mesh);
        b.mesh.material.dispose();
        burstParticles.splice(i, 1);
        continue;
      }
      b.vy -= 4.2 * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.mesh.material.opacity = Math.max(0, 1 - b.life / b.maxLife);
    }

    // Per-Act Animations
    if (currentAct === 0) {
      locketSpinImpulse = Math.max(0, locketSpinImpulse - dt * 2.5);
      locketCore.rotation.y += dt * (0.55 + locketSpinImpulse * 5.0);
      lockRingA.rotation.z += dt * 0.45;
      lockRingB.rotation.y -= dt * 0.65;
    } else if (currentAct === 1) {
      roseUnfurlCurrent = THREE.MathUtils.lerp(roseUnfurlCurrent, roseUnfurlTarget, damp * 1.4);
      damaskRose.rotation.y += dt * 0.28;
      for (let i = 0; i < damaskPetals.length; i++) {
        const dp = damaskPetals[i];
        dp.mesh.rotation.x = THREE.MathUtils.lerp(dp.closedTilt, dp.openTilt, roseUnfurlCurrent) + Math.sin(t * 1.5 + dp.phase) * 0.025;
      }
    } else if (currentAct === 2) {
      const beat = 1 + Math.sin(t * 2.8) * 0.045 + bowTension * 0.08;
      quartzHeart.scale.setScalar(beat);
      quartzHeart.rotation.y = Math.sin(t * 0.8) * 0.35;
      cupidHalo.rotation.z += dt * 0.4;
      if (arrowFlying) {
        arrowProgress += dt * 2.7;
        arrowGroup.position.x = THREE.MathUtils.lerp(-4.2, 0.2, Math.min(1, arrowProgress));
        if (arrowProgress >= 1) {
          arrowFlying = false;
          shockPulse = 1;
          triggerBurst(0, 0.4, 0.5, 32, 0xf4ca6c);
        }
      } else {
        arrowGroup.position.x = -3.2 - bowTension * 1.4;
      }
      if (shockPulse > 0.01) {
        shockPulse = Math.max(0, shockPulse - dt * 1.6);
        const s = 1 + (1 - shockPulse) * 6;
        shockRing.scale.setScalar(s);
        shockRingMat.opacity = shockPulse * 0.85;
      } else {
        shockRingMat.opacity = 0;
      }
    } else if (currentAct === 3) {
      treeGroup.rotation.y = Math.sin(t * 0.25) * 0.12;
      for (let i = 0; i < canopyPetals.length; i++) {
        const cp = canopyPetals[i];
        cp.mesh.position.y = cp.basePos.y + Math.sin(t * 1.8 + cp.phase) * 0.04;
      }
      for (let i = driftingTreePetals.length - 1; i >= 0; i--) {
        const dp = driftingTreePetals[i];
        dp.life += dt;
        dp.mesh.position.y -= dp.vy * dt;
        dp.mesh.position.x += Math.sin(t * 2.5 + dp.phase) * 0.4 * dt;
        dp.mesh.rotation.z += dt * 1.6;
        if (dp.life > 3.5 || dp.mesh.position.y < -1.8) {
          treeGroup.remove(dp.mesh);
          driftingTreePetals.splice(i, 1);
        }
      }
    } else if (currentAct === 4) {
      for (let i = 0; i < starMeshes.length; i++) {
        starMeshes[i].mesh.rotation.y += dt * 0.9;
        starMeshes[i].mesh.rotation.x += dt * 0.4;
      }
    } else if (currentAct === 5) {
      vinylMesh.rotation.y -= dt * 1.35;
      vizRings.forEach((ring, idx) => {
        const s = 1 + Math.sin(t * 3.2 - idx * 0.9) * 0.06;
        ring.scale.setScalar(s);
      });
    } else if (currentAct === 6) {
      candlePillars.forEach((fl, idx) => {
        fl.scale.set(1, 0.9 + Math.sin(t * 11 + idx) * 0.14, 1);
      });
    } else if (currentAct === 7) {
      orbitAngle += orbitVel * dt;
      orbitVel = THREE.MathUtils.lerp(orbitVel, 0.2, dt * 1.4);
      polaroidRing.rotation.y = orbitAngle;
    } else if (currentAct === 8) {
      const wPos = waterGeo.attributes.position;
      for (let i = 0; i < wPos.count; i++) {
        const wx = wPos.getX(i);
        const wz = wPos.getZ(i);
        wPos.setY(i, waterOrigY[i] + Math.sin(wx * 0.65 + t * 1.8) * 0.08 + Math.cos(wz * 0.55 - t * 1.4) * 0.06);
      }
      wPos.needsUpdate = true;
      const fArr = ffGeo.attributes.position.array;
      for (let i = 0; i < fireflyCount; i++) {
        const ph = ffSeeds[i * 2];
        const sp = ffSeeds[i * 2 + 1];
        fArr[i * 3] += (Math.sin(t * sp + ph) * 0.35 + smoothPointerX * 0.4) * dt;
        fArr[i * 3 + 1] += Math.cos(t * 1.3 + ph) * 0.22 * dt;
      }
      ffGeo.attributes.position.needsUpdate = true;
    } else if (currentAct === 9) {
      for (let i = 0; i < lanternItems.length; i++) {
        const l = lanternItems[i];
        l.group.position.y += l.spd * dt;
        l.group.position.x += (l.sway + Math.sin(t * 0.9 + l.phase) * 0.2) * dt;
        l.group.rotation.y += dt * 0.25;
        if (l.group.position.y > 7.5) l.group.position.y = -3.2;
      }
    } else if (currentAct === 10) {
      cakeTurntable.rotation.y += dt * 0.42;
      cakeFlames.forEach((f) => {
        f.flame.visible = cakeCandlesLit;
        if (cakeCandlesLit) f.flame.scale.set(1, 0.88 + Math.sin(t * 12 + f.phase) * 0.16, 1);
      });
    } else if (currentAct === 11) {
      finalePetals.forEach((fp) => {
        fp.mesh.position.y += fp.spd * dt;
        fp.mesh.rotation.z += dt * 0.6;
        if (fp.mesh.position.y > 4.2) fp.mesh.position.y = -3.4;
      });
    }

    renderer.render(scene, camera);
  }
  if (!document.hidden) rafId = requestAnimationFrame(tick);

  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');

  return {
    isFallback: false,
    setAct,
    bumpLocketKey() {
      locketSpinImpulse = 1;
      triggerBurst(0, 0.55, 0.5, 10, 0xf4ca6c);
    },
    setRoseUnfurl(v) {
      roseUnfurlTarget = Math.max(0, Math.min(1, v));
      if (v >= 0.95) triggerBurst(0, 0.7, 0.4, 24, 0xf47296);
    },
    setBowTension(v) {
      bowTension = Math.max(0, Math.min(1, v));
    },
    launchCupidArrow() {
      arrowProgress = 0;
      arrowFlying = true;
      bowTension = 0;
    },
    showerTreePetals() {
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(sharedPetalGeo, petalMat);
        mesh.position.set((Math.random() - 0.5) * 3.5, 2.2 + Math.random() * 1.1, (Math.random() - 0.5) * 1.4);
        mesh.scale.setScalar(0.32 + Math.random() * 0.25);
        treeGroup.add(mesh);
        driftingTreePetals.push({ mesh, vy: 0.75 + Math.random() * 0.6, phase: Math.random() * 6, life: 0 });
      }
      triggerBurst(0, 1.8, 0.4, 14, 0xfda4af);
    },
    focusStar(idx) {
      const target = starCoords[idx % starCoords.length];
      if (!target) return;
      camTarget.set(target.x * 0.55, target.y * 0.5 + 0.3, 6.2);
      lookTarget.copy(target);
      triggerBurst(target.x, target.y, target.z, 14, 0xfde68a);
    },
    alignStarsAndWarp() {
      warpIntensity = 1.6;
      camTarget.set(0, 0.5, 3.2);
      triggerBurst(0, 0.8, 0, 32, 0xfde68a);
    },
    spinPolaroidOrbit(deltaVelocity = 1.6) {
      orbitVel = Math.max(-4.5, Math.min(4.5, deltaVelocity));
    },
    setBridgeStep(stepIdx = 0) {
      bridgeStepDepth = Math.max(0, Math.min(4, Number(stepIdx) || 0));
      if (currentAct === 8) {
        const preset = ACT_ENV_PRESETS[8];
        camTarget.z = Math.max(1.8, preset.cam[2] - bridgeStepDepth * 1.35);
        lookTarget.z = preset.look[2] - bridgeStepDepth * 1.35;
      }
      triggerBurst(0, 1.1, camTarget.z - 2.4, 14, 0xfde047);
    },
    spawnLanternAtNdc(nx = 0, ny = 0) {
      spawnSkyLantern(nx * 5.2, -1.8 + ny * 1.8, -2 - Math.random() * 5);
    },
    releaseLanternBatch(n = 6) {
      for (let i = 0; i < n; i++) {
        spawnSkyLantern((Math.random() - 0.5) * 9, -2.5 - Math.random() * 1.5, -2 - Math.random() * 6);
      }
      triggerBurst(0, 0.8, -1, 18, 0xffb347);
    },
    blowOutCakeCandles(lit = false) {
      cakeCandlesLit = Boolean(lit);
      if (!lit) {
        cakeFlames.forEach((f) => {
          triggerBurst(f.flame.position.x, f.flame.position.y, f.flame.position.z, 10, 0xf4ca6c);
        });
      }
    },
    setPhotos(urls = []) {
      const list = Array.isArray(urls) && urls.length ? urls : [];
      orbitFrames.forEach((frame, i) => {
        const url = list[i % Math.max(1, list.length)];
        if (!url) return;
        texLoader.load(
          url,
          (loadedTex) => {
            loadedTex.colorSpace = THREE.SRGBColorSpace;
            frame.photoMat.map = loadedTex;
            frame.photoMat.needsUpdate = true;
          },
          undefined,
          () => {}
        );
      });
    },
    triggerBurst,
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (glowTex) glowTex.dispose();
      if (petalTex) petalTex.dispose();
      orbitFrames.forEach((f) => {
        if (f.photoMat.map && f.photoMat.map !== f.fallbackTex) f.photoMat.map.dispose();
        f.fallbackTex?.dispose();
      });
      disposeThreeScene(scene, renderer);
      if (renderer.domElement.parentNode === hostEl) {
        hostEl.removeChild(renderer.domElement);
      }
    }
  };
}
