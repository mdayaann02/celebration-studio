/**
 * @file src/studio/components/editor/photoListField.js
 * @description Reusable sortable polaroid/memory photo list editor component & extractor.
 */

import { escapeAttr, escapeText, renderQuickPickChips, bindSingleFileUpload } from './mediaFieldHelpers.js';

/**
 * Renders a generic sortable polaroid list block used across multiple templates.
 * @param {string} prefix
 * @param {string} label
 * @param {Array<{ image: string, title?: string, caption?: string, note?: string }>} polaroids
 * @returns {string}
 */
export function renderGenPolaroidsBlock(prefix, label, polaroids) {
  const items = Array.isArray(polaroids) ? polaroids : [];
  return `
    <div style="font-weight:700; font-size:13px; color:var(--primary); margin: 18px 0 8px; display:flex; align-items:center; justify-content:space-between;">
      <span>📸 ${escapeText(label)}:</span>
      <span style="font-size:11px; color:#94a3b8;">${items.length} Photo${items.length !== 1 ? 's' : ''}</span>
    </div>
    <div id="${escapeAttr(prefix)}PolaroidsList">
      ${items.map((p, i) => `
        <div class="sub-card-editor gen-polaroid-row" data-prefix="${escapeAttr(prefix)}" data-i="${i}">
          <div class="bcard-top-row">
            <div class="bcard-drag-handle" title="Drag to reorder"><i data-lucide="grip-vertical"></i></div>
            <div class="bcard-thumb-wrap">
              <img src="${escapeAttr(p.image)}" alt="Memory photo ${i + 1}" class="bcard-thumb" id="${escapeAttr(prefix)}PolThumb_${i}" onerror="this.src='/images/couple/couple-01.webp'" />
              <label class="btn-thumb-upload" title="Upload Photo">
                <i data-lucide="camera"></i>
                <input type="file" class="file-upload-gen-polaroid" data-prefix="${escapeAttr(prefix)}" data-i="${i}" accept="image/*" style="display:none;" />
              </label>
            </div>
            <div class="bcard-caption-col">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <span class="bcard-num-badge">📸 Polaroid #${i + 1}</span>
                <button type="button" class="btn-del-gen-polaroid" data-prefix="${escapeAttr(prefix)}" data-i="${i}" title="Remove photo" style="background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.3); color:#f87171; border-radius:6px; padding:2px 8px; font-size:11px; cursor:pointer;">
                  <i data-lucide="trash-2"></i>
                </button>
              </div>
              <input type="text" class="form-input gen-pol-title" data-prefix="${escapeAttr(prefix)}" data-i="${i}" value="${escapeAttr(p.title || p.caption || '')}" placeholder="Title / Caption (e.g. Unforgettable Smile)" />
            </div>
          </div>
          ${renderQuickPickChips('btn-quick-gen-preset', i, prefix, 4)}
          <input type="text" class="form-input gen-pol-img" data-prefix="${escapeAttr(prefix)}" data-i="${i}" value="${escapeAttr(p.image)}" placeholder="Image URL (or tap camera to upload)" />
          <input type="text" class="form-input gen-pol-note" data-prefix="${escapeAttr(prefix)}" data-i="${i}" style="margin-top:6px;" value="${escapeAttr(p.note || '')}" placeholder="Secret Note / Memory on Tap" />
        </div>
      `).join('')}
    </div>
    <button type="button" class="btn-add-gen-polaroid" data-prefix="${escapeAttr(prefix)}" style="margin-top:8px; width:100%; background:rgba(245,158,11,0.15); border:1.5px dashed #f59e0b; color:#fbbf24; padding:8px 14px; border-radius:10px; font-size:12px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
      <i data-lucide="plus-circle"></i> Add Polaroid Photo
    </button>
  `;
}

/**
 * Extracts generic polaroid items from DOM rows for a given prefix.
 * @param {HTMLElement} container
 * @param {string} prefix
 * @returns {Array<{ image: string, title: string, note: string }>}
 */
export function extractGenPols(container, prefix) {
  const rows = container.querySelectorAll(`.gen-polaroid-row[data-prefix="${prefix}"]`);
  if (rows.length === 0) return [];
  const list = [];
  rows.forEach((row) => {
    list.push({
      image: row.querySelector('.gen-pol-img')?.value || '/images/couple/couple-01.webp',
      title: row.querySelector('.gen-pol-title')?.value || '',
      note: row.querySelector('.gen-pol-note')?.value || ''
    });
  });
  return list;
}

/**
 * Binds quick-pick presets, file uploads, and add/remove actions for generic polaroid lists.
 * @param {HTMLElement} container
 * @param {object} context
 * @param {object} context.data
 * @param {() => void} context.emitChange
 * @param {() => void} context.rerender
 */
export function bindGenPolaroidsEvents(container, { data, emitChange, rerender }) {
  container.querySelectorAll('.btn-quick-gen-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prefix = btn.getAttribute('data-prefix');
      const idx = btn.getAttribute('data-i');
      const src = btn.getAttribute('data-src');
      const imgInp = container.querySelector(`.gen-pol-img[data-prefix="${prefix}"][data-i="${idx}"]`);
      const thumb = container.querySelector(`#${prefix}PolThumb_${idx}`);
      if (imgInp) imgInp.value = src;
      if (thumb) thumb.src = src;
      emitChange();
    });
  });

  container.querySelectorAll('.file-upload-gen-polaroid').forEach((fileInput) => {
    const prefix = fileInput.getAttribute('data-prefix');
    const idx = fileInput.getAttribute('data-i');
    bindSingleFileUpload(fileInput, {
      getTargetInput: () => container.querySelector(`.gen-pol-img[data-prefix="${prefix}"][data-i="${idx}"]`),
      getThumbImg: () => container.querySelector(`#${prefix}PolThumb_${idx}`),
      onSuccess: () => emitChange()
    });
  });

  container.querySelectorAll('.btn-del-gen-polaroid').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const prefix = btn.getAttribute('data-prefix');
      const idx = Number.parseInt(btn.getAttribute('data-i') || '-1', 10);
      const pols = extractGenPols(container, prefix);
      if (idx >= 0 && idx < pols.length) {
        pols.splice(idx, 1);
        data.polaroids = pols;
        if (prefix === 'et') {
          data.photos = pols.map((p, i) => ({
            id: i + 1,
            image: p.image,
            title: p.title,
            date: 'Coastal Chapter',
            desc: p.note || ''
          }));
        }
        rerender();
        emitChange();
      }
    });
  });

  container.querySelectorAll('.btn-add-gen-polaroid').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const prefix = btn.getAttribute('data-prefix');
      const pols = extractGenPols(container, prefix);
      pols.push({
        title: `Memory #${pols.length + 1} 📸`,
        image: '/images/couple/couple-01.webp',
        note: ''
      });
      data.polaroids = pols;
      if (prefix === 'et') {
        data.photos = pols.map((p, i) => ({
          id: i + 1,
          image: p.image,
          title: p.title,
          date: 'Coastal Chapter',
          desc: p.note || ''
        }));
      }
      rerender();
      emitChange();
    });
  });
}
