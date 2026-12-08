// src/components/musicPlayer.js - Sleek Spinning Mini CD Player (Upper Right Corner)

const escHtml = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const safeMediaUrl = (raw, fallback = '') => {
  const s = String(raw || '').trim();
  if (!s) return fallback;
  if (s.startsWith('/') || /^https?:\/\//i.test(s) || /^data:(?:image|audio)\//i.test(s) || /^blob:/i.test(s)) {
    return s;
  }
  return fallback;
};

export function initMusicPlayer(container, config = {}) {
  if (!container) return () => {};
  if (typeof container._musicCleanup === 'function') {
    try { container._musicCleanup(); } catch { /* ignore */ }
  }

  const general = config.general || config || {};
  const audioTitle = general.audioTitle || config.audioTitle || config.title || "Romantic Track";
  const audioSrc = safeMediaUrl(general.audioSrc || config.audioSrc || config.src, "/audio/alfaaz.mp3");
  const coverUrl = safeMediaUrl(
    config.photoRibbon?.[0]?.url ||
    config.polaroids?.[0]?.image ||
    config.photos?.[0] ||
    general.photoRibbon?.[0]?.url ||
    general.polaroids?.[0]?.image,
    '/images/couple/couple-01.webp'
  );

  container.innerHTML = `
    <div class="corner-mini-cd-player" id="cornerCdPlayer" role="button" aria-label="Toggle Music Player" title="Tap to Play / Pause Music">
      <!-- Spinning Mini Vinyl CD Disc -->
      <div class="mini-cd-disc" id="miniCdDisc">
        <div class="cd-groove-rings"></div>
        <div class="cd-holo-sheen"></div>
        <div class="cd-center-sticker">
          <img src="${escHtml(coverUrl)}" class="cd-cover-art" id="cdCoverArt" alt="Cover" />
          <span class="cd-center-spindle"></span>
        </div>
      </div>

      <!-- Compact Audio Status & Track Badge -->
      <div class="cd-track-pill" id="cdTrackPill">
        <div class="cd-pill-equalizer" id="cdEqualizer">
          <span></span><span></span><span></span>
        </div>
        <span class="cd-pill-title" id="cdPillTitle">${escHtml(audioTitle || "Romantic Track")}</span>
      </div>

      <audio id="globalAudio" preload="auto" loop>
        <source src="${escHtml(audioSrc)}" type="audio/mpeg">
      </audio>
    </div>
  `;

  const coverImg = container.querySelector('#cdCoverArt');
  if (coverImg) {
    coverImg.addEventListener('error', () => {
      if (!coverImg.src.endsWith('/images/couple/couple-01.webp')) {
        coverImg.src = '/images/couple/couple-01.webp';
      }
    }, { once: true });
  }

  const audio = container.querySelector('#globalAudio');
  const cdDisc = container.querySelector('#miniCdDisc');
  const cdPlayer = container.querySelector('#cornerCdPlayer');
  const cdPill = container.querySelector('#cdTrackPill');

  if (!audio || !cdPlayer) return () => {};

  let isPlaying = false;
  let pillTimer = null;
  let destroyed = false;

  function showPillBriefly(duration = 2600) {
    if (cdPill) {
      cdPill.classList.add('visible');
      clearTimeout(pillTimer);
      pillTimer = setTimeout(() => {
        cdPill.classList.remove('visible');
      }, duration);
    }
  }

  function setPlayingState(playing) {
    isPlaying = playing;
    if (playing) {
      if (cdDisc) cdDisc.classList.add('spinning');
      if (cdPlayer) cdPlayer.classList.add('is-playing');
      showPillBriefly();
    } else {
      if (cdDisc) cdDisc.classList.remove('spinning');
      if (cdPlayer) cdPlayer.classList.remove('is-playing');
    }
  }

  function togglePlay() {
    if (destroyed) return;
    if (audio.paused) {
      audio.play().then(() => {
        setPlayingState(true);
      }).catch(err => {
        console.warn("Audio playback waiting for gesture:", err);
      });
    } else {
      audio.pause();
      setPlayingState(false);
    }
    if (navigator.vibrate) navigator.vibrate(20);
  }

  cdPlayer.addEventListener('click', togglePlay);

  // In editor mode, NEVER autoplay on click/touch/interaction!
  const isEditorMode = Boolean(window.isCelebrationEditorMode) ||
                       Boolean(document.querySelector('.studio-layout')) ||
                       Boolean(container.closest('.studio-layout')) ||
                       Boolean(container.closest('#previewContainer'));

  let onFirstInteraction = null;
  if (!isEditorMode) {
    // Auto-play on first touch/click anywhere on page ONLY in recipient viewer mode
    onFirstInteraction = () => {
      if (!destroyed && audio.paused && !isPlaying) {
        audio.play().then(() => {
          setPlayingState(true);
        }).catch(() => {});
      }
      window.removeEventListener('click', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('pointerdown', onFirstInteraction);
    };

    window.addEventListener('click', onFirstInteraction, { once: true });
    window.addEventListener('touchstart', onFirstInteraction, { once: true });
    window.addEventListener('pointerdown', onFirstInteraction, { once: true });
  }

  audio.addEventListener('play', () => setPlayingState(true));
  audio.addEventListener('pause', () => setPlayingState(false));
  audio.addEventListener('ended', () => setPlayingState(false));

  const cleanup = () => {
    destroyed = true;
    clearTimeout(pillTimer);
    if (onFirstInteraction) {
      window.removeEventListener('click', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('pointerdown', onFirstInteraction);
    }
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch { /* ignore */ }
  };
  container._musicCleanup = cleanup;
  return cleanup;
}
