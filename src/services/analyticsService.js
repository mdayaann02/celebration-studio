/**
 * @file src/services/analyticsService.js
 * @description Lightweight conversion funnel tracker (template_preview, checkout_open, payment_success).
 */

import { buildApiUrl } from '../config/env.js';

const STORAGE_KEY = 'cs_funnel_counts_v1';

export function trackFunnelEvent(eventName, meta = {}) {
  try {
    const counts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    counts[eventName] = (counts[eventName] || 0) + 1;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // ignore storage errors
  }

  try {
    if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...meta });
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
