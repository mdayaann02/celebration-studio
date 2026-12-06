/**
 * @file src/viewer/templates/real3dAvatarBuilder.js
 * @description High-fidelity semi-realistic stylized 3D humanoid avatar builder (Kai & Mira)
 * with sculpted LatheGeometry torso/limbs, 1024px dynamic painterly face texture (eyes/brows/lips/skin),
 * layered CatmullRom 3D hair locks, herringbone waistcoat / belted top + creased trousers + sculpted boots,
 * full walk/idle/jump/sit/dance/flower/propose diamond-ring animation state machine, and 0ms re-tinting.
 */

import * as THREE from 'three';
import gsap from 'gsap';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function shadeHex(hex, factor) {
  const c = new THREE.Color(hex || '#e0b394');
  if (factor < 0) c.lerp(new THREE.Color(0x000000), -factor);
  else c.lerp(new THREE.Color(0xffffff), factor);
  return `#${c.getHexString()}`;
}

function drawStylizedFaceTexture(canvas, { skin, eyes, brows, isMale, isBlinking }) {
  const S = 1024;
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  // Soft warm painterly skin base (centered around UV front at x=512)
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, S, S);

  // Subtle facial warmth gradient on cheeks & bridge of nose
  const cheekL = ctx.createRadialGradient(392, 575, 8, 392, 575, 76);
  cheekL.addColorStop(0, isMale ? 'rgba(215, 115, 95, 0.14)' : 'rgba(235, 115, 125, 0.24)');
  cheekL.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cheekL;
  ctx.fillRect(300, 490, 200, 180);

  const cheekR = ctx.createRadialGradient(632, 575, 8, 632, 575, 76);
  cheekR.addColorStop(0, isMale ? 'rgba(215, 115, 95, 0.14)' : 'rgba(235, 115, 125, 0.24)');
  cheekR.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cheekR;
  ctx.fillRect(540, 490, 200, 180);

  // Soft jaw/under-chin shadow
  const jawShade = ctx.createLinearGradient(0, 680, 0, 860);
  jawShade.addColorStop(0, 'rgba(0,0,0,0)');
  jawShade.addColorStop(1, 'rgba(70, 35, 22, 0.16)');
  ctx.fillStyle = jawShade;
  ctx.fillRect(0, 680, S, 180);

  // Draw Left & Right Stylized Realistic Eyes (UV aligned cleanly with SphereGeometry UV u=0.5 front facing +Z?
  // Note: SphereGeometry rotated so seam is at -Z: front (+Z) sits at u = 0.5 -> x = 512!)
  const drawEye = (cx, dir) => {
    const cy = 505;
    if (isBlinking) {
      ctx.strokeStyle = '#1b1614';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy + 4);
      ctx.quadraticCurveTo(cx, cy + 16, cx + 42, cy + 4);
      ctx.stroke();
      return;
    }

    // Eye socket faint depth
    const sock = ctx.createRadialGradient(cx, cy - 10, 12, cx, cy, 56);
    sock.addColorStop(0, 'rgba(70,40,25,0.12)');
    sock.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sock;
    ctx.fillRect(cx - 60, cy - 60, 120, 120);

    // Crisp almond sclera
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 44 * dir, cy + 4);
    ctx.quadraticCurveTo(cx, cy - 30, cx + 42 * dir, cy + 2);
    ctx.quadraticCurveTo(cx, cy + 26, cx - 44 * dir, cy + 4);
    ctx.closePath();
    ctx.fillStyle = '#faf9f7';
    ctx.fill();
    ctx.clip();

    // Soft top eyelid shadow inside sclera
    const lidShade = ctx.createLinearGradient(0, cy - 26, 0, cy + 2);
    lidShade.addColorStop(0, 'rgba(30,25,35,0.22)');
    lidShade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lidShade;
    ctx.fillRect(cx - 50, cy - 30, 100, 34);

    // Iris + gradient rim + pupil
    const ix = cx + 2 * dir;
    const iy = cy + 2;
    const irisR = isMale ? 20 : 22;
    const irisGrad = ctx.createRadialGradient(ix, iy + 5, 4, ix, iy, irisR);
    irisGrad.addColorStop(0, shadeHex(eyes, 0.25));
    irisGrad.addColorStop(0.68, eyes);
    irisGrad.addColorStop(1, shadeHex(eyes, -0.55));
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#0c0b0e';
    ctx.beginPath();
    ctx.arc(ix, iy, irisR * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Crisp specular eye catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ix - 7, iy - 7, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix + 6, iy + 6, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Clean tapered upper lash line
    ctx.strokeStyle = '#181414';
    ctx.lineWidth = isMale ? 6.5 : 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 46 * dir, cy + 4);
    ctx.quadraticCurveTo(cx, cy - 31, cx + 44 * dir, cy + 2);
    ctx.stroke();

    // Subtle eyelid crease
    ctx.strokeStyle = 'rgba(85, 50, 35, 0.35)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 32 * dir, cy - 22);
    ctx.quadraticCurveTo(cx, cy - 39, cx + 32 * dir, cy - 22);
    ctx.stroke();
  };

  drawEye(434, 1);
  drawEye(590, -1);

  // Expressive sculpted eyebrows
  const drawBrow = (cx, dir) => {
    ctx.strokeStyle = brows;
    ctx.lineWidth = isMale ? 8.5 : 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 42 * dir, 444);
    ctx.quadraticCurveTo(cx - 4 * dir, 428, cx + 40 * dir, 442);
    ctx.stroke();
  };
  drawBrow(432, 1);
  drawBrow(592, -1);

  // Delicate painted nostril/philtrum micro-accent beneath 3D nose
  ctx.fillStyle = shadeHex(skin, -0.22);
  ctx.beginPath();
  ctx.ellipse(503, 592, 5, 2.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(521, 592, 5, 2.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Natural lips (warm rose/terracotta curved smile line)
  const mouthY = 648;
  ctx.strokeStyle = isMale ? shadeHex(skin, -0.34) : '#a85358';
  ctx.lineWidth = isMale ? 4.2 : 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(482, mouthY - 2);
  ctx.quadraticCurveTo(512, mouthY + 6, 542, mouthY - 2);
  ctx.stroke();

  if (!isMale) {
    ctx.fillStyle = 'rgba(205, 102, 112, 0.42)';
    ctx.beginPath();
    ctx.ellipse(512, mouthY + 5, 20, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function createFabricWeaveTexture(baseHex, contrast = 0.08, lines = 48) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const step = 256 / lines;
  ctx.strokeStyle = shadeHex(baseHex, -contrast);
  ctx.lineWidth = 1.4;
  for (let i = 0; i < lines; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(256, p);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createShadowTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(0,0,0,0.48)');
  g.addColorStop(0.6, 'rgba(0,0,0,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createNametagTex(name, isMale) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(18, 17, 16, 0.84)';
  roundRect(ctx, 20, 14, 472, 84, 42);
  ctx.fill();
  ctx.strokeStyle = isMale ? 'rgba(147, 197, 253, 0.7)' : 'rgba(249, 168, 212, 0.75)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(String(name || 'Visitor').slice(0, 16), 256, 56);
  return new THREE.CanvasTexture(c);
}

function createSpeechBubbleTex(text) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 176;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 20, 16, 472, 110, 26);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(238, 126);
  ctx.lineTo(256, 158);
  ctx.lineTo(274, 126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#181715';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(String(text || '').slice(0, 24), 256, 72);
  return new THREE.CanvasTexture(c);
}

function createLatheLimb(radiiY, radialSegs = 16) {
  const pts = radiiY.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, radialSegs);
}

/**
 * Creates a sculpted 1:7.2 stylized semi-realistic humanoid avatar matching Kai & Mira.
 */
export function createReal3DAvatar(name, gender = 'male', isLocal = false, options = {}) {
  const isMale = gender === 'male' || gender === 'boy';
  const appearance = options.appearance || {};
  const avatarGroup = new THREE.Group();

  const stateColors = {
    skin: appearance.skin || (isMale ? '#d8ab88' : '#e4b89b'),
    hair: appearance.hair || (isMale ? '#19181a' : '#32211a'),
    eyes: appearance.eyes || (isMale ? '#38251a' : '#2e1d14'),
    brows: appearance.brows || appearance.hair || (isMale ? '#19181a' : '#32211a'),
    shirt: appearance.shirt || (isMale ? '#135356' : '#8f3f2c'),
    waistcoat: appearance.waistcoat || '#474540',
    trousers: appearance.trousers || (isMale ? '#384050' : '#34363b'),
    shoes: appearance.shoes || (isMale ? '#5c2d1b' : '#40261b')
  };

  const resolveHeight = (h) => (h === 'short' ? 0.93 : h === 'tall' ? 1.07 : 1.0);
  avatarGroup.scale.setScalar(resolveHeight(appearance.height || 'average'));

  // Materials
  const skinMat = new THREE.MeshStandardMaterial({
    color: stateColors.skin,
    roughness: 0.64,
    metalness: 0.02
  });

  const faceCanvas = document.createElement('canvas');
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  drawStylizedFaceTexture(faceCanvas, {
    skin: stateColors.skin,
    eyes: stateColors.eyes,
    brows: stateColors.brows,
    isMale,
    isBlinking: false
  });
  faceTex.needsUpdate = true;

  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.62,
    metalness: 0.01
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: stateColors.hair,
    roughness: 0.56,
    metalness: 0.08
  });

  let shirtTex = createFabricWeaveTexture(stateColors.shirt, 0.07, 42);
  const shirtMat = new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.84, metalness: 0.02 });

  let vestTex = createFabricWeaveTexture(stateColors.waistcoat, 0.1, 56);
  const waistcoatMat = new THREE.MeshStandardMaterial({ map: vestTex, roughness: 0.86, metalness: 0.03 });

  let trouserTex = createFabricWeaveTexture(stateColors.trousers, 0.06, 48);
  const trousersMat = new THREE.MeshStandardMaterial({ map: trouserTex, roughness: 0.8, metalness: 0.04 });

  const shoeMat = new THREE.MeshStandardMaterial({ color: stateColors.shoes, roughness: 0.45, metalness: 0.1 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x161515, roughness: 0.72 });
  const beltLeatherMat = new THREE.MeshStandardMaterial({ color: 0x1b1918, roughness: 0.48 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 });
  const buttonMat = new THREE.MeshStandardMaterial({ color: 0x1c1b1a, roughness: 0.4, metalness: 0.25 });

  // =========================================================================
  // 1. SCULPTED ANATOMICAL TORSO (LatheGeometry ribcage -> waist -> hips)
  // =========================================================================
  const rootPelvisY = 0.88;
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, rootPelvisY, 0);
  avatarGroup.add(torsoGroup);

  const pelvisMesh = new THREE.Mesh(
    createLatheLimb([
      [0.01, -0.04],
      [isMale ? 0.135 : 0.148, 0.01],
      [isMale ? 0.145 : 0.155, 0.08],
      [isMale ? 0.128 : 0.118, 0.16]
    ], 18),
    trousersMat
  );
  pelvisMesh.scale.set(1.06, 1, 0.72);
  torsoGroup.add(pelvisMesh);

  if (isMale) {
    // Kai: Fitted Tailored Teal Shirt + Buttoned Charcoal Waistcoat
    const vestBody = new THREE.Mesh(
      createLatheLimb([
        [0.128, 0.10],
        [0.132, 0.21],
        [0.158, 0.36],
        [0.162, 0.45],
        [0.095, 0.50]
      ], 18),
      waistcoatMat
    );
    vestBody.scale.set(1.12, 1, 0.68);
    torsoGroup.add(vestBody);

    // Shirt chest V-triangle & crisp shirt collar
    const vChest = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 4), shirtMat);
    vChest.rotation.set(Math.PI, Math.PI / 4, 0);
    vChest.position.set(0, 0.39, 0.092);
    vChest.scale.set(1.1, 1, 0.35);
    torsoGroup.add(vChest);

    const collarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.068, 16), shirtMat);
    collarBase.position.set(0, 0.51, 0.004);
    torsoGroup.add(collarBase);

    // Sculpted pointed collar tips
    [-1, 1].forEach((dir) => {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, 0.014), shirtMat);
      tip.position.set(dir * 0.038, 0.488, 0.068);
      tip.rotation.set(0.18, dir * 0.28, -dir * 0.28);
      torsoGroup.add(tip);
    });

    // Waistcoat notched lapel seams & vertical row of buttons
    [-1, 1].forEach((dir) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.19, 0.02), waistcoatMat);
      lapel.position.set(dir * 0.056, 0.40, 0.105);
      lapel.rotation.z = -dir * 0.26;
      torsoGroup.add(lapel);
    });

    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 10), buttonMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, 0.30 - i * 0.048, 0.114);
      torsoGroup.add(btn);
    }

    // Subtle waistcoat front hem points
    [-1, 1].forEach((dir) => {
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.075, 4), waistcoatMat);
      point.rotation.set(Math.PI, Math.PI / 4, 0);
      point.position.set(dir * 0.048, 0.10, 0.088);
      point.scale.set(1.2, 1, 0.3);
      torsoGroup.add(point);
    });
  } else {
    // Mira: Sculpted scoop-neck fitted long-sleeve blouse + high-waist belt with metal buckle
    const topBody = new THREE.Mesh(
      createLatheLimb([
        [0.115, 0.14],
        [0.114, 0.23],
        [0.146, 0.34],
        [0.142, 0.43],
        [0.088, 0.49]
      ], 20),
      shirtMat
    );
    topBody.scale.set(1.06, 1, 0.66);
    torsoGroup.add(topBody);

    // Subtle bust shaping for tailored female drape
    [-1, 1].forEach((dir) => {
      const bust = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), shirtMat);
      bust.position.set(dir * 0.058, 0.345, 0.055);
      bust.scale.set(1.02, 0.9, 0.85);
      torsoGroup.add(bust);
    });

    // Exposed scoop neckline collarbone skin
    const scoopSkin = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), skinMat);
    scoopSkin.position.set(0, 0.465, 0.032);
    scoopSkin.scale.set(1.08, 0.65, 0.72);
    torsoGroup.add(scoopSkin);

    // Clean high-waist leather belt + metallic silver/brass rectangular buckle
    const beltBand = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.127, 0.032, 20), beltLeatherMat);
    beltBand.position.set(0, 0.145, 0);
    beltBand.scale.set(1.07, 1, 0.73);
    torsoGroup.add(beltBand);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.036, 0.016), buckleMat);
    buckle.position.set(0, 0.145, 0.095);
    torsoGroup.add(buckle);
  }

  // =========================================================================
  // 2. NECK, HEAD & FACE + LAYERED 3D HAIR (Kai tousled vs Mira cascading)
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0.005);
  torsoGroup.add(headGroup);

  const neck = new THREE.Mesh(
    createLatheLimb([
      [0.056, -0.07],
      [0.048, 0.0],
      [0.046, 0.06]
    ], 14),
    skinMat
  );
  headGroup.add(neck);

  // Sculpted Face & Cranium Sphere rotated so u=0.5 faces +Z
  const headGeo = new THREE.SphereGeometry(0.118, 28, 24);
  const posAttr = headGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);
    // Slightly elongate vertically and taper jaw/chin cleanly forward
    y *= 1.15;
    if (y < 0 && z > 0) {
      const chinT = Math.min(1, -y / 0.13);
      x *= 1 - chinT * 0.34;
      z *= 1 - chinT * 0.12;
    }
    posAttr.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();

  const headMesh = new THREE.Mesh(headGeo, faceMat);
  headMesh.position.set(0, 0.145, 0.005);
  headMesh.rotation.y = -Math.PI / 2; // rotates UV u=0.5 front directly to +Z!
  headGroup.add(headMesh);

  // Subtle 3D Nose Ridge
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.042, 6), skinMat);
  nose.position.set(0, 0.132, 0.121);
  nose.rotation.x = 0.35;
  headGroup.add(nose);

  // 3D Ears
  [-1, 1].forEach((dir) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), skinMat);
    ear.position.set(dir * 0.114, 0.142, 0);
    ear.scale.set(0.38, 1.18, 0.72);
    headGroup.add(ear);
  });

  // Layered Multi-Lock 3D Hair
  const hairGroup = new THREE.Group();
  hairGroup.position.set(0, 0.145, 0.005);
  headGroup.add(hairGroup);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.127, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.015, -0.008);
  hairCap.scale.set(1.03, 1.15, 1.05);
  hairGroup.add(hairCap);

  const backSkullCover = new THREE.Mesh(
    new THREE.SphereGeometry(0.125, 20, 16, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.38, Math.PI * 0.48),
    hairMat
  );
  backSkullCover.rotation.y = Math.PI / 2;
  backSkullCover.position.set(0, 0.005, -0.01);
  hairGroup.add(backSkullCover);

  function addHairStrand(pts, rTop = 0.024) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const geo = new THREE.TubeGeometry(curve, 12, rTop, 8, false);
    const mesh = new THREE.Mesh(geo, hairMat);
    hairGroup.add(mesh);
  }

  if (isMale) {
    // Kai: Rich Tousled Spiky Curtain Bangs & Layered Crown
    addHairStrand([[0.0, 0.13, 0.03], [-0.04, 0.10, 0.10], [-0.075, 0.035, 0.11]], 0.022);
    addHairStrand([[0.01, 0.13, 0.04], [0.045, 0.095, 0.10], [0.078, 0.032, 0.105]], 0.022);
    addHairStrand([[0.0, 0.135, 0.02], [-0.01, 0.095, 0.11], [0.018, 0.045, 0.118]], 0.019);
    addHairStrand([[-0.03, 0.145, 0.01], [-0.09, 0.11, 0.06], [-0.122, 0.03, 0.06]], 0.025);
    addHairStrand([[0.03, 0.145, 0.01], [0.09, 0.11, 0.06], [0.122, 0.03, 0.06]], 0.025);
    addHairStrand([[0.0, 0.14, -0.02], [-0.055, 0.07, -0.11], [-0.04, -0.06, -0.105]], 0.036);
    addHairStrand([[0.0, 0.14, -0.02], [0.055, 0.07, -0.11], [0.04, -0.06, -0.105]], 0.036);
    // Sideburns framing jaw
    [-1, 1].forEach((dir) => {
      addHairStrand([[dir * 0.112, 0.06, 0.03], [dir * 0.112, -0.02, 0.02]], 0.015);
    });
  } else {
    // Mira: Soft Side-Part Bangs + Full Cascading Wavy Long Hair Down Past Shoulder Blades
    addHairStrand([[-0.03, 0.135, 0.03], [0.04, 0.10, 0.10], [0.105, 0.025, 0.09]], 0.026);
    addHairStrand([[-0.04, 0.135, 0.02], [-0.095, 0.095, 0.08], [-0.125, -0.02, 0.065]], 0.026);
    addHairStrand([[0.095, 0.06, 0.04], [0.128, -0.11, 0.02], [0.118, -0.32, -0.02]], 0.03);
    addHairStrand([[-0.095, 0.06, 0.04], [-0.128, -0.11, 0.02], [-0.118, -0.32, -0.02]], 0.03);
    // Sculpted Thick Flowing Back Hair Curtain
    const backCurtain = new THREE.Mesh(
      createLatheLimb([
        [0.095, 0.02],
        [0.138, -0.14],
        [0.165, -0.34],
        [0.145, -0.44],
        [0.06, -0.47]
      ], 16),
      hairMat
    );
    backCurtain.scale.set(1.06, 1, 0.56);
    backCurtain.position.set(0, 0.04, -0.075);
    hairGroup.add(backCurtain);
  }

  // =========================================================================
  // 3. ARTICULATED ARMS, HANDS, PROPS (Rose & Ring Box)
  // =========================================================================
  const shX = isMale ? 0.195 : 0.17;
  const armR = isMale ? 0.044 : 0.036;

  function buildArm(sideSign) {
    const armGroup = new THREE.Group();
    armGroup.position.set(sideSign * shX, 0.445, 0);
    torsoGroup.add(armGroup);

    const upperArm = new THREE.Mesh(
      createLatheLimb([[armR * 0.85, -0.25], [armR * 0.92, -0.12], [armR * 1.08, 0.0], [armR * 0.7, 0.035]], 14),
      shirtMat
    );
    armGroup.add(upperArm);

    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(0, -0.245, 0);
    armGroup.add(forearmGroup);

    const forearm = new THREE.Mesh(
      createLatheLimb([[armR * 0.65, -0.23], [armR * 0.8, -0.11], [armR * 0.88, 0.0]], 14),
      shirtMat
    );
    forearmGroup.add(forearm);

    const hand = new THREE.Group();
    hand.position.set(0, -0.24, 0);
    forearmGroup.add(hand);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), skinMat);
    palm.scale.set(0.85, 1.35, 0.55);
    palm.position.set(0, -0.03, 0);
    hand.add(palm);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.025, 4, 6), skinMat);
    thumb.position.set(-sideSign * 0.024, -0.02, 0.012);
    thumb.rotation.z = sideSign * 0.45;
    hand.add(thumb);

    return { armGroup, forearmGroup, hand };
  }

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // Crimson Velvet Ring Box with Diamond (Propose)
  const ringBoxGroup = new THREE.Group();
  ringBoxGroup.position.set(0, -0.04, 0.09);
  ringBoxGroup.visible = false;
  rightArm.hand.add(ringBoxGroup);

  const boxBaseMat = new THREE.MeshStandardMaterial({ color: 0x831843, roughness: 0.85 });
  const boxBase = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.095), boxBaseMat);
  ringBoxGroup.add(boxBase);
  const boxLid = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.02, 0.095), boxBaseMat);
  boxLid.position.set(0, 0.06, -0.042);
  boxLid.rotation.x = -Math.PI / 2.3;
  ringBoxGroup.add(boxLid);
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.92, roughness: 0.18 });
  const ringBand = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 18), goldMat);
  ringBand.position.set(0, 0.042, 0);
  ringBand.rotation.x = Math.PI / 2;
  ringBoxGroup.add(ringBand);
  const diamondMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x93c5fd, emissiveIntensity: 0.8, roughness: 0.05 });
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), diamondMat);
  diamond.position.set(0, 0.068, 0);
  ringBoxGroup.add(diamond);
  const ringLight = new THREE.PointLight(0xffeedd, 0, 2.5);
  ringBoxGroup.add(ringLight);

  // 3D Pink Rose Stem (Flower Emote)
  const roseGroup = new THREE.Group();
  roseGroup.position.set(0, -0.04, 0.055);
  roseGroup.rotation.x = 0.85;
  roseGroup.visible = false;
  rightArm.hand.add(roseGroup);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3c, roughness: 0.7 });
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xf46089, roughness: 0.42 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.005, 0.30, 8), stemMat);
  stem.position.y = 0.06;
  roseGroup.add(stem);
  const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), petalMat);
  bloom.position.y = 0.22;
  bloom.scale.set(1, 0.88, 1);
  roseGroup.add(bloom);

  // =========================================================================
  // 4. TAPERED DRESS TROUSERS & SCULPTED OXFORD SHOES / CHELSEA BOOTS
  // =========================================================================
  const legX = isMale ? 0.095 : 0.088;
  const thighR = isMale ? 0.072 : 0.070;

  function buildLeg(sideSign) {
    const legGroup = new THREE.Group();
    legGroup.position.set(sideSign * legX, rootPelvisY, 0);
    avatarGroup.add(legGroup);

    const thigh = new THREE.Mesh(
      createLatheLimb([[thighR * 0.78, -0.40], [thighR * 0.92, -0.20], [thighR * 1.05, 0.0]], 16),
      trousersMat
    );
    legGroup.add(thigh);

    const calfGroup = new THREE.Group();
    calfGroup.position.set(0, -0.40, 0);
    legGroup.add(calfGroup);

    const calf = new THREE.Mesh(
      createLatheLimb([[thighR * 0.62, -0.39], [thighR * 0.76, -0.18], [thighR * 0.78, 0.0]], 16),
      trousersMat
    );
    calfGroup.add(calf);

    // Sculpted Footwear
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.41, 0.02);
    calfGroup.add(shoeGroup);

    if (!isMale) {
      // Mira Ankle Boot Shaft
      const ankleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.049, 0.09, 14), shoeMat);
      ankleShaft.position.set(0, 0.035, -0.02);
      shoeGroup.add(ankleShaft);
    }

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.022, 0.21), soleMat);
    sole.position.set(0, -0.052, 0.02);
    shoeGroup.add(sole);

    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.028, 0.068), soleMat);
    heel.position.set(0, -0.046, -0.052);
    shoeGroup.add(heel);

    // Sculpted rounded almond toe box & vamp
    const vamp = new THREE.Mesh(new THREE.CapsuleGeometry(0.043, 0.11, 6, 12), shoeMat);
    vamp.rotation.x = Math.PI / 2;
    vamp.scale.set(1.0, 1.0, 0.75);
    vamp.position.set(0, -0.018, 0.022);
    shoeGroup.add(vamp);

    return { legGroup, calfGroup };
  }

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  // =========================================================================
  // 5. FLOOR SHADOW, NAMETAG & SPEECH BUBBLE
  // =========================================================================
  const shadowTex = createShadowTex();
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  avatarGroup.add(shadowMesh);

  const nametagSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createNametagTex(name, isMale), transparent: true })
  );
  nametagSprite.position.set(0, 2.02, 0);
  nametagSprite.scale.set(1.25, 0.28, 1);
  if (options.hideNametag) nametagSprite.visible = false;
  avatarGroup.add(nametagSprite);

  let speechSprite = null;
  let speechTimer = null;
  function clearSpeech() {
    if (!speechSprite) return;
    avatarGroup.remove(speechSprite);
    speechSprite.material?.map?.dispose();
    speechSprite.material?.dispose();
    speechSprite.geometry?.dispose();
    speechSprite = null;
  }
  function showChatBubble(text) {
    clearSpeech();
    const mat = new THREE.SpriteMaterial({ map: createSpeechBubbleTex(text), transparent: true });
    speechSprite = new THREE.Sprite(mat);
    speechSprite.position.set(0, 2.42, 0);
    avatarGroup.add(speechSprite);
    gsap.fromTo(speechSprite.scale, { x: 0.1, y: 0.1 }, { x: 1.5, y: 0.52, duration: 0.3, ease: 'back.out(2)' });
    clearTimeout(speechTimer);
    speechTimer = setTimeout(clearSpeech, 4000);
  }

  // =========================================================================
  // 6. SMOOTH POSE & EMOTE ANIMATOR + LIVE APPEARANCE MUTATION
  // =========================================================================
  let walkCycle = 0;
  let idleTimer = 0;
  let blinkClock = 2.5 + Math.random() * 2.5;
  let blinkingNow = false;
  let currentAction = null;
  let actionTimer = 0;
  let isSeated = false;
  let isKneeling = false;
  let isSurprised = false;
  let isHoldingFlower = false;
  let isDancing = false;
  let holdingHandsSide = null;

  function redrawFace(blink = false) {
    drawStylizedFaceTexture(faceCanvas, {
      skin: stateColors.skin,
      eyes: stateColors.eyes,
      brows: stateColors.brows,
      isMale,
      isBlinking: blink
    });
    faceTex.needsUpdate = true;
  }

  function applyAppearance(patch = {}) {
    if (patch.height) avatarGroup.scale.setScalar(resolveHeight(patch.height));
    let dirtyFace = false;
    if (patch.skin) { stateColors.skin = patch.skin; skinMat.color.set(patch.skin); dirtyFace = true; }
    if (patch.eyes) { stateColors.eyes = patch.eyes; dirtyFace = true; }
    if (patch.brows) { stateColors.brows = patch.brows; dirtyFace = true; }
    if (patch.hair) {
      stateColors.hair = patch.hair;
      hairMat.color.set(patch.hair);
      if (!patch.brows) {
        stateColors.brows = patch.hair;
        dirtyFace = true;
      }
    }
    if (dirtyFace) redrawFace(blinkingNow);

    if (patch.shirt) {
      stateColors.shirt = patch.shirt;
      const old = shirtTex;
      shirtTex = createFabricWeaveTexture(patch.shirt, 0.07, 42);
      shirtMat.map = shirtTex;
      shirtMat.needsUpdate = true;
      old?.dispose();
    }
    if (patch.waistcoat) {
      stateColors.waistcoat = patch.waistcoat;
      const old = vestTex;
      vestTex = createFabricWeaveTexture(patch.waistcoat, 0.1, 56);
      waistcoatMat.map = vestTex;
      waistcoatMat.needsUpdate = true;
      old?.dispose();
    }
    if (patch.trousers) {
      stateColors.trousers = patch.trousers;
      const old = trouserTex;
      trouserTex = createFabricWeaveTexture(patch.trousers, 0.06, 48);
      trousersMat.map = trouserTex;
      trousersMat.needsUpdate = true;
      old?.dispose();
    }
    if (patch.shoes) {
      stateColors.shoes = patch.shoes;
      shoeMat.color.set(patch.shoes);
    }
  }

  function resetLimbTransforms() {
    leftLeg.legGroup.position.set(legX, rootPelvisY, 0);
    rightLeg.legGroup.position.set(-legX, rootPelvisY, 0);
    leftLeg.legGroup.rotation.set(0, 0, 0);
    rightLeg.legGroup.rotation.set(0, 0, 0);
    leftLeg.calfGroup.rotation.set(0, 0, 0);
    rightLeg.calfGroup.rotation.set(0, 0, 0);
    torsoGroup.position.set(0, rootPelvisY, 0);
    torsoGroup.rotation.set(0, 0, 0);
    leftArm.armGroup.rotation.set(0, 0, 0.08);
    rightArm.armGroup.rotation.set(0, 0, -0.08);
    leftArm.forearmGroup.rotation.set(0, 0, 0);
    rightArm.forearmGroup.rotation.set(0, 0, 0);
    headGroup.rotation.set(0, 0, 0);
  }
  resetLimbTransforms();

  function setSeated(v) {
    isSeated = Boolean(v);
    if (isSeated) {
      isKneeling = false;
      isSurprised = false;
      isDancing = false;
      ringBoxGroup.visible = false;
      ringLight.intensity = 0;
      currentAction = null;
    } else {
      resetLimbTransforms();
    }
  }

  function setKneeling(v) {
    isKneeling = Boolean(v);
    ringBoxGroup.visible = isKneeling;
    if (isKneeling) {
      isSeated = false;
      isSurprised = false;
      isDancing = false;
      ringLight.intensity = 1.8;
      currentAction = null;
    } else {
      ringLight.intensity = 0;
      resetLimbTransforms();
    }
  }

  function setSurprise(v) {
    isSurprised = Boolean(v);
    if (isSurprised) {
      isSeated = false;
      isKneeling = false;
      ringBoxGroup.visible = false;
      ringLight.intensity = 0;
    } else {
      resetLimbTransforms();
    }
  }

  function setFlower(v) {
    isHoldingFlower = Boolean(v);
    roseGroup.visible = isHoldingFlower;
    if (isHoldingFlower) {
      isSeated = false;
      isKneeling = false;
      isDancing = false;
      ringBoxGroup.visible = false;
    }
  }

  function setDance(v) {
    isDancing = Boolean(v);
    if (isDancing) {
      isSeated = false;
      isKneeling = false;
      currentAction = 'dance';
      actionTimer = 0;
    } else if (currentAction === 'dance') {
      currentAction = null;
      resetLimbTransforms();
    }
  }

  function setHoldingHands(v, side = 'right') { holdingHandsSide = v ? side : null; }
  function playGesture(action) { currentAction = action; actionTimer = 0; }

  function burstHearts(scene) {
    const emojis = ['💖', '💕', '✨', '🌸'];
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const x = c.getContext('2d');
    x.font = '44px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(emojis[Math.floor(Math.random() * emojis.length)], 32, 32);
    const tex = new THREE.CanvasTexture(c);
    const parent = scene || avatarGroup.parent || avatarGroup;
    for (let i = 0; i < 6; i++) {
      const m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 1 });
      const sp = new THREE.Sprite(m);
      sp.position.set(
        avatarGroup.position.x + (Math.random() - 0.5) * 0.5,
        avatarGroup.position.y + 1.45,
        avatarGroup.position.z + (Math.random() - 0.5) * 0.5
      );
      sp.scale.set(0.28, 0.28, 1);
      parent.add(sp);
      gsap.to(sp.position, { y: sp.position.y + 1.1, x: sp.position.x + (Math.random() - 0.5) * 0.7, duration: 1.4, delay: i * 0.08 });
      gsap.to(m, { opacity: 0, duration: 0.6, delay: 0.9 + i * 0.08, onComplete: () => { parent.remove(sp); m.dispose(); if (i === 5) tex.dispose(); } });
    }
  }

  function update(delta, isWalking, speed = 1) {
    const dt = Math.min(Math.max(Number.isFinite(delta) ? delta : 0.016, 0.001), 0.08);
    const damp = 1 - Math.exp(-10 * dt);
    const dampFast = 1 - Math.exp(-13 * dt);

    // Subtle Natural Eyelid Blink on Texture
    blinkClock -= dt;
    if (blinkClock <= 0) {
      if (!blinkingNow) {
        blinkingNow = true;
        redrawFace(true);
        blinkClock = 0.13;
      } else {
        blinkingNow = false;
        redrawFace(false);
        blinkClock = 2.6 + Math.random() * 3.0;
      }
    }

    if (isKneeling) {
      rightArm.armGroup.rotation.x = THREE.MathUtils.lerp(rightArm.armGroup.rotation.x, -Math.PI / 2.2, damp);
      rightArm.forearmGroup.rotation.x = THREE.MathUtils.lerp(rightArm.forearmGroup.rotation.x, -0.25, damp);
      leftArm.armGroup.rotation.x = THREE.MathUtils.lerp(leftArm.armGroup.rotation.x, -0.5, damp);
      rightLeg.legGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.legGroup.rotation.x, -1.25, damp);
      rightLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.calfGroup.rotation.x, 1.4, damp);
      leftLeg.legGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.legGroup.rotation.x, 0.48, damp);
      leftLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.calfGroup.rotation.x, -0.48, damp);
      torsoGroup.position.y = THREE.MathUtils.lerp(torsoGroup.position.y, 0.50, damp);
      leftLeg.legGroup.position.y = THREE.MathUtils.lerp(leftLeg.legGroup.position.y, 0.45, damp);
      rightLeg.legGroup.position.y = THREE.MathUtils.lerp(rightLeg.legGroup.position.y, 0.34, damp);
      diamond.rotation.y += dt * 3.2;
      return;
    }

    if (isSeated) {
      idleTimer += dt;
      leftLeg.legGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.legGroup.rotation.x, -Math.PI / 2 + 0.08, damp);
      rightLeg.legGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.legGroup.rotation.x, -Math.PI / 2 + 0.08, damp);
      leftLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.calfGroup.rotation.x, Math.PI / 2.15, damp);
      rightLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.calfGroup.rotation.x, Math.PI / 2.15, damp);
      torsoGroup.position.y = THREE.MathUtils.lerp(torsoGroup.position.y, 0.56, damp);
      leftLeg.legGroup.position.y = THREE.MathUtils.lerp(leftLeg.legGroup.position.y, 0.56, damp);
      rightLeg.legGroup.position.y = THREE.MathUtils.lerp(rightLeg.legGroup.position.y, 0.56, damp);
      leftArm.armGroup.rotation.x = THREE.MathUtils.lerp(leftArm.armGroup.rotation.x, -0.35, damp);
      rightArm.armGroup.rotation.x = THREE.MathUtils.lerp(rightArm.armGroup.rotation.x, -0.35, damp);
      headGroup.rotation.y = Math.sin(idleTimer * 0.8) * 0.06;
      return;
    }

    if (isWalking) {
      walkCycle += dt * 9.2 * speed;
      const swingL = Math.sin(walkCycle) * 0.52;
      const swingR = -swingL;
      leftLeg.legGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.legGroup.rotation.x, swingL, dampFast);
      rightLeg.legGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.legGroup.rotation.x, swingR, dampFast);
      leftLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.calfGroup.rotation.x, Math.max(0, -Math.sin(walkCycle) * 0.55), dampFast);
      rightLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.calfGroup.rotation.x, Math.max(0, Math.sin(walkCycle) * 0.55), dampFast);
      leftArm.armGroup.rotation.x = THREE.MathUtils.lerp(leftArm.armGroup.rotation.x, swingR * 0.72, dampFast);
      rightArm.armGroup.rotation.x = THREE.MathUtils.lerp(rightArm.armGroup.rotation.x, isHoldingFlower ? -0.78 : swingL * 0.72, dampFast);
      torsoGroup.position.y = rootPelvisY + Math.abs(Math.sin(walkCycle)) * 0.028;
      torsoGroup.rotation.z = Math.sin(walkCycle) * 0.018;
      leftLeg.legGroup.position.y = rootPelvisY;
      rightLeg.legGroup.position.y = rootPelvisY;
    } else {
      idleTimer += dt;
      leftLeg.legGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.legGroup.rotation.x, 0, damp);
      rightLeg.legGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.legGroup.rotation.x, 0, damp);
      leftLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(leftLeg.calfGroup.rotation.x, 0, damp);
      rightLeg.calfGroup.rotation.x = THREE.MathUtils.lerp(rightLeg.calfGroup.rotation.x, 0, damp);
      leftLeg.legGroup.position.y = THREE.MathUtils.lerp(leftLeg.legGroup.position.y, rootPelvisY, damp);
      rightLeg.legGroup.position.y = THREE.MathUtils.lerp(rightLeg.legGroup.position.y, rootPelvisY, damp);
      leftArm.armGroup.rotation.x = THREE.MathUtils.lerp(leftArm.armGroup.rotation.x, 0, damp);
      leftArm.armGroup.rotation.z = THREE.MathUtils.lerp(leftArm.armGroup.rotation.z, 0.08, damp);
      rightArm.armGroup.rotation.x = THREE.MathUtils.lerp(rightArm.armGroup.rotation.x, isHoldingFlower ? -0.82 : 0, damp);
      rightArm.armGroup.rotation.z = THREE.MathUtils.lerp(rightArm.armGroup.rotation.z, isHoldingFlower ? 0.14 : -0.08, damp);
      rightArm.forearmGroup.rotation.x = THREE.MathUtils.lerp(rightArm.forearmGroup.rotation.x, isHoldingFlower ? -0.4 : 0, damp);
      leftArm.forearmGroup.rotation.x = THREE.MathUtils.lerp(leftArm.forearmGroup.rotation.x, 0, damp);
      torsoGroup.position.y = rootPelvisY + Math.sin(idleTimer * 2.1) * 0.01;
      torsoGroup.rotation.z = THREE.MathUtils.lerp(torsoGroup.rotation.z, 0, damp);
      headGroup.rotation.y = Math.sin(idleTimer * 0.7) * 0.04;
    }

    if (currentAction === 'wave') {
      actionTimer += dt;
      rightArm.armGroup.rotation.x = Math.PI - 0.25;
      rightArm.armGroup.rotation.z = Math.sin(actionTimer * 13) * 0.32 - 0.35;
      if (actionTimer > 2.6) { currentAction = null; resetLimbTransforms(); }
    } else if (currentAction === 'dance' || isDancing) {
      actionTimer += dt;
      const g = actionTimer * 6.5;
      leftArm.armGroup.rotation.x = -0.95 + Math.sin(g) * 0.52;
      leftArm.armGroup.rotation.z = 0.38 + Math.cos(g) * 0.26;
      leftArm.forearmGroup.rotation.x = -0.85;
      rightArm.armGroup.rotation.x = -0.95 - Math.sin(g) * 0.52;
      rightArm.armGroup.rotation.z = -0.38 - Math.cos(g) * 0.26;
      rightArm.forearmGroup.rotation.x = -0.85;
      torsoGroup.rotation.z = Math.sin(g * 0.5) * 0.09;
      torsoGroup.position.y = rootPelvisY - 0.02 + Math.abs(Math.sin(g)) * 0.05;
      leftLeg.legGroup.rotation.x = Math.sin(g) * 0.16;
      rightLeg.legGroup.rotation.x = -Math.sin(g) * 0.16;
    } else if (currentAction === 'celebrate') {
      actionTimer += dt;
      leftArm.armGroup.rotation.x = -Math.PI + 0.35;
      rightArm.armGroup.rotation.x = -Math.PI + 0.35;
      torsoGroup.position.y = rootPelvisY + Math.abs(Math.sin(actionTimer * 7)) * 0.07;
      if (actionTimer > 2.5) { currentAction = null; resetLimbTransforms(); }
    } else if (currentAction === 'nice' || currentAction === 'agree') {
      actionTimer += dt;
      headGroup.rotation.x = Math.sin(actionTimer * 8) * 0.16;
      if (currentAction === 'nice') {
        rightArm.armGroup.rotation.x = -0.7;
        rightArm.forearmGroup.rotation.x = -1.0;
      }
      if (actionTimer > 2.2) { currentAction = null; resetLimbTransforms(); }
    } else if (currentAction === 'blow_kiss') {
      actionTimer += dt;
      rightArm.armGroup.rotation.x = -1.2;
      rightArm.forearmGroup.rotation.x = actionTimer > 0.7 ? -0.15 : -1.4;
      if (actionTimer > 2.0) { currentAction = null; resetLimbTransforms(); }
    }
  }

  function dispose() {
    clearTimeout(speechTimer);
    clearSpeech();
    avatarGroup.traverse((c) => {
      if (c.isMesh || c.isSprite) {
        c.geometry?.dispose();
        if (c.material) {
          c.material.map?.dispose();
          c.material.dispose();
        }
      }
    });
  }

  return {
    group: avatarGroup,
    name,
    gender,
    isMale,
    update,
    playGesture,
    showChatBubble,
    burstHearts,
    setSeated,
    setKneeling,
    setSurprise,
    setHoldingHands,
    setFlower,
    setDance,
    applyAppearance,
    isKneeling: () => isKneeling,
    isSeated: () => isSeated,
    isHoldingFlower: () => isHoldingFlower,
    isDancing: () => isDancing,
    dispose
  };
}
