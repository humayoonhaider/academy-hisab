import type { PlanId } from './card'

/**
 * Local storage layer.
 * Academy data is keyed by card serial: ah_data_<serial>
 * NOTE (honest limitation): data lives in the customer's browser only.
 * Multi-device / cloud sync is the Supabase backend step (README-ADMIN.md).
 */

export interface Session {
  code: string
  academyName: string
  serial: number
  plan: PlanId
  expiryISO: string
  loginAt: string
}

export interface Student {
  id: string
  name: string
  className: string
  guardianPhone: string
  monthlyFee: number
}

export interface FeeEntry {
  paid: number
  updatedAt: string
}

export type AttendanceMark = 'P' | 'A'

export interface AcademyData {
  students: Student[]
  /** key: `${studentId}:${YYYY-MM}` */
  fees: Record<string, FeeEntry>
  /** key: YYYY-MM-DD -> studentId -> P/A */
  attendance: Record<string, Record<string, AttendanceMark>>
}

export interface IssuedCard {
  code: string
  serial: number
  academyName: string
  phone: string
  plan: PlanId
  /** Legacy field kept for compatibility with cards issued before days-based validity. */
  months: number
  /** Card validity in days (new cards). Older cards may not have it. */
  days?: number
  issuedAt: string
  expiryISO: string
  /** Marked when the admin revokes this card (server KV is the source of truth). */
  revoked?: boolean
}

const SESSION_KEY = 'ah_session'
const ISSUED_KEY = 'ah_issued_cards'
const ADMIN_KEY = 'ah_admin_ok'

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function loadSession(): Session | null {
  return readJSON<Session | null>(SESSION_KEY, null)
}

export function saveSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

export function emptyData(): AcademyData {
  return { students: [], fees: {}, attendance: {} }
}

export function loadData(serial: number): AcademyData {
  const data = readJSON<AcademyData>(`ah_data_${serial}`, emptyData())
  return {
    students: Array.isArray(data.students) ? data.students : [],
    fees: data.fees ?? {},
    attendance: data.attendance ?? {},
  }
}

export function saveData(serial: number, data: AcademyData): void {
  localStorage.setItem(`ah_data_${serial}`, JSON.stringify(data))
}

export function clearData(serial: number): void {
  localStorage.removeItem(`ah_data_${serial}`)
}

export function loadIssuedCards(): IssuedCard[] {
  return readJSON<IssuedCard[]>(ISSUED_KEY, [])
}

export function saveIssuedCards(cards: IssuedCard[]): void {
  localStorage.setItem(ISSUED_KEY, JSON.stringify(cards))
}

export function isAdminUnlocked(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_KEY) === '1'
  } catch {
    return false
  }
}

export function setAdminUnlocked(ok: boolean): void {
  try {
    if (ok) sessionStorage.setItem(ADMIN_KEY, '1')
    else sessionStorage.removeItem(ADMIN_KEY)
  } catch {
    // sessionStorage unavailable — admin gate will just ask again
  }
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function feeKey(studentId: string, month: string): string {
  return `${studentId}:${month}`
}

/** Fee amounts are entered in the academy's own currency, so format plainly. */
export function money(amount: number): string {
  return amount.toLocaleString('en-US')
}

/** @deprecated use money() — kept so older imports keep working. */
export function rs(amount: number): string {
  return money(amount)
}
