/**
 * @file src/studio/components/seoLandingPages.js
 * @description Dedicated interactive SEO landing pages (/happy-birthday-website, /wishing-website, etc.)
 * featuring live recipient name preview, filtered template cards, demos, and occasion FAQs.
 */

import '../../style.css';
import '../landingGenZ.css';
import '../landingSimplified.css';
import { TEMPLATES } from '../../models/templateRegistry.js';
import { fetchPaymentConfig } from '../../services/paymentService.js';
import { trackFunnelEvent } from '../../services/analyticsService.js';
import { initAuth, getAuthState, subscribeAuth } from '../../services/authService.js';
import { openAuthModal, requireUserAuth, formatAuthNavLabel } from '../authModal.js';
import { cartStore } from '../../state/cartStore.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { openCartDrawer } from '../cartDrawer.js';
import { renderStudioIcons } from '../icons.js';
import { SEO_LANDING_SLUGS, SEO_ROUTES } from '../../../shared/seoRoutes.js';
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

export function renderSeoLandingPage(root, route, { onOpenEditor, onNavigate }) {
  setEditorModeFlag(true);
  clearPreviewArtifacts();

  const savedName = studioStore.getState()?.activeData?.recipientName;
  let recipientName = resolveStorefrontRecipient(savedName);
  let paymentConfig = null;

  const templateMap = new Map(Object.values(TEMPLATES).map((t) => [t.id, t]));
  const featuredTemplates = (route.featuredTemplateIds || [])
    .map((id) => templateMap.get(id))
    .filter(Boolean);

  const renderPreview = (tid) => {
    mountTemplatePreview(
      root,
      tid,
      recipientName,
      () => renderSeoLandingPage(root, route, { onOpenEditor, onNavigate }),
      onOpenEditor
    );
  };

  const startEditor = (tid = featuredTemplates[0]?.id || 'birthday') => {
    requireUserAuth({
      reason: 'Sign in or create a free account to customize this celebration and save your photos & songs privately.',
      onSuccess: () => {
        trackFunnelEvent('seo_page_cta', { path: route.path, templateId: tid });
        studioStore.selectTemplate(tid);
        const curData = studioStore.getState().activeData || {};
        studioStore.updateCelebrationData({ ...curData, recipientName: recipientName || 'Someone Special' });
        onOpenEditor(tid);
      }
    });
  };

  root.innerHTML = `
    <div class="cs-landing om-landing om-seo-page" id="seoLandingRoot">
      <div class="cs-ambient-glow" aria-hidden="true"></div>

      <header class="cs-nav-wrap om-nav-wrap">
        <div class="cs-nav om-nav">
          <a class="cs-brand" href="/" data-spa-nav="/" aria-label="Celebration Studio home">
            <span class="cs-brand-icon-wrap">
              <img src="/images/brand/logo-square.png" alt="Celebration Studio" class="cs-brand-icon" />
            </span>
            <span class="cs-brand-title">Celebration<span class="hide-mobile"> Studio</span></span>
          </a>

          <nav class="cs-nav-links" aria-label="Primary pages">
            <a href="/" data-spa-nav="/">All Gifts</a>
            <a href="/happy-birthday-website" data-spa-nav="/happy-birthday-website">Birthday</a>
            <a href="/wishing-website" data-spa-nav="/wishing-website">Wishing</a>
            <a href="/3d-birthday-website" data-spa-nav="/3d-birthday-website">3D Worlds</a>
            <a href="/plus" data-spa-nav="/plus">Studio Plus</a>
          </nav>

          <div class="cs-nav-cta-group" style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="cs-nav-cart-btn" id="btnSeoAuth" aria-label="Account or Sign In">
              <i data-lucide="user"></i>
              <span class="hide-mobile" id="seoAuthLabel">${esc(formatAuthNavLabel(getAuthState().user))}</span>
            </button>
            <button type="button" class="cs-nav-cart-btn" id="btnSeoCart" aria-label="Open Cart">
              <i data-lucide="shopping-bag"></i>
              <span class="cs-cart-badge" id="seoCartCount">${cartStore.getCount()}</span>
            </button>
            <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnSeoNavStart">
              <span>Make a gift</span>
              <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section class="om-hero om-seo-hero">
          <div class="om-seo-hero-inner">
            <nav class="om-breadcrumb" aria-label="Breadcrumb">
              <a href="/" data-spa-nav="/">Celebration Studio</a>
              <span aria-hidden="true">/</span>
              <span>${esc(route.badge || 'Wishing Website')}</span>
            </nav>

            <p class="om-hero-eyebrow">${esc(route.badge || 'INTERACTIVE WISHING WEBSITE')}</p>
            <h1 class="om-hero-title om-seo-h1">${esc(route.h1)}</h1>
            <p class="om-hero-sub om-seo-lead">${esc(route.lead)}</p>

            <div class="om-seo-controls">
              <div class="om-seo-name-box">
                <label for="seoRecipientInput" class="om-name-label">THEIR NAME</label>
                <input
                  type="text"
                  id="seoRecipientInput"
                  class="om-name-input"
                  maxlength="24"
                  value="${esc(recipientName)}"
                  placeholder="Type their name…"
                  autocomplete="off"
                />
              </div>

              <div class="om-hero-cta-row">
                <button type="button" class="cs-btn-lime-pop" id="btnSeoHeroStart">
                  <span>Start customizing free</span>
                  <i data-lucide="arrow-right"></i>
                </button>
                <a href="/" data-spa-nav="/" class="om-btn-ghost om-seo-all-btn">Browse all ${uniqueTemplates().length} themes</a>
              </div>
            </div>
          </div>
        </section>

        <section class="om-section" id="seoTemplates" aria-labelledby="seoGridTitle">
          <div class="om-sec-head">
            <h2 class="om-sec-title" id="seoGridTitle">Featured templates for this occasion</h2>
            <p class="om-sec-sub">Watch any live demo free on your phone, then personalize names, photos, and music.</p>
          </div>

          <div class="om-polaroid-grid" id="seoGrid">
            ${featuredTemplates.map((t, idx) => renderPolaroidCard(t, idx, recipientName, paymentConfig)).join('')}
          </div>
        </section>

        <section class="om-section" aria-labelledby="seoHighlightsTitle">
          <div class="om-sec-head">
            <h2 class="om-sec-title" id="seoHighlightsTitle">Why senders pick Celebration Studio</h2>
          </div>

          <div class="om-steps-grid">
            ${(route.highlights || []).map((item, idx) => `
              <article class="om-step-card">
                <span class="om-step-num">${idx + 1}</span>
                <h3>${esc(item.title)}</h3>
                <p>${esc(item.desc)}</p>
              </article>
            `).join('')}
          </div>
        </section>

        ${Array.isArray(route.faqs) && route.faqs.length ? `
          <section class="om-section om-faq-sec" aria-labelledby="seoFaqTitle">
            <div class="om-sec-head">
              <h2 class="om-sec-title" id="seoFaqTitle">Frequently asked questions</h2>
            </div>
            <div class="cs-faq-list om-faq-list">
              ${route.faqs.map((faq) => `
                <details>
                  <summary>${esc(faq.q)}</summary>
                  <p>${esc(faq.a)}</p>
                </details>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <section class="om-section" aria-labelledby="seoExploreTitle">
          <div class="om-sec-head">
            <h2 class="om-sec-title" id="seoExploreTitle">Explore more celebration &amp; wishing pages</h2>
          </div>
          <div class="om-seo-hub-grid">
            ${SEO_LANDING_SLUGS.filter((slug) => slug !== route.path).map((slug) => {
              const target = SEO_ROUTES[slug];
              return `
                <a class="om-step-card om-seo-hub-card" href="${slug}" data-spa-nav="${slug}">
                  <span class="om-seo-hub-tag">${esc(target.badge)}</span>
                  <h3>${esc(target.h1)}</h3>
                  <p>${esc(target.description)}</p>
                </a>
              `;
            }).join('')}
          </div>
        </section>
      </main>

      ${renderLandingFooter()}
    </div>
  `;

  renderStudioIcons(root);
  bindSpaLinks(root, onNavigate);

  const grid = root.querySelector('#seoGrid');
  function paintGrid() {
    if (!grid) return;
    grid.innerHTML = featuredTemplates.map((t, idx) => renderPolaroidCard(t, idx, recipientName, paymentConfig)).join('');
    renderStudioIcons(grid);
  }

  grid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    e.stopPropagation();
    const tid = btn.getAttribute('data-tid');
    const act = btn.getAttribute('data-act');
    if (!tid) return;
    if (act === 'preview') {
      trackFunnelEvent('template_preview', { templateId: tid, source: route.path });
      renderPreview(tid);
    } else if (act === 'add-cart') {
      if (cartStore.hasTemplate(tid)) {
        openCartDrawer({
          onEditItem: (item) => {
            studioStore.selectTemplate(item.templateId);
            onOpenEditor(item.templateId);
          }
        });
      } else {
        requireUserAuth({
          reason: 'Sign in to add celebrations to your account cart and save your uploads.',
          onSuccess: () => {
            cartStore.addItem({ templateId: tid, recipientName });
          }
        });
      }
    } else {
      startEditor(tid);
    }
  });

  root.querySelector('#seoRecipientInput')?.addEventListener('input', (e) => {
    recipientName = e.target.value.trim() || 'Your Beloved';
    root.querySelectorAll('.om-media-for').forEach((el) => {
      el.textContent = `For ${recipientName}`;
    });
  });

  root.querySelector('#btnSeoNavStart')?.addEventListener('click', () => startEditor());
  root.querySelector('#btnSeoHeroStart')?.addEventListener('click', () => startEditor());
  root.querySelector('#btnSeoAuth')?.addEventListener('click', () => {
    if (!getAuthState().user) {
      if (typeof onNavigate === 'function') {
        onNavigate('/login');
      } else {
        window.location.href = '/login';
      }
      return;
    }
    openAuthModal('login');
  });
  root.querySelector('#btnSeoCart')?.addEventListener('click', () => {
    openCartDrawer({
      onEditItem: (item) => {
        studioStore.selectTemplate(item.templateId);
        onOpenEditor(item.templateId);
      }
    });
  });

  initAuth();
  const unsubAuth = subscribeAuth((authState) => {
    if (!document.contains(root)) {
      unsubAuth();
      return;
    }
    const lbl = root.querySelector('#seoAuthLabel');
    if (lbl) lbl.textContent = formatAuthNavLabel(authState.user);
  });

  const unsubCart = cartStore.subscribe(() => {
    if (!document.contains(root)) {
      unsubCart();
      return;
    }
    const badge = root.querySelector('#seoCartCount');
    if (badge) badge.textContent = String(cartStore.getCount());
    paintGrid();
  });

  root.__csCleanup = () => {
    unsubAuth();
    unsubCart();
  };

  paintGrid();

  fetchPaymentConfig().then((cfg) => {
    if (!cfg || !document.contains(root)) return;
    paymentConfig = cfg;
    paintGrid();
  });
}
