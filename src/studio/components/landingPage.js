/**
 * @file src/studio/components/landingPage.js
 * @description Celebration Studio public landing page and full-screen theme preview controller.
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { getActiveCelebrationData } from '../../services/sitePersistenceService.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { renderViewerApp } from '../../viewer/viewerApp.js';
import { renderStudioIcons } from '../icons.js';

const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'romance', label: 'Romance' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'sorry', label: 'Apology' },
  { id: '3d', label: '3D' }
];

function getTemplateCategories(tid) {
  if (tid === 'paigaam-bloom-birthday') return ['birthday', 'romance'];
  if (tid === 'ever_tide') return ['3d', 'romance'];
  if (['wedding_invite', 'wedding', 'shubh_weds'].includes(tid)) return ['wedding'];
  if (tid === 'our_museum') return ['3d'];
  if (['long_romance', 'tree', 'blossom', 'bloom_reveal', 'kitten_wish'].includes(tid)) return ['romance'];
  if (['birthday', 'birthday_paigaam', 'paigaam'].includes(tid)) return ['birthday'];
  if (['sorry', 'kintsugi_apology', 'kitten_sorry'].includes(tid)) return ['sorry'];
  return ['all'];
}

function uniqueTemplates() {
  return Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
}

function renderThemeCard(tmpl) {
  const accent = tmpl.defaultTheme?.primary || '#FF5A5F';
  const bgGrad = tmpl.defaultTheme?.bgGradient || 'linear-gradient(135deg, #1a1d26, #212530)';
  const tags = (tmpl.badge || 'Interactive')
    .split(/[+·]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 2);

  return `
    <article class="gz-card" data-tid="${esc(tmpl.id)}">
      <button type="button" class="gz-cover" data-act="preview" data-tid="${esc(tmpl.id)}"
        style="--cover-bg:${esc(bgGrad)}; --cover-accent:${esc(accent)};"
        aria-label="Preview ${esc(tmpl.name)}">
        <span class="gz-cover-top">
          <span class="gz-cover-emoji" aria-hidden="true">${tmpl.icon || '✦'}</span>
          <span class="gz-cover-play"><i data-lucide="play"></i> Preview</span>
        </span>
        <span class="gz-cover-bottom">
          <span class="gz-cover-badge">${esc(tmpl.badge || 'Interactive')}</span>
          <span class="gz-cover-name">${esc(tmpl.name)}</span>
        </span>
      </button>

      <div class="gz-card-body">
        <p class="gz-card-desc">${esc(tmpl.description || '')}</p>
        <div class="gz-card-tags">
          ${tags.map((tag) => `<span>${esc(tag)}</span>`).join('')}
        </div>
        <div class="gz-card-actions">
          <button type="button" class="gz-card-cta" data-act="customize" data-tid="${esc(tmpl.id)}">
            Make this one <i data-lucide="arrow-up-right"></i>
          </button>
          <button type="button" class="gz-card-ghost" data-act="preview" data-tid="${esc(tmpl.id)}">
            <i data-lucide="eye"></i> Preview
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Renders the Celebration Studio landing page and full-screen preview flow.
 * @param {HTMLElement} root
 * @param {(templateId: string) => void} onOpenEditor
 */
export function renderLandingPage(root, onOpenEditor) {
  const templates = uniqueTemplates();
  const templateCount = templates.length;
  const { activeTheme } = studioStore.getState();
  let activeFilter = 'all';

  /** Removes viewer-chrome that mounts to <body> so it can't leak onto the landing page. */
  function clearPreviewArtifacts() {
    document.body.classList.remove('gz-preview-open');
    ['playfulReactionDock', 'floatingBackToEditorPill', 'makerReviewBanner'].forEach((id) => {
      document.getElementById(id)?.remove();
    });
    document.querySelectorAll('body > .interactive-sparkle-particle').forEach((el) => el.remove());
  }

  function renderFullScreenPreview(tid) {
    setEditorModeFlag(false);
    const previewData = getActiveCelebrationData(tid);

    document.body.classList.add('gz-preview-open');
    root.innerHTML = `
      <div class="gz-preview-shell">
        <div id="landingPreviewMount" class="gz-preview-mount"></div>
        <div class="gz-preview-bar" role="group" aria-label="Preview controls">
          <button type="button" class="gz-preview-back" id="btnPreviewBack">
            <i data-lucide="arrow-left"></i> All themes
          </button>
          <span class="gz-preview-hint">Press Esc to exit</span>
          <button type="button" class="gz-preview-customize" id="btnPreviewCustomize">
            Make this one <i data-lucide="arrow-up-right"></i>
          </button>
        </div>
      </div>
    `;

    const mount = root.querySelector('#landingPreviewMount');
    const backBtn = root.querySelector('#btnPreviewBack');
    const customizeBtn = root.querySelector('#btnPreviewCustomize');
    const hint = root.querySelector('.gz-preview-hint');

    const exitPreview = () => {
      document.removeEventListener('keydown', onKeyDown);
      clearPreviewArtifacts();
      if (mount?._cleanup) {
        try { mount._cleanup(); } catch { /* ignore */ }
      }
      renderLandingPage(root, onOpenEditor);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') exitPreview();
    };
    document.addEventListener('keydown', onKeyDown);

    backBtn?.addEventListener('click', exitPreview);
    customizeBtn?.addEventListener('click', () => {
      document.removeEventListener('keydown', onKeyDown);
      clearPreviewArtifacts();
      if (mount?._cleanup) {
        try { mount._cleanup(); } catch { /* ignore */ }
      }
      studioStore.selectTemplate(tid);
      onOpenEditor(tid);
    });

    if (window.innerWidth <= 720 && hint) hint.textContent = 'Swipe and tap to explore';

    renderStudioIcons(root);
    renderViewerApp(mount, tid, previewData, false);
  }

  setEditorModeFlag(true);
  clearPreviewArtifacts();

  root.innerHTML = `
    <div class="studio-landing genz-landing studio-theme-${activeTheme}" id="studioLanding">
      <header class="gz-nav">
        <a class="gz-brand" href="/" aria-label="Celebration Studio home">
          <span class="gz-brand-mark" aria-hidden="true">✦</span>
          <span class="gz-brand-text">celebration<span>studio</span></span>
        </a>

        <nav class="gz-nav-links" aria-label="Landing sections">
          <a href="#themes">Themes</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div class="gz-nav-actions">
          <button type="button" class="gz-icon-btn" id="btnLandingTheme" aria-label="Toggle light or dark theme" title="Toggle theme">
            <i data-lucide="${activeTheme === 'dark' ? 'sun' : 'moon'}"></i>
          </button>
          <button type="button" class="gz-btn gz-btn-ink gz-btn-sm" id="btnLandingStart">
            Start free <i data-lucide="arrow-right"></i>
          </button>
        </div>
      </header>

      <main>
        <section class="gz-hero" aria-labelledby="gzHeroTitle">
          <div class="gz-hero-copy">
            <div class="gz-stickers">
              <span class="gz-sticker gz-sticker-lime">Free forever</span>
              <span class="gz-sticker">No sign-up</span>
              <span class="gz-sticker">${templateCount} themes</span>
            </div>

            <h1 class="gz-display" id="gzHeroTitle">Make them <span class="gz-mark">feel something.</span></h1>

            <p class="gz-lede">
              Build a whole interactive website for one person — their photos, your song,
              a 3D world, a letter they'll screenshot. No app. No sign-up. Just send the link.
            </p>

            <div class="gz-hero-actions">
              <button type="button" class="gz-btn gz-btn-ink" id="btnHeroStart">
                Start free <i data-lucide="arrow-right"></i>
              </button>
              <a class="gz-btn gz-btn-ghost" href="#themes">
                Browse the themes <i data-lucide="arrow-down"></i>
              </a>
            </div>

            <p class="gz-hero-note">14 themes · works in any browser · done in about a minute</p>
          </div>

          <div class="gz-hero-visual" aria-hidden="true">
            <div class="gz-phone">
              <div class="gz-phone-notch"></div>
              <div class="gz-phone-screen">
                <div class="gz-phone-cover">
                  <span class="gz-phone-kicker">A LITTLE WORLD FOR</span>
                  <span class="gz-phone-name">Ayesha ♡</span>
                  <span class="gz-phone-pill">Tap to open</span>
                </div>
                <div class="gz-phone-body">
                  <span class="gz-phone-line"></span>
                  <span class="gz-phone-line gz-phone-line-short"></span>
                  <div class="gz-phone-dots">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>
            <span class="gz-float-sticker gz-float-a">3D worlds</span>
            <span class="gz-float-sticker gz-float-b">your song</span>
          </div>
        </section>

        <div class="gz-marquee" aria-hidden="true">
          <div class="gz-marquee-track">
            <span>Birthdays ✦ Anniversaries ✦ Weddings ✦ Apologies ✦ Long distance ✦ 3D museums ✦ Just because ✦</span>
            <span>Birthdays ✦ Anniversaries ✦ Weddings ✦ Apologies ✦ Long distance ✦ 3D museums ✦ Just because ✦</span>
          </div>
        </div>

        <section class="gz-section" id="themes" aria-labelledby="gzThemesTitle">
          <div class="gz-section-head">
            <p class="gz-kicker">01 — The themes</p>
            <h2 class="gz-display gz-h2" id="gzThemesTitle">Pick the plot.</h2>
            <p class="gz-section-sub">Every theme is its own little world, not a colour swap. Preview any of them before you commit.</p>
          </div>

          <div class="gz-filters" id="gzFilters" role="tablist" aria-label="Filter themes">
            ${FILTERS.map((filter) => `
              <button type="button" role="tab" aria-selected="${filter.id === activeFilter}"
                class="gz-filter ${filter.id === activeFilter ? 'is-active' : ''}" data-filter="${filter.id}">
                ${filter.label}
                <span class="gz-filter-count">${filter.id === 'all' ? templateCount : templates.filter((t) => getTemplateCategories(t.id).includes(filter.id)).length}</span>
              </button>
            `).join('')}
          </div>

          <div class="gz-grid" id="gzGrid">
            ${templates.map(renderThemeCard).join('')}
          </div>
        </section>

        <section class="gz-section gz-how" id="how" aria-labelledby="gzHowTitle">
          <div class="gz-section-head">
            <p class="gz-kicker">02 — How it works</p>
            <h2 class="gz-display gz-h2" id="gzHowTitle">Three steps. One link.</h2>
          </div>

          <ol class="gz-steps">
            <li class="gz-step">
              <span class="gz-step-num">01</span>
              <h3>Pick the plot</h3>
              <p>Romance, birthday, wedding, apology — or a full 3D world. Start from a theme and make it yours.</p>
            </li>
            <li class="gz-step">
              <span class="gz-step-num">02</span>
              <h3>Make it yours</h3>
              <p>Names, photos, the song, the inside jokes. Type on the left, watch it happen on the right.</p>
            </li>
            <li class="gz-step">
              <span class="gz-step-num">03</span>
              <h3>Send the link</h3>
              <p>One WhatsApp-ready link. Lock it until midnight if you want the reveal to land on the day.</p>
            </li>
          </ol>
        </section>

        <section class="gz-section" aria-labelledby="gzWhyTitle">
          <div class="gz-section-head">
            <p class="gz-kicker">03 — Why it hits</p>
            <h2 class="gz-display gz-h2" id="gzWhyTitle">Not another e-card.</h2>
          </div>

          <div class="gz-bento">
            <article class="gz-bento-card gz-bento-lime">
              <i data-lucide="link-2"></i>
              <h3>A link, not a download</h3>
              <p>Opens in their browser. No app store, no account, no “what is this?” text back.</p>
            </article>
            <article class="gz-bento-card">
              <i data-lucide="image"></i>
              <h3>Your camera roll</h3>
              <p>Polaroids, scrapbooks and memory walls, because the group-chat screenshots deserve better.</p>
            </article>
            <article class="gz-bento-card">
              <i data-lucide="music"></i>
              <h3>The song</h3>
              <p>Upload a track or drop in Spotify and YouTube links. It plays while they scroll.</p>
            </article>
            <article class="gz-bento-card gz-bento-coral">
              <i data-lucide="lock"></i>
              <h3>Lock it till midnight</h3>
              <p>Set the date and the site stays sealed with a countdown until it’s time. Dramatic. Effective.</p>
            </article>
          </div>
        </section>

        <section class="gz-section gz-faq" id="faq" aria-labelledby="gzFaqTitle">
          <div class="gz-section-head">
            <p class="gz-kicker">04 — Questions</p>
            <h2 class="gz-display gz-h2" id="gzFaqTitle">The quick answers.</h2>
          </div>

          <div class="gz-faq-list">
            <details>
              <summary>Is it actually free?</summary>
              <p>Yes. Every theme, every photo, every share link. No trial timer, no card, no sign-up.</p>
            </details>
            <details>
              <summary>Can I use my own photos and music?</summary>
              <p>Upload photos and an audio track, or paste a Spotify or YouTube link. Everything lives in the editor.</p>
            </details>
            <details>
              <summary>Will it work on their phone?</summary>
              <p>It’s built mobile-first and runs in normal browsers. If they can open WhatsApp, they can open this.</p>
            </details>
            <details>
              <summary>Can I preview before sending?</summary>
              <p>Every theme has a full-screen preview. Hit “Preview”, explore it, then customize only if it fits.</p>
            </details>
            <details>
              <summary>What happens after I send it?</summary>
              <p>They get a permanent short link. You can keep editing and share the updated link whenever you want.</p>
            </details>
          </div>
        </section>

        <section class="gz-final" aria-labelledby="gzFinalTitle">
          <p class="gz-kicker">No notes. Just send it.</p>
          <h2 class="gz-display gz-final-title" id="gzFinalTitle">Make something<br />they’ll keep.</h2>
          <button type="button" class="gz-btn gz-btn-lime gz-btn-lg" id="btnFinalStart">
            Start free <i data-lucide="arrow-right"></i>
          </button>
          <p class="gz-final-note">Built for the group chat. Not the feed.</p>
        </section>
      </main>

      <footer class="gz-footer">
        <span>✦ Celebration Studio</span>
        <span>${templateCount} handcrafted themes · free forever</span>
        <a href="#themes">Back to themes</a>
      </footer>
    </div>
  `;

  renderStudioIcons(root);

  const landingEl = root.querySelector('#studioLanding');

  root.querySelector('#btnLandingTheme')?.addEventListener('click', () => {
    studioStore.toggleTheme();
    const nextTheme = studioStore.getState().activeTheme;
    if (landingEl) {
      landingEl.classList.remove('studio-theme-dark', 'studio-theme-light');
      landingEl.classList.add(`studio-theme-${nextTheme}`);
    }
    const btn = root.querySelector('#btnLandingTheme');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${nextTheme === 'dark' ? 'sun' : 'moon'}"></i>`;
      btn.setAttribute('aria-label', nextTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      renderStudioIcons(btn);
    }
  });

  const startEditor = () => onOpenEditor(studioStore.getState().activeTemplateId);
  root.querySelector('#btnLandingStart')?.addEventListener('click', startEditor);
  root.querySelector('#btnHeroStart')?.addEventListener('click', startEditor);
  root.querySelector('#btnFinalStart')?.addEventListener('click', startEditor);

  const grid = root.querySelector('#gzGrid');

  function paintGrid() {
    const visible = activeFilter === 'all'
      ? templates
      : templates.filter((t) => getTemplateCategories(t.id).includes(activeFilter));

    grid.innerHTML = visible.map(renderThemeCard).join('');
    renderStudioIcons(grid);

    grid.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = btn.getAttribute('data-tid');
        const action = btn.getAttribute('data-act');
        if (!tid) return;
        if (navigator.vibrate) navigator.vibrate(12);
        if (action === 'preview') {
          renderFullScreenPreview(tid);
        } else {
          studioStore.selectTemplate(tid);
          onOpenEditor(tid);
        }
      });
    });
  }

  root.querySelectorAll('.gz-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      root.querySelectorAll('.gz-filter').forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });
      paintGrid();
    });
  });

  paintGrid();
}
