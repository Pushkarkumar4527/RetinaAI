import {
  Activity,
  Cpu,
  Eye,
  History,
  Info,
  LayoutDashboard,
  ScanEye,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { BackendHealthState } from '../../hooks/useBackendHealth'
import { StatusBadge } from '../common/StatusBadge'

interface SidebarProps {
  open: boolean
  onClose: () => void
  healthState: BackendHealthState
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/screen', label: 'New Screening', icon: ScanEye },
  { to: '/history', label: 'Screening History', icon: History },
  { to: '/model', label: 'Model Information', icon: Cpu },
  { to: '/about', label: 'About RetinaAI', icon: Info },
]

export function Sidebar({ open, onClose, healthState }: SidebarProps) {
  const { health, loading, error } = healthState

  const connectionTone = loading
    ? 'slate'
    : error || !health
      ? 'rose'
      : health.model_loaded
        ? 'emerald'
        : 'amber'

  const connectionLabel = loading
    ? 'Checking...'
    : error || !health
      ? 'Disconnected'
      : health.model_loaded
        ? 'Connected'
        : 'Degraded'

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#233149] bg-[#0B1220] transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#233149] px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-gradient-to-br from-[#22D3EE]/20 to-[#3B82F6]/20 text-[#22D3EE]">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-[#F8FAFC]">RetinaAI</div>
              <div className="text-[11px] text-[#94A3B8]">DR Screening Suite</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#17243A] hover:text-[#F8FAFC] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main Navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]'
                    : 'border border-transparent text-[#94A3B8] hover:bg-[#17243A] hover:text-[#F8FAFC]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#233149] p-4">
          <div className="rounded-xl border border-[#233149] bg-[#111B2D] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
                <Activity className="h-3.5 w-3.5 text-[#22D3EE]" />
                FastAPI Backend
              </span>
              <StatusBadge tone={connectionTone} dot>
                {connectionLabel}
              </StatusBadge>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#94A3B8]">
              <span>drdetect v0.1.0</span>
              <span className="rounded bg-[#17243A] px-1.5 py-0.5 text-[#22D3EE]">
                Research Prototype
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
