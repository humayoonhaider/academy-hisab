import { useState } from 'react'
import { OWNER_WHATSAPP_DISPLAY, formatDate, validateCardCode, waLink } from './lib/card'
import { loadSession, saveSession } from './lib/store'
import { AccessCardVisual, Backdrop, Logo } from './components/ui'

type Tab = 'login' | 'get' | 'renew'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'login', label: 'Log In' },
  { id: 'get', label: 'Get a Card' },
  { id: 'renew', label: 'Renew' },
]

export default function Login() {
  const existing = loadSession()
  const [tab, setTab] = useState<Tab>('login')
  const [academyName, setAcademyName] = useState(existing?.academyName ?? '')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!academyName.trim()) {
      setError('Please enter your academy name.')
      return
    }
    const result = validateCardCode(code)
    if (!result.ok) {
      setError(result.error)
      return
    }
    saveSession({
      code: result.card.code,
      academyName: academyName.trim(),
      serial: result.card.serial,
      plan: result.card.plan.id,
      expiryISO: result.card.expiryISO,
      loginAt: new Date().toISOString(),
    })
    window.location.hash = '#/dashboard'
  }

  const expiryLabel = existing
    ? new Date(existing.expiryISO + 'T00:00:00').toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' }).replace('/', ' / ')
    : undefined

  return (
    <div className="relative min-h-screen">
      <Backdrop dense />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-4 py-10">
        <a href="#home" className="mx-auto mb-8" aria-label="Back to Academy Hisab home">
          <Logo />
        </a>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          {/* Credential card visual */}
          <div className="animate-rise order-2 lg:order-1">
            <AccessCardVisual
              academyName={academyName}
              code={code || existing?.code}
              planLabel={existing ? 'Member' : 'Access'}
              expiryLabel={expiryLabel}
              className="mx-auto max-w-md"
            />
            <p className="mx-auto mt-5 max-w-md text-center text-sm leading-relaxed text-ice-400 lg:text-left">
              Your access card is your key — no username, no password. One private code opens
              your academy’s fees, dues, vouchers and attendance, anywhere in the world.
            </p>
          </div>

          {/* Gate panel */}
          <div className="glass animate-rise order-1 rounded-[1.8rem] p-6 sm:p-8 lg:order-2" style={{ animationDelay: '.1s' }}>
            <span className="eyebrow">Private access gate</span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white">Access Card Portal</h1>

            <div className="seg mt-5" role="tablist" aria-label="Access card options">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => { setTab(t.id); setError('') }}
                  className={`seg-btn ${tab === t.id ? 'seg-btn-active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'login' && (
              <div className="mt-6">
                {existing && (
                  <a href="#/dashboard" className="alert-ok mb-4 block transition hover:brightness-125">
                    Already signed in as <strong>{existing.academyName}</strong> — tap to open your dashboard.
                    <span className="block text-xs opacity-80">
                      Card valid until {formatDate(new Date(existing.expiryISO + 'T00:00:00'))}.
                    </span>
                  </a>
                )}
                <form onSubmit={submit} className="space-y-4">
                  <label className="block">
                    <span className="label-dark">Academy name</span>
                    <input
                      value={academyName}
                      onChange={(e) => setAcademyName(e.target.value)}
                      placeholder="e.g. Bright Future Academy"
                      autoComplete="organization"
                      className="input-dark"
                    />
                  </label>
                  <label className="block">
                    <span className="label-dark">Access card code</span>
                    <input
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="AH-XXXXXX-XXXXXX"
                      autoComplete="off"
                      spellCheck={false}
                      className="input-dark font-mono tracking-[.18em]"
                    />
                  </label>
                  {error && <p className="alert-error" role="alert">{error}</p>}
                  <button type="submit" className="btn-primary w-full !py-3.5 text-base">
                    Open My Dashboard
                  </button>
                </form>
                <p className="mt-4 text-center text-xs text-ice-500">
                  Keep your code private — anyone with it can open your dashboard on their device.
                </p>
              </div>
            )}

            {tab === 'get' && (
              <div className="mt-6 space-y-4">
                <p className="text-sm leading-relaxed text-ice-300">
                  New to Academy Hisab? Start with a <strong className="text-white">free 14-day trial card</strong> —
                  no payment details asked. Or choose a paid plan from{' '}
                  <strong className="text-white">$9/month</strong> (Rs.1,499 in Pakistan).
                  Cards are issued personally on WhatsApp, in your currency, wherever you are.
                </p>
                <a
                  href={waLink('Hello, I would like the free 14-day Academy Hisab trial access card. My academy name is: ')}
                  target="_blank"
                  rel="noopener"
                  className="btn-gold w-full !py-3.5"
                >
                  Free Trial Card on WhatsApp
                </a>
                <a
                  href={waLink('Hello, I would like an Academy Hisab paid access card. My academy name and country are: ')}
                  target="_blank"
                  rel="noopener"
                  className="btn-wa w-full !py-3.5"
                >
                  Paid Card — {OWNER_WHATSAPP_DISPLAY}
                </a>
                <p className="text-xs leading-relaxed text-ice-500">
                  Tell us your academy name, country and roughly how many students you have.
                  We will confirm the plan, arrange payment if paid, and send your card code.
                </p>
              </div>
            )}

            {tab === 'renew' && (
              <div className="mt-6 space-y-4">
                <p className="text-sm leading-relaxed text-ice-300">
                  Card expired or about to expire? Renew on WhatsApp and we will issue a new card
                  linked to your existing academy — <strong className="text-white">your students, fees and
                  attendance stay exactly as they are</strong> on your device.
                </p>
                {existing && (
                  <p className="alert-warn">
                    Current card for <strong>{existing.academyName}</strong> is valid until{' '}
                    {formatDate(new Date(existing.expiryISO + 'T00:00:00'))}.
                  </p>
                )}
                <a
                  href={waLink(
                    existing
                      ? `Hello, I would like to renew the Academy Hisab access card for "${existing.academyName}".`
                      : 'Hello, I would like to renew my Academy Hisab access card. My academy name is: ',
                  )}
                  target="_blank"
                  rel="noopener"
                  className="btn-wa w-full !py-3.5"
                >
                  Renew on WhatsApp — {OWNER_WHATSAPP_DISPLAY}
                </a>
                <p className="text-xs leading-relaxed text-ice-500">
                  Upgrading from trial to a paid plan, or to a larger plan, works the same way —
                  just mention it in your message.
                </p>
              </div>
            )}
          </div>
        </div>

        <a href="#home" className="mx-auto mt-8 text-sm font-semibold text-aqua-300 transition hover:text-white">
          ← Back to website
        </a>
      </div>
    </div>
  )
}
