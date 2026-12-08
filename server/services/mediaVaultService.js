/**
 * @file server/services/mediaVaultService.js
 * @description Private per-user media storage vault & ownership ledger.
 * Ensures user-uploaded photos, audio tracks, and videos stay isolated per account and
 * accessible only to the owning user, active published celebration recipients (signed), or developer admin.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { SERVER_ENV } from '../../config/serverEnv.js';

const MEDIA_PATH_PREFIX = '/api/media/file/';

export function getPrivateUserDir(userId) {
  const safeId = String(userId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) throw new Error('Invalid user ID for private media storage');
  return path.join(SERVER_ENV.paths.privateUploadsDir, safeId);
}

export function ensurePrivateUserDir(userId) {
  const dir = getPrivateUserDir(userId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function stripPrivateMediaQueryTokens(value) {
  if (typeof value === 'string') {
    if (!value.includes(MEDIA_PATH_PREFIX)) return value;
    try {
      const hasOrigin = /^https?:\/\//i.test(value);
      const url = new URL(value, 'https://placeholder.local');
      if (!url.pathname.includes(MEDIA_PATH_PREFIX)) return value;
      url.searchParams.delete('ut');
      url.searchParams.delete('st');
      url.searchParams.delete('sig');
      url.searchParams.delete('at');
      const qs = url.searchParams.toString();
      return hasOrigin ? `${url.origin}${url.pathname}${qs ? `?${qs}` : ''}` : `${url.pathname}${qs ? `?${qs}` : ''}`;
    } catch {
      return value.replace(/([?&])(ut|st|sig|at)=[^&]*/g, '').replace(/[?&]$/, '');
    }
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripPrivateMediaQueryTokens(item));
  }
  if (value && typeof value === 'object') {
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      next[k] = stripPrivateMediaQueryTokens(v);
    }
    return next;
  }
  return value;
}

export function decoratePrivateMediaUrls(value, transformUrlFn) {
  if (typeof value === 'string') {
    const match = value.match(/\/api\/media\/file\/([a-zA-Z0-9_-]+)\/([^?#"'\s]+)/);
    if (!match) return value;
    return transformUrlFn(value, match[1], decodeURIComponent(match[2]));
  }
  if (Array.isArray(value)) {
    return value.map((item) => decoratePrivateMediaUrls(item, transformUrlFn));
  }
  if (value && typeof value === 'object') {
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      next[k] = decoratePrivateMediaUrls(v, transformUrlFn);
    }
    return next;
  }
  return value;
}

class MediaVaultService {
  constructor() {
    this.initialized = false;
    this.items = [];
    this.writeQueue = Promise.resolve();
  }

  init() {
    if (this.initialized) return;
    const { dataDir, privateUploadsDir, mediaVaultFile } = SERVER_ENV.paths;
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(privateUploadsDir)) fs.mkdirSync(privateUploadsDir, { recursive: true });

    if (!fs.existsSync(mediaVaultFile)) {
      this.items = [];
      fs.writeFileSync(mediaVaultFile, JSON.stringify({ items: [] }, null, 2), 'utf-8');
    } else {
      try {
        const parsed = JSON.parse(fs.readFileSync(mediaVaultFile, 'utf-8') || '{}');
        this.items = Array.isArray(parsed.items) ? parsed.items : [];
      } catch (err) {
        console.warn('[MediaVaultService] Failed parsing ledger:', err.message);
        this.items = [];
      }
    }
    this.initialized = true;
  }

  async persist() {
    const tmpPath = `${SERVER_ENV.paths.mediaVaultFile}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    const payload = JSON.stringify({ items: this.items }, null, 2);
    const op = this.writeQueue.then(async () => {
      try {
        await fsp.writeFile(tmpPath, payload, 'utf-8');
        await fsp.rename(tmpPath, SERVER_ENV.paths.mediaVaultFile);
      } catch (err) {
        await fsp.rm(tmpPath, { force: true }).catch(() => {});
        console.error('[MediaVaultService] Persist failed:', err);
        throw err;
      }
    });
    this.writeQueue = op.catch(() => {});
    return op;
  }

  async registerUpload({ ownerUserId, ownerEmail, filename, kind, mimetype, size, originalName }) {
    this.init();
    const record = {
      id: `med_${crypto.randomBytes(6).toString('hex')}`,
      ownerUserId: String(ownerUserId),
      ownerEmail: String(ownerEmail || '').toLowerCase(),
      filename: String(filename),
      kind: String(kind || 'image'),
      mimetype: String(mimetype || 'application/octet-stream'),
      size: Number(size || 0),
      originalName: String(originalName || filename).slice(0, 140),
      url: `${MEDIA_PATH_PREFIX}${encodeURIComponent(ownerUserId)}/${encodeURIComponent(filename)}`,
      createdAt: new Date().toISOString()
    };
    this.items.unshift(record);
    await this.persist();
    return record;
  }

  findFile(ownerUserId, filename) {
    this.init();
    return this.items.find(
      (it) => it.ownerUserId === ownerUserId && it.filename === filename
    ) || null;
  }

  listByOwner(ownerUserId) {
    this.init();
    return this.items.filter((it) => it.ownerUserId === ownerUserId);
  }

  listAllAdmin() {
    this.init();
    return this.items.slice(0, 500);
  }

  getDiskPath(ownerUserId, filename) {
    const safeFile = path.basename(String(filename || ''));
    return path.join(getPrivateUserDir(ownerUserId), safeFile);
  }

  async deleteMedia(mediaId, requesterUserId = null, isAdmin = false) {
    this.init();
    const idx = this.items.findIndex((it) => it.id === mediaId);
    if (idx === -1) return null;
    const item = this.items[idx];
    if (!isAdmin && item.ownerUserId !== requesterUserId) {
      const err = new Error('Forbidden: media belongs to another account');
      err.status = 403;
      throw err;
    }
    this.items.splice(idx, 1);
    const filePath = this.getDiskPath(item.ownerUserId, item.filename);
    await fsp.rm(filePath, { force: true }).catch(() => {});
    await this.persist();
    return item;
  }

  async flush() {
    await this.writeQueue;
  }
}

export const mediaVaultService = new MediaVaultService();
