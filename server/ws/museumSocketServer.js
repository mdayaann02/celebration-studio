/**
 * @file server/ws/museumSocketServer.js
 * @description WebSocket server for low-latency 3D Museum & Ever Tide multiplayer synchronization.
 */

import { WebSocketServer } from 'ws';
import { museumRealtimeService } from '../services/museumRealtimeService.js';

/**
 * Attaches the `/ws` WebSocket server to an HTTP server instance with heartbeat cleanup.
 * @param {import('http').Server} server
 * @returns {WebSocketServer}
 */
export function attachMuseumWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 64 * 1024 });

  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) {
        museumRealtimeService.removeSocket(ws);
        ws.terminate();
        return;
      }
      ws.isAlive = false;
      try { ws.ping(); } catch { /* ignore */ }
    });
  }, 30000);
  heartbeatInterval.unref();

  wss.on('close', () => clearInterval(heartbeatInterval));

  wss.on('connection', (ws) => {
    ws.isAlive = true;
    ws.msgWindowStart = Date.now();
    ws.msgCount = 0;
    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', (raw) => {
      try {
        const now = Date.now();
        if (now - ws.msgWindowStart > 1000) {
          ws.msgWindowStart = now;
          ws.msgCount = 0;
        }
        ws.msgCount += 1;
        if (ws.msgCount > 60) {
          return;
        }

        const messageStr = raw.toString();
        const data = JSON.parse(messageStr);
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          return;
        }

        if (data.type === 'join') {
          museumRealtimeService.joinSocket(data.room, data.userId, ws);
          return;
        }

        const roomId = ws.userRoom || data.room || 'default';
        const userId = ws.userId || data.userId || null;

        if (data.type === 'action' || data.type === 'chat') {
          museumRealtimeService.pushRoomAction(roomId, userId, data);
        } else {
          museumRealtimeService.broadcastRaw(roomId, ws, messageStr);
        }
      } catch (err) {
        console.warn('[WS] Invalid message:', err.message);
      }
    });

    ws.on('error', (err) => {
      console.warn('[WS] Socket error:', err.message);
    });

    ws.on('close', () => {
      museumRealtimeService.removeSocket(ws);
    });
  });

  return wss;
}
