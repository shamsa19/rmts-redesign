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
    <div className="screen" style={{ gap: paired ? 20 : 16 }}>
      <TopBar title="Finger flex" />
      {/* Connected: green pill. Not connected: the red box below says it instead (no duplicate pill),
          so the whole screen fits without scrolling. */}
      {paired && <GlovePill returnTo="HowTo" />}

      {/* Not connected: explain why first, before the instructions */}
      {!paired && (
        <div className="banner banner--bad" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }} role="alert">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <Icon.info stroke="#991B1B" /> Glove not connected
          </div>
          <div style={{ fontSize: 17, fontWeight: 500 }}>The app cannot measure without the glove. Reconnect and you will come back to this step.</div>
        </div>
      )}

      <div className="card" style={{ alignItems: 'center', padding: '16px 12px 10px' }}>
        <svg width="100%" viewBox="0 0 340 200" fill="none" role="img" aria-label="Side view of the hand in the glove: the fingers bend down from straight by about 45 degrees">
          {/* faint outline behind the hand (resting position) */}
          <path d="M44 58 H200 C226 58 244 70 252 92 L260 146" stroke="#94A3B8" strokeWidth="2" opacity="0.6" />
          {/* dashed outline: finger held straight */}
          <path d="M206 64 H300 C318 64 318 92 300 92 H232" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 5" />
          <text x="268" y="52" fontSize="13" fill="#64748B" fontWeight="600" textAnchor="middle">straight</text>
          {/* hand and forearm, fingers bent down */}
          <path
            d="M48 64 H204 C228 64 246 76 252 98 L262 150 C266 168 248 176 240 162 L230 120 C226 108 218 106 208 110 H48 C40 110 36 104 36 98 V76 C36 70 40 64 48 64 Z"
            fill="#E3EEF9" stroke="#2E6DA4" strokeWidth="2.5" strokeLinejoin="round"
          />
          {/* thumb tucked under */}
          <path d="M196 110 C196 130 222 136 238 124" fill="#E3EEF9" stroke="#2E6DA4" strokeWidth="2.5" strokeLinecap="round" />
          {/* knuckle creases */}
          <path d="M222 80 C228 86 230 92 229 98" stroke="#2E6DA4" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          <path d="M244 122 C250 124 254 128 255 132" stroke="#2E6DA4" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          {/* cuff with status light */}
          <rect x="74" y="56" width="30" height="62" rx="7" fill="#FFFFFF" stroke="#2E6DA4" strokeWidth="2.5" />
          <circle cx="89" cy="87" r="4.5" fill="#16A34A" />
          {/* bend arrow */}
          <path d="M312 98 Q310 136 284 162" stroke="#F59E0B" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
          <path d="M283 147 L283 164 L299 160" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <text x="322" y="140" fontSize="18" fill="#92400E" fontWeight="700" textAnchor="middle">45°</text>
          <text x="170" y="194" fontSize="14" fill="#2E6DA4" textAnchor="middle" fontWeight="600">Bend as far as comfortable</text>
        </svg>
      </div>

      <ol className="steps">
        <li>Rest your hand flat on the table, palm down.</li>
        <li>Slowly bend all your fingers as far as is comfortable.</li>
        <li>Hold for 3 seconds, then relax.</li>
      </ol>
      <div className="muted" style={{ marginTop: -8 }}>Stop if it hurts. The cuff light turns green while measuring.</div>

      {/* Not connected: the action sits where Start normally is, so it is always in reach */}
      {!paired && (
        <button className="btn btn--primary push" onClick={() => nav.go('Pair', { returnTo: 'HowTo' })}>Reconnect glove</button>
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
