import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { chunkName, contentPlugin } from './tools/content/vitePlugin.ts';

// GitHub Pages serves the app from a sub-path, such as /ippo/.
const base = process.env.BASE_PATH ?? '/';

// CONTENT_DIR swaps in the sample course used to test every exercise type.
export default defineConfig({
  base,
  plugins: [
    react(),
    contentPlugin(
      process.env.CONTENT_DIR
        ? [process.env.CONTENT_DIR]
        : [
            'content/rust',
            'content/ai',
            'content/electricity',
            'content/electronics',
          ],
    ),
    VitePWA({
      // src/app/offline.ts registers it and decides when to update.
      injectRegister: false,
      registerType: 'prompt',
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2,svg,png}'],
        // Only started courses are kept, by src/app/offline.ts.
        globIgnores: ['**/course-*.js'],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/course-[^/]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ippo-courses',
              // Every learner gets the same file, whatever a host says.
              matchOptions: { ignoreVary: true },
            },
          },
        ],
        // The developer guide shares the site. Without this, the app would
        // open in its place.
        navigateFallbackDenylist: [new RegExp(`^${base}docs(/|$)`)],
      },
      manifest: {
        name: 'Ippo',
        short_name: 'Ippo',
        description: 'Learn anything one small step at a time.',
        display: 'standalone',
        background_color: '#f2f4f5',
        theme_color: '#f2f4f5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        chunkFileNames: ({ facadeModuleId }) => chunkName(facadeModuleId),
      },
    },
  },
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
