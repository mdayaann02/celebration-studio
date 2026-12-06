/**
 * @file src/studio/components/landingPage.js
 * @description Clean, tactile OurMoments-inspired storefront in Celebration Studio's Nocturne + Acid-Lime identity.
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { fetchPaymentConfig, getTemplatePricingDisplay, setPendingCoupon } from '../../services/paymentService.js';
import { trackFunnelEvent } from '../../services/analyticsService.js';
import { initAuth, getAuthState, subscribeAuth } from '../../services/authService.js';
import { openAuthModal, requireUserAuth, formatAuthNavLabel } from '../authModal.js';
import { cartStore } from '../../state/cartStore.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { openCartDrawer } from '../cartDrawer.js';
import { renderStudioIcons } from '../icons.js';
import {
  esc,
  resolveStorefrontRecipient,
  uniqueTemplates,
  clearPreviewArtifacts,
  renderPolaroidCard,
  mountTemplatePreview,
  renderLandingFooter,
  bindSpaLinks
} from './landingShared.js';

const FILTERS = [
  { id: 'all', icon: 'sparkles', label: 'All gifts' },
  { id: 'birthday', icon: 'cake', label: 'Birthday' },
  { id: 'romance', icon: 'heart', label: 'Romance' },
  { id: '3d', icon: 'globe', label: '3D Worlds' },
  { id: 'wedding', icon: 'gem', label: 'Wedding' },
  { id: 'sorry', icon: 'flame', label: 'Apology' },
  { id: 'under80', icon: 'tag', label: 'Under ₹80' }
];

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

export function renderLandingPage(root, onOpenEditor, onNavigate) {
  const templates = uniqueTemplates();
  const templateCount = templates.length;
  let activeFilter = 'all';
  let paymentConfig = null;
  const savedName = studioStore.getState()?.activeData?.recipientName;
  let heroRecipient = resolveStorefrontRecipient(savedName);
  let tagFlipped = false;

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
  clearPreviewArtifacts();

  root.innerHTML = `
    <div class="cs-landing om-landing" id="studioLanding">
      <div class="cs-ambient-glow" aria-hidden="true"></div>

      <!-- Sticky Simple Navbar -->
      <header class="cs-nav-wrap om-nav-wrap">
        <div class="cs-nav om-nav">
          <a class="cs-brand" href="/" aria-label="Celebration Studio home">
            <span class="cs-brand-icon-wrap">
              <img src="/images/brand/logo-square.png" alt="Celebration Studio" class="cs-brand-icon" />
            </span>
            <span class="cs-brand-title">Celebration<span class="hide-mobile"> Studio</span></span>
          </a>

          <nav class="cs-nav-links" aria-label="Primary sections">
            <a href="#themes">Gifts</a>
            <a href="#how">How it works</a>
            <a href="/plus" data-spa-nav="/plus" class="cs-nav-plus-link">Plus <span class="cs-nav-new-pill">NEW</span></a>
            <a href="#faq">Help</a>
          </nav>

          <div class="cs-nav-cta-group" style="display:flex; align-items:center; gap:8px;">
            <a href="/plus" data-spa-nav="/plus" class="cs-nav-cart-btn cs-nav-plus-pill" aria-label="Celebration Studio Plus">
              <span>✦ Plus</span>
            </a>
            <button type="button" class="cs-nav-cart-btn" id="btnNavAuth" aria-label="Account or Sign In">
              <i data-lucide="user"></i>
              <span class="hide-mobile" id="navAuthLabel">${esc(formatAuthNavLabel(getAuthState().user))}</span>
            </button>
            <button type="button" class="cs-nav-cart-btn" id="btnNavCart" aria-label="Open Cart">
              <i data-lucide="shopping-bag"></i>
              <span class="cs-cart-badge" id="navCartCount">${cartStore.getCount()}</span>
            </button>
            <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnLandingStart">
              <span>Make a gift</span>
              <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </div>

        <!-- Single-Line Category Ribbon -->
        <div class="om-occ-ribbon" role="tablist" aria-label="Filter by occasion">
          ${FILTERS.map((f) => `
            <button type="button" role="tab" aria-selected="${f.id === activeFilter}"
              class="om-occ-chip ${f.id === activeFilter ? 'is-active' : ''}" data-filter="${f.id}">
              <i data-lucide="${f.icon}"></i>
              <span>${f.label}</span>
            </button>
          `).join('')}
          <a href="/plus" data-spa-nav="/plus" class="om-occ-chip om-occ-chip-plus" aria-label="Celebration Studio Plus">
            <i data-lucide="sparkles"></i>
            <span>Plus Pass</span>
          </a>
        </div>
      </header>

      <main>
        <!-- HERO: "Who is it for?" + Dangling Interactive Tag + Live Phone -->
        <section class="om-hero" aria-labelledby="omHeroTitle">
          <div class="om-hero-grid">
            <div class="om-hero-copy">
              <p class="om-hero-eyebrow">HAPPY BIRTHDAY &amp; WISHING WEBSITE MAKER</p>
              <h1 class="om-hero-title" id="omHeroTitle">Who is it for?</h1>

              <label for="heroNameInput" class="om-name-label">THEIR NAME</label>
              <input
                type="text"
                id="heroNameInput"
                class="om-name-input"
                maxlength="24"
                value="${esc(heroRecipient)}"
                placeholder="Type their name…"
                autocomplete="off"
              />

              <p class="om-hero-sub">
                Create a personalized happy birthday website or online wishing website with 3D rooms, balloons, a cake to light, custom music, and your letter.
              </p>

              <div class="om-price-row">
                <div class="om-price-stamp">from ₹29</div>
                <div class="om-price-note">
                  paid once by UPI,<br />sent as one link
                </div>
                <button type="button" class="om-coupon-pill" id="btnCopyLaunchCode" title="Auto-apply 50% OFF coupon LAUNCH50">
                  <i data-lucide="tag"></i>
                  <span>50% OFF: <strong>LAUNCH50</strong></span>
                </button>
              </div>

              <div class="om-hero-cta-row">
                <button type="button" class="cs-btn-lime-pop" id="btnHeroStart">
                  <span>Make the rest of the gift</span>
                  <i data-lucide="arrow-right"></i>
                </button>
              </div>
            </div>

            <div class="om-hero-stage">
              <!-- Dangling / Draggable / Flippable Tag -->
              <div class="om-tag-hang">
                <div class="om-tag-pin" aria-hidden="true"></div>
                <div class="om-tag-cord" aria-hidden="true"></div>
                <button type="button" class="om-gift-tag" id="omGiftTag" aria-label="Drag or tap to flip gift tag">
                  <span class="om-tag-face om-tag-front">
                    <span class="om-tag-hole"></span>
                    <span class="om-tag-kicker">FOR</span>
                    <span class="om-tag-script" id="omTagName">${esc(heroRecipient)}</span>
                    <span class="om-tag-from">made just for you</span>
                  </span>
                  <span class="om-tag-face om-tag-back">
                    <span class="om-tag-kicker">SHH, INSIDE</span>
                    <span class="om-tag-back-msg">Your photos, a cake to cut &amp; your secret letter 💌</span>
                    <span class="om-tag-from">tap to turn back</span>
                  </span>
                </button>
                <span class="om-tag-hint">↑ drag me, or tap to flip</span>
              </div>

              <!-- Compact Phone Preview Frame -->
              <div class="om-phone-frame">
                <div class="om-phone-screen">
                  <div class="om-phone-stars" aria-hidden="true">✨</div>
                  <div class="om-phone-card">
                    <div class="om-phone-gift">🎁</div>
                    <div class="om-phone-kicker">A SURPRISE FOR</div>
                    <div class="om-phone-name" id="omPhoneName">${esc(heroRecipient)}</div>
                    <div class="om-phone-sub">Built with music &amp; memories.</div>
                    <button type="button" class="om-phone-unwrap" id="btnHeroUnwrap">Unwrap it ✨</button>
                    <div class="om-phone-audio">🔊 Best with sound on</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- POLAROID TEMPLATE GRID ("Pick the occasion") -->
        <section class="om-section" id="themes" aria-labelledby="omGridTitle">
          <div class="om-sec-head">
            <h2 class="om-sec-title" id="omGridTitle">Pick the occasion</h2>
            <p class="om-sec-sub">${templateCount} interactive celebration worlds ready today. Watch any demo free before paying.</p>
          </div>

          <div class="om-polaroid-grid" id="gzGrid">
            ${templates.map((t, idx) => renderPolaroidCard(t, idx, heroRecipient, paymentConfig)).join('')}
          </div>
        </section>

        <!-- THREE STEPS ("Three steps, all on your phone") -->
        <section class="om-section" id="how" aria-labelledby="omStepsTitle">
          <div class="om-sec-head">
            <h2 class="om-sec-title" id="omStepsTitle">Three steps, all on your phone</h2>
          </div>

          <div class="om-steps-grid">
            <article class="om-step-card">
              <span class="om-step-num">1</span>
              <h3>Fill it in</h3>
              <p>Their name, your favorite photos, a song, and a message from the heart.</p>
            </article>
            <article class="om-step-card">
              <span class="om-step-num">2</span>
              <h3>Watch it free, then pay</h3>
              <p>Preview your entire celebration before unlocking via Razorpay UPI (from ₹29).</p>
            </article>
            <article class="om-step-card">
              <span class="om-step-num">3</span>
              <h3>Send one WhatsApp link</h3>
              <p>They tap one link in WhatsApp and step straight in — no app or signup needed.</p>
            </article>
          </div>
        </section>

        <!-- QUICK FAQ ("Ask us anything before you pay") -->
        <section class="om-section om-faq-sec" id="faq" aria-labelledby="omFaqTitle">
          <div class="om-sec-head">
            <h2 class="om-sec-title" id="omFaqTitle">Ask us anything before you pay</h2>
          </div>

          <div class="cs-faq-list om-faq-list">
            <details>
              <summary>Can I preview my gift before paying?</summary>
              <p>Yes — customize all names, photos, letters, and music inside the studio and preview the entire experience free. You only pay once when publishing your permanent shareable link.</p>
            </details>
            <details>
              <summary>What payment methods work?</summary>
              <p>Secured by Razorpay: GPay, PhonePe, Paytm, BHIM UPI, Debit/Credit Cards, and Netbanking.</p>
            </details>
            <details>
              <summary>Will they need an app or account?</summary>
              <p>Never. Your recipient taps the WhatsApp link and opens the celebration right inside their mobile or desktop browser.</p>
            </details>
            <details>
              <summary>Can I hide it until midnight?</summary>
              <p>Yes. Enable the Countdown Lock in the editor to keep your celebration sealed until 12:00 am on their special date.</p>
            </details>
          </div>
        </section>

        <!-- FINAL PLAYFUL CTA -->
        <section class="om-final-sec" aria-labelledby="omFinalTitle">
          <div class="om-final-card">
            <h2 class="om-final-title" id="omFinalTitle">make a wish, then light the candle</h2>
            <p class="om-final-sub">Build a 3D world or love letter they will bookmark and revisit forever. Takes under two minutes.</p>
            <button type="button" class="cs-btn-lime-pop" id="btnFinalStart">
              <span>Make a gift now</span>
              <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </section>
      </main>

      <!-- CLEAN FOOTER -->
      ${renderLandingFooter()}

      <!-- MOBILE STICKY BAR -->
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
  bindSpaLinks(root, onNavigate);

  const startEditor = (tid = studioStore.getState().activeTemplateId || 'real_3d_museum') => {
    requireUserAuth({
      reason: 'Sign in or create a free account to customize this celebration and keep your photos & songs safely on your account.',
      onSuccess: () => {
        studioStore.selectTemplate(tid);
        studioStore.updateCelebrationData({ recipientName: heroRecipient || 'Someone Special' });
        onOpenEditor(tid);
      }
    });
  };

  root.querySelector('#btnLandingStart')?.addEventListener('click', () => startEditor());
  root.querySelector('#btnHeroStart')?.addEventListener('click', () => startEditor());
  root.querySelector('#btnFinalStart')?.addEventListener('click', () => startEditor());
  root.querySelector('#btnHeroUnwrap')?.addEventListener('click', () => {
    trackFunnelEvent('template_preview', { templateId: 'real_3d_museum' });
    renderFullScreenPreview('real_3d_museum');
  });

  // Live "Who is it for?" typing updates tag, phone, and polaroid previews cleanly
  const nameInp = root.querySelector('#heroNameInput');
  const tagNameEl = root.querySelector('#omTagName');
  const phoneNameEl = root.querySelector('#omPhoneName');
  nameInp?.addEventListener('input', () => {
    heroRecipient = nameInp.value.trim() || 'Your Beloved';
    if (tagNameEl) tagNameEl.textContent = heroRecipient;
    if (phoneNameEl) phoneNameEl.textContent = heroRecipient;
    root.querySelectorAll('.om-media-for').forEach((el) => {
      el.textContent = `For ${heroRecipient}`;
    });
  });

  // Draggable & Flippable Hero Gift Tag
  const giftTag = root.querySelector('#omGiftTag');
  if (giftTag) {
    let dragging = false;
    let moved = false;
    let sx = 0, sy = 0;

    const onMove = (ev) => {
      if (!dragging) return;
      const p = ev.touches ? ev.touches[0] : ev;
      const dx = Math.max(-44, Math.min(44, p.clientX - sx));
      const dy = Math.max(-24, Math.min(34, p.clientY - sy));
      if (Math.hypot(dx, dy) > 6) moved = true;
      giftTag.style.transition = 'none';
      giftTag.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.25}deg)${tagFlipped ? ' rotateY(180deg)' : ''}`;
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      if (!moved) {
        tagFlipped = !tagFlipped;
        giftTag.classList.toggle('is-flipped', tagFlipped);
      }
      giftTag.style.transition = 'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)';
      giftTag.style.transform = tagFlipped ? 'rotateY(180deg)' : '';
    };

    const onDown = (ev) => {
      const p = ev.touches ? ev.touches[0] : ev;
      dragging = true;
      moved = false;
      sx = p.clientX;
      sy = p.clientY;
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('touchend', onUp);
    };

    giftTag.addEventListener('mousedown', onDown);
    giftTag.addEventListener('touchstart', onDown, { passive: true });
  }

  const openCart = () => openCartDrawer({
    onEditItem: (item) => {
      studioStore.selectTemplate(item.templateId);
      onOpenEditor(item.templateId);
    }
  });
  root.querySelector('#btnNavCart')?.addEventListener('click', openCart);
  root.querySelector('#btnMobileStickyCart')?.addEventListener('click', openCart);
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
    ['#navCartCount', '#stickyCartCount'].forEach((sel) => {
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
      btn.innerHTML = `<i data-lucide="check"></i><span>LAUNCH50 Applied!</span>`;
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

  const grid = root.querySelector('#gzGrid');

  function paintGrid() {
    if (!grid) return;
    const visible = templates.filter((t) => matchesFilter(t, activeFilter, paymentConfig));
    grid.innerHTML = visible.map((t, i) => renderPolaroidCard(t, i, heroRecipient, paymentConfig)).join('');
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
            requireUserAuth({
              reason: 'Sign in so items in your cart, uploaded photos, and purchases stay linked to your account.',
              onSuccess: () => {
                cartStore.addItem({ templateId: tid, recipientName: heroRecipient });
              }
            });
          }
        } else {
          startEditor(tid);
        }
      });
    });
  }

  function applyFilter(nextFilter) {
    activeFilter = nextFilter || 'all';
    root.querySelectorAll('.om-occ-chip').forEach((b) => {
      const isActive = b.getAttribute('data-filter') === activeFilter;
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });
    paintGrid();
  }

  root.querySelectorAll('.om-occ-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.getAttribute('data-filter') || 'all');
      if (window.scrollY < 260) {
        root.querySelector('#themes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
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

  paintGrid();

  fetchPaymentConfig().then((cfg) => {
    if (!cfg || !document.contains(root)) return;
    paymentConfig = cfg;
    paintGrid();
  });
}
