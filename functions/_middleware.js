/**
 * @file functions/_middleware.js
 * @description Cloudflare Pages Edge SSR & SEO middleware.
 * Injects route-specific <title>, <meta>, canonical URLs, BreadcrumbList + FAQPage JSON-LD schema,
 * and semantic SSR HTML into #app. Returns real HTTP 404 (noindex) for unknown routes instead of Soft 200.
 */

import {
  SITE_ORIGIN,
  getSeoRoute,
  buildJsonLd,
  buildMarkdownDocument,
  buildSsrFallbackHtml,
  buildNotFoundHtml,
  normalizeRoutePath
} from '../shared/seoRoutes.js';
import {
  isLaunchLocked,
  buildLaunchSsrHtml,
  LAUNCH_PAGE_TITLE
} from '../shared/launchConfig.js';

const STATIC_PREFIXES = [
  '/assets/',
  '/images/',
  '/audio/',
  '/bloom/',
  '/paigaam/',
  '/textures/',
  '/video/',
  '/uploads/',
  '/api/',
  '/s/',
  '/ai/',
  '/.well-known/'
];

const STATIC_EXACT = new Set([
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/llms-full.txt',
  '/feed.xml',
  '/favicon.ico',
  '/share.jpg',
  '/404.html',
  '/index.html',
  '/google686fa5d1633649b9.html'
]);

const NOINDEX_APP_PATHS = new Set(['/dev-dashboard', '/admin', '/studio', '/login', '/signin']);

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const rawPath = url.pathname || '/';
  const normPath = normalizeRoutePath(rawPath);

  if (
    STATIC_EXACT.has(normPath) ||
    STATIC_PREFIXES.some((prefix) => rawPath.startsWith(prefix)) ||
    /\.[a-z0-9]{1,8}$/i.test(rawPath)
  ) {
    return context.next();
  }

  const route = getSeoRoute(normPath);

  if (!route && !NOINDEX_APP_PATHS.has(normPath)) {
    return new Response(buildNotFoundHtml(rawPath), {
      status: 404,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, follow',
        'Cache-Control': 'no-store'
      }
    });
  }

  const assetRes = await context.env.ASSETS.fetch(new URL('/', url.origin));
  const contentType = assetRes.headers.get('content-type') || '';
  if (!assetRes.ok || !contentType.includes('text/html')) {
    return assetRes;
  }

  if (NOINDEX_APP_PATHS.has(normPath)) {
    const out = new HTMLRewriter()
      .on('meta[name="robots"]', {
        element(el) {
          el.setAttribute('content', 'noindex, nofollow');
        }
      })
      .transform(assetRes);
    const headers = new Headers(out.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(out.body, { status: out.status, headers });
  }

  const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
  const jsonLd = buildJsonLd(route);
  const locked = isLaunchLocked() && route.kind === 'home';
  const acceptHeader = (context.request.headers.get('accept') || '').toLowerCase();
  if (acceptHeader.includes('text/markdown') && !acceptHeader.includes('text/html')) {
    return new Response(buildMarkdownDocument(route, locked), {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'X-Robots-Tag': 'index, follow',
        'Vary': 'Accept'
      }
    });
  }
  const pageTitle = locked ? LAUNCH_PAGE_TITLE : route.title;
  const ssrHtml = locked ? buildLaunchSsrHtml() : buildSsrFallbackHtml(route);
  const gaId = String(context.env?.VITE_GA_MEASUREMENT_ID || '').trim();

  let rewriter = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(pageTitle);
      }
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', route.description);
      }
    })
    .on('meta[name="keywords"]', {
      element(el) {
        if (route.keywords) el.setAttribute('content', route.keywords);
      }
    })
    .on('meta[name="robots"]', {
      element(el) {
        el.setAttribute('content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      }
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', canonicalUrl);
      }
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', canonicalUrl);
      }
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', route.title);
      }
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', route.description);
      }
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', route.title);
      }
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', route.description);
      }
    })
    .on('script#cs-jsonld', {
      element(el) {
        el.setInnerContent(jsonLd, { html: false });
      }
    })
    .on('div#app', {
      element(el) {
        el.setInnerContent(ssrHtml, { html: true });
      }
    });

  if (/^G-[A-Z0-9]+$/i.test(gaId)) {
    rewriter = rewriter.on('meta[name="ga-measurement-id"]', {
      element(el) {
        el.setAttribute('content', gaId);
      }
    });
  }

  const transformed = rewriter.transform(assetRes);
  const headers = new Headers(transformed.headers);
  headers.set('X-Robots-Tag', 'index, follow');
  return new Response(transformed.body, { status: 200, headers });
}
