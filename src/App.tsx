import { Route, Routes } from 'react-router-dom'
import DemoPage, { AppOnlyPage } from './DemoPage'
import Dashboard from './dashboard/Dashboard'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DemoPage />} />
      <Route path="/app" element={<AppOnlyPage />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<DemoPage />} />
    </Routes>
  )
}
