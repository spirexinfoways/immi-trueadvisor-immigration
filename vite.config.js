import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Serves the /api/contact serverless function during `npm run dev`, so the
// contact form behaves the same locally as it does on Vercel.
const devApi = (env) => ({
  name: 'dev-api-contact',
  apply: 'serve',
  configureServer(server) {
    Object.assign(process.env, env)
    server.middlewares.use('/api/contact', async (req, res) => {
      try {
        const { default: handler } = await server.ssrLoadModule('/api/contact.js')
        res.status = (code) => { res.statusCode = code; return res }
        res.json = (payload) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(payload))
          return res
        }
        await handler(req, res)
      } catch (err) {
        server.config.logger.error(`[dev-api] ${err.stack || err}`)
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: false, error: 'Dev API error' }))
      }
    })
  },
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // SMTP_* are server-side secrets, so they are read here rather than exposed
  // through import.meta.env in the client bundle.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      devApi(env),
    ],
    server: {
      host: true,
    },
  }
})
