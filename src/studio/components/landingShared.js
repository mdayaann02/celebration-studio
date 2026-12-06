/**
 * @file src/studio/components/landingShared.js
 * @description Shared storefront helpers (HTML escaping, polaroid cards, fullscreen preview, footer & SPA navigation).
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { getActiveCelebrationData } from '../../services/sitePersistenceService.js';
import { getTemplatePricingDisplay } from '../../services/paymentService.js';
import { cartStore } from '../../state/cartStore.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { renderViewerApp } from '../../viewer/viewerApp.js';
import { renderStudioIcons } from '../icons.js';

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
  const tilt = index % 2 === 0 ? '-1.1deg' : '1.05deg';
  const tapeTone = ['is-lime', 'is-pink', 'is-cyan', 'is-amber'][index % 4];
  const priceLabel = price.isFree ? 'Free' : `₹${price.salePrice}`;
  const cleanDesc = String(tmpl.description || tmpl.subtitle || tmpl.badge || 'Interactive celebration world')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 74);

  return `
    <article class="om-polaroid-card" data-tid="${esc(tmpl.id)}" style="--card-tilt:${tilt};">
      <span class="om-tape ${tapeTone}" aria-hidden="true"></span>

      <button type="button" class="om-polaroid-media" data-act="preview" data-tid="${esc(tmpl.id)}"
        aria-label="Preview ${esc(tmpl.name)}">
        <img src="/images/previews/${esc(tmpl.id)}.webp" alt="${esc(tmpl.name)} preview" loading="lazy" />
        <span class="om-media-overlay">
          <span class="om-media-for">For ${esc(recipientName)}</span>
          <span class="om-media-play"><i data-lucide="play"></i> Watch demo</span>
        </span>
      </button>

      <div class="om-polaroid-body">
        <div class="om-polaroid-row">
          <h3 class="om-polaroid-title">${esc(tmpl.name)}</h3>
          <span class="om-polaroid-price ${price.isFree ? 'is-free' : ''}">${priceLabel}</span>
        </div>
        <p class="om-polaroid-desc">${esc(cleanDesc)}${cleanDesc.length >= 74 ? '…' : ''}</p>
        <div class="om-polaroid-actions">
          <button type="button" class="om-btn-ghost" data-act="add-cart" data-tid="${esc(tmpl.id)}">
            <i data-lucide="${inCart ? 'check' : 'shopping-bag'}"></i>
            <span>${inCart ? 'In Cart' : 'Cart'}</span>
          </button>
          <button type="button" class="om-btn-make" data-act="customize" data-tid="${esc(tmpl.id)}">
            <span>Make it</span>
            <i data-lucide="arrow-right"></i>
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
  document.body.classList.add('gz-preview-open');
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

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

  const cleanup = () => {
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
    onExit();
    if (typeof window !== 'undefined' && prevScrollY > 0) {
      requestAnimationFrame(() => window.scrollTo({ top: prevScrollY, behavior: 'auto' }));
    }
  };

  const onKeyDown = (e) => { if (e.key === 'Escape') exitPreview(); };
  document.addEventListener('keydown', onKeyDown);

  backBtn?.addEventListener('click', exitPreview);
  customizeBtn?.addEventListener('click', () => {
    cleanup();
    studioStore.selectTemplate(tid);
    studioStore.updateCelebrationData({ recipientName: recipientName || 'Someone Special' });
    onCustomize(tid);
  });

  if (window.innerWidth <= 720 && hint) hint.textContent = 'Swipe to explore';
  renderStudioIcons(root);
  renderViewerApp(mount, tid, previewData, false);
}

export function renderLandingFooter() {
  return `
    <footer class="cs-footer">
      <div class="cs-footer-inner">
        <div class="cs-footer-brand">
          <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" class="cs-footer-logo" />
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
          <a href="/terms" data-spa-nav="/terms">Terms</a>
          <a href="/privacy" data-spa-nav="/privacy">Privacy</a>
          <a href="/refunds" data-spa-nav="/refunds">Refund Policy</a>
          <a href="/contact" data-spa-nav="/contact">Contact</a>
          <a href="#dev-dashboard" class="cs-dev-portal-link" title="Developer Payment Console">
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
