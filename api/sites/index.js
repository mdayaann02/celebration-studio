/**
 * @file api/sites/index.js
 * @description Vercel Serverless Function publishing a celebration site to the backend.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';
import { handleCorsAndMethod } from '../_lib/cors.js';
import { proxyJsonToBackend } from '../_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['POST', 'OPTIONS'], extraHeaders: ['Authorization'] })) return;

  return proxyJsonToBackend(req, res, {
    targetPath: '/api/sites',
    timeoutMs: SERVER_ENV.timeouts.siteWriteMs,
    errorMessage: 'Backend database unreachable'
  });
}
