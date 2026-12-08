// src/viewer/templates/blossomReelTemplate.js — "Midnight Vinyl & Polaroid Reel"
// Beat-Synced 60-Second Vertical Story for WhatsApp/Instagram Sharing
// Distinct from Long Romance Masterpiece, honoring 100% of Blossom editor fields.

import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { initMusicPlayer } from '../../components/musicPlayer.js';
import { soundFx } from '../audioSynth.js';
import { mountContinuous3DBackdrop } from '../shared/continuousBackdrop.js';

const STYLE_ID = 'midnight-vinyl-reel-styles';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .mvr-stage {
      position: relative;
      width: 100%;
      min-height: 100dvh;
      overflow: hidden;
      background-color: #10071B;
      background-image:
        radial-gradient(85% 65% at 20% 15%, rgba(236, 72, 153, 0.34) 0%, transparent 65%),
        radial-gradient(80% 60% at 85% 25%, rgba(139, 92, 246, 0.36) 0%, transparent 65%),
        radial-gradient(85% 65% at 50% 90%, rgba(245, 158, 11, 0.22) 0%, transparent 70%),
        radial-gradient(120% 90% at 50% 20%, #2B1142 0%, #130821 58%, #07040D 100%);
      color: #FFF5F8;
      font-family: 'Inter', 'Noto Sans Devanagari', system-ui, sans-serif;
      transition: background-color 1s ease;
    }
    .mvr-stage.is-dimmed {
      background-image:
        radial-gradient(80% 60% at 50% 25%, rgba(190, 24, 93, 0.18) 0%, transparent 65%),
        radial-gradient(120% 90% at 50% 20%, #140821 0%, #07040d 72%);
    }
    .mvr-aurora-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }
    .mvr-aurora-orb {
      position: absolute;
      border-radius: 50%;
      will-change: transform;
      transform: translate3d(0, 0, 0);
    }
    .mvr-aurora-orb--1 {
      width: 78vw;
      max-width: 640px;
      aspect-ratio: 1;
      top: -18%;
      left: -18%;
      background: radial-gradient(circle, rgba(236, 72, 153, 0.36) 0%, transparent 68%);
      animation: mvrAurora1 20s ease-in-out infinite alternate;
    }
    .mvr-aurora-orb--2 {
      width: 78vw;
      max-width: 640px;
      aspect-ratio: 1;
      bottom: -16%;
      right: -18%;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, transparent 68%);
      animation: mvrAurora2 24s ease-in-out infinite alternate;
    }
    .mvr-aurora-orb--3 {
      width: 62vw;
      max-width: 520px;
      aspect-ratio: 1;
      top: 32%;
      left: 25%;
      background: radial-gradient(circle, rgba(251, 191, 36, 0.18) 0%, transparent 68%);
      animation: mvrAurora1 18s ease-in-out infinite alternate-reverse;
    }
    @keyframes mvrAurora1 {
      from { transform: translate3d(0, 0, 0) scale(1); }
      to { transform: translate3d(14%, 12%, 0) scale(1.14); }
    }
    @keyframes mvrAurora2 {
      from { transform: translate3d(0, 0, 0) scale(1); }
      to { transform: translate3d(-14%, -10%, 0) scale(1.12); }
    }
    @media (prefers-reduced-motion: reduce) {
      .mvr-aurora-orb { animation: none !important; }
    }
    .mvr-webgl-host {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      pointer-events: none;
    }
    .mvr-topbar {
      position: absolute;
      top: max(14px, calc(env(safe-area-inset-top, 0px) + 10px));
      left: 14px;
      right: 14px;
      z-index: 30;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      pointer-events: none;
    }
    .mvr-topbar > * { pointer-events: auto; }
    .preview-frame-container.preview-viewport-mobile .mvr-topbar {
      top: 42px;
    }
    .mvr-chapter-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 9999px;
      background: rgba(18, 9, 29, 0.72);
      border: 1px solid rgba(244, 114, 182, 0.35);
      backdrop-filter: blur(12px);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #FBCFE8;
    }

    .mvr-scenes {
      position: relative;
      z-index: 10;
      width: 100%;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 76px 16px 32px;
    }
    .mvr-scene {
      display: none;
      width: 100%;
      max-width: 480px;
      text-align: center;
    }
    .mvr-scene.active { display: block; }

    .mvr-editorial-card {
      background: rgba(24, 13, 38, 0.72);
      border: 1px solid rgba(244, 114, 182, 0.28);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border-radius: 26px;
      padding: clamp(24px, 5vw, 36px) 22px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }

    .mvr-title {
      font-family: 'Playfair Display', 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(1.85rem, 5.2vw, 2.7rem);
      font-weight: 700;
      line-height: 1.12;
      margin: 0 0 10px;
      color: #FFF5F8;
    }
    .mvr-sub {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-style: italic;
      font-size: 1.22rem;
      line-height: 1.5;
      color: rgba(255, 245, 248, 0.84);
      margin: 0 0 20px;
    }

    /* Spinning 3D-lit Vinyl Record Turntable */
    .mvr-turntable {
      position: relative;
      width: 190px;
      height: 190px;
      margin: 8px auto 18px;
      cursor: pointer;
    }
    .mvr-vinyl {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background:
        radial-gradient(circle at 50% 50%, transparent 0 28%, rgba(255, 255, 255, 0.08) 29% 30%, transparent 31% 45%, rgba(255, 255, 255, 0.06) 46% 47%, transparent 48%),
        conic-gradient(from 0deg, #16111d, #2c1e38, #140e1a, #2d1f3a, #16111d);
      border: 2px solid rgba(244, 114, 182, 0.45);
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6), 0 0 36px rgba(244, 114, 182, 0.22);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.3s ease;
    }
    .mvr-vinyl.is-spinning {
      animation: mvrSpin 4.5s linear infinite;
    }
    .mvr-vinyl-art {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid #FBCFE8;
    }
    .mvr-tonearm {
      position: absolute;
      top: -6px;
      right: 4px;
      width: 12px;
      height: 82px;
      background: linear-gradient(180deg, #F5D08A, #B48A47);
      border-radius: 6px;
      transform-origin: top center;
      transform: rotate(-18deg);
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }
    .mvr-vinyl.is-spinning + .mvr-tonearm {
      transform: rotate(16deg);
    }

    .mvr-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 24px;
      min-height: 44px;
      border-radius: 9999px;
      border: none;
      background: #E11D48;
      color: #FFFFFF;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 10px 26px rgba(225, 29, 72, 0.38);
      transition: transform 0.18s ease, background-color 0.2s ease;
    }
    .mvr-btn:hover { transform: translateY(-1px); background: #BE123C; }

    .mvr-btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 16px;
      min-height: 40px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      background: rgba(255, 255, 255, 0.08);
      color: #FFF5F8;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }

    /* PIN Keypad */
    .mvr-pin-dots { display: flex; justify-content: center; gap: 12px; margin: 12px 0 18px; }
    .mvr-pin-dot { width: 12px; height: 12px; border-radius: 50%; border: 2px solid #F472B6; }
    .mvr-pin-dot.filled { background: #F472B6; }
    .mvr-keypad { display: grid; grid-template-columns: repeat(3, 60px); gap: 10px; justify-content: center; margin: 0 auto 14px; }
    .mvr-key {
      height: 50px;
      border-radius: 14px;
      border: 1px solid rgba(244, 114, 182, 0.3);
      background: rgba(255, 255, 255, 0.08);
      color: #FFF5F8;
      font-size: 18px;
      font-weight: 700;
      cursor: pointer;
    }

    /* 3D Swipeable Polaroid Stack */
    .mvr-deck {
      position: relative;
      height: 296px;
      width: min(255px, 100%);
      margin: 10px auto 18px;
      cursor: pointer;
      touch-action: pan-y;
    }
    .mvr-polaroid {
      position: absolute;
      inset: 0;
      border-radius: 10px;
      background: #FFFDF9;
      color: #23201D;
      padding: 12px 12px 18px;
      box-shadow: 0 18px 36px rgba(0, 0, 0, 0.45);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease;
    }
    .mvr-polaroid img {
      width: 100%;
      height: 205px;
      object-fit: cover;
      border-radius: 4px;
    }

    .mvr-letter {
      text-align: left;
      background: #FFFBF5;
      color: #2A1822;
      border-radius: 14px;
      padding: 20px;
      max-height: 260px;
      overflow-y: auto;
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.15rem;
      line-height: 1.65;
      white-space: pre-wrap;
    }

    @keyframes mvrSpin { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(style);
}

export function renderBlossomReelTemplate(container, data = {}, isMakerReview = false) {
  if (container._cleanup) {
    try { container._cleanup(); } catch {}
  }
  ensureStyles();

  const recipient = data.recipientName || 'my gurll';
  const sender = data.senderName || 'Yours';
  const passcode = String(data.passcode || '1234').slice(0, 4).padEnd(4, '0');
  const blossomPrompt = data.blossomPrompt || 'Spin the Midnight Vinyl';
  const keypadTitle = data.keypadTitle || 'For you, my love';
  const keypadSubtitle = data.keypadSubtitle || 'Enter your 4-digit secret code';
  const introHeading = data.introHeading || `Hey ${recipient},`;
  const introLine1 = data.introLine1 || "I know this isn't a normal birthday gift...";
  const introLine2 = data.introLine2 || 'But I made this just for you.';
  const cakeHeadline = data.cakeHeadline || `Happy Birthday, ${recipient}!`;
  const cakeSubtext = data.cakeSubtext || 'Make a wish and blow out the candles 🎂';
  const memoriesHeading = data.memoriesHeading || 'BEAUTIFUL MEMORIES';
  const memoriesSubtitle = data.memoriesSubtitle || 'Swipe or tap the polaroid stack ✨';
  const lampPrompt = data.lampPrompt || 'Pull the cord to dim into velvet midnight';
  const letterPrompt = data.letterPrompt || 'A Letter, Just For You';
  const letterModalTitle = data.letterModalTitle || 'Happy Birthday ✨';
  const letterBody = data.letterBody || `Happiest birthday ${recipient}!\n\nThank you for bringing endless warmth, laughter, and magic into my world.\n\nAlways yours,\n${sender}`;
  const cards = (Array.isArray(data.cards) && data.cards.length > 0)
    ? data.cards
    : [
        { image: '/images/couple/couple-07.webp', caption: 'Sweet moments with you' },
        { image: '/images/couple/couple-06.webp', caption: 'Adventures together' },
        { image: '/images/couple/couple-03.webp', caption: 'Warmth & laughter' }
      ];
  const isBypassPin = Boolean(isMakerReview || window.isCelebrationEditorMode || container.closest('#previewContainer'));

  container.innerHTML = `
    <div class="mvr-stage" id="mvrStage" data-prevent-swipe="true">
      <div class="mvr-aurora-layer" aria-hidden="true">
        <span class="mvr-aurora-orb mvr-aurora-orb--1"></span>
        <span class="mvr-aurora-orb mvr-aurora-orb--2"></span>
        <span class="mvr-aurora-orb mvr-aurora-orb--3"></span>
      </div>
      <div class="mvr-webgl-host" id="mvrWebglHost" aria-hidden="true"></div>

      <header class="mvr-topbar">
        <span class="mvr-chapter-pill" id="mvrTrackLabel">Side A • Prelude</span>
        <div id="mvrMusicMount"></div>
      </header>

      <div class="mvr-scenes">
        <!-- 1. Vinyl Opener -->
        <section class="mvr-scene active" data-scene="1">
          <div class="mvr-editorial-card">
            <div class="mvr-turntable" id="mvrTurntable" role="button" tabindex="0" aria-label="Spin vinyl and start story">
              <div class="mvr-vinyl is-spinning" id="mvrVinylDisc">
                <img class="mvr-vinyl-art" src="${esc(cards[0]?.image || '/images/couple/couple-01.webp')}" alt="" onerror="this.src='/images/couple/couple-01.webp'" />
              </div>
              <div class="mvr-tonearm"></div>
            </div>
            <h1 class="mvr-title">${esc(blossomPrompt)}</h1>
            <p class="mvr-sub">A 60-second midnight reel crafted for ${esc(recipient)}</p>
            <button type="button" class="mvr-btn" id="mvrStartBtn">Play &amp; Unfold ✨</button>
          </div>
        </section>

        <!-- 2. Secret Code -->
        <section class="mvr-scene" data-scene="2">
          <div class="mvr-editorial-card">
            <h2 class="mvr-title">${esc(keypadTitle)}</h2>
            <p class="mvr-sub" id="mvrPinMsg">${esc(keypadSubtitle)}${isBypassPin ? ` (Code: ${esc(passcode)})` : ''}</p>
            <div class="mvr-pin-dots" id="mvrPinDots">
              <span class="mvr-pin-dot"></span><span class="mvr-pin-dot"></span><span class="mvr-pin-dot"></span><span class="mvr-pin-dot"></span>
            </div>
            <div class="mvr-keypad">
              ${['1','2','3','4','5','6','7','8','9','⌫','0','✓'].map((k) => `<button type="button" class="mvr-key" data-key="${k}">${k}</button>`).join('')}
            </div>
            ${isBypassPin ? `<button type="button" class="mvr-btn-ghost" data-go="3">Unlock Preview →</button>` : ''}
          </div>
        </section>

        <!-- 3. Kinetic Editorial Intro + Birthday Cake -->
        <section class="mvr-scene" data-scene="3">
          <div class="mvr-editorial-card">
            <h2 class="mvr-title">${esc(introHeading)}</h2>
            <p class="mvr-sub" style="margin-bottom:8px;">${esc(introLine1)}</p>
            <p class="mvr-sub">${esc(introLine2)}</p>
            <button type="button" class="mvr-btn" data-go="4">Light the Cake 🎂</button>
          </div>
        </section>

        <!-- 4. Cake Wish -->
        <section class="mvr-scene" data-scene="4">
          <div class="mvr-editorial-card">
            <h2 class="mvr-title">${esc(cakeHeadline)}</h2>
            <p class="mvr-sub" id="mvrCakeMsg">${esc(cakeSubtext)}</p>
            <div style="font-size:64px; margin:10px 0 18px; cursor:pointer;" id="mvrCakeEmoji" role="button" tabindex="0">🎂</div>
            <button type="button" class="mvr-btn" data-go="5">Flip Memory Stack 📸</button>
          </div>
        </section>

        <!-- 5. 3D Swipeable Polaroid Stack + Dimmer -->
        <section class="mvr-scene" data-scene="5">
          <div class="mvr-editorial-card">
            <div style="font-size:11px; font-weight:800; letter-spacing:0.16em; color:#F472B6; margin-bottom:4px;">${esc(memoriesHeading)}</div>
            <p class="mvr-sub" style="margin-bottom:8px;">${esc(memoriesSubtitle)}</p>
            <div class="mvr-deck" id="mvrDeck">
              ${cards.map((c, idx) => `
                <div class="mvr-polaroid" data-idx="${idx}" style="z-index:${cards.length - idx}; transform:rotate(${(idx % 2 === 0 ? -1 : 1) * (idx * 2.2)}deg) translateY(${idx * 4}px);">
                  <img src="${esc(c.image || '/images/couple/couple-01.webp')}" alt="${esc(c.caption || '')}" onerror="this.src='/images/couple/couple-01.webp'" />
                  <div style="margin-top:10px; font-family:'Caveat',cursive; font-size:1.25rem; font-weight:700;">${esc(c.caption || '')}</div>
                </div>
              `).join('')}
            </div>
            <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
              <button type="button" class="mvr-btn-ghost" id="mvrNextCard">Next Card ↻</button>
              <button type="button" class="mvr-btn-ghost" id="mvrDimBtn" title="${esc(lampPrompt)}">🌙 Dim Lights</button>
              <button type="button" class="mvr-btn" data-go="6">Read Letter 💌</button>
            </div>
          </div>
        </section>

        <!-- 6. Final Letter -->
        <section class="mvr-scene" data-scene="6">
          <div class="mvr-editorial-card">
            <div style="font-size:11px; font-weight:800; letter-spacing:0.16em; color:#F472B6; margin-bottom:6px;">${esc(letterPrompt)}</div>
            <h2 class="mvr-title">${esc(letterModalTitle)}</h2>
            <div class="mvr-letter" id="mvrLetterBox">${esc(letterBody)}</div>
            <div style="margin-top:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <span style="font-family:'Cormorant Garamond',serif; font-style:italic; font-size:1.15rem;">With love, ${esc(sender)}</span>
              <button type="button" class="mvr-btn" data-go="1">↺ Spin Again</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  const stage = container.querySelector('#mvrStage');
  const scenes = Array.from(container.querySelectorAll('.mvr-scene'));
  const trackLabel = container.querySelector('#mvrTrackLabel');
  const musicMount = container.querySelector('#mvrMusicMount');

  initMusicPlayer(musicMount, {
    src: data.audioSrc || '/audio/alfaaz.mp3',
    title: data.audioTitle || 'Alfaaz',
    subtitle: data.audioSubtitle || 'MIDNIGHT VINYL'
  });

  const backdrop3d = mountContinuous3DBackdrop(container.querySelector('#mvrWebglHost'), {
    alpha: true,
    isDark: true,
    bgHex: 0x12091d,
    fogHex: 0x12091d,
    keyHex: 0xfbcfe8,
    fillHex: 0xec4899,
    particleHex: 0xf472b6,
    accentHex: 0x8b5cf6,
    particleCount: 180,
    particleSize: 0.34,
    particleOpacity: 0.82,
    orbRadius: 3.6,
    orbOpacity: 0.24
  });

  const scenePalettes = [
    { keyHex: 0xfbcfe8, fillHex: 0xec4899, particleHex: 0xf472b6, accentHex: 0x8b5cf6 },
    { keyHex: 0xe9d5ff, fillHex: 0xa855f7, particleHex: 0xf9a8d4, accentHex: 0xec4899 },
    { keyHex: 0xfef3c7, fillHex: 0xf59e0b, particleHex: 0xfbcfe8, accentHex: 0xf43f5e },
    { keyHex: 0xfbcfe8, fillHex: 0xf43f5e, particleHex: 0xfde047, accentHex: 0xa855f7 },
    { keyHex: 0xddd6fe, fillHex: 0x8b5cf6, particleHex: 0xf472b6, accentHex: 0xf59e0b },
    { keyHex: 0xfde68a, fillHex: 0xfb7185, particleHex: 0xfbcfe8, accentHex: 0xc084fc }
  ];

  const sceneTitles = [
    'Side A • Prelude',
    'Velvet Lock',
    'Sweet Note',
    'Make a Wish',
    'Polaroid Reel',
    'Side B • Finale'
  ];

  let current = 1;
  function goToScene(num) {
    const next = Math.max(1, Math.min(6, Number(num)));
    if (next === current) return;
    const prevEl = scenes[current - 1];
    const nextEl = scenes[next - 1];
    current = next;
    if (trackLabel) trackLabel.textContent = sceneTitles[next - 1] || 'Midnight Vinyl';
    backdrop3d.setChapter(next - 1);
    backdrop3d.setPalette(scenePalettes[next - 1]);
    backdrop3d.triggerPulse(1.0);

    gsap.to(prevEl, {
      opacity: 0,
      scale: 0.96,
      duration: 0.24,
      onComplete: () => {
        prevEl.classList.remove('active');
        prevEl.style.display = 'none';
        nextEl.style.display = 'block';
        nextEl.classList.add('active');
        gsap.fromTo(nextEl, { opacity: 0, y: 16, scale: 1.02 }, { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: 'power2.out' });
      }
    });
  }

  function startVinyl() {
    soundFx.pop(660);
    const audioEl = musicMount?.querySelector('audio');
    if (audioEl && audioEl.paused && !window.isCelebrationEditorMode) audioEl.play().catch(() => {});
    confetti({ particleCount: 45, spread: 70, origin: { y: 0.5 }, colors: ['#F472B6', '#FBCFE8', '#FBBF24'] });
    goToScene(2);
  }

  container.querySelector('#mvrTurntable')?.addEventListener('click', startVinyl);
  container.querySelector('#mvrStartBtn')?.addEventListener('click', startVinyl);
  container.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => goToScene(b.getAttribute('data-go'))));

  // PIN keypad
  let entered = '';
  const dots = Array.from(container.querySelectorAll('.mvr-pin-dot'));
  const pinMsg = container.querySelector('#mvrPinMsg');
  const syncDots = () => dots.forEach((d, idx) => d.classList.toggle('filled', idx < entered.length));
  container.querySelectorAll('.mvr-key').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-key');
      soundFx.pop(740);
      if (val === '⌫') entered = entered.slice(0, -1);
      else if (val === '✓') {
        if (entered === passcode) goToScene(3);
        else { if (pinMsg) pinMsg.textContent = 'Wrong code — try again'; entered = ''; }
      } else if (entered.length < 4) {
        entered += val;
        if (entered.length === 4) {
          if (entered === passcode) setTimeout(() => goToScene(3), 160);
          else { if (pinMsg) pinMsg.textContent = 'Wrong code — try again'; setTimeout(() => { entered = ''; syncDots(); }, 300); }
        }
      }
      syncDots();
    });
  });

  // Cake wish
  container.querySelector('#mvrCakeEmoji')?.addEventListener('click', () => {
    confetti({ particleCount: 75, spread: 80, origin: { y: 0.55 } });
    backdrop3d.triggerPulse(1.4);
    const msg = container.querySelector('#mvrCakeMsg');
    if (msg) msg.textContent = '🎉 Wish made! May every dream bloom!';
  });

  // Swipeable Polaroid Stack (tap + swipe)
  let deckIndex = 0;
  const deckCards = Array.from(container.querySelectorAll('.mvr-polaroid'));
  function cycleDeck() {
    if (deckCards.length <= 1) return;
    const top = deckCards[deckIndex % deckCards.length];
    top.style.transform = 'translateX(115%) rotate(14deg)';
    top.style.opacity = '0';
    backdrop3d.triggerPulse(0.8);
    setTimeout(() => {
      deckIndex++;
      deckCards.forEach((c, idx) => {
        const order = (idx - (deckIndex % deckCards.length) + deckCards.length) % deckCards.length;
        c.style.zIndex = String(deckCards.length - order);
        c.style.opacity = '1';
        c.style.transform = `rotate(${(order % 2 === 0 ? -1 : 1) * (order * 2.2)}deg) translateY(${order * 4}px)`;
      });
    }, 300);
  }
  let dragStartX = 0;
  const deckEl = container.querySelector('#mvrDeck');
  deckEl?.addEventListener('pointerdown', (e) => { dragStartX = e.clientX; });
  deckEl?.addEventListener('pointerup', (e) => {
    if (Math.abs(e.clientX - dragStartX) > 28 || Math.abs(e.clientX - dragStartX) < 8) cycleDeck();
  });
  container.querySelector('#mvrNextCard')?.addEventListener('click', cycleDeck);

  container.querySelector('#mvrDimBtn')?.addEventListener('click', () => {
    stage?.classList.toggle('is-dimmed');
    soundFx.pop(520);
  });

  const cleanup = () => {
    musicMount?._musicCleanup?.();
    backdrop3d.destroy();
  };
  container._cleanup = cleanup;
  return cleanup;
}
