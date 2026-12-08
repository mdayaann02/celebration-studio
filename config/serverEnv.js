/**
 * @file config/serverEnv.js
 * @description Centralized environment configuration for the Express server and serverless API proxies.
 * All secrets, origins, paths, and scaling limits live here instead of being hardcoded in route handlers.
 */

import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

/**
 * Parses a positive integer environment variable with a safe fallback.
 * @param {string | undefined} rawValue
 * @param {number} fallback
 * @returns {number}
 */
function parsePositiveInt(rawValue, fallback) {
  const parsed = Number.parseInt(rawValue ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(ROOT_DIR, 'uploads');

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(ROOT_DIR, 'data');

export const SERVER_ENV = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parsePositiveInt(process.env.PORT, 3000),
  host: process.env.HOST || '0.0.0.0',
  rootDir: ROOT_DIR,

  // Upstream & public URLs
  backendOrigin: (process.env.BACKEND_ORIGIN || 'https://155.248.255.29.sslip.io').replace(/\/+$/, ''),
  publicVercelUrl: (process.env.PUBLIC_SITE_URL || process.env.PUBLIC_VERCEL_URL || 'https://celebration-studio.pages.dev').replace(/\/+$/, ''),
  publicCloudOrigin: (process.env.PUBLIC_CLOUD_ORIGIN || 'http://155.248.255.29').replace(/\/+$/, ''),
  corsOrigin: process.env.CORS_ORIGIN || '*',

  // Filesystem paths
  paths: Object.freeze({
    rootDir: ROOT_DIR,
    distDir: path.join(ROOT_DIR, 'dist'),
    uploadsDir,
    imagesDir: path.join(uploadsDir, 'images'),
    audioDir: path.join(uploadsDir, 'audio'),
    videosDir: path.join(uploadsDir, 'videos'),
    tempUploadsDir: path.join(uploadsDir, 'temp'),
    dataDir,
    sitesDbFile: path.join(dataDir, 'sites.json'),
    defaultSiteFile: path.join(dataDir, 'default_site.json'),
    paymentConfigFile: path.join(dataDir, 'payment_config.json'),
    paymentsDbFile: path.join(dataDir, 'payments.json'),
    usersDbFile: path.join(dataDir, 'users.json'),
    privateUploadsDir: path.join(dataDir, 'private_uploads'),
    mediaVaultFile: path.join(dataDir, 'media_vault.json'),
    userDraftsFile: path.join(dataDir, 'user_drafts.json'),
    waitlistFile: path.join(dataDir, 'waitlist.json')
  }),

  // Razorpay, UPI Gateway & Developer Dashboard Auth
  razorpay: Object.freeze({
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || ''
  }),
  upiGateway: Object.freeze({
    baseUrl: (process.env.UPI_GATEWAY_URL || 'https://upi.155.248.255.29.sslip.io/api/v1').replace(/\/+$/, ''),
    apiKey: process.env.UPI_GATEWAY_API_KEY || '',
    apiSecret: process.env.UPI_GATEWAY_API_SECRET || '',
    webhookSecret: process.env.UPI_GATEWAY_WEBHOOK_SECRET || ''
  }),
  devAdminKey: process.env.DEV_ADMIN_KEY || (process.env.NODE_ENV === 'production' ? '' : 'celebration-dev-2026'),
  hasExplicitDevAdminKey: Boolean(process.env.DEV_ADMIN_KEY),
  auth: Object.freeze({
    sessionSecret: process.env.USER_AUTH_SECRET || '',
    googleClientId: process.env.GOOGLE_CLIENT_ID || ''
  }),

  // Upload & payload limits
  limits: Object.freeze({
    maxUploadBytes: parsePositiveInt(process.env.MAX_UPLOAD_MB, 100) * 1024 * 1024,
    maxChunkBytes: 10 * 1024 * 1024,
    maxJsonLimit: `${parsePositiveInt(process.env.MAX_JSON_MB, 10)}mb`,
    tempUploadTtlMs: parsePositiveInt(process.env.TEMP_UPLOAD_TTL_MS, 60 * 60 * 1000)
  }),

  // Rate limiting
  rateLimit: Object.freeze({
    windowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 60_000),
    maxRequests: parsePositiveInt(process.env.RATE_LIMIT_MAX_REQUESTS, 120)
  }),

  // Real-time museum multiplayer configuration
  museum: Object.freeze({
    peerTtlMs: parsePositiveInt(process.env.MUSEUM_PEER_TTL_MS, 6000),
    actionTtlMs: parsePositiveInt(process.env.MUSEUM_ACTION_TTL_MS, 30000),
    maxRoomActions: parsePositiveInt(process.env.MUSEUM_MAX_ROOM_ACTIONS, 60),
    roomPruneIntervalMs: 30000
  }),

  // Upstream proxy timeouts (ms)
  timeouts: Object.freeze({
    healthMs: 5000,
    syncMs: 4000,
    siteReadMs: 20000,
    siteWriteMs: 25000,
    defaultSiteMs: 10000,
    youtubeMs: 8000
  })
});
