import { useState } from 'react'
import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'
import { Icon, TopBar, parseLocal } from '../components/ui'

const USUAL = { min: 40, max: 55 }
// Illustrative history before the demo day (the real app would load this from the server).
const HISTORY = [48, 47, 46, 49, 44, 46, 45, 43, 47, 44, 38, 41, 44, 46, 45, 42, 46, 44, 47, 36, 45, 43]

/** A7 Finger-flex trend: 7 / 30 days, usual range shaded, low readings hollow. */
export default function Trend() {
  const nav = useNav()
  const { state } = useStore()
  const [span, setSpan] = useState<7 | 30>(7)

  const live = state.readings
    .filter((r) => r.patientId === DEMO_PATIENT_ID)
    .map((r) => r.metrics.find((m) => m.key === 'fingerFlex')?.value)
    .filter((v): v is string => !!v)
    .map((v) => parseInt(v, 10))
  const all = [...HISTORY, ...live]
  const vals = span === 7 ? all.slice(-7) : all.slice(-30)
  const lows = vals.filter((v) => v < USUAL.min).length

  const x0 = 40, x1 = 294, yTop = 20, yBot = 202
  const n = vals.length
  const xs = vals.map((_, i) => x0 + ((x1 - x0) * (n === 1 ? 0 : i / (n - 1))))
  const ys = vals.map((v) => yBot - (v / 90) * (yBot - yTop))
  const pts = xs.map((x, i) => `${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ')
  const usualY = (v: number) => yBot - (v / 90) * (yBot - yTop)

  const today = new Date()
  const lastReading = state.readings.filter((r) => r.patientId === DEMO_PATIENT_ID).sort((a, b) => (a.takenAt < b.takenAt ? 1 : -1))[0]
  const end = lastReading ? parseLocal(lastReading.takenAt) : today
  const labelFor = (daysAgo: number) => {
    const d = new Date(end)
    d.setDate(d.getDate() - daysAgo)
    return `${d.getDate()} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]}`
  }
  const labels = span === 7 ? [labelFor(6), labelFor(4), labelFor(2), labelFor(0)] : [labelFor(29), labelFor(20), labelFor(10), labelFor(0)]

  return (
    <div className="screen" style={{ gap: 20 }}>
      <TopBar title="Finger flex – trend" />

      <div className="seg seg--inline" role="tablist">
        <button role="tab" aria-selected={span === 7} className={span === 7 ? 'on' : ''} onClick={() => setSpan(7)}>7 days</button>
        <button role="tab" aria-selected={span === 30} className={span === 30 ? 'on' : ''} onClick={() => setSpan(30)}>30 days</button>
      </div>

      <div className="card" style={{ padding: '18px 16px 12px', gap: 10 }}>
        <div className="muted">Last {span} days · {vals.length} readings</div>
        <svg width="310" height="230" viewBox="0 0 310 230" role="img" aria-label="Finger flex readings over time with your usual range shaded">
          <text x="0" y="24" fontSize="13" fill="#64748B">90°</text>
          <text x="0" y="118" fontSize="13" fill="#64748B">45°</text>
          <text x="0" y="206" fontSize="13" fill="#64748B">0°</text>
          <line x1="34" y1="20" x2="300" y2="20" stroke="#E2E8F0" />
          <line x1="34" y1="114" x2="300" y2="114" stroke="#E2E8F0" />
          <line x1="34" y1="202" x2="300" y2="202" stroke="#E2E8F0" />
          <rect x="34" y={usualY(USUAL.max)} width="266" height={usualY(USUAL.min) - usualY(USUAL.max)} fill="#DCFCE7" rx="4" />
          <text x="40" y={usualY(USUAL.min) - 4} fontSize="12" fill="#166534" fontWeight="600">your usual range {USUAL.min}°–{USUAL.max}°</text>
          <polyline points={pts} fill="none" stroke="#2E6DA4" strokeWidth="2.5" strokeLinejoin="round" />
          {vals.map((v, i) => (
            <circle key={i} cx={xs[i]} cy={ys[i]} r={i === n - 1 ? 7 : 5} fill={v < USUAL.min ? '#FFFFFF' : '#2E6DA4'} stroke={v < USUAL.min ? '#B45309' : '#2E6DA4'} strokeWidth="2.5" />
          ))}
          {labels.map((t, i) => (
            <text key={t + i} x={x0 + ((x1 - x0) * i) / (labels.length - 1)} y="224" fontSize="12" fill="#64748B" textAnchor="middle">{t}</text>
          ))}
        </svg>
      </div>

      <div className="card card--row" style={{ alignItems: 'flex-start' }}>
        <Icon.info />
        <div style={{ fontSize: 17, lineHeight: 1.45, color: '#334155' }}>
          {lows === 0
            ? `Steady over the last ${span} days. All readings are within your usual range.`
            : `Mostly steady. ${lows} low reading${lows > 1 ? 's' : ''} in the last ${span} days; back to normal afterwards.`}
        </div>
      </div>

      <div className="center muted">Your doctor can see this trend too.</div>

      <button className="btn btn--primary push" onClick={() => nav.replace('HowTo')}>Measure again</button>
    </div>
  )
}
