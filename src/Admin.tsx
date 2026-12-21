import { useState } from 'react'
import {
  OWNER_WHATSAPP_DISPLAY,
  PLANS,
  addDays,
  addMonths,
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
import { AccessCardVisual, Backdrop, Logo } from './components/ui'

// ============================================================
// ADMIN PASSWORD — Humayoon, apna password yahan badlein.
// Neeche wali line mein 'Hisab@2026' ki jagah apna mazboot
// password likh kar dobara deploy karein. Tafseel: README-ADMIN.md
// ============================================================
const ADMIN_PASSWORD = 'Hisab@2026'

function planPriceText(planId: PlanId): string {
  const plan = PLANS[planId]
  if (!plan.price) return 'Free trial'
  return `$${plan.usdPrice}/month (Rs.${plan.price.toLocaleString('en-US')}/month in Pakistan)`
}

function cardMessage(card: IssuedCard): string {
  const plan = PLANS[card.plan]
  return [
    'Hello!',
    `Your Academy Hisab access card for "${card.academyName}" is ready.`,
    '',
    `Plan: ${plan.label} — ${planPriceText(card.plan)}`,
    `Access Card Code: ${card.code}`,
    `Expiry: ${formatDate(new Date(card.expiryISO + 'T00:00:00'))}`,
    '',
    'How to log in: open our website, tap "Access Card Login", enter your academy name and this code.',
    'Please keep your code private. If anything goes wrong, message us on this WhatsApp.',
    '— Academy Hisab',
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
      <div className="mt-4 rounded-2xl bg-white p-4 text-center text-slate-800">
        <p className="font-mono text-xl font-bold tracking-[.14em]">{card.code}</p>
        <p className="mt-1 text-sm">
          {card.academyName} · {plan.label} · {planPriceText(card.plan)}
        </p>
        <p className="text-sm">
          Expiry: <strong>{formatDate(expiry)}</strong>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Log in on the website: Access Card Login → academy name + this code · WhatsApp {OWNER_WHATSAPP_DISPLAY}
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
  const [months, setMonths] = useState(1)
  const [formError, setFormError] = useState('')
  const [issued, setIssued] = useState<IssuedCard[]>(() => loadIssuedCards())
  const [selected, setSelected] = useState<IssuedCard | null>(null)
  const [copied, setCopied] = useState('')
  // Renewal: reusing the old serial keeps the customer's data on their
  // device intact (data is keyed by serial).
  const [renewSerial, setRenewSerial] = useState<number | null>(null)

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
    if (plan !== 'trial' && (months < 1 || months > 24)) {
      setFormError('Months must be between 1 and 24.')
      return
    }
    const today = new Date()
    const expiry = plan === 'trial' ? addDays(today, 14) : addMonths(today, months)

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
      months: plan === 'trial' ? 0 : months,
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
    setMonths(1)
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

  function removeCard(code: string) {
    if (!window.confirm('Remove this card from your list? (The customer code will still work — this is only your list.)')) return
    const next = issued.filter((c) => c.code !== code)
    setIssued(next)
    saveIssuedCards(next)
    if (selected?.code === code) setSelected(null)
  }

  if (!unlocked) {
    return (
      <div className="relative min-h-screen">
        <Backdrop dense />
        <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
          <a href="#home" className="mx-auto mb-8" aria-label="Back to Academy Hisab home"><Logo /></a>
          <div className="glass animate-rise rounded-[1.8rem] p-7">
            <span className="eyebrow">Restricted</span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white">Admin Panel</h1>
            <p className="mt-1 text-sm text-ice-300">Enter the admin password to issue access cards.</p>
            <form onSubmit={unlock} className="mt-6 space-y-4">
              <label className="block">
                <span className="label-dark">Admin password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                  className="input-dark"
                />
              </label>
              {gateError && <p className="alert-error" role="alert">{gateError}</p>}
              <button type="submit" className="btn-primary w-full !py-3.5">Unlock Admin</button>
            </form>
          </div>
          <a href="#home" className="mx-auto mt-6 text-sm font-semibold text-aqua-300 transition hover:text-white">← Back to website</a>
        </div>
      </div>
    )
  }

  const selectedPlan = PLANS[plan]

  return (
    <div className="relative min-h-screen">
      <Backdrop />
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="eyebrow">Admin · Card issuing</span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white md:text-3xl">Issue an Access Card</h1>
            <p className="mt-1 text-sm text-ice-300">After payment arrives, create the card here and send it to the customer on WhatsApp.</p>
          </div>
          <div className="flex gap-2">
            <a href="#home" className="btn-ghost !px-4 !py-2 text-sm">Website</a>
            <button
              onClick={() => { setAdminUnlocked(false); setUnlocked(false) }}
              className="btn-ghost !px-4 !py-2 text-sm"
            >
              Admin Logout
            </button>
          </div>
        </div>

        <form onSubmit={generate} className="glass no-print mt-6 grid gap-5 rounded-[1.8rem] p-6 sm:p-7 md:grid-cols-2">
          <label className="block">
            <span className="label-dark">Academy name *</span>
            <input
              value={academyName}
              onChange={(e) => setAcademyName(e.target.value)}
              placeholder="e.g. Bright Future Academy"
              className="input-dark"
            />
          </label>
          <label className="block">
            <span className="label-dark">Customer WhatsApp (with country code)</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 3XX XXXXXXX / +1 …"
              className="input-dark"
            />
          </label>
          <label className="block">
            <span className="label-dark">Plan</span>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as PlanId)}
              className="input-dark"
            >
              <option value="trial">Trial — free 14 days (150 students)</option>
              <option value="starter">Starter — $9/month · Rs.1,499 (150 students)</option>
              <option value="growth">Growth — $15/month · Rs.2,499 (400 students)</option>
              <option value="school">School — $24/month · Rs.3,999 (1,000 students)</option>
            </select>
          </label>
          <label className="block">
            <span className="label-dark">Months paid</span>
            <input
              type="number"
              min={1}
              max={24}
              value={plan === 'trial' ? 0 : months}
              disabled={plan === 'trial'}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="input-dark"
            />
            <span className="mt-1.5 block text-xs text-ice-400">
              {plan === 'trial'
                ? 'Trial card runs 14 days from today.'
                : `Total: $${selectedPlan.usdPrice * Math.max(months, 0)} · Rs.${(selectedPlan.price * Math.max(months, 0)).toLocaleString('en-US')} · Expiry: ${formatDate(addMonths(new Date(), Math.max(months, 0)))}`}
            </span>
          </label>
          {renewSerial && (
            <p className="alert-warn md:col-span-2">
              Renewal mode: this card stays linked to the academy’s existing data, so their records are preserved.{' '}
              <button type="button" onClick={() => setRenewSerial(null)} className="font-bold underline">Cancel</button>
            </p>
          )}
          {formError && <p className="alert-error md:col-span-2" role="alert">{formError}</p>}
          <button type="submit" className="btn-primary !py-3.5 md:col-span-2">
            {renewSerial ? 'Issue Renewal Card' : 'Issue Access Card'}
          </button>
        </form>

        {selected && (
          <section className="mt-10">
            <h2 className="no-print mb-5 text-center text-lg font-extrabold text-white">Card ready — send it to the customer</h2>
            <PrintableCard card={selected} />
            <div className="no-print mx-auto mt-5 flex max-w-md flex-wrap justify-center gap-2">
              <button onClick={() => copyCode(selected.code)} className="btn-primary !px-4 !py-2.5 text-sm">
                {copied === selected.code ? 'Copied ✓' : 'Copy Code'}
              </button>
              <a
                href={selected.phone ? waLink(cardMessage(selected), selected.phone) : `https://api.whatsapp.com/send?text=${encodeURIComponent(cardMessage(selected))}`}
                target="_blank"
                rel="noopener"
                className="btn-wa !px-4 !py-2.5 text-sm"
              >
                Send on WhatsApp
              </a>
              <button onClick={() => window.print()} className="btn-ghost !px-4 !py-2.5 text-sm">
                Print Card
              </button>
            </div>
          </section>
        )}

        <section className="no-print mt-12">
          <h2 className="text-lg font-extrabold text-white">Issued cards ({issued.length})</h2>
          <p className="mt-1 text-sm text-ice-400">
            This list is saved only in this browser. Use “Renew” for renewals — the new card stays linked to the customer’s existing data.
          </p>
          {issued.length === 0 ? (
            <p className="glass-soft mt-4 rounded-2xl p-5 text-ice-300">No cards issued yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {issued.map((card) => {
                const expired = card.expiryISO < toISODate(new Date())
                return (
                  <article key={card.code} className="glass rounded-3xl p-5 transition hover:border-aqua-400/35">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-extrabold text-white">{card.academyName}</p>
                        <p className="mt-0.5 font-mono text-sm tracking-wider text-aqua-300">{card.code}</p>
                        <p className="mt-1 text-sm text-ice-300">
                          {PLANS[card.plan].label}
                          {card.months ? ` · ${card.months} month${card.months > 1 ? 's' : ''}` : ''} · Issued {formatDate(new Date(card.issuedAt + 'T00:00:00'))} · Expiry{' '}
                          <strong className={expired ? 'text-rose-300' : 'text-white'}>
                            {formatDate(new Date(card.expiryISO + 'T00:00:00'))}{expired ? ' (expired)' : ''}
                          </strong>
                        </p>
                        {card.phone && <p className="text-sm text-ice-400">WhatsApp: {card.phone}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => copyCode(card.code)} className="btn-ghost !px-3 !py-1.5 text-xs">
                          {copied === card.code ? 'Copied ✓' : 'Copy'}
                        </button>
                        <a
                          href={card.phone ? waLink(cardMessage(card), card.phone) : `https://api.whatsapp.com/send?text=${encodeURIComponent(cardMessage(card))}`}
                          target="_blank"
                          rel="noopener"
                          className="btn-wa !px-3 !py-1.5 text-xs"
                        >
                          WhatsApp
                        </a>
                        <button onClick={() => setSelected(card)} className="btn-ghost !px-3 !py-1.5 text-xs">View Card</button>
                        <button onClick={() => startRenew(card)} className="btn-gold !px-3 !py-1.5 text-xs">Renew</button>
                        <button
                          onClick={() => removeCard(card.code)}
                          className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-3 py-1.5 text-xs font-bold text-rose-300 transition hover:bg-rose-400/20"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
