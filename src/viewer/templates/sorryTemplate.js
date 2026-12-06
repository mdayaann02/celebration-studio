// src/viewer/templates/sorryTemplate.js
// "The Lighthouse" — an immersive apology kept in eight lights.
// A storm, a letter, a compass of reasons, promises set adrift, keepsakes,
// an optional storm jar, small reparations, and a peace treaty signed at dawn.
// Uses Three.js for the living world, GSAP for choreography, and keeps every
// existing `sorry` editor field intact.

import gsap from 'gsap';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import { initMusicPlayer } from '../../components/musicPlayer.js';
import { createSorryThreeScene } from './sorryThreeScene.js';
import './sorry.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const FALLBACK = {
  heroTitle: "I Let the Storm Get Loud",
  heroSubtitle: "I'm not here to explain myself. I'm here to listen.",
  apologyMessage:
    "Dearest,\n\nI know I hurt you. Not in the way a storm hurts a house — slowly, loudly, and then all at once. I've replayed the moment more times than I can count, and every version ends the same way: you deserved softer, and I gave you louder.\n\nI'm not writing this to talk you out of being upset. I'm writing it because you were right to be. I should have listened before I defended, stayed before I left, and chosen you before I chose being right.\n\nSo this is me, putting the light back where you can see it. No excuses. No hurry. Just the truth: you matter to me more than my pride ever will.",
  reasonsToForgive: [
    'Because you have never once been too much — and I made you feel like you were.',
    'Because I would rather learn how to love you better than win an argument.',
    'Because your laughter is the sound my whole life is tuned to.',
    'Because you deserve someone who protects your peace, not someone who tests it.',
  ],
  promises: [
    'I will ask what you need before I explain what I meant.',
    'I will take your hurt seriously, even when I do not understand it yet.',
    'I will come back and repair, not disappear until it feels easier.',
    'I will choose us on the days it costs me something.',
  ],
  penances: [
    'Your favourite boba, delivered before you have to ask 🧋',
    'A full evening with no phone, no defence, no clock 💛',
    'The massage, the takeaway, and the film you pick 🎬',
    'One handwritten note for every day I made you feel small 📝',
  ],
  treatyClauses: [
    'Party A is declared right in all past, present, and future disputes. Party B will listen before he defends.',
    'Hurt will never be met with silence. We will come back to each other, even when it is hard.',
    'The hoodie, the jacket, and the last bite of dessert belong to Party A, without complaint.',
    'No going to sleep angry. We talk, we breathe, we repair. Cuddles are mandatory.',
    'This treaty does not require forgiveness today. It only promises that tomorrow will be gentler.',
  ],
  polaroids: [
    { image: '/images/couple/couple-01.webp', caption: 'That evening we stayed until the sky went quiet', note: 'I remember thinking: whatever happens, I want to keep coming back to this person. I still do.' },
    { image: '/images/couple/couple-02.webp', caption: 'The laugh I can hear through a phone', note: 'You make the world feel less heavy just by being in it. I am sorry I made yours heavier.' },
    { image: '/images/couple/couple-03.webp', caption: 'You, completely at peace', note: 'This is the version of you I want to protect. I will do better by her.' },
  ],
  coupons: [
    { icon: '🎟️', title: 'One Free "You Were Right"', desc: 'Win any future argument instantly. No rebuttal. No footnote.' },
    { icon: '🍫', title: 'Midnight Craving Pass', desc: 'Redeemable 24/7 for chocolate, snacks, or a very late drive.' },
    { icon: '🧸', title: 'Unlimited Bear Hugs', desc: 'Non-expiring. Long, tight, and absolutely no questions asked.' },
    { icon: '👑', title: 'Queen For A Day', desc: 'Your every gentle wish becomes his command for twenty-four hours.' },
  ],
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanList(list) {
  return (Array.isArray(list) ? list : [])
    .map((item) => String(item ?? '').trim())
    .filter(Boolean);
}

function listOr(list, fallback) {
  const cleaned = cleanList(list);
  return cleaned.length ? cleaned : fallback;
}

function photoList(list) {
  const cleaned = (Array.isArray(list) ? list : [])
    .filter((p) => p && (p.image || p.caption || p.note))
    .map((p) => ({
      image: p.image || '/images/couple/couple-01.webp',
      caption: p.caption || 'A memory I keep close',
      note: p.note || p.caption || 'You mean more to me than I know how to say.',
    }));
  return cleaned.length ? cleaned : FALLBACK.polaroids;
}

function couponList(list) {
  const cleaned = (Array.isArray(list) ? list : [])
    .filter((c) => c && (c.title || c.desc))
    .map((c) => ({
      icon: c.icon || '✦',
      title: c.title || 'A small kindness',
      desc: c.desc || 'Redeemable whenever you need it.',
    }));
  return cleaned.length ? cleaned : FALLBACK.coupons;
}

function toParagraphs(text) {
  return String(text || '')
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${p.split(/(\s+)/).map((tok) => (/\s/.test(tok) ? tok : `<span class="sr-word">${esc(tok)}</span>`)).join('')}</p>`)
    .join('');
}

function romanFor(index) {
  return ROMAN[index] || String(index + 1);
}

function ordinal(index) {
  return String(index + 1).padStart(2, '0');
}

export function renderSorryTemplate(container, rawData = {}) {
  if (!container) return () => {};
  if (container._cleanup) {
    try { container._cleanup(); } catch {}
  }

  const data = rawData || {};
  const recipient = String(data.recipientName || 'My Dearest').trim();
  const sender = String(data.senderName || 'Sincerely Yours').trim();
  const creatorPhoto = data.creatorPhoto || '/images/couple/couple-02.webp';
  const includeVent = Boolean(data.includeVentRoom);
  const heroTitle = String(data.heroTitle || FALLBACK.heroTitle).trim();
  const heroSubtitle = String(data.heroSubtitle || FALLBACK.heroSubtitle).trim();
  const apologyMessage = String(data.apologyMessage || FALLBACK.apologyMessage).trim();
  const reasons = listOr(data.reasonsToForgive, FALLBACK.reasonsToForgive);
  const promises = listOr(data.promises, FALLBACK.promises);
  const penances = listOr(data.penances, FALLBACK.penances);
  const treatyClauses = listOr(data.treatyClauses, FALLBACK.treatyClauses);
  const polaroids = photoList(data.polaroids);
  const coupons = couponList(data.coupons);
  const rawAccent = String(data.primaryColor || '');
  const accent = /^#[0-9a-fA-F]{6}$/.test(rawAccent) && rawAccent.toLowerCase() !== '#d4235c'
    ? rawAccent
    : '#c96b74';
  const isEditor = Boolean(window.isCelebrationEditorMode);
  const reduceMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  const order = ['gate', 'letter', 'stars', 'lanterns', 'memories'];
  if (includeVent) order.push('vent');
  order.push('offerings', 'treaty');
  const nextOf = (key) => order[order.indexOf(key) + 1] || '';

  // Compass positions: one star per reason, radiating from "you" at the centre.
  const compassPoints = reasons.map((_, i) => {
    const count = reasons.length;
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / Math.max(1, count);
    const radius = count <= 4 ? 32 : (i % 2 === 0 ? 29 : 37);
    return {
      x: 50 + Math.cos(angle) * radius,
      y: 50 + Math.sin(angle) * radius * 0.9,
    };
  });

  const starButtons = reasons.map((reason, i) => `
    <button class="sr-star" type="button" data-star="${i}" style="--x:${compassPoints[i].x.toFixed(2)}%;--y:${compassPoints[i].y.toFixed(2)}%;--star-delay:${(i * 0.23).toFixed(2)}s" aria-pressed="false" aria-label="Light reason ${i + 1}">
      <span class="sr-star-halo" aria-hidden="true"></span>
      <span class="sr-star-glyph" aria-hidden="true">✦</span>
      <span class="sr-star-index">${ordinal(i)}</span>
      <span class="sr-star-hidden">${esc(reason)}</span>
    </button>
  `).join('');

  const starLines = reasons.map((_, i) => `
    <line class="sr-compass-line" x1="500" y1="360" x2="${(compassPoints[i].x * 10).toFixed(1)}" y2="${(compassPoints[i].y * 7.2).toFixed(1)}" pathLength="1" data-line="${i}" />
  `).join('');

  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const x1 = 500 + Math.cos(a) * 372;
    const y1 = 360 + Math.sin(a) * 306;
    const x2 = 500 + Math.cos(a) * (i % 6 === 0 ? 344 : 358);
    const y2 = 360 + Math.sin(a) * (i % 6 === 0 ? 283 : 295);
    return `<line class="sr-compass-tick${i % 6 === 0 ? ' is-major' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
  }).join('');

  const promiseCards = promises.map((text, i) => `
    <button class="sr-promise" type="button" data-promise="${i}" style="--tilt:${((i % 4) - 1.5) * 1.1}deg;--float-delay:${(i * 0.7).toFixed(1)}s" aria-pressed="false">
      <span class="sr-promise-aura" aria-hidden="true"></span>
      <span class="sr-promise-head">
        <span class="sr-promise-num">${ordinal(i)}</span>
        <span class="sr-promise-flame" aria-hidden="true"></span>
      </span>
      <span class="sr-promise-text">${esc(text)}</span>
      <span class="sr-promise-stamp" aria-hidden="true">released</span>
      <span class="sr-promise-tassel" aria-hidden="true"></span>
    </button>
  `).join('');

  const photoCards = polaroids.map((p, i) => `
    <button class="sr-photo" type="button" data-photo="${i}" style="--tilt:${[-1.8, 1.4, -1, 2][i % 4]}deg;--sway-delay:${(i * 0.8).toFixed(1)}s" aria-label="Read the note on memory ${i + 1}" aria-expanded="false">
      <span class="sr-photo-string" aria-hidden="true"></span>
      <span class="sr-photo-peg" aria-hidden="true"></span>
      <span class="sr-photo-card">
        <span class="sr-photo-face sr-photo-front">
          <span class="sr-photo-image-wrap">
            <img src="${esc(p.image)}" alt="${esc(p.caption)}" loading="lazy" onerror="this.src='/images/couple/couple-01.webp'" />
          </span>
          <span class="sr-photo-caption">${esc(p.caption)}</span>
        </span>
        <span class="sr-photo-face sr-photo-back">
          <span class="sr-photo-back-mark" aria-hidden="true">✦</span>
          <span class="sr-photo-note">${esc(p.note)}</span>
          <span class="sr-photo-signed">— ${esc(sender)}</span>
        </span>
      </span>
    </button>
  `).join('');

  const penanceTickets = penances.map((text, i) => `
    <button class="sr-ticket sr-ticket--penance" type="button" data-offer="penance-${i}" aria-pressed="false">
      <span class="sr-ticket-punch" aria-hidden="true"></span>
      <span class="sr-ticket-text">${esc(text)}</span>
      <span class="sr-ticket-stamp" aria-hidden="true">claimed</span>
    </button>
  `).join('');

  const couponTickets = coupons.map((c, i) => `
    <button class="sr-ticket sr-ticket--coupon" type="button" data-offer="coupon-${i}" data-desc="${esc(c.desc)}" aria-pressed="false">
      <span class="sr-ticket-icon" aria-hidden="true">${esc(c.icon)}</span>
      <span class="sr-ticket-copy">
        <strong>${esc(c.title)}</strong>
        <small>${esc(c.desc)}</small>
      </span>
      <span class="sr-ticket-stamp" aria-hidden="true">claimed</span>
    </button>
  `).join('');

  const treatyList = treatyClauses.map((clause, i) => `
    <li><span>${ordinal(i)}</span><p>${esc(clause)}</p></li>
  `).join('');

  container.innerHTML = `
    <div class="sr-root" id="srRoot" data-chapter="gate" data-weather="storm" data-prevent-swipe="true" style="--sr-accent:${accent}">
      <div class="sr-fallback-sky" aria-hidden="true"></div>
      <div class="sr-world" id="srWorld" aria-hidden="true"></div>
      <div class="sr-atmosphere" aria-hidden="true">
        <div class="sr-vignette"></div>
        <div class="sr-grain"></div>
        <div class="sr-lightning" id="srLightning"></div>
        <div class="sr-beam-wash" id="srBeamWash"></div>
      </div>

      <div class="sr-music-mount" id="srMusicMount"></div>

      <header class="sr-topbar">
        <div class="sr-brand" aria-label="A letter from ${esc(sender)} for ${esc(recipient)}">
          <span class="sr-brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>
              <circle cx="12" cy="12" r="3.1"/>
            </svg>
          </span>
          <span class="sr-brand-copy">
            <span class="sr-brand-line">A letter from ${esc(sender)}</span>
            <span class="sr-brand-for">for ${esc(recipient)}</span>
          </span>
        </div>
        <nav class="sr-dots" id="srDots" aria-label="Chapters"></nav>
      </header>

      <main class="sr-scenes" id="srScenes">
        <section class="sr-scene sr-gate is-active" data-chapter="gate" aria-label="Chapter one, the storm">
          <div class="sr-gate-inner">
            <div class="sr-gate-copy">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>For ${esc(recipient)} <span class="sr-kicker-dot">·</span> a letter after the storm</p>
              <h1 class="sr-gate-title">${esc(heroTitle)}</h1>
              <p class="sr-gate-sub">${esc(heroSubtitle)}</p>
            </div>

            <div class="sr-lamp-wrap">
              <button class="sr-lamp" type="button" id="srLampBtn" aria-label="Press and hold to keep the light on" aria-describedby="srLampHint">
                <span class="sr-lamp-aura" aria-hidden="true"></span>
                <span class="sr-lamp-glass" aria-hidden="true">
                  <span class="sr-lamp-wick"></span>
                  <span class="sr-lamp-flame"></span>
                </span>
                <svg class="sr-lamp-progress" viewBox="0 0 120 120" aria-hidden="true">
                  <circle class="sr-lamp-track" cx="60" cy="60" r="52" />
                  <circle class="sr-lamp-arc" id="srLampArc" cx="60" cy="60" r="52" pathLength="1" />
                </svg>
                <span class="sr-lamp-ring" aria-hidden="true"></span>
                <span class="sr-lamp-caption">press &amp; hold</span>
              </button>
              <p class="sr-lamp-hint" id="srLampHint">Keep the light on for me.</p>
              <button class="sr-gate-skip" type="button" id="srSkipGate">or open the letter <span aria-hidden="true">→</span></button>
            </div>

            <p class="sr-gate-footnote"><span aria-hidden="true">✦</span> Some things are easier to say with the lights on.</p>
          </div>
        </section>

        <section class="sr-scene sr-letter-scene" data-chapter="letter" aria-label="Chapter two, the letter" aria-hidden="true">
          <div class="sr-shell">
            <div class="sr-scene-head sr-head-center">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>Chapter <span class="sr-roman" data-roman></span> <span class="sr-kicker-dot">·</span> the letter</p>
              <h2 class="sr-h2">I've been holding<br /><em>the wrong words.</em></h2>
            </div>
            <div class="sr-scene-body sr-letter-body">
              <div class="sr-letter-stack">
                <article class="sr-letter">
                  <div class="sr-letter-top">
                    <span class="sr-letter-kicker">The keeper's letter</span>
                    <span class="sr-letter-no" data-chapter-no>No. 02</span>
                  </div>
                  <p class="sr-letter-to">Dearest ${esc(recipient)},</p>
                  <div class="sr-letter-text" id="srLetterText">${toParagraphs(apologyMessage)}</div>
                  <div class="sr-letter-sign">
                    <span>Always,</span>
                    <strong>${esc(sender)}</strong>
                  </div>
                  <p class="sr-letter-ps">P.S. You don't have to decide anything tonight. I'll be here.</p>
                  <span class="sr-wax" aria-hidden="true"><span>✦</span></span>
                </article>
                <p class="sr-letter-caption">Written the night the rain came.</p>
              </div>
            </div>
            <footer class="sr-scene-foot">
              <span class="sr-foot-note">Take your time with it.</span>
              <button class="sr-btn sr-btn--primary" type="button" data-next="${nextOf('letter')}">I'm still listening <span aria-hidden="true">→</span></button>
            </footer>
          </div>
        </section>

        <section class="sr-scene sr-stars-scene" data-chapter="stars" aria-label="Chapter three, true north" aria-hidden="true">
          <div class="sr-shell">
            <div class="sr-scene-head sr-head-center">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>Chapter <span class="sr-roman" data-roman></span> <span class="sr-kicker-dot">·</span> true north</p>
              <h2 class="sr-h2">I lost my bearings.<br /><em>You were my true north.</em></h2>
              <p class="sr-lead">Each star is a reason I should have found my way back sooner. Tap them to light the sky.</p>
            </div>
            <div class="sr-scene-body sr-stars-body">
              <div class="sr-compass" id="srCompass">
                <svg class="sr-compass-svg" viewBox="0 0 1000 720" preserveAspectRatio="none" aria-hidden="true">
                  <ellipse class="sr-compass-ring" cx="500" cy="360" rx="374" ry="308" />
                  <ellipse class="sr-compass-ring sr-compass-ring--inner" cx="500" cy="360" rx="232" ry="191" />
                  <g class="sr-compass-ticks">${ticks}</g>
                  <g class="sr-compass-rose">
                    <line class="sr-compass-axis" x1="500" y1="42" x2="500" y2="678" />
                    <line class="sr-compass-axis" x1="116" y1="360" x2="884" y2="360" />
                  </g>
                  <g class="sr-compass-lines" id="srCompassLines">${starLines}</g>
                  <text class="sr-compass-letter" x="500" y="28" text-anchor="middle">N</text>
                  <text class="sr-compass-letter" x="500" y="708" text-anchor="middle">S</text>
                  <text class="sr-compass-letter" x="896" y="368" text-anchor="middle">E</text>
                  <text class="sr-compass-letter" x="104" y="368" text-anchor="middle">W</text>
                </svg>
                <div class="sr-compass-core" aria-hidden="true"><span>✦</span><small>you</small></div>
                ${starButtons}
              </div>
              <div class="sr-reason-card" id="srReasonCard" aria-live="polite">
                <span class="sr-reason-label" id="srReasonLabel">A reason, not an excuse</span>
                <p id="srReasonText">Every star here is something I should have said before the storm. Tap one.</p>
              </div>
            </div>
            <footer class="sr-scene-foot">
              <span class="sr-foot-note" id="srStarProgress">0 of ${reasons.length} stars lit</span>
              <div class="sr-foot-actions">
                <button class="sr-btn sr-btn--ghost" type="button" id="srLightAll">Light them all</button>
                <button class="sr-btn sr-btn--primary" type="button" data-next="${nextOf('stars')}" id="srStarsNext" disabled>Send up a promise <span aria-hidden="true">→</span></button>
              </div>
            </footer>
          </div>
        </section>

        <section class="sr-scene sr-lanterns-scene" data-chapter="lanterns" aria-label="Chapter four, promises" aria-hidden="true">
          <div class="sr-shell">
            <div class="sr-scene-head sr-head-center">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>Chapter <span class="sr-roman" data-roman></span> <span class="sr-kicker-dot">·</span> what I'll do</p>
              <h2 class="sr-h2">Promises,<br /><em>set adrift.</em></h2>
              <p class="sr-lead">I can't fix the weather with words. So here is what I'll do when the sky clears.</p>
            </div>
            <div class="sr-scene-body sr-promises-body">
              <div class="sr-promise-field" id="srPromiseField">${promiseCards}</div>
            </div>
            <footer class="sr-scene-foot">
              <span class="sr-foot-note" id="srPromiseProgress">0 of ${promises.length} promises in the sky</span>
              <div class="sr-foot-actions">
                <button class="sr-btn sr-btn--ghost" type="button" id="srReleaseAll">Release them all</button>
                <button class="sr-btn sr-btn--primary" type="button" data-next="${nextOf('lanterns')}" id="srPromisesNext" disabled>To the keepsakes <span aria-hidden="true">→</span></button>
              </div>
            </footer>
          </div>
        </section>

        <section class="sr-scene sr-memories-scene" data-chapter="memories" aria-label="Chapter five, keepsakes" aria-hidden="true">
          <div class="sr-shell">
            <div class="sr-scene-head sr-head-center">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>Chapter <span class="sr-roman" data-roman></span> <span class="sr-kicker-dot">·</span> keepsakes</p>
              <h2 class="sr-h2">The things I'd grab<br /><em>if the water rose.</em></h2>
              <p class="sr-lead">Tap a photograph. The note on the back is the part I don't say enough.</p>
            </div>
            <div class="sr-scene-body sr-memories-body">
              <div class="sr-photo-scroll" id="srPhotoScroll">
                <div class="sr-photo-row">${photoCards}</div>
              </div>
              <p class="sr-memory-note">Some memories don't need words. These ones do.</p>
            </div>
            <footer class="sr-scene-foot">
              <span class="sr-foot-note">Held, not framed.</span>
              <button class="sr-btn sr-btn--primary" type="button" data-next="${nextOf('memories')}">Keep going <span aria-hidden="true">→</span></button>
            </footer>
          </div>
        </section>

        ${includeVent ? `
        <section class="sr-scene sr-vent-scene" data-chapter="vent" aria-label="Optional chapter, the storm jar" aria-hidden="true">
          <div class="sr-shell">
            <div class="sr-scene-head sr-head-center">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>Chapter <span class="sr-roman" data-roman></span> <span class="sr-kicker-dot">·</span> optional</p>
              <h2 class="sr-h2">The storm<br /><em>I made.</em></h2>
              <p class="sr-lead">You don't have to be gentle with it. Take it out on the weather. I'll wait.</p>
            </div>
            <div class="sr-scene-body sr-vent-body">
              <div class="sr-vent-stage">
                <div class="sr-jar" id="srJar">
                  <span class="sr-jar-lid" aria-hidden="true"></span>
                  <div class="sr-jar-glass" role="button" tabindex="0" aria-label="Tap the storm jar to let the weather out">
                    <div class="sr-jar-cloud" aria-hidden="true">
                      <span></span><span></span><span></span>
                      <b>☹</b>
                    </div>
                    <div class="sr-jar-rain" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                    <span class="sr-jar-bolt" id="srJarBolt" aria-hidden="true">ϟ</span>
                    <div class="sr-jar-rainbow" aria-hidden="true"><span></span><span></span><span></span></div>
                    <div class="sr-jar-decals" id="srJarDecals" aria-hidden="true"></div>
                    <div class="sr-jar-shine" aria-hidden="true"></div>
                  </div>
                  <span class="sr-jar-label">the storm I made</span>
                  <div class="sr-jar-me">
                    <img src="${esc(creatorPhoto)}" alt="${esc(sender)}" loading="lazy" onerror="this.src='/images/couple/couple-02.webp'" />
                    <span>still sorry</span>
                  </div>
                </div>

                <div class="sr-vent-panel">
                  <div class="sr-vent-meter-top"><span>storm pressure</span><strong id="srVentVal">100%</strong></div>
                  <div class="sr-vent-meter"><span id="srVentFill"></span></div>
                  <p class="sr-vent-quote" id="srVentQuote">"I'm right here. Let it out."</p>
                  <div class="sr-vent-props">
                    <button type="button" class="sr-prop" data-fx="thunder" data-emoji="💥" data-label="THUNDER!"><span>🥊</span> thunder jab</button>
                    <button type="button" class="sr-prop" data-fx="splat" data-emoji="🍅" data-label="SPLAT!"><span>🍅</span> tomato</button>
                    <button type="button" class="sr-prop" data-fx="thwack" data-emoji="🩴" data-label="THWACK!"><span>🩴</span> chappal</button>
                    <button type="button" class="sr-prop" data-fx="splash" data-emoji="🧋" data-label="SPLASH!"><span>🧋</span> boba</button>
                    <button type="button" class="sr-prop" data-fx="boop" data-emoji="🧸" data-label="BOOP!"><span>🧸</span> teddy</button>
                  </div>
                  <p class="sr-vent-fine">Nothing here can be hurt. Only the weather.</p>
                </div>
              </div>
            </div>
            <footer class="sr-scene-foot">
              <span class="sr-foot-note">However loud it gets, I'm not going anywhere.</span>
              <button class="sr-btn sr-btn--primary" type="button" data-next="${nextOf('vent')}">The weather's clearing <span aria-hidden="true">→</span></button>
            </footer>
          </div>
        </section>
        ` : ''}

        <section class="sr-scene sr-offerings-scene" data-chapter="offerings" aria-label="Chapter six, small reparations" aria-hidden="true">
          <div class="sr-shell">
            <div class="sr-scene-head sr-head-center">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>Chapter <span class="sr-roman" data-roman></span> <span class="sr-kicker-dot">·</span> small reparations</p>
              <h2 class="sr-h2">Sorry is a verb.<br /><em>Here's the proof.</em></h2>
              <p class="sr-lead">These don't buy your forgiveness. They're just love with a receipt.</p>
            </div>
            <div class="sr-scene-body sr-offerings-body">
              <div class="sr-offerings">
                <section class="sr-offer-col">
                  <header><span>little penances</span><small>claim one</small></header>
                  <div class="sr-ticket-list">${penanceTickets}</div>
                </section>
                <section class="sr-offer-col">
                  <header><span>no-expiry coupons</span><small>redeem anytime</small></header>
                  <div class="sr-ticket-list">${couponTickets}</div>
                </section>
              </div>
              <p class="sr-offer-note">No expiration dates. No fine print. Just say the word.</p>
            </div>
            <footer class="sr-scene-foot">
              <span class="sr-foot-note" id="srClaimCount">0 claimed</span>
              <button class="sr-btn sr-btn--primary" type="button" data-next="${nextOf('offerings')}">To the peace treaty <span aria-hidden="true">→</span></button>
            </footer>
          </div>
        </section>

        <section class="sr-scene sr-treaty-scene" data-chapter="treaty" aria-label="Final chapter, dawn and the peace treaty" aria-hidden="true">
          <div class="sr-shell">
            <div class="sr-scene-head sr-head-center">
              <p class="sr-kicker"><span class="sr-kicker-line"></span>Chapter <span class="sr-roman" data-roman></span> <span class="sr-kicker-dot">·</span> dawn</p>
              <h2 class="sr-h2">If you'll have it,<br /><em>a peace treaty.</em></h2>
              <p class="sr-lead">Not to sign away how you feel. Just a promise in writing, for the days words get loud.</p>
            </div>
            <div class="sr-scene-body sr-treaty-body">
              <article class="sr-treaty" id="srTreatyCard">
                <div class="sr-treaty-top">
                  <span class="sr-treaty-mark" aria-hidden="true">✦</span>
                  <div>
                    <span class="sr-treaty-eyebrow">The Peace Treaty</span>
                    <span class="sr-treaty-parties">between ${esc(recipient)} &amp; ${esc(sender)}</span>
                  </div>
                  <span class="sr-treaty-no" data-chapter-no>No. 08</span>
                </div>
                <p class="sr-treaty-preamble">On this night, after the rain, we agree to the following — not because we are perfect, but because we are worth repairing.</p>
                <ol class="sr-treaty-clauses">${treatyList}</ol>
                <div class="sr-treaty-signatures">
                  <div class="sr-sig-block">
                    <span class="sr-sig-script">${esc(sender)}</span>
                    <span class="sr-sig-line"></span>
                    <span class="sr-sig-label">offered by</span>
                  </div>
                  <div class="sr-sig-block sr-sig-block--accept">
                    <canvas class="sr-sig-canvas" id="srSigCanvas" aria-label="Sign your name if you want to"></canvas>
                    <span class="sr-sig-line"></span>
                    <span class="sr-sig-label">accepted by ${esc(recipient)}</span>
                  </div>
                </div>
                <div class="sr-treaty-actions" id="srTreatyActions">
                  <button class="sr-btn sr-btn--ghost sr-btn--small" type="button" id="srSigClear">Clear</button>
                  <button class="sr-btn sr-btn--ghost sr-btn--small" type="button" id="srQuickSign">Use my name</button>
                  <button class="sr-btn sr-btn--primary" type="button" id="srSealTreaty">Seal the treaty</button>
                </div>
                <div class="sr-treaty-sealed" id="srSealedBanner" hidden>
                  <span class="sr-sealed-star" aria-hidden="true">✦</span>
                  <h3>The light is back on.</h3>
                  <p>Not because the storm never happened — because you stayed long enough to see it pass.</p>
                  <p class="sr-sealed-small">Whatever you decide next, thank you for reading this far.</p>
                  <div class="sr-sealed-actions">
                    <button class="sr-btn sr-btn--primary" type="button" id="srSaveKeepsake">Save the keepsake</button>
                    <button class="sr-btn sr-btn--ghost" type="button" id="srReplay">Read it again</button>
                  </div>
                </div>
                <span class="sr-treaty-wax" aria-hidden="true">✦</span>
              </article>
            </div>
            <footer class="sr-scene-foot sr-scene-foot--quiet">
              <span class="sr-foot-note">No pressure. Only presence.</span>
            </footer>
          </div>
        </section>
      </main>

      <div class="sr-sr-only" id="srAnnouncer" aria-live="polite"></div>
      <div class="sr-toast" id="srToast" role="status" aria-live="polite"></div>
    </div>
  `;

  const root = container.querySelector('#srRoot');
  const worldHost = container.querySelector('#srWorld');
  const musicMount = container.querySelector('#srMusicMount');
  const announcer = container.querySelector('#srAnnouncer');
  const toast = container.querySelector('#srToast');
  const scenes = Array.from(container.querySelectorAll('.sr-scene'));
  const dotsNav = container.querySelector('#srDots');

  // Convert page coordinates into the WebGL canvas's clip space, so effects
  // land in the right place inside the studio preview as well as full-screen.
  function toSceneNdc(clientX, clientY) {
    const r = worldHost?.getBoundingClientRect();
    if (!r || r.width < 2 || r.height < 2) return [0, 0];
    return [
      ((clientX - r.left) / r.width) * 2 - 1,
      -(((clientY - r.top) / r.height) * 2 - 1),
    ];
  }

  const keyToIndex = new Map(scenes.map((el, i) => [el.getAttribute('data-chapter'), i]));
  const totalScenes = scenes.length;

  // Number the chapters and dots from the actual scenes present.
  scenes.forEach((scene, i) => {
    const num = romanFor(i);
    const key = scene.getAttribute('data-chapter');
    scene.querySelectorAll('[data-roman]').forEach((el) => { el.textContent = num; });
    scene.querySelectorAll('[data-chapter-no]').forEach((el) => { el.textContent = `No. ${ordinal(i)}`; });
    scene.setAttribute('aria-label', `Chapter ${i + 1}, ${chapterName(key)}`);
  });

  scenes.forEach((scene, i) => {
    const key = scene.getAttribute('data-chapter');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `sr-dot${i === 0 ? ' is-active' : ''}`;
    btn.setAttribute('data-goto', key);
    btn.setAttribute('aria-label', `Chapter ${romanFor(i)}, ${chapterName(key)}`);
    btn.setAttribute('aria-current', i === 0 ? 'step' : 'false');
    btn.disabled = i !== 0;
    dotsNav.appendChild(btn);
  });

  function chapterName(key) {
    return {
      gate: 'the storm',
      letter: 'the letter',
      stars: 'true north',
      lanterns: 'promises',
      memories: 'keepsakes',
      vent: 'the storm jar',
      offerings: 'small reparations',
      treaty: 'dawn',
    }[key] || 'chapter';
  }

  // Music player (kept from the original template; same saved fields).
  initMusicPlayer(musicMount, {
    src: data.audioSrc || '/audio/alfaaz.mp3',
    title: data.audioTitle || 'Alfaaz - Hamza Malik & Zain Zohaib',
    subtitle: data.audioSubtitle || "I'M SO SORRY",
    polaroids,
  });

  // Three.js world
  const engine = createSorryThreeScene(worldHost, {
    onLightning: (strength) => {
      if (isEditor) return;
      const el = container.querySelector('#srLightning');
      if (!el) return;
      gsap.killTweensOf(el);
      gsap.fromTo(el, { opacity: 0 }, {
        opacity: Math.min(0.72, 0.3 + strength * 0.32),
        duration: 0.06,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
      });
    },
  });
  if (engine.isFallback) root.setAttribute('data-webgl', 'off');

  let audioCtx = null;
  function ensureAudio() {
    if (isEditor) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playFx(kind = 'soft') {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const note = (freq, at, dur = 0.7, type = 'sine', level = 0.05) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + at);
      gain.gain.setValueAtTime(0.0001, now + at);
      gain.gain.exponentialRampToValueAtTime(level, now + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + at);
      osc.stop(now + at + dur + 0.05);
    };
    if (kind === 'gate') {
      [261.63, 329.63, 392, 523.25, 659.25].forEach((f, i) => note(f, i * 0.09, 1.1, 'sine', 0.045));
    } else if (kind === 'star') {
      note(523.25, 0, 0.8, 'sine', 0.035);
      note(783.99, 0.04, 0.9, 'sine', 0.025);
    } else if (kind === 'lantern') {
      note(392, 0, 0.9, 'sine', 0.035);
      note(587.33, 0.07, 1.0, 'sine', 0.02);
    } else if (kind === 'stamp') {
      note(196, 0, 0.16, 'triangle', 0.06);
      note(146.83, 0.03, 0.2, 'sine', 0.04);
    } else if (kind === 'thud') {
      note(110, 0, 0.18, 'sawtooth', 0.045);
      note(82, 0.02, 0.22, 'triangle', 0.05);
    } else if (kind === 'seal') {
      [261.63, 329.63, 392, 523.25].forEach((f, i) => note(f, i * 0.12, 1.4, 'sine', 0.045));
    } else {
      note(440, 0, 0.4, 'sine', 0.03);
    }
  }

  function announce(message) {
    if (announcer) announcer.textContent = message;
  }

  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  // Navigation state
  let currentKey = 'gate';
  let currentIndex = 0;
  let maxIndex = 0;
  let transitioning = false;
  let visited = new Set(['gate']);

  function envFor(key) {
    return {
      gate: { storm: 1, warmth: 0 },
      letter: { storm: 0.08, warmth: 0.18 },
      stars: { storm: 0.02, warmth: 0.24 },
      lanterns: { storm: 0.02, warmth: 0.34 },
      memories: { storm: 0, warmth: 0.44 },
      vent: { storm: 0.22, warmth: 0.34 },
      offerings: { storm: 0, warmth: 0.58 },
      treaty: { storm: 0, warmth: 1 },
    }[key] || { storm: 0, warmth: 0.4 };
  }

  function applyEnv(key) {
    const env = envFor(key);
    engine.setStorm(env.storm);
    engine.setWarmth(env.warmth);
    engine.setChapter(key);
  }

  function updateDots() {
    Array.from(dotsNav.children).forEach((btn, i) => {
      btn.classList.toggle('is-active', i === currentIndex);
      btn.classList.toggle('is-visited', visited.has(scenes[i].getAttribute('data-chapter')));
      btn.disabled = !visited.has(scenes[i].getAttribute('data-chapter')) && i > maxIndex;
      btn.setAttribute('aria-current', i === currentIndex ? 'step' : 'false');
    });
  }

  function prepareScene(key) {
    const scene = scenes.find((s) => s.getAttribute('data-chapter') === key);
    if (!scene) return;
    scene.querySelectorAll('.sr-scene-body').forEach((b) => { b.scrollTop = 0; });
    if (key === 'letter') revealLetter();
    if (key === 'stars') {
      updateStarProgress();
      if (litStars.size === reasons.length) {
        const nextBtn = scene.querySelector('[data-next]');
        if (nextBtn) nextBtn.disabled = false;
      }
    }
    if (key === 'lanterns') updatePromiseProgress();
    if (key === 'offerings') updateClaimCount();
    if (key === 'treaty') {
      requestAnimationFrame(() => {
        resizeSigCanvas();
        try { document.fonts?.ready?.then(() => { if (sigMode === 'name') drawNameSignature(); }); } catch {}
      });
    }
  }

  function goToKey(key, options = {}) {
    if (!key || transitioning) return;
    const nextIndex = keyToIndex.get(key);
    if (typeof nextIndex !== 'number') return;
    if (!options.force && nextIndex <= currentIndex && key !== currentKey) return;
    if (nextIndex === currentIndex) return;

    const oldScene = scenes[currentIndex];
    const newScene = scenes[nextIndex];
    transitioning = true;
    oldScene.style.pointerEvents = 'none';
    currentKey = key;
    currentIndex = nextIndex;
    maxIndex = Math.max(maxIndex, nextIndex);
    visited.add(key);
    root.setAttribute('data-chapter', key);
    root.setAttribute('data-weather', key === 'gate' ? 'storm' : (envFor(key).warmth > 0.6 ? 'dawn' : 'calm'));
    applyEnv(key);

    const wash = container.querySelector('#srBeamWash');
    if (wash && !reduceMotion) {
      gsap.killTweensOf(wash);
      gsap.fromTo(wash, { opacity: 0, xPercent: -35 }, {
        opacity: 1,
        xPercent: 35,
        duration: 0.8,
        ease: 'power2.inOut',
        onComplete: () => gsap.to(wash, { opacity: 0, duration: 0.35 }),
      });
    }

    gsap.killTweensOf(oldScene);
    gsap.to(oldScene, {
      opacity: 0,
      y: -22,
      filter: 'blur(6px)',
      duration: reduceMotion ? 0.01 : 0.42,
      ease: 'power2.in',
      onComplete: () => {
        oldScene.classList.remove('is-active');
        oldScene.setAttribute('aria-hidden', 'true');
        oldScene.style.pointerEvents = 'none';
      },
    });

    newScene.classList.add('is-active');
    newScene.setAttribute('aria-hidden', 'false');
    newScene.style.pointerEvents = 'auto';
    gsap.fromTo(newScene, { opacity: 0, y: 28 }, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: reduceMotion ? 0.01 : 0.75,
      delay: reduceMotion ? 0 : 0.16,
      ease: 'power3.out',
      onComplete: () => {
        transitioning = false;
        prepareScene(key);
      },
    });
    updateDots();
    announce(`Chapter ${romanFor(nextIndex)}. ${chapterName(key)}.`);
    if (options.focus !== false) {
      try { newScene.querySelector('button:not([disabled]), canvas')?.focus?.({ preventScroll: true }); } catch {}
    }
  }

  dotsNav.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-goto]');
    if (!btn || btn.disabled) return;
    const key = btn.getAttribute('data-goto');
    const idx = keyToIndex.get(key);
    if (typeof idx === 'number' && idx < currentIndex) goToKey(key, { force: true });
  });

  container.querySelectorAll('[data-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-next');
      if (next) goToKey(next);
    });
  });

  // Start the world in the storm.
  engine.setChapter('gate');
  engine.setStorm(1);
  engine.setWarmth(0);
  engine.setStarsLit(0);
  const lanternTimer = setTimeout(() => engine.setLanterns(true), 3200);

  // ------- Gate: press and hold to keep the light -------
  const lampBtn = container.querySelector('#srLampBtn');
  const lampArc = container.querySelector('#srLampArc');
  const lampHint = container.querySelector('#srLampHint');
  const skipGate = container.querySelector('#srSkipGate');
  let holdProgress = 0;
  let holding = false;
  let gateOpen = false;
  let holdRaf = 0;
  let lastHoldTime = 0;
  let gateTimer = null;
  let gateClickTimer = null;
  let skipTimer = null;

  function renderHold() {
    if (lampArc) lampArc.style.strokeDashoffset = String(1 - holdProgress);
    if (lampBtn) lampBtn.style.setProperty('--hold', holdProgress.toFixed(3));
    engine.setStorm(Math.max(0, 1 - holdProgress * 0.96));
    engine.setWarmth(holdProgress * 0.14);
    if (lampHint) {
      lampHint.textContent = holdProgress >= 1
        ? 'There you are.'
        : holdProgress > 0.55
          ? 'Almost. Stay with me.'
          : holdProgress > 0.12
            ? 'Keep holding. The rain is thinning.'
            : 'Keep the light on for me.';
    }
  }

  function holdTick(now) {
    if (!holding) return;
    if (!lastHoldTime) lastHoldTime = now;
    const dt = Math.min(0.05, (now - lastHoldTime) / 1000);
    lastHoldTime = now;
    holdProgress = Math.min(1, holdProgress + dt / 1.7);
    renderHold();
    if (holdProgress >= 1) {
      finishGate();
      return;
    }
    holdRaf = requestAnimationFrame(holdTick);
  }

  function startHold(e) {
    if (gateOpen) return;
    if (e?.type === 'keydown' && e.repeat) return;
    if (e?.button !== undefined && e.button !== 0 && e.pointerType !== 'touch') return;
    if (e?.cancelable) e.preventDefault();
    holding = true;
    lastHoldTime = 0;
    lampBtn?.classList.add('is-holding');
    playFx('soft');
    if (!holdRaf) holdRaf = requestAnimationFrame(holdTick);
  }

  function stopHold() {
    if (!holding) return;
    holding = false;
    holdRaf = 0;
    lampBtn?.classList.remove('is-holding');
    if (!gateOpen) {
      holdProgress = 0;
      if (lampArc) lampArc.style.strokeDashoffset = '1';
      if (lampBtn) lampBtn.style.setProperty('--hold', '0');
      engine.setStorm(1);
      engine.setWarmth(0);
      if (lampHint) lampHint.textContent = 'Keep the light on for me.';
    }
  }

  function finishGate() {
    if (gateOpen) return;
    gateOpen = true;
    holding = false;
    holdRaf = 0;
    holdProgress = 1;
    renderHold();
    lampBtn?.classList.add('is-open');
    root.setAttribute('data-weather', 'clearing');
    engine.setStorm(0);
    engine.setWarmth(0.16);
    engine.setLanterns(true);
    playFx('gate');
    announce('The light is on. The letter is waiting.');
    if (lampHint) lampHint.textContent = 'There you are.';
    if (skipGate) {
      skipGate.innerHTML = 'open the letter <span aria-hidden="true">→</span>';
      skipGate.classList.add('is-ready');
    }
    washOnce();
    gateTimer = setTimeout(() => goToKey('letter'), 2900);
  }

  function washOnce() {
    const wash = container.querySelector('#srBeamWash');
    if (!wash) return false;
    gsap.fromTo(wash, { opacity: 0 }, { opacity: 0.9, duration: 0.18, yoyo: true, repeat: 1 });
    return true;
  }

  function skipGateNow() {
    if (gateOpen) return;
    holdProgress = 1;
    renderHold();
    finishGate();
  }

  lampBtn?.addEventListener('pointerdown', startHold);
  lampBtn?.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') startHold(e);
  });
  lampBtn?.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') stopHold();
  });
  window.addEventListener('pointerup', stopHold);
  window.addEventListener('pointercancel', stopHold);
  lampBtn?.addEventListener('contextmenu', (e) => e.preventDefault());
  skipGate?.addEventListener('click', () => {
    if (gateOpen) {
      clearTimeout(gateTimer);
      goToKey('letter');
    } else {
      skipGateNow();
      gateClickTimer = setTimeout(() => { if (currentKey === 'gate') goToKey('letter'); }, 700);
    }
  });
  skipTimer = setTimeout(() => skipGate?.classList.add('is-visible'), 3600);

  // ------- Letter illumination -------
  const letterText = container.querySelector('#srLetterText');
  let letterRevealed = false;
  function revealLetter() {
    if (letterRevealed || !letterText) return;
    letterRevealed = true;
    const words = Array.from(letterText.querySelectorAll('.sr-word'));
    if (!words.length) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(words, { opacity: 1, color: '#392d24' });
      return;
    }
    const step = Math.min(0.016, 2.2 / Math.max(1, words.length));
    gsap.fromTo(words,
      { opacity: 0.14, color: '#8a7663' },
      {
        opacity: 1,
        color: '#392d24',
        duration: 0.55,
        stagger: step,
        ease: 'power1.out',
      }
    );
  }

  // ------- Stars -------
  const starNodes = Array.from(container.querySelectorAll('.sr-star'));
  const starLinesEls = Array.from(container.querySelectorAll('.sr-compass-line'));
  const reasonLabel = container.querySelector('#srReasonLabel');
  const reasonText = container.querySelector('#srReasonText');
  const starProgress = container.querySelector('#srStarProgress');
  const starsNext = container.querySelector('#srStarsNext');
  const lightAllBtn = container.querySelector('#srLightAll');
  const litStars = new Set();
  let activeStar = -1;

  function updateStarProgress() {
    if (starProgress) {
      starProgress.textContent = litStars.size === reasons.length
        ? 'The whole sky is lit.'
        : `${litStars.size} of ${reasons.length} stars lit`;
    }
    if (starsNext) starsNext.disabled = litStars.size < reasons.length;
  }

  function lightStar(idx, silent = false) {
    if (idx < 0 || idx >= reasons.length) return;
    const already = litStars.has(idx);
    litStars.add(idx);
    activeStar = idx;
    const node = starNodes[idx];
    const line = starLinesEls[idx];
    if (node) {
      node.classList.add('is-lit');
      node.setAttribute('aria-pressed', 'true');
      if (!already) {
        const rect = node.getBoundingClientRect();
        const [nx, ny] = toSceneNdc(rect.left + rect.width / 2, rect.top + rect.height / 2);
        engine.burstAt(nx, ny, 0xffd18a, 10);
      }
    }
    if (line) line.classList.add('is-lit');
    if (reasonLabel) reasonLabel.textContent = `Reason ${ordinal(idx)}`;
    if (reasonText) {
      reasonText.textContent = reasons[idx];
      gsap.fromTo(reasonText, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    }
    engine.setStarsLit(litStars.size / Math.max(1, reasons.length));
    if (!silent) playFx('star');
    if (!already && litStars.size === reasons.length) {
      if (starProgress) starProgress.textContent = 'The whole sky is lit.';
      container.querySelector('#srCompass')?.classList.add('is-complete');
      engine.setStarsLit(1);
      playFx('gate');
      announce('Every star is lit. You are my true north.');
    }
    updateStarProgress();
  }

  starNodes.forEach((node) => {
    node.addEventListener('click', () => lightStar(Number(node.getAttribute('data-star'))));
  });
  lightAllBtn?.addEventListener('click', () => {
    reasons.forEach((_, i) => {
      setTimeout(() => lightStar(i, i !== reasons.length - 1), i * 170);
    });
  });

  // ------- Promises / lanterns -------
  const promiseBtns = Array.from(container.querySelectorAll('.sr-promise'));
  const promiseProgress = container.querySelector('#srPromiseProgress');
  const promisesNext = container.querySelector('#srPromisesNext');
  const releaseAllBtn = container.querySelector('#srReleaseAll');
  const releasedPromises = new Set();

  function updatePromiseProgress() {
    if (promiseProgress) {
      promiseProgress.textContent = releasedPromises.size === promises.length
        ? 'Every promise is in the sky.'
        : `${releasedPromises.size} of ${promises.length} promises in the sky`;
    }
    if (promisesNext) promisesNext.disabled = releasedPromises.size < promises.length;
  }

  function releasePromise(idx, silent = false) {
    if (idx < 0 || idx >= promises.length || releasedPromises.has(idx)) return;
    releasedPromises.add(idx);
    const btn = promiseBtns[idx];
    if (btn) {
      btn.classList.add('is-released');
      btn.setAttribute('aria-pressed', 'true');
      const rect = btn.getBoundingClientRect();
      const [nx, ny] = toSceneNdc(rect.left + rect.width / 2, rect.top + rect.height / 2);
      engine.releaseLantern(nx, ny, idx);
      const spark = document.createElement('span');
      spark.className = 'sr-release-spark';
      spark.textContent = '✦';
      const rootRect = root.getBoundingClientRect();
      spark.style.left = `${rect.left + rect.width / 2 - rootRect.left}px`;
      spark.style.top = `${rect.top + rect.height / 2 - rootRect.top}px`;
      root.appendChild(spark);
      gsap.to(spark, {
        y: -90,
        opacity: 0,
        scale: 1.8,
        duration: 1.15,
        ease: 'power2.out',
        onComplete: () => spark.remove(),
      });
    }
    if (!silent) playFx('lantern');
    updatePromiseProgress();
    if (releasedPromises.size === promises.length) {
      if (promiseProgress) promiseProgress.textContent = 'Every promise is in the sky.';
      playFx('gate');
      announce('Every promise has been released.');
    }
  }

  promiseBtns.forEach((btn) => {
    btn.addEventListener('click', () => releasePromise(Number(btn.getAttribute('data-promise'))));
  });
  releaseAllBtn?.addEventListener('click', () => {
    promises.forEach((_, i) => {
      setTimeout(() => releasePromise(i, i !== promises.length - 1), i * 260);
    });
  });

  // ------- Photos -------
  container.querySelectorAll('.sr-photo').forEach((photo) => {
    photo.addEventListener('click', () => {
      const flipped = photo.classList.toggle('is-flipped');
      photo.setAttribute('aria-expanded', flipped ? 'true' : 'false');
      playFx('soft');
    });
  });

  // ------- Vent jar -------
  if (includeVent) {
    const jar = container.querySelector('#srJar');
    const ventFill = container.querySelector('#srVentFill');
    const ventVal = container.querySelector('#srVentVal');
    const ventQuote = container.querySelector('#srVentQuote');
    const decals = container.querySelector('#srJarDecals');
    const jarBolt = container.querySelector('#srJarBolt');
    const props = Array.from(container.querySelectorAll('.sr-prop'));
    const ventQuotes = [
      '"I deserved that."',
      '"Still here. Still sorry."',
      '"Take your time. I\'m not leaving."',
      '"The weather\'s allowed to be loud."',
      '"Okay. Breathe. I\'ve got you."',
    ];
    let pressure = 100;
    let ventDone = false;

    function ventHit(btn) {
      if (!jar) return;
      const emoji = btn?.getAttribute('data-emoji') || '💥';
      const label = btn?.getAttribute('data-label') || 'BONK!';
      engine.flashLightning(0.5);
      playFx('thud');
      jar.classList.remove('is-hit');
      void jar.offsetWidth;
      jar.classList.add('is-hit');
      setTimeout(() => jar.classList.remove('is-hit'), 420);
      if (jarBolt) {
        gsap.killTweensOf(jarBolt);
        gsap.fromTo(jarBolt, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.15, duration: 0.1, yoyo: true, repeat: 1, onComplete: () => gsap.to(jarBolt, { opacity: 0, duration: 0.2 }) });
      }
      if (decals) {
        const d = document.createElement('span');
        d.textContent = emoji;
        d.style.left = `${18 + Math.random() * 64}%`;
        d.style.top = `${18 + Math.random() * 56}%`;
        decals.appendChild(d);
        if (decals.children.length > 9) decals.removeChild(decals.firstElementChild);
      }
      const float = document.createElement('span');
      float.className = 'sr-vent-float';
      float.textContent = label;
      float.style.left = `${34 + Math.random() * 32}%`;
      jar.appendChild(float);
      gsap.to(float, { y: -46, opacity: 0, duration: 0.8, ease: 'power2.out', onComplete: () => float.remove() });

      if (ventDone) {
        if (ventQuote) ventQuote.textContent = '"The storm\'s already out. You can just rest now."';
        return;
      }
      pressure = Math.max(0, pressure - 15);
      if (ventFill) ventFill.style.width = `${pressure}%`;
      if (ventVal) ventVal.textContent = pressure === 0 ? '0% — clear skies' : `${pressure}%`;
      if (ventQuote) ventQuote.textContent = ventQuotes[Math.floor(Math.random() * ventQuotes.length)];
      if (pressure <= 0) {
        ventDone = true;
        jar.classList.add('is-cleared');
        engine.setStorm(0);
        engine.setWarmth(0.5);
        playFx('gate');
        announce('The storm is out. The jar is quiet.');
      }
    }

    props.forEach((btn) => btn.addEventListener('click', () => ventHit(btn)));
    const jarGlass = container.querySelector('.sr-jar-glass');
    jarGlass?.addEventListener('click', () => ventHit(null));
    jarGlass?.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      ventHit(null);
    });
  }

  // ------- Offers -------
  const offerBtns = Array.from(container.querySelectorAll('.sr-ticket'));
  const claimCount = container.querySelector('#srClaimCount');
  function updateClaimCount() {
    if (!claimCount) return;
    const n = offerBtns.filter((b) => b.classList.contains('is-claimed')).length;
    claimCount.textContent = `${n} claimed`;
  }
  offerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const claimed = btn.classList.toggle('is-claimed');
      btn.setAttribute('aria-pressed', claimed ? 'true' : 'false');
      playFx('stamp');
      updateClaimCount();
      if (claimed) {
        const rect = btn.getBoundingClientRect();
        const spark = document.createElement('span');
        spark.className = 'sr-release-spark';
        spark.textContent = '✦';
        const rootRect = root.getBoundingClientRect();
        spark.style.left = `${rect.left + rect.width - 18 - rootRect.left}px`;
        spark.style.top = `${rect.top + 14 - rootRect.top}px`;
        root.appendChild(spark);
        gsap.to(spark, { y: -40, opacity: 0, duration: 0.8, onComplete: () => spark.remove() });
      }
    });
  });

  // ------- Treaty + signature -------
  const treatyCard = container.querySelector('#srTreatyCard');
  const sigCanvas = container.querySelector('#srSigCanvas');
  const sigHint = container.querySelector('.sr-sig-block--accept .sr-sig-label');
  const sealBtn = container.querySelector('#srSealTreaty');
  const sealedBanner = container.querySelector('#srSealedBanner');
  const treatyActions = container.querySelector('#srTreatyActions');
  let sigCtx = null;
  let sigDrawing = false;
  let sigStrokes = [];
  let sigCurrent = null;
  let sigMode = 'draw';
  let sealed = false;
  let sigDpr = 1;

  function resizeSigCanvas() {
    if (!sigCanvas) return;
    const rect = sigCanvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    sigDpr = Math.min(window.devicePixelRatio || 1, 2);
    sigCanvas.width = Math.floor(rect.width * sigDpr);
    sigCanvas.height = Math.floor(rect.height * sigDpr);
    sigCtx = sigCanvas.getContext('2d');
    if (!sigCtx) return;
    sigCtx.setTransform(sigDpr, 0, 0, sigDpr, 0, 0);
    sigCtx.lineWidth = 2.2;
    sigCtx.lineCap = 'round';
    sigCtx.lineJoin = 'round';
    sigCtx.strokeStyle = '#5b3a2a';
    if (sigMode === 'name') drawNameSignature(false);
    else redrawStrokes();
  }

  let sigResizeTimer = null;
  const onSigResize = () => {
    if (!sigCanvas?.isConnected) return;
    clearTimeout(sigResizeTimer);
    sigResizeTimer = setTimeout(() => {
      if (sigCanvas?.isConnected) resizeSigCanvas();
    }, 140);
  };
  window.addEventListener('resize', onSigResize);

  function redrawStrokes() {
    if (!sigCtx || !sigCanvas) return;
    const rect = sigCanvas.getBoundingClientRect();
    sigCtx.clearRect(0, 0, rect.width, rect.height);
    sigCtx.strokeStyle = '#5b3a2a';
    sigCtx.lineWidth = 2.2;
    sigCtx.lineCap = 'round';
    sigCtx.lineJoin = 'round';
    for (const stroke of sigStrokes) {
      if (!stroke.length) continue;
      sigCtx.beginPath();
      sigCtx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) sigCtx.lineTo(stroke[i].x, stroke[i].y);
      sigCtx.stroke();
    }
  }

  function drawNameSignature(playSound = true) {
    if (!sigCanvas) return;
    const rect = sigCanvas.getBoundingClientRect();
    if (rect.width < 10) return;
    sigMode = 'name';
    sigStrokes = [];
    const ctx = sigCanvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sigCanvas.width = Math.floor(rect.width * dpr);
    sigCanvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    const fontSize = Math.max(28, Math.min(52, rect.width * 0.12));
    ctx.font = `600 ${fontSize}px "Great Vibes", "Dancing Script", cursive`;
    ctx.fillStyle = '#5b3a2a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = recipient;
    // Keep long names inside the signature box.
    const maxTextWidth = rect.width * 0.8;
    const measured = ctx.measureText(text).width;
    if (measured > maxTextWidth) {
      const fitted = Math.max(18, fontSize * (maxTextWidth / measured));
      ctx.font = `600 ${fitted}px "Great Vibes", "Dancing Script", cursive`;
    }
    ctx.save();
    ctx.translate(rect.width / 2, rect.height * 0.48);
    ctx.rotate(-0.025);
    ctx.fillText(text, 0, 0);
    ctx.beginPath();
    ctx.moveTo(rect.width * 0.22, rect.height * 0.72);
    ctx.bezierCurveTo(rect.width * 0.36, rect.height * 0.6, rect.width * 0.58, rect.height * 0.8, rect.width * 0.8, rect.height * 0.64);
    ctx.strokeStyle = '#5b3a2a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    if (sigHint) sigHint.textContent = `accepted by ${recipient}`;
    if (playSound) playFx('soft');
  }

  function getSigPoint(e) {
    const rect = sigCanvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  sigCanvas?.addEventListener('pointerdown', (e) => {
    if (!sigCtx) resizeSigCanvas();
    if (!sigCtx) return;
    e.preventDefault();
    sigMode = 'draw';
    sigDrawing = true;
    sigCurrent = [];
    sigStrokes.push(sigCurrent);
    const p = getSigPoint(e);
    sigCurrent.push(p);
    sigCtx.beginPath();
    sigCtx.moveTo(p.x, p.y);
    sigCanvas.setPointerCapture?.(e.pointerId);
  });
  sigCanvas?.addEventListener('pointermove', (e) => {
    if (!sigDrawing || !sigCtx || !sigCurrent) return;
    const p = getSigPoint(e);
    sigCurrent.push(p);
    sigCtx.lineTo(p.x, p.y);
    sigCtx.stroke();
  });
  const stopSig = () => { sigDrawing = false; sigCurrent = null; };
  sigCanvas?.addEventListener('pointerup', stopSig);
  sigCanvas?.addEventListener('pointercancel', stopSig);
  sigCanvas?.addEventListener('pointerleave', stopSig);

  container.querySelector('#srSigClear')?.addEventListener('click', () => {
    sigStrokes = [];
    sigMode = 'draw';
    if (sigCtx && sigCanvas) {
      const rect = sigCanvas.getBoundingClientRect();
      sigCtx.clearRect(0, 0, rect.width, rect.height);
    }
    playFx('soft');
  });
  container.querySelector('#srQuickSign')?.addEventListener('click', () => drawNameSignature(true));

  sealBtn?.addEventListener('click', () => {
    if (sealed) return;
    sealed = true;
    if (sigMode !== 'name' && sigStrokes.every((s) => s.length < 2)) drawNameSignature(false);
    treatyActions?.classList.add('is-hidden');
    if (sealedBanner) {
      sealedBanner.hidden = false;
      gsap.fromTo(sealedBanner, { opacity: 0, y: 16, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' });
    }
    treatyCard?.classList.add('is-sealed');
    engine.setStorm(0);
    engine.setWarmth(1);
    engine.setStarsLit(1);
    engine.celebrate();
    playFx('seal');
    announce('The treaty is sealed. The light is back on.');
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.62 },
        colors: ['#f3d9ae', '#e8b27a', accent, '#fff6e6'],
        zIndex: 80,
        disableForReducedMotion: true,
      });
    } catch {}
  });

  container.querySelector('#srSaveKeepsake')?.addEventListener('click', async () => {
    if (!treatyCard) return;
    try {
      const canvas = await html2canvas(treatyCard, {
        backgroundColor: '#f6edda',
        scale: Math.min(2, window.devicePixelRatio || 1.5),
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      const safe = (recipient || 'us').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      link.download = `peace-treaty-${safe || 'us'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      playFx('soft');
    } catch {
      showToast('The keepsake could not be saved on this device.');
    }
  });

  container.querySelector('#srReplay')?.addEventListener('click', () => {
    try {
      container._cleanup?.();
    } catch {}
    renderSorryTemplate(container, data);
  });

  // ------- Cleanup -------
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(gateTimer);
    clearTimeout(gateClickTimer);
    clearTimeout(skipTimer);
    clearTimeout(toastTimer);
    clearTimeout(lanternTimer);
    if (holdRaf) cancelAnimationFrame(holdRaf);
    clearTimeout(sigResizeTimer);
    window.removeEventListener('pointerup', stopHold);
    window.removeEventListener('pointercancel', stopHold);
    window.removeEventListener('resize', onSigResize);
    // The shared music player has no teardown API; stopping the audio here
    // prevents a previous track from surviving a replay or template switch.
    container.querySelectorAll('audio').forEach((a) => {
      try {
        a.pause();
        a.removeAttribute('src');
        a.load();
      } catch {}
    });
    gsap.killTweensOf(container.querySelectorAll('.sr-scene, #srBeamWash, #srLightning'));
    engine.destroy();
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };
  container._cleanup = cleanup;
  return cleanup;
}
