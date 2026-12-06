// src/viewer/templates/kittenWishTemplate.js
// 3D Plush Kitten Letter, Proposal & Comedy Sorry Template
import * as THREE from 'three';
import confetti from 'canvas-confetti';
import { detectDeviceTier, getOptimalPixelRatio, disposeThreeScene } from './threePerf.js';

const STYLE_ID = 'kitten-wish-scoped-styles';

const BG_THEMES = {
  peach: {
    bg: 'radial-gradient(85% 65% at 16% 12%, rgba(251, 146, 60, 0.28) 0%, transparent 65%), radial-gradient(80% 60% at 86% 24%, rgba(251, 113, 133, 0.24) 0%, transparent 65%), radial-gradient(circle at 50% 34%, #fff9f3 0%, #ffe8d6 52%, #ffd0b0 100%)',
    wash1: 'rgba(251, 146, 60, 0.30)',
    wash2: 'rgba(251, 113, 133, 0.26)',
    wash3: 'rgba(253, 224, 71, 0.24)',
    particleColors: [0xfb7185, 0xfb923c, 0xfbbf24],
    shadowColor: 0xe6b89c,
    dioramaColor: 0xffe8d6,
    dioramaRim: 0xfdcbb0,
    hemiGround: 0xfff0e4,
    fillColor: 0xffd7ba,
    accentHeart: '#fb7185'
  },
  lavender: {
    bg: 'radial-gradient(85% 65% at 16% 12%, rgba(167, 139, 250, 0.30) 0%, transparent 65%), radial-gradient(80% 60% at 86% 24%, rgba(244, 114, 182, 0.24) 0%, transparent 65%), radial-gradient(circle at 50% 42%, #ffffff 0%, #f9f2ff 54%, #ebdcff 100%)',
    wash1: 'rgba(167, 139, 250, 0.34)',
    wash2: 'rgba(244, 114, 182, 0.26)',
    wash3: 'rgba(196, 181, 253, 0.30)',
    particleColors: [0xa78bfa, 0xf472b6, 0xfde047],
    shadowColor: 0xd8c8e8,
    dioramaColor: 0xf7ecff,
    dioramaRim: 0xe9d5ff,
    hemiGround: 0xf3e8ff,
    fillColor: 0xfce7f3,
    accentHeart: '#a78bfa'
  },
  blush: {
    bg: 'radial-gradient(85% 65% at 16% 12%, rgba(244, 63, 94, 0.24) 0%, transparent 65%), radial-gradient(80% 60% at 86% 24%, rgba(251, 146, 60, 0.22) 0%, transparent 65%), radial-gradient(circle at 50% 40%, #fff9fb 0%, #ffe0ea 56%, #fec5d1 100%)',
    wash1: 'rgba(244, 63, 94, 0.28)',
    wash2: 'rgba(251, 191, 36, 0.22)',
    wash3: 'rgba(244, 114, 182, 0.28)',
    particleColors: [0xf43f5e, 0xfb7185, 0xfbbf24],
    shadowColor: 0xe8bfd0,
    dioramaColor: 0xffedf2,
    dioramaRim: 0xfecdd3,
    hemiGround: 0xffe4ec,
    fillColor: 0xfbcfe8,
    accentHeart: '#f43f5e'
  },
  mint: {
    bg: 'radial-gradient(85% 65% at 16% 12%, rgba(16, 185, 129, 0.24) 0%, transparent 65%), radial-gradient(80% 60% at 86% 24%, rgba(56, 189, 248, 0.22) 0%, transparent 65%), radial-gradient(circle at 50% 40%, #f7fffb 0%, #d4fae5 56%, #a7f3d0 100%)',
    wash1: 'rgba(16, 185, 129, 0.26)',
    wash2: 'rgba(56, 189, 248, 0.22)',
    wash3: 'rgba(250, 204, 21, 0.22)',
    particleColors: [0x10b981, 0x38bdf8, 0xfbbf24],
    shadowColor: 0xb7dec8,
    dioramaColor: 0xecfdf5,
    dioramaRim: 0xa7f3d0,
    hemiGround: 0xdcfce7,
    fillColor: 0xd1fae5,
    accentHeart: '#10b981'
  }
};

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,500;1,600&family=Nunito:wght@600;700;800&family=Patrick+Hand&display=swap');

    .kw-root {
      position: relative;
      min-height: 100dvh;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 16px 32px;
      box-sizing: border-box;
      font-family: 'Nunito', system-ui, sans-serif;
      color: #2d2638;
      overflow-x: hidden;
      overflow-y: auto;
    }

    .kw-ambient-hearts {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 1;
    }

    .kw-aurora-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }
    .kw-aurora-orb {
      position: absolute;
      border-radius: 50%;
      will-change: transform;
      transform: translate3d(0, 0, 0);
    }
    .kw-aurora-orb--1 {
      width: 72vw;
      max-width: 620px;
      aspect-ratio: 1;
      top: -16%;
      left: -14%;
      animation: kwOrb1 20s ease-in-out infinite alternate;
    }
    .kw-aurora-orb--2 {
      width: 70vw;
      max-width: 600px;
      aspect-ratio: 1;
      bottom: -14%;
      right: -14%;
      animation: kwOrb2 24s ease-in-out infinite alternate;
    }
    @keyframes kwOrb1 {
      from { transform: translate3d(0, 0, 0) scale(1); }
      to { transform: translate3d(12%, 10%, 0) scale(1.12); }
    }
    @keyframes kwOrb2 {
      from { transform: translate3d(0, 0, 0) scale(1); }
      to { transform: translate3d(-12%, -10%, 0) scale(1.1); }
    }

    .kw-ambient-float {
      position: absolute;
      opacity: 0.45;
      animation: kwFloatSlow 5.5s ease-in-out infinite;
    }

    .kw-stage {
      position: relative;
      z-index: 5;
      width: 100%;
      max-width: 580px;
      height: clamp(320px, 48vh, 420px);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kw-canvas-mount {
      width: 100%;
      height: 100%;
      user-select: none;
    }

    .kw-canvas-mount.is-offering {
      cursor: pointer;
    }

    .kw-airmail-border {
      position: relative;
      padding: 5px;
      border-radius: 22px;
      background: repeating-linear-gradient(
        -45deg,
        #f26b8a 0px,
        #f26b8a 10px,
        #fffdf9 10px,
        #fffdf9 18px,
        #fb923c 18px,
        #fb923c 28px,
        #fffdf9 28px,
        #fffdf9 36px
      );
      box-shadow: 0 22px 50px -12px rgba(74, 55, 98, 0.2), 0 8px 20px -6px rgba(242, 107, 138, 0.14);
    }

    .kw-airmail-inner {
      background: #fffcf7;
      border-radius: 17px;
      padding: 26px 24px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .kw-badge-purple {
      width: 40px;
      height: 40px;
      border-radius: 9999px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 16px;
      margin-bottom: 12px;
      background: radial-gradient(circle at 32% 28%, #fda4af 0%, #f43f5e 60%, #e11d48 100%);
      box-shadow: 0 8px 18px rgba(244, 63, 94, 0.32), inset 0 2px 4px rgba(255, 255, 255, 0.55);
    }

    .kw-badge-pink {
      width: 48px;
      height: 48px;
      border-radius: 9999px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 20px;
      margin-bottom: 16px;
      background: radial-gradient(circle at 32% 28%, #ff9ec0 0%, #f45b8c 58%, #de3d73 100%);
      box-shadow: 0 8px 18px rgba(244, 91, 140, 0.35), inset 0 2px 4px rgba(255, 255, 255, 0.55);
    }

    .kw-btn-purple {
      border: none;
      border-radius: 9999px;
      padding: 11px 26px;
      min-height: 44px;
      color: #fff;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
      background: linear-gradient(180deg, #fb7185 0%, #e11d48 68%, #be123c 100%);
      box-shadow: 0 8px 18px rgba(225, 29, 72, 0.3), inset 0 2px 3px rgba(255, 255, 255, 0.45);
      transition: transform 0.16s ease, filter 0.16s ease;
    }
    .kw-btn-purple:hover { filter: brightness(1.06); transform: translateY(-1px); }

    .kw-btn-pink {
      border: none;
      border-radius: 9999px;
      padding: 10px 26px;
      min-height: 44px;
      color: #fff;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
      background: linear-gradient(180deg, #ff7ea8 0%, #f44d82 60%, #e0376d 100%);
      box-shadow: 0 8px 18px rgba(244, 77, 130, 0.34), inset 0 2px 3px rgba(255, 255, 255, 0.5);
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), filter 0.16s ease;
    }
    .kw-btn-pink:hover { filter: brightness(1.05); }

    .kw-btn-blue {
      border: none;
      border-radius: 9999px;
      padding: 10px 24px;
      min-height: 44px;
      color: #fff;
      font-weight: 700;
      font-size: 13.5px;
      cursor: pointer;
      background: linear-gradient(180deg, #94a3b8 0%, #64748b 65%, #475569 100%);
      box-shadow: 0 6px 14px rgba(71, 85, 105, 0.25), inset 0 2px 3px rgba(255, 255, 255, 0.4);
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), filter 0.16s ease;
    }
    .kw-btn-blue:hover { filter: brightness(1.05); }

    .kw-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      max-width: 190px;
      margin: 14px 0 18px;
    }
    .kw-divider-line {
      height: 1px;
      flex: 1;
      background: rgba(203, 213, 225, 0.7);
    }

    .kw-card-wrap {
      position: relative;
      z-index: 20;
      width: 100%;
      max-width: 410px;
      animation: kwPopIn 0.45s cubic-bezier(0.22, 0.61, 0.36, 1) both;
    }

    .kw-question-below {
      position: relative;
      z-index: 20;
      width: 100%;
      max-width: 390px;
      margin-top: -10px;
      animation: kwPopIn 0.4s cubic-bezier(0.22, 0.61, 0.36, 1) both;
    }

    .kw-final-card {
      position: relative;
      z-index: 20;
      width: 100%;
      max-width: 360px;
      background: rgba(255, 255, 255, 0.96);
      border-radius: 24px;
      padding: 34px 26px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-shadow: 0 24px 60px -15px rgba(244, 91, 140, 0.25);
      border: 1px solid #ffe4e6;
      animation: kwPopIn 0.5s cubic-bezier(0.22, 0.61, 0.36, 1) both;
    }

    .kw-coupon-pill {
      margin-top: 14px;
      padding: 8px 14px;
      border-radius: 12px;
      background: #fff7ed;
      border: 1.5px dashed #fb923c;
      color: #c2410c;
      font-size: 12px;
      font-weight: 800;
    }

    .kw-replay-btn {
      position: fixed;
      top: 14px;
      right: 14px;
      z-index: 30;
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(251, 113, 133, 0.3);
      border-radius: 9999px;
      padding: 7px 14px;
      font-size: 12px;
      font-weight: 700;
      color: #475569;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }
    .kw-replay-btn:hover { color: #e11d48; }

    .kw-interaction-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 8px;
      z-index: 22;
    }

    .kw-mini-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      min-height: 40px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.9);
      border: 1.5px solid rgba(251, 113, 133, 0.35);
      color: #6b2140;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
      transition: transform 0.18s ease, background 0.18s ease;
    }
    .kw-mini-chip:hover { transform: translateY(-1px); background: #fff; }
    .kw-mini-chip:active { transform: scale(0.96); }

    .kw-pet-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 12px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.78);
      border: 1px solid rgba(251, 146, 60, 0.28);
      font-size: 11.5px;
      font-weight: 700;
      color: #9f1239;
      margin-bottom: 6px;
    }

    @media (prefers-reduced-motion: reduce) {
      .kw-ambient-float { animation: none !important; }
      .kw-card-wrap, .kw-question-below, .kw-final-card { animation: none !important; }
    }

    @keyframes kwPopIn {
      from { opacity: 0; transform: scale(0.92) translateY(14px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    @keyframes kwFloatSlow {
      0%, 100% { transform: translateY(0px) rotate(-4deg); }
      50% { transform: translateY(-10px) rotate(4deg); }
    }
  `;
  document.head.appendChild(style);
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderKittenWishTemplate(container, data = {}, isMakerReview = false) {
  if (container._cleanup) {
    try { container._cleanup(); } catch (e) {}
  }
  ensureStyles();

  const isSorryMode = data.mode === 'sorry' || data.templateId === 'kitten_sorry';
  const bgKey = data.bgTheme || (isSorryMode ? 'peach' : 'peach');
  const bgTheme = BG_THEMES[bgKey] || BG_THEMES.peach;

  const recipient = data.recipientName || (isSorryMode ? 'Cutie' : 'Lily');
  const sender = data.senderName || (isSorryMode ? 'Your Certified Idiot' : 'Ethan');
  const letterTitle = data.letterTitle || (isSorryMode
    ? 'Official Petition to Stop Being Mad at Me'
    : 'A little note before I ask you something');
  const letterText = data.letterText || (isSorryMode
    ? `${recipient}, I sent this very small, very dramatic kitten because I messed up and my brain clearly went on vacation without telling me.\n\nExhibit A: I am 100% an idiot. Exhibit B: Nobody else will share their fries with you AND still look at you like you're literal magic.\n\nSo please accept this tiny kitten, my formal apology, and let me make you fall for me all over again.`
    : `${recipient}, I have been trying to find the right moment for weeks, so I asked a very small, very serious kitten to help me.\n\nYou make ordinary days feel like a good song on repeat. I laugh more since I met you, and I catch myself smiling at my phone like an idiot.\n\nSo here is the thing I have been too nervous to say out loud.`);
  const signOff = data.signOff || (isSorryMode ? 'Forever sorry (and yours)' : 'With love');
  const question = data.question || (isSorryMode
    ? 'Do you forgive me & let me make you fall for me again?'
    : 'Will you go on a date with me?');
  const yesBtnLabel = data.yesBtnLabel || (isSorryMode ? 'Fine, forgiven 💖' : 'Yes ♥');
  const noBtnLabel = data.noBtnLabel || (isSorryMode ? 'Still mad 😤' : 'No');
  const yesSubtitle = data.yesSubtitle || (isSorryMode
    ? 'Case closed! Preparing unlimited hugs, snacks, and making you fall for me all over again.'
    : 'Saturday at seven. I am already smiling.');
  const couponText = data.couponText || (isSorryMode ? '🎟️ REDEEM: 1 Free Hug + Your Favorite Treat (No Expiry)' : '');

  const paragraphs = letterText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const sadLines = isSorryMode
    ? [
        'The kitten is literally on its knees. Look at those 4K HD tears...',
        'Okay wow, cold-hearted. The kitten is leaving you all my hoodies in its will...',
        'I already ordered your favorite food as emotional bribery. Please? 🍟',
        'The kitten refuses to move until you smile. Even the star clip is crying...'
      ]
    : [
        'The little kitten looks heartbroken...',
        'Please? Look at those tiny tears...',
        'The kitten dropped the letter just for you...',
        'Are you really sure? Even the star clip is drooping...'
      ];

  let stage = 'walking'; // walking | offering | letter | question | sad | celebrate | final
  let noCount = 0;

  container.innerHTML = `
    <div class="kw-root" style="background: ${bgTheme.bg};">
      <div class="kw-aurora-layer" aria-hidden="true">
        <span class="kw-aurora-orb kw-aurora-orb--1" style="background: radial-gradient(circle, ${bgTheme.wash1 || 'rgba(251,146,60,0.28)'} 0%, transparent 68%);"></span>
        <span class="kw-aurora-orb kw-aurora-orb--2" style="background: radial-gradient(circle, ${bgTheme.wash2 || 'rgba(251,113,133,0.24)'} 0%, transparent 68%);"></span>
      </div>
      <div class="kw-ambient-hearts" aria-hidden="true">
        <span class="kw-ambient-float" style="top:12%;left:10%;font-size:18px;color:${bgTheme.accentHeart};">♥</span>
        <span class="kw-ambient-float" style="top:20%;right:14%;font-size:14px;color:#fb923c;animation-delay:1s;">✦</span>
        <span class="kw-ambient-float" style="bottom:18%;left:15%;font-size:16px;color:${bgTheme.accentHeart};animation-delay:2s;">♥</span>
        <span class="kw-ambient-float" style="bottom:14%;right:12%;font-size:18px;color:#f59e0b;animation-delay:1.5s;">✨</span>
      </div>

      ${
        isMakerReview
          ? `<div style="position:fixed;top:12px;left:12px;z-index:40;background:rgba(255,255,255,0.92);border:1px solid #fed7aa;border-radius:999px;padding:5px 12px;font-size:11px;font-weight:700;color:#e11d48;">
               🐱 Previewing ${isSorryMode ? 'Comedy Sorry Kitten' : 'Kitten Wish'}
             </div>`
          : ''
      }
      <button type="button" class="kw-replay-btn" id="kwReplayBtn">↺ Replay</button>
      <button type="button" class="kw-replay-btn" id="kwMusicBtn" style="right: 92px;" aria-label="Toggle music">♪ Music</button>

      <div class="kw-stage" id="kwStage">
        <div class="kw-canvas-mount" id="kwCanvasMount"></div>
      </div>

      <div id="kwCardSlot" style="width:100%;display:flex;justify-content:center;"></div>
    </div>
  `;

  const stageEl = container.querySelector('#kwStage');
  const canvasMount = container.querySelector('#kwCanvasMount');
  const cardSlot = container.querySelector('#kwCardSlot');
  const replayBtn = container.querySelector('#kwReplayBtn');
  const musicBtn = container.querySelector('#kwMusicBtn');
  const bgSongUrl = String(data.audioSrc || data.bgMusic || (isSorryMode ? '/audio/alfaaz.mp3' : '/audio/blossom_song.mp3')).trim();
  const bgAudio = new Audio(bgSongUrl);
  bgAudio.loop = true;
  bgAudio.volume = 0.45;
  let musicPlaying = false;
  let musicUnlocked = false;
  const syncMusicLabel = () => {
    if (musicBtn) musicBtn.textContent = musicPlaying ? '♪ Playing' : '♪ Music';
  };
  const tryStartMusic = () => {
    if (musicUnlocked) return;
    musicUnlocked = true;
    bgAudio.play().then(() => { musicPlaying = true; syncMusicLabel(); }).catch(() => {});
  };
  musicBtn?.addEventListener('click', () => {
    musicUnlocked = true;
    if (musicPlaying) {
      bgAudio.pause();
      musicPlaying = false;
      syncMusicLabel();
    } else {
      bgAudio.play().then(() => { musicPlaying = true; syncMusicLabel(); }).catch(() => {});
    }
  });
  container.addEventListener('click', (ev) => {
    if (!ev.target.closest('#kwMusicBtn')) tryStartMusic();
  }, { passive: true });

  // --- Three.js Scene Setup (following threejs-fundamentals) ---
  const width = canvasMount.clientWidth || 540;
  const height = canvasMount.clientHeight || 380;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
  camera.position.set(0, 1.15, 6.1);
  camera.lookAt(0, 0.68, 0);

  const deviceTier = detectDeviceTier();
  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const renderer = new THREE.WebGLRenderer({ antialias: deviceTier !== 'low', alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(getOptimalPixelRatio(deviceTier));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvasMount.appendChild(renderer.domElement);

  // Studio 4-point pastel lighting (Hemisphere + Key + Warm Fill + Soft Clay Rim)
  const hemiLight = new THREE.HemisphereLight(0xfffcf9, bgTheme.hemiGround, 1.4);
  scene.add(hemiLight);
  const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.25);
  keyLight.position.set(3.5, 5.5, 4.5);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(bgTheme.fillColor, 0.78);
  fillLight.position.set(-4, 2.5, 3);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xffe4d6, 0.62);
  rimLight.position.set(0, 3.2, -4);
  scene.add(rimLight);

  // Tactile pastel clay/felt diorama rug beneath the kitten
  const dioramaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.85, 0.08, 40),
    new THREE.MeshStandardMaterial({ color: bgTheme.dioramaColor || 0xffe8d6, roughness: 0.94, metalness: 0.01 })
  );
  dioramaDisc.position.set(0, -0.63, 0);
  const dioramaRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.035, 10, 48),
    new THREE.MeshStandardMaterial({ color: bgTheme.dioramaRim || 0xfdcbb0, roughness: 0.9, metalness: 0.02 })
  );
  dioramaRim.rotation.x = Math.PI / 2;
  dioramaRim.position.set(0, -0.59, 0);
  scene.add(dioramaDisc, dioramaRim);

  const shadowMat = new THREE.MeshBasicMaterial({ color: bgTheme.shadowColor, transparent: true, opacity: 0.34 });
  const groundShadow = new THREE.Mesh(new THREE.CircleGeometry(1.15, 36), shadowMat);
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.scale.set(1.1, 0.45, 1);
  groundShadow.position.set(0, -0.585, 0);
  scene.add(groundShadow);

  // Floating 3D Pastel Bokeh Shimmer around the diorama
  const bokehCount = deviceTier === 'low' ? 32 : 64;
  const bokehPos = new Float32Array(bokehCount * 3);
  const bokehCol = new Float32Array(bokehCount * 3);
  const bokehSeeds = new Float32Array(bokehCount * 2);
  const pPalette = (bgTheme.particleColors || [0xfb7185, 0xfb923c, 0xfbbf24]).map((h) => new THREE.Color(h));
  for (let i = 0; i < bokehCount; i++) {
    bokehPos[i * 3] = (Math.random() - 0.5) * 6.5;
    bokehPos[i * 3 + 1] = -0.4 + Math.random() * 3.4;
    bokehPos[i * 3 + 2] = -2.2 + Math.random() * 2.4;
    bokehSeeds[i * 2] = Math.random() * Math.PI * 2;
    bokehSeeds[i * 2 + 1] = 0.18 + Math.random() * 0.28;
    const c = pPalette[i % pPalette.length];
    bokehCol[i * 3] = c.r;
    bokehCol[i * 3 + 1] = c.g;
    bokehCol[i * 3 + 2] = c.b;
  }
  const bokehGeo = new THREE.BufferGeometry();
  bokehGeo.setAttribute('position', new THREE.BufferAttribute(bokehPos, 3));
  bokehGeo.setAttribute('color', new THREE.BufferAttribute(bokehCol, 3));
  const bokehMat = new THREE.PointsMaterial({
    size: 0.14,
    vertexColors: true,
    transparent: true,
    opacity: 0.65,
    depthWrite: false
  });
  const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
  scene.add(bokehPoints);

  // Soft clay/felt PBR materials
  const furMat = new THREE.MeshStandardMaterial({ color: 0xfdf8f4, roughness: 0.94, metalness: 0.01 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xf9b8d0, roughness: 0.92, metalness: 0.01 });
  const pawPinkMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.92, metalness: 0.01 });
  const starClipMat = new THREE.MeshStandardMaterial({ color: isSorryMode ? 0xfbbf24 : 0xc29ef8, roughness: 0.55 });
  const bowMat = new THREE.MeshStandardMaterial({ color: isSorryMode ? 0xfb7185 : 0x99dec5, roughness: 0.85, metalness: 0.02 });
  const bellMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.55 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18151d, roughness: 0.08, metalness: 0.15 });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfda4af, transparent: true, opacity: 0.72 });
  const tearMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.1, transparent: true, opacity: 0.9 });
  const darkLineMat = new THREE.MeshStandardMaterial({ color: 0x3b2f3d, roughness: 0.5 });

  const kitty = new THREE.Group();
  scene.add(kitty);

  // Plush Torso
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), furMat);
  body.scale.set(1.0, 1.05, 0.92);
  body.position.set(0, 0.22, 0);
  kitty.add(body);

  const makeLeg = (xPos) => {
    const g = new THREE.Group();
    g.position.set(xPos, -0.26, 0.05);
    const u = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.22, 10, 14), furMat);
    u.position.y = -0.05;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), pawPinkMat);
    f.scale.set(1.05, 0.72, 1.25);
    f.position.set(0, -0.22, 0.06);
    g.add(u, f);
    return g;
  };
  const leftLeg = makeLeg(-0.27);
  const rightLeg = makeLeg(0.27);
  kitty.add(leftLeg, rightLeg);

  const makeArm = (xPos) => {
    const g = new THREE.Group();
    g.position.set(xPos, 0.44, 0.12);
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.28, 10, 14), furMat);
    a.position.y = -0.14;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), pawPinkMat);
    p.position.y = -0.3;
    g.add(a, p);
    return g;
  };
  const leftArm = makeArm(-0.56);
  const rightArm = makeArm(0.56);
  kitty.add(leftArm, rightArm);

  // Curved Tail
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, -0.45),
    new THREE.Vector3(-0.32, 0.08, -0.68),
    new THREE.Vector3(-0.55, 0.28, -0.62),
    new THREE.Vector3(-0.62, 0.48, -0.48),
  ]);
  const tailGroup = new THREE.Group();
  tailGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.1, 12, false), furMat));
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), furMat);
  tailTip.position.set(-0.62, 0.48, -0.48);
  tailGroup.add(tailTip);
  kitty.add(tailGroup);

  // Collar + Bow + Golden Bell
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.62, 0.42);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.072, 10, 28), bowMat);
  collar.rotation.x = Math.PI / 2 + 0.12;
  collar.position.set(0, 0.08, -0.38);
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), bowMat);
  bowKnot.scale.set(1.1, 0.9, 0.8);
  const bowLeft = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), bowMat);
  bowLeft.scale.set(1.25, 0.85, 0.55);
  bowLeft.position.set(-0.19, 0.02, 0.02);
  bowLeft.rotation.z = 0.25;
  const bowRight = bowLeft.clone();
  bowRight.position.set(0.19, 0.02, 0.02);
  bowRight.rotation.z = -0.25;
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), bellMat);
  bell.position.set(0, -0.1, 0.06);
  bowGroup.add(collar, bowKnot, bowLeft, bowRight, bell);
  kitty.add(bowGroup);

  // Head + Cheeks + Ears + Whiskers
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.24, 0.06);
  kitty.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 24), furMat);
  head.scale.set(1.18, 0.96, 1.02);
  headGroup.add(head);

  const makeEar = (side) => {
    const g = new THREE.Group();
    g.position.set(side * 0.55, 0.58, -0.02);
    g.rotation.z = -side * 0.24;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 22), furMat);
    outer.scale.set(1.0, 1.0, 0.68);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 18), innerEarMat);
    inner.scale.set(1.0, 1.0, 0.45);
    inner.position.set(0, -0.03, 0.08);
    g.add(outer, inner);
    return g;
  };
  const leftEar = makeEar(-1);
  const rightEar = makeEar(1);
  headGroup.add(leftEar, rightEar);

  // Whiskers (3 per side for authentic kitten silhouette)
  const makeWhisker = (side, yOff, rotZ) => {
    const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.26, 4, 8), darkLineMat);
    w.position.set(side * 0.72, yOff, 0.52);
    w.rotation.z = Math.PI / 2 + rotZ;
    w.rotation.y = side * 0.25;
    return w;
  };
  [-0.08, -0.15, -0.22].forEach((yOff, i) => {
    headGroup.add(makeWhisker(-1, yOff, (i - 1) * 0.14));
    headGroup.add(makeWhisker(1, yOff, -(i - 1) * 0.14));
  });

  // Star Hair Clip
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.16 : 0.075;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const starClip = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }),
    starClipMat
  );
  starClip.position.set(0.76, 0.44, 0.22);
  starClip.rotation.z = -0.3;
  headGroup.add(starClip);

  // Expressive Eyes with Blink + Sad Eyelid + Tears
  const makeEye = (xPos) => {
    const g = new THREE.Group();
    g.position.set(xPos, -0.02, 0.73);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), eyeMat);
    ball.scale.set(0.95, 1.12, 0.55);
    const sp1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), sparkleMat);
    sp1.position.set(-0.035, 0.045, 0.065);
    const sp2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), sparkleMat);
    sp2.position.set(0.035, -0.03, 0.065);
    const spHappy = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), sparkleMat);
    spHappy.position.set(0.03, 0.05, 0.068);
    spHappy.visible = false;
    const eyelid = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), furMat);
    eyelid.scale.set(1.02, 1.0, 0.65);
    eyelid.rotation.z = xPos < 0 ? 0.26 : -0.26;
    eyelid.visible = false;
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), tearMat);
    tear.scale.set(1.3, 0.75, 0.6);
    tear.position.set(xPos < 0 ? -0.04 : 0.04, -0.11, 0.05);
    tear.visible = false;
    g.add(ball, sp1, sp2, spHappy, eyelid, tear);
    return { g, spHappy, eyelid, tear };
  };
  const leftEye = makeEye(-0.34);
  const rightEye = makeEye(0.34);
  headGroup.add(leftEye.g, rightEye.g);

  const leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.14, 6, 10), darkLineMat);
  leftBrow.position.set(-0.34, 0.18, 0.75);
  leftBrow.rotation.z = 1.18;
  leftBrow.visible = false;
  const rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.14, 6, 10), darkLineMat);
  rightBrow.position.set(0.34, 0.18, 0.75);
  rightBrow.rotation.z = -1.18;
  rightBrow.visible = false;
  headGroup.add(leftBrow, rightBrow);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), noseMat);
  nose.scale.set(1.25, 0.85, 0.7);
  nose.position.set(0, -0.11, 0.79);
  headGroup.add(nose);

  const blushL = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), blushMat);
  blushL.scale.set(1.35, 0.8, 1);
  blushL.position.set(-0.5, -0.16, 0.67);
  blushL.rotation.y = -0.45;
  const blushR = blushL.clone();
  blushR.position.set(0.5, -0.16, 0.67);
  blushR.rotation.y = 0.45;
  headGroup.add(blushL, blushR);

  const happyMouth = new THREE.Group();
  happyMouth.position.set(0, -0.24, 0.76);
  const mouthInner = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x6b213a, roughness: 0.6 })
  );
  mouthInner.scale.set(1.1, 1.0, 0.5);
  const tongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 })
  );
  tongue.scale.set(1.0, 0.6, 0.6);
  tongue.position.set(0, -0.04, 0.025);
  happyMouth.add(mouthInner, tongue);
  happyMouth.visible = false;
  headGroup.add(happyMouth);

  const sadMouth = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 10, 18, Math.PI), darkLineMat);
  sadMouth.position.set(0, -0.27, 0.77);
  sadMouth.visible = false;
  headGroup.add(sadMouth);

  // Envelope
  const envelopeGroup = new THREE.Group();
  const envBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.5, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfff8e8, roughness: 0.65 })
  );
  const flapMat = new THREE.MeshStandardMaterial({ color: 0xeedfc4, roughness: 0.7 });
  const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.09), flapMat);
  flapL.position.set(-0.17, 0.08, 0.005);
  flapL.rotation.z = -0.52;
  const flapR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.09), flapMat);
  flapR.position.set(0.17, 0.08, 0.005);
  flapR.rotation.z = 0.52;

  const hShape = new THREE.Shape();
  hShape.moveTo(0, -0.08);
  hShape.bezierCurveTo(0.09, -0.02, 0.11, 0.08, 0.05, 0.1);
  hShape.bezierCurveTo(0.015, 0.11, 0, 0.07, 0, 0.05);
  hShape.bezierCurveTo(0, 0.07, -0.015, 0.11, -0.05, 0.1);
  hShape.bezierCurveTo(-0.11, 0.08, -0.09, -0.02, 0, -0.08);
  const heartSeal = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 })
  );
  heartSeal.position.set(0, -0.02, 0.045);
  const envRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16), starClipMat);
  envRibbon.position.set(0.11, -0.01, 0.055);
  envelopeGroup.add(envBody, flapL, flapR, heartSeal, envRibbon);
  envelopeGroup.position.set(0, 0.25, 0.62);
  kitty.add(envelopeGroup);

  // Mode-specific 3D diorama props:
  // - kitten_sorry: Peace-offering Boba cup + felt tulip stem
  // - kitten_wish: Interactive hinged ribboned 3D Gift Box
  const sorryPropGroup = new THREE.Group();
  let bobaCupGroup = null;
  let miniFlowerGroup = null;
  if (isSorryMode) {
    bobaCupGroup = new THREE.Group();
    const cupBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.125, 0.34, 22),
      new THREE.MeshStandardMaterial({ color: 0xf7dfc2, roughness: 0.72, metalness: 0.02 })
    );
    const cupLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.165, 0.045, 22),
      new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.65 })
    );
    cupLid.position.y = 0.18;
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.5 })
    );
    straw.position.set(0.03, 0.26, 0);
    straw.rotation.z = -0.14;
    bobaCupGroup.add(cupBody, cupLid, straw);
    bobaCupGroup.position.set(1.08, -0.4, 0.35);

    miniFlowerGroup = new THREE.Group();
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.024, 0.32, 10),
      new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.85 })
    );
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.82 });
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), petalMat);
    bud.position.y = 0.17;
    miniFlowerGroup.add(stem, bud);
    miniFlowerGroup.position.set(-1.08, -0.41, 0.38);
    miniFlowerGroup.rotation.z = 0.18;

    sorryPropGroup.add(bobaCupGroup, miniFlowerGroup);
    scene.add(sorryPropGroup);
  }

  const giftBoxGroup = new THREE.Group();
  const giftLidPivot = new THREE.Group();
  let isGiftOpened = false;
  if (!isSorryMode) {
    const boxBaseMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.62 });
    const boxBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.54), boxBaseMat);
    const ribV = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.39, 0.1), ribbonMat);
    const ribH = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.39, 0.56), ribbonMat);

    giftLidPivot.position.set(0, 0.19, -0.27);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.1, 0.59), boxBaseMat);
    lidMesh.position.set(0, 0.04, 0.27);
    const lidRib = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.11, 0.11), ribbonMat);
    lidRib.position.set(0, 0.045, 0.27);
    const bowA = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 16), ribbonMat);
    bowA.position.set(-0.07, 0.12, 0.27);
    bowA.rotation.y = 0.5;
    const bowB = bowA.clone();
    bowB.position.set(0.07, 0.12, 0.27);
    bowB.rotation.y = -0.5;
    giftLidPivot.add(lidMesh, lidRib, bowA, bowB);

    giftBoxGroup.add(boxBase, ribV, ribH, giftLidPivot);
    giftBoxGroup.position.set(1.06, -0.39, 0.38);
    giftBoxGroup.rotation.y = -0.28;
    scene.add(giftBoxGroup);
  }

  let petCount = 0;
  let petImpulse = 0;
  let propImpulse = 0;
  let giftOpenTimer = null;
  let celebrateTimeout = null;

  function triggerPetKitten() {
    petCount += 1;
    petImpulse = 1;
    renderUI();
  }

  function triggerSorryBribe() {
    propImpulse = 1;
    petCount = Math.min(5, petCount + 1);
    renderUI();
  }

  function openGiftAndLetter() {
    if (!isSorryMode && !isGiftOpened) {
      isGiftOpened = true;
      if (giftOpenTimer) clearTimeout(giftOpenTimer);
      giftOpenTimer = setTimeout(() => {
        stage = 'letter';
        renderUI();
      }, prefersReducedMotion ? 120 : 520);
      return;
    }
    stage = 'letter';
    renderUI();
  }

  function renderUI() {
    const showStage = ['walking', 'offering', 'question', 'sad', 'celebrate'].includes(stage);
    stageEl.style.display = showStage ? 'flex' : 'none';
    if (replayBtn) replayBtn.style.display = stage === 'final' ? 'inline-flex' : 'none';
    canvasMount.classList.toggle('is-offering', stage === 'offering');
    cardSlot.innerHTML = '';

    const forgiveBoostPct = Math.min(100, petCount * 20);

    if (stage === 'offering') {
      cardSlot.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;z-index:22;">
          ${isSorryMode ? `<div class="kw-pet-pill"><span>🐾 Softness Meter: ${forgiveBoostPct}%</span></div>` : ''}
          <button type="button" id="kwOpenLetterBtn" class="kw-btn-purple" style="margin-top:2px;">
            ${isSorryMode ? 'Open Emergency Apology 💌' : 'Unbox & Open Letter ♥'}
          </button>
          <div class="kw-interaction-row">
            <button type="button" id="kwPetBtn" class="kw-mini-chip">🐾 Pat Kitten (${petCount})</button>
            ${isSorryMode ? `<button type="button" id="kwBribeBtn" class="kw-mini-chip">🧋 Offer Boba & Flower</button>` : ''}
          </div>
        </div>
      `;
      cardSlot.querySelector('#kwOpenLetterBtn')?.addEventListener('click', openGiftAndLetter);
      cardSlot.querySelector('#kwPetBtn')?.addEventListener('click', triggerPetKitten);
      cardSlot.querySelector('#kwBribeBtn')?.addEventListener('click', triggerSorryBribe);
    } else if (stage === 'letter') {
      cardSlot.innerHTML = `
        <div class="kw-card-wrap">
          <div class="kw-airmail-border">
            <div class="kw-airmail-inner">
              <div class="kw-badge-purple">${isSorryMode ? '🥺' : '♥'}</div>
              <p style="font-family:'Caveat',cursive;font-size:22px;color:#e11d48;margin:0 0 2px;">for ${esc(recipient)},</p>
              <h2 style="font-size:21px;font-weight:800;color:#1e293b;margin:0 0 16px;line-height:1.25;">${esc(letterTitle)}</h2>
              <div style="font-family:'Cormorant Garamond',serif;font-style:italic;font-size:17px;line-height:1.62;color:#334155;">
                ${paragraphs.map((p) => `<p style="margin:0 0 12px;">${esc(p)}</p>`).join('')}
              </div>
              <p style="font-family:'Caveat',cursive;font-size:22px;color:#fb7185;margin:4px 0 0;">${esc(signOff)}, ${esc(sender)}</p>
              <div class="kw-divider"><span class="kw-divider-line"></span><span style="color:#f43f5e;font-size:10px;">♥</span><span class="kw-divider-line"></span></div>
              <button type="button" id="kwNextBtn" class="kw-btn-purple">Next ♡</button>
            </div>
          </div>
        </div>
      `;
      cardSlot.querySelector('#kwNextBtn')?.addEventListener('click', () => {
        stage = 'question';
        renderUI();
      });
    } else if (stage === 'question') {
      const yesScale = Math.min(1.28, 1 + noCount * 0.08);
      const noScale = Math.max(0.75, 1 - noCount * 0.07);
      cardSlot.innerHTML = `
        <div class="kw-question-below">
          <div class="kw-airmail-border">
            <div class="kw-airmail-inner" style="padding:20px 18px;">
              <div class="kw-badge-purple" style="width:36px;height:36px;font-size:14px;">${isSorryMode ? '🙏' : '♥'}</div>
              <h2 style="font-family:'Patrick Hand','Nunito',sans-serif;font-size:21px;font-weight:700;color:#1e293b;margin:0 0 6px;line-height:1.25;">${esc(question)}</h2>
              <div class="kw-divider" style="margin:10px 0 14px;"><span class="kw-divider-line"></span><span style="color:#f43f5e;font-size:10px;">♥</span><span class="kw-divider-line"></span></div>
              <div style="display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;">
                <button type="button" id="kwYesBtn" class="kw-btn-pink" style="transform:scale(${yesScale});">${esc(yesBtnLabel)}</button>
                <button type="button" id="kwNoBtn" class="kw-btn-blue" style="transform:scale(${noScale});">${esc(noBtnLabel)}</button>
              </div>
              <div class="kw-interaction-row" style="margin-top:12px;">
                <button type="button" id="kwPetBtn" class="kw-mini-chip">🐾 Head Pats (${petCount})</button>
              </div>
            </div>
          </div>
        </div>
      `;
      cardSlot.querySelector('#kwPetBtn')?.addEventListener('click', triggerPetKitten);
      cardSlot.querySelector('#kwYesBtn')?.addEventListener('click', () => {
        stage = 'celebrate';
        renderUI();
        try {
          confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 }, colors: ['#f43f5e', '#fb923c', '#fbbf24', '#ffd6e7', '#fda4af'] });
        } catch (e) {}
        if (celebrateTimeout) clearTimeout(celebrateTimeout);
        celebrateTimeout = setTimeout(() => {
          if (stage === 'celebrate') {
            stage = 'final';
            renderUI();
          }
        }, 2300);
      });
      cardSlot.querySelector('#kwNoBtn')?.addEventListener('click', () => {
        noCount += 1;
        stage = 'sad';
        renderUI();
      });
    } else if (stage === 'sad') {
      const msg = sadLines[Math.min(noCount - 1, sadLines.length - 1)];
      cardSlot.innerHTML = `
        <div style="text-align:center;max-width:340px;z-index:20;">
          <p style="font-size:14px;font-weight:700;font-style:italic;color:#9f1239;margin:0 0 12px;">${esc(msg)}</p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
            <button type="button" id="kwAskAgainBtn" class="kw-btn-purple">${isSorryMode ? 'Okay, ask me again 🥺' : 'Ask me again ♡'}</button>
            <button type="button" id="kwPetBtn" class="kw-mini-chip">🐾 Comfort Kitten</button>
          </div>
        </div>
      `;
      cardSlot.querySelector('#kwAskAgainBtn')?.addEventListener('click', () => {
        stage = 'question';
        renderUI();
      });
      cardSlot.querySelector('#kwPetBtn')?.addEventListener('click', () => {
        triggerPetKitten();
        stage = 'question';
        renderUI();
      });
    } else if (stage === 'celebrate') {
      cardSlot.innerHTML = `
        <div style="z-index:20;">
          <span style="display:inline-flex;align-items:center;gap:6px;padding:8px 18px;border-radius:999px;background:#fff1f2;border:1px solid #fecdd3;color:#e11d48;font-size:13.5px;font-weight:800;">
            ${isSorryMode ? 'Yay!! Forgiven & doing happy backflips ♥' : 'Yay!! Happy kitten noises ♥'}
          </span>
        </div>
      `;
    } else if (stage === 'final') {
      cardSlot.innerHTML = `
        <div class="kw-final-card">
          <div class="kw-badge-pink">${isSorryMode ? '💕' : '♥'}</div>
          <h2 style="font-size:23px;font-weight:800;color:#1e293b;margin:0 0 8px;">
            ${isSorryMode ? `Case Closed: ${esc(recipient)} forgave you!` : `${esc(recipient)} said yes.`}
          </h2>
          <p style="font-family:'Cormorant Garamond',serif;font-style:italic;font-size:17px;line-height:1.52;color:#475569;margin:0 0 14px;max-width:270px;">${esc(yesSubtitle)}</p>
          ${couponText ? `<div class="kw-coupon-pill">${esc(couponText)}</div>` : ''}
          <p style="font-family:'Caveat',cursive;font-size:22px;color:#e11d48;margin:14px 0 16px;">See you soon, ${esc(recipient)} ♡</p>
          <button type="button" id="kwFinalReplayBtn" class="kw-btn-purple">↺ Replay From Start</button>
        </div>
      `;
      cardSlot.querySelector('#kwFinalReplayBtn')?.addEventListener('click', () => {
        noCount = 0;
        petCount = 0;
        isGiftOpened = false;
        walkX = -2.6;
        walkDone = false;
        stage = 'walking';
        renderUI();
      });
    }
  }

  let walkX = prefersReducedMotion ? 0 : -2.6;
  let walkDone = Boolean(prefersReducedMotion);
  if (prefersReducedMotion) stage = 'offering';
  const clock = new THREE.Clock();
  let frameId;
  const camLookAt = new THREE.Vector3(0, 0.68, 0);
  const desiredCamPos = new THREE.Vector3(0, 1.15, 6.1);
  const desiredLook = new THREE.Vector3(0, 0.68, 0);

  const onCanvasPointerDown = () => {
    if (stage === 'offering') {
      openGiftAndLetter();
    } else if (stage === 'question' || stage === 'sad') {
      triggerPetKitten();
    }
  };
  renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);

  replayBtn.addEventListener('click', () => {
    noCount = 0;
    petCount = 0;
    isGiftOpened = false;
    walkX = -2.6;
    walkDone = false;
    stage = 'walking';
    renderUI();
  });

  let isPaused = document.hidden;
  const onVisibilityChange = () => {
    isPaused = document.hidden;
    if (!isPaused) clock.getDelta();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const animate = () => {
    frameId = requestAnimationFrame(animate);
    if (isPaused) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = prefersReducedMotion ? 0 : clock.getElapsedTime();

    petImpulse = Math.max(0, petImpulse - dt * 2.1);
    propImpulse = Math.max(0, propImpulse - dt * 1.8);

    const isSad = stage === 'sad';
    const isHappy = stage === 'celebrate' || petImpulse > 0.25;
    // Natural blink every ~3.6 seconds when not sad
    const isBlinking = !isSad && !prefersReducedMotion && (t % 3.6) > 3.46;

    leftBrow.visible = isSad;
    rightBrow.visible = isSad;
    leftEye.eyelid.visible = isSad || isBlinking;
    rightEye.eyelid.visible = isSad || isBlinking;
    leftEye.tear.visible = isSad;
    rightEye.tear.visible = isSad;
    sadMouth.visible = isSad;

    leftEye.spHappy.visible = isHappy;
    rightEye.spHappy.visible = isHappy;
    happyMouth.visible = isHappy;

    // Continuous smooth camera framing by stage
    if (stage === 'walking') {
      desiredCamPos.set(-0.25, 1.2, 6.3);
      desiredLook.set(0, 0.66, 0);
    } else if (stage === 'offering') {
      desiredCamPos.set(0.12, 1.12, 5.75);
      desiredLook.set(0.08, 0.68, 0);
    } else if (stage === 'sad') {
      desiredCamPos.set(0, 0.96, 5.45);
      desiredLook.set(0, 0.54, 0);
    } else if (stage === 'celebrate') {
      desiredCamPos.set(0, 1.28, 5.65);
      desiredLook.set(0, 0.78, 0);
    } else {
      desiredCamPos.set(0, 1.15, 6.0);
      desiredLook.set(0, 0.68, 0);
    }
    const camAlpha = prefersReducedMotion ? 1 : (1 - Math.exp(-4.6 * dt));
    camera.position.lerp(desiredCamPos, camAlpha);
    camLookAt.lerp(desiredLook, camAlpha);
    camera.lookAt(camLookAt);

    if (!prefersReducedMotion) {
      const bArr = bokehGeo.attributes.position.array;
      for (let i = 0; i < bokehCount; i++) {
        const ph = bokehSeeds[i * 2];
        const spd = bokehSeeds[i * 2 + 1];
        bArr[i * 3 + 1] += spd * dt;
        bArr[i * 3] += Math.sin(t * 0.9 + ph) * 0.14 * dt;
        if (bArr[i * 3 + 1] > 3.1) {
          bArr[i * 3 + 1] = -0.5;
          bArr[i * 3] = (Math.random() - 0.5) * 6.5;
        }
      }
      bokehGeo.attributes.position.needsUpdate = true;
    }

    // Animate 3D diorama props
    if (bobaCupGroup) {
      bobaCupGroup.position.y = -0.4 + Math.sin(t * 2.4) * 0.025 + propImpulse * 0.16;
      bobaCupGroup.rotation.z = Math.sin(t * 1.8) * 0.04 + propImpulse * 0.12;
    }
    if (miniFlowerGroup) {
      miniFlowerGroup.rotation.z = 0.18 + Math.sin(t * 2.1) * 0.06 - propImpulse * 0.18;
    }
    if (!isSorryMode) {
      const targetLid = isGiftOpened ? -1.85 : 0;
      giftLidPivot.rotation.x = THREE.MathUtils.lerp(giftLidPivot.rotation.x, targetLid, 0.12);
      giftBoxGroup.position.y = -0.39 + Math.sin(t * 2) * 0.015;
    }

    if (stage === 'walking') {
      walkX = Math.min(0, walkX + dt * 1.5);
      kitty.position.x = walkX;
      kitty.rotation.y = walkX < -0.05 ? 0.32 : THREE.MathUtils.lerp(kitty.rotation.y, 0, 0.12);
      const stride = walkX < -0.02 ? Math.sin(t * 10) : 0;
      leftLeg.rotation.x = stride * 0.45;
      rightLeg.rotation.x = -stride * 0.45;
      leftArm.rotation.x = -0.35;
      rightArm.rotation.x = -0.35;
      kitty.position.y = Math.abs(stride) * 0.08;
      headGroup.rotation.z = Math.sin(t * 5) * 0.03;
      leftEar.rotation.z = 0.24;
      rightEar.rotation.z = -0.24;
      tailGroup.rotation.y = Math.sin(t * 6) * 0.25;
      envelopeGroup.position.set(0, 0.26 + Math.sin(t * 4) * 0.02, 0.64);
      envelopeGroup.rotation.set(0, 0, 0);
      envelopeGroup.scale.setScalar(1);

      if (walkX >= -0.01 && !walkDone) {
        walkDone = true;
        stage = 'offering';
        renderUI();
      }
    } else if (stage === 'offering') {
      kitty.position.x = THREE.MathUtils.lerp(kitty.position.x, 0, 0.1);
      kitty.rotation.y = THREE.MathUtils.lerp(kitty.rotation.y, 0, 0.1);
      kitty.position.y = Math.sin(t * 2.5) * 0.03 + petImpulse * 0.12;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      leftArm.rotation.x = -0.55 - petImpulse * 0.25;
      rightArm.rotation.x = -0.55 - petImpulse * 0.25;
      headGroup.rotation.x = Math.sin(t * 2) * 0.03 - petImpulse * 0.12;
      headGroup.rotation.z = Math.sin(t * 1.5) * 0.04 + Math.sin(petImpulse * 12) * 0.1;
      leftEar.rotation.z = 0.24 + petImpulse * 0.15;
      rightEar.rotation.z = -0.24 - petImpulse * 0.15;
      tailGroup.rotation.y = Math.sin(t * 4.5 + petImpulse * 8) * 0.28;
      envelopeGroup.position.set(0, 0.28 + Math.sin(t * 3.5) * 0.035 + (isGiftOpened ? 0.18 : 0), 0.72);
      envelopeGroup.rotation.x = -0.15;
      envelopeGroup.scale.setScalar(1.06 + Math.sin(t * 3.5) * 0.03);
    } else if (stage === 'question') {
      kitty.position.x = 0;
      kitty.position.y = 0.02 + Math.sin(t * 2.2) * 0.025 + petImpulse * 0.11;
      kitty.rotation.y = Math.sin(t * 1.1) * 0.05;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      leftArm.rotation.x = -0.2 - petImpulse * 0.2;
      rightArm.rotation.x = -0.2 - petImpulse * 0.2;
      headGroup.rotation.x = -petImpulse * 0.1;
      headGroup.rotation.z = Math.sin(t * 1.5) * 0.03 + Math.sin(petImpulse * 12) * 0.08;
      leftEar.rotation.z = 0.24 + petImpulse * 0.12;
      rightEar.rotation.z = -0.24 - petImpulse * 0.12;
      tailGroup.rotation.y = Math.sin(t * 4.5) * 0.2;
      envelopeGroup.scale.setScalar(0.001);
    } else if (stage === 'sad') {
      const droop = Math.min(0.38, 0.14 + noCount * 0.055);
      kitty.position.x = 0;
      kitty.position.y = -0.05 + Math.sin(t * 5) * 0.008;
      kitty.rotation.x = THREE.MathUtils.lerp(kitty.rotation.x, isSorryMode ? Math.min(0.24, noCount * 0.06) : 0, 0.08);
      kitty.rotation.y = 0;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      leftArm.rotation.x = 0.08;
      rightArm.rotation.x = 0.08;
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, droop, 0.1);
      headGroup.rotation.z = Math.sin(t * 2.4) * 0.04;
      leftEar.rotation.z = 0.48;
      rightEar.rotation.z = -0.48;
      tailGroup.rotation.y = 0;
      envelopeGroup.scale.setScalar(0.95);
      envelopeGroup.position.set(0, -0.49, 0.56);
      envelopeGroup.rotation.set(-Math.PI / 2 + 0.12, 0, 0.08);
    } else if (stage === 'celebrate') {
      kitty.position.x = 0;
      kitty.rotation.x = THREE.MathUtils.lerp(kitty.rotation.x, 0, 0.14);
      kitty.position.y = Math.abs(Math.sin(t * 6.5)) * 0.22;
      kitty.rotation.y = Math.sin(t * 3) * 0.12;
      leftArm.rotation.x = -0.65 + Math.sin(t * 8) * 0.15;
      rightArm.rotation.x = -0.65 - Math.sin(t * 8) * 0.15;
      leftLeg.rotation.x = Math.sin(t * 6.5) * 0.18;
      rightLeg.rotation.x = -Math.sin(t * 6.5) * 0.18;
      headGroup.rotation.x = -0.05;
      headGroup.rotation.z = Math.sin(t * 4) * 0.06;
      leftEar.rotation.z = 0.24;
      rightEar.rotation.z = -0.24;
      tailGroup.rotation.y = Math.sin(t * 10) * 0.4;
      envelopeGroup.scale.setScalar(1);
      envelopeGroup.position.set(0, 0.28, 0.68);
      envelopeGroup.rotation.set(-0.08, 0, Math.sin(t * 6) * 0.05);
    }
    if (stage !== 'sad' && stage !== 'celebrate') {
      kitty.rotation.x = THREE.MathUtils.lerp(kitty.rotation.x, 0, 0.1);
    }

    groundShadow.position.x = kitty.position.x;
    const sc = 1 - kitty.position.y * 0.35;
    groundShadow.scale.set(1.1 * sc, 0.45 * sc, 1);

    renderer.render(scene, camera);
  };
  animate();
  renderUI();

  const onResize = () => {
    const w = canvasMount.clientWidth || 540;
    const h = canvasMount.clientHeight || 380;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  container._cleanup = () => {
    cancelAnimationFrame(frameId);
    if (giftOpenTimer) clearTimeout(giftOpenTimer);
    if (celebrateTimeout) clearTimeout(celebrateTimeout);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
    try { bgAudio.pause(); bgAudio.src = ''; } catch {}
    disposeThreeScene(scene, renderer);
  };
}
