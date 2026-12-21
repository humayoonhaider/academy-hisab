/**
 * Client helpers for the card-revoke API (Cloudflare Worker + KV).
 * On the live site the Worker answers these calls. In local dev (vite)
 * there is no Worker, so calls fail and callers fall back gracefully:
 * login/dashboard allow access offline, admin marks the card locally.
 */

export const REVOKED_MESSAGE =
  'This access card has been revoked. Contact support on WhatsApp.'

/** true = revoked, false = active, null = could not check (offline / local dev). */
export async function checkCardRevoked(serial: number): Promise<boolean | null> {
  try {
    const res = await fetch(`/api/check?serial=${serial}`, {
      headers: { accept: 'application/json' },
    })
    if (!res.ok) return null
    const data = (await res.json()) as { revoked?: unknown }
    return typeof data.revoked === 'boolean' ? data.revoked : null
  } catch {
    return null
  }
}

export type VerifyAdminPasswordResult =
  | { status: 'ok' }
  | { status: 'wrong-password' }
  | { status: 'not-configured' }
  | { status: 'unreachable' }

/**
 * Check the admin password on the server (POST /api/admin-login).
 * The password itself never lives in this bundle: the Worker checks the
 * KV-stored password (set on first visit or changed in the panel) or,
 * if no panel password exists, the optional Cloudflare secret. There is
 * no default password in code, so offline/local preview cannot unlock.
 * 'not-configured' = server 503 (run first-time setup instead);
 * 'unreachable' = no Worker answered.
 */
export async function verifyAdminPassword(
  adminPassword: string,
): Promise<VerifyAdminPasswordResult> {
  try {
    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: adminPassword }),
    })
    if (res.status === 503) return { status: 'not-configured' }
    if (res.status === 401) return { status: 'wrong-password' }
    if (!res.ok) return { status: 'unreachable' }
    const data = (await res.json()) as { ok?: unknown }
    return data.ok === true ? { status: 'ok' } : { status: 'unreachable' }
  } catch {
    return { status: 'unreachable' }
  }
}

/** Revoke/unrevoke on the server. Returns true only if the server confirmed. */
export async function setCardRevoked(
  serial: number,
  adminPassword: string,
  revoked: boolean,
): Promise<boolean> {
  try {
    const res = await fetch(revoked ? '/api/revoke' : '/api/unrevoke', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ serial, adminPassword }),
    })
    if (!res.ok) return false
    const data = (await res.json()) as { ok?: unknown }
    return data.ok === true
  } catch {
    return false
  }
}

export type ChangeAdminPasswordResult =
  | { status: 'ok' }
  | { status: 'wrong-current' }
  | { status: 'too-short' }
  | { status: 'same-password' }
  | { status: 'not-configured' }
  | { status: 'unreachable' }

/** Change the admin password on the server (stored hashed in KV). */
export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
): Promise<ChangeAdminPasswordResult> {
  try {
    const res = await fetch('/api/change-password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    })
    if (res.status === 503) return { status: 'not-configured' }
    if (res.status === 401) return { status: 'wrong-current' }
    if (res.status === 400) {
      const data = (await res.json().catch(() => ({}))) as { error?: unknown }
      return typeof data.error === 'string' && data.error.includes('different')
        ? { status: 'same-password' }
        : { status: 'too-short' }
    }
    if (!res.ok) return { status: 'unreachable' }
    const data = (await res.json()) as { ok?: unknown }
    return data.ok === true ? { status: 'ok' } : { status: 'unreachable' }
  } catch {
    return { status: 'unreachable' }
  }
}

/** true = admin password set, false = first-time setup needed, null = no Worker. */
export async function getAdminConfigured(): Promise<boolean | null> {
  try {
    const res = await fetch('/api/admin-status', { headers: { accept: 'application/json' } })
    if (!res.ok) return null
    const data = (await res.json()) as { configured?: unknown }
    return typeof data.configured === 'boolean' ? data.configured : null
  } catch {
    return null
  }
}

export type SetupAdminPasswordResult =
  | { status: 'ok' }
  | { status: 'already-set' }
  | { status: 'too-short' }
  | { status: 'unreachable' }

/** First-time setup: only works while no admin password is configured. */
export async function setupAdminPassword(
  newPassword: string,
): Promise<SetupAdminPasswordResult> {
  try {
    const res = await fetch('/api/setup-password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ newPassword }),
    })
    if (res.status === 409) return { status: 'already-set' }
    if (res.status === 400) return { status: 'too-short' }
    if (!res.ok) return { status: 'unreachable' }
    const data = (await res.json()) as { ok?: unknown }
    return data.ok === true ? { status: 'ok' } : { status: 'unreachable' }
  } catch {
    return { status: 'unreachable' }
  }
}
