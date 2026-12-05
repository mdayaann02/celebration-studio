/**
 * @file src/studio/components/landingPage.js
 * @description Celebration Studio storefront (SubhSandesh-inspired conversion flow in Nocturne + Acid-Lime brand),
 * featuring Shop by Occasion, comparison block, template price strips, Add to Cart, Cart Drawer, and full-screen previews.
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { getActiveCelebrationData } from '../../services/sitePersistenceService.js';
import { fetchPaymentConfig, getTemplatePricingDisplay } from '../../services/paymentService.js';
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
  { id: 'romance', label: 'Romance' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'sorry', label: 'Apology' },
  { id: '3d', label: '3D Worlds' }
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
  if (tid === 'paigaam-bloom-birthday') return ['birthday', 'romance'];
  if (tid === 'ever_tide') return ['3d', 'romance'];
  if (['wedding_invite', 'wedding', 'shubh_weds'].includes(tid)) return ['wedding'];
  if (tid === 'our_museum') return ['3d'];
  if (['long_romance', 'tree', 'blossom', 'bloom_reveal', 'kitten_wish'].includes(tid)) return ['romance'];
  if (['birthday', 'birthday_paigaam', 'paigaam'].includes(tid)) return ['birthday'];
  if (['sorry', 'kintsugi_apology', 'kitten_sorry'].includes(tid)) return ['sorry'];
  return ['all'];
}

function uniqueTemplates() {
  return Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
}

function renderThemeCard(tmpl, paymentConfig) {
  const accent = tmpl.defaultTheme?.primary || '#d9ff4a';
  const bgGrad = tmpl.defaultTheme?.bgGradient || 'linear-gradient(135deg, #171713, #23231c)';
  const tags = (tmpl.badge || 'Interactive')
    .split(/[+·]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 2);
  const price = getTemplatePricingDisplay(tmpl.id, paymentConfig);
  const inCart = cartStore.hasTemplate(tmpl.id);

  return `
    <article class="cs-theme-card" data-tid="${esc(tmpl.id)}">
      <button type="button" class="cs-theme-cover" data-act="preview" data-tid="${esc(tmpl.id)}"
        style="--cover-bg:${esc(bgGrad)}; --cover-accent:${esc(accent)};"
        aria-label="Preview ${esc(tmpl.name)}">
        <span class="cs-theme-cover-top">
          <span class="cs-theme-emoji" aria-hidden="true">${tmpl.icon || '✦'}</span>
          <span class="cs-theme-cover-play"><i data-lucide="play"></i> Preview</span>
        </span>
        <span class="cs-theme-cover-bottom">
          <span class="cs-theme-badge">${esc(tmpl.badge || 'Interactive')}</span>
          <span class="cs-theme-name">${esc(tmpl.name)}</span>
        </span>
      </button>

      <!-- SubhSandesh-style continuous price strip -->
      <div class="cs-tpl-price-strip ${price.isFree ? 'is-free' : ''}">
        ${price.isFree ? `
          <div class="cs-tpl-price-main">
            <strong class="cs-tpl-now is-free">Free</strong>
            <span class="cs-tpl-free-note">· no payment needed</span>
          </div>
        ` : `
          <div class="cs-tpl-price-main">
            <strong class="cs-tpl-now">₹${price.salePrice}</strong>
            <s class="cs-tpl-was">₹${price.mrp}</s>
          </div>
          <span class="cs-tpl-off">${price.offPercent}% OFF</span>
        `}
      </div>

      <div class="cs-theme-body">
        <p class="cs-theme-desc">${esc(tmpl.description || '')}</p>
        <div class="cs-theme-tags">
          ${tags.map((tag) => `<span>#${esc(tag.replace(/\s+/g, ''))}</span>`).join('')}
        </div>
        <div class="cs-theme-actions">
          <button type="button" class="cs-btn-card-primary" data-act="customize" data-tid="${esc(tmpl.id)}">
            <span>Customize</span>
            <i data-lucide="arrow-up-right"></i>
          </button>
          <button type="button" class="cs-btn-card-cart ${inCart ? 'is-in-cart' : ''}" data-act="add-cart" data-tid="${esc(tmpl.id)}" title="Add to Cart">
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
        <!-- HERO SECTION -->
        <section class="cs-hero" id="overview" aria-labelledby="csHeroTitle">
          <div class="cs-hero-grid">
            <div class="cs-hero-copy">
              <div class="cs-eyebrow-pill">
                <i data-lucide="sparkles"></i>
                <span>PERSONALIZED DIGITAL CELEBRATIONS</span>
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
                <span class="cs-feature-pill"><i data-lucide="smartphone"></i> Try Free in Editor</span>
                <span class="cs-feature-pill"><i data-lucide="shopping-bag"></i> Bundle &amp; Save 15%</span>
              </div>

              <div class="cs-hero-actions">
                <a class="cs-btn-lime-pop" href="#themes">
                  <span>Browse Templates</span>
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
                <img src="/images/showcase/hero-cards.png" alt="Celebration Studio interactive 3D celebration cards" class="cs-hero-media-img" />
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
                <span class="cs-filter-count">${filter.id === 'all' ? templateCount : templates.filter((t) => getTemplateCategories(t.id).includes(filter.id)).length}</span>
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
                Add any 2 or more celebration templates to your cart — your bundle discount applies automatically on top of sale prices at Razorpay checkout.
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
                  <img src="/images/showcase/soundtrack-player.png" alt="Interactive mixtape soundtrack player on phone" loading="lazy" />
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
            <a href="#dev-dashboard" class="cs-dev-portal-link" title="Developer Payment Console">
              <i data-lucide="terminal"></i>
              <span>Dev Console</span>
            </a>
          </div>
        </div>
      </footer>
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

  function syncCartBadges() {
    const count = cartStore.getCount();
    const navBadge = root.querySelector('#navCartCount');
    const bundleBadge = root.querySelector('#bundleCartCount');
    if (navBadge) navBadge.textContent = String(count);
    if (bundleBadge) bundleBadge.textContent = String(count);
  }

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

  function paintGrid() {
    if (!grid) return;
    const visible = activeFilter === 'all'
      ? templates
      : templates.filter((t) => getTemplateCategories(t.id).includes(activeFilter));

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
    paintGrid();
  });
}
