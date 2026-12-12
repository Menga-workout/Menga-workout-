import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// base relativo: l'app funziona sia su GitHub Pages (sotto /Menga-workout-/) sia in locale.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,png,jpg,woff2}'] },
      includeAssets: ['favicon.png', 'icons/*.png', 'icons/*.jpg'],
      manifest: {
        name: 'Menga Workout',
        short_name: 'Menga Workout',
        description: 'Allenamenti a corpo libero da fare a casa, con timer e storico.',
        lang: 'it',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#1f242a',
        theme_color: '#1f242a',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
