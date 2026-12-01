/**
 * @file api/health.js
 * @description Vercel Serverless health check verifying interconnection with the configured backend server.
 */

import { SERVER_ENV } from '../config/serverEnv.js';
import { handleCorsAndMethod } from './_lib/cors.js';

export default async function handler(req, res) {
  if (handleCorsAndMethod(req, res, { methods: ['GET', 'OPTIONS'], noStore: true })) return;

  const startTime = Date.now();
  let backendStatus = 'unreachable';
  let backendData = null;
  let latencyMs = 0;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SERVER_ENV.timeouts.healthMs);

  try {
    const upstreamRes = await fetch(`${SERVER_ENV.backendOrigin}/api/health`, {
      signal: controller.signal
    });
    latencyMs = Date.now() - startTime;
    if (upstreamRes.ok) {
      backendStatus = 'connected';
      backendData = await upstreamRes.json();
    }
  } catch (err) {
    backendStatus = 'error';
    backendData = { message: err instanceof Error ? err.message : String(err) };
  } finally {
    clearTimeout(timeout);
  }

  return res.status(backendStatus === 'connected' ? 200 : 502).json({
    ok: backendStatus === 'connected',
    architecture: {
      frontend: `Vercel Edge Network (${SERVER_ENV.publicVercelUrl})`,
      backend: SERVER_ENV.backendOrigin,
      storage: 'Backend Persistent Disk (/data/sites.json & /uploads)',
      repository: 'GitHub (mdayaann02/celebration-studio)'
    },
    interconnection: {
      status: backendStatus,
      latencyMs,
      backendTimestamp: backendData?.timestamp || null
    },
    timestamp: new Date().toISOString()
  });
}
