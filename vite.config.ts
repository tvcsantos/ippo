import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { contentPlugin } from './tools/content/vitePlugin.ts';

// CONTENT_DIR swaps in the sample course used to test every exercise type.
export default defineConfig({
  // GitHub Pages serves the app from a sub-path, such as /ippo/.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    contentPlugin([process.env.CONTENT_DIR ?? 'content/rust']),
  ],
  test: {
    environment: 'jsdom',
    include: [
      'src/**/*.test.{ts,tsx}',
      'tools/**/*.test.ts',
      'tests/unit/**/*.test.ts',
    ],
    setupFiles: ['./tests/setup.ts'],
  },
});
