import { useEffect, useMemo, useRef, useState } from 'react'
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
import { CountUp, Icon, Logo } from './components/ui'
import { REVOKED_MESSAGE, checkCardRevoked } from './lib/revoke'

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

function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-navy">{title}</h2>
        {sub && <p className="mt-1 text-body text-body">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="panel-flat p-10 text-center">
      <p className="text-body font-medium text-navy">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-small text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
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

  // Server-side revoke check on load: if the admin revoked this card,
  // sign out immediately. API unreachable (offline) -> stay signed in.
  useEffect(() => {
    let cancelled = false
    checkCardRevoked(session.serial).then((revoked) => {
      if (!cancelled && revoked) {
        window.alert(REVOKED_MESSAGE)
        clearSession()
        window.location.hash = '#/login'
      }
    })
    return () => { cancelled = true }
  }, [session.serial])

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
    a.download = `acadivo-backup-${today}.json`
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
    `Hello, I would like to renew the Acadivo access card for "${session.academyName}". Plan: ${plan.label}.`,
  )

  const tabs: Array<{ id: Tab; label: string; icon: string }> = [
    { id: 'summary', label: 'Summary', icon: 'grid' },
    { id: 'students', label: 'Students', icon: 'students' },
    { id: 'fees', label: 'Fees & Dues', icon: 'fees' },
    { id: 'attendance', label: 'Attendance', icon: 'attendance' },
  ]

  const stats = [
    { label: 'Total students', value: data.students.length, sub: `Plan limit: ${plan.studentLimit.toLocaleString('en-US')}`, tone: 'text-navy' },
    { label: `Fees collected · ${monthLabel(month)}`, value: summary.collected, sub: 'In your own currency', tone: 'text-teal-bright' },
    { label: 'Outstanding this month', value: summary.outstanding, sub: 'Still to collect', tone: 'text-rose-600' },
    { label: 'Absent today', value: summary.absentToday, sub: 'From today’s attendance', tone: 'text-navy' },
  ]

  return (
    <div className="min-h-screen bg-ink-900 lg:grid lg:grid-cols-[240px_1fr]">
      {/* Sidebar */}
      <aside className="no-print border-b border-line bg-ink-850 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 px-6 py-5">
          <Logo />
          <button onClick={logout} className="btn-secondary btn-sm lg:hidden">Log out</button>
        </div>
        <nav className="hidden px-3 lg:block" aria-label="Dashboard">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`side-link w-full ${tab === t.id ? 'side-link-active' : ''}`}
            >
              <Icon name={t.icon} size={18} /> {t.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden px-6 py-6 lg:block">
          <div className="rounded-xl border border-line bg-ink-900 p-4">
            <p className="text-caption uppercase text-muted">{plan.label} plan</p>
            <p className="mt-1.5 truncate text-small font-medium text-navy">{session.academyName}</p>
            <p className="mt-1 text-small text-muted">
              Valid until {formatDate(new Date(session.expiryISO + 'T00:00:00'))}
              {daysLeft >= 0 && (
                <span className={daysLeft <= 7 ? 'font-semibold text-rose-600' : ''}>
                  {' '}· {daysLeft === 0 ? 'last day today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}
                </span>
              )}
            </p>
            <a href={renewalLink} target="_blank" rel="noopener" className="btn-primary btn-sm mt-4 w-full">
              Renew on WhatsApp
            </a>
          </div>
          <button onClick={logout} className="btn-secondary btn-sm mt-3 w-full">Log out</button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="no-print border-b border-line">
          <div className="mx-auto max-w-6xl px-6 py-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="eyebrow">{plan.label} plan</p>
                <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight text-navy md:text-3xl">
                  {session.academyName}
                </h1>
                <p className="mt-1.5 text-body text-body">
                  Card <span className="font-mono font-medium text-teal-bright">{session.code}</span> · Valid until{' '}
                  <strong className="font-semibold text-navy">{formatDate(new Date(session.expiryISO + 'T00:00:00'))}</strong>
                  {daysLeft >= 0 && (
                    <span className={daysLeft <= 7 ? 'font-semibold text-rose-600' : ''}>
                      {' '}({daysLeft === 0 ? 'last day today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`})
                    </span>
                  )}
                </p>
              </div>
              {daysLeft >= 0 && daysLeft <= 7 && (
                <a href={renewalLink} target="_blank" rel="noopener" className="btn-primary">
                  Renew before expiry
                </a>
              )}
            </div>
            {/* Mobile / tablet tab bar */}
            <nav className="seg mt-6 overflow-x-auto lg:hidden" aria-label="Dashboard sections">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  aria-pressed={tab === t.id}
                  className={`seg-btn ${tab === t.id ? 'seg-btn-active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-8">
          {notice && <p className="alert-ok no-print mb-6" role="status">{notice}</p>}

          {tab === 'summary' && (
            <section>
              <PageHead title="Summary" sub={`${monthLabel(month)} at a glance.`} />
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} className="panel-flat lift p-5">
                    <p className="text-caption uppercase text-muted">{s.label}</p>
                    <p className={`mt-2 truncate text-3xl font-semibold tracking-tight ${s.tone}`}><CountUp value={s.value} format={money} /></p>
                    <p className="mt-1.5 text-small text-muted">{s.sub}</p>
                  </div>
                ))}
              </div>

              {data.students.length === 0 && (
                <div className="mt-6">
                  <EmptyState
                    title="No students yet."
                    text="Load demo data to see how everything works, or add your own students in the Students tab."
                    action={<button onClick={loadDemo} className="btn-primary">Load demo data</button>}
                  />
                </div>
              )}

              <div className="panel no-print mt-6 p-6 sm:p-8">
                <h3 className="text-h3 text-navy">Protect your data</h3>
                <p className="mt-2 max-w-[65ch] text-body text-body">
                  Your records are currently saved in this browser on this device. Clearing browser
                  data or changing device can remove them, so download a backup regularly and keep
                  it safe. On a new device, restore that same backup here.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button onClick={downloadBackup} className="btn-primary btn-sm">Download backup</button>
                  <button onClick={() => fileRef.current?.click()} className="btn-secondary btn-sm">Restore backup</button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    aria-label="Restore backup file"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) restoreBackup(f); e.target.value = '' }}
                  />
                  <button onClick={loadDemo} className="btn-secondary btn-sm">Demo data</button>
                  <button onClick={wipe} className="btn-danger btn-sm">Delete all data</button>
                </div>
              </div>
            </section>
          )}

          {tab === 'students' && (
            <StudentsTab data={data} update={update} limit={plan.studentLimit} setNotice={setNotice} />
          )}
          {tab === 'fees' && <FeesTab data={data} update={update} academyName={session.academyName} />}
          {tab === 'attendance' && <AttendanceTab data={data} update={update} setNotice={setNotice} />}
        </main>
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
    <section>
      <PageHead title="Students" sub={`${data.students.length} of ${limit.toLocaleString('en-US')} on your plan.`} />

      <form onSubmit={submit} className="panel mt-6 p-6 sm:p-8">
        <h3 className="text-h3 text-navy">{editingId ? 'Edit student' : 'Add a student'}</h3>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="st-name" className="label">Student name *</label>
            <input id="st-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ayesha Khan" className="input" />
          </div>
          <div>
            <label htmlFor="st-class" className="label">Class / batch *</label>
            <input id="st-class" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} placeholder="e.g. Grade 9 · A" className="input" />
          </div>
          <div>
            <label htmlFor="st-phone" className="label">Guardian phone (with country code)</label>
            <input id="st-phone" value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} placeholder="+92 3XX XXXXXXX / +1 …" className="input" />
          </div>
          <div>
            <label htmlFor="st-fee" className="label">Monthly fee (your currency) *</label>
            <input id="st-fee" value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} placeholder="e.g. 2000" type="number" min={0} className="input" />
          </div>
        </div>
        {error && <p className="alert-error mt-5" role="alert">{error}</p>}
        {atLimit && !editingId && (
          <p className="alert-warn mt-5">
            You have reached your plan limit of {limit.toLocaleString('en-US')} students. Message us on WhatsApp to upgrade.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">{editingId ? 'Save changes' : 'Add student'}</button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ name: '', className: '', guardianPhone: '', monthlyFee: '' }) }}
              className="btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-h3 text-navy">All students</h3>
        <div className="w-full max-w-xs">
          <label htmlFor="st-search" className="sr-only">Search students</label>
          <input
            id="st-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or class…"
            className="input"
          />
        </div>
      </div>

      <div className="mt-4">
        {filtered.length === 0 ? (
          <EmptyState
            title="No students found."
            text={data.students.length === 0 ? 'Add your first student using the form above.' : 'Try a different search.'}
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Class / batch</th>
                  <th scope="col">Guardian</th>
                  <th scope="col" className="text-right">Monthly fee</th>
                  <th scope="col" className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium text-navy">{s.name}</td>
                    <td>{s.className}</td>
                    <td>{s.guardianPhone || '—'}</td>
                    <td className="text-right font-medium text-navy">{money(s.monthlyFee)}</td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => edit(s)} className="btn-secondary btn-sm">Edit</button>
                        <button onClick={() => remove(s)} className="btn-danger btn-sm">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
    <section>
      <PageHead title={`Fees — ${monthLabel(month)}`} sub="Record payments and chase outstanding dues.">
        <div className="flex items-center gap-3">
          <label htmlFor="fee-month" className="text-small font-medium text-body">Month</label>
          <input
            id="fee-month"
            type="month"
            value={month}
            onChange={(e) => { setMonth(e.target.value || currentMonth()); setDrafts({}) }}
            className="input w-auto"
          />
        </div>
      </PageHead>

      <div className="no-print mt-6 grid gap-4 sm:grid-cols-2">
        <div className="panel-flat lift p-5">
          <p className="text-caption uppercase text-muted">Collected</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-teal-bright">{money(totalCollected)}</p>
        </div>
        <div className="panel-flat lift p-5">
          <p className="text-caption uppercase text-muted">Outstanding</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-rose-600">{money(totalOutstanding)}</p>
        </div>
      </div>

      <div className="no-print mt-6">
        {data.students.length === 0 ? (
          <EmptyState title="No students yet." text="Add students first, in the Students tab." />
        ) : (
          <div className="table-wrap">
            <table className="table min-w-[860px]">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col" className="text-right">Fee</th>
                  <th scope="col" className="text-right">Paid</th>
                  <th scope="col" className="text-right">Balance</th>
                  <th scope="col">Status</th>
                  <th scope="col">Record payment</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s) => {
                  const paid = paidOf(s)
                  const due = Math.max(s.monthlyFee - paid, 0)
                  const status = due === 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Due'
                  const badge = due === 0 ? 'badge badge-teal' : paid > 0 ? 'badge badge-gold' : 'badge badge-rose'
                  return (
                    <tr key={s.id}>
                      <td>
                        <p className="font-medium text-navy">{s.name}</p>
                        <p className="text-small text-muted">{s.className}</p>
                      </td>
                      <td className="text-right">{money(s.monthlyFee)}</td>
                      <td className="text-right">{money(paid)}</td>
                      <td className="text-right font-medium text-navy">{money(due)}</td>
                      <td><span className={badge}>{status}</span></td>
                      <td>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            value={drafts[s.id] ?? String(paid)}
                            onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })}
                            className="input h-9 w-28"
                            aria-label={`Amount paid by ${s.name}`}
                          />
                          <button onClick={() => savePaid(s)} className="btn-primary btn-sm">Save</button>
                          <button onClick={() => markFull(s)} className="btn-secondary btn-sm">Mark fully paid</button>
                          <button onClick={() => setVoucher(s)} className="btn-secondary btn-sm">Voucher</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel no-print mt-6 p-6 sm:p-8">
        <h3 className="text-h3 text-navy">
          Outstanding dues — {monthLabel(month)}
        </h3>
        <p className="mt-1.5 text-body text-body">
          {duesList.length} student{duesList.length === 1 ? '' : 's'} · Total {money(totalOutstanding)}
        </p>
        {duesList.length === 0 ? (
          <p className="mt-4 text-body text-body">Nothing outstanding this month. Well done!</p>
        ) : (
          <ul className="mt-4 divide-y divide-line/60">
            {duesList.map(({ student: s, due }) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <span className="text-body text-body">
                  <span className="font-medium text-navy">{s.name}</span>
                  <span className="text-muted"> · {s.className}{s.guardianPhone ? ` · ${s.guardianPhone}` : ''}</span>
                </span>
                <span className="flex items-center gap-3">
                  <strong className="font-semibold text-rose-600">{money(due)}</strong>
                  {s.guardianPhone && (
                    <a
                      href={waLink(
                        `Hello, a gentle reminder from ${academyName}: ${money(due)} is still outstanding for ${s.name} (${s.className}) for ${monthLabel(month)}. Please arrange payment at your earliest convenience. Thank you.`,
                        s.guardianPhone,
                      )}
                      target="_blank"
                      rel="noopener"
                      className="btn-secondary btn-sm"
                    >
                      WhatsApp reminder
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {voucher && (
        <section className="mt-10">
          <div className="print-area mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-slate-800">
            <p className="text-center text-caption uppercase text-teal-deep">Fee Voucher</p>
            <p className="mt-2 text-center text-xl font-semibold text-slate-900">{academyName}</p>
            <dl className="mt-6 space-y-2.5 text-body">
              <div className="flex justify-between"><dt className="text-slate-500">Student</dt><dd className="font-medium">{voucher.name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Class / Batch</dt><dd className="font-medium">{voucher.className}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Month</dt><dd className="font-medium">{monthLabel(month)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Monthly fee</dt><dd className="font-medium">{money(voucher.monthlyFee)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Paid</dt><dd className="font-medium">{money(paidOf(voucher))}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5">
                <dt className="text-slate-500">Balance due</dt>
                <dd className="font-semibold text-rose-600">{money(Math.max(voucher.monthlyFee - paidOf(voucher), 0))}</dd>
              </div>
              <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd className="font-medium">{formatDate(new Date())}</dd></div>
            </dl>
            <p className="mt-6 text-center text-small text-slate-400">Generated with Acadivo</p>
          </div>
          <div className="no-print mt-5 flex justify-center gap-2">
            <button onClick={() => window.print()} className="btn-primary btn-sm">Print voucher</button>
            <button onClick={() => setVoucher(null)} className="btn-secondary btn-sm">Close</button>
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
    <section>
      <PageHead title="Attendance" sub="Mark the register, save, done.">
        <div className="flex flex-wrap gap-3">
          <div>
            <label htmlFor="att-date" className="sr-only">Attendance date</label>
            <input
              id="att-date"
              type="date"
              value={date}
              onChange={(e) => { setDate(e.target.value || todayISO()); setDraft(null) }}
              className="input w-auto"
            />
          </div>
          <div>
            <label htmlFor="att-class" className="sr-only">Filter by class</label>
            <select
              id="att-class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="input w-auto"
            >
              <option value="all">All classes</option>
              {classes.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </PageHead>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button onClick={markAllPresent} className="btn-secondary">Mark all present</button>
        <button onClick={save} className="btn-primary">Save attendance</button>
        <p className="text-body text-body">
          Absent: <strong className="font-semibold text-navy">{absentList.length}</strong> / {visible.length}
        </p>
      </div>

      <div className="mt-6">
        {visible.length === 0 ? (
          <EmptyState title="No students in this class yet." text="Add them in the Students tab." />
        ) : (
          <div className="table-wrap">
            <table className="table min-w-[560px]">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Class / batch</th>
                  <th scope="col" className="text-right">Mark</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => {
                  const mark = marks[s.id]
                  return (
                    <tr key={s.id}>
                      <td className="font-medium text-navy">{s.name}</td>
                      <td>{s.className}</td>
                      <td>
                        <div className="seg ml-auto w-52" role="group" aria-label={`Attendance for ${s.name}`}>
                          <button
                            onClick={() => setMark(s.id, 'P')}
                            aria-pressed={mark === 'P'}
                            className={`seg-btn ${mark === 'P' ? 'seg-btn-active' : ''}`}
                          >
                            Present
                          </button>
                          <button
                            onClick={() => setMark(s.id, 'A')}
                            aria-pressed={mark === 'A'}
                            className={`seg-btn ${mark === 'A' ? 'bg-rose-500 font-semibold text-white' : ''}`}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {absentList.length > 0 && (
        <p className="alert-error mt-6">
          <strong className="font-semibold">Absent students:</strong> {absentList.map((s) => s.name).join(', ')}
        </p>
      )}
    </section>
  )
}
