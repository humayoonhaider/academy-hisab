/**
 * Acadivo Cloudflare Worker: static assets + access-card revoke API.
 *
 * Routes (same-origin only):
 *   GET  /api/check?serial=<n>          -> { revoked: boolean }
 *   POST /api/revoke   { serial, adminPassword } -> { ok: true, revoked: true }
 *   POST /api/unrevoke { serial, adminPassword } -> { ok: true, revoked: false }
 * Everything else is served from the built site (env.ASSETS).
 *
 * Revoked serials live in Workers KV (binding CARDS) as `revoked:<serial>`.
 * The admin password comes from src/lib/adminSecret.ts — the same constant
 * the Admin panel uses. Change it there, then redeploy.
 */
import { ADMIN_PASSWORD } from './lib/adminSecret'

interface KVNamespace {
  get(key: string): Promise<string | null>
  put(key: string, value: string): Promise<void>
  delete(key: string): Promise<void>
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  CARDS: KVNamespace
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  })
}

function parseSerial(value: unknown): number | null {
  const n = typeof value === 'string' ? Number(value) : value
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 2 ** 31) return null
  return n
}

/** Constant-time-ish comparison so the password is not leaked by timing. */
function passwordOk(given: unknown): boolean {
  if (typeof given !== 'string') return false
  let diff = given.length ^ ADMIN_PASSWORD.length
  const len = Math.max(given.length, ADMIN_PASSWORD.length)
  for (let i = 0; i < len; i++) {
    diff |= (given.charCodeAt(i) || 0) ^ (ADMIN_PASSWORD.charCodeAt(i) || 0)
  }
  return diff === 0
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/check') {
      if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405)
      const serial = parseSerial(url.searchParams.get('serial'))
      if (serial === null) return json({ error: 'Missing or invalid serial' }, 400)
      const value = await env.CARDS.get(`revoked:${serial}`)
      return json({ serial, revoked: value !== null })
    }

    if (url.pathname === '/api/revoke' || url.pathname === '/api/unrevoke') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
      let body: { serial?: unknown; adminPassword?: unknown }
      try {
        body = (await request.json()) as typeof body
      } catch {
        return json({ error: 'Invalid JSON body' }, 400)
      }
      if (!passwordOk(body.adminPassword)) return json({ error: 'Unauthorized' }, 401)
      const serial = parseSerial(body.serial)
      if (serial === null) return json({ error: 'Missing or invalid serial' }, 400)
      if (url.pathname === '/api/revoke') {
        await env.CARDS.put(`revoked:${serial}`, new Date().toISOString())
        return json({ ok: true, serial, revoked: true })
      }
      await env.CARDS.delete(`revoked:${serial}`)
      return json({ ok: true, serial, revoked: false })
    }

    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404)

    return env.ASSETS.fetch(request)
  },
}
