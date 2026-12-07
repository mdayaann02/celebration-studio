/**
 * @file shared/launchConfig.js
 * @description Centralized pre-launch front lock configuration shared between
 * the Vite client router, Cloudflare Pages edge middleware, Express server, and SSR prerenderer.
 */

export const LAUNCH_LOCK_ENABLED = true;
export const LAUNCH_TARGET_ISO = '2027-01-02T00:00:00+05:30';
export const LAUNCH_TARGET_MS = Date.parse(LAUNCH_TARGET_ISO);
export const LAUNCH_DATE_LABEL = '2nd January 2027';
export const LAUNCH_PAGE_TITLE = `Celebration Studio — Launching on ${LAUNCH_DATE_LABEL}`;

/**
 * Returns true while the public website should display the front launch lock page.
 * Automatically unlocks once the target launch timestamp is reached.
 * @param {number} [now=Date.now()]
 * @returns {boolean}
 */
export function isLaunchLocked(now = Date.now()) {
  if (!LAUNCH_LOCK_ENABLED) return false;
  if (!Number.isFinite(LAUNCH_TARGET_MS)) return false;
  return now < LAUNCH_TARGET_MS;
}

/**
 * Lightweight SSR HTML rendered inside #app while the site is launch-locked,
 * preventing any flash of the underlying storefront before client hydration.
 * @returns {string}
 */
export function buildLaunchSsrHtml() {
  return `
    <main style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 25%, #fcfbf8 0%, #f4efe6 60%, #e9dfd1 100%);color:#1c1917;font-family:'Host Grotesk',system-ui,-apple-system,sans-serif;text-align:center;">
      <div style="max-width:600px;width:100%;padding:40px 28px;border-radius:28px;background:rgba(252,251,248,0.92);border:1px solid rgba(28,25,23,0.12);box-shadow:0 24px 60px rgba(28,25,23,0.08);">
        <img src="/images/brand/logo-square.png" alt="Celebration Studio" width="56" height="56" style="border-radius:14px;display:block;margin:0 auto 18px;" />
        <p style="margin:0 0 12px;font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#9b2242;">Opening Soon</p>
        <h1 style="margin:0 0 14px;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(34px,5.5vw,52px);font-weight:600;line-height:1.08;letter-spacing:-0.02em;color:#1c1917;">Launching on 2nd January 2027</h1>
        <p style="margin:0;font-size:16px;line-height:1.6;color:#57524c;">Celebration Studio is currently locked as we prepare our 2027 release of interactive 3D gift worlds, custom soundtracks, and digital keepsakes.</p>
      </div>
    </main>
  `.trim();
}
