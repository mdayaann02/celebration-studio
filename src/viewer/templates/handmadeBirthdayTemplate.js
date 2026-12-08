/**
 * @file src/viewer/templates/handmadeBirthdayTemplate.js
 * @description Handmade Birthday Scrapbook interactive template — Blush-cream pastel universe
 * with gift unboxing, taped Polaroids, 6 flip cards, interactive 3-candle cake, star wish orb,
 * 5-heart catcher mini-game, wax-sealed final letter, and midnight starry finale.
 */

import './handmadeBirthday.css';
import { HANDMADE_STICKERS } from './handmadeStickers.js';

const DEFAULT_HERO_PHOTO = '/images/showcase/party-toast.webp';
const DEFAULT_MEMORIES = [
  { src: '/images/showcase/celebration-gift.webp', caption: 'best day ever' },
  { src: '/images/showcase/couple-memories.webp', caption: 'always laughing' },
  { src: '/images/couple/couple-07.webp', caption: 'that smile of yours' },
  { src: '/images/couple/couple-06.webp', caption: 'pure joy' },
  { src: '/images/couple/couple-03.webp', caption: 'my favourite human' },
  { src: '/images/couple/couple-02.webp', caption: 'more adventures soon' }
];

const THING_DEFAULTS = [
  'Your smile',
  'Your kindness',
  'Your random talks',
  'The way you make everyone happy',
  'The little things you do',
  'Your energy'
];

const DEFAULT_BIRTHDAY_MESSAGE =
  'Hey {{NAME}}...\n\nI hope today reminds you of just how special you are.\n\nYou deserve all the happiness, love, laughter and beautiful moments in the world.\n\nHappy Birthday!';

const DEFAULT_FINAL_MESSAGE =
  'Dear {{NAME}},\n\nI don\'t know if words can ever explain how special you are, but I hope this little page reminds you of it.\n\nThank you for being you.\n\nKeep smiling.\nKeep shining.\nAnd never forget how loved you are.\n\nHappy Birthday, {{NAME}}.';

const CARD_TONES = ['c-pink', 'c-lav', 'c-peach', 'c-sky', 'c-butter', 'c-rose'];
const PIN_ICONS = ['heart', 'star', 'flower', 'sparkle', 'clover', 'heart-o'];
const TEASERS = [
  "Wait... there's one more thing",
  'And this one is special',
  'Okay but also...',
  "Don't tell anyone, but...",
  'One more, I promise',
  'Last one, for real'
];
const PALETTE = ['#F9B9CF', '#E8DAFB', '#FFD3AE', '#BFE0FF', '#FFEAB0', '#FFC2DC', '#D4BBF2'];
const ROTATIONS = [-3, 4, -2, 5, -4, 2];

const CTA_BY_STEP = {
  hero: ['Aww, keep going', 'heart'],
  message: ['More surprises ahead', 'sparkle'],
  memories: ['Loved these! Next', 'arrow'],
  thingsILove: ['My heart is full', 'heart'],
  cake: ['Candles out! Next', 'arrow'],
  wish: ['Wish sent! Continue', 'star'],
  game: ["Yay! What's next", 'arrow'],
  finalLetter: ['One more thing', 'sparkle'],
  finalSurprise: ['', '']
};

const HINTS_BY_STEP = {
  thingsILove: ['Uncover all the things I love about you', 'hand'],
  cake: ['Blow out every candle to continue', 'cake'],
  wish: ['Send your wish to the stars', 'star'],
  game: ['Catch all 5 hearts to continue', 'heart'],
  finalLetter: ['Break the wax seal to open it', 'mail']
};

const STEPS_ORDER = [
  'hero',
  'message',
  'memories',
  'thingsILove',
  'cake',
  'wish',
  'game',
  'finalLetter',
  'finalSurprise'
];

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const icon = (name, uidPrefix, cls = '', style = '') =>
  `<svg class="hb-ic ${cls}"${style ? ` style="${style}"` : ''} aria-hidden="true"><use href="#${uidPrefix}-${name}"/></svg>`;

function normalizeTemplateData(raw = {}) {
  const recipientName = String(raw.recipientName || 'Aarav').trim() || 'Aarav';
  const senderName = String(raw.senderName || 'Riya').trim();
  const heroKicker = String(raw.heroSubtitle || raw.heroKicker || 'today is all about you').trim() || 'today is all about you';
  const heroCaption = String(raw.heroCaption || 'my favourite person').trim() || 'my favourite person';
  const birthdayMessage = String(raw.letterText || raw.birthdayMessage || DEFAULT_BIRTHDAY_MESSAGE).trim() || DEFAULT_BIRTHDAY_MESSAGE;
  const finalMessage = String(raw.finalLetter || raw.finalMessage || DEFAULT_FINAL_MESSAGE).trim() || DEFAULT_FINAL_MESSAGE;
  const finaleNote = String(raw.finaleNote || 'may this year be gentle, bright and full of you').trim() || 'may this year be gentle, bright and full of you';
  const heroPhoto = String(raw.heroImage || raw.heroPhoto || DEFAULT_HERO_PHOTO).trim() || DEFAULT_HERO_PHOTO;

  const rawThings = Array.isArray(raw.favoriteThings) && raw.favoriteThings.length
    ? raw.favoriteThings
    : THING_DEFAULTS;
  const favoriteThings = THING_DEFAULTS.map((fallback, idx) => {
    const entry = rawThings[idx];
    const text = typeof entry === 'string'
      ? (entry.trim() || fallback)
      : (String(entry?.text || '').trim() || fallback);
    return {
      id: String(idx + 1),
      text,
      svg: HANDMADE_STICKERS.things[idx % HANDMADE_STICKERS.things.length]
    };
  });

  const rawPols = Array.isArray(raw.polaroids) && raw.polaroids.length ? raw.polaroids : DEFAULT_MEMORIES;
  const photos = rawPols
    .map((p, idx) => {
      const src = String(p?.image || p?.src || '').trim();
      if (!src) return null;
      return {
        id: String(idx + 1),
        src,
        caption: String(p?.caption || p?.title || DEFAULT_MEMORIES[idx % DEFAULT_MEMORIES.length]?.caption || `memory ${idx + 1}`).trim(),
        rotation: ROTATIONS[idx % ROTATIONS.length]
      };
    })
    .filter(Boolean);

  return {
    recipientName,
    signature: senderName ? `made with love, ${senderName}` : 'made with love',
    heroKicker,
    heroCaption,
    birthdayMessage,
    finalMessage,
    finaleNote,
    heroPhoto,
    photos: photos.length ? photos : DEFAULT_MEMORIES.map((m, idx) => ({ ...m, id: String(idx + 1), rotation: ROTATIONS[idx % ROTATIONS.length] })),
    favoriteThings,
    audioSrc: String(raw.audioSrc || raw.bgMusic || raw.music || '').trim()
  };
}

export function renderHandmadeBirthdayTemplate(container, rawData = {}, isMakerReview = false) {
  if (!container) return;

  if (typeof container._hbCleanup === 'function') {
    container._hbCleanup();
  }

  const DATA = normalizeTemplateData(rawData);
  const uid = `hb${Math.random().toString(36).slice(2, 7)}`;
  const calm = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const inPreview = Boolean(isMakerReview || window.isCelebrationEditorMode || document.getElementById('landingPreviewMount'));

  const nameIn = (text) => String(text || '').replace(/\{\{\s*NAME\s*\}\}|\[NAME\]/gi, DATA.recipientName);

  function revealWords(text, baseDelay = 140) {
    let idx = 0;
    const html = String(text || '')
      .split('\n')
      .map((line) => {
        if (!line.trim()) return '';
        return line
          .trim()
          .split(/\s+/)
          .map((w) => `<span class="hb-w" style="--i:${idx++}">${esc(w)}</span>`)
          .join(' ');
      })
      .join('<br>');
    return `<span class="hb-reveal-words" style="--base:${baseDelay}ms">${html}</span>`;
  }

  const timers = new Set();
  const safeTimeout = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (document.contains(container)) fn();
    }, ms);
    timers.add(id);
    return id;
  };

  // Mount DOM shell
  container.innerHTML = `
    <div class="hb-root" id="${uid}">
      <div class="hb-sky" aria-hidden="true">
        <span class="hb-blob b1"></span>
        <span class="hb-blob b2"></span>
        <span class="hb-blob b3"></span>
        <span class="hb-blob b4"></span>
      </div>
      <div class="hb-vignette" aria-hidden="true"></div>
      <div class="hb-ambient" aria-hidden="true"></div>

      <svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <defs>
          <symbol id="${uid}-heart" viewBox="0 0 24 24"><path d="M12 20.7l-1.2-1.1C5.5 14.9 2.4 12.1 2.4 8.6 2.4 5.8 4.6 3.6 7.4 3.6c1.6 0 3.1.7 4.1 1.9 1-1.2 2.5-1.9 4.1-1.9 2.8 0 5 2.2 5 5 0 3.5-3.1 6.3-8.4 11L12 20.7z"/></symbol>
          <symbol id="${uid}-heart-o" viewBox="0 0 24 24"><path class="hb-ic-stroke" d="M12 20.4l-1-.9C5.7 14.8 2.7 12.1 2.7 8.7A4.7 4.7 0 0 1 7.4 4c1.6 0 3.1.8 4.1 2 1-1.2 2.5-2 4.1-2a4.7 4.7 0 0 1 4.7 4.7c0 3.4-3 6.1-8.3 10.8l-1 .9z"/></symbol>
          <symbol id="${uid}-sparkle" viewBox="0 0 24 24"><path d="M12 2.2c.5 3.9 1.4 6.2 3 7.4 1.1.9 3 1.6 6 2.1-3.9.5-6.2 1.4-7.4 3-.9 1.1-1.6 3-2.1 6-.5-3.9-1.4-6.2-3-7.4-1.1-.9-3-1.6-6-2.1 3.9-.5 6.2-1.4 7.4-3 .9-1.1 1.6-3 2.1-6z"/></symbol>
          <symbol id="${uid}-star" viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z"/></symbol>
          <symbol id="${uid}-gift" viewBox="0 0 24 24"><path d="M20 11v9a1 1 0 0 1-1 1h-6v-10h7zM11 11v10H5a1 1 0 0 1-1-1v-9h7zM21 7a1 1 0 0 1 1 1v1.2a.8.8 0 0 1-.8.8H13V7h8zM11 7v3H2.8a.8.8 0 0 1-.8-.8V8a1 1 0 0 1 1-1h8zM8.2 2.2c1.5 0 2.8 1.5 3.4 3.6-2.2-.2-4-.7-4.8-1.5-.5-.5-.4-1.3.2-1.7.4-.3.8-.4 1.2-.4zm7.6 0c.4 0 .8.1 1.2.4.6.4.7 1.2.2 1.7-.8.8-2.6 1.3-4.8 1.5.6-2.1 1.9-3.6 3.4-3.6z"/></symbol>
          <symbol id="${uid}-cake" viewBox="0 0 24 24"><path d="M12 1.8c.9 1 1.5 1.9 1.5 2.6a1.5 1.5 0 0 1-3 0c0-.7.6-1.6 1.5-2.6zM6.5 3.4c.7.8 1.1 1.4 1.1 2a1.1 1.1 0 1 1-2.2 0c0-.6.4-1.2 1.1-2zM17.5 3.4c.7.8 1.1 1.4 1.1 2a1.1 1.1 0 1 1-2.2 0c0-.6.4-1.2 1.1-2zM11 6.4h2V9h-2V6.4zM5.6 6.8h1.9V9H5.6V6.8zM16.5 6.8h1.9V9h-1.9V6.8zM6 10h12a3 3 0 0 1 3 3v.6c-.9.7-1.7 1.1-2.5 1.1s-1.6-.4-2.5-1.1c-.9.7-1.7 1.1-2.5 1.1s-1.6-.4-2.5-1.1c-.9.7-1.7 1.1-2.5 1.1s-1.6-.4-2.5-1.1V13a3 3 0 0 1 3-3zM3 15.8c.9.6 1.7.9 2.5.9s1.6-.3 2.5-.9c.9.6 1.7.9 2.5.9s1.6-.3 2.5-.9c.9.6 1.7.9 2.5.9s1.6-.3 2.5-.9V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4.2z"/></symbol>
          <symbol id="${uid}-mail" viewBox="0 0 24 24"><path class="hb-ic-stroke" d="M3.2 6.8A2 2 0 0 1 5.2 5h13.6a2 2 0 0 1 2 1.8v10.4a2 2 0 0 1-2 1.8H5.2a2 2 0 0 1-2-1.8V6.8z"/><path class="hb-ic-stroke" d="m20.4 7-8.4 5.6L3.6 7"/></symbol>
          <symbol id="${uid}-camera" viewBox="0 0 24 24"><path class="hb-ic-stroke" d="M3 8.6A1.8 1.8 0 0 1 4.8 6.8h2.4l1.3-2h7l1.3 2h2.4A1.8 1.8 0 0 1 21 8.6v9A1.8 1.8 0 0 1 19.2 19H4.8A1.8 1.8 0 0 1 3 17.6v-9z"/><circle class="hb-ic-stroke" cx="12" cy="12.6" r="3.4"/></symbol>
          <symbol id="${uid}-flower" viewBox="0 0 24 24"><path d="M12 2.4c1.9 0 3.4 1.5 3.4 3.4 0 .4-.1.8-.2 1.2 1.7-.9 3.8-.3 4.7 1.4s.3 3.8-1.4 4.7c-.3.2-.7.3-1.1.4.4.1.8.2 1.1.4 1.7.9 2.3 3 1.4 4.7s-3 2.3-4.7 1.4c-.1.4-.2.8-.2 1.2 0 1.9-1.5 3.4-3.4 3.4S8.6 23.1 8.6 21.2c0-.4.1-.8.2-1.2-1.7.9-3.8.3-4.7-1.4s-.3-3.8 1.4-4.7c.3-.2.7-.3 1.1-.4-.4-.1-.8-.2-1.1-.4-1.7-.9-2.3-3-1.4-4.7s3-2.3 4.7-1.4c-.1-.4-.2-.8-.2-1.2C8.6 3.9 10.1 2.4 12 2.4zm0 6.6a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/></symbol>
          <symbol id="${uid}-balloon" viewBox="0 0 24 24"><path d="M12 2c3.6 0 6.4 3 6.4 6.9 0 3.6-2.8 7.3-5.2 8.5l.6 1.1a.6.6 0 0 1-.5.9h-2.6a.6.6 0 0 1-.5-.9l.6-1.1C8.4 16.2 5.6 12.5 5.6 8.9 5.6 5 8.4 2 12 2z"/></symbol>
          <symbol id="${uid}-moon" viewBox="0 0 24 24"><path d="M20.8 14.6A8.8 8.8 0 0 1 9.4 3.2a8.8 8.8 0 1 0 11.4 11.4z"/></symbol>
          <symbol id="${uid}-wand" viewBox="0 0 24 24"><path d="M6.8 2.4c.4 2 .8 2.4 2.8 2.8-2 .4-2.4.8-2.8 2.8-.4-2-.8-2.4-2.8-2.8 2-.4 2.4-.8 2.8-2.8zM15.9 5.5a1.5 1.5 0 0 1 2.1 0l.5.5a1.5 1.5 0 0 1 0 2.1L10.6 16 8 13.4l7.9-7.9zM7 14.6l2.4 2.4-3.3.9a.7.7 0 0 1-.9-.9l.9-2.4z"/></symbol>
          <symbol id="${uid}-hand" viewBox="0 0 24 24"><path d="M11 2.6a1.4 1.4 0 0 1 1.4 1.4v6.4h.8V5.6a1.4 1.4 0 1 1 2.8 0v4.8h.8V7.4a1.4 1.4 0 1 1 2.8 0v7.2c0 3.6-2.4 6.8-6.2 6.8-2.4 0-4-.9-5.2-2.6l-3-4.4a1.4 1.4 0 0 1 2-1.9l1.4 1.4V4a1.4 1.4 0 0 1 1.4-1.4z"/></symbol>
          <symbol id="${uid}-arrow" viewBox="0 0 24 24"><path class="hb-ic-stroke" d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5"/></symbol>
          <symbol id="${uid}-x" viewBox="0 0 24 24"><path class="hb-ic-stroke" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></symbol>
          <symbol id="${uid}-play" viewBox="0 0 24 24"><path d="M8 5.2c0-.8.9-1.3 1.6-.9l9 6.8c.6.4.6 1.4 0 1.8l-9 6.8c-.7.4-1.6-.1-1.6-.9V5.2z"/></symbol>
          <symbol id="${uid}-vol" viewBox="0 0 24 24"><path d="M11.4 4.2v15.6c0 .8-1 1.2-1.6.6L5.6 16.4H3a1 1 0 0 1-1-1v-6.8a1 1 0 0 1 1-1h2.6l4.2-4a1 1 0 0 1 1.6.6z"/><path class="hb-ic-stroke" d="M15 9.2a4 4 0 0 1 0 5.6M17.8 6.4a8 8 0 0 1 0 11.2"/></symbol>
          <symbol id="${uid}-mute" viewBox="0 0 24 24"><path d="M11.4 4.2v15.6c0 .8-1 1.2-1.6.6L5.6 16.4H3a1 1 0 0 1-1-1v-6.8a1 1 0 0 1 1-1h2.6l4.2-4a1 1 0 0 1 1.6.6z"/><path class="hb-ic-stroke" d="M15.4 9.6l5.2 5.2M20.6 9.6l-5.2 5.2"/></symbol>
          <symbol id="${uid}-check" viewBox="0 0 24 24"><path class="hb-ic-stroke" d="M5 12.8l4.6 4.4L19 6.6"/></symbol>
          <symbol id="${uid}-clover" viewBox="0 0 24 24"><path d="M12 11.4 8.8 8.2A3.2 3.2 0 1 1 12 4.9a3.2 3.2 0 1 1 3.2 3.3L12 11.4zM12 12.6l3.2 3.2A3.2 3.2 0 1 1 12 19.1a3.2 3.2 0 1 1-3.2-3.3L12 12.6z"/></symbol>
        </defs>
      </svg>

      <main class="hb-app"></main>
      <div class="hb-game-layer" aria-hidden="true"></div>
      <div class="hb-lightbox-host"></div>
      <div class="hb-finale-host"></div>
      <canvas class="hb-confetti" aria-hidden="true"></canvas>
      <div class="hb-music hidden"></div>
      <audio class="hb-audio" preload="auto" loop></audio>
    </div>
  `;

  const rootEl = container.querySelector('.hb-root');
  const ambientEl = rootEl.querySelector('.hb-ambient');
  const app = rootEl.querySelector('.hb-app');
  const gameLayer = rootEl.querySelector('.hb-game-layer');
  const lightboxEl = rootEl.querySelector('.hb-lightbox-host');
  const finaleEl = rootEl.querySelector('.hb-finale-host');
  const musicEl = rootEl.querySelector('.hb-music');
  const audio = rootEl.querySelector('.hb-audio');
  const cvs = rootEl.querySelector('.hb-confetti');
  const ctx = cvs.getContext('2d');

  // State
  const S = {
    phase: inPreview ? 'gift' : 'loading',
    ready: inPreview,
    step: 0,
    maxStep: 0,
    musicOn: false,
    playing: false,
    muted: false,
    giftOpened: false,
    revealed: 0,
    revealing: false,
    thingsDone: false,
    candles: [true, true, true],
    cakeDone: false,
    wishPhase: 'intro',
    wishDone: false,
    playing_game: false,
    caught: 0,
    gameDone: false,
    envelope: 'closed',
    letterDone: false,
    finaleOn: false
  };
  let heartSeq = 0;
  let lastPhase = null;
  let lastStep = -1;
  const stepName = () => STEPS_ORDER[S.step];

  // Synthesized Audio SFX
  let AC = null;
  function ac() {
    if (S.muted) return null;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch {
      return null;
    }
  }
  function tone(f0, f1, dur, type, vol, delay) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, hp) {
    const c = ac();
    if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp || 900;
    const g = c.createGain();
    g.gain.value = vol || 0.12;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  }
  const SFX = {
    tap: () => tone(520, 780, 0.1, 'sine', 0.07),
    pop: () => { tone(420, 900, 0.13, 'triangle', 0.1); noise(0.07, 0.05, 2200); },
    chime: () => [784, 988, 1319].forEach((f, i) => tone(f, null, 0.55, 'sine', 0.07, i * 0.07)),
    magic: () => [660, 880, 1100, 1320, 1760].forEach((f, i) => tone(f, null, 0.32, 'sine', 0.055, i * 0.055)),
    blow: () => noise(0.34, 0.1, 500),
    whoosh: () => noise(0.5, 0.09, 320),
    unwrap: () => { noise(0.45, 0.1, 700); tone(300, 1000, 0.4, 'sine', 0.07, 0.05); },
    fanfare: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, null, 0.8, 'triangle', 0.075, i * 0.11))
  };
  const sfx = (n) => {
    try { SFX[n]?.(); } catch {}
  };

  // Confetti Engine scoped to root canvas
  let pieces = [];
  let raf = null;
  function fitCanvas() {
    const rect = rootEl.getBoundingClientRect();
    const w = Math.max(rect.width || window.innerWidth, 1);
    const h = Math.max(rect.height || window.innerHeight, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = w * dpr;
    cvs.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fitCanvas();

  function heartPath(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.32);
    c.bezierCurveTo(-s * 0.14, s * 0.06, -s * 0.55, s * 0.06, -s * 0.55, -s * 0.22);
    c.bezierCurveTo(-s * 0.55, -s * 0.52, -s * 0.18, -s * 0.55, 0, -s * 0.24);
    c.bezierCurveTo(s * 0.18, -s * 0.55, s * 0.55, -s * 0.52, s * 0.55, -s * 0.22);
    c.bezierCurveTo(s * 0.55, s * 0.06, s * 0.14, s * 0.06, 0, s * 0.32);
    c.closePath();
  }
  function makePiece(o) {
    return {
      x: o.x,
      y: o.y,
      vx: o.vx,
      vy: o.vy,
      w: rand(6, 12),
      h: rand(8, 15),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.22, 0.22),
      col: pick(PALETTE),
      shape: Math.random() < 0.28 ? 'heart' : (Math.random() < 0.4 ? 'circle' : 'rect'),
      wob: rand(0, Math.PI * 2),
      wobV: rand(0.05, 0.13),
      grav: rand(0.13, 0.24),
      life: 0
    };
  }
  function tick() {
    const w = rootEl.clientWidth || window.innerWidth;
    const h = rootEl.clientHeight || window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.vy += p.grav;
      p.vx *= 0.992;
      p.vy *= 0.995;
      p.wob += p.wobV;
      p.x += p.vx + Math.sin(p.wob) * 0.9;
      p.y += p.vy;
      p.rot += p.vr;
      p.life++;
      if (p.y > h + 60 || p.life > 520) {
        pieces.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.wob))));
      ctx.globalAlpha = p.life > 400 ? Math.max(0, 1 - (p.life - 400) / 120) : 1;
      ctx.fillStyle = p.col;
      if (p.shape === 'heart') {
        heartPath(ctx, p.w * 1.5);
        ctx.fill();
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.45, 0, 6.29);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    if (pieces.length && document.contains(rootEl)) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = null;
      ctx.clearRect(0, 0, w, h);
    }
  }
  const runConfetti = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };
  function celebrate(n = 65) {
    if (calm()) return;
    const w = rootEl.clientWidth || window.innerWidth;
    const total = Math.min(n, 120);
    for (let i = 0; i < total; i++) {
      pieces.push(makePiece({ x: rand(-30, w + 30), y: rand(-140, -16), vx: rand(-1.4, 1.4), vy: rand(1.2, 4.8) }));
    }
    runConfetti();
  }
  function burst(clientX, clientY, n = 22) {
    if (calm()) return;
    const rect = rootEl.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(3, 10);
      pieces.push(makePiece({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3 }));
    }
    runConfetti();
  }
  function sparkleAt(clientX, clientY, n = 6) {
    if (calm()) return;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'hb-spark';
      el.style.cssText = `left:${clientX}px;top:${clientY}px;font-size:${rand(10, 17)}px;color:${pick(PALETTE)};--tx:${rand(-52, 52)}px;--ty:${rand(-58, 20)}px;animation-delay:${i * 28}ms`;
      el.innerHTML = icon(Math.random() < 0.5 ? 'sparkle' : 'heart', uid);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 880);
    }
  }

  // Ambient pastel floaters
  if (!calm()) {
    const glyphs = ['heart', 'sparkle', 'star', 'flower', 'heart-o', 'clover'];
    const tones = ['', 'lav', 'peach'];
    const spots = [[7, 13], [86, 10], [16, 42], [74, 32], [46, 7], [92, 60], [5, 68], [57, 52], [28, 80], [68, 74], [20, 25], [80, 86]];
    let html = spots
      .map(
        (p, i) =>
          `<span class="hb-amb ${tones[i % 3]}" style="left:${p[0]}%;top:${p[1]}%;font-size:${10 + (i % 5) * 3}px;--dur:${5.5 + (i % 4) * 1.4}s;--dx:${rand(-10, 10).toFixed(1)}px;--dy:${rand(-22, -10).toFixed(1)}px;--rot:${rand(-18, 18).toFixed(1)}deg;animation-delay:${(i * 0.32).toFixed(2)}s">${icon(glyphs[i % glyphs.length], uid)}</span>`
      )
      .join('');
    for (let i = 0; i < 8; i++) {
      html += `<span class="hb-petal ${i % 3 === 0 ? 'lav' : ''}" style="left:${rand(4, 94).toFixed(1)}%;font-size:${rand(10, 17).toFixed(0)}px;--dur:${rand(15, 25).toFixed(1)}s;--sway:${rand(-40, 40).toFixed(0)}px;animation-delay:-${rand(0, 18).toFixed(1)}s">${icon(i % 2 ? 'heart' : 'flower', uid)}</span>`;
    }
    ambientEl.innerHTML = html;
  }

  function resetStep() {
    S.revealed = 0;
    S.revealing = false;
    S.thingsDone = false;
    S.candles = [true, true, true];
    S.cakeDone = false;
    S.wishPhase = 'intro';
    S.wishDone = false;
    S.playing_game = false;
    S.caught = 0;
    S.gameDone = false;
    S.envelope = 'closed';
    S.letterDone = false;
    S.finaleOn = false;
    gameLayer.innerHTML = '';
    finaleEl.innerHTML = '';
  }

  function unlocked(step) {
    switch (step) {
      case 'thingsILove': return S.thingsDone;
      case 'cake': return S.cakeDone;
      case 'wish': return S.wishDone;
      case 'game': return S.gameDone;
      case 'finalLetter': return S.letterDone;
      case 'finalSurprise': return false;
      default: return true;
    }
  }

  // Screen views
  const viewLoading = () => `
    <div class="hb-screen">
      <div class="hb-loader-heart">
        <span class="halo"></span><span class="halo"></span>
        <span class="orbit">${icon('sparkle', uid)}${icon('heart', uid)}${icon('star', uid)}</span>
        <span class="core">${icon('heart', uid)}</span>
      </div>
      <h1 class="hb-display hb-title" style="font-size:clamp(1.35rem,5vw,1.7rem);max-width:17ch">Someone made something special for you</h1>
      <p class="hb-sub">just for you, promise</p>
      <div class="hb-dots"><i></i><i></i><i></i></div>
    </div>
  `;

  const viewTap = () => `
    <div class="hb-screen" data-act="open-surprise" role="button" tabindex="0">
      <div class="hb-tap-stage">
        <span class="hb-tap-glow"></span>
        <span class="halo"></span><span class="halo"></span><span class="halo"></span>
        <div class="hb-tap-envelope">${HANDMADE_STICKERS.intro}</div>
      </div>
      <div class="hb-anim-rise" style="margin-top:1.4rem;">
        <h1 class="hb-display hb-title hb-shimmer">Tap to open<br>your surprise</h1>
        <span class="hb-tap-hint">${icon('hand', uid)} tap anywhere ${icon('sparkle', uid)}</span>
      </div>
    </div>
  `;

  function viewGift() {
    const o = S.giftOpened;
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<span style="transform:translate(-50%,0) rotate(${i * 30}deg)"></span>`;
    return `
      <div class="hb-screen">
        <p class="hb-eyebrow hb-anim-rise" style="margin-bottom:1.5rem">${icon('gift', uid)} ${o ? 'opening' : 'your surprise is waiting'}</p>
        <div class="hb-gift-stage">
          <span class="hb-gift-aura"></span>
          <div class="hb-rays${o ? ' on' : ''}">${rays}</div>
          <div class="hb-gift" id="${uid}-giftbox" data-act="open-gift" role="button" tabindex="0" aria-label="Open the gift">
            <div class="hb-gift-lid${o ? ' open' : ''}">
              <div class="hb-gift-bow"><span class="l"></span><span class="r"></span><i></i></div>
              <div class="hb-gift-plate"></div>
            </div>
            <div class="hb-gift-body"><span class="hb-gift-dots"></span></div>
            <div class="hb-gift-pop${o ? ' show' : ''}">${icon('cake', uid)}</div>
          </div>
        </div>
        ${o ? '' : `<p class="hb-sub hb-anim-rise" style="margin-top:1.8rem">${icon('hand', uid)} tap the gift to open</p>`}
      </div>
    `;
  }

  function viewShell() {
    const dots = STEPS_ORDER.map((_, i) => {
      const cls = i === S.step ? 'active' : (i < S.maxStep ? 'done' : '');
      return `<span class="hb-pdot ${cls}" ${i < S.maxStep ? `data-act="goto" data-i="${i}" role="button" tabindex="0"` : ''}></span>`;
    }).join('');
    return `<div class="hb-progress">${dots}</div><div class="hb-story"><div class="hb-step-body"></div><div class="hb-step-foot"></div><div class="hb-step-hint"></div></div>`;
  }

  function stHero() {
    return `
      <section class="hb-section" style="text-align:center;">
        <div class="hb-stagger">
          <p class="hb-eyebrow" style="--i:0">${icon('sparkle', uid)} ${esc(DATA.heroKicker)} ${icon('sparkle', uid)}</p>
          <h1 class="hb-display hb-title-xl hb-shimmer" style="--i:1;margin-top:.45rem">Happy Birthday,<br>${esc(DATA.recipientName)}</h1>
          <p class="hb-sub" style="--i:2">${icon('heart', uid)} here is a little something, made by hand</p>
          <div class="hb-polaroid" style="--i:3">
            <span class="tape"></span>
            <span class="hb-chip" style="position:absolute;top:-1rem;left:-1rem;z-index:4;animation-delay:.2s">${icon('balloon', uid)}</span>
            <span class="hb-chip lav" style="position:absolute;top:26%;right:-1.1rem;z-index:4;animation-delay:.7s">${icon('star', uid)}</span>
            <span class="hb-chip peach" style="position:absolute;bottom:16%;left:-1.1rem;z-index:4;animation-delay:1.1s">${icon('gift', uid)}</span>
            <div class="paper">
              <div class="frame"><img src="${esc(DATA.heroPhoto)}" alt="${esc(DATA.recipientName)}" /></div>
              <p class="cap">${icon('sparkle', uid)} ${esc(DATA.heroCaption)}</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function stMessage() {
    return `
      <section class="hb-section">
        <div class="hb-note">
          <span class="fold"></span>
          <span class="hb-chip" style="position:absolute;left:-.9rem;bottom:4rem">${icon('heart', uid)}</span>
          <span class="hb-chip lav" style="position:absolute;right:-.8rem;top:5rem;animation-delay:.6s">${icon('sparkle', uid)}</span>
          <span class="hb-chip peach" style="position:absolute;right:1.4rem;bottom:-.9rem;animation-delay:1.2s">${icon('flower', uid)}</span>
          <span class="seal">${icon('mail', uid)}</span>
          <p>${revealWords(nameIn(DATA.birthdayMessage), 160)}</p>
        </div>
      </section>
    `;
  }

  function stMemories() {
    const cards = DATA.photos
      .map(
        (p, i) => `
          <button class="hb-mem" style="--i:${i};--tilt:${Number(p.rotation) || 0}deg" data-act="zoom" data-id="${esc(p.id)}">
            <span class="tape"></span>
            <span class="hb-chip pin ${i % 3 === 1 ? 'lav' : i % 3 === 2 ? 'peach' : ''}">${icon(PIN_ICONS[i % PIN_ICONS.length], uid)}</span>
            <span class="paper">
              <img src="${esc(p.src)}" alt="${esc(p.caption)}" />
              <span class="cap">${esc(p.caption)}</span>
            </span>
          </button>
        `
      )
      .join('');
    return `
      <section class="hb-section">
        <h2 class="hb-display hb-title hb-anim-rise" style="text-align:center;">Our little memories</h2>
        <p class="hb-sub hb-anim-rise" style="text-align:center;animation-delay:.1s">${icon('camera', uid)} a few favourites</p>
        <div class="hb-rail"><div class="hb-rail-track">${cards}</div></div>
        <p class="hb-rail-cue">swipe or tap any photo ${icon('arrow', uid)}</p>
      </section>
    `;
  }

  function stThings() {
    const list = DATA.favoriteThings;
    const done = S.revealed >= list.length;
    const cur = S.revealed > 0 ? list[S.revealed - 1] : null;
    const sub = S.revealed === 0 ? 'tap to uncover each one' : done ? "that's everything in my heart" : TEASERS[(S.revealed - 1) % TEASERS.length];

    let stage;
    if (S.revealed === 0) {
      stage = `
        <button class="hb-tapme" data-act="reveal" ${S.revealing ? 'disabled' : ''}>
          <span class="glow"></span><span class="halo"></span><span class="halo"></span>
          <div class="hb-sticker-box">${HANDMADE_STICKERS.tapMe}</div>
          <span class="label">${icon('hand', uid)} tap me</span>
        </button>
      `;
    } else if (!done && cur) {
      stage = `
        <div class="hb-love-card ${CARD_TONES[(S.revealed - 1) % 6]}">
          <div class="hb-card-svg">${cur.svg}</div>
          <p>${esc(cur.text)}</p>
          <span class="count">${icon('heart', uid)} ${S.revealed} of ${list.length}</span>
        </div>
      `;
    } else {
      stage = `
        <div class="hb-love-grid">
          ${list
            .map(
              (t, i) => `
                <div class="cell ${CARD_TONES[i % 6]}" style="--i:${i}">
                  <div class="hb-mini-svg">${t.svg}</div>
                  <span>${esc(t.text)}</span>
                </div>
              `
            )
            .join('')}
        </div>
      `;
    }

    const thumbs =
      S.revealed > 1 && !done
        ? `<div class="hb-thumbs">${list
            .slice(0, S.revealed - 1)
            .map((t, i) => `<div class="hb-th" style="--i:${i}" title="${esc(t.text)}">${t.svg}</div>`)
            .join('')}</div>`
        : '';

    const nextBtn =
      S.revealed > 0 && !done
        ? `<button class="hb-btn hb-btn--ghost" data-act="reveal" style="margin-top:1rem">${icon('hand', uid)} uncover next ${icon('arrow', uid)}</button>`
        : '';

    return `
      <section class="hb-section" style="text-align:center;">
        <h2 class="hb-display hb-title hb-anim-rise">Things I love about you</h2>
        <p class="hb-sub hb-anim-rise" style="animation-delay:.08s">${esc(sub)}</p>
        <div class="hb-reveal-stage">${stage}</div>
        ${thumbs}${nextBtn}
      </section>
    `;
  }

  function stCake() {
    const allOut = S.candles.every((c) => !c);
    const sprinkles = (n, seed) => {
      let s = '';
      for (let i = 0; i < n; i++) {
        s += `<span class="hb-sprinkle" style="left:${(10 + ((i * 19 + seed * 11) % 78)).toFixed(0)}%;top:${(26 + ((i * 17 + seed * 7) % 48)).toFixed(0)}%;background:${PALETTE[(i + seed) % PALETTE.length]};--r:${((i * 29) % 100) - 50}deg"></span>`;
      }
      return s;
    };
    const candles = S.candles
      .map(
        (lit, i) => `
          <button class="hb-candle" data-act="blow" data-i="${i}" ${!lit || S.cakeDone ? 'disabled' : ''} aria-label="Blow out candle ${i + 1}">
            ${lit ? `<span class="hb-flame" style="animation-delay:${i * 0.09}s"><span class="outer"></span><span class="inner"></span></span><span class="hb-wick"></span>` : '<span style="height:29px"></span><span class="hb-wick"></span>'}
            <span class="hb-stick"></span>
          </button>
        `
      )
      .join('');

    return `
      <section class="hb-section" style="text-align:center;">
        <h2 class="hb-display hb-title hb-anim-rise">${allOut ? 'You did it!' : 'Blow out the candles'}</h2>
        <p class="hb-sub hb-anim-rise" style="animation-delay:.08s">${allOut ? `${icon('sparkle', uid)} make it count` : `${icon('cake', uid)} tap each flame`}</p>
        <div class="hb-cake-wrap">
          <span class="hb-cake-glow" style="opacity:${allOut ? 0 : 1}"></span>
          <div class="hb-candles">${candles}</div>
          <div class="hb-tier hb-tier-a">${sprinkles(7, 0)}</div>
          <div class="hb-tier hb-tier-b">${sprinkles(9, 3)}</div>
          <div class="hb-tier hb-tier-c">${sprinkles(11, 5)}</div>
          <div class="hb-cake-plate"></div>
        </div>
        ${S.cakeDone ? `<p class="hb-display hb-anim-pop" style="margin-top:1.5rem;font-size:1.3rem;color:var(--hb-pink-600)">${icon('sparkle', uid)} every candle out — wish incoming</p>` : ''}
      </section>
    `;
  }

  function stWish() {
    const orbitals = `
      <span class="hb-wish-orbit">
        <i class="orb" style="top:0;left:50%;margin-left:-8px;font-size:16px;color:var(--hb-lav-300)">${icon('sparkle', uid)}</i>
        <i class="orb" style="bottom:6px;left:4px;font-size:13px;color:var(--hb-pink-300);animation-delay:.7s">${icon('star', uid)}</i>
        <i class="orb" style="bottom:6px;right:4px;font-size:14px;color:var(--hb-peach-300);animation-delay:1.4s">${icon('heart', uid)}</i>
      </span>
    `;
    if (S.wishPhase === 'intro') {
      return `
        <section class="hb-section" style="text-align:center;">
          <div class="hb-wish-stage hb-anim-pop"><span class="hb-wish-glow"></span>${orbitals}<div class="hb-wish-svg">${HANDMADE_STICKERS.wishStar}</div></div>
          <h2 class="hb-display hb-title hb-anim-rise">Make a wish, ${esc(DATA.recipientName)}</h2>
          <p class="hb-sub hb-anim-rise" style="animation-delay:.1s;line-height:1.45">Close your eyes for a moment...<br>Think of something beautiful.</p>
          <button class="hb-btn hb-btn--night hb-anim-rise" style="margin-top:1.8rem;animation-delay:.2s" data-act="wish-ready">${icon('star', uid)} I'm ready to wish</button>
        </section>
      `;
    }
    if (S.wishPhase === 'wishing') {
      return `
        <section class="hb-section" style="text-align:center;">
          <div class="hb-wish-stage hb-anim-pop"><span class="hb-wish-glow"></span>${orbitals}<div class="hb-wish-svg">${HANDMADE_STICKERS.wishMagic}</div></div>
          <h2 class="hb-display hb-title hb-anim-rise">Your wish is forming...</h2>
          <p class="hb-sub hb-anim-rise" style="animation-delay:.1s">${icon('heart', uid)} hold it gently in your heart</p>
          <button class="hb-btn hb-btn--night hb-anim-rise" style="margin-top:1.8rem;animation-delay:.2s" data-act="wish-send">${icon('wand', uid)} send my wish</button>
        </section>
      `;
    }
    return `
      <section class="hb-section" style="text-align:center;">
        <div class="hb-wish-stage hb-anim-pop"><span class="hb-wish-glow"></span>${orbitals}<div class="hb-wish-svg">${HANDMADE_STICKERS.wishSent}</div></div>
        <h2 class="hb-display hb-title hb-shimmer hb-anim-rise">Wish sent to the universe</h2>
        <p class="hb-sub hb-anim-rise" style="animation-delay:.1s">${icon('moon', uid)} the stars heard you, ${esc(DATA.recipientName)}</p>
      </section>
    `;
  }

  function stGame() {
    let score = '';
    for (let i = 0; i < 5; i++) score += `<span class="pip ${i < S.caught ? 'on' : ''}">${icon('heart', uid)}</span>`;
    return `
      <section class="hb-section" style="text-align:center;">
        <h2 class="hb-display hb-title hb-anim-rise">One tiny challenge</h2>
        <p class="hb-sub hb-anim-rise" style="animation-delay:.08s">${S.gameDone ? `${icon('check', uid)} all five, caught!` : `${icon('heart', uid)} five hearts are floating around`}</p>
        ${!S.playing_game && !S.gameDone ? `<button class="hb-btn hb-anim-rise" style="margin-top:1.8rem;animation-delay:.16s" data-act="game-start">${icon('heart', uid)} catch the hearts</button>` : ''}
        ${S.playing_game ? `<div class="hb-score hb-anim-pop">${score}</div>` : ''}
        ${S.gameDone ? `<div class="hb-anim-pop" style="margin-top:1.4rem"><div class="hb-score">${score}</div><p class="hb-hand" style="margin-top:1rem;font-size:1.3rem;color:#54424B;max-width:24ch;margin-inline:auto">Just one more reason to smile today.</p></div>` : ''}
      </section>
    `;
  }

  function stLetter() {
    if (S.envelope !== 'open') {
      return `
        <section class="hb-section" style="text-align:center;">
          <h2 class="hb-display hb-title hb-anim-rise">One last thing...</h2>
          <p class="hb-sub hb-anim-rise" style="animation-delay:.08s">${icon('mail', uid)} someone sealed this just for you</p>
          <div class="hb-env-scene">
            <div class="hb-env${S.envelope === 'opening' ? ' opening' : ''}">
              <div class="hb-env-back"></div>
              <div class="hb-env-paper"></div>
              <div class="hb-env-pocket"></div>
              <div class="hb-env-flap"><i></i></div>
              ${S.envelope === 'closed' ? `<div class="hb-wax"><button data-act="open-letter" aria-label="Break the seal">${icon('heart', uid)}</button></div>` : ''}
            </div>
          </div>
        </section>
      `;
    }
    return `
      <section class="hb-section">
        <h2 class="hb-display hb-title hb-anim-rise" style="text-align:center;">One last thing...</h2>
        <div class="hb-letter">
          <p>${revealWords(nameIn(DATA.finalMessage), 240)}</p>
          <div class="sign">${icon('flower', uid)} ${icon('heart', uid)} ${icon('flower', uid)}</div>
        </div>
      </section>
    `;
  }

  function stFinale() {
    if (S.finaleOn) return '';
    return `
      <section class="hb-section" style="text-align:center;">
        <div class="hb-wish-stage hb-anim-pop" style="width:9rem;height:9rem">
          <span class="hb-wish-glow"></span>
          <span style="position:relative;font-size:74px;color:var(--hb-pink-400);animation:hb-heartbeat 1.9s var(--hb-e-io) infinite">${icon('gift', uid)}</span>
        </div>
        <p class="hb-hand hb-anim-rise" style="font-size:1.35rem;color:var(--hb-ink-2)">That's all... for now</p>
        <button class="hb-btn hb-anim-rise" style="margin-top:1.4rem;animation-delay:.14s" data-act="finale">${icon('sparkle', uid)} one last surprise</button>
      </section>
    `;
  }

  const VIEWS = {
    hero: stHero,
    message: stMessage,
    memories: stMemories,
    thingsILove: stThings,
    cake: stCake,
    wish: stWish,
    game: stGame,
    finalLetter: stLetter,
    finalSurprise: stFinale
  };

  function showFinale() {
    let stars = '';
    for (let i = 0; i < 20; i++) {
      stars += `<span class="star" style="left:${rand(4, 96).toFixed(1)}%;top:${rand(4, 94).toFixed(1)}%;font-size:${rand(7, 16).toFixed(0)}px;animation-delay:${(i * 0.14).toFixed(2)}s">${icon(i % 3 ? 'sparkle' : 'star', uid)}</span>`;
    }
    let hearts = '';
    for (let i = 0; i < 8; i++) {
      hearts += `<span class="hb-rising-heart" style="left:${rand(6, 94).toFixed(1)}%;font-size:${rand(12, 24).toFixed(0)}px;--dur:${rand(7, 14).toFixed(1)}s;--sway:${rand(-36, 36).toFixed(0)}px;animation-delay:-${rand(0, 8).toFixed(1)}s">${icon('heart', uid)}</span>`;
    }
    finaleEl.innerHTML = `
      <div class="hb-finale">
        <span class="burst"></span><span class="aura"></span>${stars}${hearts}
        <div class="hb-finale-inner">
          <h2><span>HAPPY BIRTHDAY,</span><span>${esc(DATA.recipientName.toUpperCase())}</span></h2>
          <p class="fnote">${esc(DATA.finaleNote)}</p>
          <button type="button" class="hb-btn hb-btn--ghost" style="margin-top:1.6rem;" data-act="replay">${icon('sparkle', uid)} Replay Story</button>
        </div>
        <p class="credit">${icon('heart', uid)} ${esc(DATA.signature)}</p>
      </div>
    `;
  }

  function paintMusic() {
    if (!S.musicOn) {
      musicEl.classList.add('hidden');
      return;
    }
    musicEl.classList.remove('hidden');
    const eqBars = `<span class="hb-eq${S.playing && !S.muted ? ' on' : ''}"><i></i><i></i><i></i><i></i></span>`;
    musicEl.innerHTML = DATA.audioSrc
      ? `<button data-act="mute" aria-label="${S.muted ? 'Unmute' : 'Mute'}">${icon(S.muted ? 'mute' : 'vol', uid)}</button>
         <button class="main" data-act="toggle-music" aria-label="${S.playing ? 'Pause music' : 'Play music'}">${S.playing ? eqBars : icon('play', uid)}</button>`
      : `<button class="main" data-act="mute" aria-label="${S.muted ? 'Unmute sounds' : 'Mute sounds'}">${S.muted ? icon('mute', uid) : eqBars}</button>`;
  }

  function startMusic() {
    if (!DATA.audioSrc) {
      S.playing = true;
      paintMusic();
      return;
    }
    if (audio.getAttribute('src') !== DATA.audioSrc) {
      audio.src = DATA.audioSrc;
      audio.volume = 0.42;
    }
    audio.play().then(() => {
      S.playing = true;
      paintMusic();
    }).catch(() => {
      S.playing = false;
      paintMusic();
    });
  }

  function paintFoot() {
    const foot = rootEl.querySelector('.hb-step-foot');
    const hint = rootEl.querySelector('.hb-step-hint');
    if (!foot || !hint) return;
    const step = stepName();
    if (unlocked(step) && S.step < STEPS_ORDER.length - 1) {
      const [label, ic] = CTA_BY_STEP[step] || ['Next', 'arrow'];
      foot.innerHTML = `<button class="hb-btn hb-btn--full" data-act="next">${esc(label)} ${icon(ic, uid)}</button>`;
      hint.innerHTML = '';
      hint.style.display = 'none';
    } else {
      foot.innerHTML = '';
      const h = HINTS_BY_STEP[step];
      if (h && !unlocked(step)) {
        hint.innerHTML = `${icon(h[1], uid)} ${esc(h[0])}`;
        hint.style.display = 'flex';
      } else {
        hint.innerHTML = '';
        hint.style.display = 'none';
      }
    }
  }

  function wireRail() {
    const rail = rootEl.querySelector('.hb-rail');
    if (!rail) return;
    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      down = true;
      moved = 0;
      startX = e.clientX;
      startLeft = rail.scrollLeft;
      rail.classList.add('dragging');
      try { rail.setPointerCapture(e.pointerId); } catch {}
    });
    rail.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.abs(dx);
      rail.scrollLeft = startLeft - dx;
    });
    const up = () => {
      down = false;
      rail.classList.remove('dragging');
    };
    rail.addEventListener('pointerup', up);
    rail.addEventListener('pointercancel', up);
    rail.addEventListener('click', (e) => {
      if (moved > 8) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  function paintStep(animate) {
    const body = rootEl.querySelector('.hb-step-body');
    if (!body) return;
    body.innerHTML = VIEWS[stepName()]();
    if (animate) {
      body.classList.remove('enter');
      void body.offsetWidth;
      body.classList.add('enter');
    }
    body.scrollTop = 0;
    paintFoot();
    if (S.finaleOn) showFinale();
    if (stepName() === 'memories') wireRail();
  }

  function paintProgress() {
    rootEl.querySelectorAll('.hb-pdot').forEach((d, i) => {
      d.className = `hb-pdot ${i === S.step ? 'active' : (i < S.maxStep ? 'done' : '')}`;
      if (i < S.maxStep) {
        d.dataset.act = 'goto';
        d.dataset.i = String(i);
        d.setAttribute('role', 'button');
        d.tabIndex = 0;
      } else {
        delete d.dataset.act;
        d.removeAttribute('role');
        d.removeAttribute('tabindex');
      }
    });
  }

  function goStep(i, animate) {
    S.step = i;
    S.maxStep = Math.max(S.maxStep, i);
    if (lastStep !== i) {
      resetStep();
      lastStep = i;
    }
    paintProgress();
    paintStep(animate);
  }

  function paintPhase() {
    if (S.phase === lastPhase && S.phase === 'story') {
      paintStep(false);
      return;
    }
    lastPhase = S.phase;
    lastStep = -1;
    finaleEl.innerHTML = '';
    gameLayer.innerHTML = '';
    if (S.phase === 'loading') {
      app.innerHTML = S.ready ? viewTap() : viewLoading();
      return;
    }
    if (S.phase === 'gift') {
      app.innerHTML = viewGift();
      return;
    }
    app.innerHTML = viewShell();
    goStep(S.step, true);
    paintMusic();
  }

  function spawnHeart() {
    if (!S.playing_game || !document.contains(rootEl)) return;
    const b = document.createElement('button');
    b.className = 'hb-gh';
    b.innerHTML = icon('heart', uid);
    b.setAttribute('aria-label', 'Catch a heart');
    b.style.left = `${rand(12, 76).toFixed(1)}%`;
    b.style.top = `${rand(20, 68).toFixed(1)}%`;
    b.style.setProperty('--dur', `${rand(3.4, 5.6).toFixed(1)}s`);
    b.style.setProperty('--dx', `${rand(-22, 22).toFixed(0)}px`);
    b.style.setProperty('--dy', `${rand(-28, -10).toFixed(0)}px`);
    b.dataset.id = String(heartSeq++);
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (b.classList.contains('pop')) return;
      const r = b.getBoundingClientRect();
      b.classList.add('pop');
      burst(r.left + r.width / 2, r.top + r.height / 2, 16);
      sparkleAt(r.left + r.width / 2, r.top + r.height / 2, 5);
      sfx('pop');
      safeTimeout(() => b.remove(), 420);
      S.caught++;
      if (S.caught < 5) {
        paintStep(false);
        safeTimeout(spawnHeart, 250);
      } else {
        S.playing_game = false;
        S.gameDone = true;
        gameLayer.innerHTML = '';
        celebrate(60);
        sfx('chime');
        paintStep(false);
      }
    });
    gameLayer.appendChild(b);
  }

  function openLightbox(id) {
    const p = DATA.photos.find((x) => x.id === id);
    if (!p) return;
    lightboxEl.innerHTML = `
      <div class="hb-lightbox" data-act="close-zoom">
        <div class="paper">
          <button class="x" data-act="close-zoom" aria-label="Close">${icon('x', uid)}</button>
          <img src="${esc(p.src)}" alt="${esc(p.caption)}" />
          <p class="cap">${esc(p.caption)}</p>
        </div>
      </div>
    `;
  }

  const onRootClick = (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || !rootEl.contains(t)) return;
    const act = t.dataset.act;
    const rect = rootEl.getBoundingClientRect();
    const cx = e.clientX || rect.left + rect.width / 2;
    const cy = e.clientY || rect.top + rect.height / 2;

    switch (act) {
      case 'open-surprise':
        sparkleAt(cx, cy, 8);
        sfx('tap');
        S.phase = 'gift';
        S.giftOpened = false;
        paintPhase();
        break;

      case 'open-gift': {
        if (S.giftOpened) return;
        S.giftOpened = true;
        const box = rootEl.querySelector(`#${uid}-giftbox`);
        const unwrap = () => {
          box?.querySelector('.hb-gift-lid')?.classList.add('open');
          box?.querySelector('.hb-gift-pop')?.classList.add('show');
          rootEl.querySelector('.hb-rays')?.classList.add('on');
          const r = box?.getBoundingClientRect() || rect;
          burst(r.left + r.width / 2, r.top + r.height / 3, 40);
          celebrate(55);
          sfx('unwrap');
        };
        sfx('whoosh');
        if (box && !calm()) {
          box.classList.add('shaking');
          safeTimeout(() => { box.classList.remove('shaking'); unwrap(); }, 460);
        } else {
          unwrap();
        }
        safeTimeout(() => {
          S.phase = 'story';
          S.musicOn = true;
          paintPhase();
          startMusic();
          sfx('chime');
        }, calm() ? 400 : 1900);
        break;
      }

      case 'next': {
        sfx('tap');
        const nextIdx = S.step + 1;
        if (nextIdx < STEPS_ORDER.length) goStep(nextIdx, true);
        break;
      }

      case 'goto':
        sfx('tap');
        goStep(Number(t.dataset.i || 0), true);
        break;

      case 'zoom':
        sfx('tap');
        openLightbox(t.dataset.id);
        break;

      case 'close-zoom':
        lightboxEl.innerHTML = '';
        break;

      case 'reveal':
        if (S.revealing || S.revealed >= DATA.favoriteThings.length) return;
        S.revealing = true;
        sfx('pop');
        sparkleAt(cx, cy, 7);
        safeTimeout(() => {
          S.revealed++;
          S.revealing = false;
          if (S.revealed >= DATA.favoriteThings.length) {
            S.thingsDone = true;
            celebrate(45);
            sfx('chime');
          }
          paintStep(false);
        }, 170);
        break;

      case 'blow': {
        const idx = Number(t.dataset.i);
        if (!S.candles[idx] || S.cakeDone) return;
        S.candles[idx] = false;
        t.disabled = true;
        sfx('blow');
        const flame = t.querySelector('.hb-flame');
        if (flame && !calm()) {
          flame.animate?.(
            [
              { transform: 'scale(1,1)', opacity: 1 },
              { transform: 'scale(.2,.1) translateX(16px)', opacity: 0 }
            ],
            { duration: 300, fill: 'forwards' }
          );
          const puff = document.createElement('span');
          puff.className = 'hb-smoke';
          t.appendChild(puff);
          safeTimeout(() => puff.remove(), 1400);
        }
        const glow = rootEl.querySelector('.hb-cake-glow');
        if (glow) glow.style.opacity = String(S.candles.filter(Boolean).length / 3);
        if (S.candles.every((c) => !c)) {
          safeTimeout(() => {
            S.cakeDone = true;
            paintStep(false);
            celebrate(65);
            sfx('chime');
          }, calm() ? 100 : 800);
        }
        break;
      }

      case 'wish-ready':
        S.wishPhase = 'wishing';
        sfx('magic');
        paintStep(false);
        break;

      case 'wish-send':
        S.wishPhase = 'sent';
        S.wishDone = true;
        sfx('magic');
        safeTimeout(() => sfx('chime'), 220);
        sparkleAt(cx, cy, 10);
        celebrate(55);
        paintStep(false);
        break;

      case 'game-start':
        S.playing_game = true;
        S.caught = 0;
        S.gameDone = false;
        gameLayer.innerHTML = '';
        sfx('tap');
        paintStep(false);
        for (let i = 0; i < 3; i++) safeTimeout(spawnHeart, i * 280);
        break;

      case 'open-letter': {
        if (S.envelope !== 'closed') return;
        S.envelope = 'opening';
        sfx('whoosh');
        rootEl.querySelector('.hb-env')?.classList.add('opening');
        const wax = rootEl.querySelector('.hb-wax');
        if (wax) {
          wax.style.transition = 'opacity .3s ease, transform .4s ease';
          wax.style.opacity = '0';
          wax.style.transform = 'translate(-50%, -50%) scale(.4)';
        }
        safeTimeout(() => {
          S.envelope = 'open';
          S.letterDone = true;
          sfx('chime');
          sparkleAt(cx, cy, 8);
          paintStep(false);
        }, calm() ? 100 : 950);
        break;
      }

      case 'finale':
        S.finaleOn = true;
        showFinale();
        celebrate(110);
        sfx('fanfare');
        safeTimeout(() => celebrate(55), 850);
        safeTimeout(() => celebrate(45), 1750);
        break;

      case 'replay':
        S.step = 0;
        S.maxStep = 0;
        S.giftOpened = true;
        S.finaleOn = false;
        resetStep();
        goStep(0, true);
        break;

      case 'toggle-music':
        if (S.playing) {
          audio.pause();
          S.playing = false;
          paintMusic();
        } else {
          startMusic();
        }
        break;

      case 'mute':
        S.muted = !S.muted;
        audio.muted = S.muted;
        if (S.muted && AC) {
          try { AC.suspend(); } catch {}
        }
        paintMusic();
        break;
    }
  };

  rootEl.addEventListener('click', onRootClick);
  window.addEventListener('resize', fitCanvas);
  paintPhase();

  if (!S.ready) {
    safeTimeout(() => {
      if (S.phase === 'loading') {
        S.ready = true;
        paintPhase();
      }
    }, inPreview || calm() ? 250 : 1500);
  }

  const cleanup = () => {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    rootEl.removeEventListener('click', onRootClick);
    window.removeEventListener('resize', fitCanvas);
    try { audio.pause(); } catch {}
    if (AC) {
      try { AC.close(); } catch {}
    }
  };
  container._hbCleanup = cleanup;
  container._cleanup = cleanup;
  return cleanup;
}
