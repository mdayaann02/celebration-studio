// src/studio/templateSelector.js - Ultra-Aesthetic Occasion Bento Gallery with Instant Actions

import { TEMPLATES } from '../models/templateRegistry.js';
import { fetchPaymentConfig, getTemplatePricingDisplay } from '../services/paymentService.js';
import { renderStudioIcons } from './icons.js';

export function renderTemplateSelector(container, activeTemplateId, onSelectTemplate, initialCategory = 'all') {
  let activeFilter = initialCategory === 'museum' ? '3d' : initialCategory;
  let paymentConfig = null;

  const uniqueAll = Array.from(new Map(Object.values(TEMPLATES).map(t => [t.id, t])).values());

  const categories = [
    { id: 'all', icon: 'sparkles', label: `All (${uniqueAll.length})` },
    { id: 'wedding', icon: 'gem', label: 'Wedding' },
    { id: '3d', icon: 'globe', label: '3D' },
    { id: 'romance', icon: 'heart', label: 'Romance' },
    { id: 'birthday', icon: 'cake', label: 'Birthday' },
    { id: 'sorry', icon: 'heart-crack', label: 'Apology' }
  ];

  const TEMPLATE_META_TAGS = {
    real_3d_museum: [{ icon: 'palette', label: '3D Avatar Studio' }, { icon: 'globe', label: '4-Player Walk' }],
    long_romance: [{ icon: 'sparkles', label: 'Velvet Cinema' }, { icon: 'image', label: 'Balloon + Polaroids' }],
    tree: [{ icon: 'wand-2', label: '4-Act Film' }, { icon: 'heart', label: 'Tap Blossoms' }],
    blossom: [{ icon: 'sparkles', label: 'Blossom Story' }, { icon: 'music', label: 'CD Player' }],
    birthday: [{ icon: 'cake', label: 'Wish Cake' }, { icon: 'image', label: 'Photo Polaroids' }],
    sorry: [{ icon: 'heart-crack', label: 'Peace Treaty' }, { icon: 'sparkles', label: '3D Lanterns' }],
    kintsugi_apology: [{ icon: 'layers', label: '5-Act WebGL' }, { icon: 'volume-2', label: 'Rain to Dawn' }],
    our_museum: [{ icon: 'landmark', label: '3D Gallery' }, { icon: 'globe', label: 'Multiplayer' }],
    bloom_reveal: [{ icon: 'lock', label: 'Passcode Gate' }, { icon: 'sparkles', label: 'Bloom Reveal' }],
    birthday_paigaam: [{ icon: 'mail', label: 'Interactive Envelope' }, { icon: 'image', label: 'Scrapbook' }],
    wedding_invite: [{ icon: 'gem', label: 'Countdown + .ICS' }, { icon: 'calendar', label: 'RSVP & Events' }],
    nikah_invite: [{ icon: 'moon', label: 'Mughal Mashrabiya' }, { icon: 'calendar', label: 'Nikah + Walima' }],
    nikah_envelope: [{ icon: 'mail', label: 'Wax-Seal Envelope' }, { icon: 'calendar', label: 'Calendar + Maps' }],
    handmade_birthday: [{ icon: 'gift', label: '9-Step Scrapbook' }, { icon: 'cake', label: 'Cake + Mini-Game' }],
    kitten_wish: [{ icon: 'mail', label: '3D Kitten Letter' }, { icon: 'sparkles', label: 'Yes/No Story' }],
    kitten_sorry: [{ icon: 'heart-crack', label: 'Comedy Sorry' }, { icon: 'sparkles', label: 'Peach 3D Kitten' }],
    chai_sorry: [{ icon: 'mail', label: 'Wax-Seal + Chai' }, { icon: 'heart-crack', label: 'Gussa Meter' }],
    ever_tide: [{ icon: 'globe', label: '3D Island' }, { icon: 'sparkles', label: 'Sky Banner' }],
    'paigaam-bloom-birthday': [{ icon: 'sparkles', label: '12-Act WebGL' }, { icon: 'flower-2', label: 'Paigaam Bloom' }]
  };

  function getTemplateCategories(tid) {
    if (tid === 'paigaam-bloom-birthday') return ['birthday', 'romance'];
    if (tid === 'ever_tide') return ['3d', 'romance'];
    if (['wedding_invite', 'wedding', 'shubh_weds', 'nikah_invite', 'nikah', 'royal_nikah', 'nikah_envelope', 'nikah-envelope', 'navy_nikah'].includes(tid)) return ['wedding'];
    if (['our_museum', 'real_3d_museum'].includes(tid)) return ['3d'];
    if (['long_romance', 'tree', 'blossom', 'bloom_reveal', 'kitten_wish'].includes(tid)) return ['romance'];
    if (['birthday', 'handmade_birthday', 'handmade-birthday', 'birthday_paigaam', 'paigaam'].includes(tid)) return ['birthday'];
    if (['sorry', 'kintsugi_apology', 'kitten_sorry', 'chai_sorry'].includes(tid)) return ['sorry'];
    return ['all'];
  }

  function render() {
    const uniqueTemplates = Array.from(new Map(Object.values(TEMPLATES).map(t => [t.id, t])).values());
    const list = uniqueTemplates.filter(t => {
      if (activeFilter === 'all') return true;
      return getTemplateCategories(t.id).includes(activeFilter);
    });

    container.innerHTML = `
      <div class="template-selector-wrap" id="templatesSelectorWrap">
        <!-- Filter Chips Strip -->
        <div class="template-filter-chips" id="tmplFilterChips" role="tablist" aria-label="Filter occasions">
          ${categories.map(c => `
            <button type="button" role="tab" aria-selected="${c.id === activeFilter}" class="tmpl-filter-chip ${c.id === activeFilter ? 'active' : ''}" data-cat="${c.id}">
              <i data-lucide="${c.icon}"></i>
              <span>${c.label}</span>
            </button>
          `).join('')}
        </div>

        <!-- Responsive Bento Grid -->
        <div class="template-cards-bento-grid">
          ${list.map(tmpl => {
            const isSel = tmpl.id === activeTemplateId;
            const accent = tmpl.defaultTheme?.primary || '#f43f5e';
            const bgGrad = tmpl.defaultTheme?.bgGradient || 'linear-gradient(135deg, #1a1d26, #212530)';
            const price = getTemplatePricingDisplay(tmpl.id, paymentConfig);
            return `
              <div class="template-bento-card ${isSel ? 'selected' : ''}" data-tid="${tmpl.id}" style="--card-accent:${accent};">
                <div class="tmpl-card-banner" style="background:${bgGrad};">
                  <img src="/images/previews/${tmpl.id}.webp" alt="${tmpl.name} preview" class="tmpl-banner-img" loading="lazy" />
                  <span class="tmpl-banner-scrim" aria-hidden="true"></span>
                  <span class="tmpl-banner-glow" style="background:${accent};"></span>
                  <span class="tmpl-badge">${tmpl.badge}</span>
                  <span class="tmpl-active-badge" style="background:${price.isFree ? '#157a4f' : '#d9ff4a'}; color:${price.isFree ? '#fff' : '#0e0e0c'}; position:relative; z-index:2;">
                    ${price.isFree ? 'FREE' : `₹${price.salePrice}`}
                  </span>
                </div>

                <div class="tmpl-card-main">
                  <div class="tmpl-icon-gem" style="border-color:${accent}44;">
                    <span class="tmpl-icon">${tmpl.icon}</span>
                  </div>
                  <div class="tmpl-card-text">
                    <h4 class="tmpl-title">${tmpl.name}</h4>
                    <p class="tmpl-description">${tmpl.description}</p>
                  </div>
                </div>

                <div class="tmpl-card-meta">
                  ${(TEMPLATE_META_TAGS[tmpl.id] || [{ icon: 'sparkles', label: 'Interactive' }, { icon: 'music', label: 'Custom Audio' }]).map(m => `
                    <span class="tmpl-meta-tag"><i data-lucide="${m.icon}" style="width:11px; height:11px;"></i> ${m.label}</span>
                  `).join('')}
                </div>

                <div class="tmpl-card-actions">
                  <button type="button" class="btn-card-action btn-card-customize ${isSel ? 'active' : ''}" data-action="customize" data-tid="${tmpl.id}" aria-label="Customize ${tmpl.name}">
                    <i data-lucide="${isSel ? 'check' : 'wand-2'}"></i>
                    <span>${isSel ? 'Editing Now' : 'Customize Wish'}</span>
                  </button>
                  <button type="button" class="btn-card-action btn-card-preview" data-action="preview" data-tid="${tmpl.id}" title="Preview in device viewport" aria-label="Preview ${tmpl.name}">
                    <i data-lucide="eye"></i>
                    <span>Preview</span>
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    renderStudioIcons(container);

    // Bind category filter clicks
    container.querySelectorAll('.tmpl-filter-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        if (navigator.vibrate) navigator.vibrate(10);
        activeFilter = btn.getAttribute('data-cat');
        render();
      });
    });

    // Bind card actions
    container.querySelectorAll('.btn-card-customize').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (navigator.vibrate) navigator.vibrate(18);
        const tid = btn.getAttribute('data-tid');
        onSelectTemplate(tid, 'customize');
      });
    });

    container.querySelectorAll('.btn-card-preview').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (navigator.vibrate) navigator.vibrate(14);
        const tid = btn.getAttribute('data-tid');
        onSelectTemplate(tid, 'preview');
      });
    });

    // Whole card tap (defaults to customize)
    container.querySelectorAll('.template-bento-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        if (navigator.vibrate) navigator.vibrate(15);
        const tid = card.getAttribute('data-tid');
        onSelectTemplate(tid, 'customize');
      });
    });
  }

  render();

  fetchPaymentConfig().then((cfg) => {
    if (!cfg || !document.contains(container)) return;
    paymentConfig = cfg;
    render();
  });

  return {
    setCategory: (cat) => {
      const normalized = cat === 'museum' ? '3d' : cat;
      if (categories.some(c => c.id === normalized)) {
        activeFilter = normalized;
        render();
      }
    }
  };
}
