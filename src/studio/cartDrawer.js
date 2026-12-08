/**
 * @file src/studio/cartDrawer.js
 * @description Nocturne + Acid-Lime slide-over Cart Drawer supporting multi-item bundle discounts,
 * promo codes, direct item editing, Razorpay checkout, and publishing all unlocked share links.
 */

import '../style.css';
import './studioRedesign.css';
import './landingGenZ.css';
import confetti from 'canvas-confetti';
import { cartStore } from '../state/cartStore.js';
import { studioStore } from '../state/studioStore.js';
import { TEMPLATES } from '../models/templateRegistry.js';
import { CLIENT_ENV } from '../config/env.js';
import {
  fetchPaymentConfig,
  fetchCartQuote,
  createPaymentOrder,
  verifyPaymentOrder,
  startUpiGatewayPolling,
  reportPaymentFailure,
  loadRazorpayCheckoutScript,
  getTemplatePricingDisplay,
  saveUnlockToken,
  getPendingCoupon,
  setPendingCoupon
} from '../services/paymentService.js';
import { publishSiteToServer, encodeSiteToUrl, getOccasionWhatsAppMessage } from '../services/shareService.js';
import { getAuthState } from '../services/authService.js';
import { requireUserAuth } from './authModal.js';
import { trackFunnelEvent } from '../services/analyticsService.js';
import { renderStudioIcons } from './icons.js';

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/**
 * Opens the slide-over Cart Drawer.
 * @param {{ onEditItem?: (item: object) => void }} [options]
 */
export async function openCartDrawer(options = {}) {
  document.getElementById('csCartDrawerOverlay')?.remove();

  let paymentConfig = null;
  let activeCoupon = getPendingCoupon();
  let quote = null;
  let publishedResults = null;
  let statusMsg = '';
  let statusErr = false;
  let stopUpiPoll = null;

  const overlay = document.createElement('div');
  overlay.id = 'csCartDrawerOverlay';
  overlay.className = 'cs-drawer-overlay';
  document.body.appendChild(overlay);

  const closeDrawer = () => {
    stopUpiPoll?.();
    stopUpiPoll = null;
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeDrawer();
  };
  document.addEventListener('keydown', onKeyDown);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeDrawer();
  });

  async function refreshQuote() {
    const items = cartStore.getItems();
    if (items.length === 0) {
      quote = null;
      return;
    }
    try {
      quote = await fetchCartQuote(items, activeCoupon);
      if (quote.couponError) {
        statusMsg = quote.couponError;
        statusErr = true;
        activeCoupon = '';
      } else if (quote.appliedCoupon) {
        statusMsg = `✓ ${quote.appliedCoupon.code} applied (-₹${quote.couponDiscountInr})`;
        statusErr = false;
      }
    } catch {
      quote = null;
    }
  }

  function render() {
    const items = cartStore.getItems();

    if (publishedResults) {
      overlay.innerHTML = `
        <aside class="cs-drawer-panel" role="dialog" aria-modal="true" aria-label="Unlocked Celebrations">
          <div class="cs-drawer-head">
            <div style="display:flex; align-items:center; gap:10px;">
              <img src="/images/brand/logo-square.png" alt="Celebration Studio" style="width:30px; height:30px; border-radius:8px;" />
              <div>
                <h2 style="margin:0; font-family:'Fraunces',Georgia,serif; font-size:20px; color:#1c1917;">Unlocked &amp; Live!</h2>
                <span style="font-size:11.5px; color:#2b6748; font-weight:700;">Ready to share on WhatsApp</span>
              </div>
            </div>
            <button type="button" class="cs-pay-close" id="btnCloseCartDrawer" aria-label="Close"><i data-lucide="x"></i></button>
          </div>

          <div class="cs-drawer-body">
            ${publishedResults.map((res) => `
              <div class="cs-cart-item" style="flex-direction:column; align-items:stretch; gap:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>${esc(res.icon)} ${esc(res.templateName)} — ${esc(res.recipientName)}</strong>
                  <span class="cs-badge is-green">Published</span>
                </div>
                <div style="display:flex; gap:8px;">
                  <input type="text" readonly class="cs-pay-input" value="${esc(res.url)}" style="font-size:12px;" />
                  <button type="button" class="cs-coupon-btn" data-copy-url="${esc(res.url)}">Copy</button>
                </div>
                <div style="display:flex; gap:8px;">
                  <a href="https://wa.me/?text=${encodeURIComponent(res.whatsappMsg)}" target="_blank" rel="noopener noreferrer" class="cs-btn-card-primary" style="text-decoration:none; background:#25D366; border-color:#25D366; color:#fff;">
                    <i data-lucide="share-2"></i><span>WhatsApp</span>
                  </a>
                  <a href="${esc(res.url)}" target="_blank" rel="noopener noreferrer" class="cs-btn-card-ghost" style="text-decoration:none;">
                    <i data-lucide="external-link"></i><span>Open</span>
                  </a>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="cs-drawer-foot">
            <button type="button" class="cs-btn-lime-pop cs-pay-submit" id="btnDonePublished">Done</button>
          </div>
        </aside>
      `;
      renderStudioIcons(overlay);
      overlay.querySelector('#btnCloseCartDrawer')?.addEventListener('click', closeDrawer);
      overlay.querySelector('#btnDonePublished')?.addEventListener('click', closeDrawer);
      overlay.querySelectorAll('[data-copy-url]').forEach((btn) => {
        btn.addEventListener('click', () => {
          try { navigator.clipboard?.writeText(btn.getAttribute('data-copy-url') || '')?.catch?.(() => {}); } catch { /* ignore */ }
          btn.textContent = 'Copied ✓';
          setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
        });
      });
      return;
    }

    const fallbackTotal = items.reduce((sum, it) => sum + getTemplatePricingDisplay(it.templateId, paymentConfig).salePrice, 0);
    const baseTotal = quote ? quote.baseAmountInr : fallbackTotal;
    const bundleDisc = quote ? quote.bundleDiscountInr : 0;
    const couponDisc = quote ? quote.couponDiscountInr : 0;
    const finalTotal = quote ? quote.finalAmountInr : fallbackTotal;
    const bundlePct = paymentConfig?.bundleDiscountPercent ?? 15;
    const inCartIds = new Set(items.map((it) => it.templateId));
    const upsellSuggestions = ['tree', 'kitten_wish', 'blossom', 'bloom_reveal', 'our_museum']
      .filter((tid) => !inCartIds.has(tid) && TEMPLATES[tid])
      .slice(0, 2)
      .map((tid) => ({ tmpl: TEMPLATES[tid], price: getTemplatePricingDisplay(tid, paymentConfig) }));

    overlay.innerHTML = `
      <aside class="cs-drawer-panel" role="dialog" aria-modal="true" aria-label="Celebration Cart">
        <div class="cs-drawer-head">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="cs-cart-head-icon"><i data-lucide="shopping-bag"></i></span>
            <div>
              <h2 style="margin:0; font-family:'Fraunces',Georgia,serif; font-size:20px;">Your Cart (${items.length})</h2>
              <span style="font-size:11.5px; color:rgba(246,241,230,0.65);">
                ${bundlePct > 0 ? `Add 2+ themes for automatic ${bundlePct}% bundle discount` : 'Unlock & publish instant links'}
              </span>
            </div>
          </div>
          <button type="button" class="cs-pay-close" id="btnCloseCartDrawer" aria-label="Close cart"><i data-lucide="x"></i></button>
        </div>

        <div class="cs-drawer-body">
          ${items.length === 0 ? `
            <div style="text-align:center; padding:44px 18px;">
              <div style="font-size:38px; margin-bottom:10px;">🎁</div>
              <h3 style="margin:0 0 8px; font-size:18px; color:#1c1917;">Your celebration cart is empty</h3>
              <p style="margin:0 0 20px; font-size:13px; color:#57534e; line-height:1.5;">
                Customize a theme in the editor or click <strong>Add to Cart</strong> on any celebration card.
              </p>
              <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnCartBrowse">Browse Themes</button>
            </div>
          ` : items.map((item) => {
            const p = getTemplatePricingDisplay(item.templateId, paymentConfig);
            return `
              <div class="cs-cart-item" data-cid="${esc(item.cartItemId)}">
                <div class="cs-cart-item-icon" style="overflow:hidden; padding:0; border:1px solid rgba(28,25,23,0.12);">
                  <img src="/images/previews/${esc(item.templateId)}.webp" alt="${esc(item.templateName)}" style="width:100%; height:100%; object-fit:cover; display:block;" />
                </div>
                <div class="cs-cart-item-info">
                  <div class="cs-cart-item-title">${esc(item.templateName)}</div>
                  <div class="cs-cart-item-meta">
                    For: <strong>${esc(item.recipientName)}</strong>
                    ${item.customized ? ' · <span style="color:#2b6748; font-weight:700;">Customized</span>' : ''}
                  </div>
                  <div class="cs-cart-item-price">
                    ${p.isFree
                      ? '<span style="color:#15803d; font-weight:800;">FREE</span>'
                      : `<strong>₹${p.salePrice}</strong> <s>₹${p.mrp}</s> <span class="cs-cart-off">${p.offPercent}% OFF</span>`}
                  </div>
                </div>
                <div class="cs-cart-item-acts">
                  <button type="button" class="cs-dev-mini-btn" data-edit-item="${esc(item.cartItemId)}" title="Edit this celebration">
                    Edit
                  </button>
                  <button type="button" class="cs-dev-mini-btn is-danger" data-rm-item="${esc(item.cartItemId)}" aria-label="Remove">
                    <i data-lucide="trash-2" style="width:13px; height:13px;"></i>
                  </button>
                </div>
              </div>
            `;
          }).join('')}

          ${items.length === 1 && bundlePct > 0 ? `
            <div class="cs-bundle-progress">
              <strong>🎁 Almost there:</strong> Add 1 more celebration to unlock an automatic <strong>${bundlePct}% Bundle Discount</strong>!
              ${upsellSuggestions.length > 0 ? `
                <div class="cs-upsell-strip">
                  ${upsellSuggestions.map(({ tmpl, price: upPrice }) => `
                    <div class="cs-upsell-row">
                      <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                        <img src="/images/previews/${esc(tmpl.id)}.webp" alt="" style="width:36px; height:36px; border-radius:8px; object-fit:cover; flex-shrink:0;" />
                        <div style="min-width:0;">
                          <div style="font-size:12.5px; font-weight:800; color:#1c1917; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(tmpl.name)}</div>
                          <div style="font-size:11px; color:#57534e;">${upPrice.isFree ? 'Free' : `₹${upPrice.salePrice} (₹${upPrice.mrp} MRP)`}</div>
                        </div>
                      </div>
                      <button type="button" class="cs-dev-mini-btn" data-upsell-tid="${esc(tmpl.id)}" style="background:#e4f38a; color:#1c1917; border-color:#1c1917; font-weight:900; white-space:nowrap;">
                        + Add
                      </button>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>

        ${items.length > 0 ? `
          <div class="cs-drawer-foot">
            <div class="cs-coupon-row" style="margin-bottom:${activeCoupon !== 'LAUNCH50' ? '4px' : '12px'};">
              <input type="text" id="inpCartCoupon" class="cs-pay-input" placeholder="Promo code (e.g. LAUNCH50)" value="${esc(activeCoupon)}" />
              <button type="button" class="cs-coupon-btn" id="btnApplyCartCoupon">Apply</button>
            </div>
            ${activeCoupon !== 'LAUNCH50' ? `
              <div style="margin-bottom:10px;">
                <button type="button" class="cs-promo-chip-btn" id="btnQuickLaunchCoupon">
                  <i data-lucide="zap" style="width:12px; height:12px;"></i>
                  <span>Tap to apply LAUNCH50 (Extra 50% OFF)</span>
                </button>
              </div>
            ` : ''}

            ${statusMsg ? `<div class="cs-pay-status ${statusErr ? 'is-error' : ''}" style="margin:0 0 10px;">${esc(statusMsg)}</div>` : ''}

            <div class="cs-pay-summary" style="margin-bottom:14px;">
              <div class="cs-pay-summary-row">
                <span>Items Subtotal (${items.length})</span>
                <span>₹${baseTotal}</span>
              </div>
              ${bundleDisc > 0 ? `
                <div class="cs-pay-summary-row" style="color:#15803d; font-weight:700;">
                  <span>Bundle Discount (${bundlePct}% OFF)</span>
                  <span>-₹${bundleDisc}</span>
                </div>
              ` : ''}
              ${couponDisc > 0 ? `
                <div class="cs-pay-summary-row" style="color:#15803d; font-weight:700;">
                  <span>Coupon (${esc(quote?.appliedCoupon?.code || '')})</span>
                  <span>-₹${couponDisc}</span>
                </div>
              ` : ''}
              <div class="cs-pay-summary-row">
                <span>Total Payable</span>
                <span>${finalTotal <= 0 ? 'FREE' : `₹${finalTotal}`}</span>
              </div>
            </div>

            <button type="button" class="cs-btn-lime-pop cs-pay-submit" id="btnCartCheckout">
              <i data-lucide="credit-card"></i>
              <span>${finalTotal <= 0 ? 'Unlock & Publish All Free →' : `Checkout ₹${finalTotal} with Razorpay`}</span>
            </button>
          </div>
        ` : ''}
      </aside>
    `;

    renderStudioIcons(overlay);

    overlay.querySelector('#btnCloseCartDrawer')?.addEventListener('click', closeDrawer);
    overlay.querySelector('#btnCartBrowse')?.addEventListener('click', closeDrawer);

    overlay.querySelectorAll('[data-rm-item]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        cartStore.removeItem(btn.getAttribute('data-rm-item'));
        await refreshQuote();
        render();
      });
    });

    overlay.querySelectorAll('[data-edit-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-edit-item');
        const found = cartStore.getItems().find((i) => i.cartItemId === cid);
        if (!found) return;
        closeDrawer();
        studioStore.selectTemplate(found.templateId);
        if (found.data) studioStore.updateCelebrationData(found.data);
        if (typeof options.onEditItem === 'function') {
          options.onEditItem(found);
        } else {
          window.location.href = `/?template=${encodeURIComponent(found.templateId)}&edit=true`;
        }
      });
    });

    overlay.querySelector('#btnApplyCartCoupon')?.addEventListener('click', async () => {
      const code = (overlay.querySelector('#inpCartCoupon')?.value || '').trim().toUpperCase();
      activeCoupon = code;
      setPendingCoupon(code);
      statusMsg = '';
      await refreshQuote();
      render();
    });

    overlay.querySelector('#btnQuickLaunchCoupon')?.addEventListener('click', async () => {
      activeCoupon = 'LAUNCH50';
      setPendingCoupon('LAUNCH50');
      statusMsg = '';
      await refreshQuote();
      render();
    });

    overlay.querySelectorAll('[data-upsell-tid]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tid = btn.getAttribute('data-upsell-tid');
        if (!tid) return;
        cartStore.addItem({ templateId: tid });
        await refreshQuote();
        render();
      });
    });

    overlay.querySelector('#btnCartCheckout')?.addEventListener('click', async () => {
      if (!getAuthState().token || !getAuthState().user) {
        requireUserAuth({
          reason: 'Sign in before completing checkout so your purchase and unlocked celebration links stay saved on your account.',
          onSuccess: () => overlay.querySelector('#btnCartCheckout')?.click()
        });
        return;
      }
      const btn = overlay.querySelector('#btnCartCheckout');
      if (btn) btn.disabled = true;
      trackFunnelEvent('checkout_open', { itemsCount: items.length, coupon: activeCoupon || null });
      statusMsg = 'Creating secure checkout order...';
      statusErr = false;

      async function finalizeCartPublish(unlockToken) {
        const results = [];
        for (const it of items) {
          saveUnlockToken(it.templateId, unlockToken);
          const pub = await publishSiteToServer(it.templateId, it.data || {}, undefined, unlockToken);
          const url = pub?.slug
            ? `${CLIENT_ENV.publicSiteUrl}/s/${pub.slug}`
            : encodeSiteToUrl(it.templateId, it.data || {}, false);
          results.push({
            ...it,
            url,
            whatsappMsg: getOccasionWhatsAppMessage(it.templateId, it.data || {}, url)
          });
        }
        cartStore.clear();
        publishedResults = results;
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        render();
      }

      try {
        const orderRes = await createPaymentOrder({
          items: items.map((i) => ({
            cartItemId: i.cartItemId,
            templateId: i.templateId,
            recipientName: i.recipientName
          })),
          couponCode: activeCoupon
        });

        if (orderRes.freeUnlock && orderRes.unlockToken) {
          await finalizeCartPublish(orderRes.unlockToken);
          return;
        }

        if (orderRes.mode === 'upi_gateway') {
          if (orderRes.paymentUrl) window.open(orderRes.paymentUrl, '_blank', 'noopener');
          statusMsg = orderRes.paymentUrl
            ? `Complete UPI payment at ${orderRes.paymentUrl} — waiting for confirmation...`
            : 'Waiting for UPI payment confirmation...';
          statusErr = false;
          render();

          const poller = startUpiGatewayPolling(orderRes.order.id, {
            onPaid: async (verified) => {
              trackFunnelEvent('payment_success', { itemsCount: items.length, orderId: orderRes.order.id });
              await finalizeCartPublish(verified.unlockToken);
            },
            onError: (err) => {
              statusMsg = err.message;
              statusErr = true;
              render();
            }
          });
          stopUpiPoll = poller.stop;
          return;
        }

        if (orderRes.mode === 'sandbox') {
          const verified = await verifyPaymentOrder({
            razorpay_order_id: orderRes.order.id,
            sandbox: true
          });
          if (verified.unlockToken) {
            await finalizeCartPublish(verified.unlockToken);
            return;
          }
          throw new Error('Sandbox verification failed');
        }

        const RazorpayCtor = await loadRazorpayCheckoutScript();
        const rzp = new RazorpayCtor({
          key: orderRes.keyId,
          amount: orderRes.order.amount,
          currency: orderRes.order.currency || 'INR',
          name: 'Celebration Studio',
          description: `${items.length} Celebration Website${items.length > 1 ? 's' : ''}`,
          image: `${window.location.origin}/images/brand/logo-square.png`,
          order_id: orderRes.order.id,
          theme: { color: '#1c1917' },
          handler: async (resp) => {
            try {
              const verified = await verifyPaymentOrder({
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature
              });
              if (verified.unlockToken) {
                trackFunnelEvent('payment_success', { itemsCount: items.length, orderId: resp.razorpay_order_id });
                await finalizeCartPublish(verified.unlockToken);
              }
            } catch (verErr) {
              statusMsg = verErr.message;
              statusErr = true;
              render();
            }
          },
          modal: {
            ondismiss: () => {
              if (btn) btn.disabled = false;
              statusMsg = 'Checkout cancelled. Your cart items are saved.';
              statusErr = false;
              render();
            }
          }
        });
        rzp.on('payment.failed', (resp) => {
          if (btn) btn.disabled = false;
          statusMsg = resp?.error?.description || 'Razorpay payment failed. Please try again.';
          statusErr = true;
          reportPaymentFailure({
            orderId: resp?.error?.metadata?.order_id || orderRes.order.id,
            paymentId: resp?.error?.metadata?.payment_id || null,
            code: resp?.error?.code,
            description: resp?.error?.description,
            reason: resp?.error?.reason
          });
          render();
        });
        rzp.open();
      } catch (err) {
        statusMsg = err.message || 'Unable to start checkout';
        statusErr = true;
        render();
      }
    });
  }

  // Paint drawer immediately (0ms) so mobile taps respond instantaneously, then hydrate live pricing
  render();
  fetchPaymentConfig().then(async (cfg) => {
    if (!document.contains(overlay)) return;
    if (cfg) paymentConfig = cfg;
    await refreshQuote();
    if (document.contains(overlay)) render();
  });
}
