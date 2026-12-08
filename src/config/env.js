/**
 * @file src/config/env.js
 * @description Client-side environment configuration populated from Vite `import.meta.env`.
 * Centralizes all external URLs, WebSocket endpoints, and feature flags.
 */

const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

function stripTrailingSlash(url) {
  return typeof url === 'string' ? url.replace(/\/+$/, '') : '';
}

const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';

const isDirectHost = ['localhost', '127.0.0.1'].includes(currentHost) || /^\d+\.\d+\.\d+\.\d+$/.test(currentHost);
const defaultPublicSiteUrl = currentOrigin && !isDirectHost
  ? currentOrigin
  : 'https://celebration-studio.pages.dev';

const resolvedPublicSiteUrl = (currentOrigin.startsWith('https://') && !isDirectHost)
  ? currentOrigin
  : (metaEnv.VITE_PUBLIC_SITE_URL || defaultPublicSiteUrl);

const resolvedGaMeasurementId =
  metaEnv.VITE_GA_MEASUREMENT_ID ||
  (typeof document !== 'undefined'
    ? document.querySelector('meta[name="ga-measurement-id"]')?.getAttribute('content') || ''
    : '');

export const CLIENT_ENV = Object.freeze({
  apiBaseUrl: stripTrailingSlash(metaEnv.VITE_API_BASE_URL || ''),
  publicSiteUrl: stripTrailingSlash(resolvedPublicSiteUrl),
  gaMeasurementId: String(resolvedGaMeasurementId || '').trim(),
  cloudDirectUrl: stripTrailingSlash(metaEnv.VITE_CLOUD_DIRECT_URL || 'https://155.248.255.29.sslip.io'),
  wsFallbackUrl: metaEnv.VITE_WS_FALLBACK_URL || 'wss://155.248.255.29.sslip.io/ws',
  httpSyncFallbackUrl: metaEnv.VITE_HTTP_SYNC_FALLBACK_URL || 'https://155.248.255.29.sslip.io/api/museum/sync',
  directHosts: Object.freeze([
    '155.248.255.29',
    '155.248.255.29.sslip.io',
    'localhost',
    '127.0.0.1'
  ]),
  debug: metaEnv.VITE_ENABLE_DEBUG_LOGS === 'true' || Boolean(metaEnv.DEV)
});

/**
 * Builds an API endpoint URL respecting optional `VITE_API_BASE_URL`.
 * @param {string} path
 * @returns {string}
 */
export function buildApiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return CLIENT_ENV.apiBaseUrl ? `${CLIENT_ENV.apiBaseUrl}${cleanPath}` : cleanPath;
}
