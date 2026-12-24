import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'
import { BottomNav, Icon, TopBar, fmtDateTime } from '../components/ui'

/** A9 Upcoming appointments, with status in words and colour. */
export default function Upcoming() {
  const nav = useNav()
  const { state } = useStore()
  const mine = state.appointments.filter((a) => a.patientId === DEMO_PATIENT_ID).sort((a, b) => (a.start < b.start ? -1 : 1))
  const nowIso = new Date().toISOString().slice(0, 16)
  const upcoming = mine.filter((a) => a.start >= nowIso)
  const past = mine.filter((a) => a.start < nowIso)
  const doctorName = (id: string) => state.doctors.find((d) => d.id === id)?.name ?? 'Doctor'
  const initials = (name: string) => name.replace('Dr ', '').split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="screen screen--nav" style={{ gap: 18 }}>
      <TopBar title="Appointments" onBack={() => nav.reset('Home')} />

      <div className="seg" role="tablist">
        <button role="tab" onClick={() => nav.replace('Book')}>Book</button>
        <button role="tab" aria-selected className="on">Upcoming</button>
      </div>

      <div className="label">Upcoming</div>
      {upcoming.length === 0 && (
        <div className="card card--dashed" style={{ alignItems: 'center', padding: 24 }}>
          <div className="muted" style={{ fontSize: 17 }}>No upcoming appointments.</div>
          <button className="linkbtn" onClick={() => nav.replace('Book')}>Book one</button>
        </div>
      )}
      {upcoming.map((a) => (
        <div key={a.id} className="card" style={{ gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="avatar">{initials(doctorName(a.doctorId))}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{doctorName(a.doctorId)}</div>
              <div className="muted" style={{ fontSize: 14 }}>Rheumatologist</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Icon.calendar size={20} stroke="#475569" />{fmtDateTime(a.start)}</div>
          {a.status === 'cancelled' ? (
            <>
              <span className="pill pill--bad">Not available</span>
              <div style={{ fontSize: 17, color: '#334155' }}>The doctor can't see you at this time. Please choose another time.</div>
              <button className="btn btn--secondary" onClick={() => nav.replace('Book')}>Book another time</button>
            </>
          ) : (
            <span className={`pill ${a.status === 'confirmed' ? 'pill--ok' : 'pill--low'}`}>
              {a.status === 'confirmed' ? 'Confirmed by the clinic' : 'Pending – waiting for the clinic'}
            </span>
          )}
        </div>
      ))}

      {past.length > 0 && <div className="label" style={{ marginTop: 6 }}>Past</div>}
      {past.map((a) => (
        <div key={a.id} className="card card--row" style={{ padding: '14px 16px', opacity: 0.85 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{doctorName(a.doctorId)}</div>
            <div className="muted" style={{ fontSize: 14 }}>{fmtDateTime(a.start)}</div>
          </div>
          <span className="pill pill--none">{a.status === 'cancelled' ? 'Cancelled' : 'Attended'}</span>
        </div>
      ))}

      <BottomNav active="appointments" />
    </div>
  )
}
