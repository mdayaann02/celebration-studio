/**
 * @file functions/uploads/[[catchall]].js
 * @description Cloudflare Pages proxy forwarding `/uploads/*` media requests to configured `BACKEND_ORIGIN`.
 */

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const backendOrigin = (context.env?.BACKEND_ORIGIN || 'http://155.248.255.29:3000').replace(/\/+$/, '');
  const targetUrl = new URL(url.pathname + url.search, backendOrigin);

  const requestInit = {
    method: context.request.method,
    headers: context.request.headers,
    redirect: 'follow'
  };

  if (!['GET', 'HEAD'].includes(context.request.method)) {
    requestInit.body = context.request.body;
  }

  try {
    return await fetch(new Request(targetUrl, requestInit));
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: 'Upstream media server unreachable', details: err.message }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
