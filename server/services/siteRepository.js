/**
 * @file server/services/siteRepository.js
 * @description Atomic, non-blocking site storage repository backed by an in-memory cache
 * and serialized atomic file writes (`.tmp` + rename) to prevent corruption under concurrent load.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import crypto from 'crypto';
import { SERVER_ENV } from '../../config/serverEnv.js';

const RESERVED_SLUGS = new Set([
  'api', 'admin', 'dev-dashboard', 'studio', 'plus', 'about',
  'terms', 'privacy', 'refunds', 'contact', 'uploads', 'assets',
  's', 'ai', 'ws', 'robots', 'sitemap', 'llms', 'feed'
]);

export function sanitizeSitePayload(value, depth = 0) {
  if (depth > 16) return undefined;
  if (typeof value === 'string') {
    let prev;
    let clean = value;
    do {
      prev = clean;
      clean = clean
        .replace(/<\s*\/?\s*(script|iframe|object|embed|svg|style|meta|link|base)\b[^>]*>?/gi, '')
        .replace(/\b(on[a-z0-9_-]{1,32})\s*=/gi, 'data-$1=')
        .replace(/(?:javascript|vbscript)\s*:/gi, '')
        .replace(/data\s*:\s*(?:text\/html|image\/svg\+xml|application\/x?html)/gi, 'data:text/plain');
    } while (clean !== prev);
    return clean;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeSitePayload(item, depth + 1));
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizeSitePayload(v, depth + 1);
    }
    return out;
  }
  return value;
}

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
    const tmpPath = `${targetPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    const op = this.writeQueue.then(async () => {
      try {
        await fsp.writeFile(tmpPath, payload, 'utf-8');
        await fsp.rename(tmpPath, targetPath);
      } catch (err) {
        await fsp.rm(tmpPath, { force: true }).catch(() => {});
        console.error(`[SiteRepository] Atomic write error (${targetPath}):`, err);
        throw err;
      }
    });
    this.writeQueue = op.catch(() => {});
    return op;
  }

  /**
   * Generates a clean URL-safe slug and saves a published site.
   * @param {{ templateId: string, data: object, customSlug?: string }} input
   * @returns {Promise<{ slug: string, templateId: string, data: object, createdAt: string }>}
   */
  async saveSite({ templateId, data, customSlug }) {
    this.init();

    let slug = customSlug
      ? String(customSlug).toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/^-+|-+$/g, '').slice(0, 64)
      : '';

    if (slug) {
      if (RESERVED_SLUGS.has(slug)) {
        const err = new Error('That custom link name is reserved. Please choose another.');
        err.statusCode = 400;
        throw err;
      }
      if (this.sitesMap.has(slug)) {
        const err = new Error('That custom link name is already taken. Please choose another.');
        err.statusCode = 409;
        throw err;
      }
    } else {
      const baseName = String(data?.recipientName || 'special')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 24) || 'special';
      do {
        const rand = crypto.randomBytes(4).toString('hex').slice(0, 6);
        slug = `${baseName}-${rand}`;
      } while (this.sitesMap.has(slug));
    }

    const record = {
      slug,
      templateId,
      data: sanitizeSitePayload(data),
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
      data: sanitizeSitePayload(data),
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
   * Lists metadata for all published sites (for Developer Dashboard).
   * @returns {Array<object>}
   */
  listSitesMeta() {
    this.init();
    return Array.from(this.sitesMap.values())
      .map((site) => ({
        slug: site.slug,
        templateId: site.templateId,
        recipientName: site.data?.recipientName || 'Someone Special',
        senderName: site.data?.senderName || '',
        createdAt: site.createdAt || null,
        paymentOrderId: site.paymentOrderId || null,
        paymentStatus: site.paymentStatus || 'free',
        ownerUserId: site.ownerUserId || null,
        ownerEmail: site.ownerEmail || null,
        accessRevoked: Boolean(site.accessRevoked)
      }))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  /**
   * Updates payment/access metadata on a saved site.
   * @param {string} slug
   * @param {object} patch
   * @returns {Promise<object | null>}
   */
  async updateSiteMeta(slug, patch) {
    this.init();
    const raw = String(slug || '').trim();
    const key = decodeURIComponent(raw).toLowerCase();
    const existing = this.sitesMap.get(key) || this.sitesMap.get(raw.toLowerCase());
    if (!existing) return null;
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    this.sitesMap.set(key, updated);
    const serialized = JSON.stringify(Object.fromEntries(this.sitesMap.entries()), null, 2);
    await this.enqueueAtomicWrite(SERVER_ENV.paths.sitesDbFile, serialized);
    return updated;
  }

  /**
   * Deletes a published site by slug.
   * @param {string} slug
   * @returns {Promise<boolean>}
   */
  async deleteSite(slug) {
    this.init();
    const raw = String(slug || '').trim();
    const decoded = decodeURIComponent(raw).toLowerCase();
    const targetKey = this.sitesMap.has(decoded)
      ? decoded
      : (this.sitesMap.has(raw.toLowerCase()) ? raw.toLowerCase() : null);
    if (!targetKey) return false;
    this.sitesMap.delete(targetKey);
    const serialized = JSON.stringify(Object.fromEntries(this.sitesMap.entries()), null, 2);
    await this.enqueueAtomicWrite(SERVER_ENV.paths.sitesDbFile, serialized);
    return true;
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
