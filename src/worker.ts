/**
 * Acadivo Cloudflare Worker: static assets + access-card revoke API.
 *
 * Routes (same-origin only):
 *   GET  /api/check?serial=<n>          -> { revoked: boolean }
 *   GET  /api/admin-status              -> { configured: boolean }
 *   POST /api/setup-password { newPassword } -> { ok: true } (first time only, else 409)
 *   POST /api/admin-login { password } -> { ok: true }
 *   POST /api/change-password { currentPassword, newPassword } -> { ok: true }
 *   POST /api/admin/verify { adminPassword } -> { ok: true } (legacy alias)
 *   POST /api/revoke   { serial, adminPassword } -> { ok: true, revoked: true }
 *   POST /api/unrevoke { serial, adminPassword } -> { ok: true, revoked: false }
 * Everything else is served from the built site (env.ASSETS).
 *
 * Revoked serials live in Workers KV (binding CARDS) as `revoked:<serial>`.
 * Admin password: set on first visit from the admin panel itself
 * (POST /api/setup-password, only while unconfigured) and stored as a
 * salted SHA-256 hash in KV under `admin:password`, which always wins.
 * The Cloudflare secret ADMIN_PASSWORD is OPTIONAL: if set (>= 12 chars)
 * it counts as configured and works as the initial/recovery password
 * until a panel password exists. It must never live in code: anything in
 * the client bundle or this public repo is readable by anyone, so there
 * is deliberately NO default password in code. While unconfigured, admin
 * endpoints fail closed (503) and setup is open — so set the password
 * immediately after deploy, before anyone else finds the panel.
 * See README-ADMIN.md.
 */

interface KVNamespace {
  get(key: string): Promise<string | null>
  put(key: string, value: string): Promise<void>
  delete(key: string): Promise<void>
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  CARDS: KVNamespace
  /** Cloudflare secret — set in the dashboard, never in code. */
  ADMIN_PASSWORD?: string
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

const ADMIN_PASSWORD_KEY = 'admin:password'

function bytesToHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const data = new TextEncoder().encode(`${saltHex}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return bytesToHex(new Uint8Array(digest))
}

/** Stored form: sha256$<salt-hex>$<hash-hex>. Plaintext is never stored. */
async function makePasswordRecord(password: string): Promise<string> {
  const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)))
  return `sha256$${salt}$${await hashPassword(password, salt)}`
}

/**
 * Is `given` the current admin password?
 * KV record (set via change-password) wins; otherwise the initial
 * Cloudflare secret ADMIN_PASSWORD (>= 12 chars) is used. Returns null
 * when neither is configured, so callers fail closed with 503.
 */
async function checkAdminPassword(env: Env, given: unknown): Promise<boolean | null> {
  if (typeof given !== 'string') return false
  const record = await env.CARDS.get(ADMIN_PASSWORD_KEY)
  if (record) {
    const parts = record.split('$')
    if (parts.length === 3 && parts[0] === 'sha256') {
      return passwordOk(await hashPassword(given, parts[1]), parts[2])
    }
    // Unrecognised record: fail closed rather than fall back silently.
    return null
  }
  const secret = env.ADMIN_PASSWORD
  if (typeof secret !== 'string' || secret.length < 12) return null
  return passwordOk(given, secret)
}

const NOT_CONFIGURED = 'Admin password is not set on the server yet'

/** Configured = KV password record exists, or optional secret is set. */
async function adminConfigured(env: Env): Promise<boolean> {
  if (await env.CARDS.get(ADMIN_PASSWORD_KEY)) return true
  return typeof env.ADMIN_PASSWORD === 'string' && env.ADMIN_PASSWORD.length >= 12
}

/** Constant-time-ish comparison so the password is not leaked by timing. */
function passwordOk(given: unknown, expected: string): boolean {
  if (typeof given !== 'string') return false
  let diff = given.length ^ expected.length
  const len = Math.max(given.length, expected.length)
  for (let i = 0; i < len; i++) {
    diff |= (given.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0)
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

    if (url.pathname === '/api/admin-status') {
      if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405)
      return json({ configured: await adminConfigured(env) })
    }

    if (url.pathname === '/api/setup-password') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
      if (await adminConfigured(env)) {
        return json({ error: 'Admin password is already set' }, 409)
      }
      let body: { newPassword?: unknown }
      try {
        body = (await request.json()) as typeof body
      } catch {
        return json({ error: 'Invalid JSON body' }, 400)
      }
      if (typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
        return json({ error: 'Password must be at least 8 characters (12 or more recommended)' }, 400)
      }
      await env.CARDS.put(ADMIN_PASSWORD_KEY, await makePasswordRecord(body.newPassword))
      return json({ ok: true })
    }

    if (url.pathname === '/api/admin-login' || url.pathname === '/api/admin/verify') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
      let body: { password?: unknown; adminPassword?: unknown }
      try {
        body = (await request.json()) as typeof body
      } catch {
        return json({ error: 'Invalid JSON body' }, 400)
      }
      const ok = await checkAdminPassword(env, body.password ?? body.adminPassword)
      if (ok === null) return json({ error: NOT_CONFIGURED }, 503)
      if (!ok) return json({ error: 'Unauthorized' }, 401)
      return json({ ok: true })
    }

    if (url.pathname === '/api/change-password') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
      let body: { currentPassword?: unknown; newPassword?: unknown }
      try {
        body = (await request.json()) as typeof body
      } catch {
        return json({ error: 'Invalid JSON body' }, 400)
      }
      const ok = await checkAdminPassword(env, body.currentPassword)
      if (ok === null) return json({ error: NOT_CONFIGURED }, 503)
      if (!ok) return json({ error: 'Current password is incorrect' }, 401)
      if (typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
        return json({ error: 'New password must be at least 8 characters' }, 400)
      }
      if (body.newPassword === body.currentPassword) {
        return json({ error: 'New password must be different from the current password' }, 400)
      }
      await env.CARDS.put(ADMIN_PASSWORD_KEY, await makePasswordRecord(body.newPassword))
      return json({ ok: true })
    }

    if (url.pathname === '/api/revoke' || url.pathname === '/api/unrevoke') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
      let body: { serial?: unknown; adminPassword?: unknown }
      try {
        body = (await request.json()) as typeof body
      } catch {
        return json({ error: 'Invalid JSON body' }, 400)
      }
      const ok = await checkAdminPassword(env, body.adminPassword)
      if (ok === null) return json({ error: NOT_CONFIGURED }, 503)
      if (!ok) return json({ error: 'Unauthorized' }, 401)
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
