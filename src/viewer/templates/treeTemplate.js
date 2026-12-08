// src/viewer/templates/treeTemplate.js — "Golden Hour Cinema"
// Anamorphic 35mm Sunset Film Experience (Distinct from Long Romance Masterpiece)
// Preserves 100% of existing tree data fields (gateLabel, eyebrow, hint, kEyebrow, wLine1, wLine2,
// kSub, wEyebrow, wHero, wSub, loveHint, loveNotes, polaroids, reasons, shuffleCompliments, letterText).

import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { initMusicPlayer } from '../../components/musicPlayer.js';
import { mountContinuous3DBackdrop } from '../shared/continuousBackdrop.js';

const STYLE_ID = 'golden-hour-cinema-styles';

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
    if (ovY === 'auto' || ovY === 'scroll') return cur;
    cur = cur.parentElement;
  }
  return window;
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .ghc-root {
      --ghc-cream: #FFF6EB;
      --ghc-alt: #F9EBDC;
      --ghc-surface: #FFFFFF;
      --ghc-espresso: #2A1810;
      --ghc-muted: #6E4F3D;
      --ghc-terracotta: #B84A27;
      --ghc-amber: #D97736;
      --ghc-gold: #C59B5F;
      --ghc-border: rgba(42, 24, 16, 0.14);

      position: relative;
      width: 100%;
      min-height: 100dvh;
      background-color: #FFF4E6;
      background-image:
        radial-gradient(85% 60% at 18% 12%, rgba(245, 158, 11, 0.30) 0%, transparent 65%),
        radial-gradient(80% 55% at 86% 24%, rgba(236, 72, 108, 0.24) 0%, transparent 65%),
        radial-gradient(90% 65% at 50% 92%, rgba(168, 85, 145, 0.18) 0%, transparent 70%),
        linear-gradient(180deg, #FFF5E8 0%, #FCE5CC 52%, #F9D2B4 100%);
      color: var(--ghc-espresso);
      font-family: 'Inter', 'Noto Sans Devanagari', system-ui, sans-serif;
      overflow-x: clip;
      -webkit-font-smoothing: antialiased;
    }
    .ghc-root * { box-sizing: border-box; }

    .ghc-aurora-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }
    .ghc-aurora-orb {
      position: absolute;
      border-radius: 50%;
      will-change: transform;
      transform: translate3d(0, 0, 0);
    }
    .ghc-aurora-orb--1 {
      width: 72vw;
      max-width: 680px;
      aspect-ratio: 1;
      top: -16%;
      left: -14%;
      background: radial-gradient(circle, rgba(245, 158, 11, 0.34) 0%, transparent 68%);
      animation: ghcSunDrift1 22s ease-in-out infinite alternate;
    }
    .ghc-aurora-orb--2 {
      width: 74vw;
      max-width: 700px;
      aspect-ratio: 1;
      top: 18%;
      right: -18%;
      background: radial-gradient(circle, rgba(225, 92, 72, 0.28) 0%, transparent 68%);
      animation: ghcSunDrift2 26s ease-in-out infinite alternate;
    }
    .ghc-aurora-orb--3 {
      width: 68vw;
      max-width: 640px;
      aspect-ratio: 1;
      bottom: -14%;
      left: 18%;
      background: radial-gradient(circle, rgba(190, 90, 145, 0.22) 0%, transparent 68%);
      animation: ghcSunDrift1 20s ease-in-out infinite alternate-reverse;
    }
    @keyframes ghcSunDrift1 {
      from { transform: translate3d(0, 0, 0) scale(1); }
      to { transform: translate3d(12%, 10%, 0) scale(1.12); }
    }
    @keyframes ghcSunDrift2 {
      from { transform: translate3d(0, 0, 0) scale(1); }
      to { transform: translate3d(-14%, 12%, 0) scale(1.09); }
    }
    @media (prefers-reduced-motion: reduce) {
      .ghc-aurora-orb { animation: none !important; }
    }

    .ghc-webgl-host {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      pointer-events: none;
      opacity: 0.88;
    }
    .ghc-film-grain {
      position: fixed;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      opacity: 0.045;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    }

    /* Subtle Anamorphic Letterbox Bars during Gate */
    .ghc-letterbox {
      position: fixed;
      left: 0;
      right: 0;
      height: 28px;
      background: #1C110C;
      z-index: 40;
      transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }
    .ghc-letterbox--top { top: 0; }
    .ghc-letterbox--bot { bottom: 0; }
    .ghc-root.is-open .ghc-letterbox--top { transform: translateY(-100%); }
    .ghc-root.is-open .ghc-letterbox--bot { transform: translateY(100%); }

    .ghc-top-bar {
      position: fixed;
      top: max(14px, calc(env(safe-area-inset-top, 0px) + 10px));
      left: 14px;
      right: 14px;
      z-index: 950;
      display: flex;
      justify-content: space-between;
      align-items: center;
      pointer-events: none;
    }
    .ghc-top-bar > * { pointer-events: auto; }
    .preview-frame-container.preview-viewport-mobile .ghc-top-bar {
      top: 42px;
    }

    /* Gate: 35mm Reel Slate Opener */
    .ghc-gate {
      position: relative;
      z-index: 15;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 76px 18px 44px;
    }
    .ghc-slate {
      width: 100%;
      max-width: 440px;
      background: rgba(255, 250, 243, 0.94);
      border: 1.5px solid rgba(184, 74, 39, 0.28);
      border-radius: 18px;
      padding: clamp(28px, 5vw, 40px) 24px;
      text-align: center;
      box-shadow: 0 28px 60px -20px rgba(42, 24, 16, 0.28);
      backdrop-filter: blur(12px);
    }
    .ghc-reel-stripe {
      height: 12px;
      border-radius: 6px;
      margin-bottom: 18px;
      background: repeating-linear-gradient(-45deg, #2A1810 0 12px, #FFF6EB 12px 24px);
    }
    .ghc-eyebrow {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--ghc-terracotta);
      margin-bottom: 10px;
    }
    .ghc-display {
      font-family: 'Playfair Display', 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(2rem, 5.5vw, 3.35rem);
      font-weight: 700;
      line-height: 1.08;
      margin: 0 0 10px;
      color: var(--ghc-espresso);
    }
    .ghc-serif-italic {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-style: italic;
      font-size: clamp(1.15rem, 2.5vw, 1.4rem);
      color: var(--ghc-muted);
      margin: 0 0 22px;
      line-height: 1.5;
    }

    .ghc-reel-dial {
      width: 96px;
      height: 96px;
      margin: 0 auto 18px;
      border-radius: 50%;
      border: 3px dashed var(--ghc-amber);
      background: radial-gradient(circle at 35% 30%, #FFF7EC, #F5D5B2 65%, #D97736 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 34px;
      cursor: pointer;
      box-shadow: 0 14px 30px -10px rgba(184, 74, 39, 0.4);
      transition: transform 0.25s ease;
    }
    .ghc-reel-dial:hover { transform: scale(1.07) rotate(12deg); }

    .ghc-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 26px;
      min-height: 44px;
      border-radius: 9999px;
      border: none;
      background: var(--ghc-terracotta);
      color: #FFFFFF;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 12px 26px -10px rgba(184, 74, 39, 0.48);
      transition: transform 0.18s ease, background-color 0.2s ease;
    }
    .ghc-btn:hover { transform: translateY(-1px); background: #9A3B1D; }

    .ghc-btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 18px;
      min-height: 40px;
      border-radius: 9999px;
      border: 1px solid var(--ghc-border);
      background: #FFFFFF;
      color: var(--ghc-espresso);
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }

    /* Multi-Page Dynamic Stages (No progress bar, forward-only) */
    .ghc-story {
      position: relative;
      z-index: 10;
    }
    .ghc-page {
      display: none;
      width: 100%;
      min-height: 100dvh;
      padding: 84px 18px 48px;
      flex-direction: column;
      justify-content: center;
    }
    .ghc-page.is-active-page {
      display: flex;
    }
    .ghc-page-actions {
      display: flex;
      justify-content: center;
      margin-top: 28px;
    }
    .ghc-sec {
      padding: 0;
    }
    .ghc-sec-alt {
      background: transparent;
      border: 0;
    }
    .ghc-wrap {
      max-width: 920px;
      margin: 0 auto;
    }
    .ghc-head {
      text-align: center;
      max-width: 620px;
      margin: 0 auto 32px;
    }

    /* Kinetic Anamorphic Title Card */
    .ghc-cinema-frame {
      background: linear-gradient(145deg, #2A1810, #1B0F0A);
      color: #FFF6EB;
      border-radius: 22px;
      padding: clamp(34px, 6vw, 58px) 24px;
      text-align: center;
      border: 1px solid rgba(217, 119, 54, 0.38);
      box-shadow: 0 28px 60px -22px rgba(42, 24, 16, 0.45);
      position: relative;
      overflow: hidden;
    }
    .ghc-cinema-frame .ghc-display {
      color: #FFF6EB;
      font-style: italic;
    }

    /* Interactive Fireflies / Golden Hour Notes */
    .ghc-firefly-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 12px;
      margin-top: 22px;
    }
    .ghc-firefly-btn {
      text-align: left;
      padding: 16px 18px;
      border-radius: 14px;
      background: #FFFFFF;
      border: 1px solid var(--ghc-border);
      color: var(--ghc-espresso);
      cursor: pointer;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .ghc-firefly-btn:hover,
    .ghc-firefly-btn.is-lit {
      transform: translateY(-2px);
      border-color: var(--ghc-amber);
      box-shadow: 0 12px 26px -14px rgba(217, 119, 54, 0.45);
    }

    /* Dolly-Zoom Film Strip Memories */
    .ghc-film-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
    }
    .ghc-film-frame {
      background: #1C110C;
      color: #FFF6EB;
      padding: 14px 12px 18px;
      border-radius: 10px;
      border-top: 6px dashed rgba(255, 246, 235, 0.24);
      border-bottom: 6px dashed rgba(255, 246, 235, 0.24);
      box-shadow: 0 18px 36px -14px rgba(42, 24, 16, 0.32);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ghc-film-frame:hover {
      transform: scale(1.03);
    }
    .ghc-film-frame img {
      width: 100%;
      height: 190px;
      object-fit: cover;
      border-radius: 4px;
      display: block;
    }

    /* Typewriter Letter Card */
    .ghc-letter-card {
      max-width: 700px;
      margin: 0 auto;
      background: #FFFDF9;
      border: 1px solid rgba(197, 155, 95, 0.42);
      border-radius: 14px;
      padding: clamp(26px, 5vw, 44px);
      box-shadow: 0 22px 48px -18px rgba(42, 24, 16, 0.2);
    }
    .ghc-letter-body {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(1.16rem, 2.3vw, 1.38rem);
      line-height: 1.72;
      color: var(--ghc-espresso);
      white-space: pre-wrap;
      margin: 16px 0 0;
    }
  `;
  document.head.appendChild(style);
}

export function renderTreeTemplate(container, data = {}) {
  if (container._cleanup) {
    try { container._cleanup(); } catch {}
  }
  ensureStyles();

  const recipient = data.recipientName || 'My Love';
  const sender = data.senderName || 'Yours Always';
  const polaroids = data.polaroids && data.polaroids.length > 0 ? data.polaroids : [
    { image: '/images/couple/couple-01.webp', caption: 'Our favourite sunset walk 🌅' },
    { image: '/images/couple/couple-02.webp', caption: 'Always laughing with you 🫶' },
    { image: '/images/couple/couple-03.webp', caption: 'Your breathtaking smile ✨' },
    { image: '/images/couple/couple-04.webp', caption: 'Adventures of a lifetime 💫' },
    { image: '/images/couple/couple-08.webp', caption: 'Forever my queen 👑' }
  ];
  const loveNotesList = data.loveNotes && data.loveNotes.length > 0 ? data.loveNotes : [
    'You are the prettiest sight in my entire world 🌸',
    'Every moment with you feels like pure magic ✨',
    'Your smile is my absolute favourite thing in life 🥰',
    'I love you more than words can ever describe 💖',
    'Thank you for being my constant happy place 🫶',
    "Here's to a lifetime of love and unforgettable memories 🥂"
  ];
  const complimentsList = data.shuffleCompliments && data.shuffleCompliments.length > 0 ? data.shuffleCompliments : [
    'You make my entire universe brighter just by existing 🌟',
    'You are the definition of breathtaking beauty inside and out 💖',
    'I fall in love with you all over again every single day 🌸'
  ];
  const reasonsList = data.reasons && data.reasons.length > 0 ? data.reasons : [
    'The way your eyes light up whenever you laugh',
    'How you make every single day feel like home',
    'Your endless kindness and the purest heart',
    'How we can talk for hours about absolutely everything'
  ];
  const letterBody = data.letterText || `Dear ${recipient},\n\nHappy birthday! From the moment you walked into my life, you brought colors, laughter, and a warmth I never knew existed.\n\nThank you for being my partner, my best friend, and my whole heart. Here is to celebrating you today and always.\n\nI love you endlessly. ♡`;
  const isEditorMode = Boolean(window.isCelebrationEditorMode);

  container.innerHTML = `
    <div class="ghc-root" id="ghcRoot" data-prevent-swipe="true">
      <div class="ghc-aurora-layer" aria-hidden="true">
        <span class="ghc-aurora-orb ghc-aurora-orb--1"></span>
        <span class="ghc-aurora-orb ghc-aurora-orb--2"></span>
        <span class="ghc-aurora-orb ghc-aurora-orb--3"></span>
      </div>
      <div class="ghc-webgl-host" id="ghcWebglHost" aria-hidden="true"></div>
      <div class="ghc-film-grain" aria-hidden="true"></div>
      <div class="ghc-letterbox ghc-letterbox--top" aria-hidden="true"></div>
      <div class="ghc-letterbox ghc-letterbox--bot" aria-hidden="true"></div>

      <div class="ghc-top-bar">
        <div id="ghcMusicMount"></div>
        <span></span>
      </div>

      <!-- ACT I: 35MM GOLDEN HOUR SLATE (PAGE 0) -->
      <section class="ghc-gate" id="ghcGate" data-ghc-page="0">
        <div class="ghc-slate">
          <div class="ghc-reel-stripe" aria-hidden="true"></div>
          <span class="ghc-eyebrow">35MM GOLDEN HOUR REEL • FOR ${esc(recipient)}</span>
          <h1 class="ghc-display" style="font-size:clamp(1.9rem, 5vw, 2.7rem);">${esc(data.eyebrow || 'A Little Film, For You')}</h1>
          <p class="ghc-serif-italic">${esc(data.hint || 'Tap the golden reel to start the screening')}</p>
          <button type="button" class="ghc-reel-dial" id="ghcReelBtn" aria-label="Start Golden Hour film">🎞️</button>
          <div>
            <button type="button" class="ghc-btn" id="ghcStartBtn">${esc(data.gateLabel || 'Roll Golden Hour Film')}</button>
          </div>
        </div>
      </section>

      <!-- MULTI-PAGE GOLDEN HOUR FILM (NO PROGRESS BAR, FORWARD-ONLY) -->
      <main class="ghc-story" id="ghcStory">
        <!-- PAGE 1: KINETIC ANAMORPHIC TITLE -->
        <section class="ghc-sec ghc-page" data-ghc-page="1">
          <div class="ghc-wrap">
            <div class="ghc-cinema-frame">
              <span class="ghc-eyebrow" style="color:#F5D08A;">${esc(data.kEyebrow || 'make a wish…')}</span>
              <h1 class="ghc-display">${esc(data.wLine1 || 'Happy')} ${esc(data.wLine2 || 'Birthday')}</h1>
              <p class="ghc-serif-italic" style="color:rgba(255,246,235,0.82); margin-bottom:14px;">${esc(data.kSub || 'to someone worth celebrating')}</p>
              <div style="width:84px; height:2px; background:#D97736; margin:0 auto 14px;"></div>
              <div style="font-family:'Playfair Display',serif; font-size:clamp(1.35rem,3vw,1.9rem); color:#F5D08A;">
                ${esc(data.wHero || `Happy Birthday, ${recipient}`)}
              </div>
              <p style="font-size:14px; color:rgba(255,246,235,0.78); margin:8px 0 0;">${esc(data.wSub || "here's to a year that blooms")}</p>
            </div>
            <div class="ghc-page-actions">
              <button type="button" class="ghc-btn" data-ghc-next="2">Continue to Fireflies →</button>
            </div>
          </div>
        </section>

        <!-- PAGE 2: TAPPABLE FIREFLY NOTES -->
        <section class="ghc-sec ghc-sec-alt ghc-page" data-ghc-page="2">
          <div class="ghc-wrap">
            <div class="ghc-head">
              <span class="ghc-eyebrow">${esc(data.loveHint || '✦ Tap the Fireflies ✦')}</span>
              <h2 class="ghc-display" style="font-size:clamp(1.75rem,4vw,2.5rem);">Moments Caught in Amber</h2>
              <p class="ghc-serif-italic" id="ghcNoteDisplay">"Tap any golden note below to illuminate it."</p>
            </div>
            <div class="ghc-firefly-grid">
              ${loveNotesList.map((note, idx) => `
                <button type="button" class="ghc-firefly-btn ${idx === 0 ? 'is-lit' : ''}" data-firefly-idx="${idx}">
                  <div style="font-size:10.5px; font-weight:800; letter-spacing:0.14em; color:var(--ghc-terracotta); margin-bottom:4px;">FRAME 0${idx + 1}</div>
                  <div style="font-size:14px; line-height:1.5;">${esc(note)}</div>
                </button>
              `).join('')}
            </div>
            <div class="ghc-page-actions">
              <button type="button" class="ghc-btn" data-ghc-next="3">Roll Memory Strip →</button>
            </div>
          </div>
        </section>

        <!-- PAGE 3: DOLLY-ZOOM 35MM FILM STRIP & REASONS -->
        <section class="ghc-sec ghc-page" data-ghc-page="3">
          <div class="ghc-wrap">
            <div class="ghc-head">
              <span class="ghc-eyebrow">${esc(data.scrapbookEyebrow || 'a little scrapbook')}</span>
              <h2 class="ghc-display" style="font-size:clamp(1.75rem,4vw,2.5rem);">${esc(data.scrapbookTitle || 'Memory Lane')}</h2>
            </div>
            <div class="ghc-film-strip">
              ${polaroids.map((p, idx) => `
                <figure class="ghc-film-frame" style="margin:0;">
                  <img src="${esc(p.image || '/images/couple/couple-01.webp')}" alt="${esc(p.caption || '')}" onerror="this.src='/images/couple/couple-01.webp'" loading="lazy" />
                  <figcaption style="margin-top:10px; font-family:'Cormorant Garamond',serif; font-style:italic; font-size:1.1rem; color:#FCEAD6;">
                    ${String(idx + 1).padStart(2, '0')} · ${esc(p.caption || '')}
                  </figcaption>
                </figure>
              `).join('')}
            </div>

            <div style="margin-top:34px; display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:12px;">
              ${reasonsList.map((r, i) => `
                <div style="background:#FFFFFF; border:1px solid var(--ghc-border); border-radius:14px; padding:14px 16px;">
                  <div style="font-size:10.5px; font-weight:800; letter-spacing:0.12em; color:var(--ghc-terracotta); margin-bottom:4px;">WHY YOU SHINE • 0${i + 1}</div>
                  <div style="font-size:14px; line-height:1.5;">${esc(r)}</div>
                </div>
              `).join('')}
            </div>
            <div class="ghc-page-actions">
              <button type="button" class="ghc-btn" data-ghc-next="4">Read Director's Note →</button>
            </div>
          </div>
        </section>

        <!-- PAGE 4: TYPEWRITER DIRECTOR'S LETTER & REPLAY -->
        <section class="ghc-sec ghc-sec-alt ghc-page" data-ghc-page="4">
          <div class="ghc-wrap">
            <article class="ghc-letter-card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:1px solid var(--ghc-border); padding-bottom:12px;">
                <span class="ghc-eyebrow" style="margin:0;">Director's Note • For ${esc(recipient)}</span>
                <button type="button" class="ghc-btn-ghost" id="ghcShuffleBtn">✨ ${esc(complimentsList[0])}</button>
              </div>
              <div class="ghc-letter-body" id="ghcLetterBody"></div>
              <div style="margin-top:22px; padding-top:14px; border-top:1px solid var(--ghc-border); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                <strong style="font-family:'Cormorant Garamond',serif; font-style:italic; font-size:1.3rem;">— ${esc(sender)}</strong>
                <button type="button" class="ghc-btn" id="ghcReplayBtn">↺ Replay Film</button>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  `;

  const rootEl = container.querySelector('#ghcRoot');
  const gateEl = container.querySelector('#ghcGate');
  const pageEls = Array.from(container.querySelectorAll('[data-ghc-page]'));
  const musicMount = container.querySelector('#ghcMusicMount');

  initMusicPlayer(musicMount, {
    src: data.audioSrc || '/audio/alfaaz.mp3',
    title: data.audioTitle || 'Golden Hour Theme',
    subtitle: '35MM SUNSET SCORE'
  });

  const backdrop3d = mountContinuous3DBackdrop(container.querySelector('#ghcWebglHost'), {
    alpha: true,
    isDark: false,
    bgHex: 0xfff4e6,
    fogHex: 0xfff4e6,
    keyHex: 0xffd2a6,
    fillHex: 0xe11d48,
    particleHex: 0xf59e0b,
    accentHex: 0xb84a27,
    particleCount: 165,
    particleSize: 0.36,
    particleOpacity: 0.8,
    orbRadius: 3.6,
    orbOpacity: 0.22
  });

  const scrollParent = findScrollParent(container);
  const isWin = scrollParent === window;
  const scrollTarget = isWin ? window : scrollParent;

  const onScroll = () => {
    const maxS = isWin
      ? Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      : Math.max(1, scrollParent.scrollHeight - scrollParent.clientHeight);
    const curS = isWin ? window.scrollY : scrollParent.scrollTop;
    backdrop3d.setScrollProgress(curS / maxS);
  };
  scrollTarget.addEventListener('scroll', onScroll, { passive: true });

  let typeTimer = null;
  function startTypewriter() {
    clearInterval(typeTimer);
    const box = container.querySelector('#ghcLetterBody');
    if (!box) return;
    let i = 0;
    box.textContent = '';
    typeTimer = setInterval(() => {
      i += 3;
      box.textContent = letterBody.slice(0, i);
      if (i >= letterBody.length) clearInterval(typeTimer);
    }, 22);
  }

  let currentPageIdx = 0;
  let isTransitioning = false;
  const ghcPalettes = [
    { keyHex: 0xffd2a6, fillHex: 0xe11d48, particleHex: 0xf59e0b, accentHex: 0xb84a27 },
    { keyHex: 0xffdfb8, fillHex: 0xd97736, particleHex: 0xfbbf24, accentHex: 0xe11d48 },
    { keyHex: 0xffe4c4, fillHex: 0xf59e0b, particleHex: 0xe11d48, accentHex: 0xb45309 },
    { keyHex: 0xfde2e4, fillHex: 0xbe185d, particleHex: 0xf59e0b, accentHex: 0x9d174d },
    { keyHex: 0xfff0db, fillHex: 0xd97706, particleHex: 0xf43f5e, accentHex: 0xc59b5f }
  ];

  function goToGhcPage(targetIdx, allowReplay = false) {
    const nextIdx = Math.max(0, Math.min(4, Number(targetIdx)));
    if (isTransitioning || nextIdx === currentPageIdx) return;
    if (!allowReplay && nextIdx < currentPageIdx) return;
    isTransitioning = true;

    const prevEl = pageEls[currentPageIdx];
    const nextEl = pageEls[nextIdx];
    currentPageIdx = nextIdx;

    if (nextIdx === 0) {
      rootEl.classList.remove('is-open');
      clearInterval(typeTimer);
    } else {
      rootEl.classList.add('is-open');
    }

    backdrop3d.setChapter(nextIdx);
    backdrop3d.setPalette(ghcPalettes[nextIdx] || ghcPalettes[0]);
    backdrop3d.triggerPulse(1.15);

    const scrollTopNow = () => {
      if (isWin) window.scrollTo({ top: 0 });
      else scrollParent.scrollTop = 0;
    };

    gsap.to(prevEl, {
      opacity: 0,
      y: allowReplay ? 18 : -22,
      scale: 0.96,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        if (prevEl === gateEl) gateEl.style.display = 'none';
        else prevEl.classList.remove('is-active-page');
        prevEl.style.opacity = '';
        prevEl.style.transform = '';

        if (nextEl === gateEl) gateEl.style.display = 'flex';
        else nextEl.classList.add('is-active-page');

        scrollTopNow();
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
              isTransitioning = false;
              if (nextIdx === 4) startTypewriter();
            }
          }
        );
      }
    });
  }

  function openFilm() {
    if (currentPageIdx !== 0) return;
    const audioEl = musicMount?.querySelector('audio');
    if (audioEl && audioEl.paused && !isEditorMode) audioEl.play().catch(() => {});
    confetti({ particleCount: 45, spread: 70, origin: { y: 0.55 }, colors: ['#D97736', '#B84A27', '#F5D08A', '#FFF6EB'] });
    goToGhcPage(1);
  }

  container.querySelector('#ghcReelBtn')?.addEventListener('click', openFilm);
  container.querySelector('#ghcStartBtn')?.addEventListener('click', openFilm);
  container.querySelectorAll('[data-ghc-next]').forEach((btn) => {
    btn.addEventListener('click', () => goToGhcPage(Number(btn.getAttribute('data-ghc-next'))));
  });
  container.querySelector('#ghcReplayBtn')?.addEventListener('click', () => goToGhcPage(0, true));

  container.querySelectorAll('[data-firefly-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-firefly-idx]').forEach((b) => b.classList.remove('is-lit'));
      btn.classList.add('is-lit');
      const idx = Number(btn.getAttribute('data-firefly-idx'));
      const disp = container.querySelector('#ghcNoteDisplay');
      if (disp) disp.textContent = `"${loveNotesList[idx] || ''}"`;
      backdrop3d.triggerPulse(1.0);
    });
  });

  let compIdx = 0;
  container.querySelector('#ghcShuffleBtn')?.addEventListener('click', (e) => {
    compIdx = (compIdx + 1) % complimentsList.length;
    e.currentTarget.textContent = `✨ ${complimentsList[compIdx]}`;
    backdrop3d.triggerPulse(0.9);
  });

  const cleanup = () => {
    clearInterval(typeTimer);
    scrollTarget.removeEventListener('scroll', onScroll);
    musicMount?._musicCleanup?.();
    backdrop3d.destroy();
  };
  container._cleanup = cleanup;
  return cleanup;
}
