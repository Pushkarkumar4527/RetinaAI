import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { useBackendHealth } from './hooks/useBackendHealth'
import { AboutPage } from './pages/AboutPage'
import { DashboardPage } from './pages/DashboardPage'
import { HistoryPage } from './pages/HistoryPage'
import { ModelInfoPage } from './pages/ModelInfoPage'
import { ScreeningPage } from './pages/ScreeningPage'

export function App() {
  const healthState = useBackendHealth()

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout healthState={healthState} />}>
          <Route path="/" element={<DashboardPage healthState={healthState} />} />
          <Route path="/screen" element={<ScreeningPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/model" element={<ModelInfoPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
