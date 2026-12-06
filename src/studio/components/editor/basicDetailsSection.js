/**
 * @file src/studio/components/editor/basicDetailsSection.js
 * @description Renders and binds General Info, Theme Color Palette, and Countdown Gate sections.
 */

import { THEME_COLOR_PRESETS } from '../../../config/constants.js';
import { uploadFile } from '../../../services/mediaUploadService.js';
import { studioStore } from '../../../state/studioStore.js';
import { escapeAttr, bindSingleFileUpload } from './mediaFieldHelpers.js';

/**
 * Renders the Basic Details, Styling Palette, and Countdown Lock sections.
 * @param {object} data
 * @returns {string}
 */
export function renderBasicDetailsSections(data) {
  const countdownPhotos = (Array.isArray(data.countdownBackgroundImages) && data.countdownBackgroundImages.length > 0)
    ? data.countdownBackgroundImages
    : ['/images/couple/couple-01.webp', '/images/couple/couple-02.webp'];

  return `
    <!-- Section A: General Info -->
    <div class="editor-section" id="secBasicDetails">
      <div class="editor-section-header">
        <div class="section-title">
          <i data-lucide="sparkles"></i>
          <span>Basic Details</span>
        </div>
        <span class="section-collapse-arrow"><i data-lucide="chevron-down"></i></span>
      </div>
      <div class="editor-section-body">
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Recipient's Name</label>
            <input type="text" class="form-input" id="edRecipient" value="${escapeAttr(data.recipientName || '')}" placeholder="e.g. My Special One, Maa, Bhai, Sweetheart" />
          </div>
          <div class="form-group">
            <label class="form-label">Your Name (Creator)</label>
            <input type="text" class="form-input" id="edSender" value="${escapeAttr(data.senderName || '')}" placeholder="e.g. Yours Truly" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Hero Title</label>
          <input type="text" class="form-input" id="edHeroTitle" value="${escapeAttr(data.heroTitle || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label">Hero Subtitle</label>
          <input type="text" class="form-input" id="edHeroSubtitle" value="${escapeAttr(data.heroSubtitle || '')}" />
        </div>
      </div>
    </div>

    <!-- Section A2: Luxury Theme & Color Styling -->
    <div class="editor-section collapsed" id="secStyling">
      <div class="editor-section-header">
        <div class="section-title">
          <i data-lucide="palette"></i>
          <span>Luxury Styling & Theme Palette</span>
        </div>
        <span class="section-collapse-arrow"><i data-lucide="chevron-down"></i></span>
      </div>
      <div class="editor-section-body">
        <div class="editor-help-text" style="margin-bottom:12px;">
          Choose your celebration's signature accent color. Live updates reflect instantly across hearts, buttons, glows, and chapter rings!
        </div>
        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="btn-theme-swatch" id="btnThemeColorPicker" title="Tap to open pro color picker" style="background:${escapeAttr(data.primaryColor || '#d4235c')}; width:38px; height:38px; border-radius:50%; border:2px solid #fff; box-shadow:0 0 12px rgba(212,35,92,0.4); cursor:pointer; flex-shrink:0;"></button>
            <input type="text" class="form-input" id="edPrimaryColor" value="${escapeAttr(data.primaryColor || '')}" placeholder="Theme Default" style="width:130px; font-weight:700; font-family:monospace;" />
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span style="font-size:11px; color:#cbd5e1; font-weight:600;">1-Tap Presets:</span>
            ${THEME_COLOR_PRESETS.map((p) => `
              <button type="button" class="btn-color-preset" data-color="${p.color}" style="background:${p.color}; color:#fff; border:none; border-radius:12px; padding:4px 10px; font-size:11px; font-weight:700; cursor:pointer;">${p.label}</button>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Section B: Countdown Lock & Event Date -->
    <div class="editor-section highlight-section collapsed" id="secCountdown">
      <div class="editor-section-header">
        <div class="section-title">
          <i data-lucide="calendar"></i>
          <span>Event Date & Countdown Lock</span>
        </div>
        <span class="section-collapse-arrow"><i data-lucide="chevron-down"></i></span>
      </div>
      <div class="editor-section-body">
        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" id="edCountdownLock" ${data.enableCountdownLock ? 'checked' : ''} />
            <span><strong>Lock with Birthday Countdown</strong> (Only opens on the event day!)</span>
          </label>
        </div>

        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Event Date & Time (Unlocks At)</label>
            <input type="datetime-local" class="form-input" id="edEventDate" value="${escapeAttr(data.eventDate ? data.eventDate.slice(0, 16) : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Maker Passcode (For early review)</label>
            <input type="text" class="form-input" id="edPasscode" value="${escapeAttr(data.passcode || '1234')}" placeholder="e.g. 1234" />
          </div>
        </div>
        <div class="editor-help-text">
          💡 When locked, the recipient sees a live romantic countdown clock. You can review the unlocked site anytime using your Maker Passcode.
        </div>

        <div style="margin-top:16px;">
          <label class="form-label" style="font-weight:700; color:var(--primary);">📸 Photos Behind Date Timer (Slideshow):</label>
          <div class="editor-help-text" style="margin-bottom:8px;">
            Add photos that will gently float and crossfade behind the countdown timer for a romantic cinematic effect.
          </div>
          <div class="countdown-photos-grid" id="cdPhotosGrid">
            ${countdownPhotos.map((img, i) => `
              <div class="sub-card-editor" style="display:flex; gap:8px; align-items:center; margin-bottom:6px;">
                <div class="bcard-drag-handle" title="Drag to reorder"><i data-lucide="grip-vertical"></i></div>
                <input type="text" class="form-input cd-bg-input" data-i="${i}" value="${escapeAttr(img)}" placeholder="Image URL" style="flex:1; min-width:0;" />
                <label class="btn-file-upload-sm" style="flex-shrink:0;">
                  <i data-lucide="camera"></i>
                  <input type="file" class="file-upload-cd-photo" data-i="${i}" accept="image/*" style="display:none;" />
                </label>
              </div>
            `).join('')}
          </div>
          <label class="btn-file-upload" style="margin-top:8px; display:inline-flex;">
            <i data-lucide="camera"></i>
            <span>Add / Upload Timer Background Photo</span>
            <input type="file" id="uploadTimerBgPhoto" accept="image/*" style="display:none;" />
          </label>
        </div>
      </div>
    </div>
  `;
}

/**
 * Binds theme color picker, preset color buttons, and countdown photo uploads.
 * @param {HTMLElement} container
 * @param {{ data: object, emitChange: () => void, rerender: () => void }} context
 */
export function bindBasicDetailsEvents(container, { data, emitChange, rerender }) {
  container.querySelectorAll('.file-upload-cd-photo').forEach((fileInput) => {
    const idx = fileInput.getAttribute('data-i');
    bindSingleFileUpload(fileInput, {
      getTargetInput: () => container.querySelector(`.cd-bg-input[data-i="${idx}"]`),
      onSuccess: () => emitChange()
    });
  });

  const uploadTimerBg = container.querySelector('#uploadTimerBgPhoto');
  uploadTimerBg?.addEventListener('change', async (event) => {
    const file = event.target?.files?.[0];
    if (!file) return;
    try {
      const res = await uploadFile(file);
      if (res?.success && res.url) {
        data.countdownBackgroundImages = data.countdownBackgroundImages || ['/images/couple/couple-01.webp', '/images/couple/couple-02.webp'];
        data.countdownBackgroundImages.push(res.url);
        rerender();
        emitChange();
      } else {
        studioStore.notify({
          type: 'error',
          title: 'Upload Failed',
          subtitle: res?.error || 'Could not upload timer background photo.'
        });
      }
    } catch (err) {
      studioStore.notify({
        type: 'error',
        title: 'Upload Error',
        subtitle: err instanceof Error ? err.message : 'Unexpected upload error.'
      });
    }
  });

  const btnColorPicker = container.querySelector('#btnThemeColorPicker');
  const inpColor = container.querySelector('#edPrimaryColor');
  if (btnColorPicker && inpColor) {
    let pickerInst = null;
    btnColorPicker.addEventListener('click', async (event) => {
      event.preventDefault();
      if (pickerInst) {
        pickerInst.destroy();
        pickerInst = null;
        return;
      }
      if (typeof window === 'undefined') return;
      try {
        const PickerMod = await import('vanilla-picker');
        const Picker = PickerMod.default || PickerMod;
        pickerInst = new Picker({
          parent: btnColorPicker,
          color: inpColor.value || '#d4235c',
          popup: 'bottom',
          onChange: (col) => {
            const hex = col.hex.slice(0, 7);
            inpColor.value = hex;
            btnColorPicker.style.backgroundColor = hex;
            document.documentElement.style.setProperty('--primary', hex);
            emitChange();
          },
          onClose: () => {
            pickerInst = null;
          }
        });
        pickerInst.show();
      } catch (err) {
        console.warn('Vanilla-picker error:', err);
      }
    });

    container.querySelectorAll('.btn-color-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const col = btn.getAttribute('data-color');
        if (!col) return;
        inpColor.value = col;
        btnColorPicker.style.backgroundColor = col;
        document.documentElement.style.setProperty('--primary', col);
        emitChange();
      });
    });
  }
}
