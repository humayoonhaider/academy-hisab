import { useState } from 'react'
import { OWNER_WHATSAPP_DISPLAY, PLANS, waLink, type PlanId } from './lib/card'
import { AccessCardVisual, AnimatedWords, Backdrop, Icon, Logo, Reveal } from './components/ui'

const WA_CARD = waLink('Hello, I would like an Acadivo access card. My academy name is: ')
const WA_TRIAL = waLink('Hello, I would like the free 14-day Acadivo trial access card. My academy name is: ')

/**
 * AdSense: after approval the real ad unit (<ins class="adsbygoogle">) goes
 * here. Before approval no empty ad slots are shown to visitors.
 */
function AdSlot() {
  return null
}

const features = [
  { icon: 'fees', title: 'Fees & outstanding dues', text: 'Every student’s monthly fee, partial payments and running balance, calculated automatically. At month end you instantly see who has paid and who has not.' },
  { icon: 'voucher', title: 'Printable fee vouchers', text: 'One click prints a clean fee voucher for parents: fee due, amount paid, balance remaining. No arguments — everything in writing.' },
  { icon: 'attendance', title: 'Attendance in seconds', text: 'Mark a whole class or batch present or absent in moments, with today’s absent list ready the moment you save.' },
  { icon: 'students', title: 'Student records', text: 'Name, class or batch, guardian phone and monthly fee — searchable, in one place, on any device with a browser.' },
  { icon: 'key', title: 'Access-card login', text: 'No usernames, no passwords to forget. You receive a private access card code; that code opens your academy dashboard.' },
  { icon: 'globe', title: 'Works anywhere', text: 'A web app for academies, tuition centres, coaching institutes and small schools in any country. Nothing to install.' },
]

const steps = [
  { n: '1', title: 'Pay', text: 'Message us on WhatsApp and choose a plan — or start with the free 14-day trial card. Payment is arranged on WhatsApp in your currency.' },
  { n: '2', title: 'Get your card', text: 'We issue a private access card for your academy and send the code to you on WhatsApp. Trial cards are issued the same way, free.' },
  { n: '3', title: 'Log in', text: 'Open this site, tap Log in, and enter your academy name and card code. Your dashboard opens instantly.' },
  { n: '4', title: 'Run your academy', text: 'Add students, collect fees, print vouchers and mark attendance. When the card expires, renew on WhatsApp and keep all your data.' },
]

const planCards: Array<{ id: PlanId; pop: boolean; blurb: string; items: string[] }> = [
  { id: 'starter', pop: false, blurb: 'For a single tuition centre or small academy.', items: ['Up to 150 students', 'Fees, dues & vouchers', 'Attendance', 'WhatsApp support'] },
  { id: 'growth', pop: true, blurb: 'For growing academies with several batches.', items: ['Up to 400 students', 'Everything in Starter', 'Dashboard summary', 'Help importing your records'] },
  { id: 'school', pop: false, blurb: 'For coaching institutes and small schools.', items: ['Up to 1,000 students', 'Everything in Growth', 'Priority support'] },
]

const faqs = [
  { q: 'What is an access card, and how do I log in?', a: 'After payment (or for the free trial) we issue you a private access card code, for example AC-XXXXXX-XXXXXX. On this website, open Log in, enter your academy name and the code, and your dashboard opens. The code carries your plan and expiry date, so there is no username or password to manage.' },
  { q: 'Does it work in my country?', a: 'Yes. Acadivo is a web app that runs in any modern browser, anywhere in the world — on phone, tablet or computer. Nothing to install. Fee amounts are entered in your own currency, exactly as you charge your students.' },
  { q: 'How do I pay?', a: 'Message us on WhatsApp and we will arrange payment in a way that works for you and your currency, then issue your access card. There is no card checkout on this website. When your card expires, renew the same way and your data stays exactly as it was.' },
  { q: 'Will it work on my phone?', a: 'Yes. It is designed mobile-first and runs in the browser on phones, tablets and computers.' },
  { q: 'Where is my data stored, and how do I back it up?', a: 'Right now your student, fee and attendance records are saved in your own browser on your device. The dashboard includes one-tap backup download and restore, so take a backup regularly and restore it if you change device. Cloud sync is on the roadmap; until then, your backup file is your safety copy.' },
  { q: 'Can I try it before paying?', a: 'Yes — a free 14-day trial access card, no payment details asked. If it is not for you, simply stop; there is no charge. If you continue, renewal keeps your trial data.' },
]

function StatusBadge({ status }: { status: string }) {
  const cls = status === 'Paid' ? 'badge badge-teal' : status === 'Partial' ? 'badge badge-gold' : 'badge badge-rose'
  return <span className={cls}>{status}</span>
}

function DashboardPreview() {
  const rows = [
    { name: 'Ayesha Khan', cls: 'Grade 9 · A', fee: '2,000', status: 'Paid' },
    { name: 'Liam Carter', cls: 'Grade 10 · B', fee: '2,500', status: 'Partial' },
    { name: 'Sofia Ahmed', cls: 'Grade 8 · A', fee: '1,500', status: 'Due' },
  ]
  return (
    <div className="panel tilt-soft p-6 text-left">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Dashboard</p>
          <p className="mt-1.5 text-h3 text-navy">Bright Future Academy</p>
        </div>
        <span className="badge shrink-0">Demo preview</span>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          { label: 'Students', value: '128' },
          { label: 'Collected', value: '186,500' },
          { label: 'Outstanding', value: '24,000' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-ink-900 p-4">
            <p className="text-caption uppercase text-muted">{s.label}</p>
            <p className="mt-1.5 truncate text-xl font-semibold tracking-tight text-navy">{s.value}</p>
          </div>
        ))}
      </div>
      <ul className="mt-4 divide-y divide-line/60">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-small font-medium text-navy">{r.name}</p>
              <p className="text-small text-muted">{r.cls} · Fee {r.fee}</p>
            </div>
            <StatusBadge status={r.status} />
          </li>
        ))}
      </ul>
      <p className="mt-2 text-small text-muted">Sample data for illustration — your dashboard starts empty, with optional demo data.</p>
    </div>
  )
}

type ShowcaseTab = 'fees' | 'attendance' | 'vouchers'

function Showcase() {
  const [tab, setTab] = useState<ShowcaseTab>('fees')
  const tabs: Array<{ id: ShowcaseTab; label: string; heading: string; text: string; points: string[] }> = [
    {
      id: 'fees', label: 'Fees & dues',
      heading: 'Know exactly who owes what',
      text: 'Record full or partial payments per student, per month. Balances carry forward automatically, and the outstanding list is always one tap away — with a WhatsApp reminder for each guardian.',
      points: ['Partial payments tracked to the last unit', 'Outstanding dues list with totals', 'Guardian reminders on WhatsApp'],
    },
    {
      id: 'attendance', label: 'Attendance',
      heading: 'A full class marked in seconds',
      text: 'Pick the date and class, tap present or absent, save. The absent list is ready immediately, and every day’s record stays saved for reference.',
      points: ['Mark all present, then flip the exceptions', 'Filter by class or batch', 'Absent list generated on save'],
    },
    {
      id: 'vouchers', label: 'Vouchers',
      heading: 'A clean voucher for every parent',
      text: 'Print a fee voucher showing the monthly fee, amount paid and balance due. Clear paperwork ends disputes before they start.',
      points: ['One-click print, clean white layout', 'Fee, paid and balance in writing', 'Your academy name on every slip'],
    },
  ]
  const active = tabs.find((t) => t.id === tab)!

  return (
    <div>
      <div className="seg max-w-md" role="tablist" aria-label="Dashboard showcase">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`seg-btn ${tab === t.id ? 'seg-btn-active' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h3 className="text-h2-sm text-navy">{active.heading}</h3>
          <p className="mt-4 max-w-[65ch] text-lead text-body">{active.text}</p>
          <ul className="mt-6 space-y-3">
            {active.points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-body text-body">
                <Icon name="check" size={20} className="mt-0.5 shrink-0 text-teal-bright" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="panel p-6" aria-hidden="true">
          {tab === 'fees' && (
            <div>
              <div className="flex items-center justify-between">
                <p className="text-h3 text-navy">Fees — this month</p>
                <span className="badge">Demo</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-line bg-ink-900 p-4">
                  <p className="text-caption uppercase text-muted">Collected</p>
                  <p className="mt-1.5 text-2xl font-semibold tracking-tight text-teal-bright">186,500</p>
                </div>
                <div className="rounded-xl border border-line bg-ink-900 p-4">
                  <p className="text-caption uppercase text-muted">Outstanding</p>
                  <p className="mt-1.5 text-2xl font-semibold tracking-tight text-rose-600">24,000</p>
                </div>
              </div>
              <ul className="mt-2 divide-y divide-line/60">
                {[
                  ['Ayesha Khan', 'Paid 2,000 of 2,000', 'Paid'],
                  ['Liam Carter', 'Paid 1,000 of 2,500', 'Partial'],
                  ['Sofia Ahmed', 'Paid 0 of 1,500', 'Due'],
                ].map(([n, s, st]) => (
                  <li key={n} className="flex items-center justify-between gap-4 py-3.5">
                    <div><p className="text-small font-medium text-navy">{n}</p><p className="text-small text-muted">{s}</p></div>
                    <StatusBadge status={st} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tab === 'attendance' && (
            <div>
              <div className="flex items-center justify-between">
                <p className="text-h3 text-navy">Attendance — Grade 9 · A</p>
                <span className="badge">Demo</span>
              </div>
              <ul className="mt-4 divide-y divide-line/60">
                {[
                  ['Ayesha Khan', true], ['Liam Carter', true], ['Bilal Ahmed', false], ['Emma Wilson', true],
                ].map(([n, present]) => (
                  <li key={n as string} className="flex items-center justify-between gap-4 py-3.5">
                    <p className="text-small font-medium text-navy">{n}</p>
                    <span className="seg w-44">
                      <span className={`seg-btn ${present ? 'seg-btn-active' : ''}`}>Present</span>
                      <span className={`seg-btn ${!present ? 'bg-rose-500 font-semibold text-white' : ''}`}>Absent</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-small text-muted">Absent today: <span className="font-medium text-navy">1 of 4</span></p>
            </div>
          )}
          {tab === 'vouchers' && (
            <div className="mx-auto max-w-sm rounded-xl bg-white p-6 text-slate-800">
              <p className="text-center text-caption uppercase text-teal-deep">Fee Voucher</p>
              <p className="mt-2 text-center text-lg font-semibold text-slate-900">Bright Future Academy</p>
              <dl className="mt-5 space-y-2.5 text-small">
                {[['Student', 'Ayesha Khan'], ['Class / Batch', 'Grade 9 · A'], ['Monthly fee', '2,000'], ['Paid', '2,000']].map(([k, v]) => (
                  <div key={k} className="flex justify-between"><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>
                ))}
                <div className="flex justify-between border-t border-slate-200 pt-2.5">
                  <dt className="text-slate-500">Balance due</dt><dd className="font-semibold text-teal-deep">0</dd>
                </div>
              </dl>
              <p className="mt-5 text-center text-caption normal-case tracking-normal text-slate-400">Generated with Acadivo · Sample</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-h2-sm text-navy md:text-h2">{title}</h2>
      {sub && <p className="mt-4 text-lead text-body">{sub}</p>}
    </Reveal>
  )
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const nav = [
    ['#features', 'Features'],
    ['#how', 'How it works'],
    ['#pricing', 'Pricing'],
    ['#faq', 'FAQ'],
  ] as const

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink-900">
      <Backdrop />
      <div className="relative">
        <header className="sticky top-0 z-20 border-b border-line bg-ink-900/85 backdrop-blur">
          <div className="container-x flex h-16 items-center justify-between gap-4">
            <a href="#home" aria-label="Acadivo home"><Logo /></a>
            <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
              {nav.map(([href, label]) => (
                <a key={href} href={href} className="nav-link">{label}</a>
              ))}
            </nav>
            <div className="hidden items-center gap-2 sm:flex">
              <a href="#/login" className="btn-ghost btn-sm">Log in</a>
              <a href={WA_CARD} target="_blank" rel="noopener" className="btn-primary btn-sm">Get Access Card</a>
            </div>
            <button
              className="btn-ghost btn-sm lg:hidden"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
            </button>
          </div>
          {menuOpen && (
            <nav className="border-t border-line px-6 py-4 lg:hidden" aria-label="Mobile">
              <ul className="space-y-1">
                {nav.map(([href, label]) => (
                  <li key={href}>
                    <a href={href} onClick={() => setMenuOpen(false)} className="side-link">{label}</a>
                  </li>
                ))}
                <li><a href="#/login" className="side-link">Log in</a></li>
                <li className="pt-3">
                  <a href={WA_CARD} target="_blank" rel="noopener" className="btn-primary w-full">Get Access Card</a>
                </li>
              </ul>
            </nav>
          )}
        </header>

        <main id="home">
          {/* HERO */}
          <section className="container-x grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="eyebrow">Academy management software</p>
              <h1 className="mt-4 text-display-sm text-navy md:text-display">
                <AnimatedWords text="Fees, attendance & dues — one private dashboard." highlight="dashboard" />
              </h1>
              <p className="mt-6 max-w-[65ch] text-lead text-body">
                Acadivo replaces registers and spreadsheets for tuition centres, coaching
                institutes and small schools anywhere in the world: who has paid, who still
                owes, who is absent today — all at a glance, unlocked by your own access card.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={WA_TRIAL} target="_blank" rel="noopener" className="btn-primary btn-lg">
                  Start free 14-day trial <Icon name="arrow" size={18} />
                </a>
                <a href="#/login" className="btn-secondary btn-lg">Access Card Login</a>
              </div>
              <p className="mt-5 text-small text-muted">
                No installation · Works on phone &amp; computer · Payment arranged on WhatsApp, in your currency
              </p>
            </div>
            <div className="scene-3d space-y-6">
              <div className="float-3d">
                <AccessCardVisual academyName="Bright Future Academy" planLabel="Growth" expiryLabel="12 / 2027" className="mx-auto max-w-md" />
              </div>
              <DashboardPreview />
            </div>
          </section>

          {/* FEATURES */}
          <section id="features" className="section border-t border-line">
            <div className="container-x">
              <SectionHead
                eyebrow="Features"
                title="Everything your academy office needs"
                sub="Six tools that cover the daily work of running an academy — nothing bloated, nothing missing."
              />
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {features.map((f, i) => (
                  <Reveal as="article" key={f.title} delay={i * 90} className="panel-flat lift flex h-full flex-col p-6">
                    <span className="icon-tile h-12 w-12">
                      <Icon name={f.icon} size={22} />
                    </span>
                    <h3 className="mt-5 text-h3 text-navy">{f.title}</h3>
                    <p className="mt-2 text-body text-body">{f.text}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section id="how" className="section border-t border-line">
            <div className="container-x">
              <SectionHead
                eyebrow="Access card system"
                title="How it works"
                sub="No accounts to create and no passwords to manage. Your access card is your key."
              />
              <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map((s, i) => (
                  <Reveal as="li" key={s.n} delay={i * 110} className="panel-flat lift flex h-full flex-col p-6">
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 bg-teal/10 text-small font-semibold text-teal-bright">
                      {s.n}
                    </span>
                    <h3 className="mt-5 text-h3 text-navy">{s.title}</h3>
                    <p className="mt-2 text-body text-body">{s.text}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
          </section>

          <AdSlot />

          {/* SHOWCASE */}
          <section id="showcase" className="section border-t border-line">
            <div className="container-x">
              <SectionHead eyebrow="Inside the dashboard" title="Built for the daily routine" />
              <div className="mt-10">
                <Showcase />
              </div>
            </div>
          </section>

          {/* PRICING */}
          <section id="pricing" className="section border-t border-line">
            <div className="container-x">
              <SectionHead
                eyebrow="Pricing"
                title="One card. One clear price."
                sub="Prices in USD, with PKR shown for Pakistan. Paying from another country or currency? Message us on WhatsApp — we will arrange it and issue your card."
              />
              <div className="mt-12 grid items-stretch gap-6 md:grid-cols-3">
                {planCards.map((p, i) => {
                  const plan = PLANS[p.id]
                  return (
                    <Reveal
                      as="article"
                      key={p.id}
                      delay={i * 120}
                      className={`lift relative flex h-full flex-col rounded-2xl border bg-ink-850 p-8 ${p.pop ? 'border-teal/50 shadow-panel' : 'border-line'}`}
                    >
                      {p.pop && (
                        <span className="badge badge-teal absolute -top-3 left-8 bg-ink-900">Most popular</span>
                      )}
                      <h3 className="text-h3 text-navy">{plan.label}</h3>
                      <p className="mt-1.5 text-small text-muted">{p.blurb}</p>
                      <p className="mt-6 text-5xl font-semibold tracking-tight text-navy">
                        <span className="price-pop">${plan.usdPrice}</span><span className="text-body font-normal text-muted"> /month</span>
                      </p>
                      <p className="mt-2 text-small text-body">Rs.{plan.price.toLocaleString('en-US')}/month in Pakistan</p>
                      <ul className="mt-7 flex-1 space-y-3 border-t border-line pt-7">
                        {p.items.map((i) => (
                          <li key={i} className="flex items-start gap-3 text-body text-body">
                            <Icon name="check" size={18} className="mt-1 shrink-0 text-teal-bright" />{i}
                          </li>
                        ))}
                      </ul>
                      <a
                        href={waLink(`Hello, I would like the Acadivo ${plan.label} plan ($${plan.usdPrice}/month). Please issue my access card. My academy name is: `)}
                        target="_blank"
                        rel="noopener"
                        className={`${p.pop ? 'btn-primary' : 'btn-secondary'} mt-8 w-full`}
                      >
                        Get this card on WhatsApp
                      </a>
                    </Reveal>
                  )
                })}
              </div>
              <p className="mt-6 text-small text-muted">
                Start with a free 14-day trial card — no payment details asked. Annual payment: 2 months free.
              </p>
            </div>
          </section>

          <AdSlot />

          {/* FAQ */}
          <section id="faq" className="section border-t border-line">
            <div className="container-x grid gap-12 lg:grid-cols-[1fr_2fr]">
              <SectionHead eyebrow="FAQ" title="Frequently asked questions" />
              <div className="grid content-start gap-x-10 gap-y-2 md:grid-cols-2">
                {faqs.map((f) => (
                  <details key={f.q} className="group border-b border-line py-5">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-body font-medium text-navy marker:hidden">
                      {f.q}
                      <span className="mt-0.5 shrink-0 text-teal-bright transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <p className="mt-3 max-w-[65ch] text-body text-body">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          {/* GUIDE */}
          <section id="guide" className="section border-t border-line">
            <div className="container-x grid gap-12 lg:grid-cols-[1fr_2fr]">
              <SectionHead eyebrow="Guide" title="How to keep academy fees under control" />
              <div className="prose-x">
                <p>For most academies the fee problem is not effort, it is records: admissions in one register, fees in another notebook, and outstanding dues kept only in memory. At month end, nobody can say exactly who paid what.</p>
                <p><strong>1. One record per student.</strong> Name, class or batch, guardian phone and monthly fee in a single place. Every payment goes into that same record — never a separate copy.</p>
                <p><strong>2. Track partial payments properly.</strong> If a student pays half, the remaining half should automatically stay as an outstanding balance. This is where paper registers fail most.</p>
                <p><strong>3. Give a voucher every month.</strong> A clear slip for parents ends disputes: fee due, amount paid, balance remaining — all in writing.</p>
                <p><strong>4. Close the month with a dues list.</strong> One list of who paid, who did not, and who carries an old balance. Then you only remind the families who genuinely owe.</p>
                <p>Acadivo does these four jobs for you — fees, dues, vouchers and attendance in one dashboard — so your time goes to teaching, not bookkeeping.</p>
              </div>
            </div>
          </section>

          {/* PRIVACY + TERMS */}
          <section id="privacy" className="section border-t border-line">
            <div className="container-x grid gap-12 lg:grid-cols-2">
              <div>
                <h2 className="text-h2-sm text-navy">Privacy Policy</h2>
                <div className="prose-x">
                  <p>Acadivo is fee, attendance and student-record software for academies, tuition centres, coaching institutes and small schools worldwide. This policy explains what information we collect and why.</p>
                  <p><strong>What we collect:</strong> only what you give us — your academy name, contact number, and the student and fee records you enter into the software. Contacting us on WhatsApp for a trial or access card gives us your number.</p>
                  <p><strong>Where your data lives:</strong> at present your student and fee records are saved in your own browser on your device, which is why the dashboard offers backup download and restore — please back up regularly. If cloud sync is introduced, this policy will be updated first.</p>
                  <p><strong>How it is used:</strong> your data is used only to run your academy’s records, provide support and keep your access card active. We do not sell your data or share it with third parties for marketing.</p>
                  <p><strong>Ads and cookies:</strong> this website may show Google AdSense ads. Google and its partners may use cookies to serve ads based on your previous visits. You can turn off personalised ads in Google Ads Settings.</p>
                  <p><strong>Your rights:</strong> wherever you are, you may message us on WhatsApp ({OWNER_WHATSAPP_DISPLAY}) at any time to ask to see, correct or delete the information we hold about you.</p>
                </div>
              </div>
              <div id="terms">
                <h2 className="text-h2-sm text-navy">Terms of Service</h2>
                <div className="prose-x">
                  <p>By using Acadivo you agree to these terms. The service is provided by Muhammad Humayoon and is available to academies, tuition centres, coaching institutes and small schools worldwide.</p>
                  <p><strong>Trial, access card and payment:</strong> the first 14 days are a free trial access card. After that, your chosen plan is paid monthly — arranged with us on WhatsApp in a currency and method that works for you — in exchange for an access card for that period. When a card expires, login stops; renewing issues a new card and your data remains.</p>
                  <p><strong>Your responsibilities:</strong> keeping your access card code private and ensuring the records you enter are accurate. Sharing your code with another academy is not permitted, and the service must not be used for unlawful purposes.</p>
                  <p><strong>Data and backup:</strong> records are currently saved in your browser. Clearing browser data or changing device can remove them, so download backups from the dashboard and keep them safe.</p>
                  <p><strong>Service limits:</strong> we work to keep the service available and improving, but cannot be responsible for interruptions caused by internet or third-party failures.</p>
                  <p><strong>Contact:</strong> message us on WhatsApp {OWNER_WHATSAPP_DISPLAY} with any question.</p>
                </div>
              </div>
            </div>
          </section>

          {/* FINAL CTA */}
          <section id="contact" className="section border-t border-line">
            <div className="container-x">
              <Reveal className="panel px-6 py-12 text-center md:px-12 md:py-16">
                <p className="eyebrow">Start today</p>
                <h2 className="mx-auto mt-3 max-w-2xl text-h2-sm text-navy md:text-h2">Get your free trial card</h2>
                <p className="mx-auto mt-4 max-w-[65ch] text-lead text-body">
                  Message us on WhatsApp from anywhere in the world and we will issue your
                  academy’s 14-day trial access card.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <a href={WA_TRIAL} target="_blank" rel="noopener" className="btn-primary btn-lg">
                    WhatsApp: {OWNER_WHATSAPP_DISPLAY}
                  </a>
                  <a href="#/login" className="btn-secondary btn-lg">Access Card Login</a>
                </div>
              </Reveal>
            </div>
          </section>
        </main>

        <footer className="border-t border-line">
          <div className="container-x grid gap-12 py-16 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-4 max-w-[42ch] text-body text-body">
                Academy, tuition centre, coaching institute &amp; small-school management
                software — worldwide.
              </p>
              <p className="mt-4 text-small text-muted">WhatsApp {OWNER_WHATSAPP_DISPLAY}</p>
            </div>
            <nav aria-label="Product">
              <h3 className="text-caption uppercase text-muted">Product</h3>
              <ul className="mt-4 space-y-3">
                <li><a href="#features" className="nav-link">Features</a></li>
                <li><a href="#how" className="nav-link">How it works</a></li>
                <li><a href="#pricing" className="nav-link">Pricing</a></li>
                <li><a href="#/login" className="nav-link">Log in</a></li>
              </ul>
            </nav>
            <nav aria-label="Company">
              <h3 className="text-caption uppercase text-muted">Company</h3>
              <ul className="mt-4 space-y-3">
                <li><a href="#guide" className="nav-link">Guide</a></li>
                <li><a href="#faq" className="nav-link">FAQ</a></li>
                <li><a href="#contact" className="nav-link">Contact</a></li>
              </ul>
            </nav>
            <nav aria-label="Legal">
              <h3 className="text-caption uppercase text-muted">Legal</h3>
              <ul className="mt-4 space-y-3">
                <li><a href="#privacy" className="nav-link">Privacy Policy</a></li>
                <li><a href="#terms" className="nav-link">Terms of Service</a></li>
              </ul>
            </nav>
          </div>
          <div className="border-t border-line">
            <div className="container-x flex flex-wrap items-center justify-between gap-3 py-6 text-small text-muted">
              <p>© {new Date().getFullYear()} Acadivo. All rights reserved.</p>
              <p>Fees · Attendance · Dues · Vouchers</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
