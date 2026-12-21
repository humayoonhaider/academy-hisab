import { useState } from 'react'
import { OWNER_WHATSAPP_DISPLAY, formatDate, validateCardCode, waLink } from './lib/card'
import { loadSession, saveSession } from './lib/store'
import { AccessCardVisual, Logo } from './components/ui'
import { REVOKED_MESSAGE, checkCardRevoked } from './lib/revoke'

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

  const [checking, setChecking] = useState(false)

  async function submit(e: React.FormEvent) {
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
    // Server-side revoke check. If the API is unreachable (offline/local
    // preview) we allow login rather than lock a paying customer out.
    setChecking(true)
    const revoked = await checkCardRevoked(result.card.serial)
    setChecking(false)
    if (revoked) {
      setError(REVOKED_MESSAGE)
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
    <div className="relative min-h-screen overflow-x-clip bg-ink-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px]" aria-hidden="true">
        <div className="hero-bg absolute inset-0" />
        <div className="hero-grid absolute inset-0" />
      </div>
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-12">
        <a href="#home" className="mx-auto" aria-label="Back to Acadivo home">
          <Logo />
        </a>

        <div className="panel mt-8 p-6 sm:p-8">
          <AccessCardVisual
            academyName={academyName}
            code={code || existing?.code}
            planLabel={existing ? 'Member' : 'Access'}
            expiryLabel={expiryLabel}
          />
          <h1 className="mt-7 text-2xl font-semibold tracking-tight text-navy">Access Card Login</h1>
          <p className="mt-2 text-body text-body">
            Enter the code printed on your Acadivo access card to open your dashboard.
          </p>

          <div className="seg mt-6" role="tablist" aria-label="Access card options">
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
                <a href="#/dashboard" className="alert-ok mb-5 block transition-colors hover:border-teal/50">
                  Already signed in as <strong className="font-semibold">{existing.academyName}</strong> — tap to open your dashboard.
                  <span className="mt-0.5 block text-small opacity-80">
                    Card valid until {formatDate(new Date(existing.expiryISO + 'T00:00:00'))}.
                  </span>
                </a>
              )}
              <form onSubmit={submit} className="space-y-5">
                <div>
                  <label htmlFor="academy-name" className="label">Academy name</label>
                  <input
                    id="academy-name"
                    value={academyName}
                    onChange={(e) => setAcademyName(e.target.value)}
                    placeholder="e.g. Bright Future Academy"
                    autoComplete="organization"
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="card-code" className="label">Access card code</label>
                  <input
                    id="card-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="AC-XXXXXX-XXXXXX"
                    autoComplete="off"
                    spellCheck={false}
                    className="input font-mono tracking-[0.14em]"
                  />
                </div>
                {error && <p className="alert-error" role="alert">{error}</p>}
                <button type="submit" disabled={checking} className="btn-primary btn-lg w-full">{checking ? 'Checking card…' : 'Open my dashboard'}</button>
              </form>
              <p className="mt-5 text-small text-muted">
                Keep your code private — anyone with it can open your dashboard on their device.
              </p>
            </div>
          )}

          {tab === 'get' && (
            <div className="mt-6 space-y-5">
              <p className="text-body text-body">
                New to Acadivo? Start with a <strong className="font-semibold text-navy">free 14-day trial card</strong> —
                no payment details asked. Or choose a paid plan from{' '}
                <strong className="font-semibold text-navy">$9/month</strong> (Rs.1,499 in Pakistan).
                Cards are issued personally on WhatsApp, in your currency, wherever you are.
              </p>
              <a
                href={waLink('Hello, I would like the free 14-day Acadivo trial access card. My academy name is: ')}
                target="_blank"
                rel="noopener"
                className="btn-primary btn-lg w-full"
              >
                Free trial card on WhatsApp
              </a>
              <a
                href={waLink('Hello, I would like an Acadivo paid access card. My academy name and country are: ')}
                target="_blank"
                rel="noopener"
                className="btn-secondary btn-lg w-full"
              >
                Paid card — {OWNER_WHATSAPP_DISPLAY}
              </a>
              <p className="text-small text-muted">
                Tell us your academy name, country and roughly how many students you have.
                We will confirm the plan, arrange payment if paid, and send your card code.
              </p>
            </div>
          )}

          {tab === 'renew' && (
            <div className="mt-6 space-y-5">
              <p className="text-body text-body">
                Card expired or about to expire? Renew on WhatsApp and we will issue a new card
                linked to your existing academy —{' '}
                <strong className="font-semibold text-navy">your students, fees and attendance stay
                exactly as they are</strong> on your device.
              </p>
              {existing && (
                <p className="alert-warn">
                  Current card for <strong className="font-semibold">{existing.academyName}</strong> is valid until{' '}
                  {formatDate(new Date(existing.expiryISO + 'T00:00:00'))}.
                </p>
              )}
              <a
                href={waLink(
                  existing
                    ? `Hello, I would like to renew the Acadivo access card for "${existing.academyName}".`
                    : 'Hello, I would like to renew my Acadivo access card. My academy name is: ',
                )}
                target="_blank"
                rel="noopener"
                className="btn-primary btn-lg w-full"
              >
                Renew on WhatsApp — {OWNER_WHATSAPP_DISPLAY}
              </a>
              <p className="text-small text-muted">
                Upgrading from trial to a paid plan, or to a larger plan, works the same way —
                just mention it in your message.
              </p>
            </div>
          )}
        </div>

        <a href="#home" className="mx-auto mt-8 text-small font-medium text-body transition-colors hover:text-navy">
          ← Back to website
        </a>
      </div>
    </div>
  )
}
