// src/viewer/templates/nikahThreeEngine.js
// Dedicated Three.js 3D Royal Mughal Courtyard & Dynamic Mashrabiya Doors Engine for Royal Nikah

import * as THREE from 'three';
import {
  detectDeviceTier,
  getOptimalPixelRatio,
  createAdaptiveFpsScaler,
  disposeThreeScene
} from './threePerf.js';

function createSoftBokehTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,238,185,0.78)');
  g.addColorStop(0.68, 'rgba(229,198,123,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPetalTexture() {
  const w = 96;
  const h = 96;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createLinearGradient(0, h, 0, 0);
  g.addColorStop(0, '#8c3b4a');
  g.addColorStop(0.45, '#d68a97');
  g.addColorStop(0.85, '#fce9e6');
  g.addColorStop(1, '#fffdf7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCurvedPetalGeometry(w = 0.28, h = 0.38, curl = 0.08) {
  const geo = new THREE.PlaneGeometry(w, h, 4, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ny = (y + h / 2) / h;
    const nx = x / (w / 2);
    const pinch = Math.sin(ny * Math.PI * 0.88) * (0.65 + ny * 0.5);
    pos.setX(i, x * pinch);
    const z = Math.sin(ny * Math.PI) * curl - (nx * nx) * curl * 0.5;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createMashrabiyaDoorTexture(isRight = false) {
  const w = 512;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Deep royal emerald wood gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#09241b');
  bg.addColorStop(0.5, '#123b2d');
  bg.addColorStop(1, '#071c15');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Girih 8-pointed star geometric lattice
  ctx.strokeStyle = 'rgba(229, 198, 123, 0.28)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let y = 32; y < h; y += step) {
    for (let x = 32; x < w; x += step) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.restore();
    }
  }

  // Outer carved gold frame
  ctx.strokeStyle = '#d9b15f';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = 'rgba(249, 236, 203, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(34, 34, w - 68, h - 68);

  // Half-Mehrab Mughal arch on the meeting edge
  const edgeX = isRight ? 0 : w;
  const dir = isRight ? 1 : -1;
  ctx.strokeStyle = '#e5c67b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(edgeX, 150);
  ctx.bezierCurveTo(edgeX + dir * 210, 175, edgeX + dir * 340, 260, edgeX + dir * 340, 390);
  ctx.lineTo(edgeX + dir * 340, h - 120);
  ctx.lineTo(edgeX, h - 120);
  ctx.stroke();

  // Inner subtle emerald glow inside arch
  ctx.fillStyle = 'rgba(229, 198, 123, 0.08)';
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBrassLantern(glowTex) {
  const group = new THREE.Group();

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9b15f,
    metalness: 0.85,
    roughness: 0.24
  });

  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfff3c4,
    transparent: true,
    opacity: 0.92
  });

  // Chain
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.3, 6), brassMat);
  chain.position.y = 0.65;
  group.add(chain);

  // Top dome cap
  const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 6), brassMat);
  topCap.position.y = -0.05;
  group.add(topCap);

  // Glowing glass core
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.34, 6), coreMat);
  glass.position.y = -0.32;
  group.add(glass);

  // Wireframe brass cage
  const cageMat = new THREE.MeshStandardMaterial({
    color: 0xc89b3c,
    metalness: 0.9,
    roughness: 0.2,
    wireframe: true
  });
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.36, 6, 2), cageMat);
  cage.position.y = -0.32;
  group.add(cage);

  // Bottom finial
  const botCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 6), brassMat);
  botCap.rotation.x = Math.PI;
  botCap.position.y = -0.58;
  group.add(botCap);

  // Halo sprite
  if (glowTex) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffdf8e,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sprite.scale.set(1.65, 1.65, 1);
    sprite.position.y = -0.32;
    group.add(sprite);
  }

  return group;
}

function createRubElHizbStar(size = 0.42, color = 0xe5c67b) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.35,
    metalness: 0.85,
    roughness: 0.22
  });
  const sqGeo = new THREE.BoxGeometry(size, size, size * 0.14);
  const sq1 = new THREE.Mesh(sqGeo, mat);
  const sq2 = new THREE.Mesh(sqGeo, mat);
  sq2.rotation.z = Math.PI / 4;
  group.add(sq1, sq2);
  return group;
}

function createMughalArchPillar(xPos, zPos, goldMat, stoneMat) {
  const group = new THREE.Group();
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.2, 12), stoneMat);
  col.position.set(xPos, 0, zPos);
  group.add(col);

  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 18), goldMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.set(xPos, 2.7, zPos);
  group.add(ringTop);

  const ringBot = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 18), goldMat);
  ringBot.rotation.x = Math.PI / 2;
  ringBot.position.set(xPos, -2.5, zPos);
  group.add(ringBot);

  return group;
}

const STAGE_PALETTES = [
  // Page 0: Deep Moonlit Emerald Courtyard
  { bg: 0x071d16, fog: 0x071d16, key: 0xffe4b2, fill: 0x1b5e47, camZ: 9.6, camY: 0.25, lookY: 0.15 },
  // Page 1: Warm Parchment & Emerald Twilight
  { bg: 0x0d2b22, fog: 0x0d2b22, key: 0xffeac2, fill: 0xc89b3c, camZ: 5.6, camY: 0.42, lookY: 0.35 },
  // Page 2: Royal Ceremonies Amber & Emerald
  { bg: 0x102826, fog: 0x102826, key: 0xffd99c, fill: 0x8c3b4a, camZ: 4.9, camY: 0.55, lookY: 0.25 },
  // Page 3: Starlit Moments Sapphire & Gold
  { bg: 0x0d1f30, fog: 0x0d1f30, key: 0xffe9c7, fill: 0xd9b15f, camZ: 4.4, camY: 0.65, lookY: 0.35 },
  // Page 4: Candlelit RSVP Warmth
  { bg: 0x0d2a23, fog: 0x0d2a23, key: 0xffe4b8, fill: 0x3d7a63, camZ: 5.1, camY: 0.45, lookY: 0.2 },
  // Page 5: Night Courtyard & Rising Dua Sky
  { bg: 0x061613, fog: 0x061613, key: 0xfff0cc, fill: 0xe5c67b, camZ: 5.8, camY: 0.85, lookY: 1.05 }
];

/**
 * Mounts the full 3D Royal Mughal Courtyard & Interactive Doors WebGL scene.
 */
export function mountNikahThreeEngine(hostEl, { startOpened = false } = {}) {
  if (!hostEl) {
    return {
      isFallback: true,
      openDoors() {},
      resetDoors() {},
      setStage() {},
      setScrollProgress() {},
      launchDuaLantern() {},
      triggerBurst() {},
      destroy() {}
    };
  }

  const tier = detectDeviceTier();
  const lowDetail = tier === 'low';
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !lowDetail,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(getOptimalPixelRatio(tier), 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(
      Math.max(1, hostEl.clientWidth || window.innerWidth),
      Math.max(1, hostEl.clientHeight || window.innerHeight),
      false
    );
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
    hostEl.appendChild(renderer.domElement);
  } catch {
    return {
      isFallback: true,
      openDoors() {},
      resetDoors() {},
      setStage() {},
      setScrollProgress() {},
      launchDuaLantern() {},
      triggerBurst() {},
      destroy() {}
    };
  }

  const scene = new THREE.Scene();
  const initPal = STAGE_PALETTES[startOpened ? 1 : 0];
  const bgColor = new THREE.Color(initPal.bg);
  const targetBgColor = new THREE.Color(initPal.bg);
  scene.fog = new THREE.FogExp2(initPal.fog, 0.042);

  const width = Math.max(1, hostEl.clientWidth || window.innerWidth);
  const height = Math.max(1, hostEl.clientHeight || window.innerHeight);
  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 90);
  camera.position.set(0, initPal.camY, initPal.camZ);

  // Lights
  const ambient = new THREE.AmbientLight(0xfff4de, 0.72);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(initPal.key, 1.5);
  keyLight.position.set(3.5, 6, 6);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(initPal.fill, 1.8, 22);
  fillLight.position.set(-3.2, 0.5, 4);
  scene.add(fillLight);

  const lanternGlowLight = new THREE.PointLight(0xffcf70, 2.1, 18);
  lanternGlowLight.position.set(0, 2.2, 3.2);
  scene.add(lanternGlowLight);

  const glowTex = createSoftBokehTexture();
  const petalTex = createPetalTexture();

  // Shared materials
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b15f,
    metalness: 0.85,
    roughness: 0.24
  });
  const emeraldMarbleMat = new THREE.MeshStandardMaterial({
    color: 0x0d2f23,
    metalness: 0.2,
    roughness: 0.45
  });

  // 1. Mughal Courtyard Columns & Arch Frame
  const courtyardGroup = new THREE.Group();
  scene.add(courtyardGroup);

  const colLeft = createMughalArchPillar(-3.1, 2.4, goldMat, emeraldMarbleMat);
  const colRight = createMughalArchPillar(3.1, 2.4, goldMat, emeraldMarbleMat);
  const colFarL = createMughalArchPillar(-4.4, -1.6, goldMat, emeraldMarbleMat);
  const colFarR = createMughalArchPillar(4.4, -1.6, goldMat, emeraldMarbleMat);
  courtyardGroup.add(colLeft, colRight, colFarL, colFarR);

  // Subtle reflective courtyard pool / marble floor
  const floorGeo = new THREE.PlaneGeometry(24, 24);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x061b14,
    metalness: 0.55,
    roughness: 0.22
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.6;
  courtyardGroup.add(floor);

  // Glowing 3D Crescent Moon in far sky
  const moonGroup = new THREE.Group();
  moonGroup.position.set(1.6, 3.1, -9.5);
  const moonDisk = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.14, 12, 36, Math.PI * 1.38),
    new THREE.MeshBasicMaterial({ color: 0xfff3cc })
  );
  moonDisk.rotation.z = Math.PI * 0.72;
  moonGroup.add(moonDisk);
  if (glowTex) {
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffe49e,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    moonHalo.scale.set(4.5, 4.5, 1);
    moonGroup.add(moonHalo);
  }
  courtyardGroup.add(moonGroup);

  // 2. Swaying 3D Brass Fanoos Lanterns
  const lanterns = [];
  const lanternCoords = [
    [-2.2, 2.35, 3.2, 0.9],
    [2.2, 2.35, 3.2, 0.9],
    [-3.2, 2.8, 0.4, 1.05],
    [3.2, 2.8, 0.4, 1.05],
    [0, 3.1, 1.2, 0.85]
  ];
  lanternCoords.forEach(([lx, ly, lz, sc], idx) => {
    const l = createBrassLantern(glowTex);
    l.position.set(lx, ly, lz);
    l.scale.setScalar(sc);
    l.userData = { phase: idx * 1.4, baseY: ly };
    courtyardGroup.add(l);
    lanterns.push(l);
  });

  // 3. Orbiting 3D Rub el Hizb Golden Stars
  const stars3d = [];
  const starCoords = [
    [-2.6, 0.6, 1.5, 0.42],
    [2.6, 0.9, 1.3, 0.38],
    [-1.8, -0.8, 0.5, 0.3],
    [2.0, -0.5, 0.2, 0.34],
    [0.0, 2.1, -2.5, 0.5]
  ];
  starCoords.forEach(([sx, sy, sz, sc], idx) => {
    const st = createRubElHizbStar(sc, 0xe5c67b);
    st.position.set(sx, sy, sz);
    st.userData = { baseY: sy, phase: idx * 1.2 };
    courtyardGroup.add(st);
    stars3d.push(st);
  });

  // 4. 3D Hinged Carved Mashrabiya Double Doors (Page 0)
  const doorTexL = createMashrabiyaDoorTexture(false);
  const doorTexR = createMashrabiyaDoorTexture(true);
  const doorW = 2.65;
  const doorH = 6.2;

  const doorsGroup = new THREE.Group();
  doorsGroup.position.set(0, 0.1, 4.4);
  scene.add(doorsGroup);

  const leftPivot = new THREE.Group();
  leftPivot.position.set(-doorW, 0, 0);
  const leftDoorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, 0.12),
    new THREE.MeshStandardMaterial({
      map: doorTexL,
      metalness: 0.32,
      roughness: 0.45
    })
  );
  leftDoorMesh.position.set(doorW / 2, 0, 0);
  leftPivot.add(leftDoorMesh);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(doorW, 0, 0);
  const rightDoorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, 0.12),
    new THREE.MeshStandardMaterial({
      map: doorTexR,
      metalness: 0.32,
      roughness: 0.45
    })
  );
  rightDoorMesh.position.set(-doorW / 2, 0, 0);
  rightPivot.add(rightDoorMesh);

  doorsGroup.add(leftPivot, rightPivot);

  let doorTargetAngle = startOpened ? 1.85 : 0;
  let doorCurrentAngle = doorTargetAngle;
  if (startOpened) {
    leftPivot.rotation.y = -1.85;
    rightPivot.rotation.y = 1.85;
    doorsGroup.visible = false;
  }

  // 5. Twinkling Noor Bokeh Starfield Points
  const particleCount = lowDetail ? 110 : 210;
  const pPos = new Float32Array(particleCount * 3);
  const pCol = new Float32Array(particleCount * 3);
  const pSeed = new Float32Array(particleCount * 3);
  const cGold = new THREE.Color(0xf9eccb);
  const cAmber = new THREE.Color(0xc89b3c);
  const cEmerald = new THREE.Color(0x52b788);
  const cTmp = new THREE.Color();

  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 14;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 12;
    pSeed[i * 3] = Math.random() * Math.PI * 2;
    pSeed[i * 3 + 1] = 0.25 + Math.random() * 0.65;
    pSeed[i * 3 + 2] = (Math.random() - 0.5) * 0.4;

    const r = Math.random();
    cTmp.copy(r < 0.6 ? cGold : r < 0.88 ? cAmber : cEmerald);
    pCol[i * 3] = cTmp.r;
    pCol[i * 3 + 1] = cTmp.g;
    pCol[i * 3 + 2] = cTmp.b;
  }

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pointsGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const pointsMat = new THREE.PointsMaterial({
    size: 0.32,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const starPoints = new THREE.Points(pointsGeo, pointsMat);
  scene.add(starPoints);

  // 6. Floating 3D Jasmine & Rose Petals (InstancedMesh)
  const petalCount = lowDetail ? 28 : 56;
  const petalGeo = createCurvedPetalGeometry(0.24, 0.34, 0.07);
  const petalMat = new THREE.MeshStandardMaterial({
    map: petalTex,
    roughness: 0.5,
    metalness: 0.05,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92
  });
  const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  const petalData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < petalCount; i++) {
    petalData.push({
      x: (Math.random() - 0.5) * 10,
      y: Math.random() * 8 - 3,
      z: (Math.random() - 0.5) * 7 + 1,
      vy: -(0.35 + Math.random() * 0.45),
      vx: (Math.random() - 0.5) * 0.2,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      rz: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 1.4,
      scale: 0.65 + Math.random() * 0.6
    });
  }
  scene.add(petalMesh);

  // 7. Dynamic Rising 3D Dua Lanterns Pool
  const risingLanterns = [];
  function spawnRisingLantern(xOffset = 0) {
    const l = createBrassLantern(glowTex);
    l.scale.setScalar(0.55 + Math.random() * 0.25);
    l.position.set(xOffset + (Math.random() - 0.5) * 3.2, -2.5, 2.2 + (Math.random() - 0.5) * 2.5);
    l.userData = {
      vy: 1.2 + Math.random() * 0.7,
      sway: Math.random() * Math.PI * 2,
      age: 0,
      life: 7.5
    };
    scene.add(l);
    risingLanterns.push(l);
  }

  // Camera & Interaction State
  const targetCamPos = new THREE.Vector3(0, initPal.camY, initPal.camZ);
  const targetLook = new THREE.Vector3(0, initPal.lookY, 0);
  const currentLook = new THREE.Vector3(0, initPal.lookY, 0);
  const targetKeyColor = new THREE.Color(initPal.key);
  const targetFillColor = new THREE.Color(initPal.fill);
  let pointerX = 0;
  let pointerY = 0;
  let scrollProgress = 0;
  let pulseEnergy = 0;

  const onPointerMove = (e) => {
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    pointerX = (cx / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (cy / Math.max(1, window.innerHeight) - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });

  const resize = () => {
    const w = Math.max(1, hostEl.clientWidth || window.innerWidth);
    const h = Math.max(1, hostEl.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  resizeObs?.observe(hostEl);
  window.addEventListener('resize', resize);

  const fpsScaler = createAdaptiveFpsScaler(renderer, tier);
  const clock = new THREE.Clock();
  let rafId = 0;
  let destroyed = false;

  function animate() {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    fpsScaler.tick(dt);

    const motionMult = reducedMotion ? 0.25 : 1;

    // Smooth door swing
    doorCurrentAngle += (doorTargetAngle - doorCurrentAngle) * Math.min(1, dt * 3.8);
    leftPivot.rotation.y = -doorCurrentAngle;
    rightPivot.rotation.y = doorCurrentAngle;
    if (doorTargetAngle > 0.1 && doorCurrentAngle > 1.65) {
      doorsGroup.visible = false;
    } else if (doorTargetAngle === 0 || doorCurrentAngle < 1.65) {
      doorsGroup.visible = true;
    }

    // Swaying brass Fanoos lanterns
    for (let i = 0; i < lanterns.length; i++) {
      const l = lanterns[i];
      l.rotation.z = Math.sin(t * 0.9 + l.userData.phase) * 0.06 * motionMult;
      l.rotation.x = Math.cos(t * 0.7 + l.userData.phase) * 0.03 * motionMult;
      l.position.y = l.userData.baseY + Math.sin(t * 1.1 + l.userData.phase) * 0.05 * motionMult;
    }

    // Orbiting Rub el Hizb stars
    for (let i = 0; i < stars3d.length; i++) {
      const st = stars3d[i];
      st.rotation.y += dt * 0.55 * motionMult;
      st.rotation.z = Math.sin(t * 0.8 + st.userData.phase) * 0.14;
      st.position.y = st.userData.baseY + Math.sin(t * 1.3 + st.userData.phase) * 0.16 * motionMult;
    }

    // Drifting Noor star points
    const attr = pointsGeo.attributes.position;
    for (let i = 0; i < particleCount; i++) {
      const ph = pSeed[i * 3];
      const sp = pSeed[i * 3 + 1];
      const dr = pSeed[i * 3 + 2];
      let py = attr.getY(i) + dt * sp * (0.35 + pulseEnergy * 0.6) * motionMult;
      let px = attr.getX(i) + Math.sin(t * 0.6 + ph) * dt * dr * motionMult;
      if (py > 4.8) py = -4.8;
      if (px > 7.5) px = -7.5;
      if (px < -7.5) px = 7.5;
      attr.setXY(i, px, py);
    }
    attr.needsUpdate = true;
    starPoints.rotation.y = t * 0.03 * motionMult;

    // Falling 3D curved petals
    for (let i = 0; i < petalCount; i++) {
      const p = petalData[i];
      p.y += p.vy * dt * motionMult;
      p.x += (p.vx + Math.sin(t * 1.2 + i) * 0.15) * dt * motionMult;
      p.rx += p.vr * dt * motionMult;
      p.ry += p.vr * 0.7 * dt * motionMult;
      if (p.y < -3.8) {
        p.y = 4.6 + Math.random() * 1.2;
        p.x = (Math.random() - 0.5) * 9.5;
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      petalMesh.setMatrixAt(i, dummy.matrix);
    }
    petalMesh.instanceMatrix.needsUpdate = true;

    // Rising Dua lanterns
    for (let i = risingLanterns.length - 1; i >= 0; i--) {
      const rl = risingLanterns[i];
      rl.userData.age += dt;
      rl.position.y += rl.userData.vy * dt;
      rl.position.x += Math.sin(t * 1.6 + rl.userData.sway) * 0.35 * dt;
      rl.rotation.y += dt * 0.6;
      if (rl.userData.age >= rl.userData.life) {
        scene.remove(rl);
        risingLanterns.splice(i, 1);
      }
    }

    // Smooth camera glide + pointer parallax + scroll reaction
    pulseEnergy = Math.max(0, pulseEnergy - dt * 1.2);
    const camGoalX = targetCamPos.x + pointerX * 0.38 * motionMult;
    const camGoalY = targetCamPos.y - pointerY * 0.24 * motionMult - scrollProgress * 0.45;
    const camGoalZ = targetCamPos.z - pulseEnergy * 0.35;

    camera.position.x += (camGoalX - camera.position.x) * Math.min(1, dt * 3.2);
    camera.position.y += (camGoalY - camera.position.y) * Math.min(1, dt * 3.2);
    camera.position.z += (camGoalZ - camera.position.z) * Math.min(1, dt * 3.2);

    currentLook.lerp(targetLook, Math.min(1, dt * 3.2));
    camera.lookAt(currentLook);

    // Smooth color temperature shifts
    bgColor.lerp(targetBgColor, Math.min(1, dt * 2.5));
    scene.fog.color.copy(bgColor);
    keyLight.color.lerp(targetKeyColor, Math.min(1, dt * 2.5));
    fillLight.color.lerp(targetFillColor, Math.min(1, dt * 2.5));
    lanternGlowLight.intensity = 1.9 + Math.sin(t * 3.2) * 0.22 + pulseEnergy * 0.9;

    renderer.render(scene, camera);
  }
  animate();

  return {
    isFallback: false,
    openDoors() {
      doorTargetAngle = 1.85;
      pulseEnergy = 1.1;
      const p = STAGE_PALETTES[1];
      targetCamPos.set(0, p.camY, p.camZ);
      targetLook.set(0, p.lookY, 0);
      targetBgColor.setHex(p.bg);
      targetKeyColor.setHex(p.key);
      targetFillColor.setHex(p.fill);
    },
    resetDoors() {
      doorTargetAngle = 0;
      doorsGroup.visible = true;
      const p = STAGE_PALETTES[0];
      targetCamPos.set(0, p.camY, p.camZ);
      targetLook.set(0, p.lookY, 0);
      targetBgColor.setHex(p.bg);
      targetKeyColor.setHex(p.key);
      targetFillColor.setHex(p.fill);
    },
    setStage(idx) {
      const p = STAGE_PALETTES[Math.max(0, Math.min(STAGE_PALETTES.length - 1, Number(idx) || 0))];
      targetCamPos.set(idx % 2 === 0 ? 0.25 : -0.25, p.camY, p.camZ);
      targetLook.set(0, p.lookY, 0);
      targetBgColor.setHex(p.bg);
      targetKeyColor.setHex(p.key);
      targetFillColor.setHex(p.fill);
      pulseEnergy = 0.85;
    },
    setScrollProgress(norm) {
      scrollProgress = Math.max(0, Math.min(1, Number(norm) || 0));
    },
    launchDuaLantern(count = 2) {
      pulseEnergy = 1.0;
      for (let i = 0; i < count; i++) {
        spawnRisingLantern((i - (count - 1) / 2) * 1.1);
      }
    },
    triggerBurst() {
      pulseEnergy = 1.25;
      spawnRisingLantern(-0.8);
      spawnRisingLantern(0.8);
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onPointerMove);
      disposeThreeScene(scene, renderer);
      if (renderer.domElement.parentElement === hostEl) {
        hostEl.removeChild(renderer.domElement);
      }
    }
  };
}
