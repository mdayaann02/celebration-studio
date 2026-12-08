// src/viewer/templates/paigaamBloomBirthdayTemplate.js
// "Paigaam Bloom · 3D Realistic Romance Birthday"
// Persistent 12-Act single-stage Three.js PBR experience with cotton-parchment UI.

import {
  createIcons,
  ArrowRight,
  BookOpen,
  Cake,
  Check,
  ChevronRight,
  Delete,
  Disc3,
  Eraser,
  Feather,
  Flame,
  Flower2,
  Heart,
  KeyRound,
  Lock,
  MailOpen,
  Menu,
  Music2,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Wind,
  X
} from 'lucide';

import './paigaamBloomBirthday.css';
import { createPaigaamBloomThreeEngine } from './paigaamBloomThreeEngine.js';

const LUCIDE_ICONS = {
  ArrowRight,
  BookOpen,
  Cake,
  Check,
  ChevronRight,
  Delete,
  Disc3,
  Eraser,
  Feather,
  Flame,
  Flower2,
  Heart,
  KeyRound,
  Lock,
  MailOpen,
  Menu,
  Music2,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Wind,
  X
};

const ACTS = [
  { roman: 'Act I', title: 'Secret Passcode Locket' },
  { roman: 'Act II', title: 'Velvet Rose Bloom' },
  { roman: 'Act III', title: 'Cupid Bow and Heart' },
  { roman: 'Act IV', title: 'Blooming Heart Tree' },
  { roman: 'Act V', title: 'Written in the Stars' },
  { roman: 'Act VI', title: 'Soundtrack and Reasons' },
  { roman: 'Act VII', title: 'Birthday Paigaam' },
  { roman: 'Act VIII', title: 'Scrapbook and Orbit' },
  { roman: 'Act IX', title: 'Moonlight Firefly Bridge' },
  { roman: 'Act X', title: 'Twilight Sky Lanterns' },
  { roman: 'Act XI', title: 'Birthday Wish Cake' },
  { roman: 'Act XII', title: 'Treaty of Devotion' }
];

const DEFAULT_REASONS = [
  'The effortless warmth you bring into every ordinary room the second you smile.',
  'How your laughter turns heavy days into stories we never want to stop retelling.',
  'Your quiet courage, kindness, and the gentle way you remember every small detail.',
  'The unmistakable feeling of coming home whenever my hand finds yours.'
];

const DEFAULT_MILESTONES = [
  { star: 'Polaris - First Spark', note: 'The exact evening everything shifted from ordinary conversation into quiet magic.' },
  { star: 'Lyra - Shared Laughter', note: 'Hours lost talking under late lights when neither of us wanted the night to end.' },
  { star: 'Vega - Unspoken Trust', note: 'Knowing we can sit in comfortable silence and still understand everything.' },
  { star: 'Altair - Every Season', note: 'Standing side by side through calm mornings, storms, and every milestone since.' },
  { star: 'Sirius - Today and Beyond', note: 'Celebrating your birthday tonight and every chapter waiting ahead of us.' }
];

const DEFAULT_PROMISES = [
  'Always listen closely to your unspoken thoughts.',
  'Protect your peace and celebrate your smallest victories.',
  'Never stop courting you with little surprises and handwritten notes.',
  'Walk beside you through every birthday season to come.'
];

const DEFAULT_TRACKS = [
  { title: 'Velvet Rose Serenade', subtitle: 'Soft Warm Piano and Strings' },
  { title: 'Moonlight Pier Waltz', subtitle: 'Nocturne in E-Flat Major' },
  { title: 'Golden Paigaam Prelude', subtitle: 'Acoustic Romance Loop' }
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function makeFallbackPolaroidSvg(index, title, subtitle) {
  const palettes = [
    ['#59192b', '#c59b5f'],
    ['#2b1838', '#d96b86'],
    ['#1d243b', '#e7c891'],
    ['#4a1d28', '#e5989b']
  ];
  const [c1, c2] = palettes[index % palettes.length];
  const safeTitle = String(title || `Memory 0${index + 1}`).replace(/[<>&'"]/g, '');
  const safeSub = String(subtitle || 'Birthday Keepsake').replace(/[<>&'"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="#160a12"/></linearGradient></defs>
    <rect width="640" height="480" fill="url(#g)"/>
    <circle cx="320" cy="200" r="108" fill="${c2}" opacity="0.24"/>
    <circle cx="320" cy="200" r="64" fill="none" stroke="${c2}" stroke-width="2" opacity="0.72"/>
    <text x="320" y="208" text-anchor="middle" fill="#fff6ef" font-family="Georgia, serif" font-size="30" font-style="italic">${safeTitle}</text>
    <text x="320" y="252" text-anchor="middle" fill="#e7c891" font-family="sans-serif" font-size="16" letter-spacing="2">${safeSub}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function formatSalutation(rawRecipient) {
  const clean = String(rawRecipient || '').trim();
  const name = clean || 'My Love';
  if (/^my\s+/i.test(name)) {
    return `Dearest ${name}`;
  }
  return `My Dearest ${name}`;
}

function formatSignature(rawSender) {
  const clean = String(rawSender || '').trim() || 'Always Yours';
  const normalized = clean.replace(/^yours forever[,\s-]*/i, '').trim();
  if (/^(yours|always)\b/i.test(clean)) {
    return { closingLabel: 'Forever Devoted,', signatureName: clean };
  }
  return { closingLabel: 'Yours Forever,', signatureName: normalized || clean };
}

function normalizePasscode(rawCode) {
  const digits = String(rawCode || '').replace(/\D/g, '').slice(0, 4);
  return digits.length === 4 ? digits : '1402';
}

function normalizeReasons(rawReasons) {
  if (Array.isArray(rawReasons) && rawReasons.length) {
    return rawReasons.map((r) => (typeof r === 'string' ? r : (r?.text || r?.reason || r?.title || ''))).filter(Boolean).slice(0, 8);
  }
  return DEFAULT_REASONS;
}

function normalizePhotos(rawData) {
  const source = Array.isArray(rawData.polaroids) && rawData.polaroids.length
    ? rawData.polaroids
    : (Array.isArray(rawData.photos) ? rawData.photos : []);

  const normalized = source
    .map((item, idx) => {
      if (typeof item === 'string') {
        return {
          url: item,
          caption: `Memory ${String(idx + 1).padStart(2, '0')}`,
          note: `Margin note ${idx + 1}: kept close in every season.`
        };
      }
      if (item && typeof item === 'object') {
        const cap = item.caption || item.title || `Memory ${String(idx + 1).padStart(2, '0')}`;
        return {
          url: item.url || item.src || makeFallbackPolaroidSvg(idx, cap, 'Birthday Frame'),
          caption: cap,
          note: item.note || item.backNote || item.date || `Margin note ${idx + 1}: framed for your birthday.`
        };
      }
      return null;
    })
    .filter(Boolean);

  if (normalized.length >= 2) return normalized.slice(0, 6);

  const defaults = [
    { url: '/images/couple/couple-01.webp', caption: 'Golden Hour Smile', note: 'Margin note 01: still my favorite view in the world.' },
    { url: '/images/couple/couple-02.webp', caption: 'Late Evening Walk', note: 'Margin note 02: where time slowed down for us.' },
    { url: '/images/couple/couple-03.webp', caption: 'Candlelight Toast', note: 'Margin note 03: wishing every year feels this bright.' },
    { url: '/images/couple/couple-07.webp', caption: 'Quiet Morning Coffee', note: 'Margin note 04: proof that ordinary days with you shine.' }
  ];
  return defaults.map((d, i) => ({
    url: (normalized[i] && normalized[i].url) || d.url || makeFallbackPolaroidSvg(i, d.caption, 'Paigaam Keepsake'),
    caption: d.caption,
    note: d.note
  }));
}

export function renderPaigaamBloomBirthdayTemplate(container, rawData = {}, isMakerReview = false) {
  if (typeof container._cleanup === 'function') {
    container._cleanup();
  }
  container.innerHTML = '';

  const recipientRaw = String(rawData.recipientName || '').trim() || 'My Love';
  const salutation = formatSalutation(rawData.recipientName);
  const { closingLabel, signatureName } = formatSignature(rawData.senderName);
  const passcode = normalizePasscode(rawData.passcode || rawData.secretCode);
  const reasons = normalizeReasons(rawData.reasons);
  const photos = normalizePhotos(rawData);
  const milestones = Array.isArray(rawData.milestones) && rawData.milestones.length
    ? rawData.milestones.map((m, idx) => ({
        star: typeof m === 'string' ? `Star ${idx + 1}` : (m.star || m.title || m.date || `Star ${idx + 1}`),
        note: typeof m === 'string' ? m : (m.note || m.desc || m.text || '')
      })).slice(0, 5)
    : DEFAULT_MILESTONES;
  const promises = Array.isArray(rawData.promises) && rawData.promises.length
    ? rawData.promises.map((p) => (typeof p === 'string' ? p : (p?.text || p?.title || ''))).filter(Boolean).slice(0, 4)
    : DEFAULT_PROMISES;
  const letterText = String(rawData.letterText || rawData.message || '').trim() ||
    `${salutation},\n\nOn your birthday, I wanted to gather every quiet sunrise, every shared laugh, and every unspoken promise into one place you can return to whenever you wish.\n\nThank you for making ordinary hours luminous simply by being here. May this new year bring you gentle mornings, fearless joy, and everything your heart hopes for.\n\nHappy Birthday to the brightest chapter of my life.`;

  const heroTitle = String(rawData.heroTitle || '').trim() || `Happy Birthday, ${recipientRaw}`;
  const audioUrl = String(rawData.audioUrl || rawData.audioSrc || rawData.musicUrl || '/audio/blossom_song.mp3').trim();

  const root = document.createElement('div');
  root.className = 'pbb-root';
  root.innerHTML = `
    <div class="pbb-three-stage" data-role="threeHost"></div>
    <div class="pbb-vignette"></div>

    <div class="pbb-topbar">
      <div class="pbb-topbar-left">
        <button type="button" class="pbb-pill-btn" data-action="toggle-drawer" aria-label="Open Chapter Menu">
          <i data-lucide="menu"></i>
          <span>Chapters</span>
        </button>
        <div class="pbb-act-badge" data-role="actBadge">Act I - 1 / 12</div>
      </div>
      <div class="pbb-topbar-right">
        <button type="button" class="pbb-pill-btn pbb-vinyl-btn" data-action="toggle-audio" aria-label="Toggle Soundtrack">
          <i data-lucide="disc-3"></i>
          <span data-role="audioLabel">Music Off</span>
        </button>
      </div>
    </div>

    <div class="pbb-drawer-backdrop" data-role="drawerBackdrop"></div>
    <aside class="pbb-drawer" data-role="drawer" aria-label="Chapter Navigation">
      <div class="pbb-drawer-header">
        <h2 class="pbb-drawer-title">Paigaam Chapters</h2>
        <button type="button" class="pbb-pill-btn" data-action="close-drawer" aria-label="Close Chapter Menu">
          <i data-lucide="x"></i>
        </button>
      </div>
      <div class="pbb-drawer-list" data-role="drawerList"></div>
    </aside>

    <main class="pbb-stage" data-role="stage"></main>
  `;
  container.appendChild(root);

  const threeHost = root.querySelector('[data-role="threeHost"]');
  const stageEl = root.querySelector('[data-role="stage"]');
  const actBadgeEl = root.querySelector('[data-role="actBadge"]');
  const audioBtnEl = root.querySelector('[data-action="toggle-audio"]');
  const audioLabelEl = root.querySelector('[data-role="audioLabel"]');
  const drawerEl = root.querySelector('[data-role="drawer"]');
  const drawerBackdropEl = root.querySelector('[data-role="drawerBackdrop"]');
  const drawerListEl = root.querySelector('[data-role="drawerList"]');

  const engine = createPaigaamBloomThreeEngine(threeHost);
  engine.setPhotos(photos.map((p) => p.url));

  // Audio controller with HTML5 Audio + Web Audio API warm harmonic chord fallback
  let htmlAudio = null;
  let audioCtx = null;
  let synthTimer = null;
  let isPlaying = false;
  let activeTrackIdx = 0;

  function updateAudioUi() {
    if (isPlaying) {
      audioBtnEl.classList.add('is-playing');
      audioLabelEl.textContent = 'Playing';
    } else {
      audioBtnEl.classList.remove('is-playing');
      audioLabelEl.textContent = 'Music Off';
    }
  }

  function playWarmChordStep() {
    if (!audioCtx || !isPlaying) return;
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25];
    const now = audioCtx.currentTime;
    const freq = notes[(activeTrackIdx + Math.floor(Math.random() * notes.length)) % notes.length];
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 2.15);
  }

  function startAudio() {
    if (isPlaying) return;
    isPlaying = true;
    updateAudioUi();

    if (audioUrl) {
      if (!htmlAudio) {
        htmlAudio = new Audio(audioUrl);
        htmlAudio.loop = true;
        htmlAudio.volume = 0.65;
      }
      htmlAudio.play().catch(() => {
        startSynthFallback();
      });
      return;
    }
    startSynthFallback();
  }

  function startSynthFallback() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      playWarmChordStep();
      if (!synthTimer) {
        synthTimer = setInterval(playWarmChordStep, 1750);
      }
    } catch (_) {
      // Ignore Web Audio blocks when autoplay isn't unlocked yet
    }
  }

  function stopAudio() {
    isPlaying = false;
    updateAudioUi();
    if (htmlAudio) {
      htmlAudio.pause();
    }
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  // Mutable 12-Act Interactive State
  let currentAct = 0;
  let pinInput = '';
  let pinError = false;
  let locketUnlocked = false;
  let rosePct = 0;
  let bowTension = 0;
  let arrowStruck = false;
  let petalShowerCount = 0;
  let activeStarIdx = 0;
  let warpsTriggered = false;
  let activeReasonIdx = 0;
  let envelopeOpened = false;
  let act8Mode = 'orbit'; // 'orbit' | 'scrapbook'
  let scrapbookPage = 0;
  let bridgeStep = 0;
  let lanternsLaunched = 0;
  let candlesBlown = false;
  let treatySigned = false;
  let signatureHasStroke = false;

  function refreshIcons() {
    createIcons({ icons: LUCIDE_ICONS, nameAttr: 'data-lucide', root });
  }

  function renderDrawer() {
    drawerListEl.innerHTML = ACTS.map((act, idx) => `
      <button type="button" class="pbb-drawer-item ${idx === currentAct ? 'is-active' : ''}" data-jump-act="${idx}">
        <span class="pbb-drawer-num">${esc(act.roman)}</span>
        <span>${esc(act.title)}</span>
      </button>
    `).join('');
    drawerListEl.querySelectorAll('[data-jump-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-jump-act'));
        closeDrawer();
        goToAct(idx);
      });
    });
  }

  function openDrawer() {
    renderDrawer();
    drawerEl.classList.add('open');
    drawerBackdropEl.classList.add('open');
  }

  function closeDrawer() {
    drawerEl.classList.remove('open');
    drawerBackdropEl.classList.remove('open');
  }

  function goToAct(idx) {
    currentAct = Math.max(0, Math.min(11, idx));
    engine.setAct(currentAct);
    actBadgeEl.textContent = `${ACTS[currentAct].roman} - ${currentAct + 1} / 12`;
    stageEl.scrollTop = 0;
    renderAct();
  }

  function resetExperience() {
    pinInput = '';
    pinError = false;
    locketUnlocked = false;
    rosePct = 0;
    bowTension = 0;
    arrowStruck = false;
    petalShowerCount = 0;
    activeStarIdx = 0;
    warpsTriggered = false;
    activeReasonIdx = 0;
    envelopeOpened = false;
    act8Mode = 'orbit';
    scrapbookPage = 0;
    bridgeStep = 0;
    lanternsLaunched = 0;
    candlesBlown = false;
    treatySigned = false;
    signatureHasStroke = false;
    engine.setRoseUnfurl(0);
    engine.setBowTension(0);
    engine.setBridgeStep(0);
    engine.blowOutCakeCandles(true);
    goToAct(0);
  }

  function renderAct() {
    if (currentAct === 0) renderAct1();
    else if (currentAct === 1) renderAct2();
    else if (currentAct === 2) renderAct3();
    else if (currentAct === 3) renderAct4();
    else if (currentAct === 4) renderAct5();
    else if (currentAct === 5) renderAct6();
    else if (currentAct === 6) renderAct7();
    else if (currentAct === 7) renderAct8();
    else if (currentAct === 8) renderAct9();
    else if (currentAct === 9) renderAct10();
    else if (currentAct === 10) renderAct11();
    else renderAct12();

    refreshIcons();
  }

  // ACT I — Secret Passcode Locket Gate
  function renderAct1() {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '<'];
    stageEl.innerHTML = `
      <section class="pbb-panel">
        <div class="pbb-glass-card" style="max-width:440px;margin:0 auto;text-align:center;">
          <div class="pbb-kicker"><i data-lucide="lock"></i><span>Act I - Private Keepsake</span></div>
          <h1 class="pbb-title">The <em>Rose-Gold</em> Locket</h1>
          <p class="pbb-subtitle">Prepared for <strong>${esc(salutation)}</strong>. Enter the 4-digit keepsake code or use the gentle hint unlock.</p>
          <div class="pbb-pin-dots ${pinError ? 'pbb-shake' : ''}">
            ${[0, 1, 2, 3].map((i) => `<span class="pbb-pin-dot ${i < pinInput.length ? 'filled' : ''}"></span>`).join('')}
          </div>
          <div class="pbb-keypad">
            ${keys.map((k) => `
              <button type="button" class="pbb-key" data-pin-key="${esc(k)}">
                ${k === '<' ? '<i data-lucide="delete"></i>' : esc(k)}
              </button>
            `).join('')}
          </div>
          <div class="pbb-btn-row" style="margin-top:16px;">
            <button type="button" class="pbb-btn-gold" data-action="hint-unlock">
              <i data-lucide="key-round"></i>
              <span>Unlock With Hint (${esc(passcode)})</span>
            </button>
          </div>
        </div>
      </section>
    `;

    stageEl.querySelectorAll('[data-pin-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-pin-key');
        pinError = false;
        if (val === 'C') {
          pinInput = '';
          renderAct1();
          refreshIcons();
          return;
        }
        if (val === '<') {
          pinInput = pinInput.slice(0, -1);
          renderAct1();
          refreshIcons();
          return;
        }
        if (pinInput.length < 4) {
          pinInput += val;
          engine.bumpLocketKey();
          if (pinInput.length === 4) {
            if (pinInput === passcode) {
              locketUnlocked = true;
              startAudio();
              goToAct(1);
              return;
            } else {
              pinError = true;
              renderAct1();
              refreshIcons();
              setTimeout(() => {
                pinInput = '';
                pinError = false;
                if (currentAct === 0) {
                  renderAct1();
                  refreshIcons();
                }
              }, 420);
              return;
            }
          }
          renderAct1();
          refreshIcons();
        }
      });
    });

    stageEl.querySelector('[data-action="hint-unlock"]').addEventListener('click', () => {
      locketUnlocked = true;
      startAudio();
      engine.bumpLocketKey();
      goToAct(1);
    });
  }

  // ACT II — Velvet Rose Bloom Reveal
  function renderAct2() {
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:480px;text-align:center;">
        <div class="pbb-glass-compact" style="margin-top:42vh;">
          <div class="pbb-kicker"><i data-lucide="flower-2"></i><span>Act II - Velvet Bloom</span></div>
          <h2 class="pbb-title">Unfurl the <em>Damask Rose</em></h2>
          <p class="pbb-subtitle">Tap or press gently to open all 28 velvet petals and awaken your birthday keepsake.</p>
          <div class="pbb-meter-track">
            <div class="pbb-meter-fill" style="width:${Math.round(rosePct * 100)}%;"></div>
          </div>
          <div class="pbb-btn-row">
            <button type="button" class="pbb-btn-primary" data-action="unfurl-rose">
              <i data-lucide="sparkles"></i>
              <span>${rosePct >= 0.95 ? 'Enter Cupid Chamber' : 'Unfurl Velvet Rose'}</span>
            </button>
          </div>
        </div>
      </section>
    `;

    stageEl.querySelector('[data-action="unfurl-rose"]').addEventListener('click', () => {
      startAudio();
      if (rosePct < 0.95) {
        rosePct = Math.min(1, rosePct + 0.5);
        engine.setRoseUnfurl(rosePct);
        renderAct2();
        refreshIcons();
        if (rosePct >= 0.95) {
          setTimeout(() => {
            if (currentAct === 1) goToAct(2);
          }, 720);
        }
      } else {
        goToAct(2);
      }
    });
  }

  // ACT III — Cupid's Bow & Rose-Quartz Heart
  function renderAct3() {
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:500px;text-align:center;">
        <div class="pbb-glass-compact" style="margin-top:34vh;">
          <div class="pbb-kicker"><i data-lucide="heart"></i><span>Act III - Cupid Strike</span></div>
          <h2 class="pbb-title">The <em>Rose-Quartz</em> Heart</h2>
          <p class="pbb-subtitle">Drag across the bow string to build charge, or launch a golden arrow directly.</p>

          <div class="pbb-bow-pad" data-role="bowPad">
            <div style="font-size:12px;font-weight:600;color:#fce9c8;">
              Drag to Draw Bow - Charge: <span data-role="bowPct">${Math.round(bowTension * 100)}%</span>
            </div>
            <div class="pbb-meter-track">
              <div class="pbb-meter-fill" data-role="bowFill" style="width:${Math.round(bowTension * 100)}%;"></div>
            </div>
          </div>

          <div class="pbb-btn-row">
            <button type="button" class="pbb-btn-gold" data-action="cupid-strike">
              <i data-lucide="sparkles"></i>
              <span>Direct Cupid Strike</span>
            </button>
            ${arrowStruck ? `
              <button type="button" class="pbb-btn-primary" data-action="next-act4">
                <span>Step Into Heart Garden</span>
                <i data-lucide="arrow-right"></i>
              </button>
            ` : ''}
          </div>
        </div>
      </section>
    `;

    const bowPad = stageEl.querySelector('[data-role="bowPad"]');
    const bowPctEl = stageEl.querySelector('[data-role="bowPct"]');
    const bowFillEl = stageEl.querySelector('[data-role="bowFill"]');
    let dragging = false;
    let startX = 0;

    bowPad.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      bowPad.setPointerCapture(e.pointerId);
    });
    bowPad.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = Math.abs(e.clientX - startX);
      bowTension = Math.max(0.08, Math.min(1, dx / 130));
      engine.setBowTension(bowTension);
      bowPctEl.textContent = `${Math.round(bowTension * 100)}%`;
      bowFillEl.style.width = `${Math.round(bowTension * 100)}%`;
    });
    bowPad.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (bowTension >= 0.55) {
        triggerStrike();
      } else {
        bowTension = 0;
        engine.setBowTension(0);
        bowPctEl.textContent = '0%';
        bowFillEl.style.width = '0%';
      }
    });

    function triggerStrike() {
      arrowStruck = true;
      engine.launchCupidArrow();
      renderAct3();
      refreshIcons();
    }

    stageEl.querySelector('[data-action="cupid-strike"]').addEventListener('click', triggerStrike);
    const nextBtn = stageEl.querySelector('[data-action="next-act4"]');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToAct(3));
    }
  }

  // ACT IV — Blooming Heart Tree
  function renderAct4() {
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:520px;text-align:center;">
        <div class="pbb-glass-compact" style="margin-top:38vh;">
          <div class="pbb-kicker"><i data-lucide="flower-2"></i><span>Act IV - Sanctuary Garden</span></div>
          <h2 class="pbb-title"><em>${esc(heroTitle)}</em></h2>
          <p class="pbb-subtitle">Every petal on this cherrywood canopy carries a silent celebration crafted for you.</p>
          <div class="pbb-btn-row">
            <button type="button" class="pbb-btn-gold" data-action="shower-petals">
              <i data-lucide="wind"></i>
              <span>Shower Rose Petals (${petalShowerCount})</span>
            </button>
            <button type="button" class="pbb-btn-primary" data-action="next-act5">
              <span>Follow the Starlight</span>
              <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </div>
      </section>
    `;

    stageEl.querySelector('[data-action="shower-petals"]').addEventListener('click', () => {
      petalShowerCount += 1;
      engine.showerTreePetals();
      renderAct4();
      refreshIcons();
    });

    stageEl.querySelector('[data-action="next-act5"]').addEventListener('click', () => goToAct(4));
  }

  // ACT V — Written in the Stars
  function renderAct5() {
    const active = milestones[activeStarIdx] || milestones[0];
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:580px;text-align:center;">
        <div class="pbb-glass-card" style="margin-top:24vh;">
          <div class="pbb-kicker"><i data-lucide="star"></i><span>Act V - Celestial Timeline</span></div>
          <h2 class="pbb-title">Written in the <em>Stars</em></h2>
          <div class="pbb-star-pills">
            ${milestones.map((m, idx) => `
              <button type="button" class="pbb-star-pill ${idx === activeStarIdx ? 'active' : ''}" data-star-idx="${idx}">
                <i data-lucide="star"></i>
                <span>${esc(m.star)}</span>
              </button>
            `).join('')}
          </div>
          <div class="pbb-reason-box" style="text-align:left;">
            ${esc(active.note)}
          </div>
          <div class="pbb-btn-row">
            <button type="button" class="pbb-btn-gold" data-action="align-warp">
              <i data-lucide="sparkles"></i>
              <span>Align All Stars &amp; Warp</span>
            </button>
            ${warpsTriggered ? `
              <button type="button" class="pbb-btn-primary" data-action="next-act6">
                <span>Play Our Soundtrack</span>
                <i data-lucide="arrow-right"></i>
              </button>
            ` : ''}
          </div>
        </div>
      </section>
    `;

    stageEl.querySelectorAll('[data-star-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStarIdx = Number(btn.getAttribute('data-star-idx'));
        engine.focusStar(activeStarIdx);
        renderAct5();
        refreshIcons();
      });
    });

    stageEl.querySelector('[data-action="align-warp"]').addEventListener('click', () => {
      warpsTriggered = true;
      engine.alignStarsAndWarp();
      renderAct5();
      refreshIcons();
      setTimeout(() => {
        if (currentAct === 4) goToAct(5);
      }, 950);
    });

    const nextBtn = stageEl.querySelector('[data-action="next-act6"]');
    if (nextBtn) nextBtn.addEventListener('click', () => goToAct(5));
  }

  // ACT VI — Soundtrack of Us & Reasons
  function renderAct6() {
    const pills = reasons.slice(0, 4);
    const currentReason = reasons[activeReasonIdx % reasons.length];

    stageEl.innerHTML = `
      <section class="pbb-panel">
        <div class="pbb-glass-card">
          <div style="text-align:center;margin-bottom:14px;">
            <div class="pbb-kicker"><i data-lucide="music-2"></i><span>Act VI - Soundtrack &amp; Devotion</span></div>
            <h2 class="pbb-title">Why You <em>Shine</em></h2>
          </div>

          <div class="pbb-act6-grid">
            <div style="padding:14px;border-radius:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(231,200,145,0.2);">
              <div class="pbb-kicker" style="margin-bottom:6px;"><i data-lucide="disc-3"></i><span>Our Vinyl Side A</span></div>
              <div class="pbb-track-list">
                ${DEFAULT_TRACKS.map((tr, i) => `
                  <button type="button" class="pbb-track-row ${i === activeTrackIdx ? 'active' : ''}" data-track-idx="${i}">
                    <span style="text-align:left;">
                      <strong style="display:block;font-size:13px;">${esc(tr.title)}</strong>
                      <small style="opacity:0.74;font-size:11px;">${esc(tr.subtitle)}</small>
                    </span>
                    <i data-lucide="${i === activeTrackIdx && isPlaying ? 'pause' : 'play'}"></i>
                  </button>
                `).join('')}
              </div>
              <div class="pbb-btn-row" style="justify-content:flex-start;margin-top:12px;">
                <button type="button" class="pbb-btn-glass" data-action="prev-track" aria-label="Previous Track">
                  <i data-lucide="skip-back"></i>
                </button>
                <button type="button" class="pbb-btn-gold" data-action="play-pause-track">
                  <i data-lucide="${isPlaying ? 'pause' : 'play'}"></i>
                  <span>${isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button type="button" class="pbb-btn-glass" data-action="next-track" aria-label="Next Track">
                  <i data-lucide="skip-forward"></i>
                </button>
              </div>
            </div>

            <div style="padding:14px;border-radius:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(231,200,145,0.2);">
              <div class="pbb-kicker" style="margin-bottom:4px;"><i data-lucide="heart"></i><span>Reasons I Cherish You</span></div>
              <div class="pbb-reason-pills">
                ${pills.map((_, idx) => `
                  <button type="button" class="pbb-reason-pill ${activeReasonIdx === idx ? 'active' : ''}" data-reason-pill="${idx}">
                    #${idx + 1}
                  </button>
                `).join('')}
              </div>
              <div class="pbb-reason-box">
                ${esc(currentReason)}
              </div>
              <div class="pbb-btn-row" style="justify-content:flex-start;margin-top:12px;">
                <button type="button" class="pbb-btn-glass" data-action="shuffle-reason">
                  <i data-lucide="sparkles"></i>
                  <span>Shuffle Another Reason</span>
                </button>
              </div>
            </div>
          </div>

          <div class="pbb-btn-row" style="margin-top:18px;">
            <button type="button" class="pbb-btn-primary" data-action="next-act7">
              <i data-lucide="mail-open"></i>
              <span>Open Birthday Paigaam</span>
            </button>
          </div>
        </div>
      </section>
    `;

    stageEl.querySelectorAll('[data-track-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTrackIdx = Number(btn.getAttribute('data-track-idx'));
        startAudio();
        renderAct6();
        refreshIcons();
      });
    });

    stageEl.querySelector('[data-action="prev-track"]').addEventListener('click', () => {
      activeTrackIdx = (activeTrackIdx + DEFAULT_TRACKS.length - 1) % DEFAULT_TRACKS.length;
      startAudio();
      renderAct6();
      refreshIcons();
    });
    stageEl.querySelector('[data-action="next-track"]').addEventListener('click', () => {
      activeTrackIdx = (activeTrackIdx + 1) % DEFAULT_TRACKS.length;
      startAudio();
      renderAct6();
      refreshIcons();
    });
    stageEl.querySelector('[data-action="play-pause-track"]').addEventListener('click', () => {
      if (isPlaying) stopAudio();
      else startAudio();
      renderAct6();
      refreshIcons();
    });

    stageEl.querySelectorAll('[data-reason-pill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeReasonIdx = Number(btn.getAttribute('data-reason-pill'));
        engine.triggerBurst(0, 0.5, 0.4, 10, 0xf4ca6c);
        renderAct6();
        refreshIcons();
      });
    });

    stageEl.querySelector('[data-action="shuffle-reason"]')?.addEventListener('click', () => {
      if (reasons.length === 0) return;
      activeReasonIdx = (activeReasonIdx + 1) % reasons.length;
      engine.triggerBurst(0, 0.5, 0.4, 14, 0xf47296);
      renderAct6();
      refreshIcons();
    });

    stageEl.querySelector('[data-action="next-act7"]').addEventListener('click', () => goToAct(6));
  }

  // ACT VII — Birthday Paigaam · Wax-Sealed Envelope
  function renderAct7() {
    if (!envelopeOpened) {
      stageEl.innerHTML = `
        <section class="pbb-panel" style="max-width:480px;">
          <div class="pbb-envelope">
            <div class="pbb-kicker"><i data-lucide="mail-open"></i><span>Act VII - Sealed Dispatch</span></div>
            <h2 class="pbb-title">Birthday <em>Paigaam</em></h2>
            <p class="pbb-subtitle">Addressed to <strong>${esc(salutation)}</strong>. Break the crimson seal or swipe the matchstick strip to read inside.</p>
            <button type="button" class="pbb-wax-seal" data-action="break-seal" aria-label="Break PAIGAAM Wax Seal">
              <i data-lucide="heart"></i>
              <span>PAIGAAM</span>
            </button>
            <div class="pbb-matchstick-zone" data-role="matchZone">
              <i data-lucide="flame" style="width:14px;height:14px;vertical-align:-2px;"></i>
              Drag matchstick across here to warm &amp; break the wax seal
            </div>
          </div>
        </section>
      `;

      stageEl.querySelector('[data-action="break-seal"]').addEventListener('click', () => {
        envelopeOpened = true;
        engine.triggerBurst(0, 0.5, 0.4, 24, 0xf4ca6c);
        renderAct7();
        refreshIcons();
      });

      const mz = stageEl.querySelector('[data-role="matchZone"]');
      let startX = 0;
      let dragging = false;
      mz.addEventListener('pointerdown', (e) => {
        dragging = true;
        startX = e.clientX;
        mz.setPointerCapture(e.pointerId);
      });
      mz.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        if (Math.abs(e.clientX - startX) > 65) {
          dragging = false;
          envelopeOpened = true;
          engine.triggerBurst(0, 0.5, 0.4, 24, 0xf4ca6c);
          renderAct7();
          refreshIcons();
        }
      });
      mz.addEventListener('pointerup', () => {
        dragging = false;
      });
      return;
    }

    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:580px;">
        <div class="pbb-cotton-paper">
          <div class="pbb-kicker"><i data-lucide="feather"></i><span>Birthday Paigaam - Handmade Cotton Paper</span></div>
          <div class="pbb-divider-rule"><span></span><i data-lucide="heart"></i><span></span></div>
          <div class="pbb-letter-scroll">${esc(letterText)}</div>
          <div style="margin-top:16px;text-align:right;">
            <div style="font-size:13px;color:#654753;">${esc(closingLabel)}</div>
            <div class="pbb-script">${esc(signatureName)}</div>
          </div>
          <div class="pbb-btn-row">
            <button type="button" class="pbb-btn-primary" data-action="next-act8">
              <i data-lucide="book-open"></i>
              <span>Open Memory Scrapbook</span>
            </button>
          </div>
        </div>
      </section>
    `;

    stageEl.querySelector('[data-action="next-act8"]').addEventListener('click', () => goToAct(7));
  }

  // ACT VIII — Paigaam Scrapbook & 3D Polaroid Orbit
  function renderAct8() {
    const startIdx = scrapbookPage * 2;
    const spreadPair = [photos[startIdx % photos.length], photos[(startIdx + 1) % photos.length]];
    const totalSpreads = Math.max(1, Math.ceil(photos.length / 2));

    stageEl.innerHTML = `
      <section class="pbb-panel">
        <div style="text-align:center;">
          <div class="pbb-kicker"><i data-lucide="orbit"></i><span>Act VIII - Cherished Frames</span></div>
          <div class="pbb-mode-toggle">
            <button type="button" class="pbb-mode-pill ${act8Mode === 'orbit' ? 'active' : ''}" data-mode="orbit">
              <i data-lucide="orbit"></i>
              <span>3D Polaroid Orbit</span>
            </button>
            <button type="button" class="pbb-mode-pill ${act8Mode === 'scrapbook' ? 'active' : ''}" data-mode="scrapbook">
              <i data-lucide="book-open"></i>
              <span>Paigaam Scrapbook Spread</span>
            </button>
          </div>
        </div>

        ${act8Mode === 'orbit' ? `
          <div class="pbb-glass-compact" style="max-width:520px;margin:26vh auto 0;text-align:center;">
            <div class="pbb-orbit-drag" data-role="orbitDrag" style="height:64px;justify-content:center;">
              <p class="pbb-subtitle" style="margin:0;">Drag horizontally or tap below to spin the suspended 3D photo gallery.</p>
            </div>
            <div class="pbb-btn-row" style="margin-top:8px;">
              <button type="button" class="pbb-btn-glass" data-action="spin-left">
                <i data-lucide="skip-back"></i>
                <span>Spin Left</span>
              </button>
              <button type="button" class="pbb-btn-glass" data-action="spin-right">
                <span>Spin Right</span>
                <i data-lucide="skip-forward"></i>
              </button>
              <button type="button" class="pbb-btn-primary" data-action="next-act9">
                <span>Walk Firefly Bridge</span>
                <i data-lucide="arrow-right"></i>
              </button>
            </div>
          </div>
        ` : `
          <div class="pbb-cotton-paper">
            <div class="pbb-scrapbook-spread">
              ${spreadPair.map((p, idx) => {
                const pageNum = String(startIdx + idx + 1).padStart(2, '0');
                return `
                  <article class="pbb-scrap-card">
                    <div class="pbb-washi-tape"></div>
                    <img class="pbb-scrap-img" src="${esc(p.url)}" alt="${esc(p.caption)}" />
                    <div class="pbb-scrap-caption">${esc(p.caption)}</div>
                    <div class="pbb-scrap-margin">
                      <span>${esc(p.note)}</span>
                      <strong>Page ${pageNum}</strong>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
            <div class="pbb-btn-row" style="margin-top:16px;">
              ${totalSpreads > 1 ? `
                <button type="button" class="pbb-btn-outline-dark" data-action="turn-spread">
                  <i data-lucide="book-open"></i>
                  <span>Turn Spread (${(scrapbookPage % totalSpreads) + 1} / ${totalSpreads})</span>
                </button>
              ` : ''}
              <button type="button" class="pbb-btn-primary" data-action="next-act9">
                <span>Walk the Firefly Bridge</span>
                <i data-lucide="arrow-right"></i>
              </button>
            </div>
          </div>
        `}
      </section>
    `;

    stageEl.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        act8Mode = btn.getAttribute('data-mode');
        renderAct8();
        refreshIcons();
      });
    });

    const dragEl = stageEl.querySelector('[data-role="orbitDrag"]');
    if (dragEl) {
      let dragging = false;
      let lastX = 0;
      dragEl.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = e.clientX;
        dragEl.setPointerCapture(e.pointerId);
      });
      dragEl.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        engine.spinPolaroidOrbit(dx * 0.14);
      });
      dragEl.addEventListener('pointerup', () => { dragging = false; });
    }

    const spinLeft = stageEl.querySelector('[data-action="spin-left"]');
    const spinRight = stageEl.querySelector('[data-action="spin-right"]');
    if (spinLeft) spinLeft.addEventListener('click', () => engine.spinPolaroidOrbit(-3.2));
    if (spinRight) spinRight.addEventListener('click', () => engine.spinPolaroidOrbit(3.2));

    const turnSpread = stageEl.querySelector('[data-action="turn-spread"]');
    if (turnSpread) {
      turnSpread.addEventListener('click', () => {
        scrapbookPage = (scrapbookPage + 1) % totalSpreads;
        renderAct8();
        refreshIcons();
      });
    }

    stageEl.querySelector('[data-action="next-act9"]').addEventListener('click', () => goToAct(8));
  }

  // ACT IX — Moonlight Firefly Bridge
  function renderAct9() {
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:600px;">
        <div class="pbb-glass-compact" style="margin-top:22vh;">
          <div class="pbb-kicker"><i data-lucide="sparkles"></i><span>Act IX - Moonlit Reflection</span></div>
          <h2 class="pbb-title">The <em>Firefly Bridge</em></h2>
          <p class="pbb-subtitle">Step forward along the timber pier to unlock all four birthday promises across the shimmering water.</p>
          <div class="pbb-promises-grid">
            ${promises.map((pr, idx) => `
              <div class="pbb-promise-card ${idx < bridgeStep ? 'unlocked' : ''}">
                <strong>Promise 0${idx + 1}</strong>
                <div>${idx < bridgeStep ? esc(pr) : 'Take another step along the pier to reveal...'}</div>
              </div>
            `).join('')}
          </div>
          <div class="pbb-btn-row">
            ${bridgeStep < 4 ? `
              <button type="button" class="pbb-btn-gold" data-action="step-bridge">
                <i data-lucide="chevron-right"></i>
                <span>Step Forward Along Pier (${bridgeStep} / 4)</span>
              </button>
            ` : `
              <button type="button" class="pbb-btn-primary" data-action="next-act10">
                <span>Look Up at Twilight</span>
                <i data-lucide="arrow-right"></i>
              </button>
            `}
          </div>
        </div>
      </section>
    `;

    const stepBtn = stageEl.querySelector('[data-action="step-bridge"]');
    if (stepBtn) {
      stepBtn.addEventListener('click', () => {
        bridgeStep = Math.min(4, bridgeStep + 1);
        engine.setBridgeStep(bridgeStep);
        renderAct9();
        refreshIcons();
      });
    }

    const nextBtn = stageEl.querySelector('[data-action="next-act10"]');
    if (nextBtn) nextBtn.addEventListener('click', () => goToAct(9));
  }

  // ACT X — Twilight Sky Lanterns
  function renderAct10() {
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:520px;text-align:center;">
        <div class="pbb-glass-compact" data-role="skyTouchHint" style="margin-top:34vh;">
          <div class="pbb-kicker"><i data-lucide="flame"></i><span>Act X - #070b21 Midnight Sky</span></div>
          <h2 class="pbb-title">Twilight <em>Sky Lanterns</em></h2>
          <p class="pbb-subtitle">Tap anywhere in the night sky to release a wish lantern, or launch six glowing lanterns together.</p>
          <div class="pbb-btn-row">
            <button type="button" class="pbb-btn-gold" data-action="release-6">
              <i data-lucide="sparkles"></i>
              <span>Release 6 Sky Lanterns (${lanternsLaunched} Sent)</span>
            </button>
            <button type="button" class="pbb-btn-primary" data-action="next-act11">
              <i data-lucide="cake"></i>
              <span>Birthday Wish Cake</span>
            </button>
          </div>
        </div>
      </section>
    `;

    stageEl.querySelector('[data-action="release-6"]').addEventListener('click', (e) => {
      e.stopPropagation();
      lanternsLaunched += 6;
      engine.releaseLanternBatch(6);
      renderAct10();
      refreshIcons();
    });

    stageEl.querySelector('[data-action="next-act11"]').addEventListener('click', (e) => {
      e.stopPropagation();
      goToAct(10);
    });
  }

  // Allow clicking Three.js sky background in Act X to spawn personal lantern at pointer NDC
  function onSkyClick(e) {
    if (currentAct !== 9) return;
    if (e.target.closest('button') || e.target.closest('.pbb-drawer')) return;
    const rect = root.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    lanternsLaunched += 1;
    engine.spawnLanternAtNdc(nx, ny);
    renderAct10();
    refreshIcons();
  }
  root.addEventListener('click', onSkyClick);

  // ACT XI — 3D Birthday Wish Cake & Candle Blowout
  function renderAct11() {
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:500px;text-align:center;">
        <div class="pbb-glass-compact" style="margin-top:38vh;">
          <div class="pbb-kicker"><i data-lucide="cake"></i><span>Act XI - Make a Birthday Wish</span></div>
          <h2 class="pbb-title">Five <em>Golden Candles</em></h2>
          <p class="pbb-subtitle">Close your eyes for one quiet second, make a wish for your year ahead, and blow out all five candles.</p>
          <div class="pbb-btn-row">
            ${!candlesBlown ? `
              <button type="button" class="pbb-btn-gold" data-action="blow-candles">
                <i data-lucide="wind"></i>
                <span>Make a Wish &amp; Blow Out Candles</span>
              </button>
            ` : `
              <button type="button" class="pbb-btn-primary" data-action="next-act12">
                <i data-lucide="shield-check"></i>
                <span>Seal the Royal Treaty</span>
              </button>
            `}
          </div>
        </div>
      </section>
    `;

    const blowBtn = stageEl.querySelector('[data-action="blow-candles"]');
    if (blowBtn) {
      blowBtn.addEventListener('click', () => {
        candlesBlown = true;
        engine.blowOutCakeCandles(false);
        renderAct11();
        refreshIcons();
      });
    }

    const nextBtn = stageEl.querySelector('[data-action="next-act12"]');
    if (nextBtn) nextBtn.addEventListener('click', () => goToAct(11));
  }

  // ACT XII — Treaty of Eternal Devotion & Finale
  function renderAct12() {
    stageEl.innerHTML = `
      <section class="pbb-panel" style="max-width:580px;">
        <div class="pbb-cotton-paper">
          <div class="pbb-kicker"><i data-lucide="shield-check"></i><span>Act XII - Finale Keepsake</span></div>
          <h2 class="pbb-title">Treaty of <em>Eternal Devotion</em></h2>
          <p class="pbb-subtitle">
            Co-signed on this birthday celebration between <strong>${esc(salutation)}</strong> and <strong>${esc(signatureName)}</strong> - preserving every laugh, lantern wish, and promise in the years to come.
          </p>

          ${!treatySigned ? `
            <div class="pbb-sig-wrap">
              <canvas class="pbb-sig-canvas" data-role="sigCanvas"></canvas>
              <div class="pbb-sig-hint" data-role="sigHint">Sign here in gold ink (optional before sealing)</div>
            </div>
            <div class="pbb-btn-row">
              <button type="button" class="pbb-btn-outline-dark" data-action="clear-sig">
                <i data-lucide="eraser"></i>
                <span>Clear</span>
              </button>
              <button type="button" class="pbb-btn-primary" data-action="sign-treaty">
                <i data-lucide="check"></i>
                <span>Affix Royal Seal &amp; Sign Treaty</span>
              </button>
            </div>
          ` : `
            <div style="text-align:center;padding:12px 6px;">
              <div class="pbb-treaty-badge">
                <i data-lucide="shield-check"></i>
                <span>Royal Wax Seal Affixed - Officially Cherished</span>
              </div>
              <div class="pbb-divider-rule"><span></span><i data-lucide="heart"></i><span></span></div>
              <h3 class="pbb-title" style="font-size:28px;margin-bottom:6px;">Happy Birthday, <em>${esc(recipientRaw)}</em></h3>
              <p class="pbb-subtitle" style="margin-bottom:10px;">
                Every chapter of this Paigaam Bloom keepsake remains yours to revisit anytime.
              </p>
              <div class="pbb-script">${esc(signatureName)}</div>
              <div class="pbb-btn-row">
                <button type="button" class="pbb-btn-outline-dark" data-action="relive-all">
                  <i data-lucide="rotate-ccw"></i>
                  <span>Relive From Act I</span>
                </button>
              </div>
            </div>
          `}
        </div>
      </section>
    `;

    if (!treatySigned) {
      const canvas = stageEl.querySelector('[data-role="sigCanvas"]');
      const hint = stageEl.querySelector('[data-role="sigHint"]');
      const ctx = canvas ? canvas.getContext('2d') : null;
      if (!canvas || !ctx) return;

      function resizeSigCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(260, Math.round(rect.width * dpr));
        canvas.height = Math.max(120, Math.round(rect.height * dpr));
        ctx.scale(dpr, dpr);
        ctx.strokeStyle = '#9b6b36';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
      resizeSigCanvas();

      let drawing = false;
      function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }

      canvas.addEventListener('pointerdown', (e) => {
        drawing = true;
        signatureHasStroke = true;
        hint.style.opacity = '0';
        const p = getPos(e);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!drawing) return;
        const p = getPos(e);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });
      canvas.addEventListener('pointerup', () => {
        drawing = false;
      });

      stageEl.querySelector('[data-action="clear-sig"]').addEventListener('click', () => {
        const rect = canvas.getBoundingClientRect();
        ctx.clearRect(0, 0, rect.width, rect.height);
        signatureHasStroke = false;
        hint.style.opacity = '1';
      });

      stageEl.querySelector('[data-action="sign-treaty"]').addEventListener('click', () => {
        treatySigned = true;
        engine.triggerBurst(0, 1.0, 0.5, 40, 0xf4ca6c);
        engine.triggerBurst(-1.2, 0.7, 0.4, 24, 0xf47296);
        engine.triggerBurst(1.2, 0.7, 0.4, 24, 0xfde68a);
        renderAct12();
        refreshIcons();
      });
    } else {
      stageEl.querySelector('[data-action="relive-all"]').addEventListener('click', resetExperience);
    }
  }

  // Topbar & Drawer Events
  root.querySelector('[data-action="toggle-drawer"]').addEventListener('click', openDrawer);
  root.querySelector('[data-action="close-drawer"]').addEventListener('click', closeDrawer);
  drawerBackdropEl.addEventListener('click', closeDrawer);
  audioBtnEl.addEventListener('click', () => {
    if (isPlaying) stopAudio();
    else startAudio();
  });

  // Initialize Act I
  goToAct(0);

  if (isMakerReview) {
    // Allow studio makers to inspect audio UI cleanly without blocking interactions
    updateAudioUi();
  }

  container._cleanup = () => {
    root.removeEventListener('click', onSkyClick);
    stopAudio();
    if (htmlAudio) {
      htmlAudio.src = '';
      htmlAudio = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    engine.dispose();
  };
}
