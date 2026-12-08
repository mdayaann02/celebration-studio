/**
 * @file src/studio/components/launchLockPage.js
 * @description Front Launch Lock Page displayed to website visitors before 2nd January 2027.
 */

import confetti from 'canvas-confetti';
import '../launchLock.css';
import {
  LAUNCH_TARGET_MS,
  LAUNCH_DATE_LABEL,
  LAUNCH_PAGE_TITLE
} from '../../../shared/launchConfig.js';
import {
  adminLogin,
  getAdminSessionToken
} from '../../services/paymentService.js';
import { buildApiUrl } from '../../config/env.js';
import { scrollToTopInstant } from './landingShared.js';

const RELOCKED_STORAGE_KEY = 'cs_launch_relocked';
const WAITLIST_JOINED_KEY = 'cs_waitlist_joined';
let activeTimerId = null;

function formatWaitlistLabel(count) {
  if (!Number.isFinite(count) || count < 0) return 'Live waitlist open';
  if (count === 0) return 'Be the first to join';
  return `${count.toLocaleString('en-IN')} ${count === 1 ? 'person' : 'people'} waiting`;
}

export function clearLaunchLockTimer() {
  if (activeTimerId !== null) {
    window.clearInterval(activeTimerId);
    activeTimerId = null;
  }
}

export function hasOwnerLaunchBypass() {
  try {
    if (sessionStorage.getItem(RELOCKED_STORAGE_KEY) === '1') {
      return false;
    }
    return Boolean(getAdminSessionToken());
  } catch {
    return false;
  }
}

export function setOwnerLaunchRelocked(relocked) {
  try {
    if (relocked) {
      sessionStorage.setItem(RELOCKED_STORAGE_KEY, '1');
    } else {
      sessionStorage.removeItem(RELOCKED_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function removeOwnerPreviewBanner() {
  document.getElementById('csOwnerPreviewPill')?.remove();
}

export function mountOwnerPreviewBanner(onRelock) {
  removeOwnerPreviewBanner();
  const pill = document.createElement('div');
  pill.id = 'csOwnerPreviewPill';
  pill.className = 'cs-owner-preview-pill';
  pill.innerHTML = `
    <span>Pre-launch owner preview</span>
    <button type="button" id="btnRelockSite">Show lock page</button>
  `;
  document.body.appendChild(pill);
  pill.querySelector('#btnRelockSite')?.addEventListener('click', () => {
    setOwnerLaunchRelocked(true);
    removeOwnerPreviewBanner();
    onRelock?.();
  });
}

function pad2(val) {
  return String(Math.max(0, Math.floor(val))).padStart(2, '0');
}

function computeRemaining(targetMs) {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return { diff, days, hours, mins, secs };
}

export function renderLaunchLockPage(root, { onUnlock, onNavigate } = {}) {
  clearLaunchLockTimer();
  removeOwnerPreviewBanner();
  scrollToTopInstant();
  document.title = LAUNCH_PAGE_TITLE;

  const initial = computeRemaining(LAUNCH_TARGET_MS);

  root.innerHTML = `
    <div class="cs-launch-shell" id="csLaunchLockScreen">
      <div class="cs-launch-aura" aria-hidden="true">
        <div class="cs-launch-orb cs-launch-orb--one"></div>
        <div class="cs-launch-orb cs-launch-orb--two"></div>
      </div>

      <header class="cs-launch-topbar">
        <div class="cs-launch-brand">
          <img src="/images/brand/logo-square.png" alt="Celebration Studio" width="32" height="32" />
          <span>Celebration Studio</span>
        </div>
        <div class="cs-launch-date-tag">Release · 02 Jan 2027</div>
      </header>

      <main class="cs-launch-main">
        <section class="cs-launch-card" aria-labelledby="csLaunchHeading">
          <div class="cs-launch-pill">
            <span class="cs-launch-pill-dot" aria-hidden="true"></span>
            <span>Opening Soon · Private Lock</span>
          </div>

          <div class="cs-launch-seal" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="3" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <h1 class="cs-launch-title" id="csLaunchHeading">
            Launching on <em>${LAUNCH_DATE_LABEL}</em>
          </h1>

          <p class="cs-launch-subtitle">
            We are crafting something unforgettable. Celebration Studio is currently sealed while we put the final touches on our 2027 release of interactive 3D gift worlds, custom soundtracks, and digital keepsakes.
          </p>

          <div class="cs-launch-countdown" role="timer" aria-live="polite" aria-label="Countdown to launch on 2nd January 2027">
            <div class="cs-launch-unit">
              <span class="cs-launch-num" id="llDays">${pad2(initial.days)}</span>
              <span class="cs-launch-label">Days</span>
            </div>
            <div class="cs-launch-unit">
              <span class="cs-launch-num" id="llHours">${pad2(initial.hours)}</span>
              <span class="cs-launch-label">Hours</span>
            </div>
            <div class="cs-launch-unit">
              <span class="cs-launch-num" id="llMins">${pad2(initial.mins)}</span>
              <span class="cs-launch-label">Mins</span>
            </div>
            <div class="cs-launch-unit">
              <span class="cs-launch-num" id="llSecs">${pad2(initial.secs)}</span>
              <span class="cs-launch-label">Secs</span>
            </div>
          </div>

          <div class="cs-launch-schedule">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <span>Doors open Saturday, 2nd January 2027 at 12:00 AM IST</span>
          </div>

          <div class="cs-launch-offer">
            <span class="cs-launch-offer-badge">Launch Day Special · Limited Release</span>
            <p class="cs-launch-offer-text">
              <strong>50% OFF on every website on Launch Day</strong> — guaranteed lowest price from any site (starting from ₹29).
            </p>
          </div>

          <div class="cs-launch-waitlist" aria-label="Join launch waitlist">
            <div class="cs-launch-waitlist-head">
              <h2 class="cs-launch-waitlist-title">Join the Waitlist</h2>
              <span class="cs-launch-waitlist-count" id="llWaitlistCount">Live waitlist open</span>
            </div>
            <form class="cs-launch-waitlist-form" id="csWaitlistForm">
              <label class="sr-only" for="inpWaitlistContact">Email or WhatsApp number</label>
              <input
                type="text"
                id="inpWaitlistContact"
                class="cs-launch-input"
                placeholder="Email or WhatsApp number"
                autocomplete="email"
                required
              />
              <button type="submit" class="cs-launch-waitlist-btn" id="btnWaitlistSubmit">
                Join Waitlist · 50% OFF
              </button>
            </form>
            <p class="cs-launch-waitlist-feedback" id="llWaitlistFeedback" role="status" aria-live="polite">
              Get notified at launch with your 50% OFF early-bird unlock.
            </p>
          </div>

          <div class="cs-launch-features" aria-label="Upcoming highlights">
            <span class="cs-launch-chip">3D Interactive Rooms</span>
            <span class="cs-launch-chip">Custom Music &amp; Letters</span>
            <span class="cs-launch-chip">Midnight Countdown Locks</span>
            <span class="cs-launch-chip">One Shareable Link</span>
          </div>
        </section>
      </main>

      <footer class="cs-launch-footer">
        <span>&copy; 2026 Celebration Studio</span>
        <nav class="cs-launch-footer-links" aria-label="Legal and support">
          <a href="/about" data-ll-nav="/about">About</a>
          <a href="/terms" data-ll-nav="/terms">Terms</a>
          <a href="/privacy" data-ll-nav="/privacy">Privacy</a>
          <a href="/refunds" data-ll-nav="/refunds">Refunds</a>
          <a href="/contact" data-ll-nav="/contact">Contact</a>
        </nav>
        <button type="button" class="cs-launch-owner-btn" id="btnLaunchOwnerAccess">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
          </svg>
          <span>Owner Access</span>
        </button>
      </footer>
    </div>
  `;

  const elDays = root.querySelector('#llDays');
  const elHours = root.querySelector('#llHours');
  const elMins = root.querySelector('#llMins');
  const elSecs = root.querySelector('#llSecs');

  const updateTick = () => {
    const next = computeRemaining(LAUNCH_TARGET_MS);
    if (elDays) elDays.textContent = pad2(next.days);
    if (elHours) elHours.textContent = pad2(next.hours);
    if (elMins) elMins.textContent = pad2(next.mins);
    if (elSecs) elSecs.textContent = pad2(next.secs);

    if (next.diff <= 0) {
      clearLaunchLockTimer();
      try {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (!reduced) {
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
        }
      } catch {
        // ignore confetti failure
      }
      window.setTimeout(() => {
        onUnlock?.();
      }, 900);
    }
  };

  if (initial.diff <= 0) {
    onUnlock?.();
    return;
  }

  activeTimerId = window.setInterval(updateTick, 1000);

  root.querySelectorAll('[data-ll-nav]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const target = link.getAttribute('data-ll-nav');
      if (target && onNavigate) {
        clearLaunchLockTimer();
        onNavigate(target);
      }
    });
  });

  root.querySelector('#btnLaunchOwnerAccess')?.addEventListener('click', () => {
    openOwnerUnlockModal({
      onSuccess: () => {
        clearLaunchLockTimer();
        setOwnerLaunchRelocked(false);
        onUnlock?.();
      }
    });
  });

  // Load live waitlist count & wire waitlist signup
  const countEl = root.querySelector('#llWaitlistCount');
  const waitlistForm = root.querySelector('#csWaitlistForm');
  const contactInput = root.querySelector('#inpWaitlistContact');
  const waitlistBtn = root.querySelector('#btnWaitlistSubmit');
  const feedbackEl = root.querySelector('#llWaitlistFeedback');

  try {
    if (localStorage.getItem(WAITLIST_JOINED_KEY) === '1' && feedbackEl && waitlistBtn) {
      waitlistBtn.textContent = 'On Waitlist';
      feedbackEl.textContent = "You're on the waitlist! Your 50% OFF launch-day reminder is saved.";
      feedbackEl.classList.add('is-success');
    }
  } catch {
    // ignore storage errors
  }

  fetch(buildApiUrl('/api/waitlist'), { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data?.success && countEl) {
        countEl.textContent = formatWaitlistLabel(Number(data.count));
      }
    })
    .catch(() => {
      // keep default live waitlist badge
    });

  waitlistForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const contact = contactInput?.value?.trim() || '';
    if (!contact) return;

    if (feedbackEl) {
      feedbackEl.textContent = '';
      feedbackEl.classList.remove('is-error', 'is-success');
    }
    if (waitlistBtn) {
      waitlistBtn.disabled = true;
      waitlistBtn.textContent = 'Joining...';
    }

    try {
      const res = await fetch(buildApiUrl('/api/waitlist'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, note: 'launch-lock-page' })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Could not join waitlist. Please try again.');
      }

      if (countEl) {
        countEl.textContent = formatWaitlistLabel(Number(data.count));
      }
      if (feedbackEl) {
        feedbackEl.textContent = data.alreadyJoined
          ? "You're already on the waitlist! We'll alert you on Launch Day with 50% OFF."
          : "You're in! Watch for your Launch Day 50% OFF invite on 2nd Jan 2027.";
        feedbackEl.classList.add('is-success');
      }
      if (waitlistBtn) {
        waitlistBtn.textContent = 'Joined';
        waitlistBtn.disabled = false;
      }
      if (contactInput) contactInput.value = '';
      try {
        localStorage.setItem(WAITLIST_JOINED_KEY, '1');
      } catch {
        // ignore storage errors
      }
      if (!data.alreadyJoined) {
        try {
          const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
          if (!reduced) {
            confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } });
          }
        } catch {
          // ignore confetti errors
        }
      }
    } catch (err) {
      if (feedbackEl) {
        feedbackEl.textContent = err?.message || 'Enter a valid email or WhatsApp number.';
        feedbackEl.classList.add('is-error');
      }
      if (waitlistBtn) {
        waitlistBtn.disabled = false;
        waitlistBtn.textContent = 'Join Waitlist · 50% OFF';
      }
    }
  });
}

function openOwnerUnlockModal({ onSuccess }) {
  document.getElementById('csLaunchOwnerModal')?.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'csLaunchOwnerModal';
  backdrop.className = 'cs-launch-modal-backdrop';
  backdrop.innerHTML = `
    <div class="cs-launch-modal" role="dialog" aria-modal="true" aria-labelledby="csOwnerModalTitle">
      <div class="cs-launch-modal-head">
        <h2 id="csOwnerModalTitle">Owner Preview Access</h2>
        <button type="button" class="cs-launch-modal-close" id="btnCloseOwnerModal" aria-label="Close">×</button>
      </div>
      <p class="cs-launch-modal-desc">
        Enter your developer passcode to preview the unlocked website before 2nd January 2027.
      </p>
      <form id="csOwnerUnlockForm">
        <label class="cs-launch-input-label" for="inpOwnerPasscode">Developer Passcode</label>
        <input type="password" id="inpOwnerPasscode" class="cs-launch-input" placeholder="Enter developer passcode" required autocomplete="current-password" />
        <div class="cs-launch-error" id="csOwnerUnlockError" role="alert" aria-live="assertive"></div>
        <button type="submit" class="cs-launch-submit" id="btnOwnerUnlockSubmit">Unlock Website Preview</button>
      </form>
    </div>
  `;

  const close = () => {
    window.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') close();
  };

  window.addEventListener('keydown', onKeyDown);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#btnCloseOwnerModal')?.addEventListener('click', close);

  backdrop.querySelector('#csOwnerUnlockForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = backdrop.querySelector('#inpOwnerPasscode');
    const errEl = backdrop.querySelector('#csOwnerUnlockError');
    const submitBtn = backdrop.querySelector('#btnOwnerUnlockSubmit');
    const passcode = input?.value || '';

    if (errEl) errEl.textContent = '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Verifying...';
    }

    try {
      await adminLogin(passcode);
      close();
      onSuccess?.();
    } catch (err) {
      if (errEl) errEl.textContent = err?.message || 'Invalid developer passcode';
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Unlock Website Preview';
      }
      input?.focus();
    }
  });

  document.body.appendChild(backdrop);
  backdrop.querySelector('#inpOwnerPasscode')?.focus();
}
