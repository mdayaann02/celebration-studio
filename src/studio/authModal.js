/**
 * @file src/studio/authModal.js
 * @description User Authentication (Email/Password + Google Sign-In), Private Media Vault,
 * Cloud Drafts, and Login Gate helper (`requireUserAuth`).
 */

import '../style.css';
import './studioRedesign.css';
import './landingGenZ.css';
import { CLIENT_ENV, buildApiUrl } from '../config/env.js';
import {
  getAuthState,
  loadAuthConfig,
  registerWithEmail,
  loginWithEmail,
  loginWithGoogleCredential,
  fetchMyAccount,
  fetchUserMedia,
  deleteUserMedia,
  logoutUser,
  formatAuthNavLabel
} from '../services/authService.js';
export { formatAuthNavLabel };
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
    s.onload = () => {
      if (window.google?.accounts?.id) resolve(window.google.accounts.id);
      else {
        gsiPromise = null;
        reject(new Error('Google Sign-In failed to load'));
      }
    };
    s.onerror = () => {
      gsiPromise = null;
      s.remove();
      reject(new Error('Failed to load Google Sign-In SDK'));
    };
    document.head.appendChild(s);
  });
  return gsiPromise;
}

/**
 * Ensures the user is signed in before running `onSuccess(user)`.
 * If not authenticated, opens the Sign In / Create Account modal with `reason`
 * and seamlessly continues into `onSuccess(user)` as soon as authentication succeeds.
 */
export function requireUserAuth({ reason = '', mode = 'login', onSuccess, onCancel } = {}) {
  const { token, user } = getAuthState();
  if (token && user) {
    if (typeof onSuccess === 'function') onSuccess(user);
    return true;
  }
  openAuthModal({
    mode,
    reason: reason || 'Sign in to keep your photos, songs & website drafts safely saved to your private account.',
    onSuccess,
    onCancel
  });
  return false;
}

export function openAuthModal(optionsOrMode = 'login') {
  document.getElementById('csAuthModalOverlay')?.remove();

  const opts = typeof optionsOrMode === 'string' ? { mode: optionsOrMode } : (optionsOrMode || {});
  let mode = opts.mode === 'register' ? 'register' : 'login';
  const reason = opts.reason || '';
  const onSuccess = typeof opts.onSuccess === 'function' ? opts.onSuccess : null;
  const onCancel = typeof opts.onCancel === 'function' ? opts.onCancel : null;
  let completedAuth = false;

  const overlay = document.createElement('div');
  overlay.id = 'csAuthModalOverlay';
  overlay.className = 'cs-pay-overlay';

  function close(skipCancel = false) {
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
    if (!skipCancel && !completedAuth && onCancel) {
      onCancel();
    }
  }
  function onKeyDown(e) {
    if (e.key === 'Escape') close(false);
  }
  document.addEventListener('keydown', onKeyDown);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(false); });

  let vaultLoaded = false;

  async function paint() {
    const cfg = await loadAuthConfig();
    const { user, sites, orders, drafts, media } = getAuthState();

    if (user) {
      if (!vaultLoaded) {
        vaultLoaded = true;
        fetchUserMedia().then(() => {
          if (document.contains(overlay)) paint();
        });
      }

      const draftList = Object.values(drafts || {});
      const mediaList = Array.isArray(media) ? media : [];

      overlay.innerHTML = `
        <div class="cs-pay-card" role="dialog" aria-modal="true" aria-label="Your Account" style="max-width:520px;">
          <div class="cs-pay-header">
            <div style="display:flex; align-items:center; gap:12px;">
              ${user.avatarUrl
                ? `<img src="${esc(user.avatarUrl)}" alt="${esc(user.name)}" style="width:42px; height:42px; border-radius:999px; object-fit:cover; border:2px solid #1c1917;" />`
                : `<div style="width:42px; height:42px; border-radius:999px; background:#e4f38a; border:1.5px solid #1c1917; color:#1c1917; display:grid; place-items:center; font-weight:800; font-size:17px;">${esc((user.name || 'C')[0].toUpperCase())}</div>`}
              <div>
                <div style="font-weight:800; font-size:16px; color:#1c1917;">${esc(user.name)}</div>
                <div style="font-size:12px; color:#57534e;">${esc(user.email)} · ${user.provider === 'google' ? 'Google Account' : 'Email Account'}</div>
              </div>
            </div>
            <button type="button" class="cs-pay-close" id="btnCloseAuthModal" aria-label="Close"><i data-lucide="x"></i></button>
          </div>

          <div style="padding:10px 12px; border-radius:12px; background:#e9f4e4; border:1px solid rgba(43,103,72,0.25); color:#2b6748; font-size:12px; font-weight:600; margin-bottom:14px;">
            🔒 Private Account Vault — Only you and the developer can access your uploaded photos, songs, and drafts.
          </div>

          <div style="margin:12px 0 8px; font-size:12px; font-weight:800; color:#2b6748; text-transform:uppercase; letter-spacing:0.06em;">
            Saved Websites &amp; Drafts (${sites.length + draftList.length})
          </div>
          <div id="authSitesList" style="max-height:170px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
            ${sites.length === 0 && draftList.length === 0
              ? `<div style="padding:12px; border-radius:12px; background:#ffffff; border:1px solid rgba(28,25,23,0.1); font-size:12.5px; color:#57534e;">No saved websites or drafts yet. Start customizing any celebration theme to auto-save here!</div>`
              : `
                ${sites.map((s) => {
                  const full = `${CLIENT_ENV.publicSiteUrl}/s/${s.slug}`;
                  return `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border-radius:12px; background:#ffffff; border:1px solid rgba(28,25,23,0.1);">
                      <div style="min-width:0;">
                        <div style="font-weight:700; font-size:13px; color:#1c1917; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">For ${esc(s.recipientName)}</div>
                        <div style="font-size:11px; color:#78716c;">Published · /s/${esc(s.slug)} · ${esc(s.paymentStatus)}</div>
                      </div>
                      <div style="display:flex; gap:6px; flex-shrink:0;">
                        <a href="${esc(full)}" target="_blank" rel="noopener" style="padding:6px 10px; border-radius:8px; background:#e4f38a; border:1px solid #1c1917; color:#1c1917; font-size:11.5px; font-weight:700; text-decoration:none;">Open</a>
                      </div>
                    </div>
                  `;
                }).join('')}
                ${draftList.map((d) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border-radius:12px; background:#ffffff; border:1px solid rgba(28,25,23,0.1);">
                    <div style="min-width:0;">
                      <div style="font-weight:700; font-size:13px; color:#1c1917;">Draft: ${esc(d.data?.recipientName || d.templateId)}</div>
                      <div style="font-size:11px; color:#78716c;">${esc(d.templateId)} · Saved ${d.updatedAt ? new Date(d.updatedAt).toLocaleDateString() : ''}</div>
                    </div>
                    <a href="/?template=${encodeURIComponent(d.templateId)}&edit=true" style="padding:6px 10px; border-radius:8px; background:#faf7f2; border:1px solid rgba(28,25,23,0.18); color:#1c1917; font-size:11.5px; font-weight:700; text-decoration:none;">Resume Edit</a>
                  </div>
                `).join('')}
              `}
          </div>

          <div style="margin:12px 0 8px; font-size:12px; font-weight:800; color:#2b6748; text-transform:uppercase; letter-spacing:0.06em;">
            My Private Photos &amp; Songs (${mediaList.length})
          </div>
          <div style="max-height:175px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
            ${mediaList.length === 0
              ? `<div style="padding:12px; border-radius:12px; background:#ffffff; border:1px solid rgba(28,25,23,0.1); font-size:12.5px; color:#57534e;">Photos, songs &amp; videos you upload in the editor are stored privately here.</div>`
              : mediaList.map((m) => {
                  const previewUrl = buildApiUrl(m.signedUrl || m.url);
                  return `
                    <div style="display:flex; align-items:center; gap:10px; padding:8px 10px; border-radius:12px; background:#ffffff; border:1px solid rgba(28,25,23,0.1);">
                      ${m.kind === 'image'
                        ? `<img src="${esc(previewUrl)}" alt="${esc(m.originalName)}" style="width:40px; height:40px; border-radius:8px; object-fit:cover; flex-shrink:0;" />`
                        : `<div style="width:40px; height:40px; border-radius:8px; background:#f3ede3; display:grid; place-items:center; font-size:18px; flex-shrink:0;">${m.kind === 'audio' ? '🎵' : '🎬'}</div>`}
                      <div style="flex:1; min-width:0;">
                        <div style="font-size:12.5px; font-weight:700; color:#1c1917; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(m.originalName || m.filename)}</div>
                        <div style="font-size:11px; color:#78716c;">${esc(m.kind)} · ${(Number(m.size || 0) / 1024).toFixed(0)} KB</div>
                        ${m.kind === 'audio' ? `<audio controls src="${esc(previewUrl)}" style="width:100%; height:28px; margin-top:4px;"></audio>` : ''}
                      </div>
                      <button type="button" data-del-media="${esc(m.id)}" title="Delete from vault" style="padding:5px 9px; border-radius:8px; border:1px solid rgba(190,18,60,0.28); background:#ffe4e6; color:#be123c; font-size:11px; font-weight:700; cursor:pointer;">Delete</button>
                    </div>
                  `;
                }).join('')}
          </div>

          ${orders.length ? `
            <div style="margin-bottom:12px; font-size:12px; color:#57534e;">
              Recent Orders: ${orders.length} recorded
            </div>
          ` : ''}

          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" id="btnAuthLogout" style="padding:10px 16px; border-radius:12px; border:1px solid rgba(190,18,60,0.3); background:#ffe4e6; color:#be123c; font-weight:700; cursor:pointer; font-size:13px;">Sign Out</button>
          </div>
        </div>
      `;
      renderStudioIcons(overlay);
      overlay.querySelector('#btnCloseAuthModal')?.addEventListener('click', () => close(false));
      overlay.querySelector('#btnAuthLogout')?.addEventListener('click', () => {
        logoutUser();
        vaultLoaded = false;
        paint();
      });
      overlay.querySelectorAll('[data-del-media]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const mid = btn.getAttribute('data-del-media');
          if (!mid) return;
          btn.disabled = true;
          try {
            await deleteUserMedia(mid);
            paint();
          } catch {
            btn.disabled = false;
          }
        });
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

        <h2 id="csAuthTitle" style="margin:0 0 6px; font-family:'Fraunces',Georgia,serif; font-size:24px; font-weight:800; color:#1c1917;">
          ${isReg ? 'Create your account' : 'Sign in to continue'}
        </h2>
        <p style="margin:0 0 14px; font-size:13px; color:#57534e; line-height:1.45;">
          ${esc(reason || 'Save your uploaded photos, songs & custom celebration links privately under your account.')}
        </p>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:16px; background:#f3ede3; border:1px solid rgba(28,25,23,0.1); padding:4px; border-radius:12px;">
          <button type="button" id="tabAuthLogin" style="padding:8px; border-radius:9px; border:0; font-weight:700; font-size:13px; cursor:pointer; background:${!isReg ? '#1c1917' : 'transparent'}; color:${!isReg ? '#faf7f2' : '#57534e'};">Sign In</button>
          <button type="button" id="tabAuthReg" style="padding:8px; border-radius:9px; border:0; font-weight:700; font-size:13px; cursor:pointer; background:${isReg ? '#1c1917' : 'transparent'}; color:${isReg ? '#faf7f2' : '#57534e'};">Create Account</button>
        </div>

        <div id="googleBtnWrap" style="margin-bottom:14px;">
          ${cfg.googleEnabled && cfg.googleClientId
            ? `<div id="csGoogleBtnSlot" style="display:flex; justify-content:center; min-height:42px;"></div>`
            : `<button type="button" disabled style="width:100%; padding:10px 14px; border-radius:12px; border:1px solid rgba(28,25,23,0.12); background:#ffffff; color:#78716c; font-size:13px; font-weight:600; cursor:not-allowed;">Continue with Google (Configure Client ID in Dev Console)</button>`}
        </div>

        <div style="display:flex; align-items:center; gap:10px; margin:12px 0; font-size:11.5px; color:#78716c; text-transform:uppercase; letter-spacing:0.08em;">
          <span style="flex:1; height:1px; background:rgba(28,25,23,0.12);"></span>
          <span>or with email</span>
          <span style="flex:1; height:1px; background:rgba(28,25,23,0.12);"></span>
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
            <span>${isReg ? 'Create Account & Continue →' : 'Sign In & Continue →'}</span>
          </button>
        </form>
      </div>
    `;
    renderStudioIcons(overlay);

    overlay.querySelector('#btnCloseAuthModal')?.addEventListener('click', () => close(false));
    overlay.querySelector('#tabAuthLogin')?.addEventListener('click', () => { mode = 'login'; paint(); });
    overlay.querySelector('#tabAuthReg')?.addEventListener('click', () => { mode = 'register'; paint(); });

    const statusEl = overlay.querySelector('#authStatusMsg');
    const showErr = (msg) => {
      if (!statusEl) return;
      statusEl.style.display = 'block';
      statusEl.classList.add('is-error');
      statusEl.textContent = msg;
    };

    const finishSuccess = (loggedInUser) => {
      completedAuth = true;
      if (onSuccess) {
        close(true);
        onSuccess(loggedInUser);
      } else {
        paint();
      }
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
                const loggedInUser = await loginWithGoogleCredential(response.credential);
                finishSuccess(loggedInUser);
              } catch (err) {
                showErr(err.message || 'Google Sign-In failed');
              }
            }
          });
          gsi.renderButton(slot, {
            theme: 'outline',
            size: 'large',
            shape: 'pill',
            text: isReg ? 'signup_with' : 'signin_with',
            width: 360
          });
        })
        .catch(() => {
          if (slot) slot.innerHTML = '<div style="font-size:12px; color:#be123c;">Could not load Google Sign-In script.</div>';
        });
    }

    overlay.querySelector('#csAuthForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = overlay.querySelector('#btnAuthSubmit');
      if (btn) btn.disabled = true;
      try {
        const email = overlay.querySelector('#authEmailInp')?.value || '';
        const password = overlay.querySelector('#authPassInp')?.value || '';
        let loggedInUser = null;
        if (isReg) {
          const name = overlay.querySelector('#authNameInp')?.value || '';
          loggedInUser = await registerWithEmail({ name, email, password });
        } else {
          loggedInUser = await loginWithEmail({ email, password });
        }
        finishSuccess(loggedInUser);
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
