import { Route, Routes } from 'react-router-dom'
import DemoPage from './DemoPage'
import PatientApp from './app/PatientApp'
import Dashboard from './dashboard/Dashboard'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DemoPage />} />
      <Route path="/app" element={<PatientApp />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<DemoPage />} />
    </Routes>
  )
}
