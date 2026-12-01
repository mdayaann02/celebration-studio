/**
 * @file src/viewer/shared/continuousBackdrop.js
 * @description Shared persistent Three.js atmospheric backdrop engine for Celebration Studio.
 * Continuously morphs camera position, lighting color temperature, and 3D particles across chapters
 * with DPR <= 2, reduced-motion support, WebGL disposal, and graceful 2D Canvas fallback.
 */

import * as THREE from 'three';
import {
  detectDeviceTier,
  getOptimalPixelRatio,
  disposeThreeScene
} from '../templates/threePerf.js';

function createSoftBokehTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Mounts a persistent continuous 3D atmospheric backdrop inside `hostEl`.
 * @param {HTMLElement} hostEl
 * @param {object} [opts]
 */
export function mountContinuous3DBackdrop(hostEl, opts = {}) {
  if (!hostEl) {
    return {
      isFallback: true,
      setChapter() {},
      setPalette() {},
      setScrollProgress() {},
      triggerPulse() {},
      destroy() {}
    };
  }

  const tier = detectDeviceTier();
  const lowDetail = tier === 'low';
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const isDark = Boolean(opts.isDark);
  const palette = {
    bgHex: opts.bgHex ?? (isDark ? 0x1a1412 : 0xfff8f0),
    fogHex: opts.fogHex ?? (isDark ? 0x1a1412 : 0xfff8f0),
    keyHex: opts.keyHex ?? 0xffd2a6,
    fillHex: opts.fillHex ?? 0xf4a261,
    particleHex: opts.particleHex ?? (isDark ? 0xffe4b5 : 0xd97736),
    accentHex: opts.accentHex ?? 0xf472b6
  };

  const width = hostEl.clientWidth || window.innerWidth;
  const height = Math.max(1, hostEl.clientHeight || window.innerHeight);

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !lowDetail,
      alpha: opts.alpha !== false,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(getOptimalPixelRatio(tier), 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
    hostEl.appendChild(renderer.domElement);
  } catch {
    return {
      isFallback: true,
      setChapter() {},
      setPalette() {},
      setScrollProgress() {},
      triggerPulse() {},
      destroy() {}
    };
  }

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(palette.bgHex);
  const targetBgColor = new THREE.Color(palette.bgHex);
  if (opts.alpha === false) scene.background = bgColor;
  scene.fog = new THREE.FogExp2(palette.fogHex, opts.fogDensity ?? 0.045);

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);
  camera.position.set(0, 0.4, 12);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);
  const keyLight = new THREE.DirectionalLight(palette.keyHex, 1.35);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(palette.fillHex, 1.4, 26);
  fillLight.position.set(-4, -1, 4);
  scene.add(fillLight);

  // Volumetric-style multi-tone bokeh / firefly points (vibrant on both light & dark canvases)
  const particleCount = lowDetail ? 96 : (opts.particleCount || 190);
  const pPos = new Float32Array(particleCount * 3);
  const pCol = new Float32Array(particleCount * 3);
  const pSeed = new Float32Array(particleCount * 3);

  const colA = new THREE.Color(palette.particleHex);
  const colB = new THREE.Color(palette.fillHex);
  const colC = new THREE.Color(palette.accentHex);
  const colTmp = new THREE.Color();

  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 22;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    pSeed[i * 3] = Math.random() * Math.PI * 2;
    pSeed[i * 3 + 1] = 0.24 + Math.random() * 0.64;
    pSeed[i * 3 + 2] = (Math.random() - 0.5) * 0.42;

    const r = Math.random();
    if (r < 0.45) colTmp.copy(colA);
    else if (r < 0.78) colTmp.copy(colB);
    else colTmp.copy(colC);
    pCol[i * 3] = colTmp.r;
    pCol[i * 3 + 1] = colTmp.g;
    pCol[i * 3 + 2] = colTmp.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const glowTex = createSoftBokehTexture();
  const pMat = new THREE.PointsMaterial({
    color: 0xffffff,
    vertexColors: true,
    size: lowDetail ? 0.36 : (opts.particleSize || 0.34),
    map: glowTex,
    transparent: true,
    opacity: opts.particleOpacity ?? (isDark ? 0.78 : 0.74),
    depthWrite: false,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  // Soft painterly 3D bokeh wash orbs for continuous depth & parallax
  const depthMeshes = [];
  const orbTex = glowTex;
  const orbMat = new THREE.SpriteMaterial({
    map: orbTex,
    color: palette.accentHex,
    transparent: true,
    opacity: opts.orbOpacity ?? (isDark ? 0.24 : 0.22),
    depthWrite: false,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending
  });
  const orbFillMat = new THREE.SpriteMaterial({
    map: orbTex,
    color: palette.fillHex,
    transparent: true,
    opacity: (opts.orbOpacity ?? (isDark ? 0.24 : 0.22)) * 0.9,
    depthWrite: false,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending
  });
  const orbCount = lowDetail ? 5 : 9;
  for (let i = 0; i < orbCount; i++) {
    const useFill = i % 2 === 1;
    const m = new THREE.Sprite(useFill ? orbFillMat : orbMat);
    const angle = (i / orbCount) * Math.PI * 2;
    m.position.set(Math.cos(angle) * 6.8, (i % 2 === 0 ? 2.1 : -1.8), -4 - (i % 3) * 3.2);
    const sc = (opts.orbRadius || 3.4) * (0.75 + (i % 3) * 0.45);
    m.scale.set(sc, sc, 1);
    scene.add(m);
    depthMeshes.push({ mesh: m, baseX: m.position.x, baseY: m.position.y, phase: i * 1.15 });
  }

  const targetCam = { x: 0, y: 0.4, z: 12, lookY: 0 };
  const targetKeyHex = new THREE.Color(palette.keyHex);
  const targetFillHex = new THREE.Color(palette.fillHex);
  const targetParticleHex = new THREE.Color(palette.particleHex);
  const targetOrbHex = new THREE.Color(palette.accentHex);

  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let scrollNorm = 0;
  let smoothScroll = 0;
  let smoothLookY = 0;
  let colorMorphRemaining = 0;
  let pulse = 0;
  let disposed = false;
  let rafId = 0;
  let lastNow = performance.now();

  const onPointerMove = (e) => {
    pointerX = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1) * 0.65;
    pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1) * 0.4;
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

  const onVisibility = () => {
    if (!document.hidden && !disposed) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const riseDir = opts.riseDirection ?? 1; // 1 = rise, -1 = fall

  function tick(now) {
    if (disposed || document.hidden) return;
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const t = now * 0.001;

    pulse = Math.max(0, pulse - dt * 1.15);
    const damp = reducedMotion ? 1 : (1 - Math.exp(-3.8 * dt));
    const scrollDamp = reducedMotion ? 1 : (1 - Math.exp(-5.2 * dt));

    smoothPointerX = THREE.MathUtils.lerp(smoothPointerX, pointerX, damp);
    smoothPointerY = THREE.MathUtils.lerp(smoothPointerY, pointerY, damp);
    smoothScroll = THREE.MathUtils.lerp(smoothScroll, scrollNorm, scrollDamp);
    smoothLookY = THREE.MathUtils.lerp(smoothLookY, targetCam.lookY, damp);

    bgColor.lerp(targetBgColor, damp);
    scene.fog.color.copy(bgColor);
    keyLight.color.lerp(targetKeyHex, damp);
    fillLight.color.lerp(targetFillHex, damp);
    orbMat.color.lerp(targetOrbHex, damp);
    orbFillMat.color.lerp(targetFillHex, damp);
    pMat.color.setHex(0xffffff);
    if (colorMorphRemaining > 0) {
      colorMorphRemaining = Math.max(0, colorMorphRemaining - dt);
      colA.lerp(targetParticleHex, damp);
      colB.lerp(targetFillHex, damp);
      colC.lerp(targetOrbHex, damp);
      const cols = pGeo.attributes.color.array;
      for (let i = 0; i < particleCount; i++) {
        const bucket = i % 3;
        const src = bucket === 0 ? colA : bucket === 1 ? colB : colC;
        cols[i * 3] = src.r;
        cols[i * 3 + 1] = src.g;
        cols[i * 3 + 2] = src.b;
      }
      pGeo.attributes.color.needsUpdate = true;
    }

    const scrollZ = smoothScroll * (opts.scrollZoom ?? -3.2);
    const scrollY = smoothScroll * (opts.scrollLift ?? 1.1);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCam.x + smoothPointerX, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCam.y + smoothPointerY + scrollY, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCam.z + scrollZ, damp);
    camera.lookAt(0, smoothLookY, -3);

    fillLight.intensity = 1.3 + pulse * 1.4;

    if (!reducedMotion) {
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        const phase = pSeed[i * 3];
        const spd = pSeed[i * 3 + 1];
        const drift = pSeed[i * 3 + 2];
        arr[i * 3 + 1] += riseDir * spd * (0.42 + pulse * 1.1) * dt;
        arr[i * 3] += Math.sin(t * 0.65 + phase) * drift * dt;
        if (arr[i * 3 + 1] > 7.5) arr[i * 3 + 1] = -7.5;
        if (arr[i * 3 + 1] < -7.5) arr[i * 3 + 1] = 7.5;
      }
      pGeo.attributes.position.needsUpdate = true;

      for (let i = 0; i < depthMeshes.length; i++) {
        const d = depthMeshes[i];
        d.mesh.position.x = d.baseX + Math.sin(t * 0.28 + d.phase) * 0.75;
        d.mesh.position.y = d.baseY + Math.cos(t * 0.34 + d.phase) * 0.55;
      }
    }

    renderer.render(scene, camera);
  }

  if (!document.hidden) {
    rafId = requestAnimationFrame(tick);
  }

  return {
    isFallback: false,
    setChapter(idx = 0, customPose = null) {
      if (customPose) {
        Object.assign(targetCam, customPose);
      } else {
        const step = Number(idx) || 0;
        targetCam.x = Math.sin(step * 0.9) * 0.9;
        targetCam.y = 0.35 + (step % 3) * 0.28;
        targetCam.z = Math.max(6.2, 12.2 - step * 0.72);
        targetCam.lookY = (step % 2) * 0.2;
      }
    },
    setPalette(next = {}) {
      if (next.bgHex != null) targetBgColor.setHex(next.bgHex);
      if (next.keyHex != null) targetKeyHex.setHex(next.keyHex);
      if (next.fillHex != null) targetFillHex.setHex(next.fillHex);
      if (next.particleHex != null) targetParticleHex.setHex(next.particleHex);
      if (next.accentHex != null) targetOrbHex.setHex(next.accentHex);
      colorMorphRemaining = 2.2;
    },
    setScrollProgress(norm01) {
      scrollNorm = Math.max(0, Math.min(1, Number(norm01) || 0));
    },
    triggerPulse(strength = 1) {
      pulse = Math.max(pulse, Math.min(1.5, strength));
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (glowTex) glowTex.dispose();
      disposeThreeScene(scene, renderer);
      if (renderer.domElement.parentNode === hostEl) {
        hostEl.removeChild(renderer.domElement);
      }
    }
  };
}
