/**
 * @file server/routes/mediaRoutes.js
 * @description Routes for private user media uploads, owner/admin-only access enforcement,
 * user media vault management, and YouTube playlist metadata fetching.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { Router } from 'express';
import { SERVER_ENV } from '../../config/serverEnv.js';
import {
  classifyMedia,
  processUploadChunk,
  uploadChunkMiddleware,
  uploadSingleMiddleware,
  validateMediaMagicBytes
} from '../services/uploadService.js';
import { fetchYoutubeMetadata } from '../services/youtubeService.js';
import { userAuthService } from '../services/userAuthService.js';
import { paymentService } from '../services/paymentService.js';
import { siteRepository } from '../services/siteRepository.js';
import { mediaVaultService } from '../services/mediaVaultService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const mediaRouter = Router();
const uploadLimiter = createRateLimiter({ maxRequests: 240 });
const youtubeLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });

function requireUploadUser(req, res, next) {
  const user = userAuthService.extractUserFromRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      authRequired: true,
      error: 'Please sign in before uploading photos or songs.'
    });
  }
  req.authUser = user;
  return next();
}

mediaRouter.get('/api/fetch-playlist', youtubeLimiter, asyncHandler(async (req, res) => {
  const result = await fetchYoutubeMetadata(req.query?.url);
  if (!result.success) {
    return res.status(result.status || 404).json({
      success: false,
      error: result.error || 'Could not fetch YouTube songs from the provided URL'
    });
  }
  return res.json({
    success: true,
    playlistTitle: result.playlistTitle,
    tracks: result.tracks
  });
}));

mediaRouter.post(
  '/api/upload',
  uploadLimiter,
  requireUploadUser,
  uploadSingleMiddleware.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const headBuf = await fsp.readFile(req.file.path).then((b) => b.subarray(0, 512)).catch(() => Buffer.alloc(0));
    const ext = path.extname(req.file.filename || '').toLowerCase();
    if (!validateMediaMagicBytes(headBuf, ext)) {
      await fsp.rm(req.file.path, { force: true }).catch(() => {});
      return res.status(400).json({ success: false, error: 'Invalid or unsafe media file content.' });
    }

    const { kind } = classifyMedia(req.file.mimetype, req.file.originalname);
    const record = await mediaVaultService.registerUpload({
      ownerUserId: req.authUser.id,
      ownerEmail: req.authUser.email,
      filename: req.file.filename,
      kind,
      mimetype: req.file.mimetype,
      size: req.file.size,
      originalName: req.file.originalname
    });

    return res.json({
      success: true,
      mediaId: record.id,
      url: record.url,
      filename: record.filename,
      kind: record.kind,
      mimetype: record.mimetype,
      size: record.size
    });
  })
);

mediaRouter.post(
  '/api/upload-chunk',
  uploadLimiter,
  requireUploadUser,
  uploadChunkMiddleware.single('chunk'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No chunk uploaded' });
    }
    const result = await processUploadChunk({
      buffer: req.file.buffer,
      body: req.body || {},
      ownerUserId: req.authUser.id
    });
    if (result.complete && result.filename) {
      const record = await mediaVaultService.registerUpload({
        ownerUserId: req.authUser.id,
        ownerEmail: req.authUser.email,
        filename: result.filename,
        kind: result.kind,
        mimetype: result.mimetype,
        size: result.size,
        originalName: result.originalName
      });
      result.mediaId = record.id;
      result.url = record.url;
    }
    return res.json(result);
  })
);

mediaRouter.get('/api/user/media', requireUploadUser, (req, res) => {
  const ut = userAuthService.signUserMediaToken(req.authUser.id);
  const items = mediaVaultService.listByOwner(req.authUser.id).map((it) => ({
    ...it,
    signedUrl: `${it.url}?ut=${encodeURIComponent(ut)}`
  }));
  return res.json({ success: true, items });
});

mediaRouter.delete('/api/user/media/:mediaId', requireUploadUser, asyncHandler(async (req, res) => {
  const removed = await mediaVaultService.deleteMedia(req.params.mediaId, req.authUser.id, false);
  if (!removed) {
    return res.status(404).json({ success: false, error: 'Media item not found' });
  }
  return res.json({ success: true, id: removed.id });
}));

mediaRouter.get('/api/media/file/:ownerId/:filename', (req, res) => {
  const ownerId = String(req.params.ownerId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = String(req.params.filename || '');
  if (!ownerId || !filename || path.basename(filename) !== filename || filename.includes('..') || filename.includes('/')) {
    return res.status(400).json({ success: false, error: 'Invalid media path' });
  }

  let authorized = false;

  // 1. Authenticated owner via Bearer header
  const authUser = userAuthService.extractUserFromRequest(req);
  if (authUser && authUser.id === ownerId) {
    authorized = true;
  }

  // 2. Scoped owner query token (?ut=...)
  if (!authorized && req.query?.ut && userAuthService.verifyUserMediaToken(String(req.query.ut), ownerId)) {
    authorized = true;
  }

  // 3. Developer admin session (header or query token ?at=...)
  if (!authorized) {
    const headerAdmin = req.get('x-admin-token') || (req.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    if (headerAdmin && paymentService.verifyAdminToken(headerAdmin)) {
      authorized = true;
    } else if (req.query?.at && userAuthService.verifyAdminMediaToken(String(req.query.at))) {
      authorized = true;
    }
  }

  // 4. Signed published celebration recipient capability (?st=<slug>&sig=<hmac>)
  if (!authorized && req.query?.st && req.query?.sig) {
    const slug = String(req.query.st).trim().toLowerCase();
    const sig = String(req.query.sig).trim();
    if (userAuthService.verifySiteMediaToken(ownerId, filename, slug, sig)) {
      const site = siteRepository.getSiteBySlug(slug);
      if (site && !site.accessRevoked && (!site.ownerUserId || site.ownerUserId === ownerId)) {
        const serialized = JSON.stringify(site.data || {});
        if (serialized.includes(filename) || serialized.includes(encodeURIComponent(filename))) {
          authorized = true;
        }
      }
    }
  }

  if (!authorized) {
    return res.status(403).json({
      success: false,
      error: 'Private media: accessible only to the account owner and developer.'
    });
  }

  const diskPath = path.resolve(mediaVaultService.getDiskPath(ownerId, filename));
  const vaultRoot = path.resolve(SERVER_ENV.paths.privateUploadsDir);
  if (!diskPath.startsWith(`${vaultRoot}${path.sep}`)) {
    return res.status(400).json({ success: false, error: 'Invalid media path' });
  }
  if (!fs.existsSync(diskPath)) {
    return res.status(404).json({ success: false, error: 'Media file not found' });
  }

  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const meta = mediaVaultService.findFile(ownerId, filename);
  if (meta?.mimetype && !/svg|html|xml|script/i.test(meta.mimetype)) {
    res.type(meta.mimetype);
  }
  return res.sendFile(diskPath);
});
