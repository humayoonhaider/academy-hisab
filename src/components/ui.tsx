import { useEffect, useRef, useState } from 'react'

/** Lightweight particle field + orbital rings over the dark stage. */
export function Backdrop({ dense = false }: { dense?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; gold: boolean }
    let parts: P[] = []

    function resize() {
      w = window.innerWidth
      h = window.innerHeight
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      canvas!.style.width = `${w}px`
      canvas!.style.height = `${h}px`
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(dense ? 110 : 70, Math.floor((w * h) / 22000))
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        a: Math.random() * 0.55 + 0.15,
        gold: Math.random() < 0.08,
      }))
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h)
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]
        for (let j = i + 1; j < parts.length; j++) {
          const q = parts[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          const d2 = dx * dx + dy * dy
          if (d2 < 130 * 130) {
            ctx!.strokeStyle = `rgba(103,232,249,${(1 - d2 / 16900) * 0.11})`
            ctx!.lineWidth = 1
            ctx!.beginPath()
            ctx!.moveTo(p.x, p.y)
            ctx!.lineTo(q.x, q.y)
            ctx!.stroke()
          }
        }
      }
      for (const p of parts) {
        ctx!.fillStyle = p.gold ? `rgba(246,213,138,${p.a})` : `rgba(147,216,249,${p.a})`
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx!.fill()
        if (!reduced) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < -4) p.x = w + 4
          if (p.x > w + 4) p.x = -4
          if (p.y < -4) p.y = h + 4
          if (p.y > h + 4) p.y = -4
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [dense])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="bg-stage absolute inset-0" />
      <div className="bg-grid absolute inset-0" />
      <canvas ref={ref} className="absolute inset-0 opacity-80" />
      {/* orbital wireframe rings */}
      <div className="absolute -right-44 -top-44 h-[560px] w-[560px] animate-spin-slow rounded-full border border-aqua-400/15">
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua-300 shadow-glow" />
        <span className="absolute bottom-[12%] right-[8%] h-1.5 w-1.5 rounded-full bg-gold-300" />
      </div>
      <div className="absolute -right-24 -top-24 h-[400px] w-[400px] animate-spin-rev rounded-full border border-dashed border-mint-400/15">
        <span className="absolute bottom-0 left-[22%] h-1.5 w-1.5 rounded-full bg-mint-300" />
      </div>
      <div className="absolute -left-56 top-[46%] h-[480px] w-[480px] animate-spin-rev rounded-full border border-ice-300/10">
        <span className="absolute right-[6%] top-[18%] h-1.5 w-1.5 rounded-full bg-aqua-300/80" />
      </div>
    </div>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-aqua-400 via-mint-500 to-ink-700 shadow-glow">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 20 12 4l8 16" stroke="#f2f8ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.6 14.5h8.8" stroke="#f6d58a" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-[17px] font-extrabold tracking-tight text-white">
            Academy<span className="grad-text"> Hisab</span>
          </span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-[.3em] text-ice-400">Private Access Portal</span>
        </span>
      )}
    </span>
  )
}

function maskCode(code?: string): string {
  const clean = (code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^AH/, '')
  if (!clean) return 'AH-••••••-••••••'
  const padded = (clean + '••••••••••••').slice(0, 12)
  return `AH-${padded.slice(0, 6)}-${padded.slice(6)}`
}

/**
 * Premium physical access-card visual: navy-teal gradient, gold chip,
 * masked monospace number, subtle pointer tilt + spotlight.
 */
export function AccessCardVisual({
  academyName,
  code,
  planLabel,
  expiryLabel,
  floating = false,
  className = '',
}: {
  academyName?: string
  code?: string
  planLabel?: string
  expiryLabel?: string
  floating?: boolean
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, on: false })

  function onMove(e: React.PointerEvent) {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    setTilt({ rx: (0.5 - py) * 10, ry: (px - 0.5) * 14, mx: px * 100, my: py * 100, on: true })
  }

  return (
    <div className={`[perspective:1200px] ${className}`}>
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, on: false })}
        className={`card-sheen relative aspect-[1.586] w-full select-none rounded-[1.4rem] p-5 shadow-card3d transition-transform duration-300 ease-out sm:p-6 ${floating ? 'animate-floaty' : ''}`}
        style={{
          transform: tilt.on ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` : undefined,
          background:
            'linear-gradient(128deg,#0a2a4d 0%,#07304a 34%,#065a63 62%,#0a7d74 82%,#0b3a5c 110%)',
          border: '1px solid rgba(103,232,249,.35)',
        }}
      >
        {/* wireframe arcs + spotlight */}
        <svg className="absolute inset-0 h-full w-full opacity-35" viewBox="0 0 400 252" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="360" cy="-30" r="150" fill="none" stroke="rgba(103,232,249,.5)" strokeWidth="1" />
          <circle cx="360" cy="-30" r="108" fill="none" stroke="rgba(94,234,212,.45)" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="360" cy="-30" r="66" fill="none" stroke="rgba(246,213,138,.4)" strokeWidth="1" />
          <path d="M-10 205 C 110 160, 250 235, 410 175" fill="none" stroke="rgba(103,232,249,.35)" strokeWidth="1" />
        </svg>
        <div
          className="absolute inset-0 rounded-[1.4rem] transition-opacity duration-300"
          style={{
            opacity: tilt.on ? 1 : 0.35,
            background: `radial-gradient(420px circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,.16), transparent 55%)`,
          }}
          aria-hidden="true"
        />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.32em] text-aqua-300">Academy Hisab</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.22em] text-ice-200/80">Access Card</p>
            </div>
            <span className="chip !border-gold-400/40 !bg-gold-400/10 text-gold-300">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-gold-300" />
              {planLabel ?? 'Member'}
            </span>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              {/* gold chip */}
              <div
                className="mb-3 h-9 w-12 rounded-md"
                style={{
                  background: 'linear-gradient(140deg,#f6d58a,#d4a017 55%,#a97b0d)',
                  boxShadow: 'inset 0 0 0 1px rgba(90,60,0,.45), inset 0 1px 0 rgba(255,255,255,.65)',
                }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 48 36" className="h-full w-full opacity-60" aria-hidden="true">
                  <path d="M0 12h16M32 12h16M0 24h16M32 24h16M16 0v36M32 0v36" stroke="#7a5603" strokeWidth="1.4" fill="none" />
                </svg>
              </div>
              <p className="truncate font-mono text-base font-bold tracking-[.14em] text-white sm:text-lg">
                {maskCode(code)}
              </p>
              <p className="mt-1.5 truncate text-[11px] font-semibold uppercase tracking-[.2em] text-ice-200/85">
                {academyName?.trim() ? academyName : 'Your Academy Name'}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="ml-auto opacity-90" aria-hidden="true">
                <path d="M6 8.5a7 7 0 0 1 0 7M9.5 6a11 11 0 0 1 0 12M13 3.5a15 15 0 0 1 0 17" stroke="#c3d9f2" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <p className="mt-2 text-[9px] font-bold uppercase tracking-[.24em] text-ice-300/80">Valid thru</p>
              <p className="font-mono text-xs font-bold text-white">{expiryLabel ?? '•• / ••••'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
