/**
 * @file functions/s/[[slug]].js
 * @description Dynamic WhatsApp / Social OpenGraph meta rewriter for `/s/:slug` celebration links on Cloudflare Pages.
 */

function toAbsoluteUrl(rawUrl, origin, fallbackUrl) {
  const val = String(rawUrl || '').trim();
  if (!val || val.startsWith('data:') || val.startsWith('blob:')) return fallbackUrl;
  if (val.startsWith('https://') || val.startsWith('http://')) return val;
  if (val.startsWith('/')) return `${origin}${val}`;
  return `${origin}/${val}`;
}

function noindexFallback(assetRes) {
  const transformed = new HTMLRewriter()
    .on('meta[name="robots"]', {
      element(el) { el.setAttribute('content', 'noindex, nofollow'); }
    })
    .transform(assetRes);
  const headers = new Headers(transformed.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(transformed.body, { status: transformed.status, headers });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const slug = url.pathname.replace(/^\/s\//, '').split('/')[0]?.trim();
  const assetRes = await context.env.ASSETS.fetch(new Request(new URL('/', url.origin), context.request));
  if (!slug || !assetRes.ok) return assetRes.ok ? noindexFallback(assetRes) : assetRes;

  const backendOrigin = (context.env?.BACKEND_ORIGIN || 'https://155.248.255.29.sslip.io').replace(/\/+$/, '');
  const fallbackImg = `${url.origin}/images/showcase/hero-cards.webp`;

  let site = null;
  try {
    const apiRes = await fetch(`${backendOrigin}/api/sites/${encodeURIComponent(slug)}`, {
      signal: AbortSignal.timeout(2500),
      headers: { Accept: 'application/json' }
    });
    if (apiRes.ok) {
      const json = await apiRes.json();
      const record = json?.site || json;
      if (json?.success && record?.data) site = record;
    }
  } catch {
    return noindexFallback(assetRes);
  }

  if (!site) return noindexFallback(assetRes);

  const d = site.data || {};
  const recipient = String(d.recipientName || d.partnerName || 'Someone Special').trim();
  const title = `A Special Celebration for ${recipient} ✨`;
  const rawDesc =
    d.museumSubtitle ||
    d.letterGreeting ||
    d.heroSubtitle ||
    d.introSubtitle ||
    `Open this personalized interactive celebration website made just for ${recipient}.`;
  const description = String(rawDesc).replace(/\s+/g, ' ').trim().slice(0, 155);

  const firstPhoto =
    d.photos?.[0]?.image ||
    d.photos?.[0]?.url ||
    d.heroImage ||
    d.couplePhoto ||
    (site.templateId ? `/images/previews/${site.templateId}.webp` : '');
  const ogImage = toAbsoluteUrl(firstPhoto, url.origin, fallbackImg);

  const transformed = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(`${title} — Celebration Studio`);
      }
    })
    .on('meta[name="robots"]', {
      element(el) { el.setAttribute('content', 'noindex, nofollow'); }
    })
    .on('link[rel="canonical"]', {
      element(el) { el.setAttribute('href', `${url.origin}/s/${encodeURIComponent(slug)}`); }
    })
    .on('meta[name="description"]', {
      element(el) { el.setAttribute('content', description); }
    })
    .on('meta[property="og:title"]', {
      element(el) { el.setAttribute('content', title); }
    })
    .on('meta[property="og:description"]', {
      element(el) { el.setAttribute('content', description); }
    })
    .on('meta[property="og:image"]', {
      element(el) { el.setAttribute('content', ogImage); }
    })
    .on('meta[name="twitter:title"]', {
      element(el) { el.setAttribute('content', title); }
    })
    .on('meta[name="twitter:description"]', {
      element(el) { el.setAttribute('content', description); }
    })
    .on('meta[name="twitter:image"]', {
      element(el) { el.setAttribute('content', ogImage); }
    })
    .transform(assetRes);
  const headers = new Headers(transformed.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(transformed.body, { status: transformed.status, headers });
}
