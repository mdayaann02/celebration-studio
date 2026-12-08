/**
 * @file api/admin.js
 * @description Vercel Serverless catch-all proxy for `/api/admin/*` developer dashboard routes.
 */

import { SERVER_ENV } from '../config/serverEnv.js';
import { handleCorsAndMethod } from './_lib/cors.js';
import { proxyJsonToBackend } from './_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, {
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    extraHeaders: ['x-admin-token', 'Authorization'],
    noStore: true
  })) return;

  const routeParam = Array.isArray(req.query?.route) ? req.query.route.join('/') : (req.query?.route || '');
  const cleanRoute = String(routeParam).replace(/^\/+/, '');
  const rawUrl = String(req.url || '');
  const [rawPath, rawQuery = ''] = rawUrl.split('?');
  const baseTarget = cleanRoute
    ? `/api/admin/${cleanRoute}`
    : (rawPath.startsWith('/api/admin/') ? rawPath : '/api/admin');
  const targetPath = rawQuery ? `${baseTarget}?${rawQuery}` : baseTarget;

  return proxyJsonToBackend(req, res, {
    targetPath,
    timeoutMs: SERVER_ENV.timeouts.siteWriteMs,
    errorMessage: 'Admin dashboard backend unreachable'
  });
}
