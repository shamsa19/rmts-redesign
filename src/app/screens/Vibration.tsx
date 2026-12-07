import { useEffect, useRef, useState } from 'react'
import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'
import { GlovePill, Icon, TopBar } from '../components/ui'

type Phase = 'idle' | 'running' | 'stopped' | 'finished'
const LEVELS = ['Low', 'Medium', 'High']
const DURS = [1, 2, 3]

/**
 * A10 Vibrate for relief.
 * Project 3 changes: Start is a labelled rectangular button (the round START circle was not
 * recognised as a button); while running, a large red Stop button shows the time left; after
 * Stop or when the time is up, an explicit "stopped / finished" message is shown before the
 * screen returns to idle.
 */
export default function Vibration() {
  const nav = useNav()
  const { state } = useStore()
  const paired = state.patients.find((p) => p.id === DEMO_PATIENT_ID)?.paired ?? false
  const [phase, setPhase] = useState<Phase>('idle')
  const [level, setLevel] = useState(1)
  const [dur, setDur] = useState(1)
  const [secs, setSecs] = useState(120)
  const iv = useRef<number | undefined>(undefined)
  const to = useRef<number | undefined>(undefined)

  useEffect(() => () => { window.clearInterval(iv.current); window.clearTimeout(to.current) }, [])

  const backToIdle = () => { to.current = window.setTimeout(() => setPhase('idle'), 2500) }

  const start = () => {
    const total = DURS[dur] * 60
    setSecs(total)
    setPhase('running')
    let s = total
    iv.current = window.setInterval(() => {
      s -= 1
      setSecs(s)
      if (s <= 0) {
        window.clearInterval(iv.current)
        setPhase('finished')
        backToIdle()
      }
    }, 1000)
  }
  const stop = () => {
    window.clearInterval(iv.current)
    setPhase('stopped')
    backToIdle()
  }

  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0')
  const choice = (names: (string | number)[], sel: number, set: (i: number) => void, fmt: (v: string | number) => string) => (
    <div className="choices choices--3">
      {names.map((n, i) => (
        <button key={i} className={`choice ${sel === i ? 'on' : ''}`} onClick={() => set(i)} disabled={phase === 'running'} aria-pressed={sel === i}>{fmt(n)}</button>
      ))}
    </div>
  )

  return (
    <div className="screen" style={{ gap: 22 }}>
      <TopBar title="Vibrate for relief" onBack={() => { window.clearInterval(iv.current); nav.back() }} />
      <GlovePill returnTo="Vibration" />

      {!paired && (
        <div className="banner banner--bad" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }} role="alert">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Icon.info stroke="#991B1B" /> Glove not connected</div>
          <div style={{ fontSize: 16, fontWeight: 500 }}>The vibration motor is in the glove. Reconnect to use it.</div>
          <button className="btn btn--primary" style={{ height: 56 }} onClick={() => nav.go('Pair', { returnTo: 'Vibration' })}>Reconnect glove</button>
        </div>
      )}

      {paired && phase === 'idle' && (
        <button className="btn btn--primary vib-btn" onClick={start}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Icon.vibrate stroke="#fff" size={30} /> Start vibration</span>
          <small>{LEVELS[level]} · {DURS[dur]} min</small>
        </button>
      )}
      {paired && phase === 'running' && (
        <>
          <button className="btn btn--danger vib-btn vib-btn--stop" onClick={stop} aria-label={`Stop vibration, ${mm}:${ss} left`}>
            <span>Stop vibration</span>
            <small style={{ fontSize: 22, fontWeight: 600 }}>{mm}:{ss} left</small>
          </button>
          <div className="center" style={{ color: '#166534', fontWeight: 600 }} role="status">Vibrating · {LEVELS[level]} · the cuff light is pulsing</div>
        </>
      )}
      {paired && phase === 'stopped' && (
        <div className="banner banner--info" role="status" style={{ justifyContent: 'center' }}><Icon.tick stroke="#245888" /> Vibration stopped</div>
      )}
      {paired && phase === 'finished' && (
        <div className="banner banner--ok" role="status" style={{ justifyContent: 'center' }}><Icon.tick /> Session finished · vibration off</div>
      )}

      <div className="label">Intensity</div>
      {choice(LEVELS, level, setLevel, String)}
      <div className="label">Duration</div>
      {choice(DURS, dur, setDur, (v) => `${v} min`)}

      <div className="push center muted">Stops by itself when the time is up. You can stop at any moment.</div>
    </div>
  )
}
