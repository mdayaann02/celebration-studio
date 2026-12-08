/**
 * @file server/routes/siteRoutes.js
 * @description Routes for publishing celebration sites, fetching by slug, and managing default site config.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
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
const passcodeLimiter = createRateLimiter({ windowMs: 5 * 60 * 1000, maxRequests: 15 });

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
  let reservedToken = null;

  if (config.paywallEnabled && !pricing.isFree) {
    const verifiedToken = paymentService.verifyAndReserveUnlockToken(unlockToken, canonicalId, authUser.id);
    if (!verifiedToken) {
      return res.status(402).json({
        success: false,
        paymentRequired: true,
        error: 'Valid unused payment verification is required before publishing this celebration link.'
      });
    }
    reservedToken = verifiedToken;
    paymentMeta = {
      paymentStatus: verifiedToken.mode === 'free' ? 'free' : 'paid',
      paymentOrderId: verifiedToken.orderId || null
    };
  }

  let record;
  try {
    const cleanData = stripPrivateMediaQueryTokens(data);
    record = await siteRepository.saveSite({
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
      await paymentService.commitUnlockReservation(
        paymentMeta.paymentOrderId,
        reservedToken?.reservationId,
        record.slug,
        canonicalId
      );
    }
  } catch (err) {
    if (paymentMeta.paymentOrderId && reservedToken?.reservationId) {
      paymentService.releaseUnlockReservation(paymentMeta.paymentOrderId, reservedToken.reservationId);
    }
    throw err;
  }

  const remainingSlots = paymentMeta.paymentOrderId
    ? (() => {
        const order = paymentService.db?.orders?.find((o) => o.orderId === paymentMeta.paymentOrderId);
        if (!order) return 0;
        const used = Array.isArray(order.publishedSlugs) ? order.publishedSlugs.length : (order.slug ? 1 : 0);
        return Math.max(0, Number(order.itemsCount || 1) - used);
      })()
    : 0;

  const trustedHost = (() => {
    try {
      return new URL(SERVER_ENV.publicVercelUrl).host;
    } catch {
      return 'celebration-studio.pages.dev';
    }
  })();
  const cloudHost = SERVER_ENV.publicCloudOrigin.replace(/^https?:\/\//, '').split('/')[0];
  const rawCandidate = String(req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const allowedHosts = new Set([trustedHost, cloudHost, 'celebration-studio-02.vercel.app', 'celebration-studio.pages.dev', '155.248.255.29.sslip.io']);
  const hostNoPort = rawCandidate.replace(/:3000$/, '');
  const cleanHost = (allowedHosts.has(hostNoPort) || /^[a-z0-9-]+\.celebration-studio\.pages\.dev$/i.test(hostNoPort))
    ? hostNoPort
    : trustedHost;
  const proto = cleanHost === cloudHost ? 'http' : 'https';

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
    paymentStatus: paymentMeta.paymentStatus,
    remainingSlots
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

  // Never expose creator passcode to public viewers; signal server verification when countdown lock is active
  const publicData = { ...signedData };
  const hasPasscode = Boolean(String(publicData.passcode || '').trim());
  delete publicData.passcode;
  const isCountdownActive = Boolean(
    publicData.enableCountdownLock &&
    publicData.eventDate &&
    Number.isFinite(new Date(publicData.eventDate).getTime()) &&
    Date.now() < new Date(publicData.eventDate).getTime()
  );
  if (isCountdownActive) {
    publicData.passcodeServerVerified = hasPasscode;
  }

  return res.json({
    success: true,
    site: {
      slug: site.slug,
      templateId: site.templateId,
      data: publicData,
      createdAt: site.createdAt || null,
      updatedAt: site.updatedAt || null,
      paymentStatus: site.paymentStatus || 'free'
    }
  });
});

siteRouter.post('/api/sites/:slug/verify-passcode', passcodeLimiter, (req, res) => {
  const site = siteRepository.getSiteBySlug(req.params.slug);
  if (!site) {
    return res.status(404).json({ success: false, error: 'Website not found' });
  }
  if (site.accessRevoked) {
    return res.status(403).json({ success: false, error: 'This celebration link has been paused.' });
  }
  const entered = String(req.body?.passcode || '').trim();
  const expected = String(site.data?.passcode || '').trim();
  if (!expected) {
    return res.status(403).json({ success: false, valid: false, error: 'Creator passcode is not configured for this link' });
  }
  if (!entered) {
    return res.status(400).json({ success: false, error: 'Passcode is required' });
  }
  const a = Buffer.from(entered, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  const valid = a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!valid) {
    return res.status(401).json({ success: false, valid: false, error: 'Incorrect passcode' });
  }
  return res.json({ success: true, valid: true });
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
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const distIndex = path.join(SERVER_ENV.paths.distDir, 'index.html');
  if (fs.existsSync(distIndex)) {
    return res.sendFile(distIndex);
  }
  return res.redirect(`/#site=${encodeURIComponent(req.params.slug)}`);
});
