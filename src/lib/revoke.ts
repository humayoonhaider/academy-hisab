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
