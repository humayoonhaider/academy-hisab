import { useMemo, useRef, useState } from 'react'
import {
  PLANS,
  currentMonth,
  formatDate,
  monthLabel,
  todayISO,
  validateCardCode,
  waLink,
} from './lib/card'
import {
  clearData,
  clearSession,
  emptyData,
  feeKey,
  loadData,
  money,
  newId,
  saveData,
  type AcademyData,
  type AttendanceMark,
  type Session,
  type Student,
} from './lib/store'
import { Backdrop, Logo } from './components/ui'

type Tab = 'summary' | 'students' | 'fees' | 'attendance'

function seedData(): AcademyData {
  const month = currentMonth()
  const today = todayISO()
  const rows: Array<[string, string, string, number, number, AttendanceMark]> = [
    ['Ayesha Khan', 'Grade 9 · A', '+92 300 1111111', 2000, 2000, 'P'],
    ['Liam Carter', 'Grade 9 · A', '+1 555 010 2233', 2000, 2000, 'P'],
    ['Bilal Ahmed', 'Grade 9 · A', '+92 300 3333333', 2000, 1000, 'A'],
    ['Sofia Nguyen', 'Grade 10 · B', '+61 400 555 666', 2500, 2500, 'P'],
    ['Omar Farouk', 'Grade 10 · B', '+20 100 777 8888', 2500, 0, 'P'],
    ['Hira Shahid', 'Grade 10 · B', '+92 300 6666666', 2500, 2500, 'A'],
    ['Emma Wilson', 'Grade 8 · A', '+44 7700 900123', 1500, 1500, 'P'],
    ['Zainab Tariq', 'Grade 8 · A', '+92 300 8888888', 1500, 0, 'P'],
  ]
  const data = emptyData()
  data.attendance[today] = {}
  for (const [name, className, guardianPhone, monthlyFee, paid, mark] of rows) {
    const student: Student = { id: newId(), name, className, guardianPhone, monthlyFee }
    data.students.push(student)
    if (paid > 0) data.fees[feeKey(student.id, month)] = { paid, updatedAt: new Date().toISOString() }
    data.attendance[today][student.id] = mark
  }
  return data
}

export default function Dashboard({ session }: { session: Session }) {
  const plan = PLANS[session.plan]
  const check = validateCardCode(session.code)
  const daysLeft = check.ok ? check.card.daysLeft : -1

  const [tab, setTab] = useState<Tab>('summary')
  const [data, setData] = useState<AcademyData>(() => loadData(session.serial))
  const [notice, setNotice] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function update(next: AcademyData) {
    setData(next)
    saveData(session.serial, next)
  }

  function logout() {
    clearSession()
    window.location.hash = '#/login'
  }

  const month = currentMonth()
  const today = todayISO()

  const summary = useMemo(() => {
    let collected = 0
    let outstanding = 0
    for (const s of data.students) {
      const paid = data.fees[feeKey(s.id, month)]?.paid ?? 0
      collected += Math.min(paid, s.monthlyFee)
      outstanding += Math.max(s.monthlyFee - paid, 0)
    }
    const todayMarks = data.attendance[today] ?? {}
    const absentToday = data.students.filter((s) => todayMarks[s.id] === 'A').length
    return { collected, outstanding, absentToday }
  }, [data, month, today])

  function loadDemo() {
    if (data.students.length > 0 && !window.confirm('Loading demo data will replace your current data. Continue?')) return
    update(seedData())
    setNotice('Demo data loaded. Explore the Students, Fees and Attendance tabs.')
  }

  function wipe() {
    if (!window.confirm('Delete all data (students, fees, attendance)? This cannot be undone.')) return
    clearData(session.serial)
    setData(emptyData())
    setNotice('All data deleted.')
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify({ academy: session.academyName, exportedAt: new Date().toISOString(), data }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `academy-hisab-backup-${today}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function restoreBackup(file: File) {
    file.text().then((text) => {
      try {
        const parsed = JSON.parse(text) as { data?: AcademyData }
        const restored = parsed.data ?? (parsed as unknown as AcademyData)
        if (!Array.isArray(restored.students)) throw new Error('bad file')
        update({ students: restored.students, fees: restored.fees ?? {}, attendance: restored.attendance ?? {} })
        setNotice('Backup restored.')
      } catch {
        setNotice('That backup file does not look valid.')
      }
    })
  }

  const renewalLink = waLink(
    `Hello, I would like to renew the Academy Hisab access card for "${session.academyName}". Plan: ${plan.label}.`,
  )

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'summary', label: 'Summary' },
    { id: 'students', label: 'Students' },
    { id: 'fees', label: 'Fees & Dues' },
    { id: 'attendance', label: 'Attendance' },
  ]

  const stats = [
    { label: 'Total students', value: String(data.students.length), sub: `Plan limit: ${plan.studentLimit.toLocaleString('en-US')}`, tone: 'text-white' },
    { label: `Fees collected (${monthLabel(month)})`, value: money(summary.collected), sub: 'In your own currency', tone: 'text-mint-300' },
    { label: 'Outstanding this month', value: money(summary.outstanding), sub: 'Still to collect', tone: 'text-rose-300' },
    { label: 'Absent today', value: String(summary.absentToday), sub: 'Mark attendance in the Attendance tab', tone: 'text-white' },
  ]

  return (
    <div className="relative min-h-screen">
      <Backdrop />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6">
        <header className="no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Logo />
            <div className="flex flex-wrap gap-2">
              <a href={renewalLink} target="_blank" rel="noopener" className="btn-wa !px-4 !py-2 text-sm">Renew on WhatsApp</a>
              <button onClick={logout} className="btn-ghost !px-4 !py-2 text-sm">Log Out</button>
            </div>
          </div>
          <div className="glass mt-5 rounded-[1.8rem] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <span className="eyebrow">{plan.label} plan</span>
                <h1 className="mt-2.5 truncate text-2xl font-extrabold tracking-tight text-white md:text-3xl">{session.academyName}</h1>
                <p className="mt-1.5 text-sm text-ice-300">
                  Card <span className="font-mono font-bold text-aqua-300">{session.code}</span> · Valid until{' '}
                  <strong className="text-white">{formatDate(new Date(session.expiryISO + 'T00:00:00'))}</strong>
                  {daysLeft >= 0 && (
                    <span className={daysLeft <= 7 ? 'font-bold text-rose-300' : ''}>
                      {' '}({daysLeft === 0 ? 'last day today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`})
                    </span>
                  )}
                </p>
              </div>
              {daysLeft >= 0 && daysLeft <= 7 && (
                <a href={renewalLink} target="_blank" rel="noopener" className="btn-gold !px-4 !py-2.5 text-sm">
                  Renew Before Expiry
                </a>
              )}
            </div>
          </div>
        </header>

        <nav className="seg no-print mt-5 overflow-x-auto" aria-label="Dashboard sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`seg-btn !py-2.5 ${tab === t.id ? 'seg-btn-active' : ''}`}
              aria-pressed={tab === t.id}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {notice && <p className="alert-ok no-print mt-4" role="status">{notice}</p>}

        {tab === 'summary' && (
          <section className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="glass rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:border-aqua-400/40">
                  <p className="text-[11px] font-bold uppercase tracking-[.16em] text-ice-400">{s.label}</p>
                  <p className={`mt-2 truncate text-3xl font-extrabold tracking-tight ${s.tone}`}>{s.value}</p>
                  <p className="mt-1 text-xs text-ice-500">{s.sub}</p>
                </div>
              ))}
            </div>

            {data.students.length === 0 && (
              <div className="glass mt-6 rounded-3xl p-8 text-center">
                <p className="text-lg font-extrabold text-white">No students yet.</p>
                <p className="mx-auto mt-1 max-w-md text-sm text-ice-300">
                  Load demo data to see how everything works, or add your own students in the Students tab.
                </p>
                <button onClick={loadDemo} className="btn-primary mt-5">Load Demo Data</button>
              </div>
            )}

            <div className="glass no-print mt-6 rounded-3xl p-6">
              <h2 className="font-extrabold text-white">Protect your data</h2>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ice-300">
                Your records are currently saved in this browser on this device. Clearing browser
                data or changing device can remove them, so download a backup regularly and keep
                it safe. On a new device, restore that same backup here.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={downloadBackup} className="btn-primary !px-4 !py-2.5 text-sm">Download Backup</button>
                <button onClick={() => fileRef.current?.click()} className="btn-ghost !px-4 !py-2.5 text-sm">Restore Backup</button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) restoreBackup(f); e.target.value = '' }}
                />
                <button onClick={loadDemo} className="btn-ghost !px-4 !py-2.5 text-sm">Demo Data</button>
                <button
                  onClick={wipe}
                  className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-2.5 text-sm font-bold text-rose-300 transition hover:bg-rose-400/20"
                >
                  Delete All Data
                </button>
              </div>
            </div>
          </section>
        )}

        {tab === 'students' && (
          <StudentsTab data={data} update={update} limit={plan.studentLimit} setNotice={setNotice} />
        )}
        {tab === 'fees' && <FeesTab data={data} update={update} academyName={session.academyName} />}
        {tab === 'attendance' && <AttendanceTab data={data} update={update} setNotice={setNotice} />}
      </div>
    </div>
  )
}

function StudentsTab({
  data,
  update,
  limit,
  setNotice,
}: {
  data: AcademyData
  update: (d: AcademyData) => void
  limit: number
  setNotice: (s: string) => void
}) {
  const [form, setForm] = useState({ name: '', className: '', guardianPhone: '', monthlyFee: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const atLimit = data.students.length >= limit
  const filtered = data.students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.className.toLowerCase().includes(search.toLowerCase()),
  )

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const fee = Number(form.monthlyFee)
    if (!form.name.trim() || !form.className.trim() || !(fee >= 0) || form.monthlyFee === '') {
      setError('Please enter the student name, class/batch and monthly fee.')
      return
    }
    if (!editingId && atLimit) {
      setError(`Your plan covers up to ${limit.toLocaleString('en-US')} students. Message us on WhatsApp to move to a larger plan.`)
      return
    }
    const student: Student = {
      id: editingId ?? newId(),
      name: form.name.trim(),
      className: form.className.trim(),
      guardianPhone: form.guardianPhone.trim(),
      monthlyFee: fee,
    }
    const students = editingId
      ? data.students.map((s) => (s.id === editingId ? student : s))
      : [...data.students, student]
    update({ ...data, students })
    setForm({ name: '', className: '', guardianPhone: '', monthlyFee: '' })
    setEditingId(null)
    setNotice(editingId ? 'Student updated.' : 'Student added.')
  }

  function edit(s: Student) {
    setEditingId(s.id)
    setForm({ name: s.name, className: s.className, guardianPhone: s.guardianPhone, monthlyFee: String(s.monthlyFee) })
  }

  function remove(s: Student) {
    if (!window.confirm(`Delete ${s.name}? Their fee and attendance records will also be removed.`)) return
    const fees = { ...data.fees }
    for (const key of Object.keys(fees)) if (key.startsWith(`${s.id}:`)) delete fees[key]
    const attendance: AcademyData['attendance'] = {}
    for (const [date, marks] of Object.entries(data.attendance)) {
      const copy = { ...marks }
      delete copy[s.id]
      attendance[date] = copy
    }
    update({ students: data.students.filter((x) => x.id !== s.id), fees, attendance })
    setNotice('Student deleted.')
  }

  return (
    <section className="mt-6">
      <form onSubmit={submit} className="glass grid gap-4 rounded-3xl p-6 md:grid-cols-2">
        <h2 className="font-extrabold text-white md:col-span-2">{editingId ? 'Edit Student' : 'Add a Student'}</h2>
        <label className="block">
          <span className="label-dark">Student name *</span>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ayesha Khan" className="input-dark" />
        </label>
        <label className="block">
          <span className="label-dark">Class / batch *</span>
          <input value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} placeholder="e.g. Grade 9 · A" className="input-dark" />
        </label>
        <label className="block">
          <span className="label-dark">Guardian phone (with country code)</span>
          <input value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} placeholder="+92 3XX XXXXXXX / +1 …" className="input-dark" />
        </label>
        <label className="block">
          <span className="label-dark">Monthly fee (your currency) *</span>
          <input value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} placeholder="e.g. 2000" type="number" min={0} className="input-dark" />
        </label>
        {error && <p className="alert-error md:col-span-2" role="alert">{error}</p>}
        {atLimit && !editingId && (
          <p className="alert-warn md:col-span-2">
            You have reached your plan limit of {limit.toLocaleString('en-US')} students. Message us on WhatsApp to upgrade.
          </p>
        )}
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <button type="submit" className="btn-primary !py-2.5">{editingId ? 'Save Changes' : 'Add Student'}</button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ name: '', className: '', guardianPhone: '', monthlyFee: '' }) }}
              className="btn-ghost !py-2.5"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-extrabold text-white">Students ({data.students.length} / {limit.toLocaleString('en-US')})</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or class…"
          className="input-dark w-full max-w-xs"
        />
      </div>

      <div className="mt-3 space-y-2">
        {filtered.length === 0 && <p className="glass-soft rounded-2xl p-5 text-ice-300">No students found.</p>}
        {filtered.map((s) => (
          <article key={s.id} className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-aqua-400/35">
            <div className="min-w-0">
              <p className="font-bold text-white">{s.name} <span className="font-normal text-ice-400">· {s.className}</span></p>
              <p className="text-sm text-ice-300">
                Fee {money(s.monthlyFee)}/month{s.guardianPhone ? ` · Guardian: ${s.guardianPhone}` : ''}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => edit(s)} className="btn-ghost !px-3.5 !py-1.5 text-sm">Edit</button>
              <button
                onClick={() => remove(s)}
                className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-3.5 py-1.5 text-sm font-bold text-rose-300 transition hover:bg-rose-400/20"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function FeesTab({
  data,
  update,
  academyName,
}: {
  data: AcademyData
  update: (d: AcademyData) => void
  academyName: string
}) {
  const [month, setMonth] = useState(currentMonth())
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [voucher, setVoucher] = useState<Student | null>(null)

  function paidOf(s: Student): number {
    return data.fees[feeKey(s.id, month)]?.paid ?? 0
  }

  function savePaid(s: Student) {
    const raw = drafts[s.id]
    const amount = raw === undefined ? paidOf(s) : Number(raw)
    if (!(amount >= 0)) return
    update({
      ...data,
      fees: { ...data.fees, [feeKey(s.id, month)]: { paid: amount, updatedAt: new Date().toISOString() } },
    })
  }

  function markFull(s: Student) {
    setDrafts({ ...drafts, [s.id]: String(s.monthlyFee) })
    update({
      ...data,
      fees: { ...data.fees, [feeKey(s.id, month)]: { paid: s.monthlyFee, updatedAt: new Date().toISOString() } },
    })
  }

  const duesList = data.students
    .map((s) => ({ student: s, due: Math.max(s.monthlyFee - paidOf(s), 0) }))
    .filter((x) => x.due > 0)
  const totalOutstanding = duesList.reduce((sum, x) => sum + x.due, 0)
  const totalCollected = data.students.reduce((sum, s) => sum + Math.min(paidOf(s), s.monthlyFee), 0)

  return (
    <section className="mt-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-extrabold text-white">Fees — {monthLabel(month)}</h2>
        <label className="flex items-center gap-2 text-sm font-bold text-ice-300">
          Month
          <input
            type="month"
            value={month}
            onChange={(e) => { setMonth(e.target.value || currentMonth()); setDrafts({}) }}
            className="input-dark !w-auto"
          />
        </label>
      </div>
      <div className="no-print mt-4 grid gap-3 sm:grid-cols-2">
        <div className="glass rounded-2xl p-4">
          <p className="text-[11px] font-bold uppercase tracking-[.16em] text-ice-400">Collected</p>
          <p className="mt-1 text-2xl font-extrabold text-mint-300">{money(totalCollected)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[11px] font-bold uppercase tracking-[.16em] text-ice-400">Outstanding</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-300">{money(totalOutstanding)}</p>
        </div>
      </div>

      <div className="no-print mt-4 space-y-2">
        {data.students.length === 0 && (
          <p className="glass-soft rounded-2xl p-5 text-ice-300">Add students first, in the Students tab.</p>
        )}
        {data.students.map((s) => {
          const paid = paidOf(s)
          const due = Math.max(s.monthlyFee - paid, 0)
          const status = due === 0 ? 'Paid ✓' : paid > 0 ? 'Partial' : 'Due'
          const statusCls =
            due === 0
              ? 'text-mint-300 border-mint-400/40 bg-mint-400/10'
              : paid > 0
                ? 'text-gold-300 border-gold-400/40 bg-gold-400/10'
                : 'text-rose-300 border-rose-400/40 bg-rose-400/10'
          return (
            <article key={s.id} className="glass rounded-2xl p-4 transition hover:border-aqua-400/35">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-white">{s.name} <span className="font-normal text-ice-400">· {s.className}</span></p>
                  <p className="text-sm text-ice-300">Fee {money(s.monthlyFee)} · Paid {money(paid)} · Balance {money(due)}</p>
                </div>
                <span className={`chip ${statusCls}`}>{status}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={drafts[s.id] ?? String(paid)}
                  onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })}
                  className="input-dark !w-32"
                  aria-label={`Amount paid by ${s.name}`}
                />
                <button onClick={() => savePaid(s)} className="btn-primary !px-4 !py-2 text-sm">Save</button>
                <button onClick={() => markFull(s)} className="btn-ghost !px-4 !py-2 text-sm">Mark Fully Paid</button>
                <button onClick={() => setVoucher(s)} className="btn-ghost !px-4 !py-2 text-sm">Voucher</button>
              </div>
            </article>
          )
        })}
      </div>

      <div className="glass no-print mt-6 rounded-3xl p-6">
        <h3 className="font-extrabold text-white">
          Outstanding dues — {monthLabel(month)} ({duesList.length} student{duesList.length === 1 ? '' : 's'}, total {money(totalOutstanding)})
        </h3>
        {duesList.length === 0 ? (
          <p className="mt-2 text-sm text-ice-300">Nothing outstanding this month. Well done!</p>
        ) : (
          <ul className="mt-3 divide-y divide-ice-300/10">
            {duesList.map(({ student: s, due }) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-ice-100">
                  {s.name} <span className="text-ice-400">· {s.className}{s.guardianPhone ? ` · ${s.guardianPhone}` : ''}</span>
                </span>
                <span className="flex items-center gap-2">
                  <strong className="text-rose-300">{money(due)}</strong>
                  {s.guardianPhone && (
                    <a
                      href={waLink(
                        `Hello, a gentle reminder from ${academyName}: ${money(due)} is still outstanding for ${s.name} (${s.className}) for ${monthLabel(month)}. Please arrange payment at your earliest convenience. Thank you.`,
                        s.guardianPhone,
                      )}
                      target="_blank"
                      rel="noopener"
                      className="btn-wa !px-3 !py-1 text-xs"
                    >
                      WhatsApp Reminder
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {voucher && (
        <section className="mt-8">
          <div className="print-area mx-auto max-w-md rounded-3xl border-2 border-teal-700 bg-white p-6 text-slate-800 shadow-glass">
            <p className="text-center text-xs font-bold uppercase tracking-[.3em] text-teal-700">Fee Voucher</p>
            <p className="mt-2 text-center text-xl font-extrabold text-slate-900">{academyName}</p>
            <dl className="mt-4 space-y-2">
              <div className="flex justify-between"><dt>Student</dt><dd className="font-bold">{voucher.name}</dd></div>
              <div className="flex justify-between"><dt>Class / Batch</dt><dd className="font-bold">{voucher.className}</dd></div>
              <div className="flex justify-between"><dt>Month</dt><dd className="font-bold">{monthLabel(month)}</dd></div>
              <div className="flex justify-between"><dt>Monthly fee</dt><dd className="font-bold">{money(voucher.monthlyFee)}</dd></div>
              <div className="flex justify-between"><dt>Paid</dt><dd className="font-bold">{money(paidOf(voucher))}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <dt>Balance due</dt>
                <dd className="font-bold text-rose-600">{money(Math.max(voucher.monthlyFee - paidOf(voucher), 0))}</dd>
              </div>
              <div className="flex justify-between"><dt>Date</dt><dd className="font-bold">{formatDate(new Date())}</dd></div>
            </dl>
            <p className="mt-4 text-center text-xs text-slate-500">Generated with Academy Hisab</p>
          </div>
          <div className="no-print mt-4 flex justify-center gap-2">
            <button onClick={() => window.print()} className="btn-primary !px-4 !py-2.5 text-sm">Print Voucher</button>
            <button onClick={() => setVoucher(null)} className="btn-ghost !px-4 !py-2.5 text-sm">Close</button>
          </div>
        </section>
      )}
    </section>
  )
}

function AttendanceTab({
  data,
  update,
  setNotice,
}: {
  data: AcademyData
  update: (d: AcademyData) => void
  setNotice: (s: string) => void
}) {
  const [date, setDate] = useState(todayISO())
  const [classFilter, setClassFilter] = useState('all')
  const [draft, setDraft] = useState<Record<string, AttendanceMark> | null>(null)

  const classes = useMemo(
    () => Array.from(new Set(data.students.map((s) => s.className))).sort(),
    [data.students],
  )
  const visible = data.students.filter((s) => classFilter === 'all' || s.className === classFilter)
  const marks: Record<string, AttendanceMark> = draft ?? data.attendance[date] ?? {}

  function setMark(id: string, mark: AttendanceMark) {
    setDraft({ ...marks, [id]: mark })
  }

  function markAllPresent() {
    const next = { ...marks }
    for (const s of visible) next[s.id] = 'P'
    setDraft(next)
  }

  function save() {
    update({ ...data, attendance: { ...data.attendance, [date]: marks } })
    setDraft(null)
    const absent = visible.filter((s) => marks[s.id] === 'A').length
    setNotice(`Attendance saved for ${formatDate(new Date(date + 'T00:00:00'))}. Absent: ${absent}.`)
  }

  const absentList = visible.filter((s) => marks[s.id] === 'A')

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-extrabold text-white">Attendance</h2>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value || todayISO()); setDraft(null) }}
            className="input-dark !w-auto"
            aria-label="Attendance date"
          />
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="input-dark !w-auto"
            aria-label="Filter by class"
          >
            <option value="all">All classes</option>
            {classes.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button onClick={markAllPresent} className="btn-ghost !px-4 !py-2.5 text-sm">Mark All Present</button>
        <button onClick={save} className="btn-primary !px-4 !py-2.5 text-sm">Save Attendance</button>
        <span className="text-sm text-ice-300">
          Absent: <strong className="text-white">{absentList.length}</strong> / {visible.length}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {visible.length === 0 && (
          <p className="glass-soft rounded-2xl p-5 text-ice-300">No students in this class yet. Add them in the Students tab.</p>
        )}
        {visible.map((s) => {
          const mark = marks[s.id]
          return (
            <article key={s.id} className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-aqua-400/35">
              <p className="font-bold text-white">{s.name} <span className="font-normal text-ice-400">· {s.className}</span></p>
              <div className="seg !rounded-xl" role="group" aria-label={`Attendance for ${s.name}`}>
                <button
                  onClick={() => setMark(s.id, 'P')}
                  aria-pressed={mark === 'P'}
                  className={`seg-btn !px-4 ${mark === 'P' ? 'seg-btn-active' : ''}`}
                >
                  Present
                </button>
                <button
                  onClick={() => setMark(s.id, 'A')}
                  aria-pressed={mark === 'A'}
                  className={`seg-btn !px-4 ${mark === 'A' ? '!bg-none bg-rose-500 font-bold !text-white shadow-none' : ''}`}
                >
                  Absent
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {absentList.length > 0 && (
        <p className="mt-4 rounded-2xl border border-rose-400/40 bg-rose-400/10 p-4 text-sm text-rose-200">
          <strong>Absent students:</strong> {absentList.map((s) => s.name).join(', ')}
        </p>
      )}
    </section>
  )
}
