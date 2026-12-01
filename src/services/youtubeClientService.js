/**
 * @file src/services/youtubeClientService.js
 * @description Client service to fetch YouTube playlist and single-track metadata via `/api/fetch-playlist`.
 */

import { buildApiUrl } from '../config/env.js';

/**
 * Fetches tracks from a YouTube playlist or video URL.
 * @param {string} rawUrl
 * @returns {Promise<{ success: boolean, playlistTitle?: string, tracks?: Array, error?: string }>}
 */
export async function fetchYoutubeTracks(rawUrl) {
  const cleanUrl = (rawUrl || '').trim();
  if (!cleanUrl) {
    return { success: false, error: 'Please paste a YouTube song or playlist link first.' };
  }

  try {
    const res = await fetch(buildApiUrl(`/api/fetch-playlist?url=${encodeURIComponent(cleanUrl)}`));
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success || !Array.isArray(json.tracks) || json.tracks.length === 0) {
      return {
        success: false,
        error: json.error || 'Could not load songs from that YouTube link.'
      };
    }
    return {
      success: true,
      playlistTitle: json.playlistTitle || 'YouTube Playlist',
      tracks: json.tracks
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error fetching YouTube tracks.'
    };
  }
}
