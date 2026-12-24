import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'
import { Icon, TopBar } from '../components/ui'

const USUAL = { min: 40, max: 55 }

/** A6 Result: the tick is the message; the number is secondary. */
export default function Result() {
  const nav = useNav()
  const { state } = useStore()
  const readings = state.readings
    .filter((r) => r.patientId === DEMO_PATIENT_ID && r.metrics.some((m) => m.key === 'fingerFlex' && m.value))
    .sort((a, b) => (a.takenAt < b.takenAt ? 1 : -1))
  const id = nav.route.params?.readingId
  const current = readings.find((r) => r.id === id) ?? readings[0]
  const previous = readings.find((r) => r !== current)
  const deg = (r?: typeof current) => (r ? parseInt(r.metrics.find((m) => m.key === 'fingerFlex')?.value ?? '0', 10) : null)
  const now = deg(current) ?? 45
  const prev = deg(previous)
  const normal = now >= USUAL.min && now <= USUAL.max
  const diff = prev === null ? null : now - prev

  return (
    <div className="screen" style={{ gap: 14 }}>
      <TopBar title="Finger flex" onBack={() => nav.reset('Home')} />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="tick-circle" style={normal ? {} : { background: '#FEF3C7', borderColor: '#F59E0B' }}>
          <Icon.tick size={110} stroke={normal ? '#166534' : '#92400E'} />
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: normal ? '#166534' : '#92400E', marginTop: 6 }}>Measurement done</div>
        <div className="muted" style={{ fontSize: 17, marginTop: 6 }}>Finger flex</div>
        <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }}>{now}°</div>
        <span className={`pill ${normal ? 'pill--ok' : 'pill--low'}`} style={{ fontSize: 20, padding: '6px 20px', alignSelf: 'center', marginTop: 4 }}>{normal ? 'Normal' : now < USUAL.min ? 'Low' : 'High'}</span>
        <div className="center" style={{ fontSize: 19, color: '#334155', lineHeight: 1.45, marginTop: 6 }}>
          {normal ? 'Within your usual range' : 'Outside your usual range'}<br />
          <span className="muted" style={{ fontSize: 16 }}>Your usual range: {USUAL.min}° – {USUAL.max}°</span>
        </div>
      </div>

      {diff !== null && (
        <div className="card card--row" style={{ justifyContent: 'space-between' }}>
          <div style={{ fontSize: 16, color: '#475569' }}>Compared with last reading</div>
          <div style={{ fontWeight: 600, color: diff >= 0 ? '#166534' : '#92400E' }}>
            {diff === 0 ? 'Same' : `${diff > 0 ? '+' : ''}${diff}° ${diff > 0 ? 'better' : 'lower'}`}
          </div>
        </div>
      )}

      <div className="push" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn btn--primary" onClick={() => nav.go('Trend')}>See your trend</button>
        <button className="btn btn--secondary" onClick={() => nav.reset('Home')}>Back to home</button>
      </div>
    </div>
  )
}
