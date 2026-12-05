# Celebration Studio — Project Status & Handover Documentation

**Last Updated:** December 5, 2026

---

## 📌 Project Overview
- **Repository Root:** `/data/data/com.termux/files/home/birthday-website`
- **Standalone Kitty Letter:** `/data/data/com.termux/files/home/kitty-letter`
- **GitHub Remote:** `https://github.com/mdayaann02/celebration-studio.git` (branch `main`)
- **Live Vercel Site:** `https://celebration-studio-02.vercel.app`
- **Oracle Cloud Server:** `http://155.248.255.29:3000` (SSH key: `~/.ssh/oracle-key.key`, user: `ubuntu`, PM2 process: `celebration-studio`)

### Current Deployment State (verified Dec 5, 2026)
| Target | Status | Notes |
| --- | --- | --- |
| GitHub `main` | ✅ `6f47d09` | Clean working tree |
| Vercel | ✅ Live / 200 | Serving latest `long_romance` build |
| Oracle (`:3000`) | ✅ Live / 200 | `dist/` built from latest source (Dec 2, 14:08 IST); `/api/health` healthy, 42 cached sites |
| Oracle git HEAD | ⚠️ `883a557` | Source files match `6f47d09` but the commit was pushed via file sync, not `git pull`. Treat files/`dist` as current; don't trust the HEAD hash. |

---

## 🚀 Recent Implementations & State

### 0. Gen-Z Landing Redesign + Studio UX Fixes — **LATEST WORK (Dec 5)**
- **Files:** `src/studio/components/landingPage.js`, new `src/studio/landingGenZ.css`, `src/studio/studioRedesign.css`, `src/studio/builderApp.js`, `src/studio/components/previewPane.js`, `src/studio/icons.js`, `src/studio/shareModal.js`, `src/main.js`, `index.html`
- **Landing:** full editorial rebuild — cream/ink/lime palette with dark-mode variant, Fraunces display type, phone mockup hero, marquee, filterable 14-theme grid with counts, 3-step flow, bento benefits, FAQ accordion, final CTA band. Real hover/press states, visible focus rings, reduced-motion fallbacks, responsive 320→1440.
- **Preview flow:** full-screen theme preview now tears down body-level viewer chrome (`#playfulReactionDock`, floating back pill, sparkles) on exit/customize, so no controls leak onto the landing page. Preview no longer triggers auto-fullscreen.
- **Studio UX:** occasion modal gets focus trap, Esc close, scroll lock and focus restore; `Cmd/Ctrl+S` saves; preview shows a “Painting your celebration…” pill and is race-guarded by a render token; mobile tab state survives breakpoint changes.
- **Bugs fixed:** landing preview cleanup leak, stale body scroll lock, unescaped recipient name in share modal (XSS hardening), missing Lucide icons (`arrow-down`, `flower-2`, `alert-circle`, `party-popper`, `flame`, `link-2`, `star`, `clock`, `quote`, `badge-check` and others) that silently failed to render, duplicate fullscreen triggers in preview.
- **Verified:** `npm run build` passes; all 16 registry keys (14 unique IDs) resolve to viewer loaders via aliases.

### 1. Long Romance Masterpiece (`long_romance`)
- **Files:** `src/viewer/templates/blossomTemplate.js`, `src/style.css`, `index.html`
- **Dec 2 updates:**
  - Continuous dynamic flow across chapters with realistic 3D sky lanterns.
  - HUD & text-contrast fixes for the lantern and confession scenes.
  - Removed the right-side chapter bar; navigation is now seamless up/down scroll + swipe between scenes 1–9.
  - Forward-only flow with "Relive Our Story" replay on the final treaty page.
  - Wheel/swipe navigation is edge-aware: it only advances at the bottom of a scene and only returns at the top, skipping interactive areas (3D AVI stage, memory book, matchstick, signature canvas).
- **Flow:** Viral Reel blossom opener → Cupid's bow → living blossom tree → written in the stars → cassette soundtrack → 3D Polaroid memory book → ember burn-away letter → twilight sky lanterns → sacred treaty + replay.

### 2. Ever Tide Island (`ever_tide`) — **FULLY OPERATIONAL**
- **File:** `src/viewer/templates/everTideTemplate.js`
- **Features:**
  - "Super Real" Three.js procedural sunset sky dome with sun flare/corona glow
  - Custom vertex & fragment water shader with waves, Fresnel reflection, sun path specular highlights
  - PBR sand island with organically displaced coastline and carved names in sand
  - Realistic palm trees with curved trunks, fronds, and coconuts
  - Floral wedding arch with green vines and rose clusters
  - Striped beach umbrella, bench, rowboat, scattered seashells/rocks/grass
  - Towing sky airplane with custom message & couple photo
  - Multiplayer using `museumAvatar.js` & `museumMultiplayer.js` with zero-lag 12Hz throttled sync
  - Action buttons: Wave 👋, Hearts 💖, Propose 💍, Sit 🪑, Hold Hands 🤝, Fly Banner ✈️, plus live chat bubbles
  - Pre-entry fullscreen + landscape orientation prompt (Dec 1)
- **Registered in:** `src/models/templateRegistry.js`, `src/studio/templateSelector.js`, `src/studio/visualEditor.js`, `src/viewer/viewerApp.js`

### 3. Paigaam Bloom Birthday (`paigaam-bloom-birthday`) — **NEW (Dec 1)**
- **File:** `src/viewer/templates/paigaamBloomBirthdayTemplate.js` (+ `paigaamBloomBirthday.css`, `paigaamBloomThreeEngine.js`)
- 3D 12-act romance birthday experience with continuous scene flow.
- Editor registered via `src/studio/components/editor/templates/birthdayEditors.js`.
- Badge clipping issue fixed.

### 4. 3D Category Filter (Dec 1)
- Studio template selector now groups the 3D experiences (`our_museum`, `ever_tide`) behind a dedicated 3D category filter.

### 5. Kitten Wish (`kitten_wish`) — **INTEGRATED**
- **File:** `src/viewer/templates/kittenWishTemplate.js`
- 3D plush kitten, airmail letter card, yes/no proposal/wish interaction, heart bursts.

### 6. Museum 3D Music Player Fix
- **File:** `src/components/musicPlayer.js`
- Fixed custom uploaded audio not playing in the Museum template (fallback support for `config.src`, `config.title`, `config.subtitle`).

### 7. Mobile Text Clipping Fix
- **File:** `src/style.css`
- Improved editor responsive padding and font clipping on mobile displays.

### 8. Clean Architecture & Scaling Refactor — **COMPLETED**
- **Dead Code Removed:** 19 unreachable legacy template/component files.
- **Centralized Env & Config:** `.env.example`, `config/serverEnv.js`, `src/config/env.js`, `src/config/constants.js`, `shared/templateAliases.js`.
- **State/Services:** `src/state/studioStore.js`; `src/services/` (`errorService`, `imageOptimizer`, `mediaUploadService`, `sitePersistenceService`, `shareService`, `youtubeClientService`).
- **Modularized Studio & Editor UI:** split into `src/studio/components/` and `src/studio/components/editor/`.
- **Lazy Code Splitting:** per-template `import()` plus `vendor-three`, `vendor-motion`, `vendor-ui`, `vendor-core` chunks.
- **Backend Modularization:** `server/routes/`, `server/services/` (`siteRepository`, `uploadService`, `youtubeService`, `museumRealtimeService`), `server/middleware/errorHandler.js`, `server/ws/museumSocketServer.js`, shared Vercel proxy helpers in `api/_lib/`.
- **Docs:** `docs/ARCHITECTURE.md`, `README.md`, `ecosystem.config.cjs`.

---

## 🧩 Template Registry (13 templates)
`long_romance`, `tree`, `blossom`, `bloom_reveal`, `birthday`, `sorry`, `our_museum`, `birthday_paigaam`, `wedding_invite`, `kitten_wish`, `kitten_sorry`, `ever_tide`, `kintsugi_apology`
Plus the separately routed `paigaam-bloom-birthday` viewer/editor.

---

## 🛠️ Build & Deploy Commands

### Local Build:
```bash
cd ~/birthday-website
npm run build
```

### Deploy to Vercel:
```bash
cd ~/birthday-website
npx --yes vercel --prod --yes
```

### Deploy to Oracle Cloud:
```bash
# 1. Sync updated files
scp -i ~/.ssh/oracle-key.key -o BatchMode=yes \
  ~/birthday-website/src/viewer/templates/everTideTemplate.js \
  ~/birthday-website/src/viewer/templates/kittenWishTemplate.js \
  ubuntu@155.248.255.29:~/birthday-celebration/src/viewer/templates/

scp -i ~/.ssh/oracle-key.key -o BatchMode=yes \
  ~/birthday-website/src/components/musicPlayer.js \
  ubuntu@155.248.255.29:~/birthday-celebration/src/components/

scp -i ~/.ssh/oracle-key.key -o BatchMode=yes \
  ~/birthday-website/src/models/templateRegistry.js \
  ubuntu@155.248.255.29:~/birthday-celebration/src/models/

scp -i ~/.ssh/oracle-key.key -o BatchMode=yes \
  ~/birthday-website/src/studio/templateSelector.js \
  ~/birthday-website/src/studio/visualEditor.js \
  ubuntu@155.248.255.29:~/birthday-celebration/src/studio/

scp -i ~/.ssh/oracle-key.key -o BatchMode=yes \
  ~/birthday-website/src/viewer/viewerApp.js \
  ubuntu@155.248.255.29:~/birthday-celebration/src/viewer/

# 2. Build and restart on server
ssh -i ~/.ssh/oracle-key.key -o BatchMode=yes ubuntu@155.248.255.29 \
  "cd ~/birthday-celebration && npm run build && pm2 restart celebration-studio && sleep 2 && curl -s http://localhost:3000/api/health"
```

> **Oracle caveat:** `/home/ubuntu/birthday-celebration` tracks a different remote (`birthday-celebration.git`) and holds live runtime data (`data/sites.json`, `uploads/`, `data/default_site.json`). Its git HEAD is not a reliable indicator of deployed source. Do **not** `git reset --hard` there — it will wipe live site data. Verify with file hashes or `dist/` timestamps instead.

---

## 💡 How to Continue in a New Session
Prompt:
> **"Read `PROJECT_STATUS.md` in ~/birthday-website and continue from where we left off."**

The agent will immediately have context of all templates, architecture, server credentials, deployment state, and the Oracle git caveat.
