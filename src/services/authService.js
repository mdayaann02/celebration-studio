/**
 * @file src/services/authService.js
 * @description Reactive client auth store for Email/Password login, Google Sign-In,
 * private media vault access tokens, and account-scoped cloud drafts sync.
 */

import { buildApiUrl } from '../config/env.js';
import { STORAGE_KEYS } from '../config/constants.js';

const TOKEN_KEY = 'cs_user_auth_token_v1';
const MEDIA_TOKEN_KEY = 'cs_user_media_token_v1';
const USER_KEY = 'cs_user_auth_profile_v1';
const PRIVATE_MEDIA_RE = /\/api\/media\/file\/([a-zA-Z0-9_-]+)\/([^?#"'\s]+)/;

let state = {
  user: null,
  token: '',
  mediaToken: '',
  googleEnabled: false,
  googleClientId: '',
  configLoaded: false,
  sites: [],
  orders: [],
  drafts: {},
  media: []
};

try {
  state.token = localStorage.getItem(TOKEN_KEY) || '';
  state.mediaToken = localStorage.getItem(MEDIA_TOKEN_KEY) || '';
  const cached = localStorage.getItem(USER_KEY);
  if (cached && state.token) state.user = JSON.parse(cached);
} catch {
  // ignore storage unavailability
}

const listeners = new Set();

function notify() {
  for (const fn of listeners) {
    try { fn(state); } catch { /* ignore */ }
  }
}

function hydrateCloudDraftsToStorage(userId, cloudDrafts) {
  if (!userId || !cloudDrafts || typeof cloudDrafts !== 'object' || typeof localStorage === 'undefined') return;
  try {
    const key = `${STORAGE_KEYS.drafts}_${userId}`;
    const existing = JSON.parse(localStorage.getItem(key) || '{}');
    const merged = { ...existing };
    for (const [tid, entry] of Object.entries(cloudDrafts)) {
      if (!entry?.data) continue;
      const localTs = existing[tid]?.updatedAt ? new Date(existing[tid].updatedAt).getTime() : 0;
      const cloudTs = entry.updatedAt ? new Date(entry.updatedAt).getTime() : 0;
      if (!existing[tid] || cloudTs >= localTs) {
        merged[tid] = entry;
      }
    }
    localStorage.setItem(key, JSON.stringify(merged));
  } catch {
    // ignore storage errors
  }
}

function saveSession(token, user, mediaToken = '') {
  state.token = token || '';
  state.user = user || null;
  if (mediaToken || !token) {
    state.mediaToken = mediaToken || '';
  }
  try {
    if (token && user) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      if (state.mediaToken) localStorage.setItem(MEDIA_TOKEN_KEY, state.mediaToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(MEDIA_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  } catch {
    // ignore storage errors
  }
  notify();
}

export function subscribeAuth(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getAuthState() {
  return state;
}

export function getAuthHeaders() {
  return state.token ? { Authorization: `Bearer ${state.token}` } : {};
}

export function resolveAuthorizedMediaUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
  const match = rawUrl.match(PRIVATE_MEDIA_RE);
  if (!match) return rawUrl;
  const cleanUrl = rawUrl.split('?')[0];
  const fullPath = buildApiUrl(cleanUrl);
  if (!state.mediaToken || !state.user?.id || match[1] !== state.user.id) {
    return rawUrl;
  }
  return `${fullPath}?ut=${encodeURIComponent(state.mediaToken)}`;
}

export function decorateAuthorizedMediaUrls(value) {
  if (typeof value === 'string') {
    return resolveAuthorizedMediaUrl(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => decorateAuthorizedMediaUrls(item));
  }
  if (value && typeof value === 'object') {
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      next[k] = decorateAuthorizedMediaUrls(v);
    }
    return next;
  }
  return value;
}

export function stripTransientMediaTokens(value) {
  if (typeof value === 'string') {
    const match = value.match(PRIVATE_MEDIA_RE);
    if (!match) return value;
    return `/api/media/file/${match[1]}/${match[2]}`;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripTransientMediaTokens(item));
  }
  if (value && typeof value === 'object') {
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      next[k] = stripTransientMediaTokens(v);
    }
    return next;
  }
  return value;
}

export async function loadAuthConfig(force = false) {
  if (state.configLoaded && !force) return state;
  try {
    const res = await fetch(buildApiUrl('/api/auth/config'));
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.success) {
      state.googleEnabled = Boolean(json.googleEnabled);
      state.googleClientId = json.googleClientId || '';
      state.configLoaded = true;
      notify();
    }
  } catch {
    // non-fatal
  }
  return state;
}

export async function initAuth() {
  loadAuthConfig();
  if (!state.token) return state;
  try {
    const res = await fetch(buildApiUrl('/api/auth/me'), {
      headers: getAuthHeaders()
    });
    if (res.status === 401) {
      saveSession('', null, '');
      return state;
    }
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.success && json.user) {
      state.user = json.user;
      state.mediaToken = json.mediaToken || state.mediaToken || '';
      state.sites = json.sites || [];
      state.orders = json.orders || [];
      state.drafts = json.drafts || {};
      hydrateCloudDraftsToStorage(json.user.id, json.drafts);
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(json.user));
        if (state.mediaToken) localStorage.setItem(MEDIA_TOKEN_KEY, state.mediaToken);
      } catch { /* ignore */ }
      notify();
    }
  } catch {
    // keep cached session on transient offline error
  }
  return state;
}

export async function registerWithEmail({ name, email, password }) {
  const res = await fetch(buildApiUrl('/api/auth/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Unable to create account');
  }
  saveSession(json.token, json.user, json.mediaToken || '');
  await fetchMyAccount();
  return json.user;
}

export async function loginWithEmail({ email, password }) {
  const res = await fetch(buildApiUrl('/api/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Invalid email or password');
  }
  saveSession(json.token, json.user, json.mediaToken || '');
  await fetchMyAccount();
  return json.user;
}

export async function loginWithGoogleCredential(credential) {
  const res = await fetch(buildApiUrl('/api/auth/google'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Google Sign-In verification failed');
  }
  saveSession(json.token, json.user, json.mediaToken || '');
  await fetchMyAccount();
  return json.user;
}

export async function fetchMyAccount() {
  if (!state.token) return null;
  const res = await fetch(buildApiUrl('/api/auth/me'), { headers: getAuthHeaders() });
  if (res.status === 401) {
    saveSession('', null, '');
    return null;
  }
  const json = await res.json().catch(() => ({}));
  if (res.ok && json.success) {
    state.user = json.user;
    state.mediaToken = json.mediaToken || state.mediaToken || '';
    state.sites = json.sites || [];
    state.orders = json.orders || [];
    state.drafts = json.drafts || {};
    hydrateCloudDraftsToStorage(json.user?.id, json.drafts);
    try {
      if (state.mediaToken) localStorage.setItem(MEDIA_TOKEN_KEY, state.mediaToken);
    } catch { /* ignore */ }
    notify();
    return json;
  }
  return null;
}

export async function saveUserDraftToCloud(templateId, data) {
  if (!state.token || !templateId || !data || typeof data !== 'object') return false;
  try {
    const cleanData = stripTransientMediaTokens(data);
    const res = await fetch(buildApiUrl(`/api/user/drafts/${encodeURIComponent(templateId)}`), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ data: cleanData })
    });
    if (res.ok) {
      const json = await res.json().catch(() => ({}));
      if (json?.draft) {
        state.drafts = { ...state.drafts, [templateId]: json.draft };
      }
      return true;
    }
  } catch {
    // non-fatal network fallback
  }
  return false;
}

export async function fetchUserMedia() {
  if (!state.token) return [];
  try {
    const res = await fetch(buildApiUrl('/api/user/media'), { headers: getAuthHeaders() });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.success) {
      state.media = json.items || [];
      notify();
      return state.media;
    }
  } catch {
    // non-fatal
  }
  return state.media;
}

export async function deleteUserMedia(mediaId) {
  if (!state.token || !mediaId) return false;
  const res = await fetch(buildApiUrl(`/api/user/media/${encodeURIComponent(mediaId)}`), {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Could not remove media item');
  }
  state.media = (state.media || []).filter((m) => m.id !== mediaId);
  notify();
  return true;
}

export function logoutUser() {
  state.sites = [];
  state.orders = [];
  state.drafts = {};
  state.media = [];
  try {
    localStorage.removeItem(STORAGE_KEYS.drafts);
    localStorage.removeItem(STORAGE_KEYS.published);
  } catch {
    // ignore storage errors
  }
  saveSession('', null, '');
}

export function formatAuthNavLabel(user) {
  if (!user) return 'Sign In';
  const first = String(user.name || user.email || 'Account').trim().split(/\s+/)[0].slice(0, 12);
  return first || 'Account';
}
