/**
 * @file src/studio/components/landingPage.js
 * @description Celebration Studio storefront (SubhSandesh-inspired conversion flow in Nocturne + Acid-Lime brand),
 * featuring Shop by Occasion, comparison block, template price strips, Add to Cart, Cart Drawer, and full-screen previews.
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { getActiveCelebrationData } from '../../services/sitePersistenceService.js';
import { fetchPaymentConfig, getTemplatePricingDisplay, setPendingCoupon } from '../../services/paymentService.js';
import { trackFunnelEvent } from '../../services/analyticsService.js';
import { initAuth, getAuthState, subscribeAuth } from '../../services/authService.js';
import { openAuthModal, formatAuthNavLabel } from '../authModal.js';
import { cartStore } from '../../state/cartStore.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { renderViewerApp } from '../../viewer/viewerApp.js';
import { openCartDrawer } from '../cartDrawer.js';
import { renderStudioIcons } from '../icons.js';

const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const FILTERS = [
  { id: 'all', label: 'All Worlds' },
  { id: 'popular', label: 'Best Sellers' },
  { id: 'romance', label: 'Romance' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'sorry', label: 'Apology' },
  { id: '3d', label: '3D Worlds' },
  { id: 'under80', label: 'Under ₹80' }
];

const CARD_HIGHLIGHTS = {
  real_3d_museum: { tag: 'Flagship 3D', perks: ['Custom 3D Avatars', '12 Emotes + Ring/Rose', '4-Player Walk'] },
  long_romance: { tag: 'Best Seller', perks: ['9-Scene Flow', 'Cupid + Sky Lanterns', 'Memory Book'] },
  our_museum: { tag: '3D Multiplayer', perks: ['Walkable 3D Wing', 'Spotlight Frames', 'Proposal Stage'] },
  ever_tide: { tag: 'Most Immersive', perks: ['3D Sunset Cove', 'Towed Sky Plane', '12Hz Multiplayer'] },
  wedding_invite: { tag: 'Royal Favorite', perks: ['Ganesh Shloka', 'Scratch Save-the-Date', 'Guest RSVP'] },
  'paigaam-bloom-birthday': { tag: 'Flagship 3D', perks: ['12-Act WebGL', '28-Petal Rose', 'Cake Blowout'] },
  birthday_paigaam: { tag: 'Customer Choice', perks: ['Secret PIN', 'Cassette Voice Note', 'Scrapbook'] },
  bloom_reveal: { tag: 'Viral Reveal', perks: ['4-Digit PIN', '88-Flower Vortex', 'Love Letter'] },
  blossom: { tag: '60s Reel', perks: ['Spinning Vinyl', 'Polaroid Stack', 'Beat-Synced'] },
  tree: { tag: '35mm Cinema', perks: ['Sunset Film Look', 'Fireflies', 'Director Letter'] },
  birthday: { tag: '7 Art Worlds', perks: ['Wish Cake', 'Polaroid Wall', 'Custom Song'] },
  sorry: { tag: 'Sincere Gift', perks: ['Storm-to-Dawn', 'Lantern Promises', 'Peace Treaty'] },
  kintsugi_apology: { tag: 'WebGL Art', perks: ['Gold-Veined 3D Heart', '5 Acts', 'Ambient Rain'] },
  kitten_wish: { tag: 'Super Cute', perks: ['3D Plush Kitten', 'Airmail Letter', 'Confetti Finale'] },
  kitten_sorry: { tag: 'Comedy Hit', perks: ['Emergency Petition', '4K Kitty Tears', 'Treat Coupon'] }
};

const BUYER_REVIEWS = [
  {
    tid: 'long_romance',
    quote: '“She cried at the sky lanterns and kept the link pinned in our WhatsApp chat. Easily worth 10x ₹129.”',
    author: 'Rohan M. · Anniversary Gift',
    themeLabel: 'Long Romance Masterpiece'
  },
  {
    tid: 'our_museum',
    quote: '“Built a whole 3D gallery of our 4 years together in 10 minutes. Best birthday reaction I have ever seen.”',
    author: 'Ananya S. · Birthday Surprise',
    themeLabel: 'Our Museum (3D)'
  },
  {
    tid: 'wedding_invite',
    quote: '“Family loved the sacred Shloka, carved doors & instant itinerary. Saved thousands on printed cards.”',
    author: 'Karthik & Meera · Wedding Invite',
    themeLabel: 'Royal Wedding Invitation'
  },
  {
    tid: 'kitten_sorry',
    quote: '“She refused to pick up calls, then laughed out loud at the crying 3D kitten petition and texted me back.”',
    author: 'Arjun V. · Instant Truce',
    themeLabel: 'Comedy Sorry Kitten'
  }
];

const OCCASIONS = [
  { id: 'birthday', icon: 'cake', title: 'Birthday', sub: 'Janam Din · 3D & Music', tag: 'Most Popular' },
  { id: 'romance', icon: 'heart', title: 'Romance', sub: 'Dil Se · Long Distance', tag: '9-Scene Flow' },
  { id: 'wedding', icon: 'gem', title: 'Wedding', sub: 'Shaadi · Itinerary & RSVP', tag: 'Bilingual' },
  { id: 'sorry', icon: 'flame', title: 'Apology', sub: 'Maafi · Lanterns & Treaty', tag: 'Sincere' },
  { id: '3d', icon: 'globe', title: '3D Worlds', sub: 'Virtual Museum & Island', tag: 'Multiplayer' }
];

const STORY_CARDS = [
  { src: '/images/stories/story-09.png', label: '3D Memory Gift' },
  { src: '/images/stories/story-02.png', label: 'Visual Worlds' },
  { src: '/images/stories/story-08.png', label: 'Zero App Required' },
  { src: '/images/stories/story-01.png', label: 'Mixtape Soundtracks' },
  { src: '/images/stories/story-11.png', label: 'Birthday in 3D' },
  { src: '/images/stories/story-06.png', label: 'Interactive Cards' },
  { src: '/images/stories/story-05.png', label: 'Instant Web Links' },
  { src: '/images/stories/story-07.png', label: 'Built to Move Them' }
];

function getTemplateCategories(tid) {
  const cats = [];
  if (['long_romance', 'our_museum', 'real_3d_museum', 'ever_tide', 'wedding_invite', 'bloom_reveal', 'paigaam-bloom-birthday'].includes(tid)) {
    cats.push('popular');
  }
  if (tid === 'paigaam-bloom-birthday') cats.push('birthday', 'romance');
  if (tid === 'ever_tide') cats.push('3d', 'romance');
  if (['wedding_invite', 'wedding', 'shubh_weds'].includes(tid)) cats.push('wedding');
  if (['our_museum', 'real_3d_museum'].includes(tid)) cats.push('3d');
  if (['long_romance', 'tree', 'blossom', 'bloom_reveal', 'kitten_wish'].includes(tid)) cats.push('romance');
  if (['birthday', 'birthday_paigaam', 'paigaam'].includes(tid)) cats.push('birthday');
  if (['sorry', 'kintsugi_apology', 'kitten_sorry'].includes(tid)) cats.push('sorry');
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

function uniqueTemplates() {
  return Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
}

function renderThemeCard(tmpl, paymentConfig) {
  const accent = tmpl.defaultTheme?.primary || '#d9ff4a';
  const bgGrad = tmpl.defaultTheme?.bgGradient || 'linear-gradient(135deg, #171713, #23231c)';
  const meta = CARD_HIGHLIGHTS[tmpl.id] || {
    tag: 'Interactive',
    perks: (tmpl.badge || 'Interactive').split(/[+·]/).map((s) => s.trim()).filter(Boolean).slice(0, 3)
  };
  const price = getTemplatePricingDisplay(tmpl.id, paymentConfig);
  const inCart = cartStore.hasTemplate(tmpl.id);
  const launchHalf = price.isFree ? 0 : Math.max(1, Math.round(price.salePrice * 0.5));

  return `
    <article class="cs-theme-card" data-tid="${esc(tmpl.id)}">
      <button type="button" class="cs-theme-cover" data-act="preview" data-tid="${esc(tmpl.id)}"
        style="--cover-bg:${esc(bgGrad)}; --cover-accent:${esc(accent)};"
        aria-label="Live preview ${esc(tmpl.name)}">
        <img src="/images/previews/${esc(tmpl.id)}.webp" alt="${esc(tmpl.name)} preview" class="cs-theme-cover-img" loading="lazy" />
        <span class="cs-theme-cover-top">
          <span class="cs-theme-spot-pill">${esc(meta.tag)}</span>
          <span class="cs-theme-cover-play"><i data-lucide="play"></i> Live Demo</span>
        </span>
        <span class="cs-theme-cover-bottom">
          <span class="cs-theme-badge">${tmpl.icon || '✦'} ${esc(tmpl.badge || 'Interactive')}</span>
          <span class="cs-theme-name">${esc(tmpl.name)}</span>
        </span>
      </button>

      <!-- Conversion Price & Promo Strip -->
      <div class="cs-tpl-price-strip ${price.isFree ? 'is-free' : ''}">
        ${price.isFree ? `
          <div class="cs-tpl-price-main">
            <strong class="cs-tpl-now is-free">Free</strong>
            <span class="cs-tpl-free-note">· instant share link</span>
          </div>
          <span class="cs-tpl-off is-free-tag">No Paywall</span>
        ` : `
          <div class="cs-tpl-price-main">
            <strong class="cs-tpl-now">₹${price.salePrice}</strong>
            <s class="cs-tpl-was">₹${price.mrp}</s>
            <span class="cs-tpl-with-code">₹${launchHalf} w/ LAUNCH50</span>
          </div>
          <span class="cs-tpl-off">${price.offPercent}% OFF</span>
        `}
      </div>

      <div class="cs-theme-body">
        <p class="cs-theme-desc">${esc(tmpl.description || '')}</p>
        <div class="cs-theme-tags">
          ${meta.perks.map((perk) => `<span><i data-lucide="check"></i> ${esc(perk)}</span>`).join('')}
        </div>
        <div class="cs-theme-actions">
          <button type="button" class="cs-btn-card-primary" data-act="customize" data-tid="${esc(tmpl.id)}">
            <span>Customize Free</span>
            <i data-lucide="arrow-up-right"></i>
          </button>
          <button type="button" class="cs-btn-card-cart ${inCart ? 'is-in-cart' : ''}" data-act="add-cart" data-tid="${esc(tmpl.id)}" title="${inCart ? 'Open Cart' : 'Add to Cart'}">
            <i data-lucide="${inCart ? 'check' : 'shopping-cart'}"></i>
            <span>${inCart ? 'In Cart' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Renders the Celebration Studio landing page and full-screen theme preview flow.
 * @param {HTMLElement} root
 * @param {(templateId: string) => void} onOpenEditor
 */
export function renderLandingPage(root, onOpenEditor) {
  const templates = uniqueTemplates();
  const templateCount = templates.length;
  let activeFilter = 'all';
  let paymentConfig = null;

  function clearPreviewArtifacts() {
    document.body.classList.remove('gz-preview-open');
    ['playfulReactionDock', 'floatingBackToEditorPill', 'makerReviewBanner'].forEach((id) => {
      document.getElementById(id)?.remove();
    });
    document.querySelectorAll('body > .interactive-sparkle-particle').forEach((el) => el.remove());
  }

  function renderFullScreenPreview(tid) {
    setEditorModeFlag(false);
    const previewData = getActiveCelebrationData(tid);

    document.body.classList.add('gz-preview-open');
    root.innerHTML = `
      <div class="gz-preview-shell">
        <div id="landingPreviewMount" class="gz-preview-mount"></div>
        <div class="gz-preview-bar" role="group" aria-label="Preview controls">
          <button type="button" class="gz-preview-back" id="btnPreviewBack">
            <i data-lucide="arrow-left"></i> All themes
          </button>
          <span class="gz-preview-hint">Press Esc to exit</span>
          <button type="button" class="gz-preview-customize" id="btnPreviewCustomize">
            Customize <i data-lucide="arrow-up-right"></i>
          </button>
        </div>
      </div>
    `;

    const mount = root.querySelector('#landingPreviewMount');
    const backBtn = root.querySelector('#btnPreviewBack');
    const customizeBtn = root.querySelector('#btnPreviewCustomize');
    const hint = root.querySelector('.gz-preview-hint');

    const exitPreview = () => {
      document.removeEventListener('keydown', onKeyDown);
      clearPreviewArtifacts();
      if (mount?._cleanup) {
        try { mount._cleanup(); } catch { /* ignore */ }
      }
      renderLandingPage(root, onOpenEditor);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') exitPreview();
    };
    document.addEventListener('keydown', onKeyDown);

    backBtn?.addEventListener('click', exitPreview);
    customizeBtn?.addEventListener('click', () => {
      document.removeEventListener('keydown', onKeyDown);
      clearPreviewArtifacts();
      if (mount?._cleanup) {
        try { mount._cleanup(); } catch { /* ignore */ }
      }
      studioStore.selectTemplate(tid);
      onOpenEditor(tid);
    });

    if (window.innerWidth <= 720 && hint) hint.textContent = 'Swipe and tap to explore';

    renderStudioIcons(root);
    renderViewerApp(mount, tid, previewData, false);
  }

  setEditorModeFlag(true);
  clearPreviewArtifacts();

  root.innerHTML = `
    <div class="cs-landing" id="studioLanding">
      <div class="cs-ambient-glow" aria-hidden="true"></div>

      <!-- Top Sticky Brand Navbar with Cart -->
      <header class="cs-nav-wrap">
        <div class="cs-nav">
          <a class="cs-brand" href="/" aria-label="Celebration Studio home">
            <span class="cs-brand-icon-wrap">
              <img src="/images/brand/logo-square.png" alt="Celebration Studio logo" class="cs-brand-icon" />
            </span>
            <span class="cs-brand-title">CELEBRATION STUDIO</span>
          </a>

          <nav class="cs-nav-links" aria-label="Primary sections">
            <a href="#occasions">OCCASIONS</a>
            <a href="#themes">TEMPLATES</a>
            <a href="#how">HOW IT WORKS</a>
            <a href="#bundles">BUNDLES</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div class="cs-nav-cta-group" style="display:flex; align-items:center; gap:10px;">
            <button type="button" class="cs-nav-cart-btn" id="btnNavAuth" aria-label="Sign In or My Celebrations">
              <i data-lucide="user"></i>
              <span class="hide-mobile" id="navAuthLabel">${esc(formatAuthNavLabel(getAuthState().user))}</span>
            </button>
            <button type="button" class="cs-nav-cart-btn" id="btnNavCart" aria-label="Open Cart">
              <i data-lucide="shopping-bag"></i>
              <span class="hide-mobile">Cart</span>
              <span class="cs-cart-badge" id="navCartCount">${cartStore.getCount()}</span>
            </button>
            <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnLandingStart">
              <span>Create<span class="hide-mobile"> Page</span></span>
              <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </div>
      </header>

      <main>
        <!-- TOP LAUNCH OFFER STRIP -->
        <div class="cs-promo-strip" id="csPromoStrip">
          <div class="cs-promo-strip-inner">
            <span class="cs-promo-badge"><i data-lucide="zap"></i> LAUNCH OFFER</span>
            <span class="cs-promo-copy">Extra <strong>50% OFF</strong> on all paid templates + automatic <strong>15% bundle discount</strong> on 2+ themes</span>
            <button type="button" class="cs-promo-code-btn" id="btnCopyLaunchCode" title="Copy & auto-apply coupon LAUNCH50 at checkout">
              <span>Use code: <strong>LAUNCH50</strong></span>
              <i data-lucide="copy"></i>
            </button>
          </div>
        </div>

        <!-- HERO SECTION -->
        <section class="cs-hero" id="overview" aria-labelledby="csHeroTitle">
          <div class="cs-hero-grid">
            <div class="cs-hero-copy">
              <div class="cs-eyebrow-pill">
                <i data-lucide="sparkles"></i>
                <span>PERSONALIZED DIGITAL CELEBRATIONS · STARTING ₹29</span>
              </div>

              <h1 class="cs-hero-title" id="csHeroTitle">
                Every wish becomes a<br />
                <span class="cs-hero-gradient">beautiful memory.</span>
              </h1>

              <p class="cs-hero-desc">
                Celebration Studio lets you craft interactive micro-websites for birthdays, weddings,
                anniversaries, and apologies — complete with 3D worlds, photos, custom songs &amp; instant WhatsApp links.
              </p>

              <div class="cs-hero-pills">
                <span class="cs-feature-pill"><i data-lucide="layers"></i> ${templateCount} Handcrafted Worlds</span>
                <span class="cs-feature-pill"><i data-lucide="music"></i> Custom Soundtrack</span>
                <span class="cs-feature-pill"><i data-lucide="clock"></i> Midnight Countdown Lock</span>
                <span class="cs-feature-pill"><i data-lucide="shield-check"></i> Try Free · Pay via Razorpay UPI</span>
              </div>

              <div class="cs-hero-actions">
                <a class="cs-btn-lime-pop" href="#themes">
                  <span>Browse ${templateCount} Templates</span>
                  <i data-lucide="arrow-down"></i>
                </a>
                <button type="button" class="cs-btn-dark-outline" id="btnHeroStart">
                  <span>Open Studio Editor</span>
                  <i data-lucide="arrow-right"></i>
                </button>
              </div>
            </div>

            <div class="cs-hero-stage">
              <div class="cs-hero-media-frame">
                <img src="/images/showcase/hero-cards.webp" alt="Celebration Studio interactive 3D celebration cards" class="cs-hero-media-img" />
              </div>

              <div class="cs-hero-callout">
                <div class="cs-callout-kicker">
                  <i data-lucide="flame"></i>
                  <span>EXPRESSIVE &amp; BOLD</span>
                </div>
                <p>Try any theme free in the editor, see live pricing, add to cart or unlock &amp; share in seconds.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- SUBHSANDESH-STYLE: THE PROBLEM VS CELEBRATION STUDIO -->
        <section class="cs-section cs-compare-section" aria-labelledby="csCompareTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="zap"></i>
              <span>THE PROBLEM</span>
            </div>
            <h2 class="cs-section-title" id="csCompareTitle">Celebrations deserve more than forwarded texts</h2>
            <p class="cs-section-sub">
              Mass-forwarded WhatsApp messages vanish in seconds. Turn your moment into an interactive world they’ll revisit forever.
            </p>
          </div>

          <div class="cs-compare-grid">
            <article class="cs-compare-card is-old">
              <span class="cs-compare-tag">Plain E-Cards &amp; Texts</span>
              <h3>“Happy birthday, wishing you the best!”</h3>
              <ul>
                <li><i data-lucide="x"></i> Sent to 12 other people today</li>
                <li><i data-lucide="x"></i> No music, no shared photos, no 3D stage</li>
                <li><i data-lucide="x"></i> Buried in group chat in 5 minutes</li>
              </ul>
            </article>

            <article class="cs-compare-card is-new">
              <span class="cs-compare-tag is-lime">Celebration Studio</span>
              <h3>A whole living website built for one person</h3>
              <ul>
                <li><i data-lucide="check"></i> Interactive 3D rooms, Polaroid books &amp; sky lanterns</li>
                <li><i data-lucide="check"></i> Plays their favorite Spotify / YouTube / custom song</li>
                <li><i data-lucide="check"></i> Countdown-locked reveal + permanent WhatsApp link</li>
              </ul>
            </article>
          </div>
        </section>

        <!-- SHOP BY OCCASION -->
        <section class="cs-section" id="occasions" aria-labelledby="csOccTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="sparkles"></i>
              <span>SHOP BY OCCASION</span>
            </div>
            <h2 class="cs-section-title" id="csOccTitle">Pick the Moment You’re Celebrating</h2>
          </div>

          <div class="cs-occasions-grid">
            ${OCCASIONS.map((occ) => `
              <button type="button" class="cs-occasion-tile" data-jump-filter="${esc(occ.id)}">
                <span class="cs-occ-top">
                  <span class="cs-occ-icon"><i data-lucide="${esc(occ.icon)}"></i></span>
                  <span class="cs-occ-tag">${esc(occ.tag)}</span>
                </span>
                <strong>${esc(occ.title)}</strong>
                <small>${esc(occ.sub)}</small>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- TEMPLATE STOREFRONT GRID -->
        <section class="cs-section" id="themes" aria-labelledby="csThemesTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="grid"></i>
              <span>FEATURED TEMPLATES</span>
            </div>
            <h2 class="cs-section-title" id="csThemesTitle">Choose, Customize &amp; Add to Cart</h2>
            <p class="cs-section-sub">
              Preview any world live, customize it free in the editor, and add to cart or unlock with Razorpay when ready.
            </p>
          </div>

          <div class="cs-filters" id="gzFilters" role="tablist" aria-label="Filter themes">
            ${FILTERS.map((filter) => `
              <button type="button" role="tab" aria-selected="${filter.id === activeFilter}"
                class="cs-filter ${filter.id === activeFilter ? 'is-active' : ''}" data-filter="${filter.id}">
                <span>${filter.label}</span>
                <span class="cs-filter-count" data-filter-count="${filter.id}">${templates.filter((t) => matchesFilter(t, filter.id, paymentConfig)).length}</span>
              </button>
            `).join('')}
          </div>

          <div class="cs-themes-grid" id="gzGrid">
            ${templates.map((t) => renderThemeCard(t, paymentConfig)).join('')}
          </div>
        </section>

        <!-- BUNDLE & SAVE BANNER -->
        <section class="cs-section" id="bundles" aria-labelledby="csBundleTitle">
          <div class="cs-bundle-banner">
            <div>
              <div class="cs-eyebrow-pill" style="margin-bottom:12px;">
                <i data-lucide="gift"></i>
                <span>BUNDLE &amp; SAVE</span>
              </div>
              <h2 id="csBundleTitle" style="margin:0 0 8px; font-family:var(--cs-font-serif); font-size:clamp(1.6rem,3.4vw,2.35rem);">
                Planning multiple surprises? Save <span id="bundlePctText">15%</span> automatically.
              </h2>
              <p style="margin:0; color:var(--cs-muted); font-size:14.5px; max-width:600px; line-height:1.6;">
                Add any 2 or more celebration templates to your cart — your bundle discount stacks automatically with code <strong>LAUNCH50</strong> at Razorpay checkout.
              </p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="cs-btn-lime-pop" id="btnOpenBundleCart">
                <i data-lucide="shopping-bag"></i>
                <span>View Cart (<span id="bundleCartCount">${cartStore.getCount()}</span>)</span>
              </button>
            </div>
          </div>
        </section>

        <!-- WHAT UNLOCKS WHEN YOU PAY -->
        <section class="cs-section" id="unlocks" aria-labelledby="csUnlocksTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="badge-check"></i>
              <span>INCLUDED WITH EVERY UNLOCK</span>
            </div>
            <h2 class="cs-section-title" id="csUnlocksTitle">Why Buyers Say It’s Worth Every Rupee</h2>
            <p class="cs-section-sub">One tiny one-time unlock gives you a private digital keepsake that feels custom-coded from scratch.</p>
          </div>

          <div class="cs-unlocks-grid">
            <article class="cs-unlock-card">
              <span class="cs-unlock-icon"><i data-lucide="link-2"></i></span>
              <h3>Permanent Ad-Free Link</h3>
              <p>Clean WhatsApp link with zero watermarks, zero app downloads, and full mobile + desktop polish.</p>
            </article>
            <article class="cs-unlock-card">
              <span class="cs-unlock-icon"><i data-lucide="clock"></i></span>
              <h3>Midnight Countdown Lock</h3>
              <p>Hide your celebration behind a glowing photo slideshow lock screen until the exact moment strikes.</p>
            </article>
            <article class="cs-unlock-card">
              <span class="cs-unlock-icon"><i data-lucide="lock"></i></span>
              <h3>Secret 4-Digit PIN</h3>
              <p>Lock personal romance letters or private memories behind a shared date or custom secret code.</p>
            </article>
            <article class="cs-unlock-card">
              <span class="cs-unlock-icon"><i data-lucide="message-circle"></i></span>
              <h3>1-Tap Recipient Reply</h3>
              <p>Built-in confetti poppers &amp; one-tap WhatsApp reply button so their joyful reaction lands straight in your chat.</p>
            </article>
          </div>
        </section>

        <!-- HOW IT WORKS (3 STEPS) -->
        <section class="cs-section" id="how" aria-labelledby="csHowTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="wand-2"></i>
              <span>HOW IT WORKS</span>
            </div>
            <h2 class="cs-section-title" id="csHowTitle">Three Steps. One Unforgettable Link.</h2>
          </div>

          <div class="cs-steps-grid">
            <article class="cs-step-card">
              <span class="cs-step-pill">STEP ONE</span>
              <h3>Choose Your Occasion</h3>
              <p>Browse ${templateCount} custom-built worlds for birthdays, romance, weddings, or apologies and preview them full-screen.</p>
            </article>
            <article class="cs-step-card">
              <span class="cs-step-pill">STEP TWO</span>
              <h3>Customize in Live Editor</h3>
              <p>Add photos, write letters, pick your soundtrack, and see live pricing right inside the studio editor.</p>
            </article>
            <article class="cs-step-card">
              <span class="cs-step-pill">STEP THREE</span>
              <h3>Add to Cart &amp; Share</h3>
              <p>Pay securely via Razorpay (UPI, Cards, Netbanking) or apply a promo code to get your permanent WhatsApp-ready link.</p>
            </article>
          </div>
        </section>

        <!-- ACID-LIME HIGHLIGHT CARD -->
        <section class="cs-section" id="experience" aria-labelledby="csCanvasTitle">
          <div class="cs-lime-canvas">
            <div class="cs-lime-grid">
              <div class="cs-lime-copy">
                <div class="cs-lime-pill">
                  <i data-lucide="sparkles"></i>
                  <span>NARRATIVE WORLDBUILDING</span>
                </div>

                <h2 class="cs-lime-headline" id="csCanvasTitle">
                  A modern canvas for your most meaningful moments.
                </h2>

                <p class="cs-lime-desc">
                  Traditional e-cards feel flat. Celebration Studio transforms your messages into living,
                  interactive visual spaces that combine tactile nostalgia with cutting-edge digital polish.
                </p>

                <div class="cs-lime-subcards">
                  <div class="cs-lime-subcard">
                    <h4>INTERACTIVE SOUNDTRACKS</h4>
                    <p>Pair every memory with custom music integration that sets the exact emotional mood.</p>
                  </div>
                  <div class="cs-lime-subcard">
                    <h4>PHOTO SCRAPBOOKS</h4>
                    <p>Curate interactive photo collections and memory plaques wrapped in custom visual themes.</p>
                  </div>
                </div>
              </div>

              <div class="cs-lime-visual">
                <div class="cs-lime-photo-frame">
                  <img src="/images/showcase/soundtrack-player.webp" alt="Interactive mixtape soundtrack player on phone" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- VISUAL MOODBOARD RAIL -->
        <section class="cs-section cs-stories-section" aria-labelledby="csStoriesTitle">
          <div class="cs-section-head">
            <div class="cs-eyebrow-pill">
              <i data-lucide="camera"></i>
              <span>VISUAL MOODBOARD</span>
            </div>
            <h2 class="cs-section-title" id="csStoriesTitle">Moments Built to Be Felt</h2>
            <p class="cs-section-sub">Swipe through scenes and moods you can craft in under two minutes.</p>
          </div>

          <div class="cs-stories-rail" role="region" aria-label="Celebration moodboard gallery">
            ${STORY_CARDS.map((card) => `
              <figure class="cs-story-card">
                <img src="${esc(card.src)}" alt="${esc(card.label)}" loading="lazy" />
              </figure>
            `).join('')}
          </div>
        </section>

        <!-- CUSTOMER GIFT REACTIONS -->
        <section class="cs-section" id="reviews" aria-labelledby="csReviewsTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="heart-handshake"></i>
              <span>REAL GIFT MOMENTS</span>
            </div>
            <h2 class="cs-section-title" id="csReviewsTitle">Gifts People Actually Screenshot &amp; Keep</h2>
          </div>

          <div class="cs-reviews-grid">
            ${BUYER_REVIEWS.map((rev) => `
              <article class="cs-review-card">
                <div class="cs-review-stars" aria-label="5 out of 5 stars">
                  <i data-lucide="star"></i><i data-lucide="star"></i><i data-lucide="star"></i><i data-lucide="star"></i><i data-lucide="star"></i>
                </div>
                <p class="cs-review-quote">${esc(rev.quote)}</p>
                <div class="cs-review-foot">
                  <span>${esc(rev.author)}</span>
                  <button type="button" class="cs-review-try" data-try-tid="${esc(rev.tid)}">
                    Try ${esc(rev.themeLabel)} →
                  </button>
                </div>
              </article>
            `).join('')}
          </div>
        </section>

        <!-- FAQ SECTION -->
        <section class="cs-section cs-faq-section" id="faq" aria-labelledby="csFaqTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="help-circle"></i>
              <span>QUICK ANSWERS</span>
            </div>
            <h2 class="cs-section-title" id="csFaqTitle">Everything You Need to Know</h2>
          </div>

          <div class="cs-faq-list">
            <details>
              <summary>Can I customize and preview before paying?</summary>
              <p>Yes! You can preview every theme and customize all photos, names, letters, and music inside the studio editor for free. You see the exact price inside the editor and only pay when publishing or checking out your cart.</p>
            </details>
            <details>
              <summary>How does Add to Cart &amp; Bundle pricing work?</summary>
              <p>Add any celebration template from the storefront or after customizing in the editor. When your cart has 2 or more templates, an automatic bundle discount is applied at checkout.</p>
            </details>
            <details>
              <summary>What payment methods are accepted?</summary>
              <p>Checkout is powered by Razorpay, supporting UPI (GPay, PhonePe, Paytm, BHIM, super.money), Debit/Credit Cards, Netbanking, and Wallets.</p>
            </details>
            <details>
              <summary>Will the recipient need an app or account?</summary>
              <p>Never. They tap one WhatsApp-ready link and step straight into the interactive experience in any mobile or desktop browser.</p>
            </details>
          </div>
        </section>

        <!-- FINAL CTA BAND -->
        <section class="cs-final-cta" aria-labelledby="csFinalTitle">
          <div class="cs-final-box">
            <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" class="cs-final-logo" />
            <h2 class="cs-final-title" id="csFinalTitle">
              Build a world they’ll<br />
              <span class="cs-hero-gradient">keep forever.</span>
            </h2>
            <p class="cs-final-sub">Tactile nostalgia meets hyper-digital polish. Ready in under two minutes.</p>
            <button type="button" class="cs-btn-lime-pop cs-btn-lg" id="btnFinalStart">
              <span>Launch Celebration Studio</span>
              <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </section>
      </main>

      <!-- FOOTER -->
      <footer class="cs-footer">
        <div class="cs-footer-inner">
          <div class="cs-footer-brand">
            <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" class="cs-footer-logo" />
            <p>Interactive micro-websites for birthdays, anniversaries, weddings &amp; heartfelt moments.</p>
          </div>

          <div class="cs-footer-meta">
            <span class="cs-razorpay-trust">
              <i data-lucide="shield-check"></i>
              <span>Secured by Razorpay</span>
            </span>
            <a href="#themes">Browse ${templateCount} Themes</a>
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/refunds">Refund Policy</a>
            <a href="/contact">Contact</a>
            <a href="#dev-dashboard" class="cs-dev-portal-link" title="Developer Payment Console">
              <i data-lucide="terminal"></i>
              <span>Dev Console</span>
            </a>
          </div>
        </div>
      </footer>

      <!-- MOBILE STICKY CONVERSION BAR -->
      <div class="cs-mobile-sticky-bar" id="csMobileStickyBar" role="region" aria-label="Quick actions">
        <button type="button" class="cs-sticky-code" id="btnMobilePromoCopy">
          <i data-lucide="tag"></i>
          <span>50% OFF · LAUNCH50</span>
        </button>
        <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnMobileStickyCart">
          <i data-lucide="shopping-bag"></i>
          <span>Cart (<span id="stickyCartCount">${cartStore.getCount()}</span>)</span>
        </button>
      </div>
    </div>
  `;

  renderStudioIcons(root);

  const startEditor = () => onOpenEditor(studioStore.getState().activeTemplateId);
  root.querySelector('#btnLandingStart')?.addEventListener('click', startEditor);
  root.querySelector('#btnHeroStart')?.addEventListener('click', startEditor);
  root.querySelector('#btnFinalStart')?.addEventListener('click', startEditor);

  const openCart = () => openCartDrawer({
    onEditItem: (item) => {
      studioStore.selectTemplate(item.templateId);
      onOpenEditor(item.templateId);
    }
  });
  root.querySelector('#btnNavCart')?.addEventListener('click', openCart);
  root.querySelector('#btnOpenBundleCart')?.addEventListener('click', openCart);
  root.querySelector('#btnNavAuth')?.addEventListener('click', () => openAuthModal('login'));

  initAuth();
  const unsubAuth = subscribeAuth((authState) => {
    if (!document.contains(root)) {
      unsubAuth();
      return;
    }
    const lbl = root.querySelector('#navAuthLabel');
    if (lbl) lbl.textContent = formatAuthNavLabel(authState.user);
  });

  function syncCartBadges() {
    const count = cartStore.getCount();
    ['#navCartCount', '#bundleCartCount', '#stickyCartCount'].forEach((sel) => {
      const el = root.querySelector(sel);
      if (el) el.textContent = String(count);
    });
  }

  function bindLaunchCopy(btn) {
    if (!btn) return;
    btn.addEventListener('click', () => {
      setPendingCoupon('LAUNCH50');
      try { navigator.clipboard?.writeText('LAUNCH50'); } catch { /* ignore */ }
      const origHtml = btn.innerHTML;
      btn.classList.add('is-copied');
      btn.innerHTML = `<i data-lucide="check"></i><span>LAUNCH50 Copied &amp; Saved!</span>`;
      renderStudioIcons(btn);
      setTimeout(() => {
        if (!document.contains(btn)) return;
        btn.classList.remove('is-copied');
        btn.innerHTML = origHtml;
        renderStudioIcons(btn);
      }, 2200);
    });
  }
  bindLaunchCopy(root.querySelector('#btnCopyLaunchCode'));
  bindLaunchCopy(root.querySelector('#btnMobilePromoCopy'));
  root.querySelector('#btnMobileStickyCart')?.addEventListener('click', openCart);

  root.querySelectorAll('[data-try-tid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-try-tid');
      if (!tid) return;
      studioStore.selectTemplate(tid);
      onOpenEditor(tid);
    });
  });

  const unsubCart = cartStore.subscribe(() => {
    if (!document.contains(root)) {
      unsubCart();
      return;
    }
    syncCartBadges();
    paintGrid();
  });

  root.querySelectorAll('[data-jump-filter]').forEach((row) => {
    row.addEventListener('click', () => {
      const targetFilter = row.getAttribute('data-jump-filter');
      if (targetFilter) {
        applyFilter(targetFilter);
        root.querySelector('#themes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const grid = root.querySelector('#gzGrid');

  function refreshFilterCounts() {
    root.querySelectorAll('[data-filter-count]').forEach((el) => {
      const fid = el.getAttribute('data-filter-count') || 'all';
      el.textContent = String(templates.filter((t) => matchesFilter(t, fid, paymentConfig)).length);
    });
  }

  function paintGrid() {
    if (!grid) return;
    const visible = templates.filter((t) => matchesFilter(t, activeFilter, paymentConfig));

    grid.innerHTML = visible.map((t) => renderThemeCard(t, paymentConfig)).join('');
    renderStudioIcons(grid);

    grid.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = btn.getAttribute('data-tid');
        const action = btn.getAttribute('data-act');
        if (!tid) return;
        if (navigator.vibrate) navigator.vibrate(12);
        if (action === 'preview') {
          trackFunnelEvent('template_preview', { templateId: tid });
          renderFullScreenPreview(tid);
        } else if (action === 'add-cart') {
          if (cartStore.hasTemplate(tid)) {
            openCart();
          } else {
            cartStore.addItem({ templateId: tid });
          }
        } else {
          studioStore.selectTemplate(tid);
          onOpenEditor(tid);
        }
      });
    });
  }

  function applyFilter(nextFilter) {
    activeFilter = nextFilter || 'all';
    root.querySelectorAll('.cs-filter').forEach((b) => {
      const isActive = b.getAttribute('data-filter') === activeFilter;
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });
    paintGrid();
  }

  root.querySelectorAll('.cs-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  paintGrid();

  fetchPaymentConfig().then((cfg) => {
    if (!cfg || !document.contains(root)) return;
    paymentConfig = cfg;
    const pctEl = root.querySelector('#bundlePctText');
    if (pctEl && cfg.bundleDiscountPercent !== undefined) {
      pctEl.textContent = `${cfg.bundleDiscountPercent}%`;
    }
    refreshFilterCounts();
    paintGrid();
  });
}
