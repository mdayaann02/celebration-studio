/**
 * @file src/studio/components/editor/templates/birthdayEditors.js
 * @description Modular editor sections for birthday and birthday_paigaam templates.
 */

import {
  RELATIONSHIP_CATEGORIES,
  RELATIONSHIP_THEMES,
  getRelationshipTheme
} from '../../../../viewer/templates/birthdayThemes.js';
import { escapeAttr, escapeText, renderQuickPickChips, bindSingleFileUpload } from '../mediaFieldHelpers.js';
import { renderGenPolaroidsBlock, extractGenPols } from '../photoListField.js';

export const birthdayEditor = {
  render(specificBox, data) {
    const activeRel = getRelationshipTheme(data.relationship || data.recipientPersona || 'best-friend');
    const relDefaults = activeRel.defaults;
    const heroNotes = (Array.isArray(data.heroNotes) && data.heroNotes.length > 0) ? data.heroNotes : relDefaults.heroNotes;
    const milestones = (Array.isArray(data.milestones) && data.milestones.length > 0) ? data.milestones : relDefaults.milestones;
    const bdayPolaroids = (data.polaroids && data.polaroids.length > 0) ? data.polaroids : relDefaults.photos.map((p) => ({
      title: p.category || 'Memory',
      date: p.date || 'Moment',
      category: p.category || 'Moments',
      image: p.image,
      note: p.caption || ''
    }));
    const appreciationText = (Array.isArray(data.appreciationReasons) && data.appreciationReasons.length > 0)
      ? data.appreciationReasons.join('\n')
      : relDefaults.appreciationReasons.join('\n');
    const lanternText = (Array.isArray(data.lanternWishes) && data.lanternWishes.length > 0)
      ? data.lanternWishes.join('\n')
      : relDefaults.lanternWishes.join('\n');

    specificBox.innerHTML = `
      <div class="section-title">🎂 Relationship-Adaptive Birthday Studio</div>

      <div class="form-group" style="background: var(--bg-elevated, rgba(255,255,255,0.04)); border: 1px solid var(--border-subtle, rgba(255,255,255,0.14)); border-radius: 16px; padding: 14px; margin-bottom: 18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <label class="form-label" style="margin:0; font-weight:800; color:var(--accent-primary, #d9385a);">🎭 Who Are You Wishing? <span style="font-size:11px; font-weight:600; color:var(--text-secondary);">(${escapeAttr(activeRel.visualWorld?.name || activeRel.mood)})</span></label>
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:11.5px; color:var(--text-secondary); cursor:pointer;">
            <input type="checkbox" id="edPreserveBdayText" />
            <span>Preserve already-edited text</span>
          </label>
        </div>
        <input type="hidden" id="edRecipientPersona" value="${escapeAttr(activeRel.id)}" />
        ${RELATIONSHIP_CATEGORIES.map((cat) => {
          const items = Object.values(RELATIONSHIP_THEMES).filter((t) => t.category === cat.id);
          return `
            <div style="margin-bottom:12px;">
              <div style="font-size:11px; font-weight:800; letter-spacing:1.2px; text-transform:uppercase; color:var(--text-muted); margin-bottom:6px;">${cat.icon} ${cat.label}</div>
              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(130px, 1fr)); gap:8px;">
                ${items.map((t) => {
                  const full = getRelationshipTheme(t.id);
                  const w = full.visualWorld;
                  const isSel = t.id === activeRel.id;
                  return `
                    <button type="button" class="bday-rel-card" data-rel-id="${t.id}" style="text-align:left; padding:9px 10px; border-radius:12px; border:1.5px solid ${isSel ? w.primary : 'var(--border-subtle)'}; background:${isSel ? 'var(--primary-soft)' : 'var(--bg-surface)'}; color:var(--text-primary); cursor:pointer;">
                      <div style="display:flex; align-items:center; gap:6px; font-weight:700; font-size:12.5px;">
                        <span>${t.emoji}</span><span>${t.label}</span>
                      </div>
                      <div style="font-size:10px; color:var(--text-secondary); margin-top:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${w.name}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="form-label">Nickname (Optional)</label>
          <input type="text" class="form-input" id="edBdayNickname" value="${escapeAttr(data.nickname ?? relDefaults.nickname ?? '')}" placeholder="e.g. Day One, Sunshine" />
        </div>
        <div class="form-group">
          <label class="form-label">Age / Milestone (Optional)</label>
          <input type="text" class="form-input" id="edAge" value="${escapeAttr(data.age || '')}" placeholder="e.g. 21, 30th" />
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="form-label">Accent Override</label>
          <input type="color" class="form-input" id="edBdayAccentColor" data-customized="${data.accentColor ? 'true' : 'false'}" value="${escapeAttr(data.accentColor || activeRel.visualWorld.accent)}" style="height:40px; padding:4px;" />
        </div>
        <div class="form-group">
          <label class="form-label">Font Mood</label>
          <select class="form-select" id="edBdayFontMood">
            <option value="" ${!data.fontMood ? 'selected' : ''}>Theme Signature Font</option>
            <option value="'Playfair Display', Georgia, serif" ${(data.fontMood && data.fontMood.includes('Playfair')) ? 'selected' : ''}>Classic Editorial Serif</option>
            <option value="'Cormorant Garamond', Georgia, serif" ${(data.fontMood && data.fontMood.includes('Cormorant')) ? 'selected' : ''}>Calligraphic Storybook</option>
            <option value="'Fraunces', Georgia, serif" ${(data.fontMood && data.fontMood.includes('Fraunces')) ? 'selected' : ''}>Warm Bold Editorial</option>
            <option value="'Montserrat', 'Inter', system-ui, sans-serif" ${(data.fontMood && data.fontMood.includes('Montserrat')) ? 'selected' : ''}>Modern Grotesk Display</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Secret 4-Digit PIN (Opt.)</label>
          <input type="text" maxlength="4" class="form-input" id="edBdaySecretPin" value="${escapeAttr(data.birthdayPin || '')}" placeholder="Off (or 0000)" />
        </div>
      </div>

      <div class="section-title" style="margin-top:16px;">✦ Interactive Hero Notes (5–8 Tappable Wishes)</div>
      <div id="bdayHeroNotesList">
        ${heroNotes.map((n, i) => `
          <div class="sub-card-editor bday-hero-note-row" data-i="${i}" style="display:grid; grid-template-columns:1fr 2fr auto; gap:8px; align-items:center;">
            <input type="text" class="form-input bday-hn-label" value="${escapeAttr(n.label || '')}" placeholder="Node Label" />
            <input type="text" class="form-input bday-hn-text" value="${escapeAttr(n.text || '')}" placeholder="Wish revealed on tap..." />
            <button type="button" class="btn-remove-bday-row" title="Remove" style="background:rgba(239,68,68,0.18); color:#fca5a5; border:none; border-radius:8px; padding:8px 10px; cursor:pointer;">✕</button>
          </div>
        `).join('')}
      </div>
      <button type="button" class="btn-file-upload" id="btnAddBdayHeroNote" style="margin:6px 0 14px; width:auto; font-size:12.5px;">➕ Add Hero Note</button>

      <div class="section-title">📍 Timeline Milestones (Act III)</div>
      <div id="bdayMilestonesList">
        ${milestones.map((m, i) => `
          <div class="sub-card-editor bday-ms-row" data-i="${i}">
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:8px; margin-bottom:6px;">
              <input type="text" class="form-input bday-ms-tag" value="${escapeAttr(m.tag || '')}" placeholder="Tag (e.g. DAY ONE)" />
              <input type="text" class="form-input bday-ms-date" value="${escapeAttr(m.date || '')}" placeholder="Date / Era" />
              <input type="text" class="form-input bday-ms-title" value="${escapeAttr(m.title || '')}" placeholder="Title" />
              <button type="button" class="btn-remove-bday-row" title="Remove" style="background:rgba(239,68,68,0.18); color:#fca5a5; border:none; border-radius:8px; padding:6px 10px; cursor:pointer;">✕</button>
            </div>
            <input type="text" class="form-input bday-ms-desc" value="${escapeAttr(m.desc || '')}" placeholder="Milestone story..." />
          </div>
        `).join('')}
      </div>
      <button type="button" class="btn-file-upload" id="btnAddBdayMilestone" style="margin:6px 0 14px; width:auto; font-size:12.5px;">➕ Add Milestone</button>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="form-label">Spotify Link (Optional)</label>
          <input type="text" class="form-input" id="edBdaySpotify" value="${escapeAttr(data.spotifyUrl || '')}" placeholder="https://open.spotify.com/..." />
        </div>
        <div class="form-group">
          <label class="form-label">YouTube Link (Optional)</label>
          <input type="text" class="form-input" id="edBdayYoutube" value="${escapeAttr(data.youtubeUrl || '')}" placeholder="https://www.youtube.com/..." />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Appreciation Reasons (One per line, Act III)</label>
        <textarea rows="4" class="form-textarea" id="edBdayAppreciation">${escapeText(appreciationText)}</textarea>
      </div>

      <div style="font-weight:700; font-size:13px; color:var(--primary); margin: 16px 0 8px;">📸 Memory Reel Photos (3D Carousel &amp; Book View):</div>
      <div id="polaroidCardsList">
        ${bdayPolaroids.map((p, i) => `
          <div class="sub-card-editor bday-polaroid-row" data-i="${i}">
            <div class="bcard-top-row">
              <div class="bcard-drag-handle" title="Drag to reorder"><i data-lucide="grip-vertical"></i></div>
              <div class="bcard-thumb-wrap">
                <img src="${escapeAttr(p.image)}" alt="Birthday Polaroid ${i + 1}" class="bcard-thumb" id="polThumb_${i}" onerror="this.src='/images/couple/couple-02.webp'" />
                <label class="btn-thumb-upload" title="Upload from phone">
                  <i data-lucide="camera"></i>
                  <input type="file" class="file-upload-photo" data-i="${i}" accept="image/*" style="display:none;" />
                </label>
              </div>
              <div class="bcard-caption-col">
                <span class="bcard-num-badge">📸 Memory #${i + 1}</span>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                  <input type="text" class="form-input pol-t" data-i="${i}" value="${escapeAttr(p.category || p.title || 'Moments')}" placeholder="Category Tag" />
                  <input type="text" class="form-input pol-date" data-i="${i}" value="${escapeAttr(p.date || 'Golden Hour')}" placeholder="Date" />
                </div>
              </div>
            </div>
            ${renderQuickPickChips('btn-quick-pol-preset', i, '', 4)}
            <input type="text" class="form-input pol-img" data-i="${i}" value="${escapeAttr(p.image)}" placeholder="Image URL (or tap camera to upload)" />
            <input type="text" class="form-input pol-n" data-i="${i}" style="margin-top:6px;" value="${escapeAttr(p.note || p.caption || '')}" placeholder="Memory caption..." />
          </div>
        `).join('')}
      </div>

      <div class="section-title" style="margin-top:18px;">✉️ Sealed Birthday Letter (Act VI)</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="form-label">Salutation</label>
          <input type="text" class="form-input" id="edBdayLetterSal" value="${escapeAttr(data.letterSalutation || relDefaults.letterSalutation)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Sign-off</label>
          <input type="text" class="form-input" id="edBdayLetterSign" value="${escapeAttr(data.letterSignoff || relDefaults.letterSignoff)}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Letter Body</label>
        <textarea rows="4" class="form-textarea" id="edBdayLetterBody">${escapeText(data.letterBody || relDefaults.letterBody)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Sky Lantern Wishes (One per line, Act VII)</label>
        <textarea rows="3" class="form-textarea" id="edBdayLanterns">${escapeText(lanternText)}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Closing Pact / Certificate Title</label>
        <input type="text" class="form-input" id="edBdayPactTitle" value="${escapeAttr(data.pactTitle || relDefaults.pactTitle)}" />
      </div>
      <div class="form-group">
        <label class="form-label">Closing Pact / Certificate Wording</label>
        <textarea rows="2" class="form-textarea" id="edBdayPactVow">${escapeText(data.pactVow || relDefaults.pactVow)}</textarea>
      </div>
    `;
  },

  bind(container, _specificBox, { emitChange }) {
    const accentInp = container.querySelector('#edBdayAccentColor');
    accentInp?.addEventListener('input', () => {
      accentInp.setAttribute('data-customized', 'true');
    });

    container.querySelectorAll('.bday-rel-card').forEach((card) => {
      card.addEventListener('click', () => {
        const relId = card.getAttribute('data-rel-id');
        const nextTheme = getRelationshipTheme(relId);
        const preserve = container.querySelector('#edPreserveBdayText')?.checked;
        const hiddenInp = container.querySelector('#edRecipientPersona');
        if (hiddenInp) hiddenInp.value = nextTheme.id;

        container.querySelectorAll('.bday-rel-card').forEach((c) => {
          const isMe = c.getAttribute('data-rel-id') === nextTheme.id;
          c.style.borderColor = isMe ? nextTheme.visualWorld.primary : 'var(--border-subtle)';
          c.style.background = isMe ? 'var(--primary-soft)' : 'var(--bg-surface)';
        });

        if (accentInp) {
          accentInp.value = nextTheme.visualWorld.accent;
          accentInp.setAttribute('data-customized', 'false');
        }

        if (!preserve) {
          const nd = nextTheme.defaults;
          const setVal = (sel, val) => { const el = container.querySelector(sel); if (el) el.value = val; };
          setVal('#edBdayNickname', nd.nickname || '');
          setVal('#edBdayAppreciation', (nd.appreciationReasons || []).join('\n'));
          setVal('#edBdayLetterSal', nd.letterSalutation || '');
          setVal('#edBdayLetterSign', nd.letterSignoff || '');
          setVal('#edBdayLetterBody', nd.letterBody || '');
          setVal('#edBdayLanterns', (nd.lanternWishes || []).join('\n'));
          setVal('#edBdayPactTitle', nd.pactTitle || '');
          setVal('#edBdayPactVow', nd.pactVow || '');
          setVal('#edHeroSubtitle', nextTheme.acts.act2Tagline || '');
          const hnList = container.querySelector('#bdayHeroNotesList');
          if (hnList && Array.isArray(nd.heroNotes)) {
            hnList.innerHTML = nd.heroNotes.map((n, i) => `
              <div class="sub-card-editor bday-hero-note-row" data-i="${i}" style="display:grid; grid-template-columns:1fr 2fr auto; gap:8px; align-items:center;">
                <input type="text" class="form-input bday-hn-label" value="${escapeAttr(n.label || '')}" placeholder="Node Label" />
                <input type="text" class="form-input bday-hn-text" value="${escapeAttr(n.text || '')}" placeholder="Wish revealed on tap..." />
                <button type="button" class="btn-remove-bday-row" title="Remove" style="background:rgba(239,68,68,0.18); color:#ef4444; border:none; border-radius:8px; padding:8px 10px; cursor:pointer;">✕</button>
              </div>
            `).join('');
          }
          const msList = container.querySelector('#bdayMilestonesList');
          if (msList && Array.isArray(nd.milestones)) {
            msList.innerHTML = nd.milestones.map((m, i) => `
              <div class="sub-card-editor bday-ms-row" data-i="${i}">
                <div style="display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:8px; margin-bottom:6px;">
                  <input type="text" class="form-input bday-ms-tag" value="${escapeAttr(m.tag || '')}" placeholder="Tag" />
                  <input type="text" class="form-input bday-ms-date" value="${escapeAttr(m.date || '')}" placeholder="Date / Era" />
                  <input type="text" class="form-input bday-ms-title" value="${escapeAttr(m.title || '')}" placeholder="Title" />
                  <button type="button" class="btn-remove-bday-row" title="Remove" style="background:rgba(239,68,68,0.18); color:#ef4444; border:none; border-radius:8px; padding:6px 10px; cursor:pointer;">✕</button>
                </div>
                <input type="text" class="form-input bday-ms-desc" value="${escapeAttr(m.desc || '')}" placeholder="Milestone story..." />
              </div>
            `).join('');
          }
        }
        emitChange();
      });
    });

    container.querySelector('#btnAddBdayHeroNote')?.addEventListener('click', () => {
      const list = container.querySelector('#bdayHeroNotesList');
      if (!list) return;
      const row = document.createElement('div');
      row.className = 'sub-card-editor bday-hero-note-row';
      row.style.cssText = 'display:grid; grid-template-columns:1fr 2fr auto; gap:8px; align-items:center;';
      row.innerHTML = `
        <input type="text" class="form-input bday-hn-label" value="New Wish" placeholder="Node Label" />
        <input type="text" class="form-input bday-hn-text" value="Wishing you the brightest year ahead!" placeholder="Wish revealed on tap..." />
        <button type="button" class="btn-remove-bday-row" title="Remove" style="background:rgba(239,68,68,0.18); color:#fca5a5; border:none; border-radius:8px; padding:8px 10px; cursor:pointer;">✕</button>
      `;
      list.appendChild(row);
      emitChange();
    });

    container.querySelector('#btnAddBdayMilestone')?.addEventListener('click', () => {
      const list = container.querySelector('#bdayMilestonesList');
      if (!list) return;
      const row = document.createElement('div');
      row.className = 'sub-card-editor bday-ms-row';
      row.innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:8px; margin-bottom:6px;">
          <input type="text" class="form-input bday-ms-tag" value="MEMORY" placeholder="Tag" />
          <input type="text" class="form-input bday-ms-date" value="Special Day" placeholder="Date / Era" />
          <input type="text" class="form-input bday-ms-title" value="New Milestone" placeholder="Title" />
          <button type="button" class="btn-remove-bday-row" title="Remove" style="background:rgba(239,68,68,0.18); color:#fca5a5; border:none; border-radius:8px; padding:6px 10px; cursor:pointer;">✕</button>
        </div>
        <input type="text" class="form-input bday-ms-desc" value="A cherished chapter worth celebrating." placeholder="Milestone story..." />
      `;
      list.appendChild(row);
      emitChange();
    });

    specificBox.addEventListener('click', (e) => {
      const rmBtn = e.target.closest('.btn-remove-bday-row');
      if (rmBtn) {
        rmBtn.closest('.sub-card-editor')?.remove();
        emitChange();
      }
    });

    container.querySelectorAll('.btn-quick-pol-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-src');
        const idx = btn.getAttribute('data-i');
        const textInput = container.querySelector(`.pol-img[data-i="${idx}"]`);
        const thumb = container.querySelector(`#polThumb_${idx}`);
        if (textInput) textInput.value = src;
        if (thumb) thumb.src = src;
        if (navigator.vibrate) navigator.vibrate(15);
        emitChange();
      });
    });

    container.querySelectorAll('.file-upload-photo').forEach((fileInput) => {
      const idx = fileInput.getAttribute('data-i');
      bindSingleFileUpload(fileInput, {
        getTargetInput: () => container.querySelector(`.pol-img[data-i="${idx}"]`),
        getThumbImg: () => container.querySelector(`#polThumb_${idx}`),
        onSuccess: () => emitChange()
      });
    });
  },

  extract(container, updated) {
    const elAge = container.querySelector('#edAge');
    if (elAge) updated.age = elAge.value.trim();

    const elPersona = container.querySelector('#edRecipientPersona');
    if (elPersona) {
      updated.recipientPersona = elPersona.value;
      updated.relationship = elPersona.value;
    }

    const elAccent = container.querySelector('#edBdayAccentColor');
    if (elAccent) {
      if (elAccent.getAttribute('data-customized') === 'true') {
        updated.accentColor = elAccent.value;
      } else {
        delete updated.accentColor;
      }
    }

    const elPin = container.querySelector('#edBdaySecretPin');
    if (elPin) updated.birthdayPin = elPin.value.trim();

    const simpleMap = [
      ['#edBdayNickname', 'nickname', true],
      ['#edBdayFontMood', 'fontMood', false],
      ['#edBdaySpotify', 'spotifyUrl', true],
      ['#edBdayYoutube', 'youtubeUrl', true],
      ['#edBdayLetterSal', 'letterSalutation', true],
      ['#edBdayLetterSign', 'letterSignoff', true],
      ['#edBdayLetterBody', 'letterBody', false],
      ['#edBdayPactTitle', 'pactTitle', true],
      ['#edBdayPactVow', 'pactVow', true]
    ];
    simpleMap.forEach(([sel, key, trim]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = trim ? el.value.trim() : el.value;
    });

    const elApprec = container.querySelector('#edBdayAppreciation');
    if (elApprec) updated.appreciationReasons = elApprec.value.split('\n').map((s) => s.trim()).filter(Boolean);

    const elLant = container.querySelector('#edBdayLanterns');
    if (elLant) updated.lanternWishes = elLant.value.split('\n').map((s) => s.trim()).filter(Boolean);

    const hnRows = container.querySelectorAll('.bday-hero-note-row');
    if (hnRows.length > 0) {
      updated.heroNotes = Array.from(hnRows).map((r) => ({
        label: r.querySelector('.bday-hn-label')?.value.trim() || 'Wish',
        text: r.querySelector('.bday-hn-text')?.value.trim() || ''
      })).filter((n) => n.text);
    }

    const msRows = container.querySelectorAll('.bday-ms-row');
    if (msRows.length > 0) {
      updated.milestones = Array.from(msRows).map((r, idx) => ({
        num: String(idx + 1).padStart(2, '0'),
        tag: r.querySelector('.bday-ms-tag')?.value.trim() || 'MILESTONE',
        date: r.querySelector('.bday-ms-date')?.value.trim() || '',
        title: r.querySelector('.bday-ms-title')?.value.trim() || '',
        desc: r.querySelector('.bday-ms-desc')?.value.trim() || ''
      })).filter((m) => m.title || m.desc);
    }

    const polRows = container.querySelectorAll('.bday-polaroid-row');
    if (polRows.length > 0) {
      const newPols = Array.from(polRows).map((row) => {
        const cat = row.querySelector('.pol-t')?.value || 'Moments';
        const date = row.querySelector('.pol-date')?.value || 'Memory';
        const image = row.querySelector('.pol-img')?.value || '/images/couple/couple-02.webp';
        const note = row.querySelector('.pol-n')?.value || '';
        return { title: cat, category: cat, date, image, note, caption: note };
      });
      updated.polaroids = newPols;
      updated.photos = newPols.map((p) => ({
        image: p.image,
        date: p.date,
        category: p.category,
        caption: p.caption
      }));
    }
  }
};

export const paigaamEditor = {
  render(specificBox, data) {
    const paigaamPols = (data.polaroids && data.polaroids.length > 0) ? data.polaroids.map((p) => ({
      title: p.caption || p.title || '',
      image: p.image || '/images/couple/couple-02.webp',
      note: p.note || ''
    })) : [
      { title: 'sunset ice-creams 🍦', image: '/images/couple/couple-02.webp', note: 'You stole a bite of mine and pretended you didn’t.' },
      { title: 'our cafe ☕', image: '/images/couple/couple-03.webp', note: 'Same table, same order, every single time.' },
      { title: 'rain walk ☔', image: '/images/couple/couple-07.webp', note: 'Best soggy shoes of my life.' },
      { title: 'the road trip!', image: '/images/couple/couple-04.webp', note: 'Singing at the top of our lungs off-key.' },
      { title: 'picnic day 🌸', image: '/images/couple/couple-01.webp', note: 'Sandwiches, sunshine, and your giggles.' },
      { title: 'movie night', image: '/images/couple/couple-08.webp', note: 'You fell asleep 10 minutes in. A record.' }
    ];

    const loveNotes = (data.loveNotes && data.loveNotes.length > 0) ? data.loveNotes.join('\n') : [
      'Your laugh (especially the snort)',
      'How you remember the tiny things',
      'Your terrible-but-perfect dance moves',
      'The way you make everyone feel at home',
      'Your 2am thoughts',
      'How brave you are, even when you’re scared'
    ].join('\n');

    const reasons = (data.reasonsList && data.reasonsList.length > 0)
      ? data.reasonsList.map((r) => (typeof r === 'object' ? (r.title || r.body) : r)).join('\n')
      : [
          'You make ordinary days feel like little adventures.',
          'You are kind even when nobody is watching.',
          'You turn my bad days around without even trying.',
          'You are the first person I want to tell everything.',
          'The world is softer with you in it.'
        ].join('\n');

    const noMsgs = (data.noMessages && data.noMessages.length > 0) ? data.noMessages.join('\n') : [
      'How dare you click NO!',
      'Excuse me?? Try that again 😤',
      'Wrong button, birthday star 🙄',
      'I’m telling everyone you said no 😭',
      'My heart just did a tiny crack 💔',
      'The YES button is getting lonely…',
      'Okay now you’re just being silly 🙈',
      'Fine. NO is officially out of order.'
    ].join('\n');

    specificBox.innerHTML = `
      <div class="section-title">💌 Birthday Paigaam Experience Settings</div>

      <div style="background:rgba(194,24,91,0.08); border:1px solid rgba(194,24,91,0.2); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#C2185B; font-size:14px; font-weight:700; margin-bottom:8px;">🔐 Screen 1: Passcode &amp; Cameo Frame</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">4-Digit Passcode</label>
            <input type="text" maxlength="4" class="form-input" id="edPaigaamPasscode" value="${escapeAttr(data.passcode || '1234')}" placeholder="1234" style="font-size:18px; font-weight:700; letter-spacing:4px;" />
          </div>
          <div class="form-group">
            <label class="form-label">Passcode Hint</label>
            <input type="text" class="form-input" id="edPaigaamPasscodeHint" value="${escapeAttr(data.passcodeHint || 'Psst… it’s 1 2 3 4')}" />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Cameo Photo URL</label>
          <input type="text" class="form-input" id="edPaigaamCameoImage" value="${escapeAttr(data.cameoImage || data.recipientPhoto || '/paigaam/bp-share.jpg')}" placeholder="Image URL (or /paigaam/bp-share.jpg)" />
        </div>
      </div>

      <div style="background:rgba(255,193,7,0.08); border:1px solid rgba(255,193,7,0.25); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#b45309; font-size:14px; font-weight:700; margin-bottom:8px;">🐰 Screen 2: Mascot Question &amp; Escaping NO Button</h4>
        <div class="form-group">
          <label class="form-label">Question Text</label>
          <input type="text" class="form-input" id="edPaigaamQuestion" value="${escapeAttr(data.questionPrompt || 'I have a little surprise for you. Wanna see it?')}" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">NO Button Funny Escalations (One per line)</label>
          <textarea rows="4" class="form-textarea" id="edPaigaamNoMessages">${escapeText(noMsgs)}</textarea>
        </div>
      </div>

      <div style="background:rgba(238,157,180,0.12); border:1px solid rgba(238,157,180,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#C2185B; font-size:14px; font-weight:700; margin-bottom:8px;">✉️ Screen 3: Wax-Sealed Unfolding Letter</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Salutation</label>
            <input type="text" class="form-input" id="edPaigaamLetterSalutation" value="${escapeAttr(data.letterSalutation || `Dear ${data.recipientName || 'Meher'},`)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Sign-Off</label>
            <input type="text" class="form-input" id="edPaigaamLetterSignoff" value="${escapeAttr(data.letterSignoff || 'Forever yours,')}" />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Letter Body (Separate paragraphs with double Enter)</label>
          <textarea rows="6" class="form-textarea" id="edPaigaamLetterText">${escapeText(data.letterText || '')}</textarea>
        </div>
      </div>

      <div style="background:rgba(169,142,216,0.12); border:1px solid rgba(169,142,216,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#7c3aed; font-size:14px; font-weight:700; margin-bottom:8px;">📼 Screens 4 &amp; 5: Voice Note &amp; Music Box Soundtrack</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Voice Note Heading</label>
            <input type="text" class="form-input" id="edPaigaamVoiceTitle" value="${escapeAttr(data.voiceTitle || 'Press play, I have something to say')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Voice Note Audio URL</label>
            <input type="text" class="form-input" id="edPaigaamVoiceUrl" value="${escapeAttr(data.voiceUrl || '/paigaam/bp-voice-demo.mp3')}" />
          </div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Song Title</label>
            <input type="text" class="form-input" id="edPaigaamSongTitle" value="${escapeAttr(data.songTitle || 'Happy Birthday')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Custom Song Audio URL (leave blank for music box)</label>
            <input type="text" class="form-input" id="edPaigaamSongUrl" value="${escapeAttr(data.songUrl || '')}" placeholder="Leave empty for synthesized music box" />
          </div>
        </div>
      </div>

      <div style="background:rgba(254,243,199,0.2); border:1px solid rgba(245,158,11,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#d97706; font-size:14px; font-weight:700; margin-bottom:8px;">📖 Screen 6: Scrapbook Polaroids &amp; Love Notes</h4>
        ${renderGenPolaroidsBlock('paigaam', 'Scrapbook Polaroids (tap card to see note on back)', paigaamPols)}
        <div class="form-group" style="margin-top:14px;">
          <label class="form-label">Things I Love About You (One per line)</label>
          <textarea rows="4" class="form-textarea" id="edPaigaamLoveNotes">${escapeText(loveNotes)}</textarea>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Reasons You’re Special Checklist (One per line)</label>
          <textarea rows="4" class="form-textarea" id="edPaigaamReasons">${escapeText(reasons)}</textarea>
        </div>
      </div>

      <div style="background:rgba(244,114,182,0.1); border:1px solid rgba(244,114,182,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#db2777; font-size:14px; font-weight:700; margin-bottom:8px;">🎂 Screen 7: Birthday Cake &amp; WhatsApp Thank-You</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Finale Greeting</label>
            <input type="text" class="form-input" id="edPaigaamFinaleTitle" value="${escapeAttr(data.finaleTitle || `Happy Birthday, ${data.recipientName || 'Meher'}!`)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Closing Line</label>
            <input type="text" class="form-input" id="edPaigaamFinaleLine" value="${escapeAttr(data.finaleLine || 'Here’s to you — today, and every day after.')}" />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">WhatsApp Thank-You Message</label>
          <input type="text" class="form-input" id="edPaigaamThankYouText" value="${escapeAttr(data.thankYouText || `I just opened my birthday surprise 🥹💕 Thank you, ${data.senderName || 'Rahul'}!`)}" />
        </div>
      </div>
    `;
  },

  bind() {},

  extract(container, updated) {
    const map = [
      ['#edPaigaamPasscode', 'passcode', true],
      ['#edPaigaamPasscodeHint', 'passcodeHint', false],
      ['#edPaigaamCameoImage', 'cameoImage', false],
      ['#edPaigaamQuestion', 'questionPrompt', false],
      ['#edPaigaamLetterSalutation', 'letterSalutation', false],
      ['#edPaigaamLetterSignoff', 'letterSignoff', false],
      ['#edPaigaamLetterText', 'letterText', false],
      ['#edPaigaamVoiceTitle', 'voiceTitle', false],
      ['#edPaigaamVoiceUrl', 'voiceUrl', false],
      ['#edPaigaamSongTitle', 'songTitle', false],
      ['#edPaigaamSongUrl', 'songUrl', false],
      ['#edPaigaamFinaleTitle', 'finaleTitle', false],
      ['#edPaigaamFinaleLine', 'finaleLine', false],
      ['#edPaigaamThankYouText', 'thankYouText', false]
    ];
    map.forEach(([sel, key, trim]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = trim ? el.value.trim() : el.value;
    });

    const elNo = container.querySelector('#edPaigaamNoMessages');
    if (elNo) updated.noMessages = elNo.value.split('\n').map((s) => s.trim()).filter(Boolean);

    const elNotes = container.querySelector('#edPaigaamLoveNotes');
    if (elNotes) updated.loveNotes = elNotes.value.split('\n').map((s) => s.trim()).filter(Boolean);

    const elReasons = container.querySelector('#edPaigaamReasons');
    if (elReasons) updated.reasonsList = elReasons.value.split('\n').map((s) => s.trim()).filter(Boolean);

    const paigaamPols = extractGenPols(container, 'paigaam');
    if (paigaamPols.length > 0) {
      updated.polaroids = paigaamPols.map((p) => ({
        image: p.image,
        caption: p.title,
        title: p.title,
        note: p.note
      }));
    }
  }
};

export const paigaamBloomEditor = {
  render(specificBox, data) {
    const reasons = Array.isArray(data.reasons) && data.reasons.length
      ? data.reasons.join('\n')
      : 'The effortless warmth you bring into every ordinary room the second you smile.\nHow your laughter turns heavy days into stories we never want to stop retelling.\nYour quiet courage, kindness, and the gentle way you remember every small detail.\nThe unmistakable feeling of coming home whenever my hand finds yours.';
    const promises = Array.isArray(data.promises) && data.promises.length
      ? data.promises.join('\n')
      : 'Always listen closely to your unspoken thoughts.\nProtect your peace and celebrate your smallest victories.\nNever stop courting you with little surprises and handwritten notes.\nWalk beside you through every birthday season to come.';
    const pols = (Array.isArray(data.polaroids) && data.polaroids.length > 0)
      ? data.polaroids
      : (Array.isArray(data.photos) ? data.photos : []).map((url, idx) => ({
          image: typeof url === 'string' ? url : (url?.url || url?.image || ''),
          title: (url && url.caption) || `Memory 0${idx + 1}`,
          note: (url && url.note) || ''
        }));

    specificBox.innerHTML = `
      <div class="section-title">🌹 Paigaam Bloom · 12-Act 3D Romance Birthday</div>
      <div class="editor-grid-2">
        <div class="form-group">
          <label class="form-label">4-Digit Locket Passcode</label>
          <input type="text" maxlength="4" class="form-input" id="edPbbPasscode" value="${escapeAttr(data.passcode || '1402')}" placeholder="1402" />
        </div>
        <div class="form-group">
          <label class="form-label">Heart Garden Headline (Act IV)</label>
          <input type="text" class="form-input" id="edPbbHeroTitle" value="${escapeAttr(data.heroTitle || `Happy Birthday, ${data.recipientName || 'My Love'}`)}" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Birthday Paigaam Letter (Act VII Cotton Paper)</label>
        <textarea rows="5" class="form-textarea" id="edPbbLetterText" placeholder="Leave blank for poetic birthday default...">${escapeText(data.letterText || '')}</textarea>
      </div>

      <div class="editor-grid-2">
        <div class="form-group">
          <label class="form-label">Reasons I Cherish You (One per line, Act VI)</label>
          <textarea rows="4" class="form-textarea" id="edPbbReasons">${escapeText(reasons)}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Firefly Bridge Promises (One per line, Act IX)</label>
          <textarea rows="4" class="form-textarea" id="edPbbPromises">${escapeText(promises)}</textarea>
        </div>
      </div>

      ${renderGenPolaroidsBlock('pbb', '3D Polaroid Orbit & Scrapbook Photos (Act VIII)', pols)}
    `;
  },

  bind() {},

  extract(container, updated) {
    const code = container.querySelector('#edPbbPasscode');
    if (code) updated.passcode = code.value.replace(/\D/g, '').slice(0, 4) || '1402';

    const hero = container.querySelector('#edPbbHeroTitle');
    if (hero) updated.heroTitle = hero.value;

    const letter = container.querySelector('#edPbbLetterText');
    if (letter) updated.letterText = letter.value;

    const reasons = container.querySelector('#edPbbReasons');
    if (reasons) updated.reasons = reasons.value.split('\n').map((s) => s.trim()).filter(Boolean);

    const promises = container.querySelector('#edPbbPromises');
    if (promises) updated.promises = promises.value.split('\n').map((s) => s.trim()).filter(Boolean);

    const pols = extractGenPols(container, 'pbb');
    if (pols.length > 0) {
      updated.polaroids = pols.map((p) => ({
        url: p.image,
        image: p.image,
        caption: p.title,
        title: p.title,
        note: p.note
      }));
    }
  }
};

export const handmadeBirthdayEditor = {
  render(specificBox, data) {
    const heroPhoto = data.heroImage || data.heroPhoto || '/images/showcase/party-toast.webp';
    const favsText = (Array.isArray(data.favoriteThings) && data.favoriteThings.length
      ? data.favoriteThings.map((item) => (typeof item === 'string' ? item : item?.text || '')).filter(Boolean)
      : [
          'Your smile',
          'Your kindness',
          'Your random talks',
          'The way you make everyone happy',
          'The little things you do',
          'Your energy'
        ]).join('\n');
    const pols = (Array.isArray(data.polaroids) && data.polaroids.length > 0)
      ? data.polaroids.map((p, idx) => ({
          image: p.image || p.src || '',
          title: p.caption || p.title || `memory ${idx + 1}`,
          note: p.note || ''
        }))
      : [
          { image: '/images/showcase/celebration-gift.webp', title: 'best day ever', note: '' },
          { image: '/images/showcase/couple-memories.webp', title: 'always laughing', note: '' },
          { image: '/images/couple/couple-07.webp', title: 'that smile of yours', note: '' },
          { image: '/images/couple/couple-06.webp', title: 'pure joy', note: '' },
          { image: '/images/couple/couple-03.webp', title: 'my favourite human', note: '' },
          { image: '/images/couple/couple-02.webp', title: 'more adventures soon', note: '' }
        ];

    specificBox.innerHTML = `
      <div class="section-title">🎀 Handmade Birthday Scrapbook</div>
      <div class="editor-grid-2">
        <div class="form-group">
          <label class="form-label">Hero Polaroid Photo</label>
          <div style="display:flex; gap:10px; align-items:center;">
            <img src="${escapeAttr(heroPhoto)}" alt="Birthday hero portrait" id="hbHeroThumb" style="width:52px; height:52px; object-fit:cover; border-radius:10px; border:1px solid var(--border-subtle);" />
            <label class="btn-file-upload" style="width:auto; font-size:12px;">
              📷 Upload Portrait
              <input type="file" id="hbHeroUpload" accept="image/*" style="display:none;" />
            </label>
          </div>
          <input type="hidden" id="edHbHeroImage" value="${escapeAttr(heroPhoto)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Hero Polaroid Caption</label>
          <input type="text" class="form-input" id="edHbHeroCaption" value="${escapeAttr(data.heroCaption || 'my favourite person')}" placeholder="my favourite person" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">6 Things I Love About You (One per line, Flip Cards)</label>
        <textarea rows="5" class="form-textarea" id="edHbFavThings">${escapeText(favsText)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Sealed Final Letter (Step 8 · Supports {{NAME}})</label>
        <textarea rows="5" class="form-textarea" id="edHbFinalLetter">${escapeText(
          data.finalLetter ||
          'Dear {{NAME}},\n\nI don\'t know if words can ever explain how special you are, but I hope this little page reminds you of it.\n\nThank you for being you.\n\nKeep smiling.\nKeep shining.\nAnd never forget how loved you are.\n\nHappy Birthday, {{NAME}}.'
        )}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Midnight Finale Note (Step 9)</label>
        <input type="text" class="form-input" id="edHbFinaleNote" value="${escapeAttr(data.finaleNote || 'may this year be gentle, bright and full of you')}" />
      </div>

      ${renderGenPolaroidsBlock('hb', 'Scrapbook Polaroid Rail Photos (Step 3)', pols)}
    `;
  },

  bind(container, _specificBox, { data, emitChange }) {
    bindSingleFileUpload(container.querySelector('#hbHeroUpload'), {
      getTargetInput: () => container.querySelector('#edHbHeroImage'),
      getThumbImg: () => container.querySelector('#hbHeroThumb'),
      fallbackValue: data?.heroImage || '',
      onSuccess: () => emitChange()
    });
  },

  extract(container, updated) {
    const heroImg = container.querySelector('#edHbHeroImage');
    if (heroImg) updated.heroImage = heroImg.value;

    const heroCap = container.querySelector('#edHbHeroCaption');
    if (heroCap) updated.heroCaption = heroCap.value;

    const favs = container.querySelector('#edHbFavThings');
    if (favs) {
      updated.favoriteThings = favs.value.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 6);
    }

    const finalLetter = container.querySelector('#edHbFinalLetter');
    if (finalLetter) updated.finalLetter = finalLetter.value;

    const finaleNote = container.querySelector('#edHbFinaleNote');
    if (finaleNote) updated.finaleNote = finaleNote.value;

    const pols = extractGenPols(container, 'hb');
    if (pols.length > 0) {
      updated.polaroids = pols.map((p) => ({
        image: p.image,
        caption: p.title,
        title: p.title,
        note: p.note
      }));
    }
  }
};
