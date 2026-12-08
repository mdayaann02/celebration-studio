/**
 * @file api/upload-chunk.js
 * @description Vercel Serverless Function proxying chunked media uploads to backend storage.
 */

import { handleCorsAndMethod } from './_lib/cors.js';
import { proxyStreamToBackend } from './_lib/proxy.js';

export const config = {
  api: {
    bodyParser: false
  }
};

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['POST', 'OPTIONS'], extraHeaders: ['Authorization', 'X-Requested-With'] })) {
    return;
  }
  return proxyStreamToBackend(req, res, '/api/upload-chunk', 'Failed to forward chunk to backend server');
}
