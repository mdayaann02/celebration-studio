/**
 * @file src/config/constants.js
 * @description Application-wide constants for storage keys, media presets, upload thresholds, and timeouts.
 */

export const STORAGE_KEYS = Object.freeze({
  drafts: 'celebration_builder_drafts',
  published: 'celebration_published_site',
  editorTheme: 'celebration_studio_editor_theme',
  makerReviewUnlocked: 'maker_review_unlocked',
  reactionCount: 'celebration_reactions_count'
});

export const MEDIA_DB_CONFIG = Object.freeze({
  dbName: 'celebration_media_db',
  storeName: 'media_cache',
  museumVideoKey: 'custom_museum_video'
});

export const UPLOAD_CONFIG = Object.freeze({
  chunkThresholdBytes: 3.5 * 1024 * 1024,
  chunkSizeBytes: 2.5 * 1024 * 1024,
  singleUploadTimeoutMs: 45000,
  publishTimeoutMs: 30000,
  fetchSiteTimeoutMs: 12000,
  maxImageDimensionPx: 1600,
  uploadJpegQuality: 0.85,
  fallbackMaxWidthPx: 800,
  fallbackJpegQuality: 0.75
});

export const PRESET_IMAGES = Object.freeze([
  { label: 'Sunset Walk', src: '/images/couple/couple-01.webp' },
  { label: 'Cafe Laughs', src: '/images/couple/couple-02.webp' },
  { label: 'Garden Sparklers', src: '/images/couple/couple-03.webp' },
  { label: 'Coastal Roadtrip', src: '/images/couple/couple-04.webp' },
  { label: 'Royal Portrait', src: '/images/couple/couple-05.webp' },
  { label: 'Winter Cabin', src: '/images/couple/couple-06.webp' },
  { label: 'Blossom Picnic', src: '/images/couple/couple-07.webp' },
  { label: 'Lantern Night', src: '/images/couple/couple-08.webp' }
]);

export const PRESET_AUDIO_TRACKS = Object.freeze([
  {
    src: '/audio/alfaaz.mp3',
    title: 'Alfaaz - Hamza Malik & Zain Zohaib',
    subtitle: 'ROMANTIC ACOUSTIC',
    label: 'Alfaaz (Acoustic)'
  },
  {
    src: '/audio/royal_envelope_bgm.mp3',
    title: 'Royal Envelope Nikah Soundtrack',
    subtitle: 'NIKAH ENVELOPE SCORE',
    label: 'Nikah Envelope Score'
  },
  {
    src: '/audio/blossom_song.mp3',
    title: 'Blossom Romance Symphony',
    subtitle: 'CINEMATIC STRINGS',
    label: 'Blossom Symphony'
  },
  {
    src: '/audio/song.mp3',
    title: 'Happy Birthday Acoustic Wish',
    subtitle: 'CELEBRATION THEME',
    label: 'Birthday Acoustic'
  }
]);

export const THEME_COLOR_PRESETS = Object.freeze([
  { label: '🌹 Rose', color: '#d4235c' },
  { label: '🌸 Blossom', color: '#ec4899' },
  { label: '👑 Gold', color: '#d97706' },
  { label: '💜 Lavender', color: '#8b5cf6' },
  { label: '💙 Cobalt', color: '#2563eb' }
]);
