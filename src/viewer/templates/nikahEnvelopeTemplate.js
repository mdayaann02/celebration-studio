// src/viewer/templates/nikahEnvelopeTemplate.js — Royal Envelope Nikah Invitation (Navy Wax-Seal & Sunlit Florals)

import './nikahEnvelope.css';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url, fallback) {
  const raw = String(url ?? '').trim();
  if (!raw) return fallback;
  if (raw.startsWith('/') || raw.startsWith('blob:') || raw.startsWith('data:audio/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return raw;
  } catch {
    // ignore invalid URL
  }
  return fallback;
}

function getOrdinal(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const mod10 = n % 10;
  if (mod10 === 1) return `${n}st`;
  if (mod10 === 2) return `${n}nd`;
  if (mod10 === 3) return `${n}rd`;
  return `${n}th`;
}

function resolveCoupleNames(data) {
  let wifeName = String(data.wifeName || data.brideName || 'Wife').trim() || 'Wife';
  let husbandName = String(data.husbandName || data.groomName || 'Husband').trim() || 'Husband';

  const rec = String(data.recipientName || '').trim();
  if (
    wifeName === 'Wife' &&
    husbandName === 'Husband' &&
    rec &&
    rec !== 'Wife & Husband' &&
    rec !== 'Husband & Wife' &&
    rec !== 'Your Beloved' &&
    rec !== 'Someone Special' &&
    rec !== 'You & Your Beloved'
  ) {
    const parts = rec.split(/\s*(?:&|and|\+)\s*/i).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      wifeName = parts[0];
      husbandName = parts[1];
    }
  }
  return { wifeName, husbandName };
}

function resolveDateMeta(rawEventDate, data) {
  const fallbackIso = '2027-02-21T12:00:00+05:30';
  const parsed = new Date(rawEventDate || fallbackIso);
  const dt = Number.isNaN(parsed.getTime()) ? new Date(fallbackIso) : parsed;

  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const weekday = data.saveDateDay || weekdays[dt.getDay()];
  const dayNum = data.saveDateNum || String(dt.getDate());
  const monthName = data.saveDateMonth || months[dt.getMonth()];
  const yearNum = data.saveDateYear || String(dt.getFullYear());

  const dateLine = data.weddingDateDisplay || `${weekday}, ${dayNum} ${monthName} ${yearNum}`;
  const numericDay = Number.parseInt(dayNum, 10);
  const ordinalDay = Number.isFinite(numericDay) ? getOrdinal(numericDay) : dayNum;
  const dateLineOrdinal = data.weddingDayHeading || `${weekday}, ${ordinalDay} ${monthName} ${yearNum}`;
  const shortDate = `${shortDays[dt.getDay()]}, ${dt.getDate()} ${shortMonths[dt.getMonth()]} ${dt.getFullYear()}`;

  const pad2 = (n) => String(n).padStart(2, '0');
  const y = dt.getFullYear();
  const m = pad2(dt.getMonth() + 1);
  const d = pad2(dt.getDate());
  const nextDt = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1);
  const ny = nextDt.getFullYear();
  const nm = pad2(nextDt.getMonth() + 1);
  const nd = pad2(nextDt.getDate());

  return {
    targetMs: dt.getTime(),
    weekday,
    dayNum,
    monthYear: `${monthName} ${yearNum}`,
    dateLine,
    dateLineOrdinal,
    shortDate,
    gcalDates: `${y}${m}${d}/${ny}${nm}${nd}`,
    outlookStart: `${y}-${m}-${d}`,
    outlookEnd: `${ny}-${nm}-${nd}`,
    icsStart: `${y}${m}${d}`,
    icsEnd: `${ny}${nm}${nd}`
  };
}

export function renderNikahEnvelopeTemplate(container, data = {}, isMakerReview = false) {
  if (!container) return;

  if (container._cleanup) {
    try {
      container._cleanup();
    } catch {
      // ignore previous cleanup error
    }
    container._cleanup = null;
  }

  const isEditorMode = Boolean(container.closest('.preview-frame-container'));
  const { wifeName, husbandName } = resolveCoupleNames(data);
  const coupleDisplay = `${wifeName} & ${husbandName}`;

  const wifeParents = data.wifeParents ?? data.brideParents ?? "D/o Wife's Parents";
  const husbandParents = data.husbandParents ?? data.groomParents ?? "S/o Husband's Parents";

  const invocation = data.invocation || 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  const bismillahTranslation = data.bismillahTranslation || 'In the name of Allah, the Most Gracious, the Most Merciful';
  const invitationKicker = data.invitationKicker || 'Joyfully invite you\nto their wedding';

  const dateMeta = resolveDateMeta(data.eventDate, data);

  const venueName = data.venueName || 'Adyar Gardens';
  const venueCity = data.venueCity || 'Mangaluru, Karnataka';
  const venueShortLine = data.venueShortLine || `${venueName}, ${venueCity.split(',')[0].trim()}`;
  const defaultMapUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${venueName} ${venueCity}`)}`;
  const mapUrl = safeUrl(data.mapUrl, defaultMapUrl);

  const audioSrc = safeUrl(data.audioSrc, '/audio/royal_envelope_bgm.mp3');

  const rawEvents = Array.isArray(data.events) && data.events.length > 0
    ? data.events
    : [
        {
          kicker: 'The Ceremony',
          title: 'Nikah',
          description: 'Join us as {{COUPLE}} begin their life together, in the presence of family and friends and with the blessings of Allah.',
          location: venueShortLine
        },
        {
          kicker: 'Followed by',
          title: 'Wedding Lunch',
          description: 'Please stay and share a warm, festive lunch with us after the Nikah as we celebrate together.',
          location: venueShortLine
        },
        {
          kicker: 'Your Presence',
          title: 'Blessings & Duas',
          description: 'Your presence and heartfelt duas are the most precious gift we could ask for.',
          location: ''
        }
      ];

  const events = rawEvents.map((ev) => ({
    kicker: ev.kicker || '',
    title: ev.title || '',
    description: String(ev.description || '').replace(/\{\{COUPLE\}\}/g, coupleDisplay),
    location: ev.location || ''
  }));

  const duaArabic = data.duaArabic || 'بَارَكَ ٱللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ';
  const duaTranslation = data.duaTranslation || 'May Allah bless you both, shower His blessings upon you, and unite you in goodness.';
  const closingKicker = data.closingKicker || 'With the blessings of Allah';

  const kickerHtml = esc(invitationKicker).replace(/\n/g, '<br>');

  container.innerHTML = `
    <div class="ne-site ${isEditorMode ? '' : 'is-pre'}" id="neSiteRoot">
      <audio id="neBgm" loop preload="auto" src="${esc(audioSrc)}"></audio>
      <div class="ne-bg" aria-hidden="true"></div>

      <div class="ne-env" id="neEnv" ${isEditorMode ? 'style="display:none;"' : ''}>
        <div class="ne-stage" id="neStage">
          <div class="ne-bodyl"></div>
          <div class="ne-liner"></div>
          <div class="ne-fw">
            <div class="ne-flap">
              <div class="ne-ff"></div>
              <div class="ne-fb"></div>
            </div>
          </div>
        </div>
        <div class="ne-wash"></div>
        <button class="ne-hot" id="neHot" type="button" aria-label="Open invitation"></button>
        <div class="ne-hint ne-sm" id="neHint">Tap the seal to open</div>
      </div>

      ${isEditorMode ? '<button class="ne-replay-seal-btn" id="neReplaySealBtn" type="button">Replay Seal</button>' : ''}

      <div class="ne-scroll" id="neScroll">
        <div class="ne-wrap">
          <section id="neHero">
            <img class="ne-ch ${isEditorMode ? 'in' : ''}" id="neCh" alt="" src="/images/nikah-envelope/chandelier.webp" />
            <div class="ne-bis ne-rv ${isEditorMode ? 'in' : ''}">
              <p class="ne-ar" lang="ar" dir="rtl">${esc(invocation)}</p>
              <p class="ne-tr">${esc(bismillahTranslation)}</p>
            </div>
            <p class="ne-sm ne-rv ${isEditorMode ? 'in' : ''}" style="font-size:9px;margin-top:6px">${kickerHtml}</p>
            <div style="margin-top:22px">
              <h1 class="ne-rv ${isEditorMode ? 'in' : ''}">${esc(wifeName)}</h1>
              <p class="ne-par ne-rv ${isEditorMode ? 'in' : ''}">${esc(wifeParents)}</p>
              <div class="ne-amp ne-rv ${isEditorMode ? 'in' : ''}">&amp;</div>
              <h1 class="ne-rv ${isEditorMode ? 'in' : ''}">${esc(husbandName)}</h1>
              <p class="ne-par ne-rv ${isEditorMode ? 'in' : ''}">${esc(husbandParents)}</p>
            </div>
            <img class="ne-tb ${isEditorMode ? 'in' : ''}" id="neTb" alt="" src="/images/nikah-envelope/table_floral.webp" />
          </section>

          <section id="neDate">
            <div class="ne-cbox ne-rv ${isEditorMode ? 'in' : ''}">
              <p class="ne-sm" style="font-size:9px;color:#5b6676">Save the date</p>
              <p class="ne-dd" style="margin-top:18px">${esc(dateMeta.weekday)}</p>
              <p class="ne-dn">${esc(dateMeta.dayNum)}</p>
              <p class="ne-dm">${esc(dateMeta.monthYear)}</p>
              <div class="ne-div"><i></i><b></b><i></i></div>
              <p class="ne-sm" style="margin:0">${esc(venueShortLine)}</p>
            </div>
          </section>

          <section id="neCount">
            <div class="ne-cbox ne-rv ${isEditorMode ? 'in' : ''}">
              <p class="ne-sm" style="font-size:9px;color:#566070">Counting down to the day</p>
              <div class="ne-div"><i></i><b></b><i></i></div>
              <div class="ne-clk">
                <div><span id="neD">0</span><em>days</em></div><u>:</u>
                <div><span id="neH">00</span><em>hours</em></div><u>:</u>
                <div><span id="neM">00</span><em>minutes</em></div><u>:</u>
                <div><span id="neS">00</span><em>seconds</em></div>
              </div>
            </div>
          </section>

          <section id="neVenue">
            <h2 class="ne-rv ${isEditorMode ? 'in' : ''}">The Venue</h2>
            <div class="ne-pin ne-rv ${isEditorMode ? 'in' : ''}">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#f6f0e0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/>
                <circle cx="12" cy="9.5" r="2.6"/>
              </svg>
            </div>
            <div class="ne-vcard ne-rv ${isEditorMode ? 'in' : ''}">
              <div class="ne-vname">${esc(venueName)}</div>
              <p class="ne-sm" style="margin-top:4px">${esc(venueCity)}</p>
              <div class="ne-div"><i></i><b></b><i></i></div>
              <p class="ne-vwhen">${esc(dateMeta.dateLine)}</p>
              <div class="ne-vbtns">
                <a class="ne-vb pri" target="_blank" rel="noopener noreferrer" href="${esc(mapUrl)}">
                  <span class="ne-ic">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#f6f3ec" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/>
                      <circle cx="12" cy="9.5" r="2.5"/>
                    </svg>
                  </span>
                  <span class="ne-tx">Get Directions</span>
                  <svg class="ne-ar2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f6f3ec" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6"/>
                  </svg>
                </a>
                <button class="ne-vb sec" id="neCalBtn" type="button">
                  <span class="ne-ic">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#172a55" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/>
                      <path d="M3.5 10h17M8 3v4M16 3v4"/>
                      <path d="M12 17.2s-3-1.9-3-3.7a1.7 1.7 0 013-.9 1.7 1.7 0 013 .9c0 1.800-3 3.7-3 3.7z" fill="#172a55" stroke="none"/>
                    </svg>
                  </span>
                  <span class="ne-tx">Add to Calendar</span>
                  <svg class="ne-ar2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#172a55" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                </button>
              </div>
            </div>
          </section>

          <section id="neDay">
            <div class="ne-arch">
              <p class="ne-sm ne-rv ${isEditorMode ? 'in' : ''}">Wedding Day</p>
              <p class="ne-big ne-rv ${isEditorMode ? 'in' : ''}">${esc(dateMeta.dateLineOrdinal)}</p>
              <div class="ne-orn ne-rv ${isEditorMode ? 'in' : ''}"><i></i><b></b><i></i></div>
              ${events.map((ev) => `
                <div class="ne-ev ne-rv ${isEditorMode ? 'in' : ''}">
                  ${ev.kicker ? `<b>${esc(ev.kicker)}</b>` : ''}
                  <h3>${esc(ev.title)}</h3>
                  ${ev.description ? `<p>${esc(ev.description)}</p>` : ''}
                  ${ev.location ? `<p class="ne-at">${esc(ev.location)}</p>` : ''}
                </div>
              `).join('')}
              <div class="ne-ev ne-rv ${isEditorMode ? 'in' : ''}">
                <p class="ne-ar2t" lang="ar" dir="rtl">${esc(duaArabic)}</p>
                <p class="ne-trn">${esc(duaTranslation)}</p>
              </div>
              <div class="ne-orn ne-rv ${isEditorMode ? 'in' : ''}"><i></i><b></b><i></i></div>
              <p class="ne-sm ne-rv ${isEditorMode ? 'in' : ''}" style="margin-top:6px">${esc(closingKicker)}</p>
              <p class="ne-fin ne-rv ${isEditorMode ? 'in' : ''}">${esc(coupleDisplay)}</p>
            </div>
          </section>
        </div>
      </div>

      <button class="ne-snd off" id="neSnd" type="button" aria-label="Toggle music">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9z"/>
          <path id="neWave" d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" style="opacity:0"/>
          <path id="neSlash" d="M3 3l18 18" style="opacity:1"/>
        </svg>
      </button>

      <div class="ne-swipe" id="neSwipe" aria-hidden="true">
        <span>Swipe up</span>
        <svg width="30" height="20" viewBox="0 0 30 20" fill="none" stroke="#14254c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 5l11 10L26 5"/>
        </svg>
        <svg width="30" height="20" viewBox="0 0 30 20" fill="none" stroke="#14254c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 5l11 10L26 5"/>
        </svg>
      </div>

      <div class="ne-sheet" id="neSheet" aria-hidden="true">
        <div class="ne-sp" role="dialog" aria-label="Add to calendar">
          <div class="ne-grab"></div>
          <h3>Add to Calendar</h3>
          <p class="ne-evl">${esc(coupleDisplay)}&rsquo;s Wedding</p>
          <p class="ne-sm" style="font-size:9px;line-height:1.9">${esc(dateMeta.shortDate)}<br>${esc(venueName)}, ${esc(venueCity)}</p>
          <a class="ne-opt" id="neGcal" target="_blank" rel="noopener noreferrer" href="#">
            <span class="ne-oi">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#172a55" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/>
                <path d="M3.5 10h17M8 3v4M16 3v4"/>
              </svg>
            </span>
            <span class="ne-ot">Google Calendar<small>Opens Google Calendar with the event filled in</small></span>
          </a>
          <button class="ne-opt" id="neIcal" type="button">
            <span class="ne-oi">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#172a55" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/>
                <path d="M3.5 10h17M8 3v4M16 3v4"/>
              </svg>
            </span>
            <span class="ne-ot">Apple / Phone Calendar<small>iPhone, iPad, Mac and other calendar apps</small></span>
          </button>
          <a class="ne-opt" id="neOcal" target="_blank" rel="noopener noreferrer" href="#">
            <span class="ne-oi">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#172a55" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/>
                <path d="M3.5 10h17M8 3v4M16 3v4"/>
              </svg>
            </span>
            <span class="ne-ot">Outlook Calendar<small>Outlook.com and Microsoft 365</small></span>
          </a>
          <button class="ne-xbtn" id="neXs" type="button">Close</button>
        </div>
      </div>
    </div>
  `;

  // ============================================================================
  // Interactive Controller (Envelope, Audio Fade, Scroll Reveal, Countdown, Cal)
  // ============================================================================
  const root = container.querySelector('#neSiteRoot');
  const scrollContainer = isEditorMode ? root.querySelector('#neScroll') : null;
  const env = root.querySelector('#neEnv');
  const stage = root.querySelector('#neStage');
  const hot = root.querySelector('#neHot');
  const ch = root.querySelector('#neCh');
  const tb = root.querySelector('#neTb');
  const bgm = root.querySelector('#neBgm');
  const snd = root.querySelector('#neSnd');
  const wave = root.querySelector('#neWave');
  const slash = root.querySelector('#neSlash');
  const swipe = root.querySelector('#neSwipe');
  const sheet = root.querySelector('#neSheet');
  const calBtn = root.querySelector('#neCalBtn');
  const xsBtn = root.querySelector('#neXs');
  const gcal = root.querySelector('#neGcal');
  const ocal = root.querySelector('#neOcal');
  const ical = root.querySelector('#neIcal');
  const replaySealBtn = root.querySelector('#neReplaySealBtn');

  const timers = [];
  const addTimer = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  };
  const clearAllTimers = () => {
    while (timers.length) clearTimeout(timers.pop());
  };

  if (!isEditorMode) {
    document.body.classList.add('ne-lock');
  }

  /* Envelope cover-fit layout */
  const IW = 1024;
  const IH = 1536;
  const SX = 0.501;
  const SY = 0.5404;
  const SR = 0.1543;

  function fit() {
    const vw = isEditorMode ? Math.max(300, root.clientWidth) : window.innerWidth;
    const vh = isEditorMode ? Math.max(480, root.clientHeight) : window.innerHeight;
    const k = Math.max(vw / IW, vh / IH);
    const W = IW * k;
    const Hh = IH * k;
    const ox = (vw - W) / 2;
    const oy = (vh - Hh) / 2;
    const cx = ox + SX * W;
    const cy = oy + SY * Hh;
    const r = SR * W;

    if (stage) {
      stage.style.cssText = `left:${ox}px;top:${oy}px;width:${W}px;height:${Hh}px;--W:${W}px`;
    }
    if (hot) {
      hot.style.cssText = `left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px`;
    }
  }
  fit();
  window.addEventListener('resize', fit);
  const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  resizeObs?.observe(root);

  /* Audio fade controller */
  bgm.volume = 0;
  let fadeT = null;

  function fadeTo(v, ms, done) {
    clearInterval(fadeT);
    const f = bgm.volume;
    const t0 = performance.now();
    fadeT = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      bgm.volume = Math.max(0, Math.min(1, f + (v - f) * k));
      if (k >= 1) {
        clearInterval(fadeT);
        fadeT = null;
        if (done) done();
      }
    }, 40);
  }

  function setOn(o) {
    snd.classList.toggle('off', !o);
    if (slash) slash.style.opacity = o ? '0' : '1';
    if (wave) wave.style.opacity = o ? '1' : '0';
  }

  function playMusic() {
    const p = bgm.play();
    if (p && p.then) {
      p.then(() => {
        fadeTo(0.7, 3000);
        setOn(true);
      }).catch(() => setOn(false));
    }
  }

  function handleSoundClick() {
    if (bgm.paused) {
      playMusic();
    } else {
      setOn(false);
      fadeTo(0, 500, () => bgm.pause());
    }
  }
  snd.addEventListener('click', handleSoundClick);

  function handleVisibilityChange() {
    if (document.hidden && !bgm.paused) {
      bgm.pause();
    } else if (!document.hidden && !snd.classList.contains('off')) {
      bgm.play().catch(() => {});
    }
  }
  document.addEventListener('visibilitychange', handleVisibilityChange);

  /* Swipe up prompt visibility */
  let swipeReady = isEditorMode;
  function upd() {
    const currentY = isEditorMode ? (scrollContainer?.scrollTop || 0) : window.scrollY;
    swipe.classList.toggle('show', Boolean(swipeReady && currentY < 40));
  }
  const scrollTarget = isEditorMode ? scrollContainer : window;
  scrollTarget?.addEventListener('scroll', upd, { passive: true });

  /* Open envelope sequence */
  function openEnvelope() {
    if (!env || env.classList.contains('go')) return;
    fit();
    env.classList.add('go', 'open');
    playMusic();
    addTimer(() => {
      root.classList.remove('is-pre');
      ch?.classList.add('in');
    }, 2100);
    addTimer(() => tb?.classList.add('in'), 2600);
    root.querySelectorAll('#neHero .ne-rv').forEach((el, i) => {
      addTimer(() => el.classList.add('in'), 2600 + i * 380);
    });
    addTimer(() => {
      env.style.display = 'none';
      document.body.classList.remove('ne-lock');
    }, 3200);
    addTimer(() => {
      swipeReady = true;
      upd();
    }, 4600);
  }
  hot?.addEventListener('click', openEnvelope);

  function replayEnvelope() {
    clearAllTimers();
    if (scrollContainer) scrollContainer.scrollTop = 0;
    swipeReady = false;
    upd();
    root.classList.add('is-pre');
    ch?.classList.remove('in');
    tb?.classList.remove('in');
    root.querySelectorAll('#neHero .ne-rv').forEach((el) => el.classList.remove('in'));
    env.style.display = '';
    env.classList.remove('go', 'open');
    fit();
  }
  replaySealBtn?.addEventListener('click', replayEnvelope);

  /* Scroll reveal for sections below hero */
  let io = null;
  if (!isEditorMode && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    root.querySelectorAll('section:not(#neHero) .ne-rv').forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 130}ms`;
      io.observe(el);
    });
  }

  /* Live countdown clock */
  const elD = root.querySelector('#neD');
  const elH = root.querySelector('#neH');
  const elM = root.querySelector('#neM');
  const elS = root.querySelector('#neS');
  const pad2 = (n) => String(n).padStart(2, '0');

  function put(el, v) {
    if (el && el.textContent !== String(v)) {
      el.textContent = String(v);
    }
  }

  function tick() {
    let t = Math.max(0, dateMeta.targetMs - Date.now());
    put(elD, Math.floor(t / 864e5));
    t %= 864e5;
    put(elH, pad2(Math.floor(t / 36e5)));
    t %= 36e5;
    put(elM, pad2(Math.floor(t / 6e4)));
    put(elS, pad2(Math.floor((t % 6e4) / 1e3)));
  }
  tick();
  const cdTimer = setInterval(tick, 1000);

  /* Calendar links & bottom sheet */
  const evTitle = `${coupleDisplay}'s Wedding`;
  const evLoc = `${venueName}, ${venueCity}`;
  const evDesc = `Wedding of ${coupleDisplay}. With your blessings and duas.`;
  const q = encodeURIComponent;

  if (gcal) {
    gcal.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${q(evTitle)}&dates=${dateMeta.gcalDates}&details=${q(evDesc)}&location=${q(evLoc)}`;
  }
  if (ocal) {
    ocal.href = `https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&allday=true&subject=${q(evTitle)}&startdt=${dateMeta.outlookStart}&enddt=${dateMeta.outlookEnd}&location=${q(evLoc)}&body=${q(evDesc)}`;
  }

  function buildIcsText() {
    const escIcs = (t) => String(t).replace(/,/g, '\\,');
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const slugUid = `${wifeName}-${husbandName}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'couple';
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//${coupleDisplay}//Wedding Invitation//EN`,
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${slugUid}-wedding-${dateMeta.icsStart}@invitation`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dateMeta.icsStart}`,
      `DTEND;VALUE=DATE:${dateMeta.icsEnd}`,
      `SUMMARY:${evTitle}`,
      `LOCATION:${escIcs(evLoc)}`,
      `DESCRIPTION:${escIcs(evDesc)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${evTitle} is tomorrow`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }

  function openSheet() {
    sheet.classList.add('on');
    sheet.setAttribute('aria-hidden', 'false');
  }
  function closeSheet() {
    sheet.classList.remove('on');
    sheet.setAttribute('aria-hidden', 'true');
  }

  function handleIcalClick() {
    const ics = buildIcsText();
    const a = document.createElement('a');
    const isIos = /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let blobUrl = '';
    if (isIos) {
      a.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
    } else {
      blobUrl = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
      a.href = blobUrl;
      const fileSlug = `${wifeName}-and-${husbandName}`.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') || 'Wedding';
      a.download = `${fileSlug}-Wedding.ics`;
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (blobUrl) setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    closeSheet();
  }

  function handleSheetBackdrop(e) {
    if (e.target === sheet) closeSheet();
  }
  function handleKeyDown(e) {
    if (e.key === 'Escape') closeSheet();
  }
  function handleCalLinkClick() {
    addTimer(closeSheet, 300);
  }

  calBtn?.addEventListener('click', openSheet);
  xsBtn?.addEventListener('click', closeSheet);
  ical?.addEventListener('click', handleIcalClick);
  sheet?.addEventListener('click', handleSheetBackdrop);
  window.addEventListener('keydown', handleKeyDown);
  gcal?.addEventListener('click', handleCalLinkClick);
  ocal?.addEventListener('click', handleCalLinkClick);

  /* Cleanup hook for studio preview / route unmount */
  container._cleanup = () => {
    clearAllTimers();
    clearInterval(fadeT);
    clearInterval(cdTimer);
    io?.disconnect();
    resizeObs?.disconnect();
    document.body.classList.remove('ne-lock');
    window.removeEventListener('resize', fit);
    window.removeEventListener('keydown', handleKeyDown);
    scrollTarget?.removeEventListener('scroll', upd);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    if (bgm) {
      bgm.pause();
      bgm.src = '';
    }
  };
}
