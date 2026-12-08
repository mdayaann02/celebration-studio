/**
 * @file src/studio/visualEditor.js
 * @description Modular Studio Visual Editor orchestrator combining shared sections,
 * template-specific field modules, sortable photo lists, and debounced change emission.
 */

import Sortable from 'sortablejs';
import { resolveTemplateId } from '../../shared/templateAliases.js';
import { renderStudioIcons } from './icons.js';
import { renderBasicDetailsSections, bindBasicDetailsEvents } from './components/editor/basicDetailsSection.js';
import { renderAudioSection, bindAudioSectionEvents, stopAudioPreview } from './components/editor/audioSection.js';
import { bindGenPolaroidsEvents } from './components/editor/photoListField.js';
import { getTemplateEditor } from './components/editor/templateFieldsRegistry.js';

/**
 * Renders the visual editor for a given template and celebration payload.
 * @param {HTMLElement} container
 * @param {string} templateId
 * @param {object} data
 * @param {(updatedData: object) => void} onChange
 */
export function renderVisualEditor(container, templateId, data, onChange) {
  if (!container) return;

  if (container._veCleanup) {
    try { container._veCleanup(); } catch { /* ignore */ }
    container._veCleanup = null;
  }
  const abortController = new AbortController();
  const { signal } = abortController;

  const canonicalId = resolveTemplateId(templateId, templateId);
  const isWedding = canonicalId === 'wedding_invite' || canonicalId === 'nikah_invite' || canonicalId === 'nikah_envelope';
  const templateEditor = getTemplateEditor(canonicalId);

  container.innerHTML = `
    <div class="visual-editor-wrap">
      ${renderBasicDetailsSections(data)}
      ${renderAudioSection(data)}
      <div class="editor-section" id="templateSpecificFields"></div>
      <div class="editor-form-footer">
        <button type="button" class="btn-studio-action btn-footer-save neu-btn" id="btnBottomSave">
          <i data-lucide="save"></i>
          <span>Save Website</span>
        </button>
        <button type="button" class="btn-studio-primary btn-footer-share neu-btn-primary" id="btnBottomShare">
          <i data-lucide="share-2"></i>
          <span>Get Share Link</span>
        </button>
      </div>
    </div>
  `;

  const specificBox = container.querySelector('#templateSpecificFields');

  if (isWedding) {
    ['#secBasicDetails', '#secStyling', '#secCountdown', '#secMusic'].forEach((sel) => {
      const section = container.querySelector(sel);
      if (section) section.style.display = 'none';
    });
    const wrap = container.querySelector('.visual-editor-wrap');
    if (wrap && specificBox) {
      wrap.insertBefore(specificBox, wrap.firstChild);
    }
  }

  function extractAndEmit() {
    const updated = { ...data };

    if (!isWedding) {
      const elRec = container.querySelector('#edRecipient');
      const elSend = container.querySelector('#edSender');
      const elHeroT = container.querySelector('#edHeroTitle');
      const elHeroS = container.querySelector('#edHeroSubtitle');
      if (elRec) updated.recipientName = elRec.value;
      if (elSend) updated.senderName = elSend.value;
      if (elHeroT) updated.heroTitle = elHeroT.value;
      if (elHeroS) updated.heroSubtitle = elHeroS.value;
    }

    const elLock = container.querySelector('#edCountdownLock');
    const elDate = container.querySelector('#edEventDate');
    const elPass = container.querySelector('#edPasscode');
    const elAudT = container.querySelector('#edAudioTitle');
    const elAudS = container.querySelector('#edAudioSub');
    const elAudSrc = container.querySelector('#edAudioSrc');
    const elPrimaryColor = container.querySelector('#edPrimaryColor');

    if (elLock) updated.enableCountdownLock = elLock.checked;
    if (elDate) updated.eventDate = elDate.value;
    if (elPass) updated.passcode = elPass.value;
    if (elAudT) updated.audioTitle = elAudT.value;
    if (elAudS) updated.audioSubtitle = elAudS.value;
    if (elAudSrc) updated.audioSrc = elAudSrc.value;
    if (elPrimaryColor && elPrimaryColor.value.trim()) {
      updated.primaryColor = elPrimaryColor.value.trim();
    } else if (elPrimaryColor && !elPrimaryColor.value.trim()) {
      delete updated.primaryColor;
    }

    const cdBgInputs = container.querySelectorAll('.cd-bg-input');
    if (cdBgInputs.length > 0) {
      updated.countdownBackgroundImages = Array.from(cdBgInputs)
        .map((i) => i.value.trim())
        .filter(Boolean);
    }

    if (templateEditor?.extract) {
      templateEditor.extract(container, updated, canonicalId, data);
    }

    if (typeof onChange === 'function') {
      onChange(updated);
    }
  }

  const rerender = () => {
    stopAudioPreview();
    renderVisualEditor(container, canonicalId, data, onChange);
  };

  if (templateEditor?.render && specificBox) {
    templateEditor.render(specificBox, data, canonicalId);
  }

  bindBasicDetailsEvents(container, { data, emitChange: extractAndEmit, rerender });
  bindAudioSectionEvents(container, { data, emitChange: extractAndEmit });
  bindGenPolaroidsEvents(container, { data, emitChange: extractAndEmit, rerender });

  if (templateEditor?.bind && specificBox) {
    templateEditor.bind(container, specificBox, { data, emitChange: extractAndEmit, rerender });
  }

  let inputDebounceTimer = null;
  function debouncedEmit() {
    if (inputDebounceTimer) clearTimeout(inputDebounceTimer);
    inputDebounceTimer = setTimeout(extractAndEmit, 280);
  }

  container.addEventListener('input', (e) => {
    if (e.target?.matches('input:not([type="file"]), textarea, select')) {
      debouncedEmit();
    }
  }, { signal });
  container.addEventListener('change', (e) => {
    if (e.target?.matches('input:not([type="file"]), textarea, select')) {
      extractAndEmit();
    }
  }, { signal });

  container._veCleanup = () => {
    abortController.abort();
    if (inputDebounceTimer) {
      clearTimeout(inputDebounceTimer);
      inputDebounceTimer = null;
    }
  };

  const sortableLists = container.querySelectorAll(
    '#blossomCardsList, #treePolaroidsList, #polaroidCardsList, #cdPhotosGrid, #museumArtworksList, [id$="PolaroidsList"]'
  );
  sortableLists.forEach((listEl) => {
    try {
      Sortable.create(listEl, {
        animation: 200,
        handle: '.bcard-drag-handle',
        delay: 80,
        delayOnTouchOnly: true,
        touchStartThreshold: 5,
        ghostClass: 'sortable-ghost',
        chosenClass: 'sortable-chosen',
        dragClass: 'sortable-drag',
        onEnd: () => {
          listEl.querySelectorAll('.bcard-num-badge').forEach((badge, idx) => {
            const isCard = badge.textContent.includes('Memory') || badge.textContent.includes('Card');
            badge.innerHTML = `${isCard ? '✨ Memory' : '📸 Polaroid'} #${idx + 1}`;
          });
          extractAndEmit();
        }
      });
    } catch (err) {
      console.warn('Sortable init error:', err);
    }
  });

  container.querySelectorAll('.editor-section-header').forEach((hdr) => {
    hdr.addEventListener('click', () => {
      hdr.closest('.editor-section')?.classList.toggle('collapsed');
    });
  });

  container.querySelector('#btnBottomSave')?.addEventListener('click', () => {
    document.getElementById('btnHeaderSave')?.click();
  });
  container.querySelector('#btnBottomShare')?.addEventListener('click', () => {
    document.getElementById('btnSharePublish')?.click();
  });

  renderStudioIcons(container);
}
