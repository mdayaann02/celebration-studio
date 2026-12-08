/**
 * @file api/_lib/proxy.js
 * @description Shared upstream proxy utility for forwarding Vercel API calls to the configured backend origin.
 */

import { SERVER_ENV } from '../../config/serverEnv.js';

/**
 * Proxies a JSON request to the configured `BACKEND_ORIGIN` with timeout and structured error handling.
 * @param {object} req
 * @param {object} res
 * @param {object} options
 * @param {string} options.targetPath
 * @param {number} [options.timeoutMs=15000]
 * @param {object} [options.fallbackBody]
 * @param {string} [options.errorMessage='Backend database unreachable']
 */
export async function proxyJsonToBackend(req, res, {
  targetPath,
  timeoutMs = 15000,
  fallbackBody = null,
  errorMessage = 'Backend database unreachable'
}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const forwardHeaders = { 'Content-Type': 'application/json' };
    for (const h of ['x-admin-token', 'x-plus-token', 'authorization', 'x-razorpay-signature', 'x-signature', 'x-event', 'x-event-id']) {
      if (req.headers?.[h]) forwardHeaders[h] = req.headers[h];
    }

    const fetchOptions = {
      method: req.method,
      headers: forwardHeaders,
      signal: controller.signal
    };

    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.body !== undefined && req.body !== '') {
      fetchOptions.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
    const upstreamRes = await fetch(`${SERVER_ENV.backendOrigin}${cleanPath}`, fetchOptions);
    const data = await upstreamRes.json().catch(() => ({}));
    return res.status(upstreamRes.status).json(data);
  } catch (err) {
    return res.status(502).json({
      ...(fallbackBody || {}),
      error: errorMessage,
      details: err instanceof Error ? err.message : String(err)
    });
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Proxies a raw streaming request (e.g., multipart file upload) to the configured `BACKEND_ORIGIN`.
 * @param {object} req
 * @param {object} res
 * @param {string} targetPath
 * @param {string} errorMessage
 */
export async function proxyStreamToBackend(req, res, targetPath, errorMessage = 'Failed to upload to backend server') {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SERVER_ENV.timeouts.siteWriteMs || 25000);
  try {
    const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
    const headers = {
      'content-type': req.headers['content-type'] || '',
      ...(req.headers['content-length'] ? { 'content-length': req.headers['content-length'] } : {}),
      ...(req.headers['authorization'] ? { authorization: req.headers['authorization'] } : {})
    };
    const upstreamRes = await fetch(`${SERVER_ENV.backendOrigin}${cleanPath}`, {
      method: 'POST',
      headers,
      body: req,
      duplex: 'half',
      signal: controller.signal
    });

    const data = await upstreamRes.json().catch(() => ({}));
    return res.status(upstreamRes.status).json(data);
  } catch (err) {
    return res.status(502).json({
      error: errorMessage,
      details: err instanceof Error ? err.message : String(err)
    });
  } finally {
    clearTimeout(timeout);
  }
}
