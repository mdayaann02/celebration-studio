# Celebration Studio — Architecture & Scaling Guide

## 1. Directory Structure

```
celebration-studio/
├── .env.example                 # Documented environment variable contract
├── config/
│   └── serverEnv.js             # Server & serverless API env loader (origins, paths, limits)
├── shared/
│   └── templateAliases.js       # Canonical template ID alias resolver (client + server)
├── docs/
│   └── ARCHITECTURE.md          # This document
├── api/                         # Vercel Serverless Functions (thin proxy/adapter layer)
│   ├── _lib/
│   │   ├── cors.js              # Shared CORS & method validation
│   │   └── proxy.js             # Shared upstream proxy with timeout & error handling
│   ├── default-site.js
│   ├── fetch-playlist.js        # Delegates to server/services/youtubeService.js
│   ├── health.js
│   ├── museum/sync.js
│   ├── sites/[slug].js
│   ├── sites/index.js
│   ├── upload-chunk.js
│   └── upload.js
├── functions/                   # Cloudflare Pages Functions proxy
│   ├── api/[[catchall]].js
│   └── uploads/[[catchall]].js
├── server/                      # Express + WebSocket backend
│   ├── index.js                 # Composition root + graceful shutdown
│   ├── middleware/
│   │   └── errorHandler.js      # asyncHandler, security headers, rate limiter, JSON error handler
│   ├── routes/
│   │   ├── healthRoutes.js      # /api/health diagnostics
│   │   ├── mediaRoutes.js       # /api/upload, /api/upload-chunk, /api/fetch-playlist
│   │   ├── museumRoutes.js      # /api/museum/sync HTTP polling fallback
│   │   └── siteRoutes.js        # /api/sites, /api/sites/:slug, /api/default-site, /s/:slug
│   ├── services/
│   │   ├── museumRealtimeService.js # Room presence, action ring buffer & pruning
│   │   ├── siteRepository.js        # In-memory Map cache + serialized atomic writes
│   │   ├── uploadService.js         # Multer config, streaming chunk reassembly, TTL cleanup
│   │   └── youtubeService.js        # Shared YouTube playlist & oEmbed metadata scraper
│   └── ws/
│       └── museumSocketServer.js    # `/ws` WebSocket server with 30s heartbeat
└── src/
    ├── config/
    │   ├── env.js               # Client Vite env config (`VITE_*`)
    │   └── constants.js         # Storage keys, upload thresholds, audio/image presets
    ├── state/
    │   └── studioStore.js       # Reactive pub/sub store for Studio Editor state & toasts
    ├── services/
    │   ├── errorService.js      # AppError, safeAsync, global window error listeners
    │   ├── imageOptimizer.js    # Client-side image resize & JPEG compression
    │   ├── mediaUploadService.js# Single/chunked uploads + IndexedDB offline cache
    │   ├── shareService.js      # Short-link publish/fetch, LZString delta URLs, WhatsApp formatter
    │   ├── sitePersistenceService.js # Local drafts, published cache & backend sync
    │   └── youtubeClientService.js   # Client wrapper for `/api/fetch-playlist`
    ├── models/
    │   ├── siteStorage.js       # Backwards-compatible facade over services
    │   └── templateRegistry.js  # Canonical registry of all 13 active celebration themes
    ├── studio/                  # Studio Editor UI (separated from business logic)
    │   ├── builderApp.js        # Studio shell orchestrator
    │   ├── components/
    │   │   ├── landingPage.js   # Landing gallery & full-screen preview
    │   │   ├── occasionStrip.js # Horizontal quick-switch theme pills
    │   │   ├── previewPane.js   # Multi-viewport live preview + mute/reload controls
    │   │   ├── toastBanner.js   # Non-blocking toast notifications bridged to studioStore & errorService
    │   │   └── editor/
    │   │       ├── audioSection.js
    │   │       ├── basicDetailsSection.js
    │   │       ├── mediaFieldHelpers.js
    │   │       ├── photoListField.js
    │   │       ├── templateFieldsRegistry.js
    │   │       └── templates/   # Per-category modular editor panels
    │   ├── creatorGuide.js
    │   ├── icons.js
    │   ├── shareModal.js
    │   ├── templateSelector.js
    │   └── visualEditor.js
    ├── viewer/                  # Recipient Experience (lazy-loaded per template)
    │   ├── viewerApp.js         # Dynamic `import()` loader + error boundary + countdown gate
    │   ├── countdownGate.js
    │   ├── audioSynth.js
    │   ├── cardTilt.js
    │   ├── doubleTapHearts.js
    │   ├── playfulDock.js
    │   ├── sparkleEffect.js
    │   ├── swipeNavigation.js
    │   └── templates/           # Active 13 interactive templates & 3D WebGL scenes
    ├── components/
    │   └── musicPlayer.js
    ├── utils/
    │   └── gsapPlugins.js
    └── main.js
```

---

## 2. Architecture Principles

1. **Separation of Concerns:**
   - **Services (`src/services/`, `server/services/`)**: Pure business logic, network requests, image optimization, URL compression, persistence, and error normalization. Zero DOM dependencies.
   - **State (`src/state/studioStore.js`)**: Centralized pub/sub store managing `activeTemplateId`, `activeData`, `activeTheme`, `currentMobileTab`, `currentViewport`, `previewMuted`, `isDirty`, and `toast` notifications.
   - **UI Components (`src/studio/`, `src/viewer/`)**: Render DOM from state, subscribe to changes, and dispatch store actions or call services.

2. **Environment Configuration:**
   - All environment-specific origins, ports, upload limits, and fallback URLs are isolated in `.env.example`, `config/serverEnv.js`, and `src/config/env.js`.
   - Zero hardcoded IP addresses or deployment domains inside UI components or API handlers.

3. **Error Handling:**
   - Client: `installGlobalErrorHandlers()` captures uncaught errors/rejections, `safeAsync` / `reportError` normalize errors via `AppError`, and `toastBanner.js` surfaces actionable non-blocking errors instead of `alert()`.
   - Viewer: `viewerApp.js` wraps async dynamic imports in `try/catch` and renders a recovery screen with Retry & Studio links if a chunk fails to load.
   - Server: `asyncHandler`, Multer error translation (`413`/`400`), centralized `errorHandler`, and graceful `SIGINT`/`SIGTERM` shutdown flushing pending disk writes.

---

## 3. Scaling Strategy

### Frontend Bundle & Code Splitting
- `src/viewer/viewerApp.js` uses **dynamic `import()`** via `TEMPLATE_LOADERS` so heavy Three.js templates (`our_museum`, `ever_tide`, `kintsugi_apology`, `sorry`, `kitten_wish`, `birthday_paigaam`) are only downloaded when opened.
- `vite.config.js` splits vendor libraries into `vendor-three`, `vendor-motion`, `vendor-ui`, and `vendor-core` for long-term HTTP caching.

### Backend Storage & Concurrency
- **Site Persistence (`server/services/siteRepository.js`)**: Uses an in-memory `Map` cache for O(1) reads and a serialized atomic `.tmp` + `rename` write queue to prevent JSON file corruption under concurrent writes.
  - *Next scaling step*: Swap `SiteRepository` methods for PostgreSQL, SQLite (`better-sqlite3`), or Redis/S3 without changing any route handler.
- **Chunked Media Uploads (`server/services/uploadService.js`)**: Reassembles multi-part video chunks via sequential file streams (constant memory footprint) and runs a background TTL cleaner for abandoned temp uploads.
  - *Next scaling step*: Stream final assets to S3 / Cloudflare R2 / Backblaze B2 and return CDN URLs.
- **Multiplayer Realtime (`server/services/museumRealtimeService.js`)**: Encapsulates WebSocket room broadcasts and HTTP polling fallback with automatic stale-peer and empty-room pruning.
  - *Next scaling step*: Run `pm2` in cluster mode or across multiple instances by backing `MuseumRealtimeService` with Redis Pub/Sub (`ioredis`).
- **Rate Limiting & Abuse Protection (`server/middleware/errorHandler.js`)**: Sliding-window per-IP rate limiting on write/upload endpoints configurable via `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX_REQUESTS`.
