/**
 * @file server/services/museumRealtimeService.js
 * @description Real-time room state, peer presence pruning, and action buffering for 3D Museum & Ever Tide.
 * Encapsulated behind a service boundary so it can later be swapped for a Redis Pub/Sub adapter when scaling horizontally.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';

function sanitizeRealtimeObj(obj, depth = 0) {
  if (depth > 3 || obj === null || obj === undefined) return undefined;
  if (typeof obj === 'string') return obj.slice(0, 500);
  if (typeof obj === 'number') return Number.isFinite(obj) ? obj : 0;
  if (typeof obj === 'boolean') return obj;
  if (Array.isArray(obj)) {
    return obj.slice(0, 20).map((it) => sanitizeRealtimeObj(it, depth + 1)).filter((v) => v !== undefined);
  }
  if (typeof obj === 'object') {
    const out = {};
    let keys = 0;
    for (const [k, v] of Object.entries(obj)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (keys >= 25) break;
      const cleanVal = sanitizeRealtimeObj(v, depth + 1);
      if (cleanVal !== undefined) {
        out[String(k).slice(0, 48)] = cleanVal;
        keys += 1;
      }
    }
    return out;
  }
  return undefined;
}

class MuseumRealtimeService {
  constructor() {
    this.rooms = new Map();   // roomId -> Set<WebSocket>
    this.state = new Map();   // roomId -> Map<userId, peerState>
    this.actions = new Map(); // roomId -> Array<{ id, senderId, data, timestamp }>
    this.nextActionId = 1;

    const pruneTimer = setInterval(() => this.pruneEmptyRooms(), SERVER_ENV.museum.roomPruneIntervalMs);
    pruneTimer.unref();
  }

  sanitizeClientState(obj) {
    return sanitizeRealtimeObj(obj);
  }

  joinSocket(room, userId, ws) {
    const roomId = String(room || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
    const cleanUserId = String(userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'guest';
    if (!this.rooms.has(roomId) && this.rooms.size >= 500) {
      return null;
    }
    const existingSet = this.rooms.get(roomId);
    if (existingSet && existingSet.size >= 40) {
      return null;
    }
    ws.userId = cleanUserId;
    ws.userRoom = roomId;
    if (!this.rooms.has(roomId)) this.rooms.set(roomId, new Set());
    this.rooms.get(roomId).add(ws);
    return roomId;
  }

  removeSocket(ws) {
    const roomId = ws.userRoom;
    const userId = ws.userId;
    if (!roomId || !this.rooms.has(roomId)) return;

    const clients = this.rooms.get(roomId);
    clients.delete(ws);

    if (userId) {
      const leaveMsg = JSON.stringify({ type: 'leave', userId });
      for (const client of clients) {
        if (client.readyState === 1) {
          try { client.send(leaveMsg); } catch { /* ignore */ }
        }
      }
    }

    if (clients.size === 0) {
      this.rooms.delete(roomId);
    }
  }

  broadcastRaw(room, senderWs, rawMessage) {
    const clients = this.rooms.get(room || 'default');
    if (!clients) return;
    for (const client of clients) {
      if (client !== senderWs && client.readyState === 1) {
        try { client.send(rawMessage); } catch { /* ignore */ }
      }
    }
  }

  pushRoomAction(room, senderId, actionData) {
    const roomId = String(room || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
    const cleanAction = sanitizeRealtimeObj(actionData);
    if (!cleanAction || typeof cleanAction !== 'object') return;
    if (!this.actions.has(roomId)) this.actions.set(roomId, []);
    const list = this.actions.get(roomId);

    const actionId = this.nextActionId++;
    list.push({
      id: actionId,
      senderId,
      data: cleanAction,
      timestamp: Date.now()
    });

    const cutoff = Date.now() - SERVER_ENV.museum.actionTtlMs;
    while (list.length > SERVER_ENV.museum.maxRoomActions || (list.length > 0 && list[0].timestamp < cutoff)) {
      list.shift();
    }

    const clients = this.rooms.get(roomId);
    if (clients) {
      const payloadStr = JSON.stringify({ ...cleanAction, _actionId: actionId });
      for (const client of clients) {
        if (client.readyState === 1 && client.userId !== senderId) {
          try { client.send(payloadStr); } catch { /* ignore */ }
        }
      }
    }
  }

  syncHttpPeer({ room = 'default', userId, state, action, actions, lastActionId = 0 }) {
    const cleanRoom = String(room || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
    const cleanUser = String(userId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (!cleanUser) {
      return { peers: [], actions: [], lastActionId: 0 };
    }
    if (!this.state.has(cleanRoom)) {
      if (this.state.size >= 500) return { peers: [], actions: [], lastActionId: 0 };
      this.state.set(cleanRoom, new Map());
    }
    const rMap = this.state.get(cleanRoom);

    const cleanState = state && typeof state === 'object' ? sanitizeRealtimeObj(state) : null;
    if (cleanState && !rMap.has(cleanUser) && rMap.size < 40) {
      rMap.set(cleanUser, { ...cleanState, userId: cleanUser, lastSeen: Date.now() });
    } else if (cleanState && rMap.has(cleanUser)) {
      rMap.set(cleanUser, { ...cleanState, userId: cleanUser, lastSeen: Date.now() });
    }

    const incomingActions = Array.isArray(actions) ? actions.slice(0, 20) : (action ? [action] : []);
    for (const act of incomingActions) {
      this.pushRoomAction(cleanRoom, cleanUser, act);
    }

    const now = Date.now();
    for (const [uid, udata] of rMap.entries()) {
      if (now - udata.lastSeen > SERVER_ENV.museum.peerTtlMs) {
        rMap.delete(uid);
      }
    }

    const peers = [];
    for (const [uid, udata] of rMap.entries()) {
      if (uid !== cleanUser) peers.push(udata);
    }

    const roomActionList = this.actions.get(cleanRoom) || [];
    const pendingActions = roomActionList
      .filter((a) => a.id > lastActionId && a.senderId !== cleanUser)
      .map((a) => ({ ...a.data, _actionId: a.id }));

    const maxId = roomActionList.length > 0
      ? roomActionList[roomActionList.length - 1].id
      : lastActionId;

    return { success: true, peers, actions: pendingActions, latestActionId: maxId };
  }

  pruneEmptyRooms() {
    const now = Date.now();
    for (const [room, rMap] of this.state.entries()) {
      for (const [uid, udata] of rMap.entries()) {
        if (now - udata.lastSeen > SERVER_ENV.museum.peerTtlMs) {
          rMap.delete(uid);
        }
      }
      if (rMap.size === 0) this.state.delete(room);
    }

    const actionCutoff = now - SERVER_ENV.museum.actionTtlMs;
    for (const [room, list] of this.actions.entries()) {
      while (list.length > 0 && list[0].timestamp < actionCutoff) {
        list.shift();
      }
      if (list.length === 0) this.actions.delete(room);
    }
  }

  getStats() {
    return {
      activeWsRooms: this.rooms.size,
      activeStateRooms: this.state.size
    };
  }
}

export const museumRealtimeService = new MuseumRealtimeService();
