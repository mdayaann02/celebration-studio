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
import { ensureUploadDirectories, startTempUploadCleanup } from './services/uploadService.js';
import { securityHeaders, errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './routes/healthRoutes.js';
import { siteRouter } from './routes/siteRoutes.js';
import { mediaRouter } from './routes/mediaRoutes.js';
import { museumRouter } from './routes/museumRoutes.js';
import { paymentRouter } from './routes/paymentRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { attachMuseumWebSocket } from './ws/museumSocketServer.js';

ensureUploadDirectories();
siteRepository.init();
paymentService.init();
userAuthService.init();
mediaVaultService.init();
userDraftsService.init();
startTempUploadCleanup();

const app = express();
app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(cors({ origin: SERVER_ENV.corsOrigin }));
app.use(express.json({
  limit: SERVER_ENV.limits.maxJsonLimit,
  verify: (req, _res, buf) => {
    if (req.originalUrl && req.originalUrl.startsWith('/api/payments/webhook')) {
      req.rawBody = buf.toString('utf8');
    }
  }
}));
app.use(express.urlencoded({ extended: true }));

// Static uploaded assets with sensible cache headers
app.use('/uploads', express.static(SERVER_ENV.paths.uploadsDir, {
  maxAge: '7d',
  etag: true
}));

// Modular API routers
app.use(healthRouter);
app.use(mediaRouter);
app.use(siteRouter);
app.use(museumRouter);
app.use(paymentRouter);
app.use(adminRouter);
app.use(authRouter);

// Serve Vite built frontend
if (fs.existsSync(SERVER_ENV.paths.distDir)) {
  app.use(express.static(SERVER_ENV.paths.distDir));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    return res.sendFile(path.join(SERVER_ENV.paths.distDir, 'index.html'));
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
    await siteRepository.flush();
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
