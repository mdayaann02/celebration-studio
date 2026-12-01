/**
 * PM2 Process Configuration for Celebration Studio
 *
 * Scaling note:
 * - Single instance (`instances: 1`) preserves in-memory WebSocket rooms & siteRepository cache
 *   without sticky-session fragmentation.
 * - To scale horizontally across multiple nodes/workers, attach a Redis Pub/Sub adapter to
 *   `server/services/museumRealtimeService.js` and an external DB (SQLite/Postgres/Redis) to
 *   `server/services/siteRepository.js`, then increase `instances`.
 */

module.exports = {
  apps: [
    {
      name: 'celebration-studio',
      script: 'server/index.js',
      instances: Number.parseInt(process.env.PM2_INSTANCES || '1', 10),
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: process.env.PORT || 3000
      }
    }
  ]
};
