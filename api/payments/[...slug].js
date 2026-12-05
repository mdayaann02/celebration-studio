/**
 * @file api/payments/[...slug].js
 * @description Vercel Serverless catch-all proxy for `/api/payments/*` routes.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';
import { handleCorsAndMethod } from '../_lib/cors.js';
import { proxyJsonToBackend } from '../_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, {
    methods: ['GET', 'POST', 'OPTIONS'],
    extraHeaders: ['x-razorpay-signature'],
    noStore: true
  })) return;

  const segments = Array.isArray(req.query?.slug) ? req.query.slug : [req.query?.slug].filter(Boolean);
  const targetPath = `/api/payments/${segments.join('/')}`;

  return proxyJsonToBackend(req, res, {
    targetPath,
    timeoutMs: SERVER_ENV.timeouts.siteWriteMs,
    errorMessage: 'Payment service unreachable'
  });
}
