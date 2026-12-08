/**
 * @file server/services/youtubeService.js
 * @description Shared YouTube playlist and single-track oEmbed metadata scraper.
 * Used by both Express (`server/routes/mediaRoutes.js`) and Vercel (`api/fetch-playlist.js`).
 */

import { SERVER_ENV } from '../../config/serverEnv.js';

const TITLE_NOISE_REGEX = /[\(\[](Official|Music Video|Video|Lyrics|Audio|HD|4K|Visualizer|Lyric Video)[\)\]]/gi;

function sanitizeTitle(raw) {
  return String(raw || 'YouTube Track').replace(TITLE_NOISE_REGEX, '').trim() || 'YouTube Track';
}

function extractTracksFromYtData(data) {
  const playlistTitle =
    data?.metadata?.playlistMetadataRenderer?.title ||
    data?.header?.playlistHeaderRenderer?.title?.simpleText ||
    data?.microformat?.microformatDataRenderer?.title ||
    'Romantic YouTube Playlist';

  const tracks = [];
  const seenIds = new Set();

  function addTrack(vId, rawTitle, artist, duration = '3:30') {
    if (!vId || seenIds.has(vId)) return;
    seenIds.add(vId);
    const index = tracks.length + 1;
    tracks.push({
      id: index,
      title: sanitizeTitle(rawTitle),
      artist: artist || 'YouTube Artist',
      src: `https://www.youtube.com/watch?v=${vId}`,
      videoId: vId,
      tag: `TRACK ${String(index).padStart(2, '0')} 🌸`,
      duration
    });
  }

  function walk(node, depth = 0) {
    if (!node || typeof node !== 'object' || depth > 24 || tracks.length >= 50) return;

    if (node.lockupViewModel && node.lockupViewModel.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO') {
      const vm = node.lockupViewModel;
      const meta = vm.metadata?.lockupMetadataViewModel;
      const title = meta?.title?.content || vm.rendererContext?.accessibilityContext?.label || 'YouTube Track';
      const artist =
        meta?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content ||
        'YouTube Artist';
      addTrack(vm.contentId, title, artist, '3:30');
    } else if (node.playlistVideoRenderer) {
      const p = node.playlistVideoRenderer;
      const title = p.title?.runs?.map((r) => r.text).join('') || p.title?.simpleText || 'YouTube Track';
      const artist = p.shortBylineText?.runs?.map((r) => r.text).join('') || 'YouTube Artist';
      addTrack(p.videoId, title, artist, p.lengthText?.simpleText || '3:30');
    }

    for (const key of Object.keys(node)) {
      walk(node[key], depth + 1);
    }
  }

  walk(data);
  return { playlistTitle, tracks: tracks.slice(0, 50) };
}

/**
 * Fetches YouTube playlist tracks or single-video metadata via oEmbed fallback.
 * @param {string} rawUrl
 * @returns {Promise<{ success: boolean, playlistTitle?: string, tracks?: Array, error?: string, status?: number }>}
 */
export async function fetchYoutubeMetadata(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { success: false, status: 400, error: 'Missing url parameter' };
  }

  const cleanUrl = rawUrl.trim();
  if (cleanUrl.length > 500) {
    return { success: false, status: 400, error: 'YouTube URL is too long' };
  }

  let playlistId = null;
  let videoId = null;

  const isBarePlaylistId = /^(PL|RD|FL|UU|LL)[a-zA-Z0-9_-]{8,80}$/.test(cleanUrl);
  if (!isBarePlaylistId) {
    try {
      const parsed = new URL(cleanUrl);
      const host = parsed.hostname.toLowerCase();
      if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(host)) {
        return { success: false, status: 400, error: 'Only youtube.com and youtu.be URLs are allowed' };
      }
    } catch {
      return { success: false, status: 400, error: 'Invalid YouTube URL' };
    }
  }

  const listMatch = cleanUrl.match(/[?&]list=([a-zA-Z0-9_-]{8,80})/);
  if (listMatch) {
    playlistId = listMatch[1];
  } else if (isBarePlaylistId) {
    playlistId = cleanUrl;
  }

  const vMatch = cleanUrl.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  if (vMatch) {
    videoId = vMatch[1];
  }

  // 1. Scrape playlist page if playlistId is present
  if (playlistId) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SERVER_ENV.timeouts.youtubeMs);
    try {
      const response = await fetch(`https://www.youtube.com/playlist?list=${playlistId}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9'
        },
        signal: controller.signal
      });

      if (response.ok) {
        const rawText = await response.text();
        const html = rawText.slice(0, 2_000_000);
        const markerIdx = html.indexOf('ytInitialData');
        if (markerIdx !== -1) {
          const braceStart = html.indexOf('{', markerIdx);
          const scriptEnd = html.indexOf('</script>', braceStart);
          if (braceStart !== -1 && scriptEnd !== -1) {
            let candidate = html.slice(braceStart, scriptEnd).trim();
            if (candidate.endsWith(';')) candidate = candidate.slice(0, -1).trim();
            const data = JSON.parse(candidate);
            const { playlistTitle, tracks } = extractTracksFromYtData(data);
            if (tracks.length > 0) {
              return { success: true, status: 200, playlistTitle, tracks };
            }
          }
        }
      }
    } catch (err) {
      console.warn('[YouTubeService] Playlist scrape error:', err.message);
    } finally {
      clearTimeout(timeout);
    }
  }

  // 2. Fallback to single video oEmbed
  if (videoId || !isBarePlaylistId) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SERVER_ENV.timeouts.youtubeMs);
    try {
      const targetUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : cleanUrl;
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`,
        { signal: controller.signal }
      );
      if (oembedRes.ok) {
        const oeData = await oembedRes.json();
        const title = sanitizeTitle(oeData.title || 'YouTube Song');
        return {
          success: true,
          status: 200,
          playlistTitle: title,
          tracks: [
            {
              id: 1,
              title,
              artist: oeData.author_name || 'YouTube Artist',
              src: targetUrl,
              videoId: videoId || '',
              tag: 'OUR THEME 🌸',
              duration: '3:45'
            }
          ]
        };
      }
    } catch (err) {
      console.warn('[YouTubeService] oEmbed fetch error:', err.message);
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    success: false,
    status: 404,
    error: 'Could not fetch YouTube songs from the provided URL'
  };
}
