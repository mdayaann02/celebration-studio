/**
 * @file src/services/mediaUploadService.js
 * @description Media upload service supporting single-part upload, chunked upload for large videos,
 * IndexedDB offline video caching, and image data-URL compression fallback.
 */

import { buildApiUrl } from '../config/env.js';
import { MEDIA_DB_CONFIG, UPLOAD_CONFIG } from '../config/constants.js';
import { compressImageToDataUrl, prepareImageForUpload } from './imageOptimizer.js';
import { getAuthHeaders, getAuthState, resolveAuthorizedMediaUrl } from './authService.js';
import { reportError } from './errorService.js';

function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser'));
      return;
    }
    const req = indexedDB.open(MEDIA_DB_CONFIG.dbName, 1);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(MEDIA_DB_CONFIG.storeName)) {
        db.createObjectStore(MEDIA_DB_CONFIG.storeName);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

/**
 * Saves a media blob into IndexedDB for offline/instant playback.
 * @param {string} key
 * @param {Blob} blob
 * @returns {Promise<boolean>}
 */
export async function saveMediaToIndexedDB(key, blob) {
  try {
    const db = await openMediaDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_DB_CONFIG.storeName, 'readwrite');
      tx.objectStore(MEDIA_DB_CONFIG.storeName).put(blob, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
    });
  } catch (err) {
    reportError(err, 'mediaUploadService.saveMediaToIndexedDB', { silent: true });
    return false;
  }
}

/**
 * Retrieves a cached media blob from IndexedDB.
 * @param {string} key
 * @returns {Promise<Blob | null>}
 */
export async function getMediaFromIndexedDB(key) {
  try {
    const db = await openMediaDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_DB_CONFIG.storeName, 'readonly');
      const req = tx.objectStore(MEDIA_DB_CONFIG.storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('IndexedDB read failed'));
    });
  } catch (err) {
    reportError(err, 'mediaUploadService.getMediaFromIndexedDB', { silent: true });
    return null;
  }
}

async function uploadInChunks(file, isVideo, onProgress) {
  const { chunkSizeBytes } = UPLOAD_CONFIG;
  const totalChunks = Math.ceil(file.size / chunkSizeBytes);
  const uploadId = `up_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  let finalResponse = null;
  for (let i = 0; i < totalChunks; i += 1) {
    const start = i * chunkSizeBytes;
    const end = Math.min(file.size, start + chunkSizeBytes);
    const chunkBlob = file.slice(start, end);

    const formData = new FormData();
    formData.append('chunk', chunkBlob, file.name || 'media.mp4');
    formData.append('uploadId', uploadId);
    formData.append('chunkIndex', String(i));
    formData.append('totalChunks', String(totalChunks));
    formData.append('filename', file.name || 'media.mp4');
    formData.append('mimetype', file.type || 'video/mp4');

    if (typeof onProgress === 'function') {
      onProgress(Math.round(((i + 1) / totalChunks) * 100));
    }

    const res = await fetch(buildApiUrl('/api/upload-chunk'), {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData
    });

    if (res.status === 401) {
      throw new Error('Please sign in first so your uploads stay saved privately on your account.');
    }
    if (!res.ok) {
      throw new Error(`Chunk ${i + 1}/${totalChunks} upload failed (HTTP ${res.status})`);
    }

    const json = await res.json();
    if (json.complete && json.url) {
      finalResponse = json;
    }
  }

  if (finalResponse?.url) {
    return {
      success: true,
      url: resolveAuthorizedMediaUrl(finalResponse.url),
      canonicalUrl: finalResponse.url,
      isServer: true,
      isVideo
    };
  }
  throw new Error('Chunked upload completed without a file URL');
}

async function uploadSinglePart(file, isImage, isVideo, onProgress) {
  const payload = isImage
    ? await prepareImageForUpload(file, UPLOAD_CONFIG.maxImageDimensionPx, UPLOAD_CONFIG.uploadJpegQuality)
    : file;

  const formData = new FormData();
  formData.append('file', payload);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPLOAD_CONFIG.singleUploadTimeoutMs);

  try {
    const res = await fetch(buildApiUrl('/api/upload'), {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData,
      signal: controller.signal
    });
    if (res.status === 401) {
      const err = new Error('Please sign in first so your uploads stay saved privately on your account.');
      err.authRequired = true;
      throw err;
    }
    if (!res.ok) {
      throw new Error(`Upload failed with HTTP ${res.status}`);
    }
    const json = await res.json();
    if (json.success && json.url) {
      if (typeof onProgress === 'function') onProgress(100);
      return {
        success: true,
        url: resolveAuthorizedMediaUrl(json.url),
        canonicalUrl: json.url,
        isServer: true,
        isVideo
      };
    }
    throw new Error(json.error || 'Server upload did not return a URL');
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Uploads an image, audio, or video file to the authenticated user's private backend vault.
 * @param {File} file
 * @param {(pct: number) => void} [onProgress]
 * @returns {Promise<{ success: boolean, url?: string, canonicalUrl?: string, authRequired?: boolean, isServer?: boolean, isVideo?: boolean, isAudio?: boolean, isLocalBlob?: boolean, warning?: string, error?: string }>}
 */
export async function uploadFile(file, onProgress) {
  if (!file) {
    return { success: false, error: 'No file selected.' };
  }

  if (!getAuthState().token) {
    return {
      success: false,
      authRequired: true,
      error: 'Please sign in before uploading photos or songs.'
    };
  }

  const isVideo = Boolean(file.type?.startsWith('video/') || file.name?.match(/\.(mp4|webm|mov|mkv)$/i));
  const isImage = Boolean(file.type?.startsWith('image/'));

  let localBlobUrl = null;
  if (isVideo) {
    try {
      localBlobUrl = URL.createObjectURL(file);
      await saveMediaToIndexedDB(MEDIA_DB_CONFIG.museumVideoKey, file);
    } catch (err) {
      reportError(err, 'mediaUploadService.cacheVideo', { silent: true });
    }
  }

  if (file.size > UPLOAD_CONFIG.chunkThresholdBytes) {
    try {
      return await uploadInChunks(file, isVideo, onProgress);
    } catch (err) {
      reportError(err, 'mediaUploadService.chunkUpload', { silent: true });
      if (isVideo && localBlobUrl) {
        return {
          success: true,
          url: localBlobUrl,
          isLocalBlob: true,
          isVideo: true,
          warning: 'Saved to browser storage.'
        };
      }
    }
  }

  try {
    return await uploadSinglePart(file, isImage, isVideo, onProgress);
  } catch (err) {
    reportError(err, 'mediaUploadService.singleUpload', { silent: true });
  }

  if (isImage) {
    return compressImageToDataUrl(
      file,
      UPLOAD_CONFIG.fallbackMaxWidthPx,
      UPLOAD_CONFIG.fallbackJpegQuality
    );
  }

  if (isVideo && localBlobUrl) {
    return {
      success: true,
      url: localBlobUrl,
      isLocalBlob: true,
      isVideo: true,
      warning: 'Saved to browser storage.'
    };
  }

  return {
    success: false,
    isAudio: true,
    error: 'Direct file upload could not connect to server. Please select a built-in option or paste a direct URL!'
  };
}
