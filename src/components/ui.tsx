/**
 * Acadivo shared UI: logo, icons, access-card visual, subtle backdrop,
 * and the 3D motion helpers (word flip-in, scroll reveal, count-up).
 * CSS transforms only; everything respects prefers-reduced-motion.
 */

import { useEffect, useRef, useState } from 'react'

/** True when the user prefers reduced motion (animations become instant). */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

/**
 * Headline words flipping in one by one in 3D (rotateX + translateZ).
 * `highlight` word(s) get the animated gradient shine. Screen readers
 * get the plain text via aria-label; the spans are decorative.
 */
export function AnimatedWords({
  text,
  highlight,
  className = '',
}: {
  text: string
  highlight?: string
  className?: string
}) {
  const words = text.split(' ')
  return (
    <span className={`words-3d ${className}`} role="text" aria-label={text}>
      {words.map((word, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`word-3d ${highlight && word.replace(/[^A-Za-z]/g, '') === highlight ? 'shine-text' : ''}`}
          style={{ '--d': `${i * 90}ms` } as React.CSSProperties}
        >
          {word}
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  )
}

/** Fades/rises in with a 3D tilt the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'section' | 'article' | 'li'
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) {
      setShown(true)
      return
    }
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])
  return (
    <Tag
      ref={(el: HTMLElement | null) => { ref.current = el }}
      className={`reveal ${shown ? 'reveal-in' : ''} ${className}`}
      style={{ '--d': `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  )
}

/** Number counting up when it first appears (dashboard / admin stats). */
export function CountUp({ value, format }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [display, setDisplay] = useState(0)
  const reduced = useReducedMotion()
  const started = useRef(false)
  useEffect(() => {
    if (reduced) {
      setDisplay(value)
      return
    }
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDisplay(value)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || started.current) return
        started.current = true
        io.disconnect()
        const start = performance.now()
        const duration = 900
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - t, 3)
          setDisplay(Math.round(value * eased))
          if (t < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [value, reduced])
  return <span ref={ref}>{format ? format(display) : display.toLocaleString('en-US')}</span>
}

export function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[640px] overflow-hidden" aria-hidden="true">
      <div className="hero-bg absolute inset-0" />
      <div className="hero-grid absolute inset-0" />
    </div>
  )
}

/** Acadivo mark: an "A" formed by two strokes over a ledger line, in a rounded tile. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Acadivo logo">
      <rect width="64" height="64" rx="14" fill="#0F766E" />
      <path d="M18 46 32 16l14 30" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24.5 36h15" stroke="#E7C87A" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo-3d inline-flex items-center gap-2.5">
      <span className="logo-mark-3d inline-flex"><LogoMark size={32} /></span>
      {!compact && <span className="text-[17px] font-semibold tracking-tight text-navy">Acadivo</span>}
    </span>
  )
}

const ICONS: Record<string, React.ReactNode> = {
  fees: <path d="M4 6h16M4 6v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6M4 6l2-2h12l2 2M8 13h4M8 16.5h7" />,
  voucher: <path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3ZM9 8h6M9 12h6" />,
  attendance: <path d="M5 5h14v16H5zM5 9h14M9 3v4M15 3v4M9 15l2 2 4-4" />,
  students: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3.5 20c.6-3 2.8-4.5 5.5-4.5S13.9 17 14.5 20M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 15.7c1.7.6 2.7 2 3 4.3" />,
  key: <path d="M14 10a4 4 0 1 0 4 4c-.6 0-1-.2-1.4-.6L21 9V5h-4l-1.6 1.6A4 4 0 0 0 14 10ZM7.5 13.5h.01" />,
  globe: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrow: <path d="M4 12h15m-6-7 7 7-7 7" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  card: <path d="M3 6h18v12H3zM3 10h18" />,
  shield: <path d="M12 3 5 5.5V11c0 4.5 3 8 7 10 4-2 7-5.5 7-10V5.5L12 3ZM9 12l2 2 4-4" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
}

export function Icon({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  )
}

function maskCode(code?: string): string {
  const clean = (code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(AH|AC)/, '')
  if (!clean) return 'AC-••••••-••••••'
  const padded = (clean + '••••••••••••').slice(0, 12)
  return `AC-${padded.slice(0, 6)}-${padded.slice(6)}`
}

/** Clean physical access-card visual: deep teal-navy, gold chip, masked number. */
export function AccessCardVisual({
  academyName,
  code,
  planLabel,
  expiryLabel,
  className = '',
}: {
  academyName?: string
  code?: string
  planLabel?: string
  expiryLabel?: string
  className?: string
}) {
  return (
    <div
      className={`card-3d relative aspect-[1.586] w-full select-none overflow-hidden rounded-2xl p-6 ${className}`}
      style={{
        background: 'linear-gradient(130deg, #0B1B33 0%, #0A2E3A 55%, #0F766E 130%)',
        border: '1px solid rgba(255,255,255,0.14)',
      }}
    >
      <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 400 252" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="370" cy="-40" r="150" fill="none" stroke="rgba(45,212,191,.6)" strokeWidth="1" />
        <circle cx="370" cy="-40" r="105" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" />
      </svg>
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-caption uppercase text-teal-bright">Acadivo</p>
            <p className="mt-1 text-caption uppercase text-white/60">Access Card</p>
          </div>
          <span className="badge border-white/20 bg-white/5 text-white/85">{planLabel ?? 'Member'}</span>
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div
              className="mb-4 h-8 w-11 rounded-md"
              style={{
                background: 'linear-gradient(140deg,#E7C87A,#B8933A)',
                boxShadow: 'inset 0 0 0 1px rgba(90,60,0,.4)',
              }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 44 32" className="h-full w-full opacity-60" aria-hidden="true">
                <path d="M0 11h15M29 11h15M0 21h15M29 21h15M15 0v32M29 0v32" stroke="#7A5603" strokeWidth="1.3" fill="none" />
              </svg>
            </div>
            <p className="truncate font-mono text-base font-semibold tracking-[0.12em] text-white sm:text-lg">
              {maskCode(code)}
            </p>
            <p className="mt-1.5 truncate text-caption uppercase text-white/70">
              {academyName?.trim() ? academyName : 'Your Academy Name'}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-caption uppercase text-white/50">Valid thru</p>
            <p className="mt-1 font-mono text-small font-semibold text-white">{expiryLabel ?? '•• / ••••'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
