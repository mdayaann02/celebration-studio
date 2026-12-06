/**
 * @file server/routes/museumRoutes.js
 * @description HTTP polling fallback route for real-time 3D Museum & Ever Tide multiplayer sync.
 */

import { Router } from 'express';
import { museumRealtimeService } from '../services/museumRealtimeService.js';

export const museumRouter = Router();

museumRouter.post('/api/museum/sync', (req, res) => {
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
