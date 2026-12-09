/**
 * @file server/index.js
 * @description Celebration Studio Express + WebSocket Server entry point with graceful shutdown.
 */

import fs from 'fs';
import path from 'path';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { SERVER_ENV } from '../config/serverEnv.js';
import { siteRepository } from './services/siteRepository.js';
import { paymentService } from './services/paymentService.js';
import { userAuthService } from './services/userAuthService.js';
import { mediaVaultService } from './services/mediaVaultService.js';
import { userDraftsService } from './services/userDraftsService.js';
import { waitlistService } from './services/waitlistService.js';
import { ensureUploadDirectories, startTempUploadCleanup } from './services/uploadService.js';
import { securityHeaders, errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './routes/healthRoutes.js';
import { siteRouter } from './routes/siteRoutes.js';
import { mediaRouter } from './routes/mediaRoutes.js';
import { museumRouter } from './routes/museumRoutes.js';
import { paymentRouter } from './routes/paymentRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { waitlistRouter } from './routes/waitlistRoutes.js';
import { attachMuseumWebSocket } from './ws/museumSocketServer.js';
import {
  getSeoRoute,
  buildMarkdownDocument,
  renderSsrHtmlDocument,
  buildNotFoundHtml,
  normalizeRoutePath
} from '../shared/seoRoutes.js';
import { isLaunchLocked } from '../shared/launchConfig.js';

ensureUploadDirectories();
siteRepository.init();
paymentService.init();
userAuthService.init();
mediaVaultService.init();
userDraftsService.init();
waitlistService.init();
startTempUploadCleanup();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(securityHeaders);

const ALLOWED_CORS_ORIGINS = new Set([
  'https://celebration-studio.pages.dev',
  'https://celebration-studio-02.vercel.app',
  'https://155.248.255.29.sslip.io',
  'http://155.248.255.29',
  'http://155.248.255.29:3000',
  ...(!SERVER_ENV.isProduction ? [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
  ] : [])
]);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (SERVER_ENV.corsOrigin && SERVER_ENV.corsOrigin !== '*') {
      const allowed = SERVER_ENV.corsOrigin.split(',').map((s) => s.trim());
      return callback(null, allowed.includes(origin));
    }
    if (
      ALLOWED_CORS_ORIGINS.has(origin) ||
      /^https:\/\/[a-z0-9-]+\.celebration-studio\.pages\.dev$/i.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(null, false);
  }
}));
app.use(express.json({
  limit: SERVER_ENV.limits.maxJsonLimit,
  verify: (req, _res, buf) => {
    if (req.originalUrl && req.originalUrl.startsWith('/api/payments/webhook')) {
      req.rawBody = buf.toString('utf8');
    }
  }
}));
app.use(express.urlencoded({ extended: true }));

// Static legacy assets with active-script extension blocking
app.use('/uploads', (req, res, next) => {
  if (/\.(svg|html?|xhtml|js|mjs|php|xml|sh)$/i.test(req.path || '')) {
    return res.status(403).json({ success: false, error: 'Blocked file type' });
  }
  return next();
}, express.static(SERVER_ENV.paths.uploadsDir, {
  maxAge: '7d',
  etag: true,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
  }
}));

// Modular API routers
app.use(healthRouter);
app.use(mediaRouter);
app.use(siteRouter);
app.use(museumRouter);
app.use(paymentRouter);
app.use(adminRouter);
app.use(authRouter);
app.use(waitlistRouter);

// Serve Vite built frontend with full SSR metadata/content + true HTTP 404 handling
if (fs.existsSync(SERVER_ENV.paths.distDir)) {
  const indexHtmlPath = path.join(SERVER_ENV.paths.distDir, 'index.html');
  app.use(express.static(SERVER_ENV.paths.distDir, { index: false, redirect: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    const normPath = normalizeRoutePath(req.path);
    const seoRoute = getSeoRoute(normPath);

    if (seoRoute && fs.existsSync(indexHtmlPath)) {
      const accept = String(req.get('accept') || '').toLowerCase();
      const locked = isLaunchLocked() && seoRoute.kind !== 'legal';
      if (accept.includes('text/markdown') && !accept.includes('text/html')) {
        res.setHeader('X-Robots-Tag', 'index, follow');
        res.setHeader('Vary', 'Accept');
        return res.status(200).type('text/markdown; charset=utf-8').send(buildMarkdownDocument(seoRoute, locked));
      }
      const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
      res.setHeader('X-Robots-Tag', 'index, follow');
      return res.status(200).type('html').send(renderSsrHtmlDocument(baseHtml, seoRoute));
    }

    if (
      req.path.startsWith('/s/') ||
      normPath === '/dev-dashboard' ||
      normPath === '/admin' ||
      normPath === '/studio' ||
      normPath === '/login' ||
      normPath === '/signin'
    ) {
      if (fs.existsSync(indexHtmlPath)) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        return res.sendFile(indexHtmlPath);
      }
      return next();
    }

    if (/\.[a-z0-9]{1,8}$/i.test(req.path)) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
      return res.status(404).type('html').send(buildNotFoundHtml(req.path));
    }

    res.setHeader('X-Robots-Tag', 'noindex, follow');
    return res.status(404).type('html').send(buildNotFoundHtml(req.path));
  });
}

// 404 for unknown API routes + centralized error handler
app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, error: 'API endpoint not found' });
});
app.use(errorHandler);

const server = http.createServer(app);
const wss = attachMuseumWebSocket(server);

server.listen(SERVER_ENV.port, SERVER_ENV.host, () => {
  console.log(`🚀 Celebration Studio Server & WebSocket running at http://${SERVER_ENV.host}:${SERVER_ENV.port}`);
});

async function shutdown(signal) {
  console.log(`[Server] Received ${signal}, shutting down gracefully...`);
  try {
    wss.close();
    await Promise.allSettled([
      siteRepository.flush(),
      paymentService.flush(),
      userAuthService.flush(),
      mediaVaultService.flush(),
      userDraftsService.flush(),
      waitlistService.flush()
    ]);
  } catch (err) {
    console.error('[Server] Flush error during shutdown:', err);
  }
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('[Server] Unhandled promise rejection:', reason);
});
