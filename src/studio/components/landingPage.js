/**
 * @file src/studio/components/landingPage.js
 * @description Celebration Studio storefront built to the dealt tasteskill 2.5 design system:
 * palette stone-blueprint (#dfdedb / #26251e / #2456d6), Host Grotesk + JetBrains Mono,
 * hero collage (gradient-mesh + cursor-spotlight), bg-field gifts grid, app-frame workspace,
 * dark-band tabs tour, painterly-landscape 2x2 features + real-icon hub diagram,
 * letters-assemble statement moment, pricing-two (bg-dots), open FAQ, and close-word dark footer.
 */

import '../tasteStorefront.css';
import { fetchPaymentConfig, getTemplatePricingDisplay, setPendingCoupon } from '../../services/paymentService.js';
import { trackFunnelEvent } from '../../services/analyticsService.js';
import { initAuth, getAuthState, subscribeAuth, formatAuthNavLabel } from '../../services/authService.js';
import { cartStore } from '../../state/cartStore.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { setTasteStorefrontMode, mountTasteKitRuntime } from '../tasteMode.js';
import {
  esc,
  resolveStorefrontRecipient,
  uniqueTemplates,
  clearPreviewArtifacts,
  renderPolaroidCard,
  mountTemplatePreview,
  bindSpaLinks
} from './landingShared.js';

const FILTERS = [
  { id: 'all', label: 'Featured themes' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'romance', label: 'Romance' },
  { id: '3d', label: '3D worlds' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'sorry', label: 'Apology' },
  { id: 'under80', label: 'Under ₹80' }
];

const ARROW_SVG = `<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>`;

function getTemplateCategories(tid) {
  const cats = [];
  if (tid === 'paigaam-bloom-birthday') cats.push('birthday', 'romance');
  if (tid === 'ever_tide') cats.push('3d', 'romance');
  if (['wedding_invite', 'wedding', 'shubh_weds', 'nikah_invite', 'nikah', 'royal_nikah'].includes(tid)) cats.push('wedding');
  if (['our_museum', 'real_3d_museum'].includes(tid)) cats.push('3d', 'romance');
  if (['long_romance', 'tree', 'blossom', 'bloom_reveal', 'kitten_wish'].includes(tid)) cats.push('romance');
  if (['birthday', 'handmade_birthday', 'handmade-birthday', 'birthday_paigaam', 'paigaam'].includes(tid)) cats.push('birthday');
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

const HUB_DIAGRAM_SPEC = JSON.stringify({
  layout: 'hub',
  ground: 'rings',
  alt: 'Celebration Studio connects Google Photos, Spotify, YouTube, WhatsApp, Google Pay and Chrome.',
  center: { label: 'Studio', icon: 'ui:sparkles' },
  spokes: [
    { label: 'Google Photos', icon: 'google-photos' },
    { label: 'Spotify', icon: 'spotify' },
    { label: 'YouTube', icon: 'youtube' },
    { label: 'WhatsApp', icon: 'whatsapp' },
    { label: 'Google Pay', icon: 'google-pay' },
    { label: 'Chrome', icon: 'chrome' }
  ]
});

export function renderLandingPage(root, onOpenEditor, onNavigate) {
  const templates = uniqueTemplates();
  const templateCount = templates.length;
  let activeFilter = 'all';
  let paymentConfig = null;
  let expandedAll = false;
  const savedName = studioStore.getState()?.activeData?.recipientName;
  let heroRecipient = resolveStorefrontRecipient(savedName);

  function renderFullScreenPreview(tid) {
    mountTemplatePreview(
      root,
      tid,
      heroRecipient,
      () => renderLandingPage(root, onOpenEditor, onNavigate),
      onOpenEditor
    );
  }

  setEditorModeFlag(true);
  setTasteStorefrontMode(true);
  clearPreviewArtifacts();

  root.innerHTML = `
    <!-- type: software · deal: stone-blueprint (#dfdedb/#26251e/#2456d6) + Host Grotesk/JetBrains Mono · hero collage · nav-cards · dark-band · close-word · footer-dark · pill · ring · sand · moments: cursor-spotlight + letters-assemble -->
    <header class="nav">
      <div class="wrap nav__bar">
        <a class="skip-link" href="#top">Skip to content</a>
        <a class="nav__logo" href="#top">
          <img class="cs-logo-mark-img" src="/images/brand/logo-square.png" alt="Celebration Studio logo" width="28" height="28" />
          <span>Celebration Studio</span>
        </a>

        <nav class="nav__links" aria-label="Main">
          <div class="nav__item">
            <a class="nav__link" href="#themes">
              Themes
              <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </a>
            <div class="nav__menu">
              <div class="wrap grid">
                <a class="menu-card span-4" href="#themes" data-nav-filter="romance">
                  <div class="panel"><img class="frame__img" src="/images/previews/long_romance.webp" alt="Velvet Cinema romance template preview" width="400" height="250" loading="lazy" /></div>
                  <span class="t-card">Velvet Cinema</span>
                  <span class="t-small muted">Archery reveal, blossom tree and wax-sealed letter</span>
                </a>
                <a class="menu-card span-4" href="#themes" data-nav-filter="3d">
                  <div class="panel"><img class="frame__img" src="/images/previews/real_3d_museum.webp" alt="Real 3D Museum interactive room preview" width="400" height="250" loading="lazy" /></div>
                  <span class="t-card">Real 3D Museum</span>
                  <span class="t-small muted">Walkable Three.js photo gallery with soundtrack</span>
                </a>
                <a class="menu-card span-4" href="#themes" data-nav-filter="birthday">
                  <div class="panel"><img class="frame__img" src="/images/previews/paigaam-bloom-birthday.webp" alt="Paigaam Bloom birthday gift preview" width="400" height="250" loading="lazy" /></div>
                  <span class="t-card">Birthday Paigaam</span>
                  <span class="t-small muted">Hand-lettered greeting cards, photos and cake</span>
                </a>
              </div>
            </div>
          </div>
          <div class="nav__item"><a class="nav__link" href="#builder">Editor</a></div>
          <div class="nav__item"><a class="nav__link" href="#worlds">Features</a></div>
          <div class="nav__item"><a class="nav__link" href="#pricing">Pricing</a></div>
          <div class="nav__item"><a class="nav__link" href="#faq">Questions</a></div>
        </nav>

        <div class="nav__actions">
          <button type="button" class="btn btn--secondary cs-nav-pill" id="btnNavAuth">
            <span id="navAuthLabel">${esc(formatAuthNavLabel(getAuthState().user))}</span>
          </button>
          <button type="button" class="btn btn--secondary cs-nav-pill" id="btnNavCart" aria-label="Open shopping bag">
            Bag <span class="cs-cart-count" id="navCartCount">${cartStore.getCount()}</span>
          </button>
          <a class="btn btn--primary" href="#themes" id="btnLandingStart">Start a gift</a>
        </div>

        <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
      </div>
    </header>

    <main id="top">
      <!-- SCREEN 1: HERO COLLAGE -->
      <section class="hero hero--collage" style="--h: 1; --hm: 1" data-enter aria-labelledby="hero-h">
        <div class="wrap">
          <div class="hero-text grid hero__grid">
            <div class="hero__text span-5">
              <p class="hero-notice">
                <span>${templateCount} interactive themes from ₹29.</span>
                <button type="button" class="cs-promo-pill" id="btnCopyLaunchCode">Apply 50% code LAUNCH50</button>
              </p>
              <h1 id="hero-h">Custom gift websites built in minutes</h1>
              <p class="hero__lead">
                Pick a 3D room, cake or letter, add your photos and track, and send one WhatsApp link from ₹29.
              </p>
              <div class="btn-row">
                <a class="btn btn--primary" href="#themes" id="btnHeroStart">Start a gift${ARROW_SVG}</a>
                <button type="button" class="btn btn--secondary" id="btnHeroUnwrap">Watch live demo</button>
              </div>
              <p class="hero__proof">Preview every scene free before checkout. Paid once by UPI.</p>
            </div>

            <div class="hero__art span-6 start-7" data-fx="gradient-mesh" data-fx-seed="11" data-moment="cursor-spotlight" data-moment-opts='{"rest":[0.72,0.28],"radius":420}' role="img" aria-label="Celebration Studio workspace listing gift templates and sharing workflow">
              <div class="ly-piece ly-piece--main ui ui-panel ui-win" data-ui="window" aria-hidden="true">
                <div class="ui-win__bar">
                  <span class="ui-dots"><i></i><i></i><i></i></span>
                  <span class="ui-win__crumb">Studio <i>/</i> <b>For ${esc(heroRecipient)}</b></span>
                  <span class="ui-spacer"></span>
                </div>
                <div class="ui-win__body">
                  <nav class="ui-win__side">
                    <span class="ui-win__nav is-on">Themes<em>${templateCount}</em></span>
                    <span class="ui-win__nav">Photos<em>8</em></span>
                    <span class="ui-win__nav">Audio<em>3</em></span>
                    <span class="ui-win__nav">Lock<em>PIN</em></span>
                    <span class="ui-win__label">Recent</span>
                    <span class="ui-win__nav"><span class="ui-win__hash">#</span>Birthday</span>
                    <span class="ui-win__nav"><span class="ui-win__hash">#</span>Romance</span>
                  </nav>
                  <div class="ui-win__main">
                    <div class="ui-win__cols"><span>Theme</span><span>Type</span><span>Status</span></div>
                    <ul class="ui-win__rows">
                      <li class="ui-win__row"><img class="cs-win-thumb" src="/images/couple/couple-01.webp" alt="" width="24" height="24" /><span class="ui-win__who">Velvet Cinema</span><span class="ui-win__sub">Archery &amp; letter</span><span class="ui-win__st is-work">Live preview</span></li>
                      <li class="ui-win__row"><img class="cs-win-thumb" src="/images/showcase/birthday-3d.webp" alt="" width="24" height="24" /><span class="ui-win__who">Real 3D Museum</span><span class="ui-win__sub">Walkable gallery</span><span class="ui-win__st is-done">₹129 UPI</span></li>
                      <li class="ui-win__row"><img class="cs-win-thumb" src="/images/couple/couple-02.webp" alt="" width="24" height="24" /><span class="ui-win__who">Birthday Paigaam</span><span class="ui-win__sub">Illustrated card</span><span class="ui-win__st is-done">₹79 UPI</span></li>
                      <li class="ui-win__row"><img class="cs-win-thumb" src="/images/couple/couple-03.webp" alt="" width="24" height="24" /><span class="ui-win__who">Ever Tide</span><span class="ui-win__sub">Coastline diary</span><span class="ui-win__st is-done">₹99 UPI</span></li>
                      <li class="ui-win__row"><img class="cs-win-thumb" src="/images/couple/couple-04.webp" alt="" width="24" height="24" /><span class="ui-win__who">Handmade Wish</span><span class="ui-win__sub">Paper scrapbook</span><span class="ui-win__st is-done">₹49 UPI</span></li>
                      <li class="ui-win__row"><img class="cs-win-thumb" src="/images/couple/couple-08.webp" alt="" width="24" height="24" /><span class="ui-win__who">Kintsugi Note</span><span class="ui-win__sub">Gold repair letter</span><span class="ui-win__st is-done">₹49 UPI</span></li>
                    </ul>
                  </div>
                </div>
              </div>

              <div class="ly-piece ly-piece--note d-card" aria-hidden="true" data-ly-steps="700">
                <div class="d-card__row">
                  <h5>Link ready for ${esc(heroRecipient)}</h5>
                  <span class="d-chip" data-step data-step-at="3">Live</span>
                </div>
                <div class="cs-note-line" data-step><i>1</i><span><b>8 photos</b> stored on your account</span></div>
                <div class="cs-note-line" data-step><i>2</i><span><b>Soundtrack</b> synced with reveal</span></div>
                <div class="cs-note-line" data-step><i>✓</i><span>Shared to WhatsApp at <b>₹29</b></span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SCREEN 2-3: THEMES CATALOGUE (bg-field) -->
      <section class="section bg-field" id="themes" style="--h: 1; --hm: 2" aria-labelledby="themes-h">
        <div class="wrap">
          <div class="section-head--split">
            <div>
              <h2 id="themes-h">Gift themes. <span class="muted">Watch every scene before paying.</span></h2>
            </div>
            <p class="t-lead muted">${templateCount} interactive sites for birthdays, anniversaries, weddings and apologies.</p>
          </div>

          <div class="cs-catalog-toolbar">
            <div class="cs-filter-tabs tabs" role="tablist" aria-label="Filter themes by occasion">
              ${FILTERS.map((f) => `
                <button type="button" role="tab" aria-selected="${f.id === activeFilter}" class="tab ${f.id === activeFilter ? 'is-active' : ''}" data-filter="${f.id}">${f.label}</button>
              `).join('')}
            </div>

            <div class="cs-recipient-inline">
              <label for="heroNameInput">For</label>
              <input id="heroNameInput" type="text" maxlength="24" value="${esc(heroRecipient)}" placeholder="Recipient name" autocomplete="off" />
            </div>
          </div>

          <div class="grid cs-gift-grid" id="gzGrid">
            ${templates.map((t, idx) => renderPolaroidCard(t, idx, heroRecipient, paymentConfig)).join('')}
          </div>

          <div class="cs-catalog-more">
            <span class="t-small muted" id="csThemeCountNote">Showing featured themes (${templateCount} total in studio)</span>
            <button type="button" class="btn btn--secondary" id="btnToggleAllThemes">Show all ${templateCount} themes</button>
          </div>
        </div>
      </section>

      <!-- SCREEN 4: APP-FRAME (ONE BROWSER STUDIO) -->
      <section class="section" id="builder" style="--h: 1; --hm: 1" aria-labelledby="builder-h">
        <div class="wrap">
          <div class="grid">
            <div class="span-5">
              <h2 id="builder-h">One studio window for photos, audio and letters.</h2>
            </div>
            <div class="span-6 start-7 stack-4">
              <p class="t-lead">Edit recipient names, reorder photo polaroids, upload private MP3s or attach Spotify playlists inside the browser before checkout.</p>
              <div>
                <a class="btn btn--secondary" href="/studio" data-spa-nav="/studio" id="btnBuilderOpen">Open editor for ${esc(heroRecipient)}${ARROW_SVG}</a>
              </div>
            </div>
          </div>

          <div class="ui app fill" role="img" aria-label="Celebration Studio split workspace showing room list beside letter preview" data-ui-pause-host>
            <div class="app__pane app__pane--list">
              <div class="ui ui-panel ui-win" data-ui="window">
                <div class="ui-win__bar">
                  <span class="ui-dots"><i></i><i></i><i></i></span>
                  <span class="ui-win__crumb">Workspace <i>/</i> <b>Drafts</b></span>
                  <span class="ui-spacer"></span>
                </div>
                <div class="ui-win__body">
                  <nav class="ui-win__side">
                    <span class="ui-win__nav is-on">All scenes<em>8</em></span>
                    <span class="ui-win__nav">Gate<em>1</em></span>
                    <span class="ui-win__nav">Polaroids<em>6</em></span>
                    <span class="ui-win__nav">Letter<em>1</em></span>
                    <span class="ui-win__nav">Promise<em>1</em></span>
                  </nav>
                  <div class="ui-win__main">
                    <div class="ui-win__cols"><span>Scene</span><span>Media</span><span>Status</span><span>Order</span></div>
                    <ul class="ui-win__rows">
                      <li class="ui-win__row is-sel"><span class="ui-avatar" data-tone="1">01</span><span class="ui-win__who">Gift Tag Gate</span><span class="ui-win__sub">Soundtrack unlock</span><span class="ui-win__st is-work">Editing</span><span class="ui-win__age">1st</span></li>
                      <li class="ui-win__row"><span class="ui-avatar" data-tone="2">02</span><span class="ui-win__who">Cupid Archery</span><span class="ui-win__sub">Blossom tree canvas</span><span class="ui-win__st is-done">Ready</span><span class="ui-win__age">2nd</span></li>
                      <li class="ui-win__row"><span class="ui-avatar" data-tone="3">03</span><span class="ui-win__who">Cake &amp; Wishes</span><span class="ui-win__sub">Candle blow interaction</span><span class="ui-win__st is-done">Ready</span><span class="ui-win__age">3rd</span></li>
                      <li class="ui-win__row"><span class="ui-avatar" data-tone="4">04</span><span class="ui-win__who">Photo Line</span><span class="ui-win__sub">6 private account images</span><span class="ui-win__st is-done">Ready</span><span class="ui-win__age">4th</span></li>
                      <li class="ui-win__row"><span class="ui-avatar" data-tone="5">05</span><span class="ui-win__who">Wax Letter</span><span class="ui-win__sub">Parchment seal note</span><span class="ui-win__st is-done">Ready</span><span class="ui-win__age">5th</span></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <div class="app__pane app__pane--open" data-ui-loop>
              <div class="ui ui-doc" data-ui="doc">
                <article class="ui-doc__page">
                  <div class="ui-doc__label">Letter &amp; Reveal Controls</div>
                  <div class="ui-doc__title">For ${esc(heroRecipient)}</div>
                  <div class="ui-doc__text">Keep uploaded couple photos and private audio stored inside <mark class="ui-doc__mark is-on">your own account vault</mark> rather than public shared folders.</div>
                  <div class="ui-doc__text">Enable <mark class="ui-doc__mark" data-kind="Countdown" data-msg="Locked until 00:00 on the chosen date." data-where="Studio Lock Panel">midnight countdown sealing</mark> with a four-digit PIN so the surprise opens right on time.</div>
                  <div class="ui-doc__text">Publish directly to a permanent short URL ready for WhatsApp on iOS and Android browsers.</div>
                </article>
                <aside class="ui-doc__note ui-panel is-on" aria-live="polite">
                  <div class="ui-doc__kind"><span class="ui-doc__dot"></span><span data-doc-kind>Privacy</span></div>
                  <div class="ui-doc__msg" data-doc-msg>Media access restricted to your signed-in account.</div>
                  <div class="ui-doc__where" data-doc-where>Account Vault · Active</div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SCREEN 5: DARK-BAND TABS TOUR (#worlds) -->
      <section class="section ground-inverse" id="worlds" style="--h: 1; --hm: 1" aria-labelledby="worlds-h">
        <div class="wrap">
          <div class="grid grid--top">
            <div class="span-5">
              <div class="section-head">
                <h2 id="worlds-h">Built for personal media and timing.</h2>
              </div>

              <div class="tabs m-tabs" role="tablist" aria-label="Studio capabilities">
                <button type="button" class="tab" role="tab" id="tab-vault" aria-controls="panel-vault stage-vault" aria-selected="true">Private vault</button>
                <button type="button" class="tab" role="tab" id="tab-audio" aria-controls="panel-audio stage-audio" aria-selected="false">Music links</button>
                <button type="button" class="tab" role="tab" id="tab-3d" aria-controls="panel-3d stage-3d" aria-selected="false">3D spaces</button>
              </div>

              <div class="cs-tab-panels">
                <div class="cs-tab-panel" id="panel-vault" role="tabpanel" aria-labelledby="tab-vault">
                  <p>Uploaded images and audio tracks stay scoped inside your account storage instead of open buckets.</p>
                </div>
                <div class="cs-tab-panel" id="panel-audio" role="tabpanel" aria-labelledby="tab-audio" hidden>
                  <p>Attach curated soundtrack tracks, your own MP3 files, or embed Spotify and YouTube links directly inside the gift player.</p>
                </div>
                <div class="cs-tab-panel" id="panel-3d" role="tabpanel" aria-labelledby="tab-3d" hidden>
                  <p>Run Three.js galleries, animated blossom trees, confetti cakes and parchment envelopes right inside any mobile browser.</p>
                </div>
              </div>
            </div>

            <div class="span-6 start-7">
              <div class="panel panel--inset cs-tab-stage-panel">
                <img class="frame__img" id="stage-vault" src="/images/showcase/couple-memories.webp" alt="Private account photo vault showcase" width="628" height="540" loading="lazy" />
                <img class="frame__img" id="stage-audio" src="/images/showcase/soundtrack-player.webp" alt="Gift soundtrack and Spotify player showcase" width="628" height="540" loading="lazy" hidden />
                <img class="frame__img" id="stage-3d" src="/images/showcase/enter-world.webp" alt="Interactive 3D birthday celebration room showcase" width="628" height="540" loading="lazy" hidden />
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SCREEN 6-7: 2x2 FEATURES & REAL TOOLS DIAGRAM (#how) -->
      <section class="section g2" id="how" style="--h: 2; --hm: 2" aria-labelledby="how-h">
        <div class="wrap">
          <div class="group">
            <div class="section-head">
              <h2 id="how-h">Control every detail before sending. <span class="muted">Account storage, real integrations and zero-app delivery.</span></h2>
            </div>

            <div class="grid">
              <article class="card card--row card--open span-6 m-nolift">
                <h3>Gift countdown locks until midnight</h3>
                <p>Seal your gift website with a release date and a four-digit PIN until the exact minute arrives.</p>
                <div class="panel" data-fx="painterly-landscape" data-fx-seed="21">
                  <div class="stage stage--fade-b">
                    <div class="at-rise fit" style="--fit-max:390px;--ax:max(24px, 50% - 195px);--ay:36px;--ay-sm:16px">
                      <div class="ui ui-panel ui-toggles" data-ui="toggles">
                        <div class="ui-head">
                          <div class="ui-title">Gift controls</div>
                          <span class="ui-spacer"></span>
                          <div class="ui-meta" data-tg-count>3 of 4 on</div>
                        </div>
                        <ul class="ui-toggles__list">
                          <li class="ui-tg">
                            <span class="ui-tg__text"><span class="ui-tg__label">Midnight countdown seal</span><span class="ui-tg__sub">Unlocks at 00:00 local time</span></span>
                            <button class="ui-switch is-on" type="button" role="switch" aria-checked="true" aria-label="Midnight countdown seal"><i></i></button>
                          </li>
                          <li class="ui-tg">
                            <span class="ui-tg__text"><span class="ui-tg__label">Private account media vault</span><span class="ui-tg__sub">Photos stay inside your login</span></span>
                            <button class="ui-switch is-on" type="button" role="switch" aria-checked="true" aria-label="Private account media vault"><i></i></button>
                          </li>
                          <li class="ui-tg">
                            <span class="ui-tg__text"><span class="ui-tg__label">Four-digit gift passcode</span><span class="ui-tg__sub">Optional PIN on opening screen</span></span>
                            <button class="ui-switch is-on" type="button" role="switch" aria-checked="true" aria-label="Four-digit gift passcode"><i></i></button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article class="card card--row card--open span-6 m-nolift">
                <h3>Studio connections for photos, audio and checkout</h3>
                <p>Import media from Google Photos, stream Spotify or YouTube tracks inside the gift player, and share over WhatsApp.</p>
                <div class="panel">
                  <div class="dg" data-icon-base="/assets/icons/" data-diagram='${HUB_DIAGRAM_SPEC}'></div>
                </div>
              </article>
            </div>
          </div>

          <div class="grid">
            <article class="card card--row card--open span-6 m-nolift">
              <h3>Publish over one WhatsApp gift link</h3>
              <p>Recipients open your gift website right inside Safari or Chrome with zero app downloads or logins.</p>
              <div class="panel" data-fx="painterly-landscape" data-fx-seed="34">
                <div class="stage stage--fade-b">
                  <div class="at-rise fit" style="--fit-max:390px;--ax:max(24px, 50% - 195px);--ay:16px;--ay-sm:12px" data-ui-loop>
                    <div class="ui ui-notify" data-ui="notify">
                      <ul class="ui-notify__list" data-notify-list>
                        <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="1">CS</span><span class="ui-note__text"><span class="ui-note__title">Gift link published<time>now</time></span><span class="ui-note__body">/s/yourbeloved-r896f live on edge</span></span><span class="ui-btn ui-btn--sm ui-note__btn">Copy</span></li>
                        <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="3">WA</span><span class="ui-note__text"><span class="ui-note__title">Shared in WhatsApp<time>2m</time></span><span class="ui-note__body">Opens immediately in phone browser</span></span></li>
                        <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="5">OK</span><span class="ui-note__text"><span class="ui-note__title">UPI payment verified<time>3m</time></span><span class="ui-note__body">Razorpay order confirmed</span></span></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            <article class="card card--row card--open span-6 m-nolift">
              <h3>Preview the full gift experience free first</h3>
              <p>Walk through every animated screen, cake candle wish and 3D birthday room before paying a rupee.</p>
              <div class="panel">
                <img class="frame__img" src="/images/showcase/birthday-3d.webp" alt="3D birthday cake and gift scene preview" width="628" height="280" loading="lazy" />
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- SCREEN 8: STATEMENT MOMENT (letters-assemble) -->
      <section class="section" id="statement" style="--h: 1; --hm: 1" data-moment="letters-assemble" data-moment-opts='{"spread":0.9}' aria-labelledby="statement-h">
        <div class="wrap">
          <h2 class="mo-la__type" id="statement-h">One gift link for every birthday and letter</h2>
          <p class="mo-la__sub">Signed-in studio accounts protect your uploaded drafts and photos while published gift links stay fast worldwide.</p>

          <div class="grid cs-steps-strip">
            <div class="span-4">
              <span class="cs-step-num">01 · DRAFT</span>
              <h3>Save drafts in your account</h3>
              <p class="t-small">Photos and MP3 tracks stay encrypted inside your personal studio account vault.</p>
            </div>
            <div class="span-4">
              <span class="cs-step-num">02 · PREVIEW</span>
              <h3>Test every gift scene</h3>
              <p class="t-small">Run the interactive animation, cake wish, letter seal and soundtrack before paying.</p>
            </div>
            <div class="span-4">
              <span class="cs-step-num">03 · SHARE</span>
              <h3>Share your permanent link</h3>
              <p class="t-small">Pay once by Razorpay UPI and share immediately via WhatsApp or SMS.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- SCREEN 9: PRICING-TWO (bg-dots) -->
      <section class="section bg-dots" id="pricing" style="--h: 1; --hm: 2" aria-labelledby="pricing-h">
        <div class="wrap">
          <div class="grid grid--top">
            <div class="span-4 stack-4">
              <h2 id="pricing-h">Pricing. <span class="muted">Pay once per link, or go unlimited with Plus.</span></h2>
              <p class="t-small">Every gift website includes full-screen previewing before payment, custom music support, countdown lock and private media storage.</p>
              <div class="cs-pay-marks" aria-label="Supported payment and delivery platforms">
                <img src="/assets/icons/google-pay.svg" width="24" height="24" loading="lazy" alt="Google Pay UPI supported" />
                <img src="/assets/icons/apple-pay.svg" width="24" height="24" loading="lazy" alt="Apple Pay supported" />
                <img src="/assets/icons/whatsapp.svg" width="24" height="24" loading="lazy" alt="WhatsApp link delivery" />
              </div>
              <div class="panel cs-pricing-visual">
                <img class="frame__img" src="/images/showcase/celebration-gift.webp" alt="Gift link reveal preview" width="400" height="172" loading="lazy" />
              </div>
              <div>
                <a class="btn btn--secondary" href="/plus" data-spa-nav="/plus">Compare Studio Plus tiers${ARROW_SVG}</a>
              </div>
            </div>

            <div class="card card--plan span-4 start-5">
              <div class="cs-plan-head">
                <h3>Single Gift Link</h3>
              </div>
              <p class="t-small cs-plan-desc">For one birthday, anniversary, wedding or apology card.</p>
              <p class="t-stat">From ₹29</p>
              <a class="btn btn--secondary" href="#themes" id="btnPricingSingle">Pick a theme</a>
              <ul class="checks t-small">
                <li>Unlimited full-screen demo edits before checkout</li>
                <li>Permanent short URL for WhatsApp sharing</li>
                <li>Countdown lock and optional 4-digit PIN</li>
                <li>One-time Razorpay UPI, card or netbanking payment</li>
              </ul>
            </div>

            <div class="card card--plan is-featured span-4 start-9">
              <div class="cs-plan-head">
                <h3>Celebration Plus</h3>
                <span class="badge">Unlimited</span>
              </div>
              <p class="t-small cs-plan-desc">For creators gifting multiple friends across every occasion.</p>
              <p class="t-stat">All ${templateCount} themes</p>
              <a class="btn btn--primary" href="/plus" data-spa-nav="/plus" id="btnPricingPlus">Explore Plus pass${ARROW_SVG}</a>
              <ul class="checks t-small">
                <li>Includes every premium 3D room and cinema theme</li>
                <li>Create and publish unlimited personalized links</li>
                <li>Extended account vault storage for high-res media</li>
                <li>Instant activation tied straight to your account</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- SCREEN 10: FAQ (ALL ANSWERS OPEN) -->
      <section class="section" id="faq" style="--h: 1; --hm: 2" aria-labelledby="faq-h">
        <div class="wrap">
          <div class="grid grid--top">
            <div class="span-5 stack-4">
              <h2 id="faq-h">Questions</h2>
              <p class="t-lead">How previews, media privacy, Razorpay payments and shared links work.</p>
              <div class="panel cs-faq-visual">
                <img class="frame__img" src="/images/showcase/party-toast.webp" alt="Friends celebrating a shared birthday gift link together" width="520" height="220" loading="lazy" />
              </div>
              <div>
                <a class="btn btn--secondary" href="/contact" data-spa-nav="/contact">Contact support${ARROW_SVG}</a>
              </div>
            </div>

            <div class="faq span-6 start-7">
              <div class="faq__item">
                <h3>Can I preview the full website before paying?</h3>
                <p>Yes. Every template can be customized and played end-to-end free inside your browser before you pay.</p>
              </div>
              <div class="faq__item">
                <h3>Which payment methods are supported?</h3>
                <p>Checkout runs through Razorpay supporting Google Pay, PhonePe, Paytm, BHIM UPI, debit or credit cards and netbanking.</p>
              </div>
              <div class="faq__item">
                <h3>Do recipients need an app or account to open it?</h3>
                <p>No app or login is required. Recipients tap your shared link and open the experience directly in Chrome or Safari.</p>
              </div>
              <div class="faq__item">
                <h3>Are my uploaded photos and audio kept private?</h3>
                <p>Yes. Signed-in uploads go to your personal account vault so strangers cannot list or browse your media.</p>
              </div>
              <div class="faq__item">
                <h3>Can I lock the gift until midnight on their birthday?</h3>
                <p>Yes. Switch on Countdown Lock in the editor to keep pages sealed behind a live timer and optional passcode.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- SCREEN 11: CLOSE-WORD & FOOTER-DARK -->
    <footer class="footer closing footer--dark ground-inverse" id="contact" style="--h: 1; --hm: 2" aria-labelledby="close-h">
      <div class="wrap">
        <div class="closing__cta close--word">
          <div class="section-head--split">
            <div>
              <h2 id="close-h">Send something they will keep</h2>
              <p class="t-lead">One-time UPI checkout via Razorpay. Zero subscriptions.</p>
            </div>
            <a class="btn btn--primary" href="#themes" id="btnFinalStart">Start a gift${ARROW_SVG}</a>
          </div>
          <p class="close__word" aria-hidden="true">Celebration Studio</p>
        </div>

        <div class="closing__links">
          <div class="grid">
            <div class="span-4 stack-4">
              <a class="nav__logo" href="#top">
                <img class="cs-logo-mark-img cs-logo-mark-img--footer" src="/images/brand/logo-square.png" alt="Celebration Studio logo" width="28" height="28" />
                <span>Celebration Studio</span>
              </a>
              <p class="footer__lede">Personalized 3D worlds, birthday cakes and love letters in one link.</p>
            </div>
            <div class="span-2 footer__col">
              <h3>Studio</h3>
              <ul>
                <li><a href="#themes">Themes</a></li>
                <li><a href="#builder">Editor</a></li>
                <li><a href="#worlds">Features</a></li>
                <li><a href="/plus" data-spa-nav="/plus">Studio Plus</a></li>
              </ul>
            </div>
            <div class="span-2 footer__col">
              <h3>Occasions</h3>
              <ul>
                <li><a href="/happy-birthday-website" data-spa-nav="/happy-birthday-website">Birthday sites</a></li>
                <li><a href="/wishing-website" data-spa-nav="/wishing-website">Wishing links</a></li>
                <li><a href="/birthday-website-for-girlfriend" data-spa-nav="/birthday-website-for-girlfriend">Partner gifts</a></li>
                <li><a href="/3d-birthday-website" data-spa-nav="/3d-birthday-website">3D rooms</a></li>
              </ul>
            </div>
            <div class="span-2 footer__col">
              <h3>Billing</h3>
              <ul>
                <li><a href="#pricing">Pricing</a></li>
                <li><a href="#faq">Questions</a></li>
                <li><a href="/refunds" data-spa-nav="/refunds">Refunds</a></li>
                <li><a href="/dev-dashboard" data-spa-nav="/dev-dashboard" rel="nofollow">Dev Console</a></li>
              </ul>
            </div>
            <div class="span-2 footer__col">
              <h3>Legal</h3>
              <ul>
                <li><a href="/about" data-spa-nav="/about">About</a></li>
                <li><a href="/terms" data-spa-nav="/terms">Terms</a></li>
                <li><a href="/privacy" data-spa-nav="/privacy">Privacy</a></li>
                <li><a href="/contact" data-spa-nav="/contact">Contact</a></li>
              </ul>
            </div>
          </div>

          <div class="footer__legal">
            <span>&copy; 2026 Celebration Studio</span>
            <div class="socials"></div>
            <span class="credits">Product names and logos are trademarks of their owners</span>
          </div>
        </div>
      </div>
    </footer>
  `;

  bindSpaLinks(root, onNavigate);

  const startEditor = async (tid = studioStore.getState().activeTemplateId || 'real_3d_museum') => {
    const { requireUserAuth } = await import('../authModal.js');
    requireUserAuth({
      reason: 'Sign in or create a free account to customize this celebration and keep your photos & songs safely on your account.',
      onSuccess: () => {
        studioStore.selectTemplate(tid);
        studioStore.updateCelebrationData({ recipientName: heroRecipient || 'Someone Special' });
        onOpenEditor(tid);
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

  // Expand all 14 themes toggle cleanly
  const themesSec = root.querySelector('#themes');
  const toggleBtn = root.querySelector('#btnToggleAllThemes');
  toggleBtn?.addEventListener('click', () => {
    expandedAll = !expandedAll;
    themesSec?.classList.toggle('is-expanded', expandedAll);
    if (toggleBtn) {
      toggleBtn.textContent = expandedAll ? 'Show featured themes' : `Show all ${templateCount} themes`;
    }
  });

  // Live Recipient typing updates hero window & cards
  const nameInp = root.querySelector('#heroNameInput');
  nameInp?.addEventListener('input', () => {
    heroRecipient = nameInp.value.trim() || 'Your Beloved';
    const crumb = root.querySelector('.hero__art .ui-win__crumb b');
    const noteTitle = root.querySelector('.hero__art .d-card__row h5');
    const docTitle = root.querySelector('#builder .ui-doc__title');
    if (crumb) crumb.textContent = `For ${heroRecipient}`;
    if (noteTitle) noteTitle.textContent = `Link ready for ${heroRecipient}`;
    if (docTitle) docTitle.textContent = `For ${heroRecipient}`;
  });

  // Open Cart & Auth lazily
  const openCart = async () => {
    const { openCartDrawer } = await import('../cartDrawer.js');
    openCartDrawer({
      onEditItem: (item) => {
        studioStore.selectTemplate(item.templateId);
        onOpenEditor(item.templateId);
      }
    });
  };
  root.querySelector('#btnNavCart')?.addEventListener('click', openCart);
  root.querySelector('#btnNavAuth')?.addEventListener('click', async () => {
    const { openAuthModal } = await import('../authModal.js');
    openAuthModal('login');
  });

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
    const el = root.querySelector('#navCartCount');
    if (el) el.textContent = String(count);
  }

  // Launch Promo Copy
  const promoBtn = root.querySelector('#btnCopyLaunchCode');
  promoBtn?.addEventListener('click', () => {
    setPendingCoupon('LAUNCH50');
    try { navigator.clipboard?.writeText('LAUNCH50'); } catch { /* ignore */ }
    const orig = promoBtn.textContent;
    promoBtn.textContent = 'LAUNCH50 copied and applied';
    setTimeout(() => {
      if (document.contains(promoBtn)) promoBtn.textContent = orig;
    }, 2200);
  });

  // Theme Grid Filtering & Card Actions
  const grid = root.querySelector('#gzGrid');
  function paintGrid() {
    if (!grid) return;
    const visible = templates.filter((t) => matchesFilter(t, activeFilter, paymentConfig));
    grid.innerHTML = visible.map((t, i) => renderPolaroidCard(t, i, heroRecipient, paymentConfig)).join('');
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
    root.querySelectorAll('#themes .tab[data-filter]').forEach((b) => {
      const isSelected = b.getAttribute('data-filter') === activeFilter;
      b.classList.toggle('is-active', isSelected);
      b.setAttribute('aria-selected', String(isSelected));
    });
    paintGrid();
  }

  root.querySelectorAll('#themes .tab[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.getAttribute('data-filter') || 'all'));
  });

  root.querySelectorAll('.menu-card[data-nav-filter]').forEach((cardLink) => {
    cardLink.addEventListener('click', () => {
      applyFilter(cardLink.getAttribute('data-nav-filter') || 'all');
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

  fetchPaymentConfig().then((cfg) => {
    if (!cfg || !document.contains(root)) return;
    paymentConfig = cfg;
    paintGrid();
  });

  // Boot tasteskill interactive layers (hero enter, gradient-mesh, cursor-spotlight, letters-assemble, hub diagram, dark tabs)
  mountTasteKitRuntime();
}
