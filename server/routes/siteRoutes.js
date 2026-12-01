/**
 * @file server/routes/siteRoutes.js
 * @description Routes for publishing celebration sites, fetching by slug, and managing default site config.
 */

import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { SERVER_ENV } from '../../config/serverEnv.js';
import { resolveTemplateId } from '../../shared/templateAliases.js';
import { siteRepository } from '../services/siteRepository.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const siteRouter = Router();
const writeLimiter = createRateLimiter();

siteRouter.post('/api/sites', writeLimiter, asyncHandler(async (req, res) => {
  const { templateId, data, customSlug } = req.body || {};
  if (!templateId || !data || typeof data !== 'object') {
    return res.status(400).json({ success: false, error: 'Missing templateId or data' });
  }

  const record = await siteRepository.saveSite({
    templateId: resolveTemplateId(templateId),
    data,
    customSlug
  });

  const rawHost = req.get('host') || '';
  const cloudHost = SERVER_ENV.publicCloudOrigin.replace(/^https?:\/\//, '');
  const cleanHost = rawHost.includes(cloudHost)
    ? cloudHost
    : rawHost.replace(/:3000$/, '');

  const fullUrl = `http://${cleanHost}/s/${record.slug}`;
  const directIpUrl = `${SERVER_ENV.publicCloudOrigin}/s/${record.slug}`;
  const vercelUrl = `${SERVER_ENV.publicVercelUrl}/s/${record.slug}`;

  return res.json({
    success: true,
    slug: record.slug,
    path: `/s/${record.slug}`,
    fullUrl,
    directIpUrl,
    vercelUrl
  });
}));

siteRouter.get('/api/sites/:slug', (req, res) => {
  const site = siteRepository.getSiteBySlug(req.params.slug);
  if (!site) {
    return res.status(404).json({ success: false, error: 'Website not found' });
  }
  return res.json({ success: true, site });
});

siteRouter.post('/api/default-site', writeLimiter, asyncHandler(async (req, res) => {
  const { templateId, data } = req.body || {};
  if (!templateId || !data || typeof data !== 'object') {
    return res.status(400).json({ success: false, error: 'Missing templateId or data' });
  }
  await siteRepository.saveDefaultSite(resolveTemplateId(templateId), data);
  return res.json({ success: true });
}));

siteRouter.get(['/api/default-site', '/api/published'], (_req, res) => {
  const site = siteRepository.getDefaultSite();
  if (site) {
    return res.json({ success: true, site });
  }
  return res.json({ success: false, message: 'No custom default site set yet' });
});

siteRouter.get('/s/:slug', (req, res) => {
  const distIndex = path.join(SERVER_ENV.paths.distDir, 'index.html');
  if (fs.existsSync(distIndex)) {
    return res.sendFile(distIndex);
  }
  return res.redirect(`/#site=${encodeURIComponent(req.params.slug)}`);
});
