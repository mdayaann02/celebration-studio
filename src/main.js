/**
 * @file src/main.js
 * @description Application router and entry point.
 * Routes `/s/:slug` short links, encoded `#site=` links, explicit viewer mode, and default Celebration Studio editor.
 */

import { resolveTemplateId } from '../shared/templateAliases.js';
import { TEMPLATES } from './models/templateRegistry.js';
import {
  decodeSiteFromUrl,
  fetchSiteBySlug
} from './services/shareService.js';
import {
  getActiveCelebrationData,
  getPublishedTemplateId
} from './services/sitePersistenceService.js';
import { installGlobalErrorHandlers, reportError } from './services/errorService.js';
import { setEditorModeFlag } from './state/studioStore.js';
import { setTasteStorefrontMode } from './studio/tasteMode.js';
import { initGoogleAnalytics, trackPageView } from './services/analyticsService.js';
import { SITE_ORIGIN, getSeoRoute, normalizeRoutePath, buildJsonLd } from '../shared/seoRoutes.js';
import { isLaunchLocked } from '../shared/launchConfig.js';
import {
  clearLaunchLockTimer,
  hasOwnerLaunchBypass,
  mountOwnerPreviewBanner,
  removeOwnerPreviewBanner,
  renderLaunchLockPage
} from './studio/components/launchLockPage.js';
import { scrollToTopInstant } from './studio/components/landingShared.js';

installGlobalErrorHandlers();
initGoogleAnalytics();

function applyClientSeoHead(route) {
  if (!route || typeof document === 'undefined') return;
  document.title = route.title;
  const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
  document.querySelector('meta[name="description"]')?.setAttribute('content', route.description);
  document.querySelector('meta[name="robots"]')?.setAttribute('content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', route.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', route.description);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', route.title);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', route.description);
  const ldEl = document.getElementById('cs-jsonld');
  if (ldEl) {
    ldEl.textContent = buildJsonLd(route);
  }
}

async function navigateTo(path) {
  const normalized = normalizeRoutePath(path);
  if (window.location.pathname !== normalized) {
    window.history.pushState({}, '', normalized);
  }
  scrollToTopInstant();
  await initApp();
  const route = getSeoRoute(normalized);
  trackPageView(normalized, route?.title || document.title);
}

function renderLoadingScreen(root) {
  root.innerHTML = `
    <div class="site-loading-screen" style="display:flex; flex-direction:column; height:100vh; align-items:center; justify-content:center; color:#1c1917; background:radial-gradient(circle at 50% 35%, #fffdf9 0%, #faf7f2 65%, #f4ede3 100%); font-family:'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; text-align:center; padding:20px;">
      <img src="/images/brand/logo-square.png" alt="Celebration Studio" style="width:68px; height:68px; border-radius:18px; border:1.5px solid #1c1917; margin-bottom:16px; box-shadow:4px 4px 0 #1c1917;" />
      <div style="font-family:'Fraunces', Georgia, serif; font-size:24px; font-weight:800; margin-bottom:6px; letter-spacing:-0.02em; color:#1c1917;">Opening Celebration...</div>
      <div style="font-size:13.5px; color:#57534e;">Preparing your personal surprise ✨</div>
    </div>
  `;
}

function renderNotFoundScreen(root) {
  root.innerHTML = `
    <div class="site-loading-screen" style="display:flex; flex-direction:column; min-height:100vh; align-items:center; justify-content:center; color:#26251e; background:#dfdedb; font-family:'Host Grotesk', system-ui, -apple-system, sans-serif; text-align:center; padding:24px;">
      <nav aria-label="Breadcrumb" style="font-size:13px; color:#5a5850; margin-bottom:14px;"><a href="/" style="color:#2456d6; text-decoration:none;">Home</a> / <span>404</span></nav>
      <h1 style="font-size:clamp(32px,5vw,48px); font-weight:500; margin:0 0 10px; color:#26251e; letter-spacing:-0.03em;">Page not found</h1>
      <p style="font-size:15px; color:#5a5850; max-width:380px; line-height:1.6; margin:0 0 24px;">
        No celebration page exists at this link, or the surprise may have expired.
      </p>
      <a href="/" style="display:inline-flex; align-items:center; height:44px; padding:0 22px; border-radius:999px; background:#2456d6; color:#ffffff; font-weight:500; text-decoration:none;">
        Open Celebration Studio
      </a>
      <nav aria-label="Explore Studio pages" style="margin-top:28px; display:flex; flex-wrap:wrap; justify-content:center; gap:14px; font-size:13.5px;">
        <a href="/happy-birthday-website" style="color:#26251e;">Happy Birthday Websites</a>
        <a href="/wishing-website" style="color:#26251e;">Wishing Websites</a>
        <a href="/plus" style="color:#26251e;">Studio Plus</a>
        <a href="/contact" style="color:#26251e;">Contact</a>
      </nav>
    </div>
  `;
}

async function initApp() {
  const root = document.getElementById('app');
  if (!root) return;

  try {
    root.__csCleanup?.();
  } catch { /* ignore */ }
  root.__csCleanup = null;

  clearLaunchLockTimer();
  removeOwnerPreviewBanner();

  const handleOwnerReset = () => {
    scrollToTopInstant();
    initApp();
  };

  try {
    const searchParams = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace(/^#/, '');
    const isMakerReview = searchParams.get('review') === 'true' || hash.includes('review=true');
    const pathname = window.location.pathname;

    // 1. Server short-link route: /s/:slug
    if (pathname.startsWith('/s/')) {
      const slug = pathname.split('/s/')[1]?.replace(/\/$/, '').toLowerCase();
      if (slug) {
        setEditorModeFlag(false);
        setTasteStorefrontMode(false);
        renderLoadingScreen(root);

        const site = await fetchSiteBySlug(slug);
        if (site?.data) {
          const { renderViewerApp } = await import('./viewer/viewerApp.js');
          await renderViewerApp(root, site.templateId || 'blossom', site.data, isMakerReview);
          return;
        }

        const embeddedToken = searchParams.get('site') || searchParams.get('data');
        if (embeddedToken || window.location.hash.includes('site=')) {
          const decodedSite = decodeSiteFromUrl();
          if (decodedSite?.data) {
            const { renderViewerApp } = await import('./viewer/viewerApp.js');
            await renderViewerApp(root, decodedSite.templateId, decodedSite.data, isMakerReview);
            return;
          }
        }

        renderNotFoundScreen(root);
        return;
      }
    }

    // 2. Encoded shared link (#site=... or ?site=...)
    const decodedSite = decodeSiteFromUrl();
    if (decodedSite?.isShared) {
      setEditorModeFlag(false);
      setTasteStorefrontMode(false);
      const { renderViewerApp } = await import('./viewer/viewerApp.js');
      await renderViewerApp(root, decodedSite.templateId, decodedSite.data, decodedSite.isMakerReview);
      return;
    }

    // 3.5 Developer Payment & Control Dashboard (/dev-dashboard, /admin, #dev-dashboard, ?dev=true)
    const isDevConsole =
      pathname === '/dev-dashboard' ||
      pathname === '/admin' ||
      hash === 'dev-dashboard' ||
      hash === 'admin' ||
      searchParams.get('dev') === 'true';

    if (isDevConsole) {
      setEditorModeFlag(true);
      setTasteStorefrontMode(false);
      document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, nofollow');
      const { renderDevDashboard } = await import('./studio/devDashboard.js');
      renderDevDashboard(root);
      return;
    }

    // 3.55 Aurora Login & Sign-Up Page (/login, /signin, #login, #signin)
    const cleanAuthPath = normalizeRoutePath(pathname);
    const isAuthPage =
      cleanAuthPath === '/login' ||
      cleanAuthPath === '/signin' ||
      hash === 'login' ||
      hash === 'signin';

    if (isAuthPage) {
      setEditorModeFlag(true);
      setTasteStorefrontMode(false);
      document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, nofollow');
      const { renderAuroraLoginPage } = await import('./studio/auroraLoginPage.js');
      renderAuroraLoginPage(root, {
        initialMode: searchParams.get('mode') === 'register' ? 'register' : 'login',
        onNavigate: navigateTo,
        onSuccess: () => navigateTo('/studio')
      });
      return;
    }

    // 3.6 Legal / Compliance / About pages (/about, /terms, /privacy, /refunds, /contact)
    const legalKey = pathname.replace(/^\//, '').replace(/\/+$/, '');
    const legalTarget = ['about', 'terms', 'privacy', 'refunds', 'contact'].includes(legalKey)
      ? legalKey
      : (['about', 'terms', 'privacy', 'refunds', 'contact'].includes(hash) ? hash : null);
    if (legalTarget) {
      setEditorModeFlag(false);
      setTasteStorefrontMode(false);
      applyClientSeoHead(getSeoRoute(`/${legalTarget}`));
      const { renderLegalPage } = await import('./studio/components/legalPages.js');
      renderLegalPage(root, legalTarget, () => navigateTo('/'));
      return;
    }

    // 3.62 Pre-Launch Front Lock Gate (locked until 2nd January 2027 for visitors)
    const cleanHome = normalizeRoutePath(pathname);
    const seoRoutePrecheck = getSeoRoute(pathname);
    const isPlusPrecheck =
      pathname.replace(/\/+$/, '') === '/plus' ||
      hash === 'plus' ||
      searchParams.get('view') === 'plus';
    const isExplicitViewerPrecheck =
      searchParams.get('mode') === 'view' ||
      searchParams.get('mode') === 'recipient' ||
      searchParams.get('view') === 'true' ||
      searchParams.get('recipient') === 'true' ||
      hash === 'view' ||
      hash === 'recipient' ||
      hash.startsWith('view=') ||
      hash.startsWith('recipient=');
    const isKnownPublicEntry =
      cleanHome === '/' ||
      cleanHome === '/index.html' ||
      cleanHome === '/studio' ||
      isPlusPrecheck ||
      isExplicitViewerPrecheck ||
      Boolean(seoRoutePrecheck);

    if (isKnownPublicEntry && isLaunchLocked() && !hasOwnerLaunchBypass()) {
      setEditorModeFlag(true);
      setTasteStorefrontMode(false);
      renderLaunchLockPage(root, {
        onUnlock: handleOwnerReset,
        onNavigate: navigateTo
      });
      return;
    }

    // 3. Explicit recipient viewer mode (?mode=view, ?view=true, etc.)
    const isExplicitViewer = isExplicitViewerPrecheck;

    if (isExplicitViewer) {
      setEditorModeFlag(false);
      setTasteStorefrontMode(false);
      const rawTmpl = searchParams.get('template') || (hash.startsWith('template=') ? hash.substring(9) : null);
      const tmplQuery = rawTmpl ? resolveTemplateId(rawTmpl, rawTmpl) : null;
      const activeTemplateId = (tmplQuery && TEMPLATES[tmplQuery]) ? tmplQuery : getPublishedTemplateId();
      const celebrationData = getActiveCelebrationData(activeTemplateId);
      const { renderViewerApp } = await import('./viewer/viewerApp.js');
      await renderViewerApp(root, activeTemplateId, celebrationData, isMakerReview);
      if (isLaunchLocked() && hasOwnerLaunchBypass()) {
        mountOwnerPreviewBanner(handleOwnerReset);
      }
      return;
    }

    // 3.65 Celebration Studio Plus membership page (/plus, #plus, ?view=plus)
    const isPlusRoute =
      pathname.replace(/\/+$/, '') === '/plus' ||
      hash === 'plus' ||
      searchParams.get('view') === 'plus';

    if (isPlusRoute) {
      setEditorModeFlag(true);
      setTasteStorefrontMode(false);
      applyClientSeoHead(getSeoRoute('/plus'));
      const { renderPlusPage } = await import('./studio/plusPage.js');
      await renderPlusPage(root, {
        onNavigate: navigateTo,
        onOpenEditor: async () => {
          window.history.pushState({}, '', '/?edit=true');
          const { renderStudioApp } = await import('./studio/builderApp.js');
          renderStudioApp(root, { onNavigate: navigateTo, openOccasionPicker: true });
        }
      });
      if (isLaunchLocked() && hasOwnerLaunchBypass()) {
        mountOwnerPreviewBanner(handleOwnerReset);
      }
      return;
    }

    // 3.7 Dedicated SEO landing pages (/happy-birthday-website, /wishing-website, etc.)
    const seoRoute = getSeoRoute(pathname);
    if (seoRoute && seoRoute.kind === 'seo-landing') {
      setEditorModeFlag(true);
      setTasteStorefrontMode(false);
      applyClientSeoHead(seoRoute);
      const { renderSeoLandingPage } = await import('./studio/components/seoLandingPages.js');
      renderSeoLandingPage(root, seoRoute, {
        onOpenEditor: async (tid) => {
          const url = tid ? `/?template=${encodeURIComponent(tid)}&edit=true` : '/?edit=true';
          window.history.pushState({}, '', url);
          const { renderStudioApp } = await import('./studio/builderApp.js');
          renderStudioApp(root, {
            onNavigate: navigateTo,
            openOccasionPicker: !tid,
            initialTemplateId: tid || null
          });
        },
        onNavigate: navigateTo
      });
      if (isLaunchLocked() && hasOwnerLaunchBypass()) {
        mountOwnerPreviewBanner(handleOwnerReset);
      }
      return;
    }

    // 4. Default route: Celebration Studio Editor / Home vs 404
    if (cleanHome !== '/' && cleanHome !== '/index.html' && cleanHome !== '/studio') {
      setEditorModeFlag(false);
      setTasteStorefrontMode(false);
      await import('./style.css');
      document.title = '404 — Page Not Found | Celebration Studio';
      document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, follow');
      renderNotFoundScreen(root);
      return;
    }

    setEditorModeFlag(true);
    applyClientSeoHead(getSeoRoute('/'));
    const sp = new URLSearchParams(window.location.search);
    const hsh = window.location.hash.replace(/^#/, '');
    const needsStudioDirectly = Boolean(cleanHome === '/studio' || sp.get('edit') === 'true' || sp.get('template') || hsh.startsWith('template='));
    if (needsStudioDirectly) {
      const { renderStudioApp } = await import('./studio/builderApp.js');
      renderStudioApp(root, { onNavigate: navigateTo });
    } else {
      const { renderLandingPage } = await import('./studio/components/landingPage.js');
      renderLandingPage(root, async (tid, editorOpts = {}) => {
        const nextUrl = tid
          ? `/?template=${encodeURIComponent(tid)}&edit=true`
          : '/?edit=true';
        window.history.pushState({}, '', nextUrl);
        const { renderStudioApp } = await import('./studio/builderApp.js');
        renderStudioApp(root, {
          onNavigate: navigateTo,
          openOccasionPicker: Boolean(editorOpts?.openOccasionPicker ?? !tid),
          initialTemplateId: tid || null,
          initialRecipientName: editorOpts?.recipientName || null
        });
      }, navigateTo);
    }
    if (isLaunchLocked() && hasOwnerLaunchBypass()) {
      mountOwnerPreviewBanner(() => initApp());
    }
  } catch (err) {
    reportError(err, 'main.initApp');
    renderNotFoundScreen(root);
  } finally {
    if (typeof window.__dismissBootLoader === 'function') {
      window.__dismissBootLoader();
    }
  }
}

window.addEventListener('popstate', () => {
  initApp();
  trackPageView(window.location.pathname, document.title);
});

window.addEventListener('hashchange', () => {
  const h = window.location.hash.replace(/^#/, '');
  const isRouteHash =
    h === 'dev-dashboard' ||
    h === 'admin' ||
    h === 'login' ||
    h === 'signin' ||
    h === 'terms' ||
    h === 'privacy' ||
    h === 'refunds' ||
    h === 'contact' ||
    h === 'plus' ||
    h === 'view' ||
    h === 'recipient' ||
    h.startsWith('site=') ||
    h.startsWith('data=') ||
    h.startsWith('template=') ||
    h.startsWith('view=') ||
    h.startsWith('recipient=');
  if (isRouteHash) {
    initApp();
  }
});

/**
 * Enters fullscreen on viewer interaction (never in studio editor or on interactive controls).
 */
export function requestAutoFullscreen() {
  if (typeof document === 'undefined') return;
  if (
    window.isCelebrationEditorMode ||
    document.querySelector('.studio-layout') ||
    document.querySelector('.studio-container') ||
    document.getElementById('landingPreviewMount') ||
    document.querySelector('.gz-preview-bar') ||
    document.querySelector('.cs-legal-page') ||
    document.querySelector('.aurora-login-shell') ||
    document.querySelector('.site-loading-screen')
  ) {
    return;
  }

  const activeEl = document.activeElement;
  if (activeEl && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(activeEl.tagName)) {
    return;
  }

  const docEl = document.documentElement;
  if (!document.fullscreenElement && !document.webkitFullscreenElement) {
    const fn = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
    if (fn) {
      fn.call(docEl).catch(() => {});
    }
  }
}

window.addEventListener('click', (e) => {
  if (window.isCelebrationEditorMode) return;
  if (document.body.classList.contains('gz-preview-open')) return;
  if (e.target?.closest?.('.studio-layout, .cs-legal-page, .aurora-login-shell, .site-loading-screen')) return;
  requestAutoFullscreen();
}, { passive: true });

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
