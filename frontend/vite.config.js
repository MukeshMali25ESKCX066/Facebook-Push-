import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiProxy = {
  '/api': { target: 'http://127.0.0.1:4000', changeOrigin: true },
  '/pushpilot/api': { target: 'http://127.0.0.1:4000', changeOrigin: true },
  '/pushpilot/public': { target: 'http://127.0.0.1:4000', changeOrigin: true },
  '/pushpilot/sdk': { target: 'http://127.0.0.1:4000', changeOrigin: true },
  '/pushpilot/demo': { target: 'http://127.0.0.1:4000', changeOrigin: true },
  '/pushpilot/uploads': { target: 'http://127.0.0.1:4000', changeOrigin: true }
}

const staticPageAliases = new Map([
  ['/', '/pagecrew-suite-home/index.html'],
  ['/advanced-hybrid', '/advanced-hybrid.html'],
  ['/legacy', '/legacy.html'],
  ['/event-campaigns', '/event-campaigns.html'],
  ['/analytics', '/analytics.html'],
  ['/scheduler', '/scheduler.html'],
  ['/ai-content', '/ai-content.html'],
  ['/dashboard-choice', '/dashboard-choice.html'],
  ['/push-notification', '/push-notification.html']
])

const staticPageAliasPlugin = () => {
  const rewrite = (req, _res, next) => {
    if (typeof req.url === 'string') {
      const queryIndex = req.url.indexOf('?')
      const pathname = queryIndex < 0 ? req.url : req.url.slice(0, queryIndex)
      const normalizedPath = pathname.replace(/\/$/, '') || '/'
      const destination = staticPageAliases.get(normalizedPath)
      if (destination) {
        req.url = `${destination}${queryIndex < 0 ? '' : req.url.slice(queryIndex)}`
      }
    }
    next()
  }

  return {
    name: 'pagecrew-static-page-aliases',
    configureServer(server) {
      server.middlewares.use(rewrite)
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite)
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), staticPageAliasPlugin()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy }
})
