/**
 * @file src/studio/components/occasionStrip.js
 * @description Quick occasion switcher pills and active theme badge controller.
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { studioStore } from '../../state/studioStore.js';

/**
 * Renders and binds the horizontal quick-switch template pills and active badges.
 * @param {HTMLElement} root
 * @param {(templateId: string) => void} onSelectTemplate
 * @returns {{ refresh: () => void }}
 */
export function mountOccasionStrip(root, onSelectTemplate) {
  const uniqueTemplates = Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
  const occScrollLeft = root.querySelector('#btnOccScrollLeft');
  const occScrollRight = root.querySelector('#btnOccScrollRight');
  const occPillsRow = root.querySelector('#occQuickPillsRow');

  occScrollLeft?.addEventListener('click', () => {
    occPillsRow?.scrollBy({ left: -200, behavior: 'smooth' });
  });
  occScrollRight?.addEventListener('click', () => {
    occPillsRow?.scrollBy({ left: 200, behavior: 'smooth' });
  });

  function refresh() {
    const { activeTemplateId } = studioStore.getState();
    const tmpl = TEMPLATES[activeTemplateId] || TEMPLATES.long_romance;

    const stripIcon = root.querySelector('#stripActiveIcon');
    const stripName = root.querySelector('#stripActiveName');
    const navIcon = root.querySelector('#navTmplIcon');
    const navName = root.querySelector('#navTmplName');
    const recLink = root.querySelector('#btnRecipientViewLink');

    if (stripIcon) stripIcon.textContent = tmpl.icon || '🌸';
    if (stripName) stripName.textContent = tmpl.name;
    if (navIcon) navIcon.textContent = tmpl.icon || '🌸';
    if (navName) navName.textContent = tmpl.name;
    if (recLink) recLink.href = `/?template=${encodeURIComponent(activeTemplateId)}&mode=view&review=true`;

    if (!occPillsRow) return;
    occPillsRow.innerHTML = uniqueTemplates.map((t) => {
      const isSel = t.id === activeTemplateId;
      const cleanName = t.name
        .replace(/ Masterpiece| Celebration| Tribute| Sincere | & Tree| Surprise/g, '')
        .trim();
      return `
        <button type="button" class="occ-quick-pill ${isSel ? 'active' : ''}" data-tid="${t.id}" title="${t.name}">
          <span class="occ-pill-icon">${t.icon || '🌸'}</span>
          <span class="occ-pill-name">${cleanName}</span>
          ${isSel ? '<span class="occ-pill-dot"></span>' : ''}
        </button>
      `;
    }).join('');

    occPillsRow.querySelectorAll('.occ-quick-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (navigator.vibrate) navigator.vibrate(12);
        const tid = btn.getAttribute('data-tid');
        if (tid && tid !== studioStore.getState().activeTemplateId) {
          onSelectTemplate(tid);
        }
      });
    });
  }

  refresh();
  return { refresh };
}
