// src/viewer/templates/birthdayTemplate.js
// Relationship-Adaptive Birthday Studio — 7 True Editorial Visual Worlds
// Preserves all saved data fields, countdown lock, Studio preview modes, Spotify/YouTube/MP3,
// and layers Accent Color + Font Mood cleanly over the active relationship world.

import gsap from 'gsap';
import confetti from 'canvas-confetti';
import './birthday.css';
import { getRelationshipTheme, GentleBirthdaySynth } from './birthdayThemes.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeExternalUrl(raw) {
  const s = String(raw || '').trim();
  if (/^https?:\/\//i.test(s)) return esc(s);
  return '';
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

const POLAROID_TILTS = [-3, 2.5, -2, 3, -1.5, 2];

function renderOpenerMarkup(world, theme, recipientName, senderName, hasPin) {
  const opener = world.opener;
  if (opener === 'satin_ribbon') {
    return `
      <div class="bd-satin-box" id="bdSatinBox">
        <div class="bd-satin-ribbon-h"></div>
        <div class="bd-satin-ribbon-v"></div>
        <button type="button" class="bd-wax-seal-btn" id="bdOpenerTrigger" aria-label="Unwrap ribbon and wax seal">🌹</button>
      </div>
      <button type="button" class="bd-btn-primary" id="bdOpenerFallback">Unwrap Satin Ribbon</button>
    `;
  }
  if (opener === 'disposable_camera') {
    return `
      <div class="bd-camera-frame">
        <div style="font-family:var(--bd-font-mono); font-size:10px; letter-spacing:0.16em; opacity:0.75; margin-bottom:10px;">ISO 400 • 27 EXP • BIRTHDAY ROLL</div>
        <button type="button" class="bd-camera-lens" id="bdOpenerTrigger" aria-label="Snap camera shutter">📸</button>
        <div style="font-size:12px; opacity:0.85;">Press shutter to develop today's memories</div>
      </div>
      <button type="button" class="bd-btn-primary" id="bdOpenerFallback">Tap to Develop</button>
    `;
  }
  if (opener === 'flower_bloom_pin') {
    if (hasPin) {
      return `
        <div id="bdPinGate">
          <div style="font-size:13px; color:var(--bd-card-ink); opacity:0.8;">Enter the 4-digit birthday code</div>
          <div class="bd-pin-dots" id="bdPinDots">
            <span class="bd-pin-dot"></span><span class="bd-pin-dot"></span><span class="bd-pin-dot"></span><span class="bd-pin-dot"></span>
          </div>
          <div class="bd-pin-pad">
            ${['1','2','3','4','5','6','7','8','9','⌫','0','🌸'].map((k) =>
              `<button type="button" class="bd-pin-key" data-pin-key="${k}">${k}</button>`
            ).join('')}
          </div>
          <button type="button" class="bd-btn-secondary" id="bdOpenerFallback">Unlock Celebration</button>
        </div>
      `;
    }
    return `
      <button type="button" class="bd-flower-btn" id="bdOpenerTrigger" aria-label="Touch the 5-petal blossom">
        <svg viewBox="0 0 100 100" width="112" height="112">
          <defs>
            <radialGradient id="bdLilacPetal" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="55%" stop-color="#E9D5FF"/>
              <stop offset="100%" stop-color="#9B5DE5"/>
            </radialGradient>
          </defs>
          <path d="M50 50 C42 30 28 16 50 8 C72 16 58 30 50 50" fill="url(#bdLilacPetal)"/>
          <path d="M50 50 C42 30 28 16 50 8 C72 16 58 30 50 50" fill="url(#bdLilacPetal)" transform="rotate(72 50 50)"/>
          <path d="M50 50 C42 30 28 16 50 8 C72 16 58 30 50 50" fill="url(#bdLilacPetal)" transform="rotate(144 50 50)"/>
          <path d="M50 50 C42 30 28 16 50 8 C72 16 58 30 50 50" fill="url(#bdLilacPetal)" transform="rotate(216 50 50)"/>
          <path d="M50 50 C42 30 28 16 50 8 C72 16 58 30 50 50" fill="url(#bdLilacPetal)" transform="rotate(288 50 50)"/>
          <circle cx="50" cy="50" r="8" fill="#E07A9A"/>
        </svg>
      </button>
      <button type="button" class="bd-btn-primary" id="bdOpenerFallback">Touch the Blossom</button>
    `;
  }
  if (opener === 'film_strip') {
    return `
      <div class="bd-film-track" id="bdFilmTrack">
        <div class="bd-film-sprockets"></div>
        <div class="bd-film-knob" id="bdFilmKnob">PULL 35MM REEL ➜</div>
      </div>
      <button type="button" class="bd-btn-primary" id="bdOpenerFallback">Play Reel</button>
    `;
  }
  if (opener === 'hardcover_album') {
    return `
      <div class="bd-album-cover" id="bdOpenerTrigger" role="button" tabindex="0">
        <div style="font-size:10px; letter-spacing:0.2em; color:#E6D8BE; margin-bottom:12px;">HEIRLOOM EDITION</div>
        <div style="font-family:var(--bd-font-display); font-size:1.35rem; font-weight:700; margin-bottom:8px;">${esc(recipientName)}</div>
        <div style="font-family:var(--bd-font-script); font-style:italic; font-size:1.05rem; color:#E6D8BE;">Compiled by ${esc(senderName)}</div>
      </div>
      <button type="button" class="bd-btn-primary" id="bdOpenerFallback">Open Keepsake Album</button>
    `;
  }
  if (opener === 'gift_box_ribbon') {
    return `
      <div class="bd-gift-box" id="bdOpenerTrigger" role="button" tabindex="0">
        <div style="font-size:44px; margin-bottom:6px;">🎁</div>
        <div style="font-family:var(--bd-font-script); font-size:1.25rem; color:#2C2430;">A celebration box for ${esc(recipientName)}</div>
      </div>
      <button type="button" class="bd-btn-primary" id="bdOpenerFallback">Untie Gift Ribbon</button>
    `;
  }
  // embossed_card (mentor_work)
  return `
    <div class="bd-embossed-card" id="bdOpenerTrigger" role="button" tabindex="0">
      <div style="font-size:10px; font-weight:800; letter-spacing:0.2em; color:#1B4332; margin-bottom:8px;">WITH RESPECT &amp; GRATITUDE</div>
      <div style="font-family:var(--bd-font-display); font-size:1.45rem; font-weight:700; color:#1B2620;">${esc(recipientName)}</div>
      <div style="margin-top:8px; font-size:22px;">🌿</div>
    </div>
    <button type="button" class="bd-btn-primary" id="bdOpenerFallback">Unfold Tribute Card</button>
  `;
}

function renderHeroMotifSvg(world, primary, accent, notes) {
  if (world.heroMotif === 'tree') {
    return `
      <svg viewBox="0 0 360 280" style="width:100%; max-width:320px; height:auto; margin:0 auto; display:block;">
        <circle cx="180" cy="118" r="98" fill="${primary}" opacity="0.14"/>
        <circle cx="122" cy="130" r="62" fill="${accent}" opacity="0.14"/>
        <circle cx="238" cy="130" r="62" fill="${primary}" opacity="0.12"/>
        <path d="M178 248 Q178 190 180 142 Q145 106 105 88 M182 248 Q184 188 182 140 Q216 108 256 90 M180 156 Q180 105 180 56"
          stroke="${accent}" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        ${notes.slice(0, 6).map((_, i) => {
          const pts = [[112,92],[180,58],[248,94],[136,136],[224,136],[180,104]];
          const [cx, cy] = pts[i % pts.length];
          return `<circle class="bd-svg-node" data-note-idx="${i}" cx="${cx}" cy="${cy}" r="11" fill="${primary}" stroke="#FFFFFF" stroke-width="2.5" style="cursor:pointer;"/>`;
        }).join('')}
      </svg>
    `;
  }
  // Wish Cake with glowing tappable candles
  const candleCount = Math.min(6, Math.max(3, notes.length));
  return `
    <svg viewBox="0 0 360 280" style="width:100%; max-width:320px; height:auto; margin:0 auto; display:block;">
      <ellipse cx="180" cy="242" rx="126" ry="16" fill="${accent}" opacity="0.22"/>
      <rect x="78" y="168" width="204" height="68" rx="16" fill="${primary}" opacity="0.9"/>
      <rect x="106" y="120" width="148" height="54" rx="14" fill="${accent}" opacity="0.9"/>
      <path d="M78 176 Q104 192 130 176 Q156 192 180 176 Q204 192 230 176 Q256 192 282 176" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.88"/>
      ${Array.from({ length: candleCount }).map((_, i) => {
        const x = 122 + (i * (116 / Math.max(1, candleCount - 1)));
        return `
          <g class="bd-svg-node" data-note-idx="${i}" style="cursor:pointer;">
            <rect x="${x - 4}" y="84" width="8" height="36" rx="3" fill="#FFFDF9" stroke="rgba(0,0,0,0.14)" stroke-width="1"/>
            <ellipse class="bd-candle-flame" data-flame-idx="${i}" cx="${x}" cy="74" rx="6" ry="10" fill="#F59E0B" opacity="0.45"/>
          </g>
        `;
      }).join('')}
    </svg>
  `;
}

export function renderBirthdayTemplate(container, rawData = {}) {
  if (container._cleanup) {
    try { container._cleanup(); } catch {}
  }

  const relationId = rawData.relationship || rawData.recipientPersona || 'best-friend';
  const theme = getRelationshipTheme(relationId);
  const world = theme.visualWorld;
  const d = theme.defaults;

  const recipientName = (rawData.recipientName || d.recipientName || 'Friend').trim();
  const nickname = (rawData.nickname ?? d.nickname ?? '').trim();
  const senderName = (rawData.senderName || d.senderName || 'With Love').trim();
  const age = (rawData.age || d.age || '').trim();
  const eventDate = rawData.eventDate
    ? new Date(rawData.eventDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  // Layer Accent / Primary / Font Mood overrides cleanly on top of the active relationship world
  const primaryColor = (rawData.primaryColor && rawData.primaryColor !== '#d4235c') ? rawData.primaryColor : world.primary;
  const accentColor = rawData.accentColor || world.accent;
  const fontDisplay = rawData.fontMood || world.fontDisplay;

  const heroTagline = (rawData.heroSubtitle || theme.acts.act2Tagline).trim();
  const heroNotes = (Array.isArray(rawData.heroNotes) && rawData.heroNotes.length > 0) ? rawData.heroNotes : d.heroNotes;
  const milestones = (Array.isArray(rawData.milestones) && rawData.milestones.length > 0) ? rawData.milestones : d.milestones;
  const appreciationReasons = (Array.isArray(rawData.appreciationReasons) && rawData.appreciationReasons.length > 0)
    ? rawData.appreciationReasons
    : d.appreciationReasons;
  const photos = (Array.isArray(rawData.photos) && rawData.photos.length > 0)
    ? rawData.photos
    : (Array.isArray(rawData.polaroids) && rawData.polaroids.length > 0)
      ? rawData.polaroids.map((p) => ({
          image: p.image,
          date: p.date || 'Memory',
          category: p.category || p.title || 'Moments',
          caption: p.note || p.caption || p.title || ''
        }))
      : d.photos;

  const tracks = (Array.isArray(rawData.playlist) && rawData.playlist.length > 0)
    ? rawData.playlist
    : [{ id: 1, title: rawData.audioTitle || d.tracks[0].title, artist: rawData.audioSubtitle || d.tracks[0].artist, src: rawData.audioSrc || d.tracks[0].src, tag: 'BIRTHDAY THEME' }, ...d.tracks.slice(1)];

  const hasSpotify = Boolean(rawData.spotifyUrl && rawData.spotifyUrl.trim() && rawData.spotifyUrl.trim() !== 'https://open.spotify.com/');
  const hasYoutube = Boolean(rawData.youtubeUrl && rawData.youtubeUrl.trim() && rawData.youtubeUrl.trim() !== 'https://www.youtube.com/');

  const letterSalutation = rawData.letterSalutation || d.letterSalutation;
  const letterBody = rawData.letterBody || rawData.letterText || d.letterBody;
  const letterSignoff = rawData.letterSignoff || d.letterSignoff;
  const letterWords = letterBody.trim().split(/\s+/);
  const lanternWishes = (Array.isArray(rawData.lanternWishes) && rawData.lanternWishes.length > 0) ? rawData.lanternWishes : d.lanternWishes;
  const pactTitle = rawData.pactTitle || theme.acts.act8Title || d.pactTitle;
  const pactVow = rawData.pactVow || rawData.treatyVow || d.pactVow;
  const pactWitness = rawData.pactWitness || d.pactWitness;
  const secretPin = (rawData.birthdayPin || '').trim();
  const hasPin = world.opener === 'flower_bloom_pin' && /^\d{4}$/.test(secretPin);
  const isEditorMode = Boolean(window.isCelebrationEditorMode);

  container.innerHTML = `
    <div class="bd-root" id="bdRoot"
      data-world="${esc(world.id)}"
      data-dark-canvas="${world.isDarkCanvas ? 'true' : 'false'}"
      data-italic-hero="${world.italicDisplay ? 'true' : 'false'}"
      data-prevent-swipe="true"
      style="
        --bd-canvas: ${esc(world.canvas)};
        --bd-alt: ${esc(world.altSection)};
        --bd-surface: ${esc(world.surface)};
        --bd-ink: ${esc(world.ink)};
        --bd-ink-muted: ${esc(world.inkMuted)};
        --bd-card-surface: ${esc(world.cardSurface)};
        --bd-card-ink: ${esc(world.cardInk)};
        --bd-primary: ${esc(primaryColor)};
        --bd-accent: ${esc(accentColor)};
        --bd-btn-bg: ${esc(rawData.primaryColor && rawData.primaryColor !== '#d4235c' ? primaryColor : world.btnBg)};
        --bd-btn-ink: ${esc(world.btnInk)};
        --bd-card-accent: ${esc(world.cardAccentText)};
        --bd-secondary: ${esc(world.secondary)};
        --bd-glow: ${esc(world.glow)};
        --bd-wash-1: ${esc(world.wash1 || 'rgba(244, 114, 182, 0.26)')};
        --bd-wash-2: ${esc(world.wash2 || 'rgba(245, 194, 107, 0.26)')};
        --bd-wash-3: ${esc(world.wash3 || 'rgba(167, 139, 250, 0.22)')};
        --bd-font-display: ${esc(fontDisplay)};
        --bd-font-body: ${esc(world.fontBody)};
        --bd-font-script: ${esc(world.fontScript)};
      ">
      <div class="bd-aurora-layer" aria-hidden="true">
        <span class="bd-aurora-orb bd-aurora-orb--1"></span>
        <span class="bd-aurora-orb bd-aurora-orb--2"></span>
        <span class="bd-aurora-orb bd-aurora-orb--3"></span>
      </div>
      <div class="bd-paper-grain" aria-hidden="true"></div>
      <canvas class="bd-particles-canvas" id="bdParticlesCanvas" aria-hidden="true"></canvas>
      <div class="bd-vortex-overlay" id="bdVortexOverlay" aria-hidden="true"></div>

      <div class="bd-top-controls">
        <button type="button" class="bd-pill-control" id="bdVinylBtn">
          <span class="bd-vinyl-disc" id="bdVinylDisc">🎵</span>
          <span id="bdVinylLabel">${esc(tracks[0]?.title || 'Birthday Song')}</span>
        </button>
        <span></span>
      </div>

      <!-- ACT I: RELATIONSHIP-SPECIFIC TACTILE OPENER (PAGE 0) -->
      <section class="bd-gate-layer" id="bdGateLayer" data-bd-page="0">
        <div class="bd-opener-shell" id="bdOpenerShell">
          <span class="bd-kicker">${esc(theme.label)} Edition • ${esc(world.name)}</span>
          <h1 class="bd-opener-title">For ${esc(recipientName)}</h1>
          <p class="bd-opener-sub">${esc(theme.acts.preloaderSub)}</p>
          ${renderOpenerMarkup(world, theme, recipientName, senderName, hasPin)}
        </div>
      </section>

      <!-- MULTI-PAGE DYNAMIC CELEBRATION (FORWARD-ONLY, NO PROGRESS BAR) -->
      <main class="bd-story-layer" id="bdStoryLayer">
        <!-- PAGE 1: INTERACTIVE HERO KEEPSAKE & WISH CAKE / TREE -->
        <section class="bd-section bd-page" id="bdActHero" data-bd-page="1">
          <div class="bd-wrap">
            <div class="bd-hero-grid">
              <div>
                <span class="bd-kicker">${esc(theme.acts.act2Kicker)}</span>
                <h1 class="bd-hero-title">
                  Happy Birthday, ${esc(recipientName)}${age ? `<span class="bd-age-pill">${esc(age)}</span>` : ''}
                </h1>
                ${nickname ? `<div style="font-family:var(--bd-font-script); font-size:1.35rem; color:var(--bd-primary); margin-bottom:8px;">For our favorite "${esc(nickname)}"</div>` : ''}
                <p class="bd-lead">${esc(heroTagline)}</p>

                <div class="bd-note-card">
                  <div class="bd-note-label" id="bdHeroNoteLabel">✦ Tap a ${world.heroMotif === 'tree' ? 'blossom' : 'candle'} to reveal a wish</div>
                  <p class="bd-note-body" id="bdHeroNoteBody">
                    ${esc(heroNotes[0]?.text || 'Every glowing candle holds a personal birthday wish crafted just for you.')}
                  </p>
                </div>

                <button type="button" class="bd-btn-secondary" id="bdNextHeroNote">Reveal Next Wish →</button>
              </div>

              <div class="bd-motif-stage">
                ${renderHeroMotifSvg(world, primaryColor, accentColor, heroNotes)}
                <div class="bd-motif-chips">
                  ${heroNotes.slice(0, 8).map((n, i) => `
                    <button type="button" class="bd-wish-chip ${i === 0 ? 'is-lit' : ''}" data-note-idx="${i}">✦ ${esc(n.label)}</button>
                  `).join('')}
                </div>
              </div>
            </div>
            <div class="bd-page-actions">
              <button type="button" class="bd-btn-primary" data-bd-next="2">Continue to Appreciation →</button>
            </div>
          </div>
        </section>

        <!-- PAGE 2: APPRECIATION ACCORDION -->
        <section class="bd-section bd-section-alt bd-page" id="bdActAppreciation" data-bd-page="2">
          <div class="bd-wrap">
            <div class="bd-sec-head">
              <span class="bd-kicker">Appreciation</span>
              <h2 class="bd-h2">${esc(theme.acts.act4AppreciationTitle)}</h2>
              <p class="bd-lead">Tap any card to open a personal note.</p>
            </div>

            <div class="bd-acc-grid">
              ${appreciationReasons.map((reason, idx) => `
                <div class="bd-acc-card ${idx === 0 ? 'is-open' : ''}">
                  <button type="button" class="bd-acc-toggle">
                    <span>${idx + 1}. Reason #${idx + 1}</span>
                    <span class="bd-acc-plus">+</span>
                  </button>
                  <div class="bd-acc-panel">
                    <p class="bd-acc-body">${esc(reason)}</p>
                  </div>
                </div>
              `).join('')}
            </div>
            <div class="bd-page-actions">
              <button type="button" class="bd-btn-primary" data-bd-next="3">Read Birthday Letter →</button>
            </div>
          </div>
        </section>

        <!-- PAGE 3: DYNAMIC BIRTHDAY LETTER -->
        <section class="bd-letter-scroll-sec bd-page" id="bdLetterScrollSec" data-bd-page="3">
          <div class="bd-letter-sticky" id="bdLetterSticky">
            <article class="bd-letter-paper">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-bottom:12px; margin-bottom:16px; border-bottom:1px solid var(--bd-border);">
                <div style="font-family:var(--bd-font-display); font-size:1.55rem; font-weight:700; color:var(--bd-primary);">${esc(letterSalutation)}</div>
                <button type="button" class="bd-btn-secondary" id="bdIlluminateLetterBtn">Illuminate All</button>
              </div>
              <p style="font-family:var(--bd-font-display); font-size:clamp(1.08rem, 2.2vw, 1.32rem); line-height:1.72; margin:0 0 20px;" id="bdLetterWords">
                ${letterWords.map((w) => `<span class="bd-letter-word">${esc(w)}</span>`).join('')}
              </p>
              <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid var(--bd-border); font-family:var(--bd-font-script); font-size:1.35rem;">
                <span>${esc(letterSignoff)}</span>
                <strong>${esc(senderName)}</strong>
              </div>
            </article>
            <div class="bd-page-actions">
              <button type="button" class="bd-btn-primary" data-bd-next="4">Memories &amp; Soundtrack →</button>
            </div>
          </div>
        </section>

        <!-- PAGE 4: EDITORIAL POLAROID WALL, MILESTONES & SOUNDTRACK -->
        <section class="bd-section bd-section-alt bd-page" id="bdActMemories" data-bd-page="4">
          <div class="bd-wrap">
            <div class="bd-sec-head">
              <span class="bd-kicker">${esc(theme.acts.act5Chapter)}</span>
              <h2 class="bd-h2">${esc(theme.acts.act5Title)}</h2>
              <p class="bd-lead">Tap any tilted polaroid to flip and read the memory behind it.</p>
            </div>

            <div class="bd-pol-grid">
              ${photos.map((p, idx) => `
                <div class="bd-pol" style="--pol-tilt:${POLAROID_TILTS[idx % POLAROID_TILTS.length]}deg;" tabindex="0" role="button">
                  <div class="bd-pol-tape" aria-hidden="true"></div>
                  <div class="bd-pol-inner">
                    <div class="bd-pol-face bd-pol-front">
                      <img src="${esc(p.image || '/images/couple/couple-01.webp')}" alt="${esc(p.caption || 'Memory')}" onerror="this.src='/images/couple/couple-01.webp'" loading="lazy" />
                      <div style="margin-top:8px; font-size:10px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:${esc(primaryColor)};">
                        ${esc(p.category || 'Memory')} • ${esc(p.date || '')}
                      </div>
                      <div style="font-family:var(--bd-font-script); font-size:1.15rem; font-weight:600; color:#23201D; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${esc(p.caption || '')}
                      </div>
                    </div>
                    <div class="bd-pol-face bd-pol-back">
                      <div style="font-size:22px; margin-bottom:8px;">✨</div>
                      <p style="font-family:var(--bd-font-display); font-style:italic; font-size:1rem; line-height:1.5; margin:0; color:#23201D;">
                        ${esc(p.caption || 'A memory worth keeping forever.')}
                      </p>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="bd-sec-head" style="margin-top:16px;">
              <span class="bd-kicker">${esc(theme.acts.act3Chapter)}</span>
              <h2 class="bd-h2">${esc(theme.acts.act3Title)}</h2>
            </div>

            <div class="bd-timeline">
              ${milestones.map((m, idx) => `
                <article class="bd-ms-item">
                  <span class="bd-ms-dot">${esc(m.num || String(idx + 1).padStart(2, '0'))}</span>
                  <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                    <span style="font-size:10.5px; font-weight:800; letter-spacing:0.14em; text-transform:uppercase; color:var(--bd-primary);">${esc(m.tag || 'MILESTONE')}</span>
                    <span style="font-size:11.5px; opacity:0.65;">${esc(m.date || '')}</span>
                  </div>
                  <h3 style="font-family:var(--bd-font-display); font-size:1.22rem; margin:0 0 6px;">${esc(m.title)}</h3>
                  <p style="font-size:14px; line-height:1.58; opacity:0.86; margin:0;">${esc(m.desc)}</p>
                </article>
              `).join('')}
            </div>

            <!-- Soundtrack Deck -->
            <div class="bd-cassette-card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div>
                  <div class="bd-kicker" style="margin-bottom:2px;">${esc(theme.acts.act4Chapter)}</div>
                  <strong style="font-family:var(--bd-font-display); font-size:1.2rem;">${esc(theme.acts.act4Title)}</strong>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  ${hasSpotify && safeExternalUrl(rawData.spotifyUrl) ? `<a href="${safeExternalUrl(rawData.spotifyUrl)}" target="_blank" rel="noopener noreferrer" class="bd-btn-secondary" style="text-decoration:none;">Spotify ↗</a>` : ''}
                  ${hasYoutube && safeExternalUrl(rawData.youtubeUrl) ? `<a href="${safeExternalUrl(rawData.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="bd-btn-secondary" style="text-decoration:none;">YouTube ↗</a>` : ''}
                </div>
              </div>
              <div class="bd-cassette-window">
                <div class="bd-reel" id="bdReelL">◉</div>
                <div style="text-align:center; flex:1; min-width:0;">
                  <div id="bdTrackTitle" style="font-weight:700; font-size:14.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(tracks[0]?.title || 'Birthday Melody')}</div>
                  <div id="bdTrackArtist" style="font-size:11.5px; opacity:0.72;">${esc(tracks[0]?.artist || 'Acoustic')}</div>
                </div>
                <div class="bd-reel" id="bdReelR">◉</div>
              </div>
              <div style="display:flex; justify-content:center; gap:10px;">
                <button type="button" class="bd-btn-secondary" id="bdPrevTrack">⏮ Prev</button>
                <button type="button" class="bd-btn-primary" id="bdPlayPauseBtn">▶ Play Soundtrack</button>
                <button type="button" class="bd-btn-secondary" id="bdNextTrack">Next ⏭</button>
              </div>
            </div>
            <div class="bd-page-actions">
              <button type="button" class="bd-btn-primary" data-bd-next="5">Continue to Final Chapter →</button>
            </div>
          </div>
        </section>

        <!-- PAGE 5: KEEPSAKE PACT & FINALE WISH RELEASE (FINAL PAGE) -->
        <section class="bd-section bd-page" id="bdActFinale" data-bd-page="5">
          <div class="bd-wrap">
            <div class="bd-pact-card">
              <span class="bd-kicker">${esc(theme.acts.act8Chapter)}</span>
              <h2 class="bd-h2" style="color:var(--bd-card-ink); font-size:1.75rem;">${esc(pactTitle)}</h2>
              <div style="font-size:11.5px; opacity:0.65; margin-bottom:12px;">${esc(eventDate)} • For ${esc(recipientName)}</div>
              <p style="font-family:var(--bd-font-script); font-size:1.35rem; line-height:1.5; margin:0 0 12px;">"${esc(pactVow)}"</p>
              <canvas class="bd-sig-canvas" id="bdSigCanvas" width="520" height="106"></canvas>
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <span style="font-size:12px; opacity:0.7;">${esc(pactWitness)} • ${esc(senderName)}</span>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="bd-btn-secondary" id="bdClearSig">Clear</button>
                  <button type="button" class="bd-btn-secondary" id="bdSealPactBtn">🖋️ Seal Keepsake</button>
                </div>
              </div>
              <div id="bdPactBadge" style="display:none; margin-top:12px; font-weight:800; color:var(--bd-primary); letter-spacing:0.12em;">
                ✓ ${esc(theme.acts.act8Badge)}
              </div>
            </div>

            <div class="bd-finale-stage" id="bdFinaleStage">
              <div style="font-size:46px; margin-bottom:10px;">${theme.emoji}</div>
              <h2 class="bd-h2" style="color:var(--bd-card-ink);">${esc(theme.acts.finaleTitle)}</h2>
              <p style="font-size:15px; line-height:1.65; opacity:0.82; max-width:520px; margin:0 auto 22px;">
                Happy Birthday, ${esc(recipientName)}. Tap below to release your birthday wishes into the ${esc(world.name)} sky.
              </p>
              <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
                <button type="button" class="bd-btn-primary" id="bdWishReleaseBtn">✨ Make a Wish &amp; Release</button>
                <button type="button" class="bd-btn-secondary" id="bdReplayBtn">↺ Replay From Start</button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  `;

  const rootEl = container.querySelector('#bdRoot');
  const gateLayer = container.querySelector('#bdGateLayer');
  const storyLayer = container.querySelector('#bdStoryLayer');
  const openerShell = container.querySelector('#bdOpenerShell');
  const synth = new GentleBirthdaySynth();
  let audioEl = null;
  let currentTrackIdx = 0;
  let isPlaying = false;
  let isOpened = false;
  let rafId = null;

  // Ambient 60fps World-Matched Particles
  const pCanvas = container.querySelector('#bdParticlesCanvas');
  const pCtx = pCanvas?.getContext('2d');
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const particles = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 2 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 0.04,
    vy: (world.particles === 'gold_dust' || world.particles === 'film_dust') ? -(0.03 + Math.random() * 0.06) : (0.04 + Math.random() * 0.07),
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 1.4,
    colorIdx: i % 3,
    alpha: 0.28 + Math.random() * 0.45
  }));

  function resizeParticles() {
    if (!pCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = pCanvas.clientWidth || window.innerWidth;
    const h = pCanvas.clientHeight || window.innerHeight;
    pCanvas.width = Math.max(1, Math.floor(w * dpr));
    pCanvas.height = Math.max(1, Math.floor(h * dpr));
    pCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeParticles();
  window.addEventListener('resize', resizeParticles);

  let lastFrame = performance.now();
  function tickParticles(now) {
    rafId = requestAnimationFrame(tickParticles);
    if (!pCtx || !pCanvas) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const w = pCanvas.clientWidth || window.innerWidth;
    const h = pCanvas.clientHeight || window.innerHeight;
    pCtx.clearRect(0, 0, w, h);
    const colors = [primaryColor, accentColor, world.secondary];

    for (const p of particles) {
      if (!prefersReducedMotion) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > 1.05) p.y = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        if (p.x < -0.05) p.x = 1.05;
      }
      pCtx.save();
      pCtx.globalAlpha = p.alpha;
      pCtx.fillStyle = colors[p.colorIdx];
      pCtx.translate(p.x * w, p.y * h);
      pCtx.rotate(p.rot);
      if (world.particles === 'paper_confetti' || world.particles === 'pastel_ribbons') {
        pCtx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
      } else if (world.particles === 'geometric_shimmer') {
        pCtx.beginPath();
        pCtx.moveTo(0, -p.r);
        pCtx.lineTo(p.r, 0);
        pCtx.lineTo(0, p.r);
        pCtx.lineTo(-p.r, 0);
        pCtx.closePath();
        pCtx.fill();
      } else {
        pCtx.beginPath();
        pCtx.ellipse(0, 0, p.r, p.r * 0.72, 0, 0, Math.PI * 2);
        pCtx.fill();
      }
      pCtx.restore();
    }
  }
  rafId = requestAnimationFrame(tickParticles);

  // Audio Playback
  const vinylDisc = container.querySelector('#bdVinylDisc');
  const vinylLabel = container.querySelector('#bdVinylLabel');
  const reelL = container.querySelector('#bdReelL');
  const reelR = container.querySelector('#bdReelR');
  const playPauseBtn = container.querySelector('#bdPlayPauseBtn');
  const trackTitleEl = container.querySelector('#bdTrackTitle');
  const trackArtistEl = container.querySelector('#bdTrackArtist');

  function syncAudioUi() {
    vinylDisc?.classList.toggle('is-spinning', isPlaying);
    reelL?.classList.toggle('is-spinning', isPlaying);
    reelR?.classList.toggle('is-spinning', isPlaying);
    if (playPauseBtn) playPauseBtn.textContent = isPlaying ? '⏸ Pause' : '▶ Play Soundtrack';
  }

  function loadAndPlayTrack(idx, autoPlay = true) {
    currentTrackIdx = (idx + tracks.length) % tracks.length;
    const t = tracks[currentTrackIdx] || {};
    if (vinylLabel) vinylLabel.textContent = t.title || 'Birthday Song';
    if (trackTitleEl) trackTitleEl.textContent = t.title || 'Birthday Melody';
    if (trackArtistEl) trackArtistEl.textContent = t.artist || 'Acoustic';

    if (audioEl) { audioEl.pause(); audioEl = null; }
    synth.stopLoop();
    if (!autoPlay) { isPlaying = false; syncAudioUi(); return; }

    if (t.src) {
      audioEl = new Audio(t.src);
      audioEl.loop = true;
      audioEl.volume = 0.65;
      audioEl.play().then(() => {
        isPlaying = true;
        syncAudioUi();
      }).catch(() => {
        synth.startLoop();
        isPlaying = true;
        syncAudioUi();
      });
    } else {
      synth.startLoop();
      isPlaying = true;
      syncAudioUi();
    }
  }

  function togglePlay() {
    if (isPlaying) {
      if (audioEl) audioEl.pause();
      synth.stopLoop();
      isPlaying = false;
      syncAudioUi();
    } else if (audioEl) {
      audioEl.play().catch(() => synth.startLoop());
      isPlaying = true;
      syncAudioUi();
    } else {
      loadAndPlayTrack(currentTrackIdx, true);
    }
  }

  container.querySelector('#bdVinylBtn')?.addEventListener('click', togglePlay);
  playPauseBtn?.addEventListener('click', togglePlay);
  container.querySelector('#bdPrevTrack')?.addEventListener('click', () => loadAndPlayTrack(currentTrackIdx - 1, true));
  container.querySelector('#bdNextTrack')?.addEventListener('click', () => loadAndPlayTrack(currentTrackIdx + 1, true));

  // Dynamic Letter Illumination (auto-plays on letter page entry + stationery scroll + Illuminate All button)
  const letterPaper = container.querySelector('.bd-letter-paper');
  const wordEls = Array.from(container.querySelectorAll('.bd-letter-word'));
  const scrollParent = findScrollParent(container);
  const isWindowScroll = scrollParent === window;
  let letterAutoTimer = null;
  let letterForceLit = false;

  function playBdLetterIllumination() {
    clearInterval(letterAutoTimer);
    if (letterForceLit) {
      wordEls.forEach((w) => w.classList.add('lit'));
      return;
    }
    let idx = 0;
    const step = Math.max(1, Math.ceil(wordEls.length / 40));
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

  letterPaper?.addEventListener('scroll', () => {
    if (letterForceLit || !letterPaper) return;
    const maxS = Math.max(1, letterPaper.scrollHeight - letterPaper.clientHeight);
    const p = Math.min(1, Math.max(0.25, letterPaper.scrollTop / maxS));
    const litCount = Math.round(p * wordEls.length);
    wordEls.forEach((w, i) => { if (i < litCount) w.classList.add('lit'); });
  }, { passive: true });

  container.querySelector('#bdIlluminateLetterBtn')?.addEventListener('click', () => {
    letterForceLit = true;
    clearInterval(letterAutoTimer);
    wordEls.forEach((w) => w.classList.add('lit'));
    synth.playSpark();
  });

  // Dynamic Multi-Page Controller (No Progress Bar, Forward-Only, Replay at Last)
  const bdPages = Array.from(container.querySelectorAll('[data-bd-page]'));
  let currentBdPage = 0;
  let bdTransitioning = false;

  function getBdPageEl(num) {
    return bdPages.find((el) => Number(el.getAttribute('data-bd-page')) === Number(num)) || null;
  }

  function goToBdPage(targetNum, allowReplay = false) {
    const nextNum = Number(targetNum);
    const nextEl = getBdPageEl(nextNum);
    const prevEl = getBdPageEl(currentBdPage);
    if (!nextEl || bdTransitioning || nextNum === currentBdPage) return;
    if (!allowReplay && nextNum < currentBdPage) return;

    bdTransitioning = true;
    currentBdPage = nextNum;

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
        if (nextNum === 3) playBdLetterIllumination();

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
              bdTransitioning = false;
            }
          }
        );
      }
    });
  }

  // Act I -> Reveal Experience
  function openExperience() {
    if (isOpened) return;
    isOpened = true;
    synth.playChime();
    if (!isEditorMode) loadAndPlayTrack(0, true);
    container.querySelector('#bdSatinBox')?.classList.add('is-unwrapped');
    container.querySelector('#bdOpenerTrigger')?.classList.add('is-open');
    confetti({ particleCount: 55, spread: 75, origin: { y: 0.55 }, colors: [primaryColor, accentColor, '#FFFFFF'] });
    setTimeout(() => goToBdPage(1), 400);
  }

  function resetToOpener() {
    isOpened = false;
    letterForceLit = false;
    clearInterval(letterAutoTimer);
    wordEls.forEach((w) => w.classList.remove('lit'));
    container.querySelector('#bdSatinBox')?.classList.remove('is-unwrapped');
    container.querySelector('#bdOpenerTrigger')?.classList.remove('is-open');
    goToBdPage(0, true);
  }

  container.querySelector('#bdOpenerTrigger')?.addEventListener('click', openExperience);
  container.querySelector('#bdOpenerFallback')?.addEventListener('click', openExperience);
  container.querySelectorAll('[data-bd-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      synth.playSpark();
      goToBdPage(Number(btn.getAttribute('data-bd-next')));
    });
  });

  // Film strip pull gesture (Male Friend)
  const filmTrack = container.querySelector('#bdFilmTrack');
  const filmKnob = container.querySelector('#bdFilmKnob');
  if (filmTrack && filmKnob) {
    let draggingFilm = false;
    filmKnob.addEventListener('pointerdown', (e) => {
      draggingFilm = true;
      filmKnob.setPointerCapture?.(e.pointerId);
    });
    filmKnob.addEventListener('pointermove', (e) => {
      if (!draggingFilm) return;
      const rect = filmTrack.getBoundingClientRect();
      const maxX = Math.max(40, rect.width - filmKnob.offsetWidth - 16);
      const x = Math.max(0, Math.min(maxX, e.clientX - rect.left - 40));
      filmKnob.style.transform = `translateX(${x}px)`;
      if (x >= maxX * 0.78) {
        draggingFilm = false;
        openExperience(false);
      }
    });
    filmKnob.addEventListener('pointerup', () => {
      if (!draggingFilm) return;
      draggingFilm = false;
      filmKnob.style.transform = '';
    });
  }

  // Optional 4-digit PIN (Female Friend)
  if (hasPin) {
    let pinInput = '';
    const pinDots = Array.from(container.querySelectorAll('.bd-pin-dot'));
    const syncDots = () => pinDots.forEach((d, idx) => d.classList.toggle('filled', idx < pinInput.length));
    container.querySelectorAll('[data-pin-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-pin-key');
        if (val === '⌫') {
          pinInput = pinInput.slice(0, -1);
          syncDots();
          return;
        }
        if (val === '🌸') { openExperience(false); return; }
        if (pinInput.length < 4) {
          pinInput += val;
          syncDots();
          if (pinInput.length === 4) {
            if (pinInput === secretPin) setTimeout(() => openExperience(false), 160);
            else {
              openerShell?.animate?.([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 });
              setTimeout(() => { pinInput = ''; syncDots(); }, 340);
            }
          }
        }
      });
    });
  }

  // Act II: Interactive Wish Cake / Keepsake Tree Notes
  let activeNoteIdx = 0;
  function selectHeroNote(idx) {
    activeNoteIdx = ((idx % heroNotes.length) + heroNotes.length) % heroNotes.length;
    const note = heroNotes[activeNoteIdx];
    if (!note) return;
    synth.playSpark();
    container.querySelectorAll('.bd-wish-chip').forEach((c) => {
      c.classList.toggle('is-lit', Number(c.getAttribute('data-note-idx')) === activeNoteIdx);
    });
    container.querySelectorAll('.bd-candle-flame').forEach((f) => {
      const fi = Number(f.getAttribute('data-flame-idx'));
      f.setAttribute('opacity', fi <= activeNoteIdx ? '1' : '0.45');
    });
    const lbl = container.querySelector('#bdHeroNoteLabel');
    const body = container.querySelector('#bdHeroNoteBody');
    if (lbl) lbl.textContent = `✦ ${note.label}`;
    if (body) body.textContent = note.text;
  }
  container.querySelectorAll('[data-note-idx]').forEach((el) => {
    el.addEventListener('click', () => selectHeroNote(Number(el.getAttribute('data-note-idx'))));
  });
  container.querySelector('#bdNextHeroNote')?.addEventListener('click', () => selectHeroNote(activeNoteIdx + 1));

  // Act III: Appreciation Accordion
  container.querySelectorAll('.bd-acc-card').forEach((card) => {
    card.querySelector('.bd-acc-toggle')?.addEventListener('click', () => {
      const wasOpen = card.classList.contains('is-open');
      container.querySelectorAll('.bd-acc-card').forEach((c) => c.classList.remove('is-open'));
      if (!wasOpen) card.classList.add('is-open');
      synth.playSpark();
    });
  });

  // Act IV: Flip Polaroids
  container.querySelectorAll('.bd-pol').forEach((pol) => {
    pol.addEventListener('click', () => {
      pol.classList.toggle('flipped');
      synth.playSpark();
    });
  });

  // Act V: Keepsake Pact Signature
  const sigCanvas = container.querySelector('#bdSigCanvas');
  const sigCtx = sigCanvas?.getContext('2d');
  let drawingSig = false;
  let hasSigned = false;
  function getSigPos(e) {
    const r = sigCanvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * sigCanvas.width, y: ((e.clientY - r.top) / r.height) * sigCanvas.height };
  }
  sigCanvas?.addEventListener('pointerdown', (e) => {
    if (!sigCtx) return;
    drawingSig = true;
    hasSigned = true;
    sigCanvas.setPointerCapture?.(e.pointerId);
    const pt = getSigPos(e);
    sigCtx.strokeStyle = primaryColor;
    sigCtx.lineWidth = 3;
    sigCtx.lineCap = 'round';
    sigCtx.beginPath();
    sigCtx.moveTo(pt.x, pt.y);
  });
  sigCanvas?.addEventListener('pointermove', (e) => {
    if (!drawingSig || !sigCtx) return;
    const pt = getSigPos(e);
    sigCtx.lineTo(pt.x, pt.y);
    sigCtx.stroke();
  });
  sigCanvas?.addEventListener('pointerup', () => { drawingSig = false; });

  container.querySelector('#bdClearSig')?.addEventListener('click', () => {
    sigCtx?.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    hasSigned = false;
  });
  container.querySelector('#bdSealPactBtn')?.addEventListener('click', () => {
    if (!hasSigned && sigCtx) {
      sigCtx.strokeStyle = primaryColor;
      sigCtx.lineWidth = 3;
      sigCtx.beginPath();
      sigCtx.moveTo(130, 68);
      sigCtx.bezierCurveTo(200, 28, 300, 86, 390, 48);
      sigCtx.stroke();
      hasSigned = true;
    }
    synth.playChime();
    const badge = container.querySelector('#bdPactBadge');
    if (badge) badge.style.display = 'block';
    confetti({ particleCount: 55, spread: 70, origin: { y: 0.7 }, colors: [primaryColor, accentColor, '#FFFFFF'] });
  });

  // Act V: Theme-Matched Finale Wish Release
  const finaleStage = container.querySelector('#bdFinaleStage');
  const vortexOverlay = container.querySelector('#bdVortexOverlay');
  container.querySelector('#bdWishReleaseBtn')?.addEventListener('click', () => {
    synth.playChime();
    if (world.finale === 'golden_lanterns' && finaleStage) {
      lanternWishes.forEach((wish, i) => {
        setTimeout(() => {
          const l = document.createElement('div');
          l.className = 'bd-lantern';
          l.style.left = `${14 + (i * 21) % 72}%`;
          l.innerHTML = `<div class="bd-lantern-body"></div><div class="bd-lantern-wish">${esc(wish)}</div>`;
          finaleStage.appendChild(l);
          setTimeout(() => l.remove(), 7200);
        }, i * 260);
      });
    } else if (world.finale === 'flower_vortex' && vortexOverlay) {
      vortexOverlay.innerHTML = '';
      vortexOverlay.classList.add('active');
      const flowers = ['/bloom/flower1.png', '/bloom/flower2.png', '/bloom/flower3.png', '/bloom/flower4.png', '/bloom/flower5.png'];
      for (let i = 0; i < 48; i++) {
        const img = document.createElement('img');
        img.src = flowers[i % flowers.length];
        img.alt = '';
        const ang = (i / 48) * Math.PI * 2;
        const dist = 35 + Math.random() * 45;
        img.style.cssText = `
          position:absolute; left:50%; top:55%; width:${42 + (i % 3) * 14}px; height:auto;
          --tx:${Math.cos(ang) * dist}vw; --ty:${Math.sin(ang) * dist}vh; --rot:${(i * 47) % 360}deg;
          animation: bdFlowerBurst ${1800 + (i % 5) * 280}ms cubic-bezier(0.22,0.61,0.36,1) ${(i % 6) * 60}ms forwards;
        `;
        vortexOverlay.appendChild(img);
      }
      setTimeout(() => vortexOverlay.classList.remove('active'), 3600);
    }
    confetti({
      particleCount: 85,
      spread: 90,
      origin: { y: 0.65 },
      colors: [primaryColor, accentColor, world.secondary, '#FFFFFF']
    });
  });

  container.querySelector('#bdReplayBtn')?.addEventListener('click', resetToOpener);

  const cleanup = () => {
    clearInterval(letterAutoTimer);
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resizeParticles);
    if (audioEl) { audioEl.pause(); audioEl = null; }
    synth.destroy();
  };
  container._cleanup = cleanup;
  return cleanup;
}
