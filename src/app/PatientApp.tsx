import { NavProvider, useNav } from './nav'
import { screens } from './screens'
import { useStore, DEMO_PATIENT_ID } from '../shared/store'
import { setGloveReachable, useGloveReachable } from './demo'
import { SheetLayer } from './components/sheet'
import './app.css'

/**
 * Patient mobile app (owner: Sham).
 * Renders the current screen of the in-app navigation stack.
 */
export default function PatientApp() {
  return (
    <NavProvider>
      <Shell />
    </NavProvider>
  )
}

function Shell() {
  const nav = useNav()
  const Screen = screens[nav.route.name]
  return (
    <div className="app-frame">
      <SheetLayer>
        <div className="app-root">
          <Screen key={nav.route.name + JSON.stringify(nav.route.params ?? {})} />
        </div>
      </SheetLayer>
    </div>
  )
}

/**
 * Presenter controls for the classroom demo. Rendered OUTSIDE the phone frame by DemoPage.
 * - Glove reachable: whether "Pair now" succeeds or shows the failure screen.
 * - Drop connection: simulates the glove disconnecting (tests the reconnect flow on a task screen).
 * - Reset demo: restores the seed data (readings, appointments) and marks the glove as paired.
 */
export function AppDemoControls() {
  const { updatePatient, resetDemo } = useStore()
  const reachable = useGloveReachable()
  return (
    <div className="demo-controls" aria-label="Demo controls">
      <span>Demo:</span>
      <button onClick={() => setGloveReachable(!reachable)}>Glove {reachable ? 'reachable ✓' : 'unreachable ✗'}</button>
      <button onClick={() => updatePatient(DEMO_PATIENT_ID, { paired: false })}>Drop connection</button>
      <button onClick={() => { resetDemo(); setGloveReachable(true) }}>Reset demo</button>
    </div>
  )
}
