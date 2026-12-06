/**
 * @file server/services/userDraftsService.js
 * @description Server-side per-account draft storage so user customizations, photos, and songs
 * persist strictly inside their authenticated account.
 */

import fs from 'fs';
import fsp from 'fs/promises';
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
    const tmpPath = `${SERVER_ENV.paths.userDraftsFile}.${process.pid}.${Date.now()}.tmp`;
    const payload = JSON.stringify(this.draftsByUser, null, 2);
    this.writeQueue = this.writeQueue.then(async () => {
      await fsp.writeFile(tmpPath, payload, 'utf-8');
      await fsp.rename(tmpPath, SERVER_ENV.paths.userDraftsFile);
    }).catch((err) => {
      console.error('[UserDraftsService] Persist failed:', err);
    });
    return this.writeQueue;
  }

  listDrafts(userId) {
    this.init();
    return this.draftsByUser[userId] || {};
  }

  async saveDraft(userId, templateId, data) {
    this.init();
    if (!userId || !templateId || !data || typeof data !== 'object') {
      throw new Error('Invalid user draft payload');
    }
    if (!this.draftsByUser[userId]) {
      this.draftsByUser[userId] = {};
    }
    const sanitizedData = sanitizeSitePayload(stripPrivateMediaQueryTokens(data));
    this.draftsByUser[userId][templateId] = {
      templateId,
      data: sanitizedData,
      updatedAt: new Date().toISOString()
    };
    await this.persist();
    return this.draftsByUser[userId][templateId];
  }

  async deleteDraft(userId, templateId) {
    this.init();
    if (!this.draftsByUser[userId] || !this.draftsByUser[userId][templateId]) return false;
    delete this.draftsByUser[userId][templateId];
    await this.persist();
    return true;
  }
}

export const userDraftsService = new UserDraftsService();
