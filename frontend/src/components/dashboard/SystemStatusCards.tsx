import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Gauge,
  Image as ImageIcon,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react'
import { API_BASE_URL } from '../../api/client'
import { BackendHealthState } from '../../hooks/useBackendHealth'
import { StatusBadge } from '../common/StatusBadge'

interface SystemStatusCardsProps {
  healthState: BackendHealthState
}

export function SystemStatusCards({ healthState }: SystemStatusCardsProps) {
  const { health, loading, error, refresh } = healthState

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <h3 className="text-sm font-semibold text-rose-200">
                FastAPI Backend Unreachable
              </h3>
              <p className="mt-1 text-xs text-rose-200/80">{error}</p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Target endpoint: <code className="text-[#F8FAFC]">{API_BASE_URL}/health</code>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-rose-400/30 bg-[#111B2D] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition hover:border-rose-400/60"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Connection
          </button>
        </div>
      </div>
    )
  }

  const cards = [
    {
      label: 'Backend Connection',
      value: loading ? 'Checking...' : health?.status === 'ok' ? 'Online' : 'Degraded',
      sub: API_BASE_URL,
      icon: Server,
      badge: loading ? (
        <StatusBadge tone="slate">Checking</StatusBadge>
      ) : health?.status === 'ok' ? (
        <StatusBadge tone="emerald" dot>
          Healthy
        </StatusBadge>
      ) : (
        <StatusBadge tone="amber" dot>
          Degraded
        </StatusBadge>
      ),
    },
    {
      label: 'Model Loaded',
      value: loading ? '—' : health?.model_loaded ? 'Loaded (CPU)' : 'Not Loaded',
      sub: health?.checkpoint ? `Checkpoint: ${health.checkpoint}` : 'No checkpoint active',
      icon: CheckCircle2,
      badge: health?.model_loaded ? (
        <StatusBadge tone="cyan">Ready</StatusBadge>
      ) : (
        <StatusBadge tone="rose">Unavailable</StatusBadge>
      ),
    },
    {
      label: 'Backbone & Loss',
      value: loading ? '—' : (health?.backbone ?? 'Unknown'),
      sub: health?.loss ? `Objective: ${health.loss.toUpperCase()} (5-class)` : '—',
      icon: Cpu,
      badge: <StatusBadge tone="violet">PyTorch</StatusBadge>,
    },
    {
      label: 'Input Resolution',
      value: loading ? '—' : health?.input_size ? `${health.input_size} × ${health.input_size}` : '—',
      sub: 'Ben Graham + Circle Crop',
      icon: ImageIcon,
      badge: <StatusBadge tone="slate">RGB</StatusBadge>,
    },
    {
      label: 'Calibration Status',
      value: loading ? '—' : health?.calibrated ? 'Temperature-Scaled' : 'Uncalibrated',
      sub: health?.calibrated ? 'Post-hoc temperature applied' : 'Raw softmax output',
      icon: health?.calibrated ? ShieldCheck : Gauge,
      badge: health?.calibrated ? (
        <StatusBadge tone="emerald">Calibrated</StatusBadge>
      ) : (
        <StatusBadge tone="amber">Uncalibrated</StatusBadge>
      ),
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(({ label, value, sub, icon: Icon, badge }) => (
        <div
          key={label}
          className="rounded-2xl border border-[#233149] bg-[#111B2D] p-4 transition hover:border-[#3B82F6]/40 hover:bg-[#17243A]/70"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-medium text-[#94A3B8]">
              <Icon className="h-4 w-4 text-[#22D3EE]" />
              {label}
            </span>
            {badge}
          </div>
          <div className="mt-3 truncate text-base font-semibold text-[#F8FAFC]">{value}</div>
          <div className="mt-1 truncate text-xs text-[#94A3B8]">{sub}</div>
        </div>
      ))}
    </div>
  )
}
