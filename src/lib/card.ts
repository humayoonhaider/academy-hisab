/**
 * Acadivo — Access Card system
 * ----------------------------------
 * Card code format: AC-XXXXXX-XXXXXX (legacy AH- codes still validate)  (12 readable characters)
 *
 * The 12 characters are base32 (5 bits each = 60 bits) and encode:
 *   plan (2 bits) | expiry day (15 bits, days since 2024-01-01)
 *   | academy serial (23 bits) | salted checksum (20 bits)
 *
 * Validation is client-side (no backend yet). The salted checksum stops
 * casual guessing / typing a made-up code, but — honestly — anyone who
 * reads this file can reverse it. Real security needs the Supabase
 * backend step described in README-ADMIN.md. Do not change the salt
 * after issuing cards, or every issued card becomes invalid.
 */

// Salt is split up so it is not one obvious string in the bundle.
const SALT = ['ah', 'hisab', 'card', 'v1', 'mardan', 'kpk'].join('-') + '#2026'

export type PlanId = 'trial' | 'starter' | 'growth' | 'school'

export interface PlanInfo {
  id: PlanId
  code: number
  label: string
  price: number // PKR / month, 0 for trial
  usdPrice: number // USD / month (global list price), 0 for trial
  studentLimit: number
}

export const PLANS: Record<PlanId, PlanInfo> = {
  trial: { id: 'trial', code: 0, label: 'Trial (14 days)', price: 0, usdPrice: 0, studentLimit: 150 },
  starter: { id: 'starter', code: 1, label: 'Starter', price: 1499, usdPrice: 9, studentLimit: 150 },
  growth: { id: 'growth', code: 2, label: 'Growth', price: 2499, usdPrice: 15, studentLimit: 400 },
  school: { id: 'school', code: 3, label: 'School', price: 3999, usdPrice: 24, studentLimit: 1000 },
}

export const PLAN_BY_CODE: PlanInfo[] = [PLANS.trial, PLANS.starter, PLANS.growth, PLANS.school]

export const OWNER_WHATSAPP = '923030925057'
export const OWNER_WHATSAPP_DISPLAY = '0303-0925057'

export function waLink(text: string, phone?: string): string {
  const encoded = encodeURIComponent(text)
  if (phone) {
    let digits = phone.replace(/\D/g, '')
    if (digits.startsWith('00')) digits = digits.slice(2)
    else if (digits.startsWith('0')) digits = '92' + digits.slice(1)
    if (digits.length >= 10) return `https://wa.me/${digits}?text=${encoded}`
  }
  return `https://wa.me/${OWNER_WHATSAPP}?text=${encoded}`
}

// Crockford-style alphabet: no I, L, O, U (confusing characters).
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const EPOCH = Date.UTC(2024, 0, 1)
const DAY_MS = 24 * 60 * 60 * 1000

export function dateToDayNumber(d: Date): number {
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / DAY_MS)
}

export function dayNumberToDate(n: number): Date {
  const utc = new Date(EPOCH + n * DAY_MS)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function currentMonth(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export function addMonths(d: Date, months: number): Date {
  const out = new Date(d.getFullYear(), d.getMonth() + months, d.getDate())
  return out
}

export function addDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)
}

/** Salted 20-bit checksum over the payload. */
function checksum(payload: bigint): bigint {
  const text = `${SALT}|${payload.toString(36)}|${SALT.length}`
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i) + round * 31
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0
      h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0
      h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0
    }
  }
  return BigInt(((h1 ^ h2) >>> 0) & 0xfffff) // 20 bits
}

export interface CardInfo {
  code: string
  plan: PlanInfo
  expiry: Date
  expiryISO: string
  serial: number
  daysLeft: number
  expired: boolean
}

export function generateCardCode(plan: PlanId, expiry: Date, serial?: number): { code: string; serial: number } {
  const planCode = BigInt(PLANS[plan].code)
  const expiryDay = BigInt(dateToDayNumber(expiry))
  const s = serial ?? Math.floor(Math.random() * 0x7fffff) + 1 // 23-bit, never 0
  const payload = (planCode << 38n) | (expiryDay << 23n) | BigInt(s)
  const value = (payload << 20n) | checksum(payload)

  let chars = ''
  for (let i = 11; i >= 0; i--) {
    const idx = Number((value >> BigInt(i * 5)) & 31n)
    chars += ALPHABET[idx]
  }
  return { code: `AC-${chars.slice(0, 6)}-${chars.slice(6)}`, serial: s }
}

export type CardCheck =
  | { ok: true; card: CardInfo }
  | { ok: false; error: string }

export function validateCardCode(raw: string): CardCheck {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/^(AH|AC)/, '')
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1')

  if (cleaned.length !== 12) {
    return { ok: false, error: 'That code looks incomplete. Enter the full code printed on your card, for example AC-XXXXXX-XXXXXX.' }
  }

  let value = 0n
  for (const ch of cleaned) {
    const idx = ALPHABET.indexOf(ch)
    if (idx === -1) {
      return { ok: false, error: 'That code contains an invalid character. Please check your card and try again.' }
    }
    value = (value << 5n) | BigInt(idx)
  }

  const payload = value >> 20n
  const givenChecksum = value & 0xfffffn
  if (givenChecksum !== checksum(payload)) {
    return { ok: false, error: 'This access card code is not valid. Check the code, or contact us on WhatsApp.' }
  }

  const planCode = Number(payload >> 38n)
  const expiryDay = Number((payload >> 23n) & 0x7fffn)
  const serial = Number(payload & 0x7fffffn)
  const plan = PLAN_BY_CODE[planCode]
  if (!plan || serial === 0) {
    return { ok: false, error: 'This access card code is not valid. Please contact us on WhatsApp.' }
  }

  const expiry = dayNumberToDate(expiryDay)
  const today = new Date()
  const daysLeft = dateToDayNumber(expiry) - dateToDayNumber(today)
  const code = `AC-${cleaned.slice(0, 6)}-${cleaned.slice(6)}`

  if (daysLeft < 0) {
    return {
      ok: false,
      error: `Your access card expired on ${formatDate(expiry)}. Message us on WhatsApp (${OWNER_WHATSAPP_DISPLAY}) to renew and receive a new card.`,
    }
  }

  return {
    ok: true,
    card: { code, plan, expiry, expiryISO: toISODate(expiry), serial, daysLeft, expired: false },
  }
}
