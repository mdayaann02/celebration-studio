/**
 * @file src/studio/plusPage.js
 * @description Celebration Studio Plus (/plus) membership page & purchase checkout sheet.
 */

import '../style.css';
import './landingGenZ.css';
import './plus.css';
import '../utils/gsapPlugins.js';
import { getAuthState } from '../services/authService.js';
import { requireUserAuth } from './authModal.js';
import {
  fetchPlusPlans,
  fetchPlusStatus,
  createPlusOrder,
  verifyPaymentOrder,
  startUpiGatewayPolling,
  loadRazorpayCheckoutScript,
  savePlusToken
} from '../services/paymentService.js';
import { trackFunnelEvent } from '../services/analyticsService.js';

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const FAQS = [
  {
    q: 'Which gifts does Celebration Studio Plus work on?',
    a: 'Every celebration gift on Celebration Studio — including 3D Museums, Velvet Cinema, Handmade Birthday Cards, Evergreen Islands, Wedding & Nikah Invitations, and all add-ons configured at checkout.'
  },
  {
    q: 'Can I use Plus with a coupon code?',
    a: 'Plus does not stack with coupons. If a promo coupon would save you more on one specific gift, checkout automatically picks the coupon and does not deduct from your Plus gift quota.'
  },
  {
    q: 'Can I share Plus or make gifts for friends?',
    a: 'Your Plus pass lives on your account (email or WhatsApp number) and covers the gifts you create yourself — you can send those links to as many recipients as you want! Reselling or commercial agency volume is outside personal fair use.'
  },
  {
    q: 'What happens to my published gifts when my 12-month Plus ends?',
    a: 'Nothing happens to your published celebration links — every link keeps working normally. Only the 12-month member discount stops, with zero automatic renewal.'
  },
  {
    q: 'Can I get a refund?',
    a: 'Yes — 100% full refund within 7 days of payment if you haven’t used any Plus discount or free gift credit yet. Just email mdayaann02@gmail.com with your order ID.'
  }
];

export async function renderPlusPage(root, { onNavigate = (p) => { window.location.href = p; }, onOpenEditor } = {}) {
  let disposed = false;
  root.__csCleanup = () => { disposed = true; };

  let plansRes = null;
  let plusStatus = { active: false };
  let giftCount = 6;
  let avgGiftPrice = 129;

  try {
    [plansRes, plusStatus] = await Promise.all([
      fetchPlusPlans().catch(() => null),
      fetchPlusStatus()
    ]);
  } catch {}
  if (disposed || !document.contains(root)) return;

  const plans = plansRes?.plans || [
    { id: 'plus', name: 'Celebration Plus', priceInr: 99, monthlyEquivInr: 8.25, badge: 'Most people pick this', tagline: 'Half price on your gifts, all year.' },
    { id: 'plus_unlimited', name: 'Celebration Plus Unlimited', priceInr: 999, monthlyEquivInr: 83.25, badge: 'Best value for gift lovers', tagline: 'Your gifts, free every month.' }
  ];

  const plusPlan = plans.find((p) => p.id === 'plus') || plans[0];
  const unlimPlan = plans.find((p) => p.id === 'plus_unlimited') || plans[1];

  root.innerHTML = `
    <div class="cs-plus-page">
      <div class="cs-plus-container">
        <div class="cs-plus-topbar">
          <a href="/" class="cs-plus-back js-plus-back">← All Gifts</a>
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <button type="button" class="cs-plus-lookup-btn js-plus-lookup">
              ${plusStatus?.active ? `✦ ${esc(plusStatus.shortName)} Active` : 'Already have Plus? Find Pass'}
            </button>
          </div>
        </div>

        <nav aria-label="Breadcrumb" style="font-size:13px; color:#57534e; margin-bottom:16px;">
          <a href="/" class="js-plus-back" style="color:#2456d6; text-decoration:none; font-weight:600;">Home</a>
          <span aria-hidden="true" style="margin:0 6px;">/</span>
          <span>Studio Plus</span>
        </nav>

        <section class="cs-plus-hero">
          <div class="cs-plus-pill">✨ NEW · ONE PAYMENT · NO AUTO-RENEW</div>
          <h1 class="cs-plus-title">Celebration Studio Plus</h1>
          <p class="cs-plus-lead">
            Pay once, and for the next <strong>12 months</strong> every celebration link costs half (up to ₹100 off each), or nothing at all. Zero subscriptions, zero auto-renew surprises.
          </p>
        </section>

        <div id="csPlusActiveHost">
          ${plusStatus?.active ? renderActivePassHtml(plusStatus) : ''}
        </div>

        <section class="cs-plus-plans-grid" aria-label="Plus membership plans">
          <!-- Plan 1: Studio Plus ₹99 -->
          <article class="cs-plus-card">
            <div>
              <span class="cs-plus-card-tag">${esc(plusPlan.badge)}</span>
              <h2 class="cs-plus-card-name">${esc(plusPlan.name)}</h2>
              <p class="cs-plus-card-sub">${esc(plusPlan.tagline)}</p>
              <div class="cs-plus-price-block">
                <div><span class="cs-plus-price-big">₹${plusPlan.priceInr}</span> <span class="cs-plus-price-term">for 12 months</span></div>
                <div class="cs-plus-price-note">~₹8.25/month · pays for itself on your 2nd gift</div>
              </div>
              <ul class="cs-plus-perks">
                <li><span class="cs-plus-check">✓</span><span><strong>50% off every celebration gift</strong>, up to ₹100 off each</span></li>
                <li><span class="cs-plus-check">✓</span><span>Covers <strong>all 17 templates</strong> — 3D Museums, Nikah, Birthday &amp; Velvet Cinema</span></li>
                <li><span class="cs-plus-check">✓</span><span>Up to <strong>12 discounted gifts</strong> in 12 months</span></li>
                <li><span class="cs-plus-check">✓</span><span><strong>Starts immediately</strong> — tick it at checkout on any gift and save right away</span></li>
              </ul>
            </div>
            <div>
              <button type="button" class="cs-plus-cta js-buy-plus" data-plan="plus">Get Plus · ₹${plusPlan.priceInr}</button>
              <div class="cs-plus-cta-hint">or tick it inside checkout on any gift</div>
            </div>
          </article>

          <!-- Plan 2: Studio Plus Unlimited ₹999 -->
          <article class="cs-plus-card is-featured">
            <div>
              <span class="cs-plus-card-tag">${esc(unlimPlan.badge)}</span>
              <h2 class="cs-plus-card-name">${esc(unlimPlan.name)}</h2>
              <p class="cs-plus-card-sub">${esc(unlimPlan.tagline)}</p>
              <div class="cs-plus-price-block">
                <div><span class="cs-plus-price-big">₹${unlimPlan.priceInr}</span> <span class="cs-plus-price-term">for 12 months</span></div>
                <div class="cs-plus-price-note">~₹83.25/month · pays for itself in ~7 gifts</div>
              </div>
              <ul class="cs-plus-perks">
                <li><span class="cs-plus-check">✓</span><span><strong>3 gifts FREE every month</strong> — up to 36 free celebration websites/year</span></li>
                <li><span class="cs-plus-check">✓</span><span>Works on flagship ₹169 Nikah Invites &amp; ₹199 3D Interactive Museums</span></li>
                <li><span class="cs-plus-check">✓</span><span>Plus <strong>50% off (up to ₹100)</strong> on 12 extra gifts in busy months</span></li>
                <li><span class="cs-plus-check">✓</span><span><strong>Zero auto-renew</strong> — ends cleanly after 12 months</span></li>
              </ul>
            </div>
            <div>
              <button type="button" class="cs-plus-cta js-buy-plus" data-plan="plus_unlimited">Get Plus Unlimited · ₹${unlimPlan.priceInr}</button>
              <div class="cs-plus-cta-hint">Instant activation on your Email &amp; WhatsApp number</div>
            </div>
          </article>
        </section>

        <!-- Interactive Savings Calculator -->
        <section class="cs-plus-calc">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <h3 style="margin:0; font-family:'Fraunces',Georgia,serif; font-size:21px; color:#1c1917;">How much will you save?</h3>
              <p style="margin:4px 0 0; font-size:13px; color:#57534e;">Slide how many birthdays, anniversaries &amp; invites you send per year.</p>
            </div>
            <div style="font-size:18px; font-weight:800; color:#2b6748;"><span id="calcGiftsNum">${giftCount}</span> gifts / year</div>
          </div>
          <input type="range" id="calcGiftsRange" min="2" max="20" value="${giftCount}" style="width:100%; margin:14px 0 6px; accent-color:#1c1917; cursor:pointer;" />
          <div class="cs-plus-calc-grid" id="calcResults"></div>
        </section>

        <!-- How it works -->
        <section>
          <h3 style="margin:0 0 6px; font-family:'Fraunces',Georgia,serif; font-size:24px; color:#1c1917;">How Plus works</h3>
          <div class="cs-plus-steps">
            <div class="cs-plus-step">
              <div class="cs-plus-step-num">1</div>
              <h4 style="margin:0 0 6px; font-size:15.5px; color:#1c1917;">Pick a plan</h4>
              <p style="margin:0; font-size:13px; color:#57534e; line-height:1.5;">Buy Plus here or simply tick it inside checkout when publishing any celebration link. On a gift, your 50% discount starts immediately.</p>
            </div>
            <div class="cs-plus-step">
              <div class="cs-plus-step-num">2</div>
              <h4 style="margin:0 0 6px; font-size:15.5px; color:#1c1917;">Linked to Email &amp; WhatsApp</h4>
              <p style="margin:0; font-size:13px; color:#57534e; line-height:1.5;">Plus lives on your account, Email, or WhatsApp number. Enter either at checkout and your Plus price appears automatically.</p>
            </div>
            <div class="cs-plus-step">
              <div class="cs-plus-step-num">3</div>
              <h4 style="margin:0 0 6px; font-size:15.5px; color:#1c1917;">No auto-renew surprises</h4>
              <p style="margin:0; font-size:13px; color:#57534e; line-height:1.5;">One payment lasts a full 12 months. Your published celebration links keep working forever, even after Plus expires.</p>
            </div>
          </div>
        </section>

        <!-- Questions -->
        <section>
          <h3 style="margin:0 0 14px; font-family:'Fraunces',Georgia,serif; font-size:24px;">Questions</h3>
          <div class="cs-plus-faqs">
            ${FAQS.map((f, i) => `
              <div class="cs-plus-faq ${i === 0 ? 'is-open' : ''}">
                <button type="button" class="cs-plus-faq-q">
                  <span>${esc(f.q)}</span>
                  <span style="opacity:0.6;">▾</span>
                </button>
                <div class="cs-plus-faq-a">${esc(f.a)}</div>
              </div>
            `).join('')}
          </div>
        </section>

        <nav aria-label="Explore Studio pages" style="margin-top:40px; padding-top:20px; border-top:1px solid rgba(28,25,23,0.12); display:flex; flex-wrap:wrap; gap:14px; font-size:13.5px;">
          <a href="/" class="js-plus-back" style="color:#2456d6; font-weight:600;">Home</a>
          <a href="/happy-birthday-website" data-plus-nav="/happy-birthday-website" style="color:#1c1917;">Happy Birthday Website</a>
          <a href="/wishing-website" data-plus-nav="/wishing-website" style="color:#1c1917;">Wishing Website</a>
          <a href="/birthday-website-for-girlfriend" data-plus-nav="/birthday-website-for-girlfriend" style="color:#1c1917;">Birthday for Girlfriend</a>
          <a href="/3d-birthday-website" data-plus-nav="/3d-birthday-website" style="color:#1c1917;">3D Birthday Worlds</a>
          <a href="/terms" data-plus-nav="/terms" style="color:#57534e;">Terms</a>
          <a href="/privacy" data-plus-nav="/privacy" style="color:#57534e;">Privacy</a>
          <a href="/refunds" data-plus-nav="/refunds" style="color:#57534e;">Refunds</a>
          <a href="/contact" data-plus-nav="/contact" style="color:#57534e;">Contact</a>
        </nav>
      </div>
    </div>
  `;

  function renderActivePassHtml(st) {
    if (!st?.active) return '';
    return `
      <div class="cs-plus-active-card">
        <div>
          <div style="font-size:11.5px; font-weight:800; letter-spacing:0.08em; color:#2b6748; text-transform:uppercase;">✦ ACTIVE MEMBERSHIP PASS</div>
          <div style="font-family:'Fraunces',Georgia,serif; font-size:20px; font-weight:800; color:#1c1917; margin:2px 0;">${esc(st.planName)}</div>
          <div style="font-size:13px; color:#57534e;">
            ${st.freePerMonth > 0 ? `<strong>${st.freeRemainingThisMonth}/${st.freePerMonth}</strong> free gifts this month · ` : ''}
            <strong>${st.halfOffRemaining}/${st.totalHalfOff}</strong> half-off credits left · ${st.daysLeft} days remaining
          </div>
        </div>
        <button type="button" class="cs-btn-lime-pop js-make-with-plus" style="padding:10px 18px; font-size:13.5px;">
          Make a Gift with Plus →
        </button>
      </div>
    `;
  }

  function updateCalc() {
    const regularCost = giftCount * avgGiftPrice;
    const perGiftDisc = Math.min(100, Math.round(avgGiftPrice * 0.5));
    const plusCost = 99 + (Math.min(giftCount, 12) * (avgGiftPrice - perGiftDisc)) + Math.max(0, giftCount - 12) * avgGiftPrice;
    const unlimCost = 999;
    root.querySelector('#calcGiftsNum').textContent = String(giftCount);
    root.querySelector('#calcResults').innerHTML = `
      <div class="cs-plus-calc-box">
        <div style="font-size:11px; color:#78716c; font-weight:700;">WITHOUT PLUS</div>
        <div style="font-size:24px; font-weight:800; color:#1c1917; margin:4px 0;">₹${regularCost}</div>
        <div style="font-size:12px; color:#57534e;">${giftCount} × ₹${avgGiftPrice} avg gift</div>
      </div>
      <div class="cs-plus-calc-box" style="border-color:#2b6748; background:#f2f8ec;">
        <div style="font-size:11px; color:#2b6748; font-weight:800;">STUDIO PLUS (₹99)</div>
        <div style="font-size:24px; font-weight:800; color:#1c1917; margin:4px 0;">₹${plusCost}</div>
        <div style="font-size:12px; color:#15803d; font-weight:700;">You save ₹${Math.max(0, regularCost - plusCost)}</div>
      </div>
      <div class="cs-plus-calc-box" style="border-color:#9f2d4f; background:#fdf2f6;">
        <div style="font-size:11px; color:#9f2d4f; font-weight:800;">PLUS UNLIMITED (₹999)</div>
        <div style="font-size:24px; font-weight:800; color:#1c1917; margin:4px 0;">₹${unlimCost}</div>
        <div style="font-size:12px; color:#9f2d4f; font-weight:700;">${regularCost > 999 ? `You save ₹${regularCost - 999}` : 'Up to 36 free gifts/yr'}</div>
      </div>
    `;
  }
  updateCalc();

  root.querySelector('#calcGiftsRange')?.addEventListener('input', (e) => {
    giftCount = Number(e.target.value || 6);
    updateCalc();
  });

  root.querySelectorAll('.cs-plus-faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.cs-plus-faq')?.classList.toggle('is-open');
    });
  });

  root.querySelectorAll('.js-plus-back').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigate('/');
    });
  });

  root.querySelectorAll('[data-plus-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigate(el.getAttribute('data-plus-nav') || '/');
    });
  });

  root.querySelector('#csPlusActiveHost')?.addEventListener('click', (e) => {
    if (e.target.closest('.js-make-with-plus')) {
      if (typeof onOpenEditor === 'function') onOpenEditor();
      else onNavigate('/?edit=true');
    }
  });

  function openLookupModal() {
    document.getElementById('csPlusLookupOverlay')?.remove();
    const ov = document.createElement('div');
    ov.id = 'csPlusLookupOverlay';
    ov.className = 'cs-pay-overlay';
    ov.innerHTML = `
      <div class="cs-pay-card" role="dialog" aria-modal="true">
        <div class="cs-pay-header">
          <strong style="font-family:'Fraunces',Georgia,serif; font-size:20px;">Find Your Plus Pass</strong>
          <button type="button" class="cs-pay-close" id="btnClosePlusLookup">✕</button>
        </div>
        <p style="font-size:13px; color:#57534e; margin:0 0 14px;">Enter the email or WhatsApp number you used to activate Plus.</p>
        <div class="cs-pay-field">
          <label for="inpPlusLookup">Email or 10-digit WhatsApp Number</label>
          <input type="text" id="inpPlusLookup" class="cs-pay-input" placeholder="e.g. rahul@example.com or 9876543210" value="${esc(getAuthState().user?.email || '')}" />
        </div>
        <div class="cs-pay-status" id="plusLookupMsg"></div>
        <button type="button" class="cs-btn-lime-pop cs-pay-submit" id="btnCheckPlusPass">Check Plus Status</button>
      </div>
    `;
    document.body.appendChild(ov);
    const closeLookup = () => {
      document.removeEventListener('keydown', onLookupEsc);
      ov.remove();
    };
    const onLookupEsc = (e) => { if (e.key === 'Escape') closeLookup(); };
    document.addEventListener('keydown', onLookupEsc);
    ov.querySelector('#btnClosePlusLookup')?.addEventListener('click', closeLookup);
    ov.addEventListener('click', (e) => { if (e.target === ov) closeLookup(); });
    ov.querySelector('#btnCheckPlusPass')?.addEventListener('click', async () => {
      const val = ov.querySelector('#inpPlusLookup')?.value?.trim() || '';
      const msg = ov.querySelector('#plusLookupMsg');
      if (!val) {
        msg.classList.add('is-error');
        msg.textContent = 'Please enter the email or WhatsApp number used for Plus.';
        return;
      }
      msg.classList.remove('is-error');
      msg.textContent = 'Searching active memberships...';
      const st = await fetchPlusStatus(val.includes('@') ? { email: val } : { phone: val });
      if (st?.active) {
        plusStatus = st;
        root.querySelector('#csPlusActiveHost').innerHTML = renderActivePassHtml(st);
        root.querySelector('.js-plus-lookup').textContent = `✦ ${st.shortName} Active`;
        msg.textContent = `✓ Found ${st.planName}! Ready to use at checkout.`;
        setTimeout(() => closeLookup(), 900);
      } else {
        msg.classList.add('is-error');
        msg.textContent = 'No active Plus pass found for that email or phone number.';
      }
    });
  }

  root.querySelector('.js-plus-lookup')?.addEventListener('click', openLookupModal);

  function openPlusCheckoutSheet(planId) {
    if (!getAuthState().token || !getAuthState().user) {
      requireUserAuth({
        reason: 'Sign in before purchasing Celebration Plus so your 12-month pass activates directly on your account.',
        onSuccess: () => openPlusCheckoutSheet(planId)
      });
      return;
    }
    document.getElementById('csPlusCheckoutOverlay')?.remove();
    const plan = planId === 'plus_unlimited' ? unlimPlan : plusPlan;
    const authUser = getAuthState().user;
    const ov = document.createElement('div');
    ov.id = 'csPlusCheckoutOverlay';
    ov.className = 'cs-pay-overlay';
    ov.innerHTML = `
      <div class="cs-pay-card" role="dialog" aria-modal="true">
        <div class="cs-pay-header">
          <div class="cs-pay-brand"><img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" /></div>
          <button type="button" class="cs-pay-close" id="btnClosePlusSheet">✕</button>
        </div>
        <h2 style="margin:0 0 4px; font-family:'Fraunces',Georgia,serif; font-size:23px; font-weight:800;">${esc(plan.name)}</h2>
        <p style="margin:0 0 14px; font-size:13px; color:#57534e;">12 months · ₹${plan.priceInr} one-time payment · no auto-renew</p>
        <div class="cs-pay-field">
          <label for="plusBuyerName">Your Name</label>
          <input type="text" id="plusBuyerName" class="cs-pay-input" placeholder="e.g. Ayaan" value="${esc(authUser?.name || '')}" />
        </div>
        <div class="cs-pay-field">
          <label for="plusBuyerEmail">Email (for receipt)</label>
          <input type="email" id="plusBuyerEmail" class="cs-pay-input" placeholder="you@example.com" value="${esc(authUser?.email || '')}" />
        </div>
        <div class="cs-pay-field">
          <label for="plusBuyerPhone">WhatsApp Number (used to sign in for Plus)</label>
          <input type="tel" id="plusBuyerPhone" class="cs-pay-input" placeholder="10-digit mobile number" />
        </div>
        <label style="display:flex; align-items:flex-start; gap:8px; font-size:12.5px; color:#57534e; margin:8px 0 14px; cursor:pointer;">
          <input type="checkbox" id="plusAgree" checked style="margin-top:2px; accent-color:#1c1917;" />
          <span>I agree to the Plus personal fair-use rules (12-month pass, no auto-renew, 7-day unused refund guarantee).</span>
        </label>
        <div class="cs-pay-status" id="plusPayStatus"></div>
        <div id="plusUpiPanel" style="display:none; margin:10px 0; padding:12px; border-radius:12px; border:1px solid #2b6748; background:#e9f4e4; text-align:center;">
          <div style="font-size:12.5px; color:#1c1917; margin-bottom:8px;">Complete UPI payment in the opened window, then confirm below:</div>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
            <a id="lnkPlusUpiPage" href="#" target="_blank" rel="noopener" class="cs-btn-lime-pop" style="text-decoration:none; padding:8px 14px; font-size:12px;">Open UPI Page ↗</a>
            <button type="button" id="btnPlusUpiCheck" style="padding:8px 14px; font-size:12px; border-radius:999px; border:1px solid #1c1917; background:#ffffff; color:#1c1917; cursor:pointer;">I've Paid — Activate Plus</button>
          </div>
        </div>
        <button type="button" class="cs-btn-lime-pop cs-pay-submit" id="btnPayPlusNow">Pay ₹${plan.priceInr} for 12 months →</button>
      </div>
    `;
    document.body.appendChild(ov);
    let stopPoll = null;
    const close = () => { stopPoll?.(); ov.remove(); };
    ov.querySelector('#btnClosePlusSheet')?.addEventListener('click', close);
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });

    const payBtn = ov.querySelector('#btnPayPlusNow');
    const statusEl = ov.querySelector('#plusPayStatus');

    const activateSuccess = (res) => {
      if (res?.plusToken) savePlusToken(res.plusToken);
      if (res?.plusMembership) {
        plusStatus = res.plusMembership;
        root.querySelector('#csPlusActiveHost').innerHTML = renderActivePassHtml(plusStatus);
        root.querySelector('.js-plus-lookup').textContent = `✦ ${plusStatus.shortName} Active`;
      }
      trackFunnelEvent('plus_activated', { planId: plan.id, amountInr: plan.priceInr });
      statusEl.classList.remove('is-error');
      statusEl.textContent = '🎉 Celebration Plus activated! Your discount is ready at checkout.';
      setTimeout(close, 1400);
    };

    payBtn?.addEventListener('click', async () => {
      const name = ov.querySelector('#plusBuyerName')?.value?.trim() || '';
      const email = ov.querySelector('#plusBuyerEmail')?.value?.trim() || '';
      const phone = ov.querySelector('#plusBuyerPhone')?.value?.trim() || '';
      if (!name) { statusEl.classList.add('is-error'); statusEl.textContent = 'Please enter your name.'; return; }
      if (!email && !phone) { statusEl.classList.add('is-error'); statusEl.textContent = 'Add your email or WhatsApp number so your Plus pass stays linked to you.'; return; }
      if (!ov.querySelector('#plusAgree')?.checked) { statusEl.classList.add('is-error'); statusEl.textContent = 'Please accept the fair-use terms first.'; return; }

      payBtn.disabled = true;
      statusEl.classList.remove('is-error');
      statusEl.textContent = 'Starting secure checkout...';

      try {
        const orderRes = await createPlusOrder({
          planId: plan.id,
          customerName: name,
          customerEmail: email,
          customerPhone: phone
        });

        if (orderRes.mode === 'upi_gateway') {
          const panel = ov.querySelector('#plusUpiPanel');
          const lnk = ov.querySelector('#lnkPlusUpiPage');
          if (lnk && orderRes.paymentUrl) lnk.href = orderRes.paymentUrl;
          if (panel) panel.style.display = 'block';
          if (orderRes.paymentUrl) window.open(orderRes.paymentUrl, '_blank', 'noopener');
          statusEl.textContent = 'Waiting for UPI confirmation...';
          const poller = startUpiGatewayPolling(orderRes.order.id, {
            onStatus: (st) => { statusEl.textContent = `UPI status: ${st} — checking...`; },
            onPaid: (verified) => activateSuccess(verified),
            onError: (err) => { payBtn.disabled = false; statusEl.classList.add('is-error'); statusEl.textContent = err.message; }
          });
          stopPoll = poller.stop;
          ov.querySelector('#btnPlusUpiCheck')?.addEventListener('click', () => poller.checkNow());
          return;
        }

        if (orderRes.mode === 'sandbox') {
          const verified = await verifyPaymentOrder({ razorpay_order_id: orderRes.order.id, sandbox: true });
          activateSuccess(verified);
          return;
        }

        const RazorpayCtor = await loadRazorpayCheckoutScript();
        const rzp = new RazorpayCtor({
          key: orderRes.keyId,
          amount: orderRes.order.amount,
          currency: 'INR',
          name: 'Celebration Studio Plus',
          description: `${plan.name} (12 months)`,
          order_id: orderRes.order.id,
          prefill: { name, email: email || undefined, contact: phone || undefined },
          theme: { color: '#ff8a3d' },
          handler: async (resp) => {
            try {
              const verified = await verifyPaymentOrder(resp);
              activateSuccess(verified);
            } catch (e) {
              payBtn.disabled = false;
              statusEl.classList.add('is-error');
              statusEl.textContent = e.message;
            }
          },
          modal: {
            ondismiss: () => { payBtn.disabled = false; statusEl.textContent = 'Payment cancelled.'; }
          }
        });
        rzp.on?.('payment.failed', (errResp) => {
          payBtn.disabled = false;
          statusEl.classList.add('is-error');
          statusEl.textContent = errResp?.error?.description || 'Payment failed. Please try again.';
        });
        rzp.open();
      } catch (err) {
        payBtn.disabled = false;
        statusEl.classList.add('is-error');
        statusEl.textContent = err.message;
      }
    });
  }

  root.querySelectorAll('.js-buy-plus').forEach((btn) => {
    btn.addEventListener('click', () => openPlusCheckoutSheet(btn.getAttribute('data-plan')));
  });
}
