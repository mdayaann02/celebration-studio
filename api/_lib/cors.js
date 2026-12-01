/**
 * @file api/_lib/cors.js
 * @description Shared CORS, OPTIONS preflight, and method validation helpers for Vercel Serverless Functions.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';

/**
 * Sets standard CORS headers and handles OPTIONS preflight requests.
 * Returns `true` if the response has already been sent (e.g., OPTIONS or disallowed method).
 * @param {object} req
 * @param {object} res
 * @param {{ methods?: string[], extraHeaders?: string[], noStore?: boolean }} [options]
 * @returns {boolean}
 */
export function handleCorsAndMethod(req, res, {
  methods = ['GET', 'POST', 'OPTIONS'],
  extraHeaders = [],
  noStore = false
} = {}) {
  const allowHeaders = ['Content-Type', ...extraHeaders].join(', ');
  res.setHeader('Access-Control-Allow-Origin', SERVER_ENV.corsOrigin);
  res.setHeader('Access-Control-Allow-Methods', methods.join(', '));
  res.setHeader('Access-Control-Allow-Headers', allowHeaders);

  if (noStore) {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
  }

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return true;
  }

  if (!methods.includes(req.method)) {
    res.status(405).json({ success: false, error: 'Method not allowed' });
    return true;
  }

  return false;
}
