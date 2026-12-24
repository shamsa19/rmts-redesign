import PhoneFrame from './PhoneFrame'
import Dashboard from './dashboard/Dashboard'
import './DemoPage.css'

/**
 * "/" — the course demo: patient app in a 390×844 phone frame on the left,
 * doctor dashboard on the right. Both read/write the same in-browser store.
 */
export default function DemoPage() {
  return (
    <div className="demo">
      <section className="demo-phone-col" aria-label="Patient mobile app">
        <PhoneFrame />
      </section>
      <section className="demo-dashboard-col" aria-label="Doctor dashboard">
        <Dashboard />
      </section>
    </div>
  )
}

/** "/app" — the patient app on its own, centred in the phone frame (for a second browser tab). */
export function AppOnlyPage() {
  return (
    <div className="phone-page">
      <PhoneFrame />
    </div>
  )
}
