/**
 * @file server/routes/authRoutes.js
 * @description User registration, login, Google Sign-In verification, and My Celebrations account APIs.
 */

import { Router } from 'express';
import { userAuthService } from '../services/userAuthService.js';
import { siteRepository } from '../services/siteRepository.js';
import { paymentService } from '../services/paymentService.js';
import { mediaVaultService } from '../services/mediaVaultService.js';
import { userDraftsService } from '../services/userDraftsService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const authRouter = Router();
const authLimiter = createRateLimiter({ windowMs: 5 * 60 * 1000, maxRequests: 20 });

authRouter.get('/api/auth/config', (_req, res) => {
  const googleClientId = userAuthService.getGoogleClientId();
  res.json({
    success: true,
    googleEnabled: Boolean(googleClientId),
    googleClientId
  });
});

authRouter.post('/api/auth/register', authLimiter, asyncHandler(async (req, res) => {
  const result = await userAuthService.registerEmail(req.body || {});
  res.status(201).json({ success: true, ...result });
}));

authRouter.post('/api/auth/login', authLimiter, asyncHandler(async (req, res) => {
  const result = await userAuthService.loginEmail(req.body || {});
  res.json({ success: true, ...result });
}));

authRouter.post('/api/auth/google', authLimiter, asyncHandler(async (req, res) => {
  const { credential } = req.body || {};
  const result = await userAuthService.loginWithGoogle(credential);
  res.json({ success: true, ...result });
}));

authRouter.get('/api/auth/me', (req, res) => {
  const user = userAuthService.extractUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Not signed in' });
  }

  const sites = siteRepository
    .listSitesMeta()
    .filter((s) => (s.ownerUserId && s.ownerUserId === user.id) || (s.ownerEmail && s.ownerEmail === user.email));

  const orders = (paymentService.db?.orders || [])
    .filter((o) => (o.ownerUserId && o.ownerUserId === user.id) || (o.customerEmail && o.customerEmail.toLowerCase() === user.email))
    .slice(0, 30)
    .map((o) => ({
      orderId: o.orderId,
      templateId: o.templateId,
      recipientName: o.recipientName,
      amountInr: o.amountInr,
      status: o.status,
      slug: o.slug || null,
      createdAt: o.createdAt
    }));

  const membership = paymentService.getActiveMembership({
    userId: user.id,
    email: user.email
  });

  return res.json({
    success: true,
    user,
    mediaToken: userAuthService.signUserMediaToken(user.id),
    sites,
    orders,
    drafts: userDraftsService.listDrafts(user.id),
    mediaCount: mediaVaultService.listByOwner(user.id).length,
    plus: paymentService.formatMembershipStatus(membership)
  });
});

authRouter.get('/api/user/drafts', (req, res) => {
  const user = userAuthService.extractUserFromRequest(req);
  if (!user) return res.status(401).json({ success: false, error: 'Sign in required' });
  return res.json({ success: true, drafts: userDraftsService.listDrafts(user.id) });
});

authRouter.put('/api/user/drafts/:templateId', asyncHandler(async (req, res) => {
  const user = userAuthService.extractUserFromRequest(req);
  if (!user) return res.status(401).json({ success: false, error: 'Sign in required' });
  const templateId = String(req.params.templateId || '').trim();
  const data = req.body?.data;
  if (!templateId || !data || typeof data !== 'object') {
    return res.status(400).json({ success: false, error: 'Missing templateId or draft data' });
  }
  const saved = await userDraftsService.saveDraft(user.id, templateId, data);
  return res.json({ success: true, draft: saved });
}));

authRouter.delete('/api/user/drafts/:templateId', asyncHandler(async (req, res) => {
  const user = userAuthService.extractUserFromRequest(req);
  if (!user) return res.status(401).json({ success: false, error: 'Sign in required' });
  await userDraftsService.deleteDraft(user.id, String(req.params.templateId || '').trim());
  return res.json({ success: true });
}));

authRouter.post('/api/auth/logout', (_req, res) => {
  res.json({ success: true });
});
