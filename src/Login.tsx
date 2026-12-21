import { useState } from 'react'
import { OWNER_WHATSAPP_DISPLAY, formatDate, validateCardCode, waLink } from './lib/card'
import { loadSession, saveSession } from './lib/store'

export default function Login() {
  const existing = loadSession()
  const [academyName, setAcademyName] = useState(existing?.academyName ?? '')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!academyName.trim()) {
      setError('Apni academy ka naam likhein.')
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

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <a href="#home" className="mb-6 text-center text-2xl font-extrabold text-brand-700">Academy Hisab</a>
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">Access Card Login</h1>
        <p className="mt-1 text-sm text-slate-600">
          Apni academy ka naam aur access card par likha code likhein.
        </p>

        {existing && (
          <a href="#/dashboard" className="mt-4 block rounded-lg bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">
            Pehle se login hai: <strong>{existing.academyName}</strong> — dashboard kholne ke liye yahan dabayein.
          </a>
        )}

        <form onSubmit={submit} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-sm font-bold">Academy ka naam</span>
            <input
              value={academyName}
              onChange={(e) => setAcademyName(e.target.value)}
              placeholder="Maslan: Bright Future Academy"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
            />
          </label>
          <label className="block">
            <span className="text-sm font-bold">Access card code</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="AH-XXXXXX-XXXXXX"
              autoComplete="off"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono tracking-widest outline-none focus:border-brand-500"
            />
          </label>
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>
          )}
          <button type="submit" className="w-full rounded-xl bg-brand-600 px-4 py-3 font-bold text-white">
            Dashboard Kholein
          </button>
        </form>

        <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
          <p>Access card nahi hai?</p>
          <a
            href={waLink('Assalam-o-Alaikum, mujhe Academy Hisab ka access card chahiye (free trial / paid plan). Meri academy ka naam: ')}
            target="_blank"
            rel="noopener"
            className="block rounded-lg bg-wa px-4 py-2 text-center font-bold text-brand-900"
          >
            WhatsApp par Access Card Lein — {OWNER_WHATSAPP_DISPLAY}
          </a>
          <p className="text-xs">
            Card expire ho gaya ho to bhi isi number par message karein, renew karke naya card mil jayega.
            {existing ? ` Aap ke mojooda card ki expiry: ${formatDate(new Date(existing.expiryISO + 'T00:00:00'))}.` : ''}
          </p>
        </div>
      </div>
      <a href="#home" className="mt-4 text-center text-sm text-brand-600 underline">← Wapas website par</a>
    </div>
  )
}
