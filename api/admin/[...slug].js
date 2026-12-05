/**
 * @file api/admin/[...slug].js
 * @description Vercel Serverless catch-all proxy for `/api/admin/*` developer dashboard routes.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';
import { handleCorsAndMethod } from '../_lib/cors.js';
import { proxyJsonToBackend } from '../_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, {
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    extraHeaders: ['x-admin-token', 'Authorization'],
    noStore: true
  })) return;

  const rawUrl = String(req.url || '');
  const fallbackSlug = req.query?.['...slug'] ?? req.query?.slug;
  const segments = Array.isArray(fallbackSlug) ? fallbackSlug : [fallbackSlug].filter(Boolean);
  const targetPath = rawUrl.startsWith('/api/admin')
    ? rawUrl
    : `/api/admin/${segments.join('/')}`;

  return proxyJsonToBackend(req, res, {
    targetPath,
    timeoutMs: SERVER_ENV.timeouts.siteWriteMs,
    errorMessage: 'Admin dashboard backend unreachable'
  });
}
