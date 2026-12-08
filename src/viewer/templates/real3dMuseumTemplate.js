/**
 * @file src/viewer/templates/real3dMuseumTemplate.js
 * @description "Real 3D Museum" — Giftvera-style contemporary 3D virtual art gallery featuring
 * the Cream Stone Courtyard Avatar Customizer (Kai & Mira presets, 8 appearance layers),
 * Porcelain tile floor, black coffered track-lit ceiling, matte-black feature partition with
 * dedication plinth, wing galleries, flush-mounted cinema wall with Sit benches, 12-action
 * React drawer (Flower, Propose, Dance, Partner emotes), FPS pill, and 4-player multiplayer.
 */

import * as THREE from 'three';
import confetti from 'canvas-confetti';
import './real3dMuseum.css';
import { soundFx } from '../audioSynth.js';
import { createReal3DAvatar } from './real3dAvatarBuilder.js';
import { MuseumMultiplayer } from './museumMultiplayer.js';
import { getMediaFromIndexedDB } from '../../models/siteStorage.js';
import { detectDeviceTier, getOptimalPixelRatio, disposeThreeScene } from './threePerf.js';

const APPEARANCE_PALETTES = {
  skin: [
    { name: 'Original', hex: '#e0b394' },
    { name: 'Sand', hex: '#d8ab88' },
    { name: 'Honey', hex: '#b6835c' },
    { name: 'Sienna', hex: '#8b5b3c' },
    { name: 'Umber', hex: '#5c3a28' }
  ],
  hair: [
    { name: 'Original', hex: '#19181a' },
    { name: 'Black', hex: '#0d0d0f' },
    { name: 'Espresso', hex: '#2b1d17' },
    { name: 'Chestnut', hex: '#4f3322' },
    { name: 'Auburn', hex: '#682c21' },
    { name: 'Ash', hex: '#63605b' },
    { name: 'Blonde', hex: '#c59b5c' }
  ],
  eyes: [
    { name: 'Original', hex: '#2f2218' },
    { name: 'Obsidian', hex: '#141416' },
    { name: 'Emerald', hex: '#1f5b43' },
    { name: 'Hazel', hex: '#694e2c' },
    { name: 'Azure', hex: '#29659e' },
    { name: 'Violet', hex: '#5f468c' }
  ],
  brows: [
    { name: 'Original', hex: '#19181a' },
    { name: 'Soft Black', hex: '#222124' },
    { name: 'Espresso', hex: '#38251c' },
    { name: 'Chestnut', hex: '#5c3b28' },
    { name: 'Ash', hex: '#5c5852' }
  ],
  shirt: [
    { name: 'Original', hex: '#135356' },
    { name: 'Terracotta', hex: '#8f3f2c' },
    { name: 'Ivory', hex: '#ebe4db' },
    { name: 'Slate', hex: '#3e4d5e' },
    { name: 'Crimson', hex: '#7a2232' },
    { name: 'Sage', hex: '#3a5746' },
    { name: 'Onyx', hex: '#1c1d20' }
  ],
  waistcoat: [
    { name: 'Original', hex: '#474540' },
    { name: 'Charcoal', hex: '#29292b' },
    { name: 'Espresso', hex: '#4a362a' },
    { name: 'Sand', hex: '#b3a38c' },
    { name: 'Burgundy', hex: '#5c232d' },
    { name: 'Midnight', hex: '#1e283b' }
  ],
  trousers: [
    { name: 'Original', hex: '#384050' },
    { name: 'Charcoal', hex: '#34363b' },
    { name: 'Onyx', hex: '#18181b' },
    { name: 'Khaki', hex: '#8f7d64' },
    { name: 'Stone', hex: '#c4bdb0' }
  ],
  shoes: [
    { name: 'Original', hex: '#5c2d1b' },
    { name: 'Chelsea', hex: '#40261b' },
    { name: 'Black', hex: '#141415' },
    { name: 'Oxblood', hex: '#5e2124' },
    { name: 'Tan', hex: '#946239' }
  ]
};

const EMOTE_LIST = [
  { id: 'wave', icon: '👋', label: 'Wave' },
  { id: 'nice', icon: '👍', label: 'Nice' },
  { id: 'agree', icon: '✔', label: 'Agree' },
  { id: 'celebrate', icon: '🎉', label: 'Celebrate' },
  { id: 'blow_kiss', icon: '🤍', label: 'Blow a kiss' },
  { id: 'dance', icon: '🎵', label: 'Dance' },
  { id: 'surprised', icon: '😮', label: 'Surprised' },
  { id: 'flower', icon: '🌷', label: 'Flower' },
  { id: 'propose', icon: '💍', label: 'Propose' },
  { id: 'hold_hands', icon: '🤝', label: 'Hold hands' },
  { id: 'kiss', icon: '💋', label: 'Kiss' },
  { id: 'carry', icon: '🫂', label: 'Carry' }
];

function escHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createAshlarTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ede6dc';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(155, 142, 125, 0.36)';
  ctx.lineWidth = 3;
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (r % 2) * 85;
    for (let x = offset; x < 512; x += 170) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2.2);
  return tex;
}

function createPorcelainFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e5ded1';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = `rgba(210, 200, 185, ${Math.random() * 0.12})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 14, 14);
  }
  ctx.strokeStyle = 'rgba(130, 122, 110, 0.32)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11, 14);
  return tex;
}

function createHeaderSignTexture(text) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2ece2';
  ctx.fillRect(0, 0, 1024, 160);
  ctx.fillStyle = '#2a241d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 62px Georgia, serif';
  ctx.fillText(String(text || 'Real 3D Museum').slice(0, 28), 512, 82);
  return new THREE.CanvasTexture(c);
}

function createPlaqueStandTexture(title, recipient, subtitle, dedication, estDate) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#171717';
  ctx.fillRect(0, 0, 768, 512);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 732, 476);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.font = '700 20px sans-serif';
  ctx.fillText('A PRIVATE EXHIBITION', 384, 72);

  ctx.fillStyle = '#f8f5ef';
  ctx.font = '600 54px Georgia, serif';
  ctx.fillText(`For ${recipient || 'You'}`.slice(0, 22), 384, 145);

  ctx.fillStyle = '#d4af37';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText(String(title || 'Real 3D Museum').slice(0, 36), 384, 200);

  ctx.fillStyle = 'rgba(248, 245, 239, 0.85)';
  ctx.font = '25px sans-serif';
  const words = String(dedication || subtitle || '').split(/\s+/);
  let line = '';
  let y = 264;
  for (const w of words) {
    if (`${line} ${w}`.length > 42) {
      ctx.fillText(line.trim(), 384, y);
      line = w + ' ';
      y += 34;
      if (y > 410) break;
    } else {
      line += w + ' ';
    }
  }
  if (line.trim() && y <= 415) ctx.fillText(line.trim(), 384, y);

  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(estDate || 'Private Collection', 384, 464);

  return new THREE.CanvasTexture(c);
}

function createWallWashTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 30, 8, 128, 130, 155);
    grad.addColorStop(0, 'rgba(255, 248, 232, 0.55)');
    grad.addColorStop(0.55, 'rgba(255, 244, 220, 0.16)');
    grad.addColorStop(1, 'rgba(255, 244, 220, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(c);
}

function resolveMediaSource(src, cb) {
  if (!src) return;
  if (typeof src === 'string' && src.startsWith('idb://')) {
    getMediaFromIndexedDB(src.slice(6)).then((url) => cb(url || null)).catch(() => cb(null));
  } else {
    cb(src);
  }
}

export function renderReal3DMuseumTemplate(root, data) {
  const perf = detectDeviceTier();
  const recipient = data?.recipientName || 'Emily';
  const museumTitle = data?.museumTitle || 'Our Museum';
  const defaultPhotos = [
    { id: 1, image: '/images/couple/couple-01.webp', title: 'The Golden Spark', date: 'The Beginning', desc: 'Where every memory quietly started.' },
    { id: 2, image: '/images/couple/couple-02.webp', title: 'Golden Afternoon', date: 'Together', desc: 'Laughter we never want to forget.' },
    { id: 3, image: '/images/couple/couple-03.webp', title: 'City Sanctuary', date: 'Late Night', desc: 'Conversations under quiet lights.' },
    { id: 4, image: '/images/couple/couple-04.webp', title: 'Quiet Grace', date: 'Always', desc: 'Every frame feels brighter with you in it.' },
    { id: 5, image: '/images/couple/couple-05.webp', title: 'Roadtrip Horizon', date: 'Summer', desc: 'Music up, windows down, nowhere to rush.' },
    { id: 6, image: '/images/couple/couple-08.webp', title: 'Centerpiece Memory', date: 'Forever', desc: 'A room built for just the two of us.' }
  ];
  const photos = (data?.photos && data.photos.length > 0) ? data.photos : defaultPhotos;

  const appearance = {
    preset: 'kai',
    height: 'average',
    skin: APPEARANCE_PALETTES.skin[0].hex,
    hair: APPEARANCE_PALETTES.hair[0].hex,
    eyes: APPEARANCE_PALETTES.eyes[0].hex,
    brows: APPEARANCE_PALETTES.brows[0].hex,
    shirt: APPEARANCE_PALETTES.shirt[0].hex,
    waistcoat: APPEARANCE_PALETTES.waistcoat[0].hex,
    trousers: APPEARANCE_PALETTES.trousers[0].hex,
    shoes: APPEARANCE_PALETTES.shoes[0].hex
  };
  let activePartTab = 'skin';
  let isCloseup = false;
  let previewAngle = 0;

  root.innerHTML = `
    <div class="r3m-root" id="r3mRoot">
      <div class="r3m-canvas-host" id="r3mCanvasHost"></div>

      <!-- PHASE 1: Cream Stone Pre-Entry Avatar Studio -->
      <div class="r3m-lobby" id="r3mLobby">
        <div class="r3m-lobby-top">
          <button type="button" class="r3m-icon-square" id="r3mLobbyFs" aria-label="Fullscreen">⛶</button>
          <h1 class="r3m-lobby-title">Choose who walks in.</h1>
          <button type="button" class="r3m-icon-square" id="r3mLobbyInfo" aria-label="Info">ⓘ</button>
        </div>

        <div class="r3m-lobby-stage-ctrls">
          <button type="button" class="r3m-circle-btn" id="r3mRotLeft" aria-label="Rotate Left">‹</button>
          <button type="button" class="r3m-closeup-btn" id="r3mCloseupBtn">Close-up</button>
          <button type="button" class="r3m-circle-btn" id="r3mRotRight" aria-label="Rotate Right">›</button>
        </div>

        <div class="r3m-look-sheet" id="r3mLookSheet">
          <h2 class="r3m-look-heading">Your look</h2>
          <div class="r3m-seg-row r3m-seg-2">
            <button type="button" class="r3m-pill-opt is-active" data-preset="kai">
              <span class="r3m-initial-badge">K</span> <span>Kai</span>
            </button>
            <button type="button" class="r3m-pill-opt" data-preset="mira">
              <span class="r3m-initial-badge">M</span> <span>Mira</span>
            </button>
          </div>
          <div class="r3m-seg-row r3m-seg-3">
            <button type="button" class="r3m-pill-opt" data-height="short">Short</button>
            <button type="button" class="r3m-pill-opt is-active" data-height="average">Average</button>
            <button type="button" class="r3m-pill-opt" data-height="tall">Tall</button>
          </div>

          <div class="r3m-part-tabs" id="r3mPartTabs">
            <button type="button" class="r3m-part-tab is-active" data-part="skin">Skin</button>
            <button type="button" class="r3m-part-tab" data-part="hair">Hair</button>
            <button type="button" class="r3m-part-tab" data-part="eyes">Eyes</button>
            <button type="button" class="r3m-part-tab" data-part="brows">Brows</button>
            <button type="button" class="r3m-part-tab" data-part="shirt" id="r3mShirtTabLabel">Shirt</button>
            <button type="button" class="r3m-part-tab" data-part="waistcoat" id="r3mWaistcoatTab">Waistcoat</button>
            <button type="button" class="r3m-part-tab" data-part="trousers">Trousers</button>
            <button type="button" class="r3m-part-tab" data-part="shoes">Shoes</button>
          </div>

          <div class="r3m-swatch-header">
            <span id="r3mSwatchCategoryLabel">Skin tone</span>
            <span id="r3mSwatchActiveLabel">Original</span>
          </div>
          <div class="r3m-swatches" id="r3mSwatches"></div>

          <div class="r3m-name-row">
            <input type="text" class="r3m-name-input" id="r3mVisitorName" value="${escHtml(data?.senderName && data.senderName !== 'Yours Always' ? data.senderName : 'Ayaan')}" placeholder="Your name" maxlength="20" />
            <button type="button" class="r3m-enter-btn" id="r3mEnterBtn">Enter</button>
          </div>
          <input type="color" id="r3mCustomColor" style="position:fixed; opacity:0; pointer-events:none;" />
        </div>
      </div>

      <!-- PHASE 2: Loading Curtain -->
      <div class="r3m-loading" id="r3mLoading">
        <h2 class="r3m-loading-title">${escHtml(museumTitle)}</h2>
        <div class="r3m-loading-track"><div class="r3m-loading-fill" id="r3mLoadingFill"></div></div>
        <div class="r3m-loading-meta">
          <span id="r3mLoadingSub">Adjusting the picture</span>
          <span id="r3mLoadingPct">0%</span>
        </div>
      </div>

      <!-- PHASE 3: In-World Gallery HUD -->
      <div class="r3m-hud" id="r3mHud">
        <div class="r3m-fps-pill" id="r3mFpsPill">60 fps · 16.6 ms</div>

        <div class="r3m-top-bar" role="toolbar" aria-label="Museum controls">
          <button type="button" class="r3m-hud-btn" id="r3mBtnView" title="Toggle First / Third Person">👁</button>
          <button type="button" class="r3m-hud-btn" id="r3mBtnReact" title="Emotes &amp; Reactions">☺</button>
          <span class="r3m-hud-sep"></span>
          <button type="button" class="r3m-hud-btn" id="r3mBtnAudio" title="Sound &amp; Music">🔊</button>
          <button type="button" class="r3m-hud-btn" id="r3mBtnFs" title="Fullscreen">⛶</button>
          <button type="button" class="r3m-hud-btn" id="r3mBtnSettings" title="Gallery Settings">🎚</button>
        </div>

        <div class="r3m-react-panel" id="r3mReactPanel">
          <div class="r3m-react-head">
            <span>React</span>
            <button type="button" id="r3mCloseReact" style="background:transparent;border:0;color:#fff;cursor:pointer;font-size:15px;">✕</button>
          </div>
          <div class="r3m-react-grid">
            ${EMOTE_LIST.map((em) => `
              <button type="button" class="r3m-emote-btn" data-emote="${em.id}">
                <span>${em.icon}</span>
                <span>${em.label}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="r3m-prox-bar">
          <button type="button" class="r3m-zoom-orb" id="r3mZoomOrb" title="Inspect Artwork">🔍+</button>
          <button type="button" class="r3m-sit-pill" id="r3mSitPill">Sit</button>
        </div>

        <div class="r3m-joy-wrap" id="r3mJoyWrap">
          <span class="r3m-joy-label">Move</span>
          <div class="r3m-joy-base" id="r3mJoyBase">
            <div class="r3m-joy-knob" id="r3mJoyKnob"></div>
          </div>
        </div>

        <button type="button" class="r3m-jump-btn" id="r3mJumpBtn" aria-label="Jump">↑</button>
      </div>

      <div class="r3m-toast" id="r3mToast"></div>

      <!-- Inspect / Settings Modal -->
      <div class="r3m-modal" id="r3mModal">
        <div class="r3m-modal-card" id="r3mModalCard"></div>
      </div>

      <video id="r3mCinemaVideo" playsinline muted loop preload="metadata" crossorigin="anonymous" style="display:none;"></video>
    </div>
  `;

  const host = root.querySelector('#r3mCanvasHost');
  const lobbyEl = root.querySelector('#r3mLobby');
  const loadingEl = root.querySelector('#r3mLoading');
  const hudEl = root.querySelector('#r3mHud');
  const toastEl = root.querySelector('#r3mToast');
  const modalEl = root.querySelector('#r3mModal');
  const modalCard = root.querySelector('#r3mModalCard');
  const fpsPill = root.querySelector('#r3mFpsPill');
  const zoomOrb = root.querySelector('#r3mZoomOrb');
  const sitPill = root.querySelector('#r3mSitPill');
  const reactPanel = root.querySelector('#r3mReactPanel');

  // Ambient Museum Soundtrack
  const bgAudioEl = typeof Audio !== 'undefined' ? new Audio(data?.audioSrc || '/audio/alfaaz.mp3') : null;
  if (bgAudioEl) {
    bgAudioEl.loop = true;
    bgAudioEl.volume = 0.45;
  }
  let audioMuted = false;

  // Three.js Renderer & Scene State
  let disposed = false;
  let rafId = null;
  let mp = null;
  const peersMap = new Map();
  let phase = 'lobby'; // 'lobby' | 'gallery'

  const renderer = new THREE.WebGLRenderer({
    antialias: perf.tier !== 'low',
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(getOptimalPixelRatio(perf.tier));
  renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault(), false);
  host.appendChild(renderer.domElement);

  const texLoader = new THREE.TextureLoader();
  const wallBoxes = []; // [minX, maxX, minZ, maxZ]
  const artworks = []; // { x, y, z, title, date, desc, image, isCinema, videoUrl }
  const benches = []; // { x, z, rotY, sitZOffset }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2400);
  }

  // ---------------- LOBBY SCENE (Exterior Double Oak Doors & Steps) ----------------
  const lobbyScene = new THREE.Scene();
  lobbyScene.background = new THREE.Color(0xeae2d6);
  lobbyScene.fog = new THREE.Fog(0xeae2d6, 12, 26);

  const lobbyCam = new THREE.PerspectiveCamera(42, (host.clientWidth || 1) / (host.clientHeight || 1), 0.1, 40);
  lobbyCam.position.set(0, 1.38, 4.4);
  lobbyCam.lookAt(0, 1.05, 0);

  lobbyScene.add(new THREE.HemisphereLight(0xfffaf0, 0xcbc2b4, 1.05));
  const lobbySun = new THREE.DirectionalLight(0xfff5e4, 1.2);
  lobbySun.position.set(3.5, 6, 5);
  lobbyScene.add(lobbySun);
  const lobbyRim = new THREE.DirectionalLight(0xf6f1e6, 0.55);
  lobbyRim.position.set(-2.5, 4.2, -4.5);
  lobbyScene.add(lobbyRim);

  const stoneMat = new THREE.MeshStandardMaterial({ map: createAshlarTexture(), roughness: 0.86 });
  const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.72 });
  const oakDoorMat = new THREE.MeshStandardMaterial({ color: 0x6b3a1d, roughness: 0.56 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a861, metalness: 0.85, roughness: 0.25 });

  // Courtyard floor + facade + columns + double oak doors + steps
  const courtyard = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), new THREE.MeshStandardMaterial({ color: 0xe3dacb, roughness: 0.82 }));
  courtyard.rotation.x = -Math.PI / 2;
  courtyard.receiveShadow = true;
  lobbyScene.add(courtyard);

  const facade = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 0.5), stoneMat);
  facade.position.set(0, 4, -2.0);
  lobbyScene.add(facade);

  const headerPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.42),
    new THREE.MeshStandardMaterial({ map: createHeaderSignTexture(museumTitle), roughness: 0.65 })
  );
  headerPlaque.position.set(0, 3.05, -1.72);
  lobbyScene.add(headerPlaque);

  [-1.55, 1.55].forEach((px) => {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.3, 0.36), limestoneMat);
    pilaster.position.set(px, 1.65, -1.65);
    lobbyScene.add(pilaster);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.34, 0.42), limestoneMat);
  lintel.position.set(0, 3.05, -1.66);
  lobbyScene.add(lintel);

  const doorL = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.55, 0.12), oakDoorMat);
  doorL.position.set(-0.55, 1.48, -1.66);
  const doorR = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.55, 0.12), oakDoorMat);
  doorR.position.set(0.55, 1.48, -1.66);
  lobbyScene.add(doorL, doorR);

  [-0.28, 0.28].forEach((hx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 8, 18), brassMat);
    ring.position.set(hx, 1.32, -1.58);
    lobbyScene.add(ring);
  });

  // 3 stepped cream stone stairs
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.4 + s * 0.6, 0.14, 0.65 + s * 0.5), limestoneMat);
    step.position.set(0, 0.28 - s * 0.11, -1.25 + s * 0.25);
    step.receiveShadow = true;
    lobbyScene.add(step);
  }

  let lobbyAvatar = createReal3DAvatar('Ayaan', 'male', true, {
    theme: 'real_gallery',
    appearance,
    hideNametag: true
  });
  lobbyAvatar.group.position.set(0, 0.13, -0.25);
  lobbyScene.add(lobbyAvatar.group);

  function rebuildLobbyAvatar() {
    const g = appearance.preset === 'mira' ? 'female' : 'male';
    const curRot = lobbyAvatar ? lobbyAvatar.group.rotation.y : 0;
    lobbyScene.remove(lobbyAvatar.group);
    lobbyAvatar.dispose();
    lobbyAvatar = createReal3DAvatar(root.querySelector('#r3mVisitorName')?.value || 'Visitor', g, true, {
      theme: 'real_gallery',
      appearance,
      hideNametag: true
    });
    lobbyAvatar.group.position.set(0, 0.13, -0.25);
    lobbyAvatar.group.rotation.y = curRot;
    lobbyScene.add(lobbyAvatar.group);
  }

  // Swatch UI helpers
  function renderSwatches() {
    const wrap = root.querySelector('#r3mSwatches');
    const catLbl = root.querySelector('#r3mSwatchCategoryLabel');
    const activeLbl = root.querySelector('#r3mSwatchActiveLabel');
    const partNames = {
      skin: 'Skin tone',
      hair: 'Hair colour',
      eyes: 'Eye colour',
      brows: 'Brow shade',
      shirt: appearance.preset === 'mira' ? 'Top colour' : 'Shirt colour',
      waistcoat: 'Waistcoat',
      trousers: 'Trousers',
      shoes: 'Shoe leather'
    };
    catLbl.textContent = partNames[activePartTab] || activePartTab;
    const list = APPEARANCE_PALETTES[activePartTab] || [];
    const curVal = String(appearance[activePartTab] || '').toLowerCase();
    const matched = list.find((item) => item.hex.toLowerCase() === curVal);
    activeLbl.textContent = matched ? matched.name : 'Custom';

    wrap.innerHTML = `
      ${list.map((sw) => `
        <button type="button" class="r3m-swatch-btn ${curVal === sw.hex.toLowerCase() ? 'is-active' : ''}" data-hex="${sw.hex}">
          <span class="r3m-swatch-dot" style="background:${sw.hex};"></span>
          <span>${sw.name}</span>
        </button>
      `).join('')}
      ${activePartTab !== 'skin' ? `
        <button type="button" class="r3m-swatch-btn ${!matched ? 'is-active' : ''}" id="r3mCustomSwatchBtn">
          <span class="r3m-swatch-dot" style="background:conic-gradient(#f43f5e,#f59e0b,#10b981,#3b82f6,#a855f7,#f43f5e);"></span>
          <span>Custom</span>
        </button>
      ` : ''}
    `;

    wrap.querySelectorAll('[data-hex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-hex');
        appearance[activePartTab] = hex;
        lobbyAvatar.applyAppearance({ [activePartTab]: hex });
        renderSwatches();
      });
    });

    wrap.querySelector('#r3mCustomSwatchBtn')?.addEventListener('click', () => {
      const picker = root.querySelector('#r3mCustomColor');
      picker.value = appearance[activePartTab] || '#ffffff';
      picker.onchange = () => {
        appearance[activePartTab] = picker.value;
        lobbyAvatar.applyAppearance({ [activePartTab]: picker.value });
        renderSwatches();
      };
      picker.click();
    });
  }
  renderSwatches();

  root.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appearance.preset = btn.getAttribute('data-preset');
      const isMira = appearance.preset === 'mira';
      root.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('is-active', b === btn));
      root.querySelector('#r3mShirtTabLabel').textContent = isMira ? 'Top' : 'Shirt';
      const waistcoatTab = root.querySelector('#r3mWaistcoatTab');
      if (waistcoatTab) waistcoatTab.style.display = isMira ? 'none' : '';
      if (isMira && activePartTab === 'waistcoat') {
        activePartTab = 'shirt';
        root.querySelectorAll('[data-part]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-part') === 'shirt'));
      }
      if (isMira) {
        if (appearance.shirt === '#135356') appearance.shirt = '#8f3f2c';
        if (appearance.trousers === '#384050') appearance.trousers = '#34363b';
        if (appearance.shoes === '#5c2d1b') appearance.shoes = '#40261b';
      } else {
        if (appearance.shirt === '#8f3f2c') appearance.shirt = '#135356';
        if (appearance.trousers === '#34363b') appearance.trousers = '#384050';
        if (appearance.shoes === '#40261b') appearance.shoes = '#5c2d1b';
      }
      rebuildLobbyAvatar();
      renderSwatches();
    });
  });

  root.querySelectorAll('[data-height]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appearance.height = btn.getAttribute('data-height');
      root.querySelectorAll('[data-height]').forEach((b) => b.classList.toggle('is-active', b === btn));
      lobbyAvatar.applyAppearance({ height: appearance.height });
    });
  });

  root.querySelectorAll('[data-part]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePartTab = btn.getAttribute('data-part');
      root.querySelectorAll('[data-part]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderSwatches();
    });
  });

  root.querySelector('#r3mRotLeft')?.addEventListener('click', () => { previewAngle -= Math.PI / 4; });
  root.querySelector('#r3mRotRight')?.addEventListener('click', () => { previewAngle += Math.PI / 4; });
  root.querySelector('#r3mCloseupBtn')?.addEventListener('click', (e) => {
    isCloseup = !isCloseup;
    e.currentTarget.classList.toggle('is-active', isCloseup);
    e.currentTarget.textContent = isCloseup ? 'Full body' : 'Close-up';
  });

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      root.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
  root.querySelector('#r3mLobbyFs')?.addEventListener('click', toggleFullscreen);
  root.querySelector('#r3mBtnFs')?.addEventListener('click', toggleFullscreen);
  root.querySelector('#r3mLobbyInfo')?.addEventListener('click', () => {
    modalCard.innerHTML = `
      <h3 style="margin:0 0 8px; font-family:Fraunces,serif;">${escHtml(museumTitle)}</h3>
      <p style="margin:0 0 14px; font-size:13.5px; color:#d6d0c4; line-height:1.6;">
        Customize your character's height, skin tone, hair, eyes, and outfit, then step inside the 3D gallery.
        Walk freely with the joystick or WASD, zoom into memories, sit on gallery benches, watch the featured film, and send live reactions together with up to 4 visitors on the same link.
      </p>
      <button type="button" id="r3mCloseModalBtn" style="padding:10px 20px; border-radius:999px; border:0; background:#f6f1e6; color:#181715; font-weight:800; cursor:pointer;">Got it</button>
    `;
    modalEl.classList.add('is-open');
    modalCard.querySelector('#r3mCloseModalBtn')?.addEventListener('click', () => modalEl.classList.remove('is-open'));
  });

  // ---------------- INTERIOR MODERN ART GALLERY SCENE ----------------
  const galleryScene = new THREE.Scene();
  galleryScene.background = new THREE.Color(0xdad5cc);
  galleryScene.fog = new THREE.Fog(0xdad5cc, 28, 52);

  const galleryCam = new THREE.PerspectiveCamera(54, (host.clientWidth || 1) / (host.clientHeight || 1), 0.1, 70);
  let camYaw = 0;
  let camPitch = 0.24;
  let firstPersonMode = false;
  let showFpsHud = true;

  galleryScene.add(new THREE.HemisphereLight(0xfefcf8, 0xc7c0b4, 0.92));
  const keyDir = new THREE.DirectionalLight(0xfffaf0, 0.72);
  keyDir.position.set(6, 11, 8);
  galleryScene.add(keyDir);
  const rimDir = new THREE.DirectionalLight(0xf6f1e6, 0.42);
  rimDir.position.set(-6, 5.5, -10);
  galleryScene.add(rimDir);

  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 36),
    new THREE.MeshStandardMaterial({ map: createPorcelainFloorTexture(), roughness: 0.42, metalness: 0.04 })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  galleryScene.add(floorMesh);

  // Dark Coffered Charcoal Ceiling + Track Lighting Grid (frames 0004 & 0009)
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0x1d2228, roughness: 0.85 });
  const ceilH = 5.4;
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(28, 36), ceilMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = ceilH;
  galleryScene.add(ceiling);

  const beamMat = new THREE.MeshStandardMaterial({ color: 0x111519, roughness: 0.65, metalness: 0.3 });
  for (let gx = -12; gx <= 12; gx += 4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 36), beamMat);
    beam.position.set(gx, ceilH - 0.1, 0);
    galleryScene.add(beam);
  }
  for (let gz = -16; gz <= 16; gz += 4) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(28, 0.22, 0.14), beamMat);
    cross.position.set(0, ceilH - 0.1, gz);
    galleryScene.add(cross);
  }

  const plasterMat = new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.88 });
  const blackFeatureMat = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.76 });
  const frameBlackMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.45, metalness: 0.2 });
  const matBoardMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.85 });
  const whitePlinthMat = new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.62 });
  const washTex = createWallWashTexture();

  function addWall(cx, cz, w, d, h = ceilH, mat = plasterMat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(cx, h / 2, cz);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    galleryScene.add(mesh);
    wallBoxes.push([cx - w / 2 - 0.45, cx + w / 2 + 0.45, cz - d / 2 - 0.45, cz + d / 2 + 0.45]);
    return mesh;
  }

  // Outer Gallery Boundary Walls (26m wide x 34m deep)
  addWall(0, -17, 26, 0.5);
  addWall(0, 17, 26, 0.5);
  addWall(-13, 0, 0.5, 34);
  addWall(13, 0, 0.5, 34);

  // South Entrance Double Walnut Doors + White Molded Surround (behind spawn at z = 16.72)
  const doorSurroundMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.72 });
  const walnutDoorMat = new THREE.MeshStandardMaterial({ color: 0x562f18, roughness: 0.56 });
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 0.16), doorSurroundMat);
  doorHeader.position.set(0, 3.08, 16.68);
  galleryScene.add(doorHeader);
  [-1.44, 1.44].forEach((sx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.05, 0.14), doorSurroundMat);
    jamb.position.set(sx, 1.525, 16.7);
    galleryScene.add(jamb);
  });
  [-0.68, 0.68].forEach((dx) => {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.95, 0.08), walnutDoorMat);
    leaf.position.set(dx, 1.475, 16.72);
    galleryScene.add(leaf);
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 10), brassMat);
    pull.position.set(dx > 0 ? 0.11 : -0.11, 1.24, 16.65);
    galleryScene.add(pull);
  });
  [0.55, 1.5, 2.45].forEach((hy) => {
    [-1.31, 1.31].forEach((hx) => {
      const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.04), brassMat);
      hinge.position.set(hx, hy, 16.68);
      galleryScene.add(hinge);
    });
  });

  // Iconic Center Matte-Black Partition Wall (frame_0004)
  addWall(0, 5.2, 6.2, 0.45, 4.6, blackFeatureMat);

  // Wing Gallery Divider Walls for sightlines (frames 0005, 0008, 0009)
  addWall(-7.2, 1.5, 0.42, 8.2);
  addWall(7.2, 1.5, 0.42, 8.2);
  addWall(-8.6, -7.2, 5.8, 0.42);
  addWall(8.6, -7.2, 5.8, 0.42);

  // Entrance Plinth & Angled Dedication Plaque in front of black partition wall (frame_0004)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.88, 0.72), whitePlinthMat);
  plinth.position.set(0, 0.44, 6.35);
  galleryScene.add(plinth);
  wallBoxes.push([-0.95, 0.95, 5.8, 6.95]);

  const plaqueCanvasTex = createPlaqueStandTexture(
    museumTitle,
    recipient,
    data?.museumSubtitle || '',
    data?.museumDedication || 'Every memory here is worth revisiting.',
    data?.establishmentDate || '2026 Collection'
  );
  const plaquePanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.86, 0.05),
    new THREE.MeshStandardMaterial({ map: plaqueCanvasTex, roughness: 0.45 })
  );
  plaquePanel.position.set(0, 1.32, 6.35);
  plaquePanel.rotation.x = -0.35;
  galleryScene.add(plaquePanel);

  // Helper: Framed Gallery Photo + Warm Track Spotlight Wash + Light Can
  function mountGalleryArtwork(x, y, z, rotY, photoObj, isHero = false) {
    const fw = isHero ? 2.45 : 1.95;
    const fh = isHero ? 1.85 : 1.5;
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const backing = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.07), frameBlackMat);
    group.add(backing);

    const matBoard = new THREE.Mesh(new THREE.BoxGeometry(fw - 0.14, fh - 0.14, 0.08), matBoardMat);
    matBoard.position.z = 0.01;
    group.add(matBoard);

    const artMat = new THREE.MeshStandardMaterial({ color: 0xe7e2d8, roughness: 0.45 });
    const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.36, fh - 0.36), artMat);
    artPlane.position.z = 0.055;
    group.add(artPlane);

    resolveMediaSource(photoObj?.image, (url) => {
      if (!url) return;
      texLoader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        artMat.map = tex;
        artMat.color.setHex(0xffffff);
        artMat.needsUpdate = true;
      });
    });

    // Spotlight wall wash above picture (frames 0004 & 0009)
    const wash = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.7),
      new THREE.MeshBasicMaterial({ map: washTex, transparent: true, depthWrite: false, opacity: isHero ? 0.45 : 0.72 })
    );
    wash.position.set(0, 0.75, 0.02);
    group.add(wash);

    // Matte-black ceiling spotlight can aimed at painting
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.24, 10), frameBlackMat);
    can.position.set(0, ceilH - y - 0.45, 1.35);
    can.rotation.x = 0.75;
    group.add(can);

    galleryScene.add(group);
    artworks.push({
      x, y, z, rotY,
      title: photoObj?.title || 'Gallery Memory',
      date: photoObj?.date || '',
      desc: photoObj?.desc || '',
      image: photoObj?.image || '',
      isCinema: false
    });
  }

  // Hero photo on Black Entrance Partition Wall
  mountGalleryArtwork(0, 2.58, 5.45, 0, {
    image: data?.centerpieceImage || photos[0]?.image || '/images/couple/couple-08.webp',
    title: data?.centerpieceTitle || `For ${recipient}`,
    date: data?.establishmentDate || '',
    desc: data?.museumDedication || 'The centerpiece of our private exhibition.'
  }, true);

  // Populate Perimeter + Partition Alcove Slots cleanly
  const gallerySlots = [
    [-12.68, 2.35, 9.0, Math.PI / 2],
    [-12.68, 2.35, -1.5, Math.PI / 2],
    [12.68, 2.35, 9.0, -Math.PI / 2],
    [12.68, 2.35, -1.5, -Math.PI / 2],
    [-6.92, 2.35, 1.5, Math.PI / 2],
    [6.92, 2.35, 1.5, -Math.PI / 2],
    [-8.6, 2.35, -6.92, 0],
    [8.6, 2.35, -6.92, 0],
    [-8.6, 2.35, -7.48, Math.PI],
    [8.6, 2.35, -7.48, Math.PI],
    [-12.68, 2.35, -12.0, Math.PI / 2],
    [12.68, 2.35, -12.0, -Math.PI / 2]
  ];
  photos.forEach((p, idx) => {
    const slot = gallerySlots[idx % gallerySlots.length];
    if (idx < gallerySlots.length) {
      mountGalleryArtwork(slot[0], slot[1], slot[2], slot[3], p, false);
    }
  });

  // White Gallery Benches + Corner Botanical Plants (frames 0005–0007)
  function addBench(x, z, rotY = 0, w = 3.2) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.46, 0.85), whitePlinthMat);
    seat.position.set(x, 0.23, z);
    seat.rotation.y = rotY;
    seat.receiveShadow = true;
    seat.castShadow = true;
    galleryScene.add(seat);
    benches.push({ x, z, rotY, sitY: 0.48 });
  }
  addBench(0, -11.4, Math.PI, 4.2); // Cinema bench facing north wall
  addBench(-3.2, 5.2, 0, 2.2);
  addBench(3.2, 5.2, 0, 2.2);

  function addPlantPedestal(x, z) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 0.75), whitePlinthMat);
    base.position.set(x, 0.525, z);
    galleryScene.add(base);
    const pot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), matBoardMat);
    pot.position.set(x, 1.26, z);
    galleryScene.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b6344, roughness: 0.65 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 5), leafMat);
      frond.position.set(x + Math.cos(a) * 0.14, 1.66, z + Math.sin(a) * 0.14);
      frond.rotation.z = Math.cos(a) * 0.48;
      frond.rotation.x = Math.sin(a) * 0.48;
      galleryScene.add(frond);
    }
    wallBoxes.push([x - 0.6, x + 0.6, z - 0.6, z + 0.6]);
  }
  addPlantPedestal(-11.4, -5.6);
  addPlantPedestal(11.4, -5.6);

  // Flush-Mounted Widescreen Cinema Wall (frame_0007)
  const cinemaEl = root.querySelector('#r3mCinemaVideo');
  const cinemaMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.25 });
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 0.14), frameBlackMat);
  bezel.position.set(0, 2.55, -16.72);
  galleryScene.add(bezel);
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.45, 3.48), cinemaMat);
  screenMesh.position.set(0, 2.55, -16.64);
  galleryScene.add(screenMesh);

  let videoStarted = false;
  let cinemaTex = null;
  resolveMediaSource(data?.centerpieceVideo || '/video/couple_memories.mp4', (vUrl) => {
    if (disposed || !vUrl || !cinemaEl) return;
    cinemaEl.src = vUrl;
    const vTex = new THREE.VideoTexture(cinemaEl);
    vTex.colorSpace = THREE.SRGBColorSpace;
    cinemaTex = vTex;
    cinemaEl.addEventListener('loadeddata', () => {
      if (disposed) return;
      cinemaMat.map = vTex;
      cinemaMat.emissive = new THREE.Color(0xffffff);
      cinemaMat.emissiveMap = vTex;
      cinemaMat.emissiveIntensity = 0.88;
      cinemaMat.needsUpdate = true;
    }, { once: true });
  });
  resolveMediaSource(data?.centerpieceImage || '/images/couple/couple-01.webp', (imgUrl) => {
    if (disposed || !imgUrl) return;
    texLoader.load(imgUrl, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      if (!cinemaMat.map) {
        tex.colorSpace = THREE.SRGBColorSpace;
        cinemaMat.map = tex;
        cinemaMat.color.setHex(0xffffff);
        cinemaMat.needsUpdate = true;
      } else {
        tex.dispose();
      }
    });
  });

  artworks.push({
    x: 0, y: 2.55, z: -16.6, rotY: 0,
    title: data?.centerpieceTitle || 'Our Film',
    date: data?.establishmentDate || '',
    desc: data?.proposalSubtitle || 'Our story in motion.',
    image: data?.centerpieceImage || '/images/couple/couple-08.webp',
    isCinema: true,
    videoUrl: data?.centerpieceVideo || '/video/couple_memories.mp4'
  });

  // Player Physics State
  let playerAvatar = null;
  const playerPos = new THREE.Vector3(0, 0, 12.2);
  let playerVelY = 0;
  let playerRotY = Math.PI;
  let joyX = 0;
  let joyY = 0;
  const keys = {};

  // Keyboard + Orbit Drag Input
  const onKeyDown = (e) => { keys[e.code] = true; };
  const onKeyUp = (e) => { keys[e.code] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let dragCam = false;
  let dragPrevX = 0;
  let dragPrevY = 0;
  const canvasDom = renderer.domElement;
  const onCamDown = (e) => {
    if (phase !== 'gallery') return;
    dragCam = true;
    const pt = e.touches ? e.touches[0] : e;
    dragPrevX = pt.clientX;
    dragPrevY = pt.clientY;
  };
  const onCamMove = (e) => {
    if (!dragCam) return;
    const pt = e.touches ? e.touches[0] : e;
    camYaw -= (pt.clientX - dragPrevX) * 0.0055;
    camPitch = THREE.MathUtils.clamp(camPitch + (pt.clientY - dragPrevY) * 0.0038, -0.18, 0.72);
    dragPrevX = pt.clientX;
    dragPrevY = pt.clientY;
  };
  const onCamUp = () => { dragCam = false; };

  canvasDom.addEventListener('mousedown', onCamDown);
  window.addEventListener('mousemove', onCamMove);
  window.addEventListener('mouseup', onCamUp);
  canvasDom.addEventListener('touchstart', onCamDown, { passive: true });
  window.addEventListener('touchmove', onCamMove, { passive: true });
  window.addEventListener('touchend', onCamUp);

  // Virtual Joystick (Bottom-Left)
  const joyBase = root.querySelector('#r3mJoyBase');
  const joyKnob = root.querySelector('#r3mJoyKnob');
  let joyTouchId = null;
  function updateJoystick(clientX, clientY) {
    const rect = joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.42;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyX = dx / maxR;
    joyY = dy / maxR;
  }
  function resetJoystick() {
    joyTouchId = null;
    joyX = 0;
    joyY = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
  }
  const onJoyTouchMove = (e) => {
    if (joyTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        updateJoystick(t.clientX, t.clientY);
        break;
      }
    }
  };
  const onJoyTouchEnd = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) resetJoystick();
    }
  };
  joyBase.addEventListener('touchstart', (e) => {
    e.stopPropagation();
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    updateJoystick(t.clientX, t.clientY);
  }, { passive: true });
  window.addEventListener('touchmove', onJoyTouchMove, { passive: true });
  window.addEventListener('touchend', onJoyTouchEnd);
  let mouseJoy = false;
  const onJoyMouseMove = (e) => { if (mouseJoy) updateJoystick(e.clientX, e.clientY); };
  const onJoyMouseUp = () => { if (mouseJoy) { mouseJoy = false; resetJoystick(); } };
  joyBase.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    mouseJoy = true;
    updateJoystick(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', onJoyMouseMove);
  window.addEventListener('mouseup', onJoyMouseUp);

  function triggerJump() {
    if (!playerAvatar) return;
    if (playerAvatar.isSeated()) {
      playerAvatar.setSeated(false);
      playerPos.y = 0;
      sitPill.textContent = 'Sit';
    }
    if (playerPos.y <= 0.02) {
      playerVelY = 6.2;
      soundFx.pop(420);
    }
  }
  root.querySelector('#r3mJumpBtn')?.addEventListener('click', triggerJump);

  // Top-right HUD Controls
  root.querySelector('#r3mBtnView')?.addEventListener('click', (e) => {
    firstPersonMode = !firstPersonMode;
    e.currentTarget.classList.toggle('is-active', firstPersonMode);
    if (playerAvatar) playerAvatar.group.visible = !firstPersonMode;
    showToast(firstPersonMode ? 'First-person view' : 'Third-person view');
  });

  root.querySelector('#r3mBtnReact')?.addEventListener('click', (e) => {
    const open = reactPanel.classList.toggle('is-open');
    e.currentTarget.classList.toggle('is-active', open);
  });
  root.querySelector('#r3mCloseReact')?.addEventListener('click', () => {
    reactPanel.classList.remove('is-open');
    root.querySelector('#r3mBtnReact')?.classList.remove('is-active');
  });

  root.querySelector('#r3mBtnAudio')?.addEventListener('click', (e) => {
    audioMuted = !audioMuted;
    e.currentTarget.textContent = audioMuted ? '🔇' : '🔊';
    if (cinemaEl) cinemaEl.muted = audioMuted;
    if (bgAudioEl) bgAudioEl.muted = audioMuted;
  });

  root.querySelector('#r3mBtnSettings')?.addEventListener('click', () => {
    modalCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="margin:0; font-family:Fraunces,serif;">Gallery Settings</h3>
        <button type="button" id="r3mSetClose" style="background:transparent;border:0;color:#fff;font-size:18px;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px; font-size:13.5px;">
        <label style="display:flex; justify-content:space-between; align-items:center;">
          <span>Show FPS &amp; Latency Counter</span>
          <input type="checkbox" id="r3mChkFps" ${showFpsHud ? 'checked' : ''} />
        </label>
        <button type="button" id="r3mBtnReEditAvatar" style="min-height:42px; border-radius:12px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); color:#fff; font-weight:700; cursor:pointer;">
          Customize Avatar Again
        </button>
        <button type="button" id="r3mBtnInviteFriend" style="min-height:42px; border-radius:12px; border:0; background:#d9ff4a; color:#0e0e0c; font-weight:800; cursor:pointer;">
          Copy 4-Player Invite Link
        </button>
      </div>
    `;
    modalEl.classList.add('is-open');
    modalCard.querySelector('#r3mSetClose')?.addEventListener('click', () => modalEl.classList.remove('is-open'));
    modalCard.querySelector('#r3mChkFps')?.addEventListener('change', (ev) => {
      showFpsHud = Boolean(ev.target.checked);
      fpsPill.style.display = showFpsHud ? 'block' : 'none';
    });
    modalCard.querySelector('#r3mBtnReEditAvatar')?.addEventListener('click', () => {
      modalEl.classList.remove('is-open');
      phase = 'lobby';
      lobbyEl.style.display = 'flex';
      hudEl.classList.remove('is-visible');
    });
    modalCard.querySelector('#r3mBtnInviteFriend')?.addEventListener('click', () => {
      try { navigator.clipboard?.writeText(window.location.href); } catch { /* ignore */ }
      modalEl.classList.remove('is-open');
      showToast('Gallery link copied — up to 4 people can join together!');
    });
  });

  // Emote Handling (All 12 Emotes + Sit/Partner Guards from screenshots!)
  function findNearestPeerDist() {
    let best = Infinity;
    for (const p of peersMap.values()) {
      const d = Math.hypot(p.avatar.group.position.x - playerPos.x, p.avatar.group.position.z - playerPos.z);
      if (d < best) best = d;
    }
    return best;
  }

  root.querySelectorAll('[data-emote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!playerAvatar) return;
      const emote = btn.getAttribute('data-emote');
      reactPanel.classList.remove('is-open');
      root.querySelector('#r3mBtnReact')?.classList.remove('is-active');

      if (playerAvatar.isSeated()) {
        showToast('Get up first.');
        return;
      }

      if (['hold_hands', 'kiss', 'carry'].includes(emote) && findNearestPeerDist() > 2.8) {
        showToast('Walk up to someone first.');
        return;
      }

      if (emote === 'flower') {
        const nextF = !playerAvatar.isHoldingFlower();
        playerAvatar.setFlower(nextF);
        mp?.sendAction('flower', { active: nextF });
        return;
      }
      if (emote === 'propose') {
        const nextK = !playerAvatar.isKneeling();
        playerAvatar.setKneeling(nextK);
        if (nextK) {
          playerAvatar.burstHearts(galleryScene, playerPos);
          confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
        }
        mp?.sendAction('propose', { active: nextK });
        return;
      }
      if (emote === 'dance') {
        const nextD = !playerAvatar.isDancing();
        playerAvatar.setDance(nextD);
        btn.classList.toggle('is-active', nextD);
        mp?.sendAction('dance', { active: nextD });
        return;
      }
      if (emote === 'surprised') {
        playerAvatar.setSurprise(true);
        setTimeout(() => playerAvatar?.setSurprise(false), 2200);
        mp?.sendAction('surprised', {});
        return;
      }
      if (emote === 'celebrate' || emote === 'blow_kiss' || emote === 'kiss') {
        playerAvatar.burstHearts(galleryScene, playerPos);
        if (emote === 'celebrate') confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
      }
      playerAvatar.playGesture(emote);
      mp?.sendAction(emote, {});
    });
  });

  // Proximity Artwork Zoom & Bench Sit
  let nearestArt = null;
  let nearestBench = null;
  zoomOrb.addEventListener('click', () => {
    if (!nearestArt) return;
    if (nearestArt.isCinema) {
      modalCard.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; font-family:Fraunces,serif;">${escHtml(nearestArt.title)}</h3>
          <button type="button" id="r3mArtClose" style="background:transparent;border:0;color:#fff;font-size:18px;cursor:pointer;">✕</button>
        </div>
        <video src="${escHtml(nearestArt.videoUrl)}" controls autoplay playsinline style="width:100%; border-radius:12px; max-height:56vh; background:#000; margin-bottom:12px;"></video>
        <p style="margin:0; font-size:13.5px; color:#d6d0c4; line-height:1.55;">${escHtml(nearestArt.desc)}</p>
      `;
    } else {
      modalCard.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <div>
            <h3 style="margin:0; font-family:Fraunces,serif;">${escHtml(nearestArt.title)}</h3>
            ${nearestArt.date ? `<span style="font-size:12px; color:#c5a059;">${escHtml(nearestArt.date)}</span>` : ''}
          </div>
          <button type="button" id="r3mArtClose" style="background:transparent;border:0;color:#fff;font-size:18px;cursor:pointer;">✕</button>
        </div>
        <img src="${escHtml(nearestArt.image)}" alt="${escHtml(nearestArt.title)}" class="r3m-modal-img" />
        <p style="margin:0; font-size:14px; color:#e7e2d8; line-height:1.6;">${escHtml(nearestArt.desc)}</p>
      `;
    }
    modalEl.classList.add('is-open');
    modalCard.querySelector('#r3mArtClose')?.addEventListener('click', () => modalEl.classList.remove('is-open'));
  });

  sitPill.addEventListener('click', () => {
    if (!playerAvatar || !nearestBench) return;
    const nextSeat = !playerAvatar.isSeated();
    if (nextSeat) {
      playerPos.set(nearestBench.x, 0, nearestBench.z);
      playerRotY = nearestBench.rotY;
      playerAvatar.setSeated(true);
      sitPill.textContent = 'Stand up';
    } else {
      playerAvatar.setSeated(false);
      playerPos.set(nearestBench.x, 0, nearestBench.z + 1.05);
      sitPill.textContent = 'Sit';
    }
  });

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) modalEl.classList.remove('is-open');
  });

  // Enter Museum Transition (Loading progress 0 -> 100% matching frame_0018!)
  root.querySelector('#r3mEnterBtn')?.addEventListener('click', () => {
    const visitorName = (root.querySelector('#r3mVisitorName')?.value || 'Visitor').trim() || 'Visitor';
    const gender = appearance.preset === 'mira' ? 'female' : 'male';
    lobbyEl.style.display = 'none';
    loadingEl.classList.add('is-open');

    const fill = root.querySelector('#r3mLoadingFill');
    const pctEl = root.querySelector('#r3mLoadingPct');
    const subEl = root.querySelector('#r3mLoadingSub');
    let pct = 8;
    const steps = ['Adjusting the picture', 'Warming gallery spotlights', 'Framing your memories', 'Opening oak doors'];
    if (root._loadIv) clearInterval(root._loadIv);
    const loadIv = setInterval(() => {
      if (disposed) {
        clearInterval(loadIv);
        return;
      }
      pct = Math.min(100, pct + 23);
      fill.style.width = `${pct}%`;
      pctEl.textContent = `${pct}%`;
      subEl.textContent = steps[Math.min(steps.length - 1, Math.floor(pct / 26))];
      if (pct >= 100) {
        clearInterval(loadIv);
        root._loadIv = null;
        if (disposed) return;
        loadingEl.classList.remove('is-open');
        hudEl.classList.add('is-visible');
        phase = 'gallery';

        if (playerAvatar) {
          galleryScene.remove(playerAvatar.group);
          playerAvatar.dispose();
        }
        playerAvatar = createReal3DAvatar(visitorName, gender, true, {
          theme: 'real_gallery',
          appearance
        });
        playerAvatar.group.position.copy(playerPos);
        playerAvatar.group.rotation.y = playerRotY;
        galleryScene.add(playerAvatar.group);

        if (cinemaEl && !videoStarted) {
          videoStarted = true;
          cinemaEl.play?.().catch(() => {});
        }
        if (bgAudioEl) {
          bgAudioEl.volume = 0.45;
          bgAudioEl.play?.().catch(() => {});
        }

        // Connect 4-Player Multiplayer
        const roomKey = `r3m_${(window.location.pathname || 'demo').replace(/[^a-z0-9]/gi, '')}`;
        mp = new MuseumMultiplayer(
          roomKey,
          { name: visitorName, gender, appearance: { ...appearance } },
          (latestPeers) => {
            for (const [uid, pData] of latestPeers.entries()) {
              let entry = peersMap.get(uid);
              if (!entry) {
                const av = createReal3DAvatar(pData.name || 'Friend', pData.gender || 'female', false, {
                  theme: 'real_gallery',
                  appearance: pData.appearance || {}
                });
                av.group.position.set(pData.x || 0, pData.y || 0, pData.z || 10);
                galleryScene.add(av.group);
                entry = { avatar: av, targetPos: new THREE.Vector3(pData.x || 0, pData.y || 0, pData.z || 10), targetRotY: pData.rotY || 0, isWalking: false };
                peersMap.set(uid, entry);
              }
              entry.targetPos.set(pData.x || 0, pData.y || 0, pData.z || 10);
              entry.targetRotY = pData.rotY || 0;
              entry.isWalking = Boolean(pData.isWalking);
              entry.avatar.setSeated(Boolean(pData.isSeated));
              entry.avatar.setKneeling(Boolean(pData.isKneeling));
            }
            for (const [uid, entry] of peersMap.entries()) {
              if (!latestPeers.has(uid)) {
                galleryScene.remove(entry.avatar.group);
                entry.avatar.dispose();
                peersMap.delete(uid);
              }
            }
          },
          (act) => {
            const pEntry = peersMap.get(act.userId);
            if (!pEntry) return;
            if (act.action === 'flower') pEntry.avatar.setFlower(Boolean(act.active));
            else if (act.action === 'propose') pEntry.avatar.setKneeling(Boolean(act.active));
            else if (act.action === 'dance') pEntry.avatar.setDance(Boolean(act.active));
            else if (act.action === 'surprised') {
              pEntry.avatar.setSurprise(true);
              setTimeout(() => pEntry.avatar.setSurprise(false), 2200);
            } else {
              pEntry.avatar.playGesture(act.action);
            }
          },
          (chat) => {
            const pEntry = peersMap.get(chat.userId);
            if (pEntry) pEntry.avatar.showChatBubble(chat.text);
          }
        );
      }
    }, 180);
    root._loadIv = loadIv;
  });

  // Main Animation Loop
  let prevTime = performance.now();
  let fpsAccum = 0;
  let fpsFrames = 0;

  function collidesWithWall(nx, nz) {
    if (nx < -12.1 || nx > 12.1 || nz < -16.1 || nz > 16.1) return true;
    for (const [minX, maxX, minZ, maxZ] of wallBoxes) {
      if (nx > minX && nx < maxX && nz > minZ && nz < maxZ) return true;
    }
    return false;
  }

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - prevTime) / 1000, 0.08);
    prevTime = now;

    if (phase === 'lobby') {
      lobbyAvatar.group.rotation.y = THREE.MathUtils.lerp(lobbyAvatar.group.rotation.y, previewAngle, 1 - Math.exp(-8 * dt));
      const wideLobby = (host.clientWidth || window.innerWidth) >= 760;
      const targetX = wideLobby ? (isCloseup ? 0.34 : 0.92) : 0;
      const targetZ = isCloseup ? 1.32 : 4.25;
      const targetY = isCloseup ? 1.72 : 1.24;
      const lookY = isCloseup ? 1.66 : 1.0;
      lobbyCam.position.x = THREE.MathUtils.lerp(lobbyCam.position.x, targetX, 1 - Math.exp(-7 * dt));
      lobbyCam.position.z = THREE.MathUtils.lerp(lobbyCam.position.z, targetZ, 1 - Math.exp(-7 * dt));
      lobbyCam.position.y = THREE.MathUtils.lerp(lobbyCam.position.y, targetY, 1 - Math.exp(-7 * dt));
      lobbyCam.lookAt(lobbyCam.position.x, lookY, -0.25);
      lobbyAvatar.update(dt, false, 1);
      renderer.render(lobbyScene, lobbyCam);
      return;
    }

    // FPS Pill readout
    fpsFrames++;
    fpsAccum += dt;
    if (fpsAccum >= 0.45 && showFpsHud) {
      const fps = Math.round(fpsFrames / fpsAccum);
      const ms = (1000 / Math.max(1, fps)).toFixed(1);
      fpsPill.textContent = `${fps} fps · ${ms} ms`;
      fpsFrames = 0;
      fpsAccum = 0;
    }

    // Movement Input
    let moveX = joyX;
    let moveZ = joyY;
    if (keys.KeyW || keys.ArrowUp) moveZ -= 1;
    if (keys.KeyS || keys.ArrowDown) moveZ += 1;
    if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
    if (keys.KeyD || keys.ArrowRight) moveX += 1;
    if (keys.Space) triggerJump();

    const mag = Math.hypot(moveX, moveZ);
    const isWalking = mag > 0.08;
    if (isWalking && playerAvatar) {
      if (playerAvatar.isSeated()) {
        playerAvatar.setSeated(false);
        sitPill.textContent = 'Sit';
      }
      const nx = moveX / Math.max(1, mag);
      const nz = moveZ / Math.max(1, mag);
      const fwdX = Math.sin(camYaw);
      const fwdZ = Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);
      const wx = (-nz * fwdX + nx * rightX);
      const wz = (-nz * fwdZ + nx * rightZ);
      const spd = 4.6 * dt;

      if (!collidesWithWall(playerPos.x + wx * spd, playerPos.z)) playerPos.x += wx * spd;
      if (!collidesWithWall(playerPos.x, playerPos.z + wz * spd)) playerPos.z += wz * spd;

      const targetYaw = Math.atan2(wx, wz);
      let diff = targetYaw - playerRotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerRotY += diff * (1 - Math.exp(-12 * dt));
    }

    // Gravity Jump
    if (playerPos.y > 0 || playerVelY !== 0) {
      playerVelY -= 16.5 * dt;
      playerPos.y += playerVelY * dt;
      if (playerPos.y <= 0) {
        playerPos.y = 0;
        playerVelY = 0;
      }
    }

    if (playerAvatar) {
      playerAvatar.group.position.copy(playerPos);
      playerAvatar.group.rotation.y = playerRotY;
      playerAvatar.update(dt, isWalking, Math.min(1.4, Math.max(0.6, mag)));

      if (firstPersonMode) {
        galleryCam.position.set(playerPos.x, playerPos.y + 1.62, playerPos.z);
        galleryCam.lookAt(
          playerPos.x - Math.sin(camYaw) * 4,
          playerPos.y + 1.62 - Math.sin(camPitch) * 2.5,
          playerPos.z - Math.cos(camYaw) * 4
        );
      } else {
        const orbitDist = 3.85;
        const targetCamX = playerPos.x + Math.sin(camYaw) * Math.cos(camPitch) * orbitDist;
        const targetCamY = Math.max(0.7, playerPos.y + 1.55 + Math.sin(camPitch) * orbitDist);
        const targetCamZ = playerPos.z + Math.cos(camYaw) * Math.cos(camPitch) * orbitDist;
        galleryCam.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 1 - Math.exp(-9 * dt));
        galleryCam.lookAt(playerPos.x, playerPos.y + 1.25, playerPos.z);
      }

      if (mp) {
        mp.sendMove(
          playerPos.x, playerPos.y, playerPos.z, playerRotY,
          isWalking, playerAvatar.isSeated(), playerAvatar.isKneeling(), 0, 0
        );
      }
    }

    // Update Multiplayer Peers
    for (const entry of peersMap.values()) {
      entry.avatar.group.position.lerp(entry.targetPos, 1 - Math.exp(-10 * dt));
      entry.avatar.group.rotation.y = entry.targetRotY;
      entry.avatar.update(dt, entry.isWalking, 1);
    }

    // Proximity Artwork & Bench Checks
    nearestArt = null;
    let bestArtDist = 4.2;
    for (const a of artworks) {
      const d = Math.hypot(a.x - playerPos.x, a.z - playerPos.z);
      if (d < bestArtDist) {
        bestArtDist = d;
        nearestArt = a;
      }
    }
    zoomOrb.classList.toggle('is-visible', Boolean(nearestArt));

    nearestBench = null;
    let bestBenchDist = 3.1;
    for (const b of benches) {
      const d = Math.hypot(b.x - playerPos.x, b.z - playerPos.z);
      if (d < bestBenchDist) {
        bestBenchDist = d;
        nearestBench = b;
      }
    }
    sitPill.classList.toggle('is-visible', Boolean(nearestBench || playerAvatar?.isSeated()));

    renderer.render(galleryScene, galleryCam);
  }
  rafId = requestAnimationFrame(animate);

  const onResize = () => {
    const w = Math.max(1, host.clientWidth || window.innerWidth);
    const h = Math.max(1, host.clientHeight || window.innerHeight);
    renderer.setSize(w, h);
    lobbyCam.aspect = w / h;
    lobbyCam.updateProjectionMatrix();
    galleryCam.aspect = w / h;
    galleryCam.updateProjectionMatrix();
  };
  window.addEventListener('resize', onResize);

  root._museumCleanup = () => {
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (root._loadIv) {
      clearInterval(root._loadIv);
      root._loadIv = null;
    }
    clearTimeout(toastTimer);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('mousemove', onCamMove);
    window.removeEventListener('mouseup', onCamUp);
    window.removeEventListener('touchmove', onCamMove);
    window.removeEventListener('touchend', onCamUp);
    window.removeEventListener('touchmove', onJoyTouchMove);
    window.removeEventListener('touchend', onJoyTouchEnd);
    window.removeEventListener('mousemove', onJoyMouseMove);
    window.removeEventListener('mouseup', onJoyMouseUp);
    if (mp) mp.destroy();
    if (cinemaEl) {
      try {
        cinemaEl.pause();
        cinemaEl.removeAttribute('src');
        cinemaEl.load();
      } catch {}
    }
    if (cinemaTex) {
      try { cinemaTex.dispose(); } catch {}
      cinemaTex = null;
    }
    if (bgAudioEl) {
      bgAudioEl.pause();
      bgAudioEl.src = '';
    }
    lobbyAvatar?.dispose();
    playerAvatar?.dispose();
    for (const entry of peersMap.values()) entry.avatar.dispose();
    disposeThreeScene(lobbyScene);
    disposeThreeScene(galleryScene);
    renderer.dispose();
  };
}
