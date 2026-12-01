/**
 * @file api/sites/[slug].js
 * @description Vercel Serverless Function fetching a celebration site by slug from the backend.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';
import { handleCorsAndMethod } from '../_lib/cors.js';
import { proxyJsonToBackend } from '../_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['GET', 'OPTIONS'] })) return;

  const { slug } = req.query || {};
  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ success: false, error: 'Missing slug' });
  }

  return proxyJsonToBackend(req, res, {
    targetPath: `/api/sites/${encodeURIComponent(slug)}`,
    timeoutMs: SERVER_ENV.timeouts.siteReadMs,
    errorMessage: 'Could not reach database server'
  });
}
