/**
 * @file src/studio/components/editor/templates/apologyEditors.js
 * @description Modular editor sections for apology and kitten templates: sorry, kintsugi_apology, kitten_wish, kitten_sorry, chai_sorry.
 */

import { escapeAttr, escapeText, bindSingleFileUpload } from '../mediaFieldHelpers.js';
import { renderGenPolaroidsBlock, extractGenPols } from '../photoListField.js';
import { CHAI_SORRY_DEFAULTS } from '../../../../viewer/templates/chaiSorryTemplate.js';

export const sorryEditor = {
  render(specificBox, data) {
    const sorryPols = (data.polaroids && data.polaroids.length > 0) ? data.polaroids : [
      { image: '/images/couple/couple-01.webp', caption: 'Our sunset walk... I miss your laugh so much 🌅', note: 'You looked so peaceful here. I promise to always protect your happiness.' },
      { image: '/images/couple/couple-02.webp', caption: 'You are the brightest light in my world 🫶', note: 'Even on my gloomiest days, one smile from you fixes everything.' },
      { image: '/images/couple/couple-03.webp', caption: 'I never want to see you hurt ever again ✨', note: 'You deserve the gentlest, sweetest love in the universe.' }
    ];

    const reasonsText = (Array.isArray(data.reasonsToForgive) && data.reasonsToForgive.length > 0)
      ? data.reasonsToForgive.join('\n')
      : [
          'Because our bond is bigger and more precious than any silly mistake.',
          'Because I am genuinely learning and committed to being better for you.',
          'Because life is too short to let misunderstandings steal our joy.',
          'Because your smile is my favorite thing in the universe, and I miss it.'
        ].join('\n');

    const promisesText = (Array.isArray(data.promises) && data.promises.length > 0)
      ? data.promises.join('\n')
      : [
          'To listen first and understand before reacting.',
          'To never take your patience and love for granted.',
          'To communicate openly with gentleness and honesty.'
        ].join('\n');

    const penancesText = (Array.isArray(data.penances) && data.penances.length > 0)
      ? data.penances.join('\n')
      : [
          'Buy your favorite Iced Boba / Treat right now 🧋',
          '30-minute soothing massage whenever you ask 💆‍♀️',
          'Order whatever food you are craving tonight, my treat 🍕',
          'Watch 3 chick flicks / K-dramas with zero groaning 🍿'
        ].join('\n');

    const treatyText = (Array.isArray(data.treatyClauses) && data.treatyClauses.length > 0)
      ? data.treatyClauses.join('\n')
      : [
          'Party A is officially declared 100% Right in all past, present, and future disputes.',
          'Party B must deliver hugs, forehead kisses, and warm comfort upon demand.',
          'Permanent hoodie and jacket theft rights are granted with zero retaliation.',
          'No going to sleep angry ever again — dessert & comfort come first.'
        ].join('\n');

    const creatorImg = data.creatorPhoto || '/images/couple/couple-02.webp';
    const includeVent = Boolean(data.includeVentRoom);

    specificBox.innerHTML = `
      <div class="section-title">🕊️ Editorial Rain-to-Warmth Apology</div>

      <div class="form-group">
        <label class="form-label">Hero Headline</label>
        <input type="text" class="form-input" id="edSorryHeroTitle" value="${escapeAttr(data.heroTitle || "I'm Really Sorry")}" placeholder="e.g. I'm Really Sorry" />
      </div>

      <div class="form-group">
        <label class="form-label">Hero Subtitle</label>
        <input type="text" class="form-input" id="edSorryHeroSub" value="${escapeAttr(data.heroSubtitle || 'Even the quietest rain eventually clears into morning warmth.')}" />
      </div>

      <div class="form-group">
        <label class="form-label">Sincere Confession Letter</label>
        <div class="editor-help-text" style="margin-bottom:6px;">Illuminates word-by-word as they scroll after unsealing the wax envelope:</div>
        <textarea rows="5" class="form-textarea" id="edSorryMsg">${escapeText(data.apologyMessage || '')}</textarea>
      </div>

      <div class="sub-card-editor" style="margin-bottom:14px;">
        <label class="checkbox-label" style="display:flex; align-items:center; gap:10px; cursor:pointer; margin-bottom:${includeVent ? '12px' : '0'};">
          <input type="checkbox" id="edSorryIncludeVent" ${includeVent ? 'checked' : ''} />
          <span>
            <strong>Include Playful Vent Room</strong>
            <span class="editor-help-text" style="display:block; margin-top:2px;">Optional interactive Punch / Tomato / Boba / Teddy stress-reliever (off by default for sincere apologies).</span>
          </span>
        </label>
        <div id="sorryVentPhotoWrap" style="display:${includeVent ? 'block' : 'none'}; margin-top:10px; padding-top:10px; border-top:1px dashed var(--border-subtle);">
          <div class="bcard-top-row">
            <div class="bcard-thumb-wrap">
              <img src="${escapeAttr(creatorImg)}" alt="Sender portrait" class="bcard-thumb" id="sorryCreatorThumb" onerror="this.src='/images/couple/couple-02.webp'" />
              <label class="btn-thumb-upload" title="Upload Your Photo for Vent Room">
                <i data-lucide="camera"></i>
                <input type="file" id="fileUploadSorryCreator" accept="image/*" style="display:none;" />
              </label>
            </div>
            <div class="bcard-caption-col">
              <span class="bcard-num-badge">🥊 Vent Room Target Photo</span>
              <input type="text" class="form-input" id="edSorryCreatorPhoto" value="${escapeAttr(creatorImg)}" placeholder="Your photo URL for the Vent Room" />
            </div>
          </div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Why Us / Reasons to Forgive (1 per line)</label>
        <textarea rows="4" class="form-textarea" id="edSorryReasons">${escapeText(reasonsText)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">My Sacred Promises (1 per line)</label>
        <textarea rows="3" class="form-textarea" id="edSorryPromises">${escapeText(promisesText)}</textarea>
      </div>

      <div class="editor-grid-2">
        <div class="form-group">
          <label class="form-label">Claimable Penances (1 per line)</label>
          <textarea rows="4" class="form-textarea" id="edSorryPenances">${escapeText(penancesText)}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Peace Treaty Clauses (1 per line)</label>
          <textarea rows="4" class="form-textarea" id="edSorryTreaty">${escapeText(treatyText)}</textarea>
        </div>
      </div>

      <div style="margin-top:16px;">
        <label class="form-label" style="font-weight:700; color:var(--primary);">📸 Cherished Reconciliation Memories:</label>
        <div class="editor-help-text" style="margin-bottom:8px;">Interactive 3D flip polaroids with secret back notes:</div>
        <div id="sorryPolsList">
          ${sorryPols.map((p, i) => `
            <div class="sub-card-editor sorry-pol-row" data-i="${i}">
              <div class="bcard-top-row">
                <div class="bcard-thumb-wrap">
                  <img src="${escapeAttr(p.image)}" alt="Apology memory photo ${i + 1}" class="bcard-thumb" id="sorryPolThumb_${i}" onerror="this.src='/images/couple/couple-01.webp'" />
                  <label class="btn-thumb-upload" title="Upload Photo">
                    <i data-lucide="camera"></i>
                    <input type="file" class="file-upload-sorry-photo" data-i="${i}" accept="image/*" style="display:none;" />
                  </label>
                </div>
                <div class="bcard-caption-col">
                  <span class="bcard-num-badge">📸 Memory #${i + 1}</span>
                  <input type="text" class="form-input sorry-pol-cap" data-i="${i}" value="${escapeAttr(p.caption || '')}" placeholder="Front Caption (e.g. Our favorite sunset walk)" />
                </div>
              </div>
              <input type="text" class="form-input sorry-pol-note" data-i="${i}" style="margin-top:6px;" value="${escapeAttr(p.note || '')}" placeholder="Secret Note on Back of Polaroid" />
              <input type="text" class="form-input sorry-pol-img" data-i="${i}" style="margin-top:6px;" value="${escapeAttr(p.image || '')}" placeholder="Image URL (or tap camera to upload)" />
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  bind(_container, specificBox, { emitChange }) {
    const ventChk = specificBox.querySelector('#edSorryIncludeVent');
    const ventPhotoWrap = specificBox.querySelector('#sorryVentPhotoWrap');
    ventChk?.addEventListener('change', () => {
      if (ventPhotoWrap) ventPhotoWrap.style.display = ventChk.checked ? 'block' : 'none';
      emitChange();
    });

    bindSingleFileUpload(specificBox.querySelector('#fileUploadSorryCreator'), {
      getTargetInput: () => specificBox.querySelector('#edSorryCreatorPhoto'),
      getThumbImg: () => specificBox.querySelector('#sorryCreatorThumb'),
      onSuccess: () => emitChange()
    });

    specificBox.querySelectorAll('.file-upload-sorry-photo').forEach((input) => {
      const i = input.getAttribute('data-i');
      bindSingleFileUpload(input, {
        getTargetInput: () => specificBox.querySelector(`.sorry-pol-img[data-i="${i}"]`),
        getThumbImg: () => specificBox.querySelector(`#sorryPolThumb_${i}`),
        onSuccess: () => emitChange()
      });
    });
  },

  extract(container, updated) {
    const elSorry = container.querySelector('#edSorryMsg');
    const elSorryTitle = container.querySelector('#edSorryHeroTitle');
    const elSorrySub = container.querySelector('#edSorryHeroSub');
    const elCreatorPhoto = container.querySelector('#edSorryCreatorPhoto');
    const elIncludeVent = container.querySelector('#edSorryIncludeVent');

    if (elSorry) updated.apologyMessage = elSorry.value;
    if (elSorryTitle) updated.heroTitle = elSorryTitle.value;
    if (elSorrySub) updated.heroSubtitle = elSorrySub.value;
    if (elCreatorPhoto && elCreatorPhoto.value.trim()) updated.creatorPhoto = elCreatorPhoto.value.trim();
    if (elIncludeVent) updated.includeVentRoom = Boolean(elIncludeVent.checked);

    const listFields = [
      ['#edSorryReasons', 'reasonsToForgive'],
      ['#edSorryPromises', 'promises'],
      ['#edSorryPenances', 'penances'],
      ['#edSorryTreaty', 'treatyClauses']
    ];
    listFields.forEach(([sel, key]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
    });

    const rows = container.querySelectorAll('.sorry-pol-row');
    if (rows.length > 0) {
      updated.polaroids = Array.from(rows).map((row) => ({
        image: row.querySelector('.sorry-pol-img')?.value || '/images/couple/couple-01.webp',
        caption: row.querySelector('.sorry-pol-cap')?.value || '',
        note: row.querySelector('.sorry-pol-note')?.value || ''
      }));
    }
  }
};

export const kintsugiEditor = {
  render(specificBox, data) {
    const ackLines = Array.isArray(data.acknowledgmentLines) && data.acknowledgmentLines.length > 0
      ? data.acknowledgmentLines
      : [
          'I let my pride speak louder than my care for you, and that was unfair.',
          'You deserved patience, honesty, and to feel genuinely heard.',
          'I am not here to make excuses — only to own the hurt I caused.'
        ];
    const promises = Array.isArray(data.promises) && data.promises.length > 0
      ? data.promises
      : [
          { title: 'Listen Before Reacting', detail: 'When things feel tense, I will pause, breathe, and truly hear your side first.' },
          { title: 'Own My Mistakes Early', detail: 'No defensiveness or silence — I will take responsibility the moment I slip up.' },
          { title: 'Protect Your Peace', detail: 'Your feelings matter more than winning an argument. I will guard our calm.' },
          { title: 'Show Up Consistently', detail: 'Not just in grand apologies, but in the small, everyday ways you deserve.' }
        ];
    const optPhotos = Array.isArray(data.optionalPhotos)
      ? data.optionalPhotos.map((p) => ({ title: p.caption || '', image: p.image || '', note: '' }))
      : [];

    specificBox.innerHTML = `
      <div class="section-title">🌧️✨ After the Rain · Kintsugi Apology</div>
      <div class="editor-help-text" style="margin-bottom:14px;">
        5-Act WebGL apology journey with midnight rain, Kintsugi gold-veined 3D heart repair, distraction-free letter, and no-pressure closing.
      </div>

      <div style="background:rgba(229,184,122,0.08); border:1px solid rgba(229,184,122,0.28); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#e5b87a; font-size:14px; font-weight:700; margin-bottom:10px;">🕯️ Opening &amp; Visual Mood</h4>
        <div class="form-group">
          <label class="form-label">Act 1 Opening Hook</label>
          <input type="text" class="form-input" id="edKaOpeningHook" value="${escapeAttr(data.openingHook || 'I messed up, and you deserve more than a quick text.')}" />
        </div>
        <div class="editor-grid-2">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Accent Mood</label>
            <select class="form-select" id="edKaMood">
              <option value="Midnight Rain" ${(data.accentMood || 'Midnight Rain') === 'Midnight Rain' ? 'selected' : ''}>Midnight Rain</option>
              <option value="Warm Kintsugi" ${data.accentMood === 'Warm Kintsugi' ? 'selected' : ''}>Warm Kintsugi</option>
              <option value="Soft Rose Dusk" ${data.accentMood === 'Soft Rose Dusk' ? 'selected' : ''}>Soft Rose Dusk</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Optional WhatsApp Number (for Reply button)</label>
            <input type="text" class="form-input" id="edKaWhatsapp" value="${escapeAttr(data.whatsappNumber || '')}" placeholder="e.g. 919876543210" />
          </div>
        </div>
        <div class="form-group" style="margin-top:10px; margin-bottom:0;">
          <label class="form-label">Optional Custom Reply Link (overrides WhatsApp if set)</label>
          <input type="text" class="form-input" id="edKaReplyLink" value="${escapeAttr(data.replyLink || '')}" placeholder="https://..." />
        </div>
      </div>

      <div style="background:rgba(217,155,155,0.08); border:1px solid rgba(217,155,155,0.28); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#d99b9b; font-size:14px; font-weight:700; margin-bottom:10px;">📜 Act 2 &amp; 3 · Acknowledgment &amp; Letter</h4>
        <div class="form-group">
          <label class="form-label">Acknowledgment Lines (1 per line, 2–3 recommended)</label>
          <textarea rows="3" class="form-textarea" id="edKaAckLines">${escapeText(ackLines.join('\n'))}</textarea>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Heartfelt Letter Body (blank line = new paragraph)</label>
          <textarea rows="6" class="form-textarea" id="edKaLetterBody">${escapeText(data.letterBody || '')}</textarea>
        </div>
      </div>

      <div style="background:rgba(167,139,250,0.08); border:1px solid rgba(167,139,250,0.28); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#c4b5fd; font-size:14px; font-weight:700; margin-bottom:10px;">🤝 Act 4 · Concrete Promises (up to 4)</h4>
        ${[0, 1, 2, 3].map((i) => {
          const pr = promises[i] || { title: '', detail: '' };
          return `
            <div class="sub-card-editor ka-promise-row" data-i="${i}" style="margin-bottom:10px;">
              <input type="text" class="form-input ka-promise-title-inp" data-i="${i}" value="${escapeAttr(pr.title || '')}" placeholder="Promise #${i + 1} Title" style="margin-bottom:6px;" />
              <textarea rows="2" class="form-textarea ka-promise-detail-inp" data-i="${i}" placeholder="Promise #${i + 1} Detail">${escapeText(pr.detail || '')}</textarea>
            </div>
          `;
        }).join('')}
      </div>

      ${renderGenPolaroidsBlock('ka', 'Optional Shared Photos (leave empty to hide)', optPhotos)}
    `;
  },

  bind() {},

  extract(container, updated) {
    const elHook = container.querySelector('#edKaOpeningHook');
    const elMood = container.querySelector('#edKaMood');
    const elWa = container.querySelector('#edKaWhatsapp');
    const elReply = container.querySelector('#edKaReplyLink');
    const elAck = container.querySelector('#edKaAckLines');
    const elLetter = container.querySelector('#edKaLetterBody');

    if (elHook) updated.openingHook = elHook.value;
    if (elMood) updated.accentMood = elMood.value;
    if (elWa) updated.whatsappNumber = elWa.value.trim();
    if (elReply) updated.replyLink = elReply.value.trim();
    if (elAck) updated.acknowledgmentLines = elAck.value.split('\n').map((s) => s.trim()).filter(Boolean);
    if (elLetter) updated.letterBody = elLetter.value;

    const kaPromises = [];
    container.querySelectorAll('.ka-promise-row').forEach((row) => {
      const title = row.querySelector('.ka-promise-title-inp')?.value.trim() || '';
      const detail = row.querySelector('.ka-promise-detail-inp')?.value.trim() || '';
      if (title || detail) kaPromises.push({ title, detail });
    });
    if (kaPromises.length > 0) updated.promises = kaPromises;

    const kaPols = extractGenPols(container, 'ka');
    updated.optionalPhotos = kaPols
      .filter((p) => p && p.image)
      .map((p) => ({ image: p.image, caption: p.title || '' }));
  }
};

export const kittenEditor = {
  render(specificBox, data, templateId) {
    const isSorry = templateId === 'kitten_sorry';
    const bgVal = data.bgTheme || 'peach';

    specificBox.innerHTML = `
      <div style="background:rgba(251,146,60,0.09); border:1px solid rgba(251,146,60,0.32); border-radius:12px; padding:16px; margin-bottom:18px;">
        <h4 style="color:#fb923c; font-size:14px; font-weight:700; margin-bottom:10px;">${isSorry ? '🐱🍑 Comedy Sorry Kitten &amp; Background' : '🐱💌 Kitten Wish Letter &amp; Background'}</h4>
        <div class="form-group">
          <label class="form-label">Background Color Mood</label>
          <select class="form-select" id="edKwBgTheme">
            <option value="peach" ${bgVal === 'peach' ? 'selected' : ''}>🍑 Warm Peach Sunset (Recommended)</option>
            <option value="blush" ${bgVal === 'blush' ? 'selected' : ''}>🌸 Soft Blush Rose</option>
            <option value="lavender" ${bgVal === 'lavender' ? 'selected' : ''}>💜 Lavender Cloud</option>
            <option value="mint" ${bgVal === 'mint' ? 'selected' : ''}>🌿 Mint Cream</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Letter Title</label>
          <input type="text" class="form-input" id="edKwLetterTitle" value="${escapeAttr(data.letterTitle || (isSorry ? 'Official Petition to Stop Being Mad at Me' : 'A little note before I ask you something'))}" />
        </div>
        <div class="form-group">
          <label class="form-label">Letter Paragraphs (blank line = new paragraph)</label>
          <textarea rows="5" class="form-textarea" id="edKwLetterText">${escapeText(data.letterText || '')}</textarea>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Sign-off</label>
            <input type="text" class="form-input" id="edKwSignOff" value="${escapeAttr(data.signOff || (isSorry ? 'Forever sorry (and yours)' : 'With love'))}" />
          </div>
          <div class="form-group">
            <label class="form-label">The Question (Yes / No)</label>
            <input type="text" class="form-input" id="edKwQuestion" value="${escapeAttr(data.question || (isSorry ? 'Do you forgive me & let me make you fall for me again?' : 'Will you go on a date with me?'))}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Celebration Note (when they click Yes)</label>
          <input type="text" class="form-input" id="edKwYesSubtitle" value="${escapeAttr(data.yesSubtitle || (isSorry ? 'Case closed! Preparing unlimited hugs, snacks, and making you fall for me all over again.' : 'Saturday at seven. I am already smiling.'))}" />
        </div>
        ${isSorry ? `
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Bribe / Hug Coupon Text</label>
            <input type="text" class="form-input" id="edKwCoupon" value="${escapeAttr(data.couponText || '🎟️ REDEEM: 1 Free Hug + Your Favorite Treat (No Expiry)')}" />
          </div>
        ` : ''}
      </div>
    `;
  },

  bind() {},

  extract(container, updated, templateId) {
    if (templateId === 'kitten_sorry') updated.mode = 'sorry';
    const map = [
      ['#edKwBgTheme', 'bgTheme'],
      ['#edKwLetterTitle', 'letterTitle'],
      ['#edKwLetterText', 'letterText'],
      ['#edKwSignOff', 'signOff'],
      ['#edKwQuestion', 'question'],
      ['#edKwYesSubtitle', 'yesSubtitle'],
      ['#edKwCoupon', 'couponText']
    ];
    map.forEach(([sel, key]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = el.value;
    });
  }
};

const CHAI_GIFT_IMAGE_OPTIONS = [
  { value: '/images/chai-sorry/choco.webp', label: '🍫 Dairy Milk Chocolate' },
  { value: '/images/chai-sorry/golgappe.webp', label: '🥣 Golgappe' },
  { value: '/images/chai-sorry/song.webp', label: '🎶 Sorry Song / Guitar' },
  { value: '/images/chai-sorry/icecream.webp', label: '🍦 Ice Cream' },
  { value: '/images/chai-sorry/cup.webp', label: '☕ Chai Cup' }
];

export const chaiSorryEditor = {
  render(specificBox, data) {
    const D = { ...CHAI_SORRY_DEFAULTS, ...(data || {}) };
    const choices = CHAI_SORRY_DEFAULTS.angerChoices.map((def, i) => ({
      ...def,
      ...((Array.isArray(D.angerChoices) && D.angerChoices[i]) || {})
    }));
    const gifts = CHAI_SORRY_DEFAULTS.gifts.map((def, i) => ({
      ...def,
      ...((Array.isArray(D.gifts) && D.gifts[i]) || {})
    }));
    const noTexts = (Array.isArray(D.noTexts) && D.noTexts.length >= 4 ? D.noTexts : CHAI_SORRY_DEFAULTS.noTexts).slice(0, 4);
    const sadLeads = (Array.isArray(D.sadLeads) && D.sadLeads.length >= 3 ? D.sadLeads : CHAI_SORRY_DEFAULTS.sadLeads).slice(0, 3);
    const optPhotos = Array.isArray(D.polaroids)
      ? D.polaroids.map((p) => ({ image: p.image || p.src || '', title: p.caption || p.title || '', note: '' }))
      : [];

    specificBox.innerHTML = `
      <div style="background:rgba(217,98,122,0.08); border:1px solid rgba(217,98,122,0.28); border-radius:12px; padding:16px; margin-bottom:16px;">
        <h4 style="color:#c2405c; font-size:14px; font-weight:700; margin-bottom:8px;">☕💌 Chai &amp; Seal Apology — Character &amp; Envelope</h4>
        <div class="editor-help-text" style="margin-bottom:10px;">
          Tip: Wrap any word in <code>*asterisks*</code> for rose highlight (e.g. <code>Kuch *aaya* hai</code>). Use <code>{{SENDER}}</code> and <code>{{RECIPIENT}}</code> anywhere to stay synced with Basic Details.
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Who Is Sending? (Character Style)</label>
            <select class="form-select" id="edCsSenderRole">
              <option value="b" ${D.senderRole !== 'g' ? 'selected' : ''}>👦 Boy → Girl (e.g. Babu → Jaan)</option>
              <option value="g" ${D.senderRole === 'g' ? 'selected' : ''}>👧 Girl → Boy</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Top "For" Line</label>
            <input type="text" class="form-input" id="edCsForLine" value="${escapeAttr(D.forLine)}" />
          </div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Envelope Pull-out Text</label>
            <input type="text" class="form-input" id="edCsEnvText" value="${escapeAttr(D.envelopeSealText)}" />
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Seal Tap Prompt</label>
            <input type="text" class="form-input" id="edCsTapHint" value="${escapeAttr(D.tapHintText)}" />
          </div>
        </div>
      </div>

      <div style="background:rgba(240,163,94,0.08); border:1px solid rgba(240,163,94,0.28); border-radius:12px; padding:16px; margin-bottom:16px;">
        <h4 style="color:#c26a2a; font-size:14px; font-weight:700; margin-bottom:10px;">😤 Screen 2 · Gussa Level Question</h4>
        <div class="form-group">
          <label class="form-label">Question Heading</label>
          <input type="text" class="form-input" id="edCsS2Title" value="${escapeAttr(D.screen2Title)}" />
        </div>
        ${choices.map((c, i) => `
          <div class="sub-card-editor cs-choice-row" data-i="${i}" style="margin-bottom:8px;">
            <div class="editor-grid-2" style="margin-bottom:6px;">
              <input type="text" class="form-input cs-choice-emoji" value="${escapeAttr(c.emoji)}" placeholder="Emoji (e.g. 😤)" />
              <input type="number" class="form-input cs-choice-gussa" min="10" max="100" value="${escapeAttr(c.gussa)}" placeholder="Meter %" />
            </div>
            <input type="text" class="form-input cs-choice-label" value="${escapeAttr(c.label)}" placeholder="Option text" style="margin-bottom:6px;" />
            <input type="text" class="form-input cs-choice-reply" value="${escapeAttr(c.reply)}" placeholder="Cheeky reply after picking" />
          </div>
        `).join('')}
      </div>

      <div style="background:rgba(217,98,122,0.06); border:1px solid rgba(217,98,122,0.22); border-radius:12px; padding:16px; margin-bottom:16px;">
        <h4 style="color:#c2405c; font-size:14px; font-weight:700; margin-bottom:10px;">🎁 Screen 3 · Manao Mission &amp; 4 Flip Gifts</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Mission Heading</label>
            <input type="text" class="form-input" id="edCsS3Title" value="${escapeAttr(D.screen3Title)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Meter Label</label>
            <input type="text" class="form-input" id="edCsMeterLbl" value="${escapeAttr(D.meterLabel)}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Mission Subtitle</label>
          <input type="text" class="form-input" id="edCsS3Lead" value="${escapeAttr(D.screen3Lead)}" />
        </div>
        ${gifts.map((g, i) => `
          <div class="sub-card-editor cs-gift-row" data-i="${i}" style="margin-bottom:8px;">
            <div class="editor-grid-2" style="margin-bottom:6px;">
              <input type="text" class="form-input cs-gift-label" value="${escapeAttr(g.label)}" placeholder="Gift label (e.g. Dairy Milk)" />
              <select class="form-select cs-gift-img">
                ${CHAI_GIFT_IMAGE_OPTIONS.map((opt) => `<option value="${escapeAttr(opt.value)}" ${g.image === opt.value ? 'selected' : ''}>${escapeText(opt.label)}</option>`).join('')}
              </select>
            </div>
            <input type="text" class="form-input cs-gift-reply" value="${escapeAttr(g.reply)}" placeholder="Reaction line when opened" />
          </div>
        `).join('')}
      </div>

      <div style="background:rgba(194,64,92,0.07); border:1px solid rgba(194,64,92,0.24); border-radius:12px; padding:16px; margin-bottom:16px;">
        <h4 style="color:#c2405c; font-size:14px; font-weight:700; margin-bottom:10px;">☕ Screen 4 · Chai Cup &amp; Secret Typed Note</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Heading</label>
            <input type="text" class="form-input" id="edCsS4Title" value="${escapeAttr(D.screen4Title)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Peek Note Teaser</label>
            <input type="text" class="form-input" id="edCsCupTeaser" value="${escapeAttr(D.cupNoteTeaser)}" />
          </div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Before Lift Subtitle</label>
            <input type="text" class="form-input" id="edCsCupLead" value="${escapeAttr(D.cupLead)}" />
          </div>
          <div class="form-group">
            <label class="form-label">After Lift Subtitle</label>
            <input type="text" class="form-input" id="edCsCupRevLead" value="${escapeAttr(D.cupRevealedLead)}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Typed Apology Message (appears under the cup)</label>
          <textarea rows="4" class="form-textarea" id="edCsMsg">${escapeText(D.apologyMessage)}</textarea>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Next Button Text</label>
          <input type="text" class="form-input" id="edCsNextBtn" value="${escapeAttr(D.nextButtonText)}" />
        </div>
      </div>

      <div style="background:rgba(217,98,122,0.08); border:1px solid rgba(217,98,122,0.28); border-radius:12px; padding:16px; margin-bottom:16px;">
        <h4 style="color:#c2405c; font-size:14px; font-weight:700; margin-bottom:10px;">🤍 Screen 5 · Maaf Kiya &amp; Maafi Certificate</h4>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Final Question</label>
            <input type="text" class="form-input" id="edCsS5Title" value="${escapeAttr(D.screen5Title)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Waiting Subtitle</label>
            <input type="text" class="form-input" id="edCsAskLead" value="${escapeAttr(D.askLead)}" />
          </div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">"Yes" Button Text</label>
            <input type="text" class="form-input" id="edCsYesBtn" value="${escapeAttr(D.yesBtnLabel)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Certificate Stamp</label>
            <input type="text" class="form-input" id="edCsCertStamp" value="${escapeAttr(D.certStamp)}" />
          </div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">"No" Button Progression (4 lines)</label>
            <textarea rows="4" class="form-textarea" id="edCsNoTexts">${escapeText(noTexts.join('\n'))}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Sad Lead Lines (3 lines)</label>
            <textarea rows="4" class="form-textarea" id="edCsSadLeads">${escapeText(sadLeads.join('\n'))}</textarea>
          </div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Certificate Badge</label>
            <input type="text" class="form-input" id="edCsCertBadge" value="${escapeAttr(D.certBadge)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Certificate Headline</label>
            <input type="text" class="form-input" id="edCsCertTitle" value="${escapeAttr(D.certTitle)}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Certificate Joke / Subtitle</label>
          <input type="text" class="form-input" id="edCsCertSub" value="${escapeAttr(D.certSubtitle)}" />
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Reply Button Label</label>
            <input type="text" class="form-input" id="edCsReplyBtn" value="${escapeAttr(D.replyBtnLabel)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Create Own Button Label</label>
            <input type="text" class="form-input" id="edCsOwnBtn" value="${escapeAttr(D.ownBtnLabel)}" />
          </div>
        </div>
        <div class="editor-grid-2">
          <div class="form-group">
            <label class="form-label">Optional WhatsApp # (for Reply)</label>
            <input type="text" class="form-input" id="edCsWa" value="${escapeAttr(D.whatsappNumber || '')}" placeholder="e.g. 919876543210" />
          </div>
          <div class="form-group">
            <label class="form-label">Optional Custom Reply URL</label>
            <input type="text" class="form-input" id="edCsReplyLink" value="${escapeAttr(D.replyLink || '')}" placeholder="https://..." />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Footer Note</label>
          <input type="text" class="form-input" id="edCsFooter" value="${escapeAttr(D.footerText)}" />
        </div>
      </div>

      ${renderGenPolaroidsBlock('cs', 'Optional Hanging Polaroids on Maafi Screen (up to 3, leave empty for cute sticker)', optPhotos)}
    `;
  },

  bind() {},

  extract(container, updated) {
    const simpleMap = [
      ['#edCsSenderRole', 'senderRole'],
      ['#edCsForLine', 'forLine'],
      ['#edCsEnvText', 'envelopeSealText'],
      ['#edCsTapHint', 'tapHintText'],
      ['#edCsS2Title', 'screen2Title'],
      ['#edCsS3Title', 'screen3Title'],
      ['#edCsS3Lead', 'screen3Lead'],
      ['#edCsMeterLbl', 'meterLabel'],
      ['#edCsS4Title', 'screen4Title'],
      ['#edCsCupTeaser', 'cupNoteTeaser'],
      ['#edCsCupLead', 'cupLead'],
      ['#edCsCupRevLead', 'cupRevealedLead'],
      ['#edCsMsg', 'apologyMessage'],
      ['#edCsNextBtn', 'nextButtonText'],
      ['#edCsS5Title', 'screen5Title'],
      ['#edCsAskLead', 'askLead'],
      ['#edCsYesBtn', 'yesBtnLabel'],
      ['#edCsCertStamp', 'certStamp'],
      ['#edCsCertBadge', 'certBadge'],
      ['#edCsCertTitle', 'certTitle'],
      ['#edCsCertSub', 'certSubtitle'],
      ['#edCsReplyBtn', 'replyBtnLabel'],
      ['#edCsOwnBtn', 'ownBtnLabel'],
      ['#edCsWa', 'whatsappNumber'],
      ['#edCsReplyLink', 'replyLink'],
      ['#edCsFooter', 'footerText']
    ];
    simpleMap.forEach(([sel, key]) => {
      const el = container.querySelector(sel);
      if (el) updated[key] = el.value;
    });

    const choices = [];
    container.querySelectorAll('.cs-choice-row').forEach((row) => {
      const emoji = row.querySelector('.cs-choice-emoji')?.value.trim() || '😤';
      const label = row.querySelector('.cs-choice-label')?.value.trim() || '';
      const gussa = Number(row.querySelector('.cs-choice-gussa')?.value || 100);
      const reply = row.querySelector('.cs-choice-reply')?.value.trim() || '';
      choices.push({ emoji, label, gussa: Number.isFinite(gussa) ? gussa : 100, reply });
    });
    if (choices.length === 3) updated.angerChoices = choices;

    const gifts = [];
    container.querySelectorAll('.cs-gift-row').forEach((row) => {
      const label = row.querySelector('.cs-gift-label')?.value.trim() || '';
      const image = row.querySelector('.cs-gift-img')?.value || '/images/chai-sorry/choco.webp';
      const reply = row.querySelector('.cs-gift-reply')?.value.trim() || '';
      gifts.push({ label, image, reply });
    });
    if (gifts.length === 4) updated.gifts = gifts;

    const noEl = container.querySelector('#edCsNoTexts');
    if (noEl) {
      const lines = noEl.value.split('\n').map((s) => s.trim()).filter(Boolean);
      if (lines.length >= 4) updated.noTexts = lines.slice(0, 4);
    }
    const sadEl = container.querySelector('#edCsSadLeads');
    if (sadEl) {
      const lines = sadEl.value.split('\n').map((s) => s.trim()).filter(Boolean);
      if (lines.length >= 3) updated.sadLeads = lines.slice(0, 3);
    }

    const csPols = extractGenPols(container, 'cs');
    updated.polaroids = csPols
      .filter((p) => p && p.image)
      .slice(0, 3)
      .map((p) => ({ image: p.image, caption: p.title || '' }));
  }
};
