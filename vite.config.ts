import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { bookCache } from './src/engine/offline.ts'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwind(),
    mode !== 'preview' &&
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Manabu · Learn Japanese',
          short_name: 'Manabu',
          id: '/',
          start_url: '/',
          scope: '/',
          related_applications: [
            { platform: 'webapp', url: '/manifest.webmanifest', id: '/' },
          ],
          display: 'standalone',
          lang: 'en',
          description:
            'Study Japanese at your own pace with lessons, picture cards, charts and handwriting.',
          categories: ['education'],
          background_color: '#faf8f0',
          theme_color: '#faf8f0',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
            {
              src: '/maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            { name: 'Writing studio', url: '/write' },
            { name: 'Picture cards', url: '/pictures' },
            { name: 'Character charts', url: '/charts' },
            { name: 'Practice', url: '/practice' },
          ],
        },
        workbox: {
          // Social crawlers fetch the cover directly. Offline lessons never use it.
          globIgnores: ['**/manabu-share.jpg'],
          globPatterns: [
            '**/*.{html,js,css,webp,svg,json,mp3,jpg}',
            'apple-touch-icon.png',
          ],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [
            /^\/(?:books|pictures|assets)\//,
            /^\/(?:robots\.txt|sitemap\.xml)$/,
          ],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          runtimeCaching: [
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin &&
                /^\/books\/(?:basic-vocabulary|picture-kanji)\.pdf$/.test(
                  url.pathname,
                ),
              handler: 'CacheFirst',
              options: {
                cacheName: bookCache,
                rangeRequests: true,
                cacheableResponse: { statuses: [200] },
              },
            },
            {
              urlPattern:
                /^https:\/\/raw\.githubusercontent\.com\/KanjiVG\/kanjivg\/[^/]+\/kanji\/[a-f0-9]+\.svg$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'manabu-strokes',
                cacheableResponse: { statuses: [200] },
                expiration: { maxEntries: 240 },
              },
            },
            {
              urlPattern: /^https:\/\/kanjiapi\.dev\/v1\/kanji\//,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'manabu-readings',
                cacheableResponse: { statuses: [200] },
                expiration: { maxEntries: 300 },
              },
            },
          ],
        },
      }),
  ],
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
  build:
    mode === 'preview'
      ? {
          outDir: 'preview',
          modulePreload: false,
          cssCodeSplit: false,
          rolldownOptions: { output: { codeSplitting: false } },
        }
      : {},
}))
