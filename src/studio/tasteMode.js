/**
 * @file src/studio/tasteMode.js
 * @description Cleanly switches html mode between Storefront Mode and App/Editor/Viewer Mode
 * so legacy templates remain isolated without external kit runtime errors.
 */

export function setTasteStorefrontMode(active) {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.dataset.csMode = active ? 'storefront' : 'app';
  document.body.style.overflow = '';
}

export async function mountTasteKitRuntime() {
  // Handled natively by the storefront module.
}
