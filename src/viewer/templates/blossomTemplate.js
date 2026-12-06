/**
 * @file src/viewer/templates/blossomTemplate.js
 * @description High-realism Velvet Cinema & Blossom Journey for `long_romance`:
 * 1. Gift Tag Gate (in recipient view) -> unlocks Web Audio + BGM
 * 2. Interactive Cupid Archery (drag/pull bowstring + aim ray + heart burst + crimson flood +
 *    3D kinetic character reveal + drawn gold underline + white-gold bloom)
 *    -> Procedural Growing Blossom Heart Tree Canvas (god rays, heart-clipped curved branches,
 *       3D-shaded heart petals, sparkle glints & falling wind petals)
 * 3. Velvet Plum Spotlight Arrival
 * 4. SMIL Morphing Self-Baking 3-Tier Cake + Confetti Canvas + Music-Box Chime + Candle Blowout
 * 5. Poppable Balloons Physics + Radial Particle Shards + Sheen Reason Cards
 * 6. Draped Fairy-Light Clothesline Polaroids (4:5 Ken Burns + light-box zoom + Milestones strip)
 * 7. 3D Perspective Walnut Envelope + Wax Seal + Floating Emojis + Gold-Ruled Magic-Char Parchment
 * 8. Eternal Promise Treaty Seal + Mixtape Player Drawer + Launching Firework Rockets Finale
 */

import gsap from 'gsap';
import './blossomCinema.css';

if (!gsap._omDrawnRegistered) {
  gsap._omDrawnRegistered = true;
  gsap.registerPlugin({
    name: 'drawn',
    init(target, endVal) {
      const len = typeof target.getTotalLength === 'function' ? target.getTotalLength() : 320;
      target.style.strokeDasharray = String(len);
      this.target = target;
      this.len = len;
      this.value = endVal;
    },
    render(progress, data) {
      data.target.style.strokeDashoffset = String(data.len * (1 - data.value * progress));
    }
  });
}

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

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

function normalizeData(raw = {}) {
  const recipient = String(raw.recipientName || 'My Love').trim() || 'My Love';
  const sender = String(raw.senderName || 'Yours Forever').trim() || 'Yours Forever';
  const audioSrc = String(raw.audioSrc || raw.audioUrl || raw.songUrl || raw.musicUrl || '/audio/alfaaz.mp3').trim();

  const defaultPlaylist = [
    { id: 1, title: raw.audioTitle || 'Alfaaz', artist: raw.audioSubtitle || 'Romantic Acoustic', src: audioSrc || '/audio/alfaaz.mp3', tag: 'OUR THEME', duration: '3:42' },
    { id: 2, title: 'Blossom Romance Symphony', artist: 'Romantic Instrumental', src: '/audio/blossom_song.mp3', tag: 'FIRST DATE', duration: '3:58' },
    { id: 3, title: 'Celebration Acoustic Wish', artist: 'Acoustic Guitar & Piano', src: '/audio/song.mp3', tag: 'SPECIAL DAY', duration: '2:45' }
  ];

  const playlist = Array.isArray(raw.playlist) && raw.playlist.length ? raw.playlist : defaultPlaylist;

  const rawPolaroids = Array.isArray(raw.polaroids) && raw.polaroids.length
    ? raw.polaroids
    : [
        { image: '/images/couple/couple-01.webp', caption: 'Our favourite sunset walk', note: 'Where every quiet evening turned unforgettable.' },
        { image: '/images/couple/couple-02.webp', caption: 'Always laughing with you', note: 'Your laugh is my favourite sound.' },
        { image: '/images/couple/couple-03.webp', caption: 'Your breathtaking smile', note: 'You make ordinary days feel luminous.' },
        { image: '/images/couple/couple-04.webp', caption: 'Adventures of a lifetime', note: 'Every road feels lighter beside you.' },
        { image: '/images/couple/couple-08.webp', caption: 'Forever & always', note: 'My heart always finds home with you.' }
      ];

  const polaroids = rawPolaroids.slice(0, 6).map((p) => {
    if (typeof p === 'string') return { image: p, caption: '' };
    return { image: p.image || p.url || '/images/couple/couple-01.webp', caption: p.caption || p.note || '' };
  });

  const reasons = (Array.isArray(raw.reasons) && raw.reasons.length
    ? raw.reasons
    : [
        'You make ordinary days feel special',
        'Your laugh is my favourite sound',
        'You believed in me when I doubted myself',
        'The world is kinder with you in it',
        'You remember the little things I forget'
      ]).filter(Boolean).slice(0, 6);

  const milestones = Array.isArray(raw.milestones) && raw.milestones.length ? raw.milestones.slice(0, 6) : [];

  const letterBody = String(raw.letterText || '').trim() ||
    `I keep thinking about how lucky I got with you. You have seen me at my best and at my worst and stayed anyway, and I do not say thank you nearly enough for that.\n\nThis year, I hope life is gentle, bright, and endlessly kind with you.`;

  const treatyVow = String(raw.treatyVow || '').trim() ||
    'I promise to listen with patience, cherish your smallest smiles, protect your peace, and walk beside you through every season to come.';

  const age = String(raw.age || raw.milestoneAge || '').replace(/[^\d]/g, '').slice(0, 3);
  const cakeStyle = ['c', 'p', 'g'].includes(raw.cakeStyle) ? raw.cakeStyle : 'c';

  const heroTitleClean = String(raw.heroTitle || '').replace(/[^\w\s&'-]/g, '').trim();
  const isCustomHeadline = heroTitleClean && !/to my one/i.test(heroTitleClean) && !/happy birthday/i.test(heroTitleClean);
  let headline1 = 'Happy';
  let headline2 = 'Birthday';
  let treeHero = `Happy Birthday, ${recipient}`;
  let arrivalBig = 'YOUR DAY';
  let arrivalName = `Happy Birthday, ${recipient}!`;
  let finaleBig = 'HAPPY<br>BIRTHDAY';

  if (isCustomHeadline) {
    const words = heroTitleClean.split(/\s+/);
    const mid = Math.ceil(words.length / 2);
    headline1 = words.slice(0, mid).join(' ') || 'Forever';
    headline2 = words.slice(mid).join(' ') || 'Yours';
    treeHero = `${heroTitleClean}, ${recipient}`;
    arrivalBig = heroTitleClean.toUpperCase();
    arrivalName = `${recipient} ❤️`;
    finaleBig = `${esc(headline1).toUpperCase()}<br>${esc(headline2).toUpperCase()}`;
  }

  return {
    recipient,
    sender,
    age,
    cakeStyle,
    headline1,
    headline2,
    treeHero,
    arrivalBig,
    arrivalName,
    finaleBig,
    treeSub: age ? `and just like that, you're turning ${age} ✨` : (raw.heroSubtitle ? String(raw.heroSubtitle).slice(0, 70) : "here's to a year that blooms"),
    arrivalAge: age ? `and just like that, you're turning <b>${esc(age)}</b> ✨` : (raw.heroSubtitle ? esc(raw.heroSubtitle) : 'another chapter of pure magic ✨'),
    audioSrc,
    playlist,
    spotifyEmbed: formatSpotifyEmbedUrl(raw.spotifyUrl || raw.spotify || ''),
    youtubeEmbed: formatYouTubeEmbedUrl(raw.youtubeUrl || raw.youtube || ''),
    polaroids,
    reasons,
    milestones,
    letterBody,
    treatyVow
  };
}

export function renderBlossomTemplate(container, initialData = {}, isMakerReview = false) {
  if (!container) return;
  if (typeof container._cleanup === 'function') {
    try { container._cleanup(); } catch {}
  }

  const data = normalizeData(initialData);
  const uid = `oml_${Math.random().toString(36).slice(2, 8)}`;

  const scenesList = ['tree', 'arrival', 'cake'];
  if (data.reasons.length) scenesList.push('balloons');
  if (data.polaroids.length) scenesList.push('memories');
  scenesList.push('envelope', 'finale');

  let destroyed = false;
  const timers = [];
  const intervals = [];
  const rafs = [];
  const sceneTimers = [];

  const setT = (fn, ms) => {
    const id = setTimeout(() => { if (!destroyed) fn(); }, ms);
    timers.push(id);
    return id;
  };
  const setSceneT = (fn, ms) => {
    const id = setTimeout(() => { if (!destroyed) fn(); }, ms);
    sceneTimers.push(id);
    return id;
  };
  const clearSceneTimers = () => {
    while (sceneTimers.length) clearTimeout(sceneTimers.pop());
  };
  const regInt = (fn, ms) => {
    const id = setInterval(() => { if (!destroyed) fn(); }, ms);
    intervals.push(id);
    return id;
  };
  const regRaf = (fn) => {
    const id = requestAnimationFrame(fn);
    rafs.push(id);
    return id;
  };

  // ---------- Audio Synth + BGM Controller ----------
  let audioCtx = null;
  let masterGain = null;
  let noiseBuf = null;
  let bgmAudio = null;
  let trackIdx = 0;
  let muted = false;
  let bgmPlaying = false;
  let soundFailed = false;

  const initAudio = () => {
    if (!bgmAudio && data.playlist.length) {
      try {
        bgmAudio = new Audio(data.playlist[trackIdx].src);
        bgmAudio.loop = true;
        bgmAudio.preload = 'auto';
        bgmAudio.volume = muted ? 0 : 0.42;
      } catch {}
    }
    if (audioCtx || soundFailed) {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { soundFailed = true; return; }
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = muted ? 0.0001 : 0.9;
      masterGain.connect(audioCtx.destination);
      const sr = audioCtx.sampleRate;
      const buf = audioCtx.createBuffer(1, sr, sr);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < sr; i++) ch[i] = Math.random() * 2 - 1;
      noiseBuf = buf;
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    } catch {
      soundFailed = true;
    }
  };

  const oscTone = (freq, delay, dur, gainVal, type = 'sine', lp = 0) => {
    if (!audioCtx || !masterGain || muted) return;
    try {
      const t = audioCtx.currentTime + (delay || 0);
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      if (lp) {
        const f = audioCtx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = lp;
        osc.connect(g); g.connect(f); f.connect(masterGain);
      } else {
        osc.connect(g); g.connect(masterGain);
      }
      osc.start(t);
      osc.stop(t + dur + 0.05);
    } catch {}
  };

  const noiseBurst = (delay, dur, gainVal, type = 'bandpass', freq = 900, q = 1) => {
    if (!audioCtx || !masterGain || !noiseBuf || muted) return;
    try {
      const t = audioCtx.currentTime + (delay || 0);
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const flt = audioCtx.createBiquadFilter();
      flt.type = type;
      flt.frequency.value = freq;
      if (q) flt.Q.value = q;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt); flt.connect(g); g.connect(masterGain);
      src.start(t);
      src.stop(t + dur + 0.05);
    } catch {}
  };

  const bell = (freq, delay, dur, gainVal) => {
    oscTone(freq, delay, dur, gainVal, 'sine');
    oscTone(freq * 2, delay, dur * 0.7, gainVal * 0.24, 'sine');
    oscTone(freq * 3, delay, dur * 0.4, gainVal * 0.07, 'sine');
  };

  const sfx = {
    tap: () => oscTone(880, 0, 0.09, 0.06, 'triangle'),
    light: () => { noiseBurst(0, 0.22, 0.1, 'bandpass', 2400, 2); oscTone(1320, 0.02, 0.3, 0.06, 'sine'); },
    pop: () => { noiseBurst(0, 0.09, 0.22, 'highpass', 900); oscTone(300, 0, 0.16, 0.12, 'square', 900); },
    puff: () => noiseBurst(0, 0.5, 0.16, 'lowpass', 700),
    slice: () => noiseBurst(0, 0.14, 0.14, 'highpass', 2600),
    chime: () => { bell(1046.5, 0, 0.9, 0.09); bell(1318.5, 0.12, 0.9, 0.08); bell(1568, 0.24, 1.2, 0.09); },
    tada: () => { bell(523.25, 0, 1.3, 0.1); bell(659.25, 0.06, 1.3, 0.1); bell(783.99, 0.12, 1.5, 0.1); bell(1046.5, 0.2, 1.8, 0.11); },
    boom: () => { oscTone(70, 0, 0.7, 0.25, 'sine'); noiseBurst(0.02, 0.5, 0.09, 'lowpass', 900); noiseBurst(0.1, 0.65, 0.05, 'highpass', 3000); },
    melody: (vol = 0.12) => {
      if (!audioCtx || muted) return;
      const N = { G: 783.99, A: 880, B: 987.77, C: 1046.5, D: 1174.66, E: 1318.51, F: 1396.91, G2: 1567.98 };
      const notes = [['G', 0.5], ['G', 0.5], ['A', 1], ['G', 1], ['C', 1], ['B', 2], ['G', 0.5], ['G', 0.5], ['A', 1], ['G', 1], ['D', 1], ['C', 2]];
      let t = 0.05;
      for (const [k, beats] of notes) {
        bell(N[k], t, Math.max(0.75, beats * 0.4 + 0.4), vol);
        t += beats * 0.4;
      }
    }
  };

  const haptic = (p) => { try { navigator.vibrate?.(p || 18); } catch {} };

  const startBgm = () => {
    initAudio();
    if (!bgmAudio || muted) return;
    bgmAudio.volume = 0.42;
    bgmAudio.play().then(() => { bgmPlaying = true; syncMixUI(); }).catch(() => {});
  };

  // ---------- DOM Markup ----------
  container.innerHTML = `
  <div class="oml-root" id="oml-root-${uid}">
    <canvas class="oml-sky" aria-hidden="true"></canvas>
    <div class="oml-moonglow" aria-hidden="true"></div>
    <div class="oml-blob oml-blob-1" aria-hidden="true"></div>
    <div class="oml-blob oml-blob-2" aria-hidden="true"></div>
    <div class="oml-blob oml-blob-3" aria-hidden="true"></div>
    <canvas class="oml-fx" aria-hidden="true"></canvas>

    <!-- Top Controls -->
    <div class="oml-topbar">
      <button type="button" class="oml-pill-btn js-mix-open" aria-label="Open soundtrack mixtape">
        <span>🎵</span>
        <span class="js-mix-label">${esc(data.playlist[0]?.title || 'Soundtrack')}</span>
      </button>
      <div class="oml-top-right">
        <button type="button" class="oml-pill-btn oml-icon-btn js-mute-btn" aria-label="Mute sound">🔊</button>
        <button type="button" class="oml-pill-btn js-replay-btn" title="Restart story">↻</button>
      </div>
    </div>

    <!-- Bottom Scene Stepper -->
    <div class="oml-dock" role="navigation" aria-label="Scenes">
      ${scenesList.map((sc, i) => `<button type="button" class="oml-dock-dot js-dock-dot" data-sc="${sc}" aria-label="Scene ${i + 1}"></button>`).join('')}
    </div>

    <!-- Scene 0: Gate Gift Tag -->
    <div class="oml-scene" data-scene="gate">
      <div class="oml-scene-inner">
        <div class="oml-gate-tag">
          <div class="oml-gate-emoji">🎁</div>
          <div class="oml-gate-for">FOR</div>
          <div class="oml-gate-name">${esc(data.recipient)}</div>
          <div class="oml-gate-sub">${esc(data.sender)} made this — just for you.</div>
          <div class="oml-gate-sound">🔊 Sound on for the full magic</div>
        </div>
        <button type="button" class="oml-btn js-gate-open">Open My Surprise 🎁</button>
      </div>
    </div>

    <!-- Scene 1: Cupid Archery + Crimson Typography + Blossom Heart Tree -->
    <div class="oml-scene oml-scene--tree" data-scene="tree">
      <canvas class="oml-tree-canvas" aria-label="Blossom tree growing into a heart of petals" role="img"></canvas>
      <div class="oml-tree-vignette" aria-hidden="true"></div>

      <section class="oml-film-hero" aria-label="Pull bow and release to begin">
        <div class="oml-film-herobg" aria-hidden="true"></div>
        <div class="oml-film-motes" aria-hidden="true"></div>
        <p class="oml-film-eyebrow">a little something, for you</p>
        <div class="oml-film-targetwrap" aria-hidden="true">
          <div class="oml-film-target">
            <span class="oml-film-heartglow" aria-hidden="true"></span>
            <span class="oml-film-targetheart">
              <svg class="oml-film-heartsvg" viewBox="0 0 100 92" aria-hidden="true">
                <defs>
                  <radialGradient id="hg-${uid}" cx="38%" cy="30%" r="80%">
                    <stop offset="0%" stop-color="#ffd9e4"/>
                    <stop offset="42%" stop-color="#ff6f97"/>
                    <stop offset="82%" stop-color="#d81e57"/>
                    <stop offset="100%" stop-color="#9d0f3e"/>
                  </radialGradient>
                  <linearGradient id="hsheen-${uid}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="rgba(255,255,255,.85)"/>
                    <stop offset="34%" stop-color="rgba(255,255,255,0)"/>
                  </linearGradient>
                </defs>
                <path d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z" fill="url(#hg-${uid})"/>
                <path d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z" fill="url(#hsheen-${uid})" opacity=".7"/>
                <ellipse cx="34" cy="30" rx="8.5" ry="5.4" fill="#fff" opacity=".72" style="mix-blend-mode:screen"/>
              </svg>
            </span>
          </div>
        </div>

        <div class="oml-film-archery" role="button" tabindex="0" aria-label="Pull bowstring and release">
          <div class="oml-film-aim" aria-hidden="true"></div>
          <svg class="oml-film-bow" viewBox="0 0 460 300" aria-hidden="true">
            <defs>
              <linearGradient id="limb-${uid}" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#4a2a1a"/>
                <stop offset=".18" stop-color="#6b3f24"/>
                <stop offset=".5" stop-color="#8a5127"/>
                <stop offset=".82" stop-color="#6b3f24"/>
                <stop offset="1" stop-color="#4a2a1a"/>
              </linearGradient>
              <linearGradient id="limbHi-${uid}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="rgba(255,214,160,.8)"/>
                <stop offset="1" stop-color="rgba(255,214,160,0)"/>
              </linearGradient>
              <linearGradient id="grip-${uid}" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#2a1a10"/>
                <stop offset=".5" stop-color="#5a3822"/>
                <stop offset="1" stop-color="#2a1a10"/>
              </linearGradient>
            </defs>
            <path d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96" fill="none" stroke="url(#limb-${uid})" stroke-width="13" stroke-linecap="round"/>
            <path d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96" fill="none" stroke="url(#limbHi-${uid})" stroke-width="3" stroke-linecap="round" opacity=".7"/>
            <path d="M34 96 C 22 82, 26 70, 40 66" fill="none" stroke="url(#limb-${uid})" stroke-width="8" stroke-linecap="round"/>
            <path d="M426 96 C 438 82, 434 70, 420 66" fill="none" stroke="url(#limb-${uid})" stroke-width="8" stroke-linecap="round"/>
            <rect x="216" y="206" width="28" height="70" rx="9" fill="url(#grip-${uid})"/>
            <path d="M219 220h22 M219 236h22 M219 252h22" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
            <line class="js-str-l" x1="40" y1="70" x2="230" y2="96" stroke="#9a8068" stroke-width="2.2" stroke-linecap="round"/>
            <line class="js-str-r" x1="420" y1="70" x2="230" y2="96" stroke="#9a8068" stroke-width="2.2" stroke-linecap="round"/>
            <circle class="js-serving" cx="230" cy="96" r="4.5" fill="#6f5137"/>
          </svg>
          <svg class="oml-film-arrow" viewBox="0 0 64 220" aria-hidden="true">
            <defs>
              <linearGradient id="shaft-${uid}" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#4a2c14"/>
                <stop offset=".5" stop-color="#8a5a2c"/>
                <stop offset="1" stop-color="#3e2410"/>
              </linearGradient>
              <linearGradient id="gold-${uid}" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffe38c"/>
                <stop offset=".45" stop-color="#f4a626"/>
                <stop offset="1" stop-color="#a85f0e"/>
              </linearGradient>
              <linearGradient id="feath-${uid}" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ff7f9c"/>
                <stop offset=".5" stop-color="#e6396a"/>
                <stop offset="1" stop-color="#a8154a"/>
              </linearGradient>
              <linearGradient id="wing-${uid}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#ffffff"/>
                <stop offset="1" stop-color="#ffe0c4"/>
              </linearGradient>
            </defs>
            <rect x="29.4" y="30" width="5.2" height="168" rx="2.6" fill="url(#shaft-${uid})"/>
            <g class="oml-film-wings">
              <path class="oml-film-wingL" d="M31 30 C 10 16, 2 20, 4 34 C 12 30, 20 32, 31 40 Z" fill="url(#wing-${uid})" stroke="rgba(196,132,58,.72)" stroke-width="1.2"/>
              <path class="oml-film-wingR" d="M33 30 C 54 16, 62 20, 60 34 C 52 30, 44 32, 33 40 Z" fill="url(#wing-${uid})" stroke="rgba(196,132,58,.72)" stroke-width="1.2"/>
            </g>
            <path d="M32 12 C 30 7, 22 6.5, 21.5 13 C 21 18, 27 22, 32 27 C 37 22, 43 18, 42.5 13 C 42 6.5, 34 7, 32 12 Z" fill="url(#gold-${uid})" stroke="#a5701a" stroke-width=".8"/>
            <ellipse cx="27" cy="13" rx="2.6" ry="1.7" fill="#fff" opacity=".8" style="mix-blend-mode:screen"/>
            <g>
              <path d="M32 150 C 16 156, 10 178, 15 200 C 24 194, 30 184, 32 176 Z" fill="url(#feath-${uid})"/>
              <path d="M32 150 C 48 156, 54 178, 49 200 C 40 194, 34 184, 32 176 Z" fill="url(#feath-${uid})" opacity=".92"/>
              <path d="M28 160l4 3 M26 170l6 3 M25 180l7 3" stroke="rgba(130,12,48,.45)" stroke-width="1"/>
              <path d="M36 160l-4 3 M38 170l-6 3 M39 180l-7 3" stroke="rgba(130,12,48,.45)" stroke-width="1"/>
            </g>
            <path d="M29 200 L32 205 L35 200" fill="none" stroke="#c9a25a" stroke-width="2" stroke-linecap="round"/>
            <circle class="js-arrow-tip" cx="32" cy="9" r="0.6" fill="none"/>
          </svg>
        </div>
        <p class="oml-film-hint">pull &amp; release</p>
      </section>

      <div class="oml-film-flood" aria-hidden="true"></div>
      <div class="oml-film-field" aria-hidden="true">
        <div class="oml-film-blob oml-film-blob-1"></div>
        <div class="oml-film-blob oml-film-blob-2"></div>
        <div class="oml-film-blob oml-film-blob-3"></div>
        <div class="oml-film-fgrid"></div>
        <div class="oml-film-fvignette"></div>
        <div class="oml-film-camera">
          <p class="oml-film-keyebrow">make a wish…</p>
          <h2 class="oml-film-headline">
            <span class="oml-film-hlline"><span class="oml-film-mask"><span class="oml-film-hlword js-wline1">${esc(data.headline1)}</span></span></span>
            <span class="oml-film-hlline"><span class="oml-film-mask"><span class="oml-film-hlword js-wline2">${esc(data.headline2)}</span></span></span>
          </h2>
          <svg class="oml-film-uline" viewBox="0 0 300 26" fill="none" aria-hidden="true">
            <path class="js-uline-path" d="M8 16C56 7 132 4 178 6c30 1 78 5 114 12-40 3-108 4-176 3" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <p class="oml-film-ksub">to someone worth celebrating</p>
        </div>
        <div class="oml-film-bar oml-film-bar-top"></div>
        <div class="oml-film-bar oml-film-bar-bot"></div>
      </div>

      <div class="oml-film-bloom" aria-hidden="true"></div>

      <div class="oml-tree-wish" aria-hidden="true">
        <p class="oml-tree-eyebrow">it's officially your day</p>
        <div class="oml-tree-herowrap">
          <h1 class="oml-tree-hero">${esc(data.treeHero)}</h1>
        </div>
        <span class="oml-tree-rule"></span>
        <p class="oml-tree-sub">${esc(data.treeSub)}</p>
      </div>
      <div class="oml-tree-tap">tap anywhere to continue</div>
    </div>

    <!-- Scene 2: Velvet Plum Spotlight Arrival -->
    <div class="oml-scene" data-scene="arrival">
      <div class="oml-scene-inner">
        <div class="oml-arrival-kicker js-arr-0">It's officially</div>
        <div class="oml-arrival-big js-arr-1">${esc(data.arrivalBig)}</div>
        <div class="oml-arrival-name js-arr-2">${esc(data.arrivalName)}</div>
        <div class="oml-arrival-age js-arr-3">${data.arrivalAge}</div>
        <div class="oml-arrival-tap js-arr-4">tap anywhere to continue</div>
      </div>
    </div>

    <!-- Scene 3: Morphing Self-Baking SVG Cake & Candle -->
    <div class="oml-scene" data-scene="cake">
      <canvas class="oml-hbc-confetti" aria-hidden="true"></canvas>
      <div class="oml-scene-inner" style="position:relative;z-index:1;">
        <div class="oml-cake-title">First things first 🎂</div>
        <div class="oml-hbc" data-cake="${esc(data.cakeStyle)}">
          <div class="oml-hbc-wrap">
            <div class="oml-hbc-candle" role="button" tabindex="0" aria-label="Tap candle to blow it out">
              <div class="oml-hbc-flamewrap">
                <div class="oml-hbc-glow"></div>
                <div class="oml-hbc-flame"></div>
                <div class="oml-hbc-flame-inner"></div>
              </div>
              <div class="oml-smoke"></div>
              <div class="oml-hbc-wick"></div>
              <div class="oml-hbc-stick"></div>
            </div>
            <svg class="oml-hbc-cake" width="200" height="500" viewBox="0 0 200 500" aria-label="A birthday cake draws itself" role="img">
              <path class="oml-hbc-body" d="M173.667-13.94c-49.298,0-102.782,0-147.334,0c-3.999,0-4-16.002,0-16.002c44.697,0,96.586,0,147.334,0C177.667-29.942,177.668-13.94,173.667-13.94z">
                <animate id="b3_${uid}" attributeName="d" calcMode="spline" keySplines="0 0 1 1; 0 0 1 1" begin="r2_${uid}.end" dur="0.3s" fill="freeze"
                  values="M173.667-13.94c-49.298,0-102.782,0-147.334,0c-3.999,0-4-16.002,0-16.002c44.697,0,96.586,0,147.334,0C177.667-29.942,177.668-13.94,173.667-13.94z; M173.667,411.567c-47.995,12.408-102.955,12.561-147.334,0c-3.848-1.089-0.189-16.089,3.661-15.002c44.836,12.66,90.519,12.753,139.427,0.07C173.293,395.631,177.541,410.566,173.667,411.567z; M173.667,427.569c-49.795,0-101.101,0-147.334,0c-3.999,0-4-16.002,0-16.002c46.385,0,97.539,0,147.334,0C177.668,411.567,177.667,427.569,173.667,427.569z"/>
              </path>
              <path class="oml-hbc-fill" d="M100-178.521c1.858,0,3.364,1.506,3.364,3.363c0,0,0,33.17,0,44.227c0,19.144,0,57.431,0,76.574c0,10.152,0,40.607,0,40.607c0,1.858-1.506,3.364-3.364,3.364l0,0c-1.858,0-3.364-1.506-3.364-3.364c0,0,0-30.455,0-40.607c0-19.144,0-57.432,0-76.575c0-11.057,0-44.226,0-44.226C96.636-177.015,98.142-178.521,100-178.521L100-178.521z">
                <animate id="r2_${uid}" attributeName="d" calcMode="spline" keySplines="0 0 1 1; 0 0 1 1; 0 0 0.58 1" begin="b2_${uid}.end" dur="0.5s" fill="freeze"
                  values="M100-178.521c1.858,0,3.364,1.506,3.364,3.363c0,0,0,33.17,0,44.227c0,19.144,0,57.431,0,76.574c0,10.152,0,40.607,0,40.607c0,1.858-1.506,3.364-3.364,3.364l0,0c-1.858,0-3.364-1.506-3.364-3.364c0,0,0-30.455,0-40.607c0-19.144,0-57.432,0-76.575c0-11.057,0-44.226,0-44.226C96.636-177.015,98.142-178.521,100-178.521L100-178.521z; M100,267.257c1.858,0,3.364,1.506,3.364,3.363c0,0,0,33.17,0,44.227c0,19.143,0,57.43,0,76.574c0,10.151,0,40.606,0,40.606c0,1.858-1.506,3.364-3.364,3.364l0,0c-1.858,0-3.364-1.506-3.364-3.364c0,0,0-30.455,0-40.606c0-19.145,0-57.432,0-76.576c0-11.057,0-44.225,0-44.225C96.636,268.763,98.142,267.257,100,267.257L100,267.257z; M93.928,405.433c-0.655,6.444-0.102,9.067,2.957,11.798c0,0,8.083,5.571,16.828,3.503c18.629-4.406,43.813,6.194,50.792,7.791c14.75,3.375,9.162,6.867,9.162,6.867c-2.412,2.258-58.328,0-73.667,0l0,0c-1.858,0-69.995,2.133-73.667,0c0,0-3.337-2.439,6.172-5.992c11.375-4.25,52.875,8.822,47.139-9.442c-6.333-20.167,5.226-21.514,5.226-21.514c3.435-0.915,12.78-6.663,10.923-0.546L93.928,405.433z; M102.242,427.569c5.348,0,14.079,0,17.462,0c0,0,17.026,0,27.504,0c19.143,0,20.39-3.797,26.459,0c3,1.877,0,7.823,0,7.823c-2.412,2.258-58.328,0-73.667,0l0,0c-1.858,0-67.187,0-73.667,0c0,0-4.125-4.983,0-7.823c5.201-3.58,16.085,0,23.725,0c8.841,0,20.762,0,20.762,0c3.686,0,8.597,0,19.511,0H102.242z"/>
              </path>
              <path class="oml-hbc-body" d="M173.667-15.929c-46.512,0-105.486,0-147.334,0c-3.999,0-4-16.002,0-16.002c43.566,0,97.96,0,147.334,0C177.667-31.931,177.666-15.929,173.667-15.929z">
                <animate id="b2_${uid}" attributeName="d" calcMode="spline" keySplines="0 0 1 1; 0 0 1 1; 0.25 0 0.58 1" begin="r1_${uid}.end" dur="0.5s" fill="freeze"
                  values="M173.667-15.929c-46.512,0-105.486,0-147.334,0c-3.999,0-4-16.002,0-16.002c43.566,0,97.96,0,147.334,0C177.667-31.931,177.666-15.929,173.667-15.929z; M173.434,445.393c-47.269,8.001-105.245,8.001-147.334,0c-3.929-0.747-0.692-16.543,3.243-15.824c43.828,8.001,92.165,8.001,140.739,0C174.029,428.918,177.377,444.726,173.434,445.393z; M173.667,449.514c-47.576-5.454-102.799-5.744-147.333,0c-3.966,0.512-3.938-15.297,0-16.002c43.683-7.823,97.646-8.026,147.333,0C177.616,434.15,177.642,449.969,173.667,449.514z; M173.667,451.394c-49.298,0-102.782,0-147.334,0c-3.999,0-4-16.002,0-16.002c44.697,0,96.586,0,147.334,0C177.667,435.392,177.668,451.394,173.667,451.394z"/>
              </path>
              <path class="oml-hbc-fill" d="M101.368-73.685c0,12.164,0,15.18,0,28.519c0,22.702,0-13.661,0,8.304c0,14.48,0,18.233,0,30.512c0,1.753-2.958,1.847-2.958,0c0-12.68,0-16.277,0-30.401c0-21.983,0,11.66,0-8.305c0-13.027,0-15.992,0-28.628C98.411-75.883,101.368-75.592,101.368-73.685z">
                <animate id="r1_${uid}" attributeName="d" calcMode="spline" keySplines="0 0 1 1; 0 0 1 1; 0 0 0.6 1" begin="b1_${uid}.end" dur="0.5s" fill="freeze"
                  values="M101.368-73.685c0,12.164,0,15.18,0,28.519c0,22.702,0-13.661,0,8.304c0,14.48,0,18.233,0,30.512c0,1.753-2.958,1.847-2.958,0c0-12.68,0-16.277,0-30.401c0-21.983,0,11.66,0-8.305c0-13.027,0-15.992,0-28.628C98.411-75.883,101.368-75.592,101.368-73.685z; M101.368,350.885c0,12.164,0,65.18,0,78.518c0,22.703,0-33.66,0-11.695c0,14.48,0,28.232,0,40.512c0,1.753-2.958,1.847-2.958,0c0-12.68,0-26.277,0-40.402c0-21.982,0,31.66,0,11.695c0-13.027,0-65.992,0-78.627C98.411,348.686,101.368,348.977,101.368,350.885z; M128.38,447.567c37.626,6.312,39.303,13.658,26.833,12.833c-22.653-1.499-13.636-0.831-23.302-0.831c-14.48,0-17.884,0-30.163,0c-2.087,0-2.068,0-3.915,0c-13.333,0-8.963,0-23.088,0c-11.668,0-14.062,5.995-27.532,1.164c-12.629-4.529,38.667-3.167,46.833-17.333C100.077,432.94,105.546,443.736,128.38,447.567z; M173.667,451.394c2.875,0,2.997,9.257,0,9.131c-22.662-0.956-32.09-0.956-41.756-0.956c-14.48,0-17.884,0-30.163,0c-2.087,0-2.068,0-3.915,0c-13.333,0-8.963,0-23.088,0c-11.668,0-34.99-0.294-48.412,1.831c-4.109,0.65-3.01-10.006,0-10.006C37.129,451.394,149.379,451.394,173.667,451.394z"/>
              </path>
              <path class="oml-hbc-body" d="M173.667,21.571c-33.174,0-111.467,0-147.334,0c-4,0-4-16.002,0-16.002c39.836,0,105.982,0,147.334,0C177.668,5.569,177.667,21.571,173.667,21.571z">
                <animate id="b1_${uid}" attributeName="d" calcMode="spline" keySplines="0 0 1 1; 0 0 1 1; 0 0 1 1; 0.25 0 1 1; 0 0 1 1; 0.25 0 0.6 1" begin="indefinite" dur="0.8s" fill="freeze"
                  values="M173.667,21.571c-33.174,0-111.467,0-147.334,0c-4,0-4-16.002,0-16.002c39.836,0,105.982,0,147.334,0C177.668,5.569,177.667,21.571,173.667,21.571z; M173.667,459.569c-33.197,16.002-110.782,16.002-147.334,0c-3.664-1.604,1.614-15.617,5.337-14.153c40.702,16.002,94.289,16.104,136.505,0.103C171.917,444.1,177.271,457.832,173.667,459.569z; M171.817,475.571c-39.361-3.001-105.438-2.571-143.556,0c-3.991,0.27-7.377-14.736-3.387-15.014c41.553-2.888,104.421-3.121,150.51-0.233C179.378,460.574,175.806,475.875,171.817,475.571z; M171.817,459.564c-38.8-12.188-104.504-13.762-143.556,0c-3.772,1.329-7.961-12.604-4.178-13.905c40.864-14.064,105.114-15.52,151.918-0.973C179.822,445.874,175.634,460.762,171.817,459.564z; M173.667,475.571c-46.376-5.005-105.924-4.003-147.334,0c-3.981,0.385-3.479-15.421,0.479-16.002c43.087-6.327,97.705-7.083,146.855,0.438C177.621,460.613,177.644,476,173.667,475.571z; M173.667,474.117c-46.376,1.866-105.638,2.01-147.334,0c-3.995-0.192-3.52-16.144,0.479-16.002c43.794,1.55,96.341,1.541,145.723,0C176.532,457.99,177.663,473.956,173.667,474.117z; M173.667,475.571c-46.512,0-105.486,0-147.334,0c-3.999,0-4-16.002,0-16.002c43.566,0,97.96,0,147.334,0C177.667,459.569,177.666,475.571,173.667,475.571z"/>
              </path>
              <path class="oml-hbc-frost" d="M104.812,113.216c0,3.119-2.164,5.67-4.812,5.67c-2.646,0-4.812-2.551-4.812-5.67c0-5.594,0-16.782,0-22.375c0-5.143,0-15.427,0-20.568c0-7.333,0-21.998,0-29.33c0-5.523,0-16.569,0-22.092c0-3.295,0-9.885,0-13.181C95.188,2.551,97.353,0,100,0c2.648,0,4.812,2.551,4.812,5.669c0,3.248,0,9.743,0,12.991c0,5.428,0,16.284,0,21.711c0,7.618,0,22.854,0,30.472c0,4.952,0,14.854,0,19.807C104.812,96.292,104.812,107.576,104.812,113.216z">
                <animate id="cr_${uid}" attributeName="d" calcMode="spline" keySplines="0 0 1 1; 0 0 1 1; 0 0 1 1; 0.25 0 1 1; 0 0 1 1; 0 0 0.58 1" begin="b3_${uid}.end" dur="2s" fill="freeze"
                  values="M104.812,113.216c0,3.119-2.164,5.67-4.812,5.67c-2.646,0-4.812-2.551-4.812-5.67c0-5.594,0-16.782,0-22.375c0-5.143,0-15.427,0-20.568c0-7.333,0-21.998,0-29.33c0-5.523,0-16.569,0-22.092c0-3.295,0-9.885,0-13.181C95.188,2.551,97.353,0,100,0c2.648,0,4.812,2.551,4.812,5.669c0,3.248,0,9.743,0,12.991c0,5.428,0,16.284,0,21.711c0,7.618,0,22.854,0,30.472c0,4.952,0,14.854,0,19.807C104.812,96.292,104.812,107.576,104.812,113.216z; M104.812,405.897c0,3.119-2.164,5.67-4.812,5.67c-2.646,0-4.812-2.551-4.812-5.67c0-5.594,0-16.782,0-22.376c0-5.143,0-15.426,0-20.568c0-7.332,0-21.997,0-29.33c0-5.522,0-16.568,0-22.092c0-3.295,0-9.885,0-13.181c0-3.118,2.165-5.669,4.812-5.669c2.648,0,4.812,2.551,4.812,5.669c0,3.247,0,9.743,0,12.991c0,5.428,0,16.283,0,21.711c0,7.618,0,22.854,0,30.473c0,4.951,0,14.854,0,19.807C104.812,388.972,104.812,400.256,104.812,405.897z; M111.873,411.567c-3.119,0-9.226,0-11.874,0c-2.646,0-7.748,0-10.867,0c-7.086,0-12.698,0-18.292,0c-6.592,0-12.871,7.371-19.166,3.008c-10.043-6.961-7.776-10.169,2.991-17.745c12.61-8.873,27.713,1.994,25.919-7.531c-2.589-13.742,11.008-14.513,11.365-17.789c0.441-4.051,4.235-11.107,8.051-8.175c3.113,2.393,1.007,8.008,0,13.159c-1.871,9.569,8.058,2.113,9.494,14.155c2.592,21.732,21.184-0.675,29.309,7.976c5.216,5.553,18.413,5.552,15.426,12.942c-3.131,7.745-15.825-4.369-23.8,2.903C126.261,418.271,118.301,411.567,111.873,411.567z; M111.873,411.567c-3.119,0-9.226,0-11.874,0c-2.646,0-9.734,4.069-12.853,4.069c-7.086,0-10.712-4.069-16.306-4.069c-6.592,0-12.12,6.013-19.166,3.008c-7.053-3.008-7.458,2.026-18.659,1.165c-6.832-0.525-7.522-3.034-7.533-6.265c-0.037-10.336,22.073-2.452,36.613-2.628c10.234-0.124,19.856-1.439,37.905-2.102c16.642-0.61,32.699,1.552,46.009,1.927c12.438,0.351,29.663-8.99,31.532,3.315c0.773,5.093-5.605,3.342-11.211,9.579c-5.093,5.667-7.59-4.605-12.965-3.832c-8.269,1.189-14.962-8.537-22.937-1.265C126.261,418.271,118.301,411.567,111.873,411.567z; M110.946,413.652c-2.904-1.137-8.405-2.748-12.446-0.97c-6.099,2.685-7.273,10.358-13.253,8.242c-7.843-2.775-8.953-5.008-14.546-5.01c-24.653-0.011-4.849,26.507-18.264,26.507c-12.377,0,5.791-33.537-19.422-26.682c-7.703,2.095-9.806-0.942-9.817-4.173c-0.037-10.336,24.357-4.544,38.897-4.72c10.234-0.124,19.856-1.439,37.905-2.102c16.642-0.61,32.699,1.552,46.009,1.927c12.438,0.351,28.973-8.865,31.532,3.315c1.449,6.896,0.318,15.624-3.874,15.624c-7.619,0-1.788-15.192-19.243-7.111c-7.581,3.51-15.963-9.738-26.669,1.066C120.644,426.744,118.381,416.561,110.946,413.652z; M111.547,413.9c-2.969-0.956-8.775-0.949-13.167-0.5c-14.667,1.5-8.325,16.508-14.667,16.666c-6.667,0.166-0.167-13.5-13.013-14.151c-30.471-1.545-5.572,46.651-18.987,46.651c-12.377,0,10.333-50.166-18.667-44.5c-7.835,1.531-9.537-1.417-9.548-4.647c-0.037-10.336,23.675-5.177,38.215-5.353c10.234-0.124,20.618-1.671,38.667-2.333c16.642-0.61,32.023,1.458,45.333,1.833c12.438,0.351,33.819-8.431,33.199,4.001c-0.532,10.666,0.414,26.166-5.245,25.833c-7.606-0.447-2.954-31.5-19.243-18.899c-7.985,6.177-17.658-5.969-27.377,5.732C118.88,434.066,121.38,417.067,111.547,413.9z; M111.547,415.233c-6.667-0.834-9.667,4.667-13.833,3.333c-19.649-6.291-8.158,22.176-14.5,22.334c-6.667,0.166,2.833-18-13.333-22.167c-29.544-7.615-9.667,43.833-20.167,43.833c-10.333,0,8.004-55.006-16.833-39c-7.5,4.833-9.508-3.78-9.299-7.004c0.799-12.329,23.592-7.153,38.132-7.329c10.234-0.124,20.238-1.505,38.287-2.167c16.642-0.61,32.903,1.125,46.213,1.5c12.438,0.351,35.058-5.579,31.863,6.451c-5.532,20.833,1.25,28.216-4.409,27.883c-7.606-0.447-6.058-37.895-20.62-23.333c-10.167,10.166-15.972-0.747-25,12C119.547,443.568,121.798,416.515,111.547,415.233z"/>
              </path>
              <rect class="oml-hbc-frost" x="10" y="475.571" width="180" height="4"/>
            </svg>
          </div>
        </div>
        <div class="oml-hbc-text"><span class="oml-hbc-text-span"></span></div>
        <div class="oml-cake-hint">Baking something sweet…</div>
      </div>
    </div>

    <!-- Scene 4: Pop the Balloons -->
    <div class="oml-scene" data-scene="balloons">
      <div class="oml-scene-inner">
        <div class="oml-bal-title">Pop the balloons 🎈</div>
        <div class="oml-bal-sub"></div>
        <div class="oml-balloon-field"></div>
        <div class="oml-reason-stack"></div>
        <div class="oml-bal-outro">…and a thousand more reasons 💛</div>
        <button type="button" class="oml-btn oml-hidden-cta js-bal-next">Keep going 💛</button>
      </div>
    </div>

    <!-- Scene 5: Fairy-Light Polaroids & Chapters -->
    <div class="oml-scene" data-scene="memories">
      <div class="oml-scene-inner">
        <div class="oml-mem-title">A walk down memory lane</div>
        <div class="oml-mem-sub">swipe through 📸</div>
        <div class="oml-string-wrap">
          <div class="oml-string-line"></div>
          <div class="oml-fairy" style="left:8%"></div>
          <div class="oml-fairy" style="left:26%;animation-delay:-0.8s"></div>
          <div class="oml-fairy" style="left:44%;animation-delay:-1.6s"></div>
          <div class="oml-fairy" style="left:62%;animation-delay:-0.4s"></div>
          <div class="oml-fairy" style="left:80%;animation-delay:-2s"></div>
          <div class="oml-fairy" style="left:94%;animation-delay:-1.2s"></div>
          <div class="oml-photo-string"></div>
        </div>
        <div class="oml-mem-dots"></div>
        ${data.milestones.length ? `
          <div class="oml-milestones-mini">
            ${data.milestones.map((m) => `
              <div class="oml-ms-card">
                <div class="oml-ms-tag">${esc(m.num || '')} · ${esc(m.tag || m.date || 'CHAPTER')}</div>
                <div class="oml-ms-title">${esc(m.title)}</div>
                <div class="oml-ms-desc">${esc(m.desc)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
        <button type="button" class="oml-btn oml-hidden-cta js-mem-next">Keep going ✨</button>
      </div>
    </div>

    <!-- Scene 6: 3D Walnut Envelope & Magic-Char Letter -->
    <div class="oml-scene" data-scene="envelope">
      <div class="oml-scene-inner">
        <div class="oml-env-title">One last thing, ${esc(data.recipient)}…</div>
        <div class="oml-env-sub">${esc(data.sender)} wrote you a letter.</div>
        <div class="oml-envelope-wrap">
          <div class="oml-env-glow"></div>
          <svg width="0" height="0" style="position:absolute" aria-hidden="true">
            <defs>
              <linearGradient id="egL-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E7A94A"/><stop offset="1" stop-color="#B0722A"/></linearGradient>
              <linearGradient id="egR-${uid}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7A94A"/><stop offset="1" stop-color="#B0722A"/></linearGradient>
              <linearGradient id="egB-${uid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C98A2E"/><stop offset="1" stop-color="#8A5A1E"/></linearGradient>
              <linearGradient id="egT-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6C05A"/><stop offset="0.5" stop-color="#E0942E"/><stop offset="1" stop-color="#B0722A"/></linearGradient>
            </defs>
          </svg>
          <div class="oml-envelope" role="button" tabindex="0" aria-label="Tap to open letter">
            <div class="oml-env-box">
              <div class="oml-env-back"></div>
              <div class="oml-env-letter">
                <div class="oml-env-stamp">🎂</div>
                <div class="oml-env-lines"><span></span><span></span><span></span></div>
              </div>
              <div class="oml-env-front">
                <svg viewBox="0 0 300 200" preserveAspectRatio="none" class="oml-env-svg">
                  <path d="M 0 200 L 150 95 L 300 200 Z" fill="#3A1E10" opacity="0.3"/>
                  <path d="M 0 0 L 158 105 L 0 200 Z" fill="url(#egL-${uid})"/>
                  <path d="M 300 0 L 142 105 L 300 200 Z" fill="url(#egR-${uid})"/>
                  <path d="M 0 200 L 150 95 L 300 200 Z" fill="url(#egB-${uid})"/>
                </svg>
              </div>
              <div class="oml-env-flap">
                <svg viewBox="0 0 300 110" preserveAspectRatio="none" class="oml-env-svg" style="overflow:visible">
                  <path d="M 0 0 L 300 0 L 150 102 Q 150 106 145 102 Z" fill="url(#egT-${uid})"/>
                </svg>
              </div>
              <div class="oml-env-seal">${esc((data.recipient || 'L').charAt(0).toUpperCase())}</div>
            </div>
          </div>
        </div>
        <div class="oml-env-hint">
          <div class="oml-env-hint-arrow">👆</div>
          <div class="oml-env-hint-text">Tap to open your letter</div>
        </div>
        <div class="oml-letter-paper-wrap">
          <div class="oml-letter-paper" title="Tap to reveal full letter">
            <div class="oml-letter-greeting"></div>
            <div class="oml-letter-body"></div>
            <div class="oml-letter-sign"></div>
            <div class="oml-letter-seal">🎂</div>
          </div>
          <button type="button" class="oml-btn oml-hidden-cta js-env-next">Continue ✨</button>
        </div>
      </div>
    </div>

    <!-- Scene 7: Celestial Starburst Finale & Eternal Treaty -->
    <div class="oml-scene" data-scene="finale">
      <div class="oml-scene-inner">
        <div class="oml-finale-big">${data.finaleBig}</div>
        <div class="oml-finale-name">${esc(data.recipient)}!</div>
        <svg class="oml-finale-emblem" viewBox="0 0 120 110" aria-hidden="true">
          <defs>
            <radialGradient id="fg-${uid}" cx="36%" cy="28%" r="76%">
              <stop offset="0%" stop-color="#ffe7f0"/>
              <stop offset="40%" stop-color="#ff88aa"/>
              <stop offset="80%" stop-color="#e23b67"/>
              <stop offset="100%" stop-color="#9c0f42"/>
            </radialGradient>
          </defs>
          <path d="M60 99C30 77 12 60 12 37 12 20 25 9 40 9c10 0 17 5.5 20 13.5C63 14.5 70 9 80 9c15 0 28 11 28 28 0 23-18 40-48 62Z" fill="url(#fg-${uid})"/>
          <path d="M88 18 L92 26 L100 30 L92 34 L88 42 L84 34 L76 30 L84 26 Z" fill="#ffdf9a"/>
          <circle cx="28" cy="24" r="4" fill="#ffe9b2"/>
        </svg>
        <div class="oml-finale-panel">
          <div class="oml-treaty-box">
            <div class="oml-treaty-vow">“${esc(data.treatyVow)}”</div>
            <button type="button" class="oml-btn js-seal-treaty" style="min-height:44px;font-size:14.5px;max-width:230px;">Seal Our Promise 💍</button>
          </div>
          <div class="oml-finale-by">Made with love, just for you — <b>${esc(data.sender)}</b> 💛</div>
          <button type="button" class="oml-btn oml-btn-ghost js-finale-replay" style="min-height:44px;font-size:14px;max-width:210px;">Replay Surprise ↻</button>
        </div>
      </div>
    </div>

    <!-- Soundtrack Mixtape Drawer Modal -->
    <div class="oml-modal-backdrop js-mix-modal">
      <div class="oml-modal-card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <strong style="font-size:17px;">🎧 Soundtrack Mixtape</strong>
          <button type="button" class="oml-pill-btn oml-icon-btn js-mix-close">✕</button>
        </div>
        <div class="js-mix-list"></div>
        ${data.spotifyEmbed ? `<iframe src="${esc(data.spotifyEmbed)}" width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" style="border-radius:14px;margin-top:10px;"></iframe>` : ''}
        ${data.youtubeEmbed ? `<a href="${esc(data.youtubeEmbed)}" target="_blank" rel="noopener noreferrer" class="oml-btn oml-btn-ghost" style="margin-top:10px;min-height:42px;font-size:13.5px;text-decoration:none;">▶ Open YouTube Track</a>` : ''}
      </div>
    </div>

    <!-- Polaroid Lightbox Modal -->
    <div class="oml-modal-backdrop js-lb-modal">
      <div class="oml-modal-card" style="padding:12px;text-align:center;">
        <img class="js-lb-img" src="" alt="" style="width:100%;max-height:58vh;object-fit:contain;border-radius:12px;margin-bottom:10px;" />
        <div class="js-lb-cap" style="font-family:var(--bd-font-script);font-size:16px;color:#fbefe0;margin-bottom:10px;"></div>
        <button type="button" class="oml-btn oml-btn-ghost js-lb-close" style="min-height:40px;font-size:13.5px;max-width:140px;">Close</button>
      </div>
    </div>
  </div>
  `;

  const root = container.querySelector(`#oml-root-${uid}`);
  const q = (sel) => root.querySelector(sel);
  const qa = (sel) => Array.from(root.querySelectorAll(sel));

  // ---------- Starfield Sky Canvas ----------
  const skyCv = q('.oml-sky');
  const skyCtx = skyCv.getContext('2d');
  let skyW = 0; let skyH = 0; let skyLast = 0;
  const stars = Array.from({ length: 76 }, (_, i) => ({
    x: Math.random(), y: Math.random() * 0.85,
    r: Math.random() < 0.85 ? 0.6 + Math.random() * 0.9 : 1.4 + Math.random() * 1.1,
    base: 0.25 + Math.random() * 0.55, tw: i % 7 === 0, ph: Math.random() * 6.28
  }));

  const resizeSky = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    skyW = root.clientWidth || 380;
    skyH = root.clientHeight || 680;
    skyCv.width = Math.max(1, Math.round(skyW * dpr));
    skyCv.height = Math.max(1, Math.round(skyH * dpr));
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const drawSky = (t) => {
    if (destroyed) return;
    if (!skyLast || t - skyLast > 110) {
      skyLast = t;
      skyCtx.clearRect(0, 0, skyW, skyH);
      for (const s of stars) {
        const a = s.tw ? s.base * (0.45 + 0.55 * Math.abs(Math.sin(t / 900 + s.ph))) : s.base;
        skyCtx.globalAlpha = a;
        skyCtx.fillStyle = '#F3E9D2';
        skyCtx.beginPath();
        skyCtx.arc(s.x * skyW, s.y * skyH, s.r, 0, 6.2832);
        skyCtx.fill();
      }
      skyCtx.globalAlpha = 1;
    }
    regRaf(drawSky);
  };
  resizeSky();
  regRaf(drawSky);

  // ---------- Fireworks & Confetti Canvas ----------
  const fxCv = q('.oml-fx');
  const fxCtx = fxCv.getContext('2d');
  const PALETTE = ['#F6C453', '#FF7A59', '#39D0C4', '#FF8FB1', '#A78BFA', '#F3E3C3', '#FFB74D'];
  let fxW = 0; let fxH = 0; let fxParts = []; let fxRunning = false;

  const resizeFx = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxW = root.clientWidth || 380;
    fxH = root.clientHeight || 680;
    fxCv.width = Math.max(1, Math.round(fxW * dpr));
    fxCv.height = Math.max(1, Math.round(fxH * dpr));
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const pushFx = (p) => {
    if (fxParts.length > 300) fxParts.splice(0, fxParts.length - 270);
    fxParts.push(p);
    if (!fxRunning) { fxRunning = true; regRaf(tickFx); }
  };
  const burstFx = (x, y, n = 42, col) => {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * 6.2832;
      const sp = 2 + Math.random() * 5;
      pushFx({
        kind: Math.random() < 0.45 ? 'rect' : 'dot',
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.5,
        g: 0.11, decay: 0.955, drift: (Math.random() - 0.5) * 0.3,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25,
        size: 4 + Math.random() * 5,
        color: col && Math.random() < 0.55 ? col : pick(PALETTE),
        life: 60 + Math.random() * 40, alpha: 1
      });
    }
  };
  const rainConfetti = (durMs = 3600) => {
    const endAt = Date.now() + durMs;
    const iv = setInterval(() => {
      if (destroyed || Date.now() > endAt) { clearInterval(iv); return; }
      for (let i = 0; i < 4; i++) {
        pushFx({
          kind: 'rect', x: Math.random() * fxW, y: -12,
          vx: (Math.random() - 0.5) * 1.4, vy: 1.4 + Math.random() * 2,
          g: 0.045, decay: 0.995, drift: (Math.random() - 0.5) * 0.7,
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.22,
          size: 5 + Math.random() * 5, color: pick(PALETTE), life: 220, alpha: 1
        });
      }
    }, 130);
    intervals.push(iv);
  };
  const launchRocket = () => {
    const x = fxW * (0.18 + Math.random() * 0.64);
    pushFx({
      kind: 'rocket', x, y: fxH + 8, vx: (Math.random() - 0.5) * 1.1,
      vy: -(9 + Math.random() * 3.2), g: 0.14, decay: 0.992, rot: 0,
      size: 2.4, color: pick(PALETTE), targetY: fxH * (0.16 + Math.random() * 0.22),
      burstN: 52, life: 280, alpha: 1
    });
  };
  const tickFx = () => {
    fxRunning = false;
    if (destroyed) return;
    fxCtx.clearRect(0, 0, fxW, fxH);
    const prev = fxParts;
    fxParts = [];
    for (const a of prev) {
      a.vx *= a.decay; a.vy *= a.decay; a.vy += a.g;
      a.x += a.vx + (a.drift || 0); a.y += a.vy; a.rot += a.vr || 0; a.life--;
      if (a.kind === 'rocket') {
        if (Math.random() < 0.5) {
          fxParts.push({ kind: 'dot', x: a.x, y: a.y, vx: (Math.random() - 0.5) * 0.4, vy: 0.4, g: 0.01, decay: 0.96, rot: 0, size: 1.6, color: '#F3E3C3', life: 18, alpha: 1 });
        }
        if (a.vy >= -0.8 || a.y < a.targetY) {
          burstFx(a.x, a.y, a.burstN, a.color);
          sfx.boom();
          continue;
        }
      }
      if (a.life <= 0 || a.y > fxH + 30) continue;
      a.alpha = Math.min(1, a.life / 26);
      fxCtx.globalAlpha = Math.max(0, a.alpha);
      fxCtx.fillStyle = a.color;
      if (a.kind === 'rect') {
        fxCtx.save(); fxCtx.translate(a.x, a.y); fxCtx.rotate(a.rot);
        fxCtx.fillRect(-a.size / 2, -a.size / 4, a.size, a.size / 2);
        fxCtx.restore();
      } else {
        fxCtx.beginPath(); fxCtx.arc(a.x, a.y, a.size, 0, 6.2832); fxCtx.fill();
      }
      fxParts.push(a);
    }
    fxCtx.globalAlpha = 1;
    if (fxParts.length) { fxRunning = true; regRaf(tickFx); }
  };
  resizeFx();

  // ---------- Scene 1B: Procedural Blossom Heart Tree Canvas ----------
  const treeCv = q('.oml-tree-canvas');
  const treeCtx = treeCv.getContext('2d');
  const treeWishEl = q('.oml-tree-wish');
  const treeTapEl = q('.oml-tree-tap');

  const treeCtrl = (() => {
    const PETAL_COLS = [
      { c0: '#ffe1ec', c1: '#ff80aa' },
      { c0: '#ffd0e0', c1: '#f4577f' },
      { c0: '#ffc4d2', c1: '#e23b67' },
      { c0: '#ffd9c4', c1: '#ff8a5b' },
      { c0: '#ffeec2', c1: '#f6b13e' },
      { c0: '#ffd2e6', c1: '#e84d9a' }
    ];
    const T = { trunkStart: 0.1, branchSpan: 1.8, bloomT0: 1.25, bloomSpan: 2, petalT0: 2.45, noteStart: 0.45, done: 4.6 };
    const SPRITE_SZ = 156;
    let running = false;
    let t0 = 0; let last = 0; let lastDrop = 0;
    let W = 0; let H = 0; let cx = 0; let cy = 0; let rx = 0; let ry = 0; let groundY = 0;
    let branches = []; let canopy = []; let falling = []; let landed = []; let bok = []; let fg = []; let glints = [];
    let heartPoly = null; let bgGrad = null; let haloGrad = null; let groundGrad = null;
    let sprites = { crisp: [], soft: [] }; let bokSprites = []; let glintSprite = null;

    const shadeHex = (hex, d) => {
      const n = parseInt(hex.slice(1), 16);
      return `rgb(${clamp((n >> 16) + d, 0, 255) | 0},${clamp(((n >> 8) & 255) + d, 0, 255) | 0},${clamp((n & 255) + d, 0, 255) | 0})`;
    };
    const heartPath = (c, x, y, w, h) => {
      c.beginPath();
      c.moveTo(x, y + h * 0.28);
      c.bezierCurveTo(x, y, x - w * 0.5, y, x - w * 0.5, y + h * 0.28);
      c.bezierCurveTo(x - w * 0.5, y + h * 0.6, x - w * 0.16, y + h * 0.8, x, y + h);
      c.bezierCurveTo(x + w * 0.16, y + h * 0.8, x + w * 0.5, y + h * 0.6, x + w * 0.5, y + h * 0.28);
      c.bezierCurveTo(x + w * 0.5, y, x, y, x, y + h * 0.28);
      c.closePath();
    };
    const mkPetal = (pal, soft) => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = SPRITE_SZ;
      const c = cv.getContext('2d');
      const pw = SPRITE_SZ * 0.62; const ph = SPRITE_SZ * 0.58; const px = SPRITE_SZ / 2; const py = SPRITE_SZ * 0.17;
      c.save(); c.shadowColor = 'rgba(150,38,72,0.32)'; c.shadowBlur = SPRITE_SZ * 0.085; c.shadowOffsetY = SPRITE_SZ * 0.05;
      c.fillStyle = pal.c1; heartPath(c, px, py, pw, ph); c.fill(); c.restore();
      const rg = c.createRadialGradient(px - pw * 0.2, py + ph * 0.2, ph * 0.04, px, py + ph * 0.42, ph * 0.92);
      rg.addColorStop(0, pal.c0); rg.addColorStop(0.55, pal.c1); rg.addColorStop(1, shadeHex(pal.c1, -26));
      heartPath(c, px, py, pw, ph); c.fillStyle = rg; c.fill();
      c.save(); heartPath(c, px, py, pw, ph); c.clip();
      const lg = c.createLinearGradient(0, py, 0, py + ph);
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.65, 'rgba(110,16,46,0)'); lg.addColorStop(1, 'rgba(110,16,46,0.26)');
      c.fillStyle = lg; c.fillRect(0, 0, SPRITE_SZ, SPRITE_SZ);
      c.globalAlpha = 0.55; c.fillStyle = '#ffffff'; c.beginPath();
      c.ellipse(px - pw * 0.15, py + ph * 0.24, pw * 0.17, ph * 0.11, -0.5, 0, Math.PI * 2); c.fill(); c.restore();
      if (!soft) return cv;
      const scv = document.createElement('canvas');
      scv.width = scv.height = SPRITE_SZ;
      const sc = scv.getContext('2d');
      sc.filter = 'blur(2.5px)'; sc.drawImage(cv, 0, 0); sc.filter = 'none';
      sc.globalCompositeOperation = 'source-atop'; sc.globalAlpha = 0.42; sc.fillStyle = '#fff3ea'; sc.fillRect(0, 0, SPRITE_SZ, SPRITE_SZ);
      return scv;
    };
    const mkBok = (rgb) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const c = cv.getContext('2d'); const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, `rgba(${rgb},0.9)`); g.addColorStop(0.45, `rgba(${rgb},0.22)`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(0, 0, 128, 128); return cv;
    };
    const mkGlint = () => {
      const sz = 64; const cv = document.createElement('canvas'); cv.width = cv.height = sz;
      const c = cv.getContext('2d'); const p = sz / 2;
      const g = c.createRadialGradient(p, p, 0, p, p, p);
      g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.25, 'rgba(255,236,200,0.5)'); g.addColorStop(1, 'rgba(255,236,200,0)');
      c.fillStyle = g; c.beginPath(); c.arc(p, p, p, 0, 6.2832); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.95)'; c.translate(p, p);
      for (let k = 0; k < 2; k++) {
        c.beginPath(); c.moveTo(0, -p); c.quadraticCurveTo(0, 0, p, 0); c.quadraticCurveTo(0, 0, 0, p);
        c.quadraticCurveTo(0, 0, -p, 0); c.quadraticCurveTo(0, 0, 0, -p); c.fill();
        c.rotate(Math.PI / 4); c.scale(0.5, 0.5);
      }
      return cv;
    };
    const initAssets = () => {
      if (glintSprite) return;
      sprites = { crisp: PETAL_COLS.map((p) => mkPetal(p, false)), soft: PETAL_COLS.map((p) => mkPetal(p, true)) };
      bokSprites = [mkBok('255,224,188'), mkBok('255,196,214'), mkBok('255,238,210')];
      glintSprite = mkGlint();
    };

    const buildHeartPoly = () => {
      const pts = []; let minX = 1e9; let maxX = -1e9; let minY = 1e9; let maxY = -1e9;
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(a), 3);
        const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        pts.push([x, y]);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      const mx = (minX + maxX) / 2; const my = (minY + maxY) / 2;
      const sx = (maxX - minX) / 2; const sy = (maxY - minY) / 2;
      heartPoly = pts.map((w) => [(w[0] - mx) / sx, (w[1] - my) / sy]);
    };
    const inHeart = (nx, ny) => {
      let inside = false;
      for (let i = 0, j = heartPoly.length - 1; i < heartPoly.length; j = i++) {
        const xi = heartPoly[i][0]; const yi = heartPoly[i][1];
        const xj = heartPoly[j][0]; const yj = heartPoly[j][1];
        if ((yi > ny) !== (yj > ny) && nx < ((xj - xi) * (ny - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    const easeOutCubic = (v) => 1 - Math.pow(1 - v, 3);
    const easeBack = (v) => { const f = 1.70158; const u = f + 1; return 1 + u * Math.pow(v - 1, 3) + f * Math.pow(v - 1, 2); };

    const layoutScene = () => {
      branches = []; canopy = []; falling = []; landed = []; glints = []; bok = []; fg = [];
      buildHeartPoly();
      const wide = W / H > 1.2;
      cx = W * (wide ? 0.57 : 0.5);
      cy = H * (wide ? 0.37 : 0.38);
      ry = Math.min(H * 0.33, W * 0.34);
      rx = ry * 1.16;
      groundY = H * 0.93;

      bgGrad = treeCtx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#fff3e9'); bgGrad.addColorStop(0.46, '#ffe7d6');
      bgGrad.addColorStop(0.78, '#fcd9c4'); bgGrad.addColorStop(1, '#f3c4b5');

      haloGrad = treeCtx.createRadialGradient(cx, cy, ry * 0.1, cx, cy, ry * 1.55);
      haloGrad.addColorStop(0, 'rgba(255,219,170,0.6)'); haloGrad.addColorStop(0.5, 'rgba(255,170,150,0.2)'); haloGrad.addColorStop(1, 'rgba(255,170,150,0)');

      groundGrad = treeCtx.createRadialGradient(cx, H * 1.02, ry * 0.2, cx, H * 1.02, ry * 1.6);
      groundGrad.addColorStop(0, 'rgba(255,205,165,0.5)'); groundGrad.addColorStop(1, 'rgba(255,205,165,0)');

      for (let i = 0; i < 11; i++) {
        bok.push({ x: rand(0, W), y: rand(0, H), r: rand(W * 0.05, W * 0.17), vy: rand(-6, -16), drift: rand(-0.3, 0.3), phase: rand(0, 6.28), alpha: rand(0.05, 0.13), sprite: pick(bokSprites) });
      }
      for (let i = 0; i < 16; i++) {
        const dp = Math.random();
        fg.push({
          x: rand(0, W), y: rand(-H * 0.1, H * 1.1), depth: dp, idx: Math.random() * PETAL_COLS.length | 0,
          box: lerp(Math.min(W, H) * 0.025, Math.min(W, H) * 0.075, dp),
          vy: lerp(7, 20, dp), sway: rand(8, 22), phase: rand(0, 6.28),
          rot: rand(-0.4, 0.4), vrot: rand(-0.5, 0.5), baseA: lerp(0.16, 0.5, dp), soft: dp < 0.45
        });
      }

      const bark = (x1, y1, x2, y2, depth) => {
        const g = treeCtx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, `hsl(348 26% ${26 + depth * 3}%)`);
        g.addColorStop(1, `hsl(346 24% ${40 + depth * 5}%)`);
        return g;
      };
      const inside = (x, y, s = 0.9) => inHeart((x - cx) / (rx * s), (cy - y) / (ry * s));
      const addSeg = (x, y, ang, len, w0, depth, start) => {
        let ex = x + Math.cos(ang) * len; let ey = y + Math.sin(ang) * len; let clipped = false;
        if (!inside(ex, ey)) {
          let lo = 0; let hi = 1;
          for (let s = 0; s < 12; s++) {
            const mid = (lo + hi) / 2;
            if (inside(x + Math.cos(ang) * len * mid, y + Math.sin(ang) * len * mid)) lo = mid;
            else hi = mid;
          }
          ex = x + Math.cos(ang) * len * lo; ey = y + Math.sin(ang) * len * lo; clipped = true;
        }
        const mx = (x + ex) / 2; const my = (y + ey) / 2;
        const p = ang + Math.PI / 2; const curv = rand(-1, 1) * len * 0.12; const w1 = w0 * 0.66;
        branches.push({ x1: x, y1: y, cx: mx + Math.cos(p) * curv, cy: my + Math.sin(p) * curv, x2: ex, y2: ey, w0, w1, t0: start, dur: Math.max(0.14, 0.32 - depth * 0.03), depth, grad: bark(x, y, ex, ey, depth) });
        return { ex, ey, w1, clipped };
      };
      const grow = (x, y, ang, len, w, depth, start) => {
        const r = addSeg(x, y, ang, len, w, depth, start);
        if (r.clipped || depth >= 6 || len < ry * 0.06) return;
        const nextT = start + (0.32 - depth * 0.03) * 0.6;
        const n = Math.random() < 0.55 ? 2 : 3;
        for (let i = 0; i < n; i++) {
          const sp = 0.6 * (i - (n - 1) / 2) + rand(-0.22, 0.22);
          grow(r.ex, r.ey, ang + sp - 0.06 + rand(-0.05, 0.05), len * rand(0.74, 0.84), r.w1, depth + 1, nextT + i * 0.03);
        }
      };

      const topTrunk = cy + ry * 0.62;
      const baseW = Math.max(9, W * 0.024);
      addSeg(cx, H, -Math.PI / 2, H - topTrunk, baseW, 0, T.trunkStart);
      branches[0].dur = 0.55;
      for (let i = 0; i < 3; i++) {
        grow(cx, topTrunk, -Math.PI / 2 + 0.62 * (i - 1) + rand(-0.12, 0.12), ry * 0.6, baseW * 0.7, 1, T.trunkStart + 0.36 + i * 0.05);
      }
      const maxEnd = branches.reduce((m, b) => Math.max(m, b.t0 + b.dur), 0);
      const scale = (T.branchSpan - T.trunkStart) / (maxEnd - T.trunkStart);
      for (const b of branches) b.t0 = T.trunkStart + (b.t0 - T.trunkStart) * scale;

      const petalCount = Math.round(clamp(rx * ry / 56, 240, 420));
      const petalSz = clamp(Math.min(W, H) * 0.115, 30, 70);
      let tries = 0;
      while (canopy.length < petalCount && tries < petalCount * 50) {
        tries++;
        const nx = rand(-1.06, 1.06); const ny = rand(-1.06, 1.06);
        if (inHeart(nx, ny)) {
          const dist = clamp01(Math.hypot(nx, ny + 1) / 2.4);
          const soft = Math.random() < 0.42;
          canopy.push({
            x: cx + nx * rx, y: cy - ny * ry, idx: Math.random() * PETAL_COLS.length | 0, soft,
            box: petalSz * (soft ? rand(0.6, 0.85) : rand(0.78, 1.12)),
            rot: rand(-0.55, 0.55), sway: rand(0, 6.28), t0: T.bloomT0 + dist * (T.bloomSpan * 0.82) + rand(0, T.bloomSpan * 0.18)
          });
        }
      }
      canopy.sort((a, b) => (a.soft === b.soft ? a.y - b.y : a.soft ? -1 : 1));
    };

    const drawSpr = (img, x, y, box, rot, alpha) => {
      treeCtx.save();
      treeCtx.translate(x, y);
      if (rot) treeCtx.rotate(rot);
      treeCtx.globalAlpha = alpha;
      treeCtx.drawImage(img, -box * 0.5, -box * 0.47, box, box);
      treeCtx.restore();
    };

    const bzPt = (b, t) => {
      const m = 1 - t;
      return { x: m * m * b.x1 + 2 * m * t * b.cx + t * t * b.x2, y: m * m * b.y1 + 2 * m * t * b.cy + t * t * b.y2 };
    };

    const frame = (now) => {
      if (!running || destroyed) return;
      if (!t0) { t0 = now; last = now; }
      const t = (now - t0) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const bp = clamp01((t - T.bloomT0) / T.bloomSpan);

      // Sky
      treeCtx.globalAlpha = 1; treeCtx.fillStyle = bgGrad; treeCtx.fillRect(0, 0, W, H);
      treeCtx.save(); treeCtx.globalCompositeOperation = 'lighter'; treeCtx.fillStyle = groundGrad; treeCtx.fillRect(0, 0, W, H); treeCtx.restore();

      // God-rays
      if (bp > 0) {
        treeCtx.save(); treeCtx.globalCompositeOperation = 'lighter';
        const rayX = cx; const rayY = cy - ry * 0.35; const rayR = Math.hypot(W, H) * 1.1;
        const rot = Math.sin(t * 0.07) * 0.18;
        for (let k = 0; k < 9; k++) {
          const mid = -Math.PI / 2 + rot + (k - 4) * 0.2;
          const half = 0.035 + 0.02 * (0.5 + 0.5 * Math.sin(t * 0.5 + k * 1.7));
          const rg = treeCtx.createLinearGradient(rayX, rayY, rayX + Math.cos(mid) * rayR, rayY + Math.sin(mid) * rayR);
          rg.addColorStop(0, `rgba(255,232,190,${0.1 * bp})`); rg.addColorStop(0.5, `rgba(255,214,170,${0.05 * bp})`); rg.addColorStop(1, 'rgba(255,214,170,0)');
          treeCtx.fillStyle = rg; treeCtx.beginPath(); treeCtx.moveTo(rayX, rayY);
          treeCtx.lineTo(rayX + Math.cos(mid - half) * rayR, rayY + Math.sin(mid - half) * rayR);
          treeCtx.lineTo(rayX + Math.cos(mid + half) * rayR, rayY + Math.sin(mid + half) * rayR);
          treeCtx.closePath(); treeCtx.fill();
        }
        treeCtx.restore();
      }

      // Canopy Halo
      const ha = clamp01((t - T.bloomT0) / (T.bloomSpan * 0.9));
      if (ha > 0) {
        treeCtx.save(); treeCtx.globalAlpha = ha; treeCtx.globalCompositeOperation = 'lighter';
        treeCtx.fillStyle = haloGrad; treeCtx.fillRect(0, 0, W, H); treeCtx.restore();
      }

      // Bokeh
      treeCtx.save(); treeCtx.globalCompositeOperation = 'lighter';
      for (const b of bok) {
        b.y += b.vy * dt; b.x += Math.sin(t * 0.3 + b.phase) * b.drift;
        if (b.y < -b.r) { b.y = H + b.r; b.x = rand(0, W); }
        treeCtx.globalAlpha = b.alpha; treeCtx.drawImage(b.sprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      treeCtx.restore();

      // Back foreground petals
      const fp = clamp01((t - 0.2) / 1.4);
      if (fp > 0) {
        for (const p of fg) {
          if (p.depth < 0.6) {
            p.y -= p.vy * dt; p.x += Math.sin(t * 0.5 + p.phase) * p.sway * dt; p.rot += p.vrot * dt;
            if (p.y < -p.box) { p.y = H + p.box; p.x = rand(0, W); }
            drawSpr((p.soft ? sprites.soft : sprites.crisp)[p.idx], p.x, p.y, p.box, p.rot, p.baseA * fp);
          }
        }
      }

      // Branches
      treeCtx.lineCap = 'round'; treeCtx.lineJoin = 'round';
      for (const b of branches) {
        const u = clamp01((t - b.t0) / b.dur);
        if (u <= 0) continue;
        const e = easeOutCubic(u);
        treeCtx.strokeStyle = b.grad;
        const steps = Math.max(1, Math.ceil(12 * e));
        let prev = bzPt(b, 0);
        for (let s = 1; s <= steps; s++) {
          const sv = Math.min(e, s / 12);
          const nx = bzPt(b, sv);
          treeCtx.lineWidth = lerp(b.w0, b.w1, sv);
          treeCtx.beginPath(); treeCtx.moveTo(prev.x, prev.y); treeCtx.lineTo(nx.x, nx.y); treeCtx.stroke();
          prev = nx;
        }
      }

      // Blossoming Canopy Petals
      const breathe = 1 + Math.sin(t * 0.8) * 0.012;
      for (const c of canopy) {
        const u = clamp01((t - c.t0) / 0.6);
        if (u <= 0) continue;
        const sc = Math.max(0, easeBack(u));
        let a = clamp01(u * 1.7); if (c.soft) a *= 0.8;
        const swayP = clamp01((t - c.t0 - 0.6) / 0.7);
        const sw = swayP * Math.sin(t * 1.5 + c.sway) * (c.box * 0.05);
        const dropOffset = (1 - easeOutCubic(u)) * c.box * 0.45;
        drawSpr((c.soft ? sprites.soft : sprites.crisp)[c.idx], cx + (c.x - cx) * breathe + sw, cy + (c.y - cy) * breathe - dropOffset, c.box * sc, c.rot + sw * 0.012, a);
      }

      // Twinkle star glints
      if (t > T.bloomT0 + T.bloomSpan * 0.45 && glints.length < 9 && Math.random() < 0.5 && canopy.length) {
        const pt = pick(canopy);
        glints.push({ x: pt.x, y: pt.y, size: rand(0.6, 1.3) * (Math.min(W, H) * 0.05), age: 0, life: rand(0.7, 1.2), rot: rand(0, 6.28) });
      }
      treeCtx.save(); treeCtx.globalCompositeOperation = 'lighter';
      for (let i = glints.length - 1; i >= 0; i--) {
        const g = glints[i]; g.age += dt;
        const u = g.age / g.life;
        if (u >= 1) { glints.splice(i, 1); continue; }
        const a = Math.sin(u * Math.PI);
        drawSpr(glintSprite, g.x, g.y, g.size * (0.6 + 0.4 * a), g.rot + u * 1.2, a);
      }
      treeCtx.restore();

      // Falling Petals + Ground Accumulation
      if (t > T.petalT0 && now - lastDrop > 150 && canopy.length) {
        for (let k = 0; k < 2; k++) {
          const p = pick(canopy);
          falling.push({ x: p.x + rand(-8, 8), y: p.y + rand(-8, 8), vy: rand(14, 30), vx: rand(-8, 8), sway: rand(0.6, 1.4), phase: rand(0, 6.28), box: p.box * rand(0.34, 0.6), idx: p.idx, rot: rand(0, 6.28), vrot: rand(-1.4, 1.4), age: 0, land: groundY + rand(-6, H * 0.05) });
        }
        lastDrop = now;
      }
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.age += dt; f.vy += 8 * dt;
        f.x += (f.vx + Math.sin(t * f.sway + f.phase) * 16) * dt;
        f.y += f.vy * dt; f.rot += f.vrot * dt;
        if (f.y >= f.land) {
          landed.push({ x: clamp(f.x, 6, W - 6), y: f.land, box: f.box, idx: f.idx, rot: f.rot, a: rand(0.7, 0.95) });
          if (landed.length > 85) landed.shift();
          falling.splice(i, 1); continue;
        }
        drawSpr(sprites.crisp[f.idx], f.x, f.y, f.box, f.rot, f.age < 0.3 ? f.age / 0.3 : 1);
      }
      for (const l of landed) drawSpr(sprites.crisp[l.idx], l.x, l.y, l.box, l.rot, l.a);

      // Front petals
      if (fp > 0) {
        for (const p of fg) {
          if (p.depth >= 0.6) {
            p.y -= p.vy * dt; p.x += Math.sin(t * 0.5 + p.phase) * p.sway * dt; p.rot += p.vrot * dt;
            if (p.y < -p.box) { p.y = H + p.box; p.x = rand(0, W); }
            drawSpr((p.soft ? sprites.soft : sprites.crisp)[p.idx], p.x, p.y, p.box, p.rot, p.baseA * fp);
          }
        }
      }

      treeWishEl.classList.toggle('is-in', t >= T.noteStart);
      if (t >= 3) treeTapEl.classList.add('is-in');
      regRaf(frame);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = treeCv.clientWidth || root.clientWidth || 380;
      H = treeCv.clientHeight || root.clientHeight || 680;
      treeCv.width = Math.max(1, Math.round(W * dpr));
      treeCv.height = Math.max(1, Math.round(H * dpr));
      treeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initAssets();
      layoutScene();
    };

    return {
      start() {
        this.stop();
        running = true; t0 = 0; last = 0; lastDrop = 0;
        treeWishEl.classList.remove('is-in');
        treeTapEl.classList.remove('is-in');
        resize();
        regRaf(frame);
      },
      stop() { running = false; },
      resize
    };
  })();

  // ---------- Scene 1A: Cupid Bow & Arrow + Crimson Typography Film ----------
  const heroEl = q('.oml-film-hero');
  const motesEl = q('.oml-film-motes');
  const eyebrowEl = q('.oml-film-eyebrow');
  const hintEl = q('.oml-film-hint');
  const targetEl = q('.oml-film-target');
  const heartEl = q('.oml-film-targetheart');
  const glowEl = q('.oml-film-heartglow');
  const aimEl = q('.oml-film-aim');
  const archeryEl = q('.oml-film-archery');
  const bowEl = q('.oml-film-bow');
  const arrowEl = q('.oml-film-arrow');
  const strL = q('.js-str-l');
  const strR = q('.js-str-r');
  const serving = q('.js-serving');
  const floodEl = q('.oml-film-flood');
  const fieldEl = q('.oml-film-field');
  const cameraEl = q('.oml-film-camera');
  const gridEl = q('.oml-film-fgrid');
  const keyebrowEl = q('.oml-film-keyebrow');
  const ksubEl = q('.oml-film-ksub');
  const barTop = q('.oml-film-bar-top');
  const barBot = q('.oml-film-bar-bot');
  const ulinePath = q('.js-uline-path');
  const bloomEl = q('.oml-film-bloom');
  const tipEl = q('.js-arrow-tip');

  const splitChars = (el) => {
    const chars = Array.from(el.textContent || '');
    el.textContent = '';
    return chars.map((ch) => {
      const sp = document.createElement('span');
      sp.className = 'oml-film-hlch';
      sp.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(sp);
      return sp;
    });
  };
  const chars1 = splitChars(q('.js-wline1'));
  const chars2 = splitChars(q('.js-wline2'));
  const allChars = chars1.concat(chars2);

  const bowCtrl = (() => {
    const REST_NOCK = 96;
    const nockObj = { val: REST_NOCK };
    let fired = false; let dragging = false; let canNext = false; let active = false;
    let sceneW = 0; let sceneH = 0; let bowScale = 1; let arrowRestX = 0; let arrowRestY = 0;
    let maxPull = 120; let pull = 0; let dirX = 0; let dirY = 1;
    let downX = 0; let downY = 0; let startPull = 0; let movedDist = 0;
    let beatTl = null; let mainTl = null; let autoTimer = 0;

    const updateString = () => {
      strL.setAttribute('y2', nockObj.val);
      strR.setAttribute('y2', nockObj.val);
      serving.setAttribute('cy', nockObj.val);
    };

    const setPull = (d) => {
      pull = clamp(d, 0, maxPull);
      gsap.set(arrowEl, { x: arrowRestX, y: arrowRestY + pull });
      nockObj.val = REST_NOCK + pull / bowScale;
      updateString();
      gsap.set(aimEl, { opacity: 0.55 * (pull / maxPull) });
    };

    const relOffset = (el, baseRect) => {
      const r = el.getBoundingClientRect();
      return { left: r.left - baseRect.left, top: r.top - baseRect.top, width: r.width, height: r.height };
    };

    const layout = () => {
      const r = root.getBoundingClientRect();
      sceneW = r.width || 380; sceneH = r.height || 680;
      const bx = sceneW * 0.24; const by = sceneH * 0.76;
      const tx = sceneW * 0.5; const ty = sceneH * 0.33;
      const ang = Math.atan2(tx - bx, by - ty);
      dirX = -Math.sin(ang); dirY = Math.cos(ang);
      nockObj.val = REST_NOCK; updateString();

      gsap.set(archeryEl, { rotation: 0, scale: 1, x: 0, y: 0 });
      archeryEl.style.left = '0px'; archeryEl.style.top = '0px';
      gsap.set(arrowEl, { x: 0, y: 0 });

      const ar = relOffset(archeryEl, r);
      const br = relOffset(bowEl, r);
      const sr = relOffset(serving, r);
      const aw = relOffset(arrowEl, r);
      bowScale = (br.width || 120) / 460;

      const pivX = br.left - ar.left + 0.5 * br.width;
      const pivY = br.top - ar.top + (240 / 300) * br.height;
      const servX = sr.left - ar.left + 0.5 * sr.width;
      const servY = sr.top - ar.top + 0.5 * sr.height;

      arrowRestX = servX - (aw.left - ar.left + 0.5 * aw.width);
      arrowRestY = servY - (aw.top - ar.top + (205 / 220) * aw.height);
      archeryEl.style.left = `${bx - pivX}px`;
      archeryEl.style.top = `${by - pivY}px`;
      gsap.set(archeryEl, { transformOrigin: `${pivX}px ${pivY}px`, rotation: (ang * 180) / Math.PI });
      gsap.set(arrowEl, { x: arrowRestX, y: arrowRestY });
      maxPull = Math.min(br.height * 0.72, sceneH * 0.16, 128);
      pull = 0;
    };

    const spawnBurstHearts = () => {
      const tr = targetEl.getBoundingClientRect();
      const hr = heroEl.getBoundingClientRect();
      const cx = tr.left - hr.left + tr.width / 2;
      const cy = tr.top - hr.top + tr.height * 0.42;
      const cols = ['#ff6f97', '#ffb14e', '#ff8fae', '#ffd36a', '#e23b67'];
      for (let i = 0; i < 12; i++) {
        const isHeart = i < 8;
        const sp = document.createElement('span');
        sp.className = 'oml-film-burst';
        const sz = isHeart ? rand(12, 22) : rand(4, 8);
        sp.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:${sz}px;height:${sz}px;margin:${-sz / 2}px 0 0 ${-sz / 2}px;pointer-events:none;z-index:4;`;
        if (isHeart) {
          sp.innerHTML = `<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 20C5.5 15 1.5 11.4 1.5 6.9 1.5 3.6 4 1.5 7 1.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3 0 5.5 2.1 5.5 5.4C23.5 11.4 19.5 15 12 20Z" fill="${pick(cols)}"/></svg>`;
        } else {
          sp.style.borderRadius = '50%';
          sp.style.background = 'radial-gradient(circle,#fff,rgba(255,210,150,0) 70%)';
        }
        heroEl.appendChild(sp);
        const ang = rand(-Math.PI, 0); const dist = rand(isHeart ? 70 : 40, isHeart ? 180 : 120);
        gsap.to(sp, { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - rand(10, 50), rotation: rand(-120, 120), scale: isHeart ? rand(0.7, 1.2) : rand(0.4, 1), duration: rand(0.7, 1.15), ease: 'power2.out' });
        gsap.to(sp, { opacity: 0, duration: 0.5, delay: rand(0.35, 0.6), ease: 'power1.in', onComplete: () => sp.remove() });
      }
    };

    const fireArrow = () => {
      if (fired || !active) return;
      fired = true; dragging = false;
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = 0; }
      if (beatTl) { beatTl.kill(); beatTl = null; }
      gsap.set(heartEl, { scale: 1 });

      const r = root.getBoundingClientRect();
      const tPos = tipEl.getBoundingClientRect();
      const sPos = targetEl.getBoundingClientRect();
      const dist = Math.hypot((sPos.left + sPos.width / 2 - r.left) - (tPos.left + tPos.width / 2 - r.left), (sPos.top + sPos.height / 2 - r.top) - (tPos.top + tPos.height / 2 - r.top));
      const tx = sPos.left + sPos.width / 2 - r.left;
      const ty = sPos.top + sPos.height / 2 - r.top;
      const fallPx = Math.min(sceneH * 0.26, sceneH - ty - sPos.height * 0.4);
      const fy = ty + fallPx;
      const floodSc = (Math.hypot(Math.max(tx, sceneW - tx), Math.max(fy, sceneH - fy)) * 1.12) / 70;
      const bloomSc = (Math.hypot(sceneW / 2, sceneH / 2) * 1.2) / 30;

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          if (destroyed || !active) return;
          gsap.set(fieldEl, { autoAlpha: 0 });
          canNext = true;
          treeCtrl.start();
          gsap.to(bloomEl, { autoAlpha: 0, duration: 1.15, ease: 'power2.out' });
          setSceneT(() => { if (curScene === 'tree') goNext(); }, 8600);
        }
      });

      tl.set(targetEl, { y: 0, scaleX: 1, scaleY: 1, opacity: 1 })
        .set(arrowEl, { opacity: 1, x: arrowRestX, y: arrowRestY + pull, scaleY: 1 })
        .set([floodEl, bloomEl], { autoAlpha: 0, scale: 0.001, x: 0, y: 0 })
        .set(floodEl, { x: tx - sceneW / 2, y: fy - sceneH / 2 })
        .set(fieldEl, { autoAlpha: 0 })
        .set(qa('.oml-film-blob'), { opacity: 0 })
        .set(cameraEl, { scale: 1, yPercent: 0 })
        .set(gridEl, { xPercent: 0, yPercent: 0 })
        .set(barTop, { yPercent: -100 })
        .set(barBot, { yPercent: 100 })
        .set(keyebrowEl, { opacity: 0, y: 12 })
        .set(ksubEl, { opacity: 0, y: 12 })
        .set(allChars, { transformPerspective: 620, transformOrigin: '50% 100%', yPercent: 135, rotationX: -82 })
        .set(ulinePath, { drawn: 0 });

      tl.fromTo(nockObj, { val: REST_NOCK + pull / bowScale }, { val: REST_NOCK, duration: 0.5, ease: 'elastic.out(1,0.34)', onUpdate: updateString }, 0)
        .to(arrowEl, { y: arrowRestY + pull - dist, duration: 0.26, ease: 'power2.in' }, 0)
        .to(arrowEl, { scaleY: 1.16, duration: 0.14, ease: 'power2.in' }, 0)
        .to(arrowEl, { scaleY: 1, duration: 0.1, ease: 'power1.out' }, 0.16)
        .to(aimEl, { opacity: 0, duration: 0.18 }, 0)
        .to([eyebrowEl, hintEl], { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0)
        .add(() => { startBgm(); sfx.chime(); haptic([16, 40]); }, 0.26)
        .add(spawnBurstHearts, 0.26)
        .to(targetEl, { x: 7, y: -9, duration: 0.06, ease: 'power2.out' }, 0.26)
        .to(targetEl, { x: 0, y: 0, duration: 0.32, ease: 'power2.out' }, 0.32)
        .to(targetEl, { scale: 1.14, duration: 0.06, ease: 'power2.out' }, 0.26)
        .to(targetEl, { scale: 1, duration: 0.26, ease: 'power2.inOut' }, 0.32)
        .to(arrowEl, { rotation: '+=4', duration: 0.05, yoyo: true, repeat: 4, ease: 'sine.inOut' }, 0.27)
        .set(arrowEl, { rotation: 0 }, 0.52)
        .to(arrowEl, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.56)
        .to(targetEl, { y: fallPx, scaleX: 0.84, scaleY: 1.3, duration: 0.34, ease: 'power1.in' }, 0.64)
        .to(targetEl, { scaleX: 1.4, scaleY: 0.6, duration: 0.07, ease: 'power2.out' }, 0.98)
        .set(floodEl, { autoAlpha: 1 }, 1)
        .fromTo(floodEl, { scale: 0.02 }, { scale: floodSc, duration: 0.34, ease: 'power2.in' }, 1)
        .to(targetEl, { opacity: 0, duration: 0.12, ease: 'power1.out' }, 1.06)
        .set(fieldEl, { autoAlpha: 1 }, 1.32)
        .set(heroEl, { autoAlpha: 0 }, 1.33)
        .to(qa('.oml-film-blob'), { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.34)
        .set(floodEl, { autoAlpha: 0 }, 1.36)
        .fromTo(cameraEl, { scale: 1, yPercent: 0 }, { scale: 1.07, yPercent: -1.3, duration: 2.6, ease: 'none' }, 1.38)
        .fromTo(gridEl, { xPercent: 0, yPercent: 0 }, { xPercent: -1.5, yPercent: -1, duration: 2.6, ease: 'none' }, 1.38)
        .to(barTop, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 1.5)
        .to(barBot, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 1.5)
        .to(keyebrowEl, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 1.54)
        .to(chars1, { yPercent: 0, rotationX: 0, duration: 0.55, ease: 'power3.out', stagger: 0.033 }, 1.68)
        .to(chars2, { yPercent: 0, rotationX: 0, duration: 0.55, ease: 'power3.out', stagger: 0.033 }, 2.06)
        .to(ulinePath, { drawn: 1, duration: 0.45, ease: 'power2.inOut' }, 2.54)
        .to(ksubEl, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 2.74)
        .to(barTop, { yPercent: -100, duration: 0.5, ease: 'power2.in' }, 3.32)
        .to(barBot, { yPercent: 100, duration: 0.5, ease: 'power2.in' }, 3.32)
        .set(bloomEl, { autoAlpha: 1 }, 3.42)
        .fromTo(bloomEl, { scale: 0.02 }, { scale: bloomSc, duration: 0.58, ease: 'power2.in' }, 3.42);

      mainTl = tl;
      tl.play(0);
    };

    const autoDraw = () => {
      if (fired || !active) return;
      const obj = { d: pull };
      gsap.to(obj, {
        d: maxPull * 0.94, duration: 0.62, ease: 'power2.inOut',
        onUpdate: () => setPull(obj.d),
        onComplete: () => gsap.delayedCall(0.16, fireArrow)
      });
    };

    const scheduleAuto = () => {
      if (autoTimer) clearTimeout(autoTimer);
      autoTimer = setTimeout(() => {
        autoTimer = 0;
        if (!active || fired) return;
        if (dragging) { scheduleAuto(); return; }
        autoDraw();
      }, 6500);
      sceneTimers.push(autoTimer);
    };

    // Wire bowstring drag events
    archeryEl.addEventListener('pointerdown', (e) => {
      if (fired || !active) return;
      dragging = true; movedDist = 0;
      try { archeryEl.setPointerCapture(e.pointerId); } catch {}
      downX = e.clientX; downY = e.clientY; startPull = pull;
      e.preventDefault();
    });
    archeryEl.addEventListener('pointermove', (e) => {
      if (!dragging || fired) return;
      movedDist = Math.max(movedDist, Math.hypot(e.clientX - downX, e.clientY - downY));
      setPull(startPull + (e.clientX - downX) * dirX + (e.clientY - downY) * dirY);
    });
    const onUp = () => {
      if (!dragging || fired) return;
      dragging = false;
      if (pull > maxPull * 0.24) {
        fireArrow();
      } else if (movedDist < 8) {
        autoDraw();
      } else {
        const obj = { d: pull };
        gsap.to(obj, { d: 0, duration: 0.55, ease: 'elastic.out(1,0.4)', onUpdate: () => setPull(obj.d) });
      }
    };
    archeryEl.addEventListener('pointerup', onUp);
    archeryEl.addEventListener('pointercancel', onUp);
    archeryEl.addEventListener('keydown', (e) => {
      if (!fired && active && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); autoDraw(); }
    });

    const spawnMotes = () => {
      motesEl.innerHTML = '';
      for (let i = 0; i < 12; i++) {
        const sp = document.createElement('span');
        sp.className = 'oml-film-mote';
        const sz = rand(4, 12);
        sp.style.width = sp.style.height = `${sz}px`;
        sp.style.left = `${rand(4, 96)}%`;
        sp.style.top = `${rand(10, 96)}%`;
        motesEl.appendChild(sp);
        gsap.set(sp, { opacity: rand(0.25, 0.7) });
        gsap.to(sp, { y: -rand(40, 140), x: rand(-30, 30), duration: rand(7, 14), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: -rand(0, 8) });
        gsap.to(sp, { opacity: rand(0.1, 0.5), duration: rand(2.5, 5), repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }
    };

    return {
      start() {
        active = true; fired = false; dragging = false; canNext = false;
        if (mainTl) { mainTl.kill(); mainTl = null; }
        if (beatTl) { beatTl.kill(); beatTl = null; }
        qa('.oml-film-burst').forEach((n) => n.remove());
        treeWishEl.classList.remove('is-in');
        treeTapEl.classList.remove('is-in');
        gsap.set([floodEl, bloomEl], { autoAlpha: 0, scale: 0.001 });
        gsap.set(fieldEl, { autoAlpha: 0 });
        gsap.set(heroEl, { autoAlpha: 1 });
        gsap.set(arrowEl, { opacity: 1, scaleY: 1, rotation: 0 });
        gsap.set(targetEl, { opacity: 1, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1 });
        spawnMotes();
        layout();
        setPull(0);

        gsap.set([eyebrowEl, hintEl], { opacity: 0, y: 14 });
        gsap.set(targetEl, { opacity: 0, y: 10, scaleX: 0.9, scaleY: 0.9 });
        gsap.set(archeryEl, { opacity: 0, scale: 0.85 });
        gsap.set(glowEl, { opacity: 0, scale: 1 });

        gsap.timeline({
          onComplete: () => {
            if (!active || fired) return;
            beatTl = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
            beatTl.to(heartEl, { scale: 1.07, duration: 0.13, ease: 'power2.out' }, 0)
              .to(glowEl, { scale: 1.15, opacity: 0.9, duration: 0.13, ease: 'power2.out' }, 0)
              .to(heartEl, { scale: 1, duration: 0.2, ease: 'power2.in' }, 0.13)
              .to(heartEl, { scale: 1.05, duration: 0.12, ease: 'power2.out' }, 0.3)
              .to(heartEl, { scale: 1, duration: 0.5, ease: 'power2.inOut' }, 0.42)
              .to(glowEl, { scale: 1, opacity: 0.7, duration: 0.7, ease: 'power2.inOut' }, 0.3);
          }
        })
          .to(targetEl, { opacity: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: 'power3.out' }, 0.1)
          .to(glowEl, { opacity: 0.7, duration: 0.8, ease: 'power2.out' }, 0.2)
          .to(archeryEl, { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' }, 0.28)
          .to(eyebrowEl, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.4)
          .to(hintEl, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.7);

        scheduleAuto();
      },
      stop() {
        active = false;
        if (autoTimer) { clearTimeout(autoTimer); autoTimer = 0; }
        if (mainTl) { mainTl.kill(); mainTl = null; }
        if (beatTl) { beatTl.kill(); beatTl = null; }
        treeCtrl.stop();
      },
      canAdvance: () => canNext,
      relayout: () => { if (active && !fired) { layout(); setPull(0); } }
    };
  })();

  // ---------- Scene 3: Morphing SVG Cake Confetti Canvas ----------
  const cakeConfCv = q('.oml-hbc-confetti');
  const cakeConfCtx = cakeConfCv.getContext('2d');
  const CAKE_COLS = ['#f9d0d8', '#f7b8c4', '#f4a0b0', '#ffffff', '#ffd6e0', '#fce4ec', '#f48fb1', '#ffb3c6', '#ffe4e8'];
  let cakeConfParts = []; let cakeConfOn = false;
  const resizeCakeConf = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cakeConfCv.clientWidth || fxW || 380;
    const h = cakeConfCv.clientHeight || fxH || 680;
    cakeConfCv.width = Math.max(1, Math.round(w * dpr));
    cakeConfCv.height = Math.max(1, Math.round(h * dpr));
    cakeConfCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const tickCakeConf = () => {
    if (!cakeConfOn || destroyed) return;
    const w = cakeConfCv.clientWidth || fxW || 380;
    const h = cakeConfCv.clientHeight || fxH || 680;
    cakeConfCtx.clearRect(0, 0, w, h);
    for (const c of cakeConfParts) {
      cakeConfCtx.save(); cakeConfCtx.globalAlpha = 0.85;
      cakeConfCtx.translate(c.x, c.y); cakeConfCtx.rotate(c.ang); cakeConfCtx.fillStyle = c.col;
      if (c.shape === 'circle') { cakeConfCtx.beginPath(); cakeConfCtx.arc(0, 0, c.r, 0, 6.2832); cakeConfCtx.fill(); }
      else cakeConfCtx.fillRect(-c.r, -c.r * 0.55, c.r * 2, c.r * 1.1);
      cakeConfCtx.restore();
      c.y += c.sp; c.x += c.drift; c.ang += c.spin;
      if (c.y > h + 10) { c.y = -10; c.x = Math.random() * w; }
    }
    regRaf(tickCakeConf);
  };
  const startCakeConf = () => {
    resizeCakeConf();
    const w = cakeConfCv.clientWidth || fxW || 380;
    const h = cakeConfCv.clientHeight || fxH || 680;
    cakeConfParts = Array.from({ length: 64 }, () => ({
      x: Math.random() * w, y: Math.random() * h - h, r: Math.random() * 5 + 2,
      col: pick(CAKE_COLS), sp: Math.random() * 1.2 + 0.4, drift: (Math.random() - 0.5) * 0.7,
      ang: Math.random() * 6.28, spin: Math.random() * 0.07 - 0.035, shape: Math.random() > 0.5 ? 'circle' : 'rect'
    }));
    cakeConfOn = true; regRaf(tickCakeConf);
  };
  const stopCakeConf = () => { cakeConfOn = false; cakeConfCtx.clearRect(0, 0, cakeConfCv.width, cakeConfCv.height); };

  // ---------- Scene Navigation & Lifecycles ----------
  let curScene = '';
  let sceneIdx = 0;
  let cakeCanNext = false;
  let finishLetterFn = null;

  const syncMixUI = () => {
    const t = data.playlist[trackIdx];
    const lbl = q('.js-mix-label');
    if (lbl && t) lbl.textContent = `${bgmPlaying && !muted ? '♪ ' : ''}${t.title}`;
    const list = q('.js-mix-list');
    if (list) {
      list.innerHTML = data.playlist.map((tr, i) => `
        <div class="oml-mix-row ${i === trackIdx ? 'is-active' : ''}" data-ti="${i}">
          <div>
            <div style="font-size:13.5px;font-weight:700;color:#fbefe0;">${esc(tr.title)}</div>
            <div style="font-size:11.5px;color:#d8c2b2;">${esc(tr.artist || 'Romantic Track')}</div>
          </div>
          <span style="font-size:11px;font-weight:800;color:#f6c453;">${i === trackIdx ? (bgmPlaying ? 'PLAYING' : 'PAUSED') : tr.duration || '▶'}</span>
        </div>
      `).join('');
      list.querySelectorAll('.oml-mix-row').forEach((row) => {
        row.addEventListener('click', () => {
          trackIdx = parseInt(row.getAttribute('data-ti'), 10);
          initAudio();
          if (bgmAudio) {
            bgmAudio.src = data.playlist[trackIdx].src;
            bgmAudio.volume = muted ? 0 : 0.42;
            bgmAudio.play().then(() => { bgmPlaying = true; syncMixUI(); }).catch(() => {});
          }
          syncMixUI();
        });
      });
    }
  };
  syncMixUI();

  const enterScene = (name) => {
    clearSceneTimers();
    if (curScene === 'tree' && name !== 'tree') bowCtrl.stop();
    if (curScene === 'cake' && name !== 'cake') stopCakeConf();
    curScene = name;
    const idx = scenesList.indexOf(name);
    if (idx !== -1) sceneIdx = idx;

    qa('.oml-scene').forEach((el) => el.classList.toggle('is-on', el.getAttribute('data-scene') === name));
    qa('.js-dock-dot').forEach((d) => d.classList.toggle('is-on', d.getAttribute('data-sc') === name));

    if (name === 'tree') {
      bowCtrl.start();
    } else if (name === 'arrival') {
      const els = ['.js-arr-0', '.js-arr-1', '.js-arr-2', '.js-arr-3', '.js-arr-4'].map((s) => q(s));
      els.forEach((el) => { if (el) { el.classList.remove('oml-rise'); el.style.opacity = '0'; } });
      [200, 800, 1500, 2300, 3100].forEach((delay, idx) => {
        setSceneT(() => {
          const el = els[idx];
          if (!el) return;
          el.classList.add('oml-rise');
          el.style.opacity = '';
          if (idx === 2) { sfx.tada(); burstFx(fxW / 2, fxH * 0.4, 40); haptic([16, 60, 24]); }
        }, delay);
      });
      setSceneT(() => { if (curScene === 'arrival') goNext(); }, 6400);
    } else if (name === 'cake') {
      cakeCanNext = false;
      const stage = q('.oml-hbc');
      const txtEl = q('.oml-hbc-text-span');
      const hint = q('.oml-cake-hint');
      const candle = q('.oml-hbc-candle');
      candle.classList.remove('is-out');
      txtEl.textContent = '';
      hint.textContent = 'Baking something sweet…';
      stage.classList.remove('is-playing');
      void stage.offsetWidth;
      stage.classList.add('is-playing');
      try { document.getElementById(`b1_${uid}`)?.beginElement?.(); } catch {}
      startCakeConf();

      const wishMsg = data.age || /birthday/i.test(data.treeHero)
        ? `Happy Birthday, ${data.recipient}!`
        : `${data.recipient}, make a wish!`;

      setSceneT(() => {
        if (curScene !== 'cake') return;
        hint.textContent = 'Tap the candle to blow it out, or tap anywhere 🕯️';
        sfx.tada();
        sfx.melody(0.12);
        burstFx(fxW / 2, fxH * 0.42, 46);
        let ch = 0;
        const typeChar = () => {
          if (curScene !== 'cake' || ch > wishMsg.length) return;
          txtEl.textContent = wishMsg.slice(0, ch++);
          setSceneT(typeChar, 85);
        };
        typeChar();
      }, 6100);

      const readyAt = 6100 + wishMsg.length * 85 + 400;
      setSceneT(() => { cakeCanNext = true; }, readyAt);
      setSceneT(() => { if (curScene === 'cake') goNext(); }, readyAt + 5500);
    } else if (name === 'balloons') {
      const field = q('.oml-balloon-field');
      const stack = q('.oml-reason-stack');
      const outro = q('.oml-bal-outro');
      const nextBtn = q('.js-bal-next');
      q('.oml-bal-sub').textContent = data.reasons.length === 1
        ? "One balloon. One reason you're loved. Pop it 🎈"
        : `${data.reasons.length} balloons. Each one holds a reason you're loved. Pop them all 🎈`;
      stack.innerHTML = '';
      outro.classList.remove('is-shown');
      nextBtn.classList.remove('is-shown');
      const pos = [{ l: '6%', t: '6%' }, { l: '56%', t: '2%' }, { l: '32%', t: '28%' }, { l: '70%', t: '30%' }, { l: '14%', t: '46%' }, { l: '48%', t: '50%' }];
      field.style.height = '';
      field.innerHTML = data.reasons.map((_, i) => {
        const p = pos[i % pos.length];
        return `<button type="button" class="oml-balloon" data-bi="${i}" data-c="${i % 5}" style="left:${p.l};top:${p.t};animation-delay:${-i * 0.7}s" aria-label="Pop balloon ${i + 1}"><span class="oml-balloon-shine"></span></button>`;
      }).join('');

      let popped = 0;
      const COLS = ['#FF8FB1', '#39D0C4', '#A78BFA', '#FF7A59', '#F6C453'];
      const GLOWS = ['rgba(255,143,177,0.38)', 'rgba(57,208,196,0.38)', 'rgba(167,139,250,0.38)', 'rgba(255,122,89,0.38)', 'rgba(246,196,83,0.38)'];
      const LINES = ['rgba(255,143,177,0.55)', 'rgba(57,208,196,0.55)', 'rgba(167,139,250,0.55)', 'rgba(255,122,89,0.55)', 'rgba(246,196,83,0.55)'];

      field.onclick = (e) => {
        const b = e.target.closest('.oml-balloon');
        if (!b || b.classList.contains('is-popped')) return;
        const bi = parseInt(b.getAttribute('data-bi'), 10);
        b.classList.add('is-popped');
        sfx.pop(); haptic(16);
        const br = b.getBoundingClientRect();
        const rr = root.getBoundingClientRect();
        const fr = field.getBoundingClientRect();
        burstFx(br.left - rr.left + br.width / 2, br.top - rr.top + br.height / 2, 18);

        // Local balloon shard particles
        const px = br.left - fr.left + br.width / 2;
        const py = br.top - fr.top + br.height / 2;
        for (let k = 0; k < 8; k++) {
          const sp = document.createElement('span');
          sp.className = 'oml-pop-bit';
          const ang = Math.PI * 2 * (k / 8) + (Math.random() - 0.5) * 0.5;
          const dist = 32 + Math.random() * 28;
          sp.style.left = `${px}px`; sp.style.top = `${py}px`; sp.style.background = pick(PALETTE);
          sp.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
          sp.style.setProperty('--dy', `${(Math.sin(ang) * dist).toFixed(1)}px`);
          field.appendChild(sp);
          setT(() => sp.remove(), 620);
        }

        popped++;
        const nShow = popped;
        const ci = bi % COLS.length;
        setSceneT(() => {
          sfx.chime();
          const card = document.createElement('div');
          card.className = 'oml-reason-card';
          card.style.setProperty('--bd-rc', COLS[ci]);
          card.style.setProperty('--bd-rc-glow', GLOWS[ci]);
          card.style.setProperty('--bd-rc-line', LINES[ci]);
          card.innerHTML = `<div class="oml-reason-card-badge"><span>REASON No.${nShow}</span> 💖</div><div class="oml-reason-card-text"><span>${esc(data.reasons[bi])}</span><span>✨</span></div>`;
          stack.appendChild(card);
        }, 220);

        if (popped >= data.reasons.length) {
          setSceneT(() => { field.style.height = '0px'; field.style.overflow = 'hidden'; }, 350);
          setSceneT(() => { outro.classList.add('is-shown'); sfx.chime(); }, 1000);
          setSceneT(() => { nextBtn.classList.add('is-shown'); }, 1350);
        }
      };
    } else if (name === 'memories') {
      const strip = q('.oml-photo-string');
      const dotsWrap = q('.oml-mem-dots');
      const nextBtn = q('.js-mem-next');
      nextBtn.classList.remove('is-shown');
      strip.innerHTML = data.polaroids.map((p, i) => `
        <div class="oml-photo-frame" data-mi="${i}">
          <div class="oml-photo-imgbox"><img src="${esc(p.image)}" alt="${esc(p.caption || 'Memory')}" loading="lazy"/></div>
          <div class="oml-photo-cap">${esc(p.caption || '📸')}</div>
        </div>
      `).join('');
      dotsWrap.innerHTML = data.polaroids.map((_, i) => `<span class="oml-mem-dot ${i === 0 ? 'is-on' : ''}"></span>`).join('');
      const dots = Array.from(dotsWrap.children);
      let curIdx = 0; let touched = false;

      strip.onscroll = () => {
        const mid = strip.scrollLeft + strip.clientWidth / 2;
        let best = 0; let minD = Infinity;
        Array.from(strip.children).forEach((el, i) => {
          const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
          if (d < minD) { minD = d; best = i; }
        });
        curIdx = best;
        dots.forEach((dt, i) => dt.classList.toggle('is-on', i === best));
      };
      strip.ontouchstart = () => { touched = true; };
      strip.onmousedown = () => { touched = true; };
      strip.onclick = (e) => {
        const f = e.target.closest('.oml-photo-frame');
        if (!f) return;
        const p = data.polaroids[parseInt(f.getAttribute('data-mi'), 10)];
        if (p) {
          q('.js-lb-img').src = p.image;
          q('.js-lb-cap').textContent = p.caption || '';
          q('.js-lb-modal').classList.add('is-open');
        }
      };

      setSceneT(() => nextBtn.classList.add('is-shown'), 1600);
      const autoIv = setInterval(() => {
        if (destroyed || curScene !== 'memories' || touched || !strip.children.length) return;
        curIdx = (curIdx + 1) % strip.children.length;
        const target = strip.children[curIdx];
        strip.scrollTo({ left: target.offsetLeft - (strip.clientWidth - target.clientWidth) / 2, behavior: 'smooth' });
      }, 3200);
      intervals.push(autoIv);
    } else if (name === 'envelope') {
      const box = q('.oml-env-box');
      const seal = q('.oml-env-seal');
      const env = q('.oml-envelope');
      const hint = q('.oml-env-hint');
      const title = q('.oml-env-title');
      const sub = q('.oml-env-sub');
      const wrap = q('.oml-letter-paper-wrap');
      const nextBtn = q('.js-env-next');
      const greet = q('.oml-letter-greeting');
      const bodyEl = q('.oml-letter-body');
      const signEl = q('.oml-letter-sign');

      box.classList.remove('is-open', 'is-press');
      seal.classList.remove('is-hidden');
      env.style.display = '';
      title.style.display = '';
      sub.style.display = '';
      hint.style.display = '';
      hint.classList.remove('is-shown');
      wrap.style.display = 'none';
      nextBtn.classList.remove('is-shown');
      greet.classList.remove('is-visible');
      signEl.classList.remove('is-visible');
      finishLetterFn = null;

      setSceneT(() => hint.classList.add('is-shown'), 750);

      let opened = false;
      env.onclick = () => {
        if (opened) return;
        opened = true;
        hint.classList.remove('is-shown');
        sfx.chime(); haptic([30, 40, 80]);
        box.classList.add('is-press');
        setSceneT(() => {
          box.classList.remove('is-press');
          box.classList.add('is-open');
          seal.classList.add('is-hidden');
          // Floating hearts
          const glyphs = ['💖', '✨', '🎈', '🥰', '🌸'];
          for (let g = 0; g < 14; g++) {
            setSceneT(() => {
              const fl = document.createElement('div');
              fl.className = 'oml-env-float';
              fl.textContent = pick(glyphs);
              fl.style.left = `${35 + Math.random() * 30}%`;
              fl.style.bottom = '40%';
              fl.style.transform = `scale(${0.5 + Math.random() * 0.8})`;
              const dur = 2 + Math.random() * 2;
              fl.style.animation = `oml-env-float-rise ${dur}s ease-out forwards, oml-env-float-sway 1.5s ease-in-out infinite alternate`;
              env.appendChild(fl);
              setT(() => fl.remove(), dur * 1000);
            }, g * 100);
          }

          setSceneT(() => {
            env.style.display = 'none'; hint.style.display = 'none';
            title.style.display = 'none'; sub.style.display = 'none';
            wrap.style.display = 'flex';
            greet.textContent = `Dear ${data.recipient},`;
            bodyEl.innerHTML = '';
            signEl.innerHTML = `With all my love,<br>— ${esc(data.sender)}`;

            setSceneT(() => greet.classList.add('is-visible'), 250);
            setSceneT(() => {
              const chars = Array.from(data.letterBody);
              let ci = 0; let done = false;
              const onDone = () => {
                setSceneT(() => signEl.classList.add('is-visible'), 350);
                setSceneT(() => nextBtn.classList.add('is-shown'), 900);
              };
              finishLetterFn = () => {
                if (done) return;
                done = true; bodyEl.textContent = data.letterBody; onDone();
              };
              const stepChar = () => {
                if (done || curScene !== 'envelope') return;
                if (ci >= chars.length) { done = true; finishLetterFn = null; setSceneT(onDone, 280); return; }
                const ch = chars[ci++];
                if (ch === '\n') bodyEl.appendChild(document.createElement('br'));
                else {
                  const sp = document.createElement('span');
                  sp.className = 'oml-magic-char';
                  sp.innerHTML = ch === ' ' ? '&nbsp;' : esc(ch);
                  bodyEl.appendChild(sp);
                }
                const delay = ch === '.' || ch === '!' || ch === '?' || ch === '…' ? 380 : ch === ',' ? 160 : 28;
                setSceneT(stepChar, delay);
              };
              stepChar();
            }, 850);
          }, 1650);
        }, 150);
      };
    } else if (name === 'finale') {
      const panel = q('.oml-finale-panel');
      const emb = q('.oml-finale-emblem');
      panel.classList.remove('is-shown');
      emb.classList.remove('is-pop');
      setSceneT(() => emb.classList.add('is-pop'), 550);
      sfx.tada();
      rainConfetti(4200);
      for (let i = 0; i < 6; i++) setSceneT(() => { if (curScene === 'finale') launchRocket(); }, 250 + i * 750);
      const fireIv = setInterval(() => { if (!destroyed && curScene === 'finale') launchRocket(); }, 2500);
      intervals.push(fireIv);
      setSceneT(() => panel.classList.add('is-shown'), 2200);
    }
  };

  const goNext = () => {
    const nextIdx = sceneIdx + 1;
    if (nextIdx < scenesList.length) {
      enterScene(scenesList[nextIdx]);
    }
  };

  // ---------- Event Wiring ----------
  q('.js-gate-open').addEventListener('click', () => {
    startBgm();
    sfx.chime();
    haptic([14, 40, 20]);
    enterScene(scenesList[0]);
  });

  q('[data-scene="tree"]').addEventListener('click', () => {
    if (curScene === 'tree' && bowCtrl.canAdvance()) { sfx.tap(); goNext(); }
  });

  q('[data-scene="arrival"]').addEventListener('click', () => {
    if (curScene === 'arrival') { sfx.tap(); goNext(); }
  });

  q('.oml-hbc-candle').addEventListener('click', (e) => {
    e.stopPropagation();
    const candle = q('.oml-hbc-candle');
    if (candle.classList.contains('is-out')) return;
    candle.classList.add('is-out');
    sfx.puff();
    haptic([20, 40]);
    q('.oml-cake-hint').textContent = 'Wish locked in 🤞 · tap anywhere to continue';
    cakeCanNext = true;
  });

  q('[data-scene="cake"]').addEventListener('click', () => {
    if (curScene === 'cake' && cakeCanNext) { sfx.tap(); goNext(); }
  });

  q('.js-bal-next').addEventListener('click', () => { sfx.tap(); goNext(); });
  q('.js-mem-next').addEventListener('click', () => { sfx.tap(); goNext(); });
  q('.oml-letter-paper').addEventListener('click', () => { if (finishLetterFn) finishLetterFn(); });
  q('.js-env-next').addEventListener('click', () => { sfx.tap(); goNext(); });

  q('.js-seal-treaty').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.textContent = 'Promise Sealed Forever 💍✨';
    btn.disabled = true;
    sfx.tada();
    haptic([30, 50, 80]);
    launchRocket();
    burstFx(fxW / 2, fxH * 0.5, 48);
  });

  q('.js-finale-replay').addEventListener('click', () => {
    sfx.tap();
    enterScene(isMakerReview ? scenesList[0] : 'gate');
  });

  q('.js-replay-btn').addEventListener('click', () => {
    sfx.tap();
    enterScene(scenesList[0]);
  });

  q('.js-mute-btn').addEventListener('click', () => {
    muted = !muted;
    q('.js-mute-btn').textContent = muted ? '🔇' : '🔊';
    if (masterGain && audioCtx) masterGain.gain.value = muted ? 0.0001 : 0.9;
    if (bgmAudio) {
      bgmAudio.muted = muted;
      if (!muted && !bgmPlaying) startBgm();
    }
    syncMixUI();
  });

  qa('.js-dock-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      initAudio(); sfx.tap();
      enterScene(dot.getAttribute('data-sc'));
    });
  });

  q('.js-mix-open').addEventListener('click', () => { initAudio(); syncMixUI(); q('.js-mix-modal').classList.add('is-open'); });
  q('.js-mix-close').addEventListener('click', () => q('.js-mix-modal').classList.remove('is-open'));
  q('.js-mix-modal').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('is-open'); });

  q('.js-lb-close').addEventListener('click', () => q('.js-lb-modal').classList.remove('is-open'));
  q('.js-lb-modal').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('is-open'); });

  // ---------- Resize Handling ----------
  const handleResize = () => {
    if (destroyed) return;
    resizeSky();
    resizeFx();
    treeCtrl.resize();
    bowCtrl.relayout();
    if (curScene === 'cake') resizeCakeConf();
  };
  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(handleResize);
    ro.observe(root);
  }
  window.addEventListener('resize', handleResize);

  // ---------- Start Experience ----------
  if (isMakerReview) {
    enterScene(scenesList[0]);
  } else {
    enterScene('gate');
  }

  container._cleanup = () => {
    destroyed = true;
    clearSceneTimers();
    bowCtrl.stop();
    stopCakeConf();
    timers.forEach((id) => clearTimeout(id));
    intervals.forEach((id) => clearInterval(id));
    rafs.forEach((id) => cancelAnimationFrame(id));
    window.removeEventListener('resize', handleResize);
    if (ro) ro.disconnect();
    gsap.killTweensOf(root.querySelectorAll('*'));
    if (bgmAudio) {
      try { bgmAudio.pause(); bgmAudio.src = ''; } catch {}
      bgmAudio = null;
    }
    if (audioCtx) {
      try { audioCtx.close().catch(() => {}); } catch {}
      audioCtx = null;
    }
    container.innerHTML = '';
  };
}
