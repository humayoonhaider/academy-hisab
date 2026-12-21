import { useEffect, useState } from 'react'
import Landing from './Landing'
import Login from './Login'
import Admin from './Admin'
import Dashboard from './Dashboard'
import { validateCardCode } from './lib/card'
import { clearSession, loadSession } from './lib/store'

function routeFromHash(): string {
  const hash = window.location.hash
  if (hash.startsWith('#/login')) return 'login'
  if (hash.startsWith('#/admin')) return 'admin'
  if (hash.startsWith('#/dashboard')) return 'dashboard'
  return 'landing'
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash)

  useEffect(() => {
    const onChange = () => {
      setRoute(routeFromHash())
      if (routeFromHash() !== 'landing') window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  if (route === 'login') return <Login />
  if (route === 'admin') return <Admin />
  if (route === 'dashboard') {
    const session = loadSession()
    if (!session) return <Login />
    const check = validateCardCode(session.code)
    if (!check.ok) {
      // Card expire / invalid ho gaya — session saaf karke login par bhejein,
      // wahan expiry ka saaf message aur renewal WhatsApp milega.
      clearSession()
      return <Login />
    }
    return <Dashboard session={session} />
  }
  return <Landing />
}
