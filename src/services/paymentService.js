/**
 * @file src/services/paymentService.js
 * @description Frontend client for Razorpay payment config, pricing quotes, Checkout.js launch,
 * signature verification, unlock tokens, and Developer Dashboard admin APIs.
 */

import { buildApiUrl } from '../config/env.js';
import { getAuthHeaders } from './authService.js';

const UNLOCK_STORAGE_KEY = 'cs_unlock_tokens_v1';
const ADMIN_TOKEN_STORAGE_KEY = 'cs_dev_admin_token_v1';
const PENDING_COUPON_KEY = 'cs_pending_coupon_v1';
const PLUS_TOKEN_KEY = 'cs_plus_token_v1';

let razorpayScriptPromise = null;

export function loadRazorpayCheckoutScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'));
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src*="checkout.razorpay.com/v1/checkout.js"]');
    if (existing && existing.dataset.csFailed !== '1') {
      const cleanup = () => {
        existing.removeEventListener('load', onLoad);
        existing.removeEventListener('error', onErr);
      };
      const onLoad = () => {
        cleanup();
        if (window.Razorpay) resolve(window.Razorpay);
        else {
          razorpayScriptPromise = null;
          reject(new Error('Razorpay SDK unavailable after load'));
        }
      };
      const onErr = () => {
        cleanup();
        existing.dataset.csFailed = '1';
        razorpayScriptPromise = null;
        reject(new Error('Failed to load Razorpay Checkout'));
      };
      existing.addEventListener('load', onLoad);
      existing.addEventListener('error', onErr);
      // Fallback if preloaded script already finished failing or loading before listener attached
      setTimeout(() => {
        if (window.Razorpay) {
          onLoad();
        } else if (!existing.async || document.readyState === 'complete') {
          existing.dataset.csFailed = '1';
          existing.remove();
          razorpayScriptPromise = null;
          loadRazorpayCheckoutScript().then(resolve, reject);
        }
      }, 1200);
      return;
    }
    if (existing) existing.remove();
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) resolve(window.Razorpay);
      else {
        razorpayScriptPromise = null;
        reject(new Error('Razorpay SDK unavailable after load'));
      }
    };
    script.onerror = () => {
      script.dataset.csFailed = '1';
      razorpayScriptPromise = null;
      reject(new Error('Failed to load Razorpay Checkout SDK'));
    };
    document.head.appendChild(script);
  });

  return razorpayScriptPromise;
}

export function getSavedUnlockToken(templateId) {
  try {
    const map = JSON.parse(sessionStorage.getItem(UNLOCK_STORAGE_KEY) || '{}');
    return map[templateId] || null;
  } catch {
    return null;
  }
}

export function saveUnlockToken(templateId, token) {
  if (!templateId || !token) return;
  try {
    const map = JSON.parse(sessionStorage.getItem(UNLOCK_STORAGE_KEY) || '{}');
    map[templateId] = token;
    sessionStorage.setItem(UNLOCK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function clearUnlockToken(templateId) {
  try {
    const map = JSON.parse(sessionStorage.getItem(UNLOCK_STORAGE_KEY) || '{}');
    delete map[templateId];
    sessionStorage.setItem(UNLOCK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getPendingCoupon() {
  try {
    return (sessionStorage.getItem(PENDING_COUPON_KEY) || '').trim().toUpperCase();
  } catch {
    return '';
  }
}

export function setPendingCoupon(code) {
  try {
    const clean = String(code || '').trim().toUpperCase();
    if (clean) sessionStorage.setItem(PENDING_COUPON_KEY, clean);
    else sessionStorage.removeItem(PENDING_COUPON_KEY);
  } catch {
    // ignore
  }
}

export function getSavedPlusToken() {
  try {
    return localStorage.getItem(PLUS_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlusToken(token) {
  try {
    if (token) localStorage.setItem(PLUS_TOKEN_KEY, String(token));
  } catch {
    // ignore
  }
}

export function clearPlusToken() {
  try {
    localStorage.removeItem(PLUS_TOKEN_KEY);
  } catch {
    // ignore
  }
}

export async function fetchPlusPlans() {
  const res = await fetch(buildApiUrl('/api/plus/plans'));
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to load Plus plans');
  }
  return json;
}

export async function fetchPlusStatus(lookup = {}) {
  try {
    const res = await fetch(buildApiUrl('/api/plus/status'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
        ...(getSavedPlusToken() ? { 'x-plus-token': getSavedPlusToken() } : {})
      },
      body: JSON.stringify({
        ...lookup,
        plusToken: lookup.plusToken || getSavedPlusToken()
      })
    });
    const json = await res.json();
    if (json?.plusToken) savePlusToken(json.plusToken);
    return json;
  } catch {
    return { active: false };
  }
}

export async function createPlusOrder(payload) {
  const res = await fetch(buildApiUrl('/api/plus/create-order'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Unable to start Plus payment');
  }
  return json;
}

export async function fetchPaymentConfig() {
  try {
    const res = await fetch(buildApiUrl('/api/payments/config'));
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchPaymentQuote(templateId, couponCode = '', extra = {}) {
  const plusToken = extra.plusToken || getSavedPlusToken();
  const res = await fetch(buildApiUrl('/api/payments/quote'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(plusToken ? { 'x-plus-token': plusToken } : {})
    },
    body: JSON.stringify({ templateId, couponCode, ...extra, plusToken })
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to compute price quote');
  }
  return json;
}

export async function fetchCartQuote(items = [], couponCode = '') {
  const plusToken = getSavedPlusToken();
  const res = await fetch(buildApiUrl('/api/payments/quote'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(plusToken ? { 'x-plus-token': plusToken } : {})
    },
    body: JSON.stringify({
      items: items.map((i) => ({
        cartItemId: i.cartItemId,
        templateId: i.templateId,
        recipientName: i.recipientName
      })),
      couponCode,
      plusToken
    })
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to compute cart quote');
  }
  return json;
}

/**
 * Computes display pricing (sale price, MRP strikethrough, % off) from payment config.
 */
export function getTemplatePricingDisplay(templateId, paymentConfig) {
  if (paymentConfig && !paymentConfig.paywallEnabled) {
    return { salePrice: 0, mrp: 0, offPercent: 0, isFree: true, label: 'Free' };
  }
  if (paymentConfig && (paymentConfig.freeTemplates || []).includes(templateId)) {
    return { salePrice: 0, mrp: 0, offPercent: 0, isFree: true, label: 'Free' };
  }
  const fallbackMap = {
    real_3d_museum: 199,
    our_museum: 149,
    ever_tide: 149,
    wedding_invite: 149,
    nikah_invite: 169,
    nikah_envelope: 50,
    long_romance: 129,
    'paigaam-bloom-birthday': 129,
    kintsugi_apology: 99,
    handmade_birthday: 99,
    bloom_reveal: 79,
    sorry: 79,
    chai_sorry: 19,
    kitten_wish: 49,
    kitten_sorry: 49
  };
  const configured = paymentConfig?.templatePrices?.[templateId];
  const salePrice = Number(configured !== undefined ? configured : (paymentConfig?.defaultPriceInr ?? fallbackMap[templateId] ?? 99));
  if (salePrice <= 0) {
    return { salePrice: 0, mrp: 0, offPercent: 0, isFree: true, label: 'Free' };
  }
  const mult = Number(paymentConfig?.mrpMultiplier || 2.5);
  const mrp = Math.max(salePrice + 50, Math.round((salePrice * mult) / 10) * 10 - 1);
  const offPercent = Math.round(((mrp - salePrice) / mrp) * 100);
  return { salePrice, mrp, offPercent, isFree: false, label: `₹${salePrice}` };
}

export async function createPaymentOrder(payload) {
  const plusToken = payload.plusToken || getSavedPlusToken();
  const res = await fetch(buildApiUrl('/api/payments/create-order'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(plusToken ? { 'x-plus-token': plusToken } : {})
    },
    body: JSON.stringify({ ...payload, plusToken })
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Unable to create Razorpay order');
  }
  if (json.plusToken) savePlusToken(json.plusToken);
  return json;
}

export async function verifyPaymentOrder(payload) {
  const res = await fetch(buildApiUrl('/api/payments/verify'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Payment verification failed');
  }
  if (json.plusToken) savePlusToken(json.plusToken);
  return json;
}

export async function checkUpiOrderStatus(orderId) {
  const res = await fetch(buildApiUrl(`/api/payments/upi-status/${encodeURIComponent(orderId)}`), {
    headers: {
      ...getAuthHeaders()
    },
    cache: 'no-store'
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Unable to verify UPI payment status');
  }
  if (json.plusToken) savePlusToken(json.plusToken);
  return json;
}

/**
 * Opens hosted UPI Gateway payment URL in a new tab/window and polls until paid or cancelled.
 * @returns {{ stop: () => void, checkNow: () => Promise<void> }}
 */
export function startUpiGatewayPolling(orderId, { onPaid, onStatus, onError } = {}) {
  let stopped = false;
  let attempts = 0;
  const maxAttempts = 144; // ~6 minutes @ 2.5s
  let timer = null;

  async function pollOnce() {
    if (stopped) return;
    attempts++;
    try {
      const res = await checkUpiOrderStatus(orderId);
      if (stopped) return;
      if (res.paid && res.unlockToken) {
        stop();
        onPaid?.(res);
        return;
      }
      if (res.status === 'expired' || res.status === 'failed') {
        stop();
        onError?.(new Error(`UPI payment ${res.status}. Please try again.`));
        return;
      }
      onStatus?.(res.status || 'pending');
    } catch (err) {
      // Keep polling on transient errors unless attempts exhausted
      if (attempts >= maxAttempts) {
        stop();
        onError?.(err);
        return;
      }
    }
    if (!stopped && attempts < maxAttempts) {
      timer = setTimeout(pollOnce, 2500);
    } else if (!stopped) {
      stop();
      onError?.(new Error('UPI payment verification timed out. If you paid, click "Check Status".'));
    }
  }

  function stop() {
    stopped = true;
    if (timer) clearTimeout(timer);
    timer = null;
  }

  timer = setTimeout(pollOnce, 2000);
  return { stop, checkNow: pollOnce };
}

export function reportPaymentFailure(payload) {
  fetch(buildApiUrl('/api/payments/failed'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

// ============================================================================
// Developer Dashboard Admin API Client
// ============================================================================

export function getAdminSessionToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminSessionToken(token) {
  try {
    if (token) sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
    else sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

async function adminFetch(path, options = {}) {
  const token = getAdminSessionToken();
  const res = await fetch(buildApiUrl(path), {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-admin-token': token,
      ...(options.headers || {})
    }
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    setAdminSessionToken('');
    throw Object.assign(new Error(json.error || 'Session expired'), { status: 401 });
  }
  if (!res.ok || !json.success) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json;
}

export async function adminLogin(passcode) {
  const res = await fetch(buildApiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success || !json.token) {
    throw new Error(json.error || 'Invalid developer passcode');
  }
  setAdminSessionToken(json.token);
  return json.token;
}

export const fetchAdminDashboard = () => adminFetch('/api/admin/dashboard');

export const probeAdminGateways = () => adminFetch('/api/admin/analytics/probe');

export const updateAdminConfig = (patch) =>
  adminFetch('/api/admin/config', { method: 'PUT', body: JSON.stringify(patch) });

export const upsertAdminCoupon = (coupon) =>
  adminFetch('/api/admin/coupons', { method: 'POST', body: JSON.stringify(coupon) });

export const deleteAdminCoupon = (code) =>
  adminFetch(`/api/admin/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' });

export const syncAdminPayment = (orderId) =>
  adminFetch(`/api/admin/payments/${encodeURIComponent(orderId)}/sync`, { method: 'POST' });

export const captureAdminPayment = (orderId) =>
  adminFetch(`/api/admin/payments/${encodeURIComponent(orderId)}/capture`, { method: 'POST' });

export const refundAdminPayment = (orderId, amountInr, reason) =>
  adminFetch(`/api/admin/payments/${encodeURIComponent(orderId)}/refund`, {
    method: 'POST',
    body: JSON.stringify({ amountInr, reason })
  });

export const overrideAdminOrder = (orderId, action) =>
  adminFetch(`/api/admin/payments/${encodeURIComponent(orderId)}/override`, {
    method: 'POST',
    body: JSON.stringify({ action })
  });

export const toggleAdminSiteAccess = (slug, revoked) =>
  adminFetch(`/api/admin/sites/${encodeURIComponent(slug)}/access`, {
    method: 'POST',
    body: JSON.stringify({ revoked })
  });

export const deleteAdminSite = (slug) =>
  adminFetch(`/api/admin/sites/${encodeURIComponent(slug)}`, { method: 'DELETE' });

export const deleteAdminMedia = (mediaId) =>
  adminFetch(`/api/admin/media/${encodeURIComponent(mediaId)}`, { method: 'DELETE' });
