/**
 * Post-build pre-renderer for sub-routes + 404.html so static hosting (Cloudflare Pages, Vercel, etc.)
 * serves complete server-rendered semantic HTML, JSON-LD, FAQ schema, breadcrumbs, and canonicals under 2s.
 */
import fs from 'node:fs';
import path from 'node:path';
import { SEO_ROUTES, renderSsrHtmlDocument, buildNotFoundHtml } from '../shared/seoRoutes.js';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('prerender-seo: dist/index.html missing');
  process.exit(1);
}

const baseHtml = fs.readFileSync(templatePath, 'utf8');

for (const route of Object.values(SEO_ROUTES)) {
  const rendered = renderSsrHtmlDocument(baseHtml, route);
  if (route.path === '/') {
    // Also keep root SSR HTML intact for immediate crawler readability on `/`
    fs.writeFileSync(templatePath, rendered, 'utf8');
    continue;
  }
  const cleanRel = route.path.replace(/^\//, '').replace(/\/+$/, '');
  const subDir = path.join(distDir, cleanRel);
  fs.mkdirSync(subDir, { recursive: true });
  fs.writeFileSync(path.join(subDir, 'index.html'), rendered, 'utf8');
}

// Write true HTTP 404 fallback page with noindex
fs.writeFileSync(path.join(distDir, '404.html'), buildNotFoundHtml('/404'), 'utf8');
console.log(`Pre-rendered ${Object.keys(SEO_ROUTES).length} SEO routes + 404.html into dist/`);
