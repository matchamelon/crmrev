import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves this as a PROJECT site (https://<user>.github.io/crmrev/),
  // so assets must be requested relatively. With the default base '/', the built
  // page asks for /assets/index-*.js at the domain root -> 404 -> blank white page.
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    cors: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    cors: true,
  },
  build: {
    chunkSizeWarningLimit: 6000,
  },
})
