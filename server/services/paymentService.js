/**
 * @file server/services/paymentService.js
 * @description Razorpay payment gateway service (official razorpay-node SDK), HMAC verification,
 * coupons, dynamic paywall/pricing config, webhooks, and developer dashboard controls.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { validatePaymentVerification, validateWebhookSignature } from 'razorpay/dist/utils/razorpay-utils.js';
import { SERVER_ENV } from '../../config/serverEnv.js';
import { resolveTemplateId } from '../../shared/templateAliases.js';
import { siteRepository } from './siteRepository.js';
import { userAuthService } from './userAuthService.js';
import { getFunnelCounts } from '../routes/healthRoutes.js';

const PLUS_PLANS = {
  plus: {
    id: 'plus',
    name: 'Celebration Plus',
    shortName: 'Studio Plus',
    priceInr: 99,
    monthlyEquivInr: 8.25,
    durationDays: 365,
    discountPercent: 50,
    maxDiscountPerGiftInr: 100,
    totalDiscountedGifts: 12,
    freeGiftsPerMonth: 0,
    badge: 'Most people pick this',
    tagline: 'Half price on your gifts, all year.'
  },
  plus_unlimited: {
    id: 'plus_unlimited',
    name: 'Celebration Plus Unlimited',
    shortName: 'Plus Unlimited',
    priceInr: 999,
    monthlyEquivInr: 83.25,
    durationDays: 365,
    discountPercent: 50,
    maxDiscountPerGiftInr: 100,
    totalDiscountedGifts: 12,
    freeGiftsPerMonth: 3,
    badge: 'Best value for gift lovers',
    tagline: 'Your gifts, free every month.'
  }
};

const normalizeEmail = (v) => String(v || '').trim().toLowerCase();
const normalizePhone = (v) => {
  const digits = String(v || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
};
const currentMonthKey = () => {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

const GATEWAY_DEFINITIONS = [
  { id: 'upi_gateway', label: 'UPI Gateway (Self-Hosted)' },
  { id: 'razorpay', label: 'Razorpay Official' },
  { id: 'sandbox', label: 'Sandbox Simulator' },
  { id: 'free', label: 'Free / Coupon / Plus' }
];

function normalizeGatewayFamily(mode) {
  const m = String(mode || '').toLowerCase();
  if (m.startsWith('upi_gateway')) return 'upi_gateway';
  if (m.startsWith('razorpay')) return 'razorpay';
  if (m === 'free' || m === 'coupon_free' || m.startsWith('plus_')) return 'free';
  return 'sandbox';
}

const sha256Hex = (val) => crypto.createHash('sha256').update(String(val ?? '')).digest('hex');

function timingSafeHexEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function maskSecret(secret) {
  const s = String(secret || '').trim();
  if (!s) return '';
  if (s.length <= 6) return '••••••';
  return `${s.slice(0, 4)}••••${s.slice(-4)}`;
}

function createDefaultConfig() {
  const hasUpiEnv = Boolean(SERVER_ENV.upiGateway?.apiKey && SERVER_ENV.upiGateway?.apiSecret);
  const hasEnvKeys = Boolean(SERVER_ENV.razorpay.keyId && SERVER_ENV.razorpay.keySecret);
  return {
    paywallEnabled: true,
    mode: hasUpiEnv ? 'upi_gateway' : (hasEnvKeys ? 'razorpay' : 'sandbox'), // 'upi_gateway' | 'razorpay' | 'sandbox'
    allowSandboxFallback: !SERVER_ENV.isProduction,
    currency: 'INR',
    defaultPriceInr: 99,
    mrpMultiplier: 2.5,
    bundleDiscountPercent: 15,
    freeTemplates: [],
    templatePrices: {
      real_3d_museum: 199,
      our_museum: 149,
      ever_tide: 149,
      wedding_invite: 149,
      nikah_invite: 169,
      nikah_envelope: 50,
      long_romance: 129,
      'paigaam-bloom-birthday': 129,
      kintsugi_apology: 99,
      handmade_birthday: 99,
      birthday_paigaam: 99,
      birthday: 99,
      blossom: 99,
      tree: 99,
      bloom_reveal: 79,
      sorry: 79,
      chai_sorry: 19,
      kitten_wish: 49,
      kitten_sorry: 49
    },
    coupons: [
      {
        code: 'CELEBRATE100',
        type: 'percent',
        value: 100,
        maxUses: 100,
        uses: 0,
        active: true,
        note: 'Developer VIP Free Unlock'
      },
      {
        code: 'LAUNCH50',
        type: 'percent',
        value: 50,
        maxUses: 500,
        uses: 0,
        active: true,
        note: 'Launch 50% Discount'
      }
    ],
    razorpay: {
      keyId: '',
      keySecret: '',
      webhookSecret: ''
    },
    upiGateway: {
      baseUrl: '',
      apiKey: '',
      apiSecret: '',
      webhookSecret: ''
    },
    adminPasscodeHash: (SERVER_ENV.isProduction && !SERVER_ENV.hasExplicitDevAdminKey)
      ? ''
      : sha256Hex(SERVER_ENV.devAdminKey),
    adminPasscodeRotated: false,
    adminTokenSecret: crypto.randomBytes(32).toString('hex'),
    unlockTokenSecret: crypto.randomBytes(32).toString('hex'),
    updatedAt: new Date().toISOString()
  };
}

class PaymentService {
  constructor() {
    this.initialized = false;
    this.config = null;
    this.db = {
      orders: [],
      logs: [],
      plusMemberships: []
    };
    this.writeQueue = Promise.resolve();
  }

  init() {
    if (this.initialized) return;
    const { dataDir, paymentConfigFile, paymentsDbFile } = SERVER_ENV.paths;
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(paymentConfigFile)) {
      this.config = createDefaultConfig();
      fs.writeFileSync(paymentConfigFile, JSON.stringify(this.config, null, 2), 'utf-8');
    } else {
      try {
        const parsed = JSON.parse(fs.readFileSync(paymentConfigFile, 'utf-8') || '{}');
        this.config = { ...createDefaultConfig(), ...parsed };
        this.config.razorpay = { ...createDefaultConfig().razorpay, ...(parsed.razorpay || {}) };
        this.config.upiGateway = { ...createDefaultConfig().upiGateway, ...(parsed.upiGateway || {}) };
        this.config.templatePrices = { ...createDefaultConfig().templatePrices, ...(parsed.templatePrices || {}) };
      } catch (err) {
        console.warn('[PaymentService] Failed parsing payment_config.json, resetting defaults:', err.message);
        this.config = createDefaultConfig();
      }
    }

    if (!fs.existsSync(paymentsDbFile)) {
      fs.writeFileSync(paymentsDbFile, JSON.stringify(this.db, null, 2), 'utf-8');
    } else {
      try {
        const parsed = JSON.parse(fs.readFileSync(paymentsDbFile, 'utf-8') || '{}');
        this.db = {
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          logs: Array.isArray(parsed.logs) ? parsed.logs : [],
          plusMemberships: Array.isArray(parsed.plusMemberships) ? parsed.plusMemberships : []
        };
      } catch (err) {
        console.warn('[PaymentService] Failed parsing payments.json:', err.message);
      }
    }

    this.initialized = true;
  }

  enqueueWrite(targetPath, dataObj) {
    const payload = JSON.stringify(dataObj, null, 2);
    const tmpPath = `${targetPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    const op = this.writeQueue.then(async () => {
      try {
        await fsp.writeFile(tmpPath, payload, 'utf-8');
        await fsp.rename(tmpPath, targetPath);
      } catch (err) {
        await fsp.rm(tmpPath, { force: true }).catch(() => {});
        console.error(`[PaymentService] Atomic write failed (${targetPath}):`, err);
        throw err;
      }
    });
    this.writeQueue = op.catch(() => {});
    return op;
  }

  async persistConfig() {
    this.config.updatedAt = new Date().toISOString();
    await this.enqueueWrite(SERVER_ENV.paths.paymentConfigFile, this.config);
  }

  async persistDb() {
    if (this.db.logs.length > 250) {
      this.db.logs = this.db.logs.slice(0, 250);
    }
    await this.enqueueWrite(SERVER_ENV.paths.paymentsDbFile, this.db);
  }

  addLog(type, message, meta = {}) {
    this.init();
    this.db.logs.unshift({
      id: `log_${crypto.randomBytes(5).toString('hex')}`,
      type,
      message,
      meta,
      at: new Date().toISOString()
    });
  }

  getActiveRazorpayCredentials() {
    this.init();
    const keyId = (this.config.razorpay?.keyId || SERVER_ENV.razorpay.keyId || '').trim();
    const keySecret = (this.config.razorpay?.keySecret || SERVER_ENV.razorpay.keySecret || '').trim();
    const webhookSecret = (this.config.razorpay?.webhookSecret || SERVER_ENV.razorpay.webhookSecret || '').trim();
    return { keyId, keySecret, webhookSecret };
  }

  getActiveUpiGatewayCredentials() {
    this.init();
    const baseUrl = (this.config.upiGateway?.baseUrl || SERVER_ENV.upiGateway?.baseUrl || 'https://upi.155.248.255.29.sslip.io/api/v1').trim().replace(/\/+$/, '');
    const apiKey = (this.config.upiGateway?.apiKey || SERVER_ENV.upiGateway?.apiKey || '').trim();
    const apiSecret = (this.config.upiGateway?.apiSecret || SERVER_ENV.upiGateway?.apiSecret || '').trim();
    const webhookSecret = (this.config.upiGateway?.webhookSecret || SERVER_ENV.upiGateway?.webhookSecret || '').trim();
    return { baseUrl, apiKey, apiSecret, webhookSecret };
  }

  getRazorpayClient() {
    const { keyId, keySecret } = this.getActiveRazorpayCredentials();
    if (!keyId || !keySecret) return null;
    return new Razorpay({ key_id: keyId, key_secret: keySecret });
  }

  getEffectiveMode() {
    this.init();
    if (!this.config.paywallEnabled) return 'free';
    const allowFallback = !SERVER_ENV.isProduction && Boolean(this.config.allowSandboxFallback);
    const { baseUrl, apiKey, apiSecret } = this.getActiveUpiGatewayCredentials();
    if (this.config.mode === 'upi_gateway') {
      if (baseUrl && apiKey && apiSecret) return 'upi_gateway';
      return allowFallback ? 'sandbox' : 'upi_gateway_unconfigured';
    }
    const { keyId, keySecret } = this.getActiveRazorpayCredentials();
    if (this.config.mode === 'razorpay') {
      if (keyId && keySecret) return 'razorpay';
      return allowFallback ? 'sandbox' : 'razorpay_unconfigured';
    }
    return 'sandbox';
  }

  getPublicConfig() {
    this.init();
    const { keyId } = this.getActiveRazorpayCredentials();
    const { apiKey, apiSecret } = this.getActiveUpiGatewayCredentials();
    const effectiveMode = this.getEffectiveMode();
    return {
      paywallEnabled: Boolean(this.config.paywallEnabled),
      configuredMode: this.config.mode,
      effectiveMode,
      razorpayConfigured: Boolean(keyId),
      upiGatewayConfigured: Boolean(apiKey && apiSecret),
      currency: this.config.currency || 'INR',
      defaultPriceInr: Number(this.config.defaultPriceInr || 99),
      mrpMultiplier: Number(this.config.mrpMultiplier || 2.5),
      bundleDiscountPercent: Number(this.config.bundleDiscountPercent ?? 15),
      freeTemplates: this.config.freeTemplates || [],
      templatePrices: this.config.templatePrices || {},
      couponsEnabled: true
    };
  }

  getItemPricing(rawTemplateId) {
    this.init();
    const templateId = resolveTemplateId(rawTemplateId, rawTemplateId || 'long_romance');
    const isFreeTemplate = !this.config.paywallEnabled || (this.config.freeTemplates || []).includes(templateId);
    const configuredPrice = this.config.templatePrices?.[templateId];
    const salePriceInr = isFreeTemplate
      ? 0
      : Number(configuredPrice !== undefined ? configuredPrice : (this.config.defaultPriceInr ?? 99));
    const mult = Math.max(1.1, Number(this.config.mrpMultiplier || 2.5));
    const mrpInr = salePriceInr > 0 ? Math.max(salePriceInr + 50, Math.round((salePriceInr * mult) / 10) * 10 - 1) : 0;
    const offPercent = mrpInr > salePriceInr ? Math.round(((mrpInr - salePriceInr) / mrpInr) * 100) : 0;
    return { templateId, salePriceInr, mrpInr, offPercent, isFree: salePriceInr <= 0 };
  }

  applyCouponToAmount(amountInr, couponCode = '') {
    let discountInr = 0;
    let appliedCoupon = null;
    let couponError = null;

    const cleanCode = String(couponCode || '').trim().toUpperCase();
    if (cleanCode && amountInr > 0) {
      const coupon = (this.config.coupons || []).find((c) => c.code === cleanCode);
      if (!coupon) {
        couponError = 'Invalid coupon code';
      } else if (!coupon.active) {
        couponError = 'This coupon is paused';
      } else if (coupon.maxUses > 0 && (coupon.uses || 0) >= coupon.maxUses) {
        couponError = 'Coupon redemption limit reached';
      } else {
        if (coupon.type === 'percent') {
          discountInr = Math.round((amountInr * Math.min(100, Math.max(0, Number(coupon.value)))) / 100);
        } else {
          discountInr = Math.min(amountInr, Math.max(0, Number(coupon.value)));
        }
        appliedCoupon = {
          code: coupon.code,
          type: coupon.type,
          value: coupon.value,
          discountInr
        };
      }
    }
    return { discountInr, appliedCoupon, couponError };
  }

  getPlusPlans() {
    return Object.values(PLUS_PLANS);
  }

  signPlusToken(membership) {
    this.init();
    const payload = {
      type: 'cs_plus_pass',
      membershipId: membership.membershipId,
      planId: membership.planId,
      expiresAt: membership.expiresAt
    };
    const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.config.unlockTokenSecret)
      .update(data)
      .digest('base64url');
    return `${data}.${sig}`;
  }

  verifyPlusToken(token) {
    this.init();
    if (!token || typeof token !== 'string' || !token.includes('.')) return null;
    const [data, sig] = token.split('.');
    const expected = crypto
      .createHmac('sha256', this.config.unlockTokenSecret)
      .update(data)
      .digest('base64url');
    if (!timingSafeHexEqual(sig, expected)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
      if (parsed.type !== 'cs_plus_pass' || !parsed.membershipId) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  getActiveMembership({ userId = '', email = '', phone = '', plusToken = '' } = {}) {
    this.init();
    const now = Date.now();
    const list = (this.db.plusMemberships || []).filter(
      (m) => m.status === 'active' && new Date(m.expiresAt).getTime() > now
    );
    if (!list.length) return null;

    if (plusToken) {
      const parsed = this.verifyPlusToken(plusToken);
      if (parsed) {
        const hit = list.find((m) => m.membershipId === parsed.membershipId);
        const reqUid = String(userId || '').trim();
        if (hit && (!hit.userId || !reqUid || hit.userId === reqUid)) {
          return hit;
        }
      }
    }

    const uid = String(userId || '').trim();
    const em = normalizeEmail(email);
    const ph = normalizePhone(phone);

    if (uid) {
      const hit = list.find((m) => m.userId && m.userId === uid);
      if (hit) return hit;
    }
    if (em) {
      const hit = list.find((m) => m.email && normalizeEmail(m.email) === em);
      if (hit && (!hit.userId || !uid || hit.userId === uid)) return hit;
    }
    if (ph && ph.length === 10) {
      const hit = list.find((m) => m.phone && normalizePhone(m.phone) === ph);
      if (hit && (!hit.userId || !uid || hit.userId === uid)) return hit;
    }
    return null;
  }

  formatMembershipStatus(m, { includePrivateDetails = true } = {}) {
    if (!m) return { active: false };
    const plan = PLUS_PLANS[m.planId] || PLUS_PLANS.plus;
    const month = currentMonthKey();
    const usedFreeThisMonth = Number(m.freeCreditsByMonth?.[month] || 0);
    const freeRemainingThisMonth = Math.max(0, (plan.freeGiftsPerMonth || 0) - usedFreeThisMonth);
    const usedHalfOff = Number(m.discountedGiftsUsed || 0);
    const halfOffRemaining = Math.max(0, (plan.totalDiscountedGifts || 12) - usedHalfOff);
    const daysLeft = Math.max(0, Math.ceil((new Date(m.expiresAt).getTime() - Date.now()) / 86400000));
    const base = {
      active: true,
      membershipId: includePrivateDetails ? m.membershipId : undefined,
      planId: m.planId,
      planName: plan.name,
      shortName: plan.shortName,
      purchasedAt: m.purchasedAt,
      expiresAt: m.expiresAt,
      daysLeft,
      freePerMonth: plan.freeGiftsPerMonth || 0,
      freeRemainingThisMonth,
      halfOffRemaining,
      totalHalfOff: plan.totalDiscountedGifts || 12
    };
    if (!includePrivateDetails) {
      return base;
    }
    return {
      ...base,
      name: m.name || '',
      email: m.email || '',
      phone: m.phone || '',
      plusToken: this.signPlusToken(m)
    };
  }

  computeMembershipBenefitForAmount(membership, baseAmountInr, { excludeOrderId = '' } = {}) {
    if (!membership || baseAmountInr <= 0) return { discountInr: 0, benefitType: null };
    const status = this.formatMembershipStatus(membership);
    const plan = PLUS_PLANS[membership.planId] || PLUS_PLANS.plus;
    const recentCutoff = Date.now() - 30 * 60 * 1000;
    const pendingOrders = (this.db.orders || []).filter((o) =>
      o.orderId !== excludeOrderId &&
      o.plusMembershipId === membership.membershipId &&
      !o.plusUsageRecorded &&
      (o.status === 'created' || o.status === 'authorized') &&
      Date.parse(o.createdAt || '') >= recentCutoff
    );
    const pendingFree = pendingOrders.filter((o) => o.plusBenefitType === 'free_credit').length;
    const pendingHalf = pendingOrders.filter((o) => o.plusBenefitType === 'half_off').length;

    if (status.freeRemainingThisMonth - pendingFree > 0) {
      return { discountInr: baseAmountInr, benefitType: 'free_credit' };
    }
    if (status.halfOffRemaining - pendingHalf > 0) {
      return { discountInr: Math.min(100, Math.round(baseAmountInr * 0.5)), benefitType: 'half_off' };
    }
    return { discountInr: 0, benefitType: null };
  }

  calculatePrice(rawTemplateId, couponCode = '', opts = {}) {
    if (rawTemplateId === 'plus_plan' || rawTemplateId === 'plus_unlimited_plan') {
      const plan = rawTemplateId === 'plus_unlimited_plan' ? PLUS_PLANS.plus_unlimited : PLUS_PLANS.plus;
      return {
        templateId: rawTemplateId,
        purchaseType: 'plus_plan',
        planId: plan.id,
        mrpInr: plan.id === 'plus' ? 499 : 2499,
        offPercent: plan.id === 'plus' ? 80 : 60,
        baseAmountInr: plan.priceInr,
        bundleDiscountInr: 0,
        plusPlanFeeInr: 0,
        plusDiscountInr: 0,
        discountInr: 0,
        finalAmountInr: plan.priceInr,
        finalAmountPaise: plan.priceInr * 100,
        appliedCoupon: null,
        couponError: null,
        appliedPlus: null,
        isFree: false
      };
    }

    const item = this.getItemPricing(rawTemplateId);
    const baseAmountInr = item.salePriceInr;
    const couponRes = this.applyCouponToAmount(baseAmountInr, couponCode);
    const membership = opts.membership || this.getActiveMembership(opts);
    const includePlus = PLUS_PLANS[opts.includePlusPlan] && !membership ? PLUS_PLANS[opts.includePlusPlan] : null;

    if (includePlus) {
      const plusDiscountInr = includePlus.freeGiftsPerMonth > 0
        ? baseAmountInr
        : Math.min(100, Math.round(baseAmountInr * 0.5));
      const giftNetInr = Math.max(0, baseAmountInr - plusDiscountInr);
      const finalAmountInr = giftNetInr + includePlus.priceInr;
      return {
        templateId: item.templateId,
        mrpInr: item.mrpInr,
        offPercent: item.offPercent,
        baseAmountInr,
        bundleDiscountInr: 0,
        plusPlanFeeInr: includePlus.priceInr,
        plusPlanId: includePlus.id,
        plusPlanName: includePlus.name,
        plusDiscountInr,
        plusBenefitType: includePlus.freeGiftsPerMonth > 0 ? 'free_credit' : 'half_off',
        discountInr: plusDiscountInr,
        finalAmountInr,
        finalAmountPaise: Math.round(finalAmountInr * 100),
        appliedCoupon: null,
        couponError: null,
        appliedPlus: {
          planId: includePlus.id,
          planName: includePlus.name,
          benefitType: includePlus.freeGiftsPerMonth > 0 ? 'free_credit' : 'half_off',
          discountInr: plusDiscountInr,
          feeInr: includePlus.priceInr
        },
        isFree: finalAmountInr <= 0
      };
    }

    const plusBenefit = this.computeMembershipBenefitForAmount(membership, baseAmountInr);
    const usePlus = Boolean(membership && plusBenefit.discountInr > 0 && plusBenefit.discountInr >= couponRes.discountInr);

    if (usePlus) {
      const finalAmountInr = Math.max(0, baseAmountInr - plusBenefit.discountInr);
      const st = this.formatMembershipStatus(membership);
      return {
        templateId: item.templateId,
        mrpInr: item.mrpInr,
        offPercent: item.offPercent,
        baseAmountInr,
        bundleDiscountInr: 0,
        plusPlanFeeInr: 0,
        plusDiscountInr: plusBenefit.discountInr,
        plusMembershipId: membership.membershipId,
        plusBenefitType: plusBenefit.benefitType,
        discountInr: plusBenefit.discountInr,
        finalAmountInr,
        finalAmountPaise: Math.round(finalAmountInr * 100),
        appliedCoupon: null,
        couponError: null,
        appliedPlus: {
          membershipId: membership.membershipId,
          planId: st.planId,
          planName: st.planName,
          benefitType: plusBenefit.benefitType,
          discountInr: plusBenefit.discountInr,
          freeRemainingThisMonth: st.freeRemainingThisMonth,
          halfOffRemaining: st.halfOffRemaining
        },
        isFree: finalAmountInr <= 0
      };
    }

    const finalAmountInr = Math.max(0, baseAmountInr - couponRes.discountInr);
    return {
      templateId: item.templateId,
      mrpInr: item.mrpInr,
      offPercent: item.offPercent,
      baseAmountInr,
      bundleDiscountInr: 0,
      plusPlanFeeInr: 0,
      plusDiscountInr: 0,
      discountInr: couponRes.discountInr,
      finalAmountInr,
      finalAmountPaise: Math.round(finalAmountInr * 100),
      appliedCoupon: couponRes.appliedCoupon,
      couponError: couponRes.couponError,
      appliedPlus: null,
      isFree: finalAmountInr <= 0
    };
  }

  async fulfillPlusForOrder(order) {
    this.init();
    if (!order) return { membership: null, plusToken: null };
    const month = currentMonthKey();

    if (order.purchaseType === 'plus_plan' || order.templateId === 'plus_plan' || order.templateId === 'plus_unlimited_plan') {
      const existing = (this.db.plusMemberships || []).find((m) => m.orderId === order.orderId);
      if (existing) {
        return { membership: existing, plusToken: this.signPlusToken(existing) };
      }
      const planId = order.plusPlanId || (order.templateId === 'plus_unlimited_plan' ? 'plus_unlimited' : 'plus');
      const now = new Date();
      const expires = new Date(now.getTime() + 365 * 86400000);
      const membership = {
        membershipId: `plus_${crypto.randomBytes(6).toString('hex')}`,
        planId,
        orderId: order.orderId,
        userId: order.ownerUserId || '',
        name: order.customerName || '',
        email: normalizeEmail(order.customerEmail),
        phone: normalizePhone(order.customerPhone),
        amountPaidInr: order.amountInr || PLUS_PLANS[planId]?.priceInr || 99,
        purchasedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
        status: 'active',
        freeCreditsByMonth: {},
        discountedGiftsUsed: 0
      };
      this.db.plusMemberships = this.db.plusMemberships || [];
      this.db.plusMemberships.unshift(membership);
      order.activatedMembershipId = membership.membershipId;
      this.addLog('plus_activated', `Activated ${planId} for ${membership.email || membership.phone || membership.membershipId}`, { orderId: order.orderId, membershipId: membership.membershipId });
      return { membership, plusToken: this.signPlusToken(membership) };
    }

    if (order.includePlusPlan && PLUS_PLANS[order.includePlusPlan]) {
      const existing = (this.db.plusMemberships || []).find((m) => m.orderId === order.orderId);
      if (existing) {
        return { membership: existing, plusToken: this.signPlusToken(existing) };
      }
      const planId = order.includePlusPlan;
      const now = new Date();
      const expires = new Date(now.getTime() + 365 * 86400000);
      const isFreeCred = PLUS_PLANS[planId].freeGiftsPerMonth > 0;
      const consumedGift = Number(order.baseAmountInr || 0) > 0;
      const membership = {
        membershipId: `plus_${crypto.randomBytes(6).toString('hex')}`,
        planId,
        orderId: order.orderId,
        userId: order.ownerUserId || '',
        name: order.customerName || '',
        email: normalizeEmail(order.customerEmail),
        phone: normalizePhone(order.customerPhone),
        amountPaidInr: PLUS_PLANS[planId].priceInr,
        purchasedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
        status: 'active',
        freeCreditsByMonth: (consumedGift && isFreeCred) ? { [month]: 1 } : {},
        discountedGiftsUsed: (consumedGift && !isFreeCred) ? 1 : 0
      };
      this.db.plusMemberships = this.db.plusMemberships || [];
      this.db.plusMemberships.unshift(membership);
      order.activatedMembershipId = membership.membershipId;
      order.plusUsageRecorded = true;
      this.addLog('plus_activated_checkout', `Activated ${planId} at checkout for ${membership.email || membership.phone || membership.membershipId}`, { orderId: order.orderId, membershipId: membership.membershipId });
      return { membership, plusToken: this.signPlusToken(membership) };
    }

    if (order.plusMembershipId && order.plusBenefitType && !order.plusUsageRecorded) {
      const m = (this.db.plusMemberships || []).find((item) => item.membershipId === order.plusMembershipId);
      if (m) {
        const plan = PLUS_PLANS[m.planId] || PLUS_PLANS.plus;
        if (order.plusBenefitType === 'free_credit') {
          m.freeCreditsByMonth = m.freeCreditsByMonth || {};
          const used = Number(m.freeCreditsByMonth[month] || 0);
          if (used < Number(plan.freeGiftsPerMonth || 0)) {
            m.freeCreditsByMonth[month] = used + 1;
            order.plusUsageRecorded = true;
          }
        } else if (order.plusBenefitType === 'half_off') {
          const used = Number(m.discountedGiftsUsed || 0);
          if (used < Number(plan.totalDiscountedGifts || 12)) {
            m.discountedGiftsUsed = used + 1;
            order.plusUsageRecorded = true;
          }
        }
        return { membership: m, plusToken: this.signPlusToken(m) };
      }
    }

    return { membership: null, plusToken: null };
  }

  calculateCartPrice(rawItems = [], couponCode = '') {
    this.init();
    const list = Array.isArray(rawItems) ? rawItems.slice(0, 25) : [];
    const pricedItems = list.map((entry) => {
      const itemInfo = this.getItemPricing(entry.templateId || entry);
      return {
        cartItemId: entry.cartItemId || null,
        templateId: itemInfo.templateId,
        recipientName: entry.recipientName || 'Someone Special',
        salePriceInr: itemInfo.salePriceInr,
        mrpInr: itemInfo.mrpInr,
        offPercent: itemInfo.offPercent,
        isFree: itemInfo.isFree
      };
    });

    const paidCount = pricedItems.filter((i) => !i.isFree).length;
    const baseAmountInr = pricedItems.reduce((sum, i) => sum + i.salePriceInr, 0);
    const mrpTotalInr = pricedItems.reduce((sum, i) => sum + i.mrpInr, 0);
    const bundlePct = paidCount >= 2 ? Math.min(80, Math.max(0, Number(this.config.bundleDiscountPercent ?? 15))) : 0;
    const bundleDiscountInr = bundlePct > 0 ? Math.round((baseAmountInr * bundlePct) / 100) : 0;
    const afterBundleInr = Math.max(0, baseAmountInr - bundleDiscountInr);

    const { discountInr: couponDiscountInr, appliedCoupon, couponError } = this.applyCouponToAmount(afterBundleInr, couponCode);
    const finalAmountInr = Math.max(0, afterBundleInr - couponDiscountInr);
    const totalDiscountInr = bundleDiscountInr + couponDiscountInr;

    const templateCounts = {};
    for (const item of pricedItems) {
      templateCounts[item.templateId] = (templateCounts[item.templateId] || 0) + 1;
    }

    return {
      items: pricedItems,
      templateIds: [...new Set(pricedItems.map((i) => i.templateId))],
      templateCounts,
      mrpTotalInr,
      baseAmountInr,
      bundleDiscountPercent: bundlePct,
      bundleDiscountInr,
      couponDiscountInr,
      discountInr: totalDiscountInr,
      finalAmountInr,
      finalAmountPaise: Math.round(finalAmountInr * 100),
      appliedCoupon,
      couponError,
      isFree: finalAmountInr <= 0
    };
  }

  signUnlockToken(payload) {
    this.init();
    const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.config.unlockTokenSecret)
      .update(data)
      .digest('base64url');
    return `${data}.${sig}`;
  }

  verifyUnlockToken(token, requiredTemplateId = null, requesterUserId = null) {
    this.init();
    if (!token || typeof token !== 'string' || !token.includes('.')) return null;
    const [data, sig] = token.split('.');
    const expectedSig = crypto
      .createHmac('sha256', this.config.unlockTokenSecret)
      .update(data)
      .digest('base64url');
    if (!timingSafeHexEqual(sig, expectedSig)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
      if (
        parsed.purchaseType === 'plus_plan' ||
        parsed.templateId === 'plus_plan' ||
        parsed.templateId === 'plus_unlimited_plan'
      ) {
        return null;
      }
      if (requesterUserId && parsed.ownerUserId && parsed.ownerUserId !== requesterUserId) {
        return null;
      }
      const order = parsed.orderId
        ? this.db.orders.find((o) => o.orderId === parsed.orderId)
        : null;
      if (parsed.orderId && !order) {
        return null;
      }

      const canonicalReq = requiredTemplateId
        ? resolveTemplateId(requiredTemplateId, requiredTemplateId)
        : null;
      if (canonicalReq === 'plus_plan' || canonicalReq === 'plus_unlimited_plan') {
        return null;
      }

      if (canonicalReq) {
        const allowed = Array.isArray(parsed.templateIds)
          ? parsed.templateIds
          : [parsed.templateId].filter(Boolean);
        if (!allowed.includes(canonicalReq)) {
          return null;
        }
      }

      if (order) {
        if (order.status === 'revoked' || order.status === 'refunded' || order.status !== 'captured') {
          return null;
        }
        if (requesterUserId && order.ownerUserId && order.ownerUserId !== requesterUserId) {
          return null;
        }
        const usedSlugs = Array.isArray(order.publishedSlugs)
          ? order.publishedSlugs
          : (order.slug ? [order.slug] : []);
        const pendingList = Array.isArray(order._pendingReservations) ? order._pendingReservations : [];
        const maxSlots = Math.max(1, Number(order.itemsCount || 1));
        if (usedSlugs.length + pendingList.length >= maxSlots) {
          return null;
        }
        if (canonicalReq) {
          const allowedCounts = order.templateCounts
            || (Array.isArray(order.items) && order.items.length
              ? order.items.reduce((acc, it) => {
                  const tid = resolveTemplateId(it.templateId, it.templateId);
                  acc[tid] = (acc[tid] || 0) + 1;
                  return acc;
                }, {})
              : { [resolveTemplateId(order.templateId, order.templateId)]: maxSlots });
          const paidForTemplate = Number(allowedCounts[canonicalReq] || 0);
          const usedForTemplate = Number(order.publishedByTemplate?.[canonicalReq] || 0)
            + pendingList.filter((r) => r.templateId === canonicalReq).length;
          if (paidForTemplate <= 0 || usedForTemplate >= paidForTemplate) {
            return null;
          }
        }
      }
      return parsed;
    } catch {
      return null;
    }
  }

  verifyAndReserveUnlockToken(token, requiredTemplateId, requesterUserId) {
    const parsed = this.verifyUnlockToken(token, requiredTemplateId, requesterUserId);
    if (!parsed) return null;
    const canonicalReq = resolveTemplateId(requiredTemplateId, requiredTemplateId);
    const reservationId = crypto.randomBytes(8).toString('hex');
    if (parsed.orderId) {
      const order = this.db.orders.find((o) => o.orderId === parsed.orderId);
      if (!order) return null;
      order._pendingReservations = Array.isArray(order._pendingReservations) ? order._pendingReservations : [];
      order._pendingReservations.push({ id: reservationId, templateId: canonicalReq });
    }
    return { ...parsed, reservationId };
  }

  releaseUnlockReservation(orderId, reservationId) {
    if (!orderId || !reservationId) return;
    const order = this.db.orders.find((o) => o.orderId === orderId);
    if (!order || !Array.isArray(order._pendingReservations)) return;
    order._pendingReservations = order._pendingReservations.filter((r) => r.id !== reservationId);
  }

  async commitUnlockReservation(orderId, reservationId, slug, templateId) {
    this.releaseUnlockReservation(orderId, reservationId);
    await this.attachSlugToOrder(orderId, slug, templateId);
  }

  async createOrder({
    templateId,
    items = null,
    recipientName = 'Someone Special',
    customerName = '',
    customerEmail = '',
    customerPhone = '',
    couponCode = '',
    includePlusPlan = '',
    plusToken = '',
    ownerUserId = ''
  }) {
    this.init();
    const isCartOrder = Array.isArray(items) && items.length > 0;
    if (!templateId && !isCartOrder) {
      throw Object.assign(new Error('Valid templateId or cart items are required.'), { statusCode: 400 });
    }
    if (isCartOrder && items.length > 25) {
      throw Object.assign(new Error('Too many cart items (maximum 25 per order).'), { statusCode: 400 });
    }

    const plusCtx = {
      userId: ownerUserId,
      email: customerEmail,
      phone: customerPhone,
      plusToken,
      includePlusPlan
    };

    const pricing = isCartOrder
      ? this.calculateCartPrice(items, couponCode)
      : this.calculatePrice(templateId, couponCode, plusCtx);
    const plusOrderFields = {
      ownerUserId,
      purchaseType: pricing.purchaseType || 'gift',
      plusPlanId: pricing.plusPlanId || pricing.planId || null,
      includePlusPlan: pricing.appliedPlus?.feeInr ? pricing.plusPlanId : '',
      plusMembershipId: pricing.plusMembershipId || null,
      plusBenefitType: pricing.plusBenefitType || null
    };
    const primaryTemplateId = isCartOrder
      ? (pricing.templateIds[0] || 'cart_bundle')
      : pricing.templateId;
    const coveredTemplates = isCartOrder ? pricing.templateIds : [pricing.templateId];
    const summaryRecipient = isCartOrder
      ? (items.length > 1 ? `${items[0].recipientName || 'Special'} +${items.length - 1} more` : (items[0].recipientName || recipientName))
      : recipientName;
    const receipt = `cs_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    const orderCurrency = (this.config.currency || 'INR').toUpperCase();
    const now = new Date().toISOString();

    if (pricing.isFree) {
      const orderId = `order_free_${crypto.randomBytes(6).toString('hex')}`;
      const paymentId = `pay_free_${crypto.randomBytes(6).toString('hex')}`;
      const templateCounts = isCartOrder
        ? pricing.templateCounts
        : { [primaryTemplateId]: 1 };
      const unlockToken = this.signUnlockToken({
        orderId,
        paymentId,
        ownerUserId,
        templateId: primaryTemplateId,
        templateIds: coveredTemplates,
        templateCounts,
        mode: 'free',
        issuedAt: now
      });

      const orderRecord = {
        orderId,
        paymentId,
        receipt,
        mode: pricing.plusBenefitType ? `plus_${pricing.plusBenefitType}` : (pricing.appliedCoupon ? 'coupon_free' : 'free'),
        templateId: primaryTemplateId,
        templateIds: coveredTemplates,
        templateCounts,
        itemsCount: isCartOrder ? items.length : 1,
        items: isCartOrder ? pricing.items : undefined,
        recipientName: summaryRecipient,
        customerName,
        customerEmail,
        customerPhone,
        ...plusOrderFields,
        baseAmountInr: pricing.baseAmountInr,
        discountInr: pricing.discountInr,
        amountInr: 0,
        amountPaise: 0,
        refundedPaise: 0,
        currency: this.config.currency || 'INR',
        couponCode: pricing.appliedCoupon?.code || null,
        couponRecorded: false,
        status: 'captured',
        createdAt: now,
        paidAt: now
      };
      await this.incrementCouponUseIfNeeded(orderRecord);
      const plusFulfilled = await this.fulfillPlusForOrder(orderRecord);
      this.db.orders.unshift(orderRecord);
      this.addLog('order_free_unlock', `Free unlock issued for ${primaryTemplateId}`, { orderId, couponCode: orderRecord.couponCode });
      await this.persistDb();

      return {
        freeUnlock: true,
        unlockToken,
        plusToken: plusFulfilled.plusToken,
        plusMembership: plusFulfilled.membership ? this.formatMembershipStatus(plusFulfilled.membership) : null,
        order: orderRecord,
        pricing
      };
    }

    if (pricing.finalAmountPaise < 100) {
      throw Object.assign(new Error('Minimum paid Razorpay order amount is 100 paise (₹1).'), { statusCode: 400 });
    }

    const effectiveMode = this.getEffectiveMode();
    if (effectiveMode === 'razorpay_unconfigured' || effectiveMode === 'upi_gateway_unconfigured') {
      throw Object.assign(new Error('Payment gateway credentials are not configured yet. Configure them in .env or Developer Dashboard.'), { statusCode: 401 });
    }

    if (effectiveMode === 'upi_gateway') {
      const { baseUrl, apiKey, apiSecret } = this.getActiveUpiGatewayCredentials();
      const clientOrderId = `cs_${crypto.randomBytes(8).toString('hex')}`;
      const amountRupees = Math.max(1, Number((pricing.finalAmountPaise / 100).toFixed(2)));
      const redirectUrl = `${SERVER_ENV.publicVercelUrl}/?upi_return=1&order_id=${encodeURIComponent(clientOrderId)}`;

      let gwJson;
      try {
        const gwRes = await fetch(`${baseUrl}/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-Api-Key': apiKey,
            'X-Api-Secret': apiSecret
          },
          body: JSON.stringify({
            amount: amountRupees,
            client_order_id: clientOrderId,
            redirect_url: redirectUrl
          }),
          signal: AbortSignal.timeout(12000)
        });
        gwJson = await gwRes.json().catch(() => ({}));
        if (!gwRes.ok || gwJson?.success === false) {
          const upstreamErr = new Error(gwJson?.message || gwJson?.error || `UPI Gateway returned HTTP ${gwRes.status}`);
          upstreamErr.statusCode = gwRes.status >= 400 && gwRes.status < 500 ? gwRes.status : 503;
          throw upstreamErr;
        }
      } catch (err) {
        const msg = err?.message || 'UPI Gateway order creation failed';
        this.addLog('order_error', `UPI Gateway error: ${msg}`);
        await this.persistDb();
        throw Object.assign(new Error(msg), { statusCode: err?.statusCode || 503 });
      }

      const gwData = gwJson.data || gwJson;
      const gatewayOrderId = gwData.order_id || gwData.id || clientOrderId;
      const paymentUrl = gwData.payment_url || '';
      const upiIntent = gwData.upi_intent || '';
      const isTest = Boolean(gwData.test || gwData.environment === 'sandbox');

      const templateCounts = isCartOrder ? pricing.templateCounts : { [primaryTemplateId]: 1 };
      const orderRecord = {
        orderId: clientOrderId,
        gatewayOrderId,
        paymentUrl,
        upiIntent,
        paymentId: null,
        receipt,
        mode: isTest ? 'upi_gateway_sandbox' : 'upi_gateway',
        templateId: primaryTemplateId,
        templateIds: coveredTemplates,
        templateCounts,
        itemsCount: isCartOrder ? items.length : 1,
        items: isCartOrder ? pricing.items : undefined,
        recipientName: summaryRecipient,
        customerName,
        customerEmail,
        customerPhone,
        ...plusOrderFields,
        baseAmountInr: pricing.baseAmountInr,
        discountInr: pricing.discountInr,
        amountInr: pricing.finalAmountInr,
        amountPaise: pricing.finalAmountPaise,
        refundedPaise: 0,
        currency: 'INR',
        couponCode: pricing.appliedCoupon?.code || null,
        status: 'created',
        createdAt: now,
        paidAt: null
      };

      this.db.orders.unshift(orderRecord);
      this.addLog('order_created', `UPI Gateway order ${gatewayOrderId} created (₹${pricing.finalAmountInr})`, {
        orderId: clientOrderId,
        gatewayOrderId,
        templateId: primaryTemplateId,
        itemsCount: orderRecord.itemsCount
      });
      await this.persistDb();

      return {
        freeUnlock: false,
        mode: 'upi_gateway',
        order_id: clientOrderId,
        gateway_order_id: gatewayOrderId,
        paymentUrl,
        upiIntent,
        amount: pricing.finalAmountPaise,
        currency: 'INR',
        order: {
          id: clientOrderId,
          gatewayOrderId,
          amount: pricing.finalAmountPaise,
          currency: 'INR',
          receipt
        },
        record: orderRecord,
        pricing
      };
    }

    if (effectiveMode === 'razorpay') {
      const rzp = this.getRazorpayClient();
      const { keyId } = this.getActiveRazorpayCredentials();
      let rzpOrder;
      try {
        rzpOrder = await rzp.orders.create({
          amount: pricing.finalAmountPaise,
          currency: orderCurrency,
          receipt,
          notes: {
            templateId: primaryTemplateId,
            itemsCount: String(isCartOrder ? items.length : 1),
            recipientName: String(summaryRecipient).slice(0, 80),
            couponCode: pricing.appliedCoupon?.code || ''
          }
        });
      } catch (err) {
        const status = err?.statusCode === 401 ? 401 : 500;
        const msg = err?.error?.description || err?.message || 'Razorpay order creation failed';
        this.addLog('order_error', `Razorpay API error (${status}): ${msg}`);
        await this.persistDb();
        throw Object.assign(new Error(msg), { statusCode: status });
      }

      const templateCounts = isCartOrder ? pricing.templateCounts : { [primaryTemplateId]: 1 };
      const orderRecord = {
        orderId: rzpOrder.id,
        paymentId: null,
        receipt,
        mode: keyId.startsWith('rzp_live_') ? 'razorpay_live' : 'razorpay_test',
        templateId: primaryTemplateId,
        templateIds: coveredTemplates,
        templateCounts,
        itemsCount: isCartOrder ? items.length : 1,
        items: isCartOrder ? pricing.items : undefined,
        recipientName: summaryRecipient,
        customerName,
        customerEmail,
        customerPhone,
        ...plusOrderFields,
        baseAmountInr: pricing.baseAmountInr,
        discountInr: pricing.discountInr,
        amountInr: pricing.finalAmountInr,
        amountPaise: pricing.finalAmountPaise,
        refundedPaise: 0,
        currency: rzpOrder.currency || orderCurrency,
        couponCode: pricing.appliedCoupon?.code || null,
        status: 'created',
        createdAt: now,
        paidAt: null
      };

      this.db.orders.unshift(orderRecord);
      this.addLog('order_created', `Razorpay order ${rzpOrder.id} created (₹${pricing.finalAmountInr})`, {
        orderId: rzpOrder.id,
        templateId: primaryTemplateId,
        itemsCount: orderRecord.itemsCount
      });
      await this.persistDb();

      return {
        freeUnlock: false,
        mode: 'razorpay',
        keyId,
        order_id: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        order: rzpOrder,
        record: orderRecord,
        pricing
      };
    }

    // Sandbox order
    const sbxOrderId = `order_sbx_${crypto.randomBytes(6).toString('hex')}`;
    const templateCounts = isCartOrder ? pricing.templateCounts : { [primaryTemplateId]: 1 };
    const orderRecord = {
      orderId: sbxOrderId,
      paymentId: null,
      receipt,
      mode: 'sandbox',
      templateId: primaryTemplateId,
      templateIds: coveredTemplates,
      templateCounts,
      itemsCount: isCartOrder ? items.length : 1,
      items: isCartOrder ? pricing.items : undefined,
      recipientName: summaryRecipient,
      customerName,
      customerEmail,
      customerPhone,
      ...plusOrderFields,
      baseAmountInr: pricing.baseAmountInr,
      discountInr: pricing.discountInr,
      amountInr: pricing.finalAmountInr,
      amountPaise: pricing.finalAmountPaise,
      refundedPaise: 0,
      currency: this.config.currency || 'INR',
      couponCode: pricing.appliedCoupon?.code || null,
      status: 'created',
      createdAt: now,
      paidAt: null
    };

    this.db.orders.unshift(orderRecord);
    this.addLog('order_created', `Sandbox order ${sbxOrderId} created (₹${pricing.finalAmountInr})`, {
      orderId: sbxOrderId,
      templateId: primaryTemplateId,
      itemsCount: orderRecord.itemsCount
    });
    await this.persistDb();

    return {
      freeUnlock: false,
      mode: 'sandbox',
      keyId: 'rzp_sandbox_demo',
      order_id: sbxOrderId,
      amount: pricing.finalAmountPaise,
      currency: orderRecord.currency,
      order: {
        id: sbxOrderId,
        amount: pricing.finalAmountPaise,
        currency: orderRecord.currency,
        receipt
      },
      record: orderRecord,
      pricing
    };
  }

  async incrementCouponUseIfNeeded(order) {
    if (!order?.couponCode || order.couponRecorded) return;
    const c = (this.config.coupons || []).find((item) => item.code === order.couponCode);
    if (c) {
      c.uses = (c.uses || 0) + 1;
      order.couponRecorded = true;
      await this.persistConfig();
    }
  }

  async updateOrderSitesMeta(order, patch) {
    if (!order) return;
    const slugs = new Set([
      ...(Array.isArray(order.publishedSlugs) ? order.publishedSlugs : []),
      ...(order.slug ? [order.slug] : [])
    ]);
    for (const slug of slugs) {
      await siteRepository.updateSiteMeta(slug, patch);
    }
  }

  async verifyPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature, sandbox = false }) {
    this.init();
    if (!razorpay_order_id) {
      throw Object.assign(new Error('razorpay_order_id is required'), { statusCode: 400 });
    }
    const order = this.db.orders.find((o) => o.orderId === razorpay_order_id);
    if (!order) {
      throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    }

    const coveredTemplates = Array.isArray(order.templateIds) && order.templateIds.length
      ? order.templateIds
      : [order.templateId];

    if (order.status === 'captured' && order.paymentId) {
      const plusFulfilled = await this.fulfillPlusForOrder(order);
      const unlockToken = this.signUnlockToken({
        orderId: order.orderId,
        paymentId: order.paymentId,
        ownerUserId: order.ownerUserId || '',
        templateId: order.templateId,
        templateIds: coveredTemplates,
        mode: order.mode,
        issuedAt: order.paidAt || new Date().toISOString()
      });
      return {
        verified: true,
        order,
        unlockToken,
        plusToken: plusFulfilled.plusToken,
        plusMembership: plusFulfilled.membership ? this.formatMembershipStatus(plusFulfilled.membership) : null
      };
    }

    const now = new Date().toISOString();

    if (order.mode === 'sandbox' || sandbox) {
      if (order.mode !== 'sandbox') {
        throw Object.assign(new Error('Sandbox verification rejected for live Razorpay order'), { statusCode: 400 });
      }
      const payId = razorpay_payment_id || `pay_sbx_${crypto.randomBytes(6).toString('hex')}`;
      order.paymentId = payId;
      order.status = 'captured';
      order.paidAt = now;
    } else {
      if (!razorpay_payment_id || !razorpay_signature) {
        throw Object.assign(new Error('Missing razorpay_payment_id or razorpay_signature'), { statusCode: 400 });
      }
      const { keySecret } = this.getActiveRazorpayCredentials();
      if (!keySecret) {
        throw Object.assign(new Error('Razorpay key secret missing on server'), { statusCode: 500 });
      }
      const expected = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sdkValid = validatePaymentVerification(
        { order_id: razorpay_order_id, payment_id: razorpay_payment_id },
        razorpay_signature,
        keySecret
      );

      if (!sdkValid || !timingSafeHexEqual(expected, razorpay_signature)) {
        order.status = 'failed';
        this.addLog('verify_failed', `Invalid Razorpay signature for ${razorpay_order_id}`, { razorpay_payment_id });
        await this.persistDb();
        throw Object.assign(new Error('Payment signature verification failed'), { statusCode: 400 });
      }

      // Verify exact payment entity with Razorpay API when client credentials exist
      const rzp = this.getRazorpayClient();
      if (rzp) {
        const rzpPayment = await rzp.payments.fetch(razorpay_payment_id);
        if (rzpPayment.order_id && rzpPayment.order_id !== razorpay_order_id) {
          throw Object.assign(new Error('Razorpay payment does not match order'), { statusCode: 400 });
        }
        if (Number(rzpPayment.amount || 0) < Number(order.amountPaise || 0)) {
          throw Object.assign(new Error('Paid amount is less than order total'), { statusCode: 400 });
        }
        if (rzpPayment.status === 'failed') {
          throw Object.assign(new Error('Razorpay payment reported as failed'), { statusCode: 400 });
        }
        order.method = rzpPayment.method || null;
        order.email = rzpPayment.email || order.customerEmail;
        order.contact = rzpPayment.contact || order.customerPhone;
        if (rzpPayment.status === 'authorized') {
          await rzp.payments.capture(razorpay_payment_id, order.amountPaise, order.currency);
        }
      }

      order.paymentId = razorpay_payment_id;
      order.signature = razorpay_signature;
      order.status = 'captured';
      order.paidAt = now;
    }

    await this.incrementCouponUseIfNeeded(order);

    const plusFulfilled = await this.fulfillPlusForOrder(order);

    const unlockToken = this.signUnlockToken({
      orderId: order.orderId,
      paymentId: order.paymentId,
      ownerUserId: order.ownerUserId || '',
      templateId: order.templateId,
      templateIds: coveredTemplates,
      mode: order.mode,
      issuedAt: now
    });

    this.addLog('payment_captured', `Payment ${order.paymentId} captured for ${order.orderId} (₹${order.amountInr})`, {
      orderId: order.orderId,
      paymentId: order.paymentId,
      mode: order.mode
    });
    await this.persistDb();

    return {
      verified: true,
      order,
      unlockToken,
      plusToken: plusFulfilled.plusToken,
      plusMembership: plusFulfilled.membership ? this.formatMembershipStatus(plusFulfilled.membership) : null
    };
  }

  async checkUpiGatewayOrderStatus(orderIdOrGatewayId) {
    this.init();
    const lookup = String(orderIdOrGatewayId || '').trim();
    if (!lookup) {
      throw Object.assign(new Error('orderId is required'), { statusCode: 400 });
    }
    const order = this.db.orders.find((o) => o.orderId === lookup || o.gatewayOrderId === lookup);
    if (!order) {
      throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    }

    const coveredTemplates = Array.isArray(order.templateIds) && order.templateIds.length
      ? order.templateIds
      : [order.templateId];

    if (order.status === 'captured') {
      const plusFulfilled = await this.fulfillPlusForOrder(order);
      const unlockToken = this.signUnlockToken({
        orderId: order.orderId,
        paymentId: order.paymentId || order.gatewayOrderId,
        ownerUserId: order.ownerUserId || '',
        templateId: order.templateId,
        templateIds: coveredTemplates,
        mode: order.mode,
        issuedAt: order.paidAt || new Date().toISOString()
      });
      return {
        paid: true,
        status: 'paid',
        order,
        unlockToken,
        plusToken: plusFulfilled.plusToken,
        plusMembership: plusFulfilled.membership ? this.formatMembershipStatus(plusFulfilled.membership) : null
      };
    }

    const { baseUrl, apiKey, apiSecret } = this.getActiveUpiGatewayCredentials();
    if (!baseUrl || !apiKey || !apiSecret) {
      throw Object.assign(new Error('UPI Gateway credentials not configured'), { statusCode: 500 });
    }

    const remoteId = order.gatewayOrderId || order.orderId;
    const gwRes = await fetch(`${baseUrl}/orders/${encodeURIComponent(remoteId)}`, {
      headers: {
        Accept: 'application/json',
        'X-Api-Key': apiKey,
        'X-Api-Secret': apiSecret
      },
      signal: AbortSignal.timeout(12000)
    });
    const gwJson = await gwRes.json().catch(() => ({}));
    if (!gwRes.ok || gwJson?.success === false) {
      const code = gwRes.status >= 400 && gwRes.status < 500 ? gwRes.status : 503;
      throw Object.assign(new Error(gwJson?.message || gwJson?.error || 'Unable to check UPI order status'), { statusCode: code });
    }

    const gwData = gwJson.data || gwJson;
    const remoteStatus = String(gwData.status || 'pending').toLowerCase();

    if (remoteStatus === 'paid' || remoteStatus === 'captured' || remoteStatus === 'completed') {
      const now = new Date().toISOString();
      order.status = 'captured';
      order.paymentId = gwData.utr || gwData.txn_id || gwData.payment_id || remoteId;
      order.method = 'upi';
      order.paidAt = now;

      await this.incrementCouponUseIfNeeded(order);

      const plusFulfilled = await this.fulfillPlusForOrder(order);

      const unlockToken = this.signUnlockToken({
        orderId: order.orderId,
        paymentId: order.paymentId,
        ownerUserId: order.ownerUserId || '',
        templateId: order.templateId,
        templateIds: coveredTemplates,
        mode: order.mode,
        issuedAt: now
      });

      this.addLog('payment_captured', `UPI Gateway payment ${order.paymentId} captured for ${order.orderId} (₹${order.amountInr})`, {
        orderId: order.orderId,
        gatewayOrderId: remoteId,
        paymentId: order.paymentId
      });
      await this.persistDb();

      return {
        paid: true,
        status: 'paid',
        order,
        unlockToken,
        plusToken: plusFulfilled.plusToken,
        plusMembership: plusFulfilled.membership ? this.formatMembershipStatus(plusFulfilled.membership) : null
      };
    }

    if (remoteStatus === 'expired' || remoteStatus === 'failed') {
      order.status = remoteStatus === 'expired' ? 'failed' : remoteStatus;
      order.errorDescription = `UPI order ${remoteStatus}`;
      await this.persistDb();
    }

    return { paid: false, status: remoteStatus, order };
  }

  async handleWebhook(rawBodyString, signature, meta = {}) {
    this.init();

    if (meta.isUpiGateway || String(signature || '').includes('v1=')) {
      const { webhookSecret } = this.getActiveUpiGatewayCredentials();
      if (!webhookSecret) {
        throw Object.assign(new Error('UPI Gateway webhook secret not configured'), { statusCode: 400 });
      }
      const match = /^t=(\d+),v1=([a-f0-9]{64})$/i.exec(String(signature || '').trim());
      if (!match) {
        this.addLog('webhook_rejected', 'Malformed UPI Gateway X-Signature header');
        await this.persistDb();
        throw Object.assign(new Error('Invalid UPI webhook signature format'), { statusCode: 400 });
      }
      const ts = Number(match[1]);
      if (Math.abs(Math.floor(Date.now() / 1000) - ts) > 300) {
        throw Object.assign(new Error('Stale UPI webhook timestamp'), { statusCode: 400 });
      }
      const expected = crypto.createHmac('sha256', webhookSecret).update(`${ts}.${rawBodyString}`).digest('hex');
      if (!timingSafeHexEqual(expected, match[2].toLowerCase())) {
        this.addLog('webhook_rejected', 'Invalid UPI Gateway webhook HMAC signature');
        await this.persistDb();
        throw Object.assign(new Error('Invalid webhook signature'), { statusCode: 400 });
      }

      let event;
      try {
        event = JSON.parse(rawBodyString || '{}');
      } catch {
        throw Object.assign(new Error('Invalid webhook JSON payload'), { statusCode: 400 });
      }
      const eventId = String(meta.eventId || event.event_id || '');
      const eventName = String(meta.eventName || event.event || 'unknown');
      this.db.processedWebhookEvents = Array.isArray(this.db.processedWebhookEvents) ? this.db.processedWebhookEvents : [];
      if (eventId && this.db.processedWebhookEvents.includes(eventId)) {
        return { ok: true, duplicate: true, event: eventName };
      }
      if (eventId) {
        this.db.processedWebhookEvents.unshift(eventId);
        if (this.db.processedWebhookEvents.length > 500) this.db.processedWebhookEvents.length = 500;
      }

      const payloadData = event.data || event.payload || event;
      const clientOrderId = payloadData.client_order_id || '';
      const gatewayOrderId = payloadData.order_id || '';
      const order = this.db.orders.find((o) =>
        (clientOrderId && o.orderId === clientOrderId) ||
        (gatewayOrderId && (o.gatewayOrderId === gatewayOrderId || o.orderId === gatewayOrderId))
      );

      if (order) {
        if (eventName === 'order.paid' && order.status !== 'captured') {
          order.status = 'captured';
          order.paymentId = payloadData.utr || payloadData.txn_id || order.gatewayOrderId || order.orderId;
          order.method = 'upi';
          order.paidAt = order.paidAt || new Date().toISOString();
          await this.incrementCouponUseIfNeeded(order);
          await this.fulfillPlusForOrder(order);
        } else if ((eventName === 'order.expired' || eventName === 'order.failed') && order.status !== 'captured') {
          order.status = 'failed';
          order.errorDescription = `UPI webhook ${eventName}`;
        }
      }

      this.addLog('webhook_received', `UPI Webhook ${eventName}`, {
        eventId: eventId || null,
        orderId: order?.orderId || gatewayOrderId || null
      });
      await this.persistDb();
      return { ok: true, event: eventName };
    }

    const { webhookSecret } = this.getActiveRazorpayCredentials();
    if (!webhookSecret) {
      throw Object.assign(new Error('Webhook secret not configured'), { statusCode: 400 });
    }
    const valid = validateWebhookSignature(rawBodyString, signature, webhookSecret);
    if (!valid) {
      this.addLog('webhook_rejected', 'Invalid Razorpay webhook signature');
      await this.persistDb();
      throw Object.assign(new Error('Invalid webhook signature'), { statusCode: 400 });
    }

    let event;
    try {
      event = JSON.parse(rawBodyString || '{}');
    } catch {
      throw Object.assign(new Error('Invalid webhook JSON payload'), { statusCode: 400 });
    }
    const eventName = event.event || 'unknown';
    const paymentEntity = event.payload?.payment?.entity;
    const refundEntity = event.payload?.refund?.entity;
    const rzpEventKey = String(
      meta.eventId ||
      event.id ||
      `rzp:${eventName}:${refundEntity?.id || paymentEntity?.id || ''}:${event.created_at || ''}`
    );
    this.db.processedWebhookEvents = Array.isArray(this.db.processedWebhookEvents) ? this.db.processedWebhookEvents : [];
    if (rzpEventKey && this.db.processedWebhookEvents.includes(rzpEventKey)) {
      return { ok: true, duplicate: true, event: eventName };
    }
    if (rzpEventKey) {
      this.db.processedWebhookEvents.unshift(rzpEventKey);
      if (this.db.processedWebhookEvents.length > 500) this.db.processedWebhookEvents.length = 500;
    }

    if (paymentEntity?.order_id) {
      const order = this.db.orders.find((o) => o.orderId === paymentEntity.order_id);
      if (order) {
        order.paymentId = paymentEntity.id || order.paymentId;
        order.method = paymentEntity.method || order.method;
        if (eventName === 'payment.captured') {
          order.status = 'captured';
          order.paidAt = order.paidAt || new Date().toISOString();
          await this.incrementCouponUseIfNeeded(order);
          await this.fulfillPlusForOrder(order);
        } else if (eventName === 'payment.failed') {
          order.status = 'failed';
          order.errorDescription = paymentEntity.error_description || 'Payment failed';
        }
      }
    }

    if (refundEntity?.payment_id) {
      const order = this.db.orders.find((o) => o.paymentId === refundEntity.payment_id);
      if (order) {
        order.refundedPaise = (order.refundedPaise || 0) + Number(refundEntity.amount || 0);
        order.status = order.refundedPaise >= order.amountPaise ? 'refunded' : 'partial_refund';
        if (order.status === 'refunded') {
          await this.updateOrderSitesMeta(order, { paymentStatus: 'refunded', accessRevoked: true });
        }
      }
    }

    this.addLog('webhook_received', `Webhook ${eventName}`, {
      paymentId: paymentEntity?.id || refundEntity?.payment_id || null
    });
    await this.persistDb();
    return { ok: true, event: eventName };
  }

  async recordPaymentFailure({ orderId, paymentId, code, description, reason }) {
    this.init();
    if (orderId) {
      const order = this.db.orders.find((o) => o.orderId === orderId);
      if (order && order.status !== 'captured') {
        order.status = 'failed';
        order.paymentId = paymentId || order.paymentId;
        order.errorDescription = description || reason || code || 'Payment failed';
      }
    }
    this.addLog('payment_failed', `Payment failed for ${orderId || 'order'}: ${description || reason || 'Unknown error'}`, {
      orderId,
      paymentId,
      code
    });
    await this.persistDb();
    return { recorded: true };
  }

  async attachSlugToOrder(orderId, slug, templateId = null) {
    this.init();
    if (!orderId || !slug) return;
    const order = this.db.orders.find((o) => o.orderId === orderId);
    if (order) {
      order.slug = slug;
      order.publishedSlugs = Array.isArray(order.publishedSlugs) ? order.publishedSlugs : [];
      if (!order.publishedSlugs.includes(slug)) {
        order.publishedSlugs.push(slug);
        if (templateId) {
          const canonical = resolveTemplateId(templateId, templateId);
          order.publishedByTemplate = order.publishedByTemplate || {};
          order.publishedByTemplate[canonical] = Number(order.publishedByTemplate[canonical] || 0) + 1;
        }
      }
      await this.persistDb();
    }
  }

  // ============================================================================
  // Developer / Admin Authentication & Controls
  // ============================================================================

  authenticateAdmin(passcode) {
    this.init();
    const rawPasscode = String(passcode ?? '');
    if (!rawPasscode.trim()) return null;
    const candidateHash = sha256Hex(rawPasscode);
    const validStored = this.config.adminPasscodeHash
      ? timingSafeHexEqual(candidateHash, this.config.adminPasscodeHash)
      : false;
    const validEnv = (!this.config.adminPasscodeRotated && SERVER_ENV.hasExplicitDevAdminKey)
      ? timingSafeHexEqual(candidateHash, sha256Hex(SERVER_ENV.devAdminKey))
      : false;
    if (!validStored && !validEnv) {
      this.addLog('admin_auth_failed', 'Invalid developer dashboard login attempt');
      this.persistDb().catch(() => {});
      return null;
    }

    const exp = Date.now() + 24 * 60 * 60 * 1000;
    const payload = Buffer.from(JSON.stringify({ role: 'developer', exp }), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.config.adminTokenSecret)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  verifyAdminToken(token) {
    this.init();
    if (!token || typeof token !== 'string' || !token.includes('.')) return false;
    const [payload, sig] = token.split('.');
    const expected = crypto
      .createHmac('sha256', this.config.adminTokenSecret)
      .update(payload)
      .digest('base64url');
    if (!timingSafeHexEqual(sig, expected)) return false;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      return parsed.role === 'developer' && Number(parsed.exp) > Date.now();
    } catch {
      return false;
    }
  }

  getAdminDashboardState() {
    this.init();
    const orders = this.db.orders;
    const capturedOrders = orders.filter((o) => o.status === 'captured' || o.status === 'partial_refund');
    const grossPaise = capturedOrders.reduce((acc, o) => acc + Number(o.amountPaise || 0), 0);
    const refundedPaise = orders.reduce((acc, o) => acc + Number(o.refundedPaise || 0), 0);
    const livePaise = capturedOrders
      .filter((o) => o.mode === 'razorpay_live' || o.mode === 'upi_gateway')
      .reduce((acc, o) => acc + Number(o.amountPaise || 0), 0);

    const { keyId, keySecret, webhookSecret } = this.getActiveRazorpayCredentials();
    const upiCreds = this.getActiveUpiGatewayCredentials();

    return {
      stats: {
        grossRevenueInr: Math.round(grossPaise / 100),
        netRevenueInr: Math.max(0, Math.round((grossPaise - refundedPaise) / 100)),
        refundedInr: Math.round(refundedPaise / 100),
        liveRevenueInr: Math.round(livePaise / 100),
        totalOrders: orders.length,
        capturedCount: capturedOrders.length,
        failedCount: orders.filter((o) => o.status === 'failed').length,
        refundedCount: orders.filter((o) => o.status === 'refunded' || o.status === 'partial_refund').length,
        plusActiveCount: (this.db.plusMemberships || []).filter((m) => m.status === 'active' && new Date(m.expiresAt).getTime() > Date.now()).length,
        plusRevenueInr: (this.db.plusMemberships || []).reduce((acc, m) => acc + Number(m.amountPaidInr || 0), 0),
        totalSites: siteRepository.getCount(),
        effectiveMode: this.getEffectiveMode()
      },
      plusMemberships: (this.db.plusMemberships || []).slice(0, 100),
      analytics: this.computeGatewayAnalytics(),
      config: {
        paywallEnabled: Boolean(this.config.paywallEnabled),
        mode: this.config.mode,
        allowSandboxFallback: Boolean(this.config.allowSandboxFallback),
        currency: this.config.currency,
        defaultPriceInr: Number(this.config.defaultPriceInr),
        mrpMultiplier: Number(this.config.mrpMultiplier || 2.5),
        bundleDiscountPercent: Number(this.config.bundleDiscountPercent ?? 15),
        freeTemplates: this.config.freeTemplates || [],
        templatePrices: this.config.templatePrices || {},
        razorpay: {
          hasKeyId: Boolean(keyId),
          keyIdMasked: keyId ? '••••••••••••' : '',
          hasKeySecret: Boolean(keySecret),
          keySecretMasked: keySecret ? '••••••••••••' : '',
          hasWebhookSecret: Boolean(webhookSecret),
          webhookSecretMasked: webhookSecret ? '••••••••••••' : ''
        },
        upiGateway: {
          baseUrl: upiCreds.baseUrl,
          hasApiKey: Boolean(upiCreds.apiKey),
          apiKeyMasked: upiCreds.apiKey ? '••••••••••••' : '',
          hasApiSecret: Boolean(upiCreds.apiSecret),
          apiSecretMasked: upiCreds.apiSecret ? '••••••••••••' : '',
          hasWebhookSecret: Boolean(upiCreds.webhookSecret),
          webhookSecretMasked: upiCreds.webhookSecret ? '••••••••••••' : ''
        },
        auth: {
          googleClientId: userAuthService.getGoogleClientId()
        },
        updatedAt: this.config.updatedAt
      },
      coupons: this.config.coupons || [],
      orders: orders.slice(0, 200),
      sites: siteRepository.listSitesMeta(),
      logs: this.db.logs.slice(0, 100)
    };
  }

  async updateConfig(patch = {}) {
    this.init();
    if (typeof patch.paywallEnabled === 'boolean') {
      this.config.paywallEnabled = patch.paywallEnabled;
    }
    if (patch.mode === 'upi_gateway' || patch.mode === 'razorpay' || patch.mode === 'sandbox') {
      this.config.mode = patch.mode;
    }
    if (typeof patch.allowSandboxFallback === 'boolean') {
      this.config.allowSandboxFallback = patch.allowSandboxFallback;
    }
    if (patch.currency) {
      this.config.currency = String(patch.currency).toUpperCase().slice(0, 6);
    }
    if (patch.defaultPriceInr !== undefined) {
      const val = Number(patch.defaultPriceInr);
      if (Number.isFinite(val) && val >= 0) this.config.defaultPriceInr = Math.round(val);
    }
    if (patch.bundleDiscountPercent !== undefined) {
      const b = Number(patch.bundleDiscountPercent);
      if (Number.isFinite(b) && b >= 0 && b <= 80) this.config.bundleDiscountPercent = Math.round(b);
    }
    if (Array.isArray(patch.freeTemplates)) {
      this.config.freeTemplates = patch.freeTemplates.map((t) => String(t).trim()).filter(Boolean);
    }
    if (patch.templatePrices && typeof patch.templatePrices === 'object') {
      const cleaned = {};
      for (const [k, v] of Object.entries(patch.templatePrices)) {
        const n = Number(v);
        if (Number.isFinite(n) && n >= 0) cleaned[k] = Math.round(n);
      }
      this.config.templatePrices = { ...this.config.templatePrices, ...cleaned };
    }
    if (patch.razorpay && typeof patch.razorpay === 'object') {
      if (typeof patch.razorpay.keyId === 'string' && patch.razorpay.keyId.trim() && !patch.razorpay.keyId.includes('•')) {
        this.config.razorpay.keyId = patch.razorpay.keyId.trim();
      }
      if (typeof patch.razorpay.keySecret === 'string' && patch.razorpay.keySecret.trim() && !patch.razorpay.keySecret.includes('•')) {
        this.config.razorpay.keySecret = patch.razorpay.keySecret.trim();
      }
      if (typeof patch.razorpay.webhookSecret === 'string' && patch.razorpay.webhookSecret.trim() && !patch.razorpay.webhookSecret.includes('•')) {
        this.config.razorpay.webhookSecret = patch.razorpay.webhookSecret.trim();
      }
    }
    if (patch.upiGateway && typeof patch.upiGateway === 'object') {
      this.config.upiGateway = this.config.upiGateway || {};
      if (typeof patch.upiGateway.baseUrl === 'string' && patch.upiGateway.baseUrl.trim()) {
        this.config.upiGateway.baseUrl = patch.upiGateway.baseUrl.trim().replace(/\/+$/, '');
      }
      if (typeof patch.upiGateway.apiKey === 'string' && patch.upiGateway.apiKey.trim() && !patch.upiGateway.apiKey.includes('•')) {
        this.config.upiGateway.apiKey = patch.upiGateway.apiKey.trim();
      }
      if (typeof patch.upiGateway.apiSecret === 'string' && patch.upiGateway.apiSecret.trim() && !patch.upiGateway.apiSecret.includes('•')) {
        this.config.upiGateway.apiSecret = patch.upiGateway.apiSecret.trim();
      }
      if (typeof patch.upiGateway.webhookSecret === 'string' && patch.upiGateway.webhookSecret.trim() && !patch.upiGateway.webhookSecret.includes('•')) {
        this.config.upiGateway.webhookSecret = patch.upiGateway.webhookSecret.trim();
      }
    }
    if (typeof patch.newAdminPasscode === 'string' && patch.newAdminPasscode.trim().length >= 6) {
      this.config.adminPasscodeHash = sha256Hex(patch.newAdminPasscode.trim());
      this.config.adminPasscodeRotated = true;
    }
    if (patch.auth && typeof patch.auth === 'object' && typeof patch.auth.googleClientId === 'string') {
      await userAuthService.setGoogleClientId(patch.auth.googleClientId);
    }

    this.addLog('admin_config_updated', 'Developer updated payment gateway configuration', {
      paywallEnabled: this.config.paywallEnabled,
      mode: this.config.mode,
      defaultPriceInr: this.config.defaultPriceInr
    });
    await this.persistConfig();
    await this.persistDb();
    return this.getAdminDashboardState();
  }

  async upsertCoupon(couponInput) {
    this.init();
    const code = String(couponInput?.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code) throw Object.assign(new Error('Coupon code is required'), { statusCode: 400 });
    const type = couponInput.type === 'flat' ? 'flat' : 'percent';
    const value = Math.max(1, Number(couponInput.value || 0));
    const maxUses = Math.max(0, Number(couponInput.maxUses ?? 100));
    const active = couponInput.active !== false;
    const note = String(couponInput.note || '').slice(0, 80);

    const existingIdx = this.config.coupons.findIndex((c) => c.code === code);
    const next = {
      code,
      type,
      value: type === 'percent' ? Math.min(100, value) : value,
      maxUses,
      uses: existingIdx >= 0 ? (this.config.coupons[existingIdx].uses || 0) : 0,
      active,
      note
    };

    if (existingIdx >= 0) this.config.coupons[existingIdx] = next;
    else this.config.coupons.unshift(next);

    this.addLog('coupon_saved', `Coupon ${code} saved (${type} ${value})`, next);
    await this.persistConfig();
    await this.persistDb();
    return this.config.coupons;
  }

  async deleteCoupon(code) {
    this.init();
    const target = String(code || '').trim().toUpperCase();
    this.config.coupons = this.config.coupons.filter((c) => c.code !== target);
    this.addLog('coupon_deleted', `Coupon ${target} deleted`);
    await this.persistConfig();
    await this.persistDb();
    return this.config.coupons;
  }

  computeGatewayAnalytics() {
    this.init();
    const orders = this.db.orders || [];
    const logs = this.db.logs || [];
    const effectiveMode = this.getEffectiveMode();
    const rzpCreds = this.getActiveRazorpayCredentials();
    const upiCreds = this.getActiveUpiGatewayCredentials();

    const configuredMap = {
      upi_gateway: Boolean(upiCreds.baseUrl && upiCreds.apiKey && upiCreds.apiSecret),
      razorpay: Boolean(rzpCreds.keyId && rzpCreds.keySecret),
      sandbox: true,
      free: true
    };

    const gatewayMap = new Map();
    for (const def of GATEWAY_DEFINITIONS) {
      gatewayMap.set(def.id, {
        id: def.id,
        label: def.label,
        configured: configuredMap[def.id],
        isActive: effectiveMode === def.id,
        totalOrders: 0,
        capturedOrders: 0,
        pendingOrders: 0,
        failedOrders: 0,
        refundedOrders: 0,
        revokedOrders: 0,
        liveOrders: 0,
        sandboxOrders: 0,
        grossPaise: 0,
        refundedPaise: 0,
        discountInr: 0,
        lastOrderAt: null,
        lastCapturedAt: null
      });
    }

    const statusBreakdown = {
      captured: 0,
      created: 0,
      authorized: 0,
      failed: 0,
      refunded: 0,
      partial_refund: 0,
      revoked: 0
    };

    const templateMap = new Map();
    const dailyMap = new Map();
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      dailyMap.set(iso, {
        date: iso,
        label: d.toLocaleDateString('en-IN', { month: 'short', day: '2-digit' }),
        totalOrders: 0,
        capturedOrders: 0,
        revenueInr: 0,
        byGateway: {
          upi_gateway: { orders: 0, captured: 0, revenueInr: 0 },
          razorpay: { orders: 0, captured: 0, revenueInr: 0 },
          sandbox: { orders: 0, captured: 0, revenueInr: 0 },
          free: { orders: 0, captured: 0, revenueInr: 0 }
        }
      });
    }

    let totalCapturedCount = 0;
    let totalGrossPaise = 0;
    let couponOrdersCount = 0;
    let totalDiscountInr = 0;
    let bundleOrdersCount = 0;

    for (const order of orders) {
      const family = normalizeGatewayFamily(order.mode);
      const bucket = gatewayMap.get(family);
      const st = String(order.status || 'created');
      const isCaptured = st === 'captured' || st === 'partial_refund';
      const isPending = st === 'created' || st === 'authorized';
      const isRefunded = st === 'refunded' || st === 'partial_refund';
      const amountPaise = Number(order.amountPaise || 0);
      const refundedPaise = Number(order.refundedPaise || 0);
      const amountInr = Math.round(amountPaise / 100);

      if (Object.prototype.hasOwnProperty.call(statusBreakdown, st)) {
        statusBreakdown[st] += 1;
      }

      bucket.totalOrders += 1;
      if (order.mode === 'upi_gateway' || order.mode === 'razorpay_live') {
        bucket.liveOrders += 1;
      } else {
        bucket.sandboxOrders += 1;
      }

      if (isCaptured) {
        bucket.capturedOrders += 1;
        bucket.grossPaise += amountPaise;
        bucket.discountInr += Number(order.discountInr || 0);
        totalCapturedCount += 1;
        totalGrossPaise += amountPaise;
        if (order.couponCode) {
          couponOrdersCount += 1;
          totalDiscountInr += Number(order.discountInr || 0);
        }
        if (Number(order.itemsCount || 1) >= 2) {
          bundleOrdersCount += 1;
        }
        if (order.paidAt && (!bucket.lastCapturedAt || order.paidAt > bucket.lastCapturedAt)) {
          bucket.lastCapturedAt = order.paidAt;
        }
      }
      if (isPending) bucket.pendingOrders += 1;
      if (st === 'failed') bucket.failedOrders += 1;
      if (isRefunded) bucket.refundedOrders += 1;
      if (st === 'revoked') bucket.revokedOrders += 1;
      bucket.refundedPaise += refundedPaise;

      if (order.createdAt && (!bucket.lastOrderAt || order.createdAt > bucket.lastOrderAt)) {
        bucket.lastOrderAt = order.createdAt;
      }

      const dayKey = String(order.createdAt || '').slice(0, 10);
      const dayRow = dailyMap.get(dayKey);
      if (dayRow) {
        dayRow.totalOrders += 1;
        dayRow.byGateway[family].orders += 1;
        if (isCaptured) {
          dayRow.capturedOrders += 1;
          dayRow.revenueInr += amountInr;
          dayRow.byGateway[family].captured += 1;
          dayRow.byGateway[family].revenueInr += amountInr;
        }
      }

      const tmplId = String(order.templateId || 'unknown');
      const tmpl = templateMap.get(tmplId) || { templateId: tmplId, orders: 0, captured: 0, revenuePaise: 0 };
      tmpl.orders += 1;
      if (isCaptured) {
        tmpl.captured += 1;
        tmpl.revenuePaise += amountPaise;
      }
      templateMap.set(tmplId, tmpl);
    }

    const totalGrossInr = Math.round(totalGrossPaise / 100);
    const gateways = Array.from(gatewayMap.values()).map((g) => {
      const grossRevenueInr = Math.round(g.grossPaise / 100);
      const refundedInr = Math.round(g.refundedPaise / 100);
      return {
        id: g.id,
        label: g.label,
        configured: g.configured,
        isActive: g.isActive,
        totalOrders: g.totalOrders,
        capturedOrders: g.capturedOrders,
        pendingOrders: g.pendingOrders,
        failedOrders: g.failedOrders,
        refundedOrders: g.refundedOrders,
        revokedOrders: g.revokedOrders,
        liveOrders: g.liveOrders,
        sandboxOrders: g.sandboxOrders,
        conversionRate: g.totalOrders > 0 ? Math.round((g.capturedOrders / g.totalOrders) * 1000) / 10 : 0,
        avgOrderValueInr: g.capturedOrders > 0 ? Math.round(grossRevenueInr / g.capturedOrders) : 0,
        grossRevenueInr,
        refundedInr,
        netRevenueInr: Math.max(0, Math.round((g.grossPaise - g.refundedPaise) / 100)),
        discountGivenInr: g.discountInr,
        revenueSharePercent: totalGrossInr > 0 ? Math.round((grossRevenueInr / totalGrossInr) * 1000) / 10 : 0,
        lastOrderAt: g.lastOrderAt,
        lastCapturedAt: g.lastCapturedAt
      };
    });

    const topTemplates = Array.from(templateMap.values())
      .map((t) => {
        const revenueInr = Math.round(t.revenuePaise / 100);
        return {
          templateId: t.templateId,
          orders: t.orders,
          captured: t.captured,
          revenueInr,
          sharePercent: totalGrossInr > 0 ? Math.round((revenueInr / totalGrossInr) * 1000) / 10 : 0
        };
      })
      .sort((a, b) => b.revenueInr - a.revenueInr || b.orders - a.orders)
      .slice(0, 8);

    const cutoff24h = Date.now() - 24 * 60 * 60 * 1000;
    const errorTypes = new Set(['order_error', 'verify_failed', 'payment_failed', 'webhook_rejected']);
    let webhookReceived = 0;
    let webhookRejected = 0;
    let orderErrors = 0;
    let verifyFailed = 0;
    let paymentFailed = 0;
    let last24hErrors = 0;
    const recentErrors = [];

    for (const log of logs) {
      if (log.type === 'webhook_received' || log.type === 'webhook_processed') webhookReceived += 1;
      if (log.type === 'webhook_rejected') webhookRejected += 1;
      if (log.type === 'order_error') orderErrors += 1;
      if (log.type === 'verify_failed') verifyFailed += 1;
      if (log.type === 'payment_failed') paymentFailed += 1;
      if (errorTypes.has(log.type)) {
        const ts = Date.parse(log.at || '');
        if (Number.isFinite(ts) && ts >= cutoff24h) last24hErrors += 1;
        if (recentErrors.length < 8) {
          recentErrors.push({ at: log.at, type: log.type, message: log.message });
        }
      }
    }

    return {
      gateways,
      dailySeries: Array.from(dailyMap.values()),
      statusBreakdown,
      topTemplates,
      reliability: {
        webhookReceived,
        webhookRejected,
        orderErrors,
        verifyFailed,
        paymentFailed,
        last24hErrors,
        recentErrors
      },
      funnel: getFunnelCounts(),
      summary: {
        overallConversionRate: orders.length > 0 ? Math.round((totalCapturedCount / orders.length) * 1000) / 10 : 0,
        avgOrderValueInr: totalCapturedCount > 0 ? Math.round(totalGrossInr / totalCapturedCount) : 0,
        couponOrdersCount,
        totalDiscountInr,
        bundleOrdersCount
      }
    };
  }

  async probeGatewaysHealth() {
    this.init();
    const effectiveMode = this.getEffectiveMode();
    const upiCreds = this.getActiveUpiGatewayCredentials();
    const rzpCreds = this.getActiveRazorpayCredentials();
    const results = {};

    const probeUpi = async () => {
      if (!upiCreds.baseUrl || !upiCreds.apiKey || !upiCreds.apiSecret) {
        return { id: 'upi_gateway', configured: false, active: effectiveMode === 'upi_gateway', status: 'unconfigured', latencyMs: null, message: 'API credentials not configured' };
      }
      const started = Date.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      try {
        const res = await fetch(`${upiCreds.baseUrl}/orders/__healthcheck__`, {
          headers: {
            Accept: 'application/json',
            'X-Api-Key': upiCreds.apiKey,
            'X-Api-Secret': upiCreds.apiSecret
          },
          signal: ctrl.signal
        });
        const latencyMs = Date.now() - started;
        const json = await res.json().catch(() => ({}));
        if (res.status === 401 || res.status === 403) {
          return { id: 'upi_gateway', configured: true, active: effectiveMode === 'upi_gateway', status: 'auth_error', httpStatus: res.status, latencyMs, message: json?.message || 'Invalid API key/secret' };
        }
        const ok = res.ok || res.status === 404;
        const recentAccountHint = (this.db.logs || []).slice(0, 15).find((l) => l.type === 'order_error' && String(l.message).includes('Live payment account'));
        return {
          id: 'upi_gateway',
          configured: true,
          active: effectiveMode === 'upi_gateway',
          status: ok ? 'healthy' : 'degraded',
          httpStatus: res.status,
          latencyMs,
          keyMode: upiCreds.apiKey.startsWith('test_') ? 'sandbox' : 'live',
          message: ok
            ? (recentAccountHint ? 'API auth OK · Warning: Add active Live payment account in gateway dashboard' : 'API auth OK & reachable')
            : (json?.message || `HTTP ${res.status}`)
        };
      } catch (err) {
        return {
          id: 'upi_gateway',
          configured: true,
          active: effectiveMode === 'upi_gateway',
          status: 'unreachable',
          latencyMs: Date.now() - started,
          message: err?.name === 'AbortError' ? 'Timed out (>5s)' : (err?.message || 'Connection failed')
        };
      } finally {
        clearTimeout(timer);
      }
    };

    const probeRazorpay = async () => {
      if (!rzpCreds.keyId || !rzpCreds.keySecret) {
        return { id: 'razorpay', configured: false, active: effectiveMode === 'razorpay', status: 'unconfigured', latencyMs: null, message: 'Razorpay credentials not set' };
      }
      const started = Date.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      try {
        const auth = Buffer.from(`${rzpCreds.keyId}:${rzpCreds.keySecret}`).toString('base64');
        const res = await fetch('https://api.razorpay.com/v1/orders?count=1', {
          headers: { Authorization: `Basic ${auth}` },
          signal: ctrl.signal
        });
        const latencyMs = Date.now() - started;
        if (res.status === 401 || res.status === 403) {
          return { id: 'razorpay', configured: true, active: effectiveMode === 'razorpay', status: 'auth_error', httpStatus: res.status, latencyMs, message: 'Invalid Razorpay key or secret' };
        }
        return {
          id: 'razorpay',
          configured: true,
          active: effectiveMode === 'razorpay',
          status: res.ok ? 'healthy' : 'degraded',
          httpStatus: res.status,
          latencyMs,
          keyMode: rzpCreds.keyId.startsWith('rzp_live_') ? 'live' : 'test',
          message: res.ok ? 'Razorpay API reachable & auth OK' : `HTTP ${res.status}`
        };
      } catch (err) {
        return {
          id: 'razorpay',
          configured: true,
          active: effectiveMode === 'razorpay',
          status: 'unreachable',
          latencyMs: Date.now() - started,
          message: err?.name === 'AbortError' ? 'Timed out (>5s)' : (err?.message || 'Connection failed')
        };
      } finally {
        clearTimeout(timer);
      }
    };

    const [upiRes, rzpRes] = await Promise.all([probeUpi(), probeRazorpay()]);
    results.upi_gateway = upiRes;
    results.razorpay = rzpRes;
    results.sandbox = {
      id: 'sandbox',
      configured: true,
      active: effectiveMode === 'sandbox',
      status: 'healthy',
      latencyMs: 0,
      keyMode: 'sandbox',
      message: 'In-memory demo checkout active'
    };

    return {
      checkedAt: new Date().toISOString(),
      gateways: results
    };
  }

  async syncPaymentWithRazorpay(orderId) {
    this.init();
    const order = this.db.orders.find((o) => o.orderId === orderId);
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    if (String(order.mode || '').startsWith('upi_gateway')) {
      const checked = await this.checkUpiGatewayOrderStatus(orderId);
      return checked.order;
    }
    const rzp = this.getRazorpayClient();
    if (!rzp) throw Object.assign(new Error('Razorpay credentials are not configured'), { statusCode: 400 });

    if (order.paymentId && order.paymentId.startsWith('pay_') && !order.paymentId.startsWith('pay_sbx_')) {
      const p = await rzp.payments.fetch(order.paymentId);
      order.status = p.status === 'refunded' ? 'refunded' : (p.status === 'captured' ? 'captured' : p.status);
      order.method = p.method || order.method;
      order.refundedPaise = p.amount_refunded || order.refundedPaise;
      if (order.status === 'captured') {
        order.paidAt = order.paidAt || new Date().toISOString();
        await this.incrementCouponUseIfNeeded(order);
        await this.fulfillPlusForOrder(order);
      } else if (order.status === 'refunded') {
        await this.updateOrderSitesMeta(order, { paymentStatus: 'refunded', accessRevoked: true });
      }
      this.addLog('razorpay_sync', `Synced payment ${order.paymentId} -> ${p.status}`);
      await this.persistDb();
      return order;
    }

    const rzpPayments = await rzp.orders.fetchPayments(order.orderId);
    const items = rzpPayments?.items || [];
    const latest = items.find((p) => p.status === 'captured') || items[0];
    if (latest) {
      order.paymentId = latest.id;
      order.status = latest.status;
      order.method = latest.method || order.method;
      order.refundedPaise = latest.amount_refunded || 0;
      if (latest.status === 'captured') {
        order.paidAt = order.paidAt || new Date().toISOString();
        await this.incrementCouponUseIfNeeded(order);
        await this.fulfillPlusForOrder(order);
      }
      this.addLog('razorpay_sync', `Synced order ${order.orderId} -> ${latest.status}`);
      await this.persistDb();
    }
    return order;
  }

  async capturePayment(orderId) {
    this.init();
    const order = this.db.orders.find((o) => o.orderId === orderId);
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    if (order.mode === 'sandbox') {
      order.status = 'captured';
      order.paidAt = order.paidAt || new Date().toISOString();
      order.paymentId = order.paymentId || `pay_sbx_${crypto.randomBytes(6).toString('hex')}`;
      await this.incrementCouponUseIfNeeded(order);
      await this.fulfillPlusForOrder(order);
      this.addLog('admin_capture', `Sandbox payment captured for ${orderId}`);
      await this.persistDb();
      return order;
    }
    const rzp = this.getRazorpayClient();
    if (!rzp || !order.paymentId) throw Object.assign(new Error('Razorpay client or paymentId unavailable'), { statusCode: 400 });
    const captured = await rzp.payments.capture(order.paymentId, order.amountPaise, order.currency || 'INR');
    order.status = captured.status || 'captured';
    order.paidAt = order.paidAt || new Date().toISOString();
    await this.incrementCouponUseIfNeeded(order);
    await this.fulfillPlusForOrder(order);
    this.addLog('razorpay_capture', `Captured ${order.paymentId} via Razorpay API`);
    await this.persistDb();
    return order;
  }

  async refundPayment(orderId, amountInr = null, reason = 'Developer dashboard refund') {
    this.init();
    const order = this.db.orders.find((o) => o.orderId === orderId);
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    const remainingPaise = Math.max(0, Number(order.amountPaise || 0) - Number(order.refundedPaise || 0));
    if (remainingPaise <= 0) throw Object.assign(new Error('Nothing left to refund'), { statusCode: 400 });

    const refundPaise = amountInr !== null && Number(amountInr) > 0
      ? Math.min(remainingPaise, Math.round(Number(amountInr) * 100))
      : remainingPaise;

    if (order.mode === 'sandbox' || order.mode === 'free' || order.mode === 'coupon_free' || String(order.mode || '').startsWith('plus_')) {
      order.refundedPaise = (order.refundedPaise || 0) + refundPaise;
      order.status = order.refundedPaise >= order.amountPaise ? 'refunded' : 'partial_refund';
      order.refundNote = reason;
      if (order.status === 'refunded') {
        await this.updateOrderSitesMeta(order, { paymentStatus: 'refunded', accessRevoked: true });
      }
      this.addLog('admin_refund', `Refunded ₹${Math.round(refundPaise / 100)} for ${orderId} (${order.mode})`, { reason });
      await this.persistDb();
      return order;
    }

    if (String(order.mode || '').startsWith('upi_gateway')) {
      throw Object.assign(
        new Error('UPI Gateway does not support automated refunds via API. Use Manual Override -> Revoke after refunding manually.'),
        { statusCode: 400 }
      );
    }

    const rzp = this.getRazorpayClient();
    if (!rzp || !order.paymentId) throw Object.assign(new Error('Razorpay client or paymentId unavailable'), { statusCode: 400 });
    const refundRes = await rzp.payments.refund(order.paymentId, {
      amount: refundPaise,
      notes: { reason }
    });
    order.refundedPaise = (order.refundedPaise || 0) + Number(refundRes.amount || refundPaise);
    order.status = order.refundedPaise >= order.amountPaise ? 'refunded' : 'partial_refund';
    order.refundId = refundRes.id;
    order.refundNote = reason;
    if (order.status === 'refunded') {
      await this.updateOrderSitesMeta(order, { paymentStatus: 'refunded', accessRevoked: true });
    }
    this.addLog('razorpay_refund', `Razorpay refund ${refundRes.id} (₹${Math.round(refundPaise / 100)}) for ${order.paymentId}`, { reason });
    await this.persistDb();
    return order;
  }

  async manualOverrideOrder(orderId, action) {
    this.init();
    const order = this.db.orders.find((o) => o.orderId === orderId);
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    if (action === 'mark_paid') {
      order.status = 'captured';
      order.paidAt = order.paidAt || new Date().toISOString();
      await this.incrementCouponUseIfNeeded(order);
      await this.fulfillPlusForOrder(order);
      await this.updateOrderSitesMeta(order, { paymentStatus: 'paid', accessRevoked: false });
    } else if (action === 'revoke') {
      order.status = 'revoked';
      await this.updateOrderSitesMeta(order, { paymentStatus: 'revoked', accessRevoked: true });
    } else {
      throw Object.assign(new Error('Unknown override action'), { statusCode: 400 });
    }
    this.addLog('admin_override', `Manual override ${action} on ${orderId}`);
    await this.persistDb();
    return order;
  }

  async flush() {
    await this.writeQueue;
  }
}

export const paymentService = new PaymentService();
