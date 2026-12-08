/**
 * @file src/studio/components/editor/audioSection.js
 * @description Reusable background music preset picker, preview audio player, and MP3 uploader.
 */

import { PRESET_AUDIO_TRACKS } from '../../../config/constants.js';
import { renderStudioIcons } from '../../icons.js';
import { escapeAttr, bindSingleFileUpload } from './mediaFieldHelpers.js';

let activePreviewAudio = null;
let activePreviewBtn = null;

export function stopAudioPreview() {
  if (activePreviewAudio) {
    try {
      activePreviewAudio.pause();
      activePreviewAudio.currentTime = 0;
    } catch { /* ignore */ }
    activePreviewAudio = null;
  }
  if (activePreviewBtn) {
    activePreviewBtn.innerHTML = '<i data-lucide="play"></i>';
    activePreviewBtn.classList.remove('playing');
    renderStudioIcons(activePreviewBtn);
    activePreviewBtn = null;
  }
}

function toggleSongPreview(src, btn) {
  if (activePreviewAudio && !activePreviewAudio.paused) {
    activePreviewAudio.pause();
    activePreviewAudio.currentTime = 0;
    if (activePreviewBtn) {
      activePreviewBtn.innerHTML = '<i data-lucide="play"></i>';
      activePreviewBtn.classList.remove('playing');
      renderStudioIcons(activePreviewBtn);
    }
    if (activePreviewBtn === btn) {
      activePreviewAudio = null;
      activePreviewBtn = null;
      return;
    }
  }

  btn.innerHTML = '<i data-lucide="volume-2"></i>';
  btn.classList.add('playing');
  renderStudioIcons(btn);
  activePreviewBtn = btn;

  activePreviewAudio = new Audio(src);
  activePreviewAudio.volume = 0.8;
  activePreviewAudio.play().catch(() => {
    btn.innerHTML = '<i data-lucide="play"></i>';
    btn.classList.remove('playing');
    renderStudioIcons(btn);
  });

  activePreviewAudio.onended = () => {
    btn.innerHTML = '<i data-lucide="play"></i>';
    btn.classList.remove('playing');
    renderStudioIcons(btn);
    activePreviewAudio = null;
    activePreviewBtn = null;
  };
}

/**
 * Renders the Background Music & Song accordion section.
 * @param {object} data
 * @returns {string}
 */
export function renderAudioSection(data) {
  const currentSrc = data.audioSrc || '/audio/alfaaz.mp3';

  return `
    <div class="editor-section" id="secMusic">
      <div class="editor-section-header">
        <div class="section-title">
          <i data-lucide="music"></i>
          <span>Background Music & Song</span>
        </div>
        <span class="section-collapse-arrow"><i data-lucide="chevron-down"></i></span>
      </div>
      <div class="editor-section-body">
        <div class="form-group" style="margin-bottom:12px;">
          <label class="form-label" style="font-size:12px; color:var(--primary); font-weight:700;">⚡ Choose Song Preset (Tap to Select / Preview):</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${PRESET_AUDIO_TRACKS.map((track) => `
              <div class="song-preset-item" style="display:inline-flex; align-items:center; background:rgba(244,114,182,0.12); border:1px solid #f472b6; border-radius:10px; padding:2px 4px;">
                <button type="button" class="btn-song-preset" data-src="${track.src}" data-title="${escapeAttr(track.title)}" data-sub="${escapeAttr(track.subtitle)}" style="background:none; border:none; color:#f472b6; padding:6px 10px; font-size:12px; font-weight:700; cursor:pointer;">
                  🎵 ${track.label}
                </button>
                <button type="button" class="btn-song-preview-toggle" data-src="${track.src}" title="Listen to preview" style="background:none; border:none; color:#f472b6; cursor:pointer; padding:4px 6px;">
                  <i data-lucide="play" style="width:13px; height:13px;"></i>
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Song Title</label>
            <input type="text" class="form-input" id="edAudioTitle" value="${escapeAttr(data.audioTitle || '')}" placeholder="e.g. Alfaaz - Hamza Malik & Zain Zohaib" />
          </div>
          <div class="form-group">
            <label class="form-label">Song Subtitle</label>
            <input type="text" class="form-input" id="edAudioSub" value="${escapeAttr(data.audioSubtitle || '')}" placeholder="e.g. ROMANTIC SOUNDTRACK" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Soundtrack Preset or Upload MP3</label>
          <div class="asset-picker-row" style="margin-bottom:8px;">
            ${PRESET_AUDIO_TRACKS.map((track) => `
              <button type="button" class="asset-thumb-chip btn-audio-preset ${currentSrc === track.src ? 'active' : ''}" data-src="${track.src}" data-title="${escapeAttr(track.title)}" data-sub="${escapeAttr(track.subtitle)}">${track.label}</button>
            `).join('')}
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <input type="text" class="form-input" id="edAudioSrc" value="${escapeAttr(currentSrc)}" placeholder="Custom audio URL or upload MP3" style="flex:1; min-width:0;" />
            <label class="btn-file-upload" style="flex-shrink:0;">
              <i data-lucide="upload-cloud"></i>
              <span>Upload MP3</span>
              <input type="file" id="fileUploadSong" accept="audio/*" style="display:none;" />
            </label>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Binds soundtrack preset buttons, audio snippet previews, and MP3 file upload.
 * @param {HTMLElement} container
 * @param {{ data: object, emitChange: () => void }} context
 */
export function bindAudioSectionEvents(container, { data, emitChange }) {
  function applyPreset(btn, updateFilledTitles) {
    const src = btn.getAttribute('data-src');
    const title = btn.getAttribute('data-title');
    const sub = btn.getAttribute('data-sub');
    const elSrc = container.querySelector('#edAudioSrc');
    const elTitle = container.querySelector('#edAudioTitle');
    const elSub = container.querySelector('#edAudioSub');

    if (elSrc && src) elSrc.value = src;
    if (elTitle && title && (updateFilledTitles || !elTitle.value)) elTitle.value = title;
    if (elSub && sub && (updateFilledTitles || !elSub.value)) elSub.value = sub;
    emitChange();
  }

  container.querySelectorAll('.btn-song-preset').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn, true));
  });

  container.querySelectorAll('.btn-audio-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.btn-audio-preset').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyPreset(btn, false);
    });
  });

  container.querySelectorAll('.btn-song-preview-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const src = btn.getAttribute('data-src');
      if (src) toggleSongPreview(src, btn);
    });
  });

  bindSingleFileUpload(container.querySelector('#fileUploadSong'), {
    getTargetInput: () => container.querySelector('#edAudioSrc'),
    loadingText: 'Uploading song...',
    fallbackValue: data.audioSrc || '/audio/alfaaz.mp3',
    onSuccess: () => emitChange()
  });
}
