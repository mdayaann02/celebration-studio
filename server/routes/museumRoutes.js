/**
 * @file server/routes/museumRoutes.js
 * @description HTTP polling fallback route for real-time 3D Museum & Ever Tide multiplayer sync.
 */

import { Router } from 'express';
import { museumRealtimeService } from '../services/museumRealtimeService.js';

export const museumRouter = Router();

museumRouter.options('/api/museum/sync', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.sendStatus(204);
});

museumRouter.post('/api/museum/sync', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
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
