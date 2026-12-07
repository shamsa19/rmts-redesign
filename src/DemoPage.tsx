import PatientApp, { AppDemoControls } from './app/PatientApp'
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
        <div>
        <div className="phone">
          <div className="phone-notch" aria-hidden="true" />
          <div className="phone-screen">
            <PatientApp />
          </div>
        </div>
        <AppDemoControls />
        </div>
      </section>
      <section className="demo-dashboard-col" aria-label="Doctor dashboard">
        <Dashboard />
      </section>
    </div>
  )
}
