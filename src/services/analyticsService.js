/**
 * @file src/services/analyticsService.js
 * @description Google Analytics 4 (gtag.js) initialization, SPA pageview tracking,
 * and lightweight conversion funnel tracking (template_preview, checkout_open, payment_success).
 */

import { buildApiUrl, CLIENT_ENV } from '../config/env.js';

const STORAGE_KEY = 'cs_funnel_counts_v1';
let gaInitialized = false;

/**
 * Loads Google Analytics 4 (`gtag.js`) when a `G-...` Measurement ID is configured.
 * Safe no-op when unconfigured so local/dev builds incur zero errors.
 * @param {string} [overrideId]
 */
export function initGoogleAnalytics(overrideId = '') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const measurementId = String(overrideId || CLIENT_ENV.gaMeasurementId || '').trim();
  if (!/^G-[A-Z0-9]+$/i.test(measurementId)) return;
  if (gaInitialized) return;
  gaInitialized = true;

  // Skip duplicate bootstrap when index.html already loaded the static gtag.js snippet
  if (
    typeof window.gtag === 'function' &&
    document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${measurementId}"]`)
  ) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    page_path: `${window.location.pathname}${window.location.search}`,
    page_title: document.title
  });

  if (!document.querySelector(`script[data-cs-ga="${measurementId}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.setAttribute('data-cs-ga', measurementId);
    document.head.appendChild(script);
  }
}

/**
 * Sends a GA4 page_view event on SPA route changes.
 * @param {string} [path]
 * @param {string} [title]
 */
export function trackPageView(path, title) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const measurementId = CLIENT_ENV.gaMeasurementId;
  if (!/^G-[A-Z0-9]+$/i.test(measurementId)) return;
  window.gtag('event', 'page_view', {
    page_title: title || document.title,
    page_location: window.location.href,
    page_path: path || `${window.location.pathname}${window.location.search}`
  });
}

export function trackFunnelEvent(eventName, meta = {}) {
  try {
    const counts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    counts[eventName] = (counts[eventName] || 0) + 1;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // ignore storage errors
  }

  try {
    if (typeof window !== 'undefined') {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, meta);
      } else if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: eventName, ...meta });
      }
    }
    const payload = JSON.stringify({ event: eventName, meta, ts: Date.now() });
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(
        buildApiUrl('/api/analytics/event'),
        new Blob([payload], { type: 'application/json' })
      );
    }
  } catch {
    // non-blocking
  }
}
