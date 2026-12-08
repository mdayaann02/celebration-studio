/**
 * @file api/default-site.js
 * @description Vercel Serverless Function proxying default site config to backend.
 */

import { SERVER_ENV } from '../config/serverEnv.js';
import { handleCorsAndMethod } from './_lib/cors.js';
import { proxyJsonToBackend } from './_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['GET', 'POST', 'OPTIONS'], extraHeaders: ['x-admin-token', 'Authorization'] })) return;

  return proxyJsonToBackend(req, res, {
    targetPath: '/api/default-site',
    timeoutMs: SERVER_ENV.timeouts.defaultSiteMs,
    errorMessage: 'Could not reach backend database'
  });
}
