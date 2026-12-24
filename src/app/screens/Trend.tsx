import { useState } from 'react'
import { useNav } from '../nav'
import { useStore, DEMO_PATIENT_ID } from '../../shared/store'
import { Icon, TopBar, parseLocal } from '../components/ui'

const USUAL = { min: 40, max: 55 }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
// Illustrative history before the demo day (the real app would load this from the server).
const HISTORY = [48, 47, 46, 49, 44, 46, 45, 43, 47, 44, 38, 41, 44, 46, 45, 42, 46, 44, 47, 36, 45, 43]

/** A7 Finger-flex trend: 7 / 30 days, usual range shaded, low readings hollow. */
export default function Trend() {
  const nav = useNav()
  const { state } = useStore()
  const [span, setSpan] = useState<7 | 30>(7)

  const mine = state.readings.filter((r) => r.patientId === DEMO_PATIENT_ID)
  const live = mine
    .map((r) => r.metrics.find((m) => m.key === 'fingerFlex')?.value)
    .filter((v): v is string => !!v)
    .map((v) => parseInt(v, 10))
  const all = [...HISTORY, ...live]
  const vals = all.slice(-span)
  const n = vals.length

  // One reading per day, the last one on the day of the latest reading.
  const lastReading = [...mine].sort((a, b) => (a.takenAt < b.takenAt ? 1 : -1))[0]
  const end = lastReading ? parseLocal(lastReading.takenAt) : new Date()
  const dateOf = (i: number) => {
    const d = new Date(end)
    d.setDate(d.getDate() - (n - 1 - i))
    return d
  }
  const dayMonth = (d: Date) => `${d.getDate()} ${MON[d.getMonth()]}`

  // Chart geometry (0°–90° scale, as in the design)
  const x0 = 46, x1 = 300, yTop = 20, yBot = 202
  const xs = vals.map((_, i) => x0 + (x1 - x0) * (n === 1 ? 0 : i / (n - 1)))
  const yFor = (v: number) => yBot - (v / 90) * (yBot - yTop)
  const pts = xs.map((x, i) => `${x.toFixed(1)},${yFor(vals[i]).toFixed(1)}`).join(' ')

  // X labels: 4 evenly spaced readings; the first shows the month, the rest only the day.
  const labelIdx = [0, 1, 2, 3].map((k) => Math.round(((n - 1) * k) / 3))
  const labels = labelIdx.map((i, k) => (k === 0 ? dayMonth(dateOf(i)) : String(dateOf(i).getDate())))

  // Summary sentence
  const period = span === 7 ? 'this week' : 'this month'
  const lowIdx = vals.map((v, i) => (v < USUAL.min ? i : -1)).filter((i) => i >= 0)
  let summary: string
  if (lowIdx.length === 0) {
    summary = `Steady ${period}. All readings are within your usual range.`
  } else if (lowIdx.length === 1) {
    const i = lowIdx[0]
    const after = i < n - 1 && vals[i + 1] >= USUAL.min ? ', back to normal the next day' : ''
    summary = `Mostly steady ${period}. One low reading on ${dayMonth(dateOf(i))} (${vals[i]}°)${after}.`
  } else {
    const last = lowIdx[lowIdx.length - 1]
    summary = `Mostly steady ${period}. ${lowIdx.length} low readings, the last on ${dayMonth(dateOf(last))} (${vals[last]}°).`
  }

  return (
    <div className="screen" style={{ gap: 20 }}>
      <TopBar title="Finger flex – trend" />

      <div className="seg seg--inline" role="tablist">
        <button role="tab" aria-selected={span === 7} className={span === 7 ? 'on' : ''} onClick={() => setSpan(7)}>7 days</button>
        <button role="tab" aria-selected={span === 30} className={span === 30 ? 'on' : ''} onClick={() => setSpan(30)}>30 days</button>
      </div>

      <div className="card" style={{ padding: '18px 16px 12px', gap: 6 }}>
        <div className="muted">Last {span} days · {n} readings</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ok-fg)' }}>Your usual range {USUAL.min}°–{USUAL.max}°</div>
        <svg width="100%" viewBox="0 0 310 232" role="img" aria-label={`Finger flex readings over the last ${span} days with your usual range shaded`}>
          <rect x={x0 - 6} y={yFor(USUAL.max)} width={x1 - x0 + 12} height={yFor(USUAL.min) - yFor(USUAL.max)} fill="#DCFCE7" rx="3" />
          {[90, 45, 0].map((t) => (
            <g key={t}>
              <line x1={x0 - 6} y1={yFor(t)} x2={x1 + 6} y2={yFor(t)} stroke="#E2E8F0" />
              <text x="0" y={yFor(t) + 4} fontSize="13" fill="#64748B">{t}°</text>
            </g>
          ))}
          <polyline points={pts} fill="none" stroke="#2E6DA4" strokeWidth="2.5" strokeLinejoin="round" />
          {vals.map((v, i) => (
            <circle key={i} cx={xs[i]} cy={yFor(v)} r={i === n - 1 ? 7 : span === 7 ? 5.5 : 4} fill={v < USUAL.min ? '#FFFFFF' : '#2E6DA4'} stroke={v < USUAL.min ? '#B45309' : '#2E6DA4'} strokeWidth="2.5" />
          ))}
          {labels.map((t, k) => (
            <text key={k} x={xs[labelIdx[k]]} y="226" fontSize="13" fill="#64748B" textAnchor={k === 0 ? 'start' : k === 3 ? 'end' : 'middle'} dx={k === 0 ? -8 : k === 3 ? 8 : 0}>{t}</text>
          ))}
        </svg>
      </div>

      <div className="card card--row" style={{ alignItems: 'flex-start' }}>
        <Icon.info />
        <div style={{ fontSize: 17, lineHeight: 1.45, color: '#334155' }}>{summary}</div>
      </div>

      <div className="center muted">Your doctor can see this trend too.</div>

      <div className="push" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <button className="btn btn--primary" onClick={() => nav.reset('Home')}>Back to home</button>
        <button className="textbtn" onClick={() => nav.replace('HowTo')}>Measure again</button>
      </div>
    </div>
  )
}
