import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    allowedHosts: [
      '4yuu.xyz',
      'localhost',
      '127.0.0.1'
    ],
    host: true, // Listen on all addresses
  },
  build: {
    // Use terser for production, esbuild as fallback (faster)
    minify: process.env.NODE_ENV === 'production' ? 'terser' : 'esbuild',
    terserOptions: process.env.NODE_ENV === 'production' ? {
      compress: {
        drop_console: true,
      },
    } : undefined,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'axios'],
          icons: ['lucide-vue-next'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
})
