/**
 * @file src/studio/components/landingShared.js
 * @description Shared storefront helpers (HTML escaping, polaroid cards, fullscreen preview, footer & SPA navigation).
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { getActiveCelebrationData } from '../../services/sitePersistenceService.js';
import { getTemplatePricingDisplay } from '../../services/paymentService.js';
import { cartStore } from '../../state/cartStore.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { setTasteStorefrontMode } from '../tasteMode.js';

export const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const STOREFRONT_IGNORED_NAMES = new Set([
  'Someone Special',
  'You & Your Beloved',
  'Vihaan & Anaya',
  'Ananya',
  'Anaya',
  'Vihaan'
]);

export function resolveStorefrontRecipient(savedName) {
  const clean = typeof savedName === 'string' ? savedName.trim() : '';
  if (!clean || STOREFRONT_IGNORED_NAMES.has(clean)) {
    return 'Your Beloved';
  }
  return clean;
}

export function uniqueTemplates() {
  return Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
}

export function scrollToYInstant(top = 0) {
  if (typeof window === 'undefined') return;
  const y = Math.max(0, Number(top) || 0);
  try {
    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
  } catch {
    window.scrollTo(0, y);
  }
}

export function scrollToTopInstant() {
  scrollToYInstant(0);
}

export function clearPreviewArtifacts() {
  document.body.classList.remove('gz-preview-open');
  document.body.style.overflow = '';
  document.getElementById('playfulReactionDock')?.remove();
  document.querySelectorAll('.sparkle-burst, .floating-back-pill').forEach((el) => el.remove());
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

export function renderPolaroidCard(tmpl, index, recipientName, paymentConfig) {
  const price = getTemplatePricingDisplay(tmpl.id, paymentConfig);
  const inCart = cartStore.hasTemplate(tmpl.id);
  const priceLabel = price.isFree ? 'Free' : `₹${price.salePrice}`;
  const cleanDesc = String(tmpl.description || tmpl.subtitle || tmpl.badge || 'Interactive celebration link')
    .replace(/\bunlock\b/gi, 'open')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 74);

  return `
    <article class="card cs-gift-card span-4" data-tid="${esc(tmpl.id)}">
      <button type="button" class="cs-gift-media m-zoom" data-act="preview" data-tid="${esc(tmpl.id)}"
        aria-label="Watch demo of ${esc(tmpl.name)} for ${esc(recipientName)}">
        <img class="frame__img" src="/images/previews/${esc(tmpl.id)}.webp" alt="${esc(tmpl.name)} preview" width="480" height="300" loading="lazy" />
      </button>

      <div class="cs-gift-body">
        <div class="cs-gift-head">
          <h3>${esc(tmpl.name)}</h3>
          <span class="cs-gift-price">${priceLabel}</span>
        </div>
        <p class="cs-gift-desc">${esc(cleanDesc)}${cleanDesc.length >= 74 ? '…' : ''}</p>
        <div class="cs-gift-actions">
          <button type="button" class="cs-card-btn cs-card-btn--soft" data-act="preview" data-tid="${esc(tmpl.id)}">
            Watch demo
          </button>
          <button type="button" class="cs-card-btn cs-card-btn--primary" data-act="customize" data-tid="${esc(tmpl.id)}">
            <span>Edit link</span>
            <svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true" width="12" height="12"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>
          </button>
          <button type="button" class="cs-card-btn cs-card-btn--outline ${inCart ? 'is-in-bag' : ''}" data-act="add-cart" data-tid="${esc(tmpl.id)}">
            <span>${inCart ? 'In bag' : 'Add to bag'}</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

export function mountTemplatePreview(root, tid, recipientName, onExit, onCustomize) {
  const prevScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
  const baseData = getActiveCelebrationData(tid);
  const previewData = {
    ...baseData,
    enableCountdownLock: false,
    recipientName: recipientName || baseData.recipientName
  };
  setEditorModeFlag(false);
  setTasteStorefrontMode(false);
  document.body.classList.add('gz-preview-open');
  scrollToTopInstant();

  root.innerHTML = `
    <div class="gz-preview-shell">
      <div id="landingPreviewMount" class="gz-preview-mount">
        <div style="min-height:100dvh; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; background:#faf7f2; color:#1c1917; font-family:'Plus Jakarta Sans',system-ui,sans-serif;">
          <img src="/images/brand/logo-square.png" alt="" style="width:48px; height:48px; border-radius:12px; border:1px solid rgba(28,25,23,0.14);" />
          <div style="font-size:14px; font-weight:700; color:#57534e;">Opening live demo…</div>
        </div>
      </div>
      <div class="gz-preview-bar">
        <button type="button" class="gz-preview-back" id="btnPreviewBack">
          <i data-lucide="arrow-left"></i> All gifts
        </button>
        <span class="gz-preview-hint">Press Esc to exit</span>
        <button type="button" class="gz-preview-customize" id="btnPreviewCustomize">
          Make the rest <i data-lucide="arrow-right"></i>
        </button>
      </div>
    </div>
  `;

  const mount = root.querySelector('#landingPreviewMount');
  const backBtn = root.querySelector('#btnPreviewBack');
  const customizeBtn = root.querySelector('#btnPreviewCustomize');
  const hint = root.querySelector('.gz-preview-hint');

  let previewCancelled = false;

  const cleanup = () => {
    previewCancelled = true;
    document.removeEventListener('keydown', onKeyDown);
    clearPreviewArtifacts();
    if (mount?._cleanup) {
      try { mount._cleanup(); } catch { /* ignore */ }
    }
    if (mount?._museumCleanup) {
      try { mount._museumCleanup(); } catch { /* ignore */ }
    }
  };

  const exitPreview = () => {
    cleanup();
    setTasteStorefrontMode(true);
    onExit();
    if (typeof window !== 'undefined' && prevScrollY > 0) {
      requestAnimationFrame(() => scrollToYInstant(prevScrollY));
    }
  };

  const onKeyDown = (e) => { if (e.key === 'Escape') exitPreview(); };
  document.addEventListener('keydown', onKeyDown);

  backBtn?.addEventListener('click', exitPreview);
  customizeBtn?.addEventListener('click', () => {
    cleanup();
    studioStore.selectTemplate(tid);
    const curData = studioStore.getState().activeData || {};
    studioStore.updateCelebrationData({ ...curData, recipientName: recipientName || 'Someone Special' });
    onCustomize(tid);
  });

  if (window.innerWidth <= 720 && hint) hint.textContent = 'Swipe to explore';
  Promise.all([
    import('../icons.js'),
    import('../../viewer/viewerApp.js')
  ]).then(([{ renderStudioIcons }, { renderViewerApp }]) => {
    if (previewCancelled || !document.contains(mount)) return;
    renderStudioIcons(root);
    return Promise.resolve(renderViewerApp(mount, tid, previewData, false));
  }).catch(() => {});
}

export function renderLandingFooter() {
  return `
    <footer class="cs-footer">
      <div class="cs-footer-inner">
        <div class="cs-footer-brand">
          <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" width="160" height="32" class="cs-footer-logo" />
          <p>Create a happy birthday website or online wishing website with 3D rooms, music &amp; memories — shared in one link.</p>
          <nav class="om-seo-links" aria-label="Popular wishing pages">
            <a href="/happy-birthday-website" data-spa-nav="/happy-birthday-website">Happy Birthday Website</a>
            <a href="/wishing-website" data-spa-nav="/wishing-website">Wishing Website</a>
            <a href="/birthday-website-for-girlfriend" data-spa-nav="/birthday-website-for-girlfriend">Birthday for Girlfriend</a>
            <a href="/3d-birthday-website" data-spa-nav="/3d-birthday-website">3D Birthday Worlds</a>
          </nav>
        </div>

        <div class="cs-footer-meta">
          <span class="cs-razorpay-trust">
            <i data-lucide="shield-check"></i>
            <span>Secured by Razorpay</span>
          </span>
          <a href="/plus" data-spa-nav="/plus" style="color:#9f2d4f; font-weight:800;">Studio Plus ✨</a>
          <a href="/about" data-spa-nav="/about">About</a>
          <a href="/terms" data-spa-nav="/terms">Terms</a>
          <a href="/privacy" data-spa-nav="/privacy">Privacy</a>
          <a href="/refunds" data-spa-nav="/refunds">Refund Policy</a>
          <a href="/contact" data-spa-nav="/contact">Contact</a>
          <a href="#dev-dashboard" rel="nofollow" class="cs-dev-portal-link" title="Developer Payment Console">
            <i data-lucide="terminal"></i>
            <span>Dev Console</span>
          </a>
        </div>
      </div>
    </footer>
  `;
}

export function bindSpaLinks(root, onNavigate) {
  if (typeof onNavigate !== 'function') return;
  root.querySelectorAll('a[data-spa-nav]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const targetPath = anchor.getAttribute('data-spa-nav');
      if (!targetPath) return;
      e.preventDefault();
      onNavigate(targetPath);
    });
  });
}
