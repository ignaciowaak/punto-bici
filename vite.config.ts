import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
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
          if (url === '/admin' || url.startsWith('/admin/')) {
            _res.statusCode = 404
            _res.setHeader('Content-Type', 'text/plain; charset=utf-8')
            _res.end('No encontrada')
            return
          }
          if (url !== '/') req.url = '/index.html'
          next()
        })
      },
    },
  ],
})
