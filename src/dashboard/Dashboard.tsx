import { useState } from 'react'
import { screens, type ScreenName } from './screens'

/**
 * Doctor web dashboard (owner: Shams).
 * Navigation is local state for now; the dev picker below is temporary.
 */
export default function Dashboard() {
  const [screen, setScreen] = useState<ScreenName>('Patients')
  const Screen = screens[screen]

  return (
    <div className="dashboard-root">
      <Screen />
      <DevPicker value={screen} onChange={setScreen} />
    </div>
  )
}

function DevPicker({ value, onChange }: { value: ScreenName; onChange: (s: ScreenName) => void }) {
  return (
    <label style={{ display: 'block', padding: '0 24px 24px', fontSize: 13, opacity: 0.6 }}>
      Dev: screen{' '}
      <select value={value} onChange={(e) => onChange(e.target.value as ScreenName)}>
        {(Object.keys(screens) as ScreenName[]).map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  )
}
