import { Activity, AlertCircle, ShieldCheck } from 'lucide-react'
import { GradeResponse } from '../../types/screening'
import { DR_GRADES } from '../../utils/constants'
import { StatusBadge } from '../common/StatusBadge'

interface GradeSummaryCardProps {
  result: GradeResponse
}

export function GradeSummaryCard({ result }: GradeSummaryCardProps) {
  if (result.grade === null) return null

  const gradeMeta = DR_GRADES.find((g) => g.grade === result.grade)
  const displayGradeName = gradeMeta?.displayName ?? result.grade_name ?? `Grade ${result.grade}`

  return (
    <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Activity className="h-5 w-5 text-[#22D3EE]" />
          <h3 className="text-sm font-semibold text-[#F8FAFC]">
            2. Diabetic Retinopathy Grade Prediction
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {result.calibrated ? (
            <StatusBadge tone="emerald">
              <ShieldCheck className="h-3 w-3" />
              Calibrated
            </StatusBadge>
          ) : (
            <StatusBadge tone="amber">
              <AlertCircle className="h-3 w-3" />
              Uncalibrated Softmax
            </StatusBadge>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#233149] bg-[#0B1220] p-4">
          <div className="text-xs text-[#94A3B8]">Predicted ICDR Grade</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#F8FAFC]">Grade {result.grade}</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                gradeMeta?.badgeClass ?? 'border-[#233149] bg-[#17243A] text-[#F8FAFC]'
              }`}
            >
              {displayGradeName}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#233149] bg-[#0B1220] p-4">
          <div className="text-xs text-[#94A3B8]">Referable DR (Grade &gt;= 2)</div>
          <div className="mt-1.5 flex items-center gap-2">
            <span
              className={`text-2xl font-bold ${
                result.referable ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {result.referable ? 'Yes — Referable' : 'No — Non-Referable'}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[#94A3B8]">
            Referral threshold is ICDR grade 2 (Moderate NPDR) or higher.
          </div>
        </div>

        <div className="rounded-xl border border-[#233149] bg-[#0B1220] p-4">
          <div className="text-xs text-[#94A3B8]">
            Model Confidence ({result.calibrated ? 'Temperature-Scaled' : 'Uncalibrated'})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#22D3EE]">
            {result.confidence !== null ? `${(result.confidence * 100).toFixed(2)}%` : 'N/A'}
          </div>
          <div className="mt-1 text-[11px] text-[#94A3B8]">
            {result.calibrated
              ? 'Temperature-scaled probability estimate.'
              : 'Raw softmax output; not a validated clinical probability.'}
          </div>
        </div>
      </div>

      {result.severity_description && (
        <div className="mt-4 rounded-xl border border-[#233149] bg-[#0B1220]/90 px-4 py-3 text-xs text-[#F8FAFC]/90">
          <span className="font-semibold text-[#22D3EE]">Severity Interpretation: </span>
          {result.severity_description}
        </div>
      )}
    </div>
  )
}
