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

// ============================================================
// ADMIN PASSWORD — Humayoon, apna password yahan badlein.
// Neeche wali line mein 'Hisab@2026' ki jagah apna mazboot
// password likh kar dobara deploy karein. Tafseel: README-ADMIN.md
// ============================================================
const ADMIN_PASSWORD = 'Hisab@2026'

function cardMessage(card: IssuedCard): string {
  const plan = PLANS[card.plan]
  return [
    'Assalam-o-Alaikum!',
    `Aap ki academy "${card.academyName}" ka Academy Hisab access card tayyar hai.`,
    '',
    `Plan: ${plan.label}${plan.price ? ` (Rs.${plan.price.toLocaleString('en-PK')}/month)` : ''}`,
    `Access Card Code: ${card.code}`,
    `Expiry: ${formatDate(new Date(card.expiryISO + 'T00:00:00'))}`,
    '',
    'Login ka tareeqa: website kholein, "Access Card Login" dabayein, academy ka naam aur ye code likhein.',
    'Code kisi aur ko na dein. Koi masla ho to isi WhatsApp par message karein.',
    '— Academy Hisab',
  ].join('\n')
}

function PrintableCard({ card }: { card: IssuedCard }) {
  const plan = PLANS[card.plan]
  return (
    <div className="print-area mx-auto max-w-md rounded-2xl border-2 border-brand-600 bg-white p-6 text-center shadow-sm">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Academy Hisab — Access Card</p>
      <p className="mt-3 text-2xl font-extrabold">{card.academyName}</p>
      <p className="mt-1 text-slate-600">
        Plan: <strong>{plan.label}</strong>
        {plan.price ? ` · Rs.${plan.price.toLocaleString('en-PK')}/month` : ''}
      </p>
      <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 font-mono text-2xl font-bold tracking-widest text-brand-700">
        {card.code}
      </p>
      <p className="mt-3 text-slate-700">
        Expiry: <strong>{formatDate(new Date(card.expiryISO + 'T00:00:00'))}</strong>
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Login: website par "Access Card Login" → academy ka naam + ye code
      </p>
      <p className="text-sm text-slate-500">Rabta WhatsApp: {OWNER_WHATSAPP_DISPLAY}</p>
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
  // Renewal: purana serial dobara istemal ho to customer ka data usi
  // device par waisa ka waisa rehta hai (data serial se bandha hai).
  const [renewSerial, setRenewSerial] = useState<number | null>(null)

  function unlock(e: React.FormEvent) {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setAdminUnlocked(true)
      setUnlocked(true)
      setGateError('')
    } else {
      setGateError('Password ghalat hai.')
    }
  }

  function generate(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    if (!academyName.trim()) {
      setFormError('Academy ka naam likhein.')
      return
    }
    if (plan !== 'trial' && (months < 1 || months > 24)) {
      setFormError('Mahine 1 se 24 ke darmiyan likhein.')
      return
    }
    const today = new Date()
    const expiry = plan === 'trial' ? addDays(today, 14) : addMonths(today, months)

    // Serial unique rakhein taake do academies ka data mix na ho.
    // Renewal par purana serial hi rakhein taake data mehfooz rahe.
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
    if (!window.confirm('Ye card list se hata dein? (Customer ke paas code phir bhi chalega, ye sirf aap ki list hai.)')) return
    const next = issued.filter((c) => c.code !== code)
    setIssued(next)
    saveIssuedCards(next)
    if (selected?.code === code) setSelected(null)
  }

  if (!unlocked) {
    return (
      <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-10">
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold">Admin Panel</h1>
          <p className="mt-1 text-sm text-slate-600">Access card issue karne ke liye admin password likhein.</p>
          <form onSubmit={unlock} className="mt-5 space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
            />
            {gateError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{gateError}</p>}
            <button type="submit" className="w-full rounded-xl bg-brand-600 px-4 py-3 font-bold text-white">Kholein</button>
          </form>
        </div>
        <a href="#home" className="mt-4 text-center text-sm text-brand-600 underline">← Wapas website par</a>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-700">Admin — Access Card Issue Karein</h1>
          <p className="text-sm text-slate-600">Payment milne ke baad yahan card banayein aur customer ko WhatsApp par bhej dein.</p>
        </div>
        <div className="flex gap-2">
          <a href="#home" className="rounded-lg border border-brand-600 bg-white px-3 py-2 text-sm font-bold text-brand-600">Website</a>
          <button
            onClick={() => { setAdminUnlocked(false); setUnlocked(false) }}
            className="rounded-lg bg-slate-200 px-3 py-2 text-sm font-bold text-slate-700"
          >
            Admin Logout
          </button>
        </div>
      </div>

      <form onSubmit={generate} className="no-print mt-6 grid gap-4 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold">Academy ka naam *</span>
          <input
            value={academyName}
            onChange={(e) => setAcademyName(e.target.value)}
            placeholder="Maslan: Bright Future Academy"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold">Customer ka WhatsApp number</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold">Plan</span>
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value as PlanId)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand-500"
          >
            <option value="trial">Trial — 14 din free (150 students)</option>
            <option value="starter">Starter — Rs.1,499/month (150 students)</option>
            <option value="growth">Growth — Rs.2,499/month (400 students)</option>
            <option value="school">School — Rs.3,999/month (1,000 students)</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold">Kitne mahine ki payment mili?</span>
          <input
            type="number"
            min={1}
            max={24}
            value={plan === 'trial' ? 0 : months}
            disabled={plan === 'trial'}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500 disabled:bg-slate-100"
          />
          <span className="mt-1 block text-xs text-slate-500">
            {plan === 'trial'
              ? 'Trial card aaj se 14 din chalega.'
              : `Kul rakam: Rs.${(PLANS[plan].price * Math.max(months, 0)).toLocaleString('en-PK')} · Expiry: ${formatDate(addMonths(new Date(), Math.max(months, 0)))}`}
          </span>
        </label>
        {renewSerial && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 md:col-span-2">
            Renewal mode: ye card purani academy ke data ke saath bandha rahega, customer ka record mehfooz rahega.{' '}
            <button type="button" onClick={() => setRenewSerial(null)} className="font-bold underline">Cancel</button>
          </p>
        )}
        {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 md:col-span-2">{formError}</p>}
        <button type="submit" className="rounded-xl bg-brand-600 px-4 py-3 font-bold text-white md:col-span-2">
          {renewSerial ? 'Renewal Card Banayein' : 'Access Card Banayein'}
        </button>
      </form>

      {selected && (
        <section className="mt-8">
          <h2 className="no-print mb-4 text-center text-lg font-bold">Card tayyar hai — customer ko bhej dein</h2>
          <PrintableCard card={selected} />
          <div className="no-print mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-2">
            <button onClick={() => copyCode(selected.code)} className="rounded-lg bg-brand-600 px-4 py-2 font-bold text-white">
              {copied === selected.code ? 'Copy ho gaya ✓' : 'Code Copy Karein'}
            </button>
            <a
              href={selected.phone ? waLink(cardMessage(selected), selected.phone) : `https://api.whatsapp.com/send?text=${encodeURIComponent(cardMessage(selected))}`}
              target="_blank"
              rel="noopener"
              className="rounded-lg bg-wa px-4 py-2 font-bold text-brand-900"
            >
              WhatsApp par Bhejein
            </a>
            <button onClick={() => window.print()} className="rounded-lg border border-brand-600 bg-white px-4 py-2 font-bold text-brand-600">
              Card Print Karein
            </button>
          </div>
        </section>
      )}

      <section className="no-print mt-10">
        <h2 className="text-lg font-bold">Issue kiye gaye cards ({issued.length})</h2>
        <p className="text-sm text-slate-500">Ye list sirf is browser mein save hai. Renewal ke liye "Renew Karein" dabayein — naya card purane data ke saath bandha rahega.</p>
        {issued.length === 0 ? (
          <p className="mt-4 rounded-xl bg-white p-4 text-slate-600">Abhi koi card issue nahi hua.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {issued.map((card) => {
              const expired = card.expiryISO < toISODate(new Date())
              return (
                <article key={card.code} className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold">{card.academyName}</p>
                      <p className="font-mono text-sm tracking-wider text-brand-700">{card.code}</p>
                      <p className="text-sm text-slate-600">
                        {PLANS[card.plan].label}
                        {card.months ? ` · ${card.months} mahina` : ''} · Issue: {formatDate(new Date(card.issuedAt + 'T00:00:00'))} · Expiry:{' '}
                        <strong className={expired ? 'text-red-600' : ''}>{formatDate(new Date(card.expiryISO + 'T00:00:00'))}{expired ? ' (expire)' : ''}</strong>
                      </p>
                      {card.phone && <p className="text-sm text-slate-600">WhatsApp: {card.phone}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => copyCode(card.code)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-bold">
                        {copied === card.code ? 'Copy ✓' : 'Copy'}
                      </button>
                      <a
                        href={card.phone ? waLink(cardMessage(card), card.phone) : `https://api.whatsapp.com/send?text=${encodeURIComponent(cardMessage(card))}`}
                        target="_blank"
                        rel="noopener"
                        className="rounded-lg bg-wa px-3 py-1.5 text-sm font-bold text-brand-900"
                      >
                        WhatsApp
                      </a>
                      <button onClick={() => setSelected(card)} className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-bold text-brand-700">Card Dekhein</button>
                      <button onClick={() => startRenew(card)} className="rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-800">Renew Karein</button>
                      <button onClick={() => removeCard(card.code)} className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-red-600">Hatayein</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
