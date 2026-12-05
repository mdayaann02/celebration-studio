/**
 * @file src/studio/components/previewPane.js
 * @description Live interactive preview pane controller with viewport switcher, mute toggle, and debounced cleanup.
 */

import { studioStore } from '../../state/studioStore.js';
import { renderViewerApp } from '../../viewer/viewerApp.js';
import { reportError } from '../../services/errorService.js';
import { renderStudioIcons } from '../icons.js';

/**
 * Attaches live preview lifecycle, viewport switching, and mute/reload controls.
 * @param {HTMLElement} root
 * @returns {{ scheduleUpdate: (immediate?: boolean) => void, flushIfNeeded: () => void, destroy: () => void }}
 */
export function mountPreviewPane(root) {
  const previewContainer = root.querySelector('#previewContainer');
  const btnPreviewMute = root.querySelector('#btnPreviewMute');
  const btnPreviewReload = root.querySelector('#btnPreviewReload');

  let previewDebounceTimer = null;
  let needsPreviewUpdate = true;
  let renderToken = 0;

  const loadingPill = root.querySelector('#previewLoadingPill');

  function setLoading(isLoading) {
    if (!loadingPill) return;
    loadingPill.hidden = !isLoading;
    loadingPill.classList.toggle('is-visible', isLoading);
  }

  function applyMuteState() {
    if (!previewContainer) return;
    const { previewMuted } = studioStore.getState();
    previewContainer.querySelectorAll('audio, video').forEach((media) => {
      media.muted = previewMuted;
    });
  }

  function cleanupPreviewDom() {
    if (!previewContainer) return;
    if (previewContainer._cleanup) {
      try { previewContainer._cleanup(); } catch { /* ignore */ }
      previewContainer._cleanup = null;
    }
    if (previewContainer._museumCleanup) {
      try { previewContainer._museumCleanup(); } catch { /* ignore */ }
      previewContainer._museumCleanup = null;
    }
    previewContainer.querySelectorAll('audio, video').forEach((media) => {
      try {
        media.pause();
        media.currentTime = 0;
      } catch {
        // ignore media reset error
      }
    });
    previewContainer.innerHTML = '';
  }

  async function renderPreview() {
    const { activeTemplateId, activeData } = studioStore.getState();
    const token = ++renderToken;
    try {
      setLoading(true);
      cleanupPreviewDom();
      await renderViewerApp(previewContainer, activeTemplateId, activeData);
      if (token !== renderToken) return;
      applyMuteState();
    } catch (err) {
      if (token === renderToken) reportError(err, 'previewPane.renderPreview');
    } finally {
      if (token === renderToken) {
        needsPreviewUpdate = false;
        setLoading(false);
      }
    }
  }

  function scheduleUpdate(immediate = false) {
    needsPreviewUpdate = true;
    if (previewDebounceTimer) clearTimeout(previewDebounceTimer);

    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 900;
    if (isMobile && studioStore.getState().currentMobileTab !== 'preview') {
      return;
    }

    if (immediate) {
      renderPreview();
    } else {
      previewDebounceTimer = setTimeout(renderPreview, 300);
    }
  }

  function flushIfNeeded() {
    if (needsPreviewUpdate) {
      renderPreview();
    }
  }

  root.querySelectorAll('.btn-viewport-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vp = btn.getAttribute('data-viewport');
      if (!vp) return;
      studioStore.setViewport(vp);
      root.querySelectorAll('.btn-viewport-toggle').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (previewContainer) {
        previewContainer.className = `preview-frame-container preview-viewport-${vp} neu-phone-chassis`;
      }
      if (navigator.vibrate) navigator.vibrate(10);
    });
  });

  btnPreviewMute?.addEventListener('click', () => {
    const nextMuted = !studioStore.getState().previewMuted;
    studioStore.setPreviewMuted(nextMuted);
    applyMuteState();
    btnPreviewMute.innerHTML = `<i data-lucide="${nextMuted ? 'volume-x' : 'volume-2'}"></i>`;
    renderStudioIcons(btnPreviewMute);
  });

  btnPreviewReload?.addEventListener('click', () => {
    if (navigator.vibrate) navigator.vibrate(15);
    renderPreview();
  });

  return {
    scheduleUpdate,
    flushIfNeeded,
    destroy: () => {
      if (previewDebounceTimer) clearTimeout(previewDebounceTimer);
      cleanupPreviewDom();
    }
  };
}
