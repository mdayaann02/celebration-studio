/**
 * @file server/middleware/errorHandler.js
 * @description Express async error wrapper, security headers, sliding-window rate limiter, and centralized error middleware.
 */

import multer from 'multer';
import { SERVER_ENV } from '../../config/serverEnv.js';

/**
 * Wraps async Express route handlers to forward rejections to `errorHandler`.
 * @param {Function} fn
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Adds basic hardening HTTP headers without breaking embedded iframes or media streaming.
 */
export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  next();
}

/**
 * Lightweight sliding-window IP rate limiter for write/upload API routes.
 */
export function createRateLimiter({
  windowMs = SERVER_ENV.rateLimit.windowMs,
  maxRequests = SERVER_ENV.rateLimit.maxRequests
} = {}) {
  const hits = new Map();

  const cleanup = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [ip, record] of hits.entries()) {
      if (record.resetAt < cutoff) hits.delete(ip);
    }
  }, windowMs);
  cleanup.unref();

  return (req, res, next) => {
    const cfIp = req.get?.('cf-connecting-ip');
    const xff = req.get?.('x-forwarded-for');
    const rawIp = cfIp || (xff ? String(xff).split(',')[0] : '') || req.ip || req.socket?.remoteAddress || 'unknown';
    const ip = String(rawIp).split(',')[0].trim();
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || now > entry.resetAt) {
      if (!entry && hits.size >= 10000) {
        const oldestKey = hits.keys().next().value;
        if (oldestKey !== undefined) hits.delete(oldestKey);
      }
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(ip, entry);
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please slow down and try again shortly.'
      });
    }

    return next();
  };
}

/**
 * Centralized Express error handler returning structured JSON payloads.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    const isTooLarge = err.code === 'LIMIT_FILE_SIZE';
    return res.status(isTooLarge ? 413 : 400).json({
      success: false,
      error: isTooLarge ? 'Uploaded file exceeds the maximum allowed size.' : err.message
    });
  }

  const status = err?.status || err?.statusCode || 500;
  const message = status >= 500
    ? 'Internal server error'
    : (err?.message || 'Request failed');
  if (status >= 500) {
    console.error('[ServerError]', err);
  }

  return res.status(status).json({
    success: false,
    error: message
  });
}
