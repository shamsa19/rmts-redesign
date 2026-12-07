import { useMemo, useState } from 'react'
import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID, DEMO_DOCTOR_ID } from '../../shared/store'
import { Icon, TopBar, dowShort, fmtDay, toLocalIso } from '../components/ui'
import { Sheet } from '../components/sheet'

const AM = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']
const PM = ['14:00', '14:30', '15:00', '15:30']

/**
 * A8 Book an appointment.
 * Project 3 change: slot buttons are 64 px tall, two per row with 12 px spacing (were 56 px,
 * three per row) — a Project 2 participant with stiff fingers found them too small.
 * The booking is written to the shared store, so it appears on the doctor's dashboard.
 */
export default function Book() {
  const nav = useNav()
  const { state, addAppointment } = useStore()
  const doctor = state.doctors.find((d) => d.id === DEMO_DOCTOR_ID)
  // "Dr Sarah Saleh" → "Dr Saleh" (as in the confirmation design)
  const doctorShort = doctor ? doctor.name.replace(/^(Dr)\s+\S+\s+/, '$1 ') : 'your doctor'

  // The week starting tomorrow (so the demo always shows upcoming days).
  const days = useMemo(() => {
    const out: Date[] = []
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    for (let i = 1; i <= 7; i++) {
      const x = new Date(d)
      x.setDate(d.getDate() + i)
      out.push(x)
    }
    return out
  }, [])
  const [dayIdx, setDayIdx] = useState(0)
  const [slot, setSlot] = useState<string | null>(null)
  const [booked, setBooked] = useState<string | null>(null)

  const day = days[dayIdx]
  const isoFor = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    const d = new Date(day)
    d.setHours(h, m, 0, 0)
    return toLocalIso(d)
  }
  // A slot is full if any non-cancelled appointment with this doctor already starts then.
  const taken = new Set(state.appointments.filter((a) => a.doctorId === DEMO_DOCTOR_ID && a.status !== 'cancelled').map((a) => a.start))
  // Make the demo look realistic: a couple of fixed busy slots per day.
  const busy = (t: string) => taken.has(isoFor(t)) || (dayIdx % 2 === 0 ? t === '09:00' || t === '11:00' : t === '10:30' || t === '15:00')

  const chosen = slot ? `${fmtDay(day)}, ${slot}` : null

  const book = () => {
    if (!slot) return
    addAppointment({ patientId: DEMO_PATIENT_ID, doctorId: DEMO_DOCTOR_ID, start: isoFor(slot), status: 'pending', note: 'Booked from the patient app' })
    setBooked(chosen)
  }

  const slotBtn = (t: string) => (
    <button key={t} className={`choice choice--slot ${slot === t ? 'on' : ''}`} disabled={busy(t)} onClick={() => { setSlot(t); setBooked(null) }} aria-pressed={slot === t}>
      {t}
    </button>
  )

  return (
    <div className="screen screen--nav" style={{ gap: 16 }}>
      <TopBar title="Appointments" onBack={() => nav.reset('Home')} />

      <div className="seg" role="tablist">
        <button role="tab" aria-selected className="on">Book</button>
        <button role="tab" onClick={() => nav.replace('Upcoming')}>Upcoming</button>
      </div>

      <div className="card card--row" style={{ padding: '14px 16px' }}>
        <div className="avatar">SS</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{doctor?.name ?? 'Your doctor'}</div>
          <div className="muted" style={{ fontSize: 14 }}>Rheumatologist · assigned by your clinic</div>
        </div>
      </div>

      <div className="label">Choose a day</div>
      <div className="choices choices--days">
        {days.map((d, i) => (
          <button key={i} className={`choice choice--day ${i === dayIdx ? 'on' : ''}`} onClick={() => { setDayIdx(i); setSlot(null); setBooked(null) }} aria-pressed={i === dayIdx}>
            <span className="dow">{dowShort(d)}</span>
            <span className="num">{d.getDate()}</span>
          </button>
        ))}
      </div>

      <div className="label">Morning</div>
      <div className="choices choices--2">{AM.map(slotBtn)}</div>
      <div className="label">Afternoon</div>
      <div className="choices choices--2">{PM.map(slotBtn)}</div>

      <div className="cta-bar push">
        {!slot && <div className="hint">Pick a day and a time above</div>}
        <button className="btn btn--primary" disabled={!slot || !!booked} onClick={book}>
          {chosen ? `Book ${chosen}` : 'Book appointment'}
        </button>
      </div>

      {booked && (
        <Sheet label="Appointment booked" grabber onDismiss={() => nav.reset('Home')}>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: 'var(--ok-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
            <Icon.tick size={38} />
          </div>
          <div className="center" role="status" style={{ fontSize: 24, fontWeight: 700, color: 'var(--ok-fg)' }}>Booked</div>
          <div className="center" style={{ fontSize: 17, lineHeight: 1.45, color: '#334155', marginTop: -6 }}>
            {booked} with {doctorShort}. We'll remind you the day before.
          </div>
          <button className="btn btn--primary" onClick={() => nav.replace('Upcoming')} autoFocus>See my appointments</button>
          <button className="textbtn" onClick={() => nav.reset('Home')}>Done</button>
        </Sheet>
      )}
    </div>
  )
}
