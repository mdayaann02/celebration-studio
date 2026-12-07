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
 * Rich semantic SSR HTML rendered inside #app while the site is launch-locked.
 * Prevents any flash of the storefront before client hydration while exposing
 * structured product facts, crawlable links, freshness dates, and verified FAQs
 * matching the page's JSON-LD schema.
 * @returns {string}
 */
export function buildLaunchSsrHtml() {
  return `
    <div style="min-height:100vh;background:radial-gradient(circle at 50% 25%, #fcfbf8 0%, #f4efe6 60%, #e9dfd1 100%);color:#1c1917;font-family:'Host Grotesk',system-ui,-apple-system,sans-serif;">
      <header style="max-width:780px;margin:0 auto;padding:24px 20px 0;display:flex;align-items:center;justify-content:space-between;">
        <a href="/" style="display:inline-flex;align-items:center;gap:10px;color:#1c1917;text-decoration:none;font-weight:600;">
          <img src="/images/brand/logo-square.png" alt="Celebration Studio" width="32" height="32" style="border-radius:9px;" />
          <span>Celebration Studio</span>
        </a>
        <span style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#57524c;">Release · 02 Jan 2027</span>
      </header>
      <main style="max-width:780px;margin:0 auto;padding:32px 20px 48px;line-height:1.65;">
        <section style="padding:36px 28px;border-radius:28px;background:rgba(252,251,248,0.92);border:1px solid rgba(28,25,23,0.12);text-align:center;">
          <p style="margin:0 0 10px;font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#9b2242;">Opening Soon · Private Lock</p>
          <h1 style="margin:0 0 14px;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(34px,5.5vw,52px);font-weight:600;line-height:1.08;letter-spacing:-0.02em;color:#1c1917;">Launching on 2nd January 2027</h1>
          <p style="margin:0 0 14px;font-size:16px;color:#57524c;">Celebration Studio is a web application for creating personalized interactive birthday, romance, wedding, and apology gift websites with 3D rooms, custom photos, background music, and midnight countdown locks. Public doors open on <time datetime="2027-01-02">2nd January 2027</time>. <strong>Launch Day Special: 50% OFF every website — lowest price from any site (starting from ₹29).</strong> Join the waitlist on the page for your launch-day alert.</p>
          <p style="margin:0;font-size:13px;color:#57524c;">Last updated: <time datetime="2026-12-07">December 7, 2026</time></p>
        </section>

        <section style="margin-top:32px;">
          <h2 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;margin:0 0 12px;">What Celebration Studio Includes at Launch</h2>
          <p style="color:#57524c;margin:0 0 14px;">When Celebration Studio opens on 2nd January 2027, every website launches at <strong>50% OFF — the lowest price from any gift website maker</strong> (starting from ₹29 via <a href="https://razorpay.com/docs/payments/" style="color:#9b2242;">Razorpay</a>), with free browser previews across all 17 interactive themes.</p>
          <ul style="padding-left:20px;color:#1c1917;">
            <li><strong>17 Interactive 3D &amp; Scrapbook Worlds:</strong> Walkable WebGL Three.js museums, Ever Tide sunset island, Paigaam Bloom 3D birthday, and hand-lettered keepsakes.</li>
            <li><strong>Private Media Vault &amp; Custom Audio:</strong> Upload Polaroid photos and attach MP3 tracks, Spotify playlists, or YouTube soundtracks.</li>
            <li><strong>Midnight Countdown Lock &amp; PIN:</strong> Keep a birthday wishing website sealed until 12:00 AM on their special date with an optional 4-digit passcode.</li>
            <li><strong>Instant Browser Delivery:</strong> Recipients open the shared link directly in Chrome or Safari with zero app download or account login.</li>
          </ul>
        </section>

        <section style="margin-top:28px;">
          <h2 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;margin:0 0 12px;">Frequently Asked Questions</h2>
          <h3>How do I make a happy birthday website on Celebration Studio?</h3>
          <p style="color:#57524c;">Pick any birthday or wishing template, enter their name, add photos, music, and your letter, then preview the full experience for free before publishing your shareable WhatsApp link.</p>
          <h3>Can I preview my wishing website before paying?</h3>
          <p style="color:#57524c;">Yes — customize all names, photos, letters, and music inside the studio and preview the entire experience free. You only pay once when publishing your permanent shareable link.</p>
          <h3>What payment methods work?</h3>
          <p style="color:#57524c;">Secured by Razorpay: GPay, PhonePe, Paytm, BHIM UPI, Debit/Credit Cards, and Netbanking.</p>
          <h3>Will they need an app or account?</h3>
          <p style="color:#57524c;">Never. Your recipient taps the WhatsApp link and opens the celebration right inside their mobile or desktop browser.</p>
          <h3>Can I hide it until midnight?</h3>
          <p style="color:#57524c;">Yes. Enable the Countdown Lock in the editor to keep your celebration sealed until 12:00 am on their special date.</p>
        </section>
      </main>
      <footer style="max-width:780px;margin:0 auto;padding:16px 20px 32px;border-top:1px solid rgba(28,25,23,0.12);font-size:13.5px;">
        <nav aria-label="Explore 2027 templates and guides" style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:10px;">
          <a href="/happy-birthday-website" style="color:#9b2242;">Happy Birthday Website</a>
          <a href="/wishing-website" style="color:#9b2242;">Wishing Website</a>
          <a href="/birthday-website-for-girlfriend" style="color:#9b2242;">Birthday Website for Girlfriend</a>
          <a href="/3d-birthday-website" style="color:#9b2242;">3D Birthday Website</a>
          <a href="/plus" style="color:#9b2242;">Studio Plus</a>
        </nav>
        <nav aria-label="Site links" style="display:flex;flex-wrap:wrap;gap:14px;">
          <a href="/about" style="color:#9b2242;">About</a>
          <a href="/terms" style="color:#9b2242;">Terms</a>
          <a href="/privacy" style="color:#9b2242;">Privacy</a>
          <a href="/refunds" style="color:#9b2242;">Refund Policy</a>
          <a href="/contact" style="color:#9b2242;">Contact</a>
          <a href="/sitemap.xml" style="color:#57524c;">Sitemap</a>
          <a href="/llms.txt" style="color:#57524c;">llms.txt</a>
          <a href="https://github.com/mdayaann02/celebration-studio" style="color:#57524c;">GitHub</a>
        </nav>
      </footer>
    </div>
  `.trim();
}
