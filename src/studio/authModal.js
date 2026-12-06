/**
 * @file src/studio/authModal.js
 * @description Nocturne + Acid-Lime User Authentication (Email/Password + Google Sign-In) & My Celebrations Modal.
 */

import { CLIENT_ENV } from '../config/env.js';
import {
  getAuthState,
  loadAuthConfig,
  registerWithEmail,
  loginWithEmail,
  loginWithGoogleCredential,
  fetchMyAccount,
  logoutUser
} from '../services/authService.js';
import { renderStudioIcons } from './icons.js';

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

let gsiPromise = null;
function loadGoogleGsiScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Browser required'));
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (gsiPromise) return gsiPromise;
  gsiPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.onload = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error('Google Sign-In failed to load')));
    s.onerror = () => reject(new Error('Failed to load Google Sign-In SDK'));
    document.head.appendChild(s);
  });
  return gsiPromise;
}

export function formatAuthNavLabel(user) {
  if (!user) return 'Sign In';
  const first = String(user.name || user.email || 'Account').trim().split(/\s+/)[0].slice(0, 12);
  return first || 'Account';
}

export function openAuthModal(initialMode = 'login') {
  document.getElementById('csAuthModalOverlay')?.remove();

  let mode = initialMode === 'register' ? 'register' : 'login';
  const overlay = document.createElement('div');
  overlay.id = 'csAuthModalOverlay';
  overlay.className = 'cs-pay-overlay';

  function close() {
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
  }
  function onKeyDown(e) {
    if (e.key === 'Escape') close();
  }
  document.addEventListener('keydown', onKeyDown);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  async function paint() {
    const cfg = await loadAuthConfig();
    const { user, sites, orders } = getAuthState();

    if (user) {
      overlay.innerHTML = `
        <div class="cs-pay-card" role="dialog" aria-modal="true" aria-label="Your Account" style="max-width:480px;">
          <div class="cs-pay-header">
            <div style="display:flex; align-items:center; gap:12px;">
              ${user.avatarUrl
                ? `<img src="${esc(user.avatarUrl)}" alt="${esc(user.name)}" style="width:42px; height:42px; border-radius:999px; object-fit:cover; border:2px solid #d9ff4a;" />`
                : `<div style="width:42px; height:42px; border-radius:999px; background:#d9ff4a; color:#0e0e0c; display:grid; place-items:center; font-weight:800; font-size:17px;">${esc((user.name || 'C')[0].toUpperCase())}</div>`}
              <div>
                <div style="font-weight:800; font-size:16px; color:#fff;">${esc(user.name)}</div>
                <div style="font-size:12px; color:rgba(246,241,230,0.65);">${esc(user.email)} · ${user.provider === 'google' ? 'Google Account' : 'Email Account'}</div>
              </div>
            </div>
            <button type="button" class="cs-pay-close" id="btnCloseAuthModal" aria-label="Close"><i data-lucide="x"></i></button>
          </div>

          <div style="margin:16px 0 10px; font-size:12.5px; font-weight:800; color:#d9ff4a; text-transform:uppercase; letter-spacing:0.06em;">
            My Saved Celebration Links (${sites.length})
          </div>
          <div id="authSitesList" style="max-height:220px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; margin-bottom:16px;">
            ${sites.length === 0
              ? `<div style="padding:14px; border-radius:12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); font-size:13px; color:rgba(246,241,230,0.65);">No published celebration links under this account yet. Create &amp; publish a link while signed in to save it here!</div>`
              : sites.map((s) => {
                  const full = `${CLIENT_ENV.publicSiteUrl}/s/${s.slug}`;
                  return `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border-radius:12px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1);">
                      <div style="min-width:0;">
                        <div style="font-weight:700; font-size:13.5px; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">For ${esc(s.recipientName)}</div>
                        <div style="font-size:11.5px; color:rgba(246,241,230,0.6);">/s/${esc(s.slug)} · ${esc(s.paymentStatus)}</div>
                      </div>
                      <div style="display:flex; gap:6px; flex-shrink:0;">
                        <a href="${esc(full)}" target="_blank" rel="noopener" style="padding:6px 10px; border-radius:8px; background:rgba(217,255,74,0.14); color:#d9ff4a; font-size:12px; font-weight:700; text-decoration:none;">Open</a>
                      </div>
                    </div>
                  `;
                }).join('')}
          </div>

          ${orders.length ? `
            <div style="margin-bottom:14px; font-size:12px; color:rgba(246,241,230,0.6);">
              Recent Orders: ${orders.length} recorded
            </div>
          ` : ''}

          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" id="btnAuthLogout" style="padding:10px 16px; border-radius:12px; border:1px solid rgba(251,113,133,0.4); background:rgba(251,113,133,0.12); color:#fb7185; font-weight:700; cursor:pointer; font-size:13px;">Sign Out</button>
          </div>
        </div>
      `;
      renderStudioIcons(overlay);
      overlay.querySelector('#btnCloseAuthModal')?.addEventListener('click', close);
      overlay.querySelector('#btnAuthLogout')?.addEventListener('click', () => {
        logoutUser();
        paint();
      });
      return;
    }

    const isReg = mode === 'register';
    overlay.innerHTML = `
      <div class="cs-pay-card" role="dialog" aria-modal="true" aria-labelledby="csAuthTitle" style="max-width:440px;">
        <div class="cs-pay-header">
          <div class="cs-pay-brand">
            <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" />
          </div>
          <button type="button" class="cs-pay-close" id="btnCloseAuthModal" aria-label="Close">
            <i data-lucide="x"></i>
          </button>
        </div>

        <h2 id="csAuthTitle" style="margin:0 0 6px; font-family:'Fraunces',Georgia,serif; font-size:24px; font-weight:800;">
          ${isReg ? 'Create your account' : 'Welcome back'}
        </h2>
        <p style="margin:0 0 16px; font-size:13px; color:rgba(246,241,230,0.7); line-height:1.45;">
          Save your celebration links, track receipts, and manage creations from any device.
        </p>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:16px; background:rgba(255,255,255,0.05); padding:4px; border-radius:12px;">
          <button type="button" id="tabAuthLogin" style="padding:8px; border-radius:9px; border:0; font-weight:700; font-size:13px; cursor:pointer; background:${!isReg ? '#d9ff4a' : 'transparent'}; color:${!isReg ? '#0e0e0c' : 'rgba(246,241,230,0.75)'};">Sign In</button>
          <button type="button" id="tabAuthReg" style="padding:8px; border-radius:9px; border:0; font-weight:700; font-size:13px; cursor:pointer; background:${isReg ? '#d9ff4a' : 'transparent'}; color:${isReg ? '#0e0e0c' : 'rgba(246,241,230,0.75)'};">Create Account</button>
        </div>

        <div id="googleBtnWrap" style="margin-bottom:14px;">
          ${cfg.googleEnabled && cfg.googleClientId
            ? `<div id="csGoogleBtnSlot" style="display:flex; justify-content:center; min-height:42px;"></div>`
            : `<button type="button" disabled style="width:100%; padding:10px 14px; border-radius:12px; border:1px solid rgba(255,255,255,0.14); background:rgba(255,255,255,0.04); color:rgba(246,241,230,0.5); font-size:13px; font-weight:600; cursor:not-allowed;">Continue with Google (Add Google Client ID in Dev Console)</button>`}
        </div>

        <div style="display:flex; align-items:center; gap:10px; margin:12px 0; font-size:11.5px; color:rgba(246,241,230,0.45); text-transform:uppercase; letter-spacing:0.08em;">
          <span style="flex:1; height:1px; background:rgba(255,255,255,0.12);"></span>
          <span>or with email</span>
          <span style="flex:1; height:1px; background:rgba(255,255,255,0.12);"></span>
        </div>

        <form id="csAuthForm">
          ${isReg ? `
            <div class="cs-pay-field">
              <label for="authNameInp">Full Name</label>
              <input type="text" id="authNameInp" class="cs-pay-input" placeholder="e.g. Ayaan" required minlength="2" />
            </div>
          ` : ''}
          <div class="cs-pay-field">
            <label for="authEmailInp">Email Address</label>
            <input type="email" id="authEmailInp" class="cs-pay-input" placeholder="you@example.com" required autocomplete="email" />
          </div>
          <div class="cs-pay-field">
            <label for="authPassInp">Password</label>
            <input type="password" id="authPassInp" class="cs-pay-input" placeholder="Minimum 6 characters" required minlength="6" autocomplete="${isReg ? 'new-password' : 'current-password'}" />
          </div>

          <div class="cs-pay-status" id="authStatusMsg" style="display:none;"></div>

          <button type="submit" class="cs-btn-lime-pop cs-pay-submit" id="btnAuthSubmit" style="margin-top:8px;">
            <span>${isReg ? 'Create Account' : 'Sign In'}</span>
          </button>
        </form>
      </div>
    `;
    renderStudioIcons(overlay);

    overlay.querySelector('#btnCloseAuthModal')?.addEventListener('click', close);
    overlay.querySelector('#tabAuthLogin')?.addEventListener('click', () => { mode = 'login'; paint(); });
    overlay.querySelector('#tabAuthReg')?.addEventListener('click', () => { mode = 'register'; paint(); });

    const statusEl = overlay.querySelector('#authStatusMsg');
    const showErr = (msg) => {
      if (!statusEl) return;
      statusEl.style.display = 'block';
      statusEl.classList.add('is-error');
      statusEl.textContent = msg;
    };

    if (cfg.googleEnabled && cfg.googleClientId) {
      const slot = overlay.querySelector('#csGoogleBtnSlot');
      loadGoogleGsiScript()
        .then((gsi) => {
          if (!slot || !document.contains(slot)) return;
          gsi.initialize({
            client_id: cfg.googleClientId,
            callback: async (response) => {
              try {
                await loginWithGoogleCredential(response.credential);
                await fetchMyAccount();
                paint();
              } catch (err) {
                showErr(err.message || 'Google Sign-In failed');
              }
            }
          });
          gsi.renderButton(slot, {
            theme: 'filled_black',
            size: 'large',
            shape: 'pill',
            text: isReg ? 'signup_with' : 'signin_with',
            width: 360
          });
        })
        .catch(() => {
          if (slot) slot.innerHTML = '<div style="font-size:12px; color:#fb7185;">Could not load Google Sign-In script.</div>';
        });
    }

    overlay.querySelector('#csAuthForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = overlay.querySelector('#btnAuthSubmit');
      if (btn) btn.disabled = true;
      try {
        const email = overlay.querySelector('#authEmailInp')?.value || '';
        const password = overlay.querySelector('#authPassInp')?.value || '';
        if (isReg) {
          const name = overlay.querySelector('#authNameInp')?.value || '';
          await registerWithEmail({ name, email, password });
        } else {
          await loginWithEmail({ email, password });
        }
        await fetchMyAccount();
        paint();
      } catch (err) {
        if (btn) btn.disabled = false;
        showErr(err.message || 'Authentication failed');
      }
    });
  }

  document.body.appendChild(overlay);
  if (getAuthState().token) {
    fetchMyAccount().then(() => { if (document.contains(overlay)) paint(); });
  }
  paint();
}
