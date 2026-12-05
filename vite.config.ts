import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
  server: { port: 5173, strictPort: true },
  plugins: [
    {
      name: 'rutas-html',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const url = req.url?.split('?')[0] ?? ''
          if (
            url.startsWith('/api') ||
            url.startsWith('/@') ||
            url.startsWith('/src/') ||
            url.startsWith('/node_modules/') ||
            url.startsWith('/fonts/') ||
            url.startsWith('/img/') ||
            url.includes('.')
          ) {
            return next()
          }
          if (url.startsWith('/admin')) req.url = '/admin/index.html'
          else if (url !== '/') req.url = '/index.html'
          next()
        })
      },
    },
  ],
})
