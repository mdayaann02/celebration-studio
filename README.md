# ✨ Celebration Studio

A modular, full-stack interactive celebration website builder and 3D keepsake studio supporting **13 interactive themes** across Weddings, Birthdays, Romance, Virtual 3D Museums, and Heartfelt Apologies.

---

## 🌟 Highlights

- **13 Lazy-Loaded Celebration Themes**: Royal Wedding Invitation (`wedding_invite`), Ever Tide 3D Island (`ever_tide`), Our Museum 3D Gallery (`our_museum`), Relationship-Adaptive Birthday Studio (`birthday`), Long Romance Masterpiece (`long_romance`), Cupid & Blossom Tree (`tree`), Blossom Romance Reel (`blossom`), Bloom Reveal (`bloom_reveal`), Birthday Paigaam (`birthday_paigaam`), Kitten Wish (`kitten_wish`), Comedy Sorry Kitten (`kitten_sorry`), Midnight Rose 3D Apology (`sorry`), and After the Rain · Kintsugi (`kintsugi_apology`).
- **Studio Workstation**: Live multi-viewport preview (9:16 mobile, tablet, desktop), sortable photo cards, audio preset & MP3 uploads, YouTube playlist scraper, dark/light neumorphic theme, and guided creator onboarding.
- **Zero-Friction Sharing**: Permanent `/s/:slug` short links backed by Express storage + automatic LZString URL hash fallback for offline/serverless resilience + WhatsApp-ready share messages.
- **Real-Time 3D Multiplayer**: WebSocket (`/ws`) + BroadcastChannel + HTTP polling fallback for `our_museum` and `ever_tide`.

---

## 📁 Project Layout

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full folder layout, state management design, and scaling roadmap.

- `config/serverEnv.js` — Server & proxy environment configuration
- `shared/templateAliases.js` — Shared canonical template ID resolution
- `src/config/` — Client env config & constants
- `src/state/studioStore.js` — Centralized reactive pub/sub state management
- `src/services/` — Business logic (uploads, image compression, persistence, sharing, error handling, YouTube client)
- `src/studio/` — Modular Studio Editor UI components
- `src/viewer/` — Code-split recipient viewer & templates
- `server/` — Modular Express + WebSocket backend (`routes/`, `services/`, `middleware/`, `ws/`)
- `api/` — Vercel serverless proxy adapters using shared `api/_lib/`
- `functions/` — Cloudflare Pages edge proxy adapters

---

## ⚙️ Configuration

Copy `.env.example` to `.env` and adjust any values for your environment:

```bash
cp .env.example .env
```

Key variables:
- `PORT` (default `3000`)
- `BACKEND_ORIGIN` (upstream backend URL used by Vercel/Cloudflare proxies)
- `PUBLIC_VERCEL_URL` / `PUBLIC_CLOUD_ORIGIN` (canonical share link bases)
- `MAX_UPLOAD_MB` / `RATE_LIMIT_MAX_REQUESTS` (upload and API scaling controls)
- `VITE_PUBLIC_SITE_URL` / `VITE_WS_FALLBACK_URL` (client overrides)

---

## 🚀 Development & Build

```bash
# Install dependencies
npm install

# Run Vite frontend dev server (proxies /api, /uploads, /ws to localhost:3000)
npm run dev

# Run Express + WebSocket backend
npm start

# Production build (with automatic vendor & per-template code splitting)
npm run build
```

## 🌐 Production Process Management

Start the stateful Express + WebSocket backend with PM2:

```bash
pm2 start ecosystem.config.cjs
```
