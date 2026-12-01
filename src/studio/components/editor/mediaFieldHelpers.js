/**
 * @file src/studio/components/editor/mediaFieldHelpers.js
 * @description Reusable HTML escaping, quick-pick preset chips, and single-file upload binding helpers.
 */

import { PRESET_IMAGES } from '../../../config/constants.js';
import { uploadFile } from '../../../services/mediaUploadService.js';
import { studioStore } from '../../../state/studioStore.js';

/**
 * Escapes double quotes and angle brackets for safe HTML attribute interpolation.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Escapes HTML text nodes safely.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Renders quick-pick preset photo chips for a card row.
 * @param {string} buttonClass
 * @param {number} index
 * @param {string} [prefix]
 * @param {number} [limit=4]
 * @returns {string}
 */
export function renderQuickPickChips(buttonClass, index, prefix = '', limit = 4) {
  const prefixAttr = prefix ? `data-prefix="${escapeAttr(prefix)}"` : '';
  return `
    <div class="bcard-presets-chips">
      <span class="preset-chip-label">Quick Pick:</span>
      ${PRESET_IMAGES.slice(0, limit).map((preset) => `
        <button type="button" class="${buttonClass}" ${prefixAttr} data-i="${index}" data-src="${preset.src}">
          <img src="${preset.src}" class="preset-chip-img" alt="${escapeAttr(preset.label)}" /> ${escapeText(preset.label)}
        </button>
      `).join('')}
    </div>
  `;
}

/**
 * Binds a file `<input>` element to upload via `uploadFile`, update target text input & thumbnail,
 * and surface non-blocking error toasts on failure.
 * @param {HTMLInputElement | null} fileInput
 * @param {object} options
 * @param {() => HTMLInputElement | null} options.getTargetInput
 * @param {() => HTMLImageElement | null} [options.getThumbImg]
 * @param {string} [options.loadingText='Uploading photo...']
 * @param {string} [options.fallbackValue='']
 * @param {(url: string, res: object) => void} [options.onSuccess]
 */
export function bindSingleFileUpload(fileInput, {
  getTargetInput,
  getThumbImg,
  loadingText = 'Uploading photo...',
  fallbackValue = '',
  onSuccess
}) {
  if (!fileInput) return;

  fileInput.addEventListener('change', async (event) => {
    const file = event.target?.files?.[0];
    if (!file) return;

    const targetInput = typeof getTargetInput === 'function' ? getTargetInput() : null;
    const thumbImg = typeof getThumbImg === 'function' ? getThumbImg() : null;
    const previousValue = targetInput ? targetInput.value : fallbackValue;

    if (targetInput) targetInput.value = loadingText;

    try {
      const res = await uploadFile(file);
      if (res?.success && res.url) {
        if (targetInput) targetInput.value = res.url;
        if (thumbImg) thumbImg.src = res.url;
        if (typeof onSuccess === 'function') onSuccess(res.url, res);
      } else {
        if (targetInput) targetInput.value = previousValue;
        studioStore.notify({
          type: 'error',
          title: 'Upload Failed',
          subtitle: res?.error || 'Could not upload file. Please try another file or paste a URL.'
        });
      }
    } catch (err) {
      if (targetInput) targetInput.value = previousValue;
      studioStore.notify({
        type: 'error',
        title: 'Upload Error',
        subtitle: err instanceof Error ? err.message : 'Unexpected upload error.'
      });
    }
  });
}
