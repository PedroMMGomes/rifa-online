import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createRifaMiddleware } from './server/rifa-api.js'
import { RIFA_TOTAL_NUMBERS } from './src/config.js'

/** Porta do `npm run dev` e `npm run preview` — altera em `.env` (VITE_DEV_PORT). */
const DEFAULT_PORT = 8011

function rifaPlugin(mode) {
  const env = loadEnv(mode, process.cwd(), '')
  const adminSecret =
    env.RIFA_ADMIN_SECRET || env.VITE_RIFA_ADMIN_SECRET || ''
  const mw = createRifaMiddleware({
    projectRoot: process.cwd(),
    adminSecret,
    totalCount: RIFA_TOTAL_NUMBERS,
  })
  return {
    name: 'rifa-local-api',
    configureServer(server) {
      server.middlewares.use(mw)
    },
    configurePreviewServer(server) {
      server.middlewares.use(mw)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.VITE_DEV_PORT || DEFAULT_PORT)
  const extraHosts = (env.VITE_ALLOWED_HOSTS || '')
    .split(',')
    .map((h) => h.trim())
    .filter(Boolean)
  const allowedHosts = ['rifa.aratutec.org', ...extraHosts]

  return {
    plugins: [vue(), rifaPlugin(mode)],
    server: {
      port: Number.isFinite(port) ? port : DEFAULT_PORT,
      host: true,
      strictPort: false,
      allowedHosts,
    },
    preview: {
      port: Number.isFinite(port) ? port : DEFAULT_PORT,
      host: true,
      strictPort: false,
      allowedHosts,
    },
  }
})
