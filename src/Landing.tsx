import { OWNER_WHATSAPP_DISPLAY, PLANS, waLink, type PlanId } from './lib/card'
import { AccessCardVisual, Backdrop, Logo } from './components/ui'

const WA_CARD = waLink('Hello, I would like an Academy Hisab access card. My academy name is: ')
const WA_TRIAL = waLink('Hello, I would like the free 14-day Academy Hisab trial access card. My academy name is: ')

/**
 * AdSense: after approval the real ad unit (<ins class="adsbygoogle">) goes
 * here. Before approval no empty ad slots are shown to visitors.
 */
function AdSlot() {
  return null
}

const features = [
  { icon: '◈', title: 'Fees & Outstanding Dues', text: 'Every student’s monthly fee, partial payments and running balance — calculated automatically. At month end you instantly see who has paid and who has not.' },
  { icon: '▣', title: 'Printable Fee Vouchers', text: 'One click prints a clean fee voucher for parents: fee due, amount paid, balance remaining. No arguments, everything in writing.' },
  { icon: '✓', title: 'Attendance in Seconds', text: 'Mark a whole class or batch present/absent in moments, with today’s absent list ready the moment you save.' },
  { icon: '◎', title: 'Student Records', text: 'Name, class/batch, guardian phone and monthly fee — searchable, in one place, on any device with a browser.' },
  { icon: '⬢', title: 'Access-Card Login', text: 'No usernames, no passwords to forget. You receive a private access card code; that code opens your academy dashboard.' },
  { icon: '✦', title: 'Works Anywhere', text: 'A web app for academies, tuition centres, coaching institutes and small schools in any country. Nothing to install.' },
]

const steps = [
  { n: '01', title: 'Pay', text: 'Message us on WhatsApp and choose a plan — or start with the free 14-day trial card. Payment is arranged on WhatsApp in your currency.' },
  { n: '02', title: 'Get Your Card', text: 'We issue a private access card for your academy and send the code to you on WhatsApp. Trial cards are issued the same way, free.' },
  { n: '03', title: 'Log In', text: 'Open this site, tap Access Card Login, enter your academy name and card code. Your dashboard opens instantly.' },
  { n: '04', title: 'Run Your Academy', text: 'Add students, collect fees, print vouchers and mark attendance. When the card expires, renew on WhatsApp and keep all your data.' },
]

const planCards: Array<{ id: PlanId; pop: boolean; blurb: string; items: string[] }> = [
  { id: 'starter', pop: false, blurb: 'For a single tuition centre or small academy.', items: ['Up to 150 students', 'Fees, dues & vouchers', 'Attendance', 'WhatsApp support'] },
  { id: 'growth', pop: true, blurb: 'For growing academies with several batches.', items: ['Up to 400 students', 'Everything in Starter', 'Dashboard summary', 'Help importing your records'] },
  { id: 'school', pop: false, blurb: 'For coaching institutes and small schools.', items: ['Up to 1,000 students', 'Everything in Growth', 'Priority support'] },
]

const faqs = [
  { q: 'What is an access card, and how do I log in?', a: 'After payment (or for the free trial) we issue you a private access card code, for example AH-XXXXXX-XXXXXX. On this website, open Access Card Login, enter your academy name and the code, and your dashboard opens. The code carries your plan and expiry date, so there is no username or password to manage.' },
  { q: 'Does it work in my country?', a: 'Yes. Academy Hisab is a web app that runs in any modern browser, anywhere in the world — on phone, tablet or computer. Nothing to install. Fee amounts are entered in your own currency, exactly as you charge your students.' },
  { q: 'How do I pay?', a: 'Message us on WhatsApp and we will arrange payment in a way that works for you and your currency, then issue your access card. There is no card checkout on this website. When your card expires, renew the same way and your data stays exactly as it was.' },
  { q: 'Will it work on my phone?', a: 'Yes. It is designed mobile-first and runs in the browser on phones, tablets and computers.' },
  { q: 'Where is my data stored, and how do I back it up?', a: 'Right now your student, fee and attendance records are saved in your own browser on your device. The dashboard includes one-tap backup download and restore, so take a backup regularly and restore it if you change device. Cloud sync is on the roadmap; until then, your backup file is your safety copy.' },
  { q: 'Can I try it before paying?', a: 'Yes — a free 14-day trial access card, no payment details asked. If it is not for you, simply stop; there is no charge. If you continue, renewal keeps your trial data.' },
]

function DashboardPreview() {
  const rows = [
    { name: 'Ayesha Khan', cls: 'Grade 9 · A', fee: '2,000', status: 'Paid', tone: 'text-mint-300 border-mint-400/40 bg-mint-400/10' },
    { name: 'Liam Carter', cls: 'Grade 10 · B', fee: '2,500', status: 'Partial', tone: 'text-gold-300 border-gold-400/40 bg-gold-400/10' },
    { name: 'Sofia Ahmed', cls: 'Grade 8 · A', fee: '1,500', status: 'Due', tone: 'text-rose-300 border-rose-400/40 bg-rose-400/10' },
  ]
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-5 text-left">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.28em] text-aqua-300">Dashboard</p>
          <p className="mt-1 font-extrabold text-white">Bright Future Academy</p>
        </div>
        <span className="chip text-ice-200">Demo preview</span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          { label: 'Students', value: '128' },
          { label: 'Collected', value: '186,500' },
          { label: 'Outstanding', value: '24,000' },
        ].map((s) => (
          <div key={s.label} className="glass-soft rounded-2xl p-3">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-ice-400">{s.label}</p>
            <p className="mt-1 truncate text-lg font-extrabold text-white sm:text-xl">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-2">
        {rows.map((r) => (
          <div key={r.name} className="glass-soft flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{r.name}</p>
              <p className="text-xs text-ice-400">{r.cls} · Fee {r.fee}</p>
            </div>
            <span className={`chip shrink-0 ${r.tone}`}>{r.status}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-ice-500">Sample data shown for illustration — your dashboard starts empty, with optional demo data.</p>
    </div>
  )
}

export default function Landing() {
  return (
    <div className="relative min-h-screen">
      <Backdrop />
      <div className="relative z-10">
        <header className="sticky top-0 z-20 border-b hairline bg-ink-950/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <a href="#home" aria-label="Academy Hisab home"><Logo /></a>
            <nav className="hidden gap-7 text-sm font-semibold text-ice-300 md:flex">
              <a href="#features" className="transition hover:text-white">Features</a>
              <a href="#how" className="transition hover:text-white">How it works</a>
              <a href="#pricing" className="transition hover:text-white">Pricing</a>
              <a href="#faq" className="transition hover:text-white">FAQ</a>
              <a href="#contact" className="transition hover:text-white">Contact</a>
            </nav>
            <div className="flex flex-wrap gap-2">
              <a href="#/login" className="btn-ghost !px-4 !py-2 text-sm">Access Card Login</a>
              <a href={WA_CARD} target="_blank" rel="noopener" className="btn-primary !px-4 !py-2 text-sm">Get a Card</a>
            </div>
          </div>
        </header>

        <main id="home" className="mx-auto max-w-6xl px-4">
          {/* HERO */}
          <section className="grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2">
            <div className="animate-rise text-center lg:text-left">
              <span className="eyebrow"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-mint-300" /> For academies worldwide</span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white md:text-[3.4rem]">
                Fees, attendance &amp; dues — <span className="grad-text">one private dashboard.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ice-300 lg:mx-0">
                Academy Hisab replaces registers and spreadsheets for tuition centres, coaching
                institutes and small schools anywhere in the world: who has paid, who still
                owes, who is absent today — all at a glance, unlocked by your own access card.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                <a href={WA_TRIAL} target="_blank" rel="noopener" className="btn-gold">Free 14-Day Trial Card</a>
                <a href="#/login" className="btn-ghost">Access Card Login</a>
              </div>
              <p className="mt-4 text-sm text-ice-400">
                No installation · Works on phone &amp; computer · Payment arranged on WhatsApp, in your currency
              </p>
            </div>
            <div className="animate-rise space-y-5" style={{ animationDelay: '.12s' }}>
              <AccessCardVisual floating academyName="Bright Future Academy" planLabel="Growth" expiryLabel="12 / 2027" className="mx-auto max-w-md" />
              <DashboardPreview />
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section id="how" className="py-10">
            <div className="text-center">
              <span className="eyebrow">Access card system</span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">How your access card works</h2>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s) => (
                <article key={s.n} className="glass group rounded-3xl p-6 transition duration-300 hover:-translate-y-1.5 hover:border-aqua-400/40">
                  <p className="font-mono text-sm font-bold text-gold-400">{s.n}</p>
                  <h3 className="mt-2 text-lg font-extrabold text-white">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ice-300">{s.text}</p>
                </article>
              ))}
            </div>
          </section>

          <AdSlot />

          {/* FEATURES */}
          <section id="features" className="py-10">
            <div className="text-center">
              <span className="eyebrow">Everything in one place</span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">The daily problems, solved daily</h2>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <article key={f.title} className="glass group rounded-3xl p-6 transition duration-300 hover:-translate-y-1.5 hover:border-mint-400/40">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-aqua-400/25 to-mint-500/20 text-lg text-aqua-300 ring-1 ring-aqua-400/30">
                    {f.icon}
                  </span>
                  <h3 className="mt-4 font-extrabold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ice-300">{f.text}</p>
                </article>
              ))}
            </div>
          </section>

          {/* PRICING */}
          <section id="pricing" className="py-10">
            <div className="text-center">
              <span className="eyebrow">Simple pricing</span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">One card. One clear price.</h2>
              <p className="mx-auto mt-3 max-w-xl text-ice-300">
                Prices in USD, with PKR shown for Pakistan. Paying from another country or currency?
                Message us on WhatsApp — we will arrange it and issue your card.
              </p>
            </div>
            <div className="mt-9 grid items-stretch gap-5 md:grid-cols-3">
              {planCards.map((p) => {
                const plan = PLANS[p.id]
                return (
                  <article
                    key={p.id}
                    className={`glass relative flex flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 ${p.pop ? 'border-mint-400/50 shadow-glow' : ''}`}
                  >
                    {p.pop && (
                      <span className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-aqua-400 to-mint-400 px-3 py-1 text-xs font-extrabold text-ink-950">
                        Most popular
                      </span>
                    )}
                    <h3 className="font-extrabold uppercase tracking-[.18em] text-aqua-300">{plan.label}</h3>
                    <p className="mt-1 text-sm text-ice-400">{p.blurb}</p>
                    <p className="mt-4 text-5xl font-extrabold tracking-tight text-white">
                      ${plan.usdPrice}<span className="text-base font-semibold text-ice-400"> /month</span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gold-300">Rs.{plan.price.toLocaleString('en-US')}/month in Pakistan</p>
                    <ul className="mt-5 flex-1 space-y-2.5 text-sm text-ice-200">
                      {p.items.map((i) => (
                        <li key={i} className="flex gap-2"><span className="text-mint-300">✓</span>{i}</li>
                      ))}
                    </ul>
                    <a
                      href={waLink(`Hello, I would like the Academy Hisab ${plan.label} plan ($${plan.usdPrice}/month). Please issue my access card. My academy name is: `)}
                      target="_blank"
                      rel="noopener"
                      className={`${p.pop ? 'btn-primary' : 'btn-ghost'} mt-7 w-full`}
                    >
                      Get This Card on WhatsApp
                    </a>
                  </article>
                )
              })}
            </div>
            <p className="mt-5 text-center text-sm text-ice-400">
              Start with a free 14-day trial card — no payment details asked. Annual payment: 2 months free.
            </p>
          </section>

          <AdSlot />

          {/* FAQ */}
          <section id="faq" className="py-10">
            <div className="text-center">
              <span className="eyebrow">Questions</span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">Frequently asked</h2>
            </div>
            <div className="mx-auto mt-9 max-w-3xl space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="glass group rounded-2xl px-5 py-4">
                  <summary className="cursor-pointer list-none font-bold text-white marker:hidden">
                    {f.q}
                    <span className="float-right text-aqua-300 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-ice-300">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* GUIDE */}
          <section id="guide" className="py-10">
            <div className="glass mx-auto max-w-3xl rounded-3xl p-7 md:p-9">
              <span className="eyebrow">Guide</span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white md:text-3xl">How to keep academy fees under control</h2>
              <div className="mt-5 space-y-4 leading-relaxed text-ice-300">
                <p>For most academies the fee problem is not effort, it is records: admissions in one register, fees in another notebook, and outstanding dues kept only in memory. At month end, nobody can say exactly who paid what.</p>
                <p><strong className="text-white">1. One record per student.</strong> Name, class/batch, guardian phone and monthly fee in a single place. Every payment goes into that same record — never a separate copy.</p>
                <p><strong className="text-white">2. Track partial payments properly.</strong> If a student pays half, the remaining half should automatically stay as an outstanding balance. This is where paper registers fail most.</p>
                <p><strong className="text-white">3. Give a voucher every month.</strong> A clear slip for parents ends disputes: fee due, amount paid, balance remaining — all in writing.</p>
                <p><strong className="text-white">4. Close the month with a dues list.</strong> One list of who paid, who did not, and who carries an old balance. Then you only remind the families who genuinely owe.</p>
                <p>Academy Hisab does these four jobs for you — fees, dues, vouchers and attendance in one dashboard — so your time goes to teaching, not bookkeeping.</p>
              </div>
            </div>
          </section>

          {/* PRIVACY */}
          <section id="privacy" className="py-10">
            <div className="glass mx-auto max-w-3xl rounded-3xl p-7 md:p-9">
              <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">Privacy Policy</h2>
              <div className="mt-5 space-y-4 leading-relaxed text-ice-300">
                <p>Academy Hisab is fee, attendance and student-record software for academies, tuition centres, coaching institutes and small schools worldwide. This policy explains what information we collect and why.</p>
                <p><strong className="text-white">What we collect:</strong> only what you give us — your academy name, contact number, and the student/fee records you enter into the software. Contacting us on WhatsApp for a trial or access card gives us your number.</p>
                <p><strong className="text-white">Where your data lives:</strong> at present your student and fee records are saved in your own browser on your device, which is why the dashboard offers backup download and restore — please back up regularly. If cloud sync is introduced, this policy will be updated first.</p>
                <p><strong className="text-white">How it is used:</strong> your data is used only to run your academy’s records, provide support and keep your access card active. We do not sell your data or share it with third parties for marketing.</p>
                <p><strong className="text-white">Ads and cookies:</strong> this website may show Google AdSense ads. Google and its partners may use cookies to serve ads based on your previous visits. You can turn off personalised ads in Google Ads Settings.</p>
                <p><strong className="text-white">Your rights:</strong> wherever you are, you may message us on WhatsApp ({OWNER_WHATSAPP_DISPLAY}) at any time to ask to see, correct or delete the information we hold about you.</p>
              </div>
            </div>
          </section>

          {/* TERMS */}
          <section id="terms" className="py-10">
            <div className="glass mx-auto max-w-3xl rounded-3xl p-7 md:p-9">
              <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">Terms of Service</h2>
              <div className="mt-5 space-y-4 leading-relaxed text-ice-300">
                <p>By using Academy Hisab you agree to these terms. The service is provided by Muhammad Humayoon and is available to academies, tuition centres, coaching institutes and small schools worldwide.</p>
                <p><strong className="text-white">Trial, access card and payment:</strong> the first 14 days are a free trial access card. After that, your chosen plan is paid monthly — arranged with us on WhatsApp in a currency and method that works for you — in exchange for an access card for that period. When a card expires, login stops; renewing issues a new card and your data remains.</p>
                <p><strong className="text-white">Your responsibilities:</strong> keeping your access card code private and ensuring the records you enter are accurate. Sharing your code with another academy is not permitted, and the service must not be used for unlawful purposes.</p>
                <p><strong className="text-white">Data and backup:</strong> records are currently saved in your browser. Clearing browser data or changing device can remove them, so download backups from the dashboard and keep them safe.</p>
                <p><strong className="text-white">Service limits:</strong> we work to keep the service available and improving, but cannot be responsible for interruptions caused by internet or third-party failures.</p>
                <p><strong className="text-white">Contact:</strong> message us on WhatsApp {OWNER_WHATSAPP_DISPLAY} with any question.</p>
              </div>
            </div>
          </section>

          {/* CONTACT */}
          <section id="contact" className="py-12">
            <div className="glass relative overflow-hidden rounded-[2rem] px-6 py-12 text-center">
              <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[560px] -translate-x-1/2 rounded-full bg-aqua-400/15 blur-3xl" aria-hidden="true" />
              <span className="eyebrow relative">Start today</span>
              <h2 className="relative mt-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">Get your free trial card</h2>
              <p className="relative mx-auto mt-3 max-w-xl text-ice-300">
                Message us on WhatsApp from anywhere in the world and we will issue your academy’s
                14-day trial access card.
              </p>
              <div className="relative mt-7 flex flex-wrap justify-center gap-3">
                <a href={WA_TRIAL} target="_blank" rel="noopener" className="btn-wa">WhatsApp: {OWNER_WHATSAPP_DISPLAY}</a>
                <a href="#/login" className="btn-ghost">Access Card Login</a>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t hairline bg-ink-950/70 py-10 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center">
            <Logo />
            <p className="text-sm text-ice-400">
              Academy, tuition centre, coaching institute &amp; small-school management software — worldwide.
            </p>
            <p className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-ice-300">
              <a href="#/login" className="transition hover:text-white">Access Card Login</a>
              <a href="#how" className="transition hover:text-white">How it works</a>
              <a href="#pricing" className="transition hover:text-white">Pricing</a>
              <a href="#guide" className="transition hover:text-white">Guide</a>
              <a href="#privacy" className="transition hover:text-white">Privacy Policy</a>
              <a href="#terms" className="transition hover:text-white">Terms</a>
              <a href="#contact" className="transition hover:text-white">Contact</a>
            </p>
            <p className="text-xs text-ice-500">Academy Hisab · WhatsApp {OWNER_WHATSAPP_DISPLAY}</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
