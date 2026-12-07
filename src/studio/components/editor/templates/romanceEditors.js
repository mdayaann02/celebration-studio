/**
 * @file src/studio/components/editor/templates/romanceEditors.js
 * @description Modular editor sections for romance templates: tree, long_romance, blossom, bloom_reveal.
 */

import { fetchYoutubeTracks } from '../../../../services/youtubeClientService.js';
import { uploadFile } from '../../../../services/mediaUploadService.js';
import { studioStore } from '../../../../state/studioStore.js';
import { escapeAttr, escapeText, renderQuickPickChips, bindSingleFileUpload } from '../mediaFieldHelpers.js';
import { renderGenPolaroidsBlock, extractGenPols } from '../photoListField.js';

export const treeEditor = {
  render(specificBox, data) {
    const treePolaroids = (data.polaroids && data.polaroids.length > 0) ? data.polaroids : [
      { image: '/images/couple/couple-01.webp', caption: 'Our favourite sunset walk 🌅' },
      { image: '/images/couple/couple-02.webp', caption: 'Always laughing with you 🫶' },
      { image: '/images/couple/couple-03.webp', caption: 'Your breathtaking smile ✨' },
      { image: '/images/couple/couple-04.webp', caption: 'Adventures of a lifetime 💫' },
      { image: '/images/couple/couple-08.webp', caption: 'Forever my queen 👑' }
    ];

    specificBox.innerHTML = `
      <div class="section-title">🎞️ Golden Hour Cinema (35mm Sunset Film)</div>
      <div class="editor-grid-2">
        <div class="form-group">
          <label class="form-label">Gate Label (Unwrap Prompt)</label>
          <input type="text" class="form-input" id="edTreeGateLabel" value="${escapeAttr(data.gateLabel || 'tap to unwrap')}" />
        </div>
        <div class="form-group">
          <label class="form-label">Bow Hint (Act 1)</label>
          <input type="text" class="form-input" id="edTreeHint" value="${escapeAttr(data.hint || 'pull & release')}" />
        </div>
      </div>

      <div class="editor-grid-2">
        <div class="form-group">
          <label class="form-label">Kinetic Line 1 (Act 3)</label>
          <input type="text" class="form-input" id="edTreeWLine1" value="${escapeAttr(data.wLine1 || 'Happy')}" />
        </div>
        <div class="form-group">
          <label class="form-label">Kinetic Line 2 (Act 3)</label>
          <input type="text" class="form-input" id="edTreeWLine2" value="${escapeAttr(data.wLine2 || 'Birthday')}" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Kinetic Subtitle (Act 3)</label>
        <input type="text" class="form-input" id="edTreeKSub" value="${escapeAttr(data.kSub || 'to someone worth celebrating')}" />
      </div>

      <div class="form-group">
        <label class="form-label">Blossom Tree Canopy Hero Wish (Act 4)</label>
        <input type="text" class="form-input" id="edTreeWHero" value="${escapeAttr(data.wHero || 'Happy Birthday')}" />
      </div>

      <div class="form-group">
        <label class="form-label">Blossom Subtitle (Act 4)</label>
        <input type="text" class="form-input" id="edTreeWSub" value="${escapeAttr(data.wSub || 'here’s to a year that blooms')}" />
      </div>

      <div class="form-group">
        <label class="form-label">Act 5 Sealed Envelope Letter (Typewriter Animation)</label>
        <textarea class="form-textarea" id="edTreeLetter" rows="4">${escapeText(data.letterText || '')}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Secret Blossom Love Notes (1 per line - revealed on tap)</label>
        <textarea class="form-textarea" id="edTreeLoveNotes" rows="4">${escapeText((data.loveNotes || []).join('\n'))}</textarea>
      </div>

      <div style="font-weight:700; font-size:13px; color:var(--primary); margin: 16px 0 8px;">📸 Scrapbook Polaroid Photos:</div>
      <div id="treePolaroidsList">
        ${treePolaroids.map((p, i) => `
          <div class="sub-card-editor tree-polaroid-row" data-i="${i}">
            <div class="bcard-top-row">
              <div class="bcard-drag-handle" title="Drag to reorder"><i data-lucide="grip-vertical"></i></div>
              <div class="bcard-thumb-wrap">
                <img src="${escapeAttr(p.image)}" alt="Memory photo ${i + 1}" class="bcard-thumb" id="treePolThumb_${i}" onerror="this.src='/images/couple/couple-01.webp'" />
                <label class="btn-thumb-upload" title="Upload from phone">
                  <i data-lucide="camera"></i>
                  <input type="file" class="file-upload-tree-polaroid" data-i="${i}" accept="image/*" style="display:none;" />
                </label>
              </div>
              <div class="bcard-caption-col">
                <span class="bcard-num-badge">📸 Polaroid #${i + 1}</span>
                <input type="text" class="form-input tree-pol-cap" data-i="${i}" value="${escapeAttr(p.caption || '')}" placeholder="Caption (e.g. Our favorite sunset walk)" />
              </div>
            </div>
            ${renderQuickPickChips('btn-quick-tree-preset', i, '', 5)}
            <input type="text" class="form-input tree-pol-img" data-i="${i}" value="${escapeAttr(p.image)}" placeholder="Image URL (or tap camera to upload)" />
          </div>
        `).join('')}
      </div>
    `;
  },

  bind(container, _specificBox, { emitChange }) {
    container.querySelectorAll('.btn-quick-tree-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-i');
        const src = btn.getAttribute('data-src');
        const imgInp = container.querySelector(`.tree-pol-img[data-i="${idx}"]`);
        const thumb = container.querySelector(`#treePolThumb_${idx}`);
        if (imgInp) imgInp.value = src;
        if (thumb) thumb.src = src;
        emitChange();
      });
    });

    container.querySelectorAll('.file-upload-tree-polaroid').forEach((fileInput) => {
      const idx = fileInput.getAttribute('data-i');
      bindSingleFileUpload(fileInput, {
        getTargetInput: () => container.querySelector(`.tree-pol-img[data-i="${idx}"]`),
        getThumbImg: () => container.querySelector(`#treePolThumb_${idx}`),
        onSuccess: () => emitChange()
      });
    });
  },

  extract(container, updated) {
    const map = [
      ['#edTreeGateLabel', 'gateLabel'],
      ['#edTreeHint', 'hint'],
      ['#edTreeWLine1', 'wLine1'],
      ['#edTreeWLine2', 'wLine2'],
      ['#edTreeKSub', 'kSub'],
      ['#edTreeWHero', 'wHero'],
      ['#edTreeWSub', 'wSub'],
      ['#edTreeLetter', 'letterText']
    ];
    map.forEach(([sel, key]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = el.value;
    });

    const elLove = container.querySelector('#edTreeLoveNotes');
    if (elLove) {
      updated.loveNotes = elLove.value.split('\n').map((s) => s.trim()).filter(Boolean);
    }

    const treeRows = container.querySelectorAll('.tree-polaroid-row');
    if (treeRows.length > 0) {
      const polsArr = [];
      treeRows.forEach((row) => {
        const img = row.querySelector('.tree-pol-img')?.value.trim();
        const caption = row.querySelector('.tree-pol-cap')?.value.trim() || '';
        if (img) polsArr.push({ image: img, caption });
      });
      if (polsArr.length > 0) updated.polaroids = polsArr;
    }
  }
};

function renderRomanceTrackRow(t, idx) {
  return `
    <div class="sub-card-editor romance-track-row" data-t-idx="${idx}" style="margin-bottom:8px; border-radius:10px; padding:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <span style="font-weight:800; font-size:11px; color:#d4235c;">#0${idx + 1} • TRACK</span>
        <button type="button" class="btn-del-track" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:12px;">✕</button>
      </div>
      <div class="editor-grid-2" style="margin-bottom:6px;">
        <input type="text" class="form-input rtrack-title" value="${escapeAttr(t.title || '')}" placeholder="Song Title" />
        <input type="text" class="form-input rtrack-artist" value="${escapeAttr(t.artist || '')}" placeholder="Artist" />
      </div>
      <div style="display:flex; gap:6px; align-items:center;">
        <input type="text" class="form-input rtrack-src" value="${escapeAttr(t.src || '/audio/alfaaz.mp3')}" placeholder="Audio URL (.mp3 or YouTube)" style="flex:1;" />
        <input type="text" class="form-input rtrack-tag" value="${escapeAttr(t.tag || `TRACK 0${idx + 1}`)}" placeholder="Tag (e.g. OUR THEME)" style="width:115px;" />
      </div>
    </div>
  `;
}

const ROMANCE_REASON_SUGGESTIONS = [
  'You make ordinary days feel special',
  'Your laugh is my favourite sound',
  'You believed in me when I didn’t',
  'The world is kinder with you in it',
  'You remember the little things I forget',
  'My worst days get shorter when you call'
];

const ROMANCE_LETTER_STARTERS = [
  'I keep thinking about how lucky I got with you. You have seen me at my worst and stayed anyway, and I do not say thank you nearly enough for that 🤍',
  'Every year I try to find the perfect words and every year I fall short, so here is the honest version. You make my most ordinary days feel worth remembering ✨'
];

export const longRomanceEditor = {
  render(specificBox, data) {
    const cakeStyle = ['c', 'p', 'g'].includes(data.cakeStyle) ? data.cakeStyle : 'c';
    const reasonsRaw = Array.isArray(data.reasons) ? data.reasons : [];
    const reasonsSlots = Array.from({ length: 6 }, (_, i) => reasonsRaw[i] || '');

    const polaroids = (Array.isArray(data.polaroids) && data.polaroids.length > 0)
      ? data.polaroids.map((p) => (typeof p === 'string' ? { image: p, title: '' } : { ...p, title: p.title || p.caption || '' }))
      : [
          { image: '/images/couple/couple-01.webp', title: 'Our favourite sunset walk 🌅' },
          { image: '/images/couple/couple-02.webp', title: 'Always laughing with you 🫶' },
          { image: '/images/couple/couple-03.webp', title: 'Your breathtaking smile ✨' },
          { image: '/images/couple/couple-04.webp', title: 'Adventures of a lifetime 💫' },
          { image: '/images/couple/couple-08.webp', title: 'Forever & always 👑' }
        ];

    const milestones = (data.milestones && data.milestones.length > 0) ? data.milestones : [
      { num: '01', icon: '✨', tag: 'THE SPARK', title: 'Where Our Story Began', date: 'June 14, 2022', image: '/images/couple/couple-01.webp', desc: 'One single glance that stopped time. A brief hello that quietly turned into the most meaningful connection of my entire life.' },
      { num: '02', icon: '🌙', tag: 'THE CONFESSION', title: 'Falling in Love with Your Soul', date: 'August 28, 2022', image: '/images/couple/couple-02.webp', desc: 'Laughing so hard our ribs hurt, talking until 4 AM about childhood dreams and life philosophies. I realized I was falling completely.' },
      { num: '03', icon: '🛡️', tag: 'THE ANCHOR', title: 'Weathering Every Storm Together', date: 'February 12, 2023', image: '/images/couple/couple-03.webp', desc: 'Life isn\'t always sunny, but standing shoulder-to-shoulder with you proved that we can conquer any challenge as a team.' },
      { num: '04', icon: '📸', tag: 'THE ADVENTURES', title: 'A Thousand Unfiltered Memories', date: 'October 05, 2023', image: '/images/couple/couple-04.webp', desc: 'Spontaneous road trips, messy cooking experiments, late-night grocery runs. The ordinary world becomes pure magic with you.' },
      { num: '05', icon: '💍', tag: 'ETERNITY', title: 'Today, Tomorrow & Across Lifetimes', date: 'Forever & Always', image: '/images/couple/couple-08.webp', desc: 'In a world of fleeting moments, choosing you is the easiest decision I\'ll ever make. My heart is, and will forever be, your home.' }
    ];

    const tracks = (data.playlist && data.playlist.length > 0) ? data.playlist : [
      { id: 1, title: data.audioTitle || 'Alfaaz', artist: data.audioSubtitle || 'Hamza Malik & Zain Zohaib', src: data.audioSrc || '/audio/alfaaz.mp3', tag: 'OUR THEME 🌸' },
      { id: 2, title: 'Blossom Romance Symphony', artist: 'Romantic Instrumental', src: '/audio/blossom_song.mp3', tag: 'FIRST DATE 🫶' },
      { id: 3, title: 'Happy Birthday Acoustic Wish', artist: 'Acoustic Guitar & Piano', src: '/audio/song.mp3', tag: 'SPECIAL CELEBRATION ✨' },
      { id: 4, title: 'Always In My Heart', artist: 'Soft Piano Reverie', src: '/audio/alfaaz.mp3', tag: 'SWEET MOMENTS 💖' },
      { id: 5, title: 'Golden Hour Sakura', artist: 'Orchestral Blossom', src: '/audio/blossom_song.mp3', tag: 'FOREVER YOURS 👑' }
    ];

    const cakeChoices = [
      { id: 'c', name: 'Midnight Chocolate', desc: 'Rich dark cocoa layers with warm buttercream', swatch: 'linear-gradient(135deg,#6b4341,#301b19)', top: '#f3e3c3' },
      { id: 'p', name: 'Strawberry Blush', desc: 'Soft rosé sponge with whipped cream drip', swatch: 'linear-gradient(135deg,#f8bbd0,#d96d97)', top: '#fff6fa' },
      { id: 'g', name: 'Vanilla Gold', desc: 'Champagne golden sponge & caramel frost', swatch: 'linear-gradient(135deg,#f2dda9,#c9a45c)', top: '#fff8ee' }
    ];

    specificBox.innerHTML = `
      <div class="section-title">💘✨ Velvet Cinema &amp; Blossom Journey</div>

      <!-- 1. Turning Age & 3D Cake Flavor -->
      <div style="background:rgba(255,138,61,0.06); border:1px solid rgba(255,207,150,0.22); border-radius:14px; padding:16px; margin-bottom:18px;">
        <label class="form-label" style="font-weight:800; color:#fbbf24; font-size:15px; margin-bottom:10px; display:flex; align-items:center; gap:8px;">
          <span>🎂</span> Milestone Age &amp; Animated Cake Flavor
        </label>
        <div class="editor-grid-2" style="margin-bottom:12px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Turning Age / Number (Optional)</label>
            <input type="text" class="form-input" id="edRomanceAge" maxlength="3" inputmode="numeric" value="${escapeAttr(data.age || data.milestoneAge || '')}" placeholder="e.g. 19" />
            <div class="editor-help-text" style="margin-top:4px;">Shows "and just like that, you're turning 19 ✨" in Blossom Tree &amp; Spotlight scenes.</div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Cake Flavor (Act 3 Self-Baking Cake)</label>
            <input type="hidden" id="edRomanceCakeStyle" value="${escapeAttr(cakeStyle)}" />
            <div style="display:flex; flex-direction:column; gap:7px;">
              ${cakeChoices.map((ck) => `
                <button type="button" class="lr-cake-opt" data-cake="${ck.id}" style="display:flex; align-items:center; gap:10px; padding:8px 10px; border-radius:11px; border:1.5px solid ${cakeStyle === ck.id ? '#ff8a3d' : 'rgba(255,255,255,0.12)'}; background:${cakeStyle === ck.id ? 'rgba(255,138,61,0.16)' : 'rgba(255,255,255,0.03)'}; color:inherit; text-align:left; cursor:pointer; transition:all 0.16s ease;">
                  <span style="width:28px; height:24px; border-radius:6px; background:${ck.swatch}; border-top:4px solid ${ck.top}; flex-shrink:0;"></span>
                  <span style="flex:1; min-width:0;">
                    <strong style="display:block; font-size:12.5px;">${ck.name}</strong>
                    <small style="display:block; font-size:11px; opacity:0.75;">${ck.desc}</small>
                  </span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Poppable Balloons Love Reasons -->
      <div style="background:rgba(255,143,177,0.06); border:1px solid rgba(255,143,177,0.22); border-radius:14px; padding:16px; margin-bottom:18px;">
        <label class="form-label" style="font-weight:800; color:#f472b6; font-size:15px; margin-bottom:6px; display:flex; align-items:center; gap:8px;">
          <span>🎈</span> Reasons They’re Loved (Poppable Balloons Act 4)
        </label>
        <div class="editor-help-text" style="margin-bottom:10px;">
          Each filled line becomes a floating balloon they pop to reveal a glowing Reason card!
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${reasonsSlots.map((val, idx) => `
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width:24px; text-align:center; font-size:16px;">🎈</span>
              <input type="text" class="form-input lr-reason-inp" data-ri="${idx}" maxlength="90" value="${escapeAttr(val)}" placeholder="Reason #${idx + 1} (e.g. Your laugh is my favourite sound)" style="flex:1;" />
            </div>
          `).join('')}
        </div>
        <div style="margin-top:10px;">
          <div style="font-size:11px; font-weight:700; opacity:0.75; margin-bottom:6px;">Tap to quick-add into an empty balloon:</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${ROMANCE_REASON_SUGGESTIONS.map((txt, i) => `
              <button type="button" class="lr-reason-sug" data-sug-idx="${i}" style="padding:5px 10px; border-radius:999px; border:1px dashed rgba(255,207,150,0.45); background:rgba(255,255,255,0.04); color:#fbefe0; font-size:11.5px; cursor:pointer;">+ ${escapeText(txt)}</button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 3. Fairy-Light Clothesline Polaroids -->
      <div style="background:rgba(251,191,36,0.05); border:1px solid rgba(251,191,36,0.22); border-radius:14px; padding:16px; margin-bottom:18px;">
        ${renderGenPolaroidsBlock('lr', 'Fairy-Light Clothesline Polaroids (Act 5)', polaroids)}
      </div>

      <!-- 4. Wax-Sealed Walnut Envelope Letter & Treaty -->
      <div style="background:rgba(212,35,92,0.05); border:1px solid rgba(212,35,92,0.22); border-radius:14px; padding:16px; margin-bottom:18px;">
        <label class="form-label" style="font-weight:800; color:var(--primary); font-size:15px; margin-bottom:8px; display:flex; align-items:center; gap:8px;">
          <span>💌</span> Wax-Sealed Walnut Envelope &amp; Magic Ink Letter (Act 6)
        </label>
        <div class="editor-help-text" style="margin-bottom:8px;">
          Revealed word-by-word with golden glowing calligraphy inside a gold-ruled cream stationery sheet.
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
          ${ROMANCE_LETTER_STARTERS.map((st, idx) => `
            <button type="button" class="lr-letter-starter" data-li="${idx}" style="padding:5px 10px; border-radius:10px; border:1px dashed rgba(212,35,92,0.45); background:rgba(212,35,92,0.08); color:inherit; font-size:11.5px; text-align:left; cursor:pointer;">+ Starter ${idx + 1}: "${escapeText(st.slice(0, 48))}…"</button>
          `).join('')}
        </div>
        <div class="form-group">
          <label class="form-label">Love Letter Body</label>
          <textarea rows="6" class="form-textarea" id="edRomanceLetter">${escapeText(data.letterText || '')}</textarea>
        </div>
        <div class="form-group" style="margin-top:12px;">
          <label class="form-label" style="font-weight:800; color:#fbbf24;">💍 Eternal Promise Treaty Vow (Act 7 Finale)</label>
          <textarea rows="3" class="form-textarea" id="edRomanceTreatyVow">${escapeText(data.treatyVow || 'I promise to love you on peaceful mornings and in wild storms, to cherish your laugh, to support your dreams, and to walk hand-in-hand with you through every tomorrow.')}</textarea>
        </div>
      </div>

      <!-- 5. Soundtrack Mixtape, Spotify & YouTube -->
      <div style="background:rgba(212,35,92,0.04); border:1px solid rgba(212,35,92,0.18); border-radius:14px; padding:16px; margin-bottom:18px;">
        <label class="form-label" style="font-weight:800; color:var(--primary); font-size:15px; margin-bottom:8px; display:flex; align-items:center; gap:8px;">
          <span>📻</span> Mixtape, Spotify &amp; YouTube Player
        </label>
        <div class="editor-help-text" style="margin-bottom:12px;">
          Customize the background soundtrack &amp; interactive Mixtape drawer across the whole experience.
        </div>
        <div class="form-group">
          <label class="form-label">Spotify Embed Link or Playlist URL</label>
          <input type="text" class="form-input" id="edRomanceSpotify" value="${escapeAttr(data.spotifyUrl || '')}" placeholder="e.g. https://open.spotify.com/playlist/... or track/..." />
        </div>
        <div class="form-group">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <label class="form-label" style="margin:0; font-weight:700;">YouTube Video / Playlist URL</label>
            <button type="button" id="btnFetchYoutubeSongs" class="btn-fetch-yt" style="background:linear-gradient(135deg, #d4235c, #e11d48); color:#fff; border:none; padding:5px 12px; font-size:11px; font-weight:800; border-radius:999px; cursor:pointer; display:inline-flex; align-items:center; gap:6px; box-shadow:0 3px 10px rgba(212,35,92,0.3); transition:all 0.15s ease;">
              <span class="yt-fetch-icon">⚡</span> Auto-Fetch Songs from Link
            </button>
          </div>
          <input type="text" class="form-input" id="edRomanceYoutube" value="${escapeAttr(data.youtubeUrl || '')}" placeholder="e.g. https://www.youtube.com/playlist?list=... or watch?v=..." />
          <div id="ytFetchStatus" style="font-size:11.5px; font-weight:600; margin-top:6px; display:none; padding:6px 10px; border-radius:8px; line-height:1.4;"></div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Song Title (on Topbar Pill)</label>
            <input type="text" class="form-input" id="edRomanceAudioTitle" value="${escapeAttr(data.audioTitle || 'Our Romantic Theme')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Native Audio MP3 Source</label>
            <div style="display:flex; gap:8px; align-items:center;">
              <input type="text" class="form-input" id="edRomanceAudioSrc" value="${escapeAttr(data.audioSrc || '/audio/alfaaz.mp3')}" style="flex:1;" />
              <input type="file" id="fileUploadRomanceSong" accept="audio/*" style="display:none;" />
              <button type="button" class="btn-nav-glass" id="btnUploadRomanceSong" style="white-space:nowrap; padding:8px 12px; font-size:12px; font-weight:700; border-radius:8px; display:inline-flex; align-items:center; gap:6px; cursor:pointer;" title="Upload custom MP3 audio">
                <span>📁</span> Upload MP3
              </button>
            </div>
          </div>
        </div>

        <div style="margin-top:16px; padding-top:14px; border-top:1px dashed rgba(212,35,92,0.25);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <label class="form-label" style="font-weight:800; color:var(--primary); font-size:13px; margin:0;">
              🌸 Mixtape Songs Tracklist
            </label>
            <button type="button" class="btn-add-track" id="btnAddRomanceTrack" style="padding:4px 10px; font-size:11px; font-weight:700; background:#d4235c; color:#fff; border:none; border-radius:999px; cursor:pointer;">+ Add Song</button>
          </div>
          <div id="romanceTracksList">
            ${tracks.map((t, idx) => renderRomanceTrackRow(t, idx)).join('')}
          </div>
        </div>
      </div>

      <!-- 6. Storytelling Chapters Strip -->
      <div style="background:rgba(251,191,36,0.06); border:1px solid rgba(251,191,36,0.25); border-radius:14px; padding:16px; margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <label class="form-label" style="font-weight:800; color:#b45309; font-size:15px; margin:0; display:flex; align-items:center; gap:8px;">
            <span>✨</span> Memory Chapters Strip (Act 5 Carousel)
          </label>
          <button type="button" class="btn-add-milestone" id="btnAddRomanceMilestone" style="padding:4px 10px; font-size:12px; font-weight:700; background:#d4235c; color:#fff; border:none; border-radius:9999px; cursor:pointer;">+ Add Chapter</button>
        </div>
        <div class="editor-help-text" style="margin-bottom:12px;">
          Optional milestone cards shown beneath the Fairy-Light Polaroid string.
        </div>
        <div id="romanceMilestonesList">
          ${milestones.map((m, i) => `
            <div class="sub-card-editor romance-milestone-row" data-m-idx="${i}" style="margin-bottom:14px; border-radius:12px; padding:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span style="font-weight:800; font-size:12px; color:#d4235c;">#${escapeText(m.num || ('0' + (i + 1)))} • ${escapeText(m.tag || 'CHAPTER')}</span>
                <button type="button" class="btn-del-milestone" data-i="${i}" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:14px;">✕</button>
              </div>
              <div class="editor-grid-2" style="margin-bottom:8px;">
                <input type="text" class="form-input rmilestone-title" value="${escapeAttr(m.title || '')}" placeholder="Chapter Title" />
                <input type="text" class="form-input rmilestone-date" value="${escapeAttr(m.date || '')}" placeholder="Date (e.g. June 14, 2022)" />
              </div>
              <div style="margin-bottom:8px;">
                <input type="text" class="form-input rmilestone-img" value="${escapeAttr(m.image || '')}" placeholder="Image URL" />
              </div>
              <div>
                <textarea rows="3" class="form-textarea rmilestone-desc" placeholder="Story text for this chapter...">${escapeText(m.desc || '')}</textarea>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  bind(container, specificBox, { data, emitChange }) {
    // Cake flavor selection
    const hiddenCake = specificBox.querySelector('#edRomanceCakeStyle');
    specificBox.querySelectorAll('.lr-cake-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ck = btn.getAttribute('data-cake') || 'c';
        if (hiddenCake) hiddenCake.value = ck;
        specificBox.querySelectorAll('.lr-cake-opt').forEach((b) => {
          const active = b === btn;
          b.style.borderColor = active ? '#ff8a3d' : 'rgba(255,255,255,0.12)';
          b.style.background = active ? 'rgba(255,138,61,0.16)' : 'rgba(255,255,255,0.03)';
        });
        emitChange();
      });
    });

    // Reason quick-fill chips
    specificBox.querySelectorAll('.lr-reason-sug').forEach((btn) => {
      btn.addEventListener('click', () => {
        const txt = ROMANCE_REASON_SUGGESTIONS[Number(btn.getAttribute('data-sug-idx'))] || '';
        const inputs = Array.from(specificBox.querySelectorAll('.lr-reason-inp'));
        const emptyInp = inputs.find((inp) => !inp.value.trim());
        if (emptyInp && txt) {
          emptyInp.value = txt;
          btn.style.opacity = '0.45';
          emitChange();
        } else if (inputs.length && txt) {
          inputs[inputs.length - 1].value = txt;
          emitChange();
        }
      });
    });

    // Letter starter chips
    specificBox.querySelectorAll('.lr-letter-starter').forEach((btn) => {
      btn.addEventListener('click', () => {
        const elLetter = specificBox.querySelector('#edRomanceLetter');
        const txt = ROMANCE_LETTER_STARTERS[Number(btn.getAttribute('data-li'))] || '';
        if (elLetter && txt) {
          elLetter.value = elLetter.value.trim() ? `${elLetter.value.trim()}\n\n${txt}` : txt;
          emitChange();
        }
      });
    });

    const mList = specificBox.querySelector('#romanceMilestonesList');
    specificBox.querySelector('#btnAddRomanceMilestone')?.addEventListener('click', () => {
      if (!mList) return;
      const idx = mList.querySelectorAll('.romance-milestone-row').length;
      const row = document.createElement('div');
      row.className = 'sub-card-editor romance-milestone-row';
      row.setAttribute('data-m-idx', String(idx));
      row.style.cssText = 'margin-bottom:14px; border-radius:12px; padding:12px;';
      row.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span style="font-weight:800; font-size:12px; color:#d4235c;">#0${idx + 1} • NEW MILESTONE</span>
          <button type="button" class="btn-del-milestone" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:14px;">✕</button>
        </div>
        <div class="editor-grid-2" style="margin-bottom:8px;">
          <input type="text" class="form-input rmilestone-title" value="" placeholder="Milestone Title" />
          <input type="text" class="form-input rmilestone-date" value="" placeholder="Date (e.g. Today)" />
        </div>
        <div style="margin-bottom:8px;">
          <input type="text" class="form-input rmilestone-img" value="/images/couple/couple-01.webp" placeholder="Image URL" />
        </div>
        <div>
          <textarea rows="3" class="form-textarea rmilestone-desc" placeholder="Story text for this milestone..."></textarea>
        </div>
      `;
      row.querySelector('.btn-del-milestone')?.addEventListener('click', () => {
        row.remove();
        emitChange();
      });
      mList.appendChild(row);
      emitChange();
    });

    specificBox.querySelectorAll('.btn-del-milestone').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.target.closest('.romance-milestone-row')?.remove();
        emitChange();
      });
    });

    const tList = specificBox.querySelector('#romanceTracksList');
    specificBox.querySelector('#btnAddRomanceTrack')?.addEventListener('click', () => {
      if (!tList) return;
      const idx = tList.querySelectorAll('.romance-track-row').length;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = renderRomanceTrackRow({ title: '', artist: '', src: '/audio/alfaaz.mp3', tag: 'SPECIAL 🌸' }, idx);
      const row = wrapper.firstElementChild;
      row.querySelector('.btn-del-track')?.addEventListener('click', () => {
        row.remove();
        emitChange();
      });
      tList.appendChild(row);
      emitChange();
    });

    specificBox.querySelectorAll('.btn-del-track').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.target.closest('.romance-track-row')?.remove();
        emitChange();
      });
    });

    const fileRomanceSong = specificBox.querySelector('#fileUploadRomanceSong');
    specificBox.querySelector('#btnUploadRomanceSong')?.addEventListener('click', () => fileRomanceSong?.click());
    bindSingleFileUpload(fileRomanceSong, {
      getTargetInput: () => specificBox.querySelector('#edRomanceAudioSrc'),
      loadingText: 'Uploading song...',
      fallbackValue: data.audioSrc || '/audio/alfaaz.mp3',
      onSuccess: (url) => {
        const genAudio = container.querySelector('#edAudioSrc');
        if (genAudio) genAudio.value = url;
        emitChange();
      }
    });

    const ytInp = specificBox.querySelector('#edRomanceYoutube');
    const btnFetchYt = specificBox.querySelector('#btnFetchYoutubeSongs');
    const statusYt = specificBox.querySelector('#ytFetchStatus');
    let lastFetchedYt = '';

    async function autoFetchYoutubeSongs(rawUrl) {
      const url = (rawUrl || '').trim();
      if (!url || url === lastFetchedYt) return;
      const isYt = url.includes('youtube.com') || url.includes('youtu.be') || /^(PL|RD|FL|UU|LL)[a-zA-Z0-9_-]+$/.test(url);
      if (!isYt) return;

      if (statusYt) {
        statusYt.style.display = 'block';
        statusYt.style.background = 'rgba(212,35,92,0.08)';
        statusYt.style.border = '1px solid rgba(212,35,92,0.2)';
        statusYt.style.color = '#be123c';
        statusYt.innerHTML = '⚡ <b>Fetching songs from YouTube link...</b> Please wait a moment.';
      }
      if (btnFetchYt) {
        btnFetchYt.disabled = true;
        btnFetchYt.style.opacity = '0.65';
      }

      try {
        let result = await fetchYoutubeTracks(url);

        // Fallback to direct YouTube oEmbed if serverless scraper failed
        if (!result.success) {
          try {
            const oeRes = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
            if (oeRes.ok) {
              const oe = await oeRes.json();
              const cleanTitle = (oe.title || 'Romantic Melody')
                .replace(/[\(\[](Official|Music Video|Video|Lyrics|Audio|HD|4K|Visualizer|Lyric Video)[\)\]]/gi, '')
                .trim();
              result = {
                success: true,
                playlistTitle: cleanTitle,
                tracks: [{
                  id: 1,
                  title: cleanTitle,
                  artist: oe.author_name || 'YouTube Music',
                  src: url,
                  tag: 'OUR THEME 🌸',
                  duration: '3:45'
                }]
              };
            }
          } catch {
            // keep original error
          }
        }

        if (result.success && result.tracks?.length > 0) {
          lastFetchedYt = url;
          if (tList) {
            tList.innerHTML = result.tracks.map((t, idx) => renderRomanceTrackRow(t, idx)).join('');
            tList.querySelectorAll('.btn-del-track').forEach((b) => {
              b.addEventListener('click', (e) => {
                e.target.closest('.romance-track-row')?.remove();
                emitChange();
              });
            });
          }

          const elAudTitle = specificBox.querySelector('#edRomanceAudioTitle');
          if (elAudTitle && result.playlistTitle) {
            elAudTitle.value = result.playlistTitle;
          }

          if (statusYt) {
            statusYt.style.display = 'block';
            statusYt.style.background = 'rgba(16,185,129,0.08)';
            statusYt.style.border = '1px solid rgba(16,185,129,0.25)';
            statusYt.style.color = '#059669';
            statusYt.innerHTML = `✅ <b>Success!</b> Auto-fetched ${result.tracks.length} song${result.tracks.length > 1 ? 's' : ''} directly from YouTube!`;
          }
          emitChange();
        } else if (statusYt) {
          statusYt.style.display = 'block';
          statusYt.style.background = 'rgba(239,68,68,0.08)';
          statusYt.style.border = '1px solid rgba(239,68,68,0.2)';
          statusYt.style.color = '#dc2626';
          statusYt.innerHTML = '⚠️ Could not auto-fetch songs from this link. You can add songs manually below.';
        }
      } catch (err) {
        studioStore.notify({
          type: 'error',
          title: 'YouTube Fetch Failed',
          subtitle: err instanceof Error ? err.message : 'Network error'
        });
      } finally {
        if (btnFetchYt) {
          btnFetchYt.disabled = false;
          btnFetchYt.style.opacity = '1';
        }
      }
    }

    btnFetchYt?.addEventListener('click', () => autoFetchYoutubeSongs(ytInp?.value));
    ytInp?.addEventListener('paste', () => setTimeout(() => autoFetchYoutubeSongs(ytInp?.value), 120));
    ytInp?.addEventListener('blur', () => autoFetchYoutubeSongs(ytInp?.value));
  },

  extract(container, updated) {
    const elAge = container.querySelector('#edRomanceAge');
    const elCake = container.querySelector('#edRomanceCakeStyle');
    if (elAge) updated.age = elAge.value.replace(/[^\d]/g, '').slice(0, 3);
    if (elCake) updated.cakeStyle = elCake.value || 'c';

    const reasonInps = container.querySelectorAll('.lr-reason-inp');
    if (reasonInps.length > 0) {
      updated.reasons = Array.from(reasonInps)
        .map((inp) => inp.value.trim())
        .filter(Boolean);
    }

    const lrPols = extractGenPols(container, 'lr');
    if (lrPols.length > 0) {
      updated.polaroids = lrPols.map((p) => ({
        image: p.image,
        caption: p.title || '',
        note: p.note || ''
      }));
    }

    const elSpotify = container.querySelector('#edRomanceSpotify');
    const elYoutube = container.querySelector('#edRomanceYoutube');
    const elAudTitle = container.querySelector('#edRomanceAudioTitle');
    const elAudSrc = container.querySelector('#edRomanceAudioSrc');
    const elLetter = container.querySelector('#edRomanceLetter');
    const elTreaty = container.querySelector('#edRomanceTreatyVow');

    if (elSpotify) updated.spotifyUrl = elSpotify.value.trim();
    if (elYoutube) updated.youtubeUrl = elYoutube.value.trim();
    if (elAudTitle && elAudTitle.value.trim()) updated.audioTitle = elAudTitle.value.trim();
    if (elAudSrc && elAudSrc.value.trim()) updated.audioSrc = elAudSrc.value.trim();
    if (elLetter) updated.letterText = elLetter.value;
    if (elTreaty) updated.treatyVow = elTreaty.value;

    const trackRows = container.querySelectorAll('.romance-track-row');
    if (trackRows.length > 0) {
      updated.playlist = Array.from(trackRows).map((row, i) => ({
        id: i + 1,
        title: row.querySelector('.rtrack-title')?.value || `Track ${i + 1}`,
        artist: row.querySelector('.rtrack-artist')?.value || '',
        src: row.querySelector('.rtrack-src')?.value || '/audio/alfaaz.mp3',
        tag: row.querySelector('.rtrack-tag')?.value || `TRACK 0${i + 1}`,
        duration: '3:40'
      }));
    }

    const milestoneRows = container.querySelectorAll('.romance-milestone-row');
    if (milestoneRows.length > 0) {
      updated.milestones = Array.from(milestoneRows).map((row, i) => ({
        num: (i + 1 < 10 ? '0' : '') + (i + 1),
        tag: `CHAPTER ${i + 1}`,
        title: row.querySelector('.rmilestone-title')?.value || '',
        date: row.querySelector('.rmilestone-date')?.value || '',
        image: row.querySelector('.rmilestone-img')?.value || '/images/couple/couple-01.webp',
        desc: row.querySelector('.rmilestone-desc')?.value || ''
      }));
    }
  }
};

const DEFAULT_BLOSSOM_CARDS = [
  { image: '/images/couple/couple-07.webp', caption: 'Sweet moments with you' },
  { image: '/images/couple/couple-06.webp', caption: 'Adventures in cold snow' },
  { image: '/images/couple/couple-03.webp', caption: 'Campfire songs & warmth' },
  { image: '/images/couple/couple-02.webp', caption: 'Painting our memories together' },
  { image: '/images/couple/couple-01.webp', caption: 'Riding into the sunset' }
];

export const blossomEditor = {
  render(specificBox, data) {
    const blossomCards = (data.cards && data.cards.length > 0) ? data.cards : DEFAULT_BLOSSOM_CARDS;
    specificBox.innerHTML = `
      <div class="section-title">💿 Midnight Vinyl &amp; Polaroid Reel Settings</div>
      <div class="editor-grid-2">
        <div class="form-group">
          <label class="form-label">4-Digit Passcode (Keypad)</label>
          <input type="text" class="form-input" id="edBlossomPin" maxlength="4" value="${escapeAttr(data.passcode || '1234')}" />
        </div>
        <div class="form-group">
          <label class="form-label">Keypad Header</label>
          <input type="text" class="form-input" id="edBlossomKeypadTitle" value="${escapeAttr(data.keypadTitle || 'For you, my love')}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Scene 1 Blossom Prompt</label>
        <input type="text" class="form-input" id="edBlossomPrompt" value="${escapeAttr(data.blossomPrompt || 'Touch the blossom')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Scene 3 Opening Note (Line 1)</label>
        <input type="text" class="form-input" id="edBlossomIntro1" value="${escapeAttr(data.introLine1 || '')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Scene 3 Opening Note (Line 2)</label>
        <input type="text" class="form-input" id="edBlossomIntro2" value="${escapeAttr(data.introLine2 || '')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Scene 5 Cake Headline</label>
        <input type="text" class="form-input" id="edBlossomCakeHead" value="${escapeAttr(data.cakeHeadline || 'Happy Birthday, My Girl!')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Scene 8 Love Letter Body (Typewriter)</label>
        <textarea rows="6" class="form-textarea" id="edBlossomLetter">${escapeText(data.letterBody || '')}</textarea>
      </div>

      <div style="margin-top:20px; border-top:1px dashed #fbcfe8; padding-top:16px;">
        <label class="form-label" style="font-weight:700; color:var(--primary); font-size:15px;">📸 Scene 6 Memory Photo Cards (Swipeable Gallery)</label>
        <div class="editor-help-text" style="margin-bottom:12px;">
          Add or edit the pictures and romantic captions shown in the 3D swipeable memory deck.
        </div>
        <div id="blossomCardsList">
          ${blossomCards.map((c, i) => `
            <div class="sub-card-editor blossom-card-row" data-card-idx="${i}">
              <div class="bcard-top-row">
                <div class="bcard-drag-handle" title="Drag to reorder"><i data-lucide="grip-vertical"></i></div>
                <div class="bcard-thumb-wrap">
                  <img src="${escapeAttr(c.image)}" alt="Card photo ${i + 1}" class="bcard-thumb" id="bcardThumb_${i}" onerror="this.src='/images/couple/couple-01.webp'" />
                  <label class="btn-thumb-upload" title="Upload Photo">
                    <i data-lucide="camera"></i>
                    <input type="file" class="file-upload-blossom-card" data-i="${i}" accept="image/*" style="display:none;" />
                  </label>
                </div>
                <div class="bcard-caption-col">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                    <span class="bcard-num-badge">✨ Memory #${i + 1}</span>
                    <button type="button" class="btn-del-blossom-card" data-i="${i}" title="Delete Card"><i data-lucide="trash-2"></i></button>
                  </div>
                  <input type="text" class="form-input bcard-cap" data-i="${i}" value="${escapeAttr(c.caption || '')}" placeholder="Caption (e.g. Sweet moments with you)" />
                </div>
              </div>
              ${renderQuickPickChips('btn-quick-preset', i, '', 5)}
              <div class="bcard-url-row">
                <input type="text" class="form-input bcard-img" data-i="${i}" value="${escapeAttr(c.image)}" placeholder="Image URL (or tap camera to upload)" />
              </div>
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn-file-upload" id="btnAddBlossomCard" style="margin-top:6px; display:inline-flex; width:auto; font-size:13px;">
          ➕ Add Another Memory Card
        </button>
      </div>
    `;
  },

  bind(container, _specificBox, { data, emitChange, rerender }) {
    container.querySelectorAll('.btn-quick-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-src');
        const idx = btn.getAttribute('data-i');
        const textInput = container.querySelector(`.bcard-img[data-i="${idx}"]`);
        const thumb = container.querySelector(`#bcardThumb_${idx}`);
        if (textInput) textInput.value = src;
        if (thumb) thumb.src = src;
        if (navigator.vibrate) navigator.vibrate(15);
        emitChange();
      });
    });

    container.querySelectorAll('.file-upload-blossom-card').forEach((fileInput) => {
      const idx = fileInput.getAttribute('data-i');
      bindSingleFileUpload(fileInput, {
        getTargetInput: () => container.querySelector(`.bcard-img[data-i="${idx}"]`),
        getThumbImg: () => container.querySelector(`#bcardThumb_${idx}`),
        onSuccess: () => emitChange()
      });
    });

    container.querySelector('#btnAddBlossomCard')?.addEventListener('click', () => {
      data.cards = (data.cards && data.cards.length > 0) ? [...data.cards] : [...DEFAULT_BLOSSOM_CARDS];
      data.cards.push({ image: '/images/couple/couple-01.webp', caption: 'Our unforgettable moment' });
      rerender();
      emitChange();
    });

    container.querySelectorAll('.btn-del-blossom-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number.parseInt(btn.getAttribute('data-i') || '-1', 10);
        data.cards = (data.cards && data.cards.length > 0) ? [...data.cards] : [...DEFAULT_BLOSSOM_CARDS];
        if (idx >= 0 && idx < data.cards.length) {
          data.cards.splice(idx, 1);
          rerender();
          emitChange();
        }
      });
    });
  },

  extract(container, updated) {
    const map = [
      ['#edBlossomPin', 'passcode'],
      ['#edBlossomKeypadTitle', 'keypadTitle'],
      ['#edBlossomPrompt', 'blossomPrompt'],
      ['#edBlossomIntro1', 'introLine1'],
      ['#edBlossomIntro2', 'introLine2'],
      ['#edBlossomCakeHead', 'cakeHeadline'],
      ['#edBlossomLetter', 'letterBody']
    ];
    map.forEach(([sel, key]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = el.value;
    });

    const bcardRows = container.querySelectorAll('.blossom-card-row');
    if (bcardRows.length > 0) {
      const cardsArr = [];
      bcardRows.forEach((row) => {
        const image = row.querySelector('.bcard-img')?.value.trim();
        const caption = row.querySelector('.bcard-cap')?.value.trim() || '';
        if (image) cardsArr.push({ image, caption });
      });
      updated.cards = cardsArr;
      updated.polaroids = cardsArr;
    }
  }
};

export const bloomRevealEditor = {
  render(specificBox, data) {
    const bloomPols = (data.polaroids && data.polaroids.length > 0) ? data.polaroids : [
      { title: 'Sweet Beginning 🌸', image: '/images/couple/couple-01.webp', note: 'Where our journey quietly began, full of tender smiles.' },
      { title: 'Pure Joy ✨', image: '/images/couple/couple-02.webp', note: 'Sunlight and carefree laughs that stay with me forever.' },
      { title: 'Quiet Moments ☕', image: '/images/couple/couple-03.webp', note: 'Just peaceful afternoons together lost in time.' },
      { title: 'Golden Hour 🌅', image: '/images/couple/couple-04.webp', note: 'The warm sky that couldn\'t compare to your radiance.' },
      { title: 'Holding Hands 💫', image: '/images/couple/couple-05.webp', note: 'Finding home in the gentle warmth of your hand.' }
    ];

    const reasons = (data.reasonsList && data.reasonsList.length > 0) ? data.reasonsList : [
      { title: 'Your Virtual Good Morning Smiles', body: 'Waking up to your sleepy face on our morning video calls instantly brightens my entire day.' },
      { title: 'The Way You Laugh at My Bad Jokes', body: 'I know my sense of humor can be terrible, but you always let out the most genuine, joyful laugh anyway.' },
      { title: 'Your Unwavering Support', body: 'Whenever I feel overwhelmed by a busy week, you always know exactly the right words to encourage me.' }
    ];

    const spotifyTracks = (data.spotifyTracks && data.spotifyTracks.length > 0)
      ? data.spotifyTracks.join(', ')
      : '6Qyc6fS4DsZjB2mRW9DsQs, 7sapKrjDij2fpDVj0GxP66, 3vsNteZn6E5qBSSBO78W7b, 1EzrEOXmMH3G43AXT1y7pA, 1JSTJqkT5qHq8MDJnJbRE1';

    specificBox.innerHTML = `
      <div class="section-title">🌸 Bloom Reveal Surprise Settings</div>

      <div style="background:rgba(54,15,90,0.08); border:1px solid rgba(54,15,90,0.2); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:var(--primary); font-size:14px; font-weight:700; margin-bottom:8px;">🔐 4-Digit Secret Reveal PIN</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Recipient PIN Code (4 Digits)</label>
            <input type="text" maxlength="4" class="form-input" id="edBloomPin" value="${escapeAttr(data.bloomPin || '0000')}" placeholder="0000" style="font-size:18px; font-weight:700; letter-spacing:4px;" />
            <div class="editor-help-text">The recipient enters this PIN on the tactile keypad to trigger the 88-flower vortex reveal!</div>
          </div>
          <div class="form-group">
            <label class="form-label">Gate Greeting Title</label>
            <input type="text" class="form-input" id="edBloomGreeting" value="${escapeAttr(data.gateGreeting || 'Hi, beautiful')}" placeholder="e.g. Hi, beautiful" />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Gate Subtitle / Prompt</label>
          <input type="text" class="form-input" id="edBloomSubtitle" value="${escapeAttr(data.gateSubtitle || 'Enter the correct password to see your surprise :)')}" />
        </div>
      </div>

      <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:var(--primary); font-size:14px; font-weight:700; margin-bottom:8px;">💖 Section 1: Reasons Accordion</h4>
        <div class="form-group">
          <label class="form-label">Accordion Section Title</label>
          <input type="text" class="form-input" id="edBloomReasonsTitle" value="${escapeAttr(data.reasonsTitle || '10 things I love about you')}" />
        </div>
        <div id="bloomReasonsListContainer">
          ${reasons.map((r, i) => `
            <div class="sub-card-editor bloom-reason-edit-row" data-i="${i}" style="margin-bottom:10px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <strong style="color:var(--primary); font-size:12px;">Reason #${i + 1}</strong>
                ${reasons.length > 1 ? `<button type="button" class="btn-remove-bloom-reason" data-i="${i}" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:11px;">✕ Remove</button>` : ''}
              </div>
              <div class="form-group" style="margin-bottom:6px;">
                <label class="form-label" style="font-size:11px;">Title</label>
                <input type="text" class="form-input bloom-reason-input-title" data-i="${i}" value="${escapeAttr(r.title || '')}" placeholder="e.g. Your Virtual Good Morning Smiles" />
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label" style="font-size:11px;">Body / Explanation</label>
                <textarea rows="2" class="form-textarea bloom-reason-input-body" data-i="${i}" placeholder="Why you love this...">${escapeText(r.body || '')}</textarea>
              </div>
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn-action-outline" id="btnAddBloomReason" style="margin-top:6px; width:100%;">+ Add Another Reason</button>
      </div>

      <div style="margin-bottom:18px;">
        ${renderGenPolaroidsBlock('bloom', 'Bloom Cherished Memories (10 Polaroids)', bloomPols)}
      </div>

      <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:var(--primary); font-size:14px; font-weight:700; margin-bottom:8px;">📜 Section 3: Scroll-Illuminated Parchment Letter</h4>
        <div class="form-group">
          <label class="form-label">Letter Salutation</label>
          <input type="text" class="form-input" id="edBloomLetterTitle" value="${escapeAttr(data.letterTitle || 'My Dearest,')}" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Heartfelt Letter (Words light up dynamically as the reader scrolls!)</label>
          <textarea rows="7" class="form-textarea" id="edBloomLetterText">${escapeText(data.letterText || '')}</textarea>
        </div>
      </div>

      <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:var(--primary); font-size:14px; font-weight:700; margin-bottom:8px;">🎵 Section 4: Our Top Songs (Spotify Embeds)</h4>
        <div class="form-group">
          <label class="form-label">Section Heading</label>
          <input type="text" class="form-input" id="edBloomSongsTitle" value="${escapeAttr(data.songsTitle || 'Our Top Songs')}" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Spotify Track IDs (comma separated)</label>
          <input type="text" class="form-input" id="edBloomSpotifyTracks" value="${escapeAttr(spotifyTracks)}" placeholder="6Qyc6fS4DsZjB2mRW9DsQs, 7sapKrjDij2fpDVj0GxP66..." />
          <div class="editor-help-text">Paste Spotify track IDs separated by commas.</div>
        </div>
      </div>

      <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:16px;">
        <h4 style="color:var(--primary); font-size:14px; font-weight:700; margin-bottom:8px;">🌙 Section 5: Typewriter Devotion Finale</h4>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Typewriter Ending Quote</label>
          <input type="text" class="form-input" id="edBloomEndingQuote" value="${escapeAttr(data.endingQuote || 'I love you, to the moon and back.')}" />
        </div>
      </div>
    `;
  },

  bind(container, _specificBox, { data, emitChange, rerender }) {
    container.querySelector('#btnAddBloomReason')?.addEventListener('click', (e) => {
      e.preventDefault();
      const reasons = Array.isArray(data.reasonsList) ? [...data.reasonsList] : [];
      reasons.push({
        title: `Reason #${reasons.length + 1}`,
        body: 'Another beautiful reason why you mean the entire world to me.'
      });
      data.reasonsList = reasons;
      rerender();
      emitChange();
    });

    container.querySelectorAll('.btn-remove-bloom-reason').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const idx = Number.parseInt(btn.getAttribute('data-i') || '-1', 10);
        const reasons = Array.isArray(data.reasonsList) ? [...data.reasonsList] : [];
        if (idx >= 0 && idx < reasons.length) {
          reasons.splice(idx, 1);
          data.reasonsList = reasons;
          rerender();
          emitChange();
        }
      });
    });
  },

  extract(container, updated) {
    const elPin = container.querySelector('#edBloomPin');
    const elGreet = container.querySelector('#edBloomGreeting');
    const elSub = container.querySelector('#edBloomSubtitle');
    const elRTitle = container.querySelector('#edBloomReasonsTitle');
    const elLTitle = container.querySelector('#edBloomLetterTitle');
    const elLText = container.querySelector('#edBloomLetterText');
    const elSTitle = container.querySelector('#edBloomSongsTitle');
    const elTracks = container.querySelector('#edBloomSpotifyTracks');
    const elQuote = container.querySelector('#edBloomEndingQuote');

    if (elPin) updated.bloomPin = elPin.value.trim();
    if (elGreet) updated.gateGreeting = elGreet.value;
    if (elSub) updated.gateSubtitle = elSub.value;
    if (elRTitle) updated.reasonsTitle = elRTitle.value;
    if (elLTitle) updated.letterTitle = elLTitle.value;
    if (elLText) updated.letterText = elLText.value;
    if (elSTitle) updated.songsTitle = elSTitle.value;
    if (elQuote) updated.endingQuote = elQuote.value;
    if (elTracks) {
      updated.spotifyTracks = elTracks.value.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const reasonRows = container.querySelectorAll('.bloom-reason-edit-row');
    if (reasonRows.length > 0) {
      updated.reasonsList = Array.from(reasonRows).map((row) => ({
        title: row.querySelector('.bloom-reason-input-title')?.value || '',
        body: row.querySelector('.bloom-reason-input-body')?.value || ''
      }));
    }

    const bloomPols = extractGenPols(container, 'bloom');
    if (bloomPols.length > 0) updated.polaroids = bloomPols;
  }
};
