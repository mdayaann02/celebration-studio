/**
 * @file server/services/siteRepository.js
 * @description Atomic, non-blocking site storage repository backed by an in-memory cache
 * and serialized atomic file writes (`.tmp` + rename) to prevent corruption under concurrent load.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import { SERVER_ENV } from '../../config/serverEnv.js';

class SiteRepository {
  constructor() {
    this.sitesMap = new Map();
    this.defaultSite = null;
    this.initialized = false;
    this.writeQueue = Promise.resolve();
  }

  /**
   * Ensures data directories exist and warms the in-memory cache from disk.
   */
  init() {
    if (this.initialized) return;

    const { dataDir, sitesDbFile, defaultSiteFile } = SERVER_ENV.paths;
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(sitesDbFile)) {
      fs.writeFileSync(sitesDbFile, JSON.stringify({}, null, 2), 'utf-8');
    }

    try {
      const raw = fs.readFileSync(sitesDbFile, 'utf-8');
      const parsed = JSON.parse(raw || '{}');
      for (const [slug, site] of Object.entries(parsed)) {
        this.sitesMap.set(slug.toLowerCase(), site);
      }
    } catch (err) {
      console.error('[SiteRepository] Failed to parse sites.json, starting empty:', err.message);
    }

    if (fs.existsSync(defaultSiteFile)) {
      try {
        this.defaultSite = JSON.parse(fs.readFileSync(defaultSiteFile, 'utf-8'));
      } catch (err) {
        console.warn('[SiteRepository] Failed to parse default_site.json:', err.message);
      }
    }

    this.initialized = true;
  }

  /**
   * Enqueues an atomic write operation to prevent race conditions.
   * @param {string} targetPath
   * @param {string} payload
   * @returns {Promise<void>}
   */
  enqueueAtomicWrite(targetPath, payload) {
    const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
    this.writeQueue = this.writeQueue.then(async () => {
      await fsp.writeFile(tmpPath, payload, 'utf-8');
      await fsp.rename(tmpPath, targetPath);
    }).catch((err) => {
      console.error(`[SiteRepository] Atomic write error (${targetPath}):`, err);
    });
    return this.writeQueue;
  }

  /**
   * Generates a clean URL-safe slug and saves a published site.
   * @param {{ templateId: string, data: object, customSlug?: string }} input
   * @returns {Promise<{ slug: string, templateId: string, data: object, createdAt: string }>}
   */
  async saveSite({ templateId, data, customSlug }) {
    this.init();

    let slug = customSlug
      ? String(customSlug).toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/^-+|-+$/g, '')
      : '';

    if (!slug) {
      const baseName = String(data?.recipientName || 'special')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 24) || 'special';
      const rand = Math.random().toString(36).substring(2, 7);
      slug = `${baseName}-${rand}`;
    }

    const record = {
      slug,
      templateId,
      data,
      createdAt: new Date().toISOString()
    };

    this.sitesMap.set(slug, record);

    const serialized = JSON.stringify(Object.fromEntries(this.sitesMap.entries()), null, 2);
    await this.enqueueAtomicWrite(SERVER_ENV.paths.sitesDbFile, serialized);
    return record;
  }

  /**
   * Retrieves a site by slug in O(1) from memory.
   * @param {string} slug
   * @returns {object | null}
   */
  getSiteBySlug(slug) {
    this.init();
    if (!slug || typeof slug !== 'string') return null;
    return this.sitesMap.get(slug.trim().toLowerCase()) || null;
  }

  /**
   * Saves the default celebration site configuration.
   * @param {string} templateId
   * @param {object} data
   * @returns {Promise<object>}
   */
  async saveDefaultSite(templateId, data) {
    this.init();
    this.defaultSite = {
      templateId,
      data,
      updatedAt: new Date().toISOString()
    };
    await this.enqueueAtomicWrite(
      SERVER_ENV.paths.defaultSiteFile,
      JSON.stringify(this.defaultSite, null, 2)
    );
    return this.defaultSite;
  }

  /**
   * Returns the default site configuration if set.
   * @returns {object | null}
   */
  getDefaultSite() {
    this.init();
    return this.defaultSite;
  }

  /**
   * Returns total cached sites count for health diagnostics.
   * @returns {number}
   */
  getCount() {
    this.init();
    return this.sitesMap.size;
  }

  /**
   * Flushes any pending disk writes before process shutdown.
   * @returns {Promise<void>}
   */
  async flush() {
    await this.writeQueue;
  }
}

export const siteRepository = new SiteRepository();
