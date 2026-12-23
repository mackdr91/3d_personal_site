/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Vite build/dev-server configuration and Vitest test configuration.
 */

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/** File-watch polling is needed when source is bind-mounted into Docker on macOS/Windows. */
const usePolling = process.env.VITE_USE_POLLING === 'true';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    watch: usePolling ? { usePolling: true, interval: 300 } : undefined,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Split heavy 3D libraries into separately cacheable chunks.
        manualChunks: {
          'three-core': ['three'],
          'react-three': ['@react-three/fiber', '@react-three/drei'],
          'ui-vendor': ['react', 'react-dom', 'lucide-react'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
    restoreMocks: true,
  },
});
