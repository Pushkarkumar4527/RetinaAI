import { AlertTriangle, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react'
import { QualityMetricsResponse } from '../../types/screening'
import { StatusBadge } from '../common/StatusBadge'

interface QualityGateCardProps {
  usable: boolean
  metrics: QualityMetricsResponse
  reasons: string[]
  qualityOverridden: boolean
  analyzing: boolean
  onOverrideAnalyze?: () => void
}

export function QualityGateCard({
  usable,
  metrics,
  reasons,
  qualityOverridden,
  analyzing,
  onOverrideAnalyze,
}: QualityGateCardProps) {
  const metricItems = [
    { label: 'Sharpness (Laplacian)', value: metrics.sharpness.toFixed(1), hint: 'Min >= 15.0' },
    { label: 'Mean Brightness', value: metrics.mean_brightness.toFixed(1), hint: 'Range 30–225' },
    { label: 'FOV Fraction', value: `${(metrics.fov_fraction * 100).toFixed(1)}%`, hint: 'Min >= 25%' },
    { label: 'Dark Fraction', value: `${(metrics.dark_fraction * 100).toFixed(1)}%`, hint: 'Max <= 45%' },
    { label: 'Bright Fraction', value: `${(metrics.bright_fraction * 100).toFixed(1)}%`, hint: 'Max <= 15%' },
  ]

  return (
    <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {usable ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          ) : (
            <XCircle className="h-5 w-5 text-rose-400" />
          )}
          <h3 className="text-sm font-semibold text-[#F8FAFC]">1. Image Quality Gate</h3>
        </div>
        <div className="flex items-center gap-2">
          {usable ? (
            <StatusBadge tone="emerald" dot>
              Usable
            </StatusBadge>
          ) : (
            <StatusBadge tone="rose" dot>
              Not Usable
            </StatusBadge>
          )}
          {qualityOverridden && <StatusBadge tone="amber">Gate Overridden</StatusBadge>}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metricItems.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#233149] bg-[#0B1220] px-3 py-2.5"
          >
            <div className="text-[11px] text-[#94A3B8]">{item.label}</div>
            <div className="mt-1 text-base font-semibold text-[#F8FAFC]">{item.value}</div>
            <div className="mt-0.5 text-[10px] text-[#94A3B8]/80">{item.hint}</div>
          </div>
        ))}
      </div>

      {!usable && reasons.length > 0 && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
          <div className="text-xs font-semibold text-rose-200">
            Quality gate flagged the following issues:
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-rose-200/90">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>

          {onOverrideAnalyze && !qualityOverridden && (
            <div className="mt-4 flex flex-col gap-3 border-t border-rose-500/20 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Grading was skipped for safety. Overriding quality validation forces inference
                  and may reduce prediction reliability.
                </span>
              </div>
              <button
                type="button"
                disabled={analyzing}
                onClick={onOverrideAnalyze}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-50"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {analyzing ? 'Running...' : 'Continue Anyway'}
              </button>
            </div>
          )}

          {qualityOverridden && (
            <div className="mt-3 flex items-center gap-2 text-xs text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Quality gate overridden by user request. Interpret results with extra caution.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
