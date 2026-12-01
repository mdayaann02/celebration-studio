// src/viewer/templates/sorryTemplate.js
// Editorial "Rain to Warmth" Keepsake for Heartfelt Apology ('sorry')
// Preserves all saved data fields with safe defaults, 60fps Canvas rain/motes,
// scroll-illuminated confession, interactive Kintsugi ceramic heart, taped 3D flip polaroids,
// optional Vent Room (default OFF), tear-off peace coupons, and signed Peace Treaty.

import gsap from 'gsap';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import { initMusicPlayer } from '../../components/musicPlayer.js';
import { mountContinuous3DBackdrop } from '../shared/continuousBackdrop.js';
import './sorry.css';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function findScrollParent(el) {
  let cur = el ? el.parentElement : null;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const ovY = window.getComputedStyle(cur).overflowY;
    if (ovY === 'auto' || ovY === 'scroll') {
      return cur;
    }
    cur = cur.parentElement;
  }
  return window;
}

// 8 rose petal layers around the botanical rose center (mapped to reasons + promises)
const ROSE_PETAL_PATHS = [
  { d: 'M100 114 C72 88 74 44 100 32 C126 44 128 88 100 114 Z', rot: '-14deg', fill: 'url(#srPetalRose1)' },
  { d: 'M100 114 C64 96 52 54 78 36 C104 44 114 82 100 114 Z', rot: '18deg', fill: 'url(#srPetalRose2)' },
  { d: 'M100 114 C136 96 148 54 122 36 C96 44 86 82 100 114 Z', rot: '-18deg', fill: 'url(#srPetalRose2)' },
  { d: 'M100 114 C54 106 38 72 62 52 C88 54 104 86 100 114 Z', rot: '22deg', fill: 'url(#srPetalRose1)' },
  { d: 'M100 114 C146 106 162 72 138 52 C112 54 96 86 100 114 Z', rot: '-22deg', fill: 'url(#srPetalRose1)' },
  { d: 'M100 114 C62 126 44 102 64 78 C86 76 102 96 100 114 Z', rot: '16deg', fill: 'url(#srPetalGold)' },
  { d: 'M100 114 C138 126 156 102 136 78 C114 76 98 96 100 114 Z', rot: '-16deg', fill: 'url(#srPetalGold)' },
  { d: 'M100 116 C82 96 84 62 100 54 C116 62 118 96 100 116 Z', rot: '10deg', fill: 'url(#srPetalRose1)' }
];

const POLAROID_TILTS = [-3, 2.5, -2, 3, -1.5, 2];

export function renderSorryTemplate(container, data = {}) {
  if (container._cleanup) {
    try { container._cleanup(); } catch {}
  }

  const recipientName = data.recipientName || 'My Dearest';
  const senderName = data.senderName || 'Sincerely Yours';
  const heroTitle = data.heroTitle || "I'm Really Sorry";
  const heroSubtitle = data.heroSubtitle || 'Even the quietest rain eventually clears into morning warmth.';
  const apologyMessage =
    data.apologyMessage ||
    "I know I messed up, and seeing you upset hurts me more than anything. My intention was never to make you feel hurt or unheard. You mean everything to me, and I take full accountability. I promise to listen with an open heart, protect your peace above my pride, and cherish you better every single day.";
  const creatorPhoto = data.creatorPhoto || '/images/always_you.jpg';
  const includeVentRoom = Boolean(data.includeVentRoom);

  const reasonsToForgive = (Array.isArray(data.reasonsToForgive) && data.reasonsToForgive.length > 0)
    ? data.reasonsToForgive
    : [
        'Because our bond is bigger and more precious than any silly mistake.',
        'Because I am genuinely learning and committed to being better for you.',
        'Because life is too short to let misunderstandings steal our joy.',
        'Because your smile is my favorite thing in the universe, and I miss it.'
      ];

  const promises = (Array.isArray(data.promises) && data.promises.length > 0)
    ? data.promises
    : [
        'To listen first and understand before reacting.',
        'To never take your patience and love for granted.',
        'To communicate openly with gentleness and honesty.'
      ];

  const kintsugiItems = [
    ...reasonsToForgive.map((text, idx) => ({ kind: 'Why We Matter', num: idx + 1, text })),
    ...promises.map((text, idx) => ({ kind: 'Sacred Promise', num: idx + 1, text }))
  ];

  const penances = (Array.isArray(data.penances) && data.penances.length > 0)
    ? data.penances
    : [
        'Buy your favorite Iced Boba / Treat right now 🧋',
        '30-minute soothing massage whenever you ask 💆‍♀️',
        'Order whatever food you are craving tonight, my treat 🍕',
        'Watch 3 chick flicks / K-dramas with zero groaning 🍿'
      ];

  const treatyClauses = (Array.isArray(data.treatyClauses) && data.treatyClauses.length > 0)
    ? data.treatyClauses
    : [
        'Party A is officially declared 100% Right in all past, present, and future disputes.',
        'Party B must deliver hugs, forehead kisses, and warm comfort upon demand.',
        'Permanent hoodie and jacket theft rights are granted with zero retaliation.',
        'No going to sleep angry ever again — dessert & comfort come first.'
      ];

  const polaroids = (Array.isArray(data.polaroids) && data.polaroids.length > 0)
    ? data.polaroids
    : [
        { image: '/images/sunset.jpg', caption: 'Our sunset walk... I miss your laugh 🌅', note: 'The peace I feel next to you is unmatched. I promise to protect it forever.' },
        { image: '/images/always_you.jpg', caption: 'You are my safest home 🫶', note: 'One smile from you puts my whole chaotic world back together.' },
        { image: '/images/pretty.jpg', caption: 'Forever the one I adore ✨', note: 'You deserve the softest, purest love in this universe.' }
      ];

  const coupons = (Array.isArray(data.coupons) && data.coupons.length > 0)
    ? data.coupons
    : [
        { icon: '🎟️', title: 'Get Out of Jail Free', desc: 'Win any future argument instantly with zero rebuttal!' },
        { icon: '🍫', title: 'Midnight Craving Pass', desc: 'Redeemable 24/7 for chocolates, snacks, or boba.' },
        { icon: '🧸', title: 'Unlimited Bear Hugs', desc: 'Non-expiring voucher for long, tight, comforting hugs.' },
        { icon: '👑', title: 'Queen For A Day', desc: 'Your every cute wish is my command for 24 hours.' }
      ];

  const customRose = data.primaryColor && data.primaryColor !== '#d4235c' ? data.primaryColor : '#C85A72';
  const letterWords = apologyMessage.trim().split(/\s+/);
  const isEditorMode = Boolean(window.isCelebrationEditorMode);

  container.innerHTML = `
    <div class="sr-root" id="srRoot" data-warmth="0" data-prevent-swipe="true" style="--sr-rose: ${esc(customRose)};">
      <div class="sr-aurora-layer" aria-hidden="true">
        <span class="sr-aurora-orb sr-aurora-orb--1"></span>
        <span class="sr-aurora-orb sr-aurora-orb--2"></span>
        <span class="sr-aurora-orb sr-aurora-orb--3"></span>
      </div>
      <div class="sr-paper-grain" aria-hidden="true"></div>
      <div class="sr-webgl-host" id="srWebglHost" aria-hidden="true"></div>
      <canvas class="sr-ambient-canvas" id="srAmbientCanvas" aria-hidden="true"></canvas>

      <div class="sr-music-dock" id="srMusicMount"></div>

      <!-- CHAPTER 1: THE SEALED LETTER (PAGE 0) -->
      <section class="sr-gate-layer" id="srGateLayer" data-sr-page="0">
        <div class="sr-frosted-mist" id="srFrostedMist" aria-hidden="true"></div>
        <div class="sr-gate-card">
          <span class="sr-kicker">A Quiet Note • For ${esc(recipientName)}</span>
          <h1 class="sr-hero-title">${esc(heroTitle)}</h1>
          <p class="sr-hero-sub">${esc(heroSubtitle)}</p>

          <div class="sr-envelope" id="srEnvelope">
            <div class="sr-envelope-flap"></div>
            <button type="button" class="sr-wax-seal" id="srWaxSeal" aria-label="Break the wax seal and open letter">🕊️</button>
            <div class="sr-envelope-to">For ${esc(recipientName)}</div>
            <div class="sr-envelope-from">Written with sincerity by ${esc(senderName)}</div>
            <button type="button" class="sr-cta-primary" id="srBreakSealBtn">
              <span>Break Wax Seal &amp; Read</span>
            </button>
          </div>
        </div>
      </section>

      <!-- MULTI-PAGE EDITORIAL KEEPSAKE JOURNEY (FORWARD-ONLY, NO PROGRESS BAR) -->
      <main class="sr-story-layer" id="srStoryLayer">
        <!-- CHAPTER 2: THE UNHURRIED CONFESSION (PAGE 1) -->
        <section class="sr-letter-scroll-sec sr-page" id="srLetterScrollSec" data-sr-page="1">
          <div class="sr-letter-sticky" id="srLetterSticky">
            <article class="sr-stationery">
              <div class="sr-stationery-top">
                <div class="sr-salutation">Dearest ${esc(recipientName)},</div>
                <button type="button" class="sr-cta-secondary" id="srRevealLetterBtn">Illuminate All</button>
              </div>
              <p class="sr-letter-words" id="srLetterWords">
                ${letterWords.map((w) => `<span class="sr-word">${esc(w)}</span>`).join('')}
              </p>
              <div class="sr-signoff">
                <span>Always sincerely,</span>
                <strong>${esc(senderName)}</strong>
              </div>
            </article>
            <div class="sr-page-actions">
              <button type="button" class="sr-cta-primary" data-sr-next="2">Continue →</button>
            </div>
          </div>
        </section>

        <!-- CHAPTER 3: BLOOMING ROSE & WARMING SKY (PAGE 2) -->
        <section class="sr-section sr-section-alt sr-page" id="srKintsugiSec" data-sr-page="2">
          <div class="sr-wrap">
            <div class="sr-section-head">
              <span class="sr-chapter-tag">Clearing the Rain</span>
              <h2 class="sr-h2">Opening Every Petal With Care</h2>
              <p class="sr-lead">Tap each promise or reminder below to unfurl a rose petal and bring morning sunlight back into the sky.</p>
            </div>

            <div class="sr-kintsugi-layout">
              <div class="sr-heart-stage">
                <svg class="sr-kintsugi-svg" id="srKintsugiHeart" viewBox="0 0 200 190" role="button" tabindex="0" aria-label="Tap to bloom a rose petal">
                  <defs>
                    <radialGradient id="srRoseHalo" cx="50%" cy="48%" r="50%">
                      <stop offset="0%" stop-color="#FCE7EA" />
                      <stop offset="65%" stop-color="#FAF2E6" stop-opacity="0.4" />
                      <stop offset="100%" stop-color="transparent" />
                    </radialGradient>
                    <linearGradient id="srPetalRose1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#F6B8C5" />
                      <stop offset="55%" stop-color="#D9748A" />
                      <stop offset="100%" stop-color="#A63D55" />
                    </linearGradient>
                    <linearGradient id="srPetalRose2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#FCE1E7" />
                      <stop offset="55%" stop-color="#E496A8" />
                      <stop offset="100%" stop-color="#C85A72" />
                    </linearGradient>
                    <linearGradient id="srPetalGold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#FFF2DC" />
                      <stop offset="55%" stop-color="#E8C68D" />
                      <stop offset="100%" stop-color="#C59B5F" />
                    </linearGradient>
                  </defs>
                  <circle cx="100" cy="94" r="78" fill="url(#srRoseHalo)" />
                  <path d="M100 116 C99 138 99 156 100 174" stroke="#5F7A61" stroke-width="4" stroke-linecap="round" fill="none" />
                  <path d="M100 144 C84 134 72 138 72 148 C80 154 92 152 100 144 Z" fill="#6E8B70" />
                  <path d="M100 152 C116 142 128 146 128 156 C120 162 108 160 100 152 Z" fill="#5F7A61" />
                  ${kintsugiItems.map((_, idx) => {
                    const p = ROSE_PETAL_PATHS[idx % ROSE_PETAL_PATHS.length];
                    return `<path class="sr-rose-petal" data-crack-idx="${idx}" style="--closed-rot:${p.rot};" d="${p.d}" fill="${p.fill}" stroke="rgba(255,255,255,0.55)" stroke-width="1" />`;
                  }).join('')}
                  <circle cx="100" cy="86" r="10" fill="#E5C585" stroke="#FFF9F2" stroke-width="2" />
                </svg>
                <div class="sr-mend-status" id="srMendStatus">0 of ${kintsugiItems.length} petals bloomed</div>
                <button type="button" class="sr-cta-secondary" id="srMendAllBtn">🌹 Bloom All Petals</button>
              </div>

              <div class="sr-mend-cards" id="srMendCards">
                ${kintsugiItems.map((item, idx) => `
                  <button type="button" class="sr-mend-card" data-mend-idx="${idx}">
                    <div>
                      <div class="sr-mend-badge">${esc(item.kind)} • 0${item.num}</div>
                      <p class="sr-mend-text">${esc(item.text)}</p>
                    </div>
                    <span class="sr-mend-seal" aria-hidden="true">✦</span>
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="sr-page-actions">
              <button type="button" class="sr-cta-primary" data-sr-next="3">Continue to Memories →</button>
            </div>
          </div>
        </section>

        <!-- CHAPTER 4: CHERISHED TAPED POLAROIDS (PAGE 3) -->
        <section class="sr-section sr-page" id="srPolaroidsSec" data-sr-page="3">
          <div class="sr-wrap">
            <div class="sr-section-head">
              <span class="sr-chapter-tag">Held Close</span>
              <h2 class="sr-h2">Moments I Never Take For Granted</h2>
              <p class="sr-lead">Tap any taped polaroid to turn it over and read the note written on the back.</p>
            </div>
            <div class="sr-pol-grid">
              ${polaroids.map((p, idx) => `
                <div class="sr-pol" style="--pol-tilt: ${POLAROID_TILTS[idx % POLAROID_TILTS.length]}deg;" tabindex="0" role="button" aria-label="Flip memory photo ${idx + 1}">
                  <div class="sr-pol-tape" aria-hidden="true"></div>
                  <div class="sr-pol-inner">
                    <div class="sr-pol-face sr-pol-front">
                      <img src="${esc(p.image || '/images/sunset.jpg')}" alt="${esc(p.caption || 'Memory')}" onerror="this.src='/images/sunset.jpg'" loading="lazy" />
                      <div class="sr-pol-caption">${esc(p.caption || 'Always You 🫶')}</div>
                    </div>
                    <div class="sr-pol-face sr-pol-back">
                      <div style="font-size:22px; margin-bottom:10px;">💌</div>
                      <p>${esc(p.note || p.caption || 'You mean everything to me.')}</p>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
            <div class="sr-page-actions">
              <button type="button" class="sr-cta-primary" data-sr-next="${includeVentRoom ? '4' : '5'}">Continue →</button>
            </div>
          </div>
        </section>

        ${includeVentRoom ? `
          <!-- CHAPTER 5: OPTIONAL PLAYFUL VENT ROOM (PAGE 4) -->
          <section class="sr-section sr-section-alt sr-page" id="srVentSec" data-sr-page="4">
            <div class="sr-wrap">
              <div class="sr-section-head">
                <span class="sr-chapter-tag">Optional Stress Relief</span>
                <h2 class="sr-h2">Need to Vent First? Go Right Ahead</h2>
                <p class="sr-lead">Tap the photo or choose a playful prop until you feel a little lighter.</p>
              </div>
              <div class="sr-vent-card">
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; color:var(--sr-muted);">
                  <span>FRUSTRATION METER</span>
                  <span id="srAngerVal" style="color:var(--sr-rose);">100%</span>
                </div>
                <div class="sr-meter"><div class="sr-meter-fill" id="srAngerFill" style="width:100%;"></div></div>
                <div class="sr-target-wrap" id="srTargetWrap">
                  <div class="sr-target" id="srTarget" title="Tap to vent">
                    <img src="${esc(creatorPhoto)}" alt="${esc(senderName)}" onerror="this.src='/images/always_you.jpg'" />
                    <div class="sr-decal-layer" id="srDecals"></div>
                  </div>
                </div>
                <div id="srVentQuote" style="font-family:var(--sr-serif); font-style:italic; font-size:1.05rem; color:var(--sr-muted); margin-bottom:10px;">
                  "I'm right here listening... let it out."
                </div>
                <button type="button" class="sr-cta-secondary" id="srWipe" style="padding:6px 14px; min-height:34px; font-size:11.5px;">🧻 Wipe Clean</button>
                <div class="sr-arsenal">
                  <button type="button" class="sr-arsenal-btn" data-fx="punch" data-emoji="💥" data-label="BONK!">🥊 Punch</button>
                  <button type="button" class="sr-arsenal-btn" data-fx="splat" data-emoji="🍅" data-label="SPLAT!">🍅 Tomato</button>
                  <button type="button" class="sr-arsenal-btn" data-fx="whack" data-emoji="🩴" data-label="WHACK!">🩴 Chappal</button>
                  <button type="button" class="sr-arsenal-btn" data-fx="splat" data-emoji="🧋" data-label="SPLASH!">🧋 Boba</button>
                  <button type="button" class="sr-arsenal-btn" data-fx="boing" data-emoji="🧸" data-label="BOOP!">🧸 Teddy</button>
                </div>
              </div>
              <div class="sr-page-actions">
                <button type="button" class="sr-cta-primary" data-sr-next="5">Continue to Peace Treaty →</button>
              </div>
            </div>
          </section>
        ` : ''}

        <!-- CHAPTER 6: TEAR-OFF PEACE OFFERINGS & SIGNED TREATY (FINAL PAGE) -->
        <section class="sr-section sr-page" id="srTreatySec" data-sr-page="5">
          <div class="sr-wrap">
            <div class="sr-section-head">
              <span class="sr-chapter-tag">Peace Offerings</span>
              <h2 class="sr-h2">Tear-Off Coupons &amp; Peace Treaty</h2>
              <p class="sr-lead">Tap any perforated offering to stamp it claimed, then sign our treaty whenever your heart feels ready.</p>
            </div>

            <div class="sr-coupons-grid">
              ${penances.map((pen) => `
                <button type="button" class="sr-coupon">
                  <span class="sr-coupon-text">${esc(pen)}</span>
                  <span class="sr-coupon-stamp">Claim</span>
                </button>
              `).join('')}
            </div>

            ${coupons.length > 0 ? `
              <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-bottom:28px;">
                ${coupons.map((cp) => `
                  <button type="button" class="sr-arsenal-btn sr-bonus-coupon" title="${esc(cp.desc || '')}">
                    ${esc(cp.icon || '🎟️')} ${esc(cp.title)}
                  </button>
                `).join('')}
              </div>
            ` : ''}

            <div class="sr-treaty-parchment" id="srTreatyCard">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
                <span style="font-size:11px; font-weight:800; letter-spacing:0.16em; text-transform:uppercase; color:var(--sr-rose);">Official Peace Treaty</span>
                <span style="font-size:12px; color:#566370;">Between ${esc(recipientName)} &amp; ${esc(senderName)}</span>
              </div>
              <h3 style="font-family:var(--sr-display); font-size:1.5rem; margin:0 0 14px; color:#2B343D;">A Gentle Pact Moving Forward</h3>

              ${treatyClauses.map((c, i) => `
                <div class="sr-treaty-clause">
                  <strong style="color:var(--sr-gold);">${i + 1}.</strong>
                  <span>${esc(c)}</span>
                </div>
              `).join('')}

              <div class="sr-sig-wrap">
                <canvas class="sr-sig-canvas" id="srSigCanvas"></canvas>
                <div class="sr-sig-hint" id="srSigHint">Sign softly here in ink (or tap Sign &amp; Seal below)</div>
              </div>

              <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; justify-content:space-between;">
                <div style="display:flex; gap:8px;">
                  <button type="button" class="sr-cta-secondary" id="srSigClear">Clear</button>
                  <button type="button" class="sr-cta-secondary" id="srQuickSign">✍️ Quick Sign</button>
                </div>
                <button type="button" class="sr-cta-primary" id="srSealTreatyBtn">🕊️ Seal Our Peace Treaty</button>
              </div>

              <div class="sr-sealed-banner" id="srSealedBanner" style="display:none;">
                <div style="font-size:28px; margin-bottom:6px;">🕊️✨🌹</div>
                <div style="font-family:var(--sr-display); font-size:1.35rem; font-weight:700; color:#2B343D; margin-bottom:6px;">
                  Peace Sealed With Warmth
                </div>
                <p style="font-family:var(--sr-serif); font-style:italic; font-size:1.08rem; color:#566370; margin:0 0 14px;">
                  Thank you for your grace, ${esc(recipientName)}. The rain has cleared — ${esc(senderName)} is always in your corner.
                </p>
                <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
                  <button type="button" class="sr-cta-primary" id="srSaveKeepsakeBtn">Save Peace Keepsake</button>
                  <button type="button" class="sr-cta-secondary" id="srReplayBtn">↺ Replay From Start</button>
                </div>
              </div>
            </div>
            <div class="sr-page-actions">
              <button type="button" class="sr-cta-secondary" id="srFinalReplayBtn">↺ Replay Keepsake</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  `;

  const rootEl = container.querySelector('#srRoot');
  const gateLayer = container.querySelector('#srGateLayer');
  const storyLayer = container.querySelector('#srStoryLayer');
  const envelope = container.querySelector('#srEnvelope');
  const frostedMist = container.querySelector('#srFrostedMist');
  const musicMount = container.querySelector('#srMusicMount');

  // Music Player
  initMusicPlayer(musicMount, {
    src: data.audioSrc || '/audio/alfaaz.mp3',
    title: data.audioTitle || 'Alfaaz - Hamza Malik & Zain Zohaib',
    subtitle: data.audioSubtitle || "I'M SO SORRY"
  });

  // Shared Web Audio chime/vent SFX
  let audioCtx = null;
  function playFx(kind = 'chime') {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      if (kind === 'chime' || kind === 'victory') {
        const freqs = kind === 'victory' ? [440, 554.37, 659.25, 880] : [523.25, 659.25, 783.99];
        freqs.forEach((f, i) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + i * 0.06);
          gain.gain.setValueAtTime(0.08, now + i * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.45);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + i * 0.06);
          osc.stop(now + i * 0.06 + 0.5);
        });
      } else {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = kind === 'whack' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(kind === 'punch' ? 140 : 320, now);
        osc.frequency.exponentialRampToValueAtTime(kind === 'boing' ? 400 : 65, now + 0.16);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch {}
  }

  // Lightweight 60fps Canvas: Cool Raindrops -> Warm Golden Light Motes
  const ambientCanvas = container.querySelector('#srAmbientCanvas');
  const ctx = ambientCanvas?.getContext('2d');
  let warmthLevel = 0;
  let rafId = null;
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const drops = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    len: 10 + Math.random() * 16,
    speed: 0.45 + Math.random() * 0.55,
    alpha: 0.14 + Math.random() * 0.2
  }));

  const motes = Array.from({ length: 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.5 + Math.random() * 3.2,
    vy: 0.08 + Math.random() * 0.16,
    vx: (Math.random() - 0.5) * 0.08,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.2 + Math.random() * 0.45
  }));

  function resizeAmbient() {
    if (!ambientCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = ambientCanvas.clientWidth || window.innerWidth;
    const h = ambientCanvas.clientHeight || window.innerHeight;
    ambientCanvas.width = Math.max(1, Math.floor(w * dpr));
    ambientCanvas.height = Math.max(1, Math.floor(h * dpr));
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeAmbient();
  window.addEventListener('resize', resizeAmbient);

  let lastTime = performance.now();
  function tickAmbient(now) {
    rafId = requestAnimationFrame(tickAmbient);
    if (!ctx || !ambientCanvas) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const w = ambientCanvas.clientWidth || window.innerWidth;
    const h = ambientCanvas.clientHeight || window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    // Rain fades out as warmth increases
    const rainOpacity = Math.max(0, 1 - warmthLevel * 0.45);
    if (rainOpacity > 0.05) {
      ctx.strokeStyle = 'rgba(138, 155, 168, 0.48)';
      ctx.lineWidth = 1.1;
      for (const d of drops) {
        if (!prefersReducedMotion) {
          d.y += d.speed * dt;
          d.x -= d.speed * 0.12 * dt;
          if (d.y > 1.05) { d.y = -0.05; d.x = Math.random(); }
          if (d.x < -0.05) d.x = 1.05;
        }
        ctx.globalAlpha = d.alpha * rainOpacity;
        ctx.beginPath();
        ctx.moveTo(d.x * w, d.y * h);
        ctx.lineTo(d.x * w - 3, d.y * h + d.len);
        ctx.stroke();
      }
    }

    // Warm golden light motes emerge as warmth grows
    const moteOpacity = Math.min(1, warmthLevel * 0.35);
    if (moteOpacity > 0.05) {
      for (const m of motes) {
        if (!prefersReducedMotion) {
          m.y -= m.vy * dt;
          m.x += Math.sin(now * 0.001 + m.phase) * 0.02 * dt + m.vx * dt;
          if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
        }
        ctx.globalAlpha = m.alpha * moteOpacity;
        ctx.fillStyle = m.phase > 3.1 ? '#C85A72' : '#C59B5F';
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  rafId = requestAnimationFrame(tickAmbient);

  // Persistent continuous 3D depth backdrop (morphs from cool rain slate to warm sunrise rose/gold)
  const backdrop3d = mountContinuous3DBackdrop(container.querySelector('#srWebglHost'), {
    alpha: true,
    isDark: false,
    bgHex: 0xeef1f4,
    fogHex: 0xeef1f4,
    keyHex: 0xcbd5e1,
    fillHex: 0x5e82ad,
    particleHex: 0x7b96b8,
    accentHex: 0xb089c4,
    particleCount: 150,
    particleSize: 0.34,
    particleOpacity: 0.72,
    orbRadius: 3.4,
    orbOpacity: 0.22
  });

  function setWarmth(level) {
    warmthLevel = Math.max(warmthLevel, Math.min(4, level));
    rootEl?.setAttribute('data-warmth', String(warmthLevel));
    backdrop3d.setChapter(warmthLevel);
    if (warmthLevel >= 3) {
      backdrop3d.setPalette({ bgHex: 0xfff7ee, keyHex: 0xffe4bd, fillHex: 0xe59a4c, particleHex: 0xd98a2b, accentHex: 0xc85a72 });
    } else if (warmthLevel >= 2) {
      backdrop3d.setPalette({ bgHex: 0xf9f2ec, keyHex: 0xf7e6dc, fillHex: 0xc85a72, particleHex: 0xda788f, accentHex: 0xe5a46c });
    } else if (warmthLevel >= 1) {
      backdrop3d.setPalette({ bgHex: 0xeff0f5, keyHex: 0xd8dce8, fillHex: 0x8f9cc4, particleHex: 0x9aa6c8, accentHex: 0xd495a8 });
    }
  }

  // Letter illumination (auto-plays smoothly on Confession Page entry + stationery scroll + Illuminate All button)
  const stationeryBox = container.querySelector('.sr-stationery');
  const wordEls = Array.from(container.querySelectorAll('.sr-word'));
  const scrollParent = findScrollParent(container);
  const isWindowScroll = scrollParent === window;
  let letterAutoTimer = null;
  let letterForceLit = false;

  function playLetterIllumination() {
    clearInterval(letterAutoTimer);
    if (letterForceLit) {
      wordEls.forEach((w) => w.classList.add('lit'));
      return;
    }
    let idx = 0;
    const step = Math.max(1, Math.ceil(wordEls.length / 42));
    letterAutoTimer = setInterval(() => {
      if (letterForceLit) {
        clearInterval(letterAutoTimer);
        return;
      }
      idx = Math.min(wordEls.length, idx + step);
      for (let i = 0; i < idx; i++) wordEls[i]?.classList.add('lit');
      if (idx >= wordEls.length) clearInterval(letterAutoTimer);
    }, 45);
  }

  stationeryBox?.addEventListener('scroll', () => {
    if (letterForceLit || !stationeryBox) return;
    const maxS = Math.max(1, stationeryBox.scrollHeight - stationeryBox.clientHeight);
    const p = Math.min(1, Math.max(0.25, stationeryBox.scrollTop / maxS));
    const litCount = Math.round(p * wordEls.length);
    wordEls.forEach((w, i) => { if (i < litCount) w.classList.add('lit'); });
  }, { passive: true });

  container.querySelector('#srRevealLetterBtn')?.addEventListener('click', () => {
    letterForceLit = true;
    clearInterval(letterAutoTimer);
    wordEls.forEach((w) => w.classList.add('lit'));
    playFx('chime');
  });

  // Dynamic Multi-Page Controller (No Progress Bar, Forward-Only, Replay at Last)
  const srPages = Array.from(container.querySelectorAll('[data-sr-page]'));
  let currentSrPage = 0;
  let srTransitioning = false;

  function getSrPageEl(pageNum) {
    return srPages.find((el) => Number(el.getAttribute('data-sr-page')) === Number(pageNum)) || null;
  }

  function goToSrPage(targetNum, allowReplay = false) {
    const nextNum = Number(targetNum);
    const nextEl = getSrPageEl(nextNum);
    const prevEl = getSrPageEl(currentSrPage);
    if (!nextEl || srTransitioning || nextNum === currentSrPage) return;
    if (!allowReplay && nextNum < currentSrPage) return;

    srTransitioning = true;
    currentSrPage = nextNum;

    if (nextNum === 0) {
      warmthLevel = 0;
      rootEl?.setAttribute('data-warmth', '0');
      backdrop3d.setChapter(0);
      backdrop3d.setPalette({ bgHex: 0xeef1f4, keyHex: 0xcbd5e1, fillHex: 0x5e82ad, particleHex: 0x7b96b8, accentHex: 0xb089c4 });
      frostedMist?.classList.remove('cleared');
      envelope?.classList.remove('is-opening');
    } else {
      setWarmth(Math.min(4, Math.max(warmthLevel, nextNum === 5 ? 4 : Math.min(3, nextNum))));
      backdrop3d.triggerPulse(1.1);
    }

    const scrollTopNow = () => {
      if (isWindowScroll) window.scrollTo({ top: 0 });
      else scrollParent.scrollTop = 0;
    };

    gsap.to(prevEl, {
      opacity: 0,
      y: allowReplay ? 18 : -22,
      scale: 0.96,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        if (prevEl === gateLayer) gateLayer.style.display = 'none';
        else prevEl.classList.remove('is-active-page');
        prevEl.style.opacity = '';
        prevEl.style.transform = '';

        if (nextEl === gateLayer) gateLayer.style.display = 'flex';
        else nextEl.classList.add('is-active-page');

        scrollTopNow();
        if (nextNum === 1) playLetterIllumination();
        if (nextNum === 5) resizeSigCanvas();

        gsap.fromTo(
          nextEl,
          { opacity: 0, y: allowReplay ? -16 : 30, scale: 1.02 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: 'power3.out',
            onComplete: () => {
              srTransitioning = false;
            }
          }
        );
      }
    });
  }

  // Chapter 1: Open Sealed Letter (Wax Seal click, mist wipe, or fallback button)
  let isOpened = false;
  function openKeepsake() {
    if (isOpened) return;
    isOpened = true;
    playFx('chime');
    setWarmth(1);
    frostedMist?.classList.add('cleared');
    envelope?.classList.add('is-opening');

    const audioEl = musicMount?.querySelector('audio');
    if (audioEl && audioEl.paused && !isEditorMode) {
      audioEl.play().catch(() => {});
    }
    setTimeout(() => goToSrPage(1), 420);
  }

  container.querySelector('#srWaxSeal')?.addEventListener('click', openKeepsake);
  container.querySelector('#srBreakSealBtn')?.addEventListener('click', openKeepsake);
  container.querySelectorAll('[data-sr-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playFx('chime');
      goToSrPage(Number(btn.getAttribute('data-sr-next')));
    });
  });

  // Wipe mist gesture on envelope
  let mistWipeDistance = 0;
  envelope?.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    mistWipeDistance += Math.abs(e.movementX || 4) + Math.abs(e.movementY || 4);
    if (mistWipeDistance > 90 && !isOpened) {
      openKeepsake();
    }
  });

  // Chapter 3: Botanical Blooming Rose & Warming Sky
  const mendedSet = new Set();
  const mendCards = Array.from(container.querySelectorAll('.sr-mend-card'));
  const rosePetals = Array.from(container.querySelectorAll('.sr-rose-petal'));
  const mendStatusEl = container.querySelector('#srMendStatus');

  function mendIndex(idx) {
    if (idx < 0 || idx >= kintsugiItems.length || mendedSet.has(idx)) return;
    mendedSet.add(idx);
    mendCards[idx]?.classList.add('mended');
    rosePetals[idx]?.classList.add('is-bloomed');
    playFx('chime');
    backdrop3d.triggerPulse(1.1);

    const count = mendedSet.size;
    if (mendStatusEl) {
      mendStatusEl.textContent = count === kintsugiItems.length
        ? 'The rose is in full bloom 🌹'
        : `${count} of ${kintsugiItems.length} petals bloomed`;
    }

    const ratio = count / Math.max(1, kintsugiItems.length);
    if (ratio >= 0.75) setWarmth(3);
    else if (ratio >= 0.25) setWarmth(2);

    // Extra warm motes burst
    motes.forEach((m) => { m.alpha = Math.min(0.85, m.alpha + 0.12); });
  }

  mendCards.forEach((card) => {
    card.addEventListener('click', () => {
      mendIndex(Number(card.getAttribute('data-mend-idx')));
    });
  });

  container.querySelector('#srKintsugiHeart')?.addEventListener('click', () => {
    const nextIdx = kintsugiItems.findIndex((_, i) => !mendedSet.has(i));
    if (nextIdx !== -1) mendIndex(nextIdx);
  });

  container.querySelector('#srMendAllBtn')?.addEventListener('click', () => {
    kintsugiItems.forEach((_, idx) => {
      setTimeout(() => mendIndex(idx), idx * 120);
    });
  });

  // Chapter 4: Taped Flip Polaroids
  container.querySelectorAll('.sr-pol').forEach((pol) => {
    pol.addEventListener('click', () => {
      pol.classList.toggle('flipped');
      playFx('chime');
    });
    pol.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pol.classList.toggle('flipped');
        playFx('chime');
      }
    });
  });

  // Chapter 5: Optional Playful Vent Room
  if (includeVentRoom) {
    let anger = 100;
    const angerVal = container.querySelector('#srAngerVal');
    const angerFill = container.querySelector('#srAngerFill');
    const decals = container.querySelector('#srDecals');
    const target = container.querySelector('#srTarget');
    const targetWrap = container.querySelector('#srTargetWrap');
    const ventQuote = container.querySelector('#srVentQuote');
    const quotes = [
      '"Okay, I deserved that 🥺"',
      '"Still sorry, still right here."',
      '"Feeling a little lighter?"',
      '"Take all the time you need 🕊️"'
    ];

    function applyVentHit(emoji, fx, label) {
      playFx(fx);
      anger = Math.max(0, anger - 16);
      if (angerFill) angerFill.style.width = `${anger}%`;
      if (angerVal) angerVal.textContent = anger === 0 ? '0% CALM 🕊️' : `${anger}%`;

      if (decals) {
        const d = document.createElement('span');
        d.className = 'sr-decal';
        d.textContent = emoji;
        d.style.left = `${18 + Math.random() * 64}%`;
        d.style.top = `${18 + Math.random() * 64}%`;
        decals.appendChild(d);
      }

      if (targetWrap) {
        const pop = document.createElement('div');
        pop.className = 'sr-hit-float';
        pop.textContent = label || '-16%';
        pop.style.left = `${30 + Math.random() * 38}%`;
        pop.style.top = '12%';
        targetWrap.appendChild(pop);
        gsap.to(pop, { y: -38, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => pop.remove() });
      }
      if (target) {
        gsap.fromTo(target, { x: -8, rotation: -3 }, { x: 0, rotation: 0, duration: 0.34, ease: 'elastic.out(1, 0.35)' });
      }
      if (ventQuote) ventQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    }

    container.querySelectorAll('.sr-arsenal-btn[data-fx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyVentHit(btn.getAttribute('data-emoji'), btn.getAttribute('data-fx'), btn.getAttribute('data-label'));
      });
    });
    target?.addEventListener('click', () => applyVentHit('💥', 'punch', 'BONK!'));
    container.querySelector('#srWipe')?.addEventListener('click', () => {
      if (decals) decals.innerHTML = '';
      playFx('chime');
    });
  }

  // Chapter 6: Tear-off Coupons & Peace Treaty
  container.querySelectorAll('.sr-coupon').forEach((coupon) => {
    coupon.addEventListener('click', () => {
      const isClaimed = coupon.classList.toggle('claimed');
      const stamp = coupon.querySelector('.sr-coupon-stamp');
      if (stamp) stamp.textContent = isClaimed ? 'CLAIMED ✓' : 'Claim';
      playFx('chime');
    });
  });

  container.querySelectorAll('.sr-bonus-coupon').forEach((b) => {
    b.addEventListener('click', () => {
      b.style.borderColor = '#C59B5F';
      b.style.background = '#FDF5E8';
      playFx('chime');
    });
  });

  const sigCanvas = container.querySelector('#srSigCanvas');
  const sigHint = container.querySelector('#srSigHint');
  let sigCtx = null;
  let drawingSig = false;
  let hasSigned = false;

  function resizeSigCanvas() {
    if (!sigCanvas) return;
    const rect = sigCanvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      sigCanvas.width = rect.width;
      sigCanvas.height = rect.height;
      sigCtx = sigCanvas.getContext('2d');
      if (sigCtx) {
        sigCtx.strokeStyle = '#96344B';
        sigCtx.lineWidth = 2.4;
        sigCtx.lineCap = 'round';
        sigCtx.lineJoin = 'round';
      }
    }
  }

  function getSigPos(e) {
    const r = sigCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  sigCanvas?.addEventListener('pointerdown', (e) => {
    if (!sigCtx) resizeSigCanvas();
    if (!sigCtx) return;
    drawingSig = true;
    hasSigned = true;
    if (sigHint) sigHint.style.opacity = '0';
    sigCanvas.setPointerCapture?.(e.pointerId);
    const pt = getSigPos(e);
    sigCtx.beginPath();
    sigCtx.moveTo(pt.x, pt.y);
  });
  sigCanvas?.addEventListener('pointermove', (e) => {
    if (!drawingSig || !sigCtx) return;
    const pt = getSigPos(e);
    sigCtx.lineTo(pt.x, pt.y);
    sigCtx.stroke();
  });
  const stopSig = () => { drawingSig = false; };
  sigCanvas?.addEventListener('pointerup', stopSig);
  sigCanvas?.addEventListener('pointercancel', stopSig);

  function drawFlourishSig() {
    if (!sigCtx) resizeSigCanvas();
    if (!sigCtx || !sigCanvas) return;
    hasSigned = true;
    if (sigHint) sigHint.style.opacity = '0';
    const w = sigCanvas.width || 300;
    const h = sigCanvas.height || 100;
    sigCtx.beginPath();
    sigCtx.moveTo(w * 0.22, h * 0.65);
    sigCtx.bezierCurveTo(w * 0.35, h * 0.25, w * 0.55, h * 0.85, w * 0.78, h * 0.42);
    sigCtx.stroke();
  }

  container.querySelector('#srSigClear')?.addEventListener('click', () => {
    if (sigCtx && sigCanvas) sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    hasSigned = false;
    if (sigHint) sigHint.style.opacity = '1';
  });
  container.querySelector('#srQuickSign')?.addEventListener('click', () => {
    drawFlourishSig();
    playFx('chime');
  });

  const sealTreatyBtn = container.querySelector('#srSealTreatyBtn');
  const sealedBanner = container.querySelector('#srSealedBanner');
  sealTreatyBtn?.addEventListener('click', () => {
    if (!hasSigned) drawFlourishSig();
    setWarmth(4);
    playFx('victory');
    sealTreatyBtn.textContent = `🕊️ Sealed by ${recipientName} & ${senderName}`;
    if (sealedBanner) sealedBanner.style.display = 'block';
    confetti({
      particleCount: 65,
      spread: 75,
      origin: { y: 0.7 },
      colors: ['#C85A72', '#C59B5F', '#F7D8C4', '#FFFFFF']
    });
  });

  container.querySelector('#srSaveKeepsakeBtn')?.addEventListener('click', async () => {
    try {
      const card = container.querySelector('#srTreatyCard');
      if (!card) return;
      const canvas = await html2canvas(card, { backgroundColor: '#FFF9F2', scale: 2 });
      const link = document.createElement('a');
      link.download = `peace-keepsake-${recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {}
  });

  function resetSorryReplay() {
    isOpened = false;
    mistWipeDistance = 0;
    letterForceLit = false;
    clearInterval(letterAutoTimer);
    wordEls.forEach((w) => w.classList.remove('lit'));
    if (sealedBanner) sealedBanner.style.display = 'none';
    if (sealTreatyBtn) sealTreatyBtn.textContent = '🕊️ Seal Our Peace Treaty';
    goToSrPage(0, true);
  }
  container.querySelector('#srReplayBtn')?.addEventListener('click', resetSorryReplay);
  container.querySelector('#srFinalReplayBtn')?.addEventListener('click', resetSorryReplay);

  const cleanup = () => {
    clearInterval(letterAutoTimer);
    if (rafId) cancelAnimationFrame(rafId);
    backdrop3d.destroy();
    window.removeEventListener('resize', resizeAmbient);
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };
  container._cleanup = cleanup;
  return cleanup;
}
