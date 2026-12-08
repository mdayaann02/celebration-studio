/**
 * @file src/studio/shareModal.js
 * @description Share & Export modal UI using shareService for short links and WhatsApp message formatting.
 */

import confetti from 'canvas-confetti';
import { CLIENT_ENV } from '../config/env.js';
import { studioStore } from '../state/studioStore.js';
import {
  encodeSiteToUrl,
  publishSiteToServer,
  toWhatsAppSafeUrl,
  getOccasionWhatsAppMessage
} from '../services/shareService.js';
import { getSavedUnlockToken, clearUnlockToken } from '../services/paymentService.js';
import { resolveTemplateId } from '../../shared/templateAliases.js';
import { renderStudioIcons } from './icons.js';

export { toWhatsAppSafeUrl, getOccasionWhatsAppMessage };

const escHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/**
 * Opens the Share & Publish modal for the active template and data.
 * @param {string} templateId
 * @param {object} data
 */
export function openShareModal(templateId, data) {
  const existing = document.getElementById('shareModalOverlay');
  if (existing) existing.remove();

  const recipientName = data?.recipientName || 'Someone Special';
  const isLocked = Boolean(data?.enableCountdownLock && data?.eventDate);
  const dateStr = isLocked
    ? new Date(data.eventDate).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : '';

  const vercelBase = CLIENT_ENV.publicSiteUrl;
  const cloudBase = CLIENT_ENV.cloudDirectUrl;

  let activeRecipientUrl = vercelBase;
  let activeMakerUrl = `${vercelBase}?review=true`;
  let cloudDirectUrl = '';
  let vercelDirectUrl = '';

  const overlay = document.createElement('div');
  overlay.id = 'shareModalOverlay';
  overlay.className = 'share-modal-overlay neu-modal-overlay';
  overlay.innerHTML = `
    <div class="share-modal-card neu-raised-card">
      <div class="share-modal-header">
        <h3 class="share-modal-title">
          <i data-lucide="sparkles" style="color:var(--primary-accent);"></i>
          <span>Your Celebration Website is Ready!</span>
        </h3>
        <button class="btn-close-modal btn-neu-icon" id="btnCloseShareModal" aria-label="Close">
          <i data-lucide="x"></i>
        </button>
      </div>

      <div class="share-modal-body">
        <p class="share-info-text">
          ${['wedding_invite', 'wedding', 'shubh_weds', 'nikah_invite', 'nikah', 'royal_nikah', 'nikah_envelope', 'nikah-envelope', 'navy_nikah'].includes(templateId)
            ? `Share this invitation with your guests for <strong>${escHtml(recipientName)}</strong>.`
            : `Share this link with <strong>${escHtml(recipientName)}</strong>.`}
          ${isLocked ? `It is locked with a countdown until <strong>${escHtml(dateStr)}</strong>.` : 'It opens immediately with your music, photos &amp; animations.'}
        </p>

        <div style="display:flex; gap:8px; margin-bottom:14px; flex-wrap:wrap;">
          <button type="button" class="btn-link-tab active neu-tab-btn" id="tabVercelLink">
            <i data-lucide="zap" style="width:13px; height:13px;"></i>
            <span>Cloudflare HTTPS (Recommended)</span>
          </button>
          <button type="button" class="btn-link-tab neu-tab-btn" id="tabCloudLink">
            <i data-lucide="globe" style="width:13px; height:13px;"></i>
            <span>Cloud Sync (Instant Link)</span>
          </button>
        </div>

        <div class="share-link-group neu-inset-well" style="padding:14px 16px; border-radius:18px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
            <label class="share-link-label" style="margin-bottom:0;">
              Recipient Link <span id="lblLinkType" style="color:#10b981;">(Creating short link...)</span>
            </label>
            <span style="font-size:10px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.35); color:#10b981; padding:2px 8px; border-radius:10px; font-weight:700; white-space:nowrap;">
              WhatsApp Preview Ready
            </span>
          </div>

          <div class="share-input-row">
            <input type="text" class="share-url-input" readonly id="inpRecipientUrl" value="Generating short link..." />
            <button class="btn-copy-link neu-btn-primary" id="btnCopyRecipient">
              <i data-lucide="copy"></i>
              <span>Copy</span>
            </button>
          </div>

          <div class="share-sub-hint" id="shareSubHint" style="margin-top:8px; font-size:11.5px; color:#10b981; font-weight:600;">
            ✨ Guaranteed 100% clickable blue hyperlink in WhatsApp on all phones.
          </div>

          <div class="share-quick-actions" style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">
            <a href="#" target="_blank" rel="noopener noreferrer" class="btn-share-whatsapp" id="btnShareWhatsapp" style="background:#25D366; color:#fff; border:none; padding:12px 20px; border-radius:14px; font-size:13.5px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:8px; box-shadow: 4px 4px 14px rgba(37, 211, 102, 0.4), -2px -2px 8px rgba(255, 255, 255, 0.15); flex:1; justify-content:center; min-height:46px; text-decoration:none;">
              <i data-lucide="share-2"></i>
              <span>Share on WhatsApp</span>
            </a>
            <button type="button" id="btnCopyInviteMsg" class="btn-open-preview" style="display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:12px 16px; border-radius:14px; font-size:12.5px; font-weight:800; background:rgba(217,255,74,0.16); border:1.5px solid #d9ff4a; color:#d9ff4a; min-height:46px; cursor:pointer;">
              <i data-lucide="copy"></i>
              <span>Copy Message</span>
            </button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="btn-open-preview" id="linkOpenPreview" style="display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:12px 18px; border-radius:14px; font-size:13px; font-weight:700; background:linear-gradient(145deg, #f43f5e, #e11d48); color:#fff; text-decoration:none; min-height:46px; box-shadow: 4px 4px 14px rgba(244, 63, 94, 0.35), -2px -2px 8px rgba(255, 255, 255, 0.15);">
              <i data-lucide="external-link"></i>
              <span>Test Website</span>
            </a>
          </div>
        </div>

        <div class="share-link-group neu-inset-well" style="padding:14px 16px; border-radius:18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <label class="share-link-label" style="margin-bottom:0;">
              <i data-lucide="lock" style="width:12px; height:12px;"></i>
              <span>Creator Early Review (Bypasses Countdown)</span>
            </label>
            <a href="#" target="_blank" rel="noopener noreferrer" id="linkTestCreator" style="color:var(--primary-accent); font-size:11.5px; font-weight:700; text-decoration:none;">
              Open Creator View →
            </a>
          </div>
          <div class="share-input-row">
            <input type="text" class="share-url-input" readonly id="inpMakerUrl" value="Generating creator review link..." style="font-size:11.5px;" />
            <button class="btn-copy-link neu-btn-primary" id="btnCopyMaker" style="font-size:11px; padding:6px 14px;">
              <i data-lucide="copy"></i>
              <span>Copy</span>
            </button>
          </div>
          <div class="share-sub-hint" style="margin-top:8px; font-size:11.5px; color:var(--text-dim); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <span>Use this link to review your site before the countdown ends.</span>
            <button type="button" id="btnGenRandomPin" style="background:transparent; border:1px solid var(--border-subtle, rgba(255,255,255,0.2)); color:inherit; border-radius:8px; padding:3px 9px; font-size:11px; font-weight:600; cursor:pointer;">
              ${data?.passcode ? `PIN: ${escHtml(data.passcode)}` : 'Generate Optional PIN'}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  renderStudioIcons(overlay);

  const btnGenPin = overlay.querySelector('#btnGenRandomPin');
  btnGenPin?.addEventListener('click', () => {
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    data.passcode = pin;
    const curState = studioStore.getState();
    if (curState?.activeData) {
      studioStore.updateCelebrationData({ ...curState.activeData, passcode: pin });
    }
    btnGenPin.textContent = `PIN: ${pin}`;
    const pinEl = document.getElementById('edPasscode');
    if (pinEl) pinEl.value = pin;
    if (vercelDirectUrl || cloudDirectUrl) {
      studioStore.notify({
        type: 'info',
        title: `New PIN: ${pin}`,
        subtitle: 'Saved to editor. Publish again if you want this new PIN on a fresh link.'
      });
    }
    try { navigator.clipboard?.writeText(pin)?.catch?.(() => {}); } catch { /* ignore */ }
  });

  confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });

  const inpRecipient = overlay.querySelector('#inpRecipientUrl');
  const inpMaker = overlay.querySelector('#inpMakerUrl');
  const lblType = overlay.querySelector('#lblLinkType');
  const linkPreview = overlay.querySelector('#linkOpenPreview');
  const linkTestCreator = overlay.querySelector('#linkTestCreator');
  const btnShareWhatsapp = overlay.querySelector('#btnShareWhatsapp');
  const tabCloud = overlay.querySelector('#tabCloudLink');
  const tabVercel = overlay.querySelector('#tabVercelLink');

  function updateActiveUrls(recipientUrl, makerUrl) {
    activeRecipientUrl = recipientUrl;
    activeMakerUrl = makerUrl;

    if (inpRecipient) inpRecipient.value = activeRecipientUrl;
    if (inpMaker) inpMaker.value = activeMakerUrl;
    if (linkPreview) linkPreview.href = activeRecipientUrl;
    if (linkTestCreator) linkTestCreator.href = activeMakerUrl;

    const safeUrl = toWhatsAppSafeUrl(activeRecipientUrl);
    const shareMsg = getOccasionWhatsAppMessage(templateId, data, safeUrl);
    if (btnShareWhatsapp) {
      btnShareWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(shareMsg)}`;
    }
  }

  btnShareWhatsapp?.addEventListener('click', function () {
    const safeUrl = toWhatsAppSafeUrl(activeRecipientUrl);
    const shareMsg = getOccasionWhatsAppMessage(templateId, data, safeUrl);
    this.href = `https://wa.me/?text=${encodeURIComponent(shareMsg)}`;
  });

  const canonicalId = resolveTemplateId(templateId, templateId);
  const unlockToken = getSavedUnlockToken(canonicalId);

  publishSiteToServer(templateId, data, undefined, unlockToken).then((res) => {
    if (res?.paymentRequired) {
      clearUnlockToken(canonicalId);
      if (lblType) lblType.innerHTML = '(Payment required for permanent short link)';
      if (inpRecipient) inpRecipient.value = 'Unlock required — click below to complete checkout';
      if (linkPreview) {
        linkPreview.href = '#';
        linkPreview.textContent = 'Unlock & Pay';
        linkPreview.removeAttribute('target');
        linkPreview.onclick = async (ev) => {
          ev.preventDefault();
          closeModal();
          const { ensurePaidAndOpenShare } = await import('./paymentModal.js');
          ensurePaidAndOpenShare(templateId, data, (tid, siteData) => openShareModal(tid, siteData));
        };
      }
      return;
    }
    if (res?.slug) {
      if (Number(res.remainingSlots || 0) <= 0) {
        clearUnlockToken(canonicalId);
      }
      cloudDirectUrl = `${cloudBase}/s/${res.slug}`;
      vercelDirectUrl = `${vercelBase}/s/${res.slug}`;
      updateActiveUrls(vercelDirectUrl, `${vercelDirectUrl}?review=true`);
      if (lblType) lblType.innerHTML = '(Permanent Short-Link Active ✨)';
    } else {
      updateActiveUrls(encodeSiteToUrl(templateId, data, false), encodeSiteToUrl(templateId, data, true));
      if (lblType) lblType.innerHTML = '(Celebration Link Active ✓)';
    }
  }).catch(() => {
    updateActiveUrls(encodeSiteToUrl(templateId, data, false), encodeSiteToUrl(templateId, data, true));
    if (lblType) lblType.innerHTML = '(Celebration Link Active ✓)';
  });

  tabVercel?.addEventListener('click', () => {
    tabVercel.classList.add('active');
    tabCloud?.classList.remove('active');
    if (vercelDirectUrl) {
      updateActiveUrls(vercelDirectUrl, `${vercelDirectUrl}?review=true`);
    }
  });

  tabCloud?.addEventListener('click', () => {
    tabCloud.classList.add('active');
    tabVercel?.classList.remove('active');
    if (cloudDirectUrl) {
      updateActiveUrls(cloudDirectUrl, `${cloudDirectUrl}?review=true`);
    }
  });

  function closeModal() {
    document.removeEventListener('keydown', onKeyDown);
    const card = overlay.querySelector('.share-modal-card');
    if (card) {
      card.style.transition = 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)';
      card.style.transform = 'scale(0.95)';
      card.style.opacity = '0';
      overlay.style.transition = 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)';
      overlay.style.opacity = '0';
      setTimeout(() => overlay.remove(), 180);
    } else {
      overlay.remove();
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') closeModal();
  }
  document.addEventListener('keydown', onKeyDown);

  overlay.querySelector('#btnCloseShareModal')?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  function showSuccess(btnElem) {
    const origHtml = btnElem.innerHTML;
    btnElem.innerHTML = '<i data-lucide="check"></i> <span>Copied!</span>';
    btnElem.style.background = '#22c55e';
    btnElem.style.color = '#fff';
    renderStudioIcons(btnElem);

    confetti({ particleCount: 35, spread: 50, origin: { y: 0.6 } });

    setTimeout(() => {
      btnElem.innerHTML = origHtml;
      btnElem.style.background = '';
      btnElem.style.color = '';
      renderStudioIcons(btnElem);
    }, 2000);
  }

  function fallbackCopy(text, btnElem) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showSuccess(btnElem);
    } catch {
      studioStore.notify({
        type: 'error',
        title: 'Clipboard Unavailable',
        subtitle: 'Please select and copy the link manually from the input box.'
      });
    }
    document.body.removeChild(ta);
  }

  function copyText(inputElem, btnElem) {
    if (!inputElem) return;
    const text = inputElem.value;
    inputElem.select();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showSuccess(btnElem))
        .catch(() => fallbackCopy(text, btnElem));
    } else {
      fallbackCopy(text, btnElem);
    }
  }

  overlay.querySelector('#btnCopyRecipient')?.addEventListener('click', function () {
    copyText(overlay.querySelector('#inpRecipientUrl'), this);
  });
  overlay.querySelector('#btnCopyMaker')?.addEventListener('click', function () {
    copyText(overlay.querySelector('#inpMakerUrl'), this);
  });
  overlay.querySelector('#btnCopyInviteMsg')?.addEventListener('click', function () {
    const safeUrl = toWhatsAppSafeUrl(activeRecipientUrl);
    const shareMsg = getOccasionWhatsAppMessage(templateId, data, safeUrl);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareMsg).then(() => showSuccess(this)).catch(() => fallbackCopy(shareMsg, this));
    } else {
      fallbackCopy(shareMsg, this);
    }
  });
}
