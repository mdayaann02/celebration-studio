/**
 * @file src/studio/tasteMode.js
 * @description Cleanly switches kit stylesheets and html attributes between Storefront Mode
 * (tasteskill 2.5 design system) and App/Editor/Viewer Mode so legacy templates remain isolated.
 */

export function setTasteStorefrontMode(active) {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.dataset.csMode = active ? 'storefront' : 'app';

  if (active) {
    html.setAttribute('data-type', 'software');
    html.setAttribute('data-radius', 'round');
    html.setAttribute('data-ground', 'sand');
    html.setAttribute('data-buttons', 'pill');
    if (!html.hasAttribute('data-motion')) {
      html.setAttribute('data-motion', '');
    }
  } else {
    html.removeAttribute('data-type');
    html.removeAttribute('data-radius');
    html.removeAttribute('data-ground');
    html.removeAttribute('data-buttons');
    html.removeAttribute('data-motion');
  }

  document.querySelectorAll('link[data-taste-kit]').forEach((link) => {
    link.disabled = !active;
  });
}

let runtimeBooted = false;

export async function mountTasteKitRuntime() {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  if (html.dataset.csMode !== 'storefront') return;

  try {
    const [sysMod, motMod, layMod, dgMod] = await Promise.all([
      import(/* @vite-ignore */ '/assets/system.js'),
      import(/* @vite-ignore */ '/assets/motion/motion.js'),
      import(/* @vite-ignore */ '/assets/layout/layout.js'),
      import(/* @vite-ignore */ '/assets/diagrams/diagram.js')
    ]);

    const navEl = document.querySelector('header.nav');
    if (runtimeBooted) {
      if (navEl && navEl.dataset.csNavBound !== '1') {
        navEl.dataset.csNavBound = '1';
        sysMod.default?.init?.();
      }
      motMod.default?.refresh?.();
      layMod.default?.init?.();
    } else {
      runtimeBooted = true;
      if (navEl) navEl.dataset.csNavBound = '1';
      // Importing /assets/system.js runs its own init() on first load when DOM is interactive/complete.
      motMod.default?.init?.();
      layMod.default?.init?.();
    }
    dgMod.default?.auto?.(document);
  } catch (err) {
    console.warn('Taste runtime init warning:', err);
    document.documentElement.classList.add('m-enter-done', 'mo-safe');
    document.documentElement.dataset.ready = '1';
  }
}
