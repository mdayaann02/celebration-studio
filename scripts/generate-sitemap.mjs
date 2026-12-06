/**
 * Generates public/sitemap.xml from shared/seoRoutes.js (ensuring every indexable route, including /plus, is listed).
 */
import fs from 'node:fs';
import path from 'node:path';
import { SEO_ROUTES, SITE_ORIGIN } from '../shared/seoRoutes.js';

const today = new Date().toISOString().slice(0, 10);

function getPriority(route) {
  if (route.path === '/') return { changefreq: 'daily', priority: '1.0' };
  if (route.kind === 'seo-landing') return { changefreq: 'weekly', priority: '0.9' };
  if (route.kind === 'plus') return { changefreq: 'weekly', priority: '0.85' };
  return { changefreq: 'monthly', priority: '0.4' };
}

const urls = Object.values(SEO_ROUTES).map((route) => {
  const { changefreq, priority } = getPriority(route);
  return `  <url>
    <loc>${SITE_ORIGIN}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;

const outPath = path.resolve(process.cwd(), 'public/sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated sitemap.xml with ${urls.length} URLs -> ${outPath}`);
