import PatientApp, { AppDemoControls } from './app/PatientApp'
import './DemoPage.css'

/** The patient app inside a drawn 390×844 phone, with the presenter controls underneath. */
export default function PhoneFrame() {
  return (
    <div className="phone-stack">
      <div className="phone">
        <div className="phone-notch" aria-hidden="true" />
        <div className="phone-screen">
          <PatientApp />
        </div>
      </div>
      <AppDemoControls />
    </div>
  )
}
