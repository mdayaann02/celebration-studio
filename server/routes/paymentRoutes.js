/**
 * @file server/routes/paymentRoutes.js
 * @description Public Razorpay checkout, price quote, order creation, signature verification, and webhook routes.
 */

import { Router } from 'express';
import { paymentService } from '../services/paymentService.js';
import { userAuthService } from '../services/userAuthService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const paymentRouter = Router();
const paymentLimiter = createRateLimiter();

function resolvePlusContext(req, body = {}) {
  const user = userAuthService.extractUserFromRequest(req);
  return {
    userId: user?.id || '',
    email: body.customerEmail || body.email || user?.email || '',
    phone: body.customerPhone || body.phone || '',
    plusToken: body.plusToken || req.get('x-plus-token') || '',
    includePlusPlan: body.includePlusPlan || ''
  };
}

paymentRouter.get('/api/plus/plans', (_req, res) => {
  return res.json({
    success: true,
    plans: paymentService.getPlusPlans(),
    ...paymentService.getPublicConfig()
  });
});

paymentRouter.post('/api/plus/status', paymentLimiter, (req, res) => {
  const ctx = resolvePlusContext(req, req.body || {});
  const membership = paymentService.getActiveMembership(ctx);
  return res.json({
    success: true,
    ...paymentService.formatMembershipStatus(membership)
  });
});

paymentRouter.post('/api/plus/create-order', paymentLimiter, asyncHandler(async (req, res) => {
  const user = userAuthService.extractUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ success: false, authRequired: true, error: 'Please sign in before purchasing Celebration Plus.' });
  }
  const { planId = 'plus', customerName = '', customerEmail = '', customerPhone = '' } = req.body || {};
  const templateId = planId === 'plus_unlimited' ? 'plus_unlimited_plan' : 'plus_plan';
  const result = await paymentService.createOrder({
    templateId,
    recipientName: planId === 'plus_unlimited' ? 'Celebration Plus Unlimited' : 'Celebration Plus',
    customerName: customerName || user.name || '',
    customerEmail: customerEmail || user.email || '',
    customerPhone,
    ownerUserId: user.id
  });
  return res.json({ success: true, ...result });
}));

paymentRouter.get('/api/payments/config', (_req, res) => {
  return res.json({
    success: true,
    ...paymentService.getPublicConfig()
  });
});

paymentRouter.post('/api/payments/quote', paymentLimiter, (req, res) => {
  const { templateId, items, couponCode } = req.body || {};
  const ctx = resolvePlusContext(req, req.body || {});
  const quote = Array.isArray(items) && items.length > 0
    ? paymentService.calculateCartPrice(items, couponCode)
    : paymentService.calculatePrice(templateId, couponCode, ctx);
  return res.json({
    success: true,
    ...quote,
    ...paymentService.getPublicConfig()
  });
});

paymentRouter.post(['/api/payments/create-order', '/api/create-order'], paymentLimiter, asyncHandler(async (req, res) => {
  const user = userAuthService.extractUserFromRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      authRequired: true,
      error: 'Please sign in before buying or unlocking a website.'
    });
  }
  const {
    templateId,
    items,
    amount,
    currency,
    receipt,
    notes,
    recipientName,
    customerName,
    customerEmail,
    customerPhone,
    couponCode,
    includePlusPlan,
    plusToken
  } = req.body || {};
  if (!templateId && amount === undefined && (!Array.isArray(items) || items.length === 0)) {
    return res.status(400).json({ success: false, error: 'templateId, items, or amount (in paise) is required' });
  }
  const result = await paymentService.createOrder({
    templateId,
    items,
    amount,
    currency,
    receipt,
    notes,
    recipientName,
    customerName: customerName || user.name || '',
    customerEmail: customerEmail || user.email || '',
    customerPhone,
    couponCode,
    includePlusPlan,
    plusToken: plusToken || req.get('x-plus-token') || '',
    ownerUserId: user.id
  });
  return res.json({ success: true, ...result });
}));

paymentRouter.post(['/api/payments/verify', '/api/verify-payment'], paymentLimiter, asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, sandbox } = req.body || {};
  if (!razorpay_order_id) {
    return res.status(400).json({ success: false, error: 'razorpay_order_id is required' });
  }
  const result = await paymentService.verifyPayment({
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    sandbox: Boolean(sandbox)
  });
  return res.json({ success: true, ...result });
}));

paymentRouter.get('/api/payments/upi-status/:orderId', paymentLimiter, asyncHandler(async (req, res) => {
  const result = await paymentService.checkUpiGatewayOrderStatus(req.params.orderId);
  return res.json({ success: true, ...result });
}));

paymentRouter.post('/api/payments/failed', paymentLimiter, asyncHandler(async (req, res) => {
  const { orderId, paymentId, code, description, reason } = req.body || {};
  const result = await paymentService.recordPaymentFailure({ orderId, paymentId, code, description, reason });
  return res.json({ success: true, ...result });
}));

paymentRouter.post('/api/payments/webhook', asyncHandler(async (req, res) => {
  const rzpSignature = req.get('x-razorpay-signature') || '';
  const upiSignature = req.get('x-signature') || '';
  const rawBody = req.rawBody || JSON.stringify(req.body || {});
  const result = await paymentService.handleWebhook(rawBody, upiSignature || rzpSignature, {
    isUpiGateway: Boolean(upiSignature),
    eventId: req.get('x-event-id') || '',
    eventName: req.get('x-event') || ''
  });
  return res.json({ success: true, ...result });
}));
