/**
 * @file functions/_middleware.js
 * @description Cloudflare Pages Edge SEO middleware.
 * Injects route-specific <title>, <meta>, canonical URLs, JSON-LD schema, and pre-rendered
 * semantic fallback HTML into #app so crawlers receive unique, indexable HTML per route.
 */

import {
  SITE_ORIGIN,
  getSeoRoute,
  buildJsonLd,
  buildSsrFallbackHtml
} from '../shared/seoRoutes.js';

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const route = getSeoRoute(url.pathname);
  if (!route) {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get('content-type') || '';
  if (!response.ok || !contentType.includes('text/html')) {
    return response;
  }

  const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
  const jsonLd = buildJsonLd(route);
  const ssrHtml = buildSsrFallbackHtml(route);
  const gaId = String(context.env?.VITE_GA_MEASUREMENT_ID || '').trim();

  let rewriter = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(route.title);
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

  return rewriter.transform(response);
}
