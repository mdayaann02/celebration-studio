/**
 * @file src/studio/components/landingPage.js
 * @description Celebration Studio storefront built with a curved cylindrical gift-world carousel,
 * handwritten editorial notes, scroll-linked manifesto reveal, interactive theme filter grid,
 * capability showcase, pricing, FAQ, and dark monumental footer.
 */

import '../motionStorefront.css';
import { fetchPaymentConfig, getTemplatePricingDisplay, setPendingCoupon } from '../../services/paymentService.js';
import { trackFunnelEvent } from '../../services/analyticsService.js';
import { initAuth, getAuthState, subscribeAuth, formatAuthNavLabel } from '../../services/authService.js';
import { cartStore } from '../../state/cartStore.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { setTasteStorefrontMode } from '../tasteMode.js';
import {
  esc,
  resolveStorefrontRecipient,
  uniqueTemplates,
  clearPreviewArtifacts,
  mountTemplatePreview,
  bindSpaLinks,
  scrollToTopInstant
} from './landingShared.js';

const FILTERS = [
  { id: 'all', label: 'Featured' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'romance', label: 'Romance' },
  { id: '3d', label: '3D worlds' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'sorry', label: 'Apology' },
  { id: 'under80', label: 'Under ₹80' }
];

const HERO_CAROUSEL_IDS = [
  'long_romance',
  'real_3d_museum',
  'paigaam-bloom-birthday',
  'ever_tide',
  'birthday',
  'kitten_wish',
  'birthday_paigaam',
  'our_museum',
  'handmade_birthday',
  'kintsugi_apology',
  'chai_sorry'
];

const MANIFESTO_WORDS = [
  'Text', 'messages', 'vanish', 'in', 'a', 'chat', 'thread.',
  'Give', 'them', 'a', 'place', 'they', 'can', 'walk', 'through,',
  'blow', 'out', 'candles,', 'hear', 'your', 'song,', 'and',
  'keep', 'forever', 'in', 'one', 'link.'
];

const ARROW_SVG = `<svg class="ms-arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path class="ms-arrow__stem" d="M1.5 6h7.5"/><path class="ms-arrow__head" d="M5.5 2.5 9 6l-3.5 3.5"/></svg>`;

const PLAY_SVG = `<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M3.2 2.2 9.8 6 3.2 9.8Z" fill="currentColor"/></svg>`;

function getTemplateCategories(tid) {
  const cats = [];
  if (tid === 'paigaam-bloom-birthday') cats.push('birthday', 'romance');
  if (tid === 'ever_tide') cats.push('3d', 'romance');
  if (['wedding_invite', 'wedding', 'shubh_weds', 'nikah_invite', 'nikah', 'royal_nikah', 'nikah_envelope', 'nikah-envelope', 'navy_nikah'].includes(tid)) cats.push('wedding');
  if (['our_museum', 'real_3d_museum'].includes(tid)) cats.push('3d', 'romance');
  if (['long_romance', 'tree', 'blossom', 'bloom_reveal', 'kitten_wish'].includes(tid)) cats.push('romance');
  if (['birthday', 'handmade_birthday', 'handmade-birthday', 'birthday_paigaam', 'paigaam'].includes(tid)) cats.push('birthday');
  if (['sorry', 'kintsugi_apology', 'kitten_sorry', 'chai_sorry'].includes(tid)) cats.push('sorry');
  return cats.length ? cats : ['all'];
}

function matchesFilter(tmpl, filterId, paymentConfig) {
  if (filterId === 'all') return true;
  if (filterId === 'under80') {
    const price = getTemplatePricingDisplay(tmpl.id, paymentConfig);
    return !price.isFree && price.salePrice <= 80;
  }
  return getTemplateCategories(tmpl.id).includes(filterId);
}

function renderCatalogCard(tmpl, recipientName, paymentConfig) {
  const price = getTemplatePricingDisplay(tmpl.id, paymentConfig);
  const inCart = cartStore.hasTemplate(tmpl.id);
  const priceLabel = price.isFree ? 'Free' : `₹${price.salePrice}`;
  const cleanDesc = String(tmpl.description || tmpl.subtitle || tmpl.badge || 'Interactive celebration link')
    .replace(/\bunlock\b/gi, 'open')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 82);

  return `
    <article class="ms-gift-card" data-tid="${esc(tmpl.id)}">
      <button type="button" class="ms-gift-media" data-act="preview" data-tid="${esc(tmpl.id)}"
        aria-label="Watch live demo of ${esc(tmpl.name)} for ${esc(recipientName)}">
        <img src="/images/previews/${esc(tmpl.id)}.webp" alt="${esc(tmpl.name)} interactive preview" width="480" height="300" loading="lazy" />
        <span class="ms-gift-media__pill">${PLAY_SVG}<span>Live demo</span></span>
      </button>

      <div class="ms-gift-body">
        <div class="ms-gift-head">
          <h3>${esc(tmpl.name)}</h3>
          <span class="ms-gift-price">${priceLabel}</span>
        </div>
        <p class="ms-gift-desc">${esc(cleanDesc)}${cleanDesc.length >= 82 ? '…' : ''}</p>
        <div class="ms-gift-actions">
          <button type="button" class="ms-card-btn ms-card-btn--soft" data-act="preview" data-tid="${esc(tmpl.id)}">
            Watch demo
          </button>
          <button type="button" class="ms-card-btn ms-card-btn--primary" data-act="customize" data-tid="${esc(tmpl.id)}">
            <span>Edit link</span>
            ${ARROW_SVG}
          </button>
          <button type="button" class="ms-card-btn ms-card-btn--outline ${inCart ? 'is-in-bag' : ''}" data-act="add-cart" data-tid="${esc(tmpl.id)}">
            <span>${inCart ? 'In bag' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Builds an SVG path() string for a vertical trapezoid with rounded corners,
 * matching the curved cylinder perspective of the hero carousel.
 */
function sanitizeQuadPath(w, hL, hR, r) {
  const maxH = Math.max(hL, hR);
  const yTL = (maxH - hL) * 0.5;
  const yBL = yTL + hL;
  const yTR = (maxH - hR) * 0.5;
  const yBR = yTR + hR;
  const cr = Math.min(r, w * 0.35, hL * 0.25, hR * 0.25);

  const lenTop = Math.hypot(w, yTR - yTL) || 1;
  const txTop = (w / lenTop) * cr;
  const tyTop = ((yTR - yTL) / lenTop) * cr;

  const lenBot = Math.hypot(w, yBR - yBL) || 1;
  const txBot = (w / lenBot) * cr;
  const tyBot = ((yBR - yBL) / lenBot) * cr;

  return `path('M ${txTop.toFixed(1)} ${(yTL + tyTop).toFixed(1)} `
    + `L ${(w - txTop).toFixed(1)} ${(yTR - tyTop).toFixed(1)} `
    + `Q ${w.toFixed(1)} ${yTR.toFixed(1)} ${w.toFixed(1)} ${(yTR + cr).toFixed(1)} `
    + `L ${w.toFixed(1)} ${(yBR - cr).toFixed(1)} `
    + `Q ${w.toFixed(1)} ${yBR.toFixed(1)} ${(w - txBot).toFixed(1)} ${(yBR - tyBot).toFixed(1)} `
    + `L ${txBot.toFixed(1)} ${(yBL + tyBot).toFixed(1)} `
    + `Q 0 ${yBL.toFixed(1)} 0 ${(yBL - cr).toFixed(1)} `
    + `L 0 ${(yTL + cr).toFixed(1)} `
    + `Q 0 ${yTL.toFixed(1)} ${txTop.toFixed(1)} ${(yTL + tyTop).toFixed(1)} Z')`;
}

export function renderLandingPage(root, onOpenEditor, onNavigate, { preserveScroll = false } = {}) {
  const templates = uniqueTemplates();
  const templateById = new Map(templates.map((t) => [t.id, t]));
  const carouselTemplates = HERO_CAROUSEL_IDS
    .map((id) => templateById.get(id))
    .filter(Boolean);
  const carouselList = carouselTemplates.length >= 6 ? carouselTemplates : templates.slice(0, 10);
  const templateCount = templates.length;

  let activeFilter = 'all';
  let paymentConfig = null;
  let expandedAll = false;
  const savedName = studioStore.getState()?.activeData?.recipientName;
  let heroRecipient = resolveStorefrontRecipient(savedName);

  function renderFullScreenPreview(tid) {
    cleanupRuntime();
    mountTemplatePreview(
      root,
      tid,
      heroRecipient,
      () => renderLandingPage(root, onOpenEditor, onNavigate, { preserveScroll: true }),
      onOpenEditor
    );
  }

  setEditorModeFlag(true);
  setTasteStorefrontMode(true);
  clearPreviewArtifacts();

  root.innerHTML = `
    <div class="ms-grain" aria-hidden="true"></div>

    <header class="ms-nav" id="msNav">
      <div class="ms-wrap ms-nav__bar">
        <a class="ms-nav__logo" href="#top">
          <img src="/images/brand/logo-square.png" alt="Celebration Studio logo" width="30" height="30" />
          <span>Celebration Studio</span>
        </a>

        <nav class="ms-nav__pill" aria-label="Main">
          <a href="#themes">Themes</a>
          <a href="#worlds">Capabilities</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">Questions</a>
        </nav>

        <div class="ms-nav__actions">
          <button type="button" class="ms-pill-btn ms-pill-btn--ghost" id="btnNavAuth">
            <span id="navAuthLabel">${esc(formatAuthNavLabel(getAuthState().user))}</span>
          </button>
          <button type="button" class="ms-pill-btn ms-pill-btn--ghost" id="btnNavCart" aria-label="Open shopping bag">
            <span>Bag</span>
            <span class="ms-bag-count" id="navCartCount">${cartStore.getCount()}</span>
          </button>
          <a class="ms-pill-btn ms-pill-btn--solid" href="#themes" id="btnLandingStart">Start a gift</a>
          <button type="button" class="ms-nav__burger" id="btnNavBurger" aria-expanded="false" aria-controls="msMobileDrawer" aria-label="Toggle navigation menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2.5 5.5h13M2.5 12.5h13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="ms-mobile-drawer" id="msMobileDrawer" hidden>
        <nav aria-label="Mobile menu">
          <a href="#themes" data-drawer-link>Themes</a>
          <a href="#worlds" data-drawer-link>Capabilities</a>
          <a href="#pricing" data-drawer-link>Pricing</a>
          <a href="#faq" data-drawer-link>Questions</a>
          <a href="/studio" data-spa-nav="/studio" data-drawer-link>Open Editor</a>
          <a href="/plus" data-spa-nav="/plus" data-drawer-link>Studio Plus</a>
          <button type="button" class="ms-drawer-auth" id="btnMobileAuth" data-drawer-link>
            <span id="mobileAuthLabel">${esc(formatAuthNavLabel(getAuthState().user))}</span>
          </button>
        </nav>
      </div>
    </header>

    <main id="top" class="ms-main">
      <!-- HERO: CURVED GIFT-WORLD CAROUSEL + HANDWRITTEN NOTES -->
      <section class="ms-hero" aria-labelledby="hero-h">
        <div class="ms-wrap ms-hero__inner">
          <div class="ms-hero__eyebrow ms-rise" style="--d:0s">
            <span class="ms-eyebrow-badge">
              <span class="ms-eyebrow-dot" aria-hidden="true"></span>
              <span>${templateCount} interactive themes from ₹29</span>
            </span>
            <button type="button" class="ms-promo-chip" id="btnCopyLaunchCode">Apply 50% code LAUNCH50</button>
          </div>

          <h1 class="ms-hero__title" id="hero-h">
            <span class="ms-line"><span class="ms-line__in" style="--d:0.08s">Send a gift world</span></span>
            <span class="ms-line"><span class="ms-line__in" style="--d:0.18s"><em>they’ll actually</em> keep</span></span>
          </h1>

          <p class="ms-hero__sub ms-rise" style="--d:0.28s">
            Pick a walkable 3D gallery, candle-lit cake or wax-sealed letter. Add photos and music, preview every scene free, and share one WhatsApp link.
          </p>

          <div class="ms-notes-layer" aria-hidden="true">
            <div class="ms-note ms-note--left">
              <span>Preview every scene free</span>
              <svg class="ms-doodle-arrow" viewBox="0 0 92 64" fill="none">
                <path d="M12 6C24 28 48 44 82 54" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M72 46l11 8-13 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="ms-note ms-note--right">
              <span>Opens in 1 WhatsApp tap</span>
              <svg class="ms-doodle-arrow" viewBox="0 0 96 68" fill="none">
                <path d="M80 8C64 30 42 46 12 56" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M22 47 10 57l14 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </div>

        <!-- SIGNATURE: CURVED CYLINDER CAROUSEL -->
        <div class="ms-arc-wrap ms-rise" style="--d:0.34s">
          <div class="ms-arc-stage" id="msArcStage" role="region" aria-label="Interactive gift theme preview carousel — drag to spin or click any card to preview">
            ${carouselList.map((t) => {
              const price = getTemplatePricingDisplay(t.id, paymentConfig);
              const priceText = price.isFree ? 'Free' : `₹${price.salePrice}`;
              return `
                <div class="ms-arc-card" data-tid="${esc(t.id)}" tabindex="0" role="button" aria-label="Preview ${esc(t.name)}">
                  <img src="/images/previews/${esc(t.id)}.webp" alt="${esc(t.name)}" draggable="false" />
                  <div class="ms-arc-card__scrim"></div>
                  <div class="ms-arc-card__meta">
                    <span class="ms-arc-card__play" aria-hidden="true">${PLAY_SVG}</span>
                    <div class="ms-arc-card__text">
                      <span class="ms-arc-card__name">${esc(t.name)}</span>
                      <span class="ms-arc-card__price">${priceText}</span>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="ms-wrap ms-hero__cta-bar ms-rise" style="--d:0.42s">
          <div class="ms-cta-ring-wrap">
            <div class="ms-note ms-note--cta" aria-hidden="true">
              <span>From ₹29 · UPI</span>
              <svg viewBox="0 0 46 28" fill="none">
                <path d="M4 22C16 18 28 14 40 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
                <path d="M32 5l9 3-5 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="ms-dashed-ring">
              <a class="ms-cta-primary" href="#themes" id="btnHeroStart">
                <span>Start a gift</span>
                ${ARROW_SVG}
              </a>
            </div>
          </div>

          <button type="button" class="ms-cta-secondary" id="btnHeroUnwrap">
            ${PLAY_SVG}
            <span>Watch 3D museum demo</span>
          </button>
        </div>
      </section>

      <!-- SHEET 1: DARK EDITORIAL MANIFESTO (SCROLL-LINKED WORD REVEAL) -->
      <section class="ms-sheet ms-sheet--dark ms-manifesto" id="manifesto" aria-labelledby="manifesto-eyebrow">
        <div class="ms-wrap">
          <p class="ms-mono-label" id="manifesto-eyebrow">[ 01 · WHY CELEBRATION STUDIO ]</p>
          <p class="ms-manifesto__copy" id="msManifestoCopy">
            ${MANIFESTO_WORDS.map((w) => `<span class="ms-word">${esc(w)}</span>`).join(' ')}
          </p>

          <div class="ms-manifesto__stats">
            <div class="ms-stat">
              <span class="ms-stat__num">${templateCount}</span>
              <span class="ms-stat__label">Handcrafted 3D rooms, cakes &amp; letters</span>
            </div>
            <div class="ms-stat">
              <span class="ms-stat__num">₹29</span>
              <span class="ms-stat__label">One-time UPI checkout on launch</span>
            </div>
            <div class="ms-stat">
              <span class="ms-stat__num">0</span>
              <span class="ms-stat__label">Apps or logins needed to open</span>
            </div>
          </div>
        </div>
      </section>

      <!-- SHEET 2: INTERACTIVE THEMES CATALOGUE -->
      <section class="ms-sheet ms-sheet--paper ms-themes" id="themes" aria-labelledby="themes-h">
        <div class="ms-wrap">
          <div class="ms-section-head">
            <div>
              <p class="ms-mono-label">[ 02 · GIFT COLLECTION ]</p>
              <h2 id="themes-h">Pick a theme. <em>Watch every scene free.</em></h2>
            </div>
            <div class="ms-recipient-box">
              <label for="heroNameInput">Personalize for</label>
              <input id="heroNameInput" type="text" maxlength="24" value="${esc(heroRecipient)}" placeholder="Recipient name" autocomplete="off" />
            </div>
          </div>

          <div class="ms-filter-bar" role="tablist" aria-label="Filter themes by occasion">
            ${FILTERS.map((f) => `
              <button type="button" role="tab" aria-selected="${f.id === activeFilter}" class="ms-filter-tab ${f.id === activeFilter ? 'is-active' : ''}" data-filter="${f.id}">
                ${f.label}
              </button>
            `).join('')}
          </div>

          <div class="ms-gift-grid" id="gzGrid">
            ${templates.map((t) => renderCatalogCard(t, heroRecipient, paymentConfig)).join('')}
          </div>

          <div class="ms-catalog-more">
            <span class="ms-muted-note" id="csThemeCountNote">Showing featured themes (${templateCount} total in studio)</span>
            <button type="button" class="ms-pill-btn ms-pill-btn--outline" id="btnToggleAllThemes">Show all ${templateCount} themes</button>
          </div>
        </div>
      </section>

      <!-- SHEET 3: CAPABILITIES & LIVE GIFT CONTROLS -->
      <section class="ms-sheet ms-sheet--dark ms-worlds" id="worlds" aria-labelledby="worlds-h">
        <div class="ms-wrap">
          <div class="ms-worlds__grid">
            <div class="ms-worlds__left">
              <p class="ms-mono-label">[ 03 · STUDIO CRAFT ]</p>
              <h2 id="worlds-h">Private media, synced music, and <em>midnight timing.</em></h2>

              <div class="ms-cap-tabs" role="tablist" aria-label="Studio capabilities">
                <button type="button" class="ms-cap-tab is-active" role="tab" id="tab-vault" data-cap="vault" aria-selected="true">Private vault</button>
                <button type="button" class="ms-cap-tab" role="tab" id="tab-audio" data-cap="audio" aria-selected="false">Music links</button>
                <button type="button" class="ms-cap-tab" role="tab" id="tab-3d" data-cap="3d" aria-selected="false">3D spaces</button>
              </div>

              <div class="ms-cap-copy" id="msCapCopy">
                <p data-cap-panel="vault">Uploaded Polaroids and voice recordings stay scoped inside your personal account vault instead of open shared folders.</p>
                <p data-cap-panel="audio" hidden>Attach curated songs, upload custom MP3 files, or embed Spotify and YouTube tracks straight into the reveal.</p>
                <p data-cap-panel="3d" hidden>Walkable Three.js photo museums, twilight sky lanterns, interactive candles and wax-sealed letters in any phone browser.</p>
              </div>

              <!-- Interactive Seal Preview Control -->
              <div class="ms-seal-card" id="msSealCard">
                <div class="ms-seal-card__head">
                  <span>Gift seal for <strong id="msSealRecipient">${esc(heroRecipient)}</strong></span>
                  <span class="ms-seal-badge" id="msSealBadge">Armed</span>
                </div>
                <div class="ms-seal-row">
                  <div>
                    <div class="ms-seal-row__title">Midnight countdown lock</div>
                    <div class="ms-seal-row__sub">Unlocks at 00:00 on their birthday</div>
                  </div>
                  <button type="button" class="ms-switch is-on" role="switch" aria-checked="true" data-seal-toggle="countdown" aria-label="Toggle midnight countdown lock"><i></i></button>
                </div>
                <div class="ms-seal-row">
                  <div>
                    <div class="ms-seal-row__title">Four-digit gift passcode</div>
                    <div class="ms-seal-row__sub">Optional PIN gate on the opening screen</div>
                  </div>
                  <button type="button" class="ms-switch is-on" role="switch" aria-checked="true" data-seal-toggle="pin" aria-label="Toggle four-digit passcode"><i></i></button>
                </div>
              </div>

              <div class="ms-worlds__actions">
                <a class="ms-pill-btn ms-pill-btn--light" href="/studio" id="btnBuilderOpen">
                  <span>Open editor for ${esc(heroRecipient)}</span>
                  ${ARROW_SVG}
                </a>
              </div>
            </div>

            <div class="ms-worlds__stage">
              <div class="ms-stage-frame">
                <img class="is-active" data-cap-stage="vault" src="/images/showcase/couple-memories.webp" alt="Private account photo vault showcase" width="640" height="520" loading="lazy" />
                <img data-cap-stage="audio" src="/images/showcase/soundtrack-player.webp" alt="Gift soundtrack and Spotify player showcase" width="640" height="520" loading="lazy" />
                <img data-cap-stage="3d" src="/images/showcase/enter-world.webp" alt="Interactive 3D birthday celebration room showcase" width="640" height="520" loading="lazy" />
              </div>

              <div class="ms-steps-row">
                <div class="ms-step">
                  <span class="ms-step__idx">01</span>
                  <h3>Save in your vault</h3>
                  <p>Photos &amp; MP3s stay tied to your account.</p>
                </div>
                <div class="ms-step">
                  <span class="ms-step__idx">02</span>
                  <h3>Preview every scene</h3>
                  <p>Play every animation before paying a rupee.</p>
                </div>
                <div class="ms-step">
                  <span class="ms-step__idx">03</span>
                  <h3>Send one link</h3>
                  <p>Pay once by UPI and share on WhatsApp.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SHEET 4: PRICING & FAQ -->
      <section class="ms-sheet ms-sheet--paper ms-pricing" id="pricing" aria-labelledby="pricing-h">
        <div class="ms-wrap">
          <div class="ms-pricing__grid">
            <div class="ms-pricing__intro">
              <p class="ms-mono-label">[ 04 · PRICING ]</p>
              <h2 id="pricing-h">Pay once per link, <em>or unlock everything.</em></h2>
              <p>Unlimited browser previews and edits before checkout. Pay once via Razorpay UPI, card or netbanking.</p>

              <div class="ms-pay-marks" aria-label="Supported payment and delivery platforms">
                <img src="/assets/icons/google-pay.svg" width="24" height="24" loading="lazy" alt="Google Pay UPI supported" />
                <img src="/assets/icons/apple-pay.svg" width="24" height="24" loading="lazy" alt="Apple Pay supported" />
                <img src="/assets/icons/whatsapp.svg" width="24" height="24" loading="lazy" alt="WhatsApp link delivery" />
              </div>

              <a class="ms-link-arrow" href="/plus" data-spa-nav="/plus">
                <span>Compare Studio Plus tiers</span>
                ${ARROW_SVG}
              </a>
            </div>

            <div class="ms-plan-card">
              <div class="ms-plan-card__head">
                <h3>Single Gift Link</h3>
                <span class="ms-plan-tag">One-time</span>
              </div>
              <p class="ms-plan-card__desc">For one birthday, anniversary, wedding invite or apology card.</p>
              <div class="ms-plan-card__price">From ₹29</div>
              <a class="ms-pill-btn ms-pill-btn--outline ms-plan-card__cta" href="#themes" id="btnPricingSingle">Pick a theme</a>
              <ul class="ms-check-list">
                <li>Unlimited full-screen demo edits before checkout</li>
                <li>Permanent short URL for WhatsApp sharing</li>
                <li>Midnight countdown lock &amp; optional 4-digit PIN</li>
                <li>One-time Razorpay UPI, card or netbanking payment</li>
              </ul>
            </div>

            <div class="ms-plan-card ms-plan-card--featured">
              <div class="ms-plan-card__head">
                <h3>Celebration Plus</h3>
                <span class="ms-plan-tag ms-plan-tag--accent">Unlimited</span>
              </div>
              <p class="ms-plan-card__desc">For creators gifting multiple friends across every occasion.</p>
              <div class="ms-plan-card__price">All ${templateCount} themes</div>
              <a class="ms-pill-btn ms-pill-btn--light ms-plan-card__cta" href="/plus" data-spa-nav="/plus" id="btnPricingPlus">
                <span>Explore Plus pass</span>
                ${ARROW_SVG}
              </a>
              <ul class="ms-check-list">
                <li>Includes every 3D room, museum &amp; cinema theme</li>
                <li>Create and publish unlimited personalized links</li>
                <li>Extended account vault storage for high-res media</li>
                <li>Instant activation tied straight to your account</li>
              </ul>
            </div>
          </div>

          <div class="ms-faq" id="faq" aria-labelledby="faq-h">
            <div class="ms-faq__intro">
              <p class="ms-mono-label">[ 05 · QUESTIONS ]</p>
              <h2 id="faq-h">Everything answered <em>up front.</em></h2>
              <p>How free previews, private media, Razorpay checkout, and shared WhatsApp links work.</p>
              <a class="ms-pill-btn ms-pill-btn--outline" href="/contact" data-spa-nav="/contact">
                <span>Contact support</span>
                ${ARROW_SVG}
              </a>
            </div>

            <div class="ms-faq__list">
              <div class="ms-faq__item">
                <h3>Can I preview the full website before paying?</h3>
                <p>Yes. Every template can be customized and played end-to-end free inside your browser before checkout.</p>
              </div>
              <div class="ms-faq__item">
                <h3>Which payment methods are supported?</h3>
                <p>Checkout runs through Razorpay supporting Google Pay, PhonePe, Paytm, BHIM UPI, cards and netbanking.</p>
              </div>
              <div class="ms-faq__item">
                <h3>Do recipients need an app or account to open it?</h3>
                <p>Never. Recipients tap your shared link and open the experience directly in Chrome or Safari.</p>
              </div>
              <div class="ms-faq__item">
                <h3>Are my uploaded photos and audio kept private?</h3>
                <p>Yes. Signed-in uploads stay inside your personal account vault so strangers cannot list or browse your media.</p>
              </div>
              <div class="ms-faq__item">
                <h3>Can I lock the gift until midnight on their birthday?</h3>
                <p>Yes. Switch on Countdown Lock in the editor to keep pages sealed behind a live timer and optional passcode.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- FOOTER: MONUMENTAL DARK CLOSE -->
    <footer class="ms-footer" id="contact" aria-labelledby="close-h">
      <div class="ms-wrap">
        <div class="ms-footer__cta">
          <div>
            <h2 id="close-h">Send something <em>they will keep.</em></h2>
            <p>One-time UPI checkout via Razorpay. Zero subscriptions.</p>
          </div>
          <a class="ms-pill-btn ms-pill-btn--light ms-footer__cta-btn" href="#themes" id="btnFinalStart">
            <span>Start a gift</span>
            ${ARROW_SVG}
          </a>
        </div>

        <p class="ms-footer__wordmark" aria-hidden="true">Celebration Studio</p>

        <div class="ms-footer__cols">
          <div class="ms-footer__brand">
            <a class="ms-nav__logo ms-nav__logo--footer" href="#top">
              <img src="/images/brand/logo-square.png" alt="Celebration Studio logo" width="28" height="28" />
              <span>Celebration Studio</span>
            </a>
            <p>Personalized 3D worlds, birthday cakes and love letters in one link.</p>
          </div>

          <div class="ms-footer__col">
            <h3>Studio</h3>
            <ul>
              <li><a href="#themes">Themes</a></li>
              <li><a href="#worlds">Capabilities</a></li>
              <li><a href="/studio" data-spa-nav="/studio">Open Editor</a></li>
              <li><a href="/plus" data-spa-nav="/plus">Studio Plus</a></li>
            </ul>
          </div>

          <div class="ms-footer__col">
            <h3>Occasions</h3>
            <ul>
              <li><a href="/happy-birthday-website" data-spa-nav="/happy-birthday-website">Birthday sites</a></li>
              <li><a href="/wishing-website" data-spa-nav="/wishing-website">Wishing links</a></li>
              <li><a href="/birthday-website-for-girlfriend" data-spa-nav="/birthday-website-for-girlfriend">Partner gifts</a></li>
              <li><a href="/3d-birthday-website" data-spa-nav="/3d-birthday-website">3D rooms</a></li>
            </ul>
          </div>

          <div class="ms-footer__col">
            <h3>Billing</h3>
            <ul>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#faq">Questions</a></li>
              <li><a href="/refunds" data-spa-nav="/refunds">Refunds</a></li>
              <li><a href="/dev-dashboard" data-spa-nav="/dev-dashboard" rel="nofollow">Dev Console</a></li>
            </ul>
          </div>

          <div class="ms-footer__col">
            <h3>Legal</h3>
            <ul>
              <li><a href="/about" data-spa-nav="/about">About</a></li>
              <li><a href="/terms" data-spa-nav="/terms">Terms</a></li>
              <li><a href="/privacy" data-spa-nav="/privacy">Privacy</a></li>
              <li><a href="/contact" data-spa-nav="/contact">Contact</a></li>
            </ul>
          </div>
        </div>

        <div class="ms-footer__legal">
          <span>&copy; 2026 Celebration Studio</span>
          <span>Made for lasting digital keepsakes</span>
        </div>
      </div>
    </footer>
  `;

  bindSpaLinks(root, (path) => {
    cleanupRuntime();
    onNavigate(path);
  });

  // Trigger entrance choreography cleanly on next frame
  requestAnimationFrame(() => {
    root.classList.add('is-loaded');
  });

  const startEditor = async (tid = null, { openOccasionPicker = !tid } = {}) => {
    const { requireUserAuth } = await import('../authModal.js');
    const customRecipient = root.querySelector('#heroNameInput')?.value?.trim() || '';
    requireUserAuth({
      reason: 'Sign in or create a free account to customize this celebration and keep your photos & songs safely on your account.',
      onSuccess: () => {
        cleanupRuntime();
        if (tid) {
          studioStore.selectTemplate(tid);
          const curData = studioStore.getState().activeData || {};
          studioStore.updateCelebrationData({ ...curData, recipientName: heroRecipient || 'Someone Special' });
        }
        onOpenEditor(tid, {
          openOccasionPicker,
          recipientName: customRecipient || null
        });
      }
    });
  };

  root.querySelector('#btnLandingStart')?.addEventListener('click', (e) => { e.preventDefault(); startEditor(); });
  root.querySelector('#btnHeroStart')?.addEventListener('click', (e) => { e.preventDefault(); startEditor(); });
  root.querySelector('#btnBuilderOpen')?.addEventListener('click', (e) => { e.preventDefault(); startEditor('long_romance'); });
  root.querySelector('#btnFinalStart')?.addEventListener('click', (e) => { e.preventDefault(); startEditor(); });
  root.querySelector('#btnHeroUnwrap')?.addEventListener('click', () => {
    trackFunnelEvent('template_preview', { templateId: 'real_3d_museum' });
    renderFullScreenPreview('real_3d_museum');
  });

  // Mobile menu drawer with scroll lock & Esc close
  const burgerBtn = root.querySelector('#btnNavBurger');
  const mobileDrawer = root.querySelector('#msMobileDrawer');
  const setDrawerOpen = (open) => {
    if (!burgerBtn || !mobileDrawer) return;
    burgerBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burgerBtn?.addEventListener('click', () => {
    const isOpen = burgerBtn.getAttribute('aria-expanded') === 'true';
    setDrawerOpen(!isOpen);
  });
  mobileDrawer?.querySelectorAll('[data-drawer-link]').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  // Expand all themes toggle
  const themesSec = root.querySelector('#themes');
  const toggleBtn = root.querySelector('#btnToggleAllThemes');
  toggleBtn?.addEventListener('click', () => {
    expandedAll = !expandedAll;
    themesSec?.classList.toggle('is-expanded', expandedAll);
    if (toggleBtn) {
      toggleBtn.textContent = expandedAll ? 'Show featured themes' : `Show all ${templateCount} themes`;
    }
  });

  // Live Recipient typing updates seal preview, editor CTA & aria labels
  const nameInp = root.querySelector('#heroNameInput');
  nameInp?.addEventListener('input', () => {
    heroRecipient = nameInp.value.trim() || 'Your Beloved';
    const sealRec = root.querySelector('#msSealRecipient');
    const builderBtnSpan = root.querySelector('#btnBuilderOpen span');
    if (sealRec) sealRec.textContent = heroRecipient;
    if (builderBtnSpan) builderBtnSpan.textContent = `Open editor for ${heroRecipient}`;
  });

  // Capability tabs (#worlds)
  const capTabs = root.querySelectorAll('.ms-cap-tab');
  const capPanels = root.querySelectorAll('[data-cap-panel]');
  const capStages = root.querySelectorAll('[data-cap-stage]');
  capTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-cap');
      capTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      capPanels.forEach((p) => {
        p.hidden = p.getAttribute('data-cap-panel') !== target;
      });
      capStages.forEach((img) => {
        img.classList.toggle('is-active', img.getAttribute('data-cap-stage') === target);
      });
    });
  });

  // Interactive Gift Seal switches
  const sealBadge = root.querySelector('#msSealBadge');
  const sealSwitches = root.querySelectorAll('[data-seal-toggle]');
  const syncSealBadge = () => {
    if (!sealBadge) return;
    const activeCount = Array.from(sealSwitches).filter((s) => s.classList.contains('is-on')).length;
    sealBadge.textContent = activeCount === 0 ? 'Open immediately' : (activeCount === 2 ? 'Sealed & PIN' : '1 lock active');
    sealBadge.classList.toggle('is-open', activeCount === 0);
  };
  sealSwitches.forEach((sw) => {
    sw.addEventListener('click', () => {
      const next = !sw.classList.contains('is-on');
      sw.classList.toggle('is-on', next);
      sw.setAttribute('aria-checked', String(next));
      syncSealBadge();
    });
  });

  // Open Cart & Auth lazily
  const openCart = async () => {
    const { openCartDrawer } = await import('../cartDrawer.js');
    openCartDrawer({
      onEditItem: (item) => {
        cleanupRuntime();
        studioStore.selectTemplate(item.templateId);
        onOpenEditor(item.templateId);
      }
    });
  };
  root.querySelector('#btnNavCart')?.addEventListener('click', openCart);
  const openAuth = async () => {
    if (!getAuthState().user) {
      cleanupRuntime();
      if (typeof onNavigate === 'function') {
        onNavigate('/login');
      } else {
        window.location.href = '/login';
      }
      return;
    }
    const { openAuthModal } = await import('../authModal.js');
    openAuthModal('login');
  };
  root.querySelector('#btnNavAuth')?.addEventListener('click', openAuth);
  root.querySelector('#btnMobileAuth')?.addEventListener('click', openAuth);

  initAuth();
  const unsubAuth = subscribeAuth((authState) => {
    if (!document.contains(root)) {
      unsubAuth();
      return;
    }
    const label = formatAuthNavLabel(authState.user);
    const lbl = root.querySelector('#navAuthLabel');
    const mobLbl = root.querySelector('#mobileAuthLabel');
    if (lbl) lbl.textContent = label;
    if (mobLbl) mobLbl.textContent = label;
  });

  function syncCartBadges() {
    const count = cartStore.getCount();
    const el = root.querySelector('#navCartCount');
    if (el) el.textContent = String(count);
  }

  // Launch Promo Copy
  const promoBtn = root.querySelector('#btnCopyLaunchCode');
  promoBtn?.addEventListener('click', () => {
    setPendingCoupon('LAUNCH50');
    try { navigator.clipboard?.writeText('LAUNCH50')?.catch?.(() => {}); } catch { /* ignore */ }
    const orig = promoBtn.textContent;
    promoBtn.textContent = 'LAUNCH50 applied';
    setTimeout(() => {
      if (document.contains(promoBtn)) promoBtn.textContent = orig;
    }, 2200);
  });

  // Theme Grid Filtering & Card Actions
  const grid = root.querySelector('#gzGrid');
  function paintGrid() {
    if (!grid) return;
    const visible = templates.filter((t) => matchesFilter(t, activeFilter, paymentConfig));
    grid.innerHTML = visible.map((t) => renderCatalogCard(t, heroRecipient, paymentConfig)).join('');
  }

  grid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    e.stopPropagation();
    const tid = btn.getAttribute('data-tid');
    const action = btn.getAttribute('data-act');
    if (!tid) return;
    if (action === 'preview') {
      trackFunnelEvent('template_preview', { templateId: tid });
      renderFullScreenPreview(tid);
    } else if (action === 'add-cart') {
      if (cartStore.hasTemplate(tid)) {
        openCart();
      } else {
        import('../authModal.js').then(({ requireUserAuth }) => {
          requireUserAuth({
            reason: 'Sign in so items in your cart, uploaded photos, and purchases stay linked to your account.',
            onSuccess: () => {
              cartStore.addItem({ templateId: tid, recipientName: heroRecipient });
            }
          });
        });
      }
    } else {
      startEditor(tid);
    }
  });

  function applyFilter(nextFilter) {
    activeFilter = nextFilter || 'all';
    root.querySelectorAll('#themes .ms-filter-tab[data-filter]').forEach((b) => {
      const isSelected = b.getAttribute('data-filter') === activeFilter;
      b.classList.toggle('is-active', isSelected);
      b.setAttribute('aria-selected', String(isSelected));
    });
    paintGrid();
  }

  root.querySelectorAll('#themes .ms-filter-tab[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.getAttribute('data-filter') || 'all'));
  });

  const unsubCart = cartStore.subscribe(() => {
    if (!document.contains(root)) {
      unsubCart();
      return;
    }
    syncCartBadges();
    paintGrid();
  });

  fetchPaymentConfig().then((cfg) => {
    if (!cfg || !document.contains(root)) return;
    paymentConfig = cfg;
    paintGrid();
    // Update carousel price pills too
    root.querySelectorAll('.ms-arc-card').forEach((card) => {
      const tid = card.getAttribute('data-tid');
      const priceEl = card.querySelector('.ms-arc-card__price');
      if (tid && priceEl) {
        const p = getTemplatePricingDisplay(tid, cfg);
        priceEl.textContent = p.isFree ? 'Free' : `₹${p.salePrice}`;
      }
    });
  });

  // =========================================================================
  // Curved Cylinder Carousel + Scroll-Linked Manifesto + Nav Scroll State
  // =========================================================================
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const arcStage = root.querySelector('#msArcStage');
  const arcCards = arcStage ? Array.from(arcStage.querySelectorAll('.ms-arc-card')) : [];
  const manifestoEl = root.querySelector('#manifesto');
  const manifestoWords = manifestoEl ? Array.from(manifestoEl.querySelectorAll('.ms-word')) : [];
  const navEl = root.querySelector('#msNav');

  let rafId = 0;
  let scrollPos = 0;
  let dragVelocity = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let dragMoved = 0;
  let lastPointerX = 0;
  let lastPointerTime = 0;
  let lastFrameTime = performance.now();

  function layoutArc(now) {
    if (!arcStage || arcCards.length === 0) return;
    const cw = arcStage.clientWidth || window.innerWidth;
    const ch = arcStage.clientHeight || 340;
    const isMobile = cw <= 820;
    const u = isMobile ? Math.max(0.5, cw / 640) : Math.min(1.08, Math.max(0.68, cw / 1440));
    const pitch = (isMobile ? 168 : 202) * u;
    const totalW = arcCards.length * pitch;
    const cx = cw * 0.5;
    const halfSpan = Math.max(isMobile ? cw * 0.52 : cw * 0.49, 280);

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (!isDragging && !reducedMotion) {
      if (Math.abs(dragVelocity) > 1.5) {
        scrollPos += dragVelocity * dt;
        dragVelocity *= Math.exp(-3.4 * dt);
      } else {
        dragVelocity = 0;
        scrollPos += 36 * u * dt;
      }
    }

    for (let i = 0; i < arcCards.length; i++) {
      const card = arcCards[i];
      let t = (i * pitch - scrollPos) % totalW;
      if (t > totalW * 0.5) t -= totalW;
      if (t < -totalW * 0.5) t += totalW;

      const normT = t / halfSpan;
      const x = cx + t * (1 + 0.083 * normT * normT);
      const d = Math.min(1.2, Math.abs(x - cx) / halfSpan);
      const w = (174 + 46 * d * d) * u;

      const qL = Math.min(1.2, Math.abs((x - w * 0.5) - cx) / halfSpan);
      const qR = Math.min(1.2, Math.abs((x + w * 0.5) - cx) / halfSpan);
      const baseH = isMobile ? 204 : 254;
      const curveH = isMobile ? 62 : 86;
      const hL = (baseH + curveH * Math.pow(qL, 2.5)) * u;
      const hR = (baseH + curveH * Math.pow(qR, 2.5)) * u;
      const maxH = Math.max(hL, hR);
      const cy = ch * 0.52 - (10 * d * d * u);

      if (x + w * 0.65 < -80 || x - w * 0.65 > cw + 80) {
        card.style.visibility = 'hidden';
        continue;
      }

      card.style.visibility = 'visible';
      card.style.width = `${w.toFixed(1)}px`;
      card.style.height = `${maxH.toFixed(1)}px`;
      card.style.transform = `translate3d(${(x - w * 0.5).toFixed(1)}px, ${(cy - maxH * 0.5).toFixed(1)}px, 0)`;
      card.style.zIndex = String(Math.round(10 + d * 20));
      card.style.clipPath = sanitizeQuadPath(w, hL, hR, 15 * u);
    }

    if (!reducedMotion && document.contains(arcStage)) {
      rafId = requestAnimationFrame(layoutArc);
    }
  }

  function updateManifestoAndNav() {
    if (!document.contains(root)) return;
    if (navEl) {
      navEl.classList.toggle('is-scrolled', window.scrollY > 36);
    }
    if (manifestoEl && manifestoWords.length) {
      if (reducedMotion) {
        manifestoWords.forEach((w) => w.classList.add('is-lit'));
        return;
      }
      const rect = manifestoEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const raw = (vh * 0.78 - rect.top) / (vh * 0.56);
      const progress = Math.max(0, Math.min(1, raw));
      const litFloat = progress * (manifestoWords.length + 2);
      for (let i = 0; i < manifestoWords.length; i++) {
        manifestoWords[i].classList.toggle('is-lit', i < litFloat);
      }
    }
  }

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    dragMoved = 0;
    dragVelocity = 0;
    dragStartX = e.clientX;
    dragStartPos = scrollPos;
    lastPointerX = e.clientX;
    lastPointerTime = performance.now();
    arcStage?.classList.add('is-dragging');
    arcStage?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    dragMoved = Math.max(dragMoved, Math.abs(dx));
    scrollPos = dragStartPos - dx;
    const now = performance.now();
    const dt = Math.max(0.008, (now - lastPointerTime) / 1000);
    dragVelocity = (lastPointerX - e.clientX) / dt;
    lastPointerX = e.clientX;
    lastPointerTime = now;
    if (reducedMotion) layoutArc(now);
  };

  const onPointerUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    arcStage?.classList.remove('is-dragging');
    if (arcStage?.hasPointerCapture?.(e.pointerId)) {
      arcStage.releasePointerCapture(e.pointerId);
    }
    if (dragMoved < 6) {
      const card = e.target.closest('.ms-arc-card');
      const tid = card?.getAttribute('data-tid');
      if (tid) {
        trackFunnelEvent('template_preview', { templateId: tid });
        renderFullScreenPreview(tid);
      }
    }
  };

  const onKeyCard = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.ms-arc-card');
      const tid = card?.getAttribute('data-tid');
      if (tid) {
        e.preventDefault();
        trackFunnelEvent('template_preview', { templateId: tid });
        renderFullScreenPreview(tid);
      }
    }
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') setDrawerOpen(false);
  };

  const onResize = () => {
    if (window.innerWidth > 860) setDrawerOpen(false);
    if (reducedMotion) layoutArc(performance.now());
  };

  arcStage?.addEventListener('pointerdown', onPointerDown);
  arcStage?.addEventListener('pointermove', onPointerMove);
  arcStage?.addEventListener('pointerup', onPointerUp);
  arcStage?.addEventListener('pointercancel', onPointerUp);
  arcStage?.addEventListener('keydown', onKeyCard);
  window.addEventListener('scroll', updateManifestoAndNav, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('keydown', onEsc);

  function cleanupRuntime() {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', updateManifestoAndNav);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onEsc);
    setDrawerOpen(false);
    unsubAuth();
    unsubCart();
  }
  root.__csCleanup = cleanupRuntime;

  if (!preserveScroll && !window.location.hash) {
    scrollToTopInstant();
  }
  updateManifestoAndNav();
  layoutArc(performance.now());
}
