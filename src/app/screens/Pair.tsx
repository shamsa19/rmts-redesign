import { useEffect, useRef, useState } from 'react'
import { useNav, type ScreenName } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'
import { useGloveReachable } from '../demo'
import { Icon, TopBar } from '../components/ui'
import glove from '../assets/glove.png'

type Phase = 'idle' | 'searching' | 'connected'

/**
 * A2 Pair with your glove.
 * Project 3 change: after "Glove connected" the app waits for the patient to tap Continue
 * instead of jumping to Home by itself (two of four Project 2 participants were not sure
 * when the connection had happened). If the pairing was started from a task (returnTo),
 * Continue goes back to that task.
 */
export default function Pair() {
  const nav = useNav()
  const { updatePatient } = useStore()
  const reachable = useGloveReachable()
  const [phase, setPhase] = useState<Phase>('idle')
  const timer = useRef<number | undefined>(undefined)
  const returnTo = nav.route.params?.returnTo as ScreenName | undefined

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const start = () => {
    setPhase('searching')
    timer.current = window.setTimeout(() => {
      if (reachable) {
        updatePatient(DEMO_PATIENT_ID, { paired: true })
        setPhase('connected')
      } else {
        nav.replace('PairFailed', returnTo ? { returnTo } : undefined)
      }
    }, 2200)
  }

  const finish = () => {
    if (returnTo) nav.replace(returnTo)
    else nav.reset('Home')
  }

  return (
    <div className="screen" style={{ gap: 24 }}>
      <TopBar title="Pair with your glove" />

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 84, height: 120, borderRadius: 18, background: '#1B2430', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon.bluetooth />
        </div>
        <svg width="40" height="20" viewBox="0 0 40 20" aria-hidden="true">
          <path d="M2 10h30" stroke="#2E6DA4" strokeWidth="2.5" strokeDasharray="4 4" />
          <path d="M28 4l8 6-8 6" fill="none" stroke="#2E6DA4" strokeWidth="2.5" />
        </svg>
        <div style={{ width: 110, height: 120, borderRadius: 18, background: '#E3EEF9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src={glove} alt="" style={{ height: 88 }} />
        </div>
      </div>

      <ol className="steps" style={{ gap: 14 }}>
        <li>Put on the glove and close the wrist strap.</li>
        <li>Hold the button on the cuff for 3 seconds until the light <strong>blinks blue</strong>.</li>
        <li>Tap <strong>Pair now</strong> below.</li>
      </ol>

      {phase === 'idle' && (
        <button className="btn btn--primary" onClick={start}>Pair now</button>
      )}

      {phase === 'searching' && (
        <>
          <div className="banner banner--wait" role="status" style={{ justifyContent: 'center' }}>
            <Icon.spinner /> Searching for your glove…
          </div>
          <div className="center muted" style={{ fontSize: 16 }}>Keep the glove near the phone</div>
        </>
      )}

      {phase === 'connected' && (
        <>
          <div className="banner banner--ok" role="status" style={{ justifyContent: 'center' }}>
            <Icon.tick /> Glove connected
          </div>
          <div className="center muted" style={{ fontSize: 16 }}>The light on the cuff is now steady blue.</div>
          <button className="btn btn--primary" onClick={finish} autoFocus>
            {returnTo ? 'Continue measuring' : 'Continue'}
          </button>
        </>
      )}

      {phase !== 'connected' && (
        <div className="push center">
          <button className="linkbtn" onClick={() => nav.reset('Home')}>Skip for now</button>
        </div>
      )}
    </div>
  )
}
