/**
 * @file src/services/authService.js
 * @description Reactive client auth store for Email/Password login, Google Sign-In, and My Celebrations sync.
 */

import { buildApiUrl } from '../config/env.js';

const TOKEN_KEY = 'cs_user_auth_token_v1';
const USER_KEY = 'cs_user_auth_profile_v1';

let state = {
  user: null,
  token: '',
  googleEnabled: false,
  googleClientId: '',
  configLoaded: false,
  sites: [],
  orders: []
};

try {
  state.token = localStorage.getItem(TOKEN_KEY) || '';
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

function saveSession(token, user) {
  state.token = token || '';
  state.user = user || null;
  try {
    if (token && user) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(TOKEN_KEY);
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
      saveSession('', null);
      return state;
    }
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.success && json.user) {
      state.user = json.user;
      state.sites = json.sites || [];
      state.orders = json.orders || [];
      try { localStorage.setItem(USER_KEY, JSON.stringify(json.user)); } catch { /* ignore */ }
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
  saveSession(json.token, json.user);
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
  saveSession(json.token, json.user);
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
  saveSession(json.token, json.user);
  return json.user;
}

export async function fetchMyAccount() {
  if (!state.token) return null;
  const res = await fetch(buildApiUrl('/api/auth/me'), { headers: getAuthHeaders() });
  if (res.status === 401) {
    saveSession('', null);
    return null;
  }
  const json = await res.json().catch(() => ({}));
  if (res.ok && json.success) {
    state.user = json.user;
    state.sites = json.sites || [];
    state.orders = json.orders || [];
    notify();
    return json;
  }
  return null;
}

export function logoutUser() {
  state.sites = [];
  state.orders = [];
  saveSession('', null);
}
