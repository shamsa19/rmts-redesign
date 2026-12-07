import { useEffect, useRef, useState } from 'react'
import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'
import { GlovePill, Icon, TopBar, toLocalIso } from '../components/ui'

type Phase = 'idle' | 'measuring' | 'done'

/**
 * A5 Finger flex – how to measure.
 * Project 3 change: the glove connection status is shown here, where the patient decides
 * whether to start. If the glove is not connected, measuring is unavailable, the screen says
 * why, and Reconnect runs pairing and comes straight back here.
 */
export default function HowTo() {
  const nav = useNav()
  const { state, addReading } = useStore()
  const paired = state.patients.find((p) => p.id === DEMO_PATIENT_ID)?.paired ?? false
  const [phase, setPhase] = useState<Phase>('idle')
  const [count, setCount] = useState(3)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearInterval(timer.current), [])

  const start = () => {
    setPhase('measuring')
    setCount(3)
    let c = 3
    timer.current = window.setInterval(() => {
      c -= 1
      if (c >= 1) setCount(c)
      else {
        window.clearInterval(timer.current)
        // Simulated sensor value: within the patient's usual range (40–55°)
        const deg = 43 + Math.floor(Math.random() * 5)
        const reading = addReading({
          patientId: DEMO_PATIENT_ID,
          takenAt: toLocalIso(new Date()),
          metrics: [{ key: 'fingerFlex', label: 'Finger flex', value: `${deg}°`, status: 'normal' }],
        })
        nav.replace('Result', { readingId: reading.id })
      }
    }, 1000)
  }

  return (
    <div className="screen" style={{ gap: 20 }}>
      <TopBar title="Finger flex" />
      <GlovePill returnTo="HowTo" />

      <div className="card" style={{ alignItems: 'center', padding: '18px 2px' }}>
        <svg width="300" height="190" viewBox="0 0 300 190" fill="none" role="img" aria-label="Side view: finger bends down from straight to 45 degrees">
          <rect x="14" y="70" width="130" height="46" rx="23" fill="#E3EEF9" stroke="#2E6DA4" strokeWidth="2.5" />
          <rect x="40" y="82" width="34" height="22" rx="5" fill="#FFFFFF" stroke="#2E6DA4" strokeWidth="2" />
          <circle cx="57" cy="93" r="4" fill="#16A34A" />
          <line x1="150" y1="93" x2="242" y2="93" stroke="#CBD5E1" strokeWidth="36" strokeLinecap="round" />
          <text x="196" y="60" fontSize="13" fill="#64748B" textAnchor="middle" fontWeight="600">straight</text>
          <line x1="150" y1="93" x2="215" y2="158" stroke="#2E6DA4" strokeWidth="36" strokeLinecap="round" />
          <circle cx="150" cy="93" r="9" fill="#FFFFFF" stroke="#2E6DA4" strokeWidth="2.5" />
          <path d="M247 93 A97 97 0 0 1 229 148" stroke="#F59E0B" strokeWidth="3" strokeDasharray="6 5" />
          <path d="M237 136l-8 13 14 0" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <text x="272" y="128" fontSize="18" fill="#92400E" fontWeight="700" textAnchor="middle">45°</text>
          <text x="150" y="184" fontSize="13" fill="#2E6DA4" textAnchor="middle" fontWeight="600">bend as far as comfortable</text>
        </svg>
      </div>

      <ol className="steps">
        <li>Rest your hand flat on the table, palm down.</li>
        <li>Slowly bend all your fingers as far as is comfortable.</li>
        <li>Hold for 3 seconds, then relax.</li>
      </ol>
      <div className="muted" style={{ marginTop: -8 }}>Stop if it hurts. The cuff light turns green while measuring.</div>

      {!paired && (
        <div className="banner banner--bad push" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }} role="alert">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <Icon.info stroke="#991B1B" /> Glove not connected
          </div>
          <div style={{ fontSize: 16, fontWeight: 500 }}>The app cannot measure without the glove. Reconnect and you will come back to this step.</div>
          <button className="btn btn--primary" style={{ height: 56 }} onClick={() => nav.go('Pair', { returnTo: 'HowTo' })}>Reconnect glove</button>
        </div>
      )}

      {paired && phase === 'idle' && (
        <>
          <button className="btn btn--primary push" onClick={start}>Start</button>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 16, color: '#475569' }}>
            <input type="checkbox" style={{ width: 22, height: 22 }} /> Don't show these steps again
          </label>
        </>
      )}

      {paired && phase === 'measuring' && (
        <div className="banner banner--ok banner--col push" role="status" aria-live="polite">
          <div>Measuring… hold still</div>
          <div className="big" style={{ color: '#166534' }}>{count}</div>
          <div className="progress"><div style={{ width: `${((4 - count) / 3) * 100}%` }} /></div>
        </div>
      )}
    </div>
  )
}
