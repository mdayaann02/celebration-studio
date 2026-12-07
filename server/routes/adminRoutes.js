/**
 * @file server/routes/adminRoutes.js
 * @description Protected Developer Dashboard APIs for controlling Razorpay, pricing, coupons, orders, refunds, and sites.
 */

import { Router } from 'express';
import { paymentService } from '../services/paymentService.js';
import { siteRepository } from '../services/siteRepository.js';
import { userAuthService } from '../services/userAuthService.js';
import { mediaVaultService } from '../services/mediaVaultService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const adminRouter = Router();
const adminLoginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 });

function requireAdminAuth(req, res, next) {
  const headerToken = req.get('x-admin-token') || '';
  const bearer = (req.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const token = headerToken || bearer;
  if (!paymentService.verifyAdminToken(token)) {
    return res.status(401).json({ success: false, error: 'Unauthorized developer session' });
  }
  return next();
}

adminRouter.post('/api/admin/login', adminLoginLimiter, (req, res) => {
  const { passcode } = req.body || {};
  const token = paymentService.authenticateAdmin(passcode);
  if (!token) {
    return res.status(401).json({ success: false, error: 'Invalid developer passcode' });
  }
  return res.json({ success: true, token });
});

adminRouter.get('/api/admin/dashboard', requireAdminAuth, (_req, res) => {
  const adminMediaToken = userAuthService.signAdminMediaToken();
  return res.json({
    success: true,
    adminMediaToken,
    userMedia: mediaVaultService.listAllAdmin().map((it) => ({
      ...it,
      signedUrl: `${it.url}?at=${encodeURIComponent(adminMediaToken)}`
    })),
    ...paymentService.getAdminDashboardState()
  });
});

adminRouter.delete('/api/admin/media/:mediaId', requireAdminAuth, asyncHandler(async (req, res) => {
  const removed = await mediaVaultService.deleteMedia(req.params.mediaId, null, true);
  if (!removed) {
    return res.status(404).json({ success: false, error: 'Media item not found' });
  }
  return res.json({ success: true });
}));

adminRouter.get('/api/admin/analytics/probe', requireAdminAuth, asyncHandler(async (_req, res) => {
  const probe = await paymentService.probeGatewaysHealth();
  return res.json({ success: true, ...probe });
}));

adminRouter.put('/api/admin/config', requireAdminAuth, asyncHandler(async (req, res) => {
  const state = await paymentService.updateConfig(req.body || {});
  return res.json({ success: true, ...state });
}));

adminRouter.post('/api/admin/coupons', requireAdminAuth, asyncHandler(async (req, res) => {
  const coupons = await paymentService.upsertCoupon(req.body || {});
  return res.json({ success: true, coupons });
}));

adminRouter.delete('/api/admin/coupons/:code', requireAdminAuth, asyncHandler(async (req, res) => {
  const coupons = await paymentService.deleteCoupon(req.params.code);
  return res.json({ success: true, coupons });
}));

adminRouter.post('/api/admin/payments/:orderId/sync', requireAdminAuth, asyncHandler(async (req, res) => {
  const order = await paymentService.syncPaymentWithRazorpay(req.params.orderId);
  return res.json({ success: true, order });
}));

adminRouter.post('/api/admin/payments/:orderId/capture', requireAdminAuth, asyncHandler(async (req, res) => {
  const order = await paymentService.capturePayment(req.params.orderId);
  return res.json({ success: true, order });
}));

adminRouter.post('/api/admin/payments/:orderId/refund', requireAdminAuth, asyncHandler(async (req, res) => {
  const { amountInr = null, reason = 'Developer dashboard refund' } = req.body || {};
  const order = await paymentService.refundPayment(req.params.orderId, amountInr, reason);
  return res.json({ success: true, order });
}));

adminRouter.post('/api/admin/payments/:orderId/override', requireAdminAuth, asyncHandler(async (req, res) => {
  const { action } = req.body || {};
  const order = await paymentService.manualOverrideOrder(req.params.orderId, action);
  return res.json({ success: true, order });
}));

adminRouter.post('/api/admin/sites/:slug/access', requireAdminAuth, asyncHandler(async (req, res) => {
  const { revoked } = req.body || {};
  const updated = await siteRepository.updateSiteMeta(req.params.slug, {
    accessRevoked: Boolean(revoked)
  });
  if (!updated) {
    return res.status(404).json({ success: false, error: 'Site not found' });
  }
  paymentService.addLog('admin_site_access', `Site /s/${req.params.slug} ${revoked ? 'locked' : 'unlocked'}`);
  await paymentService.persistDb();
  return res.json({ success: true, slug: updated.slug, accessRevoked: Boolean(updated.accessRevoked) });
}));

adminRouter.delete('/api/admin/sites/:slug', requireAdminAuth, asyncHandler(async (req, res) => {
  const removed = await siteRepository.deleteSite(req.params.slug);
  if (!removed) {
    return res.status(404).json({ success: false, error: 'Site not found' });
  }
  paymentService.addLog('admin_site_deleted', `Deleted site /s/${req.params.slug}`);
  await paymentService.persistDb();
  return res.json({ success: true });
}));
