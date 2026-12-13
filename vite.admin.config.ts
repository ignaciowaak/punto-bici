import { resolve } from 'node:path'
import { defineConfig } from 'vite'

/** Sitio aparte del panel. No se publica junto con la tienda. */
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  root: resolve(__dirname, 'admin'),
  publicDir: resolve(__dirname, 'public'),
  build: {
    outDir: resolve(__dirname, process.env.VITE_ADMIN_OUT || 'dist-admin'),
    emptyOutDir: true,
  },
  server: { port: 5174, strictPort: true },
})
