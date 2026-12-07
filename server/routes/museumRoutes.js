/**
 * @file server/routes/museumRoutes.js
 * @description HTTP polling fallback route for real-time 3D Museum & Ever Tide multiplayer sync.
 */

import { Router } from 'express';
import { museumRealtimeService } from '../services/museumRealtimeService.js';
import { createRateLimiter } from '../middleware/errorHandler.js';

export const museumRouter = Router();
const syncLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 180 });

museumRouter.post('/api/museum/sync', syncLimiter, (req, res) => {
  const { room = 'default', userId, state, action, actions, lastActionId = 0 } = req.body || {};
  if (!userId) {
    return res.status(400).json({ success: false, error: 'Missing userId', peers: [], actions: [] });
  }

  const result = museumRealtimeService.syncHttpPeer({
    room,
    userId,
    state,
    action,
    actions,
    lastActionId
  });
  return res.json(result);
});
