/**
 * @file api/payments.js
 * @description Vercel Serverless catch-all proxy for `/api/payments/*` routes.
 */

import { SERVER_ENV } from '../config/serverEnv.js';
import { handleCorsAndMethod } from './_lib/cors.js';
import { proxyJsonToBackend } from './_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, {
    methods: ['GET', 'POST', 'OPTIONS'],
    extraHeaders: ['x-razorpay-signature', 'x-signature', 'x-event', 'x-event-id'],
    noStore: true
  })) return;

  const routeParam = Array.isArray(req.query?.route) ? req.query.route.join('/') : (req.query?.route || '');
  const cleanRoute = String(routeParam).replace(/^\/+/, '');
  const rawPath = String(req.url || '').split('?')[0];
  const targetPath = cleanRoute
    ? `/api/payments/${cleanRoute}`
    : (rawPath.startsWith('/api/payments/') ? rawPath : '/api/payments');

  return proxyJsonToBackend(req, res, {
    targetPath,
    timeoutMs: SERVER_ENV.timeouts.siteWriteMs,
    errorMessage: 'Payment service unreachable'
  });
}
