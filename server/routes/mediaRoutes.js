/**
 * @file server/routes/mediaRoutes.js
 * @description Routes for single-part media uploads, chunked uploads, and YouTube playlist metadata fetching.
 */

import { Router } from 'express';
import {
  classifyMedia,
  processUploadChunk,
  uploadChunkMiddleware,
  uploadSingleMiddleware
} from '../services/uploadService.js';
import { fetchYoutubeMetadata } from '../services/youtubeService.js';
import { asyncHandler, createRateLimiter } from '../middleware/errorHandler.js';

export const mediaRouter = Router();
const uploadLimiter = createRateLimiter({ maxRequests: 240 });

mediaRouter.get('/api/fetch-playlist', asyncHandler(async (req, res) => {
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

mediaRouter.post('/api/upload', uploadLimiter, uploadSingleMiddleware.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }

  const { urlPrefix } = classifyMedia(req.file.mimetype, req.file.originalname);
  return res.json({
    success: true,
    url: `${urlPrefix}/${req.file.filename}`,
    filename: req.file.filename,
    mimetype: req.file.mimetype,
    size: req.file.size
  });
});

mediaRouter.post(
  '/api/upload-chunk',
  uploadLimiter,
  uploadChunkMiddleware.single('chunk'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No chunk uploaded' });
    }
    const result = await processUploadChunk({
      buffer: req.file.buffer,
      body: req.body || {}
    });
    return res.json(result);
  })
);
