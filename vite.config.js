/**
 * @file vite.config.js
 * @description Vite configuration with vendor chunk splitting for scalable bundle sizes
 * and local development proxying to the Express + WebSocket backend.
 */

import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('three')) return 'vendor-three';
          if (id.includes('gsap') || id.includes('lenis') || id.includes('canvas-confetti')) return 'vendor-motion';
          if (id.includes('lucide') || id.includes('driver.js') || id.includes('sortablejs')) return 'vendor-ui';
          return 'vendor-core';
        }
      }
    }
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.BACKEND_ORIGIN || 'http://127.0.0.1:3000',
        changeOrigin: true
      },
      '/uploads': {
        target: process.env.BACKEND_ORIGIN || 'http://127.0.0.1:3000',
        changeOrigin: true
      },
      '/ws': {
        target: process.env.BACKEND_ORIGIN || 'ws://127.0.0.1:3000',
        ws: true
      }
    }
  }
});
