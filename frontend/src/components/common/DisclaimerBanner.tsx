import { ShieldAlert } from 'lucide-react'
import { RESEARCH_DISCLAIMER } from '../../utils/constants'

export function DisclaimerBanner() {
  return (
    <div
      role="note"
      aria-label="Research prototype disclaimer"
      className="flex items-start gap-2.5 border-b border-[#233149] bg-[#0B1220]/90 px-4 py-2 text-xs text-[#94A3B8] sm:px-6"
    >
      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
      <p className="leading-relaxed">{RESEARCH_DISCLAIMER}</p>
    </div>
  )
}
