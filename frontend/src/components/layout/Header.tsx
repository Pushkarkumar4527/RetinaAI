import { ChevronRight, Menu, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BackendHealthState } from '../../hooks/useBackendHealth'
import { StatusBadge } from '../common/StatusBadge'

interface HeaderProps {
  title: string
  breadcrumb: string
  onToggleSidebar: () => void
  healthState: BackendHealthState
}

export function Header({ title, breadcrumb, onToggleSidebar, healthState }: HeaderProps) {
  const { health, loading, error, refresh } = healthState

  const statusTone = loading
    ? 'slate'
    : error || !health
      ? 'rose'
      : health.model_loaded
        ? 'emerald'
        : 'amber'

  const statusText = loading
    ? 'Connecting...'
    : error || !health
      ? 'Backend Offline'
      : health.model_loaded
        ? `${health.backbone ?? 'Model'} Ready`
        : 'Model Not Loaded'

  return (
    <header className="flex h-16 items-center justify-between border-b border-[#233149] bg-[#0B1220]/80 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
          className="rounded-lg border border-[#233149] bg-[#111B2D] p-2 text-[#94A3B8] transition hover:border-[#3B82F6]/50 hover:text-[#F8FAFC] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-[#94A3B8]">
            <Link to="/" className="hover:text-[#22D3EE]">
              RetinaAI
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[#F8FAFC]/80">{breadcrumb}</span>
          </nav>
          <h1 className="text-base font-semibold text-[#F8FAFC] sm:text-lg">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <StatusBadge tone={statusTone} dot>
          {statusText}
        </StatusBadge>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          title="Refresh backend health"
          aria-label="Refresh backend health"
          className="rounded-lg border border-[#233149] bg-[#111B2D] p-2 text-[#94A3B8] transition hover:border-[#22D3EE]/40 hover:text-[#22D3EE] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </header>
  )
}
