import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID, type MetricKey, type Metric } from '../../shared/store'
import { BottomNav, GlovePill, Icon, fmtShort } from '../components/ui'

const ICONS: Record<MetricKey, () => React.ReactElement> = {
  fingerFlex: () => <Icon.hand />,
  grip: () => <Icon.grip />,
  handMotion: () => <Icon.motion />,
  heartRate: () => <Icon.heart />,
}
const LABELS: Record<MetricKey, string> = { fingerFlex: 'Finger flex', grip: 'Grip strength', handMotion: 'Hand motion', heartRate: 'Heart rate' }
const ORDER: MetricKey[] = ['fingerFlex', 'grip', 'handMotion', 'heartRate']

/** A4 Home: one card per measurement, status in words + colour, glove status always visible. */
export default function Home() {
  const nav = useNav()
  const { state } = useStore()
  const patient = state.patients.find((p) => p.id === DEMO_PATIENT_ID)
  const readings = state.readings.filter((r) => r.patientId === DEMO_PATIENT_ID).sort((a, b) => (a.takenAt < b.takenAt ? 1 : -1))

  // latest reading that has a value for this metric
  const latest = (key: MetricKey): { metric: Metric; takenAt: string } | null => {
    for (const r of readings) {
      const m = r.metrics.find((x) => x.key === key)
      if (m && m.value) return { metric: m, takenAt: r.takenAt }
    }
    return null
  }

  return (
    <div className="screen screen--nav" style={{ gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div className="muted">Welcome back!</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{patient?.name ?? 'Patient'}</div>
        </div>
        <GlovePill />
      </div>

      <div className="label" style={{ marginTop: 4 }}>Your readings · tap a card to measure</div>

      <div className="grid2">
        {ORDER.map((key) => {
          const l = latest(key)
          const cls = l ? (l.metric.status === 'low' || l.metric.status === 'high' ? 'pill--low' : 'pill--ok') : 'pill--none'
          const word = l ? (l.metric.status === 'low' ? 'Low' : l.metric.status === 'high' ? 'High' : 'Normal') : 'Tap to measure'
          const value = l?.metric.value ?? '—'
          const when = l ? (key === 'grip' ? `of your usual · ${fmtShort(l.takenAt).split(',')[0]}` : fmtShort(l.takenAt)) : 'No reading today'
          return (
            <button key={key} className={`card card--tap metric ${l ? '' : 'card--dashed'}`} onClick={() => nav.go('HowTo')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: '#475569' }}>
                <div className="badge">{ICONS[key]()}</div>
                {LABELS[key]}
              </div>
              <div className={`value ${l ? '' : 'value--none'}`}>{key === 'grip' && l ? value.replace(' of usual', '') : value}</div>
              <div className="when">{when}</div>
              <span className={`pill ${cls}`}>{word}</span>
            </button>
          )
        })}
      </div>

      <button className="card card--tap card--row" onClick={() => nav.go('Vibration')}>
        <div className="badge badge--lg"><Icon.vibrate /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>Vibrate for relief</div>
          <div className="muted" style={{ fontSize: 14 }}>1–3 minute session</div>
        </div>
        <Icon.chevron />
      </button>

      <BottomNav active="home" />
    </div>
  )
}
