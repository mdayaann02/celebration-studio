/**
 * @file src/studio/builderApp.js
 * @description Celebration Studio workstation shell orchestrating studioStore, landing gallery,
 * occasion selector, visual editor, live preview pane, and sharing modal.
 */

import '../style.css';
import './studioRedesign.css';
import '../utils/gsapPlugins.js';
import { TEMPLATES } from '../models/templateRegistry.js';
import { resolveTemplateId } from '../../shared/templateAliases.js';
import { studioStore, setEditorModeFlag } from '../state/studioStore.js';
import { renderTemplateSelector } from './templateSelector.js';
import { renderVisualEditor } from './visualEditor.js';
import { openShareModal } from './shareModal.js';
import { ensurePaidAndOpenShare } from './paymentModal.js';
import { openCartDrawer } from './cartDrawer.js';
import { cartStore } from '../state/cartStore.js';
import { fetchPaymentConfig, getTemplatePricingDisplay } from '../services/paymentService.js';
import { initAuth, getAuthState, subscribeAuth } from '../services/authService.js';
import { openAuthModal, requireUserAuth, formatAuthNavLabel } from './authModal.js';
import { renderCreatorGuide } from './creatorGuide.js';
import { renderStudioIcons } from './icons.js';
import { renderLandingPage } from './components/landingPage.js';
import { mountPreviewPane } from './components/previewPane.js';
import { mountOccasionStrip } from './components/occasionStrip.js';
import { mountToastBanner } from './components/toastBanner.js';
import { stopAudioPreview } from './components/editor/audioSection.js';
import { setTasteStorefrontMode } from './tasteMode.js';
import { scrollToTopInstant } from './components/landingShared.js';

/**
 * Mounts the Celebration Studio application into `root`.
 * @param {HTMLElement} root
 */
export function renderStudioApp(root, {
  onNavigate,
  openOccasionPicker = false,
  initialTemplateId = null,
  initialRecipientName = null
} = {}) {
  setEditorModeFlag(true);

  const searchParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#/, '');
  const rawUrlTid =
    initialTemplateId ||
    searchParams.get('template') ||
    (hash.startsWith('template=') ? hash.substring(9) : null) ||
    (TEMPLATES[hash] ? hash : null);
  const urlTid = rawUrlTid ? resolveTemplateId(rawUrlTid, rawUrlTid) : null;
  const isStudioRoute = window.location.pathname.replace(/\/+$/, '') === '/studio';
  const isExplicitEdit = searchParams.get('edit') === 'true' || isStudioRoute || openOccasionPicker;

  if (urlTid && TEMPLATES[urlTid]) {
    studioStore.selectTemplate(urlTid);
    const qTo = searchParams.get('to');
    const qFrom = searchParams.get('from');
    const qRole = searchParams.get('s');
    if (qTo || qFrom || qRole) {
      const curData = studioStore.getState().activeData || {};
      studioStore.updateCelebrationData({
        ...curData,
        ...(qTo ? { recipientName: qTo } : {}),
        ...(qFrom ? { senderName: qFrom } : {}),
        ...(qRole === 'g' || qRole === 'b' ? { senderRole: qRole } : {})
      });
    }
  } else if (!studioStore.getState().activeTemplateId) {
    studioStore.selectTemplate('wedding_invite');
  }

  const shouldOpenOccasionPicker = Boolean(openOccasionPicker || (isExplicitEdit && !urlTid));
  let pendingRecipientName = initialRecipientName || null;

  if (!urlTid && !isExplicitEdit) {
    renderLandingPage(root, (tid, opts = {}) => {
      const pickedTid = tid ? resolveTemplateId(tid, tid) : null;
      if (opts?.recipientName) {
        pendingRecipientName = opts.recipientName;
      }
      if (pickedTid && TEMPLATES[pickedTid]) {
        studioStore.selectTemplate(pickedTid);
        renderEditorWorkspace({ openOccasionPicker: Boolean(opts?.openOccasionPicker) });
      } else {
        renderEditorWorkspace({ openOccasionPicker: true });
      }
    }, onNavigate);
    return;
  }

  renderEditorWorkspace({ openOccasionPicker: shouldOpenOccasionPicker });

  async function renderEditorWorkspace({ openOccasionPicker: shouldShowOccasionModal = false } = {}) {
    setEditorModeFlag(true);
    setTasteStorefrontMode(false);
    scrollToTopInstant();

    if (getAuthState().token && !getAuthState().user) {
      await initAuth();
    } else if (getAuthState().token) {
      initAuth();
    }

    if (!getAuthState().token || !getAuthState().user) {
      root.innerHTML = `
        <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background:radial-gradient(circle at 50% 25%, #fffdf9 0%, #faf7f2 65%, #f4ede3 100%); font-family:'Plus Jakarta Sans', system-ui, sans-serif; color:#1c1917;">
          <div style="width:100%; max-width:440px; padding:32px 26px; border-radius:26px; background:#ffffff; border:1px solid rgba(28,25,23,0.12); box-shadow:0 22px 54px rgba(28,25,23,0.08); text-align:center;">
            <img src="/images/brand/logo-square.png" alt="Celebration Studio" style="width:60px; height:60px; border-radius:16px; border:1px solid rgba(28,25,23,0.14); margin-bottom:14px;" />
            <h1 style="margin:0 0 8px; font-family:'Fraunces', Georgia, serif; font-size:26px; font-weight:800; color:#1c1917;">Sign in to open Studio</h1>
            <p style="margin:0 0 22px; font-size:14px; color:#57534e; line-height:1.55;">
              Your photos, songs, and custom gift edits stay stored privately on your account — only you and the developer can access them.
            </p>
            <div style="display:flex; flex-direction:column; gap:10px;">
              <button type="button" id="btnGateSignIn" class="cs-btn-lime-pop" style="width:100%;">
                <span>Sign In / Create Free Account →</span>
              </button>
              <a href="/" style="display:inline-flex; align-items:center; justify-content:center; min-height:42px; color:#57534e; font-size:13.5px; font-weight:600; text-decoration:none;">← Back to All Gifts</a>
            </div>
          </div>
        </div>
      `;
      const promptLogin = () => requireUserAuth({
        reason: 'Please sign in before editing so your photos, songs & website drafts stay stored securely on your account.',
        onSuccess: () => renderEditorWorkspace({ openOccasionPicker: shouldShowOccasionModal })
      });
      root.querySelector('#btnGateSignIn')?.addEventListener('click', promptLogin);
      promptLogin();
      return;
    }

    // Re-hydrate the current template from the signed-in user's scoped cloud drafts + private media tokens
    studioStore.selectTemplate(studioStore.getState().activeTemplateId || 'wedding_invite');

    const uniqueTemplates = Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
    const templateCount = uniqueTemplates.length;
    const { activeTemplateId } = studioStore.getState();

    root.innerHTML = `
      <div class="studio-layout">
        <div class="studio-ambient-mesh" aria-hidden="true">
          <div class="mesh-orb mesh-orb-1"></div>
          <div class="mesh-orb mesh-orb-2"></div>
          <div class="mesh-orb mesh-orb-3"></div>
        </div>

        <header class="studio-navbar-glass neu-navbar" id="studioNavbar">
          <div class="navbar-glass-inner neu-raised-card">
            <div class="navbar-left-group">
              <a href="/" class="studio-brand-link" id="btnBrandHome" title="Back to all themes">
                <div class="studio-brand-gem neu-convex-gem" style="padding:2px; background:#faf7f2; border:1px solid rgba(28,25,23,0.14); overflow:hidden;">
                  <img src="/images/brand/logo-square.png" alt="Celebration Studio" style="width:100%; height:100%; object-fit:cover; transform:scale(1.08);" />
                </div>
                <div class="studio-brand-meta">
                  <div class="brand-title-row">
                    <span class="brand-name">Celebration Studio</span>
                    <span class="badge-free-pill neu-badge-pill">Step <span id="headerStepNum">2</span> of 4</span>
                  </div>
                  <span class="brand-subtext">Interactive Wishing Workstation</span>
                </div>
              </a>

              <button type="button" class="btn-nav-glass btn-nav-active-tmpl neu-btn" id="btnNavbarOccasions" title="Browse all ${templateCount} celebration occasions">
                <span class="nav-tmpl-icon" id="navTmplIcon">🌸</span>
                <span class="nav-tmpl-name" id="navTmplName">Long Romance</span>
                <i data-lucide="chevron-down" style="width:13px; height:13px; opacity:0.7;"></i>
              </button>

              <span class="cs-editor-price-pill" id="editorPriceBadge" title="Current template price">₹99</span>
            </div>

            <div class="navbar-actions-group">
              <button type="button" class="btn-nav-glass btn-theme-toggle neu-btn" id="btnEditorThemeToggle" title="Toggle Light / Dark Mode">
                <i data-lucide="moon" id="themeToggleIcon"></i>
                <span class="hide-mobile" id="themeToggleLabel">Theme</span>
              </button>
              <button type="button" class="btn-nav-glass btn-nav-guide neu-btn" id="btnHeaderGuide" title="Step-by-step creator guide">
                <i data-lucide="compass"></i>
                <span class="hide-mobile">Guide</span>
              </button>
              <a href="/?template=${encodeURIComponent(activeTemplateId)}&mode=view&review=true" class="btn-nav-glass btn-nav-recipient neu-btn" id="btnRecipientViewLink" title="Open full-screen recipient preview">
                <i data-lucide="eye"></i>
                <span class="hide-mobile">Preview</span>
              </a>
              <button type="button" class="btn-nav-glass btn-nav-save neu-btn" id="btnHeaderSave" title="Save celebration website">
                <i data-lucide="save"></i>
                <span class="hide-mobile">Save</span>
              </button>
              <button type="button" class="btn-nav-glass btn-nav-add-cart neu-btn" id="btnHeaderAddToCart" title="Save & add customized celebration to cart">
                <i data-lucide="shopping-cart"></i>
                <span class="hide-mobile" id="lblAddToCart">Add to Cart</span>
              </button>
              <button type="button" class="btn-nav-glass neu-btn" id="btnEditorAuth" title="Account &amp; My Celebrations">
                <i data-lucide="user"></i>
                <span class="hide-mobile" id="editorAuthLabel">${formatAuthNavLabel(getAuthState().user)}</span>
              </button>
              <button type="button" class="btn-nav-glass neu-btn" id="btnHeaderCart" title="Open Celebration Cart">
                <i data-lucide="shopping-bag"></i>
                <span class="cs-cart-badge" id="editorCartCount">${cartStore.getCount()}</span>
              </button>
              <button type="button" class="btn-nav-share neu-btn-primary" id="btnSharePublish" title="Unlock & get permanent shareable link">
                <i data-lucide="share-2"></i>
                <span class="hide-mobile" id="lblSharePublish">Publish</span>
              </button>
            </div>
          </div>
        </header>

        <nav class="studio-mobile-tabs neu-segmented-bar" id="studioMobileTabs" aria-label="Editor View Tabs">
          <button type="button" class="mobile-tab-btn active neu-tab-btn" data-tab="editor" id="tabBtnEditor">
            <span class="tab-btn-icon"><i data-lucide="wand-2"></i></span>
            <span class="tab-btn-text">Customize</span>
          </button>
          <button type="button" class="mobile-tab-btn neu-tab-btn" data-tab="preview" id="tabBtnPreview">
            <span class="tab-btn-icon"><i data-lucide="eye"></i></span>
            <span class="tab-btn-text">Live Preview</span>
            <span class="tab-live-pulse"></span>
          </button>
        </nav>

        <main class="studio-customizer-section" id="customizerSection">
          <div class="studio-workspace mobile-view-editor" id="studioWorkspace">
            <div class="studio-sidebar neu-raised-card" id="studioSidebar">
              <div class="occ-quick-strip-wrap neu-inset-well" id="occQuickStripWrap">
                <div class="occ-strip-header">
                  <div class="occ-strip-active-meta">
                    <span class="occ-strip-label"><i data-lucide="palette"></i> <span>Theme:</span></span>
                    <span class="occ-active-badge neu-badge-pill" id="stripActiveBadge">
                      <span id="stripActiveIcon">🌸</span>
                      <strong id="stripActiveName">Long Romance</strong>
                    </span>
                  </div>
                  <button type="button" class="btn-browse-all-occasions neu-btn-pill" id="btnOpenOccasionModal">
                    <i data-lucide="grid"></i>
                    <span>All ${templateCount} Themes</span>
                  </button>
                </div>
                <div class="occ-pills-scroller">
                  <button type="button" class="occ-scroll-btn" id="btnOccScrollLeft" aria-label="Scroll themes left">
                    <i data-lucide="chevron-left"></i>
                  </button>
                  <div class="occ-quick-pills-row" id="occQuickPillsRow" role="tablist" aria-label="Celebration Themes"></div>
                  <button type="button" class="occ-scroll-btn" id="btnOccScrollRight" aria-label="Scroll themes right">
                    <i data-lucide="chevron-right"></i>
                  </button>
                </div>
              </div>

              <div id="creatorGuideMount"></div>

              <div class="customizer-subheading" style="justify-content:space-between;">
                <span style="display:inline-flex; align-items:center; gap:7px;"><i data-lucide="sliders"></i> <span>STEP 2: PERSONALIZE CELEBRATION</span></span>
                <span class="cs-editor-price-pill" id="sidebarPriceBadge">₹99</span>
              </div>

              <div id="visualEditorMount"></div>
            </div>

            <div class="studio-preview-pane neu-raised-card" id="studioPreviewPane">
              <div class="preview-device-header neu-inset-well">
                <button type="button" class="btn-preview-back-mobile neu-btn" id="btnMobileBackToEditor">
                  <i data-lucide="wand-2"></i>
                  <span>Back to Edit</span>
                </button>

                <div class="preview-viewport-switcher neu-inset-well" id="viewportSwitcher" role="group" aria-label="Preview Device Viewports">
                  <button type="button" class="btn-viewport-toggle active neu-viewport-btn" data-viewport="mobile" title="Mobile Phone View (9:16 Aspect Ratio)">
                    <i data-lucide="smartphone"></i>
                    <span class="viewport-label">9:16 Mobile</span>
                  </button>
                  <button type="button" class="btn-viewport-toggle neu-viewport-btn" data-viewport="tablet" title="Tablet View (768px)">
                    <i data-lucide="tablet"></i>
                    <span class="viewport-label">Tablet</span>
                  </button>
                  <button type="button" class="btn-viewport-toggle neu-viewport-btn" data-viewport="desktop" title="Desktop Full-Width View">
                    <i data-lucide="monitor"></i>
                    <span class="viewport-label">Desktop</span>
                  </button>
                </div>

                <div class="preview-device-actions">
                  <button type="button" class="btn-preview-audio neu-btn-icon" id="btnPreviewMute" title="Mute or unmute preview audio" aria-label="Toggle preview audio">
                    <i data-lucide="volume-2"></i>
                  </button>
                  <button type="button" class="btn-preview-reload neu-btn-icon" id="btnPreviewReload" title="Reload celebration physics">
                    <i data-lucide="rotate-ccw"></i>
                  </button>
                  <button type="button" class="btn-preview-share-mobile neu-btn-primary" id="btnMobilePreviewShare">
                    <i data-lucide="share-2"></i>
                    <span>Share</span>
                  </button>
                </div>
              </div>

              <div class="preview-loading-pill" id="previewLoadingPill" role="status" aria-live="polite" hidden>
                <span class="preview-loading-dot" aria-hidden="true"></span>
                <span>Painting your celebration…</span>
              </div>
              <div class="preview-frame-container preview-viewport-mobile neu-phone-chassis" id="previewContainer"></div>
            </div>
          </div>
        </main>

        <div class="neu-modal-overlay" id="occasionModalOverlay" style="display:none;" aria-hidden="true">
          <div class="neu-modal-card neu-raised-card" id="occasionModalCard" role="dialog" aria-modal="true" aria-labelledby="occasionModalTitle">
            <div class="neu-modal-header">
              <div class="neu-modal-title-group">
                <div class="neu-modal-gem neu-convex-gem"><i data-lucide="palette"></i></div>
                <div>
                  <h3 class="neu-modal-title" id="occasionModalTitle">Select Celebration Occasion</h3>
                  <p class="neu-modal-subtitle">${templateCount} handcrafted themes for Romance, Birthdays, Family &amp; Friends</p>
                </div>
              </div>
              <button type="button" class="btn-neu-icon btn-close-modal" id="btnCloseOccasionModal" aria-label="Close modal">
                <i data-lucide="x"></i>
              </button>
            </div>
            <div class="neu-modal-body">
              <div id="templateSelectorMount"></div>
            </div>
          </div>
        </div>

        <div class="studio-mobile-bottom-bar neu-floating-dock" id="studioMobileBottomBar">
          <button type="button" class="btn-dock-item btn-dock-save neu-dock-btn" id="btnDockSaveDefault">
            <span class="dock-btn-icon"><i data-lucide="save"></i></span>
            <span class="dock-btn-label">Save</span>
          </button>
          <button type="button" class="btn-dock-item btn-dock-preview neu-dock-btn" id="btnDockPreviewToggle">
            <span class="dock-btn-icon"><i data-lucide="eye"></i></span>
            <span class="dock-btn-label">Preview</span>
          </button>
          <button type="button" class="btn-dock-item neu-dock-btn" id="btnDockAddToCart">
            <span class="dock-btn-icon"><i data-lucide="shopping-cart"></i></span>
            <span class="dock-btn-label" id="lblDockCartPrice">Add ₹99</span>
          </button>
          <button type="button" class="btn-dock-item btn-dock-primary neu-dock-btn-primary" id="btnDockPublish">
            <span class="dock-btn-icon"><i data-lucide="share-2"></i></span>
            <span class="dock-btn-label">Publish</span>
          </button>
        </div>

        <div class="studio-floating-toast neu-toast-card" id="studioFloatingToast" role="alert" aria-live="polite">
          <i data-lucide="check-circle-2" class="toast-status-icon" style="color:#10b981;"></i>
          <div>
            <strong id="toastTitle">Website Saved!</strong><br />
            <span id="toastSubtitle">Your custom celebration is ready to share.</span>
          </div>
        </div>
      </div>
    `;

    renderStudioIcons(root);

    const selectorMount = root.querySelector('#templateSelectorMount');
    const editorMount = root.querySelector('#visualEditorMount');
    const previewContainer = root.querySelector('#previewContainer');
    const sidebarEl = root.querySelector('#studioSidebar');
    const studioLayoutEl = root.querySelector('.studio-layout');
    const btnEditorThemeToggle = root.querySelector('#btnEditorThemeToggle');
    const btnDockPreviewToggle = root.querySelector('#btnDockPreviewToggle');
    const occasionModalOverlay = root.querySelector('#occasionModalOverlay');

    // Portal the occasion switcher modal directly to document.body so it sits cleanly above all Studio panes
    document.querySelectorAll('body > #occasionModalOverlay').forEach((stale) => stale.remove());
    if (occasionModalOverlay && occasionModalOverlay.parentNode !== document.body) {
      document.body.appendChild(occasionModalOverlay);
    }

    if (sidebarEl) sidebarEl.style.scrollBehavior = 'smooth';

    const unsubToast = mountToastBanner(root.querySelector('#studioFloatingToast'));
    const previewController = mountPreviewPane(root);

    function applyThemeClass(theme) {
      if (studioLayoutEl) {
        studioLayoutEl.classList.remove('studio-theme-dark', 'studio-theme-light');
        studioLayoutEl.classList.add(`studio-theme-${theme}`);
      }
      if (occasionModalOverlay) {
        occasionModalOverlay.classList.remove('studio-theme-dark', 'studio-theme-light');
        occasionModalOverlay.classList.add(`studio-theme-${theme}`);
      }
      if (btnEditorThemeToggle) {
        const isDark = theme === 'dark';
        btnEditorThemeToggle.innerHTML = `
          <i data-lucide="${isDark ? 'sun' : 'moon'}" id="themeToggleIcon"></i>
          <span class="hide-mobile" id="themeToggleLabel">${isDark ? 'Light' : 'Dark'}</span>
        `;
        btnEditorThemeToggle.title = `Switch to ${isDark ? 'Soft UI Light' : 'Dark Tactile'} Mode`;
        renderStudioIcons(btnEditorThemeToggle);
      }
    }

    applyThemeClass(studioStore.getState().activeTheme);
    btnEditorThemeToggle?.addEventListener('click', () => {
      if (navigator.vibrate) navigator.vibrate(10);
      studioStore.toggleTheme();
      applyThemeClass(studioStore.getState().activeTheme);
    });

    let lastFocusedBeforeModal = null;

    function getFocusableInModal() {
      if (!occasionModalOverlay) return [];
      return Array.from(occasionModalOverlay.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((el) => el.offsetParent !== null);
    }

    function onOccasionKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeOccasionModal();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = getFocusableInModal();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    function openOccasionModal() {
      if (!occasionModalOverlay) return;
      lastFocusedBeforeModal = document.activeElement;
      occasionModalOverlay.style.display = 'flex';
      occasionModalOverlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('studio-modal-open');
      renderStudioIcons(occasionModalOverlay);
      document.addEventListener('keydown', onOccasionKeyDown);
      requestAnimationFrame(() => {
        const preferred = occasionModalOverlay.querySelector('.tmpl-filter-chip.active, .tmpl-filter-chip, .btn-close-modal');
        preferred?.focus?.();
        occasionModalOverlay.querySelector('.neu-modal-body')?.scrollTo?.({ top: 0 });
      });
    }

    function closeOccasionModal() {
      if (!occasionModalOverlay) return;
      occasionModalOverlay.style.display = 'none';
      occasionModalOverlay.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('studio-modal-open');
      document.removeEventListener('keydown', onOccasionKeyDown);
      const canRestore = lastFocusedBeforeModal && document.contains(lastFocusedBeforeModal);
      if (canRestore && lastFocusedBeforeModal.focus) lastFocusedBeforeModal.focus();
      else root.querySelector('#btnOpenOccasionModal')?.focus();
      lastFocusedBeforeModal = null;
    }

    root.querySelector('#btnOpenOccasionModal')?.addEventListener('click', openOccasionModal);
    root.querySelector('#btnNavbarOccasions')?.addEventListener('click', openOccasionModal);
    root.querySelector('#btnCloseOccasionModal')?.addEventListener('click', closeOccasionModal);
    occasionModalOverlay?.addEventListener('click', (e) => {
      if (e.target === occasionModalOverlay) closeOccasionModal();
    });

    const guideController = renderCreatorGuide(root.querySelector('#creatorGuideMount'), {
      onSwitchTab: (tab) => {
        if (tab === 'templates') openOccasionModal();
        else switchMobileTab(tab);
      },
      onOpenShare: () => triggerShare(),
      onFocusEditor: () => {
        const firstInput = root.querySelector('#visualEditorMount input[type="text"], #visualEditorMount textarea');
        if (firstInput) {
          firstInput.focus();
          firstInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });

    root.querySelector('#btnHeaderGuide')?.addEventListener('click', () => {
      guideController?.expand();
      guideController?.startTour();
    });

    function switchMobileTab(tab) {
      studioStore.setMobileTab(tab);
      if (tab === 'editor') guideController?.setStep(2);
      else if (tab === 'preview') guideController?.setStep(3);

      root.querySelectorAll('.mobile-tab-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
      });

      if (studioLayoutEl) {
        studioLayoutEl.classList.remove('mobile-active-tab-editor', 'mobile-active-tab-preview');
        studioLayoutEl.classList.add(`mobile-active-tab-${tab}`);
      }

      const previewPane = root.querySelector('#studioPreviewPane');
      if (window.innerWidth <= 900) {
        if (tab === 'editor') {
          if (sidebarEl) sidebarEl.style.display = 'block';
          if (previewPane) previewPane.style.display = 'none';
        } else {
          if (sidebarEl) sidebarEl.style.display = 'none';
          if (previewPane) previewPane.style.display = 'flex';
          previewController.flushIfNeeded();
        }
      } else {
        if (sidebarEl) sidebarEl.style.display = '';
        if (previewPane) previewPane.style.display = '';
      }

      if (btnDockPreviewToggle) {
        const isPreviewMobile = tab === 'preview' && window.innerWidth <= 900;
        btnDockPreviewToggle.innerHTML = isPreviewMobile
          ? `<span class="dock-btn-icon"><i data-lucide="wand-2"></i></span><span class="dock-btn-label">Back to Edit</span>`
          : `<span class="dock-btn-icon"><i data-lucide="eye"></i></span><span class="dock-btn-label">Live Preview</span>`;
        btnDockPreviewToggle.classList.toggle('dock-active-preview', isPreviewMobile);
        renderStudioIcons(btnDockPreviewToggle);
      }
    }

    function resetScrollPositions() {
      if (sidebarEl) sidebarEl.scrollTop = 0;
      if (previewContainer) previewContainer.scrollTop = 0;
    }

    let editorPaymentConfig = null;

    function refreshEditorPricingUI() {
      const { activeTemplateId: curId } = studioStore.getState();
      const info = getTemplatePricingDisplay(curId, editorPaymentConfig);
      const pillHtml = info.isFree
        ? 'FREE'
        : `₹${info.salePrice} <s>₹${info.mrp}</s>`;

      [root.querySelector('#editorPriceBadge'), root.querySelector('#sidebarPriceBadge')].forEach((el) => {
        if (!el) return;
        el.innerHTML = pillHtml;
        el.classList.toggle('is-free', info.isFree);
      });

      const addLabel = root.querySelector('#lblAddToCart');
      if (addLabel) addLabel.textContent = info.isFree ? 'Add Free' : `Add to Cart (₹${info.salePrice})`;

      const dockLbl = root.querySelector('#lblDockCartPrice');
      if (dockLbl) dockLbl.textContent = info.isFree ? 'Add Free' : `Cart ₹${info.salePrice}`;

      const shareLbl = root.querySelector('#lblSharePublish');
      if (shareLbl) shareLbl.textContent = info.isFree ? 'Share Link' : `Unlock ₹${info.salePrice}`;
    }

    function refreshCartBadgeUI() {
      const el = root.querySelector('#editorCartCount');
      if (el) el.textContent = String(cartStore.getCount());
    }

    const unsubEditorCart = cartStore.subscribe(() => {
      if (!document.contains(root)) {
        unsubEditorCart();
        return;
      }
      refreshCartBadgeUI();
    });

    fetchPaymentConfig().then((cfg) => {
      if (!cfg || !document.contains(root)) return;
      editorPaymentConfig = cfg;
      refreshEditorPricingUI();
    });

    let hasPickedOccasion = !shouldShowOccasionModal;

    function selectAndMountTemplate(newTid, action = 'customize') {
      hasPickedOccasion = true;
      studioStore.selectTemplate(newTid);
      if (pendingRecipientName) {
        const curData = studioStore.getState().activeData || {};
        studioStore.updateCelebrationData({ ...curData, recipientName: pendingRecipientName });
        pendingRecipientName = null;
      }
      if (window.location.search.includes('edit=true') || window.location.pathname.replace(/\/+$/, '') === '/studio') {
        window.history.replaceState({}, '', `/?template=${encodeURIComponent(newTid)}&edit=true`);
      }
      closeOccasionModal();
      resetScrollPositions();
      occasionStrip.refresh();
      refreshEditorPricingUI();
      mountTemplateSelector();
      mountEditor();
      previewController.scheduleUpdate(true);

      if (action === 'preview') {
        switchMobileTab('preview');
        if (window.innerWidth > 900) {
          document.getElementById('studioPreviewPane')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        switchMobileTab('editor');
      }
    }

    const occasionStrip = mountOccasionStrip(root, (tid) => selectAndMountTemplate(tid, 'customize'));

    function mountTemplateSelector() {
      const { activeTemplateId: curId } = studioStore.getState();
      renderTemplateSelector(selectorMount, hasPickedOccasion ? curId : null, (newTid, action) => {
        selectAndMountTemplate(newTid, action);
      });
    }

    function mountEditor() {
      const { activeTemplateId: curId, activeData } = studioStore.getState();
      occasionStrip.refresh();
      renderVisualEditor(editorMount, curId, activeData, (updatedData) => {
        studioStore.updateCelebrationData(updatedData);
        previewController.scheduleUpdate(false);
      });
    }

    root.querySelectorAll('.mobile-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (navigator.vibrate) navigator.vibrate(15);
        switchMobileTab(btn.getAttribute('data-tab'));
      });
    });

    btnDockPreviewToggle?.addEventListener('click', () => {
      if (navigator.vibrate) navigator.vibrate(15);
      const next = studioStore.getState().currentMobileTab === 'preview' ? 'editor' : 'preview';
      switchMobileTab(next);
    });

    root.querySelector('#btnMobileBackToEditor')?.addEventListener('click', () => switchMobileTab('editor'));

    // Keyboard: Cmd/Ctrl+S saves; resize keeps the active mobile tab from getting stuck.
    let lastMobileBreakpoint = window.innerWidth <= 900;
    function handleStudioKeydown(e) {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 's') {
        e.preventDefault();
        handleSaveWebsite();
      }
    }
    function handleStudioResize() {
      const isMobile = window.innerWidth <= 900;
      if (isMobile === lastMobileBreakpoint) return;
      lastMobileBreakpoint = isMobile;
      switchMobileTab(studioStore.getState().currentMobileTab);
    }
    if (window.__studioKeyHandler) document.removeEventListener('keydown', window.__studioKeyHandler);
    window.__studioKeyHandler = handleStudioKeydown;
    document.addEventListener('keydown', window.__studioKeyHandler);
    if (window.__studioResizeHandler) window.removeEventListener('resize', window.__studioResizeHandler);
    window.__studioResizeHandler = handleStudioResize;
    window.addEventListener('resize', window.__studioResizeHandler, { passive: true });

    function handleSaveWebsite() {
      studioStore.saveNow();
      studioStore.notify({
        type: 'success',
        title: 'Website Saved!',
        subtitle: 'All custom photos, music & messages are saved.'
      });
    }

    function handleAddToCart() {
      studioStore.saveNow();
      const { activeTemplateId: curId, activeData } = studioStore.getState();
      const info = getTemplatePricingDisplay(curId, editorPaymentConfig);
      cartStore.addItem({
        templateId: curId,
        data: activeData,
        recipientName: activeData?.recipientName || 'Someone Special',
        fromEditor: true
      });
      studioStore.notify({
        type: 'success',
        title: 'Added to Cart!',
        subtitle: info.isFree
          ? 'Saved in your cart — ready to publish free.'
          : `Saved (${info.label}) — open Cart anytime for Razorpay checkout & bundle discounts.`
      });
    }

    function handleOpenCart() {
      openCartDrawer({
        onEditItem: (item) => selectAndMountTemplate(item.templateId, 'customize')
      });
    }

    function triggerShare() {
      studioStore.saveNow();
      guideController?.setStep(4);
      const { activeTemplateId: curId, activeData } = studioStore.getState();
      ensurePaidAndOpenShare(curId, activeData, (tid, siteData) => {
        openShareModal(tid, siteData);
      });
    }

    root.querySelector('#btnHeaderSave')?.addEventListener('click', handleSaveWebsite);
    root.querySelector('#btnDockSaveDefault')?.addEventListener('click', handleSaveWebsite);
    root.querySelector('#btnHeaderAddToCart')?.addEventListener('click', handleAddToCart);
    root.querySelector('#btnDockAddToCart')?.addEventListener('click', handleAddToCart);
    root.querySelector('#btnHeaderCart')?.addEventListener('click', handleOpenCart);
    root.querySelector('#btnEditorAuth')?.addEventListener('click', () => openAuthModal('login'));

    initAuth();
    let disposed = false;
    const unsubEditorAuth = subscribeAuth((authState) => {
      if (disposed || !root.querySelector('.studio-layout')) {
        unsubEditorAuth();
        return;
      }
      if (!authState.token || !authState.user) {
        unsubEditorAuth();
        renderEditorWorkspace({ openOccasionPicker: shouldShowOccasionModal });
        return;
      }
      const lbl = root.querySelector('#editorAuthLabel');
      if (lbl) lbl.textContent = formatAuthNavLabel(authState.user);
    });

    root.__csCleanup = () => {
      disposed = true;
      unsubEditorAuth();
      unsubEditorCart();
      unsubToast?.();
      stopAudioPreview();
      if (window.__studioKeyHandler) {
        document.removeEventListener('keydown', window.__studioKeyHandler);
        window.__studioKeyHandler = null;
      }
      if (window.__studioResizeHandler) {
        window.removeEventListener('resize', window.__studioResizeHandler);
        window.__studioResizeHandler = null;
      }
      document.removeEventListener('keydown', onOccasionKeyDown);
      document.body.classList.remove('studio-modal-open');
      occasionModalOverlay?.remove();
    };
    root.querySelector('#btnSharePublish')?.addEventListener('click', triggerShare);
    root.querySelector('#btnDockPublish')?.addEventListener('click', triggerShare);
    root.querySelector('#btnMobilePreviewShare')?.addEventListener('click', triggerShare);

    refreshEditorPricingUI();
    mountTemplateSelector();
    mountEditor();
    previewController.scheduleUpdate(true);
    if (shouldShowOccasionModal) {
      openOccasionModal();
    }
  }
}
