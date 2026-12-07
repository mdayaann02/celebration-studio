/**
 * @file src/studio/components/legalPages.js
 * @description Razorpay-compliant Privacy Policy, Terms & Conditions, Refund Policy, and Contact pages/modals.
 */

import '../../style.css';
import '../landingGenZ.css';
import '../landingSimplified.css';

const LEGAL_SECTIONS = {
  about: {
    title: 'About Celebration Studio',
    updated: 'December 7, 2026',
    html: `
      <p><strong>Celebration Studio</strong> is an interactive digital gift website builder designed for birthdays, anniversaries, romantic milestones, weddings, and heartfelt apologies.</p>
      <h3>What We Build</h3>
      <p>Creators pick from 17 interactive 3D WebGL rooms and scrapbook experiences, upload personal Polaroid memories, attach custom soundtracks or Spotify/YouTube links, and seal messages behind an optional midnight countdown lock.</p>
      <h3>How Delivery Works</h3>
      <p>Every experience previews full-screen in the browser before checkout. Publishing generates one permanent shareable URL (<code>/s/:slug</code>) that recipients open directly in Chrome or Safari with zero app install required.</p>
      <h3>Schedule &amp; Support</h3>
      <p>Our 2027 public release opens on <strong>2nd January 2027</strong>. For inquiries, reach <a href="mailto:mdayaann02@gmail.com" style="color:#9b2242; font-weight:600;">mdayaann02@gmail.com</a> or visit our <a href="https://github.com/mdayaann02/celebration-studio" style="color:#9b2242; font-weight:600;">GitHub repository</a>.</p>
    `
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 6, 2026',
    html: `
      <p><strong>Celebration Studio</strong> ("we", "our", "us") respects your privacy and keeps data collection minimal.</p>
      <h3>1. Information We Collect</h3>
      <p>When creating or publishing a digital celebration website, we store the photos, audio selections, custom text, and optional sender/recipient names you explicitly provide so your shared link can render properly.</p>
      <p>During checkout, optional contact details (name, email, or phone number) and Razorpay order references are used solely for payment verification, receipt tracking, and customer support.</p>
      <h3>2. Payments &amp; Security</h3>
      <p>All payments are processed securely by <strong>Razorpay</strong> (UPI, Cards, Netbanking, Wallets). We never see or store your card numbers, CVV, UPI PIN, or bank credentials on our servers.</p>
      <h3>3. Data Retention &amp; Removal</h3>
      <p>Published celebration pages remain active for link recipients. To request deletion of an uploaded photo or published celebration link, email us with your link slug or order ID.</p>
    `
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'December 6, 2026',
    html: `
      <p>By accessing or purchasing digital celebration micro-websites on <strong>Celebration Studio</strong>, you agree to these Terms &amp; Conditions.</p>
      <h3>1. Digital Product &amp; Delivery</h3>
      <p>Celebration Studio provides personalized interactive web experiences ("Celebration Links"). Delivery is <strong>instant and 100% digital</strong>: immediately upon payment verification, your permanent shareable URL is generated for immediate viewing and sharing via WhatsApp or browser.</p>
      <h3>2. Acceptable Content</h3>
      <p>You confirm that photos, messages, and media uploaded to your celebration link belong to you or have permission from the featured individuals, and contain no unlawful, abusive, or infringing material.</p>
      <h3>3. Pricing</h3>
      <p>Template prices and promotional coupons are displayed in INR prior to payment confirmation inside checkout and may be updated without notice.</p>
    `
  },
  refunds: {
    title: 'Cancellation & Refund Policy',
    updated: 'December 6, 2026',
    html: `
      <p>Because every Celebration Studio product is an instant, personalized digital website unlocked immediately after payment:</p>
      <h3>1. Cancellations</h3>
      <p>Orders cannot be cancelled once a permanent shareable link has been unlocked and delivered.</p>
      <h3>2. Eligible Refunds (Within 48 Hours)</h3>
      <p>We gladly process a <strong>100% full refund</strong> within 5–7 business days to your original payment method in the following cases:</p>
      <ul>
        <li>Duplicate charges for the same celebration order.</li>
        <li>Payment debited from your bank/UPI while the shareable link failed to unlock due to a technical error.</li>
      </ul>
      <h3>3. Requesting Support</h3>
      <p>Email <strong>mdayaann02@gmail.com</strong> with your Razorpay Payment/Order ID within 48 hours for rapid resolution.</p>
    `
  },
  contact: {
    title: 'Contact Us',
    updated: 'December 6, 2026',
    html: `
      <p>Need help with an order, custom domain link, or refund request? Reach the <strong>Celebration Studio</strong> support desk directly:</p>
      <ul>
        <li><strong>Business Name:</strong> Celebration Studio</li>
        <li><strong>Support Email:</strong> <a href="mailto:mdayaann02@gmail.com" style="color:#2b6748; font-weight:600;">mdayaann02@gmail.com</a></li>
        <li><strong>Website:</strong> <a href="https://celebration-studio.pages.dev" style="color:#2b6748; font-weight:600;">https://celebration-studio.pages.dev</a></li>
        <li><strong>Operating Hours:</strong> Mon–Sun, 10:00 AM – 8:00 PM IST</li>
      </ul>
    `
  }
};

export function renderLegalPage(root, kind = 'terms', onBack = () => { window.location.href = '/'; }) {
  const sec = LEGAL_SECTIONS[kind] || LEGAL_SECTIONS.terms;
  root.innerHTML = `
    <div style="min-height:100vh; background:#faf7f2; color:#1c1917; font-family:'Plus Jakarta Sans',system-ui,sans-serif; padding:32px 20px 64px;">
      <div style="max-width:740px; margin:0 auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:28px; flex-wrap:wrap;">
          <a href="/" id="legalBackBtn" style="display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:999px; background:#ffffff; color:#1c1917; text-decoration:none; font-weight:700; font-size:13.5px; border:1px solid rgba(28,25,23,0.14); box-shadow:0 2px 8px rgba(28,25,23,0.04);">← Back to Celebration Studio</a>
          <nav style="display:flex; gap:14px; flex-wrap:wrap; font-size:13px;">
            <a href="/about" style="color:${kind === 'about' ? '#1c1917' : '#78716c'}; text-decoration:${kind === 'about' ? 'underline' : 'none'}; font-weight:${kind === 'about' ? '800' : '600'};">About</a>
            <a href="/terms" style="color:${kind === 'terms' ? '#1c1917' : '#78716c'}; text-decoration:${kind === 'terms' ? 'underline' : 'none'}; font-weight:${kind === 'terms' ? '800' : '600'};">Terms</a>
            <a href="/privacy" style="color:${kind === 'privacy' ? '#1c1917' : '#78716c'}; text-decoration:${kind === 'privacy' ? 'underline' : 'none'}; font-weight:${kind === 'privacy' ? '800' : '600'};">Privacy</a>
            <a href="/refunds" style="color:${kind === 'refunds' ? '#1c1917' : '#78716c'}; text-decoration:${kind === 'refunds' ? 'underline' : 'none'}; font-weight:${kind === 'refunds' ? '800' : '600'};">Refunds</a>
            <a href="/contact" style="color:${kind === 'contact' ? '#1c1917' : '#78716c'}; text-decoration:${kind === 'contact' ? 'underline' : 'none'}; font-weight:${kind === 'contact' ? '800' : '600'};">Contact</a>
          </nav>
        </div>

        <nav aria-label="Breadcrumb" style="font-size:13px; color:#78716c; margin-bottom:16px;">
          <a href="/" style="color:#2456d6; text-decoration:none; font-weight:600;">Home</a>
          <span aria-hidden="true" style="margin:0 6px;">/</span>
          <span>${sec.title}</span>
        </nav>

        <article style="background:#ffffff; border:1px solid rgba(28,25,23,0.12); border-radius:24px; padding:28px 26px; line-height:1.7; font-size:15px; color:#292524; box-shadow:0 12px 32px rgba(28,25,23,0.05);">
          <div style="font-size:12px; color:#2b6748; text-transform:uppercase; letter-spacing:0.08em; font-weight:800; margin-bottom:6px;">Celebration Studio · Legal</div>
          <h1 style="margin:0 0 6px; font-family:'Fraunces',Georgia,serif; font-size:32px; color:#1c1917;">${sec.title}</h1>
          <p style="margin:0 0 22px; font-size:12.5px; color:#78716c;">Last updated: ${sec.updated}</p>
          ${sec.html}
        </article>

        <nav aria-label="Explore Studio pages" style="margin-top:24px; display:flex; flex-wrap:wrap; gap:14px; font-size:13px;">
          <a href="/" style="color:#2456d6; font-weight:600;">Celebration Studio</a>
          <a href="/happy-birthday-website" style="color:#57534e;">Happy Birthday Website</a>
          <a href="/wishing-website" style="color:#57534e;">Wishing Website</a>
          <a href="/birthday-website-for-girlfriend" style="color:#57534e;">Partner Gifts</a>
          <a href="/3d-birthday-website" style="color:#57534e;">3D Birthday Worlds</a>
          <a href="/plus" style="color:#57534e;">Studio Plus</a>
        </nav>
      </div>
    </div>
  `;
  root.querySelector('#legalBackBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    onBack();
  });
}
