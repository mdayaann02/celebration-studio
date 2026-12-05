/**
 * @file src/studio/components/landingPage.js
 * @description Celebration Studio Nocturne + Acid-Lime brand landing page, showcase gallery,
 * dynamic Razorpay pricing badges, and full-screen interactive theme preview controller.
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { getActiveCelebrationData } from '../../services/sitePersistenceService.js';
import { fetchPaymentConfig } from '../../services/paymentService.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { renderViewerApp } from '../../viewer/viewerApp.js';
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

function getTemplatePriceLabel(tid, paymentConfig) {
  if (!paymentConfig || !paymentConfig.paywallEnabled) return { label: 'Free', isFree: true };
  if ((paymentConfig.freeTemplates || []).includes(tid)) return { label: 'Free', isFree: true };
  const price = paymentConfig.templatePrices?.[tid] ?? paymentConfig.defaultPriceInr ?? 99;
  if (Number(price) <= 0) return { label: 'Free', isFree: true };
  return { label: `₹${price}`, isFree: false };
}

function renderThemeCard(tmpl, paymentConfig) {
  const accent = tmpl.defaultTheme?.primary || '#d9ff4a';
  const bgGrad = tmpl.defaultTheme?.bgGradient || 'linear-gradient(135deg, #171713, #23231c)';
  const tags = (tmpl.badge || 'Interactive')
    .split(/[+·]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 2);
  const priceInfo = getTemplatePriceLabel(tmpl.id, paymentConfig);

  return `
    <article class="cs-theme-card" data-tid="${esc(tmpl.id)}">
      <button type="button" class="cs-theme-cover" data-act="preview" data-tid="${esc(tmpl.id)}"
        style="--cover-bg:${esc(bgGrad)}; --cover-accent:${esc(accent)};"
        aria-label="Preview ${esc(tmpl.name)}">
        <span class="cs-theme-cover-top">
          <span class="cs-theme-emoji" aria-hidden="true">${tmpl.icon || '✦'}</span>
          <span class="cs-theme-price-pill ${priceInfo.isFree ? 'is-free' : ''}">${esc(priceInfo.label)}</span>
        </span>
        <span class="cs-theme-cover-play"><i data-lucide="play"></i> Live Preview</span>
        <span class="cs-theme-cover-bottom">
          <span class="cs-theme-badge">${esc(tmpl.badge || 'Interactive')}</span>
          <span class="cs-theme-name">${esc(tmpl.name)}</span>
        </span>
      </button>

      <div class="cs-theme-body">
        <p class="cs-theme-desc">${esc(tmpl.description || '')}</p>
        <div class="cs-theme-tags">
          ${tags.map((tag) => `<span>#${esc(tag.replace(/\s+/g, ''))}</span>`).join('')}
        </div>
        <div class="cs-theme-actions">
          <button type="button" class="cs-btn-card-primary" data-act="customize" data-tid="${esc(tmpl.id)}">
            <span>Make this one</span>
            <i data-lucide="arrow-up-right"></i>
          </button>
          <button type="button" class="cs-btn-card-ghost" data-act="preview" data-tid="${esc(tmpl.id)}">
            <i data-lucide="eye"></i>
            <span>Preview</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Renders the Celebration Studio brand landing page and full-screen theme preview controller.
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
            Make this one <i data-lucide="arrow-up-right"></i>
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

      <!-- Top Sticky Brand Navbar -->
      <header class="cs-nav-wrap">
        <div class="cs-nav">
          <a class="cs-brand" href="/" aria-label="Celebration Studio home">
            <span class="cs-brand-icon-wrap">
              <img src="/images/brand/logo-square.png" alt="Celebration Studio logo" class="cs-brand-icon" />
            </span>
            <span class="cs-brand-title">CELEBRATION STUDIO</span>
          </a>

          <nav class="cs-nav-links" aria-label="Primary sections">
            <a href="#overview">OVERVIEW</a>
            <a href="#values">VALUES</a>
            <a href="#products">PRODUCTS</a>
            <a href="#themes">THEMES</a>
            <a href="#experience">EXPERIENCE</a>
          </nav>

          <div class="cs-nav-cta-group">
            <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnLandingStart">
              <span>Create Yours</span>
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
                <span>BEYOND E-CARDS</span>
              </div>

              <h1 class="cs-hero-title" id="csHeroTitle">
                Make them<br />
                <span class="cs-hero-gradient">feel something.</span>
              </h1>

              <p class="cs-hero-desc">
                Celebration Studio is an online platform that enables users to create personalized,
                interactive micro-websites for birthdays, anniversaries, apologies, and special occasions.
              </p>

              <div class="cs-hero-pills">
                <span class="cs-feature-pill"><i data-lucide="layers"></i> 3D Visual Worlds</span>
                <span class="cs-feature-pill"><i data-lucide="music"></i> Music Integration</span>
                <span class="cs-feature-pill"><i data-lucide="smartphone"></i> No App Required</span>
                <span class="cs-feature-pill"><i data-lucide="zap"></i> No Sign-Up Needed</span>
              </div>

              <div class="cs-hero-actions">
                <button type="button" class="cs-btn-lime-pop" id="btnHeroStart">
                  <span>Start Creating</span>
                  <i data-lucide="arrow-right"></i>
                </button>
                <a class="cs-btn-dark-outline" href="#themes">
                  <span>Explore ${templateCount} Themes</span>
                  <i data-lucide="arrow-down"></i>
                </a>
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
                <p>Custom letters, photo scrapbooks, &amp; immersive narrative environments built to resonate.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- CORE PRINCIPLES SECTION -->
        <section class="cs-section" id="values" aria-labelledby="csValuesTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="zap"></i>
              <span>CORE PRINCIPLES</span>
            </div>
            <h2 class="cs-section-title" id="csValuesTitle">Designed Around What Matters</h2>
            <p class="cs-section-sub">
              We combine hyper-digital polish with multimedia nostalgia to turn memories into lasting interactive experiences.
            </p>
          </div>

          <div class="cs-principles-grid">
            <article class="cs-principle-card">
              <span class="cs-principle-icon is-pink"><i data-lucide="heart"></i></span>
              <h3>Emotional Connection</h3>
              <p>Crafted to evoke genuine warmth, intimacy, and feeling through thoughtful multimedia storytelling.</p>
            </article>

            <article class="cs-principle-card">
              <span class="cs-principle-icon is-lime"><i data-lucide="wand-2"></i></span>
              <h3>Simplicity</h3>
              <p>Effortlessly create and share rich digital worlds without complex software or steep learning curves.</p>
            </article>

            <article class="cs-principle-card">
              <span class="cs-principle-icon is-cyan"><i data-lucide="accessibility"></i></span>
              <h3>Accessibility</h3>
              <p>Instant access for recipients on any web browser with no app downloads or user accounts required.</p>
            </article>

            <article class="cs-principle-card">
              <span class="cs-principle-icon is-violet"><i data-lucide="sliders"></i></span>
              <h3>Personalization</h3>
              <p>Tailor every photo, letter, song, and 3D environment to reflect your unique shared memories.</p>
            </article>
          </div>
        </section>

        <!-- INTERACTIVE MICRO-WEBSITES (01 - 04) -->
        <section class="cs-section" id="products" aria-labelledby="csProductsTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="flame"></i>
              <span>WHAT YOU CAN BUILD</span>
            </div>
            <h2 class="cs-section-title" id="csProductsTitle">Interactive Micro-Websites</h2>
            <p class="cs-section-sub">
              Explore customized digital creations made for every heartfelt milestone and expressive gesture.
            </p>
          </div>

          <div class="cs-showcase-stack">
            <!-- 01 -->
            <article class="cs-showcase-row" data-jump-filter="birthday">
              <div class="cs-showcase-media">
                <img src="/images/showcase/celebration-gift.png" alt="Interactive Celebration Website Creation" loading="lazy" />
              </div>
              <div class="cs-showcase-copy">
                <span class="cs-showcase-num">01</span>
                <h3>Interactive Celebration Website Creation</h3>
                <p>
                  Create personalized interactive websites featuring photos, songs, letters, and 3D environments
                  for birthdays, anniversaries, long-distance relationships, and special occasions.
                </p>
                <div class="cs-hash-pills">
                  <span>#Birthdays</span>
                  <span>#Anniversaries</span>
                  <span>#LongDistance</span>
                  <span>#CustomSongs</span>
                </div>
              </div>
            </article>

            <!-- 02 -->
            <article class="cs-showcase-row is-reversed" data-jump-filter="3d">
              <div class="cs-showcase-media">
                <img src="/images/showcase/enter-world.png" alt="Virtual 3D Memory Gallery Creation" loading="lazy" />
              </div>
              <div class="cs-showcase-copy">
                <span class="cs-showcase-num">02</span>
                <h3>Virtual 3D Memory Gallery Creation</h3>
                <p>
                  Build interactive 3D virtual art museums and sunlit galleries to showcase spotlighted photos,
                  memory plaques, and interactive proposal centerpieces.
                </p>
                <div class="cs-hash-pills">
                  <span>#3DMuseums</span>
                  <span>#SunlitGalleries</span>
                  <span>#MemoryPlaques</span>
                  <span>#Proposals</span>
                </div>
              </div>
            </article>

            <!-- 03 -->
            <article class="cs-showcase-row" data-jump-filter="wedding">
              <div class="cs-showcase-media">
                <img src="/images/showcase/party-toast.png" alt="Digital Wedding Invitation Website Creation" loading="lazy" />
              </div>
              <div class="cs-showcase-copy">
                <span class="cs-showcase-num">03</span>
                <h3>Digital Wedding Invitation Website Creation</h3>
                <p>
                  Design interactive digital wedding invitation websites complete with multi-event itineraries,
                  live countdown clocks, romantic photo galleries, and RSVP functionality.
                </p>
                <div class="cs-hash-pills">
                  <span>#WeddingItineraries</span>
                  <span>#LiveCountdown</span>
                  <span>#PhotoGalleries</span>
                  <span>#RSVP</span>
                </div>
              </div>
            </article>

            <!-- 04 -->
            <article class="cs-showcase-row is-reversed" data-jump-filter="sorry">
              <div class="cs-showcase-media">
                <img src="/images/showcase/memory-sphere.png" alt="Custom Apology Website Creation" loading="lazy" />
              </div>
              <div class="cs-showcase-copy">
                <span class="cs-showcase-num">04</span>
                <h3>Custom Apology Website Creation</h3>
                <p>
                  Craft interactive multi-act digital apology journeys featuring lanterns, customizable promises,
                  and interactive story themes.
                </p>
                <div class="cs-hash-pills">
                  <span>#ApologyJourneys</span>
                  <span>#FloatingLanterns</span>
                  <span>#Promises</span>
                  <span>#StoryThemes</span>
                </div>
              </div>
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

        <!-- DOWNLOADED VISUAL STORIES CAROUSEL -->
        <section class="cs-section cs-stories-section" aria-labelledby="csStoriesTitle">
          <div class="cs-section-head">
            <div class="cs-eyebrow-pill">
              <i data-lucide="camera"></i>
              <span>VISUAL MOODBOARD</span>
            </div>
            <h2 class="cs-section-title" id="csStoriesTitle">Moments Built to Be Felt</h2>
            <p class="cs-section-sub">Swipe through real scenes and celebration moods you can craft in under two minutes.</p>
          </div>

          <div class="cs-stories-rail" role="region" aria-label="Celebration moodboard gallery">
            ${STORY_CARDS.map((card) => `
              <figure class="cs-story-card">
                <img src="${esc(card.src)}" alt="${esc(card.label)}" loading="lazy" />
              </figure>
            `).join('')}
          </div>
        </section>

        <!-- ALL 14 INTERACTIVE THEMES CATALOG -->
        <section class="cs-section" id="themes" aria-labelledby="csThemesTitle">
          <div class="cs-section-head cs-head-centered">
            <div class="cs-eyebrow-pill">
              <i data-lucide="grid"></i>
              <span>PICK YOUR WORLD</span>
            </div>
            <h2 class="cs-section-title" id="csThemesTitle">Choose &amp; Preview Any Experience</h2>
            <p class="cs-section-sub">
              Every theme is its own interactive world — preview any of them live before customizing or unlocking your share link.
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
              <summary>How do I build and preview a celebration?</summary>
              <p>Pick any of the ${templateCount} interactive themes, customize names, photos, letters, and music in the live side-by-side studio, and preview the full experience before publishing.</p>
            </details>
            <details>
              <summary>How does checkout &amp; publishing work?</summary>
              <p>Once your celebration is ready, unlock your permanent share link securely via Razorpay (UPI, Cards, Netbanking, Wallets) or apply an active promo code. You get an instant WhatsApp-ready link immediately.</p>
            </details>
            <details>
              <summary>Can I use my own photos and custom song?</summary>
              <p>Yes — upload your favorite photos and audio tracks directly, or paste a Spotify or YouTube link. Everything is embedded straight into your theme.</p>
            </details>
            <details>
              <summary>Will the recipient need an app or account?</summary>
              <p>Never. They tap one web link and step straight into the experience on any phone or desktop browser.</p>
            </details>
            <details>
              <summary>Can I lock the reveal until midnight?</summary>
              <p>Yes! Enable the countdown lock in the editor and the site stays sealed with a live timer until the exact celebration date, while giving you a creator early-review link.</p>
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
    paintGrid();
  });
}
