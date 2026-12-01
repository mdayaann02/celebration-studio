/**
 * @file api/museum/sync.js
 * @description Vercel Serverless Proxy for Museum & Ever Tide HTTP multiplayer sync.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';
import { handleCorsAndMethod } from '../_lib/cors.js';
import { proxyJsonToBackend } from '../_lib/proxy.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['POST', 'OPTIONS'], noStore: true })) return;

  return proxyJsonToBackend(req, res, {
    targetPath: '/api/museum/sync',
    timeoutMs: SERVER_ENV.timeouts.syncMs,
    fallbackBody: { peers: [], actions: [] },
    errorMessage: 'Upstream sync error'
  });
}
