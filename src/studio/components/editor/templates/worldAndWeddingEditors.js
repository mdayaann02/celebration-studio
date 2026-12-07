/**
 * @file src/studio/components/editor/templates/worldAndWeddingEditors.js
 * @description Modular editor sections for 3D worlds and wedding invitations: our_museum, ever_tide, wedding_invite.
 */

import { PRESET_IMAGES } from '../../../../config/constants.js';
import { uploadFile } from '../../../../services/mediaUploadService.js';
import { studioStore } from '../../../../state/studioStore.js';
import { escapeAttr, escapeText, bindSingleFileUpload } from '../mediaFieldHelpers.js';
import { renderGenPolaroidsBlock, extractGenPols } from '../photoListField.js';

export const museumEditor = {
  render(specificBox, data) {
    const museumPhotos = (data.photos && data.photos.length > 0) ? data.photos : (
      data.polaroids && data.polaroids.length > 0
        ? data.polaroids.map((p, i) => ({
            id: i + 1,
            image: p.image,
            title: p.caption || p.title || `Exhibit #${i + 1}`,
            date: p.date || 'Curated Moment',
            desc: p.note || ''
          }))
        : [
            { id: 1, image: '/images/couple/couple-01.webp', title: 'The Golden Spark', date: 'The Day We Met', desc: 'The exact moment our paths crossed. Every ordinary thing became magical.' },
            { id: 2, image: '/images/couple/couple-02.webp', title: 'Unstoppable Laughter', date: 'Summer Afternoon', desc: 'Laughing until our stomachs ached over silly inside jokes.' },
            { id: 3, image: '/images/couple/couple-03.webp', title: 'Quiet Sanctuary', date: 'Late Night Talks', desc: 'Sitting under the city lights, talking about childhood dreams until 3 AM.' },
            { id: 4, image: '/images/couple/couple-04.webp', title: 'Breathtaking Grace', date: 'An Unforgettable Evening', desc: 'In a room full of people, my eyes only ever search for you.' },
            { id: 5, image: '/images/couple/couple-05.webp', title: 'High Fashion & Adventure', date: 'Our Roadtrip', desc: 'Singing along at the top of our lungs with the windows down.' },
            { id: 6, image: '/images/couple/couple-08.webp', title: 'My Eternal Muse', date: 'Forever & Always', desc: 'You are not just a chapter in my story — you are the entire book.' }
          ]
    );

    specificBox.innerHTML = `
      <div class="section-title">🏛️ 3D Virtual Museum &amp; Gallery Setup</div>
      <div class="editor-help-text" style="margin-bottom:14px;">
        Giftvera-style 3D walkthrough art gallery with entrance brass dedication plaque, spotlighted gold frames, and centerpiece cinema proposal.
      </div>

      <div style="background:rgba(197,160,89,0.08); border:1.5px solid rgba(197,160,89,0.25); border-radius:12px; padding:14px; margin-bottom:16px;">
        <div style="font-weight:800; font-size:13px; color:#d4af37; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
          <span>🏛️ Entrance Brass Dedication Plaque</span>
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Museum Exhibition Title</label>
          <input type="text" class="form-input" id="edMuseumTitle" value="${escapeAttr(data.museumTitle || 'The Museum of Us')}" placeholder="e.g. The Museum of Us" />
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Dedication Subtitle</label>
          <input type="text" class="form-input" id="edMuseumSubtitle" value="${escapeAttr(data.museumSubtitle || `Dedicated to ${data.recipientName || 'My Beloved'}`)}" />
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Dedication Plaque Message</label>
          <textarea rows="3" class="form-textarea" id="edMuseumDedication">${escapeText(data.museumDedication || 'A curated exhibition of our smiles, quiet nights, and an eternal love that words could never hold.')}</textarea>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Establishment Tag / Date</label>
          <input type="text" class="form-input" id="edEstablishmentDate" value="${escapeAttr(data.establishmentDate || 'Est. November 2026')}" />
        </div>
      </div>

      <div style="background:rgba(212,35,92,0.08); border:1.5px solid rgba(212,35,92,0.25); border-radius:12px; padding:14px; margin-bottom:16px;">
        <div style="font-weight:800; font-size:13px; color:#f472b6; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
          <span>🎬 Grand Centerpiece &amp; Cinema Proposal Screen</span>
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Proposal / Big Question</label>
          <input type="text" class="form-input" id="edMuseumQuestion" value="${escapeAttr(data.proposalQuestion || 'Will you walk through every chapter of life with me?')}" />
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Proposal Subtitle / Love Note</label>
          <textarea rows="2" class="form-textarea" id="edMuseumQuestionSub">${escapeText(data.proposalSubtitle || 'Every single day with you is my greatest adventure. Will you be mine forever?')}</textarea>
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Yes Button Label</label>
          <input type="text" class="form-input" id="edMuseumYesBtn" value="${escapeAttr(data.proposalYesBtn || 'Yes, Forever & Always! 💍💖')}" />
        </div>
        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Centerpiece Artwork Title</label>
          <input type="text" class="form-input" id="edCenterpieceTitle" value="${escapeAttr(data.centerpieceTitle || 'The Masterpiece: You & Me')}" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Centerpiece Image (Cinema Focal Screen)</label>
          <div style="display:flex; gap:10px; align-items:center;">
            <img src="${escapeAttr(data.centerpieceImage || '/images/couple/couple-08.webp')}" alt="Museum centerpiece preview" id="museumCpThumb" style="width:52px; height:52px; border-radius:8px; object-fit:cover; border:1px solid #d4af37;" />
            <input type="text" class="form-input" id="edCenterpieceImage" value="${escapeAttr(data.centerpieceImage || '/images/couple/couple-08.webp')}" style="flex:1;" />
            <label class="btn-file-upload-sm" title="Upload Centerpiece Photo" style="cursor:pointer; background:rgba(212,35,92,0.15); border:1px solid #d4235c; color:#f472b6; border-radius:8px; padding:8px 12px; display:inline-flex; align-items:center; gap:4px; position:relative; flex-shrink:0;">
              <i data-lucide="camera"></i>
              <input type="file" id="fileUploadMuseumCenterpiece" accept="image/*" style="display:none;" />
            </label>
          </div>
        </div>

        <div class="form-group" style="margin-top:14px; margin-bottom:0; border-top:1px dashed rgba(212,175,55,0.3); padding-top:14px;">
          <label class="form-label" style="display:flex; justify-content:space-between; align-items:center;">
            <span>🎬 Cinema Memory Video (Plays when sitting together)</span>
            <span style="font-size:11px; color:#f472b6; font-weight:700;">MP4 / WebM</span>
          </label>
          <div style="display:flex; gap:10px; align-items:center; margin-bottom:8px;">
            <input type="text" class="form-input" id="edCenterpieceVideo" value="${escapeAttr(data.centerpieceVideo || '/video/couple_memories.mp4')}" placeholder="/video/couple_memories.mp4 or direct MP4 URL" style="flex:1;" />
            <label class="btn-file-upload-sm" id="btnUploadMuseumVideoLabel" title="Upload MP4 Video" style="cursor:pointer; background:linear-gradient(135deg, rgba(212,35,92,0.25), rgba(197,160,89,0.25)); border:1.5px solid #d4af37; color:#f5e6ca; border-radius:8px; padding:8px 12px; display:inline-flex; align-items:center; gap:6px; position:relative; flex-shrink:0; font-size:12px; font-weight:700;">
              <i data-lucide="film"></i> <span id="museumVideoBtnText">Upload MP4</span>
              <input type="file" id="fileUploadMuseumVideo" accept="video/mp4,video/webm,video/*" style="display:none;" />
            </label>
          </div>
          <div id="museumVideoUploadProgress" style="display:none; font-size:11px; color:#d4af37; font-weight:700; margin-bottom:6px; align-items:center; gap:6px;">
            <span id="museumVideoUploadProgressText">Uploading: 0%</span>
          </div>
          <div id="museumVideoPreviewBox" style="position:relative; width:100%; border-radius:8px; overflow:hidden; background:#0a0808; border:1px solid rgba(212,175,55,0.3);">
            <video id="museumVideoPreview" src="${escapeAttr(data.centerpieceVideo || '/video/couple_memories.mp4')}" controls style="width:100%; max-height:160px; display:block; object-fit:contain; background:#000;"></video>
          </div>
          <div style="font-size:11px; color:#94a3b8; margin-top:6px; display:flex; align-items:center; gap:4px;">
            <i data-lucide="sparkles" style="width:12px; height:12px; color:#d4af37;"></i>
            <span>This video screens on the grand cinema rotunda wall automatically when both lovers sit together on the gallery bench.</span>
          </div>
        </div>
      </div>

      <div style="font-weight:700; font-size:13px; color:#d4af37; margin: 18px 0 8px; display:flex; align-items:center; justify-content:space-between;">
        <span>🖼️ Curated Exhibition Artworks (Frames on Left &amp; Right):</span>
        <span style="font-size:11px; color:#94a3b8;">${museumPhotos.length} Artwork${museumPhotos.length !== 1 ? 's' : ''}</span>
      </div>
      <div class="editor-help-text" style="margin-bottom:10px;">
        Photos will be hung in 3D gold frames along the museum corridor with individual spotlights and brass nameplates:
      </div>

      <div id="museumArtworksList">
        ${museumPhotos.map((p, i) => `
          <div class="sub-card-editor museum-photo-row" data-i="${i}" style="background:rgba(20,16,14,0.6); border:1px solid rgba(212,175,55,0.2); border-radius:12px; padding:12px; margin-bottom:12px;">
            <div class="bcard-top-row" style="display:flex; gap:10px; align-items:center; margin-bottom:8px;">
              <div class="bcard-drag-handle" title="Drag to reorder" style="cursor:grab; color:#94a3b8;"><i data-lucide="grip-vertical"></i></div>
              <div class="bcard-thumb-wrap" style="position:relative; width:52px; height:52px;">
                <img src="${escapeAttr(p.image)}" alt="Museum frame photo ${i + 1}" class="bcard-thumb" id="museumThumb_${i}" onerror="this.src='/images/couple/couple-01.webp'" style="width:52px; height:52px; border-radius:8px; object-fit:cover; border:1px solid #d4af37;" />
                <label class="btn-museum-cam-badge" title="Upload Photo" style="position:absolute; bottom:-4px; right:-4px; top:auto; left:auto; background:#111; color:#d4af37; border-radius:50%; width:22px; height:22px; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:10px; border:1px solid #d4af37; z-index:3;">
                  <i data-lucide="camera" style="width:12px; height:12px;"></i>
                  <input type="file" class="file-upload-museum-photo" data-i="${i}" accept="image/*" style="display:none;" />
                </label>
              </div>
              <div class="bcard-caption-col" style="flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <span class="bcard-num-badge" style="font-size:11px; font-weight:800; color:#d4af37;">🖼️ EXHIBIT #${i + 1}</span>
                  <button type="button" class="btn-del-museum-photo" data-i="${i}" title="Remove artwork" style="background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.3); color:#f87171; border-radius:6px; padding:2px 8px; font-size:11px; cursor:pointer;">
                    <i data-lucide="trash-2"></i>
                  </button>
                </div>
                <input type="text" class="form-input museum-photo-title" data-i="${i}" value="${escapeAttr(p.title || '')}" placeholder="Artwork Title (e.g. The Golden Spark)" />
              </div>
            </div>

            <div class="bcard-presets-chips" style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
              <span class="preset-chip-label" style="font-size:11px; color:#94a3b8; align-self:center;">Quick Pick:</span>
              ${PRESET_IMAGES.slice(0, 5).map((preset) => `
                <button type="button" class="btn-quick-museum-preset" data-i="${i}" data-src="${preset.src}">${preset.label}</button>
              `).join('')}
            </div>

            <div style="display:flex; gap:8px; margin-bottom:6px;">
              <input type="text" class="form-input museum-photo-img" data-i="${i}" value="${escapeAttr(p.image)}" placeholder="Image URL (or tap camera icon)" style="flex:2;" />
              <input type="text" class="form-input museum-photo-date" data-i="${i}" value="${escapeAttr(p.date || '')}" placeholder="Date / Tag (e.g. Summer 2023)" style="flex:1;" />
            </div>
            <textarea rows="2" class="form-textarea museum-photo-desc" data-i="${i}" placeholder="Curatorial Memory Note (shown when inspected in 3D)...">${escapeText(p.desc || '')}</textarea>
          </div>
        `).join('')}
      </div>

      <button type="button" class="btn-add-museum-photo" id="btnAddMuseumPhoto" style="margin-top:8px; width:100%; background:rgba(197,160,89,0.15); border:1.5px dashed #c5a059; color:#f5e6ca; padding:10px 14px; border-radius:10px; font-size:13px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
        <i data-lucide="plus-circle"></i> Add Exhibition Artwork
      </button>
    `;
  },

  bind(_container, specificBox, { data, emitChange, rerender }) {
    bindSingleFileUpload(specificBox.querySelector('#fileUploadMuseumCenterpiece'), {
      getTargetInput: () => specificBox.querySelector('#edCenterpieceImage'),
      getThumbImg: () => specificBox.querySelector('#museumCpThumb'),
      onSuccess: () => emitChange()
    });

    const videoUpload = specificBox.querySelector('#fileUploadMuseumVideo');
    const edVideoInput = specificBox.querySelector('#edCenterpieceVideo');
    const videoPreview = specificBox.querySelector('#museumVideoPreview');
    const videoBtnText = specificBox.querySelector('#museumVideoBtnText');
    const videoProgressBox = specificBox.querySelector('#museumVideoUploadProgress');
    const videoProgressText = specificBox.querySelector('#museumVideoUploadProgressText');

    videoUpload?.addEventListener('change', async (e) => {
      const file = e.target?.files?.[0];
      if (!file) return;

      try {
        const instantUrl = URL.createObjectURL(file);
        if (videoPreview) {
          videoPreview.src = instantUrl;
          videoPreview.load();
        }
        if (edVideoInput) edVideoInput.value = instantUrl;
      } catch {
        // ignore object URL errors
      }

      if (videoProgressBox) videoProgressBox.style.display = 'flex';
      if (videoProgressText) videoProgressText.textContent = 'Uploading: 0%...';
      if (videoBtnText) videoBtnText.textContent = 'Uploading...';

      try {
        const res = await uploadFile(file, (pct) => {
          if (videoProgressText) videoProgressText.textContent = `Uploading: ${pct}%...`;
        });

        if (res?.success && res.url) {
          if (edVideoInput) edVideoInput.value = res.url;
          if (videoPreview) {
            videoPreview.src = res.url;
            videoPreview.load();
          }
          if (videoProgressText) {
            videoProgressText.textContent = '✓ Video uploaded successfully!';
            videoProgressText.style.color = '#34d399';
          }
          if (videoBtnText) videoBtnText.textContent = 'Change MP4';
          emitChange();
        } else {
          if (videoProgressText) {
            videoProgressText.textContent = res?.error || 'Upload error. Video saved locally.';
            videoProgressText.style.color = '#f87171';
          }
          if (videoBtnText) videoBtnText.textContent = 'Retry Upload';
          emitChange();
        }
      } catch (err) {
        studioStore.notify({
          type: 'error',
          title: 'Video Upload Failed',
          subtitle: err instanceof Error ? err.message : 'Unexpected upload error.'
        });
      }
    });

    edVideoInput?.addEventListener('input', () => {
      if (videoPreview) {
        videoPreview.src = edVideoInput.value;
        videoPreview.load();
      }
      emitChange();
    });

    specificBox.querySelectorAll('.file-upload-museum-photo').forEach((inp) => {
      const i = inp.getAttribute('data-i');
      bindSingleFileUpload(inp, {
        getTargetInput: () => specificBox.querySelector(`.museum-photo-img[data-i="${i}"]`),
        getThumbImg: () => specificBox.querySelector(`#museumThumb_${i}`),
        onSuccess: () => emitChange()
      });
    });

    specificBox.querySelectorAll('.btn-quick-museum-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = btn.getAttribute('data-i');
        const src = btn.getAttribute('data-src');
        const imgInput = specificBox.querySelector(`.museum-photo-img[data-i="${i}"]`);
        const thumb = specificBox.querySelector(`#museumThumb_${i}`);
        if (imgInput) imgInput.value = src;
        if (thumb) thumb.src = src;
        emitChange();
      });
    });

    function readMuseumRows() {
      const rows = specificBox.querySelectorAll('.museum-photo-row');
      return Array.from(rows).map((row, i) => ({
        id: i + 1,
        image: row.querySelector('.museum-photo-img')?.value || '/images/couple/couple-01.webp',
        title: row.querySelector('.museum-photo-title')?.value || `Exhibit #${i + 1}`,
        date: row.querySelector('.museum-photo-date')?.value || '',
        desc: row.querySelector('.museum-photo-desc')?.value || ''
      }));
    }

    specificBox.querySelectorAll('.btn-del-museum-photo').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number.parseInt(btn.getAttribute('data-i') || '-1', 10);
        const currentPhotos = readMuseumRows();
        if (idx >= 0 && idx < currentPhotos.length) {
          currentPhotos.splice(idx, 1);
          data.photos = currentPhotos;
          data.polaroids = currentPhotos.map((p) => ({ image: p.image, caption: p.title, date: p.date, note: p.desc }));
          rerender();
          emitChange();
        }
      });
    });

    specificBox.querySelector('#btnAddMuseumPhoto')?.addEventListener('click', () => {
      const currentPhotos = readMuseumRows();
      currentPhotos.push({
        id: currentPhotos.length + 1,
        image: '/images/couple/couple-01.webp',
        title: 'New Exhibition Artwork',
        date: 'Precious Memory',
        desc: 'A golden memory preserved forever in our museum.'
      });
      data.photos = currentPhotos;
      data.polaroids = currentPhotos.map((p) => ({ image: p.image, caption: p.title, date: p.date, note: p.desc }));
      rerender();
      emitChange();
    });
  },

  extract(container, updated) {
    const map = [
      ['#edMuseumTitle', 'museumTitle'],
      ['#edMuseumSubtitle', 'museumSubtitle'],
      ['#edMuseumDedication', 'museumDedication'],
      ['#edEstablishmentDate', 'establishmentDate'],
      ['#edMuseumQuestion', 'proposalQuestion'],
      ['#edMuseumQuestionSub', 'proposalSubtitle'],
      ['#edMuseumYesBtn', 'proposalYesBtn'],
      ['#edCenterpieceTitle', 'centerpieceTitle'],
      ['#edCenterpieceImage', 'centerpieceImage'],
      ['#edCenterpieceVideo', 'centerpieceVideo']
    ];
    map.forEach(([sel, key]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = el.value;
    });

    const photoRows = container.querySelectorAll('.museum-photo-row');
    if (photoRows.length > 0) {
      const pArr = Array.from(photoRows).map((row, idx) => ({
        id: idx + 1,
        image: row.querySelector('.museum-photo-img')?.value || '/images/couple/couple-01.webp',
        title: row.querySelector('.museum-photo-title')?.value || `Exhibit #${idx + 1}`,
        date: row.querySelector('.museum-photo-date')?.value || '',
        desc: row.querySelector('.museum-photo-desc')?.value || ''
      }));
      updated.photos = pArr;
      updated.polaroids = pArr.map((p) => ({ image: p.image, caption: p.title, date: p.date, note: p.desc }));
    }
  }
};

export const everTideEditor = {
  render(specificBox, data) {
    const etPols = (data.photos && data.photos.length > 0)
      ? data.photos.map((p) => ({ title: p.title || '', image: p.image || '/images/couple/couple-01.webp', note: p.desc || '' }))
      : ((data.polaroids && data.polaroids.length > 0)
          ? data.polaroids.map((p) => ({ title: p.caption || p.title || '', image: p.image || '/images/couple/couple-01.webp', note: p.note || '' }))
          : [
              { title: 'Golden Horizon', image: '/images/couple/couple-01.webp', note: 'Standing by the tide watching the sky catch fire while talking for hours.' },
              { title: 'Salt Air & Laughter', image: '/images/couple/couple-02.webp', note: 'Windows rolled down, ocean breeze in your hair, and laughter that never fades.' },
              { title: 'Lantern Twilight', image: '/images/couple/couple-03.webp', note: 'Quiet whispers beside the shoreline bonfire under the emerging stars.' },
              { title: 'Breathtaking Grace', image: '/images/couple/couple-04.webp', note: 'Even the brightest sunset fades beside the warmth of your smile.' },
              { title: 'Island Footprints', image: '/images/couple/couple-05.webp', note: 'Two sets of footprints side by side along the wet shore.' },
              { title: 'My Forever Tide', image: '/images/couple/couple-08.webp', note: 'Like the ocean and the shore, my heart always returns to you.' }
            ]);

    specificBox.innerHTML = `
      <div class="section-title">🌅✈️ Ever Tide 3D Sunset Island</div>
      <div class="editor-help-text" style="margin-bottom:14px;">
        Full-3D coastal sunset island with real-time reflective ocean, sky banner biplane, driftwood memory easels, sunset pier cinema, and live multiplayer proposal.
      </div>

      <div style="background:rgba(251,146,60,0.08); border:1px solid rgba(251,146,60,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#ea580c; font-size:14px; font-weight:700; margin-bottom:10px;">🏝️ Island Banner &amp; Carved Sand Heart</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Island Title</label>
            <input type="text" class="form-input" id="edEtIslandTitle" value="${escapeAttr(data.islandTitle || 'Ever Tide Island')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Island Subtitle</label>
            <input type="text" class="form-input" id="edEtIslandSubtitle" value="${escapeAttr(data.islandSubtitle || 'A Private Sunset Cove Built For Us')}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Sky Airplane Banner Message</label>
          <input type="text" class="form-input" id="edEtPlaneMessage" value="${escapeAttr(data.planeMessage || 'Sophie, will you marry me? ~ Daniel')}" />
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Sand Name 1</label>
            <input type="text" class="form-input" id="edEtSandSender" value="${escapeAttr(data.sandSender || data.senderName || 'Daniel')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Sand Name 2</label>
            <input type="text" class="form-input" id="edEtSandRecipient" value="${escapeAttr(data.sandRecipient || data.recipientName || 'Sophie')}" />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Couple Photo (Sky Banner &amp; Pier Screen)</label>
          <div style="display:flex; gap:10px; align-items:center;">
            <img src="${escapeAttr(data.couplePhoto || '/images/couple/couple-01.webp')}" alt="Couple banner photo" id="etCoupleThumb" style="width:48px; height:48px; border-radius:8px; object-fit:cover; border:1px solid #fb923c;" onerror="this.src='/images/couple/couple-01.webp'" />
            <input type="text" class="form-input" id="edEtCouplePhoto" value="${escapeAttr(data.couplePhoto || '/images/couple/couple-01.webp')}" style="flex:1;" />
            <label class="btn-file-upload-sm" title="Upload Couple Photo" style="cursor:pointer; background:rgba(251,146,60,0.16); border:1px solid #fb923c; color:#ea580c; border-radius:8px; padding:8px 12px; display:inline-flex; align-items:center; gap:4px; flex-shrink:0;">
              <i data-lucide="camera"></i>
              <input type="file" id="fileUploadEtCouplePhoto" accept="image/*" style="display:none;" />
            </label>
          </div>
        </div>
      </div>

      <div style="background:rgba(244,63,94,0.08); border:1px solid rgba(244,63,94,0.28); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#f43f5e; font-size:14px; font-weight:700; margin-bottom:10px;">💍 Pier Cinema &amp; Sunset Proposal</h4>
        <div class="form-group">
          <label class="form-label">Proposal / Big Question</label>
          <input type="text" class="form-input" id="edEtQuestion" value="${escapeAttr(data.proposalQuestion || 'Will you walk every shoreline of life with me?')}" />
        </div>
        <div class="form-group">
          <label class="form-label">Proposal Love Note</label>
          <textarea rows="2" class="form-textarea" id="edEtQuestionSub">${escapeText(data.proposalSubtitle || 'From golden sunsets to starlit tides, every wave brings me closer to you.')}</textarea>
        </div>
        <div class="editor-grid-2">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Yes Button Label</label>
            <input type="text" class="form-input" id="edEtYesBtn" value="${escapeAttr(data.proposalYesBtn || 'Yes, Forever & Always! 💍💖')}" />
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Pier Cinema Video URL (MP4)</label>
            <input type="text" class="form-input" id="edEtCenterpieceVideo" value="${escapeAttr(data.centerpieceVideo || '/video/couple_memories.mp4')}" />
          </div>
        </div>
      </div>

      ${renderGenPolaroidsBlock('et', 'Boardwalk Driftwood Memory Frames', etPols)}
    `;
  },

  bind(_container, specificBox, { emitChange }) {
    bindSingleFileUpload(specificBox.querySelector('#fileUploadEtCouplePhoto'), {
      getTargetInput: () => specificBox.querySelector('#edEtCouplePhoto'),
      getThumbImg: () => specificBox.querySelector('#etCoupleThumb'),
      onSuccess: () => emitChange()
    });
  },

  extract(container, updated) {
    const map = [
      ['#edEtIslandTitle', 'islandTitle'],
      ['#edEtIslandSubtitle', 'islandSubtitle'],
      ['#edEtPlaneMessage', 'planeMessage'],
      ['#edEtSandSender', 'sandSender'],
      ['#edEtSandRecipient', 'sandRecipient'],
      ['#edEtCouplePhoto', 'couplePhoto'],
      ['#edEtQuestion', 'proposalQuestion'],
      ['#edEtQuestionSub', 'proposalSubtitle'],
      ['#edEtYesBtn', 'proposalYesBtn'],
      ['#edEtCenterpieceVideo', 'centerpieceVideo']
    ];
    map.forEach(([sel, key]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = el.value;
    });

    const etPols = extractGenPols(container, 'et');
    if (etPols.length > 0) {
      updated.photos = etPols.map((p, idx) => ({
        id: idx + 1,
        image: p.image,
        title: p.title || `Sunset Memory #${idx + 1}`,
        date: 'Coastal Chapter',
        desc: p.note || ''
      }));
      updated.polaroids = etPols;
    }
  }
};

function extractWeddingFns(container, data) {
  const cards = container.querySelectorAll('.wedding-fn-card');
  if (cards.length === 0) return data.functions || [];
  const origFns = data.functions || [];
  return Array.from(cards).map((c, idx) => {
    const orig = origFns[idx] || {};
    const fullDate = c.querySelector('.wfn-date')?.value || orig.date || '';
    let weekday = orig.weekday || '';
    if (!weekday && fullDate.includes(',')) {
      weekday = fullDate.split(',')[0].trim();
    }
    return {
      id: orig.id || `fn_${idx + 1}`,
      name: c.querySelector('.wfn-name')?.value || orig.name || 'Ceremony',
      subtitle: c.querySelector('.wfn-sub')?.value || orig.subtitle || '',
      weekday,
      date: fullDate,
      time: c.querySelector('.wfn-time')?.value || orig.time || '',
      venueName: c.querySelector('.wfn-venue')?.value || orig.venueName || '',
      venueAddress: c.querySelector('.wfn-address')?.value || orig.venueAddress || '',
      dressCode: c.querySelector('.wfn-dress')?.value || orig.dressCode || '',
      image: c.querySelector('.wfn-img')?.value || orig.image || 'https://media.shubhweds.in/template-6/function-wedding.webp',
      accent: orig.accent || '#a8485e',
      mapUrl: orig.mapUrl || ''
    };
  });
}

function createWeddingLikeEditor(cfg) {
  return {
    render(specificBox, data) {
      const fns = (data.functions && data.functions.length > 0) ? data.functions : cfg.defaultFunctions;
      const gal = (data.gallery && data.gallery.length > 0) ? data.gallery : cfg.defaultGallery;
      const blessingsList = (data.blessings && data.blessings.length > 0)
        ? data.blessings.join('\n')
        : cfg.defaultBlessings.join('\n');

      let rsvpsCount = 0;
      try {
        const stored = JSON.parse(localStorage.getItem(cfg.rsvpStorageKey) || '[]');
        rsvpsCount = stored.length;
      } catch {
        // ignore storage error
      }

      specificBox.innerHTML = `
        <div class="section-title">${cfg.sectionTitle}</div>

        <div style="background:rgba(168,72,94,0.08); border:1px solid rgba(168,72,94,0.22); border-radius:12px; padding:16px; margin-bottom:18px;">
          <h4 style="color:${cfg.accentColor}; font-size:14px; font-weight:700; margin-bottom:10px;">👑 Groom, Bride &amp; Family Lineage</h4>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">Groom's Name</label>
              <input type="text" class="form-input" id="edWeddingGroom" value="${escapeAttr(data.groomName || 'You')}" />
            </div>
            <div class="form-group">
              <label class="form-label">Groom's Parents (S/O)</label>
              <input type="text" class="form-input" id="edWeddingGroomParents" value="${escapeAttr(data.groomParents || cfg.groomParents)}" />
            </div>
          </div>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">Bride's Name</label>
              <input type="text" class="form-input" id="edWeddingBride" value="${escapeAttr(data.brideName || 'Your Beloved')}" />
            </div>
            <div class="form-group">
              <label class="form-label">Bride's Parents (D/O)</label>
              <input type="text" class="form-input" id="edWeddingBrideParents" value="${escapeAttr(data.brideParents || cfg.brideParents)}" />
            </div>
          </div>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">Families Signoff Line</label>
              <input type="text" class="form-input" id="edWeddingFamiliesLine" value="${escapeAttr(data.familiesLine || cfg.familiesLine)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Wedding Hashtag</label>
              <input type="text" class="form-input" id="edWeddingHashtag" value="${escapeAttr(data.hashtag || cfg.hashtag)}" />
            </div>
          </div>
        </div>

        <div style="background:rgba(201,169,110,0.1); border:1px solid rgba(201,169,110,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
          <h4 style="color:#8f6f3c; font-size:14px; font-weight:700; margin-bottom:10px;">${cfg.invocationSectionTitle}</h4>
          <div class="form-group">
            <label class="form-label">${cfg.invocationLabel}</label>
            <input type="text" class="form-input" id="edWeddingInvocation" value="${escapeAttr(data.invocation || cfg.invocation)}" />
          </div>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">${cfg.verse1Label}</label>
              <input type="text" class="form-input" id="edWeddingShloka1" value="${escapeAttr(data.shlokaLine1 || cfg.shlokaLine1)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${cfg.verse2Label}</label>
              <input type="text" class="form-input" id="edWeddingShloka2" value="${escapeAttr(data.shlokaLine2 || cfg.shlokaLine2)}" />
            </div>
          </div>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">${cfg.blessingIntroLabel}</label>
              <input type="text" class="form-input" id="edWeddingBlessingIntro" value="${escapeAttr(data.blessingIntro || cfg.blessingIntro)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Invitation Kicker</label>
              <input type="text" class="form-input" id="edWeddingInvitationKicker" value="${escapeAttr(data.invitationKicker || cfg.invitationKicker)}" />
            </div>
          </div>
        </div>

        <div style="background:rgba(85,101,63,0.08); border:1px solid rgba(85,101,63,0.22); border-radius:12px; padding:16px; margin-bottom:18px;">
          <h4 style="color:#55653f; font-size:14px; font-weight:700; margin-bottom:10px;">${cfg.dateSectionTitle}</h4>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">Ceremony Date &amp; Time (auto-fills display &amp; scratch card)</label>
              <input type="datetime-local" class="form-input" id="edWeddingEventDate" value="${escapeAttr((data.eventDate || '2027-02-21T19:00').substring(0, 16))}" />
            </div>
            <div class="form-group">
              <label class="form-label">Display Date (optional override)</label>
              <input type="text" class="form-input" id="edWeddingDateDisplay" value="${escapeAttr(data.weddingDateDisplay || 'Sunday, 21st February 2027')}" />
            </div>
          </div>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">Ceremony Title</label>
              <input type="text" class="form-input" id="edWeddingCeremonyTitle" value="${escapeAttr(data.ceremonyTitle || cfg.ceremonyTitle)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Venue Name</label>
              <input type="text" class="form-input" id="edWeddingVenueName" value="${escapeAttr(data.venueName || cfg.venueName)}" />
            </div>
          </div>
          <div class="editor-grid-2">
            <div class="form-group">
              <label class="form-label">Venue City</label>
              <input type="text" class="form-input" id="edWeddingVenueCity" value="${escapeAttr(data.venueCity || cfg.venueCity)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Google Maps Directions URL</label>
              <input type="text" class="form-input" id="edWeddingMapUrl" value="${escapeAttr(data.mapUrl || cfg.mapUrl)}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Venue Full Address</label>
            <input type="text" class="form-input" id="edWeddingVenueAddress" value="${escapeAttr(data.venueAddress || cfg.venueAddress)}" />
          </div>

          <div style="font-size:12px; font-weight:700; color:#55653f; margin-top:12px; margin-bottom:6px;">Scratch Card Date Elements (auto-synced, editable):</div>
          <div class="editor-grid-4" style="display:grid; grid-template-columns: repeat(4, 1fr); gap:8px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:10px;">Day</label>
              <input type="text" class="form-input" id="edWeddingSaveDay" value="${escapeAttr(data.saveDateDay || 'Sunday')}" />
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:10px;">Date Num</label>
              <input type="text" class="form-input" id="edWeddingSaveNum" value="${escapeAttr(data.saveDateNum || '21')}" />
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:10px;">Month</label>
              <input type="text" class="form-input" id="edWeddingSaveMonth" value="${escapeAttr(data.saveDateMonth || 'February')}" />
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:10px;">Year</label>
              <input type="text" class="form-input" id="edWeddingSaveYear" value="${escapeAttr(data.saveDateYear || '2027')}" />
            </div>
          </div>
        </div>

        <div style="background:rgba(232,184,92,0.1); border:1px solid rgba(232,184,92,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h4 style="color:#b45309; font-size:14px; font-weight:700; margin:0;">✨ Itinerary &amp; Ceremonies (${fns.length})</h4>
            <button type="button" id="btnAddWeddingFn" style="background:rgba(245,158,11,0.2); border:1px solid #f59e0b; color:#b45309; padding:4px 10px; border-radius:8px; font-size:11px; font-weight:700; cursor:pointer;">
              + Add Ceremony
            </button>
          </div>

          <div id="weddingFnsList">
            ${fns.map((fn, i) => `
              <div class="sub-card-editor wedding-fn-card" data-idx="${i}" style="margin-bottom:12px; background:rgba(255,255,255,0.7); border:1px solid rgba(205,177,126,0.5); border-radius:10px; padding:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                  <span style="font-weight:700; font-size:12px; color:var(--text);">Ceremony #${i + 1}: ${escapeText(fn.name)}</span>
                  <button type="button" class="btn-del-wedding-fn" data-idx="${i}" style="background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.3); color:#f87171; border-radius:6px; padding:2px 8px; font-size:11px; cursor:pointer;">
                    <i data-lucide="trash-2"></i> Delete
                  </button>
                </div>
                <div class="editor-grid-2">
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" style="font-size:10px;">Event Name</label>
                    <input type="text" class="form-input wfn-name" value="${escapeAttr(fn.name)}" />
                  </div>
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" style="font-size:10px;">Subtitle</label>
                    <input type="text" class="form-input wfn-sub" value="${escapeAttr(fn.subtitle || '')}" />
                  </div>
                </div>
                <div class="editor-grid-2">
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" style="font-size:10px;">Date</label>
                    <input type="text" class="form-input wfn-date" value="${escapeAttr(fn.date)}" />
                  </div>
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" style="font-size:10px;">Time</label>
                    <input type="text" class="form-input wfn-time" value="${escapeAttr(fn.time)}" />
                  </div>
                </div>
                <div class="editor-grid-2">
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" style="font-size:10px;">Venue Name</label>
                    <input type="text" class="form-input wfn-venue" value="${escapeAttr(fn.venueName)}" />
                  </div>
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" style="font-size:10px;">Dress Code</label>
                    <input type="text" class="form-input wfn-dress" value="${escapeAttr(fn.dressCode || '')}" />
                  </div>
                </div>
                <div class="form-group" style="margin-bottom:6px;">
                  <label class="form-label" style="font-size:10px;">Venue Full Address</label>
                  <input type="text" class="form-input wfn-address" value="${escapeAttr(fn.venueAddress || '')}" />
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label" style="font-size:10px;">Ceremony Photo URL (or tap to upload)</label>
                  <div style="display:flex; gap:6px;">
                    <input type="text" class="form-input wfn-img" value="${escapeAttr(fn.image || '')}" />
                    <label class="btn-thumb-upload" title="Upload photo" style="cursor:pointer; padding:6px 10px; background:#fff; border:1px solid #ccc; border-radius:6px;">
                      <i data-lucide="camera"></i>
                      <input type="file" class="file-upload-wedding-fn" data-idx="${i}" accept="image/*" style="display:none;" />
                    </label>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background:rgba(205,177,126,0.12); border:1px solid rgba(205,177,126,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
          <h4 style="color:#8f6f3c; font-size:14px; font-weight:700; margin-bottom:10px;">📸 Moments Gallery (4 Photos)</h4>
          <div id="weddingGalList">
            ${gal.map((g, i) => `
              <div class="sub-card-editor wedding-gal-card" data-idx="${i}" style="margin-bottom:10px; background:rgba(255,255,255,0.7); border:1px solid rgba(205,177,126,0.4); border-radius:8px; padding:10px;">
                <div style="display:flex; gap:10px; align-items:center; margin-bottom:6px;">
                  <img src="${escapeAttr(g.src)}" alt="Wedding gallery photo ${i + 1}" style="width:48px; height:48px; object-fit:cover; border-radius:6px; border:1px solid #cdb17e;" id="wgalThumb_${i}" onerror="this.src='/images/couple/couple-01.webp'" />
                  <div style="flex:1;">
                    <input type="text" class="form-input wgal-caption" value="${escapeAttr(g.caption || '')}" placeholder="Caption" style="font-size:12px; margin-bottom:4px;" />
                    <input type="text" class="form-input wgal-src" value="${escapeAttr(g.src)}" placeholder="Image URL" style="font-size:11px;" />
                  </div>
                  <label class="btn-thumb-upload" title="Upload photo" style="cursor:pointer; padding:8px 10px; background:#fff; border:1px solid #ccc; border-radius:6px;">
                    <i data-lucide="camera"></i>
                    <input type="file" class="file-upload-wedding-gal" data-idx="${i}" accept="image/*" style="display:none;" />
                  </label>
                </div>
                <input type="text" class="form-input wgal-note" value="${escapeAttr(g.note || '')}" placeholder="Memory note (optional)" style="font-size:11px;" />
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background:rgba(168,72,94,0.08); border:1px solid rgba(168,72,94,0.22); border-radius:12px; padding:16px; margin-bottom:18px;">
          <h4 style="color:${cfg.accentColor}; font-size:14px; font-weight:700; margin-bottom:10px;">💌 ${cfg.rsvpSectionTitle}</h4>
          <div class="form-group">
            <label class="form-label">RSVP Reply-by Deadline</label>
            <input type="text" class="form-input" id="edWeddingRsvpDeadline" value="${escapeAttr(data.rsvpDeadline || 'Kindly reply by 10 January 2027')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Family Gratitude Message</label>
            <textarea rows="2" class="form-textarea" id="edWeddingThanksMessage">${escapeText(data.thanksMessage || cfg.thanksMessage)}</textarea>
          </div>
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label">${cfg.blessingsLabel}</label>
            <textarea rows="5" class="form-textarea" id="edWeddingBlessings">${escapeText(blessingsList)}</textarea>
          </div>

          <div style="background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:12px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <span style="font-weight:700; font-size:13px; color:var(--text);">Guest RSVPs Collected:</span>
              <span style="margin-left:6px; font-size:13px; font-weight:800; color:${cfg.accentColor};">${rsvpsCount} response${rsvpsCount !== 1 ? 's' : ''}</span>
            </div>
            <button type="button" id="btnViewWeddingRsvps" style="background:rgba(168,72,94,0.12); border:1px solid ${cfg.accentColor}; color:${cfg.accentColor}; border-radius:6px; padding:4px 12px; font-size:11px; font-weight:700; cursor:pointer;">
              View Guest List
            </button>
          </div>
          <div id="weddingRsvpsPanel" style="display:none; margin-top:10px; background:#0f172a; color:#f8fafc; border-radius:10px; padding:12px; font-size:12px; line-height:1.5;"></div>
        </div>

        <div style="background:rgba(201,169,110,0.1); border:1px solid rgba(201,169,110,0.3); border-radius:12px; padding:16px; margin-bottom:18px;">
          <h4 style="color:#8f6f3c; font-size:14px; font-weight:700; margin-bottom:10px;">${cfg.audioTitle}</h4>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">${cfg.audioFieldLabel}</label>
            <input type="text" class="form-input" id="edWeddingAudioSrc" value="${escapeAttr(data.audioSrc || cfg.defaultAudioSrc)}" />
          </div>
        </div>
      `;
    },

    bind(container, _specificBox, { data, emitChange, rerender }) {
      container.querySelector('#btnViewWeddingRsvps')?.addEventListener('click', () => {
        const panel = container.querySelector('#weddingRsvpsPanel');
        if (!panel) return;
        try {
          const stored = JSON.parse(localStorage.getItem(cfg.rsvpStorageKey) || '[]');
          panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
          if (stored.length === 0) {
            panel.textContent = 'No guest RSVPs received yet! Once guests submit their RSVP on your invitation, they will appear here.';
          } else {
            panel.innerHTML = stored.map((r, i) => `
              <div style="padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.1);">
                <strong>${i + 1}. ${escapeText(r.fullName)}</strong> (${escapeText(r.phone || 'No phone')}) —
                ${r.attending ? `✅ Attending (${escapeText(r.guestsCount)} guests)` : '❌ Regrets'}
                ${r.message ? `<div style="opacity:0.85;">“${escapeText(r.message)}”</div>` : ''}
              </div>
            `).join('');
          }
        } catch {
          studioStore.notify({
            type: 'error',
            title: 'RSVP Read Error',
            subtitle: 'Could not read saved guest RSVPs from browser storage.'
          });
        }
      });

      container.querySelector('#btnAddWeddingFn')?.addEventListener('click', (e) => {
        e.preventDefault();
        const currentFns = extractWeddingFns(container, data);
        currentFns.push({ ...cfg.newCeremonyTemplate, id: `fn_${Date.now()}` });
        data.functions = currentFns;
        rerender();
        emitChange();
      });

      container.querySelectorAll('.btn-del-wedding-fn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const idx = Number.parseInt(btn.getAttribute('data-idx') || '-1', 10);
          const currentFns = extractWeddingFns(container, data);
          if (idx >= 0 && idx < currentFns.length) {
            currentFns.splice(idx, 1);
            data.functions = currentFns;
            rerender();
            emitChange();
          }
        });
      });

      container.querySelectorAll('.file-upload-wedding-fn').forEach((inp) => {
        const idx = inp.getAttribute('data-idx');
        bindSingleFileUpload(inp, {
          getTargetInput: () => container.querySelector(`.wedding-fn-card[data-idx="${idx}"] .wfn-img`),
          onSuccess: () => emitChange()
        });
      });

      container.querySelectorAll('.file-upload-wedding-gal').forEach((inp) => {
        const idx = inp.getAttribute('data-idx');
        bindSingleFileUpload(inp, {
          getTargetInput: () => container.querySelector(`.wedding-gal-card[data-idx="${idx}"] .wgal-src`),
          getThumbImg: () => container.querySelector(`#wgalThumb_${idx}`),
          onSuccess: () => emitChange()
        });
      });

      const weddingIsoInp = container.querySelector('#edWeddingEventDate');
      weddingIsoInp?.addEventListener('change', () => {
        const dt = new Date(weddingIsoInp.value);
        if (Number.isNaN(dt.getTime())) return;
        const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        const dayName = weekdays[dt.getDay()];
        const dayNum = dt.getDate();
        const monthName = months[dt.getMonth()];
        const yearNum = String(dt.getFullYear());
        const ord = (n) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

        const setVal = (sel, val) => { const el = container.querySelector(sel); if (el) el.value = val; };
        setVal('#edWeddingDateDisplay', `${dayName}, ${dayNum}${ord(dayNum)} ${monthName} ${yearNum}`);
        setVal('#edWeddingSaveDay', dayName);
        setVal('#edWeddingSaveNum', String(dayNum));
        setVal('#edWeddingSaveMonth', monthName);
        setVal('#edWeddingSaveYear', yearNum);
        emitChange();
      });
    },

    extract(container, updated, _templateId, data) {
      const map = [
        ['#edWeddingGroom', 'groomName'],
        ['#edWeddingGroomParents', 'groomParents'],
        ['#edWeddingBride', 'brideName'],
        ['#edWeddingBrideParents', 'brideParents'],
        ['#edWeddingFamiliesLine', 'familiesLine'],
        ['#edWeddingHashtag', 'hashtag'],
        ['#edWeddingEventDate', 'eventDate'],
        ['#edWeddingDateDisplay', 'weddingDateDisplay'],
        ['#edWeddingCeremonyTitle', 'ceremonyTitle'],
        ['#edWeddingVenueName', 'venueName'],
        ['#edWeddingVenueCity', 'venueCity'],
        ['#edWeddingVenueAddress', 'venueAddress'],
        ['#edWeddingMapUrl', 'mapUrl'],
        ['#edWeddingInvocation', 'invocation'],
        ['#edWeddingShloka1', 'shlokaLine1'],
        ['#edWeddingShloka2', 'shlokaLine2'],
        ['#edWeddingBlessingIntro', 'blessingIntro'],
        ['#edWeddingInvitationKicker', 'invitationKicker'],
        ['#edWeddingSaveDay', 'saveDateDay'],
        ['#edWeddingSaveNum', 'saveDateNum'],
        ['#edWeddingSaveMonth', 'saveDateMonth'],
        ['#edWeddingSaveYear', 'saveDateYear'],
        ['#edWeddingRsvpDeadline', 'rsvpDeadline'],
        ['#edWeddingThanksMessage', 'thanksMessage']
      ];
      map.forEach(([sel, key]) => {
        const el = container.querySelector(sel);
        if (el) updated[key] = el.value;
      });

      const elBlessings = container.querySelector('#edWeddingBlessings');
      if (elBlessings) updated.blessings = elBlessings.value.split('\n').map((s) => s.trim()).filter(Boolean);

      const elWeddingAudio = container.querySelector('#edWeddingAudioSrc');
      if (elWeddingAudio && elWeddingAudio.value.trim()) updated.audioSrc = elWeddingAudio.value.trim();

      updated.recipientName = `${updated.groomName || 'You'} & ${updated.brideName || 'Your Beloved'}`;
      updated.senderName = updated.familiesLine || cfg.familiesLine;

      const fns = extractWeddingFns(container, data);
      if (fns.length > 0) updated.functions = fns;

      const galCards = container.querySelectorAll('.wedding-gal-card');
      if (galCards.length > 0) {
        updated.gallery = Array.from(galCards).map((c) => ({
          src: c.querySelector('.wgal-src')?.value || '/images/couple/couple-01.webp',
          caption: c.querySelector('.wgal-caption')?.value || '',
          note: c.querySelector('.wgal-note')?.value || ''
        }));
      }
    }
  };
}

export const weddingEditor = createWeddingLikeEditor({
  sectionTitle: '💍 Royal Wedding Invitation Settings (ShubhWeds)',
  accentColor: '#a8485e',
  rsvpStorageKey: 'shubh_wedding_rsvps',
  groomParents: 'S/O Shri Rajiv Kapoor & Smt. Meera Kapoor',
  brideParents: 'D/O Shri Arvind Shah & Smt. Kavita Shah',
  familiesLine: 'the Kapoor and Shah families',
  hashtag: '#YouAndYourBeloved',
  invocationSectionTitle: '🕉️ Sacred Ganesh Invocation &amp; Shloka',
  invocationLabel: 'Invocation Line',
  verse1Label: 'Sanskrit Shloka Line 1',
  verse2Label: 'Sanskrit Shloka Line 2',
  blessingIntroLabel: 'Blessing Intro',
  invocation: '॥ श्री गणेशाय नमः ॥',
  shlokaLine1: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।',
  shlokaLine2: 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥',
  blessingIntro: 'With the blessings of Lord Ganesha',
  invitationKicker: 'we request the honour of your presence at the wedding celebration of',
  dateSectionTitle: '📅 Wedding Muhurat, Venue &amp; Scratch Card',
  ceremonyTitle: 'Shubh Vivah',
  venueName: 'The Oberoi Udaivilas',
  venueCity: 'Udaipur, Rajasthan',
  venueAddress: 'Haridas Ji Ki Magri, Mulla Talai, Udaipur, Rajasthan 313001',
  mapUrl: 'https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur',
  rsvpSectionTitle: 'RSVP &amp; Wedding Blessings',
  thanksMessage: 'for your love and blessings. Our celebration will not be complete without you.',
  blessingsLabel: 'Wedding Blessings (One quote per line for butterflies)',
  audioTitle: '🎵 Royal Shehnai Soundtrack',
  audioFieldLabel: 'Audio Track URL (Sunehra Shehnai)',
  defaultAudioSrc: 'https://media.shubhweds.in/videos/sunehra.mp3',
  defaultFunctions: [
    { id: 'haldi', name: 'Haldi', subtitle: 'Mangal Snanam', time: '10:00 AM - 1:00 PM', date: 'Friday, 19th February 2027', venueName: 'Poolside Courtyard', venueAddress: 'The Palace Lawns, Udaipur', mapUrl: 'https://maps.google.com/?q=The+Palace+Lawns+Udaipur', dressCode: 'Shades of Yellow', accent: '#E8B85C', image: 'https://media.shubhweds.in/template-6/function-haldi.webp' },
    { id: 'mehendi', name: 'Mehendi', subtitle: 'Henna & Melodies', time: '4:00 PM - 8:00 PM', date: 'Friday, 19th February 2027', venueName: 'Garden Terrace', venueAddress: 'The Palace Lawns, Udaipur', mapUrl: 'https://maps.google.com/?q=The+Palace+Lawns+Udaipur', dressCode: 'Greens & Pastels', accent: '#9DAA80', image: 'https://media.shubhweds.in/template-6/function-mehendi.webp' },
    { id: 'sangeet', name: 'Sangeet', subtitle: 'Music, Dance & Celebration', time: '7:30 PM - 11:30 PM', date: 'Saturday, 20th February 2027', venueName: 'Grand Ballroom', venueAddress: 'The Palace Lawns, Udaipur', mapUrl: 'https://maps.google.com/?q=The+Palace+Lawns+Udaipur', dressCode: 'Indo-Western Glam', accent: '#C78A9A', image: 'https://media.shubhweds.in/template-6/function-sangeet.webp' },
    { id: 'wedding', name: 'Wedding', subtitle: 'Shubh Vivah', time: '7:00 PM Onwards', date: 'Sunday, 21st February 2027', venueName: 'The Palace Lawns', venueAddress: 'Udaipur, Rajasthan', mapUrl: 'https://maps.google.com/?q=The+Palace+Lawns+Udaipur', dressCode: 'Traditional Ethnic', accent: '#A8485E', image: 'https://media.shubhweds.in/template-6/function-wedding.webp' }
  ],
  defaultGallery: [
    { src: '/images/couple/couple-01.webp', caption: 'Where our journey began', note: 'A serendipitous meeting that turned into a lifetime promise.' },
    { src: '/images/couple/couple-02.webp', caption: 'Hand in hand towards forever', note: 'Through every sunset, laughter, and adventure.' },
    { src: '/images/couple/couple-03.webp', caption: 'Our little world of joy', note: 'Every moment with you feels like home.' },
    { src: '/images/couple/couple-08.webp', caption: 'Forever begins here', note: 'Looking ahead to a lifetime of love and togetherness.' }
  ],
  defaultBlessings: [
    'May you keep choosing each other, every single day.',
    'Wishing you a lifetime of laughter, harmony and long talks.',
    'May your home always bloom with peace and prosperity.',
    'Two souls, two families, one eternal love story.'
  ],
  newCeremonyTemplate: {
    name: 'Reception',
    subtitle: 'Dinner & Celebrations',
    date: 'Monday, 22nd February 2027',
    time: '7:30 PM Onwards',
    venueName: 'The Palace Gardens',
    venueAddress: 'Udaipur, Rajasthan',
    dressCode: 'Black Tie / Evening Glam',
    accent: '#a8485e',
    image: 'https://media.shubhweds.in/template-6/function-wedding.webp',
    mapUrl: ''
  }
});

export const nikahEditor = createWeddingLikeEditor({
  sectionTitle: '🌙 Royal Nikah Invitation Settings (Mughal Heritage)',
  accentColor: '#0f3327',
  rsvpStorageKey: 'nikah_wedding_rsvps',
  groomParents: 'S/O Janab Tariq Siddiqui & Mohtarma Farida Begum',
  brideParents: 'D/O Janab Imran Qureshi & Mohtarma Sabiha Begum',
  familiesLine: 'the Siddiqui and Qureshi families',
  hashtag: '#NikahMubarak',
  invocationSectionTitle: '🌙 Bismillah &amp; Sacred Quranic Ayah',
  invocationLabel: 'Bismillah Calligraphy',
  verse1Label: 'Quranic Ayah Line 1',
  verse2Label: 'Quranic Ayah Line 2',
  blessingIntroLabel: 'Verse Translation / Blessing',
  invocation: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  shlokaLine1: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا',
  shlokaLine2: 'لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
  blessingIntro: '“And He placed between you affection and mercy.” — Surah Ar-Rum (30:21)',
  invitationKicker: 'In the name of Allah, the Most Gracious, the Most Merciful, we request your presence and duas at the Nikah of',
  dateSectionTitle: '📅 Nikah Date, Venue &amp; Crescent Scratch Card',
  ceremonyTitle: 'Aqd-e-Nikah',
  venueName: 'Taj Falaknuma Palace',
  venueCity: 'Hyderabad, Telangana',
  venueAddress: 'Engine Bowli, Falaknuma, Hyderabad, Telangana 500053',
  mapUrl: 'https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad',
  rsvpSectionTitle: 'RSVP &amp; Wedding Duas',
  thanksMessage: 'for honouring our union with your presence and heartfelt duas. May Allah bless your homes with abundant peace and joy.',
  blessingsLabel: 'Wedding Duas (One prayer per line for rising Dua lanterns)',
  audioTitle: '🎵 Nikah Nasheed / Sufi Soundtrack',
  audioFieldLabel: 'Audio Track URL',
  defaultAudioSrc: '/audio/alfaaz.mp3',
  defaultFunctions: [
    { id: 'dholki', name: 'Dholki & Manjha', subtitle: 'Saffron, Songs & Warm Blessings', time: '4:00 PM - 8:00 PM', date: 'Friday, 19th February 2027', venueName: 'Noor Mahal Courtyard', venueAddress: 'Falaknuma Lawns, Hyderabad', mapUrl: 'https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad', dressCode: 'Saffron Yellow & Ivory', accent: '#d99b26', image: '' },
    { id: 'mehndi', name: 'Rasm-e-Heena', subtitle: 'Henna, Chai & Sufi Melodies', time: '6:30 PM - 10:30 PM', date: 'Saturday, 20th February 2027', venueName: 'Chahar Bagh Terrace', venueAddress: 'Falaknuma Lawns, Hyderabad', mapUrl: 'https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad', dressCode: 'Emerald Green & Antique Gold', accent: '#1f5a46', image: '' },
    { id: 'nikah', name: 'Aqd-e-Nikah', subtitle: 'The Sacred Covenant & Khutbah', time: '6:00 PM Sharp (After Maghrib)', date: 'Sunday, 21st February 2027', venueName: 'Grand Marble Darbar', venueAddress: 'Taj Falaknuma Palace, Hyderabad', mapUrl: 'https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad', dressCode: 'Traditional Royal Sherwani & Gharara', accent: '#8c3b4a', image: '' },
    { id: 'walima', name: 'Walima Reception', subtitle: 'Grand Feast & Family Blessings', time: '7:30 PM Onwards', date: 'Monday, 22nd February 2027', venueName: 'Nizam Durbar Hall', venueAddress: 'Taj Falaknuma Palace, Hyderabad', mapUrl: 'https://maps.google.com/?q=Taj+Falaknuma+Palace+Hyderabad', dressCode: 'Midnight Sapphire & Gold', accent: '#172b42', image: '' }
  ],
  defaultGallery: [
    { src: '/images/couple/couple-01.webp', caption: 'Written in Allah’s finest plan', note: 'A prayer answered with serenity and grace.' },
    { src: '/images/couple/couple-02.webp', caption: 'Two souls, one shared Dua', note: 'Walking together in faith, kindness, and gratitude.' },
    { src: '/images/couple/couple-03.webp', caption: 'Grace, warmth, and serenity', note: 'Moments framed by timeless light.' },
    { src: '/images/couple/couple-08.webp', caption: 'Insha’Allah, forever begins here', note: 'Looking ahead to a lifetime of barakah.' }
  ],
  defaultBlessings: [
    'Barakallahu lakuma wa baraka ’alaykuma wa jama’a baynakuma fi khayr.',
    'May Allah grant your home Sakina (tranquility), Mawaddah (love), and Rahmah (mercy).',
    'May your bond grow deeper in faith, kindness, and gratitude every day.',
    'Two hearts united for the sake of Allah, forever blessed, Ameen.'
  ],
  newCeremonyTemplate: {
    name: 'Walima Dinner',
    subtitle: 'Family Feast & Blessings',
    date: 'Monday, 22nd February 2027',
    time: '7:30 PM Onwards',
    venueName: 'Royal Durbar Hall',
    venueAddress: 'Hyderabad, Telangana',
    dressCode: 'Sapphire & Antique Gold',
    accent: '#172b42',
    image: '',
    mapUrl: ''
  }
});
