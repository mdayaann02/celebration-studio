/**
 * @file src/viewer/templates/blossomTemplate.js
 * @description Redesigned Long Romance ("OurMoments Velvet Cinema") experience:
 * Cupid Archery Opener -> Velvet Plum Arrival -> Procedural Blossoming Tree ->
 * Balloon Pop Reasons -> Fairy-Light Polaroids & Milestones -> Wax-Sealed Walnut Letter ->
 * Mixtape & Eternal Treaty -> Midnight Starburst Finale.
 */

import './blossomCinema.css';
import confetti from 'canvas-confetti';
import { soundFx } from '../audioSynth.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function formatSpotifyEmbedUrl(url) {
  if (!url) return '';
  try {
    let clean = String(url).trim();
    const iframeMatch = clean.match(/src=["']([^"']+)["']/i);
    if (iframeMatch) clean = iframeMatch[1];
    if (clean.includes('/embed/')) return clean;
    const match = clean.match(/open\.spotify\.com(?:\/intl-[a-z]{2})?\/(track|playlist|album|artist|show|episode)\/([a-zA-Z0-9]+)/);
    if (match) return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
    const uriMatch = clean.match(/spotify:(playlist|track|album|artist):([a-zA-Z0-9]+)/);
    if (uriMatch) return `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}?utm_source=generator&theme=0`;
    return clean;
  } catch {
    return String(url || '');
  }
}

function formatYouTubeEmbedUrl(url) {
  if (!url) return '';
  try {
    let clean = String(url).trim();
    const iframeMatch = clean.match(/src=["']([^"']+)["']/i);
    if (iframeMatch) clean = iframeMatch[1];
    if (clean.includes('youtube.com/embed/')) return clean;
    const listMatch = clean.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    if (listMatch) return `https://www.youtube.com/embed/videoseries?list=${listMatch[1]}`;
    const vMatch = clean.match(/[?&]v=([a-zA-Z0-9_-]+)/);
    if (vMatch) return `https://www.youtube.com/embed/${vMatch[1]}?autoplay=0&rel=0`;
    const shortMatch = clean.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
    if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=0&rel=0`;
    return clean;
  } catch {
    return String(url || '');
  }
}

function normalizeLongRomanceData(raw = {}) {
  const recipient = String(raw.recipientName || 'My Love').trim() || 'My Love';
  const sender = String(raw.senderName || 'Yours Truly').trim() || 'Yours Truly';
  const audioSrc = String(raw.audioSrc || raw.audioUrl || raw.songUrl || raw.musicUrl || '/audio/alfaaz.mp3').trim();

  const defaultPlaylist = [
    { id: 1, title: raw.audioTitle || 'Alfaaz', artist: raw.audioSubtitle || 'Romantic Acoustic', src: audioSrc || '/audio/alfaaz.mp3', tag: 'OUR THEME', duration: '3:42' },
    { id: 2, title: 'Blossom Romance Symphony', artist: 'Romantic Instrumental', src: '/audio/blossom_song.mp3', tag: 'FIRST DATE', duration: '3:58' },
    { id: 3, title: 'Acoustic Celebration Wish', artist: 'Acoustic Guitar & Piano', src: '/audio/song.mp3', tag: 'SPECIAL DAY', duration: '2:45' }
  ];

  const playlist = Array.isArray(raw.playlist) && raw.playlist.length ? raw.playlist : defaultPlaylist;

  const polaroids = Array.isArray(raw.polaroids) && raw.polaroids.length
    ? raw.polaroids
    : [
        { image: '/images/couple/couple-01.webp', caption: 'Our favourite sunset walk', note: 'Where every quiet evening turned unforgettable.' },
        { image: '/images/couple/couple-02.webp', caption: 'Always laughing with you', note: 'Your laugh is my favourite sound.' },
        { image: '/images/couple/couple-03.webp', caption: 'Your breathtaking smile', note: 'You make ordinary days feel luminous.' },
        { image: '/images/couple/couple-04.webp', caption: 'Adventures of a lifetime', note: 'Every road feels lighter beside you.' },
        { image: '/images/couple/couple-08.webp', caption: 'Forever & always', note: 'My heart always finds home with you.' }
      ];

  const loveNotes = Array.isArray(raw.loveNotes) && raw.loveNotes.length
    ? raw.loveNotes
    : [
        'You make ordinary days feel special.',
        'Your laugh is my favourite sound in the world.',
        'You believed in me even on my quietest days.',
        'The world is softer and kinder with you in it.',
        'You remember the tiny details I forget.'
      ];

  const reasons = Array.isArray(raw.reasons) && raw.reasons.length
    ? raw.reasons
    : [
        'You make ordinary days feel special',
        'Your laugh is my favourite sound',
        'You stayed beside me through everything',
        'The world feels kinder with you in it',
        'You remember the little things I forget'
      ];

  const milestones = Array.isArray(raw.milestones) && raw.milestones.length
    ? raw.milestones
    : [
        { num: '01', tag: 'THE SPARK', title: 'Where Our Story Began', date: 'Day One', image: '/images/couple/couple-01.webp', desc: 'A brief hello that quietly became my favourite chapter.' },
        { num: '02', tag: 'COMFORT', title: 'Endless Midnight Talks', date: '2 AM Hours', image: '/images/couple/couple-02.webp', desc: 'Laughing until our ribs hurt and finding peace in every silence.' },
        { num: '03', tag: 'ANCHOR', title: 'Standing Together', date: 'Every Season', image: '/images/couple/couple-03.webp', desc: 'Through every bright morning and rainy evening, hand in hand.' },
        { num: '04', tag: 'FOREVER', title: 'Our Next Chapter', date: 'Today & Beyond', image: '/images/couple/couple-08.webp', desc: 'Choosing you in all the little moments still ahead of us.' }
      ];

  const letterBody = String(raw.letterText || '').trim() ||
    `I keep thinking about how lucky I got with you. You have seen me at my best and at my worst and stayed anyway, and I do not say thank you nearly enough for that.\n\nMay this year — and every chapter after it — be gentle, bright, and endlessly kind to you.`;

  const treatyVow = String(raw.treatyVow || '').trim() ||
    'I promise to listen with patience, cherish your smallest smiles, protect your peace, and walk beside you through every season to come.';

  return {
    recipient,
    sender,
    audioSrc,
    playlist,
    spotifyEmbed: formatSpotifyEmbedUrl(raw.spotifyUrl || raw.spotify || ''),
    youtubeEmbed: formatYouTubeEmbedUrl(raw.youtubeUrl || raw.youtube || ''),
    polaroids,
    loveNotes,
    reasons: reasons.slice(0, 6),
    milestones,
    letterBody,
    treatyVow,
    heroBadge: String(raw.milestoneTag || raw.age || raw.heroSubtitle || 'OUR FOREVER STORY').trim()
  };
}

const BALLOON_COLORS = ['#FF8FB1', '#39D0C4', '#A78BFA', '#FF7A59', '#F6C453', '#F472B6'];
const STEPS = ['archery', 'arrival', 'tree', 'balloons', 'memories', 'letter', 'treaty', 'finale'];

export function renderBlossomTemplate(container, initialData = {}, isMakerReview = false) {
  if (!container) return;
  if (typeof container._cleanup === 'function') {
    try { container._cleanup(); } catch {}
  }

  const D = normalizeLongRomanceData(initialData);
  const calm = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const state = {
    stepIdx: isMakerReview ? 1 : 0,
    maxIdx: isMakerReview ? 1 : 0,
    bowShot: false,
    whispersIdx: 0,
    poppedCount: 0,
    activeMilestone: 0,
    envOpen: false,
    treatySigned: false,
    trackIdx: 0,
    playing: false,
    mixtapeOpen: false
  };

  container.innerHTML = `
    <div class="oml-root">
      <canvas class="oml-sky" aria-hidden="true"></canvas>
      <div class="oml-moonglow" aria-hidden="true"></div>
      <div class="oml-blob oml-blob-1" aria-hidden="true"></div>
      <div class="oml-blob oml-blob-2" aria-hidden="true"></div>
      <div class="oml-blob oml-blob-3" aria-hidden="true"></div>

      <div class="oml-topbar">
        <button type="button" class="oml-pill-btn" id="omlBackBtn" aria-label="Previous step">← Back</button>
        <div class="oml-dots-bar" id="omlDotsBar"></div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="oml-pill-btn" id="omlMusicBtn" aria-label="Toggle music">♪ Music</button>
          <button type="button" class="oml-pill-btn" id="omlMixtapeBtn" aria-label="Open playlist">Mixtape</button>
        </div>
      </div>

      <div class="oml-mixtape-drawer" id="omlMixtapeDrawer"></div>
      <main class="oml-scene" id="omlSceneHost"></main>
      <div id="omlLightboxHost"></div>
      <canvas class="oml-fx-canvas" id="omlFxCanvas" aria-hidden="true"></canvas>
      <audio id="omlAudioEl" preload="auto" loop></audio>
    </div>
  `;

  const root = container.querySelector('.oml-root');
  const skyCanvas = root.querySelector('.oml-sky');
  const sceneHost = root.querySelector('#omlSceneHost');
  const backBtn = root.querySelector('#omlBackBtn');
  const dotsBar = root.querySelector('#omlDotsBar');
  const musicBtn = root.querySelector('#omlMusicBtn');
  const mixtapeBtn = root.querySelector('#omlMixtapeBtn');
  const mixtapeDrawer = root.querySelector('#omlMixtapeDrawer');
  const lightboxHost = root.querySelector('#omlLightboxHost');
  const audioEl = root.querySelector('#omlAudioEl');

  const timers = new Set();
  const safeTimeout = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (document.contains(root)) fn();
    }, ms);
    timers.add(id);
    return id;
  };

  let skyRaf = null;
  const stars = Array.from({ length: 75 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.5,
    a: Math.random() * Math.PI * 2,
    v: 0.015 + Math.random() * 0.025
  }));
  function drawSky() {
    if (!document.contains(root)) return;
    const w = root.clientWidth || window.innerWidth;
    const h = root.clientHeight || window.innerHeight;
    if (skyCanvas.width !== w || skyCanvas.height !== h) {
      skyCanvas.width = w;
      skyCanvas.height = h;
    }
    const ctx = skyCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.a += s.v;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.a));
      ctx.fillStyle = `rgba(255, 224, 180, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!calm()) skyRaf = requestAnimationFrame(drawSky);
  }
  drawSky();

  function loadTrack(idx, autoPlay = true) {
    state.trackIdx = ((idx % D.playlist.length) + D.playlist.length) % D.playlist.length;
    const track = D.playlist[state.trackIdx];
    if (track?.src && audioEl.getAttribute('src') !== track.src) {
      audioEl.src = track.src;
      audioEl.volume = 0.55;
    }
    if (autoPlay) {
      audioEl.play().then(() => {
        state.playing = true;
        updateAudioUi();
      }).catch(() => {
        state.playing = false;
        updateAudioUi();
      });
    }
  }

  function updateAudioUi() {
    const tr = D.playlist[state.trackIdx];
    musicBtn.classList.toggle('is-active', state.playing);
    musicBtn.textContent = state.playing ? `♪ ${String(tr?.title || 'Playing').slice(0, 14)}` : '♪ Music';
    if (state.mixtapeOpen) renderMixtapeDrawer();
  }

  function renderMixtapeDrawer() {
    mixtapeDrawer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <strong style="font-size:13.5px; color:var(--oml-gold);">♫ Soundtrack Mixtape</strong>
        <button type="button" id="omlCloseMix" style="font-size:14px; color:var(--oml-ink-soft);">✕</button>
      </div>
      ${D.playlist.map((tr, i) => `
        <button type="button" class="oml-track-item ${i === state.trackIdx && state.playing ? 'is-playing' : ''}" data-pick-track="${i}">
          <div>
            <div style="font-size:12.5px; font-weight:700; color:#fff;">${esc(tr.title)}</div>
            <div style="font-size:11px; color:var(--oml-ink-dim);">${esc(tr.artist || 'Instrumental')} · ${esc(tr.tag || '')}</div>
          </div>
          <span style="font-size:12px; color:var(--oml-gold);">${i === state.trackIdx && state.playing ? '❚❚' : '▶'}</span>
        </button>
      `).join('')}
      ${D.spotifyEmbed ? `<iframe src="${esc(D.spotifyEmbed)}" width="100%" height="80" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" style="border-radius:10px; margin-top:8px;"></iframe>` : ''}
      ${D.youtubeEmbed ? `<iframe src="${esc(D.youtubeEmbed)}" width="100%" height="140" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" style="border-radius:10px; margin-top:8px;"></iframe>` : ''}
    `;
    mixtapeDrawer.querySelector('#omlCloseMix')?.addEventListener('click', () => {
      state.mixtapeOpen = false;
      mixtapeDrawer.classList.remove('is-open');
    });
    mixtapeDrawer.querySelectorAll('[data-pick-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-pick-track'));
        if (idx === state.trackIdx && state.playing) {
          audioEl.pause();
          state.playing = false;
          updateAudioUi();
        } else {
          loadTrack(idx, true);
        }
      });
    });
  }

  musicBtn.addEventListener('click', () => {
    if (state.playing) {
      audioEl.pause();
      state.playing = false;
      updateAudioUi();
    } else {
      loadTrack(state.trackIdx, true);
    }
  });

  mixtapeBtn.addEventListener('click', () => {
    state.mixtapeOpen = !state.mixtapeOpen;
    mixtapeDrawer.classList.toggle('is-open', state.mixtapeOpen);
    if (state.mixtapeOpen) renderMixtapeDrawer();
  });

  function burstConfetti(power = 55) {
    if (calm()) return;
    try {
      confetti({
        particleCount: power,
        spread: 72,
        origin: { y: 0.58 },
        colors: ['#FFCF96', '#FF8FB1', '#A78BFA', '#39D0C4', '#FF7A59']
      });
    } catch {}
  }

  function renderHud() {
    backBtn.style.visibility = state.stepIdx > 0 ? 'visible' : 'hidden';
    dotsBar.innerHTML = STEPS.map((_s, i) => {
      const cls = i === state.stepIdx ? 'active' : (i <= state.maxIdx ? 'done' : '');
      return `<span class="oml-dot ${cls}" ${i <= state.maxIdx ? `data-goto="${i}" role="button"` : ''}></span>`;
    }).join('');
    dotsBar.querySelectorAll('[data-goto]').forEach((dot) => {
      dot.addEventListener('click', () => goStep(Number(dot.getAttribute('data-goto'))));
    });
  }

  function goStep(idx) {
    state.stepIdx = Math.max(0, Math.min(STEPS.length - 1, idx));
    state.maxIdx = Math.max(state.maxIdx, state.stepIdx);
    renderHud();
    renderScene();
  }

  backBtn.addEventListener('click', () => {
    if (state.stepIdx > 0) goStep(state.stepIdx - 1);
  });

  function drawProceduralTree(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    const h = (canvas.height = canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 2));
    ctx.clearRect(0, 0, w, h);

    function branch(x1, y1, angle, len, depth, width) {
      if (depth === 0) {
        const r = (4 + Math.random() * 6) * (w / 420);
        const colors = ['#FF8FB1', '#F472B6', '#FFCF96', '#FFC2D6', '#E8DAFB'];
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.globalAlpha = 0.86;
        ctx.beginPath();
        ctx.arc(x1, y1, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return;
      }
      const x2 = x1 + Math.cos(angle) * len;
      const y2 = y1 + Math.sin(angle) * len;
      ctx.strokeStyle = depth > 4 ? '#6b3e31' : '#8a5543';
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      branch(x2, y2, angle - 0.34 + (Math.random() - 0.5) * 0.14, len * 0.74, depth - 1, width * 0.7);
      branch(x2, y2, angle + 0.34 + (Math.random() - 0.5) * 0.14, len * 0.74, depth - 1, width * 0.7);
    }

    branch(w / 2, h * 0.94, -Math.PI / 2, h * 0.21, 7, Math.max(4, w * 0.025));
  }

  function renderScene() {
    const step = STEPS[state.stepIdx];
    sceneHost.classList.remove('is-enter');
    void sceneHost.offsetWidth;
    sceneHost.classList.add('is-enter');

    if (step === 'archery') {
      sceneHost.innerHTML = `
        <div class="oml-film-hero">
          <div class="oml-film-glow"></div>
          <p class="oml-film-eyebrow">someone made something for you</p>

          <div class="oml-heart-target" id="omlHeartTarget" title="Tap the bow below">
            <svg viewBox="0 0 100 92" width="100%" height="100%">
              <defs>
                <radialGradient id="omlHeartGrad" cx="40%" cy="35%" r="70%">
                  <stop offset="0%" stop-color="#ff85a3"/>
                  <stop offset="55%" stop-color="#e11d48"/>
                  <stop offset="100%" stop-color="#9f1239"/>
                </radialGradient>
              </defs>
              <path d="M50 86C22 67 4 49 4 27C4 13 15 4 28 4C37 4 45 9 50 17C55 9 63 4 72 4C85 4 96 13 96 27C96 49 78 67 50 86Z" fill="url(#omlHeartGrad)"/>
              <ellipse cx="32" cy="24" rx="10" ry="6" transform="rotate(-24 32 24)" fill="rgba(255,255,255,0.34)"/>
            </svg>
          </div>

          <svg class="oml-arrow-fly" id="omlArrowFly" viewBox="0 0 24 84">
            <line x1="12" y1="82" x2="12" y2="12" stroke="#854d0e" stroke-width="3" stroke-linecap="round"/>
            <polygon points="12,2 4,18 20,18" fill="#d97706"/>
            <polygon points="12,72 5,84 12,80 19,84" fill="#fb7185"/>
          </svg>

          <button type="button" class="oml-bow-btn" id="omlShootBtn" aria-label="Pull &amp; shoot arrow">
            <svg class="oml-bow-svg" viewBox="0 0 140 80">
              <path d="M16 58 Q70 8 124 58" fill="none" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
              <path d="M16 58 L70 68 L124 58" fill="none" stroke="#d97706" stroke-width="2"/>
              <line x1="70" y1="68" x2="70" y2="16" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
              <polygon points="70,8 63,20 77,20" fill="#e11d48"/>
            </svg>
            <span style="font-family:var(--oml-fd); font-size:12px; font-style:italic; letter-spacing:.16em; text-transform:uppercase; color:#a85069;">
              ✦ Tap bow to release arrow ✦
            </span>
          </button>

          <div class="oml-flood" id="omlFloodLayer">
            <div style="font-style:italic; color:#ffd7c8; margin-bottom:10px; font-size:15px;">with all my heart</div>
            <div class="oml-flood-word">Made for<br>${esc(D.recipient)}</div>
            <div style="margin-top:16px; color:#ffdfd2; font-size:15px;">from ${esc(D.sender)} 🤍</div>
          </div>
        </div>
      `;

      const shoot = () => {
        if (state.bowShot) return;
        state.bowShot = true;
        if (!state.playing) loadTrack(0, true);
        soundFx.pop?.();
        sceneHost.querySelector('#omlShootBtn')?.classList.add('is-pulled');
        sceneHost.querySelector('#omlArrowFly')?.classList.add('is-shot');
        safeTimeout(() => {
          soundFx.sparkle?.();
          burstConfetti(70);
          sceneHost.querySelector('#omlFloodLayer')?.classList.add('is-on');
        }, 420);
        safeTimeout(() => goStep(1), calm() ? 900 : 2100);
      };
      sceneHost.querySelector('#omlShootBtn')?.addEventListener('click', shoot);
      sceneHost.querySelector('#omlHeartTarget')?.addEventListener('click', shoot);
      return;
    }

    if (step === 'arrival') {
      sceneHost.innerHTML = `
        <div style="max-width:430px; margin:auto;">
          <p class="oml-arrival-kicker">${esc(D.heroBadge)}</p>
          <h1 class="oml-arrival-name">${esc(D.recipient)}</h1>
          <p style="color:var(--oml-ink-soft); font-size:15px; line-height:1.6; max-width:34ch; margin:12px auto 26px;">
            I wanted to build a quiet little world of our moments — something you can open whenever you want a reminder of how much you matter to me.
          </p>
          <button type="button" class="oml-cta" id="omlStartStory">Open Our Story →</button>
        </div>
      `;
      sceneHost.querySelector('#omlStartStory')?.addEventListener('click', () => {
        if (!state.playing) loadTrack(0, true);
        soundFx.sparkle?.();
        goStep(2);
      });
      return;
    }

    if (step === 'tree') {
      const curNote = D.loveNotes[state.whispersIdx % D.loveNotes.length];
      sceneHost.innerHTML = `
        <div style="max-width:440px; width:100%;">
          <h2 style="font-family:var(--oml-fd); font-size:24px; margin:0 0 4px;">Our Memory Tree</h2>
          <p style="font-size:13.5px; color:var(--oml-ink-soft); margin:0 0 10px;">Tap the canopy to bloom a secret whisper</p>
          <div class="oml-tree-wrap" id="omlTreeTap">
            <canvas id="omlTreeCanvas"></canvas>
          </div>
          <div class="oml-whisper-bubble" id="omlWhisperBox">“${esc(curNote)}”</div>
          <button type="button" class="oml-cta" id="omlTreeNext">Why I Adore You →</button>
        </div>
      `;
      drawProceduralTree(sceneHost.querySelector('#omlTreeCanvas'));
      sceneHost.querySelector('#omlTreeTap')?.addEventListener('click', () => {
        soundFx.pop?.();
        state.whispersIdx = (state.whispersIdx + 1) % D.loveNotes.length;
        sceneHost.querySelector('#omlWhisperBox').textContent = `“${D.loveNotes[state.whispersIdx]}”`;
        drawProceduralTree(sceneHost.querySelector('#omlTreeCanvas'));
      });
      sceneHost.querySelector('#omlTreeNext')?.addEventListener('click', () => goStep(3));
      return;
    }

    if (step === 'balloons') {
      const remaining = D.reasons.length - state.poppedCount;
      sceneHost.innerHTML = `
        <div style="max-width:450px; width:100%;">
          <h2 style="font-family:var(--oml-fd); font-size:24px; margin:0 0 4px;">Reasons Why It's Always You</h2>
          <p style="font-size:13.5px; color:var(--oml-ink-soft); margin:0 0 10px;">
            ${remaining > 0 ? `Tap each balloon (${remaining} left)` : 'Every reason revealed 🤍'}
          </p>
          <div class="oml-balloons-row">
            ${D.reasons.map((_, i) => `
              <button type="button" class="oml-balloon ${i < state.poppedCount ? 'is-popped' : ''}" data-pop-idx="${i}"
                style="background:radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45), ${BALLOON_COLORS[i % BALLOON_COLORS.length]} 68%); --bdur:${2.6 + (i % 3) * 0.5}s;"
                aria-label="Pop reason ${i + 1}"></button>
            `).join('')}
          </div>
          <div class="oml-reason-stack">
            ${D.reasons.slice(0, state.poppedCount).map((txt, i) => `
              <div class="oml-reason-card" style="--rc:${BALLOON_COLORS[i % BALLOON_COLORS.length]}">
                <div class="oml-reason-badge">Reason #${i + 1}</div>
                <div style="font-size:14.5px; font-weight:600; color:var(--oml-ink); line-height:1.4;">${esc(txt)}</div>
              </div>
            `).join('')}
          </div>
          ${remaining <= 0
            ? `<button type="button" class="oml-cta" id="omlBalNext">See Our Polaroids →</button>`
            : `<button type="button" class="oml-cta oml-cta--ghost" id="omlBalRevealAll">Pop All (${remaining})</button>`}
        </div>
      `;
      sceneHost.querySelectorAll('[data-pop-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          soundFx.pop?.();
          state.poppedCount = Math.min(D.reasons.length, state.poppedCount + 1);
          if (state.poppedCount >= D.reasons.length) burstConfetti(50);
          renderScene();
        });
      });
      sceneHost.querySelector('#omlBalRevealAll')?.addEventListener('click', () => {
        soundFx.sparkle?.();
        state.poppedCount = D.reasons.length;
        burstConfetti(55);
        renderScene();
      });
      sceneHost.querySelector('#omlBalNext')?.addEventListener('click', () => goStep(4));
      return;
    }

    if (step === 'memories') {
      const m = D.milestones[state.activeMilestone] || D.milestones[0];
      sceneHost.innerHTML = `
        <div style="max-width:720px; width:100%;">
          <h2 style="font-family:var(--oml-fd); font-size:24px; margin:0 0 4px;">Our Fairy-Light Polaroids</h2>
          <p style="font-size:13px; color:var(--oml-ink-soft); margin:0 0 8px;">Swipe the clothesline or tap any photo to zoom</p>

          <div class="oml-string-wrap">
            <div class="oml-string-line"></div>
            <span class="oml-fairy" style="left:8%;"></span>
            <span class="oml-fairy" style="left:28%; animation-delay:.5s;"></span>
            <span class="oml-fairy" style="left:50%; animation-delay:1s;"></span>
            <span class="oml-fairy" style="left:72%; animation-delay:1.5s;"></span>
            <span class="oml-fairy" style="left:90%; animation-delay:2s;"></span>
            <div class="oml-photo-string">
              ${D.polaroids.map((p, i) => `
                <div class="oml-photo-frame" data-zoom-idx="${i}">
                  <div class="oml-photo-imgbox">
                    <img src="${esc(p.image || '/images/couple/couple-01.webp')}" alt="${esc(p.caption || 'Memory')}" onerror="this.src='/images/couple/couple-01.webp'" />
                  </div>
                  <div class="oml-photo-cap">${esc(p.caption || `Moment ${i + 1}`)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="max-width:460px; margin:8px auto 14px; padding:12px 14px; border-radius:16px; background:rgba(58,26,44,.75); border:1px solid rgba(255,207,150,.22); text-align:left;">
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
              ${D.milestones.map((item, idx) => `
                <button type="button" class="oml-pill-btn ${idx === state.activeMilestone ? 'is-active' : ''}" data-ms-idx="${idx}" style="height:28px; font-size:11px; padding:0 10px;">
                  ${esc(item.num || `0${idx + 1}`)} · ${esc(item.tag || 'CHAPTER')}
                </button>
              `).join('')}
            </div>
            <div style="font-weight:700; font-size:14.5px; color:var(--oml-gold);">${esc(m?.title || '')}</div>
            <div style="font-size:11.5px; color:var(--oml-ink-dim); margin:2px 0 6px;">${esc(m?.date || '')}</div>
            <div style="font-size:13px; color:var(--oml-ink-soft); line-height:1.5;">${esc(m?.desc || '')}</div>
          </div>

          <button type="button" class="oml-cta" id="omlMemNext">Open My Letter →</button>
        </div>
      `;

      sceneHost.querySelectorAll('[data-zoom-idx]').forEach((frame) => {
        frame.addEventListener('click', () => {
          const p = D.polaroids[Number(frame.getAttribute('data-zoom-idx'))];
          if (!p) return;
          lightboxHost.innerHTML = `
            <div class="oml-lightbox" id="omlLbClose">
              <div class="oml-lightbox-card">
                <img src="${esc(p.image || '/images/couple/couple-01.webp')}" alt="${esc(p.caption || '')}" />
                <div style="font-family:var(--oml-script); font-size:16px; color:#3a2a23; margin-top:10px; font-weight:700;">${esc(p.caption || '')}</div>
                ${p.note ? `<div style="font-size:12.5px; color:#7a6456; margin-top:4px;">${esc(p.note)}</div>` : ''}
                <div style="font-size:11px; color:#a98e7e; margin-top:8px;">Tap anywhere to close</div>
              </div>
            </div>
          `;
          lightboxHost.querySelector('#omlLbClose')?.addEventListener('click', () => {
            lightboxHost.innerHTML = '';
          });
        });
      });
      sceneHost.querySelectorAll('[data-ms-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.activeMilestone = Number(btn.getAttribute('data-ms-idx'));
          renderScene();
        });
      });
      sceneHost.querySelector('#omlMemNext')?.addEventListener('click', () => goStep(5));
      return;
    }

    if (step === 'letter') {
      if (!state.envOpen) {
        sceneHost.innerHTML = `
          <div style="max-width:420px; width:100%;">
            <h2 style="font-family:var(--oml-fd); font-size:24px; margin:0 0 6px;">I Wrote This For You</h2>
            <p style="font-size:13.5px; color:var(--oml-ink-soft); margin:0 0 18px;">Tap the golden wax seal to unfold the letter</p>
            <div class="oml-envelope" id="omlOpenEnv">
              <div class="oml-env-box">
                <div class="oml-env-flap"></div>
                <div class="oml-env-seal">🤍</div>
              </div>
            </div>
            <p style="font-size:12.5px; color:var(--oml-gold); opacity:.85;">↑ Tap the seal</p>
          </div>
        `;
        sceneHost.querySelector('#omlOpenEnv')?.addEventListener('click', () => {
          soundFx.sparkle?.();
          sceneHost.querySelector('.oml-env-box')?.classList.add('is-open');
          safeTimeout(() => {
            state.envOpen = true;
            renderScene();
          }, 550);
        });
        return;
      }

      sceneHost.innerHTML = `
        <div style="max-width:460px; width:100%;">
          <div class="oml-letter-paper">
            <div class="oml-letter-greeting">Dearest ${esc(D.recipient)},</div>
            <div class="oml-letter-body">${esc(D.letterBody)}</div>
            <div class="oml-letter-sign">Always yours, ${esc(D.sender)}</div>
            <div class="oml-letter-seal">🤍</div>
          </div>
          <button type="button" class="oml-cta" id="omlLetterNext">Seal Our Promise →</button>
        </div>
      `;
      sceneHost.querySelector('#omlLetterNext')?.addEventListener('click', () => goStep(6));
      return;
    }

    if (step === 'treaty') {
      sceneHost.innerHTML = `
        <div style="max-width:440px; width:100%; background:rgba(58,26,44,.72); border:1px solid rgba(255,207,150,.32); border-radius:24px; padding:26px 22px; box-shadow:0 24px 60px rgba(0,0,0,.5);">
          <div style="font-size:11px; font-weight:800; letter-spacing:.18em; text-transform:uppercase; color:var(--oml-gold); margin-bottom:8px;">
            OUR PROMISE TREATY
          </div>
          <h2 style="font-family:var(--oml-fd); font-size:24px; margin:0 0 12px;">A Vow From ${esc(D.sender)}</h2>
          <p style="font-family:var(--oml-script); font-size:16.5px; line-height:1.65; color:var(--oml-champagne); margin:0 0 20px;">
            “${esc(D.treatyVow)}”
          </p>
          ${!state.treatySigned
            ? `<button type="button" class="oml-cta" id="omlSignTreaty">🤍 Stamp Wax Seal &amp; Accept</button>`
            : `<div style="padding:10px 14px; border-radius:12px; background:rgba(255,207,150,.14); border:1px solid rgba(255,207,150,.4); color:var(--oml-gold); font-weight:700; margin-bottom:14px;">✓ Sealed Between ${esc(D.sender)} &amp; ${esc(D.recipient)}</div>
               <button type="button" class="oml-cta" id="omlToFinale">One Final Sparkle →</button>`}
        </div>
      `;
      sceneHost.querySelector('#omlSignTreaty')?.addEventListener('click', () => {
        soundFx.sparkle?.();
        burstConfetti(75);
        state.treatySigned = true;
        renderScene();
      });
      sceneHost.querySelector('#omlToFinale')?.addEventListener('click', () => goStep(7));
      return;
    }

    burstConfetti(90);
    sceneHost.innerHTML = `
      <div style="max-width:480px; margin:auto;">
        <div style="font-size:13px; letter-spacing:.22em; text-transform:uppercase; color:var(--oml-champagne); margin-bottom:8px;">ALWAYS &amp; FOREVER</div>
        <div class="oml-arrival-name" style="margin-top:0;">${esc(D.recipient)}</div>
        <p style="font-size:15px; color:var(--oml-ink-soft); line-height:1.6; max-width:34ch; margin:12px auto 22px;">
          Thank you for every laugh, every midnight talk, and every memory we haven't made yet.
        </p>
        <p style="font-family:var(--oml-script); font-size:17px; color:var(--oml-gold); margin-bottom:24px;">
          made with love, <strong>${esc(D.sender)}</strong> 🤍
        </p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="oml-cta" id="omlReplayBtn">↺ Replay Story</button>
          <button type="button" class="oml-cta oml-cta--ghost" id="omlBurstMore">✨ Celebrate</button>
        </div>
      </div>
    `;
    sceneHost.querySelector('#omlReplayBtn')?.addEventListener('click', () => {
      state.bowShot = false;
      state.poppedCount = 0;
      state.envOpen = false;
      state.treatySigned = false;
      goStep(0);
    });
    sceneHost.querySelector('#omlBurstMore')?.addEventListener('click', () => {
      soundFx.sparkle?.();
      burstConfetti(85);
    });
  }

  renderHud();
  renderScene();

  container._cleanup = () => {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    if (skyRaf) cancelAnimationFrame(skyRaf);
    skyRaf = null;
    try {
      audioEl.pause();
      audioEl.src = '';
    } catch {}
  };
}
