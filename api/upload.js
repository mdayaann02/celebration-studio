/**
 * @file api/upload.js
 * @description Vercel Serverless Function proxying single-part media uploads to backend storage.
 */

import { handleCorsAndMethod } from './_lib/cors.js';
import { proxyStreamToBackend } from './_lib/proxy.js';

export const config = {
  api: {
    bodyParser: false
  }
};

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['POST', 'OPTIONS'], extraHeaders: ['Authorization'] })) return;
  return proxyStreamToBackend(req, res, '/api/upload', 'Failed to upload to backend server');
}
