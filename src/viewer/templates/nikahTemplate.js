// src/viewer/templates/nikahTemplate.js — Royal Nikah Invitation (Mughal Emerald & Gold Aesthetics)

import gsap from 'gsap';
import './nikah.css';
import { mountContinuous3DBackdrop } from '../shared/continuousBackdrop.js';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCeremonySvg(id) {
  const key = String(id || '').toLowerCase();
  if (key.includes('dholki') || key.includes('manjha') || key.includes('haldi')) {
    // Glowing brass oil lamp & saffron blooms
    return `
      <svg viewBox="0 0 64 64" fill="none" stroke="#8f6c2a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M32 10c3 5 6 8 6 12a6 6 0 1 1-12 0c0-4 3-7 6-12Z" fill="#e5c67b" fill-opacity="0.45"/>
        <path d="M16 34h32l-4 10H20l-4-10Z" fill="#c89b3c" fill-opacity="0.22"/>
        <path d="M22 44h20l3 6H19l3-6Z"/>
        <circle cx="14" cy="24" r="2.2" fill="#e5c67b"/>
        <circle cx="50" cy="24" r="2.2" fill="#e5c67b"/>
        <path d="M32 50v4"/>
      </svg>
    `;
  }
  if (key.includes('mehndi') || key.includes('mehendi') || key.includes('heena')) {
    // Paisley & henna geometric motif
    return `
      <svg viewBox="0 0 64 64" fill="none" stroke="#154233" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M32 10c11 4 17 15 14 26-2 9-9 16-18 16-8 0-14-6-14-14 0-10 8-19 18-28Z" fill="#3d7a63" fill-opacity="0.18"/>
        <circle cx="29" cy="37" r="6" stroke="#8f6c2a" fill="#e5c67b" fill-opacity="0.35"/>
        <path d="M29 25c3 0 6 2 7 5" stroke="#8f6c2a"/>
        <circle cx="44" cy="18" r="2" fill="#c89b3c"/>
        <circle cx="18" cy="20" r="1.6" fill="#c89b3c"/>
      </svg>
    `;
  }
  if (key.includes('walima') || key.includes('reception')) {
    // Mughal dome & banquet starlight
    return `
      <svg viewBox="0 0 64 64" fill="none" stroke="#172b42" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M32 10v6M29 13h6" stroke="#c89b3c"/>
        <path d="M16 40c0-11 7-20 16-24 9 4 16 13 16 24H16Z" fill="#172b42" fill-opacity="0.14"/>
        <path d="M12 40h40v10H12z"/>
        <path d="M26 50v-6a6 6 0 0 1 12 0v6" stroke="#8f6c2a"/>
        <circle cx="14" cy="20" r="1.8" fill="#c89b3c"/>
        <circle cx="50" cy="20" r="1.8" fill="#c89b3c"/>
      </svg>
    `;
  }
  // Default: Nikah crescent & intertwined rings under Mehrab arch
  return `
    <svg viewBox="0 0 64 64" fill="none" stroke="#8c3b4a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 52V28c0-9 8-15 18-18 10 3 18 9 18 18v24" stroke="#8f6c2a"/>
      <circle cx="27" cy="36" r="8" fill="#e5c67b" fill-opacity="0.22"/>
      <circle cx="37" cy="36" r="8" fill="#e5c67b" fill-opacity="0.22"/>
      <path d="M32 18a5 5 0 1 0 4.5 7.2A4 4 0 1 1 32 18Z" fill="#c89b3c" stroke="none"/>
    </svg>
  `;
}

function getFanoosSvg(idSuffix = '1') {
  return `
    <svg viewBox="0 0 80 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="nkGlow${idSuffix}" cx="50%" cy="56%" r="48%">
          <stop offset="0%" stop-color="#fff6cf" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#e5c67b" stop-opacity="0.48"/>
          <stop offset="100%" stop-color="#c89b3c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <line x1="40" y1="0" x2="40" y2="88" stroke="#c89b3c" stroke-width="2" stroke-dasharray="3 2"/>
      <circle cx="40" cy="92" r="5" stroke="#c89b3c" stroke-width="1.8" fill="#0e3024"/>
      <path d="M40 97 L58 118 L52 178 L40 194 L28 178 L22 118 Z" fill="#0e3024" stroke="#e5c67b" stroke-width="2"/>
      <circle cx="40" cy="148" r="24" fill="url(#nkGlow${idSuffix})"/>
      <path d="M40 105 L51 122 L47 170 L40 183 L33 170 L29 122 Z" stroke="#f9eccb" stroke-width="1.1" fill="rgba(249,236,203,0.16)"/>
      <path d="M32 135 L48 135 M31 150 L49 150 M33 165 L47 165" stroke="#e5c67b" stroke-width="1" opacity="0.7"/>
      <path d="M40 194 L40 208" stroke="#c89b3c" stroke-width="1.8"/>
      <circle cx="40" cy="211" r="3" fill="#e5c67b"/>
    </svg>
  `;
}

function getDoorLatticeSvg() {
  return `
    <svg class="nk-door__lattice" viewBox="0 0 300 720" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="nkGirihTile" width="60" height="60" patternUnits="userSpaceOnUse">
          <polygon points="30,4 38,22 56,30 38,38 30,56 22,38 4,30 22,22" stroke="#e5c67b" stroke-opacity="0.34" stroke-width="1" fill="none"/>
          <circle cx="30" cy="30" r="8" stroke="#e5c67b" stroke-opacity="0.28" stroke-width="0.9"/>
        </pattern>
      </defs>
      <rect x="10" y="14" width="280" height="692" rx="14" stroke="#c89b3c" stroke-width="2" stroke-opacity="0.65"/>
      <rect x="22" y="26" width="256" height="668" rx="10" stroke="#e5c67b" stroke-width="1" stroke-opacity="0.45" fill="url(#nkGirihTile)"/>
      <path d="M40 180 C40 98, 100 62, 150 48 C200 62, 260 98, 260 180 L260 660 L40 660 Z" stroke="#e5c67b" stroke-width="2.2" stroke-opacity="0.78" fill="rgba(8,30,23,0.34)"/>
      <path d="M56 190 C56 118, 108 84, 150 72 C192 84, 244 118, 244 190 L244 644 L56 644 Z" stroke="#c89b3c" stroke-width="1" stroke-opacity="0.5"/>
    </svg>
  `;
}

export function renderNikahTemplate(container, data = {}, isMakerReview = false) {
  if (container._cleanup) {
    try { container._cleanup(); } catch (e) {}
  }

  const isEditorMode = Boolean(
    isMakerReview ||
    (typeof window !== 'undefined' && window.isCelebrationEditorMode) ||
    document.body.classList.contains('is-editor-mode') ||
    Boolean(container.closest('.preview-frame-container'))
  );

  const groomName = data.groomName || 'You';
  const groomParents = data.groomParents || 'S/O Janab Tariq Siddiqui & Mohtarma Farida Begum';
  const brideName = data.brideName || 'Your Beloved';
  const brideParents = data.brideParents || 'D/O Janab Imran Qureshi & Mohtarma Sabiha Begum';
  const familiesLine = data.familiesLine || 'the Siddiqui and Qureshi families';
  const hashtag = data.hashtag || '#NikahMubarak';

  const weddingDateStr = data.eventDate || '2027-02-21T19:00';
  const weddingDateDisplay = data.weddingDateDisplay || 'Sunday, 21st February 2027';
  const ceremonyTitle = data.ceremonyTitle || 'Aqd-e-Nikah';
  const venueName = data.venueName || 'Taj Falaknuma Palace';
  const venueCity = data.venueCity || 'Hyderabad, Telangana';
  const venueAddress = data.venueAddress || 'Engine Bowli, Falaknuma, Hyderabad 500053';
  const mapUrl = data.mapUrl || 'https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad';

  const invocation = data.invocation || 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
  const shlokaLine1 = data.shlokaLine1 || 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا';
  const shlokaLine2 = data.shlokaLine2 || 'لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً';
  const blessingIntro = data.blessingIntro || '“And He placed between you affection and mercy.” — Surah Ar-Rum (30:21)';
  const invitationKicker = data.invitationKicker || 'In the name of Allah, the Most Gracious, the Most Merciful, we request your presence and duas at the Nikah of';

  const saveDateDay = data.saveDateDay || 'Sunday';
  const saveDateNum = data.saveDateNum || '21';
  const saveDateMonth = data.saveDateMonth || 'February';
  const saveDateYear = data.saveDateYear || '2027';

  const audioSrc = data.audioSrc || '/audio/alfaaz.mp3';

  const functionsList = (data.functions && data.functions.length > 0) ? data.functions : [
    {
      id: 'dholki',
      name: 'Dholki & Manjha',
      subtitle: 'Saffron, Songs & Warm Blessings',
      weekday: 'Friday',
      date: '19 February 2027',
      time: '4:00 PM - 8:00 PM',
      venueName: 'Noor Mahal Courtyard',
      venueAddress: 'Falaknuma Lawns, Hyderabad',
      mapUrl,
      dressCode: 'Saffron Yellow & Ivory',
      accent: '#d99b26',
      image: ''
    },
    {
      id: 'mehndi',
      name: 'Rasm-e-Heena',
      subtitle: 'Henna, Chai & Sufi Melodies',
      weekday: 'Saturday',
      date: '20 February 2027',
      time: '6:30 PM - 10:30 PM',
      venueName: 'Chahar Bagh Terrace',
      venueAddress: 'Falaknuma Lawns, Hyderabad',
      mapUrl,
      dressCode: 'Emerald Green & Antique Gold',
      accent: '#1f5a46',
      image: ''
    },
    {
      id: 'nikah',
      name: 'Aqd-e-Nikah',
      subtitle: 'The Sacred Covenant & Khutbah',
      weekday: 'Sunday',
      date: '21 February 2027',
      time: '6:00 PM Sharp (After Maghrib)',
      venueName: 'Grand Marble Darbar',
      venueAddress: `${venueName}, ${venueCity}`,
      mapUrl,
      dressCode: 'Traditional Royal Sherwani & Gharara',
      accent: '#8c3b4a',
      image: ''
    },
    {
      id: 'walima',
      name: 'Walima Reception',
      subtitle: 'Grand Feast & Family Blessings',
      weekday: 'Monday',
      date: '22 February 2027',
      time: '7:30 PM Onwards',
      venueName: 'Nizam Durbar Hall',
      venueAddress: `${venueName}, ${venueCity}`,
      mapUrl,
      dressCode: 'Midnight Sapphire & Gold',
      accent: '#172b42',
      image: ''
    }
  ];

  const gallery = (data.gallery && data.gallery.length > 0) ? data.gallery : [
    { src: '/images/sunset.jpg', caption: 'Written in Allah’s finest plan', focus: '50% 35%' },
    { src: '/images/always_you.jpg', caption: 'Two souls, one shared Dua', focus: '50% 42%' },
    { src: '/images/pretty.jpg', caption: 'Grace, warmth, and serenity', focus: '50% 45%' },
    { src: '/images/queen.jpg', caption: 'Insha’Allah, forever begins here', focus: '50% 40%' }
  ];

  const rsvpDeadline = data.rsvpDeadline || 'Kindly respond by 10 January 2027';
  const thanksMessage = data.thanksMessage || 'for honouring our union with your presence and heartfelt duas. May Allah bless your homes with abundant peace and joy.';
  const blessings = (data.blessings && data.blessings.length > 0) ? data.blessings : [
    'Barakallahu lakuma wa baraka ’alaykuma wa jama’a baynakuma fi khayr.',
    'May Allah grant your home Sakina (tranquility), Mawaddah (love), and Rahmah (mercy).',
    'May your bond grow deeper in faith, kindness, and gratitude every day.',
    'May every sunrise bring barakah and peace to your new life together.',
    'Two hearts united for the sake of Allah, forever blessed, Ameen.'
  ];

  const starPositions = [
    [10, 14], [22, 8], [34, 19], [48, 7], [63, 15], [76, 9], [89, 17],
    [15, 29], [41, 27], [71, 28], [84, 34], [28, 38]
  ];

  container.innerHTML = `
    <div class="nikah-site">
      <div class="nikah-3d-host" id="nikah3dHost" aria-hidden="true"></div>

      <!-- SVG Symbols -->
      <svg width="0" height="0" style="position:absolute; width:0; height:0; overflow:hidden;" aria-hidden="true">
        <symbol id="nk-arabesque" viewBox="0 0 260 28">
          <g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
            <path d="M114 14c-12-9-26-9-34-2s-22 7-32 0M48 12c-8-6-18-6-26-2M22 10H4"/>
            <path d="M146 14c12-9 26-9 34-2s22 7 32 0M212 12c8-6 18-6 26-2M238 10h18"/>
          </g>
          <g fill="currentColor">
            <polygon points="130,3 134,11 142,14 134,17 130,25 126,17 118,14 126,11"/>
            <circle cx="108" cy="14" r="1.8"/>
            <circle cx="152" cy="14" r="1.8"/>
          </g>
        </symbol>
        <symbol id="nk-rubelhizb" viewBox="0 0 100 100">
          <rect x="18" y="18" width="64" height="64" rx="4"/>
          <rect x="18" y="18" width="64" height="64" rx="4" transform="rotate(45 50 50)"/>
        </symbol>
      </svg>

      <!-- PAGE 0: Carved Emerald Mashrabiya Doors Opener -->
      <header class="nk-intro ${isEditorMode ? 'is-opened' : ''}" id="nikahIntro" data-nk-page="0">
        <div class="nk-intro__backdrop" aria-hidden="true"></div>

        <div class="nk-stage">
          <div class="nk-courtyard">
            <div class="nk-courtyard__stars" aria-hidden="true">
              ${starPositions.map(([l, t], idx) => `<i style="left:${l}%; top:${t}%; animation-delay:${(idx * 0.35).toFixed(2)}s;"></i>`).join('')}
            </div>

            <svg class="nk-courtyard__arch-frame" viewBox="0 0 400 720" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path d="M24 700 L24 190 C24 95, 110 42, 200 22 C290 42, 376 95, 376 190 L376 700" stroke="#e5c67b" stroke-opacity="0.48" stroke-width="2"/>
              <path d="M36 700 L36 196 C36 108, 116 58, 200 40 C284 58, 364 108, 364 196 L364 700" stroke="#c89b3c" stroke-opacity="0.3" stroke-width="1"/>
            </svg>

            <svg class="nk-courtyard__crescent" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <path d="M58 18a32 32 0 1 0 24 53A26 26 0 1 1 58 18Z" fill="#f9eccb" opacity="0.92"/>
              <polygon points="72,30 74.5,36 81,36.5 76,40.5 77.5,47 72,43.5 66.5,47 68,40.5 63,36.5 69.5,36" fill="#e5c67b"/>
            </svg>

            <div class="nk-courtyard__lanterns" aria-hidden="true">
              <div class="nk-courtyard__lantern nk-courtyard__lantern--l">${getFanoosSvg('C1')}</div>
              <div class="nk-courtyard__lantern nk-courtyard__lantern--r">${getFanoosSvg('C2')}</div>
            </div>

            <div class="nk-courtyard__fountain" aria-hidden="true"></div>

            <div class="nk-hero">
              <p class="nk-hero__bismillah" lang="ar" dir="rtl">${esc(invocation)}</p>
              <p class="nk-hero__lead">With the blessings of our families</p>
              <h1 class="nk-hero__names">
                <span class="nk-hero__name" style="--d:.75s">${esc(groomName)}</span>
                <span class="nk-hero__amp">&amp;</span>
                <span class="nk-hero__name" style="--d:1.1s">${esc(brideName)}</span>
              </h1>
              <svg class="nk-hero__divider" aria-hidden="true"><use href="#nk-arabesque"/></svg>
              <p class="nk-hero__tag">${esc(hashtag || 'Nikah Mubarak')}</p>
            </div>

            <div class="nk-motes" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
          </div>

          <!-- Twin 3D Carved Mashrabiya Doors -->
          <div class="nk-doors" id="nikahDoors">
            <div class="nk-door nk-door--left">${getDoorLatticeSvg()}</div>
            <div class="nk-door nk-door--right">${getDoorLatticeSvg()}</div>
          </div>

          <!-- Royal Seal Button -->
          <button class="nk-seal-btn" id="nikahSealBtn" type="button" aria-label="Open the Royal Nikah invitation">
            <span class="nk-seal__ring" aria-hidden="true">
              <span class="nk-seal__inner">
                <svg class="nk-seal__star" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5">
                  <use href="#nk-rubelhizb"/>
                  <path d="M55 34a16 16 0 1 0 12 26 13 13 0 1 1-12-26Z" fill="currentColor" stroke="none"/>
                </svg>
                <span class="nk-seal__cta">Tap to open</span>
              </span>
            </span>
          </button>
        </div>

        ${isEditorMode ? '' : '<button class="nk-skip-btn" id="nikahSkipBtn" type="button">Skip intro</button>'}

        <button class="nk-scroll-cue" id="nikahOpenBtn" type="button">
          <span>Enter Invitation</span>
          <span aria-hidden="true">→</span>
        </button>
      </header>

      <!-- Background Nasheed / Instrumental Audio -->
      <audio id="nikahMusic" src="${esc(audioSrc)}" loop preload="none"></audio>
      <button class="nk-music-btn is-muted" id="nikahMusicBtn" type="button" aria-pressed="false" aria-label="Toggle music">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 18V5l12-2v13"/>
          <circle cx="6" cy="18" r="3"/>
          <circle cx="18" cy="16" r="3"/>
        </svg>
        <svg class="nk-music-slash" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="3" y1="3" x2="21" y2="21"/>
        </svg>
      </button>

      <main>
        <!-- PAGE 1: Sacred Bismillah Mehrab Arch & Scratch-to-Reveal Date -->
        <div class="nk-page" data-nk-page="1">
          <section class="nk-invitation" id="nkInvitation">
            <div class="nk-invitation__stage">
              <div class="nk-fanoos nk-fanoos--1">${getFanoosSvg('A1')}</div>
              <div class="nk-fanoos nk-fanoos--2">${getFanoosSvg('A2')}</div>
              <div class="nk-fanoos nk-fanoos--3">${getFanoosSvg('A3')}</div>

              <div class="nk-arch">
                <svg class="nk-arch__crown" viewBox="0 0 180 44" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
                  <path d="M12 36 C42 36, 62 12, 90 6 C118 12, 138 36, 168 36"/>
                  <polygon points="90,8 95,18 105,22 95,26 90,36 85,26 75,22 85,18" fill="currentColor" fill-opacity="0.25"/>
                  <circle cx="52" cy="24" r="2.2" fill="currentColor"/>
                  <circle cx="128" cy="24" r="2.2" fill="currentColor"/>
                </svg>

                <p class="nk-arabic-bismillah" lang="ar" dir="rtl">${esc(invocation)}</p>

                <p class="nk-ayah" lang="ar" dir="rtl">
                  <span>${esc(shlokaLine1)}</span><br/>
                  <span>${esc(shlokaLine2)}</span>
                </p>

                <p class="nk-blessing-en">${esc(blessingIntro)}</p>
                <p class="nk-kicker">${esc(invitationKicker)}</p>

                <svg class="nk-arch__divider" aria-hidden="true"><use href="#nk-arabesque"/></svg>

                <h2 class="nk-couple">
                  <span class="nk-person">
                    <span class="nk-person__name">${esc(groomName)}</span>
                    <span class="nk-person__parents">${esc(groomParents)}</span>
                  </span>
                  <span class="nk-couple__and" aria-hidden="true">&amp;</span>
                  <span class="nk-person">
                    <span class="nk-person__name">${esc(brideName)}</span>
                    <span class="nk-person__parents">${esc(brideParents)}</span>
                  </span>
                </h2>

                <svg class="nk-arch__divider" aria-hidden="true"><use href="#nk-arabesque"/></svg>

                <div class="nk-details">
                  <p class="nk-details__date">${esc(weddingDateDisplay)}</p>
                  <p class="nk-details__ceremony">${esc(ceremonyTitle)}</p>
                  <p class="nk-details__venue">${esc(venueName)}, ${esc(venueCity)}</p>
                </div>
              </div>
            </div>
          </section>

          <section class="nk-save-date" id="nkSaveDate" aria-labelledby="nkSaveTitle">
            <p class="nk-sec-kicker">Save the Date</p>
            <h2 class="nk-sec-title" id="nkSaveTitle">Scratch to Reveal</h2>
            <svg class="nk-sec-vine" aria-hidden="true"><use href="#nk-arabesque"/></svg>

            <div class="nk-medallion" id="nkScratchMedallion" tabindex="0" role="button" aria-label="Scratch the golden medallion to reveal the Nikah date">
              <svg class="nk-medallion__ground" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
                <use href="#nk-rubelhizb"/>
              </svg>

              <div class="nk-medallion__face">
                <p class="nk-medallion__prize">
                  <span class="nk-medallion__day">${esc(saveDateDay)}</span>
                  <span class="nk-medallion__num">${esc(saveDateNum)}</span>
                  <span class="nk-medallion__month">${esc(saveDateMonth)}</span>
                  <span class="nk-medallion__year">${esc(saveDateYear)}</span>
                </p>
                <canvas class="nk-medallion__foil" id="nkScratchCanvas" width="360" height="360" aria-hidden="true"></canvas>
              </div>

              <svg class="nk-medallion__edge" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
                <use href="#nk-rubelhizb"/>
                <circle cx="50" cy="50" r="35" stroke-dasharray="2 3" opacity="0.7"/>
              </svg>

              <svg class="nk-medallion__hand" id="nkScratchHand" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 14a8 8 0 0 1-8 8"/>
                <path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/>
                <path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"/>
                <path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"/>
                <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>
              </svg>

              <div class="nk-medallion__burst" id="nkScratchBurst" aria-hidden="true"></div>
            </div>

            <p class="nk-save-date__hint" id="nkScratchHint" aria-live="polite">Scratch the crescent star to reveal our Nikah date</p>

            <a class="nk-save-btn" id="nkSaveCalBtn" href="#" download="nikah-invitation.ics">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/>
                <path d="M3 9.5h18M8 2.5v4M16 2.5v4M9.5 15l2 2 3.5-3.5"/>
              </svg>
              <span>Save the Nikah Date</span>
            </a>
          </section>

          <div class="nk-page-actions">
            <button type="button" class="nk-next-btn" data-nk-next="2">Explore Ceremonies →</button>
          </div>
        </div>

        <!-- PAGE 2: Functions & Ceremonies -->
        <div class="nk-page" data-nk-page="2">
          <section class="nk-functions" id="nkFunctions" aria-labelledby="nkFunctionsTitle">
            <p class="nk-sec-kicker">Insha’Allah, Join Us For</p>
            <h2 class="nk-sec-title" id="nkFunctionsTitle">The Ceremonies</h2>
            <svg class="nk-sec-vine" aria-hidden="true"><use href="#nk-arabesque"/></svg>

            <div class="nk-functions__list">
              ${functionsList.map((fn) => `
                <article class="nk-fn-card" style="--accent:${esc(fn.accent || '#1f5a46')};">
                  <div class="nk-fn-card__badge">
                    ${fn.image && !fn.image.includes('shubhweds.in')
                      ? `<img src="${esc(fn.image)}" alt="${esc(fn.name)}" loading="lazy"/>`
                      : getCeremonySvg(fn.id || fn.name)}
                  </div>
                  <h3 class="nk-fn-card__name">${esc(fn.name)}</h3>
                  ${fn.subtitle ? `<p class="nk-fn-card__subtitle">${esc(fn.subtitle)}</p>` : ''}
                  <span class="nk-fn-card__divider" aria-hidden="true"></span>

                  <div class="nk-fn-card__meta">
                    <p class="nk-fn-card__line">
                      <svg class="nk-fn-icon" viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>
                      <span>${esc(fn.weekday ? `${fn.weekday}, ` : '')}${esc(fn.date)}</span>
                    </p>
                    <p class="nk-fn-card__line">
                      <svg class="nk-fn-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                      <span>${esc(fn.time)}</span>
                    </p>
                    <p class="nk-fn-card__line">
                      <svg class="nk-fn-icon" viewBox="0 0 24 24"><path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                      <span><strong>${esc(fn.venueName)}</strong></span>
                    </p>
                    <p class="nk-fn-card__address">${esc(fn.venueAddress)}</p>
                  </div>

                  ${fn.dressCode ? `<p class="nk-fn-card__dress">Attire: ${esc(fn.dressCode)}</p>` : ''}

                  <div>
                    <a class="nk-fn-btn" href="${esc(fn.mapUrl || mapUrl)}" target="_blank" rel="noopener noreferrer">
                      <svg class="nk-fn-icon" viewBox="0 0 24 24"><path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4Z"/><path d="M9 4v13.5M15 6.5V20"/></svg>
                      <span>View on Map</span>
                    </a>
                  </div>
                </article>
              `).join('')}
            </div>
          </section>

          <div class="nk-page-actions">
            <button type="button" class="nk-next-btn" data-nk-next="3">Countdown &amp; Moments →</button>
          </div>
        </div>

        <!-- PAGE 3: Countdown & Portraits Gallery -->
        <div class="nk-page" data-nk-page="3">
          <section class="nk-countdown" id="nkCountdown" aria-labelledby="nkCdTitle">
            <p class="nk-sec-kicker">Counting down to</p>
            <h2 class="nk-sec-title" id="nkCdTitle">Our Nikah Day</h2>

            <div class="nk-plaque">
              <ol class="nk-plaque__windows" role="timer" aria-live="off">
                <li class="nk-plaque__window">
                  <span class="nk-plaque__num" id="nkCdDays">00</span>
                  <span class="nk-plaque__label">Days</span>
                </li>
                <li class="nk-plaque__window">
                  <span class="nk-plaque__num" id="nkCdHours">00</span>
                  <span class="nk-plaque__label">Hours</span>
                </li>
                <li class="nk-plaque__window">
                  <span class="nk-plaque__num" id="nkCdMins">00</span>
                  <span class="nk-plaque__label">Mins</span>
                </li>
                <li class="nk-plaque__window">
                  <span class="nk-plaque__num" id="nkCdSecs">00</span>
                  <span class="nk-plaque__label">Secs</span>
                </li>
              </ol>
            </div>
            <p class="nk-countdown__note" id="nkCdNote">until we say &ldquo;Qubool Hai&rdquo;, Insha’Allah</p>
          </section>

          <section class="nk-gallery" id="nkGallery" aria-labelledby="nkGalleryTitle">
            <p class="nk-sec-kicker">With Gratitude</p>
            <h2 class="nk-sec-title" id="nkGalleryTitle">Our Moments</h2>

            <div class="nk-album">
              <div class="nk-album__viewer">
                <div class="nk-album__stage" id="nkAlbumStage" tabindex="0" role="button" aria-label="View portrait fullscreen">
                  <div class="nk-album__window">
                    <img class="nk-album__photo" id="nkAlbumPhoto" src="${esc(gallery[0]?.src || '/images/sunset.jpg')}" alt="${esc(gallery[0]?.caption || '')}" style="object-position:${esc(gallery[0]?.focus || '50% 35%')};" onerror="this.src='/images/sunset.jpg'"/>
                  </div>
                </div>
                <button class="nk-album__arrow nk-album__arrow--prev" id="nkAlbumPrev" type="button" aria-label="Previous portrait">
                  <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>
                </button>
                <button class="nk-album__arrow nk-album__arrow--next" id="nkAlbumNext" type="button" aria-label="Next portrait">
                  <svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>
                </button>
              </div>

              <p class="nk-album__caption" id="nkAlbumCaption" aria-live="polite">${esc(gallery[0]?.caption || '')}</p>

              <div class="nk-album__thumbs" id="nkAlbumThumbs">
                ${gallery.map((item, i) => `
                  <button class="nk-thumb ${i === 0 ? 'is-on' : ''}" data-idx="${i}" type="button" aria-label="Portrait ${i + 1}">
                    <img src="${esc(item.src)}" alt="${esc(item.caption || '')}" style="object-position:${esc(item.focus || '50% 35%')};" onerror="this.src='/images/sunset.jpg'"/>
                  </button>
                `).join('')}
              </div>
            </div>
          </section>

          <div class="nk-page-actions">
            <button type="button" class="nk-next-btn" data-nk-next="4">Continue to RSVP →</button>
          </div>
        </div>

        <!-- PAGE 4: RSVP -->
        <div class="nk-page" data-nk-page="4">
          <section class="nk-rsvp" id="nkRsvp" aria-labelledby="nkRsvpTitle">
            <p class="nk-sec-kicker">${esc(rsvpDeadline)}</p>
            <h2 class="nk-sec-title" id="nkRsvpTitle">Will You Grace Us?</h2>

            <div class="nk-rsvp__card">
              <form id="nkRsvpForm">
                <p class="nk-rsvp__intro">Your presence and duas would make our Nikah complete.</p>

                <div class="nk-rsvp__field">
                  <label class="nk-rsvp__label" for="nkRsvpName">Your Name</label>
                  <input class="nk-rsvp__input" id="nkRsvpName" type="text" placeholder="Full name" required/>
                </div>

                <div class="nk-rsvp__field">
                  <label class="nk-rsvp__label" for="nkRsvpPhone">Phone Number</label>
                  <input class="nk-rsvp__input" id="nkRsvpPhone" type="tel" placeholder="+91 98765 43210" required/>
                </div>

                <fieldset class="nk-rsvp__field">
                  <legend class="nk-rsvp__label">Will you be attending?</legend>
                  <div class="nk-rsvp__choices">
                    <button class="nk-rsvp__choice" id="nkRsvpAccept" type="button" aria-pressed="true">Insha’Allah, Attending</button>
                    <button class="nk-rsvp__choice" id="nkRsvpDecline" type="button" aria-pressed="false">Sending Duas Only</button>
                  </div>
                </fieldset>

                <div class="nk-rsvp__field" id="nkGuestsWrap">
                  <label class="nk-rsvp__label" for="nkRsvpGuests">Number of Guests</label>
                  <div class="nk-rsvp__stepper">
                    <button class="nk-rsvp__step" id="nkGuestMinus" type="button" aria-label="One fewer guest">&minus;</button>
                    <input class="nk-rsvp__input nk-rsvp__count" id="nkRsvpGuests" type="number" min="1" max="12" value="2"/>
                    <button class="nk-rsvp__step" id="nkGuestPlus" type="button" aria-label="One more guest">+</button>
                  </div>
                </div>

                <div class="nk-rsvp__field">
                  <label class="nk-rsvp__label" for="nkRsvpMsg">A Dua or Blessing for Us (Optional)</label>
                  <textarea class="nk-rsvp__input" id="nkRsvpMsg" rows="3" placeholder="Share your warm duas and wishes..."></textarea>
                </div>

                <button class="nk-rsvp__send" type="submit" id="nkRsvpSend">Send RSVP</button>
              </form>

              <div class="nk-rsvp__done" id="nkRsvpThanks" hidden>
                <h3 class="nk-rsvp__done-title">JazakAllah Khair, <span id="nkGuestName">friend</span>!</h3>
                <p class="nk-rsvp__done-note">Your seat is lovingly saved for ${esc(saveDateNum)} ${esc(saveDateMonth)} ${esc(saveDateYear)}, Insha’Allah.</p>
                <button class="nk-rsvp__again" id="nkRsvpAgain" type="button">Update My Reply</button>
              </div>

              <div class="nk-rsvp__done" id="nkRsvpRegrets" hidden>
                <h3 class="nk-rsvp__done-title">You will be missed, <span id="nkRegretName">friend</span></h3>
                <p class="nk-rsvp__done-note">JazakAllah Khair for your heartfelt duas. We will remember you fondly on our Nikah day.</p>
                <button class="nk-rsvp__again" id="nkRsvpAgainDecline" type="button">Update My Reply</button>
              </div>
            </div>
          </section>

          <div class="nk-page-actions">
            <button type="button" class="nk-next-btn" data-nk-next="5">Continue to Duas →</button>
          </div>
        </div>

        <!-- PAGE 5: Moonlit Mughal Courtyard Thank You & Send a Dua Lantern -->
        <div class="nk-page" data-nk-page="5">
          <section class="nk-thanks" id="nkThanks" aria-labelledby="nkThanksTitle">
            <svg class="nk-thanks__sky-svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path d="M580 78a42 42 0 1 0 32 70A34 34 0 1 1 580 78Z" fill="#f9eccb" opacity="0.28"/>
              <path d="M0 540 Q200 470 400 520 T800 500 L800 600 L0 600 Z" fill="#05130e" opacity="0.72"/>
              <path d="M350 530 C350 470, 380 440, 400 426 C420 440, 450 470, 450 530" stroke="#e5c67b" stroke-opacity="0.22" stroke-width="2" fill="none"/>
            </svg>

            <div class="nk-thanks__words">
              <p class="nk-thanks__kicker">With Gratitude &amp; Duas</p>
              <h2 class="nk-thanks__title" id="nkThanksTitle">JazakAllah Khair</h2>
              <p class="nk-thanks__arabic" lang="ar" dir="rtl">بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا</p>
              <p class="nk-thanks__message">${esc(thanksMessage)}</p>

              <p class="nk-thanks__sign">
                <span class="nk-thanks__names">${esc(groomName)} &amp; ${esc(brideName)}</span>
                <span class="nk-thanks__families">&amp; ${esc(familiesLine)}</span>
              </p>

              <p class="nk-thanks__tag">${esc(hashtag)}</p>
            </div>

            <div class="nk-petals" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
            <div class="nk-motes" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
          </section>

          <footer class="nk-foot">
            <p class="nk-foot__kicker">Send a Blessing &amp; Dua</p>
            <button class="nk-foot__send" id="nkBtnSendDua" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3 5v10l-3 4-3-4V7l3-5z"/>
                <circle cx="12" cy="12" r="2" fill="#e5c67b"/>
              </svg>
              <span>Release a Dua Lantern</span>
            </button>
            <p class="nk-foot__note" id="nkFootNote" aria-live="polite">Tap to send a glowing lantern &amp; prayer skyward.</p>

            <p class="nk-foot__when">${esc(weddingDateDisplay)} · ${esc(venueName)}, ${esc(venueCity)}</p>

            <div class="nk-page-actions" style="padding-top:16px; padding-bottom:10px;">
              <button type="button" class="nk-next-btn nk-next-btn--light" id="nkReplayBtn">↺ Replay Invitation</button>
            </div>
            <div class="nk-foot__flight" id="nkFootFlight" aria-hidden="true"></div>
          </footer>
        </div>
      </main>

      <!-- Fullscreen Gallery Lightbox -->
      <div class="nk-lightbox" id="nkLightbox" aria-hidden="true">
        <button class="nk-lightbox__close" id="nkLbClose" type="button" aria-label="Close">✕</button>
        <button class="nk-lightbox__nav nk-lightbox__prev" id="nkLbPrev" type="button" aria-label="Previous">❮</button>
        <button class="nk-lightbox__nav nk-lightbox__next" id="nkLbNext" type="button" aria-label="Next">❯</button>
        <div>
          <img class="nk-lightbox__img" id="nkLbImg" src="" alt=""/>
          <p class="nk-lightbox__caption" id="nkLbCap"></p>
        </div>
      </div>
    </div>
  `;

  // ============================================================================
  // Interactive Controller
  // ============================================================================
  const root = container.querySelector('.nikah-site');
  const introEl = root.querySelector('#nikahIntro');
  const sealBtn = root.querySelector('#nikahSealBtn');
  const skipBtn = root.querySelector('#nikahSkipBtn');
  const openBtn = root.querySelector('#nikahOpenBtn');
  const musicAudio = root.querySelector('#nikahMusic');
  const musicBtn = root.querySelector('#nikahMusicBtn');
  const scrollRoot = container.closest('.preview-frame-container') || null;
  let isMusicPlaying = false;
  let doorOpened = isEditorMode;

  // Continuous 3D Noor & Emerald Courtyard Backdrop
  const host3d = root.querySelector('#nikah3dHost');
  const backdrop3d = mountContinuous3DBackdrop(host3d, {
    alpha: true,
    isDark: false,
    bgHex: 0xf6ede0,
    fogHex: 0xf6ede0,
    fogDensity: 0.022,
    keyHex: 0xffe4b2,
    fillHex: 0x154233,
    particleHex: 0xc89b3c,
    accentHex: 0x8c3b4a,
    particleCount: 165,
    particleSize: 0.36,
    particleOpacity: 0.72,
    orbRadius: 3.3,
    orbOpacity: 0.18
  });

  const stagePalettes = [
    { keyHex: 0xffe4b2, fillHex: 0x0e3024, particleHex: 0xe5c67b, accentHex: 0x3d7a63 },
    { keyHex: 0xffe9c2, fillHex: 0x1f5a46, particleHex: 0xc89b3c, accentHex: 0x8c3b4a },
    { keyHex: 0xffe2ad, fillHex: 0x172b42, particleHex: 0xe5c67b, accentHex: 0x8c3b4a },
    { keyHex: 0xffe8c2, fillHex: 0x154233, particleHex: 0xd99b26, accentHex: 0x8f6c2a },
    { keyHex: 0xffedd1, fillHex: 0x1f5a46, particleHex: 0xe5c67b, accentHex: 0x8c3b4a },
    { keyHex: 0xffdf9e, fillHex: 0x092119, particleHex: 0xf9eccb, accentHex: 0x3d7a63 }
  ];

  function updateVh() {
    const vh = window.innerHeight * 0.01;
    root.style.setProperty('--vh', `${vh}px`);
  }
  updateVh();
  window.addEventListener('resize', updateVh);

  function toggleMusic(forcePlay) {
    if (!musicAudio) return;
    const play = forcePlay !== undefined ? forcePlay : !isMusicPlaying;
    if (play) {
      musicAudio.volume = 0.8;
      musicAudio.play().then(() => {
        isMusicPlaying = true;
        musicBtn?.classList.remove('is-muted');
        musicBtn?.setAttribute('aria-pressed', 'true');
      }).catch(() => {});
    } else {
      musicAudio.pause();
      isMusicPlaying = false;
      musicBtn?.classList.add('is-muted');
      musicBtn?.setAttribute('aria-pressed', 'false');
    }
  }
  musicBtn?.addEventListener('click', () => toggleMusic());

  function openMashrabiyaDoors() {
    if (doorOpened) return;
    doorOpened = true;
    introEl.classList.add('is-opening');
    musicBtn?.classList.add('is-shown');
    backdrop3d?.triggerPulse(1.1);
    backdrop3d?.setPalette(stagePalettes[1]);
    if (!isEditorMode) toggleMusic(true);

    setTimeout(() => {
      introEl.classList.add('is-opened');
      if (skipBtn) skipBtn.style.display = 'none';
    }, 650);
  }

  sealBtn?.addEventListener('click', openMashrabiyaDoors);
  root.querySelector('#nikahDoors')?.addEventListener('click', openMashrabiyaDoors);

  if (isEditorMode) {
    musicBtn?.classList.add('is-shown');
  }

  // Multi-page transitions
  const pages = Array.from(root.querySelectorAll('[data-nk-page]'));
  let currentPage = 0;
  let transitioning = false;

  function getPageEl(num) {
    return pages.find((p) => Number(p.getAttribute('data-nk-page')) === Number(num)) || null;
  }

  function goToPage(nextNum, allowReplay = false) {
    const target = Number(nextNum);
    const nextEl = getPageEl(target);
    const prevEl = getPageEl(currentPage);
    if (!nextEl || transitioning || target === currentPage) return;
    if (!allowReplay && target < currentPage) return;

    transitioning = true;
    currentPage = target;

    backdrop3d?.setChapter(target, {
      x: target % 2 === 0 ? 0.35 : -0.35,
      y: 0.3 + target * 0.1,
      z: 11.8 - target * 0.45,
      lookY: 0.1
    });
    backdrop3d?.setPalette(stagePalettes[target] || stagePalettes[0]);
    backdrop3d?.triggerPulse(1.05);

    gsap.to(prevEl, {
      opacity: 0,
      y: allowReplay ? 18 : -22,
      scale: 0.97,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        if (prevEl === introEl) introEl.style.display = 'none';
        else prevEl.classList.remove('is-active-page');
        prevEl.style.opacity = '';
        prevEl.style.transform = '';

        if (nextEl === introEl) introEl.style.display = '';
        else nextEl.classList.add('is-active-page');

        if (scrollRoot) scrollRoot.scrollTop = 0;
        else window.scrollTo({ top: 0 });

        gsap.fromTo(
          nextEl,
          { opacity: 0, y: allowReplay ? -16 : 26, scale: 1.015 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.48,
            ease: 'power3.out',
            onComplete: () => {
              transitioning = false;
            }
          }
        );
      }
    });
  }

  openBtn?.addEventListener('click', () => {
    if (!isEditorMode && !isMusicPlaying) toggleMusic(true);
    musicBtn?.classList.add('is-shown');
    goToPage(1);
  });

  skipBtn?.addEventListener('click', () => {
    openMashrabiyaDoors();
    musicBtn?.classList.add('is-shown');
    goToPage(1);
  });

  root.querySelectorAll('[data-nk-next]').forEach((btn) => {
    btn.addEventListener('click', () => goToPage(Number(btn.getAttribute('data-nk-next'))));
  });

  root.querySelector('#nkReplayBtn')?.addEventListener('click', () => {
    if (!isEditorMode) {
      doorOpened = false;
      introEl.classList.remove('is-opening', 'is-opened');
      if (skipBtn) skipBtn.style.display = '';
    }
    goToPage(0, true);
  });

  // Calendar .ics download
  const calBtn = root.querySelector('#nkSaveCalBtn');
  if (calBtn) {
    const startDt = new Date(weddingDateStr);
    const validStart = Number.isNaN(startDt.getTime()) ? new Date('2027-02-21T19:00:00') : startDt;
    const validEnd = new Date(validStart.getTime() + 4 * 60 * 60 * 1000);
    const fmtIcs = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CelebrationStudio//NikahInvitation//EN',
      'BEGIN:VEVENT',
      `UID:${fmtIcs(validStart)}-nikah@celebrationstudio`,
      `DTSTAMP:${fmtIcs(new Date())}`,
      `DTSTART:${fmtIcs(validStart)}`,
      `DTEND:${fmtIcs(validEnd)}`,
      `SUMMARY:${groomName} & ${brideName} — ${ceremonyTitle}`,
      `LOCATION:${venueName}, ${venueAddress || venueCity}`,
      `DESCRIPTION:We request the honour of your presence and duas at the Nikah of ${groomName} & ${brideName}.`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    calBtn.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    calBtn.download = `${groomName.toLowerCase().replace(/\s+/g, '-')}-${brideName.toLowerCase().replace(/\s+/g, '-')}-nikah.ics`;
  }

  // Scratch-to-Reveal 8-pointed Rub el Hizb Medallion
  const scratchCanvas = root.querySelector('#nkScratchCanvas');
  const scratchHint = root.querySelector('#nkScratchHint');
  const scratchHand = root.querySelector('#nkScratchHand');
  const scratchBurst = root.querySelector('#nkScratchBurst');
  let isScratching = false;
  let isRevealed = false;

  if (scratchCanvas) {
    const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
    const w = scratchCanvas.width;
    const h = scratchCanvas.height;

    const clipRubElHizb = () => {
      const s = w * 0.64;
      ctx.beginPath();
      ctx.rect((w - s) / 2, (h - s) / 2, s, s);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI / 4);
      ctx.rect(-s / 2, -s / 2, s, s);
      ctx.restore();
    };

    const drawFoil = () => {
      ctx.save();
      clipRubElHizb();
      ctx.clip();

      const grad = ctx.createRadialGradient(w * 0.4, h * 0.35, 10, w * 0.5, h * 0.5, w * 0.55);
      grad.addColorStop(0, '#f3d991');
      grad.addColorStop(0.42, '#c89b3c');
      grad.addColorStop(0.78, '#1f5a46');
      grad.addColorStop(1, '#0e3024');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Gold shimmer flecks
      const count = Math.round((w * h) / 110);
      for (let i = 0; i < count; i++) {
        const r = Math.random();
        ctx.fillStyle = r < 0.6
          ? `rgba(255, 248, 224, ${0.22 + Math.random() * 0.55})`
          : `rgba(229, 198, 123, ${0.3 + Math.random() * 0.5})`;
        const sz = 0.8 + Math.random() * 1.4;
        ctx.fillRect(Math.random() * w, Math.random() * h, sz, sz);
      }

      // Cross stars
      ctx.fillStyle = 'rgba(255, 250, 232, 0.92)';
      for (let i = 0; i < 20; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        const arm = 2 + Math.random() * 4;
        ctx.fillRect(sx - arm, sy - 0.6, arm * 2, 1.2);
        ctx.fillRect(sx - 0.6, sy - arm, 1.2, arm * 2);
      }
      ctx.restore();
    };
    drawFoil();

    const triggerBurst = () => {
      if (!scratchBurst) return;
      const colors = ['#e5c67b', '#c89b3c', '#1f5a46', '#f9eccb', '#8c3b4a'];
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
        const dist = 95 + Math.random() * 85;
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 100 100');
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        poly.setAttribute('points', '50,5 62,38 95,50 62,62 50,95 38,62 5,50 38,38');
        poly.setAttribute('fill', colors[i % colors.length]);
        svg.appendChild(poly);
        svg.style.setProperty('--s', `${12 + Math.round(Math.random() * 14)}px`);
        svg.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
        svg.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
        svg.style.setProperty('--r', `${Math.round((Math.random() - 0.5) * 90)}deg`);
        svg.style.setProperty('--w', `${Math.round(Math.random() * 150)}ms`);
        scratchBurst.appendChild(svg);
      }
      setTimeout(() => { scratchBurst.textContent = ''; }, 1800);
    };

    const revealMedallion = () => {
      if (isRevealed) return;
      isRevealed = true;
      if (scratchHint) {
        scratchHint.textContent = 'Masha’Allah — we cannot wait to welcome you!';
        scratchHint.style.color = '#154233';
      }
      triggerBurst();
      scratchCanvas.style.transition = 'opacity 0.65s ease';
      scratchCanvas.style.opacity = '0';
      setTimeout(() => scratchCanvas.remove(), 680);
    };

    const checkProgress = () => {
      if (isRevealed) return;
      const img = ctx.getImageData(0, 0, w, h).data;
      let cleared = 0;
      const step = 12;
      const total = img.length / 4;
      for (let i = 3; i < img.length; i += 4 * step) {
        if (img[i] === 0) cleared += step;
      }
      if ((cleared / total) * 100 > 55) {
        revealMedallion();
      }
    };

    const scratchAt = (x, y) => {
      if (isRevealed) return;
      if (scratchHand && !scratchHand.hidden) scratchHand.hidden = true;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();
      checkProgress();
    };

    const getCoords = (e) => {
      const rect = scratchCanvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (cx - rect.left) * (w / rect.width),
        y: (cy - rect.top) * (h / rect.height)
      };
    };

    const onMouseMove = (e) => {
      if (!isScratching) return;
      const c = getCoords(e);
      scratchAt(c.x, c.y);
    };
    const onMouseUp = () => { isScratching = false; };

    scratchCanvas.addEventListener('mousedown', (e) => {
      isScratching = true;
      const c = getCoords(e);
      scratchAt(c.x, c.y);
    });
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    scratchCanvas.addEventListener('touchstart', (e) => {
      isScratching = true;
      const c = getCoords(e);
      scratchAt(c.x, c.y);
    }, { passive: true });
    scratchCanvas.addEventListener('touchmove', (e) => {
      if (!isScratching) return;
      const c = getCoords(e);
      scratchAt(c.x, c.y);
    }, { passive: true });
    scratchCanvas.addEventListener('touchend', () => { isScratching = false; });

    root.querySelector('#nkScratchMedallion')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        revealMedallion();
      }
    });

    container._nkScratchCleanup = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }

  // Countdown Timer
  const cdDays = root.querySelector('#nkCdDays');
  const cdHours = root.querySelector('#nkCdHours');
  const cdMins = root.querySelector('#nkCdMins');
  const cdSecs = root.querySelector('#nkCdSecs');
  const cdNote = root.querySelector('#nkCdNote');
  const targetTs = new Date(weddingDateStr).getTime();

  function updateCountdown() {
    const diff = targetTs - Date.now();
    if (!Number.isFinite(diff) || diff <= 0) {
      if (cdDays) cdDays.textContent = '00';
      if (cdHours) cdHours.textContent = '00';
      if (cdMins) cdMins.textContent = '00';
      if (cdSecs) cdSecs.textContent = '00';
      if (cdNote) cdNote.textContent = 'Nikah Mubarak! The celebrations have begun ✨';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);
    if (cdDays) cdDays.textContent = String(d).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(h).padStart(2, '0');
    if (cdMins) cdMins.textContent = String(m).padStart(2, '0');
    if (cdSecs) cdSecs.textContent = String(s).padStart(2, '0');
  }
  updateCountdown();
  const cdInterval = setInterval(updateCountdown, 1000);

  // Gallery & Lightbox
  const albumPhoto = root.querySelector('#nkAlbumPhoto');
  const albumCap = root.querySelector('#nkAlbumCaption');
  const thumbs = root.querySelectorAll('.nk-thumb');
  const lb = root.querySelector('#nkLightbox');
  const lbImg = root.querySelector('#nkLbImg');
  const lbCap = root.querySelector('#nkLbCap');
  let photoIdx = 0;

  function setPhoto(idx) {
    photoIdx = (idx + gallery.length) % gallery.length;
    const item = gallery[photoIdx];
    if (albumPhoto) {
      albumPhoto.src = item.src;
      albumPhoto.alt = item.caption || '';
      albumPhoto.style.objectPosition = item.focus || '50% 35%';
    }
    if (albumCap) albumCap.textContent = item.caption || '';
    thumbs.forEach((t, i) => t.classList.toggle('is-on', i === photoIdx));
  }

  let galleryTimer = setInterval(() => setPhoto(photoIdx + 1), 5500);
  const resetGalleryTimer = () => {
    clearInterval(galleryTimer);
    galleryTimer = setInterval(() => setPhoto(photoIdx + 1), 5500);
  };

  root.querySelector('#nkAlbumPrev')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPhoto(photoIdx - 1);
    resetGalleryTimer();
  });
  root.querySelector('#nkAlbumNext')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPhoto(photoIdx + 1);
    resetGalleryTimer();
  });
  thumbs.forEach((t) => {
    t.addEventListener('click', () => {
      setPhoto(Number(t.getAttribute('data-idx') || 0));
      resetGalleryTimer();
    });
  });

  function openLb(idx) {
    photoIdx = (idx + gallery.length) % gallery.length;
    const item = gallery[photoIdx];
    if (lbImg) lbImg.src = item.src;
    if (lbCap) lbCap.textContent = item.caption || '';
    lb?.classList.add('is-open');
    lb?.setAttribute('aria-hidden', 'false');
  }
  function closeLb() {
    lb?.classList.remove('is-open');
    lb?.setAttribute('aria-hidden', 'true');
  }

  root.querySelector('#nkAlbumStage')?.addEventListener('click', () => openLb(photoIdx));
  root.querySelector('#nkLbClose')?.addEventListener('click', closeLb);
  root.querySelector('#nkLbPrev')?.addEventListener('click', (e) => { e.stopPropagation(); openLb(photoIdx - 1); });
  root.querySelector('#nkLbNext')?.addEventListener('click', (e) => { e.stopPropagation(); openLb(photoIdx + 1); });
  lb?.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });

  // RSVP Controller
  const rsvpForm = root.querySelector('#nkRsvpForm');
  const rsvpAccept = root.querySelector('#nkRsvpAccept');
  const rsvpDecline = root.querySelector('#nkRsvpDecline');
  const guestsWrap = root.querySelector('#nkGuestsWrap');
  const guestsInput = root.querySelector('#nkRsvpGuests');
  const rsvpSend = root.querySelector('#nkRsvpSend');
  const rsvpThanks = root.querySelector('#nkRsvpThanks');
  const rsvpRegrets = root.querySelector('#nkRsvpRegrets');
  let isAttending = true;

  function setAttending(val) {
    isAttending = val;
    rsvpAccept?.setAttribute('aria-pressed', val ? 'true' : 'false');
    rsvpDecline?.setAttribute('aria-pressed', val ? 'false' : 'true');
    if (guestsWrap) guestsWrap.hidden = !val;
    if (rsvpSend) rsvpSend.textContent = val ? 'Send RSVP' : 'Send Warm Duas';
  }

  rsvpAccept?.addEventListener('click', () => setAttending(true));
  rsvpDecline?.addEventListener('click', () => setAttending(false));
  root.querySelector('#nkGuestMinus')?.addEventListener('click', () => {
    if (guestsInput) guestsInput.value = String(Math.max(1, (parseInt(guestsInput.value, 10) || 1) - 1));
  });
  root.querySelector('#nkGuestPlus')?.addEventListener('click', () => {
    if (guestsInput) guestsInput.value = String(Math.min(12, (parseInt(guestsInput.value, 10) || 1) + 1));
  });

  rsvpForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = root.querySelector('#nkRsvpName')?.value.trim() || 'Friend';
    const phone = root.querySelector('#nkRsvpPhone')?.value.trim() || '';
    const guestsCount = isAttending ? (parseInt(guestsInput?.value || '1', 10) || 1) : 0;
    const message = root.querySelector('#nkRsvpMsg')?.value.trim() || '';
    const firstName = fullName.split(' ')[0] || 'Friend';

    try {
      const key = 'nikah_wedding_rsvps';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.push({ fullName, phone, attending: isAttending, guestsCount, message, submittedAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {}

    rsvpForm.hidden = true;
    if (isAttending) {
      const nameSpan = root.querySelector('#nkGuestName');
      if (nameSpan) nameSpan.textContent = firstName;
      if (rsvpThanks) rsvpThanks.hidden = false;
    } else {
      const regSpan = root.querySelector('#nkRegretName');
      if (regSpan) regSpan.textContent = firstName;
      if (rsvpRegrets) rsvpRegrets.hidden = false;
    }
  });

  const resetRsvp = () => {
    if (rsvpThanks) rsvpThanks.hidden = true;
    if (rsvpRegrets) rsvpRegrets.hidden = true;
    if (rsvpForm) rsvpForm.hidden = false;
  };
  root.querySelector('#nkRsvpAgain')?.addEventListener('click', resetRsvp);
  root.querySelector('#nkRsvpAgainDecline')?.addEventListener('click', resetRsvp);

  // Send a Dua Lantern Release
  const btnSendDua = root.querySelector('#nkBtnSendDua');
  const footNote = root.querySelector('#nkFootNote');
  const footFlight = root.querySelector('#nkFootFlight');
  let duaIdx = 0;
  let duaTimer = null;

  btnSendDua?.addEventListener('click', () => {
    const quote = blessings[duaIdx % blessings.length];
    duaIdx++;
    clearTimeout(duaTimer);
    if (footNote) {
      footNote.classList.add('is-hidden');
      duaTimer = setTimeout(() => {
        footNote.textContent = `“${quote}”`;
        footNote.classList.remove('is-hidden');
      }, 220);
    }

    if (footFlight && btnSendDua) {
      const rect = btnSendDua.getBoundingClientRect();
      const startX = rect.left + rect.width / 2;
      const startY = rect.top;

      const lantern = document.createElement('div');
      lantern.style.cssText = `
        position: fixed;
        left: ${startX - 18}px;
        top: ${startY - 12}px;
        width: 36px;
        height: 60px;
        pointer-events: none;
        transition: transform 3.8s cubic-bezier(0.28, 0.12, 0.4, 1), opacity 3.8s ease;
      `;
      lantern.innerHTML = `
        <svg viewBox="0 0 40 66" fill="none" aria-hidden="true">
          <path d="M20 4 L34 22 L29 52 L20 60 L11 52 L6 22 Z" fill="#e5c67b" fill-opacity="0.88" stroke="#fff6cf" stroke-width="1.5"/>
          <circle cx="20" cy="34" r="7" fill="#fffbe6"/>
        </svg>
      `;
      footFlight.appendChild(lantern);

      requestAnimationFrame(() => {
        const dx = (Math.random() - 0.5) * window.innerWidth * 0.45;
        const dy = -window.innerHeight - 100;
        lantern.style.transform = `translate(${dx}px, ${dy}px) scale(0.55) rotate(${(Math.random() - 0.5) * 18}deg)`;
        lantern.style.opacity = '0';
      });
      setTimeout(() => lantern.remove(), 3900);
    }
  });

  // Cleanup
  container._cleanup = () => {
    clearInterval(cdInterval);
    clearInterval(galleryTimer);
    clearTimeout(duaTimer);
    container._nkScratchCleanup?.();
    backdrop3d?.destroy();
    if (musicAudio) {
      musicAudio.pause();
      musicAudio.src = '';
    }
    window.removeEventListener('resize', updateVh);
  };
}
