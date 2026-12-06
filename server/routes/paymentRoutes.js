/**
 * @file server/routes/paymentRoutes.js
 * @description Public Razorpay checkout, price quote, order creation, signature verification, and webhook routes.
 */

import { Router } from 'express';
import { paymentService } from '../services/paymentService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const paymentRouter = Router();
const paymentLimiter = createRateLimiter();

paymentRouter.get('/api/payments/config', (_req, res) => {
  return res.json({
    success: true,
    ...paymentService.getPublicConfig()
  });
});

paymentRouter.post('/api/payments/quote', paymentLimiter, (req, res) => {
  const { templateId, items, couponCode } = req.body || {};
  const quote = Array.isArray(items) && items.length > 0
    ? paymentService.calculateCartPrice(items, couponCode)
    : paymentService.calculatePrice(templateId, couponCode);
  return res.json({
    success: true,
    ...quote,
    ...paymentService.getPublicConfig()
  });
});

paymentRouter.post(['/api/payments/create-order', '/api/create-order'], paymentLimiter, asyncHandler(async (req, res) => {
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
    couponCode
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
    customerName,
    customerEmail,
    customerPhone,
    couponCode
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
