// src/viewer/templates/blossomTemplate.js - Pro-Grade Cinematic Long Romance Masterpiece
// Complete unified experience powered by:
// 1. Viral Reel Blossom Opener | 2. Vector Cupid Archery | 3. Kinetic Typography Film |
// 4. Full-Screen 60fps Blossom Tree with Volumetric God Rays & Interactive Wind Petals |
// 5. Ultra-Realistic 3D Hardcover Memory Flipbook with StPageFlip Physical Curl & Touch Swipes |
// 6. Wax-Sealed Burn-To-Reveal Letter | 7. Three.js WebGL 3D Twilight Celestial Sky Lanterns Finale |
// 8. Lenis Smooth Momentum Scrolling | 9. Sticky Top Chapter Dock Navigation.

import gsap from 'gsap';
import confetti from 'canvas-confetti';
import * as THREE from 'three';
import Lenis from 'lenis';
import html2canvas from 'html2canvas';
import mediumZoom from 'medium-zoom';
import { soundFx } from '../audioSynth.js';

// Register GSAP pen-stroke plugin for the hand-drawn underline
try {
  gsap.registerPlugin({
    name: 'drawn',
    init(target, value) {
      const len = target.getTotalLength();
      target.style.strokeDasharray = len;
      this.target = target;
      this.len = len;
      this.value = value;
    },
    render(ratio, data) {
      data.target.style.strokeDashoffset = data.len * (1 - data.value * ratio);
    },
  });
} catch (e) {
  // Ignore re-registration errors
}


function formatSpotifyEmbedUrl(url) {
  if (!url) return '';
  try {
    let clean = url.trim();
    const iframeMatch = clean.match(/src=["']([^"']+)["']/i);
    if (iframeMatch) clean = iframeMatch[1];
    if (clean.includes('/embed/')) return clean;
    const match = clean.match(/open\.spotify\.com(?:\/intl-[a-z]{2})?\/(track|playlist|album|artist|show|episode)\/([a-zA-Z0-9]+)/);
    if (match) {
      return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
    }
    const uriMatch = clean.match(/spotify:(playlist|track|album|artist):([a-zA-Z0-9]+)/);
    if (uriMatch) {
      return `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}?utm_source=generator&theme=0`;
    }
    return clean;
  } catch (_) {
    return url;
  }
}

function formatYouTubeEmbedUrl(url) {
  if (!url) return '';
  try {
    let clean = url.trim();
    const iframeMatch = clean.match(/src=["']([^"']+)["']/i);
    if (iframeMatch) clean = iframeMatch[1];
    if (clean.includes('youtube.com/embed/')) return clean;
    const listMatch = clean.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    if (listMatch) {
      return `https://www.youtube.com/embed/videoseries?list=${listMatch[1]}`;
    }
    const vMatch = clean.match(/[?&]v=([a-zA-Z0-9_-]+)/);
    if (vMatch) return `https://www.youtube.com/embed/${vMatch[1]}?autoplay=0&rel=0`;
    const shortMatch = clean.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
    if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=0&rel=0`;
    const liveMatch = clean.match(/youtube\.com\/live\/([a-zA-Z0-9_-]+)/);
    if (liveMatch) return `https://www.youtube.com/embed/${liveMatch[1]}?autoplay=0&rel=0`;
    const shortsMatch = clean.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/);
    if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}?autoplay=0&rel=0`;
    return clean;
  } catch (_) {
    return url;
  }
}

export function renderBlossomTemplate(container, initialData = {}, isMakerReview = false) {
  const data = initialData || {};
  
  const rawSpotify = data.spotifyUrl || data.spotifyPlaylistUrl || data.spotifyEmbedUrl || data.spotifyEmbed || data.spotify || '';
  const rawYoutube = data.youtubeUrl || data.youtubePlaylistUrl || data.youtubeEmbedUrl || data.youtubeEmbed || data.youtube || '';
  const spotifyEmbed = formatSpotifyEmbedUrl(rawSpotify);
  const youtubeEmbed = formatYouTubeEmbedUrl(rawYoutube);
  const audioSrc = data.audioSrc || data.audioUrl || data.songUrl || data.musicUrl || '/audio/alfaaz.mp3';
  const audioTitle = data.audioTitle || data.songTitle || 'Our Romantic Theme';
  const recipient = data.recipientName || 'My Love';
  const sender = data.senderName || 'Yours Truly';

  const defaultPlaylist = [
    { id: 1, title: data.audioTitle || "Alfaaz", artist: data.audioSubtitle || "Hamza Malik & Zain Zohaib", src: data.audioSrc || "/audio/alfaaz.mp3", tag: "OUR THEME 🌸", duration: "3:42" },
    { id: 2, title: "Blossom Romance Symphony", artist: "Romantic Instrumental", src: "/audio/blossom_song.mp3", tag: "FIRST DATE 🫶", duration: "3:58" },
    { id: 3, title: "Happy Birthday Acoustic Wish", artist: "Acoustic Guitar & Piano", src: "/audio/song.mp3", tag: "SPECIAL CELEBRATION ✨", duration: "2:45" },
    { id: 4, title: "Always In My Heart", artist: "Soft Piano Reverie", src: "/audio/alfaaz.mp3", tag: "SWEET MOMENTS 💖", duration: "3:42" },
    { id: 5, title: "Golden Hour Sakura", artist: "Orchestral Blossom", src: "/audio/blossom_song.mp3", tag: "FOREVER YOURS 👑", duration: "3:58" }
  ];

  const playlist = (Array.isArray(data.playlist) && data.playlist.length > 0)
    ? data.playlist
    : defaultPlaylist;

  const polaroids = data.polaroids && data.polaroids.length > 0 ? data.polaroids : [
    { image: '/images/couple/couple-01.webp', caption: 'Our favourite sunset walk 🌅', note: 'I knew right then and there that you were the one I want by my side forever.' },
    { image: '/images/couple/couple-02.webp', caption: 'Always laughing with you 🫶', note: 'Your laugh is my absolute favourite melody in this entire universe.' },
    { image: '/images/couple/couple-03.webp', caption: 'Your breathtaking smile ✨', note: 'You light up every single room you walk into just by being yourself.' },
    { image: '/images/couple/couple-04.webp', caption: 'Adventures of a lifetime 💫', note: 'Every single step by your side feels like walking through paradise.' },
    { image: '/images/couple/couple-08.webp', caption: 'Forever my queen 👑', note: 'The kindest, most radiant soul. My heart belongs completely and unconditionally to you.' }
  ];

  const loveNotesList = data.loveNotes && data.loveNotes.length > 0 ? data.loveNotes : [
    "You are the prettiest sight in my entire universe 🌸",
    "Every moment with you feels like pure, effortless magic ✨",
    "Your smile is my absolute favourite thing in this world 🥰",
    "I fall in love with you all over again every single day 💖",
    "Thank you for being my constant happy place and home 🫶",
    "Here is to a lifetime of love and unforgettable memories 🥂"
  ];

  const reasonsList = data.reasons && data.reasons.length > 0 ? data.reasons : [
    "The way your eyes sparkle whenever you laugh wholeheartedly",
    "How you make every single ordinary day feel like home",
    "Your endless kindness and the purest, most compassionate heart",
    "How we can talk for hours about absolutely everything and nothing"
  ];

  const constellationsList = data.constellations && data.constellations.length > 0 ? data.constellations : [
    { title: "The First Spark", date: "Where It Began", note: "The exact moment the universe guided my eyes to yours, and my world changed forever.", x: 20, y: 32 },
    { title: "Midnight Drives", date: "2 AM Talks", note: "Late-night drives with windows down, singing along, sharing every quiet dream.", x: 45, y: 22 },
    { title: "Quiet Safe Harbor", date: "The Comfort", note: "Finding the only person in the world where silence feels completely peaceful and safe.", x: 78, y: 35 },
    { title: "The Turning Point", date: "I Just Knew", note: "The day I caught myself smiling at nothing, realizing I never want a tomorrow without you.", x: 32, y: 72 },
    { title: "Our North Star", date: "Forever Yours", note: "Through every storm, change of seasons, and adventure, you are my eternal guiding light.", x: 68, y: 76 }
  ];

  const milestonesList = data.milestones && data.milestones.length > 0 ? data.milestones : [
    {
      num: "01",
      icon: "✨",
      tag: "THE SPARK",
      title: "Where Our Story Began",
      date: "June 14, 2022",
      image: "/images/couple/couple-01.webp",
      desc: "One single glance that stopped time. A brief hello that quietly turned into the most meaningful connection of my entire life."
    },
    {
      num: "02",
      icon: "🌙",
      tag: "THE CONFESSION",
      title: "Falling in Love with Your Soul",
      date: "August 28, 2022",
      image: "/images/couple/couple-02.webp",
      desc: "Laughing so hard our ribs hurt, talking until 4 AM about childhood dreams and life philosophies. I realized I was falling completely."
    },
    {
      num: "03",
      icon: "🛡️",
      tag: "THE ANCHOR",
      title: "Weathering Every Storm Together",
      date: "February 12, 2023",
      image: "/images/couple/couple-03.webp",
      desc: "Life isn't always sunny, but standing shoulder-to-shoulder with you proved that we can conquer any challenge as a team."
    },
    {
      num: "04",
      icon: "📸",
      tag: "THE ADVENTURES",
      title: "A Thousand Unfiltered Memories",
      date: "July 04, 2023",
      image: "/images/couple/couple-04.webp",
      desc: "Spontaneous road trips, messy cooking experiments, late-night grocery runs. The ordinary world becomes pure magic with you."
    },
    {
      num: "05",
      icon: "💍",
      tag: "ETERNITY",
      title: "Today, Tomorrow & Across Lifetimes",
      date: "November 25, 2024",
      image: "/images/couple/couple-08.webp",
      desc: "In a world of fleeting moments, choosing you is the easiest decision I'll ever make. My heart is, and will forever be, your home."
    }
  ];

  const letterBody = data.letterText || `My Dearest ${recipient},

From the very first day you walked into my world, you brought soft colors, warmth, and a quiet joy I never knew existed. Watching you smile, hearing your voice, and growing beside you has been the greatest gift of my life.

Thank you for choosing me, for believing in us, and for making every sunrise brighter. No matter where life takes us, my hand will always be reaching for yours.

I love you endlessly, today, tomorrow, and through all our years to come. ♡`;

  container.innerHTML = `
    <div class="tree-film-stage scene" id="treeFilmStage" data-prevent-swipe="true">
      <!-- GLOBAL 60FPS THREE.JS GPU MASTER ENGINE -->
      <canvas class="romance-master-three-canvas" id="romanceMaster3D" aria-hidden="true"></canvas>

      <!-- CINEMATIC PORTAL FLASH TRANSITION OVERLAY -->
      <div class="portal-flash-overlay" id="portalFlashOverlay" aria-hidden="true"></div>
      <!-- ACT 0: VIRAL REEL BLOSSOM OPENING GATE (SCENE 1) -->
      <div class="gate" id="treeGate" role="button" tabindex="0" aria-label="Touch the blossom to unwrap">
        <div class="gate__sparkles" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="viral-flower-stage" style="margin-bottom: 12px;">
          <div class="viral-flower-btn" id="viralFlowerBtn">
            <svg class="viral-flower-svg" viewBox="0 0 100 100" width="135" height="135">
              <defs>
                <radialGradient id="vgSakura" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#fff5f8" stop-opacity="0.95"/>
                  <stop offset="45%" stop-color="#fbcfe8" stop-opacity="0.92"/>
                  <stop offset="85%" stop-color="#f43f5e" stop-opacity="0.88"/>
                  <stop offset="100%" stop-color="#be123c" stop-opacity="0.85"/>
                </radialGradient>
                <filter id="vgGlow" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              <g filter="url(#vgGlow)">
                <path d="M50 50 C44 32 30 18 50 8 C70 18 56 32 50 50" fill="url(#vgSakura)"/>
                <path d="M50 50 C44 32 30 18 50 8 C70 18 56 32 50 50" fill="url(#vgSakura)" transform="rotate(72 50 50)"/>
                <path d="M50 50 C44 32 30 18 50 8 C70 18 56 32 50 50" fill="url(#vgSakura)" transform="rotate(144 50 50)"/>
                <path d="M50 50 C44 32 30 18 50 8 C70 18 56 32 50 50" fill="url(#vgSakura)" transform="rotate(216 50 50)"/>
                <path d="M50 50 C44 32 30 18 50 8 C70 18 56 32 50 50" fill="url(#vgSakura)" transform="rotate(288 50 50)"/>
                <circle cx="50" cy="50" r="7.5" fill="#e11d48"/>
                <circle cx="50" cy="50" r="3.5" fill="#fef08a"/>
              </g>
            </svg>
            <div class="viral-flower-glow-halo"></div>
          </div>
          <canvas id="blossomBurstCanvas" class="blossom-burst-canvas"></canvas>
        </div>
        <p class="gate__label">✦ Touch the blossom to bloom &amp; unwrap ✦<span class="gate__dots"><span>.</span><span>.</span><span>.</span></span></p>
      </div>

      <!-- ACT 4: PROCEDURAL CANVAS TREE -->
      <canvas id="treeCanvas" class="tree" aria-label="A blossom tree grows and blooms into a heart made of petals" role="img"></canvas>

      <!-- ACT 1: HERO ARCHERY & BEATING HEART TARGET -->
      <section class="hero" id="treeHero" aria-label="Draw the bow to open your card">
        <div class="hero__bg" aria-hidden="true"></div>
        <div class="hero__motes" id="treeMotes" aria-hidden="true"></div>

        <p class="hero__eyebrow" id="treeEyebrow">${data.eyebrow || `a little something, for ${recipient}`}</p>

        <!-- TARGET HEART -->
        <div class="targetWrap" aria-hidden="true">
          <div class="target" id="treeTarget">
            <span class="heart__glow" aria-hidden="true"></span>
            <span class="target__heart" id="treeTargetHeart">
              <svg class="heart__svg" viewBox="0 0 100 92" aria-hidden="true">
                <defs>
                  <radialGradient id="blossom_tree_hg" cx="38%" cy="30%" r="80%">
                    <stop offset="0%" stop-color="#ffd9e4" />
                    <stop offset="42%" stop-color="#ff6f97" />
                    <stop offset="82%" stop-color="#d81e57" />
                    <stop offset="100%" stop-color="#9d0f3e" />
                  </radialGradient>
                  <linearGradient id="blossom_tree_hsheen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="rgba(255,255,255,.85)" />
                    <stop offset="34%" stop-color="rgba(255,255,255,0)" />
                  </linearGradient>
                </defs>
                <path d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z" fill="url(#blossom_tree_hg)" />
                <path d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z" fill="url(#blossom_tree_hsheen)" opacity=".7" />
                <ellipse cx="34" cy="30" rx="8.5" ry="5.4" fill="#fff" opacity=".72" style="mix-blend-mode:screen" />
              </svg>
            </span>
          </div>
        </div>

        <!-- RECURVE BOW + CUPID'S ARROW -->
        <div class="archery" id="treeArchery" role="button" tabindex="0" aria-label="Draw the bow and release to send the arrow to the heart">
          <div class="aim" id="treeAim" aria-hidden="true"></div>
          <svg class="bow" id="treeBow" viewBox="0 0 460 300" aria-hidden="true">
            <defs>
              <linearGradient id="blossom_limb" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#4a2a1a" />
                <stop offset=".18" stop-color="#6b3f24" />
                <stop offset=".5" stop-color="#8a5127" />
                <stop offset=".82" stop-color="#6b3f24" />
                <stop offset="1" stop-color="#4a2a1a" />
              </linearGradient>
              <linearGradient id="blossom_limbHi" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="rgba(255,214,160,.8)" />
                <stop offset="1" stop-color="rgba(255,214,160,0)" />
              </linearGradient>
              <linearGradient id="blossom_grip" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#2a1a10" />
                <stop offset=".5" stop-color="#5a3822" />
                <stop offset="1" stop-color="#2a1a10" />
              </linearGradient>
            </defs>
            <path class="bow__limb" d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96" fill="none" stroke="url(#blossom_limb)" stroke-width="13" stroke-linecap="round" />
            <path class="bow__limbHi" d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96" fill="none" stroke="url(#blossom_limbHi)" stroke-width="3" stroke-linecap="round" opacity=".7" />
            <path d="M34 96 C 22 82, 26 70, 40 66" fill="none" stroke="url(#blossom_limb)" stroke-width="8" stroke-linecap="round" />
            <path d="M426 96 C 438 82, 434 70, 420 66" fill="none" stroke="url(#blossom_limb)" stroke-width="8" stroke-linecap="round" />
            <rect x="216" y="206" width="28" height="70" rx="9" fill="url(#blossom_grip)" />
            <path d="M219 220h22 M219 236h22 M219 252h22" stroke="rgba(0,0,0,.35)" stroke-width="2" />
            <line class="bow__str" id="treeStrL" x1="40" y1="70" x2="230" y2="96" stroke="#9a8068" stroke-width="2.2" stroke-linecap="round" />
            <line class="bow__str" id="treeStrR" x1="420" y1="70" x2="230" y2="96" stroke="#9a8068" stroke-width="2.2" stroke-linecap="round" />
            <circle class="bow__serving" id="treeServing" cx="230" cy="96" r="4.5" fill="#6f5137" />
          </svg>

          <svg class="arrow" id="treeArrow" viewBox="0 0 64 220" aria-hidden="true">
            <defs>
              <linearGradient id="blossom_shaft" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#4a2c14" />
                <stop offset=".5" stop-color="#8a5a2c" />
                <stop offset="1" stop-color="#3e2410" />
              </linearGradient>
              <linearGradient id="blossom_gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffe38c" />
                <stop offset=".45" stop-color="#f4a626" />
                <stop offset="1" stop-color="#a85f0e" />
              </linearGradient>
              <linearGradient id="blossom_feath" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ff7f9c" />
                <stop offset=".5" stop-color="#e6396a" />
                <stop offset="1" stop-color="#a8154a" />
              </linearGradient>
              <linearGradient id="blossom_wing" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#ffffff" />
                <stop offset="1" stop-color="#ffe0c4" />
              </linearGradient>
            </defs>
            <rect x="29.4" y="30" width="5.2" height="168" rx="2.6" fill="url(#blossom_shaft)" />
            <g class="arrow__wings">
              <path class="wingL" d="M31 30 C 10 16, 2 20, 4 34 C 12 30, 20 32, 31 40 Z" fill="url(#blossom_wing)" stroke="rgba(196,132,58,.72)" stroke-width="1.2"/>
              <path class="wingR" d="M33 30 C 54 16, 62 20, 60 34 C 52 30, 44 32, 33 40 Z" fill="url(#blossom_wing)" stroke="rgba(196,132,58,.72)" stroke-width="1.2"/>
            </g>
            <path class="arrow__head" d="M32 12 C 30 7, 22 6.5, 21.5 13 C 21 18, 27 22, 32 27 C 37 22, 43 18, 42.5 13 C 42 6.5, 34 7, 32 12 Z" fill="url(#blossom_gold)" stroke="#a5701a" stroke-width=".8" />
            <ellipse cx="27" cy="13" rx="2.6" ry="1.7" fill="#fff" opacity=".8" style="mix-blend-mode:screen" />
            <g class="arrow__fletch">
              <path d="M32 150 C 16 156, 10 178, 15 200 C 24 194, 30 184, 32 176 Z" fill="url(#blossom_feath)" />
              <path d="M32 150 C 48 156, 54 178, 49 200 C 40 194, 34 184, 32 176 Z" fill="url(#blossom_feath)" opacity=".92" />
              <path d="M28 160l4 3 M26 170l6 3 M25 180l7 3" stroke="rgba(130,12,48,.45)" stroke-width="1" />
              <path d="M36 160l-4 3 M38 170l-6 3 M39 180l-7 3" stroke="rgba(130,12,48,.45)" stroke-width="1" />
            </g>
            <path d="M29 200 L32 205 L35 200" fill="none" stroke="#c9a25a" stroke-width="2" stroke-linecap="round"/>
            <circle id="treeTip" cx="32" cy="9" r="0.6" fill="none" />
          </svg>
        </div>

        <p class="hero__hint" id="treeHint">${data.hint || 'pull &amp; release'}</p>
        
        <button type="button" class="btn-quick-shoot-primary" id="btnTreeQuickShoot" style="position:absolute; bottom:16px; left:50%; transform:translateX(-50%); z-index:8;">
          🏹 Direct Cupid Strike 🎯
        </button>
      </section>

      <!-- ACT 2: ROSE FLOOD -->
      <div class="flood" id="treeFlood" aria-hidden="true"></div>

      <!-- ACT 3: KINETIC TYPOGRAPHY WISH -->
      <div class="field" id="treeField" aria-hidden="true">
        <div class="blob blob--1"></div>
        <div class="blob blob--2"></div>
        <div class="blob blob--3"></div>
        <div class="fgrid" id="treeFgrid"></div>
        <div class="fvignette"></div>

        <div class="camera" id="treeCamera">
          <p class="kEyebrow" id="treeKEyebrow">${data.kEyebrow || 'make a wish…'}</p>
          <h2 class="headline" id="treeHeadline">
            <span class="hl__line"><span class="mask"><span class="hl__word" id="treeWLine1">${data.wLine1 || 'Happy'}</span></span></span>
            <span class="hl__line"><span class="mask"><span class="hl__word" id="treeWLine2">${data.wLine2 || 'Birthday'}</span></span></span>
          </h2>
          <svg class="uline" id="treeUline" viewBox="0 0 300 26" fill="none" aria-hidden="true">
            <path class="uline__path" d="M8 16C56 7 132 4 178 6c30 1 78 5 114 12-40 3-108 4-176 3" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <p class="kSub" id="treeKSub">${data.kSub || 'to someone worth celebrating'}</p>
        </div>

        <div class="bar bar--top" id="treeBarTop"></div>
        <div class="bar bar--bot" id="treeBarBot"></div>
      </div>

      <!-- HANDOFF BLOOM -->
      <div class="bloom" id="treeBloom" aria-hidden="true"></div>

      <!-- ACT 4: CALLIGRAPHY WISH OVER TREE -->
      <div class="wish" id="treeWish" aria-hidden="true">
        <p class="wish__eyebrow" id="treeWEyebrow">${data.wEyebrow || 'and… make it count'}</p>
        <div class="wish__heroWrap"><h1 class="wish__hero" id="treeWHero">${data.wHero || `Happy Birthday, ${recipient}`}</h1></div>
        <span class="wish__rule" id="treeWRule"></span>
        <p class="wish__sub" id="treeWSub">${data.wSub || 'here’s to a year that blooms'}</p>
        <p class="loveHint" id="treeLoveHint">${data.loveHint || '✦ tap the blossoms ✦'}</p>
      </div>

      <!-- FLOATING LOVE NOTE BUBBLE -->
      <div class="loveNote" id="treeLoveNote" aria-hidden="true"><p id="treeLoveNoteText"></p></div>

      <!-- SHOOTING STAR -->
      <div class="star" id="treeStar" aria-hidden="true"></div>

      <!-- REPLAY & MEMORIES BUTTONS -->
      <button class="replay" id="treeReplay" type="button" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true" width="15" height="15">
          <path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="currentColor" />
        </svg>
        Again
      </button>

      <button class="romance-orb-cta" id="treeMemoriesBtn" type="button" hidden>
        <span class="orb-cta-pulse">✦</span>
        <span class="orb-cta-text">Touch the Rising Stars to Continue</span>
      </button>

      <!-- UPPER-LEFT FLOATING FULLSCREEN TOGGLE -->
      <button type="button" class="corner-fullscreen-btn" id="romanceFullscreenBtn" aria-label="Toggle Full Screen" title="Toggle Fullscreen Edge-to-Edge">
        <span class="fs-icon" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
        </span>
        <span class="fs-text">Full Screen</span>
      </button>

      <!-- UPPER-RIGHT SPINNING MINI VINYL CD PLAYER -->
      <div class="corner-mini-cd-player" id="treeMusicToggle" role="button" aria-label="Toggle Music Player" title="Tap to Play / Pause Music">
        <div class="mini-cd-disc" id="treeMiniCd">
          <div class="cd-groove-rings"></div>
          <div class="cd-holo-sheen"></div>
          <div class="cd-center-sticker">
            <img src="${polaroids[0]?.image || '/images/couple/couple-01.webp'}" class="cd-cover-art" alt="Cover" />
            <span class="cd-center-spindle"></span>
          </div>
        </div>
        <div class="cd-track-pill" id="treeTrackPill">
          <div class="cd-pill-equalizer"><span></span><span></span><span></span></div>
          <span class="cd-pill-title">${audioTitle}</span>
        </div>
        <audio id="treeAudio" loop preload="auto">
          <source src="${audioSrc}" type="audio/mpeg" />
        </audio>
      </div>

      <!-- ================= SCENE 4: CELESTIAL STAR TIMELINE (FULL-SCREEN 60FPS EXPERIENCE) ================= -->
      <section class="romance-fullscreen-scene scene-stars-fullscreen" data-scene="4" id="sceneConstellation" style="display:none; opacity:0;">
        <!-- Fullscreen Cosmic Canvas Engine -->
        <div class="constellation-canvas-sticky" aria-hidden="true">
          <canvas id="constellationCanvas" class="constellation-fullscreen-canvas"></canvas>
        </div>

        <div class="scene-inner-wrap celestial-timeline-scene-wrap">
          <!-- Top Floating Cinematic Header -->
          <div class="stars-floating-header">
            <span class="stars-eyebrow">CHAPTER IV • CELESTIAL TIMELINE</span>
            <h2 class="stars-main-title">Written in the Stars</h2>
            <p class="stars-sub-hint">✦ Tap any glowing star along our path to ignite the constellation ✦</p>
          </div>

          <!-- Quick Selector Chips at top -->
          <div class="constellation-star-chips" id="constStarChips">
            ${constellationsList.map((c, i) => `
              <button type="button" class="const-star-chip ${i === 0 ? 'active' : ''}" data-idx="${i}">
                <span class="chip-star-icon">✦</span>
                <span class="chip-star-text">${c.title}</span>
              </button>
            `).join('')}
          </div>

          <!-- Vertical Celestial Stardust Timeline Track -->
          <div class="celestial-timeline-track" id="celestialTimelineTrack">
            <!-- Radiant Vertical Stardust Line -->
            <div class="celestial-timeline-spine">
              <div class="spine-glow-line" id="spineGlowLine"></div>
            </div>

            <div class="celestial-timeline-items">
              ${constellationsList.map((c, i) => `
                <div class="celestial-timeline-item ${i === 0 ? 'active' : ''}" data-star-idx="${i}" id="starTimelineItem-${i}" role="button" tabindex="0">
                  <!-- Glowing Node Anchor -->
                  <div class="celestial-timeline-node-wrap">
                    <div class="celestial-star-halo"></div>
                    <div class="celestial-star-node-glyph">
                      <span class="star-burst-symbol">✦</span>
                    </div>
                    <div class="celestial-star-num-badge">0${i + 1}</div>
                  </div>

                  <!-- Milestone Card -->
                  <div class="celestial-star-card">
                    <div class="star-card-glow-edge"></div>
                    <div class="star-card-header">
                      <div class="star-meta-group">
                        <span class="star-chapter-pill">STAR 0${i + 1} / 0${constellationsList.length}</span>
                        <span class="star-date-tag">${c.date || `Moment ${i + 1}`}</span>
                      </div>
                      <span class="star-astrology-glyph">★</span>
                    </div>

                    <h3 class="star-card-title">${c.title}</h3>
                    <p class="star-card-note">${c.note}</p>

                    <div class="star-card-footer">
                      <span class="star-orbit-quote">${i < constellationsList.length - 1 ? '✦ Tap star card to trace next light' : '✦ Final North Star — Tap to Warp ✦'}</span>
                      ${i === constellationsList.length - 1 ? `
                        <button type="button" class="btn-star-warp-trigger" id="btnTimelineWarp">
                          <span>✦ Ignite Hyperdrive Warp</span>
                        </button>
                      ` : `<span class="star-tap-beacon" aria-hidden="true">✦</span>`}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="scene-flow-cue" data-flow-target="5" id="starsFlowCue" role="button" tabindex="0">
            <span class="flow-cue-pulse">✦</span>
            <span>All stars aligned — tap here or glide downward to our Soundtrack</span>
          </div>
        </div>

        <!-- Hyperdrive Warp Overlay -->
        <div class="hyperdrive-warp-overlay" id="hyperdriveWarpOverlay">
          <div class="warp-speed-text">✦ ALL STARS ALIGNED • WARPING TO MIXTAPE ✦</div>
        </div>
      </section>

      <!-- ================= SCENE 5: INTERACTIVE MIXTAPE & REASONS ================= -->
      <section class="romance-fullscreen-scene scene-cassette-fullscreen" data-scene="5" id="sceneCassette" style="display:none; opacity:0;">
        <div class="scene-inner-wrap">
          <div class="romance-chapter-header">
            <span class="chapter-num-pill">CHAPTER V • THE SOUNDTRACK</span>
            <h3 class="chapter-title">The Soundtrack of Us</h3>
            <p class="chapter-desc">Spin our mixtape &amp; tap the reason card below to reveal our story</p>
          </div>

          <!-- Sakura Stereo Mixtape Cassette Player -->
          <div class="vintage-cassette-wrap" style="margin-bottom:24px; width:100%; max-width:540px;">
            <div class="cassette-body" id="vintageCassettePlayer">
              <div class="cassette-top-ridge"></div>
              <div class="cassette-label-area">
                <div class="cassette-label-header">
                  <span class="cassette-brand">🌸 SAKURA STEREO 90</span>
                  <span class="cassette-side">SIDE A • FOR ${recipient.toUpperCase()}</span>
                </div>
                <div class="cassette-title-line">
                  <span class="cassette-title-text" id="cassetteTitleText">${playlist[0].title} - ${playlist[0].artist || ''}</span>
                </div>
                <div class="cassette-window">
                  <div class="cassette-spool left-spool" id="spoolLeft">
                    <div class="spool-cog"></div>
                    <div class="tape-pack tape-pack-left" id="tapePackLeft"></div>
                  </div>
                  <div class="cassette-tape-bridge">
                    <div class="tape-ribbon-line"></div>
                  </div>
                  <div class="cassette-spool right-spool" id="spoolRight">
                    <div class="spool-cog"></div>
                    <div class="tape-pack tape-pack-right" id="tapePackRight"></div>
                  </div>
                </div>
                <div class="cassette-bottom-accent">
                  <span class="cassette-magnetic-head"></span>
                </div>
              </div>

              <!-- Cassette Scrub Progress Bar -->
              <div class="cassette-progress-container" id="cassetteProgressContainer">
                <span class="cassette-time-text" id="cassetteCurrentTime">0:00</span>
                <div class="cassette-progress-track" id="cassetteProgressTrack">
                  <div class="cassette-progress-fill" id="cassetteProgressBar"></div>
                </div>
                <span class="cassette-time-text" id="cassetteDuration">${playlist[0].duration || '3:45'}</span>
              </div>
            </div>

            <!-- Cassette Playback Controls -->
            <div class="cassette-deck-controls">
              <button type="button" class="btn-cassette-prev" id="btnCassettePrev" title="Previous Song" aria-label="Previous Song">
                <span>‹‹</span>
              </button>
              <button type="button" class="btn-cassette-play" id="btnCassettePlay">
                <span class="cassette-play-icon" id="cassettePlayIcon">▶</span>
                <span class="cassette-play-label" id="cassettePlayLabel">Play Melody</span>
              </button>
              <button type="button" class="btn-cassette-next" id="btnCassetteNext" title="Next Song" aria-label="Next Song">
                <span>››</span>
              </button>
              <div class="cassette-eq-bars" id="cassetteEqBars">
                <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
              </div>
            </div>
          </div>

          <!-- FULL VISIBLE INTERACTIVE PLAYLIST & STREAMING TABS -->
          <div class="mixtape-tracklist-card" id="mixtapeTracklist">
            <div class="tracklist-header">
              <div class="tracklist-header-left">
                <span class="tracklist-badge">✦ CHERRY BLOSSOM TRACKLIST</span>
                <h4 class="tracklist-title">Our Romantic Playlist</h4>
              </div>
              <span class="tracklist-count" id="tracklistCount">${playlist.length} Songs</span>
            </div>

            <!-- Tab Switcher (Mixtape Tracks / Spotify / YouTube) -->
            <div class="mixtape-source-tabs" id="mixtapeSourceTabs">
              <button type="button" class="source-tab-btn active" data-source="native">
                <span>♫</span> Mixtape Songs
              </button>
              <button type="button" class="source-tab-btn" data-source="spotify">
                <span>●</span> Spotify Dedicated
              </button>
              <button type="button" class="source-tab-btn" data-source="youtube">
                <span>▶</span> YouTube Playlist
              </button>
            </div>

            <!-- Tab 1: Native Playable Songs List (Always visible and clickable!) -->
            <div class="mixtape-tab-panel active" id="tabPanelNative">
              <div class="mixtape-songs-list" id="mixtapeSongsList">
                ${playlist.map((track, idx) => `
                  <div class="mixtape-song-row ${idx === 0 ? 'is-playing' : ''}" data-track-idx="${idx}" role="button" tabindex="0">
                    <div class="song-num-col">
                      <span class="song-num">${(idx + 1 < 10 ? '0' : '') + (idx + 1)}</span>
                      <div class="song-playing-bars"><span></span><span></span><span></span></div>
                    </div>
                    <div class="song-info-col">
                      <div class="song-name-row">
                        <span class="song-name">${track.title}</span>
                        ${track.tag ? `<span class="song-tag-pill">${track.tag}</span>` : ''}
                      </div>
                      <span class="song-artist">${track.artist || 'Romantic Dedication'}</span>
                    </div>
                    <div class="song-action-col">
                      <span class="song-duration">${track.duration || '3:45'}</span>
                      <button type="button" class="btn-play-song" aria-label="Play ${track.title}">
                        <span class="btn-song-icon">▶</span>
                      </button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Tab 2: Spotify Embed Container -->
            <div class="mixtape-tab-panel" id="tabPanelSpotify" style="display:none;">
              <div class="spotify-embed-container" style="width:100%; margin: 10px 0;">
                <div class="embed-header-badge"><span>🟢</span> SPOTIFY DEDICATED PLAYLIST</div>
                <iframe style="border-radius:18px; box-shadow:0 12px 36px rgba(0,0,0,0.5);" src="${spotifyEmbed || 'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator&theme=0'}" width="100%" height="352" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
              </div>
            </div>

            <!-- Tab 3: YouTube Embed Container -->
            <div class="mixtape-tab-panel" id="tabPanelYoutube" style="display:none;">
              <div class="youtube-embed-container" style="width:100%; margin: 10px 0;">
                <div class="embed-header-badge"><span>🔴</span> YOUTUBE SPECIAL PLAYLIST</div>
                <div class="youtube-responsive-box">
                  <iframe src="${youtubeEmbed || 'https://www.youtube.com/embed/videoseries?list=PL4fGSI1pDJn6O1E2_gWwO06j_qK9T7c04'}" title="YouTube player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
                </div>
              </div>
            </div>
          </div>

          <div class="reasons-showcase-wrap" style="width:100%; max-width:540px; margin-bottom:20px;">
            <div class="reasons-deck-header">
              <span class="reasons-deck-badge">WHY I LOVE YOU</span>
              <h4 class="reasons-deck-title">Reasons You Own My Heart</h4>
            </div>

            <div class="reason-hero-card interactive-flip-card" id="reasonHeroCard" role="button" tabindex="0" title="Tap card to flip to next reason">
              <div class="reason-card-gold-shine"></div>
              <span class="reason-card-badge" id="reasonCardBadge">REASON #1</span>
              <p class="reason-card-body" id="reasonCardBody">"${reasonsList[0]}"</p>
              <div class="reason-card-footer">
                <span class="reason-author">Tap card to reveal more ♡</span>
                <span class="reason-card-heart">♥</span>
              </div>
            </div>

            <div class="reasons-quick-pills" id="reasonsPills">
              ${reasonsList.map((_, i) => `
                <button type="button" class="reason-pill-item ${i === 0 ? 'active' : ''}" data-reason-idx="${i}">
                  #${i + 1}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="scene-flow-cue" data-flow-target="6" id="cassetteFlowCue" role="button" tabindex="0">
            <span class="flow-cue-pulse">✦</span>
            <span>Flip through all reasons, tap here, or glide down into Memory Reel</span>
          </div>
        </div>
      </section>

      <!-- ================= SCENE 6: 3D FLOATING WORLD REEL GALLERY (AVI VASHISHTA STYLE) ================= -->
      <section class="romance-fullscreen-scene scene-memory-book-fullscreen" data-scene="6" id="sceneTimeline" style="display:none; opacity:0;">
        <div class="scene-inner-wrap book-editorial-scene-wrap">
          <div class="romance-chapter-header">
            <span class="chapter-num-pill">CHAPTER VI • FLOATING MEMORIES</span>
            <h3 class="chapter-title">Our Timeless Memory Reel</h3>
            <p class="chapter-desc">⇄ Drag or swipe cards across 3D space • Tap any centered memory to unfold the next chapter ✦</p>
          </div>

          <!-- View Mode Toggle: 3D Reel vs Keepsake Book -->
          <div class="memory-mode-toggle" id="memoryModeToggle">
            <button type="button" class="mode-toggle-btn active" data-mode="reel" id="btnModeReel">
              <span>✦</span> 3D Floating Reel
            </button>
            <button type="button" class="mode-toggle-btn" data-mode="book" id="btnModeBook">
              <span>❦</span> Keepsake Book
            </button>
          </div>

          <!-- MODE 1: 3D CYLINDRICAL FLOATING REEL STAGE (AVI VASHISHTA STYLE) -->
          <div class="avi-reel-container" id="aviReelContainer">
            <div class="avi-reel-hint">
              <span>⇄ GRAB &amp; DRAG TO SPIN • HOVER TO TILT • TAP TO REVEAL STORY ⇄</span>
            </div>

            <!-- 3D Camera & Cylindrical World -->
            <div class="avi-3d-stage" id="avi3dStage">
              <div class="avi-3d-camera">
                <div class="avi-3d-scene" id="avi3dScene">
                  <!-- Populated dynamically with 3D cards -->
                </div>
              </div>
            </div>

            <!-- Focused Active Milestone Story Drawer / Glass Card -->
            <div class="avi-focused-story-card" id="aviFocusedStoryCard">
              <div class="focused-story-glow-edge"></div>
              <div class="focused-story-header">
                <div class="focused-badge-group">
                  <span class="focused-chapter-pill" id="aviFocusedBadge">CHAPTER 01</span>
                  <span class="focused-date-stamp" id="aviFocusedDate">${(milestonesList[0]?.date || 'June 14, 2022').toUpperCase()}</span>
                </div>
                <span class="focused-star-glyph">✨</span>
              </div>
              <h4 class="focused-story-title" id="aviFocusedTitle">${milestonesList[0]?.title || 'Where Our Story Began'}</h4>
              <p class="focused-story-desc" id="aviFocusedDesc">${milestonesList[0]?.desc || 'One single glance that stopped time. A brief hello that quietly turned into the most meaningful connection of my entire life.'}</p>
              
              <!-- Quick Chapter Selector Chips -->
              <div class="avi-chapter-chips" id="aviChapterChips">
                ${milestonesList.map((m, i) => `
                  <button type="button" class="avi-chip-btn ${i === 0 ? 'active' : ''}" data-idx="${i}">
                    <span>✦</span> ${m.tag || `Ch. ${i + 1}`}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- MODE 2: REALISTIC 3D KEEPSAKE BOOK (ACCESSIBLE VIA TOGGLE) -->
          <div class="realistic-memory-book-container" id="realisticBookContainer" style="display:none;">
            <!-- 3D Book Hardcover Chassis -->
            <div class="realistic-book-hardcover" id="realisticBookHardcover">
              <!-- Golden Brass Corner Trims -->
              <div class="book-corner-trim corner-tl"></div>
              <div class="book-corner-trim corner-tr"></div>
              <div class="book-corner-trim corner-bl"></div>
              <div class="book-corner-trim corner-br"></div>

              <!-- Draped Silk Satin Ribbon Bookmark -->
              <div class="book-satin-ribbon">
                <div class="ribbon-tail"></div>
              </div>

              <!-- Central Spine Gutter & Shadow -->
              <div class="book-spine-gutter"></div>

              <!-- Layered Paper Edge Thickness Effect (Bottom & Right) -->
              <div class="book-page-stack-edges"></div>

              <!-- Open Two-Page Editorial Spread -->
              <div class="book-spread-surface" id="bookSpreadSurface" title="Tap left half to turn back, right half to turn page">
                
                <!-- LEFT PAGE: Keepsake Gallery & Photo Mount -->
                <div class="book-page-leaf book-page-left" id="bookPageLeft">
                  <div class="paper-vintage-texture"></div>
                  <div class="page-inner-content">
                    <div class="page-top-header">
                      <span class="page-chapter-stamp" id="leftPageStamp">CH. 01 • PHOTO KEEPSAKE</span>
                      <span class="page-date-stamp" id="leftPageDate">${(milestonesList[0]?.date || 'June 14, 2022').toUpperCase()}</span>
                    </div>

                    <!-- Scrapbook Photo Mount with Golden Photo Corners -->
                    <div class="scrapbook-photo-mount">
                      <div class="photo-mount-corner pmc-tl"></div>
                      <div class="photo-mount-corner pmc-tr"></div>
                      <div class="photo-mount-corner pmc-bl"></div>
                      <div class="photo-mount-corner pmc-br"></div>
                      
                      <div class="photo-frame-inner">
                        <img src="${milestonesList[0]?.image || '/images/couple/couple-01.webp'}" class="storybook-photo" id="bookPhotoImg" alt="Keepsake Memory Photo" />
                        <div class="photo-satin-glare"></div>
                      </div>

                      <!-- Hand-pressed dried sakura petal pinned to photo -->
                      <div class="pressed-sakura-keepsake" title="Real pressed sakura petal">
                        <span class="petal-emoji">🌸</span>
                        <span class="petal-tape"></span>
                      </div>
                    </div>

                    <!-- Polaroid handwritten caption -->
                    <div class="photo-handwritten-note" id="bookPhotoCaption">
                      “${milestonesList[0]?.title || 'Where our worlds first touched'}”
                    </div>

                    <!-- Page Footer -->
                    <div class="page-bottom-footer">
                      <span class="page-num-gold" id="leftPageNum">PAGE 01</span>
                      <span class="page-brand-watermark">SACRED MEMORIES</span>
                    </div>
                  </div>
                </div>

                <!-- RIGHT PAGE: Magazine Editorial Prose & Typographic Spread -->
                <div class="book-page-leaf book-page-right" id="bookPageRight">
                  <div class="paper-vintage-texture"></div>
                  <div class="page-inner-content">
                    <div class="magazine-editorial-header">
                      <span class="editorial-overline" id="rightPageOverline">CHAPTER VI • MILESTONE 01</span>
                      <h4 class="editorial-headline" id="bookStoryTitle">${milestonesList[0]?.title || 'Where Our Story Began'}</h4>
                      <div class="editorial-divider-line">
                        <span class="divider-diamond">✦</span>
                      </div>
                    </div>

                    <div class="magazine-prose-container">
                      <p class="editorial-narrative" id="bookStoryProse">
                        <span class="narrative-drop-cap" id="bookDropCap">${(milestonesList[0]?.desc || 'One single glance that stopped time.')[0]}</span><span id="bookStoryRemaining">${(milestonesList[0]?.desc || 'One single glance that stopped time. A brief hello that quietly turned into the most meaningful connection of my entire life.').slice(1)}</span>
                      </p>

                      <!-- Editorial Pull Quote -->
                      <div class="editorial-pull-quote">
                        <span class="quote-mark-icon">“</span>
                        <p class="pull-quote-text" id="bookPullQuote">“${(milestonesList[0]?.desc || 'One single glance that stopped time.').slice(0, 52).trim()}…”</p>
                      </div>
                    </div>

                    <!-- Golden Wax Seal & Page Signature -->
                    <div class="magazine-hallmark-wrap">
                      <div class="magazine-wax-hallmark">
                        <span>🌸</span>
                      </div>
                      <div class="magazine-hallmark-text">
                        <span class="hallmark-title">ARCHIVED IN LOVE</span>
                        <span class="hallmark-sub">Eternal Keepsake Edition</span>
                      </div>
                    </div>

                    <!-- Interactive Page Flip Curl Tab on bottom-right corner -->
                    <div class="page-flip-curl-tab" id="bookPageCurlTab" title="Turn to next page">
                      <span class="curl-arrow">❯</span>
                      <span class="curl-hint">Turn</span>
                    </div>

                    <!-- Page Footer -->
                    <div class="page-bottom-footer">
                      <span class="page-brand-watermark">BLOSSOM EDITORIAL</span>
                      <span class="page-num-gold" id="rightPageNum">PAGE 02</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            <!-- Bottom Chapter Controller & Thumbnails -->
            <div class="book-magazine-controller">
              <div class="book-chapter-counter" id="bookChapterCounter">
                <span>Milestone 1 of ${milestonesList.length}</span>
              </div>

              <div class="book-chapter-pills" id="bookChapterPills">
                ${milestonesList.map((m, i) => `
                  <button type="button" class="book-chapter-pill ${i === 0 ? 'active' : ''}" data-page="${i}" title="${m.title}">
                    <span class="pill-dot"></span>
                    <span class="pill-label">${m.tag || `Ch. ${i + 1}`}</span>
                  </button>
                `).join('')}
              </div>

              <div class="book-gesture-hint">Tap page corner or swipe across spread to turn chapters • Turning past last page opens The Sacred Letter ✦</div>
            </div>
          </div>

          <div class="scene-flow-cue" data-flow-target="7" id="timelineFlowCue" role="button" tabindex="0">
            <span class="flow-cue-pulse">✦</span>
            <span>Tap centered memory card, turn final page, or glide downward to The Sacred Letter</span>
          </div>
        </div>
      </section>

      <!-- ================= SCENE 7: SACRED MATCH BURNING LETTER ================= -->
      <section class="romance-fullscreen-scene scene-letter-fullscreen" data-scene="7" id="sceneLetter" style="display:none; opacity:0;">
        <div class="scene-inner-wrap">
          <div class="romance-chapter-header">
            <span class="chapter-num-pill">CHAPTER VII • THE CONFESSION</span>
            <h3 class="chapter-title">The Sacred Letter</h3>
            <p class="chapter-desc" id="letterInstructionText">⇄ Rub matchstick across striker (or tap the wax seal) to melt the seal &amp; unseal ✦</p>
          </div>

          <div class="match-interactive-stage" id="matchInteractiveStage">
            <div class="match-striker-box" id="matchStrikerBox">
              <div class="match-striker-strip" id="matchStrikerStrip">
                <span class="striker-grit-texture"></span>
                <span class="striker-guidance-arrows">⇄ RUB MATCHSTICK HERE TO IGNITE ⇄</span>
              </div>
              <!-- 60FPS Sparks Canvas for physical friction rubbing -->
              <canvas id="matchSparksCanvas" class="match-sparks-canvas"></canvas>

              <div class="match-stick" id="matchStick" touch-action="none">
                <div class="match-head" id="matchHead">
                  <div class="match-flame" id="matchFlame" style="display:none;">
                    <div class="flame-outer"></div>
                    <div class="flame-mid"></div>
                    <div class="flame-core"></div>
                    <div class="flame-ember-sparks">
                      <span></span><span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
                <div class="match-wood"></div>
              </div>
            </div>

            <button type="button" class="btn-strike-match-action" id="btnStrikeMatch">
              <span class="match-icon">🔥</span> <span class="btn-match-text">Rub or Tap to Strike Match</span>
            </button>
          </div>

          <div class="wax-letter-container" id="waxLetterContainer" style="width:100%; max-width:580px; margin: 0 auto 24px;">
            <div class="wax-envelope-card" id="waxEnvelope">
              <div class="wax-seal-wrapper" id="waxSealWrapper">
                <div class="wax-seal-drip-pool"></div>
                <div class="wax-seal-stamp" id="waxSealStamp">
                  <span class="wax-monogram">👑</span>
                  <span class="wax-monogram-sub">ETERNAL</span>
                </div>
                <div class="wax-ember-cloud" id="waxEmberCloud"></div>
                <div class="wax-hint-text">Royal wax seal melts to reveal confession</div>
              </div>

              <!-- Animated Fiery Burn Overlay -->
              <div class="envelope-burn-mask" id="envelopeBurnMask" style="display:none;"></div>
              
              <div class="parchment-letter-body" id="parchmentLetter">
                <div class="parchment-gold-border">
                  <div class="parchment-header-crest">
                    <span class="crest-wings">❦</span>
                    <span class="crest-title">AMOR VINCIT OMNIA</span>
                    <span class="crest-wings">❦</span>
                  </div>
                  <div class="parchment-subcrest">SACRED TESTAMENT OF ETERNAL LOVE</div>
                  <div class="parchment-divider">✧ ✦ ✧</div>

                  <div class="letter-text-flow" id="letterTextFlow">
                    ${letterBody.split('\n\n').map(p => `<p class="letter-p">${p.split('\n').join('<br/>')}</p>`).join('')}
                  </div>

                  <div class="letter-signoff interactive-signoff" id="letterSignoff" role="button" tabindex="0" title="Tap heart seal to send wishes skyward">
                    <div class="signoff-quote">"In every lifetime, in every universe — always you."</div>
                    <div class="signoff-heart" id="letterHeartSeal">♡</div>
                    <div class="signoff-author">Yours Eternally, <strong>${sender}</strong></div>
                    <div class="signoff-continue-hint">✦ Tap heart seal or glide down for Twilight Sky Lanterns ✦</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="scene-flow-cue" data-flow-target="8" id="letterForwardAction" style="display:none;" role="button" tabindex="0">
            <span class="flow-cue-pulse">✦</span>
            <span>Our words take flight — tap here or glide down into Sky Lanterns</span>
          </div>
        </div>
      </section>

      <!-- ================= SCENE 8: TWILIGHT SKY LANTERNS ================= -->
      <section class="romance-fullscreen-scene" data-scene="8" id="sceneLanterns" style="display:none; opacity:0;">
        <div class="scene-inner-wrap">
          <div class="romance-chapter-header lanterns-header-contrast">
            <span class="chapter-num-pill lantern-pill-dark">CHAPTER VIII • INFINITE WISHES</span>
            <h3 class="chapter-title lantern-title-glow">Twilight Sky Lanterns</h3>
            <p class="chapter-desc lantern-desc-glow">Tap anywhere in the evening sky to release glowing wishes. After launching lanterns, ascend to our Treaty ✦</p>
          </div>

          <div class="sky-lanterns-wrapper" id="skyLanternsTapStage">
            <div class="lanterns-threejs-container" id="lanternsSkyStage"></div>
            <div class="floating-lantern-field" id="floatingLanternField" aria-hidden="true"></div>
            <div class="lanterns-actions">
              <button type="button" class="btn-release-lantern" id="btnReleaseMoreLanterns">
                ✦ Release 6 Sky Lanterns ✦
              </button>
            </div>
          </div>

          <div class="scene-flow-cue lanterns-flow-cue" data-flow-target="9" id="lanternsFlowCue" role="button" tabindex="0">
            <span class="flow-cue-pulse">✦</span>
            <span>As lanterns rise, tap here or glide upward to seal the Treaty of Devotion</span>
          </div>
        </div>
      </section>

      <!-- ================= SCENE 9 & 10: TREATY OF DEVOTION & CLEAN REWATCH ================= -->
      <section class="romance-fullscreen-scene romance-grand-finale-scene" data-scene="9" id="sceneFinale" style="display:none; opacity:0;">
        <div class="scene-inner-wrap">
          <div class="romance-chapter-header">
            <span class="chapter-num-pill">CHAPTER IX • SACRED TREATY</span>
            <h3 class="chapter-title">Treaty of Eternal Devotion</h3>
            <p class="chapter-desc">A sacred eternal covenant. Sign with your hand &amp; tap our golden royal seal ✦</p>
          </div>

          <div class="treaty-scroll-frame">
            <div class="treaty-ornate-border">
              <div class="treaty-header-emblem" aria-hidden="true">❦</div>
              <span class="treaty-sub-title">SOLEMN COVENANT OF LOVE</span>
              <h4 class="treaty-couple-names">${recipient} &amp; ${sender}</h4>
              
              <p class="treaty-vow-text" id="treatyVowDisplay">
                "${data.treatyVow || "I promise to love you on peaceful mornings and in wild storms, to cherish your laugh, to support your dreams, and to walk hand-in-hand with you through every tomorrow across lifetimes."}"
              </p>

              <!-- REAL INTERACTIVE DIGITAL SIGNATURE CANVAS -->
              <div class="treaty-signature-station">
                <div class="signature-canvas-label">
                  <span>DRAW YOUR SIGNATURE IN GOLDEN INK:</span>
                  <button type="button" class="btn-clear-sig" id="btnClearTreatySig">↺ Clear</button>
                </div>
                <div class="signature-canvas-wrapper" id="signatureCanvasWrapper">
                  <canvas id="treatySignatureCanvas" class="treaty-signature-canvas"></canvas>
                  <div class="signature-watermark-text" id="sigWatermark">Sign with finger or stylus here ✍️</div>
                </div>
                
                <div class="treaty-signature-footer">
                  <div class="treaty-date-col">
                    <span class="treaty-footer-label">DATE OF SIGNING</span>
                    <span class="treaty-footer-val">${new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div class="treaty-seal-col">
                    <div class="golden-wax-stamp-stamp" id="goldenWaxStamp">
                      <span class="stamp-crest">💍</span>
                      <span class="stamp-text">ETERNAL</span>
                    </div>
                  </div>
                  <div class="treaty-witness-col">
                    <span class="treaty-footer-label">WITNESSED BY</span>
                    <span class="treaty-footer-val">The Stars &amp; Universe</span>
                  </div>
                </div>

                <div class="signature-status-badge" id="signatureStatusBadge" style="display:none;">
                  ✦ OFFICIALLY SIGNED &amp; AFFIXED FOR ETERNITY ✦
                </div>

                <button type="button" class="btn-affix-treaty" id="btnAffixTreaty">
                  💍 Affix Royal Seal &amp; Sign Treaty
                </button>
              </div>
            </div>
          </div>

          <!-- ACT X: HEARTFELT THANK YOU & CLEAN REWATCH OPTION -->
          <div class="masterpiece-thank-you-card" id="masterpieceThankYouCard">
            <div class="thank-you-crest">🌸</div>
            <h3 class="thank-you-title">Thank You, My Dearest ${recipient}</h3>
            <p class="thank-you-message">
              Every second by your side is a gift I cherish with all my soul. Thank you for filling my universe with soft light, endless laughter, and boundless warmth. Here is to our forever.
            </p>
            <div class="thank-you-signature">— Yours Forever, ${sender} ♡</div>

            <div class="masterpiece-watch-again-block">
              <button type="button" class="btn-watch-again-masterpiece" id="btnWatchAgainMasterpiece" title="Relive our story from the very beginning">
                <span class="watch-again-icon">↺</span>
                <span class="watch-again-text">Relive Our Story from the Beginning 🌸</span>
              </button>
              <p class="watch-again-note">Rewinds the music &amp; restarts our continuous romantic odyssey from Act 1</p>
            </div>
          </div>
        </div>
      </section>

      <!-- VIGNETTE & FINE GRAIN LENS -->
      <div class="grade" aria-hidden="true">
        <div class="grade__vignette"></div>
        <div class="grade__grain"></div>
      </div>
    </div>
  `;

  // DOM Elements
  const stage = container.querySelector('#treeFilmStage');
  const master3DCanvas = container.querySelector('#romanceMaster3D');
  const portalFlashOverlay = container.querySelector('#portalFlashOverlay');
  const gate = container.querySelector('#treeGate');
  const viralFlowerBtn = container.querySelector('#viralFlowerBtn');
  const burstCanvas = container.querySelector('#blossomBurstCanvas');
  const canvas = container.querySelector('#treeCanvas');
  const ctx = canvas.getContext('2d');

  const hero = container.querySelector('#treeHero');
  const eyebrow = container.querySelector('#treeEyebrow');
  const hint = container.querySelector('#treeHint');
  const motes = container.querySelector('#treeMotes');
  const target = container.querySelector('#treeTarget');
  const targetHeart = container.querySelector('#treeTargetHeart');
  const heartGlow = target.querySelector('.heart__glow');
  const aim = container.querySelector('#treeAim');

  const archery = container.querySelector('#treeArchery');
  const bow = container.querySelector('#treeBow');
  const arrow = container.querySelector('#treeArrow');
  const tip = container.querySelector('#treeTip');
  const strL = container.querySelector('#treeStrL');
  const strR = container.querySelector('#treeStrR');
  const serving = container.querySelector('#treeServing');
  const btnTreeQuickShoot = container.querySelector('#btnTreeQuickShoot');

  const flood = container.querySelector('#treeFlood');
  const field = container.querySelector('#treeField');
  const camera = container.querySelector('#treeCamera');
  const fgrid = container.querySelector('#treeFgrid');
  const kEyebrow = container.querySelector('#treeKEyebrow');
  const kSub = container.querySelector('#treeKSub');
  const barTop = container.querySelector('#treeBarTop');
  const barBot = container.querySelector('#treeBarBot');
  const uline = container.querySelector('#treeUline')?.querySelector('.uline__path');
  const bloom = container.querySelector('#treeBloom');

  const wishEl = container.querySelector('#treeWish');
  const replay = container.querySelector('#treeReplay');
  const memoriesBtn = container.querySelector('#treeMemoriesBtn');
  const memories = container.querySelector('#treeMemories');
  const memoriesClose = container.querySelector('#treeMemoriesClose');

  const loveNote = container.querySelector('#treeLoveNote');
  const loveNoteText = container.querySelector('#treeLoveNoteText');
  const starEl = container.querySelector('#treeStar');
  const wishBtn = container.querySelector('#treeWishBtn');
  const shuffleBtn = container.querySelector('#treeShuffleBtn');
  const shuffleText = container.querySelector('#treeShuffleText');

  // Mini CD Music controls
  const musicToggle = container.querySelector('#treeMusicToggle');
  const miniCd = container.querySelector('#treeMiniCd');
  const trackPill = container.querySelector('#treeTrackPill');
  const audioEl = container.querySelector('#treeAudio');

  function isPreviewOrEditor() {
    return Boolean(window.isCelebrationEditorMode) ||
      Boolean(document.querySelector('.studio-layout')) ||
      Boolean(container.closest('.studio-layout, #previewContainer, #landingPreviewMount, .preview-frame-container'));
  }

  function getStageSize() {
    const w = stage?.clientWidth || container.clientWidth || window.innerWidth || 400;
    const h = stage?.clientHeight || container.clientHeight || window.innerHeight || 700;
    return { w, h };
  }

  // Shared template state hoisted before any initialization calls to avoid TDZ errors
  let currentScene = 1;
  let isTransitioning = false;
  let gateOpened = false;
  let played = false;
  let drawing = false;
  let startPX = 0;
  let startPY = 0;
  let startDraw = 0;
  let filmTL = null;
  let autoFireTween = null;
  let autoFireDelay = null;
  let heroIntroTL = null;
  let master3D = null;
  let isWarping = false;
  let isPlaying = false;
  let pillTimer = null;
  let zoomInstance = null;
  let gateTransitionTimer = null;
  let makerAutoOpenTimer = null;
  let treeAutoAdvanceTimer = null;
  let starTimer = null;
  let starTimerInterval = null;
  let constRafId = 0;
  let aviRafId = 0;
  let mixtapeTimer = null;
  let reasonsAutoTimer = null;
  let milestoneTimer = null;
  let letterTimer = null;
  let letterRevealTimer = null;
  let warpTimer = null;
  let lanternsTimer = null;

  // Keep Acts 1 & 4 hidden behind Scene 1's opening gate until entered
  if (hero) gsap.set(hero, { autoAlpha: 0 });
  if (canvas) gsap.set(canvas, { opacity: 0 });

  // Fullscreen button & auto-fullscreen controls
  const fullscreenBtn = container.querySelector('#romanceFullscreenBtn');
  function toggleFullscreen() {
    if (isPreviewOrEditor()) return;
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const fn = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
        if (fn) fn.call(docEl).catch(() => {});
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if (exit) exit.call(document).catch(() => {});
      }
    } catch (_) {}
  }
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', toggleFullscreen);
  }

  const FS_ENTER_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
  const FS_EXIT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6m10-10h-6V4m0 6 7-7M3 21l7-7"/></svg>';
  function updateFsButton() {
    if (!fullscreenBtn) return;
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const icon = fullscreenBtn.querySelector('.fs-icon');
    const text = fullscreenBtn.querySelector('.fs-text');
    if (icon) icon.innerHTML = isFs ? FS_EXIT_SVG : FS_ENTER_SVG;
    if (text) text.textContent = isFs ? 'Exit' : 'Full Screen';
  }
  document.addEventListener('fullscreenchange', updateFsButton);
  document.addEventListener('webkitfullscreenchange', updateFsButton);

  // Math helpers
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeOutBack = (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  // Tone & Audio generator
  let audioCtx = null;
  function chime(f1 = 720, f2 = 900) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t0 = audioCtx.currentTime;
      [[f1, t0], [f2, t0 + 0.08]].forEach(([f, t]) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(t);
        o.stop(t + 0.24);
      });
    } catch (_) {}
  }

  // Tactile paper turn sound for flipbook
  function playPageTurnSound() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const bufferSize = Math.floor(audioCtx.sampleRate * 0.14);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const bufData = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        bufData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.035));
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1750;
      filter.Q.value = 1.1;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.09, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.13);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      noise.start();
    } catch (_) {}
  }

  // --- SHARED REALISTIC 3D SKY LANTERN ASSETS (LATHE RICE-PAPER + CANDLE FLAME + GLOW HALO) ---
  function createRealisticLanternAssets() {
    const profilePts = [
      new THREE.Vector2(0.74, -1.65),
      new THREE.Vector2(0.95, -1.25),
      new THREE.Vector2(1.28, -0.45),
      new THREE.Vector2(1.48, 0.35),
      new THREE.Vector2(1.36, 1.05),
      new THREE.Vector2(0.95, 1.52),
      new THREE.Vector2(0.45, 1.72),
      new THREE.Vector2(0.01, 1.76)
    ];
    const bodyGeo = new THREE.LatheGeometry(profilePts, 28);

    const texCanvas = document.createElement('canvas');
    texCanvas.width = 256;
    texCanvas.height = 256;
    const tCtx = texCanvas.getContext('2d');
    const paperGrad = tCtx.createLinearGradient(0, 256, 0, 0);
    paperGrad.addColorStop(0.0, '#fffef2');
    paperGrad.addColorStop(0.18, '#fef08a');
    paperGrad.addColorStop(0.45, '#fb923c');
    paperGrad.addColorStop(0.76, '#c2410c');
    paperGrad.addColorStop(1.0, '#6b1d12');
    tCtx.fillStyle = paperGrad;
    tCtx.fillRect(0, 0, 256, 256);

    tCtx.strokeStyle = 'rgba(72, 18, 8, 0.24)';
    tCtx.lineWidth = 2;
    for (let rx = 0; rx < 256; rx += 32) {
      tCtx.beginPath();
      tCtx.moveTo(rx, 0);
      tCtx.lineTo(rx, 256);
      tCtx.stroke();
    }
    tCtx.strokeStyle = 'rgba(255, 240, 200, 0.14)';
    tCtx.lineWidth = 1;
    for (let ry = 28; ry < 240; ry += 42) {
      tCtx.beginPath();
      tCtx.moveTo(0, ry);
      tCtx.lineTo(256, ry);
      tCtx.stroke();
    }
    const paperTex = new THREE.CanvasTexture(texCanvas);
    paperTex.colorSpace = THREE.SRGBColorSpace;

    const bodyMat = new THREE.MeshBasicMaterial({
      map: paperTex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.94
    });

    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128;
    haloCanvas.height = 128;
    const hCtx = haloCanvas.getContext('2d');
    const hGrad = hCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    hGrad.addColorStop(0.0, 'rgba(255, 247, 200, 0.95)');
    hGrad.addColorStop(0.28, 'rgba(251, 146, 60, 0.55)');
    hGrad.addColorStop(0.65, 'rgba(234, 88, 12, 0.18)');
    hGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(haloCanvas);

    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });

    const rimGeo = new THREE.TorusGeometry(0.75, 0.045, 8, 24);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x3f1d0b });
    const flameGeo = new THREE.SphereGeometry(0.22, 12, 10);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });

    function spawnMesh() {
      const group = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -1.64;

      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.scale.set(0.85, 1.35, 0.85);
      flame.position.y = -1.42;

      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(6.4, 7.2, 1);
      halo.position.y = -0.35;

      group.add(halo, body, rim, flame);
      group.userData.halo = halo;
      group.userData.flame = flame;
      return group;
    }

    function dispose() {
      bodyGeo.dispose();
      bodyMat.dispose();
      paperTex.dispose();
      haloTex.dispose();
      haloMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      flameGeo.dispose();
      flameMat.dispose();
    }

    return { spawnMesh, dispose };
  }

  // --- THREE.JS 3D TWILIGHT LANTERNS & CELESTIAL STARFIELD ---
  let threeLanternsSky = null;
  function initThreeLanternsSky(mountEl) {
    if (!mountEl || typeof window === 'undefined') return null;
    try {
      const w = mountEl.clientWidth || 440;
      const h = mountEl.clientHeight || 380;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(52, w / h, 1, 1000);
      camera.position.set(0, -6, 46);

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;';
      mountEl.appendChild(renderer.domElement);

      const starCount = 480;
      const starGeo = new THREE.BufferGeometry();
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount * 3; i += 3) {
        starPos[i] = (Math.random() - 0.5) * 180;
        starPos[i + 1] = (Math.random() - 0.5) * 140;
        starPos[i + 2] = -25 - Math.random() * 80;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xffedd5,
        size: 1.2,
        transparent: true,
        opacity: 0.78
      });
      const starField = new THREE.Points(starGeo, starMat);
      scene.add(starField);

      const lanternAssets = createRealisticLanternAssets();
      const lanternGroup = new THREE.Group();
      scene.add(lanternGroup);

      const lanterns = [];
      function addLanternMesh(initY = null) {
        const mesh = lanternAssets.spawnMesh();
        const depthZ = -22 + Math.random() * 34;
        mesh.position.x = (Math.random() - 0.5) * 44;
        mesh.position.y = initY !== null ? initY : -30 - Math.random() * 14;
        mesh.position.z = depthZ;
        mesh.rotation.y = Math.random() * Math.PI * 2;
        mesh.rotation.z = (Math.random() - 0.5) * 0.14;
        const depthScale = Math.max(0.45, Math.min(1.15, (depthZ + 45) / 52));
        mesh.scale.setScalar(depthScale);
        const speed = (Math.random() * 0.045 + 0.035) * (0.7 + depthScale * 0.5);
        const swaySpeed = Math.random() * 1.1 + 0.6;
        const swayOffset = Math.random() * Math.PI * 2;
        lanternGroup.add(mesh);
        lanterns.push({ mesh, speed, swaySpeed, swayOffset });
      }

      for (let i = 0; i < 16; i++) {
        addLanternMesh(-24 + (i * 3.4) + Math.random() * 3);
      }

      let animId = 0;
      let isPaused = false;
      let isDestroyed = false;
      const batchTimers = new Set();
      let clock = new THREE.Clock();
      let mousePX = 0, mousePY = 0;

      const handlePointer = (e) => {
        const rect = mountEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          mousePX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          mousePY = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
        }
      };
      mountEl.addEventListener('pointermove', handlePointer, { passive: true });

      function animate() {
        if (isPaused || isDestroyed) {
          animId = 0;
          return;
        }
        const time = clock.getElapsedTime();
        camera.position.x += (mousePX * 3.2 - camera.position.x) * 0.04;
        camera.position.y += (-6 + mousePY * 2.2 - camera.position.y) * 0.04;
        camera.lookAt(0, 2, 0);

        for (let i = lanterns.length - 1; i >= 0; i--) {
          const l = lanterns[i];
          l.mesh.position.y += l.speed;
          l.mesh.position.x += Math.sin(time * l.swaySpeed + l.swayOffset) * 0.028;
          l.mesh.rotation.z = Math.sin(time * l.swaySpeed + l.swayOffset) * 0.08;
          l.mesh.rotation.y += 0.004;
          const flicker = 0.94 + Math.sin(time * 7.5 + l.swayOffset * 3) * 0.06;
          if (l.mesh.userData.halo) {
            l.mesh.userData.halo.scale.set(6.4 * flicker, 7.2 * flicker, 1);
          }
          if (l.mesh.position.y > 42) {
            l.mesh.position.y = -32;
            l.mesh.position.x = (Math.random() - 0.5) * 44;
          }
        }

        starMat.opacity = 0.65 + Math.sin(time * 2.1) * 0.2;
        renderer.render(scene, camera);
        animId = requestAnimationFrame(animate);
      }
      animate();

      return {
        releaseBatch(count = 6) {
          for (let i = 0; i < count; i++) {
            const tid = setTimeout(() => {
              batchTimers.delete(tid);
              if (!isDestroyed && lanterns.length < 36) addLanternMesh(-30 - Math.random() * 5);
            }, i * 180);
            batchTimers.add(tid);
          }
        },
        pause() {
          isPaused = true;
          if (animId) {
            cancelAnimationFrame(animId);
            animId = 0;
          }
        },
        resume() {
          if (isDestroyed || !isPaused) return;
          isPaused = false;
          const nw = mountEl.clientWidth || w;
          const nh = mountEl.clientHeight || h;
          if (nw > 0 && nh > 0) {
            camera.aspect = nw / nh;
            camera.updateProjectionMatrix();
            renderer.setSize(nw, nh);
          }
          if (!animId) animId = requestAnimationFrame(animate);
        },
        destroy() {
          isDestroyed = true;
          isPaused = true;
          if (animId) cancelAnimationFrame(animId);
          animId = 0;
          batchTimers.forEach((tid) => clearTimeout(tid));
          batchTimers.clear();
          mountEl.removeEventListener('pointermove', handlePointer);
          renderer.dispose();
          starGeo.dispose();
          starMat.dispose();
          lanternAssets.dispose();
          if (renderer.domElement?.parentNode) {
            renderer.domElement.parentNode.removeChild(renderer.domElement);
          }
        }
      };
    } catch (err) {
      console.warn("Three.js lantern scene setup error:", err);
      return null;
    }
  }

  // --- LENIS LUXURY MOMENTUM SCROLLING ---
  let lenisInstance = null;
  let lenisRafId = 0;
  function initLenisScroll() {
    if (lenisInstance || !memories || typeof window === 'undefined') return;
    try {
      lenisInstance = new Lenis({
        wrapper: memories,
        content: memories.firstElementChild || memories,
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false
      });
      function raf(time) {
        lenisInstance?.raf(time);
        lenisRafId = requestAnimationFrame(raf);
      }
      lenisRafId = requestAnimationFrame(raf);
    } catch (e) {
      console.warn("Lenis initialization skipped:", e);
    }
  }

  function destroyLenisScroll() {
    if (lenisRafId) cancelAnimationFrame(lenisRafId);
    if (lenisInstance) {
      lenisInstance.destroy();
      lenisInstance = null;
    }
  }

  // --- TREE ENGINE (Act 4) ---
  const BLOSSOM_PALETTES = [
    { c0: '#ffe1ec', c1: '#ff80aa' },
    { c0: '#ffd0e0', c1: '#f4577f' },
    { c0: '#ffc4d2', c1: '#e23b67' },
    { c0: '#ffd9c4', c1: '#ff8a5b' },
    { c0: '#ffeec2', c1: '#f6b13e' },
    { c0: '#ffd2e6', c1: '#e84d9a' },
  ];

  const TIMINGS = {
    trunkStart: 0.10,
    branchSpan: 1.80,
    bloomT0: 1.25,
    bloomSpan: 2.00,
    petalT0: 2.45,
    noteStart: 0.45,
    done: 4.60,
  };

  const SPRITE_SIZE = 168;

  function heartShape(c, x, top, w, h) {
    c.beginPath();
    c.moveTo(x, top + h * 0.28);
    c.bezierCurveTo(x, top, x - w * 0.5, top, x - w * 0.5, top + h * 0.28);
    c.bezierCurveTo(x - w * 0.5, top + h * 0.60, x - w * 0.16, top + h * 0.80, x, top + h);
    c.bezierCurveTo(x + w * 0.16, top + h * 0.80, x + w * 0.5, top + h * 0.60, x + w * 0.5, top + h * 0.28);
    c.bezierCurveTo(x + w * 0.5, top, x, top, x, top + h * 0.28);
    c.closePath();
  }

  function makeBlossom({ c0, c1 }, soft) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = SPRITE_SIZE;
    const c = cv.getContext('2d');
    const w = SPRITE_SIZE * 0.62, h = SPRITE_SIZE * 0.58, x = SPRITE_SIZE / 2, top = SPRITE_SIZE * 0.17;

    c.save();
    c.shadowColor = 'rgba(150,38,72,0.32)';
    c.shadowBlur = SPRITE_SIZE * 0.085;
    c.shadowOffsetY = SPRITE_SIZE * 0.05;
    c.fillStyle = c1;
    heartShape(c, x, top, w, h);
    c.fill();
    c.restore();

    const g = c.createRadialGradient(x - w * 0.20, top + h * 0.20, h * 0.04, x, top + h * 0.42, h * 0.92);
    g.addColorStop(0, c0);
    g.addColorStop(0.55, c1);
    g.addColorStop(1, '#be123c');
    heartShape(c, x, top, w, h);
    c.fillStyle = g;
    c.fill();

    c.save();
    c.globalCompositeOperation = 'source-atop';
    const g2 = c.createLinearGradient(0, top, 0, top + h);
    g2.addColorStop(0, 'rgba(255,255,255,0.48)');
    g2.addColorStop(0.35, 'rgba(255,255,255,0)');
    g2.addColorStop(1, 'rgba(110,16,46,0.26)');
    c.fillStyle = g2;
    c.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    c.globalAlpha = 0.55;
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(x - w * 0.15, top + h * 0.24, w * 0.17, h * 0.11, -0.5, 0, Math.PI * 2);
    c.fill();
    c.restore();

    if (!soft) return cv;

    const cv2 = document.createElement('canvas');
    cv2.width = cv2.height = SPRITE_SIZE;
    const c2 = cv2.getContext('2d');
    c2.filter = 'blur(2.6px)';
    c2.drawImage(cv, 0, 0);
    c2.filter = 'none';
    c2.globalCompositeOperation = 'source-atop';
    c2.globalAlpha = 0.42;
    c2.fillStyle = '#fff3ea';
    c2.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    return cv2;
  }

  function makeBokeh(rgb) {
    const S = 128, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, `rgba(${rgb},0.9)`);
    g.addColorStop(0.45, `rgba(${rgb},0.22)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, S, S);
    return cv;
  }

  function makeSparkle() {
    const S = 64, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const c = cv.getContext('2d');
    const m = S / 2;
    const g = c.createRadialGradient(m, m, 0, m, m, m);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.25, 'rgba(255,236,200,0.5)');
    g.addColorStop(1, 'rgba(255,236,200,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(m, m, m, 0, 6.2832);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.95)';
    c.translate(m, m);
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      c.moveTo(0, -m);
      c.quadraticCurveTo(0, 0, m, 0);
      c.quadraticCurveTo(0, 0, 0, m);
      c.quadraticCurveTo(0, 0, -m, 0);
      c.quadraticCurveTo(0, 0, 0, -m);
      c.fill();
      c.rotate(Math.PI / 4);
      c.scale(0.5, 0.5);
    }
    return cv;
  }

  let SPR = { crisp: [], soft: [] }, BOKEH = [], SPARKLE = null;
  function buildSprites() {
    SPR = {
      crisp: BLOSSOM_PALETTES.map((b) => makeBlossom(b, false)),
      soft: BLOSSOM_PALETTES.map((b) => makeBlossom(b, true)),
    };
    BOKEH = [makeBokeh('255,224,188'), makeBokeh('255,196,214'), makeBokeh('255,238,210')];
    SPARKLE = makeSparkle();
  }

  function drawSprite(sprite, x, y, size, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, -size * 0.5, -size * 0.47, size, size);
    ctx.restore();
  }

  let heartPoly = null;
  function buildHeartPoly() {
    const raw = [];
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      raw.push([x, y]);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2, hw = (maxX - minX) / 2, hh = (maxY - minY) / 2;
    heartPoly = raw.map(([x, y]) => [(x - midX) / hw, (y - midY) / hh]);
  }

  function pointInPoly(x, y) {
    let inside = false;
    const p = heartPoly;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y !== yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  let W = 0, H = 0, dpr = 1;
  let cx = 0, cy = 0, rx = 0, ry = 0, groundY = 0;
  let branches = [], hearts = [], petals = [], rested = [], orbs = [], floaters = [], twinkles = [];
  let bgGrad = null, glowGrad = null, groundGrad = null, rayGrad = null, rayMaxR = 0;
  let bgCacheCanvas = null, branchesCacheCanvas = null, branchesCached = false;
  let treeSceneDirty = false;

  const quad = (b, t) => {
    const m = 1 - t, a = m * m, k = 2 * m * t, d = t * t;
    return { x: a * b.x1 + k * b.cx + d * b.x2, y: a * b.y1 + k * b.cy + d * b.y2 };
  };

  function barkGrad(x1, y1, x2, y2, depth) {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, `hsl(348 26% ${26 + depth * 3}%)`);
    g.addColorStop(1, `hsl(346 24% ${40 + depth * 5}%)`);
    return g;
  }

  function buildScene() {
    branches = []; hearts = []; petals = []; rested = []; twinkles = []; orbs = []; floaters = [];
    branchesCached = false;
    treeSceneDirty = false;
    buildHeartPoly();

    const wide = W / H > 1.2;
    cx = W * (wide ? 0.57 : 0.5);
    cy = H * (wide ? 0.37 : 0.38);
    ry = Math.min(H * (wide ? 0.33 : 0.33), W * 0.34);
    rx = ry * 1.16;
    groundY = H * 0.93;

    bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#fff3e9');
    bgGrad.addColorStop(0.46, '#ffe7d6');
    bgGrad.addColorStop(0.78, '#fcd9c4');
    bgGrad.addColorStop(1, '#f3c4b5');

    glowGrad = ctx.createRadialGradient(cx, cy, ry * 0.1, cx, cy, ry * 1.55);
    glowGrad.addColorStop(0, 'rgba(255,219,170,0.6)');
    glowGrad.addColorStop(0.5, 'rgba(255,170,150,0.2)');
    glowGrad.addColorStop(1, 'rgba(255,170,150,0)');

    groundGrad = ctx.createRadialGradient(cx, H * 1.02, ry * 0.2, cx, H * 1.02, ry * 1.6);
    groundGrad.addColorStop(0, 'rgba(255,205,165,0.5)');
    groundGrad.addColorStop(1, 'rgba(255,205,165,0)');

    rayMaxR = Math.hypot(W, H) * 1.1;
    rayGrad = ctx.createLinearGradient(0, 0, rayMaxR, 0);
    rayGrad.addColorStop(0, 'rgba(255,232,190,0.10)');
    rayGrad.addColorStop(0.5, 'rgba(255,214,170,0.05)');
    rayGrad.addColorStop(1, 'rgba(255,214,170,0)');

    // Pre-bake static background gradient + warm ground glow once per resize
    if (!bgCacheCanvas) bgCacheCanvas = document.createElement('canvas');
    bgCacheCanvas.width = Math.max(1, Math.round(W * dpr));
    bgCacheCanvas.height = Math.max(1, Math.round(H * dpr));
    const bgC = bgCacheCanvas.getContext('2d');
    bgC.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgC.fillStyle = bgGrad;
    bgC.fillRect(0, 0, W, H);
    bgC.globalCompositeOperation = 'lighter';
    bgC.fillStyle = groundGrad;
    bgC.fillRect(0, 0, W, H);

    for (let i = 0; i < 11; i++) {
      orbs.push({
        x: rand(0, W), y: rand(0, H), r: rand(W * 0.05, W * 0.17),
        vy: rand(-6, -16), drift: rand(-0.3, 0.3), phase: rand(0, 6.28),
        alpha: rand(0.05, 0.13), sprite: pick(BOKEH)
      });
    }

    const FN = wide ? 18 : 15;
    for (let i = 0; i < FN; i++) {
      const depth = Math.random();
      floaters.push({
        x: rand(0, W), y: rand(-H * 0.1, H * 1.1), depth,
        idx: (Math.random() * BLOSSOM_PALETTES.length) | 0,
        box: lerp(Math.min(W, H) * 0.025, Math.min(W, H) * 0.075, depth),
        vy: lerp(7, 20, depth), sway: rand(8, 22), phase: rand(0, 6.28),
        rot: rand(-0.4, 0.4), vrot: rand(-0.5, 0.5),
        baseA: lerp(0.16, 0.5, depth), soft: depth < 0.45,
      });
    }

    const baseX = cx, baseY = H * 1.0;
    const trunkTopY = cy + ry * 0.62;
    const trunkW = Math.max(9, W * 0.024);
    const limbLen = ry * 0.6;
    const insidePx = (x, y, m = 0.9) => pointInPoly((x - cx) / (rx * m), (cy - y) / (ry * m));

    function addBranch(x, y, ang, len, w0, depth, t0) {
      let ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, clipped = false;
      if (!insidePx(ex, ey)) {
        let lo = 0, hi = 1;
        for (let k = 0; k < 12; k++) {
          const mid = (lo + hi) / 2;
          insidePx(x + Math.cos(ang) * len * mid, y + Math.sin(ang) * len * mid) ? (lo = mid) : (hi = mid);
        }
        ex = x + Math.cos(ang) * len * lo;
        ey = y + Math.sin(ang) * len * lo;
        clipped = true;
      }
      const mx = (x + ex) / 2, my = (y + ey) / 2,
        perp = ang + Math.PI / 2,
        bend = rand(-1, 1) * len * 0.12,
        w1 = w0 * 0.66;
      branches.push({
        x1: x, y1: y, cx: mx + Math.cos(perp) * bend, cy: my + Math.sin(perp) * bend,
        x2: ex, y2: ey, w0, w1, t0, dur: Math.max(0.14, 0.32 - depth * 0.03), depth,
        grad: barkGrad(x, y, ex, ey, depth)
      });
      return { ex, ey, w1, clipped };
    }

    function grow(x, y, ang, len, w, depth, t0) {
      const r = addBranch(x, y, ang, len, w, depth, t0);
      if (r.clipped || depth >= 6 || len < ry * 0.06) return;
      const childT0 = t0 + (0.32 - depth * 0.03) * 0.6;
      const n = Math.random() < 0.55 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const spread = 0.6 * (i - (n - 1) / 2) + rand(-0.22, 0.22), lift = -0.06 + rand(-0.05, 0.05);
        grow(r.ex, r.ey, ang + spread + lift, len * rand(0.74, 0.84), r.w1, depth + 1, childT0 + i * 0.03);
      }
    }

    addBranch(baseX, baseY, -Math.PI / 2, baseY - trunkTopY, trunkW, 0, TIMINGS.trunkStart);
    branches[0].dur = 0.55;
    const limbT0 = TIMINGS.trunkStart + 0.36, L = 3;
    for (let i = 0; i < L; i++) {
      const ang = -Math.PI / 2 + 0.62 * (i - (L - 1) / 2) + rand(-0.12, 0.12);
      grow(baseX, trunkTopY, ang, limbLen, trunkW * 0.7, 1, limbT0 + i * 0.05);
    }

    const maxT0 = branches.reduce((m, b) => Math.max(m, b.t0 + b.dur), 0);
    const sc = (TIMINGS.branchSpan - TIMINGS.trunkStart) / (maxT0 - TIMINGS.trunkStart);
    for (const b of branches) b.t0 = TIMINGS.trunkStart + (b.t0 - TIMINGS.trunkStart) * sc;

    const COUNT = Math.round(clamp((rx * ry) / 56, 250, 440));
    const baseBox = clamp(Math.min(W, H) * 0.115, 30, 74);
    let guard = 0;
    while (hearts.length < COUNT && guard < COUNT * 50) {
      guard++;
      const u = rand(-1.06, 1.06), v = rand(-1.06, 1.06);
      if (!pointInPoly(u, v)) continue;
      const x = cx + u * rx, y = cy - v * ry;
      const d = clamp01(Math.hypot(u, v + 1) / 2.4);
      const t0 = TIMINGS.bloomT0 + d * (TIMINGS.bloomSpan * 0.82) + rand(0, TIMINGS.bloomSpan * 0.18);
      const soft = Math.random() < 0.42;
      hearts.push({
        x, y, idx: (Math.random() * BLOSSOM_PALETTES.length) | 0,
        soft, box: baseBox * (soft ? rand(0.6, 0.85) : rand(0.78, 1.12)),
        rot: rand(-0.55, 0.55), sway: rand(0, 6.28), t0
      });
    }
    hearts.sort((a, b) => (a.soft === b.soft ? a.y - b.y : a.soft ? -1 : 1));
  }

  function drawBackground() {
    ctx.globalAlpha = 1;
    if (bgCacheCanvas) {
      ctx.drawImage(bgCacheCanvas, 0, 0, W, H);
      return;
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1;
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawGodRays(t, intensity) {
    if (intensity <= 0 || !rayGrad) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = intensity;
    const ox = cx, oy = cy - ry * 0.35, R = rayMaxR;
    const rays = 9, sweep = Math.sin(t * 0.07) * 0.18;
    ctx.translate(ox, oy);
    ctx.fillStyle = rayGrad;
    for (let i = 0; i < rays; i++) {
      const a = -Math.PI / 2 + sweep + (i - (rays - 1) / 2) * 0.2;
      const hw = 0.035 + 0.02 * (0.5 + 0.5 * Math.sin(t * 0.5 + i * 1.7));
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-hw) * R, Math.sin(-hw) * R);
      ctx.lineTo(Math.cos(hw) * R, Math.sin(hw) * R);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawGlow(t) {
    const gi = clamp01((t - TIMINGS.bloomT0) / (TIMINGS.bloomSpan * 0.9));
    if (gi <= 0) return;
    ctx.save();
    ctx.globalAlpha = gi;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawBokeh(t, dt) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const o of orbs) {
      o.y += o.vy * dt;
      o.x += Math.sin(t * 0.3 + o.phase) * o.drift;
      if (o.y < -o.r) { o.y = H + o.r; o.x = rand(0, W); }
      ctx.globalAlpha = o.alpha;
      ctx.drawImage(o.sprite, o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
    }
    ctx.restore();
  }

  function drawFloaters(t, dt, front) {
    const appear = clamp01((t - 0.2) / 1.4);
    if (appear <= 0) return;
    for (const f of floaters) {
      if ((f.depth >= 0.6) !== front) continue;
      f.y -= f.vy * dt;
      f.x += Math.sin(t * 0.5 + f.phase) * f.sway * dt;
      f.rot += f.vrot * dt;
      if (f.y < -f.box) { f.y = H + f.box; f.x = rand(0, W); }
      drawSprite((f.soft ? SPR.soft : SPR.crisp)[f.idx], f.x, f.y, f.box, f.rot, f.baseA * appear);
    }
  }

  function renderBranchesToContext(targetCtx, t) {
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';
    for (const b of branches) {
      const f = clamp01((t - b.t0) / b.dur);
      if (f <= 0) continue;
      const e = easeOutCubic(f);
      targetCtx.strokeStyle = b.grad;
      const steps = b.depth >= 3 ? 4 : 8;
      const last = Math.max(1, Math.ceil(steps * e));
      let prev = quad(b, 0);
      for (let i = 1; i <= last; i++) {
        const tt = Math.min(e, i / steps), p = quad(b, tt);
        targetCtx.lineWidth = lerp(b.w0, b.w1, tt);
        targetCtx.beginPath();
        targetCtx.moveTo(prev.x, prev.y);
        targetCtx.lineTo(p.x, p.y);
        targetCtx.stroke();
        prev = p;
      }
    }
  }

  function drawBranches(t) {
    if (t >= TIMINGS.branchSpan) {
      if (!branchesCached && W > 0 && H > 0) {
        if (!branchesCacheCanvas) branchesCacheCanvas = document.createElement('canvas');
        branchesCacheCanvas.width = Math.max(1, Math.round(W * dpr));
        branchesCacheCanvas.height = Math.max(1, Math.round(H * dpr));
        const bCtx = branchesCacheCanvas.getContext('2d');
        bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderBranchesToContext(bCtx, TIMINGS.branchSpan + 1);
        branchesCached = true;
      }
      if (branchesCached && branchesCacheCanvas) {
        ctx.drawImage(branchesCacheCanvas, 0, 0, W, H);
        return;
      }
    }
    renderBranchesToContext(ctx, t);
  }

  function drawHearts(t) {
    const breathe = 1 + Math.sin(t * 0.8) * 0.012;
    for (const h of hearts) {
      const p = clamp01((t - h.t0) / 0.6);
      if (p <= 0) continue;
      const scale = Math.max(0, easeOutBack(p));
      let alpha = clamp01(p * 1.7);
      if (h.soft) alpha *= 0.8;
      const settled = clamp01((t - h.t0 - 0.6) / 0.7);
      const sway = settled * Math.sin(t * 1.5 + h.sway) * (h.box * 0.05);
      const rise = (1 - easeOutCubic(p)) * h.box * 0.45;
      const hx = cx + (h.x - cx) * breathe + sway;
      const hy = cy + (h.y - cy) * breathe - rise;
      drawSprite((h.soft ? SPR.soft : SPR.crisp)[h.idx], hx, hy, h.box * scale, h.rot + sway * 0.012, alpha);
    }
  }

  function updateTwinkles(t, dt) {
    const active = t > TIMINGS.bloomT0 + TIMINGS.bloomSpan * 0.45;
    if (active && twinkles.length < 9 && Math.random() < 0.5) {
      const h = hearts[(Math.random() * hearts.length) | 0];
      if (h) twinkles.push({ x: h.x, y: h.y, size: rand(0.6, 1.3) * (Math.min(W, H) * 0.05), age: 0, life: rand(0.7, 1.2), rot: rand(0, 6.28) });
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = twinkles.length - 1; i >= 0; i--) {
      const s = twinkles[i];
      s.age += dt;
      const k = s.age / s.life;
      if (k >= 1) { twinkles.splice(i, 1); continue; }
      const a = Math.sin(k * Math.PI);
      drawSprite(SPARKLE, s.x, s.y, s.size * (0.6 + 0.4 * a), s.rot + k * 1.2, a);
    }
    ctx.restore();
  }

  let mouseX = -9999, mouseY = -9999, mouseActive = false;
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = e.clientX - r.left;
    mouseY = e.clientY - r.top;
    mouseActive = true;
  });
  canvas.addEventListener('pointerleave', () => { mouseActive = false; });

  function spawnPetal() {
    const h = hearts[(Math.random() * hearts.length) | 0];
    if (!h) return;
    petals.push({
      x: h.x + rand(-8, 8), y: h.y + rand(-8, 8), vy: rand(14, 30), vx: rand(-8, 8),
      sway: rand(0.6, 1.4), phase: rand(0, 6.28), box: h.box * rand(0.34, 0.6),
      idx: h.idx, rot: rand(0, 6.28), vrot: rand(-1.4, 1.4), age: 0,
      land: groundY + rand(-6, H * 0.05)
    });
  }

  function drawPetals(t, dt) {
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.age += dt;
      p.vy += 8 * dt;
      if (mouseActive) {
        const dx = p.x - mouseX, dy = p.y - mouseY, d2 = dx * dx + dy * dy, R = 90;
        if (d2 < R * R && d2 > 1) {
          const d = Math.sqrt(d2), push = (1 - d / R) * 70;
          p.x += (dx / d) * push * dt;
          p.y += (dy / d) * push * dt;
          p.vrot += (dx / d) * dt * 2;
        }
      }
      p.x += (p.vx + Math.sin(t * p.sway + p.phase) * 16) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.y >= p.land) {
        rested.push({ x: clamp(p.x, 6, W - 6), y: p.land, box: p.box, idx: p.idx, rot: p.rot, a: rand(0.7, 0.95) });
        if (rested.length > 90) rested.shift();
        petals.splice(i, 1);
        continue;
      }
      const a = p.age < 0.3 ? p.age / 0.3 : 1;
      drawSprite(SPR.crisp[p.idx], p.x, p.y, p.box, p.rot, a);
    }
  }

  function drawRested() {
    for (const r of rested) drawSprite(SPR.crisp[r.idx], r.x, r.y, r.box, r.rot, r.a);
  }

  function showWish(on) {
    if (wishEl) wishEl.classList.toggle('is-in', on);
  }

  function burstConfetti() {
    const colors = ['#ffcf6a', '#ff6f97', '#d4235c', '#ffe38c', '#fff3ea'];
    const bCx = W / 2, bCy = H * 0.38;
    for (let i = 0; i < 34; i++) {
      const el = document.createElement('span');
      const size = rand(5, 10);
      el.style.cssText = `position:absolute;left:${bCx}px;top:${bCy}px;width:${size}px;height:${size}px;
        border-radius:${Math.random() < 0.5 ? '50%' : '2px'};background:${pick(colors)};
        pointer-events:none;z-index:8;opacity:0.95;will-change:transform,opacity;`;
      stage.appendChild(el);
      const ang = rand(0, Math.PI * 2), dist = rand(80, 260);
      gsap.to(el, {
        x: Math.cos(ang) * dist,
        y: Math.sin(ang) * dist * 0.7 + rand(60, 140),
        rotation: rand(-260, 260),
        opacity: 0,
        duration: rand(1.1, 1.9),
        ease: 'power2.out',
        onComplete: () => el.remove(),
      });
    }
  }

  // Animation Loop
  let treeStartT = 0, treeLastT = 0, treeRAF = 0, lastPetal = 0, replayArmed = false, treeCompleted = false;

  function treeFrame(now) {
    if (!treeStartT) { treeStartT = now; treeLastT = now; }
    const t = (now - treeStartT) / 1000;
    const dt = Math.min(0.05, (now - treeLastT) / 1000);
    treeLastT = now;

    const rays = clamp01((t - TIMINGS.bloomT0) / TIMINGS.bloomSpan);

    drawBackground();
    drawGodRays(t, rays);
    drawGlow(t);
    drawBokeh(t, dt);
    drawFloaters(t, dt, false);
    drawBranches(t);
    drawHearts(t);
    updateTwinkles(t, dt);
    if (t > TIMINGS.petalT0 && now - lastPetal > 150) {
      spawnPetal();
      spawnPetal();
      lastPetal = now;
    }
    drawPetals(t, dt);
    drawRested();
    drawFloaters(t, dt, true);

    showWish(t >= TIMINGS.noteStart);

    if (!treeCompleted && t >= TIMINGS.done) {
      treeCompleted = true;
      burstConfetti();
    }
    if (!replayArmed && t >= TIMINGS.done + 1.0) {
      replayArmed = true;
      armReplay();
    }

    treeRAF = requestAnimationFrame(treeFrame);
  }

  function treeStart() {
    currentScene = 3;
    if (W <= 0 || H <= 0) resize();
    if (canvas) {
      gsap.killTweensOf(canvas);
      gsap.set(canvas, { opacity: 1 });
    }
    treeStartT = 0;
    treeLastT = 0;
    lastPetal = 0;
    replayArmed = false;
    treeCompleted = false;
    if (treeSceneDirty || !branches.length) buildScene();
    if (!treeRAF) treeRAF = requestAnimationFrame(treeFrame);
  }

  function treeStop() {
    if (treeRAF) {
      cancelAnimationFrame(treeRAF);
      treeRAF = 0;
    }
    ctx.clearRect(0, 0, W, H);
  }

  // Split words for kinetic typography
  function splitWord(el) {
    if (!el || !el.textContent) return [];
    const chars = [...(el.textContent || '')];
    el.textContent = '';
    return chars.map((c) => {
      const s = document.createElement('span');
      s.className = 'hl__ch';
      s.textContent = c === ' ' ? '\u00A0' : c;
      el.appendChild(s);
      return s;
    });
  }

  const line1Chars = splitWord(container.querySelector('#treeWLine1'));
  const line2Chars = splitWord(container.querySelector('#treeWLine2'));
  const kChars = [...line1Chars, ...line2Chars];

  // Drifting motes
  function buildMotes() {
    if (!motes) return;
    motes.innerHTML = '';
    for (let i = 0; i < 12; i++) {
      const m = document.createElement('span');
      m.className = 'mote';
      const s = rand(4, 12);
      m.style.width = m.style.height = `${s}px`;
      m.style.left = `${rand(4, 96)}%`;
      m.style.top = `${rand(10, 96)}%`;
      motes.appendChild(m);
      gsap.set(m, { opacity: rand(0.25, 0.7) });
      gsap.to(m, {
        y: -rand(40, 140), x: rand(-30, 30),
        duration: rand(7, 14), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: -rand(0, 8),
      });
      gsap.to(m, { opacity: rand(0.1, 0.5), duration: rand(2.5, 5), repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }
  }

  // --- CUPID ARCHERY RIG & PHYSICS (Act 1) ---
  let svgScale = 1, arrowBaseX = 0, arrowBaseY = 0, maxDraw = 120, curDraw = 0;
  let pullUX = 0, pullUY = 1;
  const REST_NOCK = 96;
  const nockProxy = { val: REST_NOCK };

  function applyNock() {
    const y = nockProxy.val;
    if (strL) strL.setAttribute('y2', y);
    if (strR) strR.setAttribute('y2', y);
    if (serving) serving.setAttribute('cy', y);
  }

  function refreshRig() {
    if (!archery || !bow || !arrow || !serving) return;
    const gripX = W * 0.24, gripY = H * 0.76;
    const heartX = W * 0.5, heartY = H * 0.33;
    const aimRad = Math.atan2(heartX - gripX, gripY - heartY);
    pullUX = -Math.sin(aimRad);
    pullUY = Math.cos(aimRad);

    nockProxy.val = REST_NOCK;
    applyNock();
    gsap.set(archery, { rotation: 0, scale: 1, x: 0, y: 0 });
    archery.style.left = '0px';
    archery.style.top = '0px';
    gsap.set(arrow, { x: 0, y: 0 });

    const aR = archery.getBoundingClientRect();
    const bR = bow.getBoundingClientRect();
    const sR = serving.getBoundingClientRect();
    const rR = arrow.getBoundingClientRect();
    svgScale = (bR.width || 120) / 460;
    const gripLX = bR.left - aR.left + 0.5 * bR.width;
    const gripLY = bR.top - aR.top + (240 / 300) * bR.height;
    const nockLX = sR.left - aR.left + 0.5 * sR.width;
    const nockLY = sR.top - aR.top + 0.5 * sR.height;
    arrowBaseX = nockLX - (rR.left - aR.left + 0.5 * rR.width);
    arrowBaseY = nockLY - (rR.top - aR.top + (205 / 220) * rR.height);

    archery.style.left = gripX - gripLX + 'px';
    archery.style.top = gripY - gripLY + 'px';
    gsap.set(archery, { transformOrigin: `${gripLX}px ${gripLY}px`, rotation: (aimRad * 180) / Math.PI });
    gsap.set(arrow, { x: arrowBaseX, y: arrowBaseY });
    maxDraw = Math.min(bR.height * 0.72, H * 0.16, 132);
    curDraw = 0;
  }

  function setDraw(d) {
    curDraw = clamp(d, 0, maxDraw);
    gsap.set(arrow, { x: arrowBaseX, y: arrowBaseY + curDraw });
    nockProxy.val = REST_NOCK + curDraw / svgScale;
    applyNock();
    gsap.set(aim, { opacity: 0.55 * (curDraw / maxDraw) });
  }

  let beatTL = null;
  function startBeat() {
    gsap.set(targetHeart, { scale: 1 });
    gsap.set(heartGlow, { scale: 1, opacity: 0.7 });
    if (beatTL) beatTL.kill();
    beatTL = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
    beatTL
      .to(targetHeart, { scale: 1.07, duration: 0.13, ease: 'power2.out' }, 0)
      .to(heartGlow, { scale: 1.15, opacity: 0.9, duration: 0.13, ease: 'power2.out' }, 0)
      .to(targetHeart, { scale: 1.0, duration: 0.2, ease: 'power2.in' }, 0.13)
      .to(targetHeart, { scale: 1.05, duration: 0.12, ease: 'power2.out' }, 0.3)
      .to(targetHeart, { scale: 1.0, duration: 0.5, ease: 'power2.inOut' }, 0.42)
      .to(heartGlow, { scale: 1.0, opacity: 0.7, duration: 0.7, ease: 'power2.inOut' }, 0.3);
  }

  function stopBeat() {
    if (beatTL) {
      beatTL.kill();
      beatTL = null;
    }
    gsap.set(targetHeart, { scale: 1 });
  }

  function miniHeartSVG(fill) {
    return `<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 20C5.5 15 1.5 11.4 1.5 6.9 1.5 3.6 4 1.5 7 1.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3 0 5.5 2.1 5.5 5.4C23.5 11.4 19.5 15 12 20Z" fill="${fill}"/></svg>`;
  }

  function burstHearts() {
    const r = target.getBoundingClientRect();
    const hr = hero.getBoundingClientRect();
    const ox = r.left - hr.left + r.width / 2;
    const oy = r.top - hr.top + r.height * 0.42;
    const cols = ['#ff6f97', '#ffb14e', '#ff8fae', '#ffd36a', '#e23b67'];
    const frag = document.createDocumentFragment();
    const nodes = [];
    for (let i = 0; i < 12; i++) {
      const heart = i < 8;
      const el = document.createElement('span');
      el.className = 'burst';
      const s = heart ? rand(12, 22) : rand(4, 8);
      el.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;pointer-events:none;z-index:4;`;
      if (heart) el.innerHTML = miniHeartSVG(pick(cols));
      else {
        el.style.borderRadius = '50%';
        el.style.background = 'radial-gradient(circle,#fff,rgba(255,210,150,0) 70%)';
      }
      frag.appendChild(el);
      nodes.push({ el, heart });
    }
    hero.appendChild(frag);
    nodes.forEach(({ el, heart }) => {
      const ang = rand(-Math.PI, 0);
      const dist = rand(heart ? 70 : 40, heart ? 190 : 120);
      gsap.to(el, {
        x: Math.cos(ang) * dist,
        y: Math.sin(ang) * dist - rand(10, 50),
        rotation: rand(-120, 120),
        scale: heart ? rand(0.7, 1.2) : rand(0.4, 1),
        duration: rand(0.7, 1.15),
        ease: 'power2.out',
      });
      gsap.to(el, {
        opacity: 0,
        duration: 0.5,
        delay: rand(0.35, 0.6),
        ease: 'power1.in',
        onComplete: () => el.remove(),
      });
    });
  }

  function shotGeom() {
    const tipR = tip.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const tipX = tipR.left + tipR.width / 2, tipY = tipR.top + tipR.height / 2;
    const tcx = tRect.left + tRect.width / 2, tcy = tRect.top + tRect.height / 2;
    const flightDist = Math.hypot(tcx - tipX, tcy - tipY);
    const fallPx = Math.min(H * 0.26, H - tcy - tRect.height * 0.4);
    const impactX = tcx, impactY = tcy + fallPx;
    const distC = Math.hypot(Math.max(impactX, W - impactX), Math.max(impactY, H - impactY));
    const reach = Math.hypot(W / 2, H / 2);

    return {
      arrowStartY: arrowBaseY + curDraw,
      arrowFlyY: arrowBaseY + curDraw - flightDist,
      drawnNock: REST_NOCK + curDraw / svgScale,
      fallPx,
      fx: impactX - W / 2,
      fy: impactY - H / 2,
      floodScale: (distC * 1.12) / 70,
      bloomScale: (reach * 1.2) / 30,
    };
  }

  function buildFilm(m) {
    const t = gsap.timeline({
      paused: true,
      onComplete: () => {
        gsap.set(field, { autoAlpha: 0 });
        if (canvas) gsap.set(canvas, { opacity: 1 });
        currentScene = 3;
        treeStart();
        gsap.to(bloom, { autoAlpha: 0, duration: 1.15, ease: 'power2.out' });
      },
    });

    // Reset (t=0)
    t.set(target, { y: 0, scaleX: 1, scaleY: 1, opacity: 1 })
      .set(arrow, { opacity: 1, x: arrowBaseX, y: m.arrowStartY, scaleY: 1 })
      .set([flood, bloom], { autoAlpha: 0, scale: 0.001, x: 0, y: 0 })
      .set(flood, { x: m.fx, y: m.fy })
      .set(field, { autoAlpha: 0 })
      .set(container.querySelectorAll('.blob'), { opacity: 0 })
      .set(camera, { scale: 1, yPercent: 0 })
      .set(fgrid, { xPercent: 0, yPercent: 0 })
      .set(barTop, { yPercent: -100 })
      .set(barBot, { yPercent: 100 })
      .set(kEyebrow, { opacity: 0, y: 12 })
      .set(kSub, { opacity: 0, y: 12 })
      .set(kChars, { transformPerspective: 620, transformOrigin: '50% 100%', yPercent: 135, rotationX: -82 })
      .set(uline, { drawn: 0 });

    // The shot
    t.fromTo(nockProxy, { val: m.drawnNock }, { val: REST_NOCK, duration: 0.5, ease: 'elastic.out(1,0.34)', onUpdate: applyNock }, 0)
      .to(arrow, { y: m.arrowFlyY, duration: 0.26, ease: 'power2.in' }, 0)
      .to(arrow, { scaleY: 1.16, duration: 0.14, ease: 'power2.in' }, 0)
      .to(arrow, { scaleY: 1.0, duration: 0.1, ease: 'power1.out' }, 0.16)
      .to(aim, { opacity: 0, duration: 0.18 }, 0)
      .to([eyebrow, hint], { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0);

    // The strike
    t.add(burstHearts, 0.26)
      .add(() => chime(880, 1100), 0.26)
      .to(target, { x: 7, y: -9, duration: 0.06, ease: 'power2.out' }, 0.26)
      .to(target, { x: 0, y: 0, duration: 0.32, ease: 'power2.out' }, 0.32)
      .to(target, { scale: 1.14, duration: 0.06, ease: 'power2.out' }, 0.26)
      .to(target, { scale: 1.0, duration: 0.26, ease: 'power2.inOut' }, 0.32)
      .to(arrow, { rotation: '+=4', duration: 0.05, yoyo: true, repeat: 4, ease: 'sine.inOut' }, 0.27)
      .set(arrow, { rotation: 0 }, 0.52)
      .to(arrow, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.56);

    // The fall + flood
    t.to(target, { y: m.fallPx, scaleX: 0.84, scaleY: 1.3, duration: 0.34, ease: 'power1.in' }, 0.64)
      .to(target, { scaleX: 1.4, scaleY: 0.6, duration: 0.07, ease: 'power2.out' }, 0.98)
      .set(flood, { autoAlpha: 1 }, 1.00)
      .fromTo(flood, { scale: 0.02 }, { scale: m.floodScale, duration: 0.34, ease: 'power2.in' }, 1.00)
      .to(target, { opacity: 0, duration: 0.12, ease: 'power1.out' }, 1.06);

    // Rose field
    t.set(field, { autoAlpha: 1 }, 1.32)
      .set(hero, { autoAlpha: 0 }, 1.33)
      .to(container.querySelectorAll('.blob'), { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.34)
      .set(flood, { autoAlpha: 0 }, 1.36);

    // Camera push
    t.fromTo(camera, { scale: 1.0, yPercent: 0 }, { scale: 1.07, yPercent: -1.3, duration: 2.6, ease: 'none' }, 1.38)
      .fromTo(fgrid, { xPercent: 0, yPercent: 0 }, { xPercent: -1.5, yPercent: -1.0, duration: 2.6, ease: 'none' }, 1.38);

    // Cinema bars
    t.to(barTop, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 1.5)
      .to(barBot, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 1.5);

    // Kinetic wish
    t.to(kEyebrow, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 1.54)
      .to(line1Chars, { yPercent: 0, rotationX: 0, duration: 0.55, ease: 'power3.out', stagger: 0.033 }, 1.68)
      .to(line2Chars, { yPercent: 0, rotationX: 0, duration: 0.55, ease: 'power3.out', stagger: 0.033 }, 2.06)
      .to(uline, { drawn: 1, duration: 0.45, ease: 'power2.inOut' }, 2.54)
      .to(kSub, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 2.74);

    // Bloom into tree
    t.to(barTop, { yPercent: -100, duration: 0.5, ease: 'power2.in' }, 3.32)
      .to(barBot, { yPercent: 100, duration: 0.5, ease: 'power2.in' }, 3.32)
      .set(bloom, { autoAlpha: 1 }, 3.42)
      .fromTo(bloom, { scale: 0.02 }, { scale: m.bloomScale, duration: 0.58, ease: 'power2.in' }, 3.42);

    return t;
  }

  function cancelHeroFilm() {
    if (autoFireTween) { autoFireTween.kill(); autoFireTween = null; }
    if (autoFireDelay) { autoFireDelay.kill(); autoFireDelay = null; }
    if (heroIntroTL) { heroIntroTL.kill(); heroIntroTL = null; }
    if (filmTL) { filmTL.kill(); filmTL = null; }
  }

  function fire() {
    if (played) return;
    played = true;
    drawing = false;
    stopBeat();
    chime(540, 780);
    filmTL = buildFilm(shotGeom());
    filmTL.play(0);
  }

  function springBack() {
    const from = curDraw;
    gsap.to({ d: from }, {
      d: 0, duration: 0.55, ease: 'elastic.out(1,0.4)',
      onUpdate() { setDraw(this.targets()[0].d); },
    });
  }

  function autoFire() {
    if (played) return;
    if (autoFireTween) autoFireTween.kill();
    if (autoFireDelay) autoFireDelay.kill();
    autoFireTween = gsap.to({ d: curDraw }, {
      d: maxDraw * 0.94, duration: 0.62, ease: 'power2.inOut',
      onUpdate() { setDraw(this.targets()[0].d); },
      onComplete: () => {
        autoFireTween = null;
        autoFireDelay = gsap.delayedCall(0.16, () => {
          autoFireDelay = null;
          fire();
        });
      },
    });
  }

  archery.addEventListener('pointerdown', (e) => {
    if (played) return;
    drawing = true;
    try { archery.setPointerCapture(e.pointerId); } catch (_) {}
    startPX = e.clientX;
    startPY = e.clientY;
    startDraw = curDraw;
    chime(440, 520);
    e.preventDefault();
  });

  archery.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const proj = (e.clientX - startPX) * pullUX + (e.clientY - startPY) * pullUY;
    setDraw(startDraw + proj);
  });

  function endDraw() {
    if (!drawing) return;
    drawing = false;
    if (curDraw > maxDraw * 0.26) fire();
    else springBack();
  }

  archery.addEventListener('pointerup', endDraw);
  archery.addEventListener('pointercancel', endDraw);
  archery.addEventListener('keydown', (e) => {
    if (played) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      autoFire();
    }
  });

  btnTreeQuickShoot?.addEventListener('click', autoFire);

  function enterHero() {
    currentScene = 2;
    cancelHeroFilm();
    played = false;
    drawing = false;
    if (memoriesBtn) {
      memoriesBtn.classList.remove('is-shown');
      memoriesBtn.hidden = true;
      memoriesBtn.style.display = 'none';
    }
    gsap.set([flood, field, bloom, loveNote, starEl], { autoAlpha: 0 });
    gsap.set(hero, { autoAlpha: 1 });
    refreshRig();
    setDraw(0);
    gsap.set([eyebrow, hint], { opacity: 0, y: 14 });
    gsap.set(target, { x: 0, y: 10, opacity: 0, scaleX: 0.9, scaleY: 0.9 });
    gsap.set(archery, { opacity: 0, scale: 0.85 });
    gsap.set(heartGlow, { opacity: 0, scale: 1 });
    gsap.set(arrow, { opacity: 1, rotation: 0, scaleY: 1 });

    heroIntroTL = gsap.timeline({ onComplete: startBeat });
    heroIntroTL.to(target, { opacity: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.72, ease: 'power3.out' }, 0.08)
      .to(heartGlow, { opacity: 0.7, duration: 0.72, ease: 'power2.out' }, 0.16)
      .to(archery, { opacity: 1, scale: 1, duration: 0.72, ease: 'power3.out' }, 0.22)
      .to(eyebrow, { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out' }, 0.34)
      .to(hint, { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out' }, 0.56);
  }

  function armReplay() {
    currentScene = 3;
    if (replay) {
      replay.hidden = false;
      replay.style.display = '';
      requestAnimationFrame(() => replay.classList.add('is-shown'));
    }
    if (memoriesBtn) {
      memoriesBtn.hidden = false;
      memoriesBtn.style.display = 'inline-flex';
      requestAnimationFrame(() => memoriesBtn.classList.add('is-shown'));
    }
    // Let viewer explore the living blossom tree smoothly; tap orb, shooting star, or swipe up to ascend
  }

  function resetTreeAndFilmState({ enterArchery = false } = {}) {
    cancelHeroFilm();
    stopBeat();
    treeStop();
    showWish(false);
    replayArmed = false;
    treeCompleted = false;
    played = false;
    drawing = false;
    if (replay) {
      replay.classList.remove('is-shown');
      replay.hidden = true;
      replay.style.display = 'none';
    }
    if (memoriesBtn) {
      memoriesBtn.classList.remove('is-shown');
      memoriesBtn.hidden = true;
      memoriesBtn.style.display = 'none';
    }
    gsap.set([flood, field, bloom, loveNote, starEl], { autoAlpha: 0 });
    loveNote?.classList.remove('is-shown');
    starEl?.classList.remove('is-shooting');
    gsap.set(target, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 });
    gsap.set(arrow, { opacity: 1, rotation: 0, scaleY: 1 });
    if (enterArchery) {
      goToScene(2);
    }
  }

  function resetAll() {
    gateOpened = false;
    resetTreeAndFilmState({ enterArchery: true });
  }

  // Sizing & Canvas Init
  let lastSizedW = 0, lastSizedH = 0;
  function resize() {
    const { w: nw, h: nh } = getStageSize();
    if (nw <= 0 || nh <= 0) return;
    if (Math.abs(nw - lastSizedW) < 2 && Math.abs(nh - lastSizedH) < 2 && SPR.crisp.length) return;
    lastSizedW = nw;
    lastSizedH = nh;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = nw;
    H = nh;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!SPR.crisp.length) buildSprites();
    if (currentScene === 3 || !branches.length) {
      buildScene();
    } else {
      treeSceneDirty = true;
    }
    if (played && filmTL) {
      const at = filmTL.time();
      const active = filmTL.isActive();
      filmTL.kill();
      filmTL = buildFilm(shotGeom());
      filmTL.pause(at);
      if (active) filmTL.play(at);
    } else {
      refreshRig();
      setDraw(0);
    }
  }

  let resizeRAF = 0;
  const onResize = () => {
    if (resizeRAF) return;
    resizeRAF = requestAnimationFrame(() => {
      resizeRAF = 0;
      resize();
      if (master3D && typeof master3D.resize === 'function') master3D.resize();
      if (currentScene === 4) resizeConstCanvas();
    });
  };
  window.addEventListener('resize', onResize);
  const stageResizeObserver = typeof ResizeObserver !== 'undefined' && stage
    ? new ResizeObserver(onResize)
    : null;
  if (stageResizeObserver && stage) stageResizeObserver.observe(stage);

  resize();
  buildMotes();


  // Corner Mini Spinning CD Music Player & Safe Globals
  function showPill() {
    if (!trackPill) return;
    trackPill.classList.add('visible');
    clearTimeout(pillTimer);
    pillTimer = setTimeout(() => trackPill.classList.remove('visible'), 2600);
  }

  function setPlaying(playing) {
    isPlaying = playing;
    if (playing) {
      musicToggle?.classList.add('playing');
      miniCd?.classList.add('spinning');
      showPill();
    } else {
      musicToggle?.classList.remove('playing');
      miniCd?.classList.remove('spinning');
    }
    try {
      updateCassetteState(playing);
    } catch (_) {}
  }

  function startMusicAutoplay() {
    try {
      if (isPreviewOrEditor()) return;
      if (!audioEl || isPlaying) return;
      audioEl.play().then(() => setPlaying(true)).catch(() => {});
    } catch (_) {}
  }

  musicToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!audioEl) return;
    if (isPlaying) {
      audioEl.pause();
      setPlaying(false);
    } else {
      audioEl.play().then(() => setPlaying(true)).catch(() => {});
    }
  });

  // --- ACT 0: VIRAL REEL BLOSSOM OPENER ---
  function openGate(e) {
    if (gateOpened) return;
    gateOpened = true;

    // Auto-enter full screen on initial opening only in standalone viewer mode
    if (!isPreviewOrEditor()) {
      try {
        const docEl = document.documentElement;
        const fn = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
        if (fn && !document.fullscreenElement && !document.webkitFullscreenElement) {
          fn.call(docEl).catch(() => {});
        }
      } catch (_) {}
    }

    try {
      chime(660, 880);
    } catch (_) {}

    try {
      startMusicAutoplay();
    } catch (_) {}

    if (viralFlowerBtn) {
      viralFlowerBtn.classList.add('bloomed');
    }

    // Burst particles
    try {
      if (burstCanvas) {
        const bCtx = burstCanvas.getContext('2d');
        const bW = (burstCanvas.width = 340);
        const bH = (burstCanvas.height = 340);
        burstCanvas.style.opacity = '1';
        const burstPetals = [];
        for (let i = 0; i < 50; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 8 + 3;
          burstPetals.push({
            x: bW / 2, y: bH / 2,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            size: Math.random() * 8 + 5, rot: Math.random() * Math.PI * 2,
            alpha: 1, color: ['#f43f5e', '#ec4899', '#fda4af', '#fbcfe8'][Math.floor(Math.random() * 4)]
          });
        }
        function renderBurst() {
          bCtx.clearRect(0, 0, bW, bH);
          let alive = false;
          for (let p of burstPetals) {
            p.x += p.vx; p.y += p.vy; p.alpha -= 0.025;
            if (p.alpha > 0) {
              alive = true;
              bCtx.save();
              bCtx.globalAlpha = p.alpha;
              bCtx.translate(p.x, p.y);
              bCtx.rotate(p.rot);
              bCtx.fillStyle = p.color;
              bCtx.beginPath();
              bCtx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
              bCtx.fill();
              bCtx.restore();
            }
          }
          if (alive) requestAnimationFrame(renderBurst);
        }
        requestAnimationFrame(renderBurst);
      }
    } catch (_) {}

    try {
      confetti({ particleCount: 75, spread: 80, origin: { y: 0.45 } });
    } catch (_) {}

    if (gateTransitionTimer) clearTimeout(gateTransitionTimer);
    gateTransitionTimer = setTimeout(() => {
      gateTransitionTimer = null;
      if (gate) gate.classList.add('is-open');
      enterHero();
    }, 520);
  }

  viralFlowerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    openGate(e);
  });
  gate?.addEventListener('click', openGate);
  gate?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openGate(e);
    }
  });

  if (isMakerReview) {
    makerAutoOpenTimer = setTimeout(() => {
      makerAutoOpenTimer = null;
      openGate();
    }, 600);
  }

  replay?.addEventListener('click', () => {
    resetTreeAndFilmState({ enterArchery: true });
  });

  // Love note click on tree canvas
  let loveNoteTimer = 0;
  canvas.addEventListener('click', (e) => {
    if (!hearts.length || treeStartT === 0) return;
    const now = performance.now();
    const t = (now - treeStartT) / 1000;
    if (t < TIMINGS.bloomT0) return;
    const r = canvas.getBoundingClientRect();
    const clickX = e.clientX - r.left, clickY = e.clientY - r.top;
    let best = null, bestD = 28 * 28;
    for (const h of hearts) {
      const d2 = (h.x - clickX) * (h.x - clickX) + (h.y - clickY) * (h.y - clickY);
      const rad = Math.max(16, h.box * 0.5);
      if (d2 < rad * rad && d2 < bestD) {
        best = h;
        bestD = d2;
      }
    }
    if (!best) return;
    chime(660, 820);
    const idx = hearts.indexOf(best) % loveNotesList.length;
    loveNoteText.textContent = loveNotesList[idx];
    loveNote.style.left = best.x + 'px';
    loveNote.style.top = best.y + 'px';
    loveNote.classList.add('is-shown');
    clearTimeout(loveNoteTimer);
    loveNoteTimer = setTimeout(() => loveNote.classList.remove('is-shown'), 2600);
  });

  // =========================================================================
  // HIGH-PERFORMANCE 60FPS THREE.JS GPU MASTER ENGINE
  // =========================================================================
  const fallbackMaster3D = {
    setMode: () => {},
    dollyForward: (cb) => { if (cb) cb(); },
    releaseLanterns: () => {},
    pause: () => {},
    resume: () => {},
    resize: () => {},
    destroy: () => {}
  };

  function initRomanceMaster3D(canvas) {
    if (!canvas || typeof window === 'undefined') return fallbackMaster3D;
    try {
      const initial = getStageSize();
      let w = initial.w;
      let h = initial.h;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000);
    camera.position.set(0, 0, 50);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    // 1. 3D Sakura Petals System (100 textured 3D petals with physics)
    const petalCount = 85;
    const petalGeo = new THREE.PlaneGeometry(1.2, 1.8, 2, 2);
    const pos = petalGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      pos.setZ(i, Math.sin((py + 0.9) / 1.8 * Math.PI) * 0.4);
    }
    petalGeo.computeVertexNormals();

    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xffb7c5,
      emissive: 0x9f1239,
      emissiveIntensity: 0.18,
      roughness: 0.4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88
    });

    const petalsGroup = new THREE.Group();
    scene.add(petalsGroup);

    const petalData = [];
    for (let i = 0; i < petalCount; i++) {
      const mesh = new THREE.Mesh(petalGeo, petalMat);
      mesh.position.set(
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 70,
        (Math.random() - 0.5) * 40
      );
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      const scale = Math.random() * 0.6 + 0.6;
      mesh.scale.set(scale, scale, scale);
      petalsGroup.add(mesh);
      petalData.push({
        mesh,
        vy: -(Math.random() * 0.08 + 0.04),
        vx: (Math.random() - 0.5) * 0.03,
        vz: (Math.random() - 0.5) * 0.02,
        rx: Math.random() * 0.03,
        ry: Math.random() * 0.04,
        rz: Math.random() * 0.02,
        swayFreq: Math.random() * 2 + 1,
        swayOffset: Math.random() * Math.PI * 2
      });
    }

    // 2. 3D Celestial Starfield System (800 glowing stars)
    const starCount = 800;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 160;
      starPositions[i + 1] = (Math.random() - 0.5) * 140;
      starPositions[i + 2] = (Math.random() - 0.5) * 120 - 20;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffedd5,
      size: 1.5,
      transparent: true,
      opacity: 0.75
    });
    const starField = new THREE.Points(starGeo, starMat);
    starField.visible = false;
    scene.add(starField);

    // 3. 3D Floating Twilight Lanterns (Realistic Lathe Rice-Paper Lanterns)
    const lanternCount = 14;
    const lanternAssets = createRealisticLanternAssets();
    const lanternsGroup = new THREE.Group();
    lanternsGroup.visible = false;
    scene.add(lanternsGroup);

    const lanternsData = [];
    for (let i = 0; i < lanternCount; i++) {
      const mesh = lanternAssets.spawnMesh();
      const depthZ = (Math.random() - 0.5) * 36;
      mesh.position.set(
        (Math.random() - 0.5) * 60,
        -35 + i * 5,
        depthZ
      );
      mesh.rotation.y = Math.random() * Math.PI;
      mesh.scale.setScalar(Math.max(0.55, Math.min(1.15, (depthZ + 45) / 55)));
      lanternsGroup.add(mesh);
      lanternsData.push({
        mesh,
        speed: Math.random() * 0.055 + 0.038,
        swaySpeed: Math.random() * 1.2 + 0.7,
        swayOffset: Math.random() * Math.PI * 2
      });
    }

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfff1f2, 0.75);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffedd5, 1.2);
    directionalLight.position.set(20, 30, 25);
    scene.add(directionalLight);

    let currentMode = 'petals';
    let clock = new THREE.Clock();
    let rafId = 0;
    let isPaused = false;
    let isDestroyed = false;
    let mouseX = 0, mouseY = 0;

    function onPointerMove(e) {
      const sw = w || window.innerWidth || 1;
      const sh = h || window.innerHeight || 1;
      mouseX = (e.clientX / sw - 0.5) * 2;
      mouseY = -(e.clientY / sh - 0.5) * 2;
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    function onResize() {
      const sz = getStageSize();
      w = sz.w;
      h = sz.h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    function animate() {
      if (isPaused || isDestroyed) {
        rafId = 0;
        return;
      }
      const time = clock.getElapsedTime();

      // Parallax camera tilt
      camera.position.x += (mouseX * 3 - camera.position.x) * 0.04;
      camera.position.y += (mouseY * 2.5 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      // Update Petals
      if (petalsGroup.visible) {
        for (let i = 0; i < petalData.length; i++) {
          const p = petalData[i];
          p.mesh.position.y += p.vy;
          p.mesh.position.x += p.vx + Math.sin(time * p.swayFreq + p.swayOffset) * 0.03;
          p.mesh.position.z += p.vz;
          p.mesh.rotation.x += p.rx;
          p.mesh.rotation.y += p.ry;
          p.mesh.rotation.z += p.rz;

          if (p.mesh.position.y < -40) {
            p.mesh.position.y = 40;
            p.mesh.position.x = (Math.random() - 0.5) * 80;
          }
        }
      }

      // Update Stars
      starMat.opacity = 0.65 + Math.sin(time * 2) * 0.25;

      // Update Lanterns (natural wind tilt + candle glow flicker)
      if (lanternsGroup.visible) {
        for (let i = 0; i < lanternsData.length; i++) {
          const l = lanternsData[i];
          l.mesh.position.y += l.speed;
          l.mesh.position.x += Math.sin(time * l.swaySpeed + l.swayOffset) * 0.03;
          l.mesh.rotation.z = Math.sin(time * l.swaySpeed + l.swayOffset) * 0.08;
          l.mesh.rotation.y += 0.004;
          const flicker = 0.94 + Math.sin(time * 7.2 + l.swayOffset * 3) * 0.06;
          if (l.mesh.userData?.halo) {
            l.mesh.userData.halo.scale.set(6.4 * flicker, 7.2 * flicker, 1);
          }
          if (l.mesh.position.y > 45) {
            l.mesh.position.y = -35;
            l.mesh.position.x = (Math.random() - 0.5) * 60;
          }
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    }

    return {
      setMode(mode) {
        currentMode = mode;
        if (mode === 'cosmos') {
          petalsGroup.visible = false;
          starField.visible = true;
          lanternsGroup.visible = false;
          starMat.size = 2.2;
          starMat.color.setHex(0xfbcfe8);
        } else if (mode === 'lanterns') {
          petalsGroup.visible = false;
          starField.visible = true;
          lanternsGroup.visible = true;
        } else {
          petalsGroup.visible = true;
          starField.visible = false;
          lanternsGroup.visible = false;
        }
      },
      pause() {
        isPaused = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      resume() {
        if (isDestroyed || !isPaused) return;
        isPaused = false;
        if (!rafId) rafId = requestAnimationFrame(animate);
      },
      resize: onResize,
      dollyForward(callback) {
        gsap.to(camera.position, {
          z: 20,
          duration: 0.42,
          ease: 'power2.in',
          onComplete: () => {
            if (callback) callback();
            gsap.fromTo(camera.position, { z: 75 }, { z: 50, duration: 0.52, ease: 'power3.out' });
          }
        });
      },
      releaseLanterns(count = 6) {
        for (let i = 0; i < count; i++) {
          if (lanternsData.length >= 34) break;
          const mesh = lanternAssets.spawnMesh();
          const depthZ = (Math.random() - 0.5) * 30;
          mesh.position.set((Math.random() - 0.5) * 45, -34 - Math.random() * 8, depthZ);
          mesh.scale.setScalar(Math.max(0.55, Math.min(1.15, (depthZ + 45) / 55)));
          lanternsGroup.add(mesh);
          lanternsData.push({
            mesh,
            speed: Math.random() * 0.06 + 0.04,
            swaySpeed: Math.random() * 1.2 + 0.7,
            swayOffset: Math.random() * Math.PI * 2
          });
        }
      },
      destroy() {
        isDestroyed = true;
        isPaused = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        renderer.dispose();
        petalGeo.dispose();
        petalMat.dispose();
        starGeo.dispose();
        starMat.dispose();
        lanternAssets.dispose();
      }
    };
    } catch (err) {
      console.warn("Three.js Master 3D fallback mode active:", err);
      return fallbackMaster3D;
    }
  }

  master3D = initRomanceMaster3D(master3DCanvas) || fallbackMaster3D;
  if (master3D && typeof master3D.setMode === 'function') {
    master3D.setMode('ambient');
    master3D.pause(); // Scenes 1-9 render full-bleed opaque backdrops; avoid wasted background WebGL frames
  }

  // =========================================================================
  // ACTS IV - X: FULL-SCREEN CINEMATIC SCENE TRANSITIONS (CONTINUOUS & DYNAMIC)
  // =========================================================================
  function clearAllSceneTimers() {
    if (gateTransitionTimer) { clearTimeout(gateTransitionTimer); gateTransitionTimer = null; }
    if (makerAutoOpenTimer) { clearTimeout(makerAutoOpenTimer); makerAutoOpenTimer = null; }
    if (treeAutoAdvanceTimer) { clearTimeout(treeAutoAdvanceTimer); treeAutoAdvanceTimer = null; }
    if (starTimer) { clearTimeout(starTimer); starTimer = null; }
    if (starTimerInterval) { clearInterval(starTimerInterval); starTimerInterval = null; }
    if (constRafId) { cancelAnimationFrame(constRafId); constRafId = 0; }
    if (aviRafId) { cancelAnimationFrame(aviRafId); aviRafId = 0; }
    if (mixtapeTimer) { clearTimeout(mixtapeTimer); mixtapeTimer = null; }
    if (reasonsAutoTimer) { clearInterval(reasonsAutoTimer); reasonsAutoTimer = null; }
    if (milestoneTimer) { clearTimeout(milestoneTimer); milestoneTimer = null; }
    if (letterTimer) { clearTimeout(letterTimer); letterTimer = null; }
    if (letterRevealTimer) { clearTimeout(letterRevealTimer); letterRevealTimer = null; }
    if (warpTimer) { clearTimeout(warpTimer); warpTimer = null; }
    if (lanternsTimer) { clearTimeout(lanternsTimer); lanternsTimer = null; }
  }

  function onSceneEnter(sceneNum) {
    if (sceneNum === 4) {
      startConstellationStage();
    } else if (sceneNum === 5) {
      startMixtapeStage();
    } else if (sceneNum === 6) {
      startStoryMilestones();
    } else if (sceneNum === 7) {
      startMatchLetter();
    } else if (sceneNum === 8) {
      startLanternsStage();
    } else if (sceneNum === 9) {
      setupSignatureCanvas();
    }
  }

  function goToScene(targetScene) {
    if (targetScene === currentScene) return;
    if (targetScene < 1 || targetScene > 9) return;
    const prevScene = currentScene;
    const allFullscreenScenes = container.querySelectorAll('.romance-fullscreen-scene');
    gsap.killTweensOf(allFullscreenScenes);
    cancelHeroFilm();

    clearAllSceneTimers();
    if (threeLanternsSky && targetScene !== 8) {
      threeLanternsSky.pause();
    }

    isTransitioning = true;
    soundFx.whoosh();
    soundFx.sparkle();
    if (navigator.vibrate) navigator.vibrate([14, 24]);

    // Subtle soft glow pulse instead of a jarring bright flash
    if (portalFlashOverlay) {
      gsap.killTweensOf(portalFlashOverlay);
      gsap.fromTo(portalFlashOverlay,
        { opacity: 0 },
        { opacity: 0.2, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut' }
      );
    }

    // ALWAYS hide the tree forward CTA and replay button whenever moving away from Scene 3
    if (memoriesBtn) {
      memoriesBtn.classList.remove('is-shown');
      memoriesBtn.hidden = true;
      memoriesBtn.style.display = 'none';
    }
    if (replay) {
      replay.classList.remove('is-shown');
      replay.hidden = true;
      replay.style.display = 'none';
    }

    const prevFullscreenEl = prevScene >= 4
      ? container.querySelector(`.romance-fullscreen-scene[data-scene="${prevScene}"]`)
      : null;

    // Hide all non-involved fullscreen scenes cleanly
    allFullscreenScenes.forEach(sc => {
      const scIdx = parseInt(sc.getAttribute('data-scene') || '0', 10);
      if (scIdx !== targetScene && scIdx !== prevScene) {
        sc.classList.remove('active');
        sc.style.display = 'none';
        sc.style.zIndex = '';
        gsap.set(sc, { opacity: 0, clearProps: 'transform' });
      }
    });

    if (targetScene === 1) {
      if (prevFullscreenEl) {
        prevFullscreenEl.classList.remove('active');
        prevFullscreenEl.style.display = 'none';
        gsap.set(prevFullscreenEl, { opacity: 0 });
      }
      gateOpened = false;
      gate.classList.remove('is-open');
      if (viralFlowerBtn) viralFlowerBtn.classList.remove('bloomed');
      gsap.set(gate, { opacity: 1, pointerEvents: 'auto' });
      gsap.set(hero, { autoAlpha: 0 });
      gsap.set(canvas, { opacity: 0 });
      resetTreeAndFilmState({ enterArchery: false });
      currentScene = 1;
      isTransitioning = false;
    } else if (targetScene === 2) {
      if (prevFullscreenEl) {
        prevFullscreenEl.classList.remove('active');
        prevFullscreenEl.style.display = 'none';
        gsap.set(prevFullscreenEl, { opacity: 0 });
      }
      gateOpened = true;
      gate.classList.add('is-open');
      gsap.set(gate, { opacity: 0, pointerEvents: 'none' });
      gsap.set(canvas, { opacity: 0 });
      resetTreeAndFilmState({ enterArchery: false });
      enterHero();
      currentScene = 2;
      isTransitioning = false;
    } else if (targetScene === 3) {
      if (prevFullscreenEl) {
        prevFullscreenEl.classList.remove('active');
        prevFullscreenEl.style.display = 'none';
        gsap.set(prevFullscreenEl, { opacity: 0 });
      }
      gateOpened = true;
      gate.classList.add('is-open');
      gsap.set(gate, { opacity: 0, pointerEvents: 'none' });
      gsap.set(hero, { autoAlpha: 0 });
      gsap.set([flood, field, bloom, loveNote, starEl], { autoAlpha: 0 });
      loveNote?.classList.remove('is-shown');
      starEl?.classList.remove('is-shooting');
      showWish(false);
      gsap.to(canvas, { opacity: 1, duration: 0.4 });
      treeStart(); // Note: armReplay() is called when blooming finishes in treeFrame!
      currentScene = 3;
      isTransitioning = false;
    } else {
      gateOpened = true;
      gate.classList.add('is-open');
      gsap.set(gate, { opacity: 0, pointerEvents: 'none' });
      gsap.set(hero, { autoAlpha: 0 });
      gsap.set(canvas, { opacity: 0 });
      showWish(false);
      gsap.set([flood, field, bloom, loveNote, starEl], { autoAlpha: 0 });
      loveNote?.classList.remove('is-shown');
      starEl?.classList.remove('is-shooting');
      treeStop();

      const nextEl = container.querySelector(`.romance-fullscreen-scene[data-scene="${targetScene}"]`);
      if (nextEl) {
        currentScene = targetScene;
        if (prevFullscreenEl && prevFullscreenEl !== nextEl) {
          prevFullscreenEl.style.zIndex = '10';
          gsap.to(prevFullscreenEl, {
            opacity: 0,
            duration: 0.28,
            ease: 'power2.out',
            onComplete: () => {
              if (currentScene !== prevScene) {
                prevFullscreenEl.classList.remove('active');
                prevFullscreenEl.style.display = 'none';
                prevFullscreenEl.style.zIndex = '';
              }
            }
          });
        }
        nextEl.style.zIndex = '12';
        nextEl.style.display = 'flex';
        nextEl.classList.add('active');
        nextEl.scrollTop = 0;
        onSceneEnter(targetScene);
        const slideDir = targetScene > prevScene ? 18 : -18;
        gsap.fromTo(nextEl,
          { opacity: 0, y: slideDir },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            ease: 'power3.out',
            clearProps: 'transform',
            onComplete: () => {
              nextEl.style.zIndex = '';
              isTransitioning = false;
            }
          }
        );
      } else {
        isTransitioning = false;
      }
    }
  }

  // Tree Memories Orb transitions forward to Scene 4 (Written in the Stars)
  memoriesBtn?.addEventListener('click', () => {
    if (treeAutoAdvanceTimer) clearTimeout(treeAutoAdvanceTimer);
    memoriesBtn.classList.remove('is-shown');
    memoriesBtn.hidden = true;
    memoriesBtn.style.display = 'none';
    goToScene(4);
  });

  // Tapping Shooting Star in Act 3 also ascends to Scene 4
  starEl?.addEventListener('click', () => {
    if (currentScene === 3) goToScene(4);
  });

  // Continuous Scroll Up / Down & Flow Cues across Chapters 3..9
  container.querySelectorAll('.scene-flow-cue').forEach(cue => {
    const advance = (e) => {
      e.stopPropagation();
      const target = parseInt(cue.getAttribute('data-flow-target') || '0', 10);
      if (target) goToScene(target);
    };
    cue.addEventListener('click', advance);
    // Keyboard parity for role="button" flow cues
    cue.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        advance(e);
      }
    });
  });

  let edgeWheelLockUntil = 0;
  let edgeWheelAccum = 0;
  let edgeWheelResetTimer = null;
  let lastWheelScrollTop = 0;
  let edgeDwellUntil = 0;
  function handleStageWheel(e) {
    if (isTransitioning || isWarping) return;
    if (currentScene < 1 || currentScene > 9) return;
    if (e.target?.closest?.('.signature-canvas-wrapper')) return;
    if (e.target?.closest?.('.avi-3d-stage') && (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey)) return;
    const now = performance.now();
    if (now < edgeWheelLockUntil) return;

    if (edgeWheelResetTimer) clearTimeout(edgeWheelResetTimer);
    edgeWheelResetTimer = setTimeout(() => { edgeWheelAccum = 0; }, 240);

    if (currentScene === 1) {
      if (e.deltaY > 0) {
        edgeWheelAccum += e.deltaY;
        if (edgeWheelAccum >= 95) {
          edgeWheelAccum = 0;
          edgeWheelLockUntil = now + 850;
          openGate();
        }
      }
      return;
    }

    if (currentScene === 2) {
      if (e.deltaY > 0) {
        edgeWheelAccum = Math.max(0, edgeWheelAccum) + e.deltaY;
        if (edgeWheelAccum >= 95) {
          edgeWheelAccum = 0;
          edgeWheelLockUntil = now + 850;
          if (!played) btnTreeQuickShoot?.click();
          else goToScene(3);
        }
      } else if (e.deltaY < 0) {
        edgeWheelAccum = Math.min(0, edgeWheelAccum) + e.deltaY;
        if (edgeWheelAccum <= -95) {
          edgeWheelAccum = 0;
          edgeWheelLockUntil = now + 850;
          goToScene(1);
        }
      }
      return;
    }

    if (currentScene === 3) {
      if (e.deltaY > 0) {
        edgeWheelAccum = Math.max(0, edgeWheelAccum) + e.deltaY;
        if (edgeWheelAccum >= 95) {
          edgeWheelAccum = 0;
          edgeWheelLockUntil = now + 850;
          goToScene(4);
        }
      } else if (e.deltaY < 0) {
        edgeWheelAccum = Math.min(0, edgeWheelAccum) + e.deltaY;
        if (edgeWheelAccum <= -95) {
          edgeWheelAccum = 0;
          edgeWheelLockUntil = now + 850;
          goToScene(2);
        }
      }
      return;
    }

    const activeSec = container.querySelector(`.romance-fullscreen-scene[data-scene="${currentScene}"]`);
    if (!activeSec) return;
    const curScrollTop = activeSec.scrollTop;
    const maxScroll = Math.max(0, activeSec.scrollHeight - activeSec.clientHeight);
    if (Math.abs(curScrollTop - lastWheelScrollTop) > 2) {
      lastWheelScrollTop = curScrollTop;
      edgeWheelAccum = 0;
      edgeDwellUntil = now + 180;
      return;
    }
    if (now < edgeDwellUntil) return;

    const atBottom = curScrollTop >= maxScroll - 10;
    const atTop = curScrollTop <= 8;

    if (e.deltaY > 0 && atBottom && currentScene < 9) {
      edgeWheelAccum = Math.max(0, edgeWheelAccum) + e.deltaY;
      if (edgeWheelAccum >= 115) {
        edgeWheelAccum = 0;
        edgeWheelLockUntil = now + 900;
        if (currentScene === 4) triggerHyperdriveWarp();
        else goToScene(currentScene + 1);
      }
    } else if (e.deltaY < 0 && atTop && currentScene >= 4) {
      edgeWheelAccum = Math.min(0, edgeWheelAccum) + e.deltaY;
      if (edgeWheelAccum <= -115) {
        edgeWheelAccum = 0;
        edgeWheelLockUntil = now + 900;
        goToScene(currentScene - 1);
      }
    } else {
      edgeWheelAccum = 0;
    }
  }
  stage?.addEventListener('wheel', handleStageWheel, { passive: true });

  let stageSwipeStartY = 0;
  let stageSwipeStartX = 0;
  let stageSwipeStartScrollTop = 0;
  stage?.addEventListener('touchstart', (e) => {
    if (!e.touches || !e.touches[0]) return;
    stageSwipeStartY = e.touches[0].clientY;
    stageSwipeStartX = e.touches[0].clientX;
    const activeSec = container.querySelector(`.romance-fullscreen-scene[data-scene="${currentScene}"]`);
    stageSwipeStartScrollTop = activeSec ? activeSec.scrollTop : 0;
  }, { passive: true });

  stage?.addEventListener('touchend', (e) => {
    if (isTransitioning || isWarping) return;
    if (currentScene < 1 || currentScene > 9 || !e.changedTouches || !e.changedTouches[0]) return;
    if (e.target?.closest?.('.avi-3d-stage, .realistic-memory-book-container, .match-interactive-stage, .signature-canvas-wrapper')) return;
    const dy = stageSwipeStartY - e.changedTouches[0].clientY; // positive = swipe up (next chapter), negative = swipe down (prev chapter)
    const dx = Math.abs(stageSwipeStartX - e.changedTouches[0].clientX);
    if (Math.abs(dy) < 56 || Math.abs(dy) < dx * 1.25) return;

    if (currentScene === 1) {
      if (dy > 56) openGate();
      return;
    }
    if (currentScene === 2) {
      if (dy > 56) {
        if (!played) btnTreeQuickShoot?.click();
        else goToScene(3);
      } else if (dy < -56) {
        goToScene(1);
      }
      return;
    }
    if (currentScene === 3) {
      if (dy > 56) goToScene(4);
      else if (dy < -56) goToScene(2);
      return;
    }
    const activeSec = container.querySelector(`.romance-fullscreen-scene[data-scene="${currentScene}"]`);
    if (!activeSec) return;
    const maxScroll = Math.max(0, activeSec.scrollHeight - activeSec.clientHeight);
    const atBottom = stageSwipeStartScrollTop >= maxScroll - 24 && activeSec.scrollTop >= maxScroll - 20;
    const atTop = stageSwipeStartScrollTop <= 14 && activeSec.scrollTop <= 14;

    if (dy > 56 && atBottom && currentScene < 9) {
      if (currentScene === 4) triggerHyperdriveWarp();
      else goToScene(currentScene + 1);
    } else if (dy < -56 && atTop && currentScene >= 4) {
      goToScene(currentScene - 1);
    }
  }, { passive: true });

  // =========================================================================
  // ACT IV: FULL-SCREEN 60FPS CELESTIAL STARS TIMELINE ENGINE
  // =========================================================================
  const constellationCanvas = container.querySelector('#constellationCanvas');
  const constStarChips = container.querySelectorAll('.const-star-chip');
  const celestialTimelineTrack = container.querySelector('#celestialTimelineTrack');
  const spineGlowLine = container.querySelector('#spineGlowLine');
  const timelineItems = container.querySelectorAll('.celestial-timeline-item');
  const hyperdriveWarpOverlay = container.querySelector('#hyperdriveWarpOverlay');
  const btnTimelineWarp = container.querySelector('#btnTimelineWarp');

  let activeConstIdx = 0;
  let constEngineReady = false;
  let cCtx = null;
  let cW = 0, cH = 0;
  let bgStars = [];
  let shootingStars = [];
  let warpParticles = [];
  let touchSparks = [];

  const sceneConstellationEl = container.querySelector('#sceneConstellation');
  let constBgGrad = null;

  function resizeConstCanvas() {
    if (!constellationCanvas) return;
    const sz = getStageSize();
    cW = sceneConstellationEl?.clientWidth || sz.w;
    cH = sceneConstellationEl?.clientHeight || sz.h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    constellationCanvas.width = Math.round(cW * dpr);
    constellationCanvas.height = Math.round(cH * dpr);
    constellationCanvas.style.width = cW + 'px';
    constellationCanvas.style.height = cH + 'px';
    if (!cCtx) cCtx = constellationCanvas.getContext('2d');
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    constBgGrad = cCtx.createRadialGradient(cW * 0.5, cH * 0.35, 30, cW * 0.5, cH * 0.45, Math.max(cW, cH) * 0.9);
    constBgGrad.addColorStop(0, '#fff0f5');
    constBgGrad.addColorStop(0.35, '#fde2ec');
    constBgGrad.addColorStop(0.70, '#f9a8d4');
    constBgGrad.addColorStop(1, '#e11d48');
  }

  function maybeSpawnShootingStar() {
    if (shootingStars.length < 3 && Math.random() < 0.04) {
      shootingStars.push({
        x: Math.random() * cW * 0.8,
        y: Math.random() * cH * 0.4,
        len: Math.random() * 90 + 50,
        speed: Math.random() * 14 + 10,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        alpha: 1,
        decay: Math.random() * 0.02 + 0.015
      });
    }
  }

  function spawnTouchSparks(x, y) {
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = Math.random() * 5 + 2.5;
      touchSparks.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 2.5 + 1.2,
        alpha: 1,
        color: ['#fbbf24', '#f43f5e', '#ffffff', '#fb7185'][Math.floor(Math.random() * 4)]
      });
    }
  }

  function selectTimelineStar(idx, smoothScroll = true) {
    if (idx < 0 || idx >= constellationsList.length) return;
    activeConstIdx = idx;

    // Update chips
    constStarChips.forEach((chip, i) => {
      chip.classList.toggle('active', i === idx);
    });

    // Update timeline items
    timelineItems.forEach((item, i) => {
      item.classList.toggle('active', i === idx);
      item.classList.toggle('passed', i < idx);
    });

    // Update spine glow line height
    if (spineGlowLine && timelineItems.length > 0) {
      const percent = ((idx) / Math.max(1, constellationsList.length - 1)) * 100;
      spineGlowLine.style.height = `${Math.max(12, percent)}%`;
    }

    // Scroll active item smoothly inside #sceneConstellation without scrolling outer Studio containers
    const targetItem = container.querySelector(`#starTimelineItem-${idx}`);
    if (targetItem && smoothScroll && sceneConstellationEl) {
      const containerRect = sceneConstellationEl.getBoundingClientRect();
      const itemRect = targetItem.getBoundingClientRect();
      const desiredTop = sceneConstellationEl.scrollTop + (itemRect.top - containerRect.top) - (sceneConstellationEl.clientHeight - itemRect.height) / 2;
      sceneConstellationEl.scrollTo({ top: Math.max(0, desiredTop), behavior: 'smooth' });
    }

    chime(800 + idx * 80, 1100 + idx * 90);
    soundFx.sparkle();
    if (navigator.vibrate) navigator.vibrate([16, 28]);
  }

  function startConstellationStage() {
    if (!constellationCanvas) return;
    resizeConstCanvas();

    if (!constEngineReady) {
      constEngineReady = true;
      window.addEventListener('resize', resizeConstCanvas);

      // Initialize background drifting stars
      bgStars = [];
      for (let i = 0; i < 120; i++) {
        bgStars.push({
          x: Math.random() * cW,
          y: Math.random() * cH,
          r: Math.random() * 1.6 + 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 2 + 0.8,
          driftX: (Math.random() - 0.5) * 0.12,
          driftY: (Math.random() - 0.5) * 0.12
        });
      }

      // Chip clicks
      constStarChips.forEach(chip => {
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(chip.getAttribute('data-idx') || '0', 10);
          selectTimelineStar(idx, true);
        });
      });

      // Item node / card clicks: tapping an inactive card selects it; tapping active card advances along constellation or warps on final star
      timelineItems.forEach((item, i) => {
        const handleSelect = (e) => {
          if (e.target?.closest?.('#btnTimelineWarp')) return;
          if (activeConstIdx === i) {
            if (i < constellationsList.length - 1) {
              selectTimelineStar(i + 1, true);
            } else {
              triggerHyperdriveWarp();
            }
          } else {
            selectTimelineStar(i, true);
          }
        };
        item.addEventListener('click', handleSelect);
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            handleSelect(e);
          }
        });
      });

      // Warp trigger on final North Star
      btnTimelineWarp?.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerHyperdriveWarp();
      });

      // Tap anywhere on cosmic backdrop (outside cards/chips) creates touch sparks
      sceneConstellationEl?.addEventListener('pointerdown', (e) => {
        if (e.target?.closest?.('.celestial-star-card, .const-star-chip, .scene-flow-cue, button')) return;
        const rect = sceneConstellationEl.getBoundingClientRect();
        spawnTouchSparks(e.clientX - rect.left, e.clientY - rect.top);
      }, { passive: true });
    }

    if (constRafId) {
      cancelAnimationFrame(constRafId);
      constRafId = 0;
    }

    isWarping = false;
    touchSparks = [];
    shootingStars = [];
    const startTime = Date.now();

    function renderConstellationLoop() {
      if (currentScene !== 4) return;
      const elapsed = (Date.now() - startTime) / 1000;
      cCtx.clearRect(0, 0, cW, cH);

      if (isWarping) {
        cCtx.fillStyle = 'rgba(10, 4, 18, 0.32)';
        cCtx.fillRect(0, 0, cW, cH);
        cCtx.strokeStyle = '#ffffff';
        cCtx.lineWidth = 2.8;
        cCtx.shadowColor = '#fbbf24';
        cCtx.shadowBlur = 12;

        warpParticles.forEach(p => {
          p.z -= p.speed;
          if (p.z <= 0) {
            p.x = (Math.random() - 0.5) * cW * 2;
            p.y = (Math.random() - 0.5) * cH * 2;
            p.z = 1000;
          }
          const k = 300 / p.z;
          const px = p.x * k + cW / 2;
          const py = p.y * k + cH / 2;
          const prevK = 300 / (p.z + p.speed * 2.5);
          const prevX = p.x * prevK + cW / 2;
          const prevY = p.y * prevK + cH / 2;

          cCtx.beginPath();
          cCtx.moveTo(prevX, prevY);
          cCtx.lineTo(px, py);
          cCtx.stroke();
        });
        cCtx.shadowBlur = 0;
        constRafId = requestAnimationFrame(renderConstellationLoop);
        return;
      }

      // 1. Ethereal Blossom Twilight Cosmos with Sakura Nebula
      if (constBgGrad) {
        cCtx.fillStyle = constBgGrad;
        cCtx.fillRect(0, 0, cW, cH);
      }

      // Breathing Sakura Nebula Clouds
      const breathe = Math.sin(elapsed * 0.8) * 0.03;
      const neb1 = cCtx.createRadialGradient(cW * 0.3, cH * 0.35, 10, cW * 0.3, cH * 0.35, cW * 0.45);
      neb1.addColorStop(0, `rgba(244, 63, 94, ${(0.18 + breathe).toFixed(3)})`);
      neb1.addColorStop(1, 'transparent');
      cCtx.fillStyle = neb1;
      cCtx.fillRect(0, 0, cW, cH);

      const neb2 = cCtx.createRadialGradient(cW * 0.7, cH * 0.45, 10, cW * 0.7, cH * 0.45, cW * 0.5);
      neb2.addColorStop(0, `rgba(251, 113, 133, ${(0.16 - breathe).toFixed(3)})`);
      neb2.addColorStop(1, 'transparent');
      cCtx.fillStyle = neb2;
      cCtx.fillRect(0, 0, cW, cH);

      // 2. Background Twinkling & Drifting Stars
      bgStars.forEach(s => {
        s.x += s.driftX;
        s.y += s.driftY;
        if (s.x < 0) s.x = cW;
        if (s.x > cW) s.x = 0;
        if (s.y < 0) s.y = cH;
        if (s.y > cH) s.y = 0;

        const alpha = 0.25 + 0.65 * Math.sin(elapsed * s.speed + s.phase);
        cCtx.fillStyle = `rgba(255, 240, 225, ${Math.max(0.1, alpha.toFixed(2))})`;
        cCtx.beginPath();
        cCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        cCtx.fill();
      });

      // 3. Shooting stars
      maybeSpawnShootingStar();
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += Math.cos(ss.angle) * ss.speed;
        ss.y += Math.sin(ss.angle) * ss.speed;
        ss.alpha -= ss.decay;
        if (ss.alpha <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const tailX = ss.x - Math.cos(ss.angle) * ss.len;
        const tailY = ss.y - Math.sin(ss.angle) * ss.len;
        const sGrad = cCtx.createLinearGradient(tailX, tailY, ss.x, ss.y);
        sGrad.addColorStop(0, 'rgba(255,255,255,0)');
        sGrad.addColorStop(1, `rgba(255,255,255,${ss.alpha.toFixed(2)})`);
        cCtx.strokeStyle = sGrad;
        cCtx.lineWidth = 1.8;
        cCtx.beginPath();
        cCtx.moveTo(tailX, tailY);
        cCtx.lineTo(ss.x, ss.y);
        cCtx.stroke();
      }

      // 4. Touch sparks
      for (let i = touchSparks.length - 1; i >= 0; i--) {
        const sp = touchSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= 0.035;
        if (sp.alpha <= 0) {
          touchSparks.splice(i, 1);
          continue;
        }
        cCtx.save();
        cCtx.globalAlpha = sp.alpha;
        cCtx.fillStyle = sp.color;
        cCtx.beginPath();
        cCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        cCtx.fill();
        cCtx.restore();
      }

      constRafId = requestAnimationFrame(renderConstellationLoop);
    }

    renderConstellationLoop();
    selectTimelineStar(0, false);
  }

  function triggerHyperdriveWarp() {
    if (isWarping) return;
    chime(528, 1056);
    soundFx.celebrate();
    if (hyperdriveWarpOverlay) {
      hyperdriveWarpOverlay.classList.add('active');
    }

    warpParticles = [];
    for (let i = 0; i < 220; i++) {
      warpParticles.push({
        x: (Math.random() - 0.5) * cW * 2,
        y: (Math.random() - 0.5) * cH * 2,
        z: Math.random() * 1000,
        speed: Math.random() * 25 + 30
      });
    }
    isWarping = true;

    confetti({
      particleCount: 100,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#fbbf24', '#f43f5e', '#ffffff', '#a855f7']
    });

    if (warpTimer) clearTimeout(warpTimer);
    warpTimer = setTimeout(() => {
      warpTimer = null;
      if (hyperdriveWarpOverlay) hyperdriveWarpOverlay.classList.remove('active');
      isWarping = false;
      goToScene(5);
    }, 820);
  }

  // =========================================================================
  // ACT V: VINTAGE SAKURA CASSETTE DECK & INTERACTIVE PLAYLIST
  // =========================================================================
  const btnCassettePlay = container.querySelector('#btnCassettePlay');
  const btnCassettePrev = container.querySelector('#btnCassettePrev');
  const btnCassetteNext = container.querySelector('#btnCassetteNext');
  const cassettePlayIcon = container.querySelector('#cassettePlayIcon');
  const cassettePlayLabel = container.querySelector('#cassettePlayLabel');
  const cassetteTitleText = container.querySelector('#cassetteTitleText');
  const cassetteProgressBar = container.querySelector('#cassetteProgressBar');
  const cassetteProgressTrack = container.querySelector('#cassetteProgressTrack');
  const cassetteCurrentTime = container.querySelector('#cassetteCurrentTime');
  const cassetteDuration = container.querySelector('#cassetteDuration');
  const spoolLeft = container.querySelector('#spoolLeft');
  const spoolRight = container.querySelector('#spoolRight');
  const cassetteEqBars = container.querySelector('#cassetteEqBars');
  const btnShuffleReasons = null;
  const reasonHeroCard = container.querySelector('#reasonHeroCard');
  const reasonCardBadge = container.querySelector('#reasonCardBadge');
  const reasonCardBody = container.querySelector('#reasonCardBody');
  const reasonPillItems = container.querySelectorAll('.reason-pill-item');

  let currentReasonIdx = 0;
  let currentTrackIdx = 0;
  let currentTrackIsExternal = false;
  const defaultYoutubeEmbedSrc = container.querySelector('#tabPanelYoutube iframe')?.getAttribute('src') || '';

  function stopYoutubeEmbed() {
    const ytIframe = container.querySelector('#tabPanelYoutube iframe');
    if (ytIframe && ytIframe.dataset.playingTrack === '1') {
      ytIframe.dataset.playingTrack = '0';
      ytIframe.src = defaultYoutubeEmbedSrc || 'about:blank';
    }
  }

  function formatAudioTime(secs) {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updateCassetteState(playing) {
    if (spoolLeft) spoolLeft.classList.toggle('spinning', playing);
    if (spoolRight) spoolRight.classList.toggle('spinning', playing);
    if (cassetteEqBars) cassetteEqBars.classList.toggle('active', playing);
    if (cassettePlayIcon) cassettePlayIcon.textContent = playing ? '❚❚' : '▶';
    if (cassettePlayLabel) cassettePlayLabel.textContent = playing ? 'Pause Melody' : 'Play Melody';

    // Update song row icons in tracklist
    const songRows = container.querySelectorAll('.mixtape-song-row');
    songRows.forEach((r, i) => {
      r.classList.toggle('is-playing', i === currentTrackIdx);
      const icon = r.querySelector('.btn-song-icon');
      if (icon) {
        icon.textContent = (i === currentTrackIdx && playing) ? '❚❚' : '▶';
      }
    });
  }

  function loadAndPlayTrack(idx, shouldAutoplay = true) {
    if (idx < 0) idx = playlist.length - 1;
    if (idx >= playlist.length) idx = 0;
    currentTrackIdx = idx;

    const track = playlist[currentTrackIdx];
    if (!track) return;

    if (cassetteTitleText) {
      cassetteTitleText.textContent = `${track.title} - ${track.artist || ''}`;
    }
    const cdTrackTitle = container.querySelector('#treeTrackPill .cd-pill-title');
    if (cdTrackTitle) {
      cdTrackTitle.textContent = track.title;
    }
    if (cassetteDuration && track.duration) {
      cassetteDuration.textContent = track.duration;
    }

    updateCassetteState(isPlaying);

    // YouTube track playback
    const isYt = Boolean(track.videoId || (track.src && (track.src.includes('youtube.com') || track.src.includes('youtu.be'))));
    if (isYt) {
      currentTrackIsExternal = true;
      if (audioEl && !audioEl.paused) {
        audioEl.pause();
      }
      setPlaying(true);
      updateCassetteState(true);

      let vId = track.videoId;
      if (!vId && track.src) {
        const m = track.src.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
        if (m) vId = m[1];
      }

      // Switch cleanly to YouTube tab & embed player
      const btnYt = container.querySelector('.source-tab-btn[data-source="youtube"]');
      if (btnYt) {
        container.querySelectorAll('.source-tab-btn').forEach(b => b.classList.remove('active'));
        btnYt.classList.add('active');
        const pNative = container.querySelector('#tabPanelNative');
        const pSpotify = container.querySelector('#tabPanelSpotify');
        const pYoutube = container.querySelector('#tabPanelYoutube');
        if (pNative) pNative.style.display = 'none';
        if (pSpotify) pSpotify.style.display = 'none';
        if (pYoutube) pYoutube.style.display = 'block';
      }

      const ytIframe = container.querySelector('#tabPanelYoutube iframe');
      if (ytIframe && vId) {
        ytIframe.dataset.playingTrack = '1';
        ytIframe.src = `https://www.youtube.com/embed/${vId}?autoplay=1&rel=0`;
      }
      return;
    }

    currentTrackIsExternal = false;
    stopYoutubeEmbed();

    if (audioEl) {
      const currentSrc = audioEl.currentSrc || audioEl.src || '';
      if (track.src && !currentSrc.endsWith(track.src)) {
        audioEl.src = track.src;
      }
      if (shouldAutoplay) {
        audioEl.play().then(() => {
          setPlaying(true);
          updateCassetteState(true);
        }).catch(() => {});
      }
    }
  }

  // Bind track clicking & keyboard activation in tracklist
  container.querySelectorAll('.mixtape-song-row').forEach(row => {
    const activateRow = () => {
      soundFx.pop(720);
      if (navigator.vibrate) navigator.vibrate(12);
      const idx = parseInt(row.getAttribute('data-track-idx') || '0', 10);
      if (idx === currentTrackIdx && isPlaying) {
        if (currentTrackIsExternal) stopYoutubeEmbed();
        if (audioEl) audioEl.pause();
        setPlaying(false);
        updateCassetteState(false);
      } else {
        loadAndPlayTrack(idx, true);
      }
    };
    row.addEventListener('click', activateRow);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        activateRow();
      }
    });
  });

  // Bind tab switching between Mixtape Tracks / Spotify / YouTube
  container.querySelectorAll('.source-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      soundFx.pop(650);
      const src = btn.getAttribute('data-source');
      container.querySelectorAll('.source-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const pNative = container.querySelector('#tabPanelNative');
      const pSpotify = container.querySelector('#tabPanelSpotify');
      const pYoutube = container.querySelector('#tabPanelYoutube');

      if (pNative) pNative.style.display = src === 'native' ? 'block' : 'none';
      if (pSpotify) pSpotify.style.display = src === 'spotify' ? 'block' : 'none';
      if (pYoutube) pYoutube.style.display = src === 'youtube' ? 'block' : 'none';
    });
  });

  // Track progress and time
  if (audioEl) {
    audioEl.addEventListener('timeupdate', () => {
      if (!audioEl.duration) return;
      const pct = (audioEl.currentTime / audioEl.duration) * 100;
      if (cassetteProgressBar) cassetteProgressBar.style.width = `${pct}%`;
      if (cassetteCurrentTime) cassetteCurrentTime.textContent = formatAudioTime(audioEl.currentTime);
      if (cassetteDuration && !isNaN(audioEl.duration)) {
        cassetteDuration.textContent = formatAudioTime(audioEl.duration);
      }
    });

    audioEl.addEventListener('ended', () => {
      loadAndPlayTrack(currentTrackIdx + 1, true);
    });
  }

  // Scrub bar clicking
  cassetteProgressTrack?.addEventListener('click', (e) => {
    if (!audioEl || !audioEl.duration) return;
    const rect = cassetteProgressTrack.getBoundingClientRect();
    const pos = clamp01((e.clientX - rect.left) / (rect.width || 1));
    audioEl.currentTime = pos * audioEl.duration;
  });

  btnCassettePlay?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!audioEl) return;
    if (isPlaying) {
      if (currentTrackIsExternal) stopYoutubeEmbed();
      audioEl.pause();
      setPlaying(false);
      updateCassetteState(false);
    } else if (currentTrackIsExternal) {
      loadAndPlayTrack(currentTrackIdx, true);
    } else {
      audioEl.play().then(() => {
        setPlaying(true);
        updateCassetteState(true);
      }).catch(() => {});
    }
  });

  btnCassettePrev?.addEventListener('click', (e) => {
    e.stopPropagation();
    soundFx.pop(600);
    loadAndPlayTrack(currentTrackIdx - 1, true);
  });

  btnCassetteNext?.addEventListener('click', (e) => {
    e.stopPropagation();
    soundFx.pop(600);
    loadAndPlayTrack(currentTrackIdx + 1, true);
  });

  function showReason(idx, animate = true) {
    currentReasonIdx = idx % reasonsList.length;
    if (reasonCardBadge) reasonCardBadge.textContent = `REASON #${currentReasonIdx + 1}`;
    if (reasonCardBody) reasonCardBody.textContent = `"${reasonsList[currentReasonIdx]}"`;

    reasonPillItems.forEach((pill, i) => {
      pill.classList.toggle('active', i === currentReasonIdx);
    });

    if (reasonHeroCard && animate) {
      gsap.fromTo(reasonHeroCard,
        { rotateY: 90, opacity: 0 },
        { rotateY: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
      );
    }
  }

  const cycleReason = () => {
    soundFx.pop(650);
    if (navigator.vibrate) navigator.vibrate(12);
    showReason(currentReasonIdx + 1, true);
  };
  reasonHeroCard?.addEventListener('click', cycleReason);
  reasonHeroCard?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      cycleReason();
    }
  });

  reasonPillItems.forEach(pill => {
    pill.addEventListener('click', () => {
      soundFx.pop(720);
      const idx = parseInt(pill.getAttribute('data-reason-idx') || '0', 10);
      showReason(idx, true);
    });
  });

  function startMixtapeStage() {
    updateCassetteState(isPlaying);
    showReason(currentReasonIdx, false);
    if (reasonsAutoTimer) clearInterval(reasonsAutoTimer);
    reasonsAutoTimer = setInterval(() => {
      if (currentScene === 5) showReason(currentReasonIdx + 1, true);
    }, 5200);
  }

  // =========================================================================
  // ACT VI: 3D CYLINDRICAL FLOATING WORLD REEL (AVI VASHISHTA STYLE) + BOOK
  // =========================================================================
  const aviReelContainer = container.querySelector('#aviReelContainer');
  const avi3dStage = container.querySelector('#avi3dStage');
  const avi3dScene = container.querySelector('#avi3dScene');
  const aviFocusedBadge = container.querySelector('#aviFocusedBadge');
  const aviFocusedDate = container.querySelector('#aviFocusedDate');
  const aviFocusedTitle = container.querySelector('#aviFocusedTitle');
  const aviFocusedDesc = container.querySelector('#aviFocusedDesc');
  const aviChapterChips = container.querySelectorAll('.avi-chip-btn');
  const btnModeReel = container.querySelector('#btnModeReel');
  const btnModeBook = container.querySelector('#btnModeBook');
  const realisticBookContainer = container.querySelector('#realisticBookContainer');

  let currentViewMode = 'reel'; // 'reel' (Avi style) or 'book'
  let targetAngle = 0;
  let smoothedAngle = 0;
  let dragVelocity = 0;
  let isDragging = false;
  let dragDistance = 0;
  let justDragged = false;
  let dragStartX = 0;
  let dragStartAngle = 0;
  let dragLastX = 0;
  let dragLastTime = 0;
  let isPointerOver = false;
  let activeReelIdx = 0;
  let aviCards = [];

  // Build cylinder card array: duplicate milestones if length < 8 to ensure seamless 360-degree cylinder
  const cylinderSource = milestonesList.length < 8
    ? [...milestonesList, ...milestonesList]
    : milestonesList;
  const totalCylinderCards = cylinderSource.length;
  const cylinderAngleStep = 360 / totalCylinderCards;

  function syncFocusedDrawer(index) {
    activeReelIdx = index;
    const realIdx = index % milestonesList.length;
    const item = milestonesList[realIdx];
    if (!item) return;
    if (aviFocusedBadge) aviFocusedBadge.textContent = item.tag || `CHAPTER 0${realIdx + 1}`;
    if (aviFocusedDate) aviFocusedDate.textContent = (item.date || '').toUpperCase();
    if (aviFocusedTitle) aviFocusedTitle.textContent = item.title;
    if (aviFocusedDesc) aviFocusedDesc.textContent = item.desc;
    aviChapterChips.forEach((chip, i) => {
      chip.classList.toggle('active', i === realIdx);
    });
    aviCards.forEach((c, i) => {
      c.classList.toggle('active', i === index);
    });
  }

  function initAvi3dScene() {
    if (!avi3dScene || aviCards.length > 0) return;
    avi3dScene.innerHTML = '';
    aviCards = [];

    cylinderSource.forEach((item, i) => {
      const realIdx = i % milestonesList.length;
      const cardEl = document.createElement('div');
      cardEl.className = `avi-3d-card ${i === 0 ? 'active' : ''}`;
      cardEl.setAttribute('data-card-index', i);
      cardEl.setAttribute('data-real-index', realIdx);

      cardEl.innerHTML = `
        <div class="avi-card-tilt">
          <div class="avi-card-frame"></div>
          <div class="avi-card-face">
            <img src="${item.image || '/images/couple/couple-01.webp'}" class="avi-card-img" draggable="false" alt="${item.title}" />
            <div class="avi-card-glare"></div>
            <div class="avi-card-top-tag">${item.tag || `CH. 0${realIdx + 1}`}</div>
            <div class="avi-card-label">
              <b class="avi-card-num">0${realIdx + 1}</b>
              <span class="avi-card-title">${item.title}</span>
              <i class="avi-card-arrow">↗</i>
            </div>
          </div>
        </div>
      `;

      // 3D Card Gyroscope Mouse Tilt (desktop mouse only)
      const tiltEl = cardEl.querySelector('.avi-card-tilt');
      const glareEl = cardEl.querySelector('.avi-card-glare');

      cardEl.addEventListener('pointermove', (e) => {
        if (isDragging || e.pointerType === 'touch') return;
        const rect = cardEl.getBoundingClientRect();
        const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
        const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
        if (tiltEl) {
          tiltEl.style.transform = `rotateX(${-(20 * ny)}deg) rotateY(${24 * nx}deg) translateZ(35px)`;
        }
        if (glareEl) {
          const gx = (nx + 0.5) * 100;
          const gy = (ny + 0.5) * 100;
          glareEl.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.45) 0%, transparent 65%)`;
          glareEl.style.opacity = '1';
        }
      });

      cardEl.addEventListener('pointerleave', () => {
        if (tiltEl) {
          tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
        }
        if (glareEl) {
          glareEl.style.opacity = '0';
        }
      });

      // Tap / Click: first tap centers the 3D memory card; second tap on the focused front card glides into The Sacred Letter
      cardEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (justDragged || Math.abs(dragVelocity) > 25) return;
        const diffDeg = Math.abs(((i * cylinderAngleStep - smoothedAngle + 180) % 360 + 360) % 360 - 180);
        const alreadyFocused = (i === activeReelIdx) && diffDeg < 20;
        if (alreadyFocused) {
          soundFx.sparkle();
          chime(660, 880);
          goToScene(7);
        } else {
          focusCylinderCard(i, true);
        }
      });

      avi3dScene.appendChild(cardEl);
      aviCards.push(cardEl);
    });
  }

  function focusCylinderCard(index, userInitiated = true) {
    // Choose nearest rotational wrap so the cylinder takes the shortest path
    const rawTarget = index * cylinderAngleStep;
    const delta = ((rawTarget - targetAngle + 180) % 360 + 360) % 360 - 180;
    targetAngle = targetAngle + delta;
    dragVelocity = 0;
    syncFocusedDrawer(index);

    if (userInitiated) {
      soundFx.sparkle();
      if (navigator.vibrate) navigator.vibrate(16);
    }
  }

  let lastFrameTime = performance.now();

  function renderAviCylinderLoop() {
    if (currentScene !== 6 || currentViewMode !== 'reel') {
      aviRafId = 0;
      return;
    }

    const now = performance.now();
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    // 1. Idle auto-drift when not dragging or hovering
    if (!isDragging && !isPointerOver) {
      targetAngle += 5.5 * dt;
    }

    // 2. Drag momentum inertia decay
    if (!isDragging && Math.abs(dragVelocity) > 0.2) {
      targetAngle += dragVelocity * dt;
      dragVelocity *= Math.exp(-3.4 * dt);
      if (Math.abs(dragVelocity) < 0.2) dragVelocity = 0;
    }

    // 3. Smooth angle with exponential inertia smoothing
    smoothedAngle += (targetAngle - smoothedAngle) * (1 - Math.exp(-10 * dt));

    // 4. Update each card's 3D transform on cylinder & track frontmost card
    const stageW = avi3dStage?.clientWidth || window.innerWidth;
    const radius = stageW < 680 ? 320 : 480;
    let closestIdx = activeReelIdx;
    let closestAbsDiff = Infinity;

    for (let i = 0; i < aviCards.length; i++) {
      const card = aviCards[i];
      const theta = i * cylinderAngleStep;
      const diff = ((theta - smoothedAngle + 180) % 360 + 360) % 360 - 180;
      const absDiff = Math.abs(diff);

      if (absDiff < closestAbsDiff) {
        closestAbsDiff = absDiff;
        closestIdx = i;
      }

      const isVisible = absDiff < 105;
      card.style.visibility = isVisible ? 'visible' : 'hidden';
      if (!isVisible) continue;

      const rad = (diff * Math.PI) / 180;
      const x = Math.sin(rad) * radius;
      const z = (Math.cos(rad) - 1) * (radius * 0.55) + 95;
      const rotY = diff;
      const rotZ = diff * 0.05;
      const scale = 0.72 + 0.28 * Math.max(0, Math.cos(rad));
      const opacity = Math.min(1, Math.max(0.28, Math.cos(rad) * 1.15));

      card.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = opacity.toFixed(2);
      card.style.zIndex = Math.round((z + radius) * 10);
    }

    if (closestIdx !== activeReelIdx && (isDragging || Math.abs(dragVelocity) > 0.5 || !isPointerOver)) {
      syncFocusedDrawer(closestIdx);
    }

    aviRafId = requestAnimationFrame(renderAviCylinderLoop);
  }

  // Unified Pointer Drag & Inertia on 3D Stage (no double touch+pointer events)
  avi3dStage?.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragDistance = 0;
    justDragged = false;
    dragStartX = e.clientX;
    dragStartAngle = targetAngle;
    dragLastX = e.clientX;
    dragLastTime = performance.now();
    dragVelocity = 0;
    if (avi3dStage) avi3dStage.style.cursor = 'grabbing';
  });

  const onAviPointerMove = (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartX;
    dragDistance = Math.max(dragDistance, Math.abs(deltaX));
    targetAngle = dragStartAngle - deltaX * 0.34;

    const now = performance.now();
    const dt = Math.max(4, now - dragLastTime) / 1000;
    dragVelocity = 0.6 * dragVelocity + ((-0.34 * (e.clientX - dragLastX)) / dt) * 0.4;
    dragLastX = e.clientX;
    dragLastTime = now;
  };
  window.addEventListener('pointermove', onAviPointerMove);

  const onPointerEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    if (dragDistance > 8) {
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 120);
    }
    if (avi3dStage) avi3dStage.style.cursor = 'grab';
  };
  window.addEventListener('pointerup', onPointerEnd);
  window.addEventListener('pointercancel', onPointerEnd);

  // Hover detection to pause auto-drift
  avi3dStage?.addEventListener('pointerenter', () => { isPointerOver = true; });
  avi3dStage?.addEventListener('pointerleave', () => { isPointerOver = false; });

  // Horizontal / Shift Wheel rotation (lets vertical wheel scroll Scene 6 freely)
  avi3dStage?.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetAngle += delta * 0.18;
    }
  }, { passive: false });

  // Chip clicks
  aviChapterChips.forEach((chip) => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(chip.getAttribute('data-idx') || '0', 10);
      focusCylinderCard(idx, true);
    });
  });

  // Mode Switcher Listeners
  btnModeReel?.addEventListener('click', () => {
    currentViewMode = 'reel';
    btnModeReel.classList.add('active');
    btnModeBook.classList.remove('active');
    if (aviReelContainer) aviReelContainer.style.display = 'flex';
    if (realisticBookContainer) realisticBookContainer.style.display = 'none';
    if (aviRafId) cancelAnimationFrame(aviRafId);
    lastFrameTime = performance.now();
    renderAviCylinderLoop();
  });

  btnModeBook?.addEventListener('click', () => {
    currentViewMode = 'book';
    btnModeBook.classList.add('active');
    btnModeReel.classList.remove('active');
    if (aviRafId) {
      cancelAnimationFrame(aviRafId);
      aviRafId = 0;
    }
    if (aviReelContainer) aviReelContainer.style.display = 'none';
    if (realisticBookContainer) realisticBookContainer.style.display = 'flex';
    soundFx.paperTurn();
  });

  // Keepsake Book Elements
  const realisticBookHardcover = container.querySelector('#realisticBookHardcover');
  const bookSpreadSurface = container.querySelector('#bookSpreadSurface');
  const bookPageLeft = container.querySelector('#bookPageLeft');
  const bookPageRight = container.querySelector('#bookPageRight');

  // Left page elements
  const leftPageStamp = container.querySelector('#leftPageStamp');
  const leftPageDate = container.querySelector('#leftPageDate');
  const bookPhotoImg = container.querySelector('#bookPhotoImg');
  const bookPhotoCaption = container.querySelector('#bookPhotoCaption');
  const leftPageNum = container.querySelector('#leftPageNum');

  // Right page elements
  const rightPageOverline = container.querySelector('#rightPageOverline');
  const bookStoryTitle = container.querySelector('#bookStoryTitle');
  const bookStoryProse = container.querySelector('#bookStoryProse');
  const bookDropCap = container.querySelector('#bookDropCap');
  const bookStoryRemaining = container.querySelector('#bookStoryRemaining');
  const bookPullQuote = container.querySelector('#bookPullQuote');
  const rightPageNum = container.querySelector('#rightPageNum');
  const bookPageCurlTab = container.querySelector('#bookPageCurlTab');

  // Book Navigation elements (Gesture + Page Surface Clicks, zero Prev/Next arrow clutter)
  const bookChapterCounter = container.querySelector('#bookChapterCounter');
  const bookChapterPills = container.querySelectorAll('.book-chapter-pill');

  let currentMilestoneIdx = 0;
  let isTurningPage = false;

  function updateBookContent(idx) {
    const item = milestonesList[idx];
    if (!item) return;

    const pageLeftIdx = idx * 2 + 1;
    const pageRightIdx = idx * 2 + 2;

    if (leftPageStamp) leftPageStamp.textContent = `${item.tag || `CH. 0${idx + 1}`} • PHOTO KEEPSAKE`;
    if (leftPageDate) leftPageDate.textContent = (item.date || '').toUpperCase();
    if (bookPhotoImg) bookPhotoImg.src = item.image || '/images/couple/couple-01.webp';
    if (bookPhotoCaption) bookPhotoCaption.textContent = `“${item.title || 'Where our worlds first touched'}”`;
    if (leftPageNum) leftPageNum.textContent = `PAGE 0${pageLeftIdx}`;

    if (rightPageOverline) rightPageOverline.textContent = `CHAPTER VI • MILESTONE 0${idx + 1}`;
    if (bookStoryTitle) bookStoryTitle.textContent = item.title || '';

    const desc = item.desc || 'One single glance that stopped time.';
    if (bookDropCap) bookDropCap.textContent = desc.charAt(0);
    if (bookStoryRemaining) bookStoryRemaining.textContent = desc.slice(1);

    if (bookPullQuote) {
      const shortQuote = desc.length > 55 ? desc.slice(0, 52).trim() + '…' : desc;
      bookPullQuote.textContent = `“${shortQuote}”`;
    }
    if (rightPageNum) rightPageNum.textContent = `PAGE 0${pageRightIdx}`;

    if (bookChapterCounter) {
      bookChapterCounter.innerHTML = `<span>Milestone ${idx + 1} of ${milestonesList.length}</span>`;
    }
    bookChapterPills.forEach((pill, i) => {
      pill.classList.toggle('active', i === idx);
    });
  }

  function turnBookPage(dir, userInitiated = true) {
    if (isTurningPage && bookSpreadSurface) {
      gsap.killTweensOf(bookSpreadSurface);
      isTurningPage = false;
    }

    const nextIdx = currentMilestoneIdx + dir;
    if (nextIdx < 0) return;

    if (nextIdx >= milestonesList.length) {
      soundFx.paperTurn();
      chime(660, 880);
      goToScene(7);
      return;
    }

    currentMilestoneIdx = nextIdx;
    isTurningPage = true;
    soundFx.paperTurn();
    if (navigator.vibrate) navigator.vibrate(22);

    const isForward = dir > 0;

    if (bookSpreadSurface) {
      gsap.to(bookSpreadSurface, {
        rotationY: isForward ? -14 : 14,
        scale: 0.97,
        duration: 0.16,
        ease: 'power2.in',
        onComplete: () => {
          updateBookContent(currentMilestoneIdx);

          gsap.fromTo(bookSpreadSurface,
            { rotationY: isForward ? 14 : -14, scale: 0.97 },
            {
              rotationY: 0,
              scale: 1,
              duration: 0.28,
              ease: 'back.out(1.15)',
              onComplete: () => {
                isTurningPage = false;
              }
            }
          );
        }
      });
    } else {
      updateBookContent(currentMilestoneIdx);
      isTurningPage = false;
    }
  }

  function startStoryMilestones() {
    initAvi3dScene();
    if (aviRafId) {
      cancelAnimationFrame(aviRafId);
      aviRafId = 0;
    }
    focusCylinderCard(activeReelIdx % totalCylinderCards, false);
    updateBookContent(currentMilestoneIdx);
    lastFrameTime = performance.now();
    if (currentViewMode === 'reel') {
      renderAviCylinderLoop();
    }
  }

  // Event Listeners for Memory Book: tap left leaf -> back, tap right leaf or corner curl -> turn forward (final page enters Sacred Letter)
  bookPageLeft?.addEventListener('click', (e) => {
    e.stopPropagation();
    turnBookPage(-1, true);
  });

  bookPageRight?.addEventListener('click', (e) => {
    e.stopPropagation();
    turnBookPage(1, true);
  });

  bookPageCurlTab?.addEventListener('click', (e) => {
    e.stopPropagation();
    turnBookPage(1, true);
  });

  bookChapterPills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetPage = parseInt(pill.getAttribute('data-page') || '0', 10);
      if (targetPage !== currentMilestoneIdx) {
        const dir = targetPage - currentMilestoneIdx;
        turnBookPage(dir, true);
      }
    });
  });

  // Touch gestures on book
  let bookTouchStartX = 0;
  let bookTouchStartY = 0;
  realisticBookContainer?.addEventListener('touchstart', (e) => {
    e.stopPropagation();
    if (e.touches && e.touches[0]) {
      bookTouchStartX = e.touches[0].clientX;
      bookTouchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  realisticBookContainer?.addEventListener('touchend', (e) => {
    e.stopPropagation();
    if (e.changedTouches && e.changedTouches[0]) {
      const diffX = e.changedTouches[0].clientX - bookTouchStartX;
      const diffY = e.changedTouches[0].clientY - bookTouchStartY;
      if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX < 0) {
          turnBookPage(1, true);
        } else {
          turnBookPage(-1, true);
        }
      }
    }
  }, { passive: true });

  // =========================================================================
  // ACT VII: SACRED LETTER WITH PHYSICAL MATCHSTICK RUBBING & BURNING
  // =========================================================================
  const btnStrikeMatch = container.querySelector('#btnStrikeMatch');
  const matchStick = container.querySelector('#matchStick');
  const matchHead = container.querySelector('#matchHead');
  const matchFlame = container.querySelector('#matchFlame');
  const matchStrikerStrip = container.querySelector('#matchStrikerStrip');
  const matchSparksCanvas = container.querySelector('#matchSparksCanvas');
  const waxSealStamp = container.querySelector('#waxSealStamp');
  const waxSealWrapper = container.querySelector('#waxSealWrapper');
  const envelopeBurnMask = container.querySelector('#envelopeBurnMask');
  const parchmentLetter = container.querySelector('#parchmentLetter');
  const letterInstructionText = container.querySelector('#letterInstructionText');
  const letterForwardAction = container.querySelector('#letterForwardAction');
  const letterSignoff = container.querySelector('#letterSignoff');

  let matchStriken = false;
  let isRubbingMatch = false;
  let frictionScore = 0;
  let lastRubX = 0;
  let lastRubTime = 0;
  let matchSparksCtx = null;
  let matchParticles = [];
  let sparksAnimId = null;

  function initSparksCanvas() {
    if (!matchSparksCanvas) return;
    const rect = matchSparksCanvas.parentElement?.getBoundingClientRect();
    matchSparksCanvas.width = (rect && rect.width) ? rect.width : 280;
    matchSparksCanvas.height = 60;
    matchSparksCtx = matchSparksCanvas.getContext('2d');
  }

  function emitFrictionSparks(x, y, count = 12) {
    if (!matchSparksCanvas) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 1.05) + Math.random() * (Math.PI * 0.9);
      const speed = 2 + Math.random() * 5.2;
      matchParticles.push({
        x: x || matchSparksCanvas.width * 0.45,
        y: y || 22,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.035 + Math.random() * 0.04,
        size: 1.5 + Math.random() * 2.5,
        color: Math.random() > 0.35 ? '#ffaa00' : (Math.random() > 0.5 ? '#ff4500' : '#ffffff')
      });
    }
    if (!sparksAnimId) renderSparksLoop();
  }

  function renderSparksLoop() {
    if (!matchSparksCtx || !matchSparksCanvas) return;
    matchSparksCtx.clearRect(0, 0, matchSparksCanvas.width, matchSparksCanvas.height);
    for (let i = matchParticles.length - 1; i >= 0; i--) {
      const p = matchParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18; // gravity
      p.life -= p.decay;

      if (p.life <= 0) {
        matchParticles.splice(i, 1);
        continue;
      }

      matchSparksCtx.save();
      matchSparksCtx.globalAlpha = p.life;
      matchSparksCtx.fillStyle = p.color;
      matchSparksCtx.shadowBlur = 8;
      matchSparksCtx.shadowColor = '#ff8c00';
      matchSparksCtx.beginPath();
      matchSparksCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      matchSparksCtx.fill();
      matchSparksCtx.restore();
    }

    if (matchParticles.length > 0) {
      sparksAnimId = requestAnimationFrame(renderSparksLoop);
    } else {
      sparksAnimId = null;
    }
  }

  function igniteMatchAction(userPhysicalStrike = false) {
    if (matchStriken) return;
    matchStriken = true;

    // Sound FX: energetic match ignition
    soundFx.matchIgnite();
    if (navigator.vibrate) navigator.vibrate([30, 50, 90]);

    if (letterInstructionText) {
      letterInstructionText.innerHTML = '🔥 Match Ignited! Melting the Royal Wax Seal...';
      letterInstructionText.style.color = '#f59e0b';
    }

    // Flash light & confetti spark burst
    confetti({
      particleCount: 55,
      spread: 60,
      origin: { y: 0.42 },
      colors: ['#ff4500', '#f59e0b', '#ffd700', '#ffffff']
    });

    if (matchFlame) matchFlame.style.display = 'block';
    if (matchHead) {
      matchHead.style.boxShadow = '0 0 25px #ff5722, 0 0 50px #ff9800';
    }

    // Glides burning matchstick down to the wax seal stamp on the envelope
    gsap.to(matchStick, {
      y: 78,
      x: 20,
      rotation: -12,
      duration: 0.65,
      ease: 'power2.inOut',
      onComplete: () => {
        // Wax sizzles and melts
        soundFx.waxSizzle();
        if (waxSealStamp) waxSealStamp.classList.add('burned');

        // Envelope fiery burn mask reveals burning hole
        if (envelopeBurnMask) {
          envelopeBurnMask.style.display = 'block';
          gsap.fromTo(envelopeBurnMask,
            { scale: 0.2, opacity: 0 },
            { scale: 1.3, opacity: 1, duration: 0.8, ease: 'power2.out' }
          );
        }

        if (letterRevealTimer) clearTimeout(letterRevealTimer);
        letterRevealTimer = setTimeout(() => {
          letterRevealTimer = null;
          // Flame disappears and wax seal dissolves
          if (matchFlame) matchFlame.style.display = 'none';
          if (waxSealWrapper) waxSealWrapper.style.display = 'none';
          if (matchStick) gsap.to(matchStick, { opacity: 0, duration: 0.35 });
          if (envelopeBurnMask) gsap.to(envelopeBurnMask, { opacity: 0, duration: 0.5 });

          // Unfurl the Sacred Letter
          if (parchmentLetter) {
            parchmentLetter.classList.add('visible');
            gsap.fromTo(parchmentLetter,
              { opacity: 0, y: 35, scale: 0.94 },
              { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power2.out' }
            );
          }

          if (letterInstructionText) {
            letterInstructionText.innerHTML = '✦ Royal seal melted. Read our sacred confession below &amp; tap the heart when ready ♡';
            letterInstructionText.style.color = '#065f46';
          }
          if (letterForwardAction) {
            letterForwardAction.style.display = 'flex';
            gsap.fromTo(letterForwardAction, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.4 });
          }
        }, 750);
      }
    });
  }

  // Bind unified physical pointer rubbing on matchstick & striker (touch-action: none)
  let rubStartX = 0;
  function handlePointerDown(e) {
    if (matchStriken) return;
    isRubbingMatch = true;
    rubStartX = e.clientX || 0;
    lastRubX = rubStartX;
    lastRubTime = performance.now();
    initSparksCanvas();
  }

  function handlePointerMove(e) {
    if (!isRubbingMatch || matchStriken) return;
    const clientX = e.clientX || 0;
    const now = performance.now();
    const dx = clientX - lastRubX;
    const totalDx = clientX - rubStartX;
    const dt = Math.max(1, now - lastRubTime);
    const velocity = Math.abs(dx) / dt;

    if (Math.abs(dx) > 2) {
      // Smoothly track matchstick displacement across the striker strip
      const clampX = Math.max(-35, Math.min(95, totalDx * 0.85));
      gsap.to(matchStick, { x: clampX, duration: 0.06, overwrite: 'auto' });

      // If velocity is fast enough, emit sparks and scrape sound
      if (velocity > 0.1) {
        frictionScore += Math.abs(dx) * 1.25;
        soundFx.matchFriction();
        if (navigator.vibrate) navigator.vibrate(10);

        const stripRect = matchStrikerStrip?.getBoundingClientRect();
        const headRect = matchHead?.getBoundingClientRect();
        if (stripRect && headRect && matchSparksCanvas) {
          const sparkX = headRect.left - stripRect.left + 10;
          emitFrictionSparks(sparkX, 22, 10);
        }

        // Match head glows hotter
        if (matchHead) {
          const glowIntensity = Math.min(20, frictionScore * 0.22);
          matchHead.style.filter = `drop-shadow(0 0 ${glowIntensity}px #ff5722) brightness(${1 + frictionScore * 0.009})`;
        }
      }

      lastRubX = clientX;
      lastRubTime = now;

      // Ignition threshold reached!
      if (frictionScore >= 90) {
        isRubbingMatch = false;
        igniteMatchAction(true);
      }
    }
  }

  function handlePointerUp() {
    if (!isRubbingMatch) return;
    isRubbingMatch = false;
    if (!matchStriken && matchStick) {
      gsap.to(matchStick, { x: 0, duration: 0.25, ease: 'power2.out' });
      if (matchHead) matchHead.style.filter = '';
    }
  }

  if (matchStick) {
    matchStick.addEventListener('pointerdown', handlePointerDown);
  }
  if (matchStrikerStrip) {
    matchStrikerStrip.addEventListener('pointerdown', handlePointerDown);
  }
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  // Quick button tap triggers full realistic stroke and ignition
  btnStrikeMatch?.addEventListener('click', () => {
    if (matchStriken) return;
    initSparksCanvas();
    // Friction stroke 1
    soundFx.matchFriction();
    emitFrictionSparks(50, 20, 12);
    gsap.to(matchStick, {
      x: 35,
      duration: 0.14,
      ease: 'power1.in',
      onComplete: () => {
        // Friction stroke 2
        soundFx.matchFriction();
        emitFrictionSparks(110, 20, 16);
        gsap.to(matchStick, {
          x: 10,
          duration: 0.12,
          ease: 'power1.out',
          onComplete: () => {
            igniteMatchAction(false);
          }
        });
      }
    });
  });

  // Tapping directly on the wax seal also strikes the match & melts it
  waxSealWrapper?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!matchStriken) btnStrikeMatch?.click();
  });

  // Tapping or pressing Enter/Space on the glowing heart signoff ignites into Sky Lanterns
  const advanceFromLetter = (e) => {
    e.stopPropagation();
    if (!matchStriken) return;
    soundFx.sparkle();
    chime(660, 920);
    goToScene(8);
  };
  letterSignoff?.addEventListener('click', advanceFromLetter);
  letterSignoff?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      advanceFromLetter(e);
    }
  });

  function startMatchLetter() {
    initSparksCanvas();
    // Hint pulse if unattended
    if (!matchStriken) {
      if (letterTimer) clearTimeout(letterTimer);
      letterTimer = setTimeout(() => {
        if (currentScene === 7 && !matchStriken && btnStrikeMatch) {
          gsap.to(btnStrikeMatch, { scale: 1.08, repeat: 3, yoyo: true, duration: 0.3 });
        }
      }, 5000);
    }
  }

  // =========================================================================
  // ACT VIII: TWILIGHT SKY LANTERNS (THREE.JS WEBGL + RELEASE)
  // =========================================================================
  const btnReleaseMoreLanterns = container.querySelector('#btnReleaseMoreLanterns');
  const skyLanternsTapStage = container.querySelector('#skyLanternsTapStage');
  const lanternField = container.querySelector('#floatingLanternField');

  function spawnOneLantern(xPct = null) {
    if (!lanternField) return;
    const l = document.createElement('div');
    l.className = 'twilight-lantern';
    const startX = typeof xPct === 'number' ? Math.max(5, Math.min(90, xPct)) : (Math.random() * 85 + 5);
    const duration = Math.random() * 5 + 7;
    const scale = Math.random() * 0.4 + 0.8;
    l.style.left = `${startX}%`;
    l.style.transform = `scale(${scale})`;
    l.style.animationDuration = `${duration}s`;
    l.innerHTML = `
      <div class="lantern-paper"><span class="lantern-heart">♡</span></div>
      <div class="lantern-flame"></div>
    `;
    lanternField.appendChild(l);
    setTimeout(() => { if (typeof l?.remove === 'function') l.remove(); }, duration * 1000);
  }

  function spawnLanternBatch(count = 4, xPct = null) {
    for (let i = 0; i < count; i++) setTimeout(() => spawnOneLantern(xPct !== null ? xPct + (Math.random() - 0.5) * 14 : null), i * 280);
  }

  function startLanternsStage() {
    if (!threeLanternsSky) {
      const mountEl = container.querySelector('#lanternsSkyStage');
      if (mountEl) threeLanternsSky = initThreeLanternsSky(mountEl);
    } else {
      threeLanternsSky.resume();
    }
    if (threeLanternsSky) threeLanternsSky.releaseBatch(6);
    spawnLanternBatch(4);
  }

  skyLanternsTapStage?.addEventListener('click', (e) => {
    if (e.target?.closest?.('#btnReleaseMoreLanterns')) return;
    const rect = skyLanternsTapStage.getBoundingClientRect();
    const xPct = rect.width ? ((e.clientX - rect.left) / rect.width) * 100 : 50;
    soundFx.sparkle();
    if (navigator.vibrate) navigator.vibrate(14);
    spawnLanternBatch(2, xPct);
    if (threeLanternsSky) threeLanternsSky.releaseBatch(3);
  });

  btnReleaseMoreLanterns?.addEventListener('click', (e) => {
    e.stopPropagation();
    soundFx.sparkle();
    if (navigator.vibrate) navigator.vibrate(20);
    spawnLanternBatch(5);
    if (threeLanternsSky) threeLanternsSky.releaseBatch(6);
  });

  // =========================================================================
  // ACT IX: SACRED TREATY OF DEVOTION & DIGITAL SIGNATURE
  // =========================================================================
  const sigCanvas = container.querySelector('#treatySignatureCanvas');
  const sigWatermark = container.querySelector('#sigWatermark');
  const btnClearTreatySig = container.querySelector('#btnClearTreatySig');
  const btnAffixTreaty = container.querySelector('#btnAffixTreaty');
  const goldenWaxStamp = container.querySelector('#goldenWaxStamp');
  const signatureStatusBadge = container.querySelector('#signatureStatusBadge');
  const masterpieceThankYouCard = container.querySelector('#masterpieceThankYouCard');
  const btnWatchAgainMasterpiece = container.querySelector('#btnWatchAgainMasterpiece');

  let isDrawingSig = false;
  let hasSignedTreaty = false;
  let isTreatyAffixed = false;
  let sigCtx = null;
  let sigLastWidth = 0;

  function configureSigContext(dpr) {
    if (!sigCtx) return;
    sigCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sigCtx.strokeStyle = '#f59e0b';
    sigCtx.lineWidth = 3.2;
    sigCtx.lineCap = 'round';
    sigCtx.lineJoin = 'round';
    sigCtx.shadowColor = 'rgba(245, 158, 11, 0.75)';
    sigCtx.shadowBlur = 6;
  }

  function setupSignatureCanvas() {
    if (!sigCanvas) return;
    if (!sigCtx) sigCtx = sigCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = sigCanvas.getBoundingClientRect();
    const w = Math.round(rect.width || 440);
    const h = Math.round(rect.height || 140);

    // Avoid wiping an existing user signature when revisiting Scene 9 at the same width
    if (sigLastWidth > 0 && Math.abs(w - sigLastWidth) < 4) {
      configureSigContext(dpr);
      return;
    }

    sigLastWidth = w;
    sigCanvas.width = w * dpr;
    sigCanvas.height = h * dpr;
    configureSigContext(dpr);
  }

  function getSigPos(e) {
    const rect = sigCanvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function startSigDraw(e) {
    if (isTreatyAffixed || !sigCtx) return;
    isDrawingSig = true;
    hasSignedTreaty = true;
    try { sigCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (sigWatermark) sigWatermark.style.opacity = '0';
    const pos = getSigPos(e);
    sigCtx.beginPath();
    sigCtx.moveTo(pos.x, pos.y);
  }

  function doSigDraw(e) {
    if (!isDrawingSig || isTreatyAffixed || !sigCtx) return;
    const pos = getSigPos(e);
    sigCtx.lineTo(pos.x, pos.y);
    sigCtx.stroke();
  }

  function endSigDraw() {
    isDrawingSig = false;
  }

  if (sigCanvas) {
    sigCanvas.addEventListener('pointerdown', startSigDraw);
    sigCanvas.addEventListener('pointermove', doSigDraw);
    sigCanvas.addEventListener('pointerup', endSigDraw);
    sigCanvas.addEventListener('pointercancel', endSigDraw);
  }

  btnClearTreatySig?.addEventListener('click', () => {
    if (isTreatyAffixed || !sigCtx) return;
    sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    hasSignedTreaty = false;
    if (sigWatermark) sigWatermark.style.opacity = '0.6';
    soundFx.pop(450);
  });

  btnAffixTreaty?.addEventListener('click', () => {
    if (isTreatyAffixed) return;
    isTreatyAffixed = true;

    soundFx.celebrate();
    if (navigator.vibrate) navigator.vibrate([40, 80, 50, 100]);

    if (goldenWaxStamp) goldenWaxStamp.classList.add('stamped');
    if (signatureStatusBadge) signatureStatusBadge.style.display = 'block';
    btnAffixTreaty.innerHTML = '✨ Royal Treaty Officially Affixed &amp; Sealed! 💍';
    btnAffixTreaty.disabled = true;

    confetti({
      particleCount: 140,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#ffd700', '#f43f5e', '#ffffff', '#fbbf24']
    });

    if (masterpieceThankYouCard) {
      masterpieceThankYouCard.style.display = 'block';
      gsap.fromTo(masterpieceThankYouCard,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.4, ease: 'power2.out' }
      );
    }
  });

  // =========================================================================
  // ACT X: HEARTFELT THANK YOU & CLEAN REWATCH OPTION (SINGLE UNIFIED HANDLER)
  // =========================================================================
  btnWatchAgainMasterpiece?.addEventListener('click', () => {
    clearAllSceneTimers();
    chime(650, 850);
    soundFx.whoosh();
    if (navigator.vibrate) navigator.vibrate([25, 45, 25]);

    // 1. Reset all state flags
    isTreatyAffixed = false;
    hasSignedTreaty = false;
    matchStriken = false;
    currentMilestoneIdx = 0;
    activeConstIdx = 0;
    activeReelIdx = 0;
    targetAngle = 0;
    smoothedAngle = 0;
    dragVelocity = 0;

    if (sigCtx && sigCanvas) {
      sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    }
    if (sigWatermark) sigWatermark.style.opacity = '0.6';
    if (goldenWaxStamp) goldenWaxStamp.classList.remove('stamped');
    if (signatureStatusBadge) signatureStatusBadge.style.display = 'none';
    if (masterpieceThankYouCard) {
      gsap.killTweensOf(masterpieceThankYouCard);
      gsap.set(masterpieceThankYouCard, { clearProps: 'opacity,transform' });
      masterpieceThankYouCard.style.display = 'none';
    }
    if (btnAffixTreaty) {
      btnAffixTreaty.innerHTML = '💍 Affix Royal Seal &amp; Sign Treaty';
      btnAffixTreaty.disabled = false;
    }
    if (waxSealStamp) waxSealStamp.classList.remove('burned');
    if (matchFlame) matchFlame.style.display = 'none';
    if (waxSealWrapper) waxSealWrapper.style.display = 'flex';
    if (parchmentLetter) {
      gsap.killTweensOf(parchmentLetter);
      gsap.set(parchmentLetter, { clearProps: 'opacity,transform' });
      parchmentLetter.classList.remove('visible');
    }
    if (letterForwardAction) {
      gsap.killTweensOf(letterForwardAction);
      gsap.set(letterForwardAction, { clearProps: 'opacity,transform' });
      letterForwardAction.style.display = 'none';
    }
    if (matchStick) {
      gsap.killTweensOf(matchStick);
      gsap.set(matchStick, { clearProps: 'all' });
      matchStick.style.opacity = '1';
    }
    if (matchHead) {
      matchHead.style.filter = '';
      matchHead.style.boxShadow = '';
    }
    if (envelopeBurnMask) {
      gsap.killTweensOf(envelopeBurnMask);
      envelopeBurnMask.style.display = 'none';
      envelopeBurnMask.style.opacity = '0';
    }
    if (letterInstructionText) {
      letterInstructionText.innerHTML = '⇄ Rub matchstick across striker (or tap the wax seal) to melt the seal &amp; unseal ✦';
      letterInstructionText.style.color = '';
    }
    frictionScore = 0;
    isRubbingMatch = false;

    // 2. Hide all fullscreen scenes
    container.querySelectorAll('.romance-fullscreen-scene').forEach(sc => {
      sc.classList.remove('active');
      sc.style.display = 'none';
      gsap.set(sc, { opacity: 0, clearProps: 'transform' });
    });

    // 3. Transition smoothly back to Scene 1 (Blossom Gate)
    goToScene(1);

    // 4. Rewind audio to 0:00 and autoplay (skip in editor/preview mode)
    if (audioEl && !isPreviewOrEditor()) {
      currentTrackIsExternal = false;
      stopYoutubeEmbed();
      audioEl.currentTime = 0;
      audioEl.play().then(() => {
        setPlaying(true);
        updateCassetteState(true);
      }).catch(() => {});
    }

    // 5. Celebratory Confetti
    confetti({
      particleCount: 85,
      spread: 90,
      origin: { y: 0.45 },
      colors: ['#ff758c', '#ff7eb3', '#ffffff', '#fbbf24']
    });
  });

  return function cleanup() {
    clearAllSceneTimers();
    cancelHeroFilm();
    if (pillTimer) clearTimeout(pillTimer);
    if (edgeWheelResetTimer) clearTimeout(edgeWheelResetTimer);
    if (loveNoteTimer) clearTimeout(loveNoteTimer);
    if (resizeRAF) cancelAnimationFrame(resizeRAF);
    stageResizeObserver?.disconnect();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('resize', resizeConstCanvas);
    window.removeEventListener('pointermove', onAviPointerMove);
    window.removeEventListener('pointerup', onPointerEnd);
    window.removeEventListener('pointercancel', onPointerEnd);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
    window.removeEventListener('pointercancel', handlePointerUp);
    document.removeEventListener('fullscreenchange', updateFsButton);
    document.removeEventListener('webkitfullscreenchange', updateFsButton);
    try { treeStop(); } catch (_) {}
    try { stopBeat(); } catch (_) {}
    if (audioEl) try { audioEl.pause(); } catch (_) {}
    try { destroyLenisScroll(); } catch (_) {}
    if (aviRafId) cancelAnimationFrame(aviRafId);
    if (constRafId) cancelAnimationFrame(constRafId);
    if (sparksAnimId) cancelAnimationFrame(sparksAnimId);
    if (zoomInstance) {
      try { zoomInstance.detach(); } catch (_) {}
    }
    if (threeLanternsSky) {
      try { threeLanternsSky.destroy(); } catch (_) {}
    }
    if (master3D) {
      try { master3D.destroy(); } catch (_) {}
    }
  };
}
