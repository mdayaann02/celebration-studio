/**
 * @file src/studio/components/toastBanner.js
 * @description Reusable non-blocking studio toast notification controller subscribed to studioStore and errorService.
 */

import confetti from 'canvas-confetti';
import { studioStore } from '../../state/studioStore.js';
import { onAppError } from '../../services/errorService.js';
import { renderStudioIcons } from '../icons.js';

/**
 * Mounts toast behavior on `#studioFloatingToast` and bridges store/error notifications.
 * @param {HTMLElement} toastEl
 * @returns {() => void} cleanup
 */
export function mountToastBanner(toastEl) {
  if (!toastEl) return () => {};

  let hideTimer = null;

  function show(toast) {
    if (!toast) return;
    const titleEl = toastEl.querySelector('#toastTitle');
    const subEl = toastEl.querySelector('#toastSubtitle');
    const iconEl = toastEl.querySelector('.toast-status-icon');

    if (titleEl) titleEl.textContent = toast.title || 'Done';
    if (subEl) subEl.textContent = toast.subtitle || '';

    const isError = toast.type === 'error';
    if (iconEl) {
      iconEl.setAttribute('data-lucide', isError ? 'alert-circle' : 'check-circle-2');
      iconEl.style.color = isError ? '#ef4444' : '#10b981';
      renderStudioIcons(toastEl);
    }

    toastEl.classList.toggle('is-error', isError);
    toastEl.classList.add('visible');

    if (!isError) {
      if (navigator.vibrate) navigator.vibrate([20, 30]);
      if (toast.confetti !== false) {
        confetti({
          particleCount: 45,
          spread: 70,
          origin: { y: 0.15 },
          colors: ['#f43f5e', '#fbbf24', '#10b981', '#38bdf8']
        });
      }
    }

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, isError ? 4200 : 2800);
  }

  const unsubStore = studioStore.subscribe((state, _prev, changed) => {
    if (changed.has('toast') && state.toast) {
      show(state.toast);
    }
  });

  const unsubError = onAppError((err) => {
    show({
      type: 'error',
      title: 'Action Could Not Complete',
      subtitle: err.message
    });
  });

  return () => {
    if (hideTimer) clearTimeout(hideTimer);
    unsubStore();
    unsubError();
  };
}
