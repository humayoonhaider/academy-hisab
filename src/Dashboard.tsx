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
  newId,
  rs,
  saveData,
  type AcademyData,
  type AttendanceMark,
  type Session,
  type Student,
} from './lib/store'

type Tab = 'summary' | 'students' | 'fees' | 'attendance'

const inputCls = 'w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500'

function seedData(): AcademyData {
  const month = currentMonth()
  const today = todayISO()
  const rows: Array<[string, string, string, number, number, AttendanceMark]> = [
    ['Ahmed Raza', 'Class 9', '0300-1111111', 2000, 2000, 'P'],
    ['Fatima Noor', 'Class 9', '0300-2222222', 2000, 2000, 'P'],
    ['Bilal Khan', 'Class 9', '0300-3333333', 2000, 1000, 'A'],
    ['Ayesha Bibi', 'Class 10', '0300-4444444', 2500, 2500, 'P'],
    ['Usman Ali', 'Class 10', '0300-5555555', 2500, 0, 'P'],
    ['Hira Shahid', 'Class 10', '0300-6666666', 2500, 2500, 'A'],
    ['Ali Hamza', 'Class 8', '0300-7777777', 1500, 1500, 'P'],
    ['Zainab Tariq', 'Class 8', '0300-8888888', 1500, 0, 'P'],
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
    let bakaya = 0
    for (const s of data.students) {
      const paid = data.fees[feeKey(s.id, month)]?.paid ?? 0
      collected += Math.min(paid, s.monthlyFee)
      bakaya += Math.max(s.monthlyFee - paid, 0)
    }
    const todayMarks = data.attendance[today] ?? {}
    const absentToday = data.students.filter((s) => todayMarks[s.id] === 'A').length
    return { collected, bakaya, absentToday }
  }, [data, month, today])

  function loadDemo() {
    if (data.students.length > 0 && !window.confirm('Demo data daalne se mojooda data hat jayega. Pakka?')) return
    update(seedData())
    setNotice('Demo data daal diya hai. Students, Fees aur Attendance tabs mein dekh lein.')
  }

  function wipe() {
    if (!window.confirm('Sara data (students, fees, attendance) delete kar dein? Ye wapas nahi ayega.')) return
    clearData(session.serial)
    setData(emptyData())
    setNotice('Sara data delete kar diya hai.')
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
        setNotice('Backup wapas daal diya hai.')
      } catch {
        setNotice('Ye backup file durust nahi lagi.')
      }
    })
  }

  const renewalLink = waLink(
    `Assalam-o-Alaikum, meri academy "${session.academyName}" ka Academy Hisab access card renew karna hai. Plan: ${plan.label}.`,
  )

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'summary', label: 'Summary' },
    { id: 'students', label: 'Students' },
    { id: 'fees', label: 'Fees / Bakaya' },
    { id: 'attendance', label: 'Attendance' },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="no-print flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-700">{session.academyName}</h1>
          <p className="text-sm text-slate-600">
            Plan: <strong>{plan.label}</strong> · Card: <span className="font-mono">{session.code}</span> · Expiry:{' '}
            <strong>{formatDate(new Date(session.expiryISO + 'T00:00:00'))}</strong>
            {daysLeft >= 0 && (
              <span className={daysLeft <= 7 ? 'font-bold text-red-600' : ''}>
                {' '}({daysLeft === 0 ? 'aaj aakhri din hai' : `${daysLeft} din baaki`})
              </span>
            )}
          </p>
          {daysLeft >= 0 && daysLeft <= 7 && (
            <a href={renewalLink} target="_blank" rel="noopener" className="mt-2 inline-block rounded-lg bg-wa px-3 py-1.5 text-sm font-bold text-brand-900">
              WhatsApp par Card Renew Karein
            </a>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={renewalLink} target="_blank" rel="noopener" className="rounded-lg bg-wa px-3 py-2 text-sm font-bold text-brand-900">Renewal WhatsApp</a>
          <button onClick={logout} className="rounded-lg bg-slate-200 px-3 py-2 text-sm font-bold text-slate-700">Logout</button>
        </div>
      </header>

      <nav className="no-print mt-5 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 font-bold ${tab === t.id ? 'bg-brand-600 text-white' : 'bg-white text-brand-700 border border-brand-100'}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {notice && (
        <p className="no-print mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{notice}</p>
      )}

      {tab === 'summary' && (
        <section className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Kul students</p>
              <p className="mt-1 text-3xl font-extrabold">{data.students.length}</p>
              <p className="text-xs text-slate-500">Plan limit: {plan.studentLimit}</p>
            </div>
            <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Is mahine fees mili ({monthLabel(month)})</p>
              <p className="mt-1 text-3xl font-extrabold text-brand-600">{rs(summary.collected)}</p>
            </div>
            <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Is mahine bakaya</p>
              <p className="mt-1 text-3xl font-extrabold text-red-600">{rs(summary.bakaya)}</p>
            </div>
            <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Aaj absent</p>
              <p className="mt-1 text-3xl font-extrabold">{summary.absentToday}</p>
              <p className="text-xs text-slate-500">Attendance tab mein hazri lagayein</p>
            </div>
          </div>

          {data.students.length === 0 && (
            <div className="mt-6 rounded-2xl border border-brand-100 bg-white p-6 text-center shadow-sm">
              <p className="font-bold">Abhi koi student nahi hai.</p>
              <p className="mt-1 text-sm text-slate-600">Pehle demo data se software samajh lein, ya Students tab mein apne students add karein.</p>
              <button onClick={loadDemo} className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 font-bold text-white">Demo Data Daalein</button>
            </div>
          )}

          <div className="no-print mt-6 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold">Data ki hifazat</h2>
            <p className="mt-1 text-sm text-slate-600">
              Aap ka record filhaal isi browser mein save hai. Browser data clear honay ya device badalne se record ja sakta hai,
              is liye waqtan fawaqtan backup download karke apne paas rakhein. Naye device par wahi backup yahan se wapas daal sakte hain.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={downloadBackup} className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-bold text-white">Backup Download</button>
              <button onClick={() => fileRef.current?.click()} className="rounded-lg border border-brand-600 bg-white px-3 py-2 text-sm font-bold text-brand-600">Backup Wapas Daalein</button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) restoreBackup(f); e.target.value = '' }}
              />
              <button onClick={loadDemo} className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold">Demo Data</button>
              <button onClick={wipe} className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-600">Sara Data Delete</button>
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
    if (!form.name.trim() || !form.className.trim() || !(fee >= 0)) {
      setError('Naam, class/batch aur monthly fees zaroor likhein.')
      return
    }
    if (!editingId && atLimit) {
      setError(`Aap ke plan mein ${limit} students ki hadd hai. Zyada students ke liye bara plan lein — WhatsApp par rabta karein.`)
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
    setNotice(editingId ? 'Student update ho gaya.' : 'Student add ho gaya.')
  }

  function edit(s: Student) {
    setEditingId(s.id)
    setForm({ name: s.name, className: s.className, guardianPhone: s.guardianPhone, monthlyFee: String(s.monthlyFee) })
  }

  function remove(s: Student) {
    if (!window.confirm(`${s.name} ko delete kar dein? Us ki fees/attendance record bhi hat jayega.`)) return
    const fees = { ...data.fees }
    for (const key of Object.keys(fees)) if (key.startsWith(`${s.id}:`)) delete fees[key]
    const attendance: AcademyData['attendance'] = {}
    for (const [date, marks] of Object.entries(data.attendance)) {
      const copy = { ...marks }
      delete copy[s.id]
      attendance[date] = copy
    }
    update({ students: data.students.filter((x) => x.id !== s.id), fees, attendance })
    setNotice('Student delete ho gaya.')
  }

  return (
    <section className="mt-6">
      <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm md:grid-cols-2">
        <h2 className="font-bold md:col-span-2">{editingId ? 'Student Edit Karein' : 'Naya Student Add Karein'}</h2>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Student ka naam *" className={inputCls} />
        <input value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} placeholder="Class / Batch (maslan Class 9) *" className={inputCls} />
        <input value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} placeholder="Guardian ka number" className={inputCls} />
        <input value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} placeholder="Monthly fees (Rs.) *" type="number" min={0} className={inputCls} />
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 md:col-span-2">{error}</p>}
        {atLimit && !editingId && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 md:col-span-2">
            Plan ki hadd ({limit} students) poori ho gayi hai. Zyada students ke liye bara plan lein.
          </p>
        )}
        <div className="flex gap-2 md:col-span-2">
          <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2.5 font-bold text-white">
            {editingId ? 'Save Karein' : 'Student Add Karein'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', className: '', guardianPhone: '', monthlyFee: '' }) }} className="rounded-xl bg-slate-100 px-4 py-2.5 font-bold">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">Students ({data.students.length} / {limit})</h2>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Naam ya class search karein" className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand-500" />
      </div>

      <div className="mt-3 space-y-2">
        {filtered.length === 0 && <p className="rounded-xl bg-white p-4 text-slate-600">Koi student nahi mila.</p>}
        {filtered.map((s) => (
          <article key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-white p-4 shadow-sm">
            <div>
              <p className="font-bold">{s.name} <span className="font-normal text-slate-500">· {s.className}</span></p>
              <p className="text-sm text-slate-600">
                Fees: {rs(s.monthlyFee)}/month{s.guardianPhone ? ` · Guardian: ${s.guardianPhone}` : ''}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => edit(s)} className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-bold text-brand-700">Edit</button>
              <button onClick={() => remove(s)} className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-red-600">Delete</button>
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

  const bakayaList = data.students
    .map((s) => ({ student: s, due: Math.max(s.monthlyFee - paidOf(s), 0) }))
    .filter((x) => x.due > 0)
  const totalBakaya = bakayaList.reduce((sum, x) => sum + x.due, 0)
  const totalCollected = data.students.reduce((sum, s) => sum + Math.min(paidOf(s), s.monthlyFee), 0)

  return (
    <section className="mt-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">Fees — {monthLabel(month)}</h2>
        <label className="flex items-center gap-2 text-sm font-bold">
          Mahina:
          <input type="month" value={month} onChange={(e) => { setMonth(e.target.value || currentMonth()); setDrafts({}) }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand-500" />
        </label>
      </div>
      <p className="no-print mt-2 text-sm text-slate-600">
        Mili hui fees: <strong className="text-brand-600">{rs(totalCollected)}</strong> · Bakaya:{' '}
        <strong className="text-red-600">{rs(totalBakaya)}</strong>
      </p>

      <div className="no-print mt-4 space-y-2">
        {data.students.length === 0 && <p className="rounded-xl bg-white p-4 text-slate-600">Pehle Students tab mein students add karein.</p>}
        {data.students.map((s) => {
          const paid = paidOf(s)
          const due = Math.max(s.monthlyFee - paid, 0)
          const status = due === 0 ? 'Paid ✓' : paid > 0 ? 'Partial' : 'Bakaya'
          const statusCls = due === 0 ? 'bg-brand-50 text-brand-700' : paid > 0 ? 'bg-amber-50 text-amber-800' : 'bg-red-50 text-red-600'
          return (
            <article key={s.id} className="rounded-xl border border-brand-100 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">{s.name} <span className="font-normal text-slate-500">· {s.className}</span></p>
                  <p className="text-sm text-slate-600">Fees {rs(s.monthlyFee)} · Diye {rs(paid)} · Baaki {rs(due)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-bold ${statusCls}`}>{status}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={drafts[s.id] ?? String(paid)}
                  onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })}
                  className="w-32 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
                  aria-label={`${s.name} ki di hui fees`}
                />
                <button onClick={() => savePaid(s)} className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-bold text-white">Save</button>
                <button onClick={() => markFull(s)} className="rounded-lg bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700">Poori Fees Mil Gayi</button>
                <button onClick={() => setVoucher(s)} className="rounded-lg border border-brand-600 bg-white px-3 py-2 text-sm font-bold text-brand-600">Voucher</button>
              </div>
            </article>
          )
        })}
      </div>

      <div className="no-print mt-6 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
        <h3 className="font-bold">Bakaya list — {monthLabel(month)} ({bakayaList.length} students, kul {rs(totalBakaya)})</h3>
        {bakayaList.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">Is mahine koi bakaya nahi. Shabash!</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {bakayaList.map(({ student: s, due }) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-0">
                <span>{s.name} <span className="text-slate-500">· {s.className}{s.guardianPhone ? ` · ${s.guardianPhone}` : ''}</span></span>
                <span className="flex items-center gap-2">
                  <strong className="text-red-600">{rs(due)}</strong>
                  {s.guardianPhone && (
                    <a
                      href={waLink(
                        `Assalam-o-Alaikum, ${academyName} ki taraf se yaad dehani: ${s.name} (${s.className}) ki ${monthLabel(month)} ki fees mein se ${rs(due)} baaki hain. Meharbani karke jald ada kar dein. Shukriya.`,
                        s.guardianPhone,
                      )}
                      target="_blank"
                      rel="noopener"
                      className="rounded-lg bg-wa px-2.5 py-1 text-xs font-bold text-brand-900"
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
          <div className="print-area mx-auto max-w-md rounded-2xl border-2 border-brand-600 bg-white p-6 shadow-sm">
            <p className="text-center text-sm font-bold uppercase tracking-widest text-brand-600">Fee Voucher</p>
            <p className="mt-2 text-center text-xl font-extrabold">{academyName}</p>
            <dl className="mt-4 space-y-2 text-slate-700">
              <div className="flex justify-between"><dt>Student</dt><dd className="font-bold">{voucher.name}</dd></div>
              <div className="flex justify-between"><dt>Class / Batch</dt><dd className="font-bold">{voucher.className}</dd></div>
              <div className="flex justify-between"><dt>Mahina</dt><dd className="font-bold">{monthLabel(month)}</dd></div>
              <div className="flex justify-between"><dt>Monthly fees</dt><dd className="font-bold">{rs(voucher.monthlyFee)}</dd></div>
              <div className="flex justify-between"><dt>Diye gaye</dt><dd className="font-bold">{rs(paidOf(voucher))}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-2"><dt>Baaki (bakaya)</dt><dd className="font-bold text-red-600">{rs(Math.max(voucher.monthlyFee - paidOf(voucher), 0))}</dd></div>
              <div className="flex justify-between"><dt>Tareekh</dt><dd className="font-bold">{formatDate(new Date())}</dd></div>
            </dl>
            <p className="mt-4 text-center text-xs text-slate-500">Academy Hisab se banaya gaya voucher</p>
          </div>
          <div className="no-print mt-4 flex justify-center gap-2">
            <button onClick={() => window.print()} className="rounded-lg bg-brand-600 px-4 py-2 font-bold text-white">Voucher Print Karein</button>
            <button onClick={() => setVoucher(null)} className="rounded-lg bg-slate-100 px-4 py-2 font-bold">Band Karein</button>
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
    setNotice(`Attendance save ho gayi (${formatDate(new Date(date + 'T00:00:00'))}). Absent: ${absent}.`)
  }

  const absentList = visible.filter((s) => marks[s.id] === 'A')

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">Attendance</h2>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value || todayISO()); setDraft(null) }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand-500"
          />
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand-500"
          >
            <option value="all">Sab classes</option>
            {classes.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={markAllPresent} className="rounded-lg bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700">Sab ko Present Karein</button>
        <button onClick={save} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white">Attendance Save Karein</button>
        <span className="self-center text-sm text-slate-600">Absent: <strong>{absentList.length}</strong> / {visible.length}</span>
      </div>

      <div className="mt-4 space-y-2">
        {visible.length === 0 && <p className="rounded-xl bg-white p-4 text-slate-600">Is class mein koi student nahi. Pehle Students tab mein add karein.</p>}
        {visible.map((s) => {
          const mark = marks[s.id]
          return (
            <article key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-white p-4 shadow-sm">
              <p className="font-bold">{s.name} <span className="font-normal text-slate-500">· {s.className}</span></p>
              <div className="flex gap-2">
                <button
                  onClick={() => setMark(s.id, 'P')}
                  className={`rounded-lg px-4 py-2 font-bold ${mark === 'P' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                >
                  Present
                </button>
                <button
                  onClick={() => setMark(s.id, 'A')}
                  className={`rounded-lg px-4 py-2 font-bold ${mark === 'A' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                >
                  Absent
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {absentList.length > 0 && (
        <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <strong>Absent students:</strong> {absentList.map((s) => s.name).join(', ')}
        </p>
      )}
    </section>
  )
}
