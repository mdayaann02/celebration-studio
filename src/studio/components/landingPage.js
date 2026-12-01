/**
 * @file src/studio/components/landingPage.js
 * @description Studio landing page gallery and full-screen theme preview controller.
 */

import { TEMPLATES } from '../../models/templateRegistry.js';
import { getActiveCelebrationData } from '../../services/sitePersistenceService.js';
import { studioStore, setEditorModeFlag } from '../../state/studioStore.js';
import { renderTemplateSelector } from '../templateSelector.js';
import { renderViewerApp } from '../../viewer/viewerApp.js';
import { renderStudioIcons } from '../icons.js';

/**
 * Renders the Celebration Studio landing page and full-screen preview flow.
 * @param {HTMLElement} root
 * @param {(templateId: string) => void} onOpenEditor
 */
export function renderLandingPage(root, onOpenEditor) {
  const uniqueTemplates = Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
  const templateCount = uniqueTemplates.length;

  function renderFullScreenPreview(tid) {
    setEditorModeFlag(false);
    const previewData = getActiveCelebrationData(tid);
    root.innerHTML = `<div id="landingPreviewMount" style="width:100%; min-height:100dvh;"></div>`;
    const mount = root.querySelector('#landingPreviewMount');
    renderViewerApp(mount, tid, previewData, false);

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'floating-creator-back-pill';
    backBtn.innerHTML = '<span>← All Themes</span>';

    const custBtn = document.createElement('button');
    custBtn.type = 'button';
    custBtn.className = 'floating-creator-back-pill';
    custBtn.style.left = 'auto';
    custBtn.style.right = '16px';
    custBtn.style.background = '#d9385a';
    custBtn.style.borderColor = '#d9385a';
    custBtn.innerHTML = '<span>Customize This Theme →</span>';

    const cleanupPills = () => {
      backBtn.remove();
      custBtn.remove();
      if (mount?._cleanup) {
        try { mount._cleanup(); } catch { /* ignore */ }
      }
    };

    backBtn.addEventListener('click', () => {
      cleanupPills();
      renderLandingPage(root, onOpenEditor);
    });

    custBtn.addEventListener('click', () => {
      cleanupPills();
      studioStore.selectTemplate(tid);
      onOpenEditor(tid);
    });

    document.body.appendChild(backBtn);
    document.body.appendChild(custBtn);
  }

  setEditorModeFlag(true);
  const { activeTheme, activeTemplateId } = studioStore.getState();

  root.innerHTML = `
    <div class="studio-landing studio-theme-${activeTheme}" id="studioLanding">
      <header class="landing-nav">
        <div style="display:flex; align-items:center; gap:10px;">
          <div class="studio-brand-gem" style="width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; background:var(--accent-primary); color:#fff;">
            <i data-lucide="sparkles"></i>
          </div>
          <div>
            <div style="font-weight:800; font-size:15px; color:var(--text-primary);">Celebration Studio</div>
            <div style="font-size:11.5px; color:var(--text-secondary);">${templateCount} Interactive Themes · 100% Free</div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button type="button" class="btn-nav-glass" id="btnLandingTheme" style="padding:8px 12px; border-radius:10px; background:var(--bg-subtle); border:1px solid var(--border-subtle); color:var(--text-primary); display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:12px; font-weight:600;">
            <i data-lucide="${activeTheme === 'dark' ? 'sun' : 'moon'}"></i>
            <span>${activeTheme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <button type="button" id="btnLandingStart" style="padding:8px 14px; border-radius:10px; background:var(--accent-primary); border:none; color:#fff; font-size:12.5px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
            <i data-lucide="wand-2"></i>
            <span>Open Studio</span>
          </button>
        </div>
      </header>

      <section class="landing-hero">
        <div class="landing-badge">
          <i data-lucide="sparkles" style="width:13px; height:13px;"></i>
          <span>100% Free · No Sign-up Required</span>
        </div>
        <h1 class="landing-title">Create a handcrafted celebration site in 60 seconds — 100% free</h1>
        <p class="landing-sub">
          Choose an interactive theme for weddings, birthdays, anniversaries, or heartfelt apologies. Personalize photos, music, and letters, then share a clean link on WhatsApp.
        </p>
      </section>

      <section class="landing-gallery-wrap">
        <div id="landingGalleryMount"></div>
      </section>

      <footer class="landing-footer">
        Celebration Studio · Handcrafted interactive wishes, invitations &amp; 3D keepsakes.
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
      btn.innerHTML = `<i data-lucide="${nextTheme === 'dark' ? 'sun' : 'moon'}"></i><span>${nextTheme === 'dark' ? 'Light' : 'Dark'}</span>`;
      renderStudioIcons(btn);
    }
  });

  root.querySelector('#btnLandingStart')?.addEventListener('click', () => {
    onOpenEditor(studioStore.getState().activeTemplateId);
  });

  const galleryMount = root.querySelector('#landingGalleryMount');
  renderTemplateSelector(galleryMount, activeTemplateId, (tid, action) => {
    if (action === 'preview') {
      renderFullScreenPreview(tid);
    } else {
      studioStore.selectTemplate(tid);
      onOpenEditor(tid);
    }
  });
}
