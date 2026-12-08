/**
 * @file functions/uploads/[[catchall]].js
 * @description Cloudflare Pages proxy forwarding `/uploads/*` media requests to configured `BACKEND_ORIGIN`.
 */

export async function onRequest(context) {
  if (!['GET', 'HEAD'].includes(context.request.method)) {
    return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  const url = new URL(context.request.url);
  const backendOrigin = (context.env?.BACKEND_ORIGIN || 'https://155.248.255.29.sslip.io').replace(/\/+$/, '');
  const targetUrl = new URL(url.pathname + url.search, backendOrigin);

  const headers = new Headers(context.request.headers);
  headers.delete('host');
  headers.set('x-forwarded-host', url.host);
  headers.set('x-forwarded-proto', url.protocol.replace(':', ''));

  const requestInit = {
    method: context.request.method,
    headers,
    redirect: 'follow',
    signal: AbortSignal.timeout(25000)
  };

  try {
    return await fetch(new Request(targetUrl, requestInit));
  } catch {
    return new Response(
      JSON.stringify({ success: false, error: 'Upstream media server unreachable' }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
