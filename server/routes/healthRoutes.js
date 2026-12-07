/**
 * @file server/routes/healthRoutes.js
 * @description Health & diagnostics endpoint reporting uptime, memory, site cache count, and active museum rooms.
 */

import { Router } from 'express';
import { siteRepository } from '../services/siteRepository.js';
import { museumRealtimeService } from '../services/museumRealtimeService.js';
import { createRateLimiter } from '../middleware/errorHandler.js';

export const healthRouter = Router();
const analyticsLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 60 });

const funnelCounts = {
  template_preview: 0,
  checkout_open: 0,
  payment_success: 0
};

export function getFunnelCounts() {
  return { ...funnelCounts };
}

healthRouter.post('/api/analytics/event', analyticsLimiter, (req, res) => {
  const { event } = req.body || {};
  if (typeof event === 'string' && Object.prototype.hasOwnProperty.call(funnelCounts, event)) {
    funnelCounts[event] += 1;
  }
  res.json({ success: true, funnel: funnelCounts });
});

healthRouter.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    cachedSites: siteRepository.getCount(),
    realtime: museumRealtimeService.getStats(),
    funnel: funnelCounts
  });
});
