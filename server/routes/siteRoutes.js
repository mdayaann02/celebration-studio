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
import { paymentService } from '../services/paymentService.js';
import { userAuthService } from '../services/userAuthService.js';
import { decoratePrivateMediaUrls, stripPrivateMediaQueryTokens } from '../services/mediaVaultService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const siteRouter = Router();
const writeLimiter = createRateLimiter();

siteRouter.post('/api/sites', writeLimiter, asyncHandler(async (req, res) => {
  const authUser = userAuthService.extractUserFromRequest(req);
  if (!authUser) {
    return res.status(401).json({
      success: false,
      authRequired: true,
      error: 'Please sign in before publishing your celebration website.'
    });
  }

  const { templateId, data, customSlug, unlockToken } = req.body || {};
  if (!templateId || !data || typeof data !== 'object') {
    return res.status(400).json({ success: false, error: 'Missing templateId or data' });
  }

  const canonicalId = resolveTemplateId(templateId);
  const pricing = paymentService.calculatePrice(canonicalId);
  const config = paymentService.getPublicConfig();

  let paymentMeta = {
    paymentStatus: 'free',
    paymentOrderId: null
  };

  if (config.paywallEnabled && !pricing.isFree) {
    const verifiedToken = paymentService.verifyUnlockToken(unlockToken, canonicalId, authUser.id);
    if (!verifiedToken) {
      return res.status(402).json({
        success: false,
        paymentRequired: true,
        error: 'Valid unused payment verification is required before publishing this celebration link.'
      });
    }
    paymentMeta = {
      paymentStatus: verifiedToken.mode === 'free' ? 'free' : 'paid',
      paymentOrderId: verifiedToken.orderId || null
    };
  }

  const cleanData = stripPrivateMediaQueryTokens(data);
  const record = await siteRepository.saveSite({
    templateId: canonicalId,
    data: cleanData,
    customSlug
  });

  await siteRepository.updateSiteMeta(record.slug, {
    ...paymentMeta,
    ownerUserId: authUser.id,
    ownerEmail: authUser.email
  });
  if (paymentMeta.paymentOrderId) {
    await paymentService.attachSlugToOrder(paymentMeta.paymentOrderId, record.slug);
  }

  const fwdHost = req.get('x-forwarded-host') || '';
  const rawHost = fwdHost || req.get('host') || '';
  const cloudHost = SERVER_ENV.publicCloudOrigin.replace(/^https?:\/\//, '');
  const cleanHost = rawHost.includes(cloudHost)
    ? cloudHost
    : rawHost.replace(/:3000$/, '');
  const proto = req.get('x-forwarded-proto') || (cleanHost.includes('pages.dev') ? 'https' : req.protocol || 'http');

  const fullUrl = `${proto}://${cleanHost}/s/${record.slug}`;
  const directIpUrl = `${SERVER_ENV.publicCloudOrigin}/s/${record.slug}`;
  const vercelUrl = `${SERVER_ENV.publicVercelUrl}/s/${record.slug}`;

  return res.json({
    success: true,
    slug: record.slug,
    path: `/s/${record.slug}`,
    fullUrl,
    directIpUrl,
    vercelUrl,
    paymentStatus: paymentMeta.paymentStatus
  });
}));

siteRouter.get('/api/sites/:slug', (req, res) => {
  const site = siteRepository.getSiteBySlug(req.params.slug);
  if (!site) {
    return res.status(404).json({ success: false, error: 'Website not found' });
  }
  if (site.accessRevoked) {
    return res.status(403).json({
      success: false,
      revoked: true,
      error: 'This celebration link has been paused by the administrator.'
    });
  }
  const signedData = decoratePrivateMediaUrls(site.data || {}, (rawUrl, ownerId, filename) => {
    if (site.ownerUserId && site.ownerUserId !== ownerId) return rawUrl;
    const sig = userAuthService.signSiteMediaToken(ownerId, filename, site.slug);
    const sep = rawUrl.includes('?') ? '&' : '?';
    return `${rawUrl}${sep}st=${encodeURIComponent(site.slug)}&sig=${encodeURIComponent(sig)}`;
  });
  return res.json({ success: true, site: { ...site, data: signedData } });
});

siteRouter.post('/api/default-site', writeLimiter, asyncHandler(async (req, res) => {
  const adminToken = req.get('x-admin-token') || (req.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!paymentService.verifyAdminToken(adminToken)) {
    return res.status(403).json({ success: false, error: 'Developer authorization required to update global default site.' });
  }
  const { templateId, data } = req.body || {};
  if (!templateId || !data || typeof data !== 'object') {
    return res.status(400).json({ success: false, error: 'Missing templateId or data' });
  }
  await siteRepository.saveDefaultSite(resolveTemplateId(templateId), stripPrivateMediaQueryTokens(data));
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
