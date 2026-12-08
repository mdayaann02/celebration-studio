/**
 * @file src/studio/paymentModal.js
 * @description Branded Razorpay Checkout modal & paywall gate before publishing shareable links.
 */

import '../style.css';
import './studioRedesign.css';
import './landingGenZ.css';
import { TEMPLATES } from '../models/templateRegistry.js';
import { getAuthState } from '../services/authService.js';
import { requireUserAuth } from './authModal.js';
import { trackFunnelEvent } from '../services/analyticsService.js';
import { resolveTemplateId } from '../../shared/templateAliases.js';
import {
  fetchPaymentConfig,
  fetchPaymentQuote,
  fetchPlusStatus,
  createPaymentOrder,
  verifyPaymentOrder,
  startUpiGatewayPolling,
  reportPaymentFailure,
  loadRazorpayCheckoutScript,
  getSavedUnlockToken,
  saveUnlockToken,
  savePlusToken,
  getPendingCoupon,
  setPendingCoupon
} from '../services/paymentService.js';
import { renderStudioIcons } from './icons.js';

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/**
 * Checks whether payment is required for the template; if not, runs `onUnlocked()` immediately.
 * Otherwise opens the branded Razorpay Checkout modal.
 * @param {string} templateId
 * @param {object} data
 * @param {Function} onUnlocked
 */
export async function ensurePaidAndOpenShare(templateId, data, onUnlocked) {
  if (!getAuthState().token || !getAuthState().user) {
    requireUserAuth({
      reason: 'Sign in before buying or publishing so your order receipt, photos, songs & share link stay saved to your account.',
      onSuccess: () => ensurePaidAndOpenShare(templateId, data, onUnlocked)
    });
    return;
  }

  const canonicalId = resolveTemplateId(templateId, templateId);
  const existingToken = getSavedUnlockToken(canonicalId);
  if (existingToken) {
    onUnlocked(templateId, data);
    return;
  }

  const cfg = await fetchPaymentConfig();
  if (!cfg || !cfg.paywallEnabled) {
    onUnlocked(templateId, data);
    return;
  }

  if ((cfg.freeTemplates || []).includes(canonicalId)) {
    onUnlocked(templateId, data);
    return;
  }

  const configuredPrice = cfg.templatePrices?.[canonicalId] ?? cfg.defaultPriceInr ?? 99;
  if (Number(configuredPrice) <= 0) {
    onUnlocked(templateId, data);
    return;
  }

  openRazorpayCheckoutModal(canonicalId, data, cfg, onUnlocked);
}

/**
 * Opens the Nocturne + Acid-Lime Razorpay Checkout Modal.
 */
export function openRazorpayCheckoutModal(templateId, data, initialCfg, onUnlocked) {
  if (!getAuthState().token || !getAuthState().user) {
    requireUserAuth({
      reason: 'Sign in before purchasing so your order and celebration link stay protected on your account.',
      onSuccess: () => openRazorpayCheckoutModal(templateId, data, initialCfg, onUnlocked)
    });
    return;
  }

  document.getElementById('razorpayCheckoutOverlay')?.remove();

  const tmpl = TEMPLATES[templateId] || { name: templateId, icon: '✦' };
  const recipientName = data?.recipientName || 'Someone Special';
  const basePrice = Number(initialCfg?.templatePrices?.[templateId] ?? initialCfg?.defaultPriceInr ?? 99);
  let activeQuote = {
    baseAmountInr: basePrice,
    plusPlanFeeInr: 0,
    discountInr: 0,
    finalAmountInr: basePrice,
    appliedCoupon: null,
    appliedPlus: null,
    isFree: basePrice <= 0
  };
  let activeCouponCode = getPendingCoupon();
  let includePlusPlan = '';
  let activePlusMember = null;
  const instantPlusDisc = Math.min(100, Math.round(basePrice * 0.5));

  const overlay = document.createElement('div');
  overlay.id = 'razorpayCheckoutOverlay';
  trackFunnelEvent('checkout_open', { templateId, amountInr: basePrice });
  overlay.className = 'cs-pay-overlay';
  overlay.innerHTML = `
    <div class="cs-pay-card" role="dialog" aria-modal="true" aria-labelledby="csPayTitle">
      <div class="cs-pay-header">
        <div class="cs-pay-brand">
          <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" />
        </div>
        <button type="button" class="cs-pay-close" id="btnClosePayModal" aria-label="Close checkout">
          <i data-lucide="x"></i>
        </button>
      </div>

      <h2 id="csPayTitle" style="margin:0 0 6px; font-family:'Fraunces',Georgia,serif; font-size:24px; font-weight:800; color:#1c1917;">
        Unlock &amp; Publish Link
      </h2>
      <p style="margin:0 0 16px; font-size:13px; color:#57534e; line-height:1.5;">
        Get your permanent WhatsApp-ready link for <strong>${esc(recipientName)}</strong> (${esc(tmpl.name)}).
      </p>

      <div class="cs-pay-summary">
        <div class="cs-pay-summary-row">
          <span>${esc(tmpl.icon || '✦')} ${esc(tmpl.name)}</span>
          <span id="payBaseAmt">₹${basePrice}</span>
        </div>
        <div class="cs-pay-summary-row" id="payPlusFeeRow" style="display:none; color:#9f2d4f; font-weight:700;">
          <span>✨ Celebration Plus (12 months)</span>
          <span id="payPlusFeeAmt">+₹99</span>
        </div>
        <div class="cs-pay-summary-row" id="payDiscountRow" style="display:none; color:#15803d; font-weight:700;">
          <span id="payCouponLabel">Promo Discount</span>
          <span id="payDiscountAmt">-₹0</span>
        </div>
        <div class="cs-pay-summary-row">
          <span>Total Payable</span>
          <span id="payFinalAmt">₹${basePrice}</span>
        </div>
      </div>

      <div id="csPlusActiveWrap"></div>
      <label class="cs-plus-checkout-upsell" id="csPlusUpsellLabel">
        <input type="checkbox" id="chkAddStudioPlus" style="margin-top:3px; accent-color:#1c1917;" />
        <div style="flex:1; min-width:0;">
          <div style="font-size:13px; font-weight:800; color:#1c1917;">
            Add Celebration Plus <span style="color:#9f2d4f;">· ₹99 / 12 months</span>
          </div>
          <div style="font-size:11.5px; color:#57534e; line-height:1.4; margin-top:2px;">
            Save <strong>₹${instantPlusDisc} (50% off)</strong> on this gift right away + up to 11 more gifts all year. One payment, no auto-renew.
          </div>
        </div>
      </label>

      <div class="cs-pay-field">
        <label for="inpPayCoupon">Promo / VIP Code (Optional)</label>
        <div class="cs-coupon-row">
          <input type="text" id="inpPayCoupon" class="cs-pay-input" placeholder="e.g. LAUNCH50 or CELEBRATE100" value="${esc(activeCouponCode)}" autocomplete="off" />
          <button type="button" class="cs-coupon-btn" id="btnApplyCoupon">Apply</button>
        </div>
        ${activeCouponCode !== 'LAUNCH50' ? `
          <button type="button" class="cs-promo-chip-btn" id="btnQuickModalCoupon">
            <i data-lucide="zap" style="width:12px; height:12px;"></i>
            <span>Tap to apply LAUNCH50 (Extra 50% OFF)</span>
          </button>
        ` : ''}
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="cs-pay-field">
          <label for="inpPayName">Your Name</label>
          <input type="text" id="inpPayName" class="cs-pay-input" placeholder="Optional" value="${esc(data?.senderName || getAuthState().user?.name || '')}" />
        </div>
        <div class="cs-pay-field">
          <label for="inpPayPhone">Phone / Email</label>
          <input type="text" id="inpPayPhone" class="cs-pay-input" placeholder="For receipt" value="${esc(getAuthState().user?.email || '')}" />
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:6px 12px; margin:2px 0 10px; font-size:11.5px; color:#57534e;">
        <span>✓ Ad-free permanent link</span>
        <span>✓ Countdown &amp; secret PIN</span>
        <span>✓ Unlimited edits</span>
      </div>

      <div class="cs-pay-status" id="payStatusMsg">
        ${initialCfg?.effectiveMode === 'upi_gateway'
          ? '⚡ Instant zero-fee UPI QR &amp; Apps (GPay, PhonePe, Paytm, BHIM).'
          : initialCfg?.effectiveMode === 'sandbox'
            ? '⚡ Sandbox Mode active (configure UPI Gateway or Razorpay in Dev Console anytime).'
            : '🔒 UPI, Cards, Netbanking &amp; Wallets supported.'}
      </div>

      <div id="upiGatewayPanel" style="display:none; margin:10px 0; padding:12px; border-radius:12px; border:1px solid #2b6748; background:#e9f4e4; text-align:center;">
        <div style="font-size:12.5px; color:#1c1917; margin-bottom:10px;">Complete your UPI payment in the opened tab, or tap below:</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
          <a id="lnkUpiPayPage" href="#" target="_blank" rel="noopener" class="cs-btn-lime-pop" style="text-decoration:none; padding:9px 14px; font-size:12px;">Open UPI Payment Page ↗</a>
          <a id="lnkUpiIntent" href="#" style="display:none; text-decoration:none; padding:9px 14px; font-size:12px; border-radius:999px; border:1px solid #1c1917; color:#1c1917;">Pay via UPI App</a>
          <button type="button" id="btnUpiCheckNow" style="padding:9px 14px; font-size:12px; border-radius:999px; border:1px solid #1c1917; background:#ffffff; color:#1c1917; cursor:pointer;">I've Paid — Check</button>
        </div>
      </div>

      <button type="button" class="cs-btn-lime-pop cs-pay-submit" id="btnProceedRazorpay">
        <i data-lucide="credit-card"></i>
        <span id="btnPayText">${initialCfg?.effectiveMode === 'upi_gateway' ? `Pay ₹${basePrice} via UPI` : `Pay ₹${basePrice} with Razorpay`}</span>
      </button>

      <div class="cs-pay-foot">
        <i data-lucide="shield-check" style="width:14px; height:14px; color:#2b6748;"></i>
        <span>${initialCfg?.effectiveMode === 'upi_gateway' ? 'Direct Merchant UPI · HMAC Verified' : '256-bit HMAC Verified · Powered by Razorpay'}</span>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  renderStudioIcons(overlay);

  let stopUpiPoll = null;
  const closeModal = () => {
    stopUpiPoll?.();
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', onKeyDown);
  overlay.querySelector('#btnClosePayModal')?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  const statusEl = overlay.querySelector('#payStatusMsg');
  const payBtn = overlay.querySelector('#btnProceedRazorpay');
  const payTextEl = overlay.querySelector('#btnPayText');
  const inpCoupon = overlay.querySelector('#inpPayCoupon');
  const inpPhone = overlay.querySelector('#inpPayPhone');
  const chkPlus = overlay.querySelector('#chkAddStudioPlus');
  const upsellLabel = overlay.querySelector('#csPlusUpsellLabel');
  const plusActiveWrap = overlay.querySelector('#csPlusActiveWrap');

  function updateSummaryUI() {
    overlay.querySelector('#payBaseAmt').textContent = `₹${activeQuote.baseAmountInr}`;
    const feeRow = overlay.querySelector('#payPlusFeeRow');
    if (feeRow) {
      feeRow.style.display = activeQuote.plusPlanFeeInr > 0 ? 'flex' : 'none';
      const feeAmt = overlay.querySelector('#payPlusFeeAmt');
      if (feeAmt) feeAmt.textContent = `+₹${activeQuote.plusPlanFeeInr}`;
    }
    const discRow = overlay.querySelector('#payDiscountRow');
    if (activeQuote.discountInr > 0) {
      discRow.style.display = 'flex';
      overlay.querySelector('#payCouponLabel').textContent = activeQuote.appliedPlus
        ? `✦ ${activeQuote.appliedPlus.planName || 'Studio Plus'} (${activeQuote.appliedPlus.benefitType === 'free_credit' ? 'Free Monthly Credit' : '50% Off'})`
        : `Coupon (${activeQuote.appliedCoupon?.code || ''})`;
      overlay.querySelector('#payDiscountAmt').textContent = `-₹${activeQuote.discountInr}`;
    } else {
      discRow.style.display = 'none';
    }
    overlay.querySelector('#payFinalAmt').textContent = activeQuote.isFree ? 'FREE' : `₹${activeQuote.finalAmountInr}`;
    if (payTextEl) {
      payTextEl.textContent = activeQuote.isFree
        ? 'Unlock & Publish Free →'
        : (initialCfg?.effectiveMode === 'upi_gateway'
            ? `Pay ₹${activeQuote.finalAmountInr} via UPI`
            : `Pay ₹${activeQuote.finalAmountInr} with Razorpay`);
    }
  }

  let quoteSeq = 0;
  async function refreshQuote(rawCode = activeCouponCode) {
    const mySeq = ++quoteSeq;
    const code = (rawCode || '').trim().toUpperCase();
    const contactRaw = inpPhone?.value?.trim() || '';
    const isEmail = contactRaw.includes('@');
    try {
      const q = await fetchPaymentQuote(templateId, code, {
        includePlusPlan,
        customerEmail: isEmail ? contactRaw : '',
        customerPhone: !isEmail ? contactRaw : ''
      });
      if (mySeq !== quoteSeq || !document.contains(overlay)) return;
      activeQuote = q;
      if (q.couponError && !q.appliedPlus) {
        activeCouponCode = '';
        setPendingCoupon('');
        statusEl.classList.add('is-error');
        statusEl.textContent = q.couponError;
      } else if (q.appliedPlus) {
        statusEl.classList.remove('is-error');
        statusEl.textContent = q.appliedPlus.feeInr
          ? `✦ Studio Plus added — saving ₹${q.discountInr} on this gift now!`
          : `✦ Celebration Plus applied — saved ₹${q.discountInr}!`;
      } else if (q.appliedCoupon) {
        activeCouponCode = q.appliedCoupon.code;
        setPendingCoupon(activeCouponCode);
        statusEl.classList.remove('is-error');
        statusEl.textContent = `✓ ${activeCouponCode} applied — saved ₹${q.discountInr}!`;
      } else if (code) {
        activeCouponCode = '';
        setPendingCoupon('');
      }
      updateSummaryUI();
    } catch (err) {
      statusEl.classList.add('is-error');
      statusEl.textContent = err.message;
    }
  }

  async function syncPlusBanner() {
    const contactRaw = inpPhone?.value?.trim() || '';
    const isEmail = contactRaw.includes('@');
    const st = await fetchPlusStatus({
      email: isEmail ? contactRaw : '',
      phone: !isEmail ? contactRaw : ''
    });
    if (st?.active) {
      activePlusMember = st;
      includePlusPlan = '';
      if (upsellLabel) upsellLabel.style.display = 'none';
      if (plusActiveWrap) {
        plusActiveWrap.innerHTML = `<div class="cs-plus-active-banner">✦ <strong>${esc(st.planName)} Active</strong> — ${st.freeRemainingThisMonth > 0 ? `${st.freeRemainingThisMonth} free monthly gifts remaining` : `${st.halfOffRemaining}/${st.totalHalfOff} half-off credits remaining`}.</div>`;
      }
      await refreshQuote();
    } else if (!activePlusMember) {
      if (upsellLabel) upsellLabel.style.display = 'flex';
      if (plusActiveWrap) plusActiveWrap.innerHTML = '';
    }
  }

  chkPlus?.addEventListener('change', () => {
    includePlusPlan = chkPlus.checked ? 'plus' : '';
    upsellLabel?.classList.toggle('is-checked', chkPlus.checked);
    refreshQuote();
  });

  inpPhone?.addEventListener('blur', () => { syncPlusBanner(); });
  syncPlusBanner();

  async function applyCouponCode(rawCode) {
    statusEl.classList.remove('is-error');
    statusEl.textContent = 'Checking coupon...';
    await refreshQuote(rawCode);
  }

  overlay.querySelector('#btnApplyCoupon')?.addEventListener('click', () => {
    applyCouponCode(inpCoupon?.value || '');
  });

  const quickCouponBtn = overlay.querySelector('#btnQuickModalCoupon');
  quickCouponBtn?.addEventListener('click', () => {
    if (inpCoupon) inpCoupon.value = 'LAUNCH50';
    quickCouponBtn.style.display = 'none';
    applyCouponCode('LAUNCH50');
  });

  if (activeCouponCode) {
    applyCouponCode(activeCouponCode);
  }

  payBtn?.addEventListener('click', async () => {
    const customerName = overlay.querySelector('#inpPayName')?.value?.trim() || '';
    const contactRaw = overlay.querySelector('#inpPayPhone')?.value?.trim() || '';
    const isEmail = contactRaw.includes('@');

    payBtn.disabled = true;
    statusEl.classList.remove('is-error');
    statusEl.textContent = 'Creating secure Razorpay order...';

    try {
      const orderRes = await createPaymentOrder({
        templateId,
        recipientName,
        customerName,
        customerEmail: isEmail ? contactRaw : '',
        customerPhone: !isEmail ? contactRaw : '',
        couponCode: activeCouponCode,
        includePlusPlan
      });

      if (orderRes.freeUnlock && orderRes.unlockToken) {
        saveUnlockToken(templateId, orderRes.unlockToken);
        if (orderRes.plusToken) savePlusToken(orderRes.plusToken);
        closeModal();
        onUnlocked(templateId, data);
        return;
      }

      if (orderRes.mode === 'upi_gateway') {
        const upiPanel = overlay.querySelector('#upiGatewayPanel');
        const lnkPage = overlay.querySelector('#lnkUpiPayPage');
        const lnkIntent = overlay.querySelector('#lnkUpiIntent');
        const btnCheck = overlay.querySelector('#btnUpiCheckNow');
        if (lnkPage && orderRes.paymentUrl) lnkPage.href = orderRes.paymentUrl;
        if (lnkIntent && orderRes.upiIntent) {
          lnkIntent.href = orderRes.upiIntent;
          lnkIntent.style.display = 'inline-flex';
        }
        if (upiPanel) upiPanel.style.display = 'block';
        if (orderRes.paymentUrl) window.open(orderRes.paymentUrl, '_blank', 'noopener');
        statusEl.textContent = 'Waiting for UPI payment confirmation...';

        const poller = startUpiGatewayPolling(orderRes.order.id, {
          onStatus: (st) => {
            statusEl.textContent = `UPI payment status: ${st} — checking automatically...`;
          },
          onPaid: (verified) => {
            trackFunnelEvent('payment_success', { templateId, orderId: orderRes.order.id });
            saveUnlockToken(templateId, verified.unlockToken);
            closeModal();
            onUnlocked(templateId, data);
          },
          onError: (err) => {
            payBtn.disabled = false;
            statusEl.classList.add('is-error');
            statusEl.textContent = err.message;
          }
        });
        stopUpiPoll = poller.stop;
        btnCheck?.addEventListener('click', () => {
          statusEl.classList.remove('is-error');
          statusEl.textContent = 'Checking UPI payment status...';
          poller.checkNow();
        });
        return;
      }

      if (orderRes.mode === 'sandbox') {
        statusEl.textContent = 'Simulating Razorpay Sandbox verification...';
        const verified = await verifyPaymentOrder({
          razorpay_order_id: orderRes.order.id,
          sandbox: true
        });
        if (verified.unlockToken) {
          saveUnlockToken(templateId, verified.unlockToken);
          closeModal();
          onUnlocked(templateId, data);
          return;
        }
        throw new Error('Sandbox verification did not return an unlock token');
      }

      // Official Razorpay Standard Checkout
      const RazorpayCtor = await loadRazorpayCheckoutScript();
      const rzp = new RazorpayCtor({
        key: orderRes.keyId,
        amount: orderRes.order.amount,
        currency: orderRes.order.currency || 'INR',
        name: 'Celebration Studio',
        description: `${tmpl.name} for ${recipientName}`,
        image: `${window.location.origin}/images/brand/logo-square.png`,
        order_id: orderRes.order.id,
        prefill: {
          name: customerName || undefined,
          email: isEmail ? contactRaw : undefined,
          contact: !isEmail && contactRaw ? contactRaw : undefined
        },
        theme: {
          color: '#d9ff4a'
        },
        handler: async (response) => {
          try {
            statusEl.textContent = 'Verifying payment signature with server...';
            const verified = await verifyPaymentOrder({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            if (verified.unlockToken) {
              trackFunnelEvent('payment_success', { templateId, orderId: response.razorpay_order_id });
              saveUnlockToken(templateId, verified.unlockToken);
              closeModal();
              onUnlocked(templateId, data);
            } else {
              throw new Error('Verification succeeded without unlock token');
            }
          } catch (verifyErr) {
            payBtn.disabled = false;
            statusEl.classList.add('is-error');
            statusEl.textContent = verifyErr.message;
          }
        },
        modal: {
          ondismiss: () => {
            payBtn.disabled = false;
            statusEl.classList.remove('is-error');
            statusEl.textContent = 'Payment cancelled. You can retry whenever ready.';
          }
        }
      });

      rzp.on('payment.failed', (resp) => {
        payBtn.disabled = false;
        statusEl.classList.add('is-error');
        statusEl.textContent = resp?.error?.description || 'Razorpay payment failed. Please try again.';
        reportPaymentFailure({
          orderId: resp?.error?.metadata?.order_id || orderRes.order.id,
          paymentId: resp?.error?.metadata?.payment_id || null,
          code: resp?.error?.code,
          description: resp?.error?.description,
          reason: resp?.error?.reason
        });
      });

      rzp.open();
    } catch (err) {
      payBtn.disabled = false;
      statusEl.classList.add('is-error');
      statusEl.textContent = err.message || 'Unable to initiate Razorpay payment.';
    }
  });
}
