/**
 * @file server/routes/waitlistRoutes.js
 * @description Public pre-launch waitlist endpoints and admin listing for owner visibility.
 */

import { Router } from 'express';
import { waitlistService } from '../services/waitlistService.js';
import { paymentService } from '../services/paymentService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const waitlistRouter = Router();
const waitlistJoinLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 25 });

waitlistRouter.get('/api/waitlist', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    success: true,
    count: waitlistService.getCount()
  });
});

waitlistRouter.post('/api/waitlist', waitlistJoinLimiter, asyncHandler(async (req, res) => {
  const { contact, note } = req.body || {};
  const result = await waitlistService.add({ contact, note });
  res.json({
    success: true,
    ...result
  });
}));

waitlistRouter.get('/api/admin/waitlist', (req, res) => {
  const headerToken = req.get('x-admin-token') || '';
  const bearer = (req.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!paymentService.verifyAdminToken(headerToken || bearer)) {
    return res.status(401).json({ success: false, error: 'Unauthorized developer session' });
  }
  const list = waitlistService.listAll();
  return res.json({
    success: true,
    count: list.length,
    entries: list
  });
});
