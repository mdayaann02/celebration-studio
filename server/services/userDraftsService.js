/**
 * @file server/services/userDraftsService.js
 * @description Server-side per-account draft storage so user customizations, photos, and songs
 * persist strictly inside their authenticated account.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import crypto from 'crypto';
import { SERVER_ENV } from '../../config/serverEnv.js';
import { stripPrivateMediaQueryTokens } from './mediaVaultService.js';
import { sanitizeSitePayload } from './siteRepository.js';

class UserDraftsService {
  constructor() {
    this.initialized = false;
    this.draftsByUser = {};
    this.writeQueue = Promise.resolve();
  }

  init() {
    if (this.initialized) return;
    const { dataDir, userDraftsFile } = SERVER_ENV.paths;
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(userDraftsFile)) {
      this.draftsByUser = {};
      fs.writeFileSync(userDraftsFile, JSON.stringify({}, null, 2), 'utf-8');
    } else {
      try {
        const parsed = JSON.parse(fs.readFileSync(userDraftsFile, 'utf-8') || '{}');
        this.draftsByUser = parsed && typeof parsed === 'object' ? parsed : {};
      } catch (err) {
        console.warn('[UserDraftsService] Failed parsing drafts db:', err.message);
        this.draftsByUser = {};
      }
    }
    this.initialized = true;
  }

  async persist() {
    const tmpPath = `${SERVER_ENV.paths.userDraftsFile}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    const payload = JSON.stringify(this.draftsByUser, null, 2);
    const op = this.writeQueue.then(async () => {
      try {
        await fsp.writeFile(tmpPath, payload, 'utf-8');
        await fsp.rename(tmpPath, SERVER_ENV.paths.userDraftsFile);
      } catch (err) {
        await fsp.rm(tmpPath, { force: true }).catch(() => {});
        console.error('[UserDraftsService] Persist failed:', err);
        throw err;
      }
    });
    this.writeQueue = op.catch(() => {});
    return op;
  }

  listDrafts(userId) {
    this.init();
    if (!userId || userId === '__proto__' || userId === 'constructor' || userId === 'prototype') {
      return {};
    }
    return Object.prototype.hasOwnProperty.call(this.draftsByUser, userId)
      ? (this.draftsByUser[userId] || {})
      : {};
  }

  async saveDraft(userId, templateId, data) {
    this.init();
    const safeUserId = String(userId || '').trim();
    const safeTemplateId = String(templateId || '').trim();
    if (
      !safeUserId ||
      !safeTemplateId ||
      ['__proto__', 'constructor', 'prototype'].includes(safeUserId) ||
      ['__proto__', 'constructor', 'prototype'].includes(safeTemplateId) ||
      !/^[a-zA-Z0-9_-]{1,64}$/.test(safeTemplateId) ||
      !data ||
      typeof data !== 'object'
    ) {
      throw Object.assign(new Error('Invalid user draft payload'), { statusCode: 400 });
    }
    if (!Object.prototype.hasOwnProperty.call(this.draftsByUser, safeUserId)) {
      this.draftsByUser[safeUserId] = {};
    }
    const userBucket = this.draftsByUser[safeUserId];
    if (!Object.prototype.hasOwnProperty.call(userBucket, safeTemplateId) && Object.keys(userBucket).length >= 30) {
      throw Object.assign(new Error('Maximum number of saved drafts reached'), { statusCode: 400 });
    }
    const sanitizedData = sanitizeSitePayload(stripPrivateMediaQueryTokens(data));
    userBucket[safeTemplateId] = {
      templateId: safeTemplateId,
      data: sanitizedData,
      updatedAt: new Date().toISOString()
    };
    await this.persist();
    return userBucket[safeTemplateId];
  }

  async deleteDraft(userId, templateId) {
    this.init();
    const safeUserId = String(userId || '').trim();
    const safeTemplateId = String(templateId || '').trim();
    if (
      ['__proto__', 'constructor', 'prototype'].includes(safeUserId) ||
      ['__proto__', 'constructor', 'prototype'].includes(safeTemplateId) ||
      !Object.prototype.hasOwnProperty.call(this.draftsByUser, safeUserId) ||
      !Object.prototype.hasOwnProperty.call(this.draftsByUser[safeUserId], safeTemplateId)
    ) {
      return false;
    }
    delete this.draftsByUser[safeUserId][safeTemplateId];
    await this.persist();
    return true;
  }

  async flush() {
    await this.writeQueue;
  }
}

export const userDraftsService = new UserDraftsService();
