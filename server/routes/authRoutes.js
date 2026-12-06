/**
 * @file server/routes/authRoutes.js
 * @description User registration, login, Google Sign-In verification, and My Celebrations account APIs.
 */

import { Router } from 'express';
import { userAuthService } from '../services/userAuthService.js';
import { siteRepository } from '../services/siteRepository.js';
import { paymentService } from '../services/paymentService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const authRouter = Router();
const authLimiter = createRateLimiter();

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
    sites,
    orders,
    plus: paymentService.formatMembershipStatus(membership)
  });
});

authRouter.post('/api/auth/logout', (_req, res) => {
  res.json({ success: true });
});
