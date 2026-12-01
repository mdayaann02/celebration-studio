/**
 * @file server/routes/healthRoutes.js
 * @description Health & diagnostics endpoint reporting uptime, memory, site cache count, and active museum rooms.
 */

import { Router } from 'express';
import { siteRepository } from '../services/siteRepository.js';
import { museumRealtimeService } from '../services/museumRealtimeService.js';

export const healthRouter = Router();

healthRouter.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    cachedSites: siteRepository.getCount(),
    realtime: museumRealtimeService.getStats()
  });
});
