/**
 * @file api/fetch-playlist.js
 * @description Vercel Serverless Function fetching YouTube playlist/track metadata via shared youtubeService.
 */

import { handleCorsAndMethod } from './_lib/cors.js';
import { fetchYoutubeMetadata } from '../server/services/youtubeService.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['GET', 'OPTIONS'] })) return;

  try {
    const result = await fetchYoutubeMetadata(req.query?.url);
    if (!result.success) {
      return res.status(result.status || 404).json({
        success: false,
        error: result.error || 'Could not fetch YouTube songs from the provided URL'
      });
    }

    return res.status(200).json({
      success: true,
      playlistTitle: result.playlistTitle,
      tracks: result.tracks
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: err?.message || 'Failed to fetch YouTube playlist metadata'
    });
  }
}
