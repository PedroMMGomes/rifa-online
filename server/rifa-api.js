/**
 * Middleware Connect para Vite: estado da rifa em JSON no disco + sessão admin (cookie httpOnly).
 * @param {{ projectRoot: string, adminSecret: string, totalCount: number }} opts
 */
import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import { randomBytes } from 'crypto'

const COOKIE = 'rifa_admin_session'

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function parseCookies(header) {
  const out = {}
  if (!header) return out
  for (const part of header.split(';')) {
    const i = part.indexOf('=')
    if (i === -1) continue
    const k = part.slice(0, i).trim()
    const v = part.slice(i + 1).trim()
    out[k] = decodeURIComponent(v)
  }
  return out
}

export function createRifaMiddleware(opts) {
  const { projectRoot, adminSecret, totalCount } = opts
  const dataPath = join(projectRoot, 'data', 'raffle-sold.json')
  /** @type {Set<string>} */
  const sessions = new Set()

  async function readSold() {
    try {
      const raw = await readFile(dataPath, 'utf8')
      const j = JSON.parse(raw)
      const arr = j?.sold
      return Array.isArray(arr) ? arr : []
    } catch {
      return []
    }
  }

  async function writeSold(sold) {
    await mkdir(dirname(dataPath), { recursive: true })
    const normalized = [...new Set(sold)]
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= totalCount)
      .sort((a, b) => a - b)
    await writeFile(
      dataPath,
      JSON.stringify({ sold: normalized }, null, 2),
      'utf8'
    )
    return normalized
  }

  function getToken(req) {
    const c = parseCookies(req.headers.cookie)
    return c[COOKIE] || null
  }

  function sendJson(res, status, obj) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.statusCode = status
    res.end(JSON.stringify(obj))
  }

  return function rifaApiMiddleware(req, res, next) {
    const rawUrl = req.url || ''
    const url = rawUrl.split('?')[0] || ''

    if (!url.startsWith('/api/rifa')) {
      return next()
    }

    const method = req.method || 'GET'

    ;(async () => {
      try {
        if (method === 'GET' && url === '/api/rifa/state') {
          const soldRaw = await readSold()
          const normalized = [...new Set(soldRaw)]
            .filter(
              (n) => Number.isInteger(n) && n >= 1 && n <= totalCount
            )
            .sort((a, b) => a - b)
          const token = getToken(req)
          const admin = Boolean(token && sessions.has(token))
          return sendJson(res, 200, {
            sold: normalized,
            total: totalCount,
            canLogin: Boolean(adminSecret),
            admin,
          })
        }

        if (method === 'POST' && url === '/api/rifa/login') {
          const body = await readBody(req)
          let password = ''
          try {
            password = JSON.parse(body || '{}').password ?? ''
          } catch {
            /* ignore */
          }
          if (!adminSecret) {
            return sendJson(res, 503, {
              error: 'Servidor sem RIFA_ADMIN_SECRET no .env',
            })
          }
          if (password !== adminSecret) {
            return sendJson(res, 401, { error: 'Senha incorreta' })
          }
          const token = randomBytes(24).toString('hex')
          sessions.add(token)
          res.setHeader(
            'Set-Cookie',
            `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400`
          )
          return sendJson(res, 200, { ok: true })
        }

        if (method === 'POST' && url === '/api/rifa/logout') {
          const token = getToken(req)
          if (token) sessions.delete(token)
          res.setHeader(
            'Set-Cookie',
            `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
          )
          return sendJson(res, 200, { ok: true })
        }

        if (method === 'POST' && url === '/api/rifa/toggle') {
          const token = getToken(req)
          if (!token || !sessions.has(token)) {
            return sendJson(res, 401, { error: 'Não autorizado' })
          }
          const body = await readBody(req)
          let num = NaN
          try {
            num = Number(JSON.parse(body || '{}').num)
          } catch {
            /* ignore */
          }
          if (
            !Number.isInteger(num) ||
            num < 1 ||
            num > totalCount
          ) {
            return sendJson(res, 400, { error: 'Número inválido' })
          }
          let sold = await readSold()
          const set = new Set(sold)
          if (set.has(num)) set.delete(num)
          else set.add(num)
          sold = await writeSold([...set])
          return sendJson(res, 200, { sold })
        }

        return sendJson(res, 404, { error: 'Not found' })
      } catch (e) {
        console.error('[rifa-api]', e)
        return sendJson(res, 500, { error: 'Erro no servidor' })
      }
    })().catch((e) => {
      console.error('[rifa-api]', e)
      sendJson(res, 500, { error: 'Erro no servidor' })
    })
  }
}
