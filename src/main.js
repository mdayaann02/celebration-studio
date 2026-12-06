/**
 * @file src/main.js
 * @description Application router and entry point.
 * Routes `/s/:slug` short links, encoded `#site=` links, explicit viewer mode, and default Celebration Studio editor.
 */

import './style.css';
import './studio/studioRedesign.css';
import './studio/landingGenZ.css';
import './studio/landingSimplified.css';
import './utils/gsapPlugins.js';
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
import { renderStudioApp } from './studio/builderApp.js';
import { renderDevDashboard } from './studio/devDashboard.js';
import { renderLegalPage } from './studio/components/legalPages.js';
import { renderSeoLandingPage } from './studio/components/seoLandingPages.js';
import { renderPlusPage } from './studio/plusPage.js';
import { renderViewerApp } from './viewer/viewerApp.js';
import { initGoogleAnalytics, trackPageView } from './services/analyticsService.js';
import { SITE_ORIGIN, getSeoRoute, normalizeRoutePath } from '../shared/seoRoutes.js';

installGlobalErrorHandlers();
initGoogleAnalytics();

function applyClientSeoHead(route) {
  if (!route || typeof document === 'undefined') return;
  document.title = route.title;
  const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
  document.querySelector('meta[name="description"]')?.setAttribute('content', route.description);
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', route.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', route.description);
}

function navigateTo(path) {
  const normalized = normalizeRoutePath(path);
  if (window.location.pathname !== normalized) {
    window.history.pushState({}, '', normalized);
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  initApp();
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
    <div class="site-loading-screen" style="display:flex; flex-direction:column; height:100vh; align-items:center; justify-content:center; color:#1c1917; background:radial-gradient(circle at 50% 35%, #fffdf9 0%, #faf7f2 65%, #f4ede3 100%); font-family:'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; text-align:center; padding:24px;">
      <div style="font-size:52px; margin-bottom:16px;">💌</div>
      <h2 style="font-family:'Fraunces', Georgia, serif; font-size:28px; font-weight:800; margin-bottom:8px; color:#1c1917;">Celebration Not Found</h2>
      <p style="font-size:14px; color:#57534e; max-width:340px; line-height:1.6; margin-bottom:24px;">
        We couldn't load this celebration link. It may have expired or the link may be incomplete.
      </p>
      <a href="/" style="display:inline-block; padding:12px 24px; border-radius:999px; border:1.5px solid #1c1917; background:#e4f38a; color:#1c1917; font-weight:800; text-decoration:none; box-shadow:3px 3px 0 #1c1917;">
        Open Celebration Studio ✨
      </a>
    </div>
  `;
}

async function initApp() {
  const root = document.getElementById('app');
  if (!root) return;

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
        renderLoadingScreen(root);

        const site = await fetchSiteBySlug(slug);
        if (site?.data) {
          await renderViewerApp(root, site.templateId || 'blossom', site.data, isMakerReview);
          return;
        }

        const embeddedToken = searchParams.get('site') || searchParams.get('data');
        if (embeddedToken || window.location.hash.includes('site=')) {
          const decodedSite = decodeSiteFromUrl();
          if (decodedSite?.data) {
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
      await renderViewerApp(root, decodedSite.templateId, decodedSite.data, decodedSite.isMakerReview);
      return;
    }

    // 3. Explicit recipient viewer mode (?mode=view, ?view=true, etc.)
    const isExplicitViewer =
      searchParams.get('mode') === 'view' ||
      searchParams.get('mode') === 'recipient' ||
      searchParams.get('view') === 'true' ||
      searchParams.get('recipient') === 'true' ||
      hash === 'view' ||
      hash === 'recipient' ||
      hash.startsWith('view=') ||
      hash.startsWith('recipient=');

    if (isExplicitViewer) {
      setEditorModeFlag(false);
      const rawTmpl = searchParams.get('template') || (hash.startsWith('template=') ? hash.substring(9) : null);
      const tmplQuery = rawTmpl ? resolveTemplateId(rawTmpl, rawTmpl) : null;
      const activeTemplateId = (tmplQuery && TEMPLATES[tmplQuery]) ? tmplQuery : getPublishedTemplateId();
      const celebrationData = getActiveCelebrationData(activeTemplateId);
      await renderViewerApp(root, activeTemplateId, celebrationData, isMakerReview);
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
      renderDevDashboard(root);
      return;
    }

    // 3.6 Legal / Razorpay compliance pages (/terms, /privacy, /refunds, /contact)
    const legalKey = pathname.replace(/^\//, '').replace(/\/+$/, '');
    const legalTarget = ['terms', 'privacy', 'refunds', 'contact'].includes(legalKey)
      ? legalKey
      : (['terms', 'privacy', 'refunds', 'contact'].includes(hash) ? hash : null);
    if (legalTarget) {
      setEditorModeFlag(false);
      applyClientSeoHead(getSeoRoute(`/${legalTarget}`));
      renderLegalPage(root, legalTarget, () => navigateTo('/'));
      return;
    }

    // 3.65 Celebration Studio Plus membership page (/plus, #plus, ?view=plus)
    const isPlusRoute =
      pathname.replace(/\/+$/, '') === '/plus' ||
      hash === 'plus' ||
      searchParams.get('view') === 'plus';

    if (isPlusRoute) {
      setEditorModeFlag(true);
      applyClientSeoHead(getSeoRoute('/plus'));
      await renderPlusPage(root, {
        onNavigate: navigateTo,
        onOpenEditor: () => {
          window.history.pushState({}, '', '/?edit=true');
          renderStudioApp(root, { onNavigate: navigateTo });
        }
      });
      return;
    }

    // 3.7 Dedicated SEO landing pages (/happy-birthday-website, /wishing-website, etc.)
    const seoRoute = getSeoRoute(pathname);
    if (seoRoute && seoRoute.kind === 'seo-landing') {
      setEditorModeFlag(true);
      applyClientSeoHead(seoRoute);
      renderSeoLandingPage(root, seoRoute, {
        onOpenEditor: (tid) => {
          const url = tid ? `/?template=${encodeURIComponent(tid)}&edit=true` : '/?edit=true';
          window.history.pushState({}, '', url);
          renderStudioApp(root, { onNavigate: navigateTo });
        },
        onNavigate: navigateTo
      });
      return;
    }

    // 4. Default route: Celebration Studio Editor / Home
    setEditorModeFlag(true);
    applyClientSeoHead(getSeoRoute('/'));
    renderStudioApp(root, { onNavigate: navigateTo });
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
    document.querySelector('.gz-preview-bar')
  ) {
    return;
  }

  const activeEl = document.activeElement;
  if (activeEl && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(activeEl.tagName)) {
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
  if (e.target?.closest?.('.studio-layout')) return;
  requestAutoFullscreen();
}, { passive: true });

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
