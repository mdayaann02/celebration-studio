/**
 * @file server/services/uploadService.js
 * @description Media upload directories, Multer configuration, streaming chunk assembly,
 * and periodic stale temp-upload cleanup.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { SERVER_ENV } from '../../config/serverEnv.js';
import { ensurePrivateUserDir } from './mediaVaultService.js';

const assemblingUploads = new Set();

export function ensureUploadDirectories() {
  const { uploadsDir, imagesDir, audioDir, videosDir, tempUploadsDir, privateUploadsDir } = SERVER_ENV.paths;
  [uploadsDir, imagesDir, audioDir, videosDir, tempUploadsDir, privateUploadsDir].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

export function classifyMedia(mimetype = '', originalName = '') {
  const isAudio = Boolean(
    mimetype.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg)$/i.test(originalName)
  );
  const isVideo = Boolean(
    mimetype.startsWith('video/') || /\.(mp4|webm|mov|mkv)$/i.test(originalName)
  );
  const { imagesDir, audioDir, videosDir } = SERVER_ENV.paths;
  const targetDir = isAudio ? audioDir : isVideo ? videosDir : imagesDir;
  const urlPrefix = isAudio ? '/uploads/audio' : isVideo ? '/uploads/videos' : '/uploads/images';
  const kind = isAudio ? 'audio' : isVideo ? 'video' : 'image';
  const defaultExt = isVideo ? '.mp4' : isAudio ? '.mp3' : '.jpg';
  return { isAudio, isVideo, kind, targetDir, urlPrefix, defaultExt };
}

export const SAFE_MEDIA_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif',
  '.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac',
  '.mp4', '.webm', '.mov'
]);

export function validateMediaMagicBytes(buffer, ext = '') {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;
  const cleanExt = String(ext || '').toLowerCase();
  const b0 = buffer[0];
  const b1 = buffer[1];
  const b2 = buffer[2];
  const b3 = buffer[3];

  // Block disguised HTML/SVG/XML/script payloads regardless of extension
  const headText = buffer.subarray(0, Math.min(512, buffer.length)).toString('utf8').trimStart().toLowerCase();
  if (
    headText.startsWith('<!doctype') ||
    headText.startsWith('<html') ||
    headText.startsWith('<svg') ||
    headText.startsWith('<?xml') ||
    headText.startsWith('<?php') ||
    headText.startsWith('<!--') ||
    headText.startsWith('<body') ||
    headText.startsWith('<iframe') ||
    headText.startsWith('<script')
  ) {
    return false;
  }

  if (cleanExt === '.jpg' || cleanExt === '.jpeg') return b0 === 0xff && b1 === 0xd8 && b2 === 0xff;
  if (cleanExt === '.png') return b0 === 0x89 && b1 === 0x50 && b2 === 0x4e && b3 === 0x47;
  if (cleanExt === '.gif') return b0 === 0x47 && b1 === 0x49 && b2 === 0x46 && b3 === 0x38;
  if (cleanExt === '.webp') {
    return buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return true;
}

export function isAllowedMediaFile(mimetype = '', originalName = '') {
  const mime = String(mimetype || '').toLowerCase().trim();
  const ext = path.extname(String(originalName || '').trim()).toLowerCase();
  if (/svg|html|xml|javascript|ecmascript|php|script/i.test(mime)) return false;
  if (ext && !SAFE_MEDIA_EXTENSIONS.has(ext)) return false;
  if (mime && !mime.startsWith('image/') && !mime.startsWith('audio/') && !mime.startsWith('video/') && mime !== 'application/octet-stream') {
    return false;
  }
  return Boolean(ext || mime);
}

export function buildUniqueFilename(originalName, fallbackExt = '.jpg') {
  const rawExt = path.extname(originalName || '').toLowerCase();
  const ext = SAFE_MEDIA_EXTENSIONS.has(rawExt) ? rawExt : fallbackExt;
  const cleanBase = path.basename(originalName || 'media', rawExt).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48) || 'media';
  const rand = crypto.randomBytes(3).toString('hex');
  return `${Date.now()}_${rand}_${cleanBase}${ext}`;
}

ensureUploadDirectories();

export const uploadSingleMiddleware = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      if (req.authUser?.id) {
        cb(null, ensurePrivateUserDir(req.authUser.id));
        return;
      }
      const { targetDir } = classifyMedia(file.mimetype, file.originalname);
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const { defaultExt } = classifyMedia(file.mimetype, file.originalname);
      cb(null, buildUniqueFilename(file.originalname, defaultExt));
    }
  }),
  fileFilter: (_req, file, cb) => {
    if (!isAllowedMediaFile(file.mimetype, file.originalname)) {
      const err = new Error('Unsupported or unsafe media file type. Upload JPG, PNG, WebP, GIF, MP3, WAV, M4A, MP4, or WebM.');
      err.status = 400;
      cb(err);
      return;
    }
    cb(null, true);
  },
  limits: { fileSize: SERVER_ENV.limits.maxUploadBytes }
});

export const uploadChunkMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: SERVER_ENV.limits.maxChunkBytes }
});

/**
 * Stores an incoming chunk and sequentially streams all chunks into the final asset file
 * once all parts arrive (avoids loading entire multi-MB videos into memory).
 * @param {{ buffer: Buffer, body: object }} params
 */
export async function processUploadChunk({ buffer, body, ownerUserId }) {
  const uploadId = String(body.uploadId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const chunkIndex = Number.parseInt(body.chunkIndex, 10);
  const totalChunks = Number.parseInt(body.totalChunks, 10);
  const originalName = String(body.filename || 'media.mp4');
  const mimetype = String(body.mimetype || 'video/mp4');

  if (!isAllowedMediaFile(mimetype, originalName)) {
    const err = new Error('Unsupported or unsafe media file type.');
    err.status = 400;
    throw err;
  }

  if (
    !uploadId ||
    Number.isNaN(chunkIndex) ||
    Number.isNaN(totalChunks) ||
    totalChunks <= 0 ||
    totalChunks > 100 ||
    chunkIndex < 0 ||
    chunkIndex >= totalChunks
  ) {
    const err = new Error('Invalid chunk metadata');
    err.status = 400;
    throw err;
  }

  const uploadKey = `${ownerUserId || 'anon'}_${uploadId}`;
  const chunkDir = path.join(SERVER_ENV.paths.tempUploadsDir, uploadKey);
  await fsp.mkdir(chunkDir, { recursive: true });
  await fsp.writeFile(path.join(chunkDir, `part_${chunkIndex}`), buffer);

  const parts = (await fsp.readdir(chunkDir)).filter((f) => /^part_\d+$/.test(f));
  if (parts.length < totalChunks || assemblingUploads.has(uploadKey)) {
    return {
      success: true,
      complete: false,
      chunkIndex,
      totalChunks,
      received: parts.length
    };
  }

  assemblingUploads.add(uploadKey);

  const { kind, targetDir, urlPrefix, defaultExt } = classifyMedia(mimetype, originalName);
  const uniqueFilename = buildUniqueFilename(originalName, defaultExt);
  const finalExt = path.extname(uniqueFilename).toLowerCase();
  const finalDestDir = ownerUserId ? ensurePrivateUserDir(ownerUserId) : targetDir;
  const finalDestPath = path.join(finalDestDir, uniqueFilename);

  const writeStream = fs.createWriteStream(finalDestPath);
  let streamErr = null;
  writeStream.on('error', (err) => {
    streamErr = err;
  });
  let totalAssembledBytes = 0;
  try {
    for (let i = 0; i < totalChunks; i += 1) {
      if (streamErr) throw streamErr;
      const partPath = path.join(chunkDir, `part_${i}`);
      if (!fs.existsSync(partPath)) {
        const missingErr = new Error(`Missing chunk ${i} during reassembly`);
        missingErr.status = 500;
        throw missingErr;
      }
      const chunkData = await fsp.readFile(partPath);
      if (i === 0 && !validateMediaMagicBytes(chunkData, finalExt)) {
        const badErr = new Error('File content does not match a valid media format.');
        badErr.status = 400;
        throw badErr;
      }
      totalAssembledBytes += chunkData.length;
      if (totalAssembledBytes > SERVER_ENV.limits.maxUploadBytes) {
        const sizeErr = new Error('Assembled upload exceeds maximum allowed size.');
        sizeErr.status = 413;
        throw sizeErr;
      }
      if (!writeStream.write(chunkData)) {
        await new Promise((resolve, reject) => {
          const onDrain = () => {
            cleanupListeners();
            resolve();
          };
          const onErr = (e) => {
            cleanupListeners();
            reject(e);
          };
          const cleanupListeners = () => {
            writeStream.off('drain', onDrain);
            writeStream.off('error', onErr);
          };
          writeStream.once('drain', onDrain);
          writeStream.once('error', onErr);
        });
      }
    }
    if (streamErr) throw streamErr;
    await new Promise((resolve, reject) => {
      writeStream.once('finish', resolve);
      writeStream.once('error', reject);
      writeStream.end();
    });
  } catch (err) {
    writeStream.destroy();
    await fsp.rm(finalDestPath, { force: true }).catch(() => {});
    throw err;
  } finally {
    assemblingUploads.delete(uploadKey);
    fsp.rm(chunkDir, { recursive: true, force: true }).catch(() => {});
  }

  const stats = await fsp.stat(finalDestPath);
  const publicUrl = ownerUserId
    ? `/api/media/file/${encodeURIComponent(ownerUserId)}/${encodeURIComponent(uniqueFilename)}`
    : `${urlPrefix}/${uniqueFilename}`;
  return {
    success: true,
    complete: true,
    url: publicUrl,
    filename: uniqueFilename,
    originalName,
    kind,
    mimetype,
    size: stats.size
  };
}

/**
 * Periodically removes abandoned temp upload folders older than `TEMP_UPLOAD_TTL_MS`.
 */
export function startTempUploadCleanup() {
  const interval = setInterval(async () => {
    try {
      const { tempUploadsDir } = SERVER_ENV.paths;
      if (!fs.existsSync(tempUploadsDir)) return;
      const entries = await fsp.readdir(tempUploadsDir, { withFileTypes: true });
      const cutoff = Date.now() - SERVER_ENV.limits.tempUploadTtlMs;
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const fullPath = path.join(tempUploadsDir, entry.name);
        const st = await fsp.stat(fullPath).catch(() => null);
        if (st && st.mtimeMs < cutoff) {
          await fsp.rm(fullPath, { recursive: true, force: true }).catch(() => {});
        }
      }
    } catch {
      // ignore background cleanup failures
    }
  }, 15 * 60 * 1000);
  interval.unref();
  return interval;
}
