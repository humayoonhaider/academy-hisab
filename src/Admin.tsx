import { useState } from 'react'
import {
  OWNER_WHATSAPP_DISPLAY,
  PLANS,
  addDays,
  formatDate,
  generateCardCode,
  toISODate,
  waLink,
  type PlanId,
} from './lib/card'
import {
  isAdminUnlocked,
  loadIssuedCards,
  saveIssuedCards,
  setAdminUnlocked,
  type IssuedCard,
} from './lib/store'
import { AccessCardVisual, Icon, Logo } from './components/ui'
import { ADMIN_PASSWORD } from './lib/adminSecret'
import { setCardRevoked } from './lib/revoke'

// ============================================================
// ADMIN PASSWORD — Humayoon, apna password yahan badlein.
// Neeche wali line mein maujooda password ki jagah apna mazboot
// password likh kar dobara deploy karein. Tafseel: README-ADMIN.md
// ============================================================
// Admin password shared file mein hai: src/lib/adminSecret.ts

function planPriceText(planId: PlanId): string {
  const plan = PLANS[planId]
  if (!plan.price) return 'Free trial'
  return `$${plan.usdPrice}/month (Rs.${plan.price.toLocaleString('en-US')}/month in Pakistan)`
}

const DAY_PRESETS = [7, 14, 30, 90, 180, 365]

/** Validity in days for any issued card, including older months-based ones. */
function cardDays(card: IssuedCard): number {
  if (card.days && card.days > 0) return card.days
  const issued = new Date(card.issuedAt + 'T00:00:00').getTime()
  const expiry = new Date(card.expiryISO + 'T00:00:00').getTime()
  const diff = Math.round((expiry - issued) / 86400000)
  if (diff > 0) return diff
  return card.plan === 'trial' ? 14 : Math.max(card.months, 1) * 30
}

function cardMessage(card: IssuedCard): string {
  const plan = PLANS[card.plan]
  return [
    'Hello!',
    `Your Acadivo access card for "${card.academyName}" is ready.`,
    '',
    `Plan: ${plan.label} — ${planPriceText(card.plan)}`,
    `Access Card Code: ${card.code}`,
    `Validity: ${cardDays(card)} days`,
    `Expiry: ${formatDate(new Date(card.expiryISO + 'T00:00:00'))}`,
    '',
    'How to log in: open our website, tap "Log in", enter your academy name and this code.',
    'Please keep your code private. If anything goes wrong, message us on this WhatsApp.',
    '— Acadivo',
  ].join('\n')
}

function PrintableCard({ card }: { card: IssuedCard }) {
  const plan = PLANS[card.plan]
  const expiry = new Date(card.expiryISO + 'T00:00:00')
  return (
    <div className="print-area mx-auto max-w-md">
      <AccessCardVisual
        academyName={card.academyName}
        code={card.code}
        planLabel={plan.label}
        expiryLabel={expiry.toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' }).replace('/', ' / ')}
      />
      <div className="mt-4 rounded-xl bg-white p-5 text-center text-slate-800">
        <p className="font-mono text-xl font-semibold tracking-[0.12em]">{card.code}</p>
        <p className="mt-1.5 text-small">
          {card.academyName} · {plan.label} · {planPriceText(card.plan)}
        </p>
        <p className="text-small">
          Validity: <strong className="font-semibold">{cardDays(card)} days</strong>
          {' · '}Expiry: <strong className="font-semibold">{formatDate(expiry)}</strong>
        </p>
        <p className="mt-1.5 text-small text-slate-500">
          Log in on the website: Log in → academy name + this code · WhatsApp {OWNER_WHATSAPP_DISPLAY}
        </p>
      </div>
    </div>
  )
}

export default function Admin() {
  const [unlocked, setUnlocked] = useState(isAdminUnlocked())
  const [password, setPassword] = useState('')
  const [gateError, setGateError] = useState('')

  const [academyName, setAcademyName] = useState('')
  const [phone, setPhone] = useState('')
  const [plan, setPlan] = useState<PlanId>('starter')
  const [days, setDays] = useState(30)
  const [formError, setFormError] = useState('')
  const [issued, setIssued] = useState<IssuedCard[]>(() => loadIssuedCards())
  const [selected, setSelected] = useState<IssuedCard | null>(null)
  const [copied, setCopied] = useState('')
  // Renewal: reusing the old serial keeps the customer's data on their
  // device intact (data is keyed by serial).
  const [renewSerial, setRenewSerial] = useState<number | null>(null)
  const [revokeMsg, setRevokeMsg] = useState('')
  const [revokeBusy, setRevokeBusy] = useState<number | null>(null)

  function unlock(e: React.FormEvent) {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setAdminUnlocked(true)
      setUnlocked(true)
      setGateError('')
    } else {
      setGateError('Incorrect password.')
    }
  }

  function generate(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    if (!academyName.trim()) {
      setFormError('Enter the academy name.')
      return
    }
    if (!Number.isInteger(days) || days < 1 || days > 3650) {
      setFormError('Card validity must be a whole number of days between 1 and 3,650.')
      return
    }
    const today = new Date()
    const expiry = addDays(today, days)

    // Keep serials unique so two academies' data never mix.
    // On renewal keep the old serial so their data survives.
    let generated = generateCardCode(plan, expiry, renewSerial ?? undefined)
    if (!renewSerial) {
      let guard = 0
      while (issued.some((c) => c.serial === generated.serial) && guard < 50) {
        generated = generateCardCode(plan, expiry)
        guard++
      }
    }

    const card: IssuedCard = {
      code: generated.code,
      serial: generated.serial,
      academyName: academyName.trim(),
      phone: phone.trim(),
      plan,
      months: plan === 'trial' ? 0 : Math.round((days / 30) * 10) / 10,
      days,
      issuedAt: toISODate(today),
      expiryISO: toISODate(expiry),
    }
    const next = [card, ...issued]
    setIssued(next)
    saveIssuedCards(next)
    setSelected(card)
    setRenewSerial(null)
  }

  function startRenew(card: IssuedCard) {
    setAcademyName(card.academyName)
    setPhone(card.phone)
    setPlan(card.plan === 'trial' ? 'starter' : card.plan)
    setDays(card.plan === 'trial' ? 30 : cardDays(card))
    setRenewSerial(card.serial)
    setFormError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(code)
      setTimeout(() => setCopied(''), 2000)
    } catch {
      setCopied('')
    }
  }

  async function toggleRevoke(card: IssuedCard) {
    const nextRevoked = !card.revoked
    const action = nextRevoked ? 'Revoke' : 'Unrevoke'
    if (!window.confirm(`${action} the access card for "${card.academyName}" (${card.code})?${nextRevoked ? ' The customer will no longer be able to log in.' : ' The customer will be able to log in again.'}`)) return
    setRevokeBusy(card.serial)
    setRevokeMsg('')
    const serverOk = await setCardRevoked(card.serial, ADMIN_PASSWORD, nextRevoked)
    const next = issued.map((c) => (c.serial === card.serial ? { ...c, revoked: nextRevoked } : c))
    setIssued(next)
    saveIssuedCards(next)
    setRevokeBusy(null)
    setRevokeMsg(
      serverOk
        ? nextRevoked
          ? `Card revoked on the server — "${card.academyName}" can no longer log in.`
          : `Card unrevoked — "${card.academyName}" can log in again.`
        : 'Server API unreachable (local preview?) — marked locally only. On the live site, revoke is stored on the server and blocks login everywhere.',
    )
  }

  function removeCard(code: string) {
    if (!window.confirm('Remove this card from your list? (The customer code will still work — this is only your list.)')) return
    const next = issued.filter((c) => c.code !== code)
    setIssued(next)
    saveIssuedCards(next)
    if (selected?.code === code) setSelected(null)
  }

  if (!unlocked) {
    return (
      <div className="relative min-h-screen overflow-x-clip bg-ink-900">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px]" aria-hidden="true">
          <div className="hero-bg absolute inset-0" />
          <div className="hero-grid absolute inset-0" />
        </div>
        <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-12">
          <a href="#home" className="mx-auto" aria-label="Back to Acadivo home"><Logo /></a>
          <div className="panel mt-8 p-6 sm:p-8">
            <p className="eyebrow">Restricted</p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-navy">Admin Panel</h1>
            <p className="mt-2 text-body text-body">Enter the admin password to issue access cards.</p>
            <form onSubmit={unlock} className="mt-6 space-y-5">
              <div>
                <label htmlFor="admin-password" className="label">Admin password</label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                  className="input"
                />
              </div>
              {gateError && <p className="alert-error" role="alert">{gateError}</p>}
              <button type="submit" className="btn-primary btn-lg w-full">Unlock admin</button>
            </form>
          </div>
          <a href="#home" className="mx-auto mt-8 text-small font-medium text-body transition-colors hover:text-navy">
            ← Back to website
          </a>
        </div>
      </div>
    )
  }

  const selectedPlan = PLANS[plan]
  const activeCount = issued.filter((c) => c.expiryISO >= toISODate(new Date())).length

  return (
    <div className="min-h-screen bg-ink-900 lg:grid lg:grid-cols-[240px_1fr]">
      {/* Sidebar */}
      <aside className="no-print border-b border-line bg-ink-850 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 px-6 py-5 lg:block">
          <Logo />
          <p className="mt-0 text-caption uppercase text-muted lg:mt-2">Admin</p>
        </div>
        <nav className="hidden px-3 pb-6 lg:block" aria-label="Admin">
          <a href="#/admin" className="side-link side-link-active"><Icon name="card" size={18} /> Issue card</a>
          <a href="#home" className="side-link"><Icon name="globe" size={18} /> Website</a>
          <a href="#/login" className="side-link"><Icon name="key" size={18} /> Access Card Login</a>
        </nav>
        <div className="hidden px-6 pb-6 lg:mt-auto lg:block">
          <button
            onClick={() => { setAdminUnlocked(false); setUnlocked(false) }}
            className="btn-secondary btn-sm w-full"
          >
            Admin logout
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="no-print border-b border-line">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-navy">Issue an access card</h1>
              <p className="mt-1 text-body text-body">
                After payment arrives, create the card here and send it to the customer on WhatsApp.
              </p>
            </div>
            <div className="flex gap-2 lg:hidden">
              <a href="#home" className="btn-secondary btn-sm">Website</a>
              <button onClick={() => { setAdminUnlocked(false); setUnlocked(false) }} className="btn-secondary btn-sm">
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-8">
          <div className="no-print grid gap-4 grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Cards issued', value: String(issued.length) },
              { label: 'Currently active', value: String(activeCount) },
              { label: 'Expired', value: String(issued.length - activeCount) },
              { label: 'Revoked', value: String(issued.filter((c) => c.revoked).length) },
            ].map((s) => (
              <div key={s.label} className="panel-flat lift p-5">
                <p className="text-caption uppercase text-muted">{s.label}</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-navy">{s.value}</p>
              </div>
            ))}
          </div>

          <form onSubmit={generate} className="panel no-print mt-6 p-6 sm:p-8">
            <h2 className="text-h3 text-navy">{renewSerial ? 'Renewal card' : 'New card'}</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="adm-academy" className="label">Academy name *</label>
                <input
                  id="adm-academy"
                  value={academyName}
                  onChange={(e) => setAcademyName(e.target.value)}
                  placeholder="e.g. Bright Future Academy"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="adm-phone" className="label">Customer WhatsApp (with country code)</label>
                <input
                  id="adm-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 3XX XXXXXXX / +1 …"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="adm-plan" className="label">Plan</label>
                <select
                  id="adm-plan"
                  value={plan}
                  onChange={(e) => {
                    const next = e.target.value as PlanId
                    setPlan(next)
                    if (next === 'trial') setDays(14)
                  }}
                  className="input"
                >
                  <option value="trial">Trial — free (150 students)</option>
                  <option value="starter">Starter — $9/month · Rs.1,499 (150 students)</option>
                  <option value="growth">Growth — $15/month · Rs.2,499 (400 students)</option>
                  <option value="school">School — $24/month · Rs.3,999 (1,000 students)</option>
                </select>
              </div>
              <div>
                <label htmlFor="adm-days" className="label">Card validity (days) *</label>
                <input
                  id="adm-days"
                  type="number"
                  min={1}
                  max={3650}
                  step={1}
                  inputMode="numeric"
                  value={Number.isNaN(days) ? '' : days}
                  onChange={(e) => setDays(e.target.value === '' ? NaN : Number(e.target.value))}
                  className="input"
                  aria-describedby="adm-days-preview"
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Quick validity presets">
                  {DAY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDays(preset)}
                      aria-pressed={days === preset}
                      className={days === preset ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                    >
                      {preset} days
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div id="adm-days-preview" className="alert alert-ok mt-5" aria-live="polite">
              {Number.isInteger(days) && days >= 1 && days <= 3650 ? (
                <>
                  This card runs for <strong className="font-semibold">{days} {days === 1 ? 'day' : 'days'}</strong>
                  {' '}— until <strong className="font-semibold">{formatDate(addDays(new Date(), days))}</strong>.
                  {selectedPlan.price > 0 && (
                    <>
                      {' '}Estimated price (pro-rata):{' '}
                      <strong className="font-semibold">
                        ${Math.round((selectedPlan.usdPrice * days) / 30)} · Rs.{Math.round((selectedPlan.price * days) / 30).toLocaleString('en-US')}
                      </strong>{' '}
                      <span className="text-teal-deep/70">(estimate only — confirm the amount with the customer)</span>
                    </>
                  )}
                  {selectedPlan.price === 0 && <> Free trial card — no payment.</>}
                </>
              ) : (
                <>Enter card validity between 1 and 3,650 days.</>
              )}
            </div>
            {renewSerial && (
              <p className="alert-warn mt-5">
                Renewal mode: this card stays linked to the academy’s existing data, so their records are preserved.{' '}
                <button type="button" onClick={() => setRenewSerial(null)} className="font-semibold underline">Cancel</button>
              </p>
            )}
            {formError && <p className="alert-error mt-5" role="alert">{formError}</p>}
            <button type="submit" className="btn-primary btn-lg mt-6 w-full sm:w-auto">
              {renewSerial ? 'Issue renewal card' : 'Issue access card'}
            </button>
          </form>

          {selected && (
            <section className="mt-10">
              <h2 className="no-print mb-6 text-center text-h3 text-navy">Card ready — send it to the customer</h2>
              <PrintableCard card={selected} />
              <div className="no-print mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2">
                <button onClick={() => copyCode(selected.code)} className="btn-primary btn-sm">
                  {copied === selected.code ? 'Copied ✓' : 'Copy code'}
                </button>
                <a
                  href={selected.phone ? waLink(cardMessage(selected), selected.phone) : `https://api.whatsapp.com/send?text=${encodeURIComponent(cardMessage(selected))}`}
                  target="_blank"
                  rel="noopener"
                  className="btn-secondary btn-sm"
                >
                  Send on WhatsApp
                </a>
                <button onClick={() => window.print()} className="btn-secondary btn-sm">Print card</button>
              </div>
            </section>
          )}

          <section className="no-print mt-12">
            <h2 className="text-h3 text-navy">Issued cards ({issued.length})</h2>
            <p className="mt-1.5 max-w-[65ch] text-body text-body">
              This list is saved only in this browser. Use “Renew” for renewals — the new card
              stays linked to the customer’s existing data. “Revoke” blocks a card on the server,
              so the customer cannot log in anymore; “Unrevoke” restores it.
            </p>
            {revokeMsg && <p className="alert alert-ok mt-5" role="status">{revokeMsg}</p>}
            {issued.length === 0 ? (
              <div className="panel-flat mt-5 p-8 text-center">
                <p className="text-body font-medium text-navy">No cards issued yet.</p>
                <p className="mt-1 text-small text-muted">Issue your first trial or paid card using the form above.</p>
              </div>
            ) : (
              <div className="table-wrap mt-5">
                <table className="table min-w-[900px]">
                  <thead>
                    <tr>
                      <th scope="col">Academy</th>
                      <th scope="col">Code</th>
                      <th scope="col">Plan</th>
                      <th scope="col">Validity</th>
                      <th scope="col">Expiry</th>
                      <th scope="col" className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issued.map((card) => {
                      const expired = card.expiryISO < toISODate(new Date())
                      return (
                        <tr key={card.code}>
                          <td>
                            <p className="font-medium text-navy">{card.academyName}</p>
                            {card.phone && <p className="text-small text-muted">{card.phone}</p>}
                          </td>
                          <td className="font-mono text-small tracking-wide text-teal-bright">{card.code}</td>
                          <td>{PLANS[card.plan].label}</td>
                          <td className="whitespace-nowrap">{cardDays(card)} days</td>
                          <td>
                            <span className={card.revoked ? 'badge badge-rose' : expired ? 'badge badge-rose' : 'badge badge-teal'}>
                              {card.revoked ? 'Revoked' : `${formatDate(new Date(card.expiryISO + 'T00:00:00'))}${expired ? ' · expired' : ''}`}
                            </span>
                          </td>
                          <td>
                            <div className="flex flex-wrap justify-end gap-2">
                              <button onClick={() => copyCode(card.code)} className="btn-secondary btn-sm">
                                {copied === card.code ? 'Copied ✓' : 'Copy'}
                              </button>
                              <a
                                href={card.phone ? waLink(cardMessage(card), card.phone) : `https://api.whatsapp.com/send?text=${encodeURIComponent(cardMessage(card))}`}
                                target="_blank"
                                rel="noopener"
                                className="btn-secondary btn-sm"
                              >
                                WhatsApp
                              </a>
                              <button onClick={() => setSelected(card)} className="btn-secondary btn-sm">View</button>
                              <button onClick={() => startRenew(card)} className="btn-primary btn-sm">Renew</button>
                              <button
                                onClick={() => toggleRevoke(card)}
                                disabled={revokeBusy === card.serial}
                                className={card.revoked ? 'btn-secondary btn-sm' : 'btn-danger btn-sm'}
                              >
                                {revokeBusy === card.serial ? 'Working…' : card.revoked ? 'Unrevoke' : 'Revoke'}
                              </button>
                              <button onClick={() => removeCard(card.code)} className="btn-danger btn-sm">Remove</button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}
