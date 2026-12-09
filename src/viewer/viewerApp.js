/**
 * @file src/viewer/viewerApp.js
 * @description Recipient experience orchestrator with lazy template code-splitting,
 * countdown lock gate, playful micro-interaction suite, and graceful error recovery.
 */

import '../style.css';
import '../utils/gsapPlugins.js';
import { resolveTemplateId } from '../../shared/templateAliases.js';
import { reportError } from '../services/errorService.js';
import { checkCountdownLock, renderCountdownGate } from './countdownGate.js';
import { initInteractiveSparkles } from './sparkleEffect.js';
import { initCardTilt } from './cardTilt.js';
import { initSwipeNavigation } from './swipeNavigation.js';
import { initDoubleTapHearts } from './doubleTapHearts.js';
import { initPlayfulDock } from './playfulDock.js';

/**
 * Lazy-loaded template registry for automatic Vite chunk splitting.
 * Each loader returns `{ render, fullHeight?, skipPlayfulSuite?, museumCleanup?, passTemplateMode? }`.
 */
const TEMPLATE_LOADERS = {
  ever_tide: async () => {
    const mod = await import('./templates/everTideTemplate.js');
    return {
      render: mod.renderEverTideTemplate,
      containerStyle: 'width:100%; height:100vh; overflow:hidden;',
      skipPlayfulSuite: true
    };
  },
  kitten_wish: async () => {
    const mod = await import('./templates/kittenWishTemplate.js');
    return {
      render: mod.renderKittenWishTemplate,
      containerStyle: 'width:100%; min-height:100dvh;',
      skipPlayfulSuite: true
    };
  },
  kitten_sorry: async () => {
    const mod = await import('./templates/kittenWishTemplate.js');
    return {
      render: (root, data, isMakerReview) =>
        mod.renderKittenWishTemplate(root, { ...data, mode: 'sorry', templateId: 'kitten_sorry' }, isMakerReview),
      containerStyle: 'width:100%; min-height:100dvh;',
      skipPlayfulSuite: true
    };
  },
  wedding_invite: async () => {
    const mod = await import('./templates/weddingTemplate.js');
    return {
      render: mod.renderWeddingTemplate,
      containerStyle: 'width:100%; min-height:100vh;',
      skipPlayfulSuite: true
    };
  },
  nikah_invite: async () => {
    const mod = await import('./templates/nikahTemplate.js');
    return {
      render: mod.renderNikahTemplate,
      containerStyle: 'width:100%; min-height:100vh;',
      skipPlayfulSuite: true
    };
  },
  nikah_envelope: async () => {
    const mod = await import('./templates/nikahEnvelopeTemplate.js');
    return {
      render: mod.renderNikahEnvelopeTemplate,
      containerStyle: 'width:100%; min-height:100vh;',
      skipPlayfulSuite: true
    };
  },
  birthday_paigaam: async () => {
    const mod = await import('./templates/paigaamTemplate.js');
    return {
      render: mod.renderPaigaamTemplate,
      containerStyle: 'width:100%; min-height:100vh;',
      skipPlayfulSuite: true
    };
  },
  bloom_reveal: async () => {
    const mod = await import('./templates/bloomRevealTemplate.js');
    return {
      render: mod.renderBloomRevealTemplate,
      containerStyle: 'width:100%; min-height:100vh;',
      skipPlayfulSuite: true
    };
  },
  real_3d_museum: async () => {
    const mod = await import('./templates/real3dMuseumTemplate.js');
    return {
      render: mod.renderReal3DMuseumTemplate,
      containerStyle: 'width:100%; height:100vh; overflow:hidden;',
      bannerStyle: 'position:fixed; top:0; left:0; width:100%; z-index:999999;',
      bannerLabel: 'You are viewing Real 3D Museum.',
      showBanner: true,
      museumCleanup: true,
      skipPlayfulSuite: true
    };
  },
  our_museum: async () => {
    const mod = await import('./templates/museumTemplate.js');
    return {
      render: mod.renderMuseumTemplate,
      containerStyle: 'width:100%; height:100vh; overflow:hidden;',
      bannerStyle: 'position:fixed; top:0; left:0; width:100%; z-index:999999;',
      bannerLabel: 'You are viewing the 3D Museum.',
      showBanner: true,
      museumCleanup: true,
      skipPlayfulSuite: true
    };
  },
  kintsugi_apology: async () => {
    const mod = await import('./templates/kintsugiApologyTemplate.js');
    return {
      render: mod.renderKintsugiApologyTemplate,
      containerStyle: 'width:100%; height:100dvh; overflow:hidden;',
      showBanner: true,
      skipPlayfulSuite: true
    };
  },
  sorry: async () => {
    const mod = await import('./templates/sorryTemplate.js');
    return {
      render: mod.renderSorryTemplate,
      containerStyle: 'width:100%; min-height:100vh;',
      showBanner: true,
      skipPlayfulSuite: true
    };
  },
  chai_sorry: async () => {
    const mod = await import('./templates/chaiSorryTemplate.js');
    return {
      render: mod.renderChaiSorryTemplate,
      containerStyle: 'width:100%; height:100dvh; overflow:hidden;',
      skipPlayfulSuite: true
    };
  },
  birthday: async () => {
    const mod = await import('./templates/birthdayTemplate.js');
    return {
      render: mod.renderBirthdayTemplate,
      containerStyle: 'width:100%; min-height:100dvh;',
      showBanner: true,
      skipPlayfulSuite: true
    };
  },
  handmade_birthday: async () => {
    const mod = await import('./templates/handmadeBirthdayTemplate.js');
    return {
      render: mod.renderHandmadeBirthdayTemplate,
      containerStyle: 'width:100%; height:100dvh; overflow:hidden;',
      skipPlayfulSuite: true
    };
  },
  long_romance: async () => {
    const mod = await import('./templates/blossomTemplate.js');
    return {
      render: mod.renderBlossomTemplate,
      containerStyle: 'width:100%; height:100vh; height:100dvh; overflow:hidden;',
      bannerStyle: 'position:fixed; bottom:0; left:0; width:100%; z-index:999999;',
      showBanner: true,
      skipPlayfulSuite: true
    };
  },
  blossom: async () => {
    const mod = await import('./templates/blossomReelTemplate.js');
    return {
      render: mod.renderBlossomReelTemplate,
      showBanner: true
    };
  },
  tree: async () => {
    const mod = await import('./templates/treeTemplate.js');
    return {
      render: mod.renderTreeTemplate,
      showBanner: true
    };
  },
  'paigaam-bloom-birthday': async () => {
    const mod = await import('./templates/paigaamBloomBirthdayTemplate.js');
    return {
      render: mod.renderPaigaamBloomBirthdayTemplate,
      showBanner: true,
      skipPlayfulSuite: true
    };
  }
};

function cleanupContainer(container) {
  if (!container) return;
  if (container._cleanup) {
    try { container._cleanup(); } catch { /* ignore */ }
    container._cleanup = null;
  }
  if (container._hbCleanup) {
    try { container._hbCleanup(); } catch { /* ignore */ }
    container._hbCleanup = null;
  }
  if (container._museumCleanup) {
    try { container._museumCleanup(); } catch { /* ignore */ }
    container._museumCleanup = null;
  }
  if (container._swipeCleanup) {
    try { container._swipeCleanup(); } catch { /* ignore */ }
    container._swipeCleanup = null;
  }
  container.querySelectorAll('audio, video').forEach((media) => {
    try {
      media.pause();
      media.removeAttribute('src');
      media.load?.();
    } catch { /* ignore */ }
  });
  const existingDock = document.getElementById('playfulReactionDock');
  if (existingDock) {
    try { existingDock._cleanup?.(); } catch { /* ignore */ }
    existingDock.remove();
  }
}

const escViewer = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function renderTemplateErrorFallback(container, templateId, err) {
  if (!container) return;
  container.innerHTML = `
    <div style="min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:24px; text-align:center; background:#0f172a; color:#f8fafc; font-family:system-ui, -apple-system, sans-serif;">
      <div style="font-size:44px; margin-bottom:12px;">✨</div>
      <h2 style="margin:0 0 8px; font-size:20px; font-weight:800;">Unable to load this celebration theme</h2>
      <p style="margin:0 0 18px; max-width:360px; font-size:13.5px; color:#cbd5e1; line-height:1.5;">
        Theme "${escViewer(templateId)}" encountered a loading issue (${escViewer(err?.message || 'Unknown error')}).
      </p>
      <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
        <button type="button" id="btnRetryViewer" style="padding:10px 18px; border-radius:10px; border:none; background:#f43f5e; color:#fff; font-weight:700; cursor:pointer;">Retry</button>
        <a href="/" style="padding:10px 18px; border-radius:10px; border:1px solid rgba(255,255,255,0.2); color:#fff; text-decoration:none; font-weight:700;">Open Studio</a>
      </div>
    </div>
  `;
}

/**
 * Renders the recipient viewer experience inside `container`.
 * @param {HTMLElement} container
 * @param {string} templateId
 * @param {object} data
 * @param {boolean} [isMakerReviewParam=false]
 * @returns {Promise<void>}
 */
export async function renderViewerApp(container, templateId, data, isMakerReviewParam = false) {
  if (!container) return;

  const resolvedId = resolveTemplateId(templateId, 'birthday');
  const canonicalId = TEMPLATE_LOADERS[resolvedId] ? resolvedId : 'birthday';

  if (data?.primaryColor) {
    container.style.setProperty('--primary', data.primaryColor);
    container.style.setProperty('--primary-light', `${data.primaryColor}aa`);
  }

  initInteractiveSparkles();
  const lockStatus = checkCountdownLock(data || {});
  const isMakerReview = isMakerReviewParam || lockStatus.isMakerReview || false;

  const isStandaloneViewer =
    typeof window !== 'undefined' &&
    !window.isCelebrationEditorMode &&
    !container.closest('.studio-preview-pane') &&
    !container.closest('#landingPreviewMount');

  const existingBackPill = document.getElementById('floatingBackToEditorPill');
  if (existingBackPill) existingBackPill.remove();

  if (isStandaloneViewer && isMakerReview) {
    const backPill = document.createElement('a');
    backPill.id = 'floatingBackToEditorPill';
    backPill.href = `/?template=${encodeURIComponent(canonicalId)}&edit=true`;
    backPill.className = 'floating-creator-back-pill';
    backPill.innerHTML = '<span>← Back to Editor</span>';
    document.body.appendChild(backPill);
  }

  if (lockStatus.isLocked && !isMakerReview) {
    cleanupContainer(container);
    renderCountdownGate(container, data, (unlockedReview) => {
      renderUnlockedWebsite(container, canonicalId, data, unlockedReview);
    });
  } else {
    await renderUnlockedWebsite(container, canonicalId, data, isMakerReview);
  }
}

async function renderUnlockedWebsite(container, templateId, data, isMakerReview) {
  cleanupContainer(container);

  const resolvedId = resolveTemplateId(templateId, 'birthday');
  const canonicalId = TEMPLATE_LOADERS[resolvedId] ? resolvedId : 'birthday';

  const renderNonce = `${Date.now()}_${Math.random()}`;
  container._activeRenderNonce = renderNonce;

  const editHref = `/?template=${encodeURIComponent(canonicalId)}&edit=true`;
  const renderReviewBanner = (label = 'You are viewing the unlocked website.', extraStyle = '') =>
    isMakerReview
      ? `
        <div class="maker-review-banner" id="makerReviewBanner" ${extraStyle ? `style="${extraStyle}"` : ''}>
          <div class="maker-banner-content">
            <span>👁️ <strong>Creator Preview Active:</strong> ${label}</span>
            <a href="${editHref}" class="btn-banner-edit">✏️ Studio Editor</a>
          </div>
        </div>
      `
      : '';

  const loader = TEMPLATE_LOADERS[canonicalId];

  try {
    const descriptor = await loader();
    // Bail out if another render superseded this async load
    if (container._activeRenderNonce !== renderNonce) return;

    const bannerHtml = descriptor.showBanner
      ? renderReviewBanner(descriptor.bannerLabel, descriptor.bannerStyle || '')
      : '';

    const styleAttr = descriptor.containerStyle ? ` style="${descriptor.containerStyle}"` : '';
    container.innerHTML = `
      ${bannerHtml}
      <div id="templateRoot"${styleAttr}></div>
    `;

    const root = container.querySelector('#templateRoot');
    const returnedCleanup = descriptor.render(root, data, isMakerReview);

    if (descriptor.museumCleanup) {
      container._museumCleanup = () => {
        if (root?._museumCleanup) root._museumCleanup();
        if (root?._cleanup) root._cleanup();
      };
    } else {
      container._cleanup = () => {
        if (typeof returnedCleanup === 'function') returnedCleanup();
        if (root?._cleanup) root._cleanup();
        if (root?._hbCleanup) root._hbCleanup();
        if (root?._swipeCleanup) root._swipeCleanup();
      };
    }

    if (!descriptor.skipPlayfulSuite) {
      try {
        initPlayfulDock(container, data);
        initCardTilt(root);
        container._swipeCleanup = initSwipeNavigation(root);
        initDoubleTapHearts(root);
      } catch (suiteErr) {
        reportError(suiteErr, 'viewerApp.playfulSuite', { silent: true });
      }
    } else if (!['our_museum', 'ever_tide', 'real_3d_museum', 'chai_sorry'].includes(canonicalId)) {
      try {
        initPlayfulDock(container, data);
      } catch (dockErr) {
        reportError(dockErr, 'viewerApp.playfulDock', { silent: true });
      }
    }
  } catch (err) {
    reportError(err, `viewerApp.load(${templateId})`);
    renderTemplateErrorFallback(container, templateId, err);
    container.querySelector('#btnRetryViewer')?.addEventListener('click', () => {
      renderUnlockedWebsite(container, templateId, data, isMakerReview);
    });
  }
}
