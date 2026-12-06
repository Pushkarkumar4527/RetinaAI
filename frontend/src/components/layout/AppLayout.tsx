import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BackendHealthState } from '../../hooks/useBackendHealth'
import { DisclaimerBanner } from '../common/DisclaimerBanner'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

interface AppLayoutProps {
  healthState: BackendHealthState
}

const ROUTE_META: Record<string, { title: string; breadcrumb: string }> = {
  '/': { title: 'Dashboard', breadcrumb: 'Overview' },
  '/screen': { title: 'New Screening', breadcrumb: 'Fundus Analysis' },
  '/history': { title: 'Screening History', breadcrumb: 'Local Browser Records' },
  '/model': { title: 'Model Information', breadcrumb: 'Architecture & Provenance' },
  '/about': { title: 'About RetinaAI', breadcrumb: 'Documentation & Ethics' },
}

export function AppLayout({ healthState }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/']

  return (
    <div className="flex min-h-screen bg-[#080D19] text-[#F8FAFC]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        healthState={healthState}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={meta.title}
          breadcrumb={meta.breadcrumb}
          onToggleSidebar={() => setSidebarOpen(true)}
          healthState={healthState}
        />
        <DisclaimerBanner />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
